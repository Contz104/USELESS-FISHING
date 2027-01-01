// USELESS FISHING v1.0.0 — Complete Game Data Database
window.UF_DATA = (() => {
  const RARITIES = [
    { id: "common", name: "Common", rank: 0, color: "#8d99ae", weight: 52, valueMult: 1, exp: 6, glow: "#cfd8dc", fanfare: "catch" },
    { id: "uncommon", name: "Uncommon", rank: 1, color: "#2ec4b6", weight: 25, valueMult: 1.8, exp: 12, glow: "#80ed99", fanfare: "catch" },
    { id: "rare", name: "Rare", rank: 2, color: "#3a86ff", weight: 12.5, valueMult: 3.5, exp: 26, glow: "#6ec6ff", fanfare: "rare" },
    { id: "epic", name: "Epic", rank: 3, color: "#9b5de5", weight: 6, valueMult: 7.5, exp: 55, glow: "#c77dff", fanfare: "rare" },
    { id: "legendary", name: "Legendary", rank: 4, color: "#ff9f1c", weight: 2.8, valueMult: 18, exp: 120, glow: "#ffd54f", fanfare: "legendary" },
    { id: "mythical", name: "Mythical", rank: 5, color: "#ff2e63", weight: 1.15, valueMult: 45, exp: 260, glow: "#ff8fab", fanfare: "legendary" },
    { id: "cosmic", name: "Cosmic", rank: 6, color: "#00b4d8", weight: 0.42, valueMult: 120, exp: 600, glow: "#00f5d4", fanfare: "absurd" },
    { id: "absurd", name: "ABSURD", rank: 7, color: "#ff00ff", weight: 0.13, valueMult: 380, exp: 1500, glow: "#ff00ff", fanfare: "absurd" }
  ];

  const RARITY_MAP = {};
  RARITIES.forEach((r) => (RARITY_MAP[r.id] = r));

  const LOCATIONS = [
    {
      id: "normal_pond",
      name: "Normal Pond",
      desc: "A peaceful pond packed with questionable everyday clutter.",
      unlockCost: 0,
      unlockLevel: 1,
      valueBonus: 1,
      luckBonus: 0,
      rarityBoost: 0,
      skyTop: "#6ec6ff",
      skyBot: "#b8ebff",
      waterTop: "#1e88e5",
      waterBot: "#0d47a1",
      ground: "#4caf50",
      groundDark: "#2e7d32"
    },
    {
      id: "forgotten_lake",
      name: "Forgotten Lake",
      desc: "Old electronics, lost furniture, and mildly cursed sofas.",
      unlockCost: 350,
      unlockLevel: 3,
      valueBonus: 1.65,
      luckBonus: 0.12,
      rarityBoost: 1,
      skyTop: "#7fa7c9",
      skyBot: "#cfe3f2",
      waterTop: "#2b6f8a",
      waterBot: "#123447",
      ground: "#3f7a4c",
      groundDark: "#244c2d"
    },
    {
      id: "industrial_river",
      name: "Industrial River",
      desc: "Heavy machinery, suspicious barrels, and glowing pipes.",
      unlockCost: 1800,
      unlockLevel: 6,
      valueBonus: 2.8,
      luckBonus: 0.24,
      rarityBoost: 2,
      skyTop: "#8e9aa8",
      skyBot: "#d9c9a8",
      waterTop: "#3d7c68",
      waterBot: "#1e4237",
      ground: "#6c6f78",
      groundDark: "#41454d"
    },
    {
      id: "deep_ocean",
      name: "Deep Ocean",
      desc: "Sunken treasure, ancient relics, and giant golden weirdos.",
      unlockCost: 8500,
      unlockLevel: 10,
      valueBonus: 5.0,
      luckBonus: 0.4,
      rarityBoost: 3,
      skyTop: "#214b8c",
      skyBot: "#5c9ce6",
      waterTop: "#0f4c81",
      waterBot: "#071d3a",
      ground: "#d4b46c",
      groundDark: "#9c7f43"
    },
    {
      id: "alien_ocean",
      name: "Alien Ocean",
      desc: "Extraterrestrial tech, twin moons, and confused aliens.",
      unlockCost: 36000,
      unlockLevel: 15,
      valueBonus: 9.5,
      luckBonus: 0.65,
      rarityBoost: 4.5,
      skyTop: "#2c1654",
      skyBot: "#7b2cbf",
      waterTop: "#13b5a4",
      waterBot: "#0a4c57",
      ground: "#6b3fa0",
      groundDark: "#401f6b"
    },
    {
      id: "dimension_x",
      name: "Dimension X",
      desc: "Physics quit its job here. Expect cosmic nonsense.",
      unlockCost: 160000,
      unlockLevel: 20,
      valueBonus: 18,
      luckBonus: 1.0,
      rarityBoost: 6.5,
      skyTop: "#14092b",
      skyBot: "#ff2e63",
      waterTop: "#3a0ca3",
      waterBot: "#10002b",
      ground: "#ff9f1c",
      groundDark: "#8f3b00"
    }
  ];

  const RODS = [
    { id: "wooden_rod", name: "Wooden Rod", cost: 0, color: "#9c6644", luck: 0, speed: 0, valueMult: 1.0, crit: 0.05, reelBonus: 0, desc: "Basically a tree branch with hope." },
    { id: "basic_rod", name: "Basic Rod", cost: 120, color: "#b08968", luck: 0.08, speed: 0.08, valueMult: 1.18, crit: 0.08, reelBonus: 4, desc: "Now with actual string!" },
    { id: "iron_rod", name: "Iron Rod", cost: 650, color: "#8d99ae", luck: 0.18, speed: 0.15, valueMult: 1.45, crit: 0.11, reelBonus: 7, desc: "Heavy enough to lift a sofa." },
    { id: "pro_rod", name: "Professional Rod", cost: 2800, color: "#3a86ff", luck: 0.3, speed: 0.23, valueMult: 1.9, crit: 0.15, reelBonus: 10, desc: "Certified by confused fish." },
    { id: "golden_rod", name: "Golden Rod", cost: 12000, color: "#ffd54f", luck: 0.45, speed: 0.31, valueMult: 2.6, crit: 0.19, reelBonus: 13, desc: "Attracts greed and refrigerators." },
    { id: "quantum_rod", name: "Quantum Rod", cost: 48000, color: "#00f5d4", luck: 0.65, speed: 0.4, valueMult: 3.8, crit: 0.24, reelBonus: 16, desc: "Exists in two ponds at once." },
    { id: "cosmic_rod", name: "Cosmic Rod", cost: 190000, color: "#9b5de5", luck: 0.9, speed: 0.48, valueMult: 5.5, crit: 0.3, reelBonus: 19, desc: "Reels in moons before breakfast." },
    { id: "reality_rod", name: "Reality Breaker Rod", cost: 750000, color: "#ff00ff", luck: 1.25, speed: 0.56, valueMult: 8.5, crit: 0.38, reelBonus: 22, desc: "Banned in 14 dimensions." }
  ];

  const UPGRADES = [
    { id: "luck", name: "Fishing Luck", desc: "Boosts rare catch probability.", baseCost: 60, costMult: 1.75, maxLevel: 20, icon: "🍀" },
    { id: "reel_speed", name: "Reel Speed", desc: "Widens the crit reel zone & bite window.", baseCost: 50, costMult: 1.65, maxLevel: 15, icon: "🌀" },
    { id: "value_bonus", name: "Catch Value Bonus", desc: "+15% sell value per level.", baseCost: 80, costMult: 1.8, maxLevel: 25, icon: "💰" },
    { id: "rare_chance", name: "Rare Item Chance", desc: "Raises odds for Epic to ABSURD tiers.", baseCost: 140, costMult: 1.9, maxLevel: 15, icon: "💎" },
    { id: "fish_speed", name: "Fishing Speed", desc: "Faster bite wait time every cast.", baseCost: 70, costMult: 1.7, maxLevel: 15, icon: "⚡" },
    { id: "auto_fish", name: "Auto Fishing", desc: "Unlocks & speeds up automatic fishing.", baseCost: 220, costMult: 2.0, maxLevel: 10, icon: "🤖" },
    { id: "offline_prog", name: "Offline Progression", desc: "Earn more cash while away.", baseCost: 180, costMult: 1.85, maxLevel: 12, icon: "🌙" },
    { id: "inv_cap", name: "Inventory Capacity", desc: "+10 bag slots per level.", baseCost: 90, costMult: 1.6, maxLevel: 15, icon: "🎒" }
  ];

  // Every item has a unique sprite key rendered in sprites.js
  const ITEMS = [
    // COMMON
    { id: "old_shoe", name: "Old Shoe", rarity: "common", baseValue: 12, locations: ["normal_pond", "forgotten_lake"], desc: "Nobody knows how this got here. It smells like a legendary mistake." },
    { id: "plastic_bottle", name: "Plastic Bottle", rarity: "common", baseValue: 10, locations: ["normal_pond", "industrial_river"], desc: "Contains 2% water and 98% regret." },
    { id: "tin_can", name: "Suspicious Tin Can", rarity: "common", baseValue: 11, locations: ["normal_pond", "industrial_river"], desc: "The label washed off in 1998. Bold choice to keep it." },
    { id: "rubber_duck", name: "Confused Rubber Duck", rarity: "common", baseValue: 15, locations: ["normal_pond", "forgotten_lake"], desc: "It squeaks when you stare at it too long." },
    { id: "broken_spoon", name: "Bent Soup Spoon", rarity: "common", baseValue: 13, locations: ["normal_pond", "forgotten_lake"], desc: "Used once on a bowl of very angry soup." },
    { id: "traffic_cone", name: "Traffic Cone", rarity: "common", baseValue: 18, locations: ["normal_pond", "industrial_river"], desc: "Clearly enforcing underwater parking rules." },
    { id: "wet_sock", name: "Single Wet Sock", rarity: "common", baseValue: 9, locations: ["normal_pond", "forgotten_lake"], desc: "The other half escaped to Dimension X." },
    { id: "cardboard_box", name: "Soggy Cardboard Box", rarity: "common", baseValue: 14, locations: ["normal_pond", "forgotten_lake", "industrial_river"], desc: "A five-star luxury hotel for one tiny crab." },
    { id: "rusty_bolt", name: "Giant Rusty Bolt", rarity: "common", baseValue: 22, locations: ["industrial_river"], desc: "Definitely belonged to an important bridge." },
    { id: "seaweed_wig", name: "Seaweed Wig", rarity: "common", baseValue: 25, locations: ["deep_ocean"], desc: "Surprisingly fashionable at bottom-feeder galas." },
    { id: "space_pebble", name: "Glowing Space Pebble", rarity: "common", baseValue: 40, locations: ["alien_ocean"], desc: "Hums a catchy pop song at midnight." },
    { id: "pixel_crumb", name: "Loose Pixel Crumb", rarity: "common", baseValue: 65, locations: ["dimension_x"], desc: "Someone dropped this off the edge of the screen." },

    // UNCOMMON
    { id: "broken_phone", name: "Broken Phone", rarity: "uncommon", baseValue: 32, locations: ["normal_pond", "forgotten_lake"], desc: "Battery somehow still at 4%. Rice won't save this." },
    { id: "car_tyre", name: "Car Tyre", rarity: "uncommon", baseValue: 38, locations: ["normal_pond", "forgotten_lake", "industrial_river"], desc: "Zero tread, maximum nautical vibes." },
    { id: "garden_gnome", name: "Soggy Garden Gnome", rarity: "uncommon", baseValue: 42, locations: ["normal_pond", "forgotten_lake"], desc: "Smiles like it knows where the missing socks went." },
    { id: "toaster", name: "Underwater Toaster", rarity: "uncommon", baseValue: 45, locations: ["forgotten_lake", "industrial_river"], desc: "Makes soggy toast in record time." },
    { id: "office_chair", name: "Office Chair", rarity: "uncommon", baseValue: 55, locations: ["forgotten_lake", "industrial_river"], desc: "Still spins smoothly. HR denies all involvement." },
    { id: "bowling_ball", name: "Bowling Ball", rarity: "uncommon", baseValue: 48, locations: ["forgotten_lake", "deep_ocean"], desc: "Sank at impressive velocity. Strike!" },
    { id: "hard_hat", name: "Yellow Hard Hat", rarity: "uncommon", baseValue: 52, locations: ["industrial_river"], desc: "Safety first, even when fighting catfish." },
    { id: "message_bottle", name: "Empty Message Bottle", rarity: "uncommon", baseValue: 65, locations: ["deep_ocean"], desc: "The note just says 'read receipts are on'." },
    { id: "alien_snack", name: "Alien Snack Wrapper", rarity: "uncommon", baseValue: 110, locations: ["alien_ocean"], desc: "Flavor: Crispy Nebula Cheese." },
    { id: "gravity_brick", name: "Backwards Gravity Brick", rarity: "uncommon", baseValue: 160, locations: ["dimension_x"], desc: "Falls upward when nobody is looking." },

    // RARE
    { id: "refrigerator", name: "Refrigerator", rarity: "rare", baseValue: 120, locations: ["normal_pond", "forgotten_lake", "industrial_river"], desc: "Still cold. Somehow. Includes one mystery jar." },
    { id: "washing_machine", name: "Washing Machine", rarity: "rare", baseValue: 135, locations: ["forgotten_lake", "industrial_river"], desc: "Spin cycle set to 'oceanic chaos'." },
    { id: "toilet", name: "Porcelain Toilet", rarity: "rare", baseValue: 145, locations: ["forgotten_lake", "industrial_river"], desc: "A true throne for the king of the river." },
    { id: "shopping_cart", name: "Shopping Cart", rarity: "rare", baseValue: 125, locations: ["normal_pond", "forgotten_lake", "industrial_river"], desc: "One wheel still squeaks passionately." },
    { id: "skeleton", name: "Dramatic Skeleton", rarity: "rare", baseValue: 160, locations: ["forgotten_lake", "deep_ocean"], desc: "Waiting for its Uber since 1642." },
    { id: "neon_barrel", name: "Suspicious Barrel", rarity: "rare", baseValue: 175, locations: ["industrial_river"], desc: "Emits a cheerful hum and free Wi-Fi." },
    { id: "gold_compass", name: "Confused Gold Compass", rarity: "rare", baseValue: 210, locations: ["deep_ocean"], desc: "Always points to the nearest snack." },
    { id: "alien_boot", name: "Hovering Alien Boot", rarity: "rare", baseValue: 320, locations: ["alien_ocean"], desc: "Fits size 9 human or size 3 tentacle." },
    { id: "glitch_mug", name: "Infinite Coffee Mug", rarity: "rare", baseValue: 480, locations: ["dimension_x"], desc: "Always lukewarm, never empty." },

    // EPIC
    { id: "treasure_chest", name: "Treasure Chest", rarity: "epic", baseValue: 360, locations: ["normal_pond", "deep_ocean"], desc: "Half gold coins, half wet receipts." },
    { id: "mini_house", name: "Miniature House", rarity: "epic", baseValue: 420, locations: ["normal_pond", "forgotten_lake"], desc: "Rent is somehow still $2,400/month." },
    { id: "arcade_cabinet", name: "Sunken Arcade Cabinet", rarity: "epic", baseValue: 450, locations: ["forgotten_lake", "industrial_river"], desc: "Still holds the high score of 'BOB'." },
    { id: "robot_arm", name: "Factory Robot Arm", rarity: "epic", baseValue: 500, locations: ["industrial_river"], desc: "Politely waves back at you." },
    { id: "kraken_plush", name: "Ancient Kraken Plush", rarity: "epic", baseValue: 640, locations: ["deep_ocean"], desc: "Terrifyingly huggable." },
    { id: "ufo_part", name: "UFO Part", rarity: "epic", baseValue: 820, locations: ["alien_ocean", "deep_ocean"], desc: "Voided warranty after hitting a trout." },
    { id: "portal_toaster", name: "Portal Toaster", rarity: "epic", baseValue: 1150, locations: ["dimension_x", "alien_ocean"], desc: "Toasts bread in the year 2099." },

    // LEGENDARY
    { id: "golden_fish", name: "Giant Golden Fish", rarity: "legendary", baseValue: 1100, locations: ["normal_pond", "deep_ocean"], desc: "The only actual fish here, and it's judging you." },
    { id: "ancient_relic", name: "Ancient Relic", rarity: "legendary", baseValue: 1350, locations: ["forgotten_lake", "deep_ocean"], desc: "Scholars agree it looks very shiny." },
    { id: "mystery_box", name: "Golden Mystery Box", rarity: "legendary", baseValue: 1500, locations: ["normal_pond", "industrial_river", "deep_ocean"], desc: "Contains another slightly smaller mystery box." },
    { id: "alien", name: "Alien", rarity: "legendary", baseValue: 2200, locations: ["alien_ocean", "deep_ocean"], desc: "Refuses to explain how it ended up underwater." },
    { id: "mecha_duck", name: "Mecha Duck MK-IV", rarity: "legendary", baseValue: 1950, locations: ["industrial_river", "alien_ocean"], desc: "Equipped with laser quacks." },
    { id: "chrono_watch", name: "Grandfather Stopwatch", rarity: "legendary", baseValue: 3200, locations: ["dimension_x"], desc: "Ticks sideways on Tuesdays." },

    // MYTHICAL
    { id: "phoenix_egg", name: "Soggy Phoenix Egg", rarity: "mythical", baseValue: 3800, locations: ["normal_pond", "deep_ocean"], desc: "Refuses to hatch until the humidity drops." },
    { id: "poseidon_spoon", name: "Poseidon's Cereal Spoon", rarity: "mythical", baseValue: 4600, locations: ["deep_ocean"], desc: "The trident gets all the press, this gets the crunch." },
    { id: "galactic_pizza", name: "Galactic Pizza Slice", rarity: "mythical", baseValue: 6200, locations: ["alien_ocean"], desc: "Extra cheese from the Milky Way." },
    { id: "unicorn_floatie", name: "Immortal Pool Floatie", rarity: "mythical", baseValue: 5100, locations: ["forgotten_lake", "industrial_river"], desc: "Cannot pop. Scientists are furious." },
    { id: "paradox_cube", name: "Paradox Rubik's Cube", rarity: "mythical", baseValue: 8500, locations: ["dimension_x"], desc: "Solves itself if you pretend you don't care." },

    // COSMIC
    { id: "star_jar", name: "Bottled Shooting Star", rarity: "cosmic", baseValue: 14000, locations: ["deep_ocean", "alien_ocean", "dimension_x"], desc: "Please don't shake before opening." },
    { id: "meteor_donut", name: "Meteorite Donut", rarity: "cosmic", baseValue: 18500, locations: ["alien_ocean", "dimension_x"], desc: "Glazed in genuine stardust." },
    { id: "nebula_cat", name: "Cosmic Floating Cat", rarity: "cosmic", baseValue: 22000, locations: ["alien_ocean", "dimension_x"], desc: "Knocks planets off the cosmic counter." },
    { id: "void_keyboard", name: "RGB Void Keyboard", rarity: "cosmic", baseValue: 26000, locations: ["industrial_river", "dimension_x"], desc: "Pressing Alt+F4 spawns a seagull." },

    // ABSURD
    { id: "the_moon", name: "The Entire Moon", rarity: "absurd", baseValue: 65000, locations: ["normal_pond", "deep_ocean", "alien_ocean", "dimension_x"], desc: "Tides everywhere are suddenly very confused." },
    { id: "pocket_universe", name: "A Pocket-Sized Universe", rarity: "absurd", baseValue: 88000, locations: ["alien_ocean", "dimension_x"], desc: "There's a tiny guy inside fishing for shoes." },
    { id: "alien_passport", name: "Alien Government Passport", rarity: "absurd", baseValue: 74000, locations: ["alien_ocean", "forgotten_lake"], desc: "Stamped by Jupiter, Mars, and Ohio." },
    { id: "black_hole_bottle", name: "A Black Hole in a Bottle", rarity: "absurd", baseValue: 105000, locations: ["dimension_x", "deep_ocean"], desc: "Mildly pulls your eyebrows inward." },
    { id: "time_machine", name: "A Working Time Machine", rarity: "absurd", baseValue: 120000, locations: ["industrial_river", "dimension_x"], desc: "Only travels to last Thursday, but it works!" }
  ];

  const ITEM_MAP = {};
  ITEMS.forEach((it) => (ITEM_MAP[it.id] = it));

  const EVENTS = [
    { id: "golden_water", name: "GOLDEN WATER", icon: "✨", css: "", duration: 40, desc: "Increased rare catch probability!", rarityBonus: 2.2, valueMult: 1.35 },
    { id: "alien_visit", name: "ALIEN VISIT", icon: "🛸", css: "event-alien", duration: 38, desc: "A UFO is hovering above! Space loot boosted!", rarityBonus: 1.8, alienBias: true },
    { id: "fishing_storm", name: "FISHING STORM", icon: "⛈️", css: "event-storm", duration: 35, desc: "Wild waves! Faster bites & bonus EXP!", speedMult: 0.72, expMult: 1.8 },
    { id: "treasure_current", name: "TREASURE CURRENT", icon: "💰", css: "", duration: 38, desc: "All catches sell for +75% cash!", valueMult: 1.75 },
    { id: "reality_glitch", name: "REALITY GLITCH", icon: "🌀", css: "event-glitch", duration: 32, desc: "Impossible items leak from Dimension X!", glitchBias: true, rarityBonus: 2.6 },
    { id: "the_big_one", name: "THE BIG ONE", icon: "🐋", css: "event-bigone", duration: 35, desc: "Something enormous is biting! Massive luck!", rarityBonus: 3.0, valueMult: 1.5 }
  ];

  const ACHIEVEMENTS = [
    { id: "first_catch", name: "First Catch", desc: "Catch your very first useless object.", icon: "🎣", rewardCash: 50, rewardExp: 25 },
    { id: "shoe_collector", name: "Shoe Collector", desc: "Catch 5 Old Shoes.", icon: "👟", rewardCash: 150, rewardExp: 50 },
    { id: "fridge_hunter", name: "Refrigerator Hunter", desc: "Catch a Refrigerator.", icon: "🧊", rewardCash: 350, rewardExp: 100 },
    { id: "alien_encounter", name: "Alien Encounter", desc: "Catch an Alien or Alien Passport.", icon: "👽", rewardCash: 2500, rewardExp: 400 },
    { id: "legendary_discovery", name: "Legendary Discovery", desc: "Discover a Legendary item.", icon: "👑", rewardCash: 1200, rewardExp: 250 },
    { id: "cosmic_fisherman", name: "Cosmic Fisherman", desc: "Discover a Cosmic item.", icon: "🌌", rewardCash: 8000, rewardExp: 1000 },
    { id: "everything_is_trash", name: "Everything Is Trash", desc: "Sell 50 items.", icon: "🗑️", rewardCash: 600, rewardExp: 180 },
    { id: "impossible_catch", name: "The Impossible Catch", desc: "Discover an ABSURD item!", icon: "💥", rewardCash: 25000, rewardExp: 2500 },
    { id: "streak_master", name: "Hot Streak", desc: "Reach a fishing streak of 10.", icon: "🔥", rewardCash: 500, rewardExp: 150 },
    { id: "half_book", name: "Serious Collector", desc: "Discover 50% of the collection.", icon: "📖", rewardCash: 4000, rewardExp: 800 },
    { id: "world_traveler", name: "World Traveler", desc: "Unlock 4 fishing locations.", icon: "🗺️", rewardCash: 3000, rewardExp: 600 },
    { id: "rich_fisherman", name: "Trash Tycoon", desc: "Earn 50,000 total cash.", icon: "🤑", rewardCash: 5000, rewardExp: 900 }
  ];

  const MILESTONES = [
    { count: 10, rewardCash: 250, rewardExp: 100 },
    { count: 20, rewardCash: 1200, rewardExp: 350 },
    { count: 35, rewardCash: 6000, rewardExp: 1000 },
    { count: 50, rewardCash: 25000, rewardExp: 3000 },
    { count: ITEMS.length, rewardCash: 100000, rewardExp: 10000 }
  ];

  const DIALOGUES = {
    idle: [
      "The ocean has questionable inventory.",
      "Are you sure this is a fishing game?",
      "Even the fish are confused.",
      "Somewhere out there, a sofa awaits.",
      "Your fishing rod needs therapy."
    ],
    waiting: [
      "Something is moving underwater...",
      "That doesn't look like a fish.",
      "Please don't be another wet sock...",
      "Holding breath... mostly from suspense.",
      "Wait... is that thing humming?"
    ],
    caught: [
      "Nobody is going to believe this.",
      "You caught somebody's entire living room.",
      "Marine biology is officially broken.",
      "Add that to the museum of nonsense!",
      "Still cleaner than my desk."
    ],
    rare: [
      "WHOA! Your rod is sweating!",
      "The local ducks are applauding!",
      "Call the newspapers immediately!"
    ],
    miss: [
      "It got away! Probably swam off with a coupon.",
      "Too slow! Even a refrigerator moves faster.",
      "Splash! Nothing but emotional damage."
    ],
    alien: [
      "Congratulations. You found an alien.",
      "The UFO looks mildly embarrassed."
    ]
  };

  function generateDailyMissions(dateStr) {
    return [
      { id: "m_catch10", title: "Catch 10 objects", type: "catch", target: 10, progress: 0, rewardCash: 200, rewardExp: 80, claimed: false },
      { id: "m_rare3", title: "Catch 3 Rare+ objects", type: "rare_catch", target: 3, progress: 0, rewardCash: 450, rewardExp: 150, claimed: false },
      { id: "m_sell5", title: "Sell 5 objects", type: "sell", target: 5, progress: 0, rewardCash: 180, rewardExp: 60, claimed: false },
      { id: "m_new1", title: "Discover something new", type: "discover", target: 1, progress: 0, rewardCash: 350, rewardExp: 120, claimed: false },
      { id: "m_loc", title: "Catch 4 items at Normal Pond", type: "loc_normal_pond", target: 4, progress: 0, rewardCash: 220, rewardExp: 90, claimed: false }
    ].map((m) => ({ ...m, date: dateStr }));
  }

  return {
    RARITIES,
    RARITY_MAP,
    LOCATIONS,
    RODS,
    UPGRADES,
    ITEMS,
    ITEM_MAP,
    EVENTS,
    ACHIEVEMENTS,
    MILESTONES,
    DIALOGUES,
    generateDailyMissions
  };
})();
