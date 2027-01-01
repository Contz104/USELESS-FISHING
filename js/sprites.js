// USELESS FISHING — Procedural 16x16 Pixel Art Sprite Generator
window.UF_SPRITES = (() => {
  const cache = new Map();
  const silCache = new Map();

  function p(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  }

  function outline(ctx, color = "#14213d") {
    const img = ctx.getImageData(0, 0, 16, 16);
    const d = img.data;
    const toFill = [];
    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const i = (y * 16 + x) * 4;
        if (d[i + 3] > 0) continue;
        const n = [
          [x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]
        ];
        if (n.some(([nx, ny]) => nx >= 0 && nx < 16 && ny >= 0 && ny < 16 && d[(ny * 16 + nx) * 4 + 3] > 0)) {
          toFill.push([x, y]);
        }
      }
    }
    ctx.fillStyle = color;
    for (const [x, y] of toFill) ctx.fillRect(x, y, 1, 1);
  }

  function drawShape(ctx, id) {
    switch (id) {
      case "old_shoe":
        p(ctx, 4, 4, 5, 6, "#8d5b4c"); p(ctx, 3, 9, 10, 3, "#6d4337");
        p(ctx, 3, 12, 10, 1, "#d9c9a8"); p(ctx, 6, 5, 2, 1, "#fff"); p(ctx, 6, 7, 2, 1, "#fff");
        break;
      case "plastic_bottle":
        p(ctx, 6, 2, 4, 2, "#3a86ff"); p(ctx, 5, 4, 6, 9, "#a8e2ff");
        p(ctx, 5, 7, 6, 3, "#3a86ff"); p(ctx, 6, 5, 1, 6, "#fff");
        break;
      case "tin_can":
        p(ctx, 4, 4, 8, 9, "#9aa5b1"); p(ctx, 4, 4, 8, 2, "#cbd2d9");
        p(ctx, 4, 7, 8, 3, "#ff5c5c"); p(ctx, 6, 8, 4, 1, "#ffd54f");
        break;
      case "rubber_duck":
        p(ctx, 6, 3, 5, 4, "#ffd54f"); p(ctx, 3, 7, 9, 5, "#ffd54f");
        p(ctx, 11, 5, 3, 2, "#ff7b00"); p(ctx, 8, 4, 1, 1, "#14213d"); p(ctx, 5, 8, 4, 2, "#ffb300");
        break;
      case "broken_spoon":
        p(ctx, 3, 4, 4, 3, "#cbd2d9"); p(ctx, 4, 5, 2, 1, "#fff");
        p(ctx, 7, 5, 3, 2, "#9aa5b1"); p(ctx, 9, 7, 3, 4, "#9aa5b1");
        break;
      case "traffic_cone":
        p(ctx, 7, 2, 2, 3, "#ff6d00"); p(ctx, 6, 5, 4, 3, "#fff");
        p(ctx, 5, 8, 6, 3, "#ff6d00"); p(ctx, 3, 11, 10, 2, "#ff6d00");
        break;
      case "wet_sock":
        p(ctx, 5, 3, 4, 6, "#fff8e7"); p(ctx, 5, 4, 4, 1, "#ff5c5c");
        p(ctx, 5, 9, 7, 3, "#e0e7ff"); p(ctx, 10, 9, 2, 3, "#6ec6ff");
        break;
      case "cardboard_box":
        p(ctx, 3, 5, 10, 8, "#c68b59"); p(ctx, 3, 5, 10, 2, "#e0a96d");
        p(ctx, 7, 5, 2, 8, "#a47148"); p(ctx, 5, 8, 2, 1, "#fff8e7");
        break;
      case "rusty_bolt":
        p(ctx, 4, 3, 8, 3, "#b5651d"); p(ctx, 6, 6, 4, 7, "#8d5524");
        p(ctx, 6, 8, 4, 1, "#c97b36"); p(ctx, 6, 10, 4, 1, "#c97b36");
        break;
      case "seaweed_wig":
        p(ctx, 4, 4, 8, 4, "#2e7d32"); p(ctx, 3, 7, 3, 6, "#4caf50");
        p(ctx, 10, 7, 3, 6, "#4caf50"); p(ctx, 6, 8, 4, 3, "#81c784");
        break;
      case "space_pebble":
        p(ctx, 4, 5, 8, 7, "#5e60ce"); p(ctx, 5, 4, 6, 2, "#7400b8");
        p(ctx, 6, 7, 2, 2, "#00f5d4"); p(ctx, 9, 9, 2, 1, "#ff00ff");
        break;
      case "pixel_crumb":
        p(ctx, 4, 4, 4, 4, "#ff00ff"); p(ctx, 8, 4, 4, 4, "#00f5d4");
        p(ctx, 4, 8, 4, 4, "#ffd54f"); p(ctx, 8, 8, 4, 4, "#3a86ff");
        break;
      case "broken_phone":
        p(ctx, 5, 2, 6, 12, "#2b2d42"); p(ctx, 6, 3, 4, 8, "#6ec6ff");
        p(ctx, 6, 6, 4, 1, "#14213d"); p(ctx, 8, 4, 1, 5, "#14213d"); p(ctx, 7, 12, 2, 1, "#fff");
        break;
      case "car_tyre":
        p(ctx, 4, 3, 8, 10, "#2b2d42"); p(ctx, 3, 4, 10, 8, "#2b2d42");
        p(ctx, 6, 6, 4, 4, "#8d99ae"); p(ctx, 7, 7, 2, 2, "#2b2d42");
        break;
      case "garden_gnome":
        p(ctx, 6, 2, 4, 4, "#ff2e63"); p(ctx, 5, 6, 6, 3, "#ffd6a5");
        p(ctx, 5, 8, 6, 3, "#fff"); p(ctx, 4, 11, 8, 3, "#3a86ff");
        break;
      case "toaster":
        p(ctx, 3, 6, 10, 7, "#cbd2d9"); p(ctx, 5, 3, 6, 3, "#d4a373");
        p(ctx, 4, 8, 2, 3, "#2b2d42"); p(ctx, 11, 8, 2, 1, "#ff5c5c");
        break;
      case "office_chair":
        p(ctx, 5, 2, 6, 6, "#3a86ff"); p(ctx, 4, 8, 8, 2, "#22355c");
        p(ctx, 7, 10, 2, 3, "#8d99ae"); p(ctx, 4, 12, 8, 1, "#2b2d42");
        break;
      case "bowling_ball":
        p(ctx, 4, 4, 8, 8, "#1d3557"); p(ctx, 5, 3, 6, 10, "#1d3557");
        p(ctx, 3, 5, 10, 6, "#1d3557"); p(ctx, 6, 5, 1, 1, "#fff"); p(ctx, 8, 5, 1, 1, "#fff"); p(ctx, 7, 7, 1, 1, "#fff");
        break;
      case "hard_hat":
        p(ctx, 4, 5, 8, 5, "#ffd54f"); p(ctx, 2, 10, 12, 2, "#ffb300");
        p(ctx, 7, 4, 2, 5, "#fff");
        break;
      case "message_bottle":
        p(ctx, 6, 2, 4, 2, "#8d5b4c"); p(ctx, 4, 4, 8, 9, "#a8e2ff");
        p(ctx, 6, 7, 4, 4, "#fff8e7"); p(ctx, 7, 8, 2, 1, "#c93232");
        break;
      case "alien_snack":
        p(ctx, 4, 3, 8, 10, "#9b5de5"); p(ctx, 5, 5, 6, 5, "#00f5d4");
        p(ctx, 6, 6, 4, 2, "#ffd54f");
        break;
      case "gravity_brick":
        p(ctx, 3, 5, 10, 6, "#ff5c5c"); p(ctx, 4, 6, 8, 1, "#ff9999");
        p(ctx, 7, 2, 2, 2, "#00f5d4"); p(ctx, 7, 12, 2, 2, "#00f5d4");
        break;
      case "refrigerator":
        p(ctx, 4, 2, 8, 12, "#fff8e7"); p(ctx, 4, 6, 8, 1, "#9aa5b1");
        p(ctx, 10, 3, 1, 2, "#6ec6ff"); p(ctx, 10, 8, 1, 3, "#6ec6ff"); p(ctx, 5, 3, 2, 2, "#e3f2fd");
        break;
      case "washing_machine":
        p(ctx, 3, 3, 10, 11, "#e0e7ff"); p(ctx, 3, 3, 10, 2, "#fff");
        p(ctx, 5, 6, 6, 6, "#1e88e5"); p(ctx, 6, 7, 4, 4, "#6ec6ff"); p(ctx, 10, 4, 1, 1, "#ff5c5c");
        break;
      case "toilet":
        p(ctx, 4, 3, 4, 6, "#fff"); p(ctx, 4, 8, 9, 3, "#fff");
        p(ctx, 6, 11, 5, 3, "#e0e7ff"); p(ctx, 8, 8, 4, 1, "#a8e2ff");
        break;
      case "shopping_cart":
        p(ctx, 3, 5, 9, 5, "#9aa5b1"); p(ctx, 4, 6, 7, 3, "#cbd2d9");
        p(ctx, 11, 3, 2, 3, "#ff5c5c"); p(ctx, 4, 11, 2, 2, "#2b2d42"); p(ctx, 10, 11, 2, 2, "#2b2d42");
        break;
      case "skeleton":
        p(ctx, 5, 2, 6, 5, "#fff8e7"); p(ctx, 6, 4, 1, 1, "#14213d"); p(ctx, 9, 4, 1, 1, "#14213d");
        p(ctx, 7, 7, 2, 5, "#fff8e7"); p(ctx, 5, 8, 6, 1, "#e0e7ff"); p(ctx, 5, 10, 6, 1, "#e0e7ff");
        break;
      case "neon_barrel":
        p(ctx, 4, 3, 8, 10, "#2b2d42"); p(ctx, 4, 5, 8, 2, "#38e59d");
        p(ctx, 4, 9, 8, 2, "#38e59d"); p(ctx, 6, 2, 4, 1, "#a8e2ff");
        break;
      case "gold_compass":
        p(ctx, 4, 4, 8, 8, "#ffd54f"); p(ctx, 5, 5, 6, 6, "#fff8e7");
        p(ctx, 7, 5, 2, 3, "#ff2e63"); p(ctx, 7, 8, 2, 3, "#14213d");
        break;
      case "alien_boot":
        p(ctx, 5, 3, 4, 6, "#38e59d"); p(ctx, 4, 8, 8, 3, "#9b5de5");
        p(ctx, 4, 12, 8, 1, "#00f5d4");
        break;
      case "glitch_mug":
        p(ctx, 4, 5, 7, 7, "#ff00ff"); p(ctx, 11, 6, 2, 4, "#00f5d4");
        p(ctx, 5, 6, 5, 1, "#ffd54f"); p(ctx, 6, 3, 1, 2, "#fff"); p(ctx, 9, 2, 1, 3, "#fff");
        break;
      case "treasure_chest":
        p(ctx, 3, 5, 10, 8, "#8d5524"); p(ctx, 3, 4, 10, 3, "#b5651d");
        p(ctx, 3, 7, 10, 2, "#ffd54f"); p(ctx, 7, 6, 2, 4, "#ffd54f"); p(ctx, 7, 7, 2, 1, "#14213d");
        break;
      case "mini_house":
        p(ctx, 3, 6, 10, 7, "#fff8e7"); p(ctx, 2, 4, 12, 3, "#ff5c5c");
        p(ctx, 6, 2, 4, 2, "#ff5c5c"); p(ctx, 7, 9, 2, 4, "#8d5524"); p(ctx, 4, 8, 2, 2, "#6ec6ff");
        break;
      case "arcade_cabinet":
        p(ctx, 4, 2, 8, 12, "#3a0ca3"); p(ctx, 5, 4, 6, 4, "#00f5d4");
        p(ctx, 5, 9, 6, 1, "#ffd54f"); p(ctx, 6, 9, 1, 1, "#ff2e63"); p(ctx, 9, 9, 1, 1, "#38e59d");
        break;
      case "robot_arm":
        p(ctx, 3, 10, 5, 3, "#8d99ae"); p(ctx, 5, 5, 3, 5, "#ffb300");
        p(ctx, 7, 3, 5, 3, "#8d99ae"); p(ctx, 11, 2, 2, 1, "#ff5c5c"); p(ctx, 11, 6, 2, 1, "#ff5c5c");
        break;
      case "kraken_plush":
        p(ctx, 4, 3, 8, 6, "#ff2e63"); p(ctx, 6, 6, 1, 1, "#fff"); p(ctx, 9, 6, 1, 1, "#fff");
        p(ctx, 3, 9, 2, 4, "#ff5c5c"); p(ctx, 7, 9, 2, 4, "#ff5c5c"); p(ctx, 11, 9, 2, 4, "#ff5c5c");
        break;
      case "ufo_part":
        p(ctx, 2, 7, 12, 3, "#8d99ae"); p(ctx, 5, 4, 6, 3, "#00f5d4");
        p(ctx, 4, 10, 2, 2, "#ffd54f"); p(ctx, 10, 10, 2, 2, "#ffd54f");
        break;
      case "portal_toaster":
        p(ctx, 3, 6, 10, 7, "#7b2cbf"); p(ctx, 5, 3, 6, 3, "#00f5d4");
        p(ctx, 6, 8, 4, 3, "#ff00ff"); p(ctx, 11, 7, 2, 2, "#ffd54f");
        break;
      case "golden_fish":
        p(ctx, 3, 5, 8, 6, "#ffd54f"); p(ctx, 11, 4, 3, 8, "#ffb300");
        p(ctx, 5, 6, 1, 1, "#14213d"); p(ctx, 6, 4, 3, 1, "#fff"); p(ctx, 6, 8, 2, 2, "#fff3b0");
        break;
      case "ancient_relic":
        p(ctx, 6, 2, 4, 12, "#ffb300"); p(ctx, 3, 5, 10, 4, "#ffd54f");
        p(ctx, 7, 6, 2, 2, "#00f5d4"); p(ctx, 4, 12, 8, 2, "#b5651d");
        break;
      case "mystery_box":
        p(ctx, 3, 3, 10, 10, "#ff9f1c"); p(ctx, 4, 4, 8, 8, "#ffd54f");
        p(ctx, 6, 5, 4, 2, "#14213d"); p(ctx, 8, 7, 2, 2, "#14213d"); p(ctx, 7, 10, 2, 1, "#14213d");
        break;
      case "alien":
        p(ctx, 4, 2, 8, 6, "#38e59d"); p(ctx, 5, 4, 2, 2, "#14213d"); p(ctx, 9, 4, 2, 2, "#14213d");
        p(ctx, 5, 8, 6, 5, "#2ec4b6"); p(ctx, 3, 9, 2, 2, "#38e59d"); p(ctx, 11, 9, 2, 2, "#38e59d");
        break;
      case "mecha_duck":
        p(ctx, 6, 3, 5, 4, "#8d99ae"); p(ctx, 3, 7, 9, 5, "#6ec6ff");
        p(ctx, 11, 5, 3, 2, "#ff2e63"); p(ctx, 8, 4, 2, 1, "#ff0000");
        break;
      case "chrono_watch":
        p(ctx, 4, 4, 8, 8, "#ffd54f"); p(ctx, 6, 2, 4, 2, "#ffb300");
        p(ctx, 5, 5, 6, 6, "#fff"); p(ctx, 7, 6, 1, 3, "#14213d"); p(ctx, 8, 8, 2, 1, "#ff2e63");
        break;
      case "phoenix_egg":
        p(ctx, 5, 3, 6, 10, "#ff9f1c"); p(ctx, 4, 5, 8, 6, "#ff2e63");
        p(ctx, 6, 6, 4, 4, "#ffd54f"); p(ctx, 7, 4, 2, 2, "#fff");
        break;
      case "poseidon_spoon":
        p(ctx, 5, 2, 6, 4, "#00f5d4"); p(ctx, 7, 6, 2, 8, "#ffd54f");
        p(ctx, 6, 3, 4, 2, "#fff");
        break;
      case "galactic_pizza":
        p(ctx, 3, 4, 10, 2, "#ffd54f"); p(ctx, 4, 6, 8, 3, "#ff2e63");
        p(ctx, 6, 9, 4, 3, "#9b5de5"); p(ctx, 7, 12, 2, 1, "#00f5d4"); p(ctx, 6, 7, 1, 1, "#ffd54f");
        break;
      case "unicorn_floatie":
        p(ctx, 3, 6, 10, 6, "#ff8fab"); p(ctx, 5, 8, 6, 2, "#fff");
        p(ctx, 4, 2, 3, 4, "#fff"); p(ctx, 5, 1, 1, 2, "#ffd54f");
        break;
      case "paradox_cube":
        p(ctx, 4, 4, 8, 8, "#fff"); p(ctx, 4, 4, 4, 4, "#ff2e63");
        p(ctx, 8, 4, 4, 4, "#3a86ff"); p(ctx, 4, 8, 4, 4, "#38e59d"); p(ctx, 8, 8, 4, 4, "#ffd54f");
        break;
      case "star_jar":
        p(ctx, 6, 2, 4, 2, "#8d5b4c"); p(ctx, 4, 4, 8, 9, "#14213d");
        p(ctx, 7, 6, 2, 4, "#ffd54f"); p(ctx, 6, 7, 4, 2, "#fff");
        break;
      case "meteor_donut":
        p(ctx, 3, 4, 10, 8, "#8d5524"); p(ctx, 4, 5, 8, 5, "#9b5de5");
        p(ctx, 6, 7, 4, 2, "#14213d"); p(ctx, 5, 6, 1, 1, "#00f5d4"); p(ctx, 10, 6, 1, 1, "#ffd54f");
        break;
      case "nebula_cat":
        p(ctx, 4, 5, 8, 7, "#3a0ca3"); p(ctx, 4, 3, 2, 2, "#ff00ff"); p(ctx, 10, 3, 2, 2, "#00f5d4");
        p(ctx, 6, 7, 1, 1, "#ffd54f"); p(ctx, 9, 7, 1, 1, "#ffd54f"); p(ctx, 7, 9, 2, 1, "#ff8fab");
        break;
      case "void_keyboard":
        p(ctx, 2, 5, 12, 6, "#14213d"); p(ctx, 3, 6, 2, 1, "#ff00ff"); p(ctx, 6, 6, 2, 1, "#00f5d4");
        p(ctx, 9, 6, 4, 1, "#ffd54f"); p(ctx, 3, 8, 10, 1, "#3a86ff");
        break;
      case "the_moon":
        p(ctx, 4, 2, 8, 12, "#e0e7ff"); p(ctx, 2, 4, 12, 8, "#e0e7ff");
        p(ctx, 5, 5, 2, 2, "#9aa5b1"); p(ctx, 9, 8, 3, 3, "#9aa5b1"); p(ctx, 6, 10, 1, 1, "#cbd2d9");
        break;
      case "pocket_universe":
        p(ctx, 3, 3, 10, 10, "#10002b"); p(ctx, 5, 5, 6, 6, "#7b2cbf");
        p(ctx, 6, 6, 4, 4, "#00f5d4"); p(ctx, 7, 7, 2, 2, "#fff"); p(ctx, 4, 4, 1, 1, "#ffd54f");
        break;
      case "alien_passport":
        p(ctx, 4, 2, 8, 12, "#3a0ca3"); p(ctx, 6, 5, 4, 4, "#38e59d");
        p(ctx, 5, 10, 6, 1, "#ffd54f"); p(ctx, 7, 6, 2, 2, "#14213d");
        break;
      case "black_hole_bottle":
        p(ctx, 6, 2, 4, 2, "#ffd54f"); p(ctx, 4, 4, 8, 9, "#a8e2ff");
        p(ctx, 5, 6, 6, 6, "#ff00ff"); p(ctx, 6, 7, 4, 4, "#000000");
        break;
      case "time_machine":
        p(ctx, 4, 3, 8, 10, "#8d99ae"); p(ctx, 5, 4, 6, 4, "#00f5d4");
        p(ctx, 6, 9, 4, 3, "#ffd54f"); p(ctx, 7, 1, 2, 2, "#ff00ff");
        break;
      default:
        p(ctx, 4, 4, 8, 8, "#ffd54f"); p(ctx, 6, 6, 4, 4, "#ff5c5c");
    }
  }

  function makeCanvas(id, silhouette = false) {
    const c = document.createElement("canvas");
    c.width = 16;
    c.height = 16;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    drawShape(ctx, id);
    if (silhouette) {
      ctx.globalCompositeOperation = "source-in";
      ctx.fillStyle = "#22355c";
      ctx.fillRect(0, 0, 16, 16);
      ctx.globalCompositeOperation = "source-over";
    } else {
      outline(ctx, "#14213d");
    }
    return c;
  }

  function getSpriteCanvas(id, silhouette = false) {
    const map = silhouette ? silCache : cache;
    if (!map.has(id)) map.set(id, makeCanvas(id, silhouette));
    return map.get(id);
  }

  function getDataURL(id, silhouette = false) {
    return getSpriteCanvas(id, silhouette).toDataURL("image/png");
  }

  return { getSpriteCanvas, getDataURL };
})();
