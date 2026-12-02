// Toaster Pit — shared palette, pixel font, and helpers.
// Palette is the shared Mr. Toasty universe set, all on black.
var PIT = PIT || {};

PIT.VERSION = "0.8.6";

PIT.PAL = {
  black:    "#000000",
  yellow:   "#FFD400",
  magenta:  "#ff00c8",
  cyan:     "#00f0ff",
  glitch:   "#ff0040",
  gold:     "#e3b303",
  bone:     "#cbbcd9",
  toast:    "#ff5a00",
  // derived (still on-brief)
  jamDark:  "#7a0070",
  jamMid:   "#c400a0",
  jamLight: "#ff6ae0",
  boneDk:   "#8e849c",
  boneLt:   "#efe6f6",
  crust:    "#a35a18",
  crumb:    "#d4a05a",
  bread:    "#f0d08a",
  burnt:    "#2a1a10",
  burntMid: "#4a2a14",
  ember:    "#ff5a00",
  avo:      "#5a7a20",
  avoLt:    "#8ab03a",
  avoPit:   "#6a3a18",
  silver:   "#8a8a92",
  steel:    "#3a3a40",
  // sickly green: basement ambience ONLY, never UI or jam
  mold:     "#3a5a28",
  moldDk:   "#1a2a14",
  moldLt:   "#5a7a38"
};

PIT.clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
PIT.lerp = function (a, b, t) { return a + (b - a) * t; };
PIT.rand = function (a, b) { return a + Math.random() * (b - a); };
PIT.irand = function (a, b) { return (a + Math.random() * (b - a + 1)) | 0; };
PIT.pick = function (arr) { return arr[(Math.random() * arr.length) | 0]; };
PIT.hexToRgb = function (hex) {
  var h = hex.replace("#", "");
  if (h.length === 3) h = h[0]+h[0]+h[1]+h[1]+h[2]+h[2];
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16)
  };
};

