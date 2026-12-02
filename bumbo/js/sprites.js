/**
 * Skullz: Crumb Dungeon — procedural pixel art, palette, font, and CRT effects.
 * All original. No external or copyrighted assets.
 */
(function (global) {
  const PAL = {
    black: "#000000",
    bg: "#07070b",
    bg2: "#101018",
    yellow: "#FFD400",
    yellowDim: "#c9a800",
    chrome: "#c8c8d4",
    chromeHi: "#eef0f8",
    chromeLo: "#6e6e7a",
    cyan: "#00e8ff",
    red: "#ff2a4a",
    bone: "#e8dcc8",
    boneDk: "#b8a888",
    ember: "#ff6a00",
    emberHot: "#ff3355",
    crumb: "#d4a056",
    crumbDk: "#8a5a28",
    crumbLt: "#f0d090",
    butter: "#ffe066",
    butterDk: "#e0b020",
    // Fruit jam — magenta / strawberry, never blood-red.
    jam: "#ff4f9a",
    jamDk: "#a01868",
    jamLt: "#ff9ec8",
    jamSeed: "#6a1048",
    jamLeaf: "#7cb342",
    jamShine: "#fff2a0",
    spark: "#00e8ff",
    sparkLt: "#fff380",
    wild: "#FFD400",
    hp: "#ff4455",
    hpBack: "#3a1014",
    panel: "#101018",
    ink: "#d8d8e0",
    muted: "#8888a0",
    green: "#6ee08a",
    poison: "#7cff4a",
    // body / accent colors
    cobalt: "#2450d0",
    cobaltLt: "#68a0ff",
    crimson: "#c02040",
    gunmetal: "#4a4a58",
    rose: "#e09090",
    roseGold: "#d4a090",
    ooze: "#5cdb4f",
    oozeDk: "#2a8a30",
    amethyst: "#b05cff",
    ice: "#a8e8ff",
    quartz: "#e8e0d0",
    smoke: "#8a90a0"
  };

  const TILE_COLOR = {
    bone: PAL.bone,
    ember: PAL.ember,
    crumb: PAL.crumb,
    butter: PAL.butter,
    jam: PAL.jam,
    spark: PAL.spark,
    wild: PAL.yellow
  };

  const TILE_LABEL = {
    bone: "BONE",
    ember: "EMBER",
    crumb: "CRUMB",
    butter: "BUTTER",
    jam: "JAM",
    spark: "SPARK",
    wild: "WILD"
  };

  // 5x7 bitmap font. 1 = filled. All caps.
  const FONT = {
    "A": ["01110","10001","10001","11111","10001","10001","10001"],
    "B": ["11110","10001","10001","11110","10001","10001","11110"],
    "C": ["01110","10001","10000","10000","10000","10001","01110"],
    "D": ["11110","10001","10001","10001","10001","10001","11110"],
    "E": ["11111","10000","10000","11110","10000","10000","11111"],
    "F": ["11111","10000","10000","11110","10000","10000","10000"],
    "G": ["01110","10001","10000","10111","10001","10001","01111"],
    "H": ["10001","10001","10001","11111","10001","10001","10001"],
    "I": ["11111","00100","00100","00100","00100","00100","11111"],
    "J": ["00111","00010","00010","00010","00010","10010","01100"],
    "K": ["10001","10010","10100","11000","10100","10010","10001"],
    "L": ["10000","10000","10000","10000","10000","10000","11111"],
    "M": ["10001","11011","10101","10101","10001","10001","10001"],
    "N": ["10001","11001","10101","10011","10001","10001","10001"],
    "O": ["01110","10001","10001","10001","10001","10001","01110"],
    "P": ["11110","10001","10001","11110","10000","10000","10000"],
    "Q": ["01110","10001","10001","10001","10101","10010","01101"],
    "R": ["11110","10001","10001","11110","10100","10010","10001"],
    "S": ["01111","10000","10000","01110","00001","00001","11110"],
    "T": ["11111","00100","00100","00100","00100","00100","00100"],
    "U": ["10001","10001","10001","10001","10001","10001","01110"],
    "V": ["10001","10001","10001","10001","10001","01010","00100"],
    "W": ["10001","10001","10001","10101","10101","10101","01010"],
    "X": ["10001","10001","01010","00100","01010","10001","10001"],
    "Y": ["10001","10001","01010","00100","00100","00100","00100"],
    "Z": ["11111","00001","00010","00100","01000","10000","11111"],
    "0": ["01110","10001","10011","10101","11001","10001","01110"],
    "1": ["00100","01100","00100","00100","00100","00100","01110"],
    "2": ["01110","10001","00001","00010","00100","01000","11111"],
    "3": ["11110","00001","00001","01110","00001","00001","11110"],
    "4": ["00010","00110","01010","10010","11111","00010","00010"],
    "5": ["11111","10000","11110","00001","00001","10001","01110"],
    "6": ["01110","10000","10000","11110","10001","10001","01110"],
    "7": ["11111","00001","00010","00100","01000","01000","01000"],
    "8": ["01110","10001","10001","01110","10001","10001","01110"],
    "9": ["01110","10001","10001","01111","00001","00001","01110"],
    "<": ["00010","00100","01000","10000","01000","00100","00010"],
    ">": ["01000","00100","00010","00001","00010","00100","01000"],
    " ": ["00000","00000","00000","00000","00000","00000","00000"],
    ".": ["00000","00000","00000","00000","00000","00100","00100"],
    ",": ["00000","00000","00000","00000","00100","00100","01000"],
    ":": ["00000","00100","00100","00000","00100","00100","00000"],
    "!": ["00100","00100","00100","00100","00100","00000","00100"],
    "?": ["01110","10001","00001","00010","00100","00000","00100"],
    "-": ["00000","00000","00000","11111","00000","00000","00000"],
    "+": ["00000","00100","00100","11111","00100","00100","00000"],
    "/": ["00001","00010","00010","00100","01000","01000","10000"],
    "#": ["01010","01010","11111","01010","11111","01010","01010"],
    "'": ["00100","00100","01000","00000","00000","00000","00000"],
    "\"": ["01010","01010","00000","00000","00000","00000","00000"],
    "(": ["00010","00100","01000","01000","01000","00100","00010"],
    ")": ["01000","00100","00010","00010","00010","00100","01000"],
    "[": ["01110","01000","01000","01000","01000","01000","01110"],
    "]": ["01110","00010","00010","00010","00010","00010","01110"],
    "&": ["01100","10010","10100","01000","10101","10010","01101"],
    "%": ["11001","11010","00010","00100","01000","01011","10011"],
    "x": ["00000","10001","01010","00100","01010","10001","00000"]
  };

  function textWidth(str, scale, tracking) {
    tracking = tracking == null ? 1 : tracking;
    return String(str).length * (5 + tracking) * scale - tracking * scale;
  }

  function drawText(ctx, str, x, y, color, scale, tracking) {
    scale = scale || 2;
    tracking = tracking == null ? 1 : tracking;
    str = String(str).toUpperCase();
    ctx.fillStyle = color || PAL.yellow;
    let cx = x;
    for (let i = 0; i < str.length; i++) {
      const g = FONT[str[i]] || FONT["?"];
      for (let row = 0; row < 7; row++) {
        const bits = g[row] || "00000";
        for (let col = 0; col < 5; col++) {
          if (bits[col] === "1") {
            ctx.fillRect(cx + col * scale, y + row * scale, scale, scale);
          }
        }
      }
      cx += (5 + tracking) * scale;
    }
    return cx - x;
  }

  function drawTextGlitch(ctx, str, x, y, color, scale, t) {
    const split = 1 + ((t * 0.01) | 0) % 2;
    ctx.globalAlpha = 0.55;
    drawText(ctx, str, x - split, y, PAL.cyan, scale);
    drawText(ctx, str, x + split, y, PAL.red, scale);
    ctx.globalAlpha = 1;
    drawText(ctx, str, x, y, color || PAL.yellow, scale);
  }

  // ---- Atlas + cache ----
  const BODY_PALETTES = {
    "Black": { shell: "#2a2a32", hi: "#6a6a74", lo: "#121216", glow: PAL.cyan, eye: PAL.cyan },
    "Blue": { shell: PAL.cobalt, hi: PAL.cobaltLt, lo: "#102060", glow: PAL.cobaltLt, eye: PAL.yellow },
    "Brown": { shell: "#6a4430", hi: "#b88860", lo: "#2a1810", glow: PAL.crumb, eye: PAL.crumbLt },
    "Charcoal": { shell: "#3a3a42", hi: "#7a7a84", lo: "#16161a", glow: PAL.chrome, eye: PAL.chrome },
    "Cheetah Skin": { shell: "#c07828", hi: "#e8b060", lo: "#5a3010", glow: PAL.ember, eye: PAL.yellow },
    "Chrome Bot": { shell: PAL.chrome, hi: PAL.chromeHi, lo: PAL.chromeLo, glow: PAL.cyan, eye: PAL.cyan },
    "Cracked": { shell: "#c8c0b0", hi: "#f0ece0", lo: "#6a6458", glow: PAL.bone, eye: PAL.bone },
    "Diamond": { shell: "#b8e0f0", hi: "#f0ffff", lo: "#4880a0", glow: PAL.cyan, eye: PAL.cyan },
    "Dirty Sprite": { shell: "#4a9a38", hi: "#a0e060", lo: "#1a4010", glow: PAL.poison, eye: PAL.poison },
    "Galaxy": { shell: "#3a2060", hi: "#8a60d0", lo: "#140828", glow: PAL.amethyst, eye: PAL.amethyst },
    "Ghost": { shell: "#b0b8c8", hi: "#e8eef8", lo: "#505868", glow: PAL.chromeHi, eye: PAL.cyan },
    "Gold": { shell: "#d4a020", hi: "#ffe080", lo: "#6a4a08", glow: PAL.yellow, eye: PAL.yellow },
    "Green": { shell: "#2a8a30", hi: "#7cff4a", lo: "#164818", glow: PAL.poison, eye: PAL.poison },
    "Ice": { shell: "#80c8e0", hi: "#e0f8ff", lo: "#285868", glow: PAL.ice, eye: PAL.ice },
    "Leaf": { shell: "#3a7a28", hi: "#90d060", lo: "#183810", glow: PAL.green, eye: PAL.green },
    "Leopard skin": { shell: "#c07828", hi: "#e8b060", lo: "#5a3010", glow: PAL.ember, eye: PAL.yellow },
    "Magma": { shell: "#c04018", hi: "#ff8840", lo: "#401008", glow: PAL.ember, eye: PAL.emberHot },
    "Meat": { shell: "#c06060", hi: "#f0a0a0", lo: "#501818", glow: PAL.rose, eye: PAL.rose },
    "Mustard": { shell: "#c8a020", hi: "#f0d060", lo: "#584808", glow: PAL.butter, eye: PAL.yellow },
    "Orange": { shell: "#e06820", hi: "#ffb060", lo: "#602010", glow: PAL.ember, eye: PAL.yellow },
    "Phantom": { shell: "#708090", hi: "#c0d0e0", lo: "#283038", glow: PAL.cyan, eye: PAL.cyan },
    "Pink": { shell: "#e09090", hi: "#f0c8c0", lo: "#8a5850", glow: PAL.rose, eye: PAL.rose },
    "Rainbow": { shell: "#8050c0", hi: "#f0d060", lo: "#203060", glow: PAL.yellow, eye: PAL.cyan },
    "Red": { shell: "#8a2030", hi: PAL.crimson, lo: "#401018", glow: PAL.red, eye: PAL.red },
    "White": { shell: "#d8d8e0", hi: "#ffffff", lo: "#6e6e7a", glow: PAL.chromeHi, eye: PAL.cyan },
    "Zomby": { shell: "#5a7a40", hi: "#b0d080", lo: "#283818", glow: PAL.poison, eye: PAL.poison }
  };
  const EYE_COLOR = {
    "Electric": PAL.spark, "Eruption": PAL.ember, "Red": PAL.red,
    "Galaxy": PAL.amethyst, "3D": PAL.cyan, "Solana vipers": PAL.poison,
    "Black shades": PAL.chromeLo, "Ski": PAL.chrome, "Swimmer": PAL.cyan,
    "Vipers": PAL.green, "Marble": PAL.chromeHi, "Mint": PAL.green,
    "Lime": PAL.poison, "Green": PAL.green, "Pink": PAL.jam,
    "Purple": PAL.amethyst, "Blue fade": PAL.cobaltLt, "Yellow": PAL.yellow,
    "White": PAL.chromeHi, "Black": PAL.chrome, "Orange": PAL.ember, "Eyerrow": PAL.bone
  };

  const ENEMY_KINDS = [
    "crust_gremlin", "butter_slime", "fork_ghoul", "burnt_bagel_bat",
    "cord_snake", "chrome_screamer", "hive_skull"
  ];
  const ENEMY_FRAMES = ["idle0", "idle1", "idle2", "idle3", "hit", "death"];
  const TILE_TYPES = ["bone", "ember", "crumb", "butter", "jam", "spark", "wild"];
  const ICON_NAMES = [
    "oven_mitt", "popup_spring", "rusty_coil", "bread_tie", "golden_toast",
    "flash_toast", "bone_rattle", "grave_shuffle", "ice_shard"
  ];

  const IM = { tiles: null, enemies: null, heroes: null, icons: null, ready: false, glow: {} };
  const _off = {};

  function makeCanvas(w, h) {
    const c = (typeof document !== "undefined") ? document.createElement("canvas") : null;
    if (!c) return null;
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { c: c, ctx: ctx };
  }

  function loadImage(src) {
    return new Promise(function (res) {
      if (typeof Image === "undefined") { res(null); return; }
      const img = new Image();
      img.onload = function () { res(img); };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  async function warmCache() {
    const A = (typeof SKULLZ_ATLAS !== "undefined") ? SKULLZ_ATLAS : (global.SKULLZ_ATLAS || null);
    if (A) {
      IM.tiles = await loadImage(A.tiles.data);
      IM.enemies = await loadImage(A.enemies.data);
      if (A.heroes && A.heroes.data) IM.heroes = await loadImage(A.heroes.data);
      IM.icons = await loadImage(A.icons.data);
    }
    // Pre-render glow sprites (soft radial, used additively)
    ["ember", "spark", "wild", "jam", "butter", "yellow", "cyan"].forEach(function (k) {
      const col = {
        ember: "255,90,20", spark: "0,232,255", wild: "255,212,0",
        jam: "255,79,154", butter: "255,224,102", yellow: "255,212,0", cyan: "0,232,255"
      }[k];
      const g = makeCanvas(64, 64);
      if (!g) return;
      const grd = g.ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grd.addColorStop(0, "rgba(" + col + ",0.85)");
      grd.addColorStop(0.35, "rgba(" + col + ",0.35)");
      grd.addColorStop(1, "rgba(" + col + ",0)");
      g.ctx.fillStyle = grd;
      g.ctx.fillRect(0, 0, 64, 64);
      IM.glow[k] = g.c;
    });
    IM.ready = true;
    return IM;
  }

  function blit(ctx, img, sx, sy, sw, sh, dx, dy, dw, dh) {
    if (!img) return false;
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(img, sx, sy, sw, sh, dx, dy, dw, dh);
    return true;
  }

  function drawGlow(ctx, kind, x, y, size, alpha) {
    const g = IM.glow[kind] || IM.glow.yellow;
    if (!g) return;
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.7 : alpha;
    ctx.globalCompositeOperation = "lighter";
    ctx.drawImage(g, x - size * 0.25, y - size * 0.25, size * 1.5, size * 1.5);
    ctx.restore();
  }

  // ---- Tiles ----
  function drawTileFace(ctx, type, ox, oy, size, locked, pulse) {
    const ti = TILE_TYPES.indexOf(type);
    const frame = ((pulse * 6) | 0) % 4;
    const col = locked ? 4 : frame;
    if (IM.tiles && ti >= 0) {
      blit(ctx, IM.tiles, col * 32, ti * 32, 32, 32, ox, oy, size, size);
      return;
    }
    // fallback procedural (compact)
    ctx.save();
    ctx.translate(ox, oy);
    const s = size / 16;
    const bg = {
      bone: "#2a241c", ember: "#2a1208", crumb: "#2a1c0c",
      butter: "#2a2408", jam: "#240818", spark: "#041820", wild: "#16141a"
    }[type] || "#181818";
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, size, size);
    ctx.fillStyle = bg;
    ctx.fillRect(s, s, 14 * s, 14 * s);
    ctx.fillStyle = TILE_COLOR[type] || PAL.chrome;
    ctx.fillRect(0, 0, size, s);
    ctx.fillRect(0, 0, s, size);
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(0, 15 * s, size, s);
    ctx.fillRect(15 * s, 0, s, size);
    ctx.fillStyle = TILE_COLOR[type] || PAL.chrome;
    // simple icon
    ctx.fillRect(5 * s, 5 * s, 6 * s, 6 * s);
    ctx.restore();
  }

  // ---- Enemies ----
  function enemyFrameIndex(t, status) {
    status = status || {};
    if (status.dead || status.deathT > 0 && status.hp <= 0) return 5;
    if (status.hit && status.hit > 0) return 4;
    return ((t * 7) | 0) % 4;
  }

  function drawEnemy(ctx, kind, ox, oy, size, t, status) {
    status = status || {};
    const ki = ENEMY_KINDS.indexOf(kind);
    const fi = enemyFrameIndex(t, status);
    ctx.save();
    if (status.stunned) {
      ctx.translate(Math.sin(t * 22) * 2, 0);
    }
    if (status.hit && status.hit > 0) {
      ctx.translate((Math.random() - 0.5) * 3, 0);
    }
    let drew = false;
    if (IM.enemies && ki >= 0) {
      drew = blit(ctx, IM.enemies, fi * 64, ki * 64, 64, 64, ox, oy, size, size);
    }
    if (!drew) {
      // compact fallback silhouette
      ctx.fillStyle = PAL.chrome;
      ctx.fillRect(ox + size * 0.2, oy + size * 0.2, size * 0.6, size * 0.6);
    }
    if (status.hit && status.hit > 0) {
      ctx.globalAlpha = Math.min(0.65, status.hit * 2);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(ox, oy, size, size);
    }
    ctx.restore();
    if (status.stunned) {
      drawStunStars(ctx, ox + size / 2, oy - 4, t);
    }
  }

  function drawStunStars(ctx, x, y, t) {
    ctx.save();
    for (let i = 0; i < 3; i++) {
      const a = t * 3 + i * 2.1;
      const sx = x + Math.cos(a) * 12;
      const sy = y + Math.sin(a) * 5;
      ctx.fillStyle = PAL.jam;
      ctx.globalAlpha = 0.85;
      // tiny 4-point star
      ctx.fillRect(sx, sy - 3, 2, 6);
      ctx.fillRect(sx - 3, sy, 6, 2);
      ctx.fillStyle = PAL.jamLt;
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  }

  // ---- Hero skulls ----
  const MINI = {
    M: ["101","111","101","101","101"],
    R: ["110","101","110","110","101"],
    ".": ["000","000","000","000","010"],
    T: ["111","010","010","010","010"],
    O: ["010","101","101","101","010"],
    A: ["010","101","111","101","101"],
    S: ["011","100","010","001","110"],
    Y: ["101","101","010","010","010"],
    " ": ["000","000","000","000","000"]
  };

  function miniText(ctx, str, x, y, color, sc) {
    sc = sc || 1;
    ctx.fillStyle = color;
    let cx = x;
    for (let i = 0; i < str.length; i++) {
      const g = MINI[str[i]] || MINI["."];
      for (let r = 0; r < 5; r++) {
        for (let c = 0; c < 3; c++) {
          if (g[r][c] === "1") ctx.fillRect(cx + c * sc, y + r * sc, sc, sc);
        }
      }
      cx += (3 + 1) * sc;
    }
  }

  function drawGloves(ctx, ox, oy, size, t) {
    // Yellow mittens, black sleeves, printed MR. / TOASTY. Integer pixels.
    const s = size / 64;
    const bob = Math.round(Math.sin((t || 0) * 3) * 1.2 * s);
    ctx.save();
    ctx.translate(Math.round(ox), Math.round(oy + bob));
    function px(x, y, w, h, c) {
      ctx.fillStyle = c;
      ctx.fillRect(Math.round(x * s), Math.round(y * s), Math.max(1, Math.round(w * s)), Math.max(1, Math.round(h * s)));
    }
    // black sleeves
    px(10, 47, 13, 7, "#000000");
    px(41, 47, 13, 7, "#000000");
    px(11, 47, 11, 2, "#2a2a32");
    px(42, 47, 11, 2, "#2a2a32");
    function mitt(x, label, right) {
      // outline
      px(x - 1, 51, 22, 13, "#000000");
      // body
      px(x, 52, 20, 11, PAL.yellowDim);
      px(x + 1, 52, 18, 9, PAL.yellow);
      px(x + 2, 53, 8, 3, "#fff4b0");
      // four fingers
      for (let i = 0; i < 4; i++) {
        px(x + 1 + i * 5, 60, 4, 4, "#000000");
        px(x + 1.5 + i * 5, 60, 3, 3, PAL.yellow);
        px(x + 2 + i * 5, 60, 1, 1, "#fff4b0");
      }
      // thumb
      const tx = right ? x + 18 : x - 3;
      px(tx, 55, 5, 6, "#000000");
      px(tx + 0.5, 55.5, 4, 5, PAL.yellow);
      // print, tracking 0, integer scale 1 if it fits
      const sc = 1; // always 1 so TOASTY fits the mitt
      const textW = label.length * 3 * sc + (label.length - 1) * 0 * sc;
      const gx = Math.round((x + 11) * s - textW / 2);
      const gy = Math.round(53.5 * s);
      // custom 0-tracking
      ctx.fillStyle = "#000";
      let cx = gx;
      for (let i = 0; i < label.length; i++) {
        const g = MINI[label[i]] || MINI["."];
        for (let r = 0; r < 5; r++)
          for (let c = 0; c < 3; c++)
            if (g[r][c] === "1") ctx.fillRect(cx + c * sc, gy + r * sc, sc, sc);
        cx += 3 * sc + (sc > 1 ? 1 : 0);
      }
    }
    mitt(6, "MR.", false);
    mitt(38, "TOASTY", true);
    ctx.restore();
  }

  function bodyPalette(traits) {
    traits = traits || {};
    const body = traits["Body"] || traits.body || "Chrome Bot";
    return BODY_PALETTES[body] || BODY_PALETTES["Chrome Bot"];
  }

  function drawHeroSkull(ctx, ox, oy, size, traits, t, gloves) {
    traits = traits || {};
    const pal = bodyPalette(traits);
    const eyeName = traits["Eye"] || traits.eye || "";
    const eyeCol = EYE_COLOR[eyeName] || pal.eye;
    const el = traits["Elements"] || traits.elements || "";
    const streak = el === "SkulEctric" ? PAL.spark : el === "SkulRth" ? PAL.bone : PAL.cyan;
    const bob = Math.sin((t || 0) * 3) * 1.4;
    ctx.save();
    ctx.translate(Math.round(ox), Math.round(oy + bob));
    // RGB ghost
    if (!((global.FX && FX.FX && FX.FX.reduced))) {
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = PAL.cyan;
      ctx.beginPath();
      ctx.ellipse(size * 0.5 - 2, size * 0.36, size * 0.34, size * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PAL.red;
      ctx.beginPath();
      ctx.ellipse(size * 0.5 + 2, size * 0.36, size * 0.34, size * 0.32, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    // cranium
    ctx.fillStyle = pal.lo;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.38, size * 0.36, size * 0.34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.shell;
    ctx.beginPath();
    ctx.ellipse(size * 0.5, size * 0.36, size * 0.32, size * 0.30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = pal.hi;
    ctx.beginPath();
    ctx.ellipse(size * 0.38, size * 0.26, size * 0.14, size * 0.08, 0, 0, Math.PI * 2);
    ctx.fill();
    // sockets
    ctx.fillStyle = "#000";
    ctx.fillRect(size * 0.28, size * 0.34, size * 0.14, size * 0.16);
    ctx.fillRect(size * 0.58, size * 0.34, size * 0.14, size * 0.16);
    ctx.fillStyle = eyeCol;
    ctx.fillRect(size * 0.32, size * 0.38, size * 0.06, size * 0.08);
    ctx.fillRect(size * 0.62, size * 0.38, size * 0.06, size * 0.08);
    // jaw
    ctx.fillStyle = pal.shell;
    ctx.fillRect(size * 0.32, size * 0.58, size * 0.36, size * 0.16);
    ctx.fillStyle = pal.lo;
    ctx.fillRect(size * 0.32, size * 0.70, size * 0.36, size * 0.06);
    ctx.fillStyle = "#000";
    ctx.fillRect(size * 0.36, size * 0.60, size * 0.28, size * 0.08);
    ctx.fillStyle = pal.hi;
    for (let i = 0; i < 4; i++) {
      ctx.fillRect(size * (0.38 + i * 0.07), size * 0.61, size * 0.04, size * 0.06);
    }
    // animated glitch streak
    ctx.fillStyle = streak;
    ctx.globalAlpha = 0.55 + Math.sin((t || 0) * 11) * 0.35;
    const gy = size * (0.28 + 0.04 * Math.sin((t || 0) * 7));
    ctx.fillRect(size * 0.08, gy, size * 0.84, Math.max(1, size * 0.03));
    if ((((t || 0) * 9) | 0) % 5 === 0) {
      ctx.fillRect(size * 0.2, gy + size * 0.22, size * 0.25, Math.max(1, size * 0.02));
    }
    ctx.globalAlpha = 1;
    ctx.restore();
    if (gloves) {
      drawGloves(ctx, ox, oy, size, t);
    }
  }

  // ---- Intent, barriers, arrows ----
  function drawIntent(ctx, type, x, y, size) {
    const s = size / 14;
    ctx.save();
    ctx.translate(x, y);
    // chrome badge
    ctx.fillStyle = "rgba(0,0,0,0.8)";
    ctx.fillRect(0, 0, 14 * s, 14 * s);
    ctx.strokeStyle = PAL.yellow;
    ctx.lineWidth = Math.max(1, s);
    ctx.strokeRect(0.5 * s, 0.5 * s, 13 * s, 13 * s);
    ctx.strokeStyle = PAL.chromeLo;
    ctx.strokeRect(1.5 * s, 1.5 * s, 11 * s, 11 * s);
    const icons = {
      attack: PAL.red, slam: PAL.red, stab: PAL.chrome, reach: PAL.chrome,
      move: PAL.cyan, slither: PAL.cyan, scream: PAL.chromeHi, shock: PAL.spark,
      swoop: PAL.ember, grease: PAL.butter, summon: PAL.yellow, glitch: PAL.cyan,
      rest: PAL.muted, charge: PAL.muted
    };
    ctx.fillStyle = icons[type] || PAL.yellow;
    if (type === "attack" || type === "slam") {
      ctx.fillRect(6 * s, 2 * s, 2 * s, 8 * s);
      ctx.fillRect(4 * s, 9 * s, 6 * s, 2 * s);
    } else if (type === "move" || type === "slither") {
      ctx.fillRect(2 * s, 6 * s, 7 * s, 2 * s);
      ctx.fillRect(7 * s, 4 * s, 2 * s, 6 * s);
      ctx.fillRect(9 * s, 5 * s, 2 * s, 4 * s);
    } else if (type === "scream") {
      ctx.fillRect(4 * s, 3 * s, 6 * s, 6 * s);
      ctx.fillStyle = "#000";
      ctx.fillRect(5 * s, 7 * s, 4 * s, 2 * s);
    } else if (type === "shock") {
      ctx.fillRect(7 * s, 2 * s, 2 * s, 3 * s);
      ctx.fillRect(4 * s, 5 * s, 5 * s, 2 * s);
      ctx.fillRect(5 * s, 7 * s, 2 * s, 4 * s);
    } else if (type === "swoop") {
      ctx.fillRect(2 * s, 6 * s, 10 * s, 2 * s);
      ctx.fillRect(3 * s, 3 * s, 3 * s, 3 * s);
      ctx.fillRect(8 * s, 8 * s, 3 * s, 3 * s);
    } else if (type === "grease") {
      ctx.fillRect(4 * s, 4 * s, 6 * s, 6 * s);
    } else if (type === "stab" || type === "reach") {
      ctx.fillRect(6 * s, 2 * s, 2 * s, 10 * s);
      ctx.fillRect(5 * s, 2 * s, 4 * s, 2 * s);
    } else if (type === "summon") {
      ctx.fillRect(6 * s, 2 * s, 2 * s, 10 * s);
      ctx.fillRect(3 * s, 6 * s, 8 * s, 2 * s);
    } else if (type === "glitch") {
      ctx.fillStyle = PAL.cyan;
      ctx.fillRect(2 * s, 4 * s, 8 * s, 2 * s);
      ctx.fillStyle = PAL.red;
      ctx.fillRect(4 * s, 8 * s, 8 * s, 2 * s);
    } else {
      ctx.fillRect(4 * s, 6 * s, 6 * s, 2 * s);
    }
    ctx.restore();
  }

  function drawBarrier(ctx, x, y, w, h, stacks) {
    for (let i = 0; i < stacks; i++) {
      const yy = y - i * (h * 0.42);
      // melted butter slab with shine
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.fillRect(x + 2, yy + 3, w, h * 0.42);
      const g = ctx.createLinearGradient(x, yy, x, yy + h * 0.42);
      g.addColorStop(0, "#fff6b0");
      g.addColorStop(0.4, PAL.butter);
      g.addColorStop(1, PAL.butterDk);
      ctx.fillStyle = g;
      ctx.globalAlpha = 0.92;
      ctx.fillRect(x, yy, w, h * 0.42);
      ctx.fillStyle = PAL.yellow;
      ctx.fillRect(x, yy, w, 2);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fillRect(x + 6, yy + 3, w * 0.35, 2);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = "#000";
      ctx.lineWidth = 1;
      ctx.strokeRect(x, yy, w, h * 0.42);
    }
  }

  function drawArrow(ctx, x, y, dir, hovered, disabled) {
    ctx.save();
    ctx.translate(x, y);
    const col = disabled ? PAL.chromeLo : hovered ? PAL.yellow : PAL.chrome;
    // beveled 24x24 plate
    ctx.fillStyle = hovered ? "rgba(255,212,0,0.22)" : "rgba(6,6,12,0.7)";
    ctx.fillRect(0, 0, 22, 22);
    ctx.strokeStyle = col;
    ctx.lineWidth = hovered ? 2 : 1;
    ctx.strokeRect(0.5, 0.5, 21, 21);
    ctx.strokeStyle = PAL.chromeLo;
    ctx.strokeRect(2.5, 2.5, 17, 17);
    ctx.fillStyle = col;
    ctx.beginPath();
    if (dir === "L") { ctx.moveTo(16, 4); ctx.lineTo(6, 11); ctx.lineTo(16, 18); }
    else if (dir === "R") { ctx.moveTo(6, 4); ctx.lineTo(16, 11); ctx.lineTo(6, 18); }
    else if (dir === "U") { ctx.moveTo(4, 16); ctx.lineTo(11, 6); ctx.lineTo(18, 16); }
    else { ctx.moveTo(4, 6); ctx.lineTo(11, 16); ctx.lineTo(18, 6); }
    ctx.closePath();
    ctx.fill();
    if (hovered && !disabled) {
      ctx.fillStyle = "#fff4b0";
      ctx.globalAlpha = 0.5;
      ctx.fill();
    }
    ctx.restore();
  }

  function drawIcon(ctx, id, x, y, size) {
    const i = ICON_NAMES.indexOf(id);
    if (IM.icons && i >= 0) {
      blit(ctx, IM.icons, i * 32, 0, 32, 32, x, y, size, size);
      return;
    }
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(x + 4, y + 4, size - 8, size - 8);
  }

  // ---- CRT primitives (used by FX and fallback) ----
  function drawScanlines(ctx, w, h, alpha) {
    ctx.fillStyle = "rgba(0,0,0," + (alpha == null ? 0.16 : alpha) + ")";
    for (let y = 0; y < h; y += 3) ctx.fillRect(0, y, w, 1);
  }

  function drawVignette(ctx, w, h) {
    const g = ctx.createRadialGradient(w / 2, h / 2, h * 0.22, w / 2, h / 2, h * 0.88);
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(0.65, "rgba(0,0,0,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function drawStatic(ctx, x, y, w, h, density, t) {
    const rand = (typeof Board !== "undefined" && Board.rng) ? Board.rng(((t * 1300) | 0) + 17) : Math.random;
    const n = Math.max(50, (w * h * (density || 0.1)) / 14);
    for (let i = 0; i < n; i++) {
      const px = x + (rand() * w) | 0;
      const py = y + (rand() * h) | 0;
      const v = (rand() * 220) | 0;
      ctx.fillStyle = "rgb(" + v + "," + v + "," + (v + 12) + ")";
      ctx.fillRect(px, py, 2 + (rand() * 4) | 0, 1 + (rand() * 2) | 0);
    }
    for (let i = 0; i < n * 0.12; i++) {
      ctx.fillStyle = rand() < 0.5 ? PAL.cyan : PAL.red;
      ctx.globalAlpha = 0.55;
      ctx.fillRect(x + rand() * w, y + rand() * h, 3, 1);
      ctx.globalAlpha = 1;
    }
  }

  function drawTV(ctx, x, y, w, h, t, caption, dramatic) {
    // Deep bezel CRT with antenna, glow, static, NO SIGNAL
    const bezel = dramatic ? 28 : 18;
    // outer chrome
    const outer = ctx.createLinearGradient(x - bezel, y - bezel, x + w + bezel, y + h + bezel + 40);
    outer.addColorStop(0, PAL.chromeHi);
    outer.addColorStop(0.3, PAL.chrome);
    outer.addColorStop(0.7, PAL.chromeLo);
    outer.addColorStop(1, "#2a2a32");
    ctx.fillStyle = outer;
    rounded(ctx, x - bezel, y - bezel - 4, w + bezel * 2, h + bezel * 2 + 36, 14, null, true);
    ctx.fillStyle = "#1a1a22";
    rounded(ctx, x - 8, y - 8, w + 16, h + 16, 8, null, true);
    // screen
    ctx.fillStyle = "#000";
    ctx.fillRect(x, y, w, h);
    // inner glow
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    drawStatic(ctx, x, y, w, h, dramatic ? 0.32 : 0.18, t);
    // rolling bar
    const band = ((t * (dramatic ? 180 : 70)) | 0) % h;
    ctx.fillStyle = "rgba(0,232,255,0.10)";
    ctx.fillRect(x, y + band, w, dramatic ? 28 : 16);
    ctx.fillStyle = "rgba(255,42,74,0.07)";
    ctx.fillRect(x, y + ((band + h * 0.4) % h), w, 8);
    // scanlines
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    for (let yy = y; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1);
    // glitch tear
    if (dramatic && ((t * 8) | 0) % 3 === 0) {
      const ty = y + ((t * 311) | 0) % (h - 20);
      ctx.drawImage(ctx.canvas, x, ty, w, 12, x + (Math.sin(t * 40) * 16), ty, w, 12);
    }
    const msg = "NO SIGNAL";
    const scale = dramatic ? 7 : 5;
    const tw = textWidth(msg, scale);
    const tx = x + (w - tw) / 2;
    const ty2 = y + h / 2 - (dramatic ? 36 : 20);
    // flicker
    if (!dramatic || ((t * 20) | 0) % 7 !== 0) {
      drawTextGlitch(ctx, msg, tx, ty2, PAL.yellow, scale, t * 4);
    }
    if (caption) {
      const cw = textWidth(caption, 2);
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(x + (w - cw) / 2 - 10, ty2 + (dramatic ? 62 : 48) - 4, cw + 20, 24);
      drawText(ctx, caption, x + (w - cw) / 2, ty2 + (dramatic ? 62 : 48), PAL.chromeHi, 2);
    }
    ctx.restore();
    // antenna
    ctx.strokeStyle = PAL.chrome;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + w * 0.4, y - bezel - 4);
    ctx.lineTo(x + w * 0.28, y - bezel - 58);
    ctx.moveTo(x + w * 0.6, y - bezel - 4);
    ctx.lineTo(x + w * 0.72, y - bezel - 58);
    ctx.stroke();
    ctx.fillStyle = PAL.yellow;
    ctx.beginPath();
    ctx.arc(x + w * 0.28, y - bezel - 58, 6, 0, Math.PI * 2);
    ctx.arc(x + w * 0.72, y - bezel - 58, 6, 0, Math.PI * 2);
    ctx.fill();
    // dials
    ctx.fillStyle = PAL.chromeLo;
    ctx.beginPath();
    ctx.arc(x + 18, y + h + bezel + 8, 9, 0, Math.PI * 2);
    ctx.arc(x + 44, y + h + bezel + 8, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PAL.yellow;
    ctx.beginPath();
    ctx.arc(x + 18, y + h + bezel + 8, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(x + w - 90, y + h + bezel + 2, 60, 10);
    // brand
    const brand = "SKULLZ";
    drawText(ctx, brand, x + w / 2 - textWidth(brand, 1) / 2, y + h + bezel + 4, "#2a2a30", 1);
  }

  function rounded(ctx, x, y, w, h, r, fill, justPath) {
    if (fill) ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    if (!justPath) ctx.fill();
    else ctx.fill();
  }

  function panel(ctx, x, y, w, h, border, opts) {
    opts = opts || {};
    // drop shadow
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(x + 4, y + 5, w, h);
    // body
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "rgba(22,22,34,0.96)");
    g.addColorStop(0.5, "rgba(10,10,18,0.96)");
    g.addColorStop(1, "rgba(8,8,14,0.96)");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w, h);
    // outer border
    ctx.strokeStyle = border || PAL.yellow;
    ctx.lineWidth = opts.thick ? 3 : 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    // inner chrome
    ctx.strokeStyle = "rgba(200,200,212,0.28)";
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    // corner brackets
    const b = border || PAL.yellow;
    ctx.strokeStyle = b;
    ctx.lineWidth = 2;
    const L = 10;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 2 + L); ctx.lineTo(x + 2, y + 2); ctx.lineTo(x + 2 + L, y + 2);
    ctx.moveTo(x + w - 2 - L, y + 2); ctx.lineTo(x + w - 2, y + 2); ctx.lineTo(x + w - 2, y + 2 + L);
    ctx.moveTo(x + 2, y + h - 2 - L); ctx.lineTo(x + 2, y + h - 2); ctx.lineTo(x + 2 + L, y + h - 2);
    ctx.moveTo(x + w - 2 - L, y + h - 2); ctx.lineTo(x + w - 2, y + h - 2); ctx.lineTo(x + w - 2, y + h - 2 - L);
    ctx.stroke();
    // screws
    ctx.fillStyle = PAL.chromeLo;
    [[x + 8, y + 8], [x + w - 10, y + 8], [x + 8, y + h - 10], [x + w - 10, y + h - 10]].forEach(function (p) {
      ctx.beginPath();
      ctx.arc(p[0], p[1], 2, 0, Math.PI * 2);
      ctx.fill();
    });
    if (opts.title) {
      ctx.fillStyle = "rgba(255,212,0,0.08)";
      ctx.fillRect(x + 10, y + 8, w - 20, 20);
      drawText(ctx, opts.title, x + 16, y + 12, PAL.yellow, opts.titleScale || 2);
    }
  }

  function hpBar(ctx, x, y, w, h, hp, max, opts) {
    opts = opts || {};
    ctx.fillStyle = PAL.hpBack;
    ctx.fillRect(x, y, w, h);
    const f = Math.max(0, Math.min(1, hp / Math.max(1, max)));
    const col = f < 0.3 ? PAL.red : f < 0.55 ? PAL.ember : PAL.green;
    const g = ctx.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, "#fff");
    g.addColorStop(0.25, col);
    g.addColorStop(1, palDim(col));
    ctx.fillStyle = g;
    ctx.fillRect(x, y, Math.max(0, w * f), h);
    // shine
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.fillRect(x, y, w * f, Math.max(1, h * 0.35));
    // ticks
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    for (let i = 1; i < 4; i++) ctx.fillRect(x + (w * i) / 4, y, 1, h);
    ctx.strokeStyle = PAL.chromeLo;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
    if (opts.glow && f < 0.3) {
      ctx.strokeStyle = PAL.red;
      ctx.globalAlpha = 0.5 + Math.sin((opts.t || 0) * 10) * 0.4;
      ctx.strokeRect(x - 1, y - 1, w + 2, h + 2);
      ctx.globalAlpha = 1;
    }
  }

  function palDim(hex) {
    if (!hex || hex[0] !== "#") return "#3a1014";
    const n = parseInt(hex.slice(1), 16);
    const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    return "rgb(" + (r * 0.45 | 0) + "," + (g * 0.45 | 0) + "," + (b * 0.45 | 0) + ")";
  }

  function manaBar(ctx, x, y, w, h, value, max, type, t, anim) {
    // animated fill (anim is displayed value, may lag)
    const shown = anim == null ? value : anim;
    const col = TILE_COLOR[type] || PAL.yellow;
    ctx.fillStyle = "#12121a";
    ctx.fillRect(x, y, w, h);
    const f = Math.max(0, Math.min(1, shown / Math.max(1, max)));
    const g = ctx.createLinearGradient(x, y, x + w, y);
    g.addColorStop(0, palDim(col));
    g.addColorStop(0.5, col);
    g.addColorStop(1, "#fff");
    ctx.fillStyle = g;
    ctx.fillRect(x, y, w * f, h);
    // shine sweep
    if (t != null && f > 0) {
      const sx = x + ((t * 60) % (w + 20)) - 10;
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.fillRect(Math.max(x, sx), y, 10, h);
    }
    // pips
    for (let i = 1; i < max; i++) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(x + (w * i) / max, y, 1, h);
    }
    ctx.strokeStyle = col;
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y, w, h);
  }

  function drawButton(ctx, x, y, w, h, label, hovered, enabled, scale) {
    scale = scale || 3;
    ctx.fillStyle = enabled && hovered ? PAL.yellow : (enabled ? "#1a1408" : "#111");
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = enabled ? PAL.yellow : PAL.chromeLo;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    ctx.strokeStyle = PAL.chromeLo;
    ctx.lineWidth = 1;
    ctx.strokeRect(x + 4, y + 4, w - 8, h - 8);
    const tw = textWidth(label, scale);
    const col = enabled && hovered ? PAL.black : (enabled ? PAL.yellow : PAL.muted);
    drawText(ctx, label, x + (w - tw) / 2, y + (h - 7 * scale) / 2, col, scale);
  }

  function drawPortraitGlitch(ctx, img, x, y, w, h, t, selected) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    if (img) {
      // occasional horizontal tear
      const tear = ((t * 4) | 0) % 11 === 0;
      if (tear) {
        const mid = y + ((t * 73) % (h - 10));
        ctx.drawImage(img, x, y, w, h);
        ctx.drawImage(img, x + Math.sin(t * 30) * 8, mid, w, 10);
      } else {
        ctx.drawImage(img, x, y, w, h);
      }
      // RGB split overlay
      ctx.globalAlpha = 0.22 + Math.sin(t * 3) * 0.08;
      ctx.globalCompositeOperation = "screen";
      ctx.fillStyle = PAL.cyan;
      ctx.fillRect(x - 1, y, w, h);
      ctx.fillStyle = PAL.red;
      ctx.fillRect(x + 1, y, w, h);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      // scanline sweep
      const sy = y + ((t * 50) % h);
      ctx.fillStyle = "rgba(0,232,255,0.12)";
      ctx.fillRect(x, sy, w, 6);
    } else {
      ctx.fillStyle = "#1a1a22";
      ctx.fillRect(x, y, w, h);
    }
    ctx.restore();
    ctx.strokeStyle = selected ? PAL.yellow : PAL.chromeLo;
    ctx.lineWidth = selected ? 3 : 1;
    ctx.strokeRect(x - 0.5, y - 0.5, w + 1, h + 1);
  }

  const API = {
    PAL: PAL,
    TILE_COLOR: TILE_COLOR,
    TILE_LABEL: TILE_LABEL,
    FONT: FONT,
    BODY_PALETTES: BODY_PALETTES,
    EYE_COLOR: EYE_COLOR,
    ENEMY_KINDS: ENEMY_KINDS,
    ICON_NAMES: ICON_NAMES,
    IM: IM,
    textWidth: textWidth,
    drawText: drawText,
    drawTextGlitch: drawTextGlitch,
    drawTileFace: drawTileFace,
    drawEnemy: drawEnemy,
    drawHeroSkull: drawHeroSkull,
    drawGloves: drawGloves,
    drawIntent: drawIntent,
    drawBarrier: drawBarrier,
    drawArrow: drawArrow,
    drawScanlines: drawScanlines,
    drawVignette: drawVignette,
    drawStatic: drawStatic,
    drawTV: drawTV,
    drawGlow: drawGlow,
    drawIcon: drawIcon,
    drawStunStars: drawStunStars,
    drawPortraitGlitch: drawPortraitGlitch,
    drawButton: drawButton,
    rounded: rounded,
    panel: panel,
    hpBar: hpBar,
    manaBar: manaBar,
    miniText: miniText,
    warmCache: warmCache,
    enemyFrameIndex: enemyFrameIndex
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  global.SPR = API;
})(typeof window !== "undefined" ? window : globalThis);
