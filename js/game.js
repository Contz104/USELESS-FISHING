// USELESS FISHING v1.0.0 — Main Game Engine & UI Controller
(() => {
  const SAVE_KEY = "useless_fishing_save_v1";
  const SAVE_VERSION = 1;
  const D = window.UF_DATA;
  const S = window.UF_SPRITES;
  const A = window.UF_AUDIO;
  const SC = window.UF_SCENE;

  function todayStr() {
    return new Date().toISOString().slice(0, 10);
  }

  function defaultState() {
    return {
      version: SAVE_VERSION,
      cash: 25,
      totalCashEarned: 25,
      level: 1,
      exp: 0,
      locationId: "normal_pond",
      unlockedLocations: ["normal_pond"],
      equippedRod: "wooden_rod",
      ownedRods: ["wooden_rod"],
      upgrades: {
        luck: 0, reel_speed: 0, value_bonus: 0, rare_chance: 0,
        fish_speed: 0, auto_fish: 0, offline_prog: 0, inv_cap: 0
      },
      inventory: {}, // { itemId: { qty, protected } }
      collection: {}, // { itemId: { count, firstCaughtAt } }
      achievements: [], // [id]
      claimedMilestones: [], // [count]
      missions: D.generateDailyMissions(todayStr()),
      stats: {
        totalCatches: 0,
        totalSold: 0,
        totalMisses: 0,
        streak: 0,
        bestStreak: 0,
        rarestRank: -1,
        rarestItemId: null,
        totalFishSeconds: 0,
        history: [] // last 20 catches
      },
      settings: {
        musicVol: 0.25,
        sfxVol: 0.6,
        reduceAnim: false,
        quickFish: false,
        autoFishOn: false
      },
      lastSavedAt: Date.now()
    };
  }

  let save = loadSave();
  let phase = "idle"; // idle | casting | waiting | bite | caught
  let castTimer = null;
  let biteTimer = null;
  let reelAnimId = null;
  let reelPos = 0;
  let reelDir = 1;
  let pendingCatch = null; // { item, value, exp, isNew, isCrit }
  let activeEvent = null; // { ...event, endsAt }
  let eventCooldown = 35; // seconds until next event check
  let activePanel = null;
  let activeShopTab = "rods";
  let activeMissionTab = "daily";
  let colFilter = "all";
  let colSort = "rarity_desc";
  let invFilter = "all";
  let autoTimer = null;
  let pendingOffline = null;

  // DOM helpers
  const $ = (id) => document.getElementById(id);

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      const base = defaultState();
      const merged = {
        ...base,
        ...parsed,
        upgrades: { ...base.upgrades, ...(parsed.upgrades || {}) },
        stats: { ...base.stats, ...(parsed.stats || {}) },
        settings: { ...base.settings, ...(parsed.settings || {}) }
      };
      if (!Array.isArray(merged.unlockedLocations) || !merged.unlockedLocations.includes("normal_pond")) {
        merged.unlockedLocations = ["normal_pond"];
      }
      if (!Array.isArray(merged.ownedRods) || !merged.ownedRods.includes("wooden_rod")) {
        merged.ownedRods = ["wooden_rod"];
      }
      if (!Array.isArray(merged.missions) || !merged.missions[0] || merged.missions[0].date !== todayStr()) {
        merged.missions = D.generateDailyMissions(todayStr());
      }
      merged.version = SAVE_VERSION;
      return merged;
    } catch {
      return defaultState();
    }
  }

  function persist() {
    save.lastSavedAt = Date.now();
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    } catch {}
  }

  function fmtNum(n) {
    return Math.floor(n).toLocaleString();
  }

  function expNeeded(lvl) {
    return Math.floor(45 * Math.pow(lvl, 1.38));
  }

  function getRod() {
    return D.RODS.find((r) => r.id === save.equippedRod) || D.RODS[0];
  }

  function getLocation() {
    return D.LOCATIONS.find((l) => l.id === save.locationId) || D.LOCATIONS[0];
  }

  function getInvCapacity() {
    return 30 + (save.upgrades.inv_cap || 0) * 10;
  }

  function getInvCount() {
    return Object.values(save.inventory).reduce((s, e) => s + (e.qty || 0), 0);
  }

  function getUpgradeCost(u) {
    const lvl = save.upgrades[u.id] || 0;
    return Math.floor(u.baseCost * Math.pow(u.costMult, lvl));
  }

  function getSweetSpotWidth() {
    const rod = getRod();
    return Math.min(62, 22 + rod.reelBonus * 0.6 + (save.upgrades.reel_speed || 0) * 2.2);
  }

  function getSweetSpotStart() {
    return (100 - getSweetSpotWidth()) / 2;
  }

  function addToast(msg, cls = "") {
    const box = $("toast-container");
    const el = document.createElement("div");
    el.className = "toast " + cls;
    el.textContent = msg;
    box.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  function setDialogue(category) {
    const list = D.DIALOGUES[category] || D.DIALOGUES.idle;
    $("dialogue-text").textContent = list[Math.floor(Math.random() * list.length)];
  }

  function gainCash(amount) {
    const a = Math.max(0, Math.floor(amount));
    save.cash += a;
    save.totalCashEarned += a;
    const chip = document.querySelector(".cash-chip");
    if (chip) {
      chip.classList.add("bump");
      setTimeout(() => chip.classList.remove("bump"), 180);
    }
    checkAchievements();
  }

  function gainExp(amount) {
    save.exp += Math.max(0, Math.floor(amount));
    while (save.exp >= expNeeded(save.level)) {
      save.exp -= expNeeded(save.level);
      save.level++;
      const bonus = save.level * 50;
      gainCash(bonus);
      A.achievement();
      addToast(`LEVEL UP! Lv ${save.level} (+$${fmtNum(bonus)})`, "toast-achievement");
    }
  }

  function progressMissions(type, amount = 1) {
    for (const m of save.missions) {
      if (m.claimed) continue;
      if (m.type === type) m.progress = Math.min(m.target, m.progress + amount);
    }
  }

  function unlockAch(id) {
    if (save.achievements.includes(id)) return;
    const ach = D.ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach) return;
    save.achievements.push(id);
    gainCash(ach.rewardCash);
    gainExp(ach.rewardExp);
    A.achievement();
    addToast(`ACHIEVEMENT: ${ach.name}! +$${fmtNum(ach.rewardCash)}`, "toast-achievement");
  }

  function checkAchievements() {
    if (save.stats.totalCatches >= 1) unlockAch("first_catch");
    if ((save.collection.old_shoe?.count || 0) >= 5) unlockAch("shoe_collector");
    if (save.collection.refrigerator) unlockAch("fridge_hunter");
    if (save.collection.alien || save.collection.alien_passport) unlockAch("alien_encounter");
    if (save.stats.rarestRank >= 4) unlockAch("legendary_discovery");
    if (save.stats.rarestRank >= 6) unlockAch("cosmic_fisherman");
    if (save.stats.rarestRank >= 7) unlockAch("impossible_catch");
    if (save.stats.totalSold >= 50) unlockAch("everything_is_trash");
    if (save.stats.bestStreak >= 10) unlockAch("streak_master");
    if (Object.keys(save.collection).length >= Math.ceil(D.ITEMS.length * 0.5)) unlockAch("half_book");
    if (save.unlockedLocations.length >= 4) unlockAch("world_traveler");
    if (save.totalCashEarned >= 50000) unlockAch("rich_fisherman");

    // Collection milestones
    const disc = Object.keys(save.collection).length;
    for (const ms of D.MILESTONES) {
      if (disc >= ms.count && !save.claimedMilestones.includes(ms.count)) {
        save.claimedMilestones.push(ms.count);
        gainCash(ms.rewardCash);
        gainExp(ms.rewardExp);
        addToast(`MILESTONE: ${ms.count} items! +$${fmtNum(ms.rewardCash)}`, "toast-achievement");
      }
    }
  }

  function pickCatchItem() {
    const loc = getLocation();
    const rod = getRod();
    const luck = loc.luckBonus + rod.luck + (save.upgrades.luck || 0) * 0.09;
    const rareBoost = (save.upgrades.rare_chance || 0) * 0.16;
    const evMult = activeEvent?.rarityBonus || 1;

    // Weighted rarity roll
    const weights = D.RARITIES.map((r) => {
      if (r.rank === 0) return Math.max(8, r.weight / (1 + luck * 0.65));
      if (r.rank === 1) return r.weight * (1 + luck * 0.18);
      return r.weight * (1 + luck * 0.75 + rareBoost * (r.rank >= 3 ? 1.5 : 0.7) + loc.rarityBoost * 0.25) * evMult;
    });
    const totalW = weights.reduce((a, b) => a + b, 0);
    let roll = Math.random() * totalW;
    let chosenRarity = D.RARITIES[0];
    for (let i = 0; i < weights.length; i++) {
      roll -= weights[i];
      if (roll <= 0) { chosenRarity = D.RARITIES[i]; break; }
    }

    // Pool filtered by location + event bias
    let pool = D.ITEMS.filter((it) => it.rarity === chosenRarity.id && it.locations.includes(loc.id));
    if (activeEvent?.alienBias) {
      const alienPool = D.ITEMS.filter((it) => it.rarity === chosenRarity.id && it.locations.includes("alien_ocean"));
      if (alienPool.length) pool = alienPool;
    }
    if (activeEvent?.glitchBias) {
      const glitchPool = D.ITEMS.filter((it) => it.rarity === chosenRarity.id && it.locations.includes("dimension_x"));
      if (glitchPool.length) pool = glitchPool;
    }
    if (pool.length === 0) {
      pool = D.ITEMS.filter((it) => it.rarity === chosenRarity.id);
    }
    if (pool.length === 0) pool = D.ITEMS;

    return pool[Math.floor(Math.random() * pool.length)];
  }

  function calcItemValue(item, isCrit = false) {
    const r = D.RARITY_MAP[item.rarity];
    const rod = getRod();
    const loc = getLocation();
    const upgMult = 1 + (save.upgrades.value_bonus || 0) * 0.15;
    const evMult = activeEvent?.valueMult || 1;
    const critMult = isCrit ? 1.65 : 1;
    return Math.max(5, Math.floor(item.baseValue * (r.valueMult * 0.28 + 0.72) * rod.valueMult * loc.valueBonus * upgMult * evMult * critMult));
  }

  function calcItemExp(item, isCrit = false) {
    const r = D.RARITY_MAP[item.rarity];
    const evMult = activeEvent?.expMult || 1;
    return Math.floor(r.exp * (1 + D.LOCATIONS.indexOf(getLocation()) * 0.25) * evMult * (isCrit ? 1.4 : 1));
  }

  // FISHING STATE MACHINE
  function startCast() {
    A.unlock();
    if (phase !== "idle") return;
    if (pendingCatch) finishCatch("keep");
    if (getInvCount() >= getInvCapacity()) {
      addToast("Bag is full! Sell something first.");
      openPanel("inventory");
      return;
    }

    phase = "casting";
    A.cast();
    updateHUD();
    setDialogue("waiting");
    SC.updateState({ phase: "casting", rodColor: getRod().color });

    const rod = getRod();
    const speedFactor = Math.max(0.28, 1 - rod.speed - (save.upgrades.fish_speed || 0) * 0.045) * (activeEvent?.speedMult || 1);
    const baseWait = save.settings.quickFish ? 650 : 1500 + Math.random() * 2000;
    const waitMs = Math.max(450, baseWait * speedFactor);

    castTimer = setTimeout(() => {
      phase = "waiting";
      SC.updateState({ phase: "waiting" });
      updateHUD();
    }, 260);

    clearTimeout(biteTimer);
    biteTimer = setTimeout(triggerBite, 260 + waitMs);
  }

  function triggerBite() {
    if (phase !== "waiting" && phase !== "casting") return;
    phase = "bite";
    A.bite();
    SC.updateState({ phase: "bite" });
    SC.spawnBurst(196, 122, "#ffffff", 10);
    $("bite-alert").classList.remove("hidden");
    $("reel-meter").classList.remove("hidden");

    const start = getSweetSpotStart();
    const width = getSweetSpotWidth();
    $("reel-sweet-spot").style.left = start + "%";
    $("reel-sweet-spot").style.width = width + "%";

    reelPos = Math.random() * 40;
    reelDir = 1;
    const speed = 1.9 + Math.min(1.8, D.LOCATIONS.indexOf(getLocation()) * 0.25);

    const step = () => {
      if (phase !== "bite") return;
      reelPos += reelDir * speed;
      if (reelPos >= 96) { reelPos = 96; reelDir = -1; }
      if (reelPos <= 0) { reelPos = 0; reelDir = 1; }
      $("reel-cursor").style.left = reelPos + "%";
      reelAnimId = requestAnimationFrame(step);
    };
    reelAnimId = requestAnimationFrame(step);

    // Miss window
    const missMs = 3800 + (save.upgrades.reel_speed || 0) * 260;
    clearTimeout(biteTimer);
    biteTimer = setTimeout(() => {
      if (phase === "bite") handleMiss();
    }, missMs);

    updateHUD();

    // Auto-fish automatically reels
    if (save.settings.autoFishOn && save.upgrades.auto_fish > 0) {
      setTimeout(() => {
        if (phase === "bite") doReel(true);
      }, 320);
    }
  }

  function handleMiss() {
    cancelAnimationFrame(reelAnimId);
    phase = "idle";
    save.stats.totalMisses++;
    save.stats.streak = 0;
    A.miss();
    SC.updateState({ phase: "idle" });
    $("bite-alert").classList.add("hidden");
    $("reel-meter").classList.add("hidden");
    setDialogue("miss");
    addToast("It slipped away! Streak reset.");
    updateHUD();
    persist();
  }

  function doReel(isAuto = false) {
    A.unlock();
    if (phase !== "bite") return;
    cancelAnimationFrame(reelAnimId);
    clearTimeout(biteTimer);
    A.reel();
    $("bite-alert").classList.add("hidden");
    $("reel-meter").classList.add("hidden");

    const start = getSweetSpotStart();
    const end = start + getSweetSpotWidth();
    const inZone = isAuto ? Math.random() < 0.25 : (reelPos >= start && reelPos <= end);
    const isCrit = inZone || Math.random() < getRod().crit;

    const item = pickCatchItem();
    const rarity = D.RARITY_MAP[item.rarity];
    const value = calcItemValue(item, isCrit);
    const exp = calcItemExp(item, isCrit);
    const isNew = !save.collection[item.id];

    // Record collection & stats
    if (!save.collection[item.id]) {
      save.collection[item.id] = { count: 0, firstCaughtAt: Date.now() };
    }
    save.collection[item.id].count++;
    save.stats.totalCatches++;
    save.stats.streak++;
    if (save.stats.streak > save.stats.bestStreak) save.stats.bestStreak = save.stats.streak;
    if (rarity.rank > save.stats.rarestRank) {
      save.stats.rarestRank = rarity.rank;
      save.stats.rarestItemId = item.id;
    }
    save.stats.history.unshift({ id: item.id, value, isCrit, at: Date.now() });
    if (save.stats.history.length > 20) save.stats.history.pop();

    // Missions
    progressMissions("catch", 1);
    if (rarity.rank >= 2) progressMissions("rare_catch", 1);
    if (isNew) progressMissions("discover", 1);
    if (save.locationId === "normal_pond") progressMissions("loc_normal_pond", 1);

    gainExp(exp);
    checkAchievements();

    // Effects
    SC.updateState({ phase: "caught", caughtSprite: item.id, caughtProgress: 1 });
    SC.spawnBurst(196, 86, rarity.glow, rarity.rank >= 4 ? 26 : 14);
    if (rarity.fanfare === "absurd") A.absurd();
    else if (rarity.fanfare === "legendary") A.legendary();
    else if (rarity.fanfare === "rare") A.rare();
    else A.catch();

    if (item.id === "alien" || item.id === "alien_passport") setDialogue("alien");
    else if (rarity.rank >= 3) setDialogue("rare");
    else setDialogue("caught");

    pendingCatch = { item, value, exp, isNew, isCrit };
    phase = "caught";

    // Auto-fish keeps/sells automatically without blocking
    if (isAuto && save.settings.autoFishOn && !activePanel) {
      if (isNew || rarity.rank >= 4) {
        addToInventory(item.id);
        addToast(`AUTO kept: ${item.name}!`);
      } else {
        gainCash(value);
        save.stats.totalSold++;
        progressMissions("sell", 1);
        addToast(`AUTO sold ${item.name} (+$${fmtNum(value)})`);
      }
      pendingCatch = null;
      setTimeout(() => {
        phase = "idle";
        SC.updateState({ phase: "idle", caughtSprite: null });
        updateHUD();
      }, 450);
      updateHUD();
      persist();
      return;
    }

    showCatchOverlay(pendingCatch);
    updateHUD();
    persist();
  }

  function addToInventory(itemId) {
    if (!save.inventory[itemId]) save.inventory[itemId] = { qty: 0, protected: false };
    save.inventory[itemId].qty++;
  }

  function showCatchOverlay(c) {
    const r = D.RARITY_MAP[c.item.rarity];
    const card = $("catch-card");
    card.className = "catch-card rarity-" + r.id;
    $("catch-new-badge").classList.toggle("hidden", !c.isNew);
    $("catch-crit-badge").classList.toggle("hidden", !c.isCrit);
    const lbl = $("catch-rarity-label");
    lbl.textContent = r.name.toUpperCase();
    lbl.style.background = r.color;
    $("catch-glow").style.background = `radial-gradient(circle, ${r.glow}, transparent 70%)`;

    const sc = $("catch-sprite-canvas");
    const sctx = sc.getContext("2d");
    sctx.imageSmoothingEnabled = false;
    sctx.clearRect(0, 0, 64, 64);
    sctx.drawImage(S.getSpriteCanvas(c.item.id), 0, 0, 64, 64);

    $("catch-item-name").textContent = c.item.name;
    $("catch-item-desc").textContent = `"${c.item.desc}"`;
    $("catch-value").textContent = fmtNum(c.value);
    $("catch-exp").textContent = fmtNum(c.exp);
    $("catch-overlay").classList.remove("hidden");
  }

  function finishCatch(mode) {
    if (!pendingCatch) return;
    const { item, value } = pendingCatch;
    if (mode === "sell") {
      gainCash(value);
      save.stats.totalSold++;
      progressMissions("sell", 1);
      A.sell();
      addToast(`Sold ${item.name} for $${fmtNum(value)}!`);
    } else {
      addToInventory(item.id);
      A.click();
      addToast(`Kept ${item.name} in bag!`);
    }
    pendingCatch = null;
    $("catch-overlay").classList.add("hidden");
    phase = "idle";
    SC.updateState({ phase: "idle", caughtSprite: null });
    updateHUD();
    persist();
  }

  // RANDOM EVENTS LOOP
  function tickWorld() {
    save.stats.totalFishSeconds++;
    const now = Date.now();
    if (activeEvent) {
      const rem = Math.max(0, Math.ceil((activeEvent.endsAt - now) / 1000));
      $("event-banner-timer").textContent = rem + "s";
      if (rem <= 0) {
        addToast(`${activeEvent.name} ended.`);
        activeEvent = null;
        $("event-banner").classList.add("hidden");
        SC.updateState({ eventId: null });
        eventCooldown = 55 + Math.floor(Math.random() * 45);
      }
    } else {
      eventCooldown--;
      if (eventCooldown <= 0) {
        const ev = D.EVENTS[Math.floor(Math.random() * D.EVENTS.length)];
        activeEvent = { ...ev, endsAt: now + ev.duration * 1000 };
        const b = $("event-banner");
        b.className = "event-banner " + ev.css;
        $("event-banner-icon").textContent = ev.icon;
        $("event-banner-text").textContent = `${ev.name}: ${ev.desc}`;
        $("event-banner-timer").textContent = ev.duration + "s";
        SC.updateState({ eventId: ev.id });
        A.rare();
        addToast(`EVENT: ${ev.name}!`, "toast-achievement");
      }
    }

    // Auto fishing tick
    if (save.settings.autoFishOn && save.upgrades.auto_fish > 0 && phase === "idle" && !activePanel) {
      startCast();
    }
  }

  function updateHUD() {
    $("hud-cash").textContent = fmtNum(save.cash);
    $("hud-level").textContent = save.level;
    const pct = Math.min(100, (save.exp / expNeeded(save.level)) * 100);
    $("hud-exp-bar").style.width = pct + "%";
    $("hud-location-name").textContent = getLocation().name;

    $("nav-inv-count").textContent = `${getInvCount()}/${getInvCapacity()}`;
    const colPct = Math.round((Object.keys(save.collection).length / D.ITEMS.length) * 100);
    $("nav-col-pct").textContent = `${colPct}%`;

    const sb = $("streak-badge");
    sb.classList.toggle("hidden", save.stats.streak < 2);
    $("hud-streak").textContent = save.stats.streak;

    const autoBtn = $("btn-auto-toggle");
    const hasAuto = save.upgrades.auto_fish > 0;
    autoBtn.classList.toggle("auto-on", hasAuto && save.settings.autoFishOn);
    $("auto-status-text").textContent = !hasAuto ? "AUTO: LOCKED" : (save.settings.autoFishOn ? "AUTO: ON" : "AUTO: OFF");

    const claimable = save.missions.filter((m) => !m.claimed && m.progress >= m.target).length;
    $("mission-badge-count").textContent = claimable;

    $("btn-fish").disabled = phase !== "idle";
    const reelBtn = $("btn-reel");
    reelBtn.disabled = phase !== "bite";
    reelBtn.classList.toggle("active-bite", phase === "bite");
  }

  // PANEL RENDERERS
  function openPanel(name) {
    A.unlock();
    A.click();
    activePanel = name;
    $("panel-backdrop").classList.remove("hidden");
    renderPanel();
  }

  function closePanel() {
    A.click();
    activePanel = null;
    $("panel-backdrop").classList.add("hidden");
  }

  function renderPanel() {
    const title = $("panel-title");
    const body = $("panel-body");
    if (!activePanel) return;

    if (activePanel === "inventory") {
      title.textContent = `BAG (${getInvCount()}/${getInvCapacity()})`;
      const entries = Object.entries(save.inventory).filter(([, v]) => v.qty > 0);
      const filtered = entries.filter(([id]) => invFilter === "all" || D.ITEM_MAP[id]?.rarity === invFilter);
      const sellAllValue = entries.reduce((sum, [id, v]) => {
        if (v.protected) return sum;
        const it = D.ITEM_MAP[id];
        return sum + (it ? calcItemValue(it) * v.qty : 0);
      }, 0);

      body.innerHTML = `
        <div class="panel-toolbar">
          <select id="inv-filter" class="pixel-select">
            <option value="all">All Rarities</option>
            ${D.RARITIES.map((r) => `<option value="${r.id}" ${invFilter === r.id ? "selected" : ""}>${r.name}</option>`).join("")}
          </select>
          <button id="btn-sell-all" class="pixel-btn btn-gold" ${sellAllValue <= 0 ? "disabled" : ""}>SELL UNLOCKED ($${fmtNum(sellAllValue)})</button>
        </div>
        ${filtered.length === 0 ? `<p class="center-text offline-sub">Your bag is suspiciously empty. Go fish up a fridge!</p>` : `
        <div class="card-grid">
          ${filtered.map(([id, v]) => {
            const it = D.ITEM_MAP[id];
            const r = D.RARITY_MAP[it.rarity];
            const val = calcItemValue(it);
            return `
              <div class="item-card ${v.protected ? "protected" : ""}">
                <span class="item-qty">x${v.qty}</span>
                <span class="lock-indicator">${v.protected ? "🔒" : ""}</span>
                <img class="item-sprite-img" src="${S.getDataURL(id)}" alt="${it.name}" />
                <span class="rarity-tag" style="background:${r.color}">${r.name}</span>
                <div class="item-name">${it.name}</div>
                <div style="font-size:8px;color:#c77c00">$${fmtNum(val)} ea</div>
                <div class="card-btn-row">
                  <button class="mini-btn btn-secondary" data-protect="${id}">${v.protected ? "UNKEEP" : "KEEP"}</button>
                  <button class="mini-btn btn-gold" data-sell="${id}" ${v.protected ? "disabled" : ""}>SELL 1</button>
                </div>
              </div>
            `;
          }).join("")}
        </div>`}
      `;

      $("inv-filter").onchange = (e) => { invFilter = e.target.value; renderPanel(); };
      $("btn-sell-all").onclick = () => {
        let earned = 0, soldQty = 0;
        for (const [id, v] of Object.entries(save.inventory)) {
          if (v.protected || v.qty <= 0) continue;
          const it = D.ITEM_MAP[id];
          earned += calcItemValue(it) * v.qty;
          soldQty += v.qty;
          delete save.inventory[id];
        }
        if (soldQty > 0) {
          gainCash(earned);
          save.stats.totalSold += soldQty;
          progressMissions("sell", soldQty);
          A.sell();
          addToast(`Sold ${soldQty} items for $${fmtNum(earned)}!`);
          updateHUD(); persist(); renderPanel();
        }
      };
      body.querySelectorAll("[data-protect]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.protect;
          save.inventory[id].protected = !save.inventory[id].protected;
          A.click(); persist(); renderPanel();
        };
      });
      body.querySelectorAll("[data-sell]").forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.sell;
          const entry = save.inventory[id];
          if (!entry || entry.protected || entry.qty <= 0) return;
          const val = calcItemValue(D.ITEM_MAP[id]);
          entry.qty--;
          if (entry.qty <= 0) delete save.inventory[id];
          gainCash(val);
          save.stats.totalSold++;
          progressMissions("sell", 1);
          A.sell();
          updateHUD(); persist(); renderPanel();
        };
      });
    }

    else if (activePanel === "shop") {
      title.textContent = "UPGRADE SHOP";
      body.innerHTML = `
        <div class="tab-bar">
          <button class="tab-btn ${activeShopTab === "rods" ? "active" : ""}" data-tab="rods">🎣 FISHING RODS</button>
          <button class="tab-btn ${activeShopTab === "upgrades" ? "active" : ""}" data-tab="upgrades">⚙️ EQUIPMENT</button>
        </div>
        <div class="row-list" id="shop-list"></div>
      `;
      body.querySelectorAll("[data-tab]").forEach((b) => {
        b.onclick = () => { activeShopTab = b.dataset.tab; A.click(); renderPanel(); };
      });
      const list = $("shop-list");
      if (activeShopTab === "rods") {
        list.innerHTML = D.RODS.map((rod) => {
          const owned = save.ownedRods.includes(rod.id);
          const equipped = save.equippedRod === rod.id;
          return `
            <div class="list-card ${equipped ? "equipped" : ""}">
              <div class="list-card-info">
                <div class="list-card-title" style="display:flex;align-items:center;gap:6px">
                  <span style="display:inline-block;width:12px;height:12px;background:${rod.color};border:2px solid #14213d"></span>
                  ${rod.name}
                </div>
                <div class="list-card-sub">${rod.desc}</div>
                <div class="list-card-meta">Value x${rod.valueMult} | Luck +${Math.round(rod.luck * 100)}% | Crit ${Math.round(rod.crit * 100)}%</div>
              </div>
              ${equipped
                ? `<button class="pixel-btn btn-green" disabled>EQUIPPED</button>`
                : owned
                  ? `<button class="pixel-btn btn-secondary" data-equip="${rod.id}">EQUIP</button>`
                  : `<button class="pixel-btn btn-gold" data-buy-rod="${rod.id}" ${save.cash < rod.cost ? "disabled" : ""}>$${fmtNum(rod.cost)}</button>`
              }
            </div>`;
        }).join("");
        list.querySelectorAll("[data-equip]").forEach((b) => {
          b.onclick = () => {
            save.equippedRod = b.dataset.equip;
            SC.updateState({ rodColor: getRod().color });
            A.click(); updateHUD(); persist(); renderPanel();
          };
        });
        list.querySelectorAll("[data-buy-rod]").forEach((b) => {
          b.onclick = () => {
            const rod = D.RODS.find((r) => r.id === b.dataset.buyRod);
            if (!rod || save.cash < rod.cost) return;
            save.cash -= rod.cost;
            save.ownedRods.push(rod.id);
            save.equippedRod = rod.id;
            SC.updateState({ rodColor: rod.color });
            A.upgrade();
            addToast(`Bought & equipped ${rod.name}!`);
            updateHUD(); persist(); renderPanel();
          };
        });
      } else {
        list.innerHTML = D.UPGRADES.map((u) => {
          const lvl = save.upgrades[u.id] || 0;
          const maxed = lvl >= u.maxLevel;
          const cost = getUpgradeCost(u);
          return `
            <div class="list-card">
              <div class="list-card-info">
                <div class="list-card-title">${u.icon} ${u.name} (LV ${lvl}/${u.maxLevel})</div>
                <div class="list-card-sub">${u.desc}</div>
                <div class="mini-progress"><div class="mini-progress-fill" style="width:${(lvl / u.maxLevel) * 100}%"></div></div>
              </div>
              <button class="pixel-btn btn-gold" data-buy-upg="${u.id}" ${(maxed || save.cash < cost) ? "disabled" : ""}>
                ${maxed ? "MAXED" : "$" + fmtNum(cost)}
              </button>
            </div>`;
        }).join("");
        list.querySelectorAll("[data-buy-upg]").forEach((b) => {
          b.onclick = () => {
            const u = D.UPGRADES.find((x) => x.id === b.dataset.buyUpg);
            const lvl = save.upgrades[u.id] || 0;
            const cost = getUpgradeCost(u);
            if (!u || lvl >= u.maxLevel || save.cash < cost) return;
            save.cash -= cost;
            save.upgrades[u.id] = lvl + 1;
            if (u.id === "auto_fish" && lvl === 0) save.settings.autoFishOn = true;
            A.upgrade();
            addToast(`Upgraded ${u.name} to Lv ${lvl + 1}!`);
            updateHUD(); persist(); renderPanel();
          };
        });
      }
    }

    else if (activePanel === "collection") {
      const discoveredCount = Object.keys(save.collection).length;
      const pct = Math.round((discoveredCount / D.ITEMS.length) * 100);
      title.textContent = `COLLECTION (${discoveredCount}/${D.ITEMS.length} · ${pct}%)`;

      let items = D.ITEMS.filter((it) => colFilter === "all" || it.rarity === colFilter);
      if (colSort === "rarity_desc") items.sort((a, b) => D.RARITY_MAP[b.rarity].rank - D.RARITY_MAP[a.rarity].rank);
      if (colSort === "value_desc") items.sort((a, b) => b.baseValue - a.baseValue);
      if (colSort === "value_asc") items.sort((a, b) => a.baseValue - b.baseValue);

      body.innerHTML = `
        <div class="panel-toolbar">
          <select id="col-filter" class="pixel-select">
            <option value="all">All Rarities</option>
            ${D.RARITIES.map((r) => `<option value="${r.id}" ${colFilter === r.id ? "selected" : ""}>${r.name}</option>`).join("")}
          </select>
          <select id="col-sort" class="pixel-select">
            <option value="rarity_desc" ${colSort === "rarity_desc" ? "selected" : ""}>Sort: Rarity</option>
            <option value="value_desc" ${colSort === "value_desc" ? "selected" : ""}>Sort: Value High</option>
            <option value="value_asc" ${colSort === "value_asc" ? "selected" : ""}>Sort: Value Low</option>
          </select>
        </div>
        <div class="card-grid">
          ${items.map((it) => {
            const entry = save.collection[it.id];
            const found = !!entry;
            const r = D.RARITY_MAP[it.rarity];
            return `
              <div class="item-card ${found ? "" : "undiscovered"}">
                ${found ? `<span class="item-qty">x${entry.count}</span>` : ""}
                <img class="item-sprite-img" src="${S.getDataURL(it.id, !found)}" alt="${found ? it.name : "Undiscovered"}" />
                <span class="rarity-tag" style="background:${r.color}">${r.name}</span>
                <div class="item-name">${found ? it.name : "???"}</div>
                <p class="item-desc">${found ? `"${it.desc}"` : "Keep fishing to discover this mystery!"}</p>
                ${found ? `<div style="font-size:7px;color:#c77c00">Base: $${fmtNum(it.baseValue)}</div>` : ""}
              </div>`;
          }).join("")}
        </div>
      `;
      $("col-filter").onchange = (e) => { colFilter = e.target.value; renderPanel(); };
      $("col-sort").onchange = (e) => { colSort = e.target.value; renderPanel(); };
    }

    else if (activePanel === "locations") {
      title.textContent = "FISHING LOCATIONS";
      body.innerHTML = `<div class="row-list">${D.LOCATIONS.map((loc) => {
        const unlocked = save.unlockedLocations.includes(loc.id);
        const active = save.locationId === loc.id;
        const canBuy = save.cash >= loc.unlockCost && save.level >= loc.unlockLevel;
        return `
          <div class="list-card ${active ? "equipped" : (!unlocked ? "locked-card" : "")}">
            <img class="loc-preview" src="${SC.renderLocationPreview(loc)}" alt="${loc.name}" />
            <div class="list-card-info">
              <div class="list-card-title">${loc.name}</div>
              <div class="list-card-sub">${loc.desc}</div>
              <div class="list-card-meta">Value x${loc.valueBonus} | Luck +${Math.round(loc.luckBonus * 100)}% ${!unlocked ? `| Req: LV ${loc.unlockLevel}` : ""}</div>
            </div>
            ${active
              ? `<button class="pixel-btn btn-green" disabled>HERE</button>`
              : unlocked
                ? `<button class="pixel-btn btn-secondary" data-travel="${loc.id}">TRAVEL</button>`
                : `<button class="pixel-btn btn-gold" data-unlock-loc="${loc.id}" ${!canBuy ? "disabled" : ""}>$${fmtNum(loc.unlockCost)}</button>`
            }
          </div>`;
      }).join("")}</div>`;

      body.querySelectorAll("[data-travel]").forEach((b) => {
        b.onclick = () => {
          save.locationId = b.dataset.travel;
          SC.updateState({ locationId: save.locationId });
          A.click();
          addToast(`Traveled to ${getLocation().name}!`);
          updateHUD(); persist(); closePanel();
        };
      });
      body.querySelectorAll("[data-unlock-loc]").forEach((b) => {
        b.onclick = () => {
          const loc = D.LOCATIONS.find((l) => l.id === b.dataset.unlockLoc);
          if (!loc || save.cash < loc.unlockCost || save.level < loc.unlockLevel) return;
          save.cash -= loc.unlockCost;
          save.unlockedLocations.push(loc.id);
          save.locationId = loc.id;
          SC.updateState({ locationId: loc.id });
          checkAchievements();
          A.achievement();
          addToast(`Unlocked ${loc.name}!`, "toast-achievement");
          updateHUD(); persist(); renderPanel();
        };
      });
    }

    else if (activePanel === "missions") {
      title.textContent = "MISSIONS & ACHIEVEMENTS";
      body.innerHTML = `
        <div class="tab-bar">
          <button class="tab-btn ${activeMissionTab === "daily" ? "active" : ""}" data-mtab="daily">📋 DAILY MISSIONS</button>
          <button class="tab-btn ${activeMissionTab === "ach" ? "active" : ""}" data-mtab="ach">🏆 ACHIEVEMENTS (${save.achievements.length}/${D.ACHIEVEMENTS.length})</button>
        </div>
        <div class="row-list" id="mission-list"></div>
      `;
      body.querySelectorAll("[data-mtab]").forEach((b) => {
        b.onclick = () => { activeMissionTab = b.dataset.mtab; A.click(); renderPanel(); };
      });
      const list = $("mission-list");
      if (activeMissionTab === "daily") {
        list.innerHTML = save.missions.map((m) => {
          const done = m.progress >= m.target;
          return `
            <div class="list-card ${m.claimed ? "equipped" : ""}">
              <div class="list-card-info">
                <div class="list-card-title">${m.title} (${m.progress}/${m.target})</div>
                <div class="list-card-meta">Reward: $${fmtNum(m.rewardCash)} + ${m.rewardExp} EXP</div>
                <div class="mini-progress"><div class="mini-progress-fill" style="width:${(m.progress / m.target) * 100}%"></div></div>
              </div>
              <button class="pixel-btn ${done && !m.claimed ? "btn-gold" : "btn-secondary"}" data-claim-m="${m.id}" ${(!done || m.claimed) ? "disabled" : ""}>
                ${m.claimed ? "CLAIMED" : done ? "CLAIM" : "IN PROG"}
              </button>
            </div>`;
        }).join("");
        list.querySelectorAll("[data-claim-m]").forEach((b) => {
          b.onclick = () => {
            const m = save.missions.find((x) => x.id === b.dataset.claimM);
            if (!m || m.claimed || m.progress < m.target) return;
            m.claimed = true;
            gainCash(m.rewardCash);
            gainExp(m.rewardExp);
            A.achievement();
            addToast(`Mission Complete! +$${fmtNum(m.rewardCash)}`);
            updateHUD(); persist(); renderPanel();
          };
        });
      } else {
        list.innerHTML = D.ACHIEVEMENTS.map((a) => {
          const unlocked = save.achievements.includes(a.id);
          return `
            <div class="list-card ${unlocked ? "equipped" : "locked-card"}">
              <div style="font-size:22px">${a.icon}</div>
              <div class="list-card-info">
                <div class="list-card-title">${a.name}</div>
                <div class="list-card-sub">${a.desc}</div>
                <div class="list-card-meta">Bonus: $${fmtNum(a.rewardCash)} + ${a.rewardExp} EXP</div>
              </div>
              <span class="rarity-tag" style="background:${unlocked ? "#4caf50" : "#8d99ae"}">${unlocked ? "DONE" : "LOCKED"}</span>
            </div>`;
        }).join("");
      }
    }

    else if (activePanel === "stats") {
      title.textContent = "FISHING STATS";
      const rarest = save.stats.rarestItemId ? D.ITEM_MAP[save.stats.rarestItemId] : null;
      const mins = Math.floor(save.stats.totalFishSeconds / 60);
      body.innerHTML = `
        <div class="stat-grid">
          <div class="stat-box"><div class="stat-box-val">${fmtNum(save.stats.totalCatches)}</div><div class="stat-box-lbl">TOTAL CATCHES</div></div>
          <div class="stat-box"><div class="stat-box-val">$${fmtNum(save.totalCashEarned)}</div><div class="stat-box-lbl">TOTAL EARNED</div></div>
          <div class="stat-box"><div class="stat-box-val">${save.stats.bestStreak}</div><div class="stat-box-lbl">BEST STREAK</div></div>
          <div class="stat-box"><div class="stat-box-val">${Object.keys(save.collection).length}/${D.ITEMS.length}</div><div class="stat-box-lbl">DISCOVERED</div></div>
          <div class="stat-box"><div class="stat-box-val">${mins}m</div><div class="stat-box-lbl">TIME PLAYED</div></div>
          <div class="stat-box"><div class="stat-box-val">${rarest ? rarest.name : "None"}</div><div class="stat-box-lbl">RAREST FIND</div></div>
        </div>
        <div class="list-card-title">RECENT CATCH HISTORY</div>
        <div class="row-list">
          ${save.stats.history.length === 0 ? `<div class="offline-sub">Nothing caught yet!</div>` :
            save.stats.history.slice(0, 12).map((h) => {
              const it = D.ITEM_MAP[h.id];
              const r = D.RARITY_MAP[it.rarity];
              return `<div class="list-card" style="padding:6px 10px">
                <img src="${S.getDataURL(h.id)}" style="width:28px;height:28px;image-rendering:pixelated" alt="" />
                <div class="list-card-info"><div class="list-card-title">${it.name} ${h.isCrit ? "⚡" : ""}</div></div>
                <span class="rarity-tag" style="background:${r.color}">${r.name}</span>
                <span style="font-size:8px;color:#c77c00">$${fmtNum(h.value)}</span>
              </div>`;
            }).join("")}
        </div>
      `;
    }

    else if (activePanel === "settings") {
      title.textContent = "SETTINGS & SAVE";
      body.innerHTML = `
        <div class="setting-row">
          <span>🎵 Music Volume</span>
          <input id="set-music" type="range" min="0" max="1" step="0.05" value="${save.settings.musicVol}" />
        </div>
        <div class="setting-row">
          <span>🔊 SFX Volume</span>
          <input id="set-sfx" type="range" min="0" max="1" step="0.05" value="${save.settings.sfxVol}" />
        </div>
        <div class="setting-row">
          <span>⚡ Quick Fishing</span>
          <button id="set-quick" class="pixel-btn ${save.settings.quickFish ? "btn-green" : "btn-secondary"}">${save.settings.quickFish ? "ON" : "OFF"}</button>
        </div>
        <div class="setting-row">
          <span>✨ Reduce Animations</span>
          <button id="set-anim" class="pixel-btn ${save.settings.reduceAnim ? "btn-green" : "btn-secondary"}">${save.settings.reduceAnim ? "ON" : "OFF"}</button>
        </div>
        <div class="setting-row">
          <span>💾 Save Game Now</span>
          <button id="set-save" class="pixel-btn btn-gold">SAVE</button>
        </div>
        <div class="setting-row">
          <span>🗑️ Reset Progress</span>
          <button id="set-reset" class="pixel-btn btn-danger">RESET</button>
        </div>
        <p class="center-text" style="font-size:7px;color:#556688;margin-top:14px">USELESS FISHING v1.0.0 · LocalStorage Auto-Save Enabled</p>
      `;

      $("set-music").oninput = (e) => { save.settings.musicVol = +e.target.value; A.setVolumes(save.settings.musicVol, save.settings.sfxVol); persist(); };
      $("set-sfx").oninput = (e) => { save.settings.sfxVol = +e.target.value; A.setVolumes(save.settings.musicVol, save.settings.sfxVol); persist(); };
      $("set-quick").onclick = () => { save.settings.quickFish = !save.settings.quickFish; A.click(); persist(); renderPanel(); };
      $("set-anim").onclick = () => {
        save.settings.reduceAnim = !save.settings.reduceAnim;
        document.body.classList.toggle("reduce-anim", save.settings.reduceAnim);
        SC.updateState({ reduceAnim: save.settings.reduceAnim });
        A.click(); persist(); renderPanel();
      };
      $("set-save").onclick = () => { persist(); A.upgrade(); addToast("Game saved manually!"); };
      $("set-reset").onclick = () => { $("confirm-modal").classList.remove("hidden"); };
    }
  }

  function checkOfflineRewards() {
    const awaySec = Math.floor((Date.now() - (save.lastSavedAt || Date.now())) / 1000);
    if (awaySec < 60) return;
    const cappedSec = Math.min(awaySec, 8 * 3600);
    const rateBoost = 1 + (save.upgrades.offline_prog || 0) * 0.45 + (save.upgrades.auto_fish || 0) * 0.25;
    const catches = Math.max(1, Math.floor((cappedSec / 45) * rateBoost));
    const avgVal = 12 * getRod().valueMult * getLocation().valueBonus;
    const cash = Math.floor(catches * avgVal * 0.55);
    const exp = Math.floor(catches * 4);
    pendingOffline = { catches, cash, exp };

    const mins = Math.floor(cappedSec / 60);
    $("offline-time").textContent = mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`;
    $("offline-catches").textContent = fmtNum(catches);
    $("offline-cash").textContent = "$" + fmtNum(cash);
    $("offline-exp").textContent = "+" + fmtNum(exp);
    $("offline-modal").classList.remove("hidden");
  }

  // BIND EVENTS & INIT
  function init() {
    SC.init($("game-canvas"));
    SC.updateState({
      locationId: save.locationId,
      rodColor: getRod().color,
      reduceAnim: save.settings.reduceAnim
    });
    SC.start();
    document.body.classList.toggle("reduce-anim", save.settings.reduceAnim);
    A.setVolumes(save.settings.musicVol, save.settings.sfxVol);

    $("btn-fish").onclick = startCast;
    $("btn-reel").onclick = () => doReel(false);
    $("btn-catch-keep").onclick = () => finishCatch("keep");
    $("btn-catch-sell").onclick = () => finishCatch("sell");
    $("btn-settings").onclick = () => openPanel("settings");
    $("btn-missions").onclick = () => openPanel("missions");
    $("btn-stats").onclick = () => openPanel("stats");
    $("btn-panel-close").onclick = closePanel;
    $("panel-backdrop").onclick = (e) => { if (e.target.id === "panel-backdrop") closePanel(); };

    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.onclick = () => openPanel(btn.dataset.panel);
    });

    $("btn-auto-toggle").onclick = () => {
      if (save.upgrades.auto_fish <= 0) {
        addToast("Buy Auto Fishing in the Shop first!");
        openPanel("shop");
        return;
      }
      save.settings.autoFishOn = !save.settings.autoFishOn;
      A.click();
      addToast(`Auto Fishing ${save.settings.autoFishOn ? "ENABLED" : "PAUSED"}`);
      updateHUD(); persist();
    };

    $("btn-claim-offline").onclick = () => {
      if (pendingOffline) {
        gainCash(pendingOffline.cash);
        gainExp(pendingOffline.exp);
        save.stats.totalCatches += pendingOffline.catches;
        A.achievement();
        pendingOffline = null;
      }
      $("offline-modal").classList.add("hidden");
      updateHUD(); persist();
    };

    $("btn-confirm-cancel").onclick = () => $("confirm-modal").classList.add("hidden");
    $("btn-confirm-yes").onclick = () => {
      localStorage.removeItem(SAVE_KEY);
      save = defaultState();
      pendingCatch = null;
      phase = "idle";
      SC.updateState({ locationId: save.locationId, rodColor: getRod().color, phase: "idle", caughtSprite: null });
      $("confirm-modal").classList.add("hidden");
      $("catch-overlay").classList.add("hidden");
      closePanel();
      updateHUD();
      addToast("Save reset! Back to the Normal Pond.");
    };

    // Keyboard support
    window.addEventListener("keydown", (e) => {
      if (activePanel) {
        if (e.key === "Escape") closePanel();
        return;
      }
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        if (pendingCatch) finishCatch("keep");
        else if (phase === "idle") startCast();
        else if (phase === "bite") doReel(false);
      }
    });

    setInterval(tickWorld, 1000);
    setInterval(persist, 15000);
    window.addEventListener("beforeunload", persist);

    updateHUD();
    setDialogue("idle");
    checkOfflineRewards();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
