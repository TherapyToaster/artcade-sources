/**
 * Skullz: Crumb Dungeon — paper-puppet animation layer (v0.2).
 *
 * Everything here moves like a cardboard standee: hinged rotations from the feet,
 * squash and stretch, flaps, folds, tears, and pooled paper debris. No vector morphs.
 * All art is drawn procedurally with the cutout kit and cached once.
 * Loaded after cutout-complete.js and before game.js.
 */
(function (global) {
  "use strict";
  const W = 1280, H = 720;
  const TAU = Math.PI * 2;
  let K = null, C = null, TEX = null;
  let api = { shake: function () {}, G: null };

  const A = {
    time: 0, hitstop: 0, kickX: 0, kickY: 0, kvx: 0, kvy: 0, rumble: 0,
    events: [], shapes: [], flyers: [], floats: [],
    combo: null, curtain: null, flip: null, boss: null,
    hero: { act: null, t: 0, dur: 0 },
    debris: {}, txt: new Map(), backs: {}, tears: {},
    baked: false, emitT: 0
  };

  // ---------- helpers ----------
  function reduced() { return !!(global.FX && FX.FX && FX.FX.reduced); }
  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function easeOut(t) { t = clamp01(t); return 1 - (1 - t) * (1 - t); }
  function easeOut3(t) { t = clamp01(t); return 1 - Math.pow(1 - t, 3); }
  function easeIn(t) { t = clamp01(t); return t * t; }
  function easeInOut(t) { t = clamp01(t); return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; }
  function easeOutBack(t, s) {
    t = clamp01(t); s = s == null ? 1.70158 : s;
    const c3 = s + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
  }
  function bounceOut(t) {
    t = clamp01(t);
    const n1 = 7.5625, d1 = 2.75;
    if (t < 1 / d1) return n1 * t * t;
    if (t < 2 / d1) { t -= 1.5 / d1; return n1 * t * t + 0.75; }
    if (t < 2.5 / d1) { t -= 2.25 / d1; return n1 * t * t + 0.9375; }
    t -= 2.625 / d1; return n1 * t * t + 0.984375;
  }
  // damped paper spring: starts at 1, wobbles to 0
  function spring(t, freq, decay) { return Math.exp(-decay * t) * Math.cos(freq * t); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function idNum(en) {
    if (en._idn != null) return en._idn;
    let h = 7; const s = String(en.id == null ? en.kind : en.id) + en.kind;
    for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973;
    en._idn = h; return h;
  }
  function later(delay, fn) {
    if (!(delay > 0)) { fn(); return; }
    A.events.push({ t: delay, fn: fn });
  }

  // ---------- sprite baking ----------
  function mk(sz, fn) {
    const m = K.makeCanvas(sz, sz);
    m.ctx.lineJoin = "round"; m.ctx.lineCap = "round";
    fn(m.ctx, sz / 2);
    return m.c;
  }
  function shardPts(cx, cy, r, n, seed, ex, ey) {
    const R = K.rng(seed), pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + (R() - 0.5) * 0.6;
      const rr = r * (0.55 + R() * 0.5);
      pts.push({ x: cx + Math.cos(a) * rr * (ex || 1), y: cy + Math.sin(a) * rr * (ey || 1) });
    }
    return pts;
  }
  function fillPiece(ctx, pts, color, opts) {
    opts = opts || {};
    ctx.save();
    K.beginClosed(ctx, pts); ctx.clip();
    ctx.fillStyle = color; ctx.fillRect(-200, -200, 600, 600);
    if (opts.tex !== false && TEX) {
      const tex = opts.tex || TEX.kraft;
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = opts.texAlpha == null ? 0.45 : opts.texAlpha;
      ctx.drawImage(tex, 0, 0);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    if (opts.paint) opts.paint(ctx);
    ctx.restore();
    if (opts.outline !== false) {
      K.strokeWobbly(ctx, pts, { width: opts.w || 2.2, color: opts.oc || C.marker, seed: opts.seed || 3, amp: 0.5, double: false, bleedAlpha: 0.2 });
    }
  }
  function star(cx, cy, r1, r2, n, rot) {
    const pts = [];
    for (let i = 0; i < n * 2; i++) {
      const a = rot + (i / (n * 2)) * TAU, r = i % 2 ? r2 : r1;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return pts;
  }

  function bakeDebris() {
    const D = A.debris;
    D.card = []; D.cardDk = []; D.paper = [];
    for (let i = 0; i < 6; i++) {
      D.card.push(mk(40, function (c, m) {
        const pts = K.wobblePoints(shardPts(m, m, 14, 5 + (i % 2), 100 + i, 1.2, 0.9), 200 + i, 0.8, true);
        fillPiece(c, pts, C.kraft, { seed: 300 + i, paint: function (cc) {
          cc.strokeStyle = "rgba(90,60,28,0.55)"; cc.lineWidth = 1.2;
          for (let k = -2; k <= 2; k++) { cc.beginPath(); cc.moveTo(m + k * 5, 0); cc.lineTo(m + k * 5 + 3, 40); cc.stroke(); }
        } });
      }));
      D.cardDk.push(mk(40, function (c, m) {
        fillPiece(c, K.wobblePoints(shardPts(m, m, 13, 5, 140 + i, 1, 1), 240 + i, 0.8, true), C.kraftDk, { seed: 340 + i });
      }));
      D.paper.push(mk(40, function (c, m) {
        fillPiece(c, K.wobblePoints(shardPts(m, m, 14, 4, 160 + i, 1.3, 0.8), 260 + i, 0.6, true), C.paper, { tex: TEX.paper, texAlpha: 0.6, seed: 360 + i, w: 1.8 });
      }));
    }
    D.bone = [];
    for (let i = 0; i < 4; i++) D.bone.push(mk(44, function (c, m) {
      c.translate(m, m); c.rotate(i * 0.7);
      const L = 12 + i * 2;
      const pts = K.wobblePoints([{ x: -L, y: -3 }, { x: -L + 4, y: -6 }, { x: L - 2, y: -3 }, { x: L + 3, y: 0 }, { x: L - 3, y: 4 }, { x: -L + 2, y: 5 }], 400 + i, 0.6, true);
      fillPiece(c, pts, C.bone, { tex: TEX.paper, texAlpha: 0.5, seed: 410 + i, w: 2 });
      if (i % 2 === 0) { c.beginPath(); c.arc(-L, 0, 5, 0, TAU); c.fillStyle = C.bone; c.fill(); c.strokeStyle = C.marker; c.lineWidth = 1.8; c.stroke(); }
    }));
    D.ember = [];
    for (let i = 0; i < 4; i++) D.ember.push(mk(40, function (c, m) {
      const s = 0.8 + i * 0.1;
      const pts = K.wobblePoints([{ x: m, y: m - 15 * s }, { x: m + 9 * s, y: m + 2 }, { x: m + 6 * s, y: m + 11 * s }, { x: m - 6 * s, y: m + 11 * s }, { x: m - 9 * s, y: m + 2 }], 500 + i, 0.8, true);
      fillPiece(c, pts, "#e8742a", { tex: TEX.paper, texAlpha: 0.35, seed: 510 + i, w: 2 });
      const inner = K.wobblePoints([{ x: m, y: m - 5 }, { x: m + 4, y: m + 4 }, { x: m, y: m + 8 }, { x: m - 4, y: m + 4 }], 520 + i, 0.4, true);
      fillPiece(c, inner, "#ffd060", { tex: false, outline: false });
    }));
    D.crumb = [];
    for (let i = 0; i < 4; i++) D.crumb.push(mk(36, function (c, m) {
      const pts = K.blob(m, m, 8 + i, 7 + (i % 2) * 2, 600 + i, 10, 1.1);
      fillPiece(c, pts, i % 2 ? C.crumbLt : "#d8a458", { seed: 610 + i, w: 2, paint: function (cc) {
        cc.fillStyle = C.crumbDk;
        for (let k = 0; k < 4; k++) { cc.beginPath(); cc.arc(m - 4 + ((k * 7) % 9), m - 3 + ((k * 5) % 7), 1.2, 0, TAU); cc.fill(); }
      } });
    }));
    D.butter = [];
    for (let i = 0; i < 4; i++) D.butter.push(mk(40, function (c, m) {
      const pts = K.blob(m, m, 11 + i, 8 + (i % 2) * 3, 700 + i, 12, 1.4);
      fillPiece(c, pts, "#f2d75a", { tex: TEX.paper, texAlpha: 0.3, seed: 710 + i, w: 2 });
      c.fillStyle = "rgba(255,255,235,0.85)"; c.beginPath(); c.ellipse(m - 4, m - 3, 3.5, 2, -0.4, 0, TAU); c.fill();
    }));
    // Jam is strawberry fruit jam: magenta-purple glop with a gold shine and seeds. Never blood.
    D.jam = [];
    for (let i = 0; i < 4; i++) D.jam.push(mk(40, function (c, m) {
      const pts = K.blob(m, m, 11 + (i % 2) * 2, 10, 800 + i, 12, 1.5);
      fillPiece(c, pts, "#b83a96", { tex: TEX.paper, texAlpha: 0.25, seed: 810 + i, w: 2, oc: "#3a0e30" });
      c.fillStyle = "#f6b0dc"; c.beginPath(); c.ellipse(m - 4, m - 4, 3.6, 2.2, -0.5, 0, TAU); c.fill();
      c.fillStyle = "#f4d27a";
      [[3, 2], [-2, 4], [5, -3]].forEach(function (s) { c.beginPath(); c.ellipse(m + s[0], m + s[1], 1.3, 0.9, 0.5, 0, TAU); c.fill(); });
    }));
    D.jam.push(mk(40, function (c, m) {   // strawberry leaf scrap
      const pts = K.wobblePoints([{ x: m - 12, y: m }, { x: m - 2, y: m - 7 }, { x: m + 12, y: m - 2 }, { x: m + 2, y: m + 6 }], 860, 0.6, true);
      fillPiece(c, pts, "#6f9a3e", { tex: TEX.paper, texAlpha: 0.3, seed: 861, w: 2 });
    }));
    D.spark = [];
    for (let i = 0; i < 4; i++) D.spark.push(mk(40, function (c, m) {
      fillPiece(c, star(m, m, 13, 5, i % 2 ? 4 : 5, i * 0.3), i % 2 ? "#8fe0e8" : "#ffe27a", { tex: TEX.paper, texAlpha: 0.25, seed: 910 + i, w: 1.8 });
    }));
    D.wild = [];
    for (let i = 0; i < 3; i++) D.wild.push(mk(40, function (c, m) {
      fillPiece(c, star(m, m, 14, 6, 5, i * 0.4), C.wildLt, { tex: TEX.yellowCard, texAlpha: 0.4, seed: 950 + i, w: 2 });
    }));
    D.ash = [];
    for (let i = 0; i < 3; i++) D.ash.push(mk(36, function (c, m) {
      fillPiece(c, K.wobblePoints(shardPts(m, m, 10, 5, 1000 + i, 1.2, 0.8), 1010 + i, 0.6, true), "#3a2a1e", { tex: TEX.kraftDk, texAlpha: 0.5, seed: 1020 + i, w: 1.6, oc: "#0e0804" });
    }));
    D.chrome = [];
    for (let i = 0; i < 3; i++) D.chrome.push(mk(36, function (c, m) {
      const pts = K.wobblePoints(shardPts(m, m, 12, 4, 1100 + i, 1.3, 0.7), 1110 + i, 0.4, true);
      fillPiece(c, pts, "#c9ced8", { tex: TEX.paper, texAlpha: 0.4, seed: 1120 + i, w: 1.8, paint: function (cc) {
        cc.strokeStyle = "rgba(255,255,255,0.9)"; cc.lineWidth = 2; cc.beginPath(); cc.moveTo(m - 6, m - 2); cc.lineTo(m + 4, m - 5); cc.stroke();
      } });
    }));
    D.honey = [];
    for (let i = 0; i < 3; i++) D.honey.push(mk(36, function (c, m) {
      const pts = [];
      for (let k = 0; k < 6; k++) pts.push({ x: m + Math.cos(k / 6 * TAU + 0.5) * 10, y: m + Math.sin(k / 6 * TAU + 0.5) * 10 });
      fillPiece(c, K.wobblePoints(pts, 1200 + i, 0.6, true), i ? "#e4b23a" : "#f0c85a", { tex: TEX.yellowCard, texAlpha: 0.4, seed: 1210 + i, w: 2 });
    }));
    D.glitch = [];
    ["#5ad0e0", "#d85ab0", "#f3ead4"].forEach(function (col, i) {
      D.glitch.push(mk(48, function (c, m) {
        fillPiece(c, K.wobbleRect(m - 18, m - 4, 36, 8, 1300 + i, 0.6, 2), col, { tex: TEX.paper, texAlpha: 0.3, seed: 1310 + i, w: 1.6 });
      }));
    });
    D.fastener = [mk(32, function (c, m) {
      c.fillStyle = "#c9a23a"; c.beginPath(); c.arc(m, m, 7, 0, TAU); c.fill();
      c.fillStyle = "#f2d880"; c.beginPath(); c.arc(m - 2, m - 2, 2.6, 0, TAU); c.fill();
      c.strokeStyle = C.marker; c.lineWidth = 2; c.beginPath(); c.arc(m, m, 7, 0, TAU); c.stroke();
      c.lineWidth = 2.4; c.strokeStyle = "#8a6a20";
      c.beginPath(); c.moveTo(m - 1, m + 6); c.lineTo(m - 4, m + 14); c.moveTo(m + 1, m + 6); c.lineTo(m + 4, m + 14); c.stroke();
    })];
    D.dust = [];
    for (let i = 0; i < 3; i++) D.dust.push(mk(48, function (c, m) {
      const g = c.createRadialGradient(m, m, 2, m, m, 20);
      g.addColorStop(0, "rgba(196,172,128,0.55)"); g.addColorStop(1, "rgba(196,172,128,0)");
      c.fillStyle = g; c.beginPath(); c.arc(m, m, 20, 0, TAU); c.fill();
    }));
    D.heal = [];
    for (let i = 0; i < 2; i++) D.heal.push(mk(36, function (c, m) {
      const a = 4, b = 11;
      const pts = K.wobblePoints([{ x: m - a, y: m - b }, { x: m + a, y: m - b }, { x: m + a, y: m - a }, { x: m + b, y: m - a }, { x: m + b, y: m + a }, { x: m + a, y: m + a }, { x: m + a, y: m + b }, { x: m - a, y: m + b }, { x: m - a, y: m + a }, { x: m - b, y: m + a }, { x: m - b, y: m - a }, { x: m - a, y: m - a }], 1400 + i, 0.5, true);
      fillPiece(c, pts, i ? "#9ad77a" : "#7cc46a", { tex: TEX.paper, texAlpha: 0.3, seed: 1410 + i, w: 1.8 });
    }));
    D.confetti = [];
    ["#f0de80", "#7cc8d0", "#f090b8", "#e0c894", "#f3ead4", "#9ad77a"].forEach(function (col, i) {
      D.confetti.push(mk(28, function (c, m) {
        fillPiece(c, K.wobbleRect(m - 8, m - 4, 16, 8, 1500 + i, 0.5, 1), col, { tex: TEX.paper, texAlpha: 0.25, seed: 1510 + i, w: 1.4 });
      }));
    });
    D.ice = [];
    for (let i = 0; i < 3; i++) D.ice.push(mk(36, function (c, m) {
      const pts = K.wobblePoints([{ x: m, y: m - 13 }, { x: m + 5, y: m }, { x: m, y: m + 12 }, { x: m - 5, y: m }], 1600 + i, 0.4, true);
      fillPiece(c, pts, "#bfeef4", { tex: TEX.paper, texAlpha: 0.3, seed: 1610 + i, w: 1.8 });
    }));
  }

  // Curtain halves, sunburst rays, bunting flags, bulb.
  function bakeSet() {
    const cw = W / 2 + 70, ch = H + 40;
    const m = K.makeCanvas(cw, ch);
    const c = m.ctx;
    const R = K.rng(4242);
    const edge = [{ x: -10, y: -10 }, { x: cw - 40, y: -10 }];
    for (let y = 0; y <= ch; y += 28) edge.push({ x: cw - 30 + (R() - 0.5) * 18, y: y });
    edge.push({ x: cw - 34, y: ch + 10 }, { x: -10, y: ch + 10 });
    const pts = K.wobblePoints(edge, 4243, 1.6, true);
    K.piece(c, pts, {
      seed: 4244, tex: TEX.kraft, tint: "#9a6a3a", tintAlpha: 0.55, rim: 8, outlineWidth: 5,
      shadow: { dx: 10, dy: 0, blur: 14, color: "rgba(0,0,0,0.6)" }, thickness: false,
      hatch: { density: 16, angle: 88, cross: false, color: "rgba(40,20,8,0.18)" },
      paint: function (cc) {
        for (let x = 0; x < cw; x += 54) {
          const g = cc.createLinearGradient(x, 0, x + 54, 0);
          g.addColorStop(0, "rgba(255,230,180,0.18)"); g.addColorStop(0.5, "rgba(40,20,6,0.28)"); g.addColorStop(1, "rgba(255,230,180,0.12)");
          cc.fillStyle = g; cc.fillRect(x, 0, 54, ch);
        }
        cc.fillStyle = "rgba(226,200,74,0.85)"; cc.fillRect(0, ch - 120, cw, 26);
        cc.fillStyle = "rgba(58,154,170,0.75)"; cc.fillRect(0, ch - 88, cw, 10);
        cc.strokeStyle = C.marker; cc.lineWidth = 2.4;
        cc.beginPath(); cc.moveTo(0, ch - 120); cc.lineTo(cw, ch - 122); cc.moveTo(0, ch - 94); cc.lineTo(cw, ch - 92); cc.stroke();
      }
    });
    for (let x = 40; x < cw - 60; x += 110) {
      c.fillStyle = "#c9a23a"; c.beginPath(); c.arc(x, 22, 8, 0, TAU); c.fill();
      c.strokeStyle = C.marker; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = "#f2d880"; c.beginPath(); c.arc(x - 2.5, 19.5, 2.6, 0, TAU); c.fill();
    }
    K.stickTape(c, cw - 70, 60, 0.5, 2, 1.1);
    K.stickTape(c, cw - 60, ch - 160, -0.4, 3, 1.0);
    A.curtainImg = m.c;

    // cardboard sunburst for ultimates
    const S = 900, sb = K.makeCanvas(S, S), sc = sb.ctx, cx = S / 2;
    const N = 18;
    for (let i = 0; i < N; i++) {
      const a0 = (i / N) * TAU, a1 = ((i + 1) / N) * TAU;
      const wp = [{ x: cx, y: cx }];
      for (let k = 0; k <= 6; k++) { const a = a0 + (a1 - a0) * k / 6; wp.push({ x: cx + Math.cos(a) * S * 0.6, y: cx + Math.sin(a) * S * 0.6 }); }
      sc.save(); K.beginClosed(sc, wp); sc.clip();
      sc.fillStyle = i % 2 ? "#e9d6a4" : "#c8a064"; sc.fillRect(0, 0, S, S);
      sc.globalCompositeOperation = "multiply"; sc.globalAlpha = 0.5;
      for (let y = 0; y < S; y += TEX.kraft.height) for (let x = 0; x < S; x += TEX.kraft.width) sc.drawImage(TEX.kraft, x, y);
      sc.restore();
      K.strokeWobbly(sc, [{ x: cx, y: cx }, { x: cx + Math.cos(a0) * S * 0.6, y: cx + Math.sin(a0) * S * 0.6 }], { closed: false, width: 3, color: C.marker, seed: 1700 + i, amp: 1.2, double: false });
    }
    sc.globalCompositeOperation = "destination-in";
    const g = sc.createRadialGradient(cx, cx, 30, cx, cx, cx);
    g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(0.55, "rgba(0,0,0,0.8)"); g.addColorStop(1, "rgba(0,0,0,0)");
    sc.fillStyle = g; sc.fillRect(0, 0, S, S);
    A.sunburst = sb.c;

    A.flags = [];
    ["#e0c894", "#f3ead4", "#d9b44a", "#7aaab0", "#c27aa0", "#c4924a"].forEach(function (col, i) {
      A.flags.push(mk(40, function (cc, mm) {
        const fp = K.wobblePoints([{ x: mm - 12, y: 6 }, { x: mm + 12, y: 6 }, { x: mm + 1, y: 34 }], 1800 + i, 0.6, true);
        fillPiece(cc, fp, col, { tex: TEX.paper, texAlpha: 0.45, seed: 1810 + i, w: 2 });
      }));
    });
    A.bulb = mk(64, function (cc, mm) {
      const glass = K.blob(mm, mm + 8, 15, 17, 1900, 16, 1.0);
      fillPiece(cc, glass, "#f6e7a8", { tex: TEX.paper, texAlpha: 0.35, seed: 1901, w: 2.6 });
      fillPiece(cc, K.wobbleRect(mm - 8, mm - 18, 16, 12, 1902, 0.6, 2), "#9a9488", { tex: TEX.kraftDk, texAlpha: 0.4, seed: 1903, w: 2.2 });
      cc.strokeStyle = "rgba(160,110,30,0.8)"; cc.lineWidth = 1.6;
      cc.beginPath(); cc.moveTo(mm - 5, mm + 14); cc.lineTo(mm - 2, mm + 2); cc.lineTo(mm + 2, mm + 14); cc.stroke();
    });
  }

  function init() {
    if (A.baked) return;
    K = global.__CUTOUT_KIT || (global.CUTOUT && CUTOUT._kit);
    if (!K || !K.TEX || !K.TEX.kraft) return;
    C = K.C; TEX = K.TEX;
    try { bakeDebris(); bakeSet(); A.baked = true; } catch (e) { console.warn("anim bake failed", e); }
  }

  // ---------- pooled paper particles ----------
  const POOL = 480;
  const PARTS = [];
  for (let i = 0; i < POOL; i++) PARTS.push({ on: false });
  let pIdx = 0;
  function spawn(img, x, y, vx, vy, o) {
    let p = null;
    for (let k = 0; k < POOL; k++) {
      const q = PARTS[(pIdx + k) % POOL];
      if (!q.on) { p = q; pIdx = (pIdx + k + 1) % POOL; break; }
    }
    if (!p) { p = PARTS[pIdx]; pIdx = (pIdx + 1) % POOL; }
    p.on = true; p.img = img; p.x = x; p.y = y; p.vx = vx; p.vy = vy;
    p.rot = o.rot != null ? o.rot : Math.random() * TAU;
    p.vr = o.vr != null ? o.vr : rnd(-10, 10);
    p.life = 0; p.max = o.life || 0.8; p.size = o.size || 16;
    p.g = o.g == null ? 900 : o.g; p.drag = o.drag == null ? 0.985 : o.drag;
    p.floor = o.floor || 0; p.bounce = o.bounce == null ? 0.35 : o.bounce;
    p.flip = Math.random() * TAU; p.vflip = o.vflip == null ? rnd(6, 16) : o.vflip;
    p.add = !!o.add; p.grow = o.grow || 0; p.delay = o.delay || 0;
    return p;
  }
  function debris(kind, x, y, n, o) {
    if (reduced() || !A.baked) return;
    o = o || {};
    const imgs = A.debris[kind] || A.debris.card;
    for (let i = 0; i < n; i++) {
      const a = o.dir != null ? o.dir + (Math.random() - 0.5) * (o.spread == null ? 1.6 : o.spread) : Math.random() * TAU;
      const s = (o.speed || 260) * rnd(0.4, 1.15);
      spawn(imgs[(Math.random() * imgs.length) | 0],
        x + (Math.random() - 0.5) * (o.jx || 10), y + (Math.random() - 0.5) * (o.jy || 10),
        Math.cos(a) * s, Math.sin(a) * s - (o.up == null ? 140 : o.up), {
          life: (o.life || 0.8) * rnd(0.7, 1.3), size: (o.size || 16) * rnd(0.7, 1.3),
          g: o.g, floor: o.floor, bounce: o.bounce, add: o.add, drag: o.drag, vflip: o.vflip, vr: o.vr,
          grow: o.grow, delay: o.delay
        });
    }
  }
  // Each tile type gets its own burst.
  function tileBurst(type, x, y, power, floor) {
    power = power || 1;
    const n = Math.round(9 * power);
    if (type === "bone") { debris("bone", x, y, n, { speed: 320, size: 20, floor: floor }); debris("paper", x, y, 3, { speed: 200, size: 12 }); }
    else if (type === "ember") { debris("ember", x, y, n, { speed: 260, g: -60, up: 120, drag: 0.94, size: 16, life: 0.7 }); debris("ash", x, y, 4, { speed: 160, g: 300, size: 10 }); }
    else if (type === "crumb") { debris("crumb", x, y, n + 2, { speed: 220, size: 15, floor: floor, bounce: 0.4 }); }
    else if (type === "butter") { debris("butter", x, y, n, { speed: 200, g: 700, size: 18, floor: floor, bounce: 0.15, vflip: 3 }); ring(x, y, 10, 50, "#f2d75a", 0.35, 0.45); }
    else if (type === "jam") { debris("jam", x, y, n, { speed: 190, g: 760, size: 18, floor: floor, bounce: 0.12, vflip: 3 }); ring(x, y, 8, 46, "#b83a96", 0.32, 0.45); }
    else if (type === "spark") { debris("spark", x, y, n + 2, { speed: 330, g: 0, up: 0, drag: 0.9, size: 15, life: 0.55, vr: 14 }); ring(x, y, 6, 60, "#8fe0e8", 0.28, 0.5); }
    else { debris("wild", x, y, n, { speed: 280, g: 200, size: 16 }); debris("confetti", x, y, 6, { speed: 240, g: 400, size: 12 }); }
  }

  // ---------- procedural marker shapes ----------
  function ring(x, y, r0, r1, color, dur, sq, w) {
    if (reduced()) return;
    A.shapes.push({ k: "ring", x: x, y: y, r0: r0, r1: r1, color: color, t: 0, dur: dur || 0.35, sq: sq || 1, w: w || 4, seed: (Math.random() * 999) | 0 });
  }
  function bolt(x0, y0, x1, y1, dur, color) {
    if (reduced()) return;
    A.shapes.push({ k: "bolt", x0: x0, y0: y0, x1: x1, y1: y1, t: 0, dur: dur || 0.35, color: color || "#8fe0e8" });
  }
  function waves(x, y, dir, dur, color) {
    if (reduced()) return;
    A.shapes.push({ k: "wave", x: x, y: y, dir: dir, t: 0, dur: dur || 0.6, color: color || "#c9a0f0" });
  }
  function streaks(x, y, dx, dy, dur) {
    if (reduced()) return;
    A.shapes.push({ k: "streak", x: x, y: y, dx: dx, dy: dy, t: 0, dur: dur || 0.22 });
  }
  function drawShapes(ctx) {
    for (let i = 0; i < A.shapes.length; i++) {
      const s = A.shapes[i];
      const u = clamp01(s.t / s.dur);
      ctx.save();
      if (s.k === "ring") {
        const r = s.r0 + (s.r1 - s.r0) * easeOut3(u);
        ctx.globalAlpha = (1 - u) * 0.9;
        ctx.strokeStyle = s.color; ctx.lineWidth = s.w * (1 - u * 0.6);
        ctx.beginPath();
        for (let k = 0; k <= 24; k++) {
          const a = (k / 24) * TAU;
          const wob = 1 + Math.sin(a * 5 + s.seed) * 0.05;
          const px = s.x + Math.cos(a) * r * wob, py = s.y + Math.sin(a) * r * wob * s.sq;
          k ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
        }
        ctx.stroke();
        ctx.strokeStyle = C.marker; ctx.lineWidth = 1.4; ctx.globalAlpha *= 0.6; ctx.stroke();
      } else if (s.k === "bolt") {
        ctx.globalAlpha = u < 0.7 ? 1 : (1 - u) / 0.3;
        const seg = 9, frame = Math.floor(s.t * 24);
        const R = K.rng(1000 + frame);
        const pts = [];
        const nx = -(s.y1 - s.y0), ny = s.x1 - s.x0, nl = Math.hypot(nx, ny) || 1;
        for (let k = 0; k <= seg; k++) {
          const f = k / seg;
          const off = (k === 0 || k === seg) ? 0 : (R() - 0.5) * 34;
          pts.push({ x: s.x0 + (s.x1 - s.x0) * f + nx / nl * off, y: s.y0 + (s.y1 - s.y0) * f + ny / nl * off });
        }
        ctx.lineJoin = "round"; ctx.lineCap = "round";
        [[11, C.marker], [7, s.color], [2.5, "#ffffff"]].forEach(function (st) {
          ctx.strokeStyle = st[1]; ctx.lineWidth = st[0];
          ctx.beginPath(); pts.forEach(function (p, k) { k ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
        });
      } else if (s.k === "wave") {
        for (let n = 0; n < 3; n++) {
          const v = clamp01(u * 1.4 - n * 0.18);
          if (v <= 0 || v >= 1) continue;
          const r = 30 + v * 300;
          ctx.globalAlpha = (1 - v) * 0.85;
          ctx.lineWidth = 7 * (1 - v) + 2;
          ctx.strokeStyle = s.color;
          ctx.beginPath(); ctx.arc(s.x, s.y, r, s.dir - 0.55, s.dir + 0.55); ctx.stroke();
          ctx.strokeStyle = C.marker; ctx.lineWidth = 1.6; ctx.stroke();
        }
      } else if (s.k === "streak") {
        ctx.globalAlpha = (1 - u) * 0.8;
        ctx.strokeStyle = "#f3ead4"; ctx.lineCap = "round";
        for (let n = -2; n <= 2; n++) {
          const ox = -s.dy * n * 0.25, oy = s.dx * n * 0.25;
          ctx.lineWidth = 3 - Math.abs(n) * 0.6;
          ctx.beginPath();
          ctx.moveTo(s.x + ox - s.dx * (0.3 + u), s.y + oy - s.dy * (0.3 + u));
          ctx.lineTo(s.x + ox - s.dx * (1.2 + u), s.y + oy - s.dy * (1.2 + u));
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  // ---------- floating numbers / words ----------
  let probeCtx = null;
  function probe() { if (!probeCtx) probeCtx = K.makeCanvas(4, 4).ctx; return probeCtx; }
  function textImg(text, size, color) {
    const key = text + "|" + size + "|" + color;
    let c = A.txt.get(key);
    if (c) return c;
    const tw = K.measureHand(probe(), text, size, "marker");
    const w = Math.ceil(tw + size * 0.9), h = Math.ceil(size * 1.7);
    const m = K.makeCanvas(w, h);
    K.handText(m.ctx, text, w / 2, h / 2, { size: size, font: "marker", color: color, align: "center", baseline: "middle", stroke: "#140e08", strokeWidth: Math.max(3, size * 0.24), ink: false });
    if (A.txt.size > 260) A.txt.delete(A.txt.keys().next().value);
    A.txt.set(key, m.c);
    return m.c;
  }
  // Damage numbers arc out and away from the character and fade fast.
  function floater(text, x, y, color, o) {
    o = o || {};
    text = String(text);
    const num = /^[-+]\d/.test(text);
    const red = reduced();
    const side = o.side || (Math.random() < 0.5 ? -1 : 1);
    const f = {
      text: text, x: x, y: y, color: color || "#ffd400", t: 0, delay: o.delay || 0,
      size: o.size || (num ? 30 : 19),
      vx: red ? 0 : (num ? side * rnd(170, 240) : side * rnd(10, 30)),
      vy: red ? -60 : (num ? rnd(-380, -320) : -120),
      g: red ? 0 : (num ? 1100 : 160),
      life: o.life || (num ? 0.62 : 0.8)
    };
    A.floats.push(f);
    if (A.floats.length > 40) A.floats.shift();
    return f;
  }
  function drawFloaters(ctx) {
    if (!A.baked) return;
    for (let i = 0; i < A.floats.length; i++) {
      const f = A.floats[i];
      if (f.delay > 0) continue;
      const img = textImg(f.text, f.size, f.color);
      const pop = f.t < 0.09 ? 0.5 + (f.t / 0.09) * 0.9 : 1.4 - 0.4 * easeOut((f.t - 0.09) / 0.16);
      const a = 1 - clamp01((f.t - f.life * 0.5) / (f.life * 0.5));
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(f.x, f.y);
      ctx.rotate(f.vx * 0.0006 + Math.sin(f.t * 18) * 0.03);
      ctx.scale(pop, pop);
      ctx.drawImage(img, -img.width / 2, -img.height / 2);
      ctx.restore();
    }
  }

  // ---------- tile flyers (matched tiles fly at their targets) ----------
  function flyTile(type, x0, y0, x1, y1, delay, onArrive, o) {
    o = o || {};
    if (reduced() || !A.baked) { later(0.05, function () { if (onArrive) onArrive(x1, y1); }); return 0.05; }
    const dur = o.dur || 0.34;
    const side = x1 > x0 ? 1 : -1;
    A.flyers.push({
      type: type, x0: x0, y0: y0, x1: x1, y1: y1, t: -(delay || 0), dur: dur,
      cx: (x0 + x1) / 2 + side * rnd(-40, 40), cy: Math.min(y0, y1) - rnd(70, 140),
      spin: rnd(-1, 1) * 7, onArrive: onArrive, done: false, trailT: 0, size: o.size || 44
    });
    return (delay || 0) + dur;
  }
  function flyerPos(f, u) {
    const e = easeIn(u) * 0.55 + u * 0.45;   // accelerate into the target
    const a = (1 - e) * (1 - e), b = 2 * (1 - e) * e, c = e * e;
    return { x: a * f.x0 + b * f.cx + c * f.x1, y: a * f.y0 + b * f.cy + c * f.y1 };
  }
  function drawFlyers(ctx) {
    const tiles = global.CUTOUT && CUTOUT.CACHE && CUTOUT.CACHE.tiles;
    if (!tiles) return;
    for (let i = 0; i < A.flyers.length; i++) {
      const f = A.flyers[i];
      const img = tiles[f.type];
      if (!img) continue;
      if (f.t < 0) {
        // glowing lift while it waits to launch
        const lift = 1.08 + 0.1 * Math.sin(A.time * 30 + i);
        ctx.save(); ctx.translate(f.x0, f.y0 - 4); ctx.rotate(Math.sin(A.time * 24 + i) * 0.1); ctx.scale(lift, lift);
        ctx.drawImage(img, -f.size * 0.58, -f.size * 0.58, f.size * 1.16, f.size * 1.16);
        ctx.restore();
        continue;
      }
      const u = clamp01(f.t / f.dur);
      const p = flyerPos(f, u);
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(u * f.spin);
      const flip = Math.cos(u * TAU * 1.5);
      const s = (1 + Math.sin(u * Math.PI) * 0.35) * (1 - u * 0.35);
      ctx.scale(s * (Math.abs(flip) < 0.15 ? 0.15 : Math.abs(flip)), s);
      ctx.drawImage(img, -f.size * 0.58, -f.size * 0.58, f.size * 1.16, f.size * 1.16);
      ctx.restore();
    }
  }

  // ---------- enemy choreography ----------
  const KIND = {
    crust_gremlin:   { death: "tear", breathe: 0.03, hop: 1, chunk: "crumb", chunk2: "card" },
    butter_slime:    { death: "flat", breathe: 0.055, chunk: "butter", chunk2: "card" },
    fork_ghoul:      { death: "fold", breathe: 0.02, hover: 4, chunk: "paper", chunk2: "chrome" },
    burnt_bagel_bat: { death: "tear", breathe: 0.02, hover: 8, chunk: "ash", chunk2: "crumb" },
    cord_snake:      { death: "flat", breathe: 0.035, chunk: "card", chunk2: "spark" },
    chrome_screamer: { death: "fold", breathe: 0.025, chunk: "chrome", chunk2: "cardDk" },
    hive_skull:      { death: "tear", breathe: 0.018, chunk: "honey", chunk2: "card" }
  };
  const HERO_AT = { x: 86, y: 520 };
  function kindOf(en) { return KIND[en.kind] || KIND.crust_gremlin; }
  function deathDur(en) {
    if (reduced()) return 0.45;
    return en && en.boss ? 1.8 : 1.15;
  }
  function towardHero(m) {
    const dx = HERO_AT.x - m.feetX, dy = HERO_AT.y - (m.feetY - 60);
    const l = Math.hypot(dx, dy) || 1;
    return { x: dx / l, y: dy / l };
  }
  function metricsOf(en) {
    if (!global.CUTOUT || !CUTOUT.enemyBounds) return null;
    const L = global.Game && Game.LAYOUT;
    if (!L) return null;
    const ex = L.laneX[en.lane] + 50, ey = L.posY[en.pos];
    return CUTOUT.enemyBounds(en.kind, ex, ey, L.enemySize);
  }

  const DMG = { attack: 1, slam: 1, grease: 1, stab: 1, swoop: 1, shock: 1, scream: 1, summon: 1, glitch: 1 };
  // Windup: anticipation before the action. Returns how long the game should wait.
  function enemyWindup(en, intent) {
    const ty = (intent && intent.type) || "rest";
    if (reduced()) { en._a = { phase: "windup", type: ty, t: 0, dur: 0.06 }; return 0.06; }
    let dur = 0.12;
    if (DMG[ty]) dur = en.kind === "hive_skull" ? 0.5 : ty === "scream" ? 0.4 : en.kind === "fork_ghoul" ? 0.36 : 0.32;
    else if (ty === "move" || ty === "slither") dur = 0.1;
    en._a = { phase: "windup", type: ty, t: 0, dur: dur };
    if (DMG[ty]) {
      const m = metricsOf(en);
      if (m) {
        if (en.kind === "cord_snake") debris("spark", m.feetX - 30, m.y + m.h * 0.3, 5, { speed: 120, g: 0, up: 0, drag: 0.9, size: 10, life: 0.4 });
        if (en.kind === "chrome_screamer") debris("chrome", m.feetX, m.y + m.h * 0.4, 3, { speed: 60, size: 9 });
        if (en.kind === "hive_skull") debris("honey", m.feetX, m.y + 20, 4, { speed: 120, size: 12 });
      }
    }
    return dur;
  }
  // Strike: the follow-through, called right after the game applies the action.
  function enemyStrike(en, intent) {
    const ty = (intent && intent.type) || "rest";
    const red = reduced();
    let dur = DMG[ty] ? (en.kind === "hive_skull" ? 0.8 : 0.6) : 0.4;
    if (red) dur = 0.25;
    en._a = { phase: "strike", type: ty, t: 0, dur: dur, allLanes: !!(intent && intent.allLanes) };
    if (red || !DMG[ty]) return Math.max(0.3, dur * 0.8);
    const m = metricsOf(en);
    if (!m) return dur;
    const d = towardHero(m);
    const hx = HERO_AT.x + 60, hy = HERO_AT.y;
    const mouthX = m.feetX + d.x * m.w * 0.3, mouthY = m.y + m.h * 0.45;
    const L = global.Game && Game.LAYOUT;
    if (en.kind === "crust_gremlin") {
      later(0.14, function () { debris("crumb", mouthX + d.x * 40, mouthY + 30, 10, { speed: 200, size: 14, floor: m.feetY + 10 }); ring(mouthX + d.x * 40, mouthY + 30, 10, 54, "#e0b86a", 0.3, 0.6); });
    } else if (en.kind === "butter_slime") {
      flyTile("butter", mouthX, mouthY, hx, hy, 0.12, function (x, y) { tileBurst("butter", x, y, 1.4, y + 50); }, { dur: 0.36, size: 40 });
    } else if (en.kind === "fork_ghoul") {
      streaks(mouthX + d.x * 70, mouthY + d.y * 70, d.x * 90, d.y * 90, 0.25);
      later(0.06, function () { debris("chrome", mouthX + d.x * 70, mouthY + d.y * 60, 6, { speed: 220, size: 12 }); });
    } else if (en.kind === "burnt_bagel_bat") {
      for (let i = 0; i < 4; i++) later(i * 0.08, function () { debris("ash", m.feetX, m.y + m.h * 0.4, 3, { speed: 90, g: 200, size: 11 }); });
    } else if (en.kind === "cord_snake") {
      bolt(mouthX, mouthY, hx, hy - 30, 0.4);
      if (L) bolt(mouthX, mouthY, L.boardX + 200, L.boardY + 40, 0.35, "#ffe27a");
      later(0.1, function () { debris("spark", hx, hy - 30, 10, { speed: 260, g: 0, up: 0, drag: 0.9, size: 13, life: 0.45 }); });
    } else if (en.kind === "chrome_screamer") {
      if (ty === "scream") {
        waves(m.feetX, m.y + m.h * 0.4, Math.atan2(d.y, d.x), 0.7, "#c9a0f0");
        waves(m.feetX, m.y + m.h * 0.4, Math.PI / 2, 0.7, "#b6c4d8");
      } else {
        streaks(mouthX + d.x * 60, mouthY + d.y * 60, d.x * 80, d.y * 80, 0.25);
      }
    } else if (en.kind === "hive_skull") {
      if (ty === "slam") {
        later(0.1, function () {
          api.shake(16); kick(0, 10); hitstop(0.07);
          const lanes = (intent && intent.allLanes) ? [0, 1, 2] : [en.lane];
          lanes.forEach(function (l) {
            const x = L ? L.laneX[l] + 105 : m.feetX;
            ring(x, m.feetY + 6, 20, 150, "#e0c894", 0.5, 0.28, 6);
            debris("dust", x, m.feetY, 5, { speed: 160, g: -30, up: 20, size: 34, life: 0.7, drag: 0.92 });
            debris("card", x, m.feetY - 10, 6, { speed: 260, size: 16, floor: m.feetY + 12 });
          });
          for (let i = 0; i < 6; i++) debris("honey", rnd(80, 760), 60, 1, { speed: 40, g: 700, up: 0, size: 14, floor: m.feetY + 14 });
        });
      } else if (ty === "summon") {
        debris("honey", m.feetX, m.y + m.h * 0.3, 12, { speed: 240, size: 14 });
      } else if (ty === "glitch") {
        for (let i = 0; i < 4; i++) later(i * 0.07, function () {
          debris("glitch", (L ? L.boardX : 216) + rnd(0, 400), (L ? L.boardY : 468) + rnd(0, 200), 3, { speed: 140, g: 0, up: 0, size: 24, life: 0.5, vr: 0, vflip: 0 });
        });
        debris("glitch", m.feetX, m.y + m.h * 0.3, 8, { speed: 200, g: 0, up: 0, size: 26, life: 0.5, vr: 0 });
      }
    }
    return dur;
  }

  function enemySpawn(en, delay, big) {
    en._spawn = { t: -(delay || 0), dur: reduced() ? 0.15 : (big ? 0.75 : 0.5), fx: false, big: !!big };
  }

  function enemyHurt(en, dmg, opts) {
    opts = opts || {};
    const m = metricsOf(en);
    const power = Math.min(1.6, 0.55 + (dmg || 1) * 0.15) * (en.boss ? 0.55 : 1);
    let kx = 1, ky = -0.3;
    if (m) { const d = towardHero(m); kx = -d.x; ky = -d.y * 0.4; }
    en._hurt = { t: 0, power: power, kx: kx, ky: ky };
    if (reduced() || !m) return;
    const k = kindOf(en);
    const cx = m.x + m.w / 2, cy = m.y + m.h * 0.5;
    debris(k.chunk2, cx, cy, 4 + Math.round(power * 3), { speed: 260, size: 15, floor: m.feetY + 12, dir: Math.atan2(ky - 0.5, kx), spread: 2.2 });
    debris(k.chunk, cx, cy, 3 + Math.round(power * 2), { speed: 220, size: 14, floor: m.feetY + 12 });
    if (opts.fxType) tileBurst(opts.fxType, cx, cy, 0.8, m.feetY + 12);
    ring(cx, cy, 14, 70 + power * 20, "#f3ead4", 0.25, 1, 5);
    kick(kx * 4 * power, -2 * power);
    hitstop(opts.kill ? 0.09 : dmg >= 4 ? 0.06 : 0.035);
  }

  function enemyDeathFx(en) {
    if (reduced()) return;
    const m = metricsOf(en); if (!m) return;
    const k = kindOf(en);
    const cx = m.x + m.w / 2, cy = m.y + m.h * 0.45;
    const big = en.boss ? 2.4 : 1;
    debris("card", cx, cy, Math.round(10 * big), { speed: 300 * Math.sqrt(big), size: 18, floor: m.feetY + 12 });
    debris(k.chunk, cx, cy, Math.round(8 * big), { speed: 260, size: 16, floor: m.feetY + 12 });
    debris("fastener", cx - 20, cy, 2, { speed: 320, size: 16, floor: m.feetY + 12, bounce: 0.5, vr: 18 });
    later(0.45, function () { debris("dust", m.feetX, m.feetY, 6, { speed: 150, g: -20, up: 10, size: 36, life: 0.8, drag: 0.9 }); });
    ring(cx, cy, 20, 120 * Math.sqrt(big), "#f3ead4", 0.35, 1, 6);
    api.shake(en.boss ? 18 : 9);
    if (en.boss) {
      hitstop(0.14);
      for (let i = 0; i < 6; i++) later(0.12 * i, function () {
        debris("honey", cx + rnd(-90, 90), cy + rnd(-60, 40), 6, { speed: 260, size: 18, floor: m.feetY + 14 });
        debris("confetti", cx + rnd(-90, 90), cy + rnd(-60, 40), 6, { speed: 280, size: 14, g: 500 });
        api.shake(10);
      });
    }
  }

  function updateEnemy(en, dt) {
    if (en._a) {
      en._a.t += dt;
      if (en._a.phase === "strike" && en._a.t >= en._a.dur) en._a = null;
      else if (en._a.phase === "windup" && en._a.t > en._a.dur + 1.5) en._a = null;
    }
    if (en._hurt) { en._hurt.t += dt; if (en._hurt.t > 1.2) en._hurt = null; }
    if (en._mt != null) en._mt += dt;
    if (en._spawn) {
      en._spawn.t += dt;
      if (!en._spawn.fx && en._spawn.t >= en._spawn.dur * 0.55) {
        en._spawn.fx = true;
        const m = metricsOf(en);
        if (m && !reduced()) {
          debris("dust", m.feetX, m.feetY, en._spawn.big ? 10 : 5, { speed: en._spawn.big ? 220 : 140, g: -20, up: 10, size: en._spawn.big ? 44 : 32, life: 0.7, drag: 0.9 });
          if (en._spawn.big) { api.shake(14); debris("card", m.feetX, m.feetY - 10, 10, { speed: 300, size: 16, floor: m.feetY + 12 }); }
          else api.shake(3);
        }
      }
      if (en._spawn.t > en._spawn.dur + 0.8) en._spawn = null;
    }
    if (en.hp <= 0) {
      if (en._deathDelay > 0) en._deathDelay -= dt;
      else {
        if (!en._deathFx) { en._deathFx = true; enemyDeathFx(en); }
        en.deathT = (en.deathT || 0) + dt;
      }
    }
  }

  function track(en, ex, ey, p) {
    if (en._tx == null) { en._tx = ex; en._ty = ey; en._fx = ex; en._fy = ey; en._mt = 9; en._md = 0.34; }
    if (ex !== en._tx || ey !== en._ty) {
      const u0 = clamp01(en._mt / en._md), e0 = easeInOut(u0);
      const curX = en._fx + (en._tx - en._fx) * e0, curY = en._fy + (en._ty - en._fy) * e0;
      en._fx = curX; en._fy = curY; en._tx = ex; en._ty = ey; en._mt = 0;
      en._lane = Math.abs(ex - curX) > 40;
      en._md = reduced() ? 0.12 : (en._lane ? 0.5 : 0.36);
    }
    const u = clamp01(en._mt / en._md);
    if (u >= 1) return;
    const e = easeInOut(u);
    p.ox = en._fx + (ex - en._fx) * e - ex;
    p.oy = en._fy + (ey - en._fy) * e - ey;
    if (reduced()) return;
    if (en.kind === "burnt_bagel_bat") {
      p.dy += Math.sin(u * Math.PI) * 46;
      p.rot += Math.sin(u * Math.PI) * 0.3 * Math.sign(ex - en._fx || 1);
    } else if (en.kind === "cord_snake") {
      p.dx += Math.sin(u * Math.PI * 4) * 9 * (1 - u);
      p.rot += Math.sin(u * Math.PI * 4) * 0.08 * (1 - u);
    } else if (en.kind === "butter_slime") {
      p.sy *= 1 - Math.sin(u * Math.PI * 2) * 0.12; p.sx *= 1 + Math.sin(u * Math.PI * 2) * 0.1;
    } else {
      p.dy -= Math.sin(u * Math.PI) * 28;
      p.rot += Math.sin(u * Math.PI * 2) * 0.07;
      if (u > 0.8) { const v = Math.sin((u - 0.8) / 0.2 * Math.PI); p.sy *= 1 - v * 0.12; p.sx *= 1 + v * 0.08; }
    }
  }

  function enemyPose(en, ex, ey, t) {
    const k = kindOf(en);
    const red = reduced();
    const ph = idNum(en) * 0.37;
    const p = { ox: 0, oy: 0, dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, frame: null, alpha: 1, shadow: false };
    track(en, ex, ey, p);
    if (en.hp <= 0) return p;
    if (!red) {
      const b = Math.sin(t * 2.3 + ph);
      p.sy *= 1 + b * k.breathe; p.sx *= 1 - b * k.breathe * 0.45;
      p.rot += Math.sin(t * 1.3 + ph * 2) * 0.022;
      if (k.hover) p.dy += Math.sin(t * 3.1 + ph) * k.hover - k.hover;
      if (k.hop) p.dy -= Math.max(0, Math.sin(t * 4.2 + ph)) * 2.5;
      const per = 2.4 + (idNum(en) % 5) * 0.45;
      const tt = (t + ph * 3) % per;
      if (tt < 0.22 && !en._a) {
        const u = tt / 0.22;
        p.rot += Math.sin(u * Math.PI * 3) * 0.07 * (1 - u);
        p.dx += Math.sin(u * Math.PI * 4) * 2.5;
        if (en.kind === "burnt_bagel_bat") p.frame = "attack";
      }
      if (en.stunned) { p.sy *= 1 + Math.sin(t * 9) * 0.04; p.rot += Math.sin(t * 5) * 0.04; }
    }
    if (en._spawn) {
      const s = en._spawn;
      if (s.t < 0) { p.alpha = 0; return p; }
      const u = clamp01(s.t / s.dur);
      p.sy *= Math.max(0.03, easeOutBack(u, s.big ? 2.2 : 2.8));
      p.sx *= 1 + (1 - u) * 0.12;
      if (u >= 1) p.rot += spring(s.t - s.dur, 18, 5) * 0.06;
    }
    if (en._a) actPose(en, p);
    if (en._hurt) {
      const h = en._hurt, s = spring(h.t, 21, 6.5);
      const kb = Math.exp(-7 * h.t) * Math.min(1, h.t / 0.03);
      p.dx += h.kx * 22 * h.power * kb;
      p.dy += h.ky * 22 * h.power * kb;
      p.rot += h.kx * 0.2 * h.power * s;
      const sq = Math.exp(-14 * h.t);
      p.sy *= 1 - 0.14 * h.power * sq; p.sx *= 1 + 0.1 * h.power * sq;
      if (h.t < 0.2) p.frame = "hit";
    }
    p.shadow = p.dy < -6;
    return p;
  }

  function actPose(en, p) {
    const a = en._a;
    const ty = a.type;
    const m = metricsOf(en);
    const d = m ? towardHero(m) : { x: -0.6, y: 0.8 };
    const back = Math.sign(d.x || -1);   // -1 when the hero is to the left
    if (a.phase === "windup") {
      const e = easeOut(a.t / a.dur);
      if (!DMG[ty]) { p.sy *= 1 - 0.1 * e; p.sx *= 1 + 0.06 * e; return; }
      switch (en.kind) {
        case "crust_gremlin": p.sy *= 1 - 0.2 * e; p.sx *= 1 + 0.14 * e; p.rot += 0.16 * e * -back; p.dx -= d.x * 10 * e; break;
        case "butter_slime": p.sy *= 1 - 0.3 * e; p.sx *= 1 + 0.3 * e; p.rot += Math.sin(a.t * 30) * 0.03 * e; break;
        case "fork_ghoul": p.dy -= 20 * e; p.rot += 0.24 * e * -back; p.dx -= d.x * 16 * e; break;
        case "burnt_bagel_bat": p.dy -= 42 * e; p.sx *= 1 + Math.sin(a.t * 50) * 0.08; p.frame = ((a.t * 16) | 0) % 2 ? "attack" : "idle0"; break;
        case "cord_snake": p.sy *= 1 - 0.2 * e; p.sx *= 1 + 0.08 * e; p.rot += Math.sin(a.t * 44) * 0.07 * e; break;
        case "chrome_screamer": p.sy *= 1 + 0.1 * e; p.sx *= 1 - 0.08 * e; p.rot += 0.12 * e * -back; p.dy -= 8 * e; break;
        case "hive_skull":
          if (ty === "slam") { p.dy -= 36 * e; p.sy *= 1 + 0.05 * e; p.sx *= 1 - 0.03 * e; }
          else if (ty === "summon") { const pu = Math.sin(a.t * 18) * e; p.sx *= 1 + 0.06 * pu; p.sy *= 1 - 0.04 * pu; }
          else { p.dx += Math.sin(a.t * 60) * 4 * e; }
          p.rot += Math.sin(a.t * 26) * 0.02 * e; break;
      }
      return;
    }
    if (!DMG[ty]) return;
    const u = clamp01(a.t / a.dur);
    const fast = en.kind === "fork_ghoul" ? 0.12 : 0.22;
    const out = u < fast ? easeOut(u / fast) : 1 - easeInOut((u - fast) / (1 - fast));
    switch (en.kind) {
      case "crust_gremlin":
        p.dy -= Math.sin(Math.min(1, u / 0.4) * Math.PI) * 34;
        p.dx += d.x * 46 * out; p.dy += d.y * 40 * out;
        p.sx *= 1 + 0.12 * out; p.sy *= 1 + 0.12 * out; p.rot += 0.18 * out * back;
        p.frame = out > 0.2 ? (((a.t * 14) | 0) % 2 ? "attack" : "idle0") : null;
        break;
      case "butter_slime":
        if (u < 0.25) { const v = u / 0.25; p.sy *= 1 + 0.38 * Math.sin(v * Math.PI / 2); p.sx *= 1 - 0.22 * Math.sin(v * Math.PI / 2); }
        else { const s = spring(a.t - a.dur * 0.25, 18, 6); p.sy *= 1 + 0.3 * s; p.sx *= 1 - 0.2 * s; }
        p.dx += d.x * 14 * out; p.dy += d.y * 10 * out; p.frame = "attack";
        break;
      case "fork_ghoul":
        p.dx += d.x * 66 * out; p.dy += d.y * 50 * out - 10 * (1 - out);
        p.rot += 0.26 * out * back; p.sx *= 1 + 0.15 * out; p.sy *= 1 + 0.15 * out; p.frame = "attack";
        break;
      case "burnt_bagel_bat":
        p.dx += d.x * 34 * Math.sin(u * Math.PI); p.dy += d.y * 34 * Math.sin(u * Math.PI);
        p.frame = ((a.t * 18) | 0) % 2 ? "attack" : "idle0";
        break;
      case "cord_snake":
        p.sy *= 1 + 0.22 * out; p.dx += d.x * 26 * out + Math.sin(a.t * 70) * 2 * out; p.dy += d.y * 16 * out; p.frame = "attack";
        break;
      case "chrome_screamer":
        if (ty === "scream") { p.dx += Math.sin(a.t * 75) * 5 * (1 - u); p.sy *= 1 + Math.sin(a.t * 40) * 0.06 * (1 - u); p.sx *= 1 + 0.06 * out; }
        else { p.dx += d.x * 44 * out; p.dy += d.y * 34 * out; p.rot += 0.14 * out * back; p.sx *= 1 + 0.1 * out; p.sy *= 1 + 0.1 * out; }
        p.frame = "attack";
        break;
      case "hive_skull":
        if (ty === "slam") {
          if (u < 0.12) { const v = u / 0.12; p.dy -= 36 * (1 - easeIn(v)); p.sy *= 1 + 0.05 * (1 - v); }
          else { const s = spring(a.t - a.dur * 0.12, 20, 6); p.sy *= 1 - 0.13 * s; p.sx *= 1 + 0.1 * s; }
        } else if (ty === "summon") { p.sx *= 1 + 0.08 * out; p.sy *= 1 - 0.06 * out; }
        else { p.dx += (Math.random() - 0.5) * 10 * (1 - u); p.rot += (Math.random() - 0.5) * 0.06 * (1 - u); }
        p.frame = "attack";
        break;
    }
  }

  // ---------- enemy deaths: tear apart, fold over, fall flat ----------
  function backOf(kind, spr) {
    if (A.backs[kind]) return A.backs[kind];
    const m = K.makeCanvas(spr.width, spr.height), c = m.ctx;
    c.drawImage(spr, 0, 0);
    c.globalCompositeOperation = "source-in";
    c.fillStyle = C.kraftMid; c.fillRect(0, 0, spr.width, spr.height);
    c.globalCompositeOperation = "source-atop";
    c.globalAlpha = 0.6;
    for (let y = 0; y < spr.height; y += TEX.kraft.height) for (let x = 0; x < spr.width; x += TEX.kraft.width) c.drawImage(TEX.kraft, x, y);
    c.globalAlpha = 1;
    c.strokeStyle = "rgba(40,22,8,0.35)"; c.lineWidth = 2;
    for (let x = -spr.height; x < spr.width; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x + spr.height * 0.6, spr.height); c.stroke(); }
    A.backs[kind] = m.c;
    return m.c;
  }
  function tearLine(kind) {
    if (A.tears[kind]) return A.tears[kind];
    const R = K.rng(K.hashStr(kind) + 5), pts = [];
    for (let i = 0; i <= 14; i++) pts.push({ f: i / 14, o: (R() - 0.5) * 0.14 });
    A.tears[kind] = pts;
    return pts;
  }
  function drawEnemyDeath(ctx, kind, frames, m, status) {
    const en = status.en || { boss: m.boss };
    const D = deathDur(en);
    const u = clamp01((status.deathT || 0) / D);
    const spr = (frames && (frames.hit || frames.idle0));
    if (!spr) return;
    const ix = m.imgX - m.feetX, iy = m.imgY - m.feetY, dw = m.dw, dh = m.dh;
    const style = reduced() ? "fade" : kindOf({ kind: kind }).death;
    ctx.save();
    ctx.translate(m.feetX, m.feetY);
    const fade = u > 0.72 ? 1 - (u - 0.72) / 0.28 : 1;
    ctx.globalAlpha *= Math.max(0, fade);
    if (style === "fade") {
      ctx.rotate(-0.3 * u); ctx.drawImage(spr, ix, iy, dw, dh);
    } else if (style === "flat") {
      // the standee tips backward on its stand and slaps flat, with a little bounce
      const fu = clamp01(u / 0.5);
      let th = easeIn(fu) * Math.PI / 2;
      if (fu >= 1) th = Math.PI / 2 - Math.abs(Math.sin(clamp01((u - 0.5) / 0.18) * Math.PI)) * 0.25;
      const sy = Math.max(0.05, Math.cos(th));
      ctx.scale(1 + (1 - sy) * 0.1, sy);
      ctx.drawImage(spr, ix, iy, dw, dh);
      if (th > 0.4) { ctx.globalAlpha *= clamp01((th - 0.4) / 0.9) * 0.7; ctx.drawImage(backOf(kind, spr), ix, iy, dw, dh); }
    } else if (style === "fold") {
      // the top half creases and folds down over the legs, then the stub flops over
      const crease = iy + dh * 0.52;
      const fu = easeInOut(clamp01(u / 0.45));
      const th = fu * Math.PI;
      const fall = clamp01((u - 0.45) / 0.3);
      ctx.rotate(-easeIn(fall) * 0.5);
      ctx.translate(0, easeIn(fall) * 8);
      ctx.save(); ctx.beginPath(); ctx.rect(ix - 20, crease, dw + 40, iy + dh - crease + 20); ctx.clip();
      ctx.drawImage(spr, ix, iy, dw, dh); ctx.restore();
      const s = Math.cos(th);
      ctx.save();
      ctx.translate(0, crease); ctx.scale(1 - 0.06 * Math.sin(th), s); ctx.translate(0, -crease);
      ctx.beginPath(); ctx.rect(ix - 20, iy - 20, dw + 40, crease - iy + 20); ctx.clip();
      ctx.drawImage(s >= 0 ? spr : backOf(kind, spr), ix, iy, dw, dh);
      ctx.restore();
      ctx.strokeStyle = C.marker; ctx.lineWidth = 3; ctx.globalAlpha *= 0.7;
      ctx.beginPath(); ctx.moveTo(ix + dw * 0.2, crease); ctx.lineTo(ix + dw * 0.8, crease + 2); ctx.stroke();
    } else {
      // tear: the cutout rips down the middle and both halves swing off their stand
      const pts = tearLine(kind);
      const tu = easeIn(clamp01((u - 0.1) / 0.62));
      const jit = u < 0.1 ? Math.sin(u * 400) * 3 : 0;
      const midX = ix + dw / 2;
      for (let side = -1; side <= 1; side += 2) {
        ctx.save();
        const pivX = side < 0 ? ix + dw * 0.3 : ix + dw * 0.7;
        ctx.translate(pivX + side * tu * 50 + jit, tu * tu * 30);
        ctx.rotate(side * tu * 0.95);
        ctx.translate(-pivX, 0);
        ctx.beginPath();
        const ex = side < 0 ? ix - 30 : ix + dw + 30;
        ctx.moveTo(ex, iy - 30);
        pts.forEach(function (q) { ctx.lineTo(midX + q.o * dw, iy + q.f * dh); });
        ctx.lineTo(ex, iy + dh + 30);
        ctx.closePath();
        ctx.save(); ctx.clip();
        ctx.drawImage(spr, ix, iy, dw, dh);
        ctx.restore();
        if (u > 0.1) {
          ctx.beginPath();
          pts.forEach(function (q, i) { const x = midX + q.o * dw, y = iy + q.f * dh; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); });
          ctx.strokeStyle = "#f3ead4"; ctx.lineWidth = 5; ctx.stroke();
          ctx.strokeStyle = "rgba(20,14,8,0.7)"; ctx.lineWidth = 1.4; ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  // ---------- hero ----------
  function heroAct(act, dur) {
    const D = { attack: 0.5, cast: 0.7, hurt: 0.6, heal: 0.6, victory: 1.2, fall: 0.9, block: 0.35, cheer: 0.45 };
    A.hero = { act: act, t: 0, dur: (dur || D[act] || 0.5) * (reduced() ? 0.5 : 1) };
  }
  function heroPose(t) {
    const h = A.hero;
    const p = { dx: 0, dy: 0, rot: 0, sx: 1, sy: 1, back: false, ring: 0 };
    if (!reduced()) {
      const b = Math.sin(t * 2.1);
      p.sy *= 1 + b * 0.018; p.sx *= 1 - b * 0.009;
      p.rot += Math.sin(t * 1.25) * 0.016;
    }
    if (!h.act) return p;
    const u = clamp01(h.t / h.dur);
    switch (h.act) {
      case "attack":
        if (u < 0.28) { const e = easeOut(u / 0.28); p.sy *= 1 - 0.12 * e; p.sx *= 1 + 0.08 * e; p.rot -= 0.08 * e; }
        else { const v = (u - 0.28) / 0.72, o = Math.sin(v * Math.PI); p.dx += 24 * o; p.dy -= 26 * o; p.rot += 0.17 * o; p.sy *= 1 + 0.06 * o; }
        break;
      case "cheer":
        p.dy -= Math.sin(u * Math.PI) * 14; p.sy *= 1 + 0.06 * Math.sin(u * Math.PI);
        break;
      case "cast": {
        p.dy -= Math.sin(u * Math.PI) * 22;
        const f = Math.cos(easeInOut(u) * TAU);
        p.sx *= Math.abs(f) < 0.06 ? 0.06 : Math.abs(f);
        p.back = f < 0;
        p.ring = Math.sin(u * Math.PI);
        break;
      }
      case "hurt": {
        const s = spring(h.t, 24, 6);
        p.dx -= 18 * Math.exp(-6 * h.t) * Math.min(1, h.t / 0.03);
        p.rot -= 0.24 * s;
        if (h.t < 0.16) p.dx += Math.sin(h.t * 120) * 3;
        p.sy *= 1 - 0.1 * Math.exp(-12 * h.t);
        break;
      }
      case "block": p.dx += Math.sin(h.t * 60) * 3 * (1 - u); break;
      case "heal":
        p.sy *= 1 + 0.1 * Math.sin(u * Math.PI); p.sx *= 1 - 0.05 * Math.sin(u * Math.PI); p.dy -= 6 * Math.sin(u * Math.PI);
        break;
      case "victory": {
        p.dy -= Math.abs(Math.sin(u * TAU)) * 34;
        p.rot += Math.sin(u * TAU * 2) * 0.08;
        if (u > 0.5) { const f = Math.cos((u - 0.5) / 0.5 * TAU); p.sx *= Math.max(0.06, Math.abs(f)); p.back = f < 0; }
        break;
      }
      case "fall": {
        const th = easeIn(u) * Math.PI / 2 * 0.96;
        p.sy *= Math.max(0.06, Math.cos(th)); p.sx *= 1 + 0.08 * Math.sin(th);
        p.back = th > 1.1;
        break;
      }
    }
    return p;
  }
  // Kraft back of a standee, seen mid-flip.
  function drawStandeeBack(ctx, x, y, w, h) {
    K.cachedDraw(ctx, "anim-back:" + Math.round(x) + "," + Math.round(y) + ":" + w + "x" + h, x, y, w, h, 30, function (c2) {
      K.piece(c2, K.wobbleRect(x - 9, y - 14, w + 18, h + 28, 2101, 2.4, 6), {
        seed: 2101, tex: TEX.kraft2, tint: C.kraftMid, tintAlpha: 0.5, rim: 6, outlineWidth: 4,
        hatch: { density: 7, cross: true, color: "rgba(40,22,8,0.28)" }, thickness: false
      });
      K.handText(c2, "SkulRz", x + w / 2, y + h / 2, { size: Math.round(w * 0.2), font: "marker", color: "rgba(40,22,8,0.55)", align: "center", baseline: "middle" });
    });
  }
  function drawHeroRing(ctx, cx, cy, amt, t) {
    if (amt <= 0 || reduced() || !A.baked) return;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 3);
    ctx.globalAlpha = amt;
    ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]);
    ctx.beginPath(); ctx.ellipse(0, 0, 86, 80, 0, 0, TAU); ctx.stroke();
    ctx.setLineDash([]);
    ctx.strokeStyle = C.marker; ctx.lineWidth = 1.5; ctx.stroke();
    const st = A.debris.spark;
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU;
      ctx.save(); ctx.translate(Math.cos(a) * 86, Math.sin(a) * 80); ctx.rotate(-t * 5);
      ctx.drawImage(st[i % st.length], -11, -11, 22, 22); ctx.restore();
    }
    ctx.restore();
  }

  // ---------- camera ----------
  function kick(x, y) { if (reduced()) return; A.kvx += x * 30; A.kvy += y * 30; }
  function hitstop(s) { if (reduced()) return; A.hitstop = Math.max(A.hitstop, s); }
  // Camera kick (a damped spring). Whole-pixel offsets only: a rotated or sub-pixel
  // camera forces every cached sprite through filtered resampling and costs ~20 fps.
  function applyCamera(ctx, shake) {
    if (reduced()) return;
    const kx = Math.round(A.kickX), ky = Math.round(A.kickY);
    if (kx || ky) ctx.translate(kx, ky);
  }

  // ---------- combo counter ----------
  function combo(n) {
    if (n < 2) return;
    A.combo = { n: n, t: 0 };
    if (!reduced()) { api.shake(4 + Math.min(8, n * 2)); debris("confetti", 790, 505, 6 + n * 2, { speed: 240, size: 12, g: 500 }); }
  }
  const COMBO_BOX = { x: 690, y: 466, w: 200, h: 84 };
  function drawCombo(ctx, record) {
    const c = A.combo; if (!c || !A.baked) return;
    const life = 1.5;
    if (c.t > life + 0.5) { A.combo = null; return; }
    const b = COMBO_BOX, cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const red = reduced();
    let s = 1, rot = -0.06, dy = 0, alpha = 1;
    if (!red) {
      s = c.t < 0.16 ? 2.3 - 1.3 * easeOutBack(c.t / 0.16, 2) : 1;
      rot += spring(c.t, 22, 5) * 0.16 + Math.sin(A.time * 3) * 0.015;
      if (c.t > life) { const v = (c.t - life) / 0.5; dy = easeIn(v) * 120; rot += v * 0.6; alpha = 1 - v; }
    } else if (c.t > life) alpha = 0;
    if (alpha <= 0) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, cy + dy); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(-cx, -cy);
    K.cachedDraw(ctx, "anim-combo:" + c.n, b.x, b.y, b.w, b.h, 30, function (c2) {
      K.paperPanelRaw(c2, b.x, b.y, b.w, b.h, { seed: 2200 + c.n, rim: 5, tape: true, tapeScale: 0.6, tilt: 0, tex: TEX.yellowCard, tint: C.butter, cardboard: true, outlineWidth: 3.4 });
      K.handText(c2, "COMBO", b.x + 18, b.y + 14, { size: 24, font: "marker", color: C.ink, shadow: true });
      K.handText(c2, "x" + c.n, b.x + b.w - 18, b.y + b.h / 2 + 2, { size: 46, font: "marker", color: C.emberDk, align: "right", baseline: "middle", shadow: true, wobble: true, seed: 5 });
      K.handText(c2, c.n >= 4 ? "on fire!" : "chain!", b.x + 20, b.y + 50, { size: 15, font: "gloria", color: C.inkSoft });
    });
    ctx.restore();
    if (record && alpha > 0.5) record("texts", "combo-tag", b.x, b.y, b.w, b.h);
  }

  // ---------- ultimate: the big full-screen moment ----------
  const ULT_NAME = { bone: "BONE RAIN", ember: "OVEN BLAST", crumb: "FULL HEAL", butter: "BUTTER WALLS", jam: "STICKY STOP", spark: "SPARK SURGE", wild: "WILD STATIC" };
  const ULT_COL = { bone: "#e6d5b8", ember: "#e07830", crumb: "#e0b86a", butter: "#f0de80", jam: "#b83a96", spark: "#7cc8d0", wild: "#e8cc50" };
  const ULT_C = { x: 450, y: 290 };
  function ultStart(type) {
    if (reduced()) return;
    api.shake(14); hitstop(0.12);
    const kind = A.debris[type] ? type : "confetti";
    debris(kind, ULT_C.x, ULT_C.y, 26, { speed: 520, size: 22, g: 500, life: 1.1 });
    debris("confetti", ULT_C.x, ULT_C.y, 20, { speed: 480, size: 14, g: 400, life: 1.2 });
    ring(ULT_C.x, ULT_C.y, 30, 420, ULT_COL[type] || "#f0de80", 0.6, 0.8, 9);
  }
  function drawUlt(ctx) {
    const F = global.FX && FX.FX; if (!F || F.ult.life <= 0 || !A.baked) return;
    const u = clamp01(F.ult.t / F.ult.life), type = F.ult.type || "wild";
    const col = ULT_COL[type] || "#f0de80";
    const red = reduced();
    const cx = ULT_C.x, cy = ULT_C.y;
    ctx.save();
    const flash = u < 0.12 ? (1 - u / 0.12) * 0.5 : 0;
    const dim = Math.sin(clamp01(u / 0.9) * Math.PI) * 0.5;
    ctx.globalAlpha = dim; ctx.fillStyle = "#0a0806"; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = flash; ctx.fillStyle = col; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = 1;
    if (!red && A.sunburst) {
      const s = 0.3 + easeOutBack(clamp01(u / 0.25), 1.6) * 1.0;
      ctx.save();
      ctx.globalAlpha = (u < 0.8 ? 0.9 : (1 - u) / 0.2 * 0.9);
      ctx.translate(cx, cy); ctx.rotate(A.time * 0.6); ctx.scale(s, s);
      if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = "low";   // soft rays don't need bicubic
      ctx.drawImage(A.sunburst, -A.sunburst.width / 2, -A.sunburst.height / 2);
      ctx.restore();
    }
    const tiles = global.CUTOUT && CUTOUT.CACHE && CUTOUT.CACHE.tiles;
    const img = tiles && tiles[type];
    if (img) {
      const sIn = red ? 1.4 : (u < 0.16 ? 3.6 - 2.2 * easeOutBack(u / 0.16, 2.2) : 1.4);
      const out = u > 0.78 ? (u - 0.78) / 0.22 : 0;
      ctx.save();
      ctx.globalAlpha = 1 - out;
      ctx.translate(cx, cy - 40 - easeIn(out) * 160);
      ctx.rotate(red ? 0 : spring(F.ult.t, 18, 4) * 0.25 + out * 1.4);
      ctx.scale(sIn * (1 - out * 0.5), sIn * (1 - out * 0.5));
      ctx.drawImage(img, -64, -64, 128, 128);
      ctx.restore();
    }
    const word = "ULTIMATE!";
    const out2 = u > 0.8 ? (u - 0.8) / 0.2 : 0;
    let total = 0;
    const imgs = [];
    for (let i = 0; i < word.length; i++) { const li = textImg(word[i], 58, "#fff4c8"); imgs.push(li); total += li.width * 0.78; }
    let x = cx - total / 2;
    for (let i = 0; i < word.length; i++) {
      const li = imgs[i];
      const t0 = 0.12 + i * 0.028;
      if (u < t0 && !red) { x += li.width * 0.78; continue; }
      const v = clamp01((u - t0) / 0.08);
      const s = red ? 1 : 2.4 - 1.4 * easeOutBack(v, 2.4);
      ctx.save();
      ctx.globalAlpha = 1 - out2;
      ctx.translate(x + li.width * 0.39, cy + 110 + Math.sin(i * 1.7) * 6 + easeIn(out2) * 60);
      ctx.rotate(Math.sin(i * 2.3) * 0.12);
      ctx.scale(s, s);
      ctx.drawImage(li, -li.width / 2, -li.height / 2);
      ctx.restore();
      x += li.width * 0.78;
    }
    const sub = ULT_NAME[type] || "ULTIMATE";
    if (u > 0.35 || red) {
      const v = red ? 1 : clamp01((u - 0.35) / 0.1);
      const si = textImg(sub, 28, col);
      const sc = 0.6 + 0.4 * easeOutBack(v);
      ctx.save();
      ctx.globalAlpha = v * (1 - out2);
      ctx.translate(cx, cy + 172); ctx.rotate(-0.03); ctx.scale(sc, sc);
      ctx.drawImage(si, -si.width / 2, -si.height / 2);
      ctx.restore();
    }
    ctx.restore();
  }

  // ---------- room curtains, page flip, boss intro, TV walk ----------
  function roomEnter(room, enemies, opts) {
    opts = opts || {};
    const red = reduced();
    A.curtain = { t: 0, dur: red ? 0.3 : 1.0, name: (room && room.name) || "", boss: !!(room && room.boss) };
    A.flip = null; A.boss = null; A.combo = null;
    const base = red ? 0 : 0.32;
    enemies.forEach(function (en, i) {
      en._tx = null;
      if (en.boss) return;
      enemySpawn(en, base + i * 0.14 + en.lane * 0.04, false);
    });
    if (room && room.boss) {
      const bossEn = enemies.find(function (e) { return e.boss; });
      if (bossEn) {
        const dur = red ? 0.5 : 3.0;
        enemySpawn(bossEn, red ? 0 : 0.9, true);
        A.boss = { t: 0, dur: dur, en: bossEn, onDone: opts.onBossDone || null, slam: false };
        if (!red) { A.rumble = 1.7; A.curtain.dur = 0.8; }
        return dur;
      }
    }
    return 0;
  }
  function bossBox() {
    const b = A.boss && A.boss.en && metricsOf(A.boss.en);
    return b || { x: 400, y: 80, w: 200, h: 240, feetX: 500, feetY: 320 };
  }
  const BOSS_CARD = { x: 236, y: 474, w: 400, h: 104 };
  function drawBossIntro(ctx, record) {
    const B = A.boss; if (!B || !A.baked) return;
    const t = B.t, red = reduced();
    const m = bossBox();
    const sweep = easeInOut(clamp01((t - 0.15) / 0.75));
    const lx = 140 + (m.feetX - 140) * sweep, ly = 140 + (m.y + m.h * 0.5 - 140) * sweep;
    const dark = t < B.dur - 0.6 ? Math.min(1, t / 0.25) : Math.max(0, (B.dur - t) / 0.6);
    if (!red && dark > 0) {
      ctx.save();
      const g = ctx.createRadialGradient(lx, ly, 40, lx, ly, 260 + sweep * 60);
      g.addColorStop(0, "rgba(10,8,6,0)"); g.addColorStop(0.6, "rgba(10,8,6," + (0.45 * dark) + ")"); g.addColorStop(1, "rgba(10,8,6," + (0.82 * dark) + ")");
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = 0.22 * dark;
      ctx.fillStyle = "#ffd890";
      ctx.beginPath(); ctx.moveTo(lx - 30, 56); ctx.lineTo(lx + 30, 56); ctx.lineTo(lx + 170, ly + 190); ctx.lineTo(lx - 170, ly + 190); ctx.closePath(); ctx.fill();
      ctx.restore();
    }
    const t0 = red ? 0 : 1.25;
    if (t < t0) return;
    const v = t - t0;
    if (!B.slam) {
      B.slam = true;
      if (!red) {
        api.shake(18); hitstop(0.1);
        debris("card", BOSS_CARD.x + BOSS_CARD.w / 2, BOSS_CARD.y + BOSS_CARD.h / 2, 16, { speed: 380, size: 18, g: 900 });
        debris("honey", BOSS_CARD.x + BOSS_CARD.w / 2, BOSS_CARD.y + 20, 10, { speed: 320, size: 16 });
        ring(BOSS_CARD.x + BOSS_CARD.w / 2, BOSS_CARD.y + BOSS_CARD.h / 2, 30, 260, "#f0de80", 0.45, 0.45, 8);
      }
    }
    const leave = B.dur - 0.45 - t0;
    const s = red ? 1 : (v < 0.14 ? 3 - 2 * easeOutBack(v / 0.14, 2.5) : 1);
    let rot = red ? -0.02 : -0.03 + spring(v, 20, 5) * 0.12;
    let sy = 1, alpha = 1;
    if (v > leave) { const w = clamp01((v - leave) / 0.45); sy = Math.max(0.02, 1 - easeIn(w)); alpha = 1 - w * 0.5; rot -= w * 0.2; }
    const b = BOSS_CARD, cx = b.x + b.w / 2, top = b.y;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(cx, top); ctx.rotate(rot); ctx.scale(s, s * sy); ctx.translate(-cx, -top);
    K.cachedDraw(ctx, "anim-bosscard", b.x, b.y, b.w, b.h, 40, function (c2) {
      K.paperPanelRaw(c2, b.x, b.y, b.w, b.h, { seed: 2300, rim: 7, tape: true, tapeScale: 0.8, tilt: 0, tex: TEX.yellowCard, tint: C.butter, cardboard: true, outlineWidth: 4.4 });
      K.handText(c2, "HIVE SKULL", cx, b.y + 42, { size: 50, font: "marker", color: C.ink, align: "center", baseline: "middle", wobble: true, seed: 31, shadow: true });
      K.handText(c2, "boss of the dead-air broadcast", cx, b.y + 82, { size: 17, font: "gloria", color: C.inkSoft, align: "center", baseline: "middle" });
    });
    ctx.restore();
    if (record && sy > 0.5) record("texts", "boss-card", b.x, b.y, b.w, b.h);
  }

  function pageFlipFrom(canvas) {
    if (reduced() || !canvas || !K) { A.flip = null; return; }
    try {
      const m = K.makeCanvas(W, H);
      m.ctx.drawImage(canvas, 0, 0);
      A.flip = { img: m.c, t: 0, dur: 0.62 };
    } catch (e) { A.flip = null; }
  }
  function drawFlip(ctx) {
    const f = A.flip; if (!f) return;
    const u = clamp01(f.t / f.dur);
    if (u >= 1) { A.flip = null; return; }
    // the old room is a sheet hinged on its left edge, turned like a flip-book page
    const th = easeIn(u) * Math.PI / 2;
    const w = W * Math.cos(th);
    const lift = Math.sin(th) * 26;
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - u);
    ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w + 30 * Math.sin(th), H);
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(w, -lift); ctx.lineTo(w, H + lift); ctx.lineTo(0, H); ctx.closePath(); ctx.clip();
    ctx.drawImage(f.img, 0, -lift * 0.5, w, H + lift);
    ctx.globalAlpha = Math.sin(th) * 0.55;
    const g = ctx.createLinearGradient(0, 0, Math.max(1, w), 0);
    g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(40,22,8,1)");
    ctx.fillStyle = g; ctx.fillRect(0, -lift, w, H + lift * 2);
    ctx.restore();
    if (w > 4) {
      ctx.save(); ctx.strokeStyle = C.marker; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(w, -lift); ctx.lineTo(w, H + lift); ctx.stroke(); ctx.restore();
    }
  }

  function drawCurtain(ctx) {
    const c = A.curtain; if (!c || !A.curtainImg) return;
    const u = clamp01(c.t / c.dur);
    if (u >= 1) { A.curtain = null; return; }
    const red = reduced();
    const open = red ? easeInOut(u) : easeInOut(clamp01((u - 0.22) / 0.78));
    const img = A.curtainImg;
    const off = open * (W / 2 + 90);
    const flap = red ? 0 : Math.sin(open * Math.PI) * 0.07;
    ctx.save();
    ctx.save(); ctx.translate(-off, -20); ctx.rotate(-flap); ctx.drawImage(img, -10, 0); ctx.restore();
    ctx.save(); ctx.translate(W + off, -20); ctx.rotate(flap); ctx.scale(-1, 1); ctx.drawImage(img, -10, 0); ctx.restore();
    // room name card on twine, lifted out with the curtains (it only shows while they cover the stage)
    if (c.name && open < 0.6) {
      const size = 40;
      const tw = Math.ceil(K.measureHand(probe(), c.name, size, "marker")) + 80;
      const x = Math.round(640 - tw / 2);
      const drop = red ? 0 : (1 - easeOutBack(clamp01(c.t / 0.2), 2)) * -60;
      const y = 290 - easeIn(open / 0.6) * 380 + drop;
      ctx.save();
      ctx.translate(640, y); ctx.rotate(Math.sin(c.t * 7) * 0.03 * (1 - open)); ctx.translate(-640, -y);
      ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(x + 40, y); ctx.lineTo(x + 50, -20); ctx.moveTo(x + tw - 40, y); ctx.lineTo(x + tw - 50, -20); ctx.stroke();
      ctx.translate(0, y - 290);
      K.cachedDraw(ctx, "anim-roomcard:" + c.name, x, 290, tw, 76, 30, function (c2) {
        K.paperPanelRaw(c2, x, 290, tw, 76, { seed: 2400, rim: 6, tape: false, tilt: 0, tex: c.boss ? TEX.yellowCard : TEX.paper, tint: c.boss ? C.butter : C.paper, cardboard: c.boss, outlineWidth: 4 });
        K.handText(c2, c.name, 640, 290 + 38, { size: size, font: "marker", color: C.ink, align: "center", baseline: "middle", wobble: true, seed: 9, shadow: true });
      });
      ctx.restore();
    }
    ctx.restore();
  }

  // floor-end: the hero hops across the floor and dives into the static TV
  function drawTransitionHero(ctx, G, record) {
    const tr = G.transition || { t: 0 };
    const t = tr.t || 0;
    const hero = G.run && G.run.hero;
    if (!hero || !global.CUTOUT || !CUTOUT.drawPortraitStandee) return;
    const img = G.portraits && G.portraits[hero.id];
    const red = reduced();
    let x, feet, s = 1, rot = 0, alpha = 1;
    const size = 104;
    if (t < 0.85) {
      const v = t / 0.85;
      x = -140 + (470 + 140) * easeOut(v);
      feet = 600 - (red ? 0 : Math.abs(Math.sin(t * Math.PI * 5)) * 18);
      rot = red ? 0 : Math.sin(t * Math.PI * 5) * 0.1;
    } else if (t < 1.25) {
      const v = (t - 0.85) / 0.4;
      x = 470 + 90 * v;
      feet = 600 - 180 * v - Math.sin(v * Math.PI) * 90;
      s = 1 - 0.72 * easeIn(v);
      rot = v * 0.5;
      alpha = 1 - easeIn(v) * 0.9;
    } else return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, feet); ctx.rotate(rot); ctx.scale(s, s);
    CUTOUT.drawPortraitStandee(ctx, img || null, -size / 2, -size - 28, size, size, G.time, true, "");
    ctx.restore();
    if (record && s > 0.25) {
      const bw = (size + 44) * s, bh = (size + 46) * s;
      record("sprites", "hero-walk", x - bw / 2, feet - bh, bw, bh);
    }
  }

  function drawEndHero(ctx, G, record, kind) {
    const hero = G.run && G.run.hero;
    if (!global.CUTOUT || !CUTOUT.drawPortraitStandee) return;
    const img = hero && G.portraits && G.portraits[hero.id];
    const size = 130, cx = 150, feet = 640;
    const red = reduced();
    ctx.save();
    if (kind === "victory") {
      const t = G.time;
      const hop = red ? 0 : Math.abs(Math.sin(t * 4)) * 26;
      const sq = red ? 1 : 1 - Math.max(0, Math.cos(t * 8)) * 0.05;
      ctx.translate(cx, feet - hop); ctx.rotate(red ? 0 : Math.sin(t * 4) * 0.08); ctx.scale(1 / sq, sq);
      CUTOUT.drawPortraitStandee(ctx, img || null, -size / 2, -size - 28, size, size, t, true, "");
      ctx.restore();
      if (!red && A.baked) {
        A.emitT -= G.dt || 0.016;
        if (A.emitT <= 0) { A.emitT = 0.35; debris("confetti", cx + rnd(-60, 60), feet - size - 40, 5, { speed: 200, g: 300, size: 13, life: 1.4 }); }
      }
      if (record) record("sprites", "end-hero", cx - size / 2 - 22, feet - size - 60, size + 44, size + 66);
    } else {
      // the standee has toppled over backwards onto the floor
      ctx.translate(cx, feet);
      ctx.rotate(-0.05);
      ctx.scale(1.04, 0.34);
      CUTOUT.drawPortraitStandee(ctx, img || null, -size / 2, -size - 28, size, size, 0, false, "");
      ctx.restore();
      if (A.baked) {
        ctx.save(); ctx.globalAlpha = 0.85;
        ctx.drawImage(A.debris.fastener[0], cx + 70, feet - 18, 22, 22);
        ctx.drawImage(A.debris.card[1 % A.debris.card.length], cx - 96, feet - 14, 20, 20);
        // little paper stars circling the fallen standee
        const t = G.time;
        for (let i = 0; i < 3; i++) {
          const a = t * (red ? 0 : 2.4) + i * TAU / 3;
          ctx.save();
          ctx.translate(cx + Math.cos(a) * 46, feet - 74 + Math.sin(a) * 10);
          ctx.rotate(a);
          ctx.drawImage(A.debris.spark[i % A.debris.spark.length], -11, -11, 22, 22);
          ctx.restore();
        }
        ctx.restore();
      }
      if (record) record("sprites", "end-hero", cx - size / 2 - 22, feet - 90, size + 44, 94);
    }
  }

  // ---------- background bits that sway ----------
  function drawSceneExtras(ctx, t) {
    if (!A.baked || reduced()) return;
    const x0 = 64, x1 = 905, y0 = 60, sag = 16;
    ctx.save();
    ctx.strokeStyle = "#8a6a3a"; ctx.lineWidth = 2.4;
    ctx.beginPath();
    for (let i = 0; i <= 20; i++) {
      const f = i / 20, x = x0 + (x1 - x0) * f, y = y0 + Math.sin(f * Math.PI) * sag + Math.sin(t * 1.4 + f * 6) * 1.5;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    }
    ctx.stroke();
    const n = 15;
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, x = x0 + (x1 - x0) * f, y = y0 + Math.sin(f * Math.PI) * sag + Math.sin(t * 1.4 + f * 6) * 1.5;
      ctx.save();
      ctx.translate(x, y - 4);
      ctx.rotate(Math.sin(t * 2.1 + i * 1.3) * 0.16 + Math.sin(t * 0.7 + i) * 0.05);
      ctx.globalAlpha = 0.92;
      ctx.drawImage(A.flags[i % A.flags.length], -14, -2, 28, 28);
      ctx.restore();
    }
    // a paper light bulb swinging on its cord, with a moving pool of light
    const ax = 870, ay = 56, len = 104;
    const ang = Math.sin(t * 1.25) * 0.16 + Math.sin(t * 2.9) * 0.02;
    const bx = ax + Math.sin(ang) * len, by = ay + Math.cos(ang) * len;
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(bx, by + 30, 4, bx, by + 30, 110);
    const fl = 0.15 + Math.sin(t * 13) * 0.015 + Math.sin(t * 3.3) * 0.02;
    g.addColorStop(0, "rgba(255,214,140," + fl + ")"); g.addColorStop(1, "rgba(255,214,140,0)");
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by + 30, 110, 0, TAU); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = "#2a2016"; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(bx, by - 16); ctx.stroke();
    ctx.translate(bx, by); ctx.rotate(-ang);
    ctx.drawImage(A.bulb, -32, -24, 64, 64);
    ctx.restore();
  }

  // UI paper tags flutter slightly around their tape
  function flutter(ctx, cx, top, seed, amp) {
    if (reduced()) return;
    const a = Math.sin(A.time * 2.2 + seed) * (amp || 0.012) + Math.sin(A.time * 5.1 + seed * 2) * 0.004;
    ctx.translate(cx, top); ctx.rotate(a); ctx.translate(-cx, -top);
  }

  function slideEase(u) { return reduced() ? easeOut(u) : easeOutBack(u, 1.4); }
  function fallEase(u) { return reduced() ? easeOut(u) : bounceOut(u); }

  // ---------- per-frame ----------
  function step(dt) {
    if (A.hitstop > 0) { A.hitstop -= dt; return 0; }
    update(dt);
    return dt;
  }
  function update(dt) {
    A.time += dt;
    for (let i = A.events.length - 1; i >= 0; i--) {
      const e = A.events[i];
      e.t -= dt;
      if (e.t <= 0) { A.events.splice(i, 1); try { e.fn(); } catch (err) { console.warn(err); } }
    }
    A.kvx += (-A.kickX * 260 - A.kvx * 18) * dt; A.kvy += (-A.kickY * 260 - A.kvy * 18) * dt;
    A.kickX += A.kvx * dt; A.kickY += A.kvy * dt;
    if (A.rumble > 0) { A.rumble -= dt; if (A.rumble > 0 && A.boss && A.boss.t > 0.5) api.shake(3.5); }
    for (let i = 0; i < POOL; i++) {
      const p = PARTS[i];
      if (!p.on) continue;
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.life += dt;
      if (p.life >= p.max) { p.on = false; continue; }
      p.vy += p.g * dt; p.vx *= p.drag; if (p.g === 0) p.vy *= p.drag;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.rot += p.vr * dt; p.flip += p.vflip * dt;
      if (p.grow) p.size += p.grow * dt;
      if (p.floor && p.y > p.floor && p.vy > 0) {
        p.y = p.floor; p.vy *= -p.bounce; p.vx *= 0.6; p.vr *= 0.5; p.vflip *= 0.4;
        if (Math.abs(p.vy) < 40) { p.vy = 0; p.g = 0; p.vx *= 0.5; p.drag = 0.85; }
      }
    }
    for (let i = A.shapes.length - 1; i >= 0; i--) { const s = A.shapes[i]; s.t += dt; if (s.t >= s.dur) A.shapes.splice(i, 1); }
    for (let i = A.flyers.length - 1; i >= 0; i--) {
      const f = A.flyers[i];
      f.t += dt;
      if (f.t > 0) {
        f.trailT -= dt;
        if (f.trailT <= 0 && !reduced()) {
          f.trailT = 0.04;
          const p = flyerPos(f, clamp01(f.t / f.dur));
          debris(A.debris[f.type] ? f.type : "confetti", p.x, p.y, 1, { speed: 40, g: 200, up: 0, size: 10, life: 0.35 });
        }
      }
      if (f.t >= f.dur && !f.done) {
        f.done = true;
        A.flyers.splice(i, 1);
        if (f.onArrive) { try { f.onArrive(f.x1, f.y1); } catch (err) { console.warn(err); } }
      }
    }
    for (let i = A.floats.length - 1; i >= 0; i--) {
      const f = A.floats[i];
      if (f.delay > 0) { f.delay -= dt; continue; }
      f.t += dt; f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt;
      if (f.t >= f.life) A.floats.splice(i, 1);
    }
    if (A.hero.act) { A.hero.t += dt; if (A.hero.t >= A.hero.dur && A.hero.act !== "fall") A.hero.act = null; }
    if (A.combo) A.combo.t += dt;
    if (A.curtain) A.curtain.t += dt;
    if (A.flip) A.flip.t += dt;
    if (A.boss) {
      A.boss.t += dt;
      if (A.boss.t >= A.boss.dur) { const fn = A.boss.onDone; A.boss = null; if (fn) fn(); }
    }
  }
  function drawParticles(ctx) {
    for (let i = 0; i < POOL; i++) {
      const p = PARTS[i];
      if (!p.on || p.delay > 0) continue;
      const a = Math.min(1, (p.max - p.life) / (p.max * 0.35));
      const fx = Math.abs(Math.cos(p.flip));
      ctx.save();
      ctx.globalAlpha = a;
      if (p.add) ctx.globalCompositeOperation = "lighter";
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(fx < 0.25 ? 0.25 : fx, 1);
      ctx.drawImage(p.img, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    }
  }
  function drawWorld(ctx, G, record) {
    if (!A.baked) return;
    drawShapes(ctx);
    drawFlyers(ctx);
    drawParticles(ctx);
    if (G.screen === "COMBAT") {
      drawCombo(ctx, record);
      drawBossIntro(ctx, record);
    }
  }
  function drawTop(ctx, G) {
    if (!A.baked) return;
    if (G.screen === "LOOT") drawFlip(ctx);
    if (G.screen === "COMBAT") drawCurtain(ctx);
  }
  function clearFx() {
    A.flyers.length = 0; A.shapes.length = 0; A.combo = null; A.rumble = 0; A.events.length = 0;
    for (let i = 0; i < POOL; i++) PARTS[i].on = false;
  }
  function bind(o) { api = Object.assign(api, o || {}); init(); }
  function stats() {
    let n = 0; for (let i = 0; i < POOL; i++) if (PARTS[i].on) n++;
    return { particles: n, shapes: A.shapes.length, flyers: A.flyers.length, floats: A.floats.length, hitstop: A.hitstop, boss: !!A.boss, curtain: !!A.curtain, baked: A.baked };
  }

  global.ANIM = {
    A: A, bind: bind, init: init, step: step, later: later,
    reduced: reduced, easeOut: easeOut, easeOutBack: easeOutBack, bounceOut: bounceOut, spring: spring, clamp01: clamp01,
    debris: debris, tileBurst: tileBurst, ring: ring, bolt: bolt, waves: waves, streaks: streaks,
    floater: floater, drawFloaters: drawFloaters, flyTile: flyTile,
    enemyWindup: enemyWindup, enemyStrike: enemyStrike, enemySpawn: enemySpawn, enemyHurt: enemyHurt,
    updateEnemy: updateEnemy, enemyPose: enemyPose, drawEnemyDeath: drawEnemyDeath, deathDur: deathDur,
    heroAct: heroAct, heroPose: heroPose, drawStandeeBack: drawStandeeBack, drawHeroRing: drawHeroRing,
    kick: kick, hitstop: hitstop, applyCamera: applyCamera, combo: combo,
    ultStart: ultStart, drawUlt: drawUlt, roomEnter: roomEnter, pageFlipFrom: pageFlipFrom,
    drawTransitionHero: drawTransitionHero, drawEndHero: drawEndHero, drawSceneExtras: drawSceneExtras,
    flutter: flutter, slideEase: slideEase, fallEase: fallEase,
    drawWorld: drawWorld, drawTop: drawTop, clearFx: clearFx, stats: stats
  };
})(typeof window !== "undefined" ? window : globalThis);
