/**
 * Skullz: Crumb Dungeon — cardboard-cutout render kit.
 * All original. Style-inspired by handmade paper/cardboard standees
 * (thick marker outlines, torn edges, corrugation, scribble hatch).
 * No third-party characters, logos, layouts, or traced art.
 * Jam is fruit jam (magenta / strawberry), never blood.
 */
(function (global) {
  "use strict";

  const W = 1280, H = 720;

  const C = {
    kraft: "#c4a06a",
    kraftLt: "#e0c894",
    kraftMid: "#a07848",
    kraftDk: "#6a4a28",
    kraftDeep: "#3e2a16",
    flute: "#b89860",
    paper: "#f3ead4",
    paper2: "#e8dcc0",
    paperStain: "#d4c4a0",
    ink: "#1a1208",
    inkSoft: "#2a2016",
    marker: "#14100c",
    tape: "#dcc888",
    tapeDk: "#c4a858",
    stage: "#100e0c",
    stage2: "#181410",
    stageDeep: "#080706",
    wood: "#5a3c22",
    woodLt: "#7a5634",
    woodDk: "#3a2414",
    bone: "#e6d5b8",
    boneDk: "#b8a07a",
    ember: "#c45e28",
    emberHot: "#e07830",
    emberDk: "#7a3010",
    crumb: "#c4924a",
    crumbLt: "#e0b86a",
    crumbDk: "#7a4e24",
    butter: "#e2c84a",
    butterLt: "#f0de80",
    butterDk: "#b89820",
    jam: "#d14a86",
    jamLt: "#f090b8",
    jamDk: "#8a2860",
    jamLeaf: "#6a8f3c",
    spark: "#3a9aaa",
    sparkLt: "#7cc8d0",
    sparkDk: "#1a5860",
    wild: "#c8a020",
    wildLt: "#e8cc50",
    honey: "#d4a017",
    honeyLt: "#efcc60",
    honeyDk: "#8a6808",
    gold: "#c9a030",
    cream: "#f6f0de",
    rust: "#8a4a28",
    shadow: "rgba(0,0,0,0.45)",
    hp: "#b84a4a",
    hpBack: "#3a2018",
    hpOk: "#5a8a48"
  };

  const TILE_PAL = {
    bone:   { fill: C.bone,   ink: C.ink, accent: C.boneDk,  paper: "#efe6d4" },
    ember:  { fill: C.ember,  ink: C.ink, accent: C.emberHot, paper: "#f0d8c4" },
    crumb:  { fill: C.crumb,  ink: C.ink, accent: C.crumbLt, paper: "#f0e0c4" },
    butter: { fill: C.butter, ink: C.ink, accent: C.butterLt, paper: "#f4eccc" },
    jam:    { fill: C.jam,    ink: C.ink, accent: C.jamLt,   paper: "#f4dce8" },
    spark:  { fill: C.spark,  ink: C.ink, accent: C.sparkLt, paper: "#dce8ea" },
    wild:   { fill: C.wild,   ink: C.ink, accent: C.wildLt,  paper: "#efe6c4" }
  };

  // ---------- RNG / noise ----------
  function hashStr(s) {
    let h = 2166136261;
    s = String(s);
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
    return h >>> 0;
  }
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function makeLattice(seed, n) {
    const r = rng(seed);
    const g = new Float32Array(n * n);
    for (let i = 0; i < g.length; i++) g[i] = r();
    return { g: g, n: n };
  }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function smooth(t) { return t * t * (3 - 2 * t); }
  function sampleLat(lat, x, y) {
    const n = lat.n;
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = smooth(x - ix), fy = smooth(y - iy);
    function at(i, j) { return lat.g[(((j % n) + n) % n) * n + (((i % n) + n) % n)]; }
    const a = lerp(at(ix, iy), at(ix + 1, iy), fx);
    const b = lerp(at(ix, iy + 1), at(ix + 1, iy + 1), fx);
    return lerp(a, b, fy);
  }
  function fbm(lat, x, y, oct) {
    oct = oct || 4;
    let a = 0, w = 1, s = 0;
    for (let i = 0; i < oct; i++) {
      a += sampleLat(lat, x, y) * w;
      s += w;
      w *= 0.5;
      x *= 2; y *= 2;
    }
    return a / s;
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    return { c: c, ctx: ctx };
  }

  // ---------- Textures ----------
  const TEX = {};
  let LATS = {};

  function hexToRgb(hex) {
    const n = parseInt(hex.slice(1), 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function makeCardboardTex(seed, pal, fluteDir) {
    pal = pal || { base: [196, 160, 106], light: [224, 200, 148], dark: [106, 74, 40] };
    const w = 256, h = 256;
    const { c, ctx } = makeCanvas(w, h);
    const lat = makeLattice(seed, 32);
    const lat2 = makeLattice(seed + 17, 48);
    const img = ctx.createImageData(w, h);
    const d = img.data;
    const period = 6.5 + (seed % 5) * 0.4;
    const ang = (fluteDir == null ? (seed % 7) * 0.08 - 0.2 : fluteDir);
    const ca = Math.cos(ang), sa = Math.sin(ang);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbm(lat, x * 0.045, y * 0.05, 4);
        const n2 = sampleLat(lat2, x * 0.18, y * 0.18);
        const flute = Math.sin(((x * ca + y * sa) / period) * Math.PI * 2);
        const flute2 = Math.sin(((x * ca + y * sa) / period) * Math.PI * 2 + 0.6) * 0.35;
        let t = n * 0.55 + 0.22 + flute * 0.16 + flute2 * 0.08 + (n2 - 0.5) * 0.12;
        // fiber streaks
        t += (fbm(lat, x * 0.12, y * 0.015, 2) - 0.5) * 0.1;
        t = Math.max(0, Math.min(1, t));
        const r = pal.dark[0] + (pal.light[0] - pal.dark[0]) * t;
        const g = pal.dark[1] + (pal.light[1] - pal.dark[1]) * t;
        const b = pal.dark[2] + (pal.light[2] - pal.dark[2]) * t;
        const i = (y * w + x) * 4;
        // speckles
        const speck = sampleLat(lat2, x * 0.9, y * 0.9);
        const k = speck > 0.92 ? 0.78 : speck < 0.06 ? 1.08 : 1;
        d[i] = Math.max(0, Math.min(255, r * k));
        d[i + 1] = Math.max(0, Math.min(255, g * k));
        d[i + 2] = Math.max(0, Math.min(255, b * k));
        d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    // a few longer scratches & stains
    const r = rng(seed + 99);
    ctx.globalAlpha = 0.12;
    for (let i = 0; i < 8; i++) {
      ctx.strokeStyle = r() > 0.5 ? "rgba(60,30,10,0.7)" : "rgba(255,230,190,0.5)";
      ctx.lineWidth = 0.6 + r() * 1.4;
      ctx.beginPath();
      const x0 = r() * w, y0 = r() * h;
      ctx.moveTo(x0, y0);
      ctx.quadraticCurveTo(x0 + (r() - 0.5) * 80, y0 + (r() - 0.5) * 40, x0 + (r() - 0.5) * 140, y0 + (r() - 0.5) * 30);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return c;
  }

  function makePaperTex(seed) {
    const w = 256, h = 256;
    const { c, ctx } = makeCanvas(w, h);
    const lat = makeLattice(seed, 32);
    const img = ctx.createImageData(w, h);
    const d = img.data;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const n = fbm(lat, x * 0.06, y * 0.06, 4);
        const fiber = fbm(lat, x * 0.2, y * 0.02, 2);
        const t = 0.72 + n * 0.22 + (fiber - 0.5) * 0.08;
        const i = (y * w + x) * 4;
        d[i] = 232 + t * 20;
        d[i + 1] = 220 + t * 22;
        d[i + 2] = 196 + t * 22;
        d[i + 3] = 255;
        if (n > 0.88) { d[i] -= 18; d[i + 1] -= 22; d[i + 2] -= 16; }
      }
    }
    ctx.putImageData(img, 0, 0);
    // faint ruled lines on some papers? skip — more craft notebook optional
    const r = rng(seed);
    ctx.globalAlpha = 0.08;
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = r() > 0.5 ? "#c4a070" : "#8a6a40";
      ctx.beginPath();
      ctx.ellipse(r() * w, r() * h, 20 + r() * 50, 12 + r() * 30, r() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    return c;
  }

  function makeTapeSprite(seed, w, h) {
    w = w || 86; h = h || 28;
    const { c, ctx } = makeCanvas(w + 16, h + 16);
    const pts = wobbleRect(8, 8, w, h, seed, 1.6, 0.9);
    // torn ends — chew the short sides
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x < 16 || p.x > w) {
        p.x += Math.sin(p.y * 0.8 + seed) * 2.2;
      }
    }
    ctx.save();
    beginClosed(ctx, pts);
    ctx.clip();
    ctx.fillStyle = "rgba(220,200,120,0.72)";
    ctx.fill();
    const tex = TEX.paper;
    if (tex) {
      ctx.globalAlpha = 0.45;
      ctx.drawImage(tex, 0, 0, c.width, c.height);
      ctx.globalAlpha = 1;
    }
    ctx.globalCompositeOperation = "multiply";
    ctx.fillStyle = "rgba(200,170,80,0.35)";
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    // wrinkles
    const r = rng(seed);
    ctx.strokeStyle = "rgba(90,70,20,0.18)";
    ctx.lineWidth = 0.8;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(10 + r() * w, 8 + r() * h);
      ctx.quadraticCurveTo(20 + r() * w, 8 + r() * h, 10 + r() * w, 8 + r() * h);
      ctx.stroke();
    }
    ctx.restore();
    strokeWobbly(ctx, pts, { width: 1.1, color: "rgba(80,60,20,0.35)", seed: seed, amp: 0.5 });
    return c;
  }

  function buildTextures() {
    LATS.n1 = makeLattice(101, 32);
    LATS.n2 = makeLattice(202, 48);
    LATS.n3 = makeLattice(303, 24);
    TEX.kraft = makeCardboardTex(11, { base: [196, 160, 106], light: [226, 204, 150], dark: [110, 76, 42] }, 0.05);
    TEX.kraft2 = makeCardboardTex(22, { base: [170, 130, 80], light: [210, 180, 130], dark: [90, 58, 30] }, 1.2);
    TEX.kraftDk = makeCardboardTex(33, { base: [120, 90, 58], light: [160, 126, 82], dark: [60, 40, 24] }, 0.4);
    TEX.stone = makeCardboardTex(44, { base: [90, 82, 70], light: [130, 122, 108], dark: [48, 42, 36] }, 0.15);
    TEX.wood = makeCardboardTex(55, { base: [110, 74, 42], light: [150, 108, 64], dark: [58, 36, 20] }, 1.55);
    TEX.paper = makePaperTex(66);
    TEX.paper2 = makePaperTex(77);
    TEX.yellowCard = makeCardboardTex(88, { base: [210, 180, 80], light: [230, 210, 120], dark: [140, 110, 40] }, 0.2);
    TEX.tape = [];
    for (let i = 0; i < 6; i++) TEX.tape.push(makeTapeSprite(200 + i * 13, 70 + (i % 3) * 14, 22 + (i % 2) * 6));
  }

  // ---------- Path utilities ----------
  function dist(a, b) { return Math.hypot(b.x - a.x, b.y - a.y); }

  function resample(pts, spacing, closed) {
    if (!pts || pts.length < 2) return (pts || []).slice();
    const out = [];
    const n = pts.length;
    const last = closed ? n : n - 1;
    let carry = 0;
    for (let i = 0; i < last; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const len = dist(a, b);
      let t = carry;
      while (t < len) {
        const u = t / (len || 1);
        out.push({ x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u });
        t += spacing;
      }
      carry = t - len;
    }
    if (!closed) out.push({ x: pts[n - 1].x, y: pts[n - 1].y });
    return out.length ? out : pts.slice();
  }

  function wobblePoints(pts, seed, amp, closed, jitter, t) {
    const r = rng(seed);
    const src = resample(pts, Math.max(2.5, 5 - (amp || 1)), closed);
    const n = src.length;
    const out = [];
    // precompute a slow noise wave
    const ph = r() * 10;
    for (let i = 0; i < n; i++) {
      const p = src[i];
      const prev = src[(i + n - 1) % n];
      const next = src[(i + 1) % n];
      let dx = next.x - prev.x, dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len;
      const wave = Math.sin(i * 0.37 + ph) * 0.6 + Math.sin(i * 0.13 + ph * 2) * 0.4;
      const raw = (r() - 0.5) * 2;
      let off = (amp || 1.4) * (wave * 0.7 + raw * 0.5);
      if (jitter) off += Math.sin((t || 0) * 17 + i * 0.6) * jitter;
      out.push({ x: p.x + nx * off, y: p.y + ny * off });
    }
    return out;
  }

  function tearOffset(pts, seed, baseOut, amp) {
    const r = rng(seed);
    const src = resample(pts, 4, true);
    const n = src.length;
    // a few deep tears
    const tears = [];
    const tn = 3 + (r() * 4 | 0);
    for (let i = 0; i < tn; i++) {
      tears.push({ at: (r() * n) | 0, w: 2 + r() * 5, depth: (r() * 0.6 + 0.5) * (amp || 4) });
    }
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = src[i];
      const prev = src[(i + n - 1) % n];
      const next = src[(i + 1) % n];
      let dx = next.x - prev.x, dy = next.y - prev.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dy / len, ny = -dx / len;
      let d = (baseOut || 5) + (amp || 3) * (0.35 + Math.sin(i * 0.21 + seed) * 0.35 + (r() - 0.5) * 0.4);
      for (let k = 0; k < tears.length; k++) {
        let distI = Math.abs(i - tears[k].at);
        distI = Math.min(distI, n - distI);
        if (distI < tears[k].w) {
          const u = 1 - distI / tears[k].w;
          // V-shaped tear inward or outward
          d += tears[k].depth * u * u * (r() > 0.35 ? 1 : -0.6);
        }
      }
      out.push({ x: p.x + nx * d, y: p.y + ny * d });
    }
    return out;
  }

  function wobbleRect(x, y, w, h, seed, amp, corner) {
    corner = corner == null ? 4 : corner;
    const pts = [];
    const steps = function (ax, ay, bx, by, n) {
      for (let i = 0; i < n; i++) {
        const u = i / n;
        pts.push({ x: ax + (bx - ax) * u, y: ay + (by - ay) * u });
      }
    };
    const c = corner;
    steps(x + c, y, x + w - c, y, 8);
    steps(x + w - c, y, x + w, y + c, 3);
    steps(x + w, y + c, x + w, y + h - c, 6);
    steps(x + w, y + h - c, x + w - c, y + h, 3);
    steps(x + w - c, y + h, x + c, y + h, 8);
    steps(x + c, y + h, x, y + h - c, 3);
    steps(x, y + h - c, x, y + c, 6);
    steps(x, y + c, x + c, y, 3);
    return wobblePoints(pts, seed, amp == null ? 1.8 : amp, true);
  }

  function wobbleEllipse(cx, cy, rx, ry, seed, n, amp) {
    n = n || 28;
    const r = rng(seed);
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + (r() - 0.5) * 0.08;
      pts.push({ x: cx + Math.cos(a) * rx * k, y: cy + Math.sin(a) * ry * k });
    }
    return wobblePoints(pts, seed + 3, amp == null ? 1.6 : amp, true);
  }

  function blob(cx, cy, rx, ry, seed, n, amp) {
    n = n || 24;
    const r = rng(seed);
    const harms = [];
    for (let k = 1; k <= 5; k++) harms.push({ k: k, a: (r() - 0.5) * (0.18 / k), p: r() * Math.PI * 2 });
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      let rad = 1;
      for (let h = 0; h < harms.length; h++) rad += harms[h].a * Math.cos(harms[h].k * a + harms[h].p);
      pts.push({ x: cx + Math.cos(a) * rx * rad, y: cy + Math.sin(a) * ry * rad });
    }
    return wobblePoints(pts, seed + 9, amp == null ? 1.8 : amp, true);
  }

  function beginClosed(ctx, pts) {
    if (!pts || !pts.length) return;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
  }

  function boundsOf(pts) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i];
      if (p.x < x0) x0 = p.x; if (p.y < y0) y0 = p.y;
      if (p.x > x1) x1 = p.x; if (p.y > y1) y1 = p.y;
    }
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  // ---------- Kit strokes / fills ----------
  function strokeWobbly(ctx, pts, opts) {
    opts = opts || {};
    if (!pts || pts.length < 2) return;
    const closed = opts.closed !== false;
    const amp = opts.amp == null ? 1.1 : opts.amp;
    const wob = wobblePoints(pts, opts.seed || 1, amp, closed, opts.jitter || 0, opts.t || 0);
    const width = opts.width == null ? 3.2 : opts.width;
    ctx.save();
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    ctx.strokeStyle = opts.color || C.marker;
    // felt-tip bleed
    if (!opts.thinBleed) {
      ctx.globalAlpha = opts.bleedAlpha == null ? 0.28 : opts.bleedAlpha;
      ctx.lineWidth = width * 1.55;
      beginClosed(ctx, wob);
      if (!closed) { ctx.beginPath(); ctx.moveTo(wob[0].x, wob[0].y); for (let i = 1; i < wob.length; i++) ctx.lineTo(wob[i].x, wob[i].y); }
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.lineWidth = width;
    if (closed) {
      beginClosed(ctx, wob);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(wob[0].x, wob[0].y);
      for (let i = 1; i < wob.length; i++) ctx.lineTo(wob[i].x, wob[i].y);
      ctx.stroke();
    }
    // second trace, slightly offset, thinner — handmade double stroke
    if (opts.double !== false && width > 1.6) {
      const r = rng((opts.seed || 1) + 41);
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = width * 0.55;
      ctx.beginPath();
      for (let i = 0; i < wob.length; i++) {
        const p = wob[i];
        const ox = (r() - 0.5) * 1.4, oy = (r() - 0.5) * 1.4;
        if (i === 0) ctx.moveTo(p.x + ox, p.y + oy);
        else ctx.lineTo(p.x + ox, p.y + oy);
      }
      if (closed) ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function fillTextured(ctx, pts, tex, opts) {
    opts = opts || {};
    if (!pts || !pts.length) return;
    const b = boundsOf(pts);
    const pad = 24;
    ctx.save();
    beginClosed(ctx, pts);
    ctx.clip();
    if (opts.flat) {
      ctx.fillStyle = opts.flat;
      ctx.fillRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
    }
    if (tex) {
      ctx.globalAlpha = opts.texAlpha == null ? 1 : opts.texAlpha;
      const ox = opts.ox || 0, oy = opts.oy || 0;
      const tw = tex.width, th = tex.height;
      const x0 = Math.floor((b.x - pad - ox) / tw) * tw + ox;
      const y0 = Math.floor((b.y - pad - oy) / th) * th + oy;
      for (let y = y0; y < b.y + b.h + pad; y += th) {
        for (let x = x0; x < b.x + b.w + pad; x += tw) {
          ctx.drawImage(tex, x, y);
        }
      }
      ctx.globalAlpha = 1;
    }
    if (opts.tint) {
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = opts.tintAlpha == null ? 1 : opts.tintAlpha;
      ctx.fillStyle = opts.tint;
      ctx.fillRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
    }
    if (opts.shade) {
      const sh = opts.shade;
      const g = ctx.createLinearGradient(b.x, b.y, b.x + (sh.dx || 0) * b.w, b.y + (sh.dy == null ? 1 : sh.dy) * b.h);
      g.addColorStop(0, sh.hi || "rgba(255,255,255,0.18)");
      g.addColorStop(0.45, "rgba(255,255,255,0)");
      g.addColorStop(1, sh.lo || "rgba(40,20,8,0.28)");
      ctx.fillStyle = g;
      ctx.fillRect(b.x - pad, b.y - pad, b.w + pad * 2, b.h + pad * 2);
    }
    ctx.restore();
  }

  function scribbleHatch(ctx, pts, opts) {
    opts = opts || {};
    if (!pts || !pts.length) return;
    const b = boundsOf(pts);
    const r = rng(opts.seed || 7);
    const ang = (opts.angle == null ? -38 : opts.angle) * Math.PI / 180;
    const ca = Math.cos(ang), sa = Math.sin(ang);
    const density = opts.density == null ? 7 : opts.density;
    const color = opts.color || "rgba(20,12,6,0.28)";
    ctx.save();
    beginClosed(ctx, pts);
    ctx.clip();
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    const span = Math.hypot(b.w, b.h) + 40;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const lines = Math.max(4, ((b.w + b.h) / density) | 0);
    for (let i = -2; i < lines + 2; i++) {
      const off = (i - lines / 2) * density + (r() - 0.5) * 2.5;
      const x0 = cx - ca * span + sa * off;
      const y0 = cy - sa * span - ca * off;
      const x1 = cx + ca * span + sa * off;
      const y1 = cy + sa * span - ca * off;
      // break into short scribbles
      const segs = 2 + (r() * 4 | 0);
      for (let s = 0; s < segs; s++) {
        if (r() > (opts.prob == null ? 0.78 : opts.prob)) continue;
        const t0 = s / segs + r() * 0.08;
        const t1 = Math.min(1, t0 + 0.12 + r() * 0.25);
        ctx.lineWidth = (opts.width || 0.85) * (0.6 + r() * 0.8);
        ctx.globalAlpha = 0.45 + r() * 0.55;
        ctx.beginPath();
        const ax = x0 + (x1 - x0) * t0 + (r() - 0.5) * 2;
        const ay = y0 + (y1 - y0) * t0 + (r() - 0.5) * 2;
        const bx = x0 + (x1 - x0) * t1 + (r() - 0.5) * 2;
        const by = y0 + (y1 - y0) * t1 + (r() - 0.5) * 2;
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo((ax + bx) / 2 + (r() - 0.5) * 4, (ay + by) / 2 + (r() - 0.5) * 4, bx, by);
        ctx.stroke();
      }
    }
    // optional cross
    if (opts.cross) {
      const ang2 = ang + Math.PI / 2.15;
      const ca2 = Math.cos(ang2), sa2 = Math.sin(ang2);
      for (let i = 0; i < lines; i++) {
        if (r() > 0.55) continue;
        const off = (i - lines / 2) * density * 1.3 + (r() - 0.5) * 3;
        ctx.lineWidth = 0.7;
        ctx.globalAlpha = 0.35 + r() * 0.3;
        ctx.beginPath();
        ctx.moveTo(cx - ca2 * span * 0.5 + sa2 * off, cy - sa2 * span * 0.5 - ca2 * off);
        ctx.lineTo(cx + ca2 * span * 0.4 + sa2 * off, cy + sa2 * span * 0.4 - ca2 * off);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  function dropShadow(ctx, pts, opts) {
    opts = opts || {};
    const dx = opts.dx == null ? 6 : opts.dx;
    const dy = opts.dy == null ? 9 : opts.dy;
    ctx.save();
    ctx.translate(dx, dy);
    beginClosed(ctx, pts);
    ctx.fillStyle = opts.color || "rgba(0,0,0,0.42)";
    try { ctx.filter = "blur(" + (opts.blur == null ? 6 : opts.blur) + "px)"; } catch (e) {}
    ctx.fill();
    ctx.filter = "none";
    ctx.restore();
  }

  function groundShadow(ctx, cx, cy, rx, ry, alpha) {
    ctx.save();
    const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, rx);
    g.addColorStop(0, "rgba(0,0,0," + (alpha == null ? 0.45 : alpha) + ")");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry || rx * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function thicknessEdge(ctx, pts, seed, dx, dy) {
    dx = dx == null ? 3.5 : dx;
    dy = dy == null ? 4.5 : dy;
    const edge = pts.map(function (p) { return { x: p.x + dx, y: p.y + dy }; });
    ctx.save();
    // fill the "side" by drawing edge then subtracting? simple: fill edge first in dark kraft
    beginClosed(ctx, edge);
    ctx.fillStyle = C.kraftDeep;
    ctx.fill();
    ctx.restore();
    // flute ticks along the lower-right silhouette
    const r = rng(seed || 3);
    ctx.save();
    ctx.strokeStyle = "rgba(180,150,90,0.45)";
    ctx.lineWidth = 0.8;
    const src = resample(pts, 5, true);
    for (let i = 0; i < src.length; i++) {
      const p = src[i];
      const q = { x: p.x + dx, y: p.y + dy };
      // only ticks that go "out" downward-right
      if (q.x + q.y < p.x + p.y + 2) continue;
      if (r() > 0.72) continue;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function fluteRim(ctx, outer, inner, seed) {
    // short corrugation marks in the paper/cardboard rim
    const r = rng(seed || 5);
    const a = resample(outer, 6, true);
    const b = resample(inner, 6, true);
    const n = Math.min(a.length, b.length);
    ctx.save();
    ctx.lineCap = "butt";
    for (let i = 0; i < n; i++) {
      if (r() > 0.85) continue;
      const p = a[i], q = b[Math.min(i, b.length - 1)];
      ctx.strokeStyle = r() > 0.5 ? "rgba(90,60,28,0.45)" : "rgba(200,170,110,0.35)";
      ctx.lineWidth = 0.9 + r() * 0.8;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(q.x, q.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  /**
   * Full cardboard cutout piece.
   * opts: seed, tex, tint, rim, rimTex, hatch, outline, shadow, thickness, paint, jitter, t
   */
  function piece(ctx, pts, opts) {
    opts = opts || {};
    const seed = opts.seed || 1;
    const rimW = opts.rim == null ? 6 : opts.rim;
    const outer = rimW > 0 ? tearOffset(pts, seed + 5, rimW, opts.rimAmp == null ? 3.2 : opts.rimAmp) : pts;
    if (opts.shadow !== false) {
      dropShadow(ctx, outer, opts.shadow || { dx: 5, dy: 8, blur: 7 });
    }
    if (opts.thickness !== false) {
      thicknessEdge(ctx, outer, seed, opts.tdx, opts.tdy);
    }
    // torn rim (paper or raw cardboard)
    if (rimW > 0) {
      fillTextured(ctx, outer, opts.rimTex || TEX.paper, {
        tint: opts.rimTint || C.paper,
        tintAlpha: 0.85,
        shade: { hi: "rgba(255,255,255,0.2)", lo: "rgba(80,50,20,0.15)" }
      });
      fluteRim(ctx, outer, pts, seed + 8);
    }
    fillTextured(ctx, pts, opts.tex || TEX.kraft, {
      tint: opts.tint,
      tintAlpha: opts.tintAlpha == null ? (opts.tint ? 0.82 : 0) : opts.tintAlpha,
      shade: opts.shade !== false ? (opts.shade || { hi: "rgba(255,250,230,0.16)", lo: "rgba(50,28,10,0.26)", dy: 1 }) : null,
      ox: opts.ox, oy: opts.oy
    });
    if (opts.hatch !== false) {
      const h = opts.hatch || {};
      scribbleHatch(ctx, pts, {
        seed: seed + 21,
        density: h.density || 8,
        color: h.color || "rgba(28,16,8,0.26)",
        angle: h.angle,
        cross: h.cross !== false,
        width: h.width,
        prob: h.prob
      });
    }
    if (opts.paint) {
      ctx.save();
      beginClosed(ctx, pts);
      ctx.clip();
      opts.paint(ctx, pts);
      ctx.restore();
    }
    if (opts.outline !== false) {
      const ow = (opts.outline && opts.outline.width) || opts.outlineWidth || 3.4;
      const oc = (opts.outline && opts.outline.color) || opts.outlineColor || C.marker;
      // outer thin kraft lip
      if (rimW > 0) strokeWobbly(ctx, outer, { width: 1.3, color: C.kraftDk, seed: seed + 2, amp: 0.7, double: false });
      strokeWobbly(ctx, pts, {
        width: ow, color: oc, seed: seed + 3, amp: opts.outlineAmp || 1.0,
        jitter: opts.jitter || 0, t: opts.t || 0
      });
    }
    return { pts: pts, outer: outer };
  }

  // ---------- Hand lettering ----------
  const FONTS = {
    gloria: '"Gloria Hallelujah", "Comic Sans MS", cursive',
    marker: '"Permanent Marker", "Comic Sans MS", cursive'
  };
  let fontsReady = false;

  function handText(ctx, text, x, y, opts) {
    opts = opts || {};
    text = String(text == null ? "" : text);
    const size = opts.size || 18;
    const font = (opts.font === "gloria" ? FONTS.gloria : FONTS.marker);
    ctx.save();
    ctx.font = (opts.italic ? "italic " : "") + size + "px " + font;
    ctx.textAlign = opts.align || "left";
    ctx.textBaseline = opts.baseline || "top";
    ctx.lineJoin = "round";
    if (opts.shadow) {
      ctx.fillStyle = "rgba(0,0,0,0.4)";
      ctx.fillText(text, x + 1.5, y + 1.8);
    }
    if (opts.stroke) {
      ctx.strokeStyle = opts.stroke;
      ctx.lineWidth = opts.strokeWidth || Math.max(2, size * 0.08);
      ctx.strokeText(text, x, y);
    }
    // slight ink offset for marker richness
    if (opts.ink !== false && size >= 16) {
      ctx.fillStyle = opts.inkColor || "rgba(20,10,4,0.25)";
      ctx.fillText(text, x + 0.6, y + 0.5);
    }
    ctx.fillStyle = opts.color || C.ink;
    if (opts.wobble && text.length > 1) {
      const r = rng(opts.seed || hashStr(text));
      const align = ctx.textAlign;
      // draw glyph by glyph with tiny rotation
      ctx.textAlign = "left";
      let cx = x;
      if (align === "center" || align === "right") {
        const w = ctx.measureText(text).width;
        cx = align === "center" ? x - w / 2 : x - w;
      }
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const cw = ctx.measureText(ch).width;
        ctx.save();
        ctx.translate(cx + cw * 0.5, y + size * 0.15);
        ctx.rotate((r() - 0.5) * 0.08);
        ctx.fillText(ch, -cw * 0.5, -size * 0.15);
        ctx.restore();
        cx += cw;
      }
    } else {
      ctx.fillText(text, x, y);
    }
    ctx.restore();
  }

  function measureHand(ctx, text, size, font) {
    ctx.save();
    ctx.font = (size || 18) + "px " + (font === "gloria" ? FONTS.gloria : FONTS.marker);
    const w = ctx.measureText(String(text)).width;
    ctx.restore();
    return w;
  }

  function scaleToSize(scale) {
    scale = scale || 2;
    if (scale <= 1) return 13;
    if (scale === 2) return 18;
    if (scale === 3) return 26;
    if (scale === 4) return 36;
    return 12 + scale * 8;
  }

  function drawTextWrapped(ctx, str, x, y, color, scale) {
    const size = scaleToSize(scale);
    handText(ctx, str, x, y, { size: size, color: color || C.ink, font: scale >= 3 ? "marker" : "gloria", shadow: scale >= 3 });
  }

  function textWidthWrapped(ctx, str, scale) {
    return measureHand(ctx, str, scaleToSize(scale), scale >= 3 ? "marker" : "gloria");
  }

  // ---------- Tape helper ----------
  function stickTape(ctx, x, y, rot, idx, scale) {
    const spr = TEX.tape[(idx || 0) % TEX.tape.length];
    if (!spr) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rot || 0);
    const s = scale || 1;
    ctx.drawImage(spr, -spr.width * 0.5 * s, -spr.height * 0.5 * s, spr.width * s, spr.height * s);
    ctx.restore();
  }

  // ---------- Bitmap cache for static cutout pieces ----------
  // Blur shadows, texture tiling, and hatch scribbles are expensive to redraw each frame.
  // cachedDraw renders a region once into an offscreen canvas and blits it after that.
  const BMP = new Map();
  const BMP_MAX = 900;
  function cachedDraw(ctx, key, x, y, w, h, pad, fn) {
    pad = pad == null ? 24 : pad;
    const k = key + "|" + Math.round(w) + "x" + Math.round(h);
    let ent = BMP.get(k);
    if (!ent) {
      const cw = Math.ceil(w + pad * 2), ch = Math.ceil(h + pad * 2);
      const mc = makeCanvas(cw, ch);
      mc.ctx.translate(pad - x, pad - y);
      fn(mc.ctx);
      ent = { c: mc.c, pad: pad };
      if (BMP.size >= BMP_MAX) BMP.delete(BMP.keys().next().value);
      BMP.set(k, ent);
    }
    ctx.drawImage(ent.c, x - ent.pad, y - ent.pad);
  }
  function stableKey(o) {
    if (!o) return "";
    return Object.keys(o).sort().map(function (k) {
      const v = o[k];
      if (typeof v === "function") return k + ":fn";
      if (v && typeof v === "object" && !(v instanceof HTMLCanvasElement)) return k + ":{" + stableKey(v) + "}";
      if (v instanceof HTMLCanvasElement) return k + ":cv" + (v.__id || (v.__id = Math.random().toString(36).slice(2)));
      return k + ":" + v;
    }).join(",");
  }

  function paperPanel(ctx, x, y, w, h, opts) {
    opts = opts || {};
    if (opts.inner || opts.noCache) return paperPanelRaw(ctx, x, y, w, h, opts);
    const key = "pp:" + x + "," + y + "," + stableKey(opts);
    let pts = null;
    cachedDraw(ctx, key, x, y, w, h, 34, function (c2) { pts = paperPanelRaw(c2, x, y, w, h, opts); });
    return pts;
  }

  function paperPanelRaw(ctx, x, y, w, h, opts) {
    opts = opts || {};
    const seed = opts.seed || (hashStr(x + "," + y + "," + w) || 9);
    const tilt = opts.tilt != null ? opts.tilt : ((seed % 7) - 3) * 0.004;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.rotate(tilt);
    const pts = wobbleRect(-w / 2, -h / 2, w, h, seed, opts.amp || 2.2, opts.corner || 8);
    const tex = opts.cardboard ? (opts.tex || TEX.kraft) : (opts.tex || TEX.paper);
    piece(ctx, pts, {
      seed: seed,
      tex: tex,
      tint: opts.tint || (opts.cardboard ? C.kraft : C.paper),
      tintAlpha: 0.55,
      rim: opts.rim == null ? (opts.cardboard ? 5 : 4) : opts.rim,
      rimTex: opts.cardboard ? TEX.paper : TEX.kraft,
      rimTint: opts.cardboard ? C.paper : C.kraftLt,
      hatch: opts.hatch == null ? { density: 14, prob: 0.45, cross: false, color: "rgba(40,24,10,0.12)" } : opts.hatch,
      outlineWidth: opts.outlineWidth || 2.8,
      outlineColor: opts.outlineColor || C.marker,
      shadow: opts.shadow || { dx: 4, dy: 6, blur: 6 },
      shade: { hi: "rgba(255,255,245,0.22)", lo: "rgba(80,50,20,0.12)" }
    });
    if (opts.tape !== false) {
      const t = opts.tapeScale || 0.85;
      stickTape(ctx, -w / 2 + 10, -h / 2 + 6, -0.5 + (seed % 5) * 0.08, seed, t);
      stickTape(ctx, w / 2 - 10, -h / 2 + 8, 0.45, seed + 1, t);
      if (h > 80) {
        stickTape(ctx, -w / 2 + 12, h / 2 - 8, 0.5, seed + 2, t * 0.9);
        stickTape(ctx, w / 2 - 14, h / 2 - 6, -0.4, seed + 3, t * 0.9);
      }
    }
    if (opts.title) {
      handText(ctx, opts.title, 0, -h / 2 + 8, {
        size: opts.titleSize || 22, font: "marker", color: opts.titleColor || C.ink,
        align: "center", baseline: "top", wobble: true, seed: seed
      });
    }
    // local origin is center — return a painter helper
    const api = {
      text: function (s, lx, ly, o) {
        handText(ctx, s, -w / 2 + lx, -h / 2 + ly, o || {});
      }
    };
    if (opts.inner) opts.inner(ctx, api, w, h);
    ctx.restore();
    return pts;
  }

  // stash mid-file state for part 2
  const KIT = {
    C: C, TILE_PAL: TILE_PAL, W: W, H: H, TEX: TEX,
    hashStr: hashStr, rng: rng, lerp: lerp, fbm: fbm,
    makeCanvas: makeCanvas, makeLattice: makeLattice, sampleLat: sampleLat,
    resample: resample, wobblePoints: wobblePoints, tearOffset: tearOffset,
    wobbleRect: wobbleRect, wobbleEllipse: wobbleEllipse, blob: blob,
    beginClosed: beginClosed, boundsOf: boundsOf,
    strokeWobbly: strokeWobbly, fillTextured: fillTextured,
    scribbleHatch: scribbleHatch, dropShadow: dropShadow,
    groundShadow: groundShadow, thicknessEdge: thicknessEdge, fluteRim: fluteRim,
    piece: piece, handText: handText, measureHand: measureHand,
    scaleToSize: scaleToSize, drawTextWrapped: drawTextWrapped, textWidthWrapped: textWidthWrapped,
    stickTape: stickTape, paperPanel: paperPanel, paperPanelRaw: paperPanelRaw, FONTS: FONTS,
    cachedDraw: cachedDraw, stableKey: stableKey,
    buildTextures: buildTextures, hexToRgb: hexToRgb
  };
  global.__CUTOUT_KIT = KIT;
  global.CUTOUT = global.CUTOUT || { _kit: KIT, C: C };
})(typeof window !== "undefined" ? window : this);
