// USELESS FISHING — Animated Pixel Art Canvas Scene (320x180)
window.UF_SCENE = (() => {
  const W = 320, H = 180;
  let canvas, ctx;
  let t = 0;
  let particles = [];
  let state = {
    locationId: "normal_pond",
    rodColor: "#9c6644",
    phase: "idle", // idle, casting, waiting, bite, reeling, caught, missed
    eventId: null,
    caughtSprite: null,
    caughtProgress: 0,
    reduceAnim: false
  };

  function init(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
  }

  function updateState(partial) {
    Object.assign(state, partial);
  }

  function spawnBurst(x, y, color, count = 14) {
    if (state.reduceAnim) return;
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 0.6 + Math.random() * 2.2;
      particles.push({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 1.2,
        life: 32 + Math.random() * 22,
        color,
        size: Math.random() > 0.5 ? 3 : 2
      });
    }
  }

  function drawSkyAndBg(loc) {
    const grad = ctx.createLinearGradient(0, 0, 0, 108);
    grad.addColorStop(0, loc.skyTop);
    grad.addColorStop(1, loc.skyBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, 108);

    // Sun / Moons / Rift
    if (loc.id === "alien_ocean") {
      ctx.fillStyle = "#e0f7fa"; ctx.fillRect(240, 18, 28, 28);
      ctx.fillStyle = "#80deea"; ctx.fillRect(248, 24, 8, 8);
      ctx.fillStyle = "#ff8fab"; ctx.fillRect(206, 30, 14, 14);
      // Stars
      ctx.fillStyle = "#fff";
      for (let i = 0; i < 18; i++) ctx.fillRect((i * 53) % W, (i * 29) % 72, 2, 2);
    } else if (loc.id === "dimension_x") {
      // Checker sky rift
      for (let y = 0; y < 80; y += 12) {
        for (let x = 0; x < W; x += 20) {
          if (((x / 20) + (y / 12) + Math.floor(t * 0.04)) % 2 === 0) {
            ctx.fillStyle = "rgba(0,245,212,0.12)";
            ctx.fillRect(x, y, 20, 12);
          }
        }
      }
      ctx.fillStyle = "#ff00ff"; ctx.fillRect(230, 16, 32, 32);
      ctx.fillStyle = "#14092b"; ctx.fillRect(236, 22, 20, 20);
      ctx.fillStyle = "#00f5d4"; ctx.fillRect(241, 27, 10, 10);
    } else {
      ctx.fillStyle = loc.id === "deep_ocean" ? "#fff8e7" : "#ffd54f";
      ctx.fillRect(252, 16, 24, 24);
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.fillRect(248, 12, 32, 32);
    }

    // Clouds (except alien/dimX)
    if (loc.id !== "alien_ocean" && loc.id !== "dimension_x") {
      const cx = (t * 0.18) % (W + 80);
      const col = loc.id === "industrial_river" ? "#b0b7c2" : "#fff8e7";
      ctx.fillStyle = col;
      [[cx - 40, 22], [(cx + 120) % (W + 60) - 30, 36], [(cx + 230) % (W + 60) - 30, 18]].forEach(([x, y]) => {
        ctx.fillRect(Math.floor(x), y, 36, 10);
        ctx.fillRect(Math.floor(x) + 8, y - 6, 20, 6);
      });
    }

    // Distant scenery unique to each location
    if (loc.id === "normal_pond") {
      ctx.fillStyle = "#66bb6a"; ctx.fillRect(0, 82, W, 26);
      ctx.fillStyle = "#43a047"; ctx.fillRect(40, 74, 90, 16); ctx.fillRect(190, 70, 110, 20);
      // Cute trees
      [[155, 62], [220, 58], [285, 64]].forEach(([x, y]) => {
        ctx.fillStyle = "#6d4c41"; ctx.fillRect(x + 6, y + 14, 6, 14);
        ctx.fillStyle = "#2e7d32"; ctx.fillRect(x, y, 18, 14);
        ctx.fillStyle = "#4caf50"; ctx.fillRect(x + 2, y + 2, 12, 8);
      });
    } else if (loc.id === "forgotten_lake") {
      ctx.fillStyle = "#355c47"; ctx.fillRect(0, 82, W, 26);
      for (let x = 130; x < 310; x += 28) {
        ctx.fillStyle = "#1b4332";
        ctx.fillRect(x, 60, 16, 28);
        ctx.fillRect(x + 3, 50, 10, 12);
      }
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.fillRect(0, 92, W, 8);
    } else if (loc.id === "industrial_river") {
      ctx.fillStyle = "#4a4e57"; ctx.fillRect(0, 74, W, 34);
      // Factory & smokestacks
      ctx.fillStyle = "#2f333a";
      ctx.fillRect(180, 48, 70, 40);
      ctx.fillRect(195, 24, 10, 24);
      ctx.fillRect(225, 30, 10, 18);
      ctx.fillStyle = "#ffd54f";
      for (let i = 0; i < 4; i++) ctx.fillRect(190 + i * 14, 64, 6, 8);
      // Smoke puffs
      const sy = Math.floor((t * 0.35) % 24);
      ctx.fillStyle = "rgba(220,220,220,0.55)";
      ctx.fillRect(196, 16 - Math.floor(sy * 0.4), 12, 8);
      ctx.fillRect(226, 20 - Math.floor(sy * 0.4), 10, 7);
    } else if (loc.id === "deep_ocean") {
      ctx.fillStyle = "#1565c0"; ctx.fillRect(0, 96, W, 12);
      // Distant lighthouse island
      ctx.fillStyle = "#d4b46c"; ctx.fillRect(220, 88, 60, 16);
      ctx.fillStyle = "#fff8e7"; ctx.fillRect(244, 58, 12, 32);
      ctx.fillStyle = "#ff5c5c"; ctx.fillRect(244, 66, 12, 6); ctx.fillRect(244, 78, 12, 6);
      ctx.fillStyle = "#ffd54f"; ctx.fillRect(242, 54, 16, 4);
    } else if (loc.id === "alien_ocean") {
      ctx.fillStyle = "#3c1a6e"; ctx.fillRect(0, 86, W, 22);
      // Glowing alien crystals
      [[175, 62], [210, 70], [275, 58]].forEach(([x, y]) => {
        ctx.fillStyle = "#00f5d4"; ctx.fillRect(x, y, 8, 28);
        ctx.fillStyle = "#ff00ff"; ctx.fillRect(x + 2, y - 4, 4, 6);
      });
    } else if (loc.id === "dimension_x") {
      // Floating glitch islands
      const bob = Math.floor(Math.sin(t * 0.05) * 3);
      ctx.fillStyle = "#ff9f1c"; ctx.fillRect(185, 58 + bob, 44, 12);
      ctx.fillStyle = "#9b5de5"; ctx.fillRect(193, 70 + bob, 28, 6);
      ctx.fillStyle = "#00f5d4"; ctx.fillRect(260, 44 - bob, 32, 10);
    }
  }

  function drawWater(loc) {
    const grad = ctx.createLinearGradient(0, 106, 0, H);
    grad.addColorStop(0, state.eventId === "golden_water" ? "#ffd54f" : loc.waterTop);
    grad.addColorStop(1, state.eventId === "golden_water" ? "#b87400" : loc.waterBot);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 106, W, H - 106);

    // Animated wave stripes
    ctx.fillStyle = state.eventId === "golden_water" ? "rgba(255,255,200,0.5)" : "rgba(255,255,255,0.22)";
    for (let row = 0; row < 5; row++) {
      const y = 110 + row * 14;
      const offset = Math.floor(t * (0.45 + row * 0.1) + row * 37) % W;
      for (let x = -40; x < W + 40; x += 48) {
        ctx.fillRect(((x + offset) % (W + 48)) - 24, y, 22 - row * 2, 2);
      }
    }

    // THE BIG ONE shadow
    if (state.eventId === "the_big_one") {
      const bx = 175 + Math.sin(t * 0.03) * 28;
      ctx.fillStyle = "rgba(10, 15, 35, 0.55)";
      ctx.fillRect(Math.floor(bx), 132, 74, 24);
      ctx.fillRect(Math.floor(bx) + 12, 122, 46, 12);
    }
  }

  function drawDockAndFisher(loc) {
    // Bank / Grass
    ctx.fillStyle = loc.groundDark; ctx.fillRect(0, 102, 78, 78);
    ctx.fillStyle = loc.ground; ctx.fillRect(0, 96, 76, 10);

    // Wooden dock
    ctx.fillStyle = "#5c3d2e";
    ctx.fillRect(28, 114, 8, 66);
    ctx.fillRect(88, 114, 8, 66);
    ctx.fillStyle = "#9c6644";
    ctx.fillRect(10, 106, 98, 9);
    ctx.fillStyle = "#b08968";
    for (let x = 12; x < 104; x += 10) ctx.fillRect(x, 106, 8, 3);

    // Cute fisherman
    let bobY = Math.sin(t * 0.08) > 0.3 ? 1 : 0;
    if (state.phase === "bite") bobY = Math.floor(Math.sin(t * 0.7) * 2);
    if (state.phase === "caught") bobY = -Math.abs(Math.floor(Math.sin(t * 0.25) * 4));
    const fx = 66, fy = 78 + bobY;

    // Legs
    ctx.fillStyle = "#22355c";
    ctx.fillRect(fx + 2, fy + 20, 5, 8);
    ctx.fillRect(fx + 9, fy + 20, 5, 8);
    // Body / Overalls
    ctx.fillStyle = "#3a86ff";
    ctx.fillRect(fx + 1, fy + 11, 14, 10);
    ctx.fillStyle = "#ff5c5c";
    ctx.fillRect(fx + 3, fy + 11, 10, 4);
    // Head
    ctx.fillStyle = "#ffd6a5";
    ctx.fillRect(fx + 2, fy + 1, 12, 10);
    // Eyes
    ctx.fillStyle = "#14213d";
    ctx.fillRect(fx + 9, fy + 5, 2, 2);
    ctx.fillRect(fx + 13, fy + 5, 1, 2);
    // Hat
    ctx.fillStyle = "#ffd54f";
    ctx.fillRect(fx - 1, fy - 1, 18, 3);
    ctx.fillStyle = "#ffb300";
    ctx.fillRect(fx + 2, fy - 5, 12, 4);

    // Fishing rod
    const rodBend = state.phase === "bite" || state.phase === "reeling" ? 10 : state.phase === "casting" ? -8 : 0;
    const tipX = fx + 46;
    const tipY = fy - 10 + rodBend;
    ctx.strokeStyle = state.rodColor;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(fx + 14, fy + 14);
    ctx.lineTo(tipX, tipY);
    ctx.stroke();

    // Line & Bobber
    if (state.phase === "waiting" || state.phase === "bite" || state.phase === "reeling" || state.phase === "casting") {
      const bobX = state.phase === "casting" ? fx + 65 + Math.sin(t * 0.4) * 10 : 196;
      let bobWaterY = 122 + Math.sin(t * 0.1) * 2;
      if (state.phase === "bite") bobWaterY = 127 + Math.sin(t * 0.9) * 4;
      if (state.phase === "reeling") bobWaterY = 120 + Math.sin(t * 0.6) * 3;

      ctx.strokeStyle = "#fff8e7";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tipX, tipY);
      ctx.quadraticCurveTo((tipX + bobX) / 2, tipY + (state.phase === "bite" ? 40 : 18), bobX, bobWaterY);
      ctx.stroke();

      // Ripple
      ctx.strokeStyle = "rgba(255,255,255,0.55)";
      const rr = (t * 0.4) % 16;
      ctx.strokeRect(Math.floor(bobX - rr), Math.floor(bobWaterY + 2), Math.floor(rr * 2), 3);

      // Bobber
      ctx.fillStyle = "#ff2e63";
      ctx.fillRect(Math.floor(bobX) - 3, Math.floor(bobWaterY) - 4, 6, 4);
      ctx.fillStyle = "#fff";
      ctx.fillRect(Math.floor(bobX) - 3, Math.floor(bobWaterY), 6, 3);
    }
  }

  function drawEventEffects() {
    if (state.eventId === "alien_visit") {
      const ux = 190 + Math.sin(t * 0.03) * 35;
      ctx.fillStyle = "rgba(0, 245, 212, 0.22)";
      ctx.beginPath();
      ctx.moveTo(ux - 10, 42);
      ctx.lineTo(ux + 10, 42);
      ctx.lineTo(ux + 32, 130);
      ctx.lineTo(ux - 32, 130);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#8d99ae";
      ctx.fillRect(Math.floor(ux - 20), 34, 40, 9);
      ctx.fillStyle = "#00f5d4";
      ctx.fillRect(Math.floor(ux - 10), 27, 20, 8);
    } else if (state.eventId === "fishing_storm") {
      ctx.fillStyle = "rgba(180,220,255,0.5)";
      for (let i = 0; i < 28; i++) {
        const rx = (i * 37 + t * 4) % W;
        const ry = (i * 23 + t * 7) % H;
        ctx.fillRect(Math.floor(rx), Math.floor(ry), 2, 7);
      }
    } else if (state.eventId === "reality_glitch") {
      if (Math.random() > 0.72) {
        ctx.fillStyle = Math.random() > 0.5 ? "rgba(255,0,255,0.22)" : "rgba(0,245,212,0.22)";
        ctx.fillRect(0, Math.floor(Math.random() * H), W, 4 + Math.floor(Math.random() * 8));
      }
    }
  }

  function drawCaughtFly() {
    if (state.phase === "caught" && state.caughtSprite) {
      const spr = window.UF_SPRITES.getSpriteCanvas(state.caughtSprite);
      const y = 110 - Math.sin(Math.min(1, state.caughtProgress) * Math.PI * 0.5) * 44;
      ctx.drawImage(spr, 180, Math.floor(y), 32, 32);
    }
  }

  function drawParticles() {
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx;
      pt.y += pt.vy;
      pt.vy += 0.08;
      pt.life--;
      ctx.fillStyle = pt.color;
      ctx.fillRect(Math.floor(pt.x), Math.floor(pt.y), pt.size, pt.size);
      if (pt.life <= 0) particles.splice(i, 1);
    }
  }

  function frame() {
    if (!ctx) return;
    t++;
    const loc = window.UF_DATA.LOCATIONS.find((l) => l.id === state.locationId) || window.UF_DATA.LOCATIONS[0];
    drawSkyAndBg(loc);
    drawWater(loc);
    drawDockAndFisher(loc);
    drawCaughtFly();
    drawEventEffects();
    drawParticles();
    requestAnimationFrame(frame);
  }

  function renderLocationPreview(loc, width = 72, height = 46) {
    const c = document.createElement("canvas");
    c.width = width;
    c.height = height;
    const x = c.getContext("2d");
    x.fillStyle = loc.skyTop; x.fillRect(0, 0, width, 26);
    x.fillStyle = loc.waterTop; x.fillRect(0, 26, width, 20);
    x.fillStyle = loc.ground; x.fillRect(0, 22, 18, 24);
    x.fillStyle = "#9c6644"; x.fillRect(14, 24, 16, 4);
    x.fillStyle = "#ffd54f"; x.fillRect(54, 6, 8, 8);
    return c.toDataURL("image/png");
  }

  return { init, updateState, spawnBurst, start: () => requestAnimationFrame(frame), renderLocationPreview };
})();