// Seeded RNG (mulberry32) for fair, reproducible pulls in tests.
PIT.makeRng = function (seed) {
  var s = (seed >>> 0) || 1;
  return function () {
    s += 0x6D2B79F5;
    var t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

// Crisp pixel canvas: NEVER smooth. Call before every draw and on every texture.
PIT.crisp = function (ctx) {
  ctx.imageSmoothingEnabled = false;
  if (ctx.mozImageSmoothingEnabled !== undefined) ctx.mozImageSmoothingEnabled = false;
  if (ctx.webkitImageSmoothingEnabled !== undefined) ctx.webkitImageSmoothingEnabled = false;
  if (ctx.msImageSmoothingEnabled !== undefined) ctx.msImageSmoothingEnabled = false;
};

PIT.makeCanvas = function (w, h) {
  var c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  var ctx = c.getContext("2d");
  PIT.crisp(ctx);
  return { canvas: c, ctx: ctx };
};

// 5x7 bitmap font, 1-bit, authored for nearest-neighbor scaling.
// Each glyph is 7 rows of 5-bit integers (LSB is the left pixel).
PIT.FONT = {
  " ": [0,0,0,0,0,0,0],
  "A": [14,17,17,31,17,17,17],
  "B": [15,17,17,15,17,17,15],
  "C": [14,17,1,1,1,17,14],
  "D": [15,17,17,17,17,17,15],
  "E": [31,1,1,15,1,1,31],
  "F": [31,1,1,15,1,1,1],
  "G": [14,17,1,29,17,17,14],
  "H": [17,17,17,31,17,17,17],
  "I": [14,4,4,4,4,4,14],
  "J": [28,8,8,8,8,9,6],
  "K": [17,9,5,3,5,9,17],
  "L": [1,1,1,1,1,1,31],
  "M": [17,27,21,21,17,17,17],
  "N": [17,17,19,21,25,17,17],
  "O": [14,17,17,17,17,17,14],
  "P": [15,17,17,15,1,1,1],
  "Q": [14,17,17,17,21,9,22],
  "R": [15,17,17,15,5,9,17],
  "S": [14,17,1,14,16,17,14],
  "T": [31,4,4,4,4,4,4],
  "U": [17,17,17,17,17,17,14],
  "V": [17,17,17,17,17,10,4],
  "W": [17,17,17,21,21,21,10],
  "X": [17,17,10,4,10,17,17],
  "Y": [17,17,10,4,4,4,4],
  "Z": [31,16,8,4,2,1,31],
  "0": [14,17,25,21,19,17,14],
  "1": [4,6,4,4,4,4,14],
  "2": [14,17,16,8,4,2,31],
  "3": [14,17,16,12,16,17,14],
  "4": [8,12,10,9,31,8,8],
  "5": [31,1,15,16,16,17,14],
  "6": [14,17,1,15,17,17,14],
  "7": [31,16,8,4,4,4,4],
  "8": [14,17,17,14,17,17,14],
  "9": [14,17,17,30,16,17,14],
  ".": [0,0,0,0,0,0,4],
  ",": [0,0,0,0,0,4,2],
  "!": [4,4,4,4,4,0,4],
  "?": [14,17,16,8,4,0,4],
  ":": [0,4,0,0,0,4,0],
  ";": [0,4,0,0,0,4,2],
  "-": [0,0,0,14,0,0,0],
  "+": [0,4,4,31,4,4,0],
  "=": [0,0,31,0,31,0,0],
  "/": [16,16,8,4,2,1,1],
  "'": [4,4,2,0,0,0,0],
  '"': [10,10,0,0,0,0,0],
  "%": [19,19,8,4,2,25,25],
  "$": [4,14,5,14,20,14,4],
  "#": [10,31,10,31,10,31,10],
  "*": [0,10,4,31,4,10,0],
  "(": [8,4,2,2,2,4,8],
  ")": [2,4,8,8,8,4,2],
  "×": [0,17,10,4,10,17,0],
  "&": [6,9,6,15,9,9,22],
  "↑": [4,14,21,4,4,4,4],
  "↓": [4,4,4,4,21,14,4]
};
// alias lowercase to uppercase
(function () {
  var k, K;
  for (k in PIT.FONT) {
    if (k.length === 1 && k >= "A" && k <= "Z") PIT.FONT[k.toLowerCase()] = PIT.FONT[k];
  }
  PIT.FONT["x"] = [0,17,10,4,10,17,0];
})();

PIT.glyphW = function (ch, scale) {
  if (ch === " ") return 3 * scale;
  return 6 * scale; // 5 px + 1 gap
};

PIT.textWidth = function (text, scale) {
  scale = scale || 2;
  var w = 0, i;
  for (i = 0; i < text.length; i++) w += PIT.glyphW(text[i], scale);
  return w;
};

PIT.drawGlyph = function (ctx, ch, x, y, scale, color) {
  var g = PIT.FONT[ch] || PIT.FONT[ch.toUpperCase()] || PIT.FONT["?"];
  var r, c, bit;
  ctx.fillStyle = color;
  for (r = 0; r < 7; r++) {
    for (c = 0; c < 5; c++) {
      bit = (g[r] >> c) & 1;
      if (bit) ctx.fillRect(x + c * scale, y + r * scale, scale, scale);
    }
  }
};

// Pixel text. Integer positions, no smoothing.
PIT.drawText = function (ctx, text, x, y, scale, color) {
  PIT.crisp(ctx);
  scale = scale || 2;
  x = Math.round(x);
  y = Math.round(y);
  var i, ch, w = 0;
  for (i = 0; i < text.length; i++) {
    ch = text[i];
    PIT.drawGlyph(ctx, ch, x + w, y, scale, color);
    w += PIT.glyphW(ch, scale);
  }
  return w;
};

// RGB-split text for headings, Mr. Toasty's lines, and Burn alerts.
// Cyan left, magenta right, main color (yellow / gold / glitch red) on top.
PIT.drawRgbText = function (ctx, text, x, y, scale, main, split) {
  PIT.crisp(ctx);
  scale = scale || 2;
  split = split == null ? Math.max(1, Math.round(scale / 2)) : split;
  x = Math.round(x);
  y = Math.round(y);
  var cyan = PIT.PAL.cyan, mag = PIT.PAL.magenta;
  PIT.drawText(ctx, text, x - split, y, scale, cyan);
  PIT.drawText(ctx, text, x + split, y, scale, mag);
  return PIT.drawText(ctx, text, x, y, scale, main || PIT.PAL.yellow);
};

PIT.drawTextAlign = function (ctx, text, x, y, scale, color, align, rgb, split) {
  var w = PIT.textWidth(text, scale);
  var px = x;
  if (align === "center") px = x - (w >> 1);
  else if (align === "right") px = x - w;
  if (rgb) return PIT.drawRgbText(ctx, text, px, y, scale, color, split);
  return PIT.drawText(ctx, text, px, y, scale, color);
};

// Wrap a long line into rows that fit `maxW` pixels.
PIT.wrapText = function (text, scale, maxW) {
  var words = text.split(" "), lines = [], cur = "", i, trial;
  for (i = 0; i < words.length; i++) {
    trial = cur ? cur + " " + words[i] : words[i];
    if (PIT.textWidth(trial, scale) > maxW && cur) {
      lines.push(cur);
      cur = words[i];
    } else cur = trial;
  }
  if (cur) lines.push(cur);
  return lines;
};

// Nearest-neighbor CanvasTexture helper (no blur, no mipmaps).
PIT.nearestTex = function (canvas, repeat) {
  var tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
};

// Linear + mipmaps + anisotropy for the high-res NFT slot icons (v0.4).
PIT.sharpTex = function (canvas, aniso, repeat) {
  var tex = new THREE.CanvasTexture(canvas);
  tex.magFilter = THREE.LinearFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.generateMipmaps = true;
  tex.anisotropy = aniso || 8;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping;
  tex.needsUpdate = true;
  return tex;
};

PIT.colorMat = function (hex, opts) {
  opts = opts || {};
  var m = new THREE.MeshStandardMaterial({
    color: hex,
    roughness: opts.roughness == null ? 0.65 : opts.roughness,
    metalness: opts.metalness == null ? 0 : opts.metalness,
    flatShading: !!opts.flatShading,
    transparent: !!opts.transparent,
    opacity: opts.opacity == null ? 1 : opts.opacity,
    emissive: opts.emissive || 0x000000,
    emissiveIntensity: opts.emissiveIntensity == null ? 0 : opts.emissiveIntensity,
    vertexColors: !!opts.vertexColors,
    side: opts.side || THREE.FrontSide,
    envMapIntensity: opts.envMapIntensity == null ? 1 : opts.envMapIntensity
  });
  return m;
};
