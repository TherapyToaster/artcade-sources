/**
 * Skullz: Crumb Dungeon — cutout finishing pass.
 * Craft icons (spells, items, tiles), projectile + particle FX, the ultimate burst,
 * the cardboard TV prop, and the title / loot / transition / death / victory screens.
 * All original art. Jam is purple-magenta fruit jam with seeds and shine, never blood.
 */
(function (global) {
  "use strict";
  const CU = global.CUTOUT;
  const K = global.__CUTOUT_KIT;
  if (!CU || !K) { console.error("cutout-complete: cutout core missing"); return; }
  const C = K.C, TEX = K.TEX, W = K.W, H = K.H;
  const piece = K.piece, blob = K.blob, wobbleRect = K.wobbleRect, wobbleEllipse = K.wobbleEllipse;
  const wobblePoints = K.wobblePoints, strokeWobbly = K.strokeWobbly, handText = K.handText;
  const measureHand = K.measureHand, paperPanel = K.paperPanel, cachedDraw = K.cachedDraw;
  const makeCanvas = K.makeCanvas, rng = K.rng, hashStr = K.hashStr, stickTape = K.stickTape;
  const groundShadow = K.groundShadow;

  function P(arr) { return arr.map(function (p) { return { x: p[0], y: p[1] }; }); }
  function circlePts(cx, cy, rx, ry, n) {
    const o = []; n = n || 28;
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; o.push({ x: cx + Math.cos(a) * rx, y: cy + Math.sin(a) * ry }); }
    return o;
  }
  function star(cx, cy, r1, r2, n, rot) {
    const o = [];
    for (let i = 0; i < n * 2; i++) {
      const a = (rot || -Math.PI / 2) + i * Math.PI / n, r = i % 2 ? r2 : r1;
      o.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return o;
  }
  function boneShape(cx, cy, len, th) {
    // dog-bone outline: shaft plus two double knobs on each end
    const pts = [], hl = len / 2, kr = th * 0.95;
    function knobs(sx) {
      const out = [];
      for (let i = 0; i <= 12; i++) {
        const a = -Math.PI / 2 + i / 12 * Math.PI;
        out.push([sx + Math.cos(a) * kr * (sx > cx ? 1 : -1), cy - th * 0.75 + Math.sin(a) * kr * 0.9]);
      }
      return out;
    }
    // build clockwise: top shaft -> right knobs -> bottom shaft -> left knobs
    pts.push([cx - hl + kr * 0.6, cy - th * 0.42], [cx + hl - kr * 0.6, cy - th * 0.42]);
    for (let i = 0; i <= 10; i++) { const a = Math.PI + i / 10 * Math.PI * 1.25; pts.push([cx + hl - kr * 0.2 + Math.cos(a) * kr, cy - th * 0.62 + Math.sin(a) * kr]); }
    for (let i = 0; i <= 10; i++) { const a = -Math.PI * 0.25 + i / 10 * Math.PI * 1.25; pts.push([cx + hl - kr * 0.2 + Math.cos(a) * kr, cy + th * 0.62 + Math.sin(a) * kr]); }
    pts.push([cx + hl - kr * 0.6, cy + th * 0.42], [cx - hl + kr * 0.6, cy + th * 0.42]);
    for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 1.25; pts.push([cx - hl + kr * 0.2 + Math.cos(a) * kr, cy + th * 0.62 + Math.sin(a) * kr]); }
    for (let i = 0; i <= 10; i++) { const a = Math.PI * 0.75 + i / 10 * Math.PI * 1.25; pts.push([cx - hl + kr * 0.2 + Math.cos(a) * kr, cy - th * 0.62 + Math.sin(a) * kr]); }
    return P(pts);
  }
  function flameShape(cx, cy, s, seed) {
    const r = rng(seed);
    const pts = [];
    const tips = 5;
    for (let i = 0; i <= tips * 2; i++) {
      const u = i / (tips * 2);
      const x = cx - s * 0.55 + u * s * 1.1;
      const up = i % 2 === 0;
      const mid = 1 - Math.abs(u - 0.5) * 1.6;
      pts.push([x, up ? cy - s * (0.35 + mid * 0.75 + r() * 0.12) : cy - s * (0.1 + mid * 0.35)]);
    }
    for (let i = 0; i <= 10; i++) {
      const a = i / 10 * Math.PI;
      pts.push([cx + Math.cos(a) * s * 0.55, cy + Math.sin(a) * s * 0.5]);
    }
    return P(pts);
  }
  function scaleAbout(pts, cx, cy, k) { return pts.map(function (p) { return { x: cx + (p.x - cx) * k, y: cy + (p.y - cy) * k }; }); }

  const ICONS = {};
  const PROJ = {};
  const SCRAPS = {};
  const STATIC = [];
  let TV = null;
  let baked = false;

  // ---------- projectile / tile art (standalone cutout, no tag) ----------
  function paintProjectile(ctx, type, cx, cy, s, seed) {
    seed = seed || hashStr(type);
    const sh = { dx: 2 * s / 30, dy: 3 * s / 30, blur: 3 };
    const ow = Math.max(1.6, s * 0.09);
    if (type === "bone") {
      piece(ctx, boneShape(cx, cy, s * 1.7, s * 0.36), { seed: seed, tex: TEX.paper, tint: C.bone, tintAlpha: 0.55, rim: Math.max(2, s * 0.09), rimTex: TEX.kraft, rimTint: C.kraftLt, outlineWidth: ow, shadow: sh, hatch: { density: 6, cross: false, color: "rgba(80,60,30,0.25)" } });
      strokeWobbly(ctx, P([[cx - s * 0.45, cy - s * 0.06], [cx + s * 0.3, cy - s * 0.06]]), { closed: false, width: ow * 0.6, color: "rgba(255,255,250,0.85)", seed: seed + 3, amp: 0.5, thinBleed: true });
    } else if (type === "ember") {
      piece(ctx, flameShape(cx, cy + s * 0.25, s * 0.95, seed), { seed: seed, tex: TEX.paper, tint: "#d4502a", tintAlpha: 0.85, rim: Math.max(2, s * 0.08), rimTint: "#f3d6a8", outlineWidth: ow, shadow: sh, hatch: { density: 7, cross: false, color: "rgba(90,20,0,0.25)" } });
      piece(ctx, flameShape(cx, cy + s * 0.3, s * 0.62, seed + 7), { seed: seed + 7, tex: TEX.paper, tint: "#f09030", tintAlpha: 0.85, rim: 0, outlineWidth: ow * 0.7, shadow: false, thickness: false, hatch: false });
      piece(ctx, flameShape(cx, cy + s * 0.34, s * 0.32, seed + 9), { seed: seed + 9, tex: TEX.paper, tint: "#ffe9a0", tintAlpha: 0.8, rim: 0, outlineWidth: ow * 0.5, shadow: false, thickness: false, hatch: false });
    } else if (type === "jam") {
      piece(ctx, blob(cx, cy + s * 0.05, s * 0.6, s * 0.52, seed, 26, s * 0.05), { seed: seed, tex: TEX.paper, tint: "#8e2a8a", tintAlpha: 0.88, rim: Math.max(2, s * 0.08), rimTint: "#f2d8ec", outlineWidth: ow, shadow: sh, hatch: { density: 7, cross: false, color: "rgba(40,0,40,0.25)" } });
      const r = rng(seed + 4);
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = "#f4d84a";
        const a = r() * 6.28, d = r() * s * 0.32;
        ctx.beginPath(); ctx.ellipse(cx + Math.cos(a) * d, cy + Math.sin(a) * d + s * 0.08, s * 0.05, s * 0.035, a, 0, 6.28); ctx.fill();
      }
      ctx.fillStyle = "rgba(255,235,250,0.9)";
      ctx.beginPath(); ctx.ellipse(cx - s * 0.2, cy - s * 0.18, s * 0.14, s * 0.07, -0.6, 0, 6.28); ctx.fill();
      // little leaf so it reads as fruit
      piece(ctx, P([[cx + s * 0.1, cy - s * 0.45], [cx + s * 0.42, cy - s * 0.62], [cx + s * 0.3, cy - s * 0.36]]), { seed: seed + 11, tex: TEX.paper, tint: C.jamLeaf, tintAlpha: 0.85, rim: 0, outlineWidth: ow * 0.7, shadow: false, thickness: false, hatch: false });
    } else if (type === "spark") {
      const bolt = P([[cx - s * 0.1, cy - s * 0.7], [cx + s * 0.42, cy - s * 0.7], [cx + s * 0.1, cy - s * 0.1], [cx + s * 0.45, cy - s * 0.1], [cx - s * 0.3, cy + s * 0.75], [cx - s * 0.05, cy + s * 0.08], [cx - s * 0.42, cy + s * 0.08]]);
      piece(ctx, bolt, { seed: seed, tex: TEX.paper, tint: "#3ab0c4", tintAlpha: 0.85, rim: Math.max(2, s * 0.09), rimTint: "#f6f2c8", outlineWidth: ow, shadow: sh, hatch: { density: 6, cross: false, color: "rgba(0,40,50,0.25)" } });
    } else if (type === "butter") {
      piece(ctx, wobbleRect(cx - s * 0.6, cy - s * 0.34, s * 1.2, s * 0.68, seed, s * 0.04, s * 0.12), { seed: seed, tex: TEX.yellowCard, tint: C.butterLt, tintAlpha: 0.7, rim: Math.max(2, s * 0.08), outlineWidth: ow, shadow: sh, hatch: { density: 6, cross: false, color: "rgba(90,70,0,0.25)" } });
      ctx.fillStyle = "rgba(255,255,235,0.85)";
      ctx.fillRect(cx - s * 0.4, cy - s * 0.2, s * 0.4, s * 0.08);
    } else if (type === "crumb") {
      piece(ctx, blob(cx, cy, s * 0.55, s * 0.45, seed, 14, s * 0.12), { seed: seed, tex: TEX.kraft, tint: C.crumbLt, tintAlpha: 0.6, rim: Math.max(2, s * 0.1), rimTex: TEX.kraftDk, rimTint: C.crumbDk, outlineWidth: ow, shadow: sh, hatch: { density: 5, cross: true, color: "rgba(80,40,10,0.3)" } });
      ctx.fillStyle = "rgba(80,40,10,0.6)";
      const r = rng(seed + 2);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * s * 0.6, cy + (r() - 0.5) * s * 0.5, s * 0.04, 0, 6.28); ctx.fill(); }
    } else {
      piece(ctx, star(cx, cy, s * 0.72, s * 0.32, 5), { seed: seed, tex: TEX.yellowCard, tint: C.wildLt, tintAlpha: 0.7, rim: Math.max(2, s * 0.08), outlineWidth: ow, shadow: sh, hatch: false });
    }
  }

  // ---------- spell / item icon art ----------
  function paintIconArt(ctx, id, cx, cy, s) {
    const seed = hashStr(id);
    const ow = 3;
    const sh = { dx: 2, dy: 3, blur: 3 };
    const opt = function (tint, extra) {
      return Object.assign({ seed: seed + (extra && extra.s || 0), tex: TEX.paper, tint: tint, tintAlpha: 0.82, rim: 3, rimTint: C.paper, outlineWidth: ow, shadow: sh, hatch: { density: 7, cross: false, color: "rgba(40,20,8,0.22)" } }, extra || {});
    };
    if (id === "oven_mitt") {
      const mitt = P([[cx - 26, cy + 34], [cx - 30, cy - 6], [cx - 22, cy - 30], [cx - 2, cy - 38], [cx + 16, cy - 28], [cx + 20, cy - 4], [cx + 30, cy - 14], [cx + 40, cy - 6], [cx + 32, cy + 14], [cx + 18, cy + 22], [cx + 18, cy + 34]]);
      piece(ctx, mitt, opt("#c4483a", { paint: function (c) {
        c.strokeStyle = "rgba(255,240,220,0.55)"; c.lineWidth = 3;
        for (let i = -40; i < 60; i += 12) { c.beginPath(); c.moveTo(cx - 40, cy + i); c.lineTo(cx + 40, cy + i - 30); c.stroke(); }
      } }));
      piece(ctx, wobbleRect(cx - 30, cy + 26, 52, 14, seed + 5, 1.2, 3), opt(C.paper, { s: 5, rim: 0, shadow: false, thickness: false }));
    } else if (id === "popup_spring") {
      ctx.save(); ctx.lineCap = "round";
      ctx.strokeStyle = C.marker; ctx.lineWidth = 9;
      const pts = []; for (let i = 0; i <= 8; i++) pts.push([cx + (i % 2 ? 18 : -18), cy + 34 - i * 7]);
      ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]); }); ctx.stroke();
      ctx.strokeStyle = "#a8b0b4"; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      const toast = P([[cx - 26, cy - 14], [cx - 30, cy - 34], [cx - 18, cy - 46], [cx, cy - 48], [cx + 18, cy - 46], [cx + 30, cy - 34], [cx + 26, cy - 14]]);
      piece(ctx, toast, opt(C.crumbLt, { s: 2, tex: TEX.kraft, rimTex: TEX.kraftDk, rimTint: C.crumbDk }));
      strokeWobbly(ctx, P([[cx - 38, cy - 50], [cx - 44, cy - 58]]), { closed: false, width: 2.5, seed: 4, thinBleed: true });
      strokeWobbly(ctx, P([[cx + 38, cy - 50], [cx + 44, cy - 58]]), { closed: false, width: 2.5, seed: 5, thinBleed: true });
    } else if (id === "rusty_coil") {
      ctx.save(); ctx.lineCap = "round";
      for (let pass = 0; pass < 2; pass++) {
        ctx.strokeStyle = pass ? "#b0643a" : C.marker; ctx.lineWidth = pass ? 6 : 10;
        ctx.beginPath();
        for (let a = 0; a < Math.PI * 7; a += 0.15) { const r = 6 + a * 2.0; const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r * 0.9; a ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(120,50,20,0.7)";
      const r = rng(seed); for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(cx + (r() - 0.5) * 70, cy + (r() - 0.5) * 60, 2.4, 0, 6.28); ctx.fill(); }
      piece(ctx, flameShape(cx + 26, cy + 30, 18, seed + 3), opt("#e07830", { s: 3, rim: 2 }));
    } else if (id === "bread_tie") {
      const tag = P([[cx - 30, cy - 26], [cx + 30, cy - 26], [cx + 30, cy + 26], [cx + 8, cy + 26], [cx + 8, cy + 2], [cx - 8, cy + 2], [cx - 8, cy + 26], [cx - 30, cy + 26]]);
      piece(ctx, tag, opt("#4a8acc", { tex: TEX.paper }));
      ctx.fillStyle = "#14100c"; ctx.beginPath(); ctx.arc(cx, cy - 6, 6, 0, 6.28); ctx.fill();
      handText(ctx, "12", cx - 18, cy - 22, { size: 12, color: "#f3ead4", ink: false });
    } else if (id === "golden_toast") {
      const toast = P([[cx - 32, cy + 34], [cx - 34, cy - 10], [cx - 40, cy - 26], [cx - 26, cy - 42], [cx, cy - 46], [cx + 26, cy - 42], [cx + 40, cy - 26], [cx + 34, cy - 10], [cx + 32, cy + 34]]);
      piece(ctx, toast, opt("#d8a828", { tex: TEX.yellowCard, rimTint: "#fff2b0" }));
      piece(ctx, scaleAbout(toast, cx, cy, 0.66), opt("#f2d87a", { s: 4, tex: TEX.yellowCard, rim: 0, shadow: false, thickness: false }));
      piece(ctx, star(cx + 26, cy - 30, 14, 5, 4, 0), opt("#fffbe0", { s: 6, rim: 0, outlineWidth: 2 }));
      // halo dashes = revive
      ctx.strokeStyle = "#fff4b0"; ctx.lineWidth = 3; ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.ellipse(cx, cy - 52, 24, 7, 0, 0, 6.28); ctx.stroke(); ctx.setLineDash([]);
    } else if (id === "flash_toast") {
      piece(ctx, star(cx, cy, 50, 22, 9), opt("#fff2a0", { tex: TEX.yellowCard, rim: 2 }));
      const toast = P([[cx - 20, cy + 22], [cx - 22, cy - 4], [cx - 26, cy - 14], [cx - 16, cy - 26], [cx, cy - 28], [cx + 16, cy - 26], [cx + 26, cy - 14], [cx + 22, cy - 4], [cx + 20, cy + 22]]);
      piece(ctx, toast, opt(C.crumbLt, { s: 3, tex: TEX.kraft, rimTex: TEX.kraftDk, rimTint: C.crumbDk }));
      ctx.fillStyle = C.marker; ctx.beginPath(); ctx.arc(cx - 7, cy - 4, 3, 0, 6.28); ctx.arc(cx + 7, cy - 4, 3, 0, 6.28); ctx.fill();
    } else if (id === "bone_rattle") {
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.6);
      paintProjectile(ctx, "bone", 0, 0, 34, seed);
      ctx.rotate(-1.2);
      paintProjectile(ctx, "bone", 0, 0, 34, seed + 9);
      ctx.restore();
      for (let i = 0; i < 3; i++) strokeWobbly(ctx, P([[cx - 50 + i * 4, cy - 30 + i * 22], [cx - 40 + i * 4, cy - 36 + i * 22]]), { closed: false, width: 2.5, seed: 30 + i, thinBleed: true });
    } else if (id === "grave_shuffle") {
      const stone = P([[cx - 24, cy + 36], [cx - 24, cy - 14], [cx - 18, cy - 30], [cx, cy - 38], [cx + 18, cy - 30], [cx + 24, cy - 14], [cx + 24, cy + 36]]);
      piece(ctx, stone, opt("#8a8a84", { tex: TEX.stone, rimTint: "#d8d4c8" }));
      strokeWobbly(ctx, P([[cx, cy - 20], [cx, cy + 14]]), { closed: false, width: 3, seed: 2, thinBleed: true });
      strokeWobbly(ctx, P([[cx - 11, cy - 8], [cx + 11, cy - 8]]), { closed: false, width: 3, seed: 3, thinBleed: true });
      ctx.save(); ctx.strokeStyle = "#f0de80"; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(cx, cy, 46, -2.6, -0.8); ctx.stroke();
      ctx.beginPath(); ctx.arc(cx, cy, 46, 0.55, 2.35); ctx.stroke();
      ctx.fillStyle = "#f0de80";
      ctx.beginPath(); ctx.moveTo(cx + 34, cy - 40); ctx.lineTo(cx + 40, cy - 22); ctx.lineTo(cx + 22, cy - 26); ctx.fill();
      ctx.beginPath(); ctx.moveTo(cx - 34, cy + 40); ctx.lineTo(cx - 40, cy + 22); ctx.lineTo(cx - 22, cy + 26); ctx.fill();
      ctx.restore();
    } else if (id === "ice_shard") {
      const shard = P([[cx, cy - 46], [cx + 20, cy - 10], [cx + 12, cy + 40], [cx - 8, cy + 44], [cx - 20, cy + 4]]);
      piece(ctx, shard, opt("#a8dcea", { rimTint: "#ffffff" }));
      piece(ctx, P([[cx + 2, cy - 36], [cx + 10, cy - 8], [cx + 2, cy + 30], [cx - 8, cy]]), opt("#e4f6fa", { s: 3, rim: 0, shadow: false, thickness: false, outlineWidth: 1.6 }));
      piece(ctx, P([[cx - 30, cy - 20], [cx - 18, cy - 30], [cx - 22, cy - 6]]), opt("#cdeef6", { s: 5, rim: 1, outlineWidth: 2 }));
    } else {
      paintProjectile(ctx, "wild", cx, cy, 40, seed);
    }
  }

  function bakeIcon(id) {
    const { c, ctx } = makeCanvas(128, 128);
    const seed = hashStr("tag" + id);
    const tag = wobbleRect(10, 10, 108, 108, seed, 2.6, 16);
    groundShadow(ctx, 64, 118, 46, 8, 0.3);
    piece(ctx, tag, { seed: seed, tex: TEX.kraft, tint: C.kraftLt, tintAlpha: 0.5, rim: 6, rimTex: TEX.paper, outlineWidth: 4, hatch: { density: 10, cross: false, color: "rgba(40,24,10,0.14)" }, shadow: { dx: 3, dy: 5, blur: 4 } });
    // punched string hole like a craft price tag
    ctx.fillStyle = "#2a1c10"; ctx.beginPath(); ctx.arc(26, 26, 5, 0, 6.28); ctx.fill();
    ctx.strokeStyle = C.paper; ctx.lineWidth = 2; ctx.stroke();
    paintIconArt(ctx, id, 66, 68, 1);
    return c;
  }

  function bakeProj(type) {
    const { c, ctx } = makeCanvas(96, 96);
    paintProjectile(ctx, type, 48, 48, 30);
    return c;
  }

  // tiny paper scraps for particles, one sheet per colour
  function scrapSheet(color) {
    if (SCRAPS[color]) return SCRAPS[color];
    const { c, ctx } = makeCanvas(96, 24);
    for (let i = 0; i < 4; i++) {
      const pts = wobblePoints(P([[i * 24 + 4, 6], [i * 24 + 19, 3 + i], [i * 24 + 20, 18], [i * 24 + 6, 20 - i]]), 91 + i, 0.8, true);
      K.beginClosed(ctx, pts);
      ctx.fillStyle = color; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = C.marker; ctx.stroke();
      ctx.fillStyle = "rgba(255,255,240,0.35)"; ctx.fillRect(i * 24 + 8, 7, 6, 2);
    }
    SCRAPS[color] = c;
    return c;
  }

  // ---------- cardboard TV prop ----------
  const TVW = 920, TVH = 520;
  const SCR = { x: 70, y: 66, w: 600, h: 376 }; // screen rect within prop
  function bakeTV() {
    const pad = 40;
    const { c, ctx } = makeCanvas(TVW + pad * 2, TVH + pad * 2 + 60);
    ctx.translate(pad, pad);
    // antennas: bent coat-hanger wire with bottle caps
    [[300, 0, 200, -40], [420, 0, 520, -52]].forEach(function (a, i) {
      ctx.strokeStyle = C.marker; ctx.lineWidth = 7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(a[0], a[1] + 30); ctx.lineTo(a[2], a[3]); ctx.stroke();
      ctx.strokeStyle = "#9aa0a0"; ctx.lineWidth = 3.5; ctx.stroke();
      piece(ctx, circlePts(a[2], a[3], 12, 12, 20), { seed: 300 + i, tex: TEX.paper, tint: i ? "#c4483a" : C.spark, tintAlpha: 0.8, rim: 2, outlineWidth: 2.4, shadow: false });
    });
    // legs
    [[90, TVH - 10], [TVW - 130, TVH - 10]].forEach(function (l, i) {
      piece(ctx, P([[l[0], l[1]], [l[0] + 40, l[1]], [l[0] + 30, l[1] + 46], [l[0] + 8, l[1] + 46]]), { seed: 320 + i, tex: TEX.wood, tint: C.woodDk, tintAlpha: 0.5, rim: 3, outlineWidth: 3 });
    });
    // box body
    const body = wobbleRect(0, 20, TVW, TVH - 20, 331, 3, 26);
    piece(ctx, body, { seed: 331, tex: TEX.kraft, tint: C.kraft, tintAlpha: 0.45, rim: 9, rimTex: TEX.paper, outlineWidth: 4.6, shadow: { dx: 10, dy: 14, blur: 10, color: "rgba(0,0,0,0.6)" }, hatch: { density: 12, cross: true, color: "rgba(40,24,10,0.16)" } });
    // inner bezel (darker card)
    const bez = wobbleRect(SCR.x - 26, SCR.y - 26, SCR.w + 52, SCR.h + 52, 341, 2.2, 30);
    piece(ctx, bez, { seed: 341, tex: TEX.kraftDk, tint: C.kraftDk, tintAlpha: 0.5, rim: 4, outlineWidth: 3.6, shadow: { dx: 3, dy: 5, blur: 5 } });
    // screen hole (punched out, filled later)
    const hole = wobbleRect(SCR.x, SCR.y, SCR.w, SCR.h, 351, 2.6, 34);
    ctx.save(); K.beginClosed(ctx, hole); ctx.globalCompositeOperation = "destination-out"; ctx.fill(); ctx.restore();
    strokeWobbly(ctx, hole, { width: 4, seed: 352, amp: 1 });
    // control panel: dials + grille
    const px = SCR.x + SCR.w + 46, pw = TVW - px - 34;
    piece(ctx, wobbleRect(px, 70, pw, 370, 361, 2, 10), { seed: 361, tex: TEX.paper, tint: C.paper2, tintAlpha: 0.6, rim: 3, outlineWidth: 3, shadow: { dx: 3, dy: 4, blur: 3 } });
    [[px + pw / 2, 140, 44], [px + pw / 2, 250, 34]].forEach(function (d, i) {
      piece(ctx, circlePts(d[0], d[1], d[2], d[2], 30), { seed: 370 + i, tex: TEX.kraftDk, tint: i ? C.butter : "#c4483a", tintAlpha: 0.75, rim: 4, outlineWidth: 3.2 });
      ctx.strokeStyle = C.marker; ctx.lineWidth = 5; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(d[0], d[1]); ctx.lineTo(d[0] + d[2] * 0.6, d[1] - d[2] * 0.55); ctx.stroke();
      for (let k = 0; k < 8; k++) { const a = -2.6 + k * 0.32; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d[0] + Math.cos(a) * (d[2] + 8), d[1] + Math.sin(a) * (d[2] + 8)); ctx.lineTo(d[0] + Math.cos(a) * (d[2] + 15), d[1] + Math.sin(a) * (d[2] + 15)); ctx.stroke(); }
    });
    for (let i = 0; i < 6; i++) strokeWobbly(ctx, P([[px + 22, 320 + i * 18], [px + pw - 22, 320 + i * 18]]), { closed: false, width: 4, seed: 380 + i, thinBleed: true });
    // brass fasteners in the corners
    [[26, 46], [TVW - 26, 46], [26, TVH - 26], [TVW - 26, TVH - 26]].forEach(function (f, i) {
      ctx.fillStyle = "#b8902a"; ctx.beginPath(); ctx.arc(f[0], f[1], 9, 0, 6.28); ctx.fill();
      ctx.strokeStyle = C.marker; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.fillStyle = "#f4dc80"; ctx.beginPath(); ctx.arc(f[0] - 3, f[1] - 3, 3, 0, 6.28); ctx.fill();
    });
    // masking tape patches
    stickTape(ctx, 140, 30, -0.3, 2, 1);
    stickTape(ctx, TVW - 210, TVH - 14, 0.2, 4, 1);
    return { c: c, pad: pad, hole: hole };
  }

  function bakeStatic(seed) {
    const { c, ctx } = makeCanvas(SCR.w, SCR.h);
    const r = rng(seed);
    ctx.fillStyle = "#cfc8b8"; ctx.fillRect(0, 0, SCR.w, SCR.h);
    // torn paper confetti static: little grey scraps and marker scribbles
    for (let i = 0; i < 1400; i++) {
      const v = 40 + (r() * 200) | 0;
      ctx.fillStyle = "rgb(" + v + "," + (v - 4) + "," + (v - 12) + ")";
      const x = r() * SCR.w, y = r() * SCR.h, w = 3 + r() * 9, h = 2 + r() * 4;
      ctx.save(); ctx.translate(x, y); ctx.rotate((r() - 0.5) * 0.6); ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore();
    }
    ctx.strokeStyle = "rgba(20,16,12,0.5)"; ctx.lineWidth = 1.5;
    for (let i = 0; i < 26; i++) {
      const y = r() * SCR.h; ctx.beginPath(); ctx.moveTo(0, y);
      for (let x = 0; x < SCR.w; x += 30) ctx.lineTo(x, y + (r() - 0.5) * 6);
      ctx.stroke();
    }
    // a few coloured paper bits
    for (let i = 0; i < 60; i++) {
      ctx.fillStyle = ["#3a9aaa", "#e2c84a", "#c45e28"][i % 3];
      ctx.fillRect(r() * SCR.w, r() * SCR.h, 4 + r() * 5, 2 + r() * 2);
    }
    // two rolling bands
    ctx.fillStyle = "rgba(255,250,235,0.18)"; ctx.fillRect(0, r() * SCR.h, SCR.w, 26);
    ctx.fillStyle = "rgba(0,0,0,0.12)"; ctx.fillRect(0, r() * SCR.h, SCR.w, 18);
    return c;
  }

  // jagged tear line down the middle of the screen
  const TEAR = (function () {
    const r = rng(777), pts = [];
    for (let y = -10; y <= SCR.h + 10; y += 14) pts.push({ x: SCR.w / 2 + (r() - 0.5) * 42, y: y });
    return pts;
  })();

  function nextRoom(G) {
    const run = G.run;
    if (!run || !run.rooms) return null;
    return run.rooms[Math.min(run.rooms.length - 1, run.roomIndex + 1)] || run.rooms[run.roomIndex];
  }

  // Draws the TV prop at (x,y) scaled to width w. tear 0..1 opens the static.
  function tvProp(ctx, G, x, y, w, t, tear, lines) {
    const k = w / TVW;
    const sx = x + SCR.x * k, sy = y + SCR.y * k, sw = SCR.w * k, sh = SCR.h * k;
    const reduced = global.FX && FX.FX && FX.FX.reduced;
    ctx.save();
    // screen content: behind the tear is the next floor
    ctx.save();
    ctx.beginPath(); ctx.rect(sx, sy, sw, sh); ctx.clip();
    if (tear > 0) {
      ctx.save();
      ctx.translate(sx, sy); ctx.scale(sw / W, sh / H);
      CU.drawScene(ctx, G.time, nextRoom(G) || { name: "Next broadcast" }, true);
      ctx.restore();
    }
    const frame = STATIC[reduced ? 0 : ((G.time * 12) | 0) % STATIC.length];
    if (tear < 1) {
      const open = tear * sw * 0.55;
      for (let side = 0; side < 2; side++) {
        ctx.save();
        ctx.beginPath();
        if (side === 0) {
          ctx.moveTo(sx - 4, sy - 10);
          TEAR.forEach(function (p) { ctx.lineTo(sx + p.x * k - open, sy + p.y * k); });
          ctx.lineTo(sx - 4, sy + sh + 10);
        } else {
          ctx.moveTo(sx + sw + 4, sy - 10);
          TEAR.forEach(function (p) { ctx.lineTo(sx + p.x * k + open, sy + p.y * k); });
          ctx.lineTo(sx + sw + 4, sy + sh + 10);
        }
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(frame, sx + (side ? open : -open), sy, sw, sh);
        ctx.restore();
      }
      if (tear > 0) {
        // torn white paper fibre edges
        for (let side = -1; side <= 1; side += 2) {
          ctx.beginPath();
          TEAR.forEach(function (p, i) { const px = sx + p.x * k + side * open, py = sy + p.y * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); });
          ctx.strokeStyle = "#f6f0de"; ctx.lineWidth = 7 * k + 2; ctx.stroke();
          ctx.strokeStyle = "rgba(20,16,12,0.6)"; ctx.lineWidth = 1.6; ctx.stroke();
        }
      }
    }
    ctx.restore();
    // the cardboard body on top
    ctx.drawImage(TV.c, x - TV.pad * k, y - TV.pad * k, TV.c.width * k, TV.c.height * k);
    ctx.restore();
    return { sx: sx, sy: sy, sw: sw, sh: sh, k: k };
  }

  // ---------- signs, labels ----------
  function hangingSign(ctx, key, text, cx, y, opts) {
    opts = opts || {};
    const size = opts.size || 64;
    const tw = Math.ceil(measureHand(ctx, text, size, "marker"));
    const w = tw + (opts.padX || 70), h = Math.round(size * 1.5);
    const x = Math.round(cx - w / 2);
    cachedDraw(ctx, "sign:" + key + text + size, x, y - 70, w, h + 70, 40, function (c2) {
      // twine
      [[x + 34, x + 50], [x + w - 34, x + w - 50]].forEach(function (s, i) {
        strokeWobbly(c2, P([[s[0], y - 70], [s[1], y + 10]]), { closed: false, width: 3, color: "#8a6a3a", seed: 50 + i, thinBleed: true });
      });
      c2.save(); c2.translate(cx, y + h / 2); c2.rotate(opts.tilt || -0.02);
      piece(c2, wobbleRect(-w / 2, -h / 2, w, h, hashStr(text) + 3, 3, 12), {
        seed: hashStr(text) + 3, tex: opts.tex || TEX.kraft, tint: opts.tint || C.kraftLt, tintAlpha: 0.5,
        rim: 7, outlineWidth: 4.2, shadow: { dx: 6, dy: 10, blur: 8, color: "rgba(0,0,0,0.55)" },
        hatch: { density: 11, cross: false, color: "rgba(40,20,8,0.16)" }
      });
      [[-w / 2 + 34, -h / 2 + 16], [w / 2 - 34, -h / 2 + 16]].forEach(function (f) {
        c2.fillStyle = "#b8902a"; c2.beginPath(); c2.arc(f[0] + (f[0] < 0 ? 16 : -16), f[1] - 4, 6, 0, 6.28); c2.fill();
        c2.strokeStyle = C.marker; c2.lineWidth = 2; c2.stroke();
      });
      if (opts.stroke) {
        handText(c2, text, 0, 2, { size: size, font: "marker", color: opts.stroke, align: "center", baseline: "middle", wobble: true, seed: hashStr(text), ink: false, stroke: opts.stroke, strokeWidth: size * 0.16 });
      }
      handText(c2, text, 0, 0, { size: size, font: "marker", color: opts.color || C.ink, align: "center", baseline: "middle", wobble: true, seed: hashStr(text), shadow: !opts.stroke });
      c2.restore();
    });
    return { x: x, y: y, w: w, h: h };
  }

  function paperLabel(ctx, key, text, cx, y, size, opts) {
    opts = opts || {};
    const tw = Math.ceil(measureHand(ctx, text, size, opts.font || "gloria"));
    const w = tw + 40, h = Math.round(size * 1.9);
    const x = Math.round(cx - w / 2);
    cachedDraw(ctx, "plabel:" + key + text + size, x, y, w, h, 24, function (c2) {
      K.paperPanelRaw(c2, x, y, w, h, { seed: hashStr(text) + 1, rim: 3, tape: !!opts.tape, tapeScale: 0.5, amp: 1.6, outlineWidth: 2.4, tilt: opts.tilt || 0.006, tint: opts.tint });
      handText(c2, text, cx, y + h / 2 - size * 0.08, { size: size, font: opts.font || "gloria", color: opts.color || C.ink, align: "center", baseline: "middle" });
    });
    return { x: x, y: y, w: w, h: h };
  }

  function craftButton(ctx, helpers, G, id, label, cx, y, w, h, fn) {
    const x = Math.round(cx - w / 2);
    const hv = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
    CU.drawButton(ctx, x, y, w, h, label, hv, true, 3);
    helpers.hit(id, x, y, w, h, fn);
    helpers.record("texts", id + "-label", x + 12, y + 8, w - 24, h - 16);
  }

  // ---------- screens ----------
  function drawTitle(ctx, G, helpers) {
    CU.drawScene(ctx, G.time, { name: "Title" }, global.FX && FX.FX.reduced);
    ctx.fillStyle = "rgba(8,6,4,0.35)"; ctx.fillRect(0, 0, W, H);
    helpers.hit("title", 0, 0, W, H, function () { G.screen = "HERO_SELECT"; });
    const sway = (global.FX && FX.FX.reduced) ? 0 : Math.sin(G.time * 1.1) * 0.012;
    ctx.save(); ctx.translate(640, 40); ctx.rotate(sway); ctx.translate(-640, -40);
    const s1 = hangingSign(ctx, "t1", "SKULLZ", 640, 92, { size: 104, tex: TEX.yellowCard, tint: C.butter, color: C.ink, tilt: -0.025, padX: 110 });
    ctx.restore();
    helpers.record("texts", "title-logo", s1.x + 30, s1.y + 10, s1.w - 60, s1.h - 20);
    const s2 = hangingSign(ctx, "t2", "CRUMB DUNGEON", 640, 290, { size: 46, tex: TEX.kraft, tint: C.kraftLt, tilt: 0.018 });
    helpers.record("texts", "title-sub", s2.x + 20, s2.y + 8, s2.w - 40, s2.h - 16);
    const s3 = paperLabel(ctx, "t3", "a cardboard puzzle roguelike for SkulRz", 640, 398, 20, { tape: true });
    helpers.record("texts", "title-tag", s3.x, s3.y, s3.w, s3.h);
    craftButton(ctx, helpers, G, "enter", "ENTER THE BROADCAST", 640, 490, 360, 62, function () { G.screen = "HERO_SELECT"; });
    // hero standees in the corners
    const hs = (G.pack && G.pack.heroes) || [];
    [[hs[0], 70, 430], [hs[2] || hs[1] || hs[0], 1030, 430]].forEach(function (e, i) {
      const hero = e[0]; if (!hero) return;
      const img = G.portraits && G.portraits[hero.id];
      CU.drawPortraitStandee(ctx, img || null, e[1], e[2], 180, 180, G.time + i, true, "");
      const b = CU.standeeBounds(e[1], e[2], 180, 180, {});
      helpers.record("sprites", "title-hero-" + i, b.x, b.y, b.w, b.h);
    });
    const s4 = paperLabel(ctx, "t4", "FREE TO PLAY  -  HOLDERS UNLOCK COSMETICS ONLY", 640, 626, 15, { font: "marker" });
    helpers.record("texts", "title-ftp", s4.x, s4.y, s4.w, s4.h);
  }

  function wrapLines(ctx, text, maxW, size, font) {
    const words = String(text || "").split(/\s+/), out = [];
    let line = "";
    words.forEach(function (w) {
      const t = line ? line + " " + w : w;
      if (measureHand(ctx, t, size, font) > maxW && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line);
    return out;
  }

  function costText(cost) {
    if (!cost) return "";
    return Object.keys(cost).map(function (k) { return cost[k] + " " + k; }).join(" + ");
  }

  function drawLoot(ctx, G, helpers) {
    const run = G.run;
    const room = run && run.rooms ? run.rooms[run.roomIndex] : null;
    CU.drawScene(ctx, G.time, room, true);
    ctx.fillStyle = "rgba(8,6,4,0.62)"; ctx.fillRect(0, 0, W, H);
    const s = hangingSign(ctx, "loot", "SALVAGED FROM THE STATIC", 640, 64, { size: 40, tex: TEX.yellowCard, tint: C.butter });
    helpers.record("texts", "loot-title", s.x + 20, s.y + 6, s.w - 40, s.h - 12);
    const pl = paperLabel(ctx, "lootpick", "pick one to keep", 640, 148, 18, {});
    helpers.record("texts", "loot-pick", pl.x, pl.y, pl.w, pl.h);
    (G.loot || []).forEach(function (o, i) {
      const x = 170 + i * 330, y = 214, w = 290, h = 380;
      const hv = G.mouse && G.mouse.x >= x && G.mouse.x <= x + w && G.mouse.y >= y && G.mouse.y <= y + h;
      const lift = hv ? -8 : 0;
      const key = "lootcard:" + o.def.id + ":" + i;
      ctx.save(); ctx.translate(0, lift);
      cachedDraw(ctx, key, x, y, w, h, 40, function (c2) {
        K.paperPanelRaw(c2, x, y, w, h, { seed: 900 + i * 7, rim: 6, tape: true, tapeScale: 0.7, tilt: [-0.02, 0.008, 0.022][i], corner: 12, outlineWidth: 3.2 });
        c2.save(); c2.translate(x + w / 2, y + h / 2); c2.rotate([-0.02, 0.008, 0.022][i]); c2.translate(-x - w / 2, -y - h / 2);
        c2.drawImage(craftIcon(o.def.id), x + w / 2 - 52, y + 24, 104, 104);
        handText(c2, o.kind === "spell" ? "SPELL" : "ITEM", x + 22, y + 140, { size: 14, font: "marker", color: o.kind === "spell" ? C.sparkDk : C.emberDk });
        handText(c2, o.def.name, x + 22, y + 160, { size: 26, font: "marker", color: C.ink });
        const lines = wrapLines(c2, o.def.desc, w - 44, 15, "gloria").slice(0, 6);
        lines.forEach(function (ln, j) { handText(c2, ln, x + 22, y + 204 + j * 24, { size: 15, font: "gloria", color: C.inkSoft }); });
        const foot = o.kind === "spell" ? "COST  " + costText(o.def.cost) : "CHARGES  " + (o.def.charges || 1);
        handText(c2, foot, x + 22, y + h - 38, { size: 15, font: "marker", color: C.kraftDeep });
        c2.restore();
      });
      if (hv) { strokeWobbly(ctx, wobbleRect(x - 6, y - 6, w + 12, h + 12, 950 + i, 2, 14), { width: 4, color: C.gold, seed: 951 + i, amp: 1.2 }); }
      ctx.restore();
      helpers.record("texts", "loot-card-" + i, x + 16, y + 136 + lift, w - 32, h - 150);
      helpers.hit("loot" + i, x, y, w, h, function () { helpers.pickLoot(i); });
    });
  }

  function drawTransition(ctx, G, helpers) {
    const tr = G.transition || { t: 0 };
    const t = tr.t || 0;
    ctx.fillStyle = C.stageDeep; ctx.fillRect(0, 0, W, H);
    CU.drawScene(ctx, G.time, { name: "Title" }, true);
    ctx.fillStyle = "rgba(8,6,4,0.55)"; ctx.fillRect(0, 0, W, H);
    // push in on the set as the static tears
    const zoom = 1 + Math.min(1, Math.max(0, (t - 1.3) / 0.8)) * 0.45;
    const tear = Math.max(0, Math.min(1, (t - 0.8) / 1.1));
    ctx.save();
    ctx.translate(W / 2, 330); ctx.scale(zoom, zoom); ctx.translate(-W / 2, -330);
    tvProp(ctx, G, 200, 70, 880, t, tear);
    ctx.restore();
    if (tear < 0.6) {
      const cap = tr.caption || "NO SIGNAL";
      const s = paperLabel(ctx, "trc", cap, 640, 622, 22, { font: "marker", tape: true });
      helpers.record("texts", "transition-caption", s.x, s.y, s.w, s.h);
      const s2 = hangingSign(ctx, "nosig", "NO SIGNAL", 560, 220, { size: 52, tex: TEX.paper, tint: C.paper, tilt: -0.04 });
      helpers.record("texts", "transition-nosignal", s2.x, s2.y, s2.w, s2.h);
    }
  }

  function drawEnd(ctx, G, helpers, kind) {
    const lost = kind === "death";
    CU.drawScene(ctx, G.time, { name: "Title" }, true);
    ctx.fillStyle = "rgba(8,6,4,0.5)"; ctx.fillRect(0, 0, W, H);
    const tv = tvProp(ctx, G, 250, 56, 780, G.time, lost ? 0 : 1);
    const s = hangingSign(ctx, kind, lost ? "SIGNAL LOST" : "HIVE DISCONNECTED", 560, 160, {
      size: lost ? 56 : 46, tex: lost ? TEX.paper : TEX.yellowCard, tint: lost ? C.paper : C.butter, tilt: lost ? -0.05 : 0.03
    });
    helpers.record("texts", kind + "-title", s.x + 20, s.y + 6, s.w - 40, s.h - 12);
    const sub = lost ? "the broadcast swallowed you" : "you walked out through the static";
    const pl = paperLabel(ctx, kind + "sub", sub, 560, 300, 20, { tape: true });
    helpers.record("texts", kind + "-sub", pl.x, pl.y, pl.w, pl.h);
    if (G.run && G.run.hero) {
      const h = G.run.hero;
      const line = (h.name || "SkulRz") + "  -  floor " + ((G.run.roomIndex || 0) + 1);
      const pl2 = paperLabel(ctx, kind + "run", line, 640, 556, 16, { font: "marker" });
      helpers.record("texts", kind + "-run", pl2.x, pl2.y, pl2.w, pl2.h);
    }
    craftButton(ctx, helpers, G, lost ? "restart" : "again", lost ? "REBUILD & RETRY" : "PLAY AGAIN", 640, 618, 340, 60, function () {
      G.run = null; G.screen = "HERO_SELECT";
    });
  }

  function screen(ctx, kind, G, helpers) {
    if (!baked) bakeExtras();
    if (kind === "title") return drawTitle(ctx, G, helpers);
    if (kind === "loot") return drawLoot(ctx, G, helpers);
    if (kind === "transition") return drawTransition(ctx, G, helpers);
    if (kind === "death" || kind === "victory") return drawEnd(ctx, G, helpers, kind);
  }

  // ---------- FX overrides ----------
  const TYPE_COL = { bone: C.bone, ember: "#e07830", jam: "#b0388e", spark: C.sparkLt, butter: C.butterLt, crumb: C.crumbLt, wild: C.wildLt };
  function easeOut(t) { return 1 - (1 - t) * (1 - t); }

  function fxDraw(ctx) {
    const F = global.FX && FX.FX; if (!F) return;
    if (!baked) bakeExtras();
    for (let i = 0; i < F.projectiles.length; i++) {
      const p = F.projectiles[i];
      const u = Math.min(1, p.t / p.dur);
      const x = p.x0 + (p.x1 - p.x0) * easeOut(u);
      const y = p.y0 + (p.y1 - p.y0) * easeOut(u) - Math.sin(u * Math.PI) * 40;
      const img = PROJ[p.type] || PROJ.wild;
      for (let k = 0; k < p.trail.length; k++) {
        const tr = p.trail[k], a = (k + 1) / p.trail.length;
        ctx.globalAlpha = a * 0.35;
        const s = 34 + a * 24;
        ctx.drawImage(img, tr.x - s / 2, tr.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      ctx.save(); ctx.translate(x, y); ctx.rotate((u + F.time * 3) * (p.type === "ember" ? 0.15 : 1));
      ctx.drawImage(img, -42, -42, 84, 84);
      ctx.restore();
    }
    if (F.reduced) return;
    for (let i = 0; i < F.particles.length; i++) {
      const p = F.particles[i];
      const a = 1 - p.life / p.max;
      ctx.globalAlpha = a;
      const sz = 8 + p.size * 2.2;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 9 + i);
      if (PROJ[p.kind] && i % 3 === 0) ctx.drawImage(PROJ[p.kind], -sz, -sz, sz * 2, sz * 2);
      else ctx.drawImage(scrapSheet(TYPE_COL[p.kind] || p.color || C.paper), (i % 4) * 24, 0, 24, 24, -sz / 2, -sz / 2, sz, sz);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function fxUlt(ctx, w, h) {
    const F = global.FX && FX.FX; if (!F || F.ult.life <= 0) return;
    if (!baked) bakeExtras();
    const u = F.ult.t / F.ult.life, type = F.ult.type || "wild";
    const col = TYPE_COL[type] || C.wildLt;
    const cx = 380, cy = 300;
    ctx.save();
    const flash = u < 0.25 ? (1 - u / 0.25) * 0.35 : 0;
    ctx.globalAlpha = flash; ctx.fillStyle = col; ctx.fillRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    if (!F.reduced) {
      const img = PROJ[type] || PROJ.wild;
      const r = 40 + easeOut(u) * 520;
      ctx.globalAlpha = Math.max(0, 1 - u * 1.1);
      for (let i = 0; i < 14; i++) {
        const a = i / 14 * Math.PI * 2 + u * 1.5;
        ctx.save(); ctx.translate(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.62); ctx.rotate(a + u * 4);
        ctx.drawImage(img, -36, -36, 72, 72); ctx.restore();
      }
      ctx.globalAlpha = 1;
    }
    // paper banner drops over the puzzle tray (never over characters)
    const drop = Math.min(1, u / 0.18), out = u > 0.8 ? (u - 0.8) / 0.2 : 0;
    ctx.globalAlpha = 1 - out;
    const by = 520 - (1 - drop) * 60;
    const label = String(type).toUpperCase();
    cachedDraw(ctx, "ultban:" + label, 216, 520, 300, 120, 30, function (c2) {
      K.paperPanelRaw(c2, 216, 520, 300, 120, { seed: 1301, rim: 6, tape: true, tapeScale: 0.7, tilt: -0.03, tex: TEX.yellowCard, tint: C.butter, cardboard: true });
      handText(c2, "ULTIMATE!", 366, 560, { size: 40, font: "marker", color: C.ink, align: "center", baseline: "middle", wobble: true, seed: 7, shadow: true });
      handText(c2, label, 366, 604, { size: 22, font: "marker", color: C.kraftDeep, align: "center", baseline: "middle" });
    });
    ctx.restore();
    void by;
  }

  // ---------- icons ----------
  function craftIcon(id) {
    if (!ICONS[id]) ICONS[id] = (CU.CACHE && CU.CACHE.tiles && CU.CACHE.tiles[id]) || bakeIcon(id);
    return ICONS[id];
  }
  function drawIcon(ctx, id, x, y, size) {
    const img = craftIcon(id);
    ctx.save(); ctx.imageSmoothingEnabled = true;
    ctx.drawImage(img, x - size * 0.06, y - size * 0.06, size * 1.12, size * 1.12);
    ctx.restore();
  }

  function bakeExtras() {
    if (baked) return;
    baked = true;
    ["oven_mitt", "popup_spring", "rusty_coil", "bread_tie", "golden_toast", "flash_toast", "bone_rattle", "grave_shuffle", "ice_shard"].forEach(craftIcon);
    ["bone", "ember", "jam", "spark", "butter", "crumb", "wild"].forEach(function (t) { PROJ[t] = bakeProj(t); });
    TV = bakeTV();
    for (let i = 0; i < 6; i++) STATIC.push(bakeStatic(4000 + i * 31));
  }

  const oReady = CU.ready, oInstall = CU.install;
  CU.ready = async function () {
    const r = await oReady.apply(CU, arguments);
    bakeExtras();
    return r;
  };
  CU.install = function () {
    oInstall.apply(CU, arguments);
    if (global.SPR) SPR.drawIcon = drawIcon;
    if (global.FX) { FX.draw = fxDraw; FX.drawUlt = fxUlt; }
  };
  CU.drawCraftScreen = screen;
  CU.craftIcon = craftIcon;
  CU.icons = ICONS;
  CU.tvProp = tvProp;
})(typeof window !== "undefined" ? window : this);
