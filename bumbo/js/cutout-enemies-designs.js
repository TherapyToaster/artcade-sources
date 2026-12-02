/**
 * Enemy designs for the cutout look. Original characters only.
 */
(function (global) {
  "use strict";
  const E = global.__CUTOUT_ENEMIES;
  const K = global.__CUTOUT_KIT;
  if (!E || !K) return;
  const L = E.lib, C = K.C, TEX = K.TEX;
  const P = L.P, bez = L.bez, ribbon = L.ribbon, jag = L.jag, rot = L.rot, shift = L.shift, scalePts = L.scalePts;
  const part = L.part, fastener = L.fastener, glowEye = L.glowEye, maw = L.maw, zap = L.zap, joint = L.joint;
  const hexA = L.hexA;
  const blob = K.blob, wobbleEllipse = K.wobbleEllipse, wobblePoints = K.wobblePoints, wobbleRect = K.wobbleRect;
  const strokeWobbly = K.strokeWobbly, scribbleHatch = K.scribbleHatch, beginClosed = K.beginClosed, rng = K.rng;
  const handText = K.handText, boundsOf = K.boundsOf, piece = K.piece;

  function claws(ctx, x, y, ang, n, len, seed, col) {
    const r = rng(seed);
    for (let i = 0; i < n; i++) {
      const a = ang + (i - (n - 1) / 2) * 0.32;
      const l = len * (0.8 + r() * 0.4);
      const bx = x + Math.cos(a + 1.57) * (i - (n - 1) / 2) * 5, by = y + Math.sin(a + 1.57) * (i - (n - 1) / 2) * 5;
      const spine = bez([bx, by], [bx + Math.cos(a) * l * 0.5, by + Math.sin(a) * l * 0.5],
        [bx + Math.cos(a + 0.35) * l * 0.85, by + Math.sin(a + 0.35) * l * 0.85],
        [bx + Math.cos(a + 0.6) * l, by + Math.sin(a + 0.6) * l], 6);
      part(ctx, ribbon(spine, 11, 1, { point: 4 }), { seed: seed + i * 3, tex: TEX.paper, tint: col || C.bone, tintAlpha: 0.5, rim: 0, ow: 3, shadow: false, thick: false, hatch: false, dark: 0.6 });
    }
  }

  function ember(ctx, pts, col, w) {
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = hexA(col, 0.4); ctx.lineWidth = (w || 2.5) * 3.2;
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = col; ctx.lineWidth = w || 2.5;
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.strokeStyle = "#fff0c0"; ctx.lineWidth = (w || 2.5) * 0.35;
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.restore();
  }
  function crack(seed, x, y, len, ang) {
    const r = rng(seed); const pts = [{ x: x, y: y }];
    let a = ang;
    for (let i = 0; i < 4; i++) { a += (r() - 0.5) * 1.1; const l = len / 4; const q = pts[pts.length - 1]; pts.push({ x: q.x + Math.cos(a) * l, y: q.y + Math.sin(a) * l }); }
    return pts;
  }

  // ======================= CRUST GREMLIN =======================
  const BURNT = "#81512a", TOAST = "#c48a4c", CRUMB = "#edc68a", EMBER = "#ff8a1e";
  E.SPEC.crust_gremlin = {
    w: 340, h: 350, fy: 320, frontH: 186, inset: [0.06, 0.02, 0.06, 0.0], backlight: "rgba(255,190,110,0.95)",
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 130, 901);
      const bob = p.s * 2.5;
      const lean = p.atk ? -0.2 : (p.hit ? 0.0 : -0.09);
      ctx.save();
      ctx.translate(cx, fy); ctx.rotate(lean); ctx.translate(-cx, -fy + bob + 20);
      fy -= 20;

      // legs
      [[-30, 222, -58, 254, -46, fy - 8, 911], [30, 224, 56, 252, 50, fy - 8, 915]].forEach(function (lg, i) {
        const a = (i ? -1 : 1) * p.c * 0.04;
        joint(ctx, cx + lg[0], lg[1], a, function () {
          part(ctx, ribbon(bez([cx + lg[0], lg[1]], [cx + lg[2], lg[3] - 18], [cx + lg[2], lg[3]], [cx + lg[4], lg[5]], 8), 30, 16),
            { seed: lg[6], tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.7, rim: 3, shadow: false });
          claws(ctx, cx + lg[4] + (i ? 6 : -6), lg[5] - 4, i ? 0.05 : Math.PI - 0.05, 3, 26, lg[6] + 2, "#e8dcc0");
          fastener(ctx, cx + lg[2] * 0.9, lg[3] - 6, 4.5);
        });
      });

      // toast-shard spikes along the back
      [[-58, 140, -2.2, 64, 24], [-30, 112, -1.85, 86, 28], [6, 104, -1.45, 92, 30], [40, 112, -1.05, 74, 26], [66, 140, -0.6, 58, 22], [78, 178, -0.2, 40, 18]]
        .forEach(function (s, i) {
          const bx = cx + s[0], by = s[1], a = s[2] + (p.atk ? -0.06 : 0) + (i % 2 ? p.s : -p.s) * 0.03, l = s[3], w = s[4];
          const nx = Math.cos(a + 1.57) * w / 2, ny = Math.sin(a + 1.57) * w / 2;
          const tip = { x: bx + Math.cos(a) * l, y: by + Math.sin(a) * l };
          const notch = { x: bx + Math.cos(a + 0.12) * l * 0.55 + nx * 0.7, y: by + Math.sin(a + 0.12) * l * 0.55 + ny * 0.7 };
          const sh2 = [{ x: bx - nx, y: by - ny }, { x: tip.x, y: tip.y }, notch, { x: bx + Math.cos(a) * l * 0.35 + nx * 1.1, y: by + Math.sin(a) * l * 0.35 + ny * 1.1 }, { x: bx + nx, y: by + ny }];
          part(ctx, sh2, { seed: 941 + i * 5, tex: TEX.kraftDk, tint: i % 2 ? "#2a1606" : BURNT, tintAlpha: 0.75, rim: 3, rimTint: "#e8c48a", shadow: { dx: 3, dy: 5, blur: 4 },
            paint: function (c2) {
              c2.fillStyle = hexA(TOAST, 0.85);
              beginClosed(c2, [{ x: bx, y: by }, { x: tip.x, y: tip.y }, { x: bx + nx * 0.9, y: by + ny * 0.9 }]); c2.fill();
            } });
        });

      // burnt toast body
      let body = P([[cx - 44, 248], [cx - 54, 208], [cx - 84, 172], [cx - 96, 134], [cx - 62, 104], [cx + 6, 94], [cx + 62, 104], [cx + 96, 130], [cx + 92, 168], [cx + 60, 206], [cx + 46, 246], [cx + 10, 256], [cx - 24, 256]]);
      body = jag(wobblePoints(body, 951, 2, true), 952, 11, 4, function (m, n) { return n.y < 0.25; });
      part(ctx, body, { seed: 951, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.72, rim: 5, rimTint: "#f0d49a", shadow: { dx: 6, dy: 9, blur: 6, color: "rgba(0,0,0,0.6)" } });
      const crumb = wobblePoints(scalePts(P([[cx - 44, 248], [cx - 54, 208], [cx - 84, 172], [cx - 96, 134], [cx - 62, 104], [cx + 6, 94], [cx + 62, 104], [cx + 96, 130], [cx + 92, 168], [cx + 60, 206], [cx + 46, 246], [cx + 10, 256], [cx - 24, 256]]), cx, 182, 0.78, 0.8), 955, 2.4, true);
      part(ctx, crumb, { seed: 955, tex: TEX.kraft, tint: CRUMB, tintAlpha: 0.75, rim: 0, ow: 3.2, shadow: false, thick: false, dark: 1.2,
        hatch: { density: 7, cross: true, color: "rgba(80,40,10,0.3)" },
        paint: function (c2) {
          const r = rng(956);
          for (let i = 0; i < 16; i++) {
            const x = cx - 50 + r() * 100, y = 128 + r() * 110;
            c2.fillStyle = "rgba(60,30,8,0.55)";
            c2.beginPath(); c2.ellipse(x, y, 2 + r() * 4, 1.5 + r() * 3, r() * 3, 0, Math.PI * 2); c2.fill();
          }
          // scorch blotches
          c2.fillStyle = "rgba(30,14,4,0.5)";
          [[cx + 30, 150, 22], [cx - 40, 220, 18], [cx + 40, 226, 14]].forEach(function (b) { beginClosed(c2, K.blob(b[0], b[1], b[2], b[2] * 0.7, b[0], 10, 2)); c2.fill(); });
        } });
      ember(ctx, crack(961, cx + 22, 150, 60, 1.3), EMBER, 2.6);
      ember(ctx, crack(962, cx - 30, 200, 44, 0.3), EMBER, 2.2);
      ember(ctx, crack(963, cx + 50, 200, 30, 2.2), EMBER, 2);

      // horns
      part(ctx, ribbon(bez([cx - 62, 100], [cx - 80, 80], [cx - 104, 64], [cx - 110, 30], 8), 24, 2, { point: 4 }),
        { seed: 971, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.8, rim: 3, rimTint: "#e8c48a" });
      part(ctx, ribbon(bez([cx + 14, 86], [cx + 30, 66], [cx + 34, 44], [cx + 54, 26], 8), 20, 2, { point: 4 }),
        { seed: 973, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.8, rim: 3, rimTint: "#e8c48a" });

      // head: heavy wedge, jutting forward-left
      const headA = p.atk ? -0.12 : (p.hit ? 0.12 : p.s * 0.03);
      joint(ctx, cx - 10, 150, headA, function () {
        let head = P([[cx - 92, 116], [cx - 74, 86], [cx - 40, 72], [cx + 2, 72], [cx + 36, 86], [cx + 46, 114], [cx + 36, 150], [cx + 6, 176], [cx - 40, 178], [cx - 80, 160], [cx - 98, 138]]);
        head = jag(wobblePoints(head, 981, 1.8, true), 982, 8, 5, function (m, n) { return n.y < -0.3; });
        part(ctx, head, { seed: 981, tex: TEX.kraftDk, tint: "#4a280e", tintAlpha: 0.7, rim: 4, rimTint: "#a87444",
          paint: function (c2) {
            // toasted cheek patches
            c2.fillStyle = hexA(TOAST, 0.55);
            beginClosed(c2, K.blob(cx - 70, 150, 16, 10, 983, 10, 1.5)); c2.fill();
            beginClosed(c2, K.blob(cx + 24, 140, 14, 10, 984, 10, 1.5)); c2.fill();
          } });
        // brow plate
        const brow = jag(P([[cx - 90, 108], [cx - 50, 90], [cx - 24, 102], [cx + 6, 86], [cx + 42, 96], [cx + 40, 108], [cx + 4, 104], [cx - 24, 116], [cx - 52, 106], [cx - 84, 120]]), 985, 6, 2, function (m, n) { return n.y < -0.2; });
        part(ctx, brow, { seed: 985, tex: TEX.kraftDk, tint: "#2a1406", tintAlpha: 0.8, rim: 2, ow: 4, shadow: { dx: 2, dy: 4, blur: 3 } });
        glowEye(ctx, cx - 50, 122, 10, EMBER, -1, { squint: p.hit, brow: false });
        glowEye(ctx, cx + 2, 118, 12, EMBER, 1, { squint: p.hit, brow: false });
        // nostrils
        ctx.fillStyle = "#120804";
        ctx.beginPath(); ctx.ellipse(cx - 30, 136, 3, 5, 0.4, 0, 7); ctx.fill();
        ctx.beginPath(); ctx.ellipse(cx - 18, 135, 3, 5, -0.3, 0, 7); ctx.fill();
        const open = p.atk ? 18 : (p.hit ? 12 : 4 + p.s * 2);
        const mouth = P([[cx - 76, 146], [cx - 46, 142], [cx - 16, 146], [cx + 18, 140], [cx + 34, 148], [cx + 22, 158 + open * 0.5], [cx - 6, 162 + open], [cx - 40, 164 + open], [cx - 66, 156 + open * 0.4]]);
        maw(ctx, mouth, { seed: 987, glow: EMBER, teeth: "#e8d8b0", toothLen: 11 });
      }, 0);

      // rear arm with bread knife (gremlin's left = viewer right)
      const sh = { x: cx + 50, y: 146 };
      const armA = p.atk ? -0.75 : (p.hit ? 0.3 : (-0.04 + p.s * 0.06));
      joint(ctx, sh.x, sh.y, armA, function () {
        const elbow = { x: sh.x + 44, y: sh.y - 26 };
        const fist = { x: sh.x + 40, y: sh.y - 70 };
        joint(ctx, elbow.x, elbow.y, p.c * 0.05, function () {
          // knife: wooden handle + serrated blade pointing up-left over the head
          const hx = fist.x, hy = fist.y;
          const bladeA = -2.6;
          ctx.save(); ctx.translate(hx, hy); ctx.rotate(bladeA);
          const blade = [];
          blade.push({ x: 10, y: -12 });
          blade.push({ x: 122, y: -14 }); blade.push({ x: 146, y: -6 }); blade.push({ x: 152, y: 4 });
          for (let i = 0; i <= 12; i++) { const x = 146 - i * 11; blade.push({ x: x, y: 16 }); blade.push({ x: x - 5.5, y: 8 }); }
          blade.push({ x: 10, y: 14 });
          part(ctx, blade, { seed: 931, tex: TEX.paper, tint: "#c8ccd0", tintAlpha: 0.7, rim: 2, ow: 4.6, rimTint: "#e8ecef",
            hatch: { density: 6, cross: false, angle: 0, color: "rgba(60,70,80,0.3)" },
            paint: function (c2) {
              c2.strokeStyle = "rgba(255,255,255,0.9)"; c2.lineWidth = 3;
              c2.beginPath(); c2.moveTo(18, -6); c2.lineTo(124, -8); c2.stroke();
              c2.strokeStyle = "rgba(40,30,20,0.45)"; c2.lineWidth = 2;
              c2.beginPath(); c2.moveTo(60, 2); c2.lineTo(100, 4); c2.stroke();
            } });
          part(ctx, wobbleRect(-34, -9, 48, 18, 933, 1.2, 6), { seed: 933, tex: TEX.wood, tint: "#5a3418", tintAlpha: 0.6, rim: 2, ow: 4.2 });
          fastener(ctx, -20, 0, 3.6); fastener(ctx, 2, 0, 3.6);
          ctx.restore();
          part(ctx, ribbon(bez([elbow.x, elbow.y], [elbow.x + 4, elbow.y - 20], [fist.x + 6, fist.y + 24], [fist.x, fist.y], 6), 28, 20),
            { seed: 925, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.7, rim: 3, shadow: false });
          // knuckle fist
          part(ctx, K.blob(fist.x, fist.y, 18, 15, 927, 10, 1.4), { seed: 927, tex: TEX.kraftDk, tint: "#5a3214", tintAlpha: 0.7, rim: 2, shadow: false, ow: 4.4 });
        });
        part(ctx, ribbon(bez([sh.x, sh.y], [sh.x + 16, sh.y - 4], [elbow.x - 6, elbow.y + 14], [elbow.x, elbow.y], 6), 34, 28),
          { seed: 921, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.7, rim: 3, shadow: { dx: 3, dy: 4, blur: 3 } });
      }, 6);

      // front arm with raised claws (viewer left)
      const fsh = { x: cx - 64, y: 172 };
      const fA = p.atk ? 0.75 : (p.hit ? 0.5 : p.c * 0.08);
      joint(ctx, fsh.x, fsh.y, fA, function () {
        const el = { x: fsh.x - 44, y: fsh.y + 16 };
        part(ctx, ribbon(bez([fsh.x, fsh.y], [fsh.x - 14, fsh.y + 6], [el.x + 8, el.y - 10], [el.x, el.y], 6), 34, 26), { seed: 991, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.7, rim: 3 });
        joint(ctx, el.x, el.y, -0.3 + p.s * 0.06, function () {
          const hand = { x: el.x - 30, y: el.y - 30 };
          part(ctx, ribbon(bez([el.x, el.y], [el.x - 8, el.y - 10], [hand.x + 6, hand.y + 10], [hand.x, hand.y], 6), 26, 20), { seed: 993, tex: TEX.kraftDk, tint: BURNT, tintAlpha: 0.7, rim: 3 });
          part(ctx, K.blob(hand.x, hand.y, 15, 13, 994, 10, 1.4), { seed: 994, tex: TEX.kraftDk, tint: "#5a3214", tintAlpha: 0.7, rim: 2, shadow: false, ow: 4.4 });
          claws(ctx, hand.x - 6, hand.y - 6, -2.3, 4, 40, 995, "#efe4c8");
        }, 5);
      }, 6);
      ctx.restore();
    }
  };

  // ======================= BUTTER SLIME =======================
  const BUT = "#f2cc40", BUTLT = "#f7e07a", BUTDK = "#a8801c", TOXIC = "#b8ff2a";
  E.SPEC.butter_slime = {
    w: 360, h: 330, fy: 300, frontH: 176, inset: [0.05, 0.04, 0.05, 0.0],
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 150, 1101);
      const sq = p.atk ? 1.08 : (p.hit ? 0.92 : 1 + p.s * 0.025);   // squash/stretch
      const top = fy - 18;
      ctx.save();
      ctx.translate(cx, top); ctx.scale(2 - sq, sq); ctx.translate(-cx, -top);
      // melt puddle
      const pud = K.blob(cx, top + 2, 150, 20, 1103, 22, 3);
      part(ctx, jag(pud, 1104, 8, 3, function (m, n) { return Math.abs(n.x) > 0.6; }), { seed: 1103, tex: TEX.yellowCard, tint: BUTDK, tintAlpha: 0.6, rim: 3, rimTint: "#f0dc90", shadow: { dx: 3, dy: 4, blur: 4 }, dark: 0.5 });

      // tendrils (raised, dripping) — pinned at the base with fasteners
      function tendril(seed, base, c1, c2, tipP, w0, ang) {
        joint(ctx, base[0], base[1], ang, function () {
          const sp = bez(base, c1, c2, tipP, 14);
          const rb = ribbon(sp, w0, 9, { lumps: 3, lumpPh: seed });
          part(ctx, rb, { seed: seed, tex: TEX.yellowCard, tint: BUT, tintAlpha: 0.75, rim: 3, rimTint: "#fff0b0" });
          // hooked drip tip
          const t = sp[sp.length - 1];
          part(ctx, ribbon(bez([t.x, t.y], [t.x + 4, t.y + 10], [t.x - 2, t.y + 18], [t.x + 2, t.y + 28], 5), 10, 4), { seed: seed + 5, tex: TEX.yellowCard, tint: BUT, tintAlpha: 0.75, rim: 0, ow: 3.4, shadow: false, thick: false });
        }, 5.5);
      }
      const ta = p.atk ? -0.35 : (p.hit ? 0.25 : p.s * 0.07);
      tendril(1121, [cx + 76, 176], [cx + 136, 150], [cx + 160, 96], [cx + 128, 40], 50, -ta);
      // melting peaks behind the dome
      [[cx - 52, 92, cx - 70, 40, cx - 40, 20, 1171], [cx + 4, 80, cx + 20, 36, cx + 46, 30, 1175], [cx + 50, 96, cx + 74, 70, cx + 92, 70, 1179]].forEach(function (pk) {
        part(ctx, ribbon(bez([pk[0], pk[1] + 20], [pk[0], pk[1] - 10], [pk[2], pk[3] + 10], [pk[4], pk[5]], 8), 40, 2, { point: 6 }),
          { seed: pk[6], tex: TEX.yellowCard, tint: BUT, tintAlpha: 0.75, rim: 3, rimTint: "#fff0b0" });
      });

      // melting body with drip fingers
      const r = rng(1131);
      const outline = [];
      const dome = bez([cx - 112, top - 14], [cx - 130, 130], [cx - 60, 64], [cx - 10, 70], 14)
        .concat(bez([cx - 10, 70], [cx + 60, 74], [cx + 134, 130], [cx + 118, top - 14], 14).slice(1));
      dome.forEach(function (q) { outline.push(q); });
      // bottom edge with drips hanging into the puddle
      const n = 9;
      for (let i = 1; i < n; i++) {
        const x = cx + 108 - (212 * i) / n;
        const len = 10 + r() * 22;
        outline.push({ x: x + 8, y: top - 14 });
        outline.push({ x: x + 5, y: top - 14 + len });
        outline.push({ x: x, y: top - 10 + len + 4 });
        outline.push({ x: x - 5, y: top - 14 + len });
        outline.push({ x: x - 8, y: top - 14 });
      }
      const bodyPts = jag(wobblePoints(outline, 1132, 2.4, true), 1133, 9, 6, function (m, nn) { return nn.y < -0.5 && m.y < 110; });
      part(ctx, bodyPts, { seed: 1131, tex: TEX.yellowCard, tint: BUT, tintAlpha: 0.72, rim: 5, rimTint: "#fff2b8", shadow: { dx: 6, dy: 9, blur: 6, color: "rgba(0,0,0,0.6)" },
        hatch: { density: 9, cross: false, color: "rgba(120,80,0,0.25)" },
        paint: function (c2) {
          // gloss streaks
          c2.strokeStyle = "rgba(255,255,245,0.9)"; c2.lineCap = "round";
          c2.lineWidth = 7; c2.beginPath(); c2.moveTo(cx - 74, 120); c2.quadraticCurveTo(cx - 60, 90, cx - 30, 80); c2.stroke();
          c2.lineWidth = 4; c2.beginPath(); c2.moveTo(cx - 84, 146); c2.lineTo(cx - 80, 136); c2.stroke();
          c2.lineWidth = 5; c2.beginPath(); c2.moveTo(cx + 40, 80); c2.quadraticCurveTo(cx + 64, 88, cx + 78, 108); c2.stroke();
          // curdled lumps
          c2.fillStyle = hexA(BUTDK, 0.45);
          for (let i = 0; i < 9; i++) { beginClosed(c2, K.blob(cx - 80 + r() * 160, 110 + r() * 120, 5 + r() * 7, 4 + r() * 5, 1140 + i, 8, 1)); c2.fill(); }
        } });

      // torn BUTTER wrapper tag pinned on the upper right
      ctx.save();
      ctx.translate(cx + 58, 92); ctx.rotate(0.32 + p.s * 0.03);
      const tag = K.tearOffset(P([[-34, -16], [36, -18], [40, 18], [-30, 20]]), 1151, 0, 5);
      part(ctx, tag, { seed: 1151, tex: TEX.paper, tint: "#f4ecd4", tintAlpha: 0.5, rim: 0, ow: 3.4, thick: false, shadow: { dx: 3, dy: 4, blur: 3 }, dark: 0.5,
        paint: function (c2) {
          c2.fillStyle = "#2c4a8a"; c2.fillRect(-40, -18, 84, 7); c2.fillRect(-40, 12, 84, 8);
          handText(c2, "BUTTER", 2, 0, { size: 15, font: "marker", color: C.ink, align: "center", baseline: "middle" });
        } });
      // peeled corner
      const fold = P([[30, -18], [40, -18], [40, -6]]);
      ctx.fillStyle = "#cfc2a0"; beginClosed(ctx, fold); ctx.fill(); ctx.strokeStyle = C.marker; ctx.lineWidth = 2; ctx.stroke();
      fastener(ctx, -26, -9, 4.5);
      ctx.restore();

      // three asymmetric toxic eyes
      glowEye(ctx, cx - 46, 120, 14, TOXIC, -1, { squint: p.hit, brow: true });
      glowEye(ctx, cx + 14, 112, 10, TOXIC, 1, { squint: p.hit, brow: true });
      glowEye(ctx, cx - 14, 84, 7, TOXIC, 1, { squint: p.hit, brow: false, halo: 2.6 });

      // gaping maw with butter strands
      const open = p.atk ? 30 : (p.hit ? 16 : 6 + p.s * 4);
      const m = P([[cx - 92, 162], [cx - 56, 142], [cx - 14, 154], [cx + 30, 138], [cx + 74, 150], [cx + 92, 170], [cx + 62, 196 + open * 0.7], [cx + 14, 216 + open], [cx - 34, 206 + open], [cx - 76, 188 + open * 0.6]]);
      maw(ctx, m, { seed: 1161, glow: "#ff9a20", teeth: "#fbf2cc", toothLen: 16 });
      ctx.save();
      ctx.strokeStyle = C.marker; ctx.lineCap = "round";
      [[cx - 50, 150, cx - 20, 208, 0.9], [cx + 34, 144, cx + 52, 200, 0.7], [cx - 6, 154, cx - 10, 186, 0.5]].forEach(function (st, i) {
        const y1 = st[3] + open * st[4];
        [[7, C.marker], [3.4, BUTLT]].forEach(function (ln) {
          ctx.lineWidth = ln[0]; ctx.strokeStyle = ln[1];
          ctx.beginPath(); ctx.moveTo(st[0], st[1]);
          ctx.bezierCurveTo(st[0] + 4, st[1] + 30 + open * 0.6, st[2] - 8, y1 - 6, st[2], y1);
          ctx.stroke();
        });
        // hanging drop
        ctx.fillStyle = BUTLT; ctx.strokeStyle = C.marker; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.ellipse(st[0] + (st[2] - st[0]) * 0.5 + 3, st[1] + (y1 - st[1]) * 0.55 + 6, 3.5, 5.5, 0, 0, 7); ctx.fill(); ctx.stroke();
      });
      ctx.restore();
      // front tendril reaching for the player
      tendril(1111, [cx - 84, 196], [cx - 150, 196], [cx - 178, 132], [cx - 146, 84], 54, ta * 1.3 + (p.atk ? -0.25 : 0));
      ctx.restore();
    }
  };

  // ======================= FORK GHOUL =======================
  const CLOAK = "#2c3836", BONE = "#e4d8bc", STEEL = "#b9c0c4", GHOST = "#45f0ff";
  function forkHead(ctx, x, y, ang, scale, seed) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
    // neck + 4 barbed tines pointing up (-y)
    const pts = [];
    pts.push({ x: -8, y: 30 }, { x: -26, y: 10 }, { x: -28, y: -10 });
    for (let i = 0; i < 4; i++) {
      const tx = -24 + i * 16;
      pts.push({ x: tx - 3, y: -14 }, { x: tx - 1, y: -58 - (i % 2 ? 6 : 0) }, { x: tx + 4, y: -70 - (i % 2 ? 6 : 0) }, { x: tx + 6, y: -50 }, { x: tx + 3, y: -46 }, { x: tx + 5, y: -14 });
      if (i < 3) pts.push({ x: tx + 8, y: -24 });
    }
    pts.push({ x: 28, y: -10 }, { x: 26, y: 10 }, { x: 8, y: 30 });
    part(ctx, pts, { seed: seed, tex: TEX.paper, tint: STEEL, tintAlpha: 0.7, rim: 2, rimTint: "#eef2f4", ow: 4.6,
      hatch: { density: 5, cross: false, angle: 90, color: "rgba(40,50,60,0.3)" },
      paint: function (c2) {
        c2.strokeStyle = "rgba(255,255,255,0.95)"; c2.lineWidth = 2.4;
        for (let i = 0; i < 4; i++) { const tx = -24 + i * 16; c2.beginPath(); c2.moveTo(tx, -18); c2.lineTo(tx + 1, -56); c2.stroke(); }
      } });
    ctx.restore();
  }
  E.SPEC.fork_ghoul = {
    w: 340, h: 404, fy: 374, frontH: 200, inset: [0.05, 0.0, 0.05, 0.0],
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 120, 1201);
      const hover = p.s * 4;
      ctx.save(); ctx.translate(0, 24); fy -= 24;
      // puppet wire from the base up into the cloak
      ctx.strokeStyle = C.marker; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, fy - 4); ctx.lineTo(cx + 2, 260 + hover); ctx.stroke();
      ctx.strokeStyle = "#8a8f92"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx - 1, fy - 4); ctx.lineTo(cx + 1, 260 + hover); ctx.stroke();
      const lean = p.atk ? -0.12 : (p.hit ? 0.08 : -0.05);
      ctx.save();
      ctx.translate(cx, 280); ctx.rotate(lean); ctx.translate(-cx, -280 + hover);

      // big fork held upright (rear hand, viewer right)
      const rA = p.atk ? -0.28 : (p.hit ? 0.16 : p.c * 0.04);
      joint(ctx, cx + 62, 130, rA, function () {
        const hx = cx + 104, hy = 128;
        part(ctx, ribbon([{ x: hx + 10, y: 300 }, { x: hx + 4, y: 180 }, { x: hx, y: 80 }, { x: hx - 4, y: 60 }], 12, 10), { seed: 1211, tex: TEX.paper, tint: STEEL, tintAlpha: 0.7, rim: 2, ow: 4.2, shadow: { dx: 3, dy: 4, blur: 3 } });
        forkHead(ctx, hx - 5, 50, -0.04, 1.05, 1213);
        // gaunt arm to the handle
        part(ctx, ribbon(bez([cx + 62, 130], [cx + 80, 150], [hx - 6, 150], [hx, hy], 6), 22, 16), { seed: 1215, tex: TEX.kraftDk, tint: CLOAK, tintAlpha: 0.75, rim: 3, rimTint: "#7a8a86" });
        claws(ctx, hx + 4, hy - 4, 0.2, 4, 16, 1217, BONE);
      }, 5.5);

      // tattered cloak
      const r = rng(1221);
      const cloak = [];
      cloak.push({ x: cx - 30, y: 90 }, { x: cx - 78, y: 116 }, { x: cx - 104, y: 150 });
      cloak.push({ x: cx - 96, y: 200 }, { x: cx - 112, y: 250 });
      for (let i = 0; i <= 9; i++) {
        const x = cx - 112 + i * 24;
        cloak.push({ x: x, y: 262 + (i % 2 ? 6 : 34 + r() * 26) });
        cloak.push({ x: x + 12, y: 266 + r() * 8 });
      }
      cloak.push({ x: cx + 110, y: 236 }, { x: cx + 96, y: 180 }, { x: cx + 102, y: 140 }, { x: cx + 70, y: 108 }, { x: cx + 30, y: 92 });
      const cl = jag(wobblePoints(cloak, 1222, 2.2, true), 1223, 12, 7, function (m, n) { return n.y < -0.4 && m.y < 130; });
      part(ctx, cl, { seed: 1221, tex: TEX.kraftDk, tint: CLOAK, tintAlpha: 0.78, rim: 5, rimTint: "#8a9a94", shadow: { dx: 6, dy: 10, blur: 7, color: "rgba(0,0,0,0.6)" },
        hatch: { density: 7, cross: true, color: "rgba(0,0,0,0.3)" },
        paint: function (c2) {
          c2.strokeStyle = "rgba(0,0,0,0.5)"; c2.lineWidth = 3;
          [[cx - 60, 150, cx - 72, 260], [cx - 10, 160, cx - 18, 280], [cx + 50, 150, cx + 60, 270]].forEach(function (f) { c2.beginPath(); c2.moveTo(f[0], f[1]); c2.quadraticCurveTo(f[0] - 10, (f[1] + f[3]) / 2, f[2], f[3]); c2.stroke(); });
          // stitched patch
          c2.fillStyle = "rgba(120,110,80,0.6)"; c2.fillRect(cx + 20, 196, 34, 26);
          c2.strokeStyle = "#e8e0c8"; c2.lineWidth = 1.6;
          for (let i = 0; i < 5; i++) { c2.beginPath(); c2.moveTo(cx + 22 + i * 7, 192); c2.lineTo(cx + 24 + i * 7, 200); c2.stroke(); }
        } });

      // spoon-bowl pauldron (asymmetry)
      part(ctx, K.wobbleEllipse(cx + 70, 116, 30, 20, 1231, 18, 1.2), { seed: 1231, tex: TEX.paper, tint: STEEL, tintAlpha: 0.7, rim: 2, ow: 4.4,
        paint: function (c2) { c2.strokeStyle = "rgba(255,255,255,0.9)"; c2.lineWidth = 4; c2.beginPath(); c2.arc(cx + 64, 112, 14, 3.6, 5.2); c2.stroke(); } });
      fastener(ctx, cx + 70, 116, 5);

      // hood with forward-bent peak
      const hA = p.atk ? -0.14 : (p.hit ? 0.14 : p.s * 0.035);
      joint(ctx, cx, 120, hA, function () {
        const hood = jag(wobblePoints(P([[cx - 70, 136], [cx - 74, 96], [cx - 58, 56], [cx - 30, 30], [cx + 6, 14], [cx + 20, -2], [cx + 10, 26], [cx + 44, 50], [cx + 62, 92], [cx + 62, 136], [cx + 30, 150], [cx - 36, 150]]), 1241, 2, true),
          1242, 8, 5, function (m, n) { return n.x < -0.3 || n.x > 0.3; });
        part(ctx, hood, { seed: 1241, tex: TEX.kraftDk, tint: "#222c2b", tintAlpha: 0.8, rim: 4, rimTint: "#7a8a86" });
        // face void
        const voidP = wobblePoints(P([[cx - 50, 128], [cx - 48, 84], [cx - 20, 58], [cx + 18, 60], [cx + 44, 88], [cx + 44, 128], [cx, 140]]), 1243, 1.6, true);
        ctx.fillStyle = "#080606"; beginClosed(ctx, voidP); ctx.fill();
        // bony skull face
        const face = wobblePoints(P([[cx - 38, 104], [cx - 30, 76], [cx - 4, 66], [cx + 24, 74], [cx + 34, 100], [cx + 26, 118], [cx + 14, 128], [cx - 18, 128], [cx - 32, 120]]), 1245, 1.4, true);
        part(ctx, face, { seed: 1245, tex: TEX.paper, tint: BONE, tintAlpha: 0.55, rim: 0, ow: 4.2, thick: false, shadow: { dx: 2, dy: 3, blur: 3 }, dark: 1.3,
          paint: function (c2) {
            c2.fillStyle = "rgba(40,30,20,0.55)";
            beginClosed(c2, P([[cx - 34, 108], [cx - 22, 112], [cx - 24, 124]])); c2.fill();
            beginClosed(c2, P([[cx + 30, 104], [cx + 18, 110], [cx + 20, 122]])); c2.fill();
            c2.strokeStyle = "rgba(30,20,10,0.8)"; c2.lineWidth = 1.8;
            c2.beginPath(); c2.moveTo(cx - 8, 70); c2.lineTo(cx - 2, 84); c2.lineTo(cx - 10, 92); c2.stroke();
          } });
        glowEye(ctx, cx - 18, 94, 9, GHOST, -1, { squint: p.hit, brow: true, halo: 4 });
        glowEye(ctx, cx + 16, 92, 8, GHOST, 1, { squint: p.hit, brow: true, halo: 4 });
        ctx.fillStyle = "#0a0604";
        beginClosed(ctx, P([[cx - 4, 104], [cx + 2, 104], [cx - 1, 112]])); ctx.fill();
        // hinged lower jaw
        const jA = p.atk ? 0.32 : (p.hit ? 0.22 : 0.06 + p.s * 0.04);
        joint(ctx, cx - 30, 118, jA, function () {
          const jaw = wobblePoints(P([[cx - 32, 116], [cx + 26, 114], [cx + 20, 134], [cx + 4, 148], [cx - 16, 146], [cx - 30, 132]]), 1247, 1.2, true);
          part(ctx, jaw, { seed: 1247, tex: TEX.paper, tint: BONE, tintAlpha: 0.55, rim: 0, ow: 3.8, thick: false, shadow: { dx: 2, dy: 3, blur: 2 } });
          ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = C.marker; ctx.lineWidth = 1.6;
          for (let i = 0; i < 6; i++) { const tx = cx - 26 + i * 9; const tri = P([[tx, 117], [tx + 6, 117], [tx + 3, 106]]); beginClosed(ctx, tri); ctx.fill(); ctx.stroke(); }
        }, 4);
        ctx.fillStyle = "#fbf6e6"; ctx.strokeStyle = C.marker; ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) { const tx = cx - 28 + i * 9; const tri = P([[tx, 114], [tx + 6, 114], [tx + 3, 126]]); beginClosed(ctx, tri); ctx.fill(); ctx.stroke(); }
      }, 0);

      // front arm reaching with fork-tine fingers (viewer left)
      const fA = p.atk ? 0.45 : (p.hit ? 0.3 : p.c * 0.06);
      joint(ctx, cx - 66, 136, fA, function () {
        const el = { x: cx - 100, y: 172 };
        part(ctx, ribbon(bez([cx - 66, 136], [cx - 84, 150], [el.x + 10, el.y - 10], [el.x, el.y], 6), 26, 18), { seed: 1251, tex: TEX.kraftDk, tint: CLOAK, tintAlpha: 0.78, rim: 3, rimTint: "#7a8a86" });
        // ragged sleeve strips
        [[cx - 92, 168, 40], [cx - 104, 174, 54], [cx - 82, 160, 30]].forEach(function (st, i) {
          part(ctx, ribbon([{ x: st[0], y: st[1] }, { x: st[0] - 4, y: st[1] + st[2] * 0.5 }, { x: st[0] + 2, y: st[1] + st[2] }], 10, 2, { point: 4 }), { seed: 1253 + i, tex: TEX.kraftDk, tint: CLOAK, tintAlpha: 0.8, rim: 0, ow: 3, shadow: false, thick: false, dark: 0 });
        });
        joint(ctx, el.x, el.y, -0.5 + p.s * 0.08, function () {
          const hd = { x: el.x - 12, y: el.y - 56 };
          part(ctx, ribbon(bez([el.x, el.y], [el.x - 6, el.y - 16], [hd.x + 6, hd.y + 16], [hd.x, hd.y], 6), 18, 14), { seed: 1257, tex: TEX.paper, tint: BONE, tintAlpha: 0.5, rim: 2, ow: 4.2 });
          forkHead(ctx, hd.x, hd.y, -0.25, 0.62, 1259);
        }, 5);
      }, 5.5);
      ctx.restore();
      ctx.restore();
    }
  };

  // ======================= BURNT BAGEL BAT =======================
  const CHAR = "#24150c", BAGEL = "#7a3e16", BAGELLT = "#b8742e", BATEYE = "#ff6a1a";
  function batWing(ctx, side, cx, sy, ang, seed) {
    // side: -1 viewer-left, 1 viewer-right. Built in local space then mirrored.
    const sx = cx + side * 44;
    joint(ctx, sx, sy, side * ang, function () {
      ctx.save(); ctx.translate(sx, sy); ctx.scale(side, 1);
      const tips = [[150, -78], [168, -18], [140, 40], [86, 70]];
      const mem = [{ x: 0, y: -14 }, { x: 60, y: -56 }, { x: 150, y: -78 }];
      for (let i = 1; i < tips.length; i++) {
        const a = tips[i - 1], b = tips[i];
        const mx = (a[0] + b[0]) / 2 - 22, my = (a[1] + b[1]) / 2 - 4;
        mem.push({ x: mx + 6, y: my - 6 }, { x: mx, y: my }, { x: b[0], y: b[1] });
      }
      mem.push({ x: 40, y: 50 }, { x: 4, y: 26 });
      const memJ = jag(wobblePoints(mem, seed, 2, true), seed + 1, 7, 6, function (m, n) { return n.y > 0.2 || n.x > 0.4; });
      part(ctx, memJ, { seed: seed, tex: TEX.kraftDk, tint: "#4a2a18", tintAlpha: 0.75, rim: 4, rimTint: "#8a5a34", shadow: { dx: 5, dy: 8, blur: 6, color: "rgba(0,0,0,0.6)" },
        hatch: { density: 6, cross: false, angle: 60, color: "rgba(0,0,0,0.35)" },
        paint: function (c2) {
          // scorched holes
          c2.fillStyle = "rgba(10,4,0,0.7)";
          beginClosed(c2, K.blob(92, 6, 9, 6, seed + 3, 8, 2)); c2.fill();
          beginClosed(c2, K.blob(120, -40, 6, 4, seed + 4, 8, 1.5)); c2.fill();
        } });
      // finger struts (separate cardboard strips) with brass joints
      part(ctx, ribbon([{ x: 0, y: -10 }, { x: 40, y: -40 }, { x: 66, y: -54 }], 18, 12), { seed: seed + 11, tex: TEX.kraftDk, tint: CHAR, tintAlpha: 0.8, rim: 2, ow: 4.2, shadow: false });
      tips.forEach(function (t, i) {
        part(ctx, ribbon([{ x: 66, y: -54 }, { x: (66 + t[0]) / 2, y: (-54 + t[1]) / 2 - 4 }, { x: t[0], y: t[1] }], 10, 3, { point: i === 0 ? 14 : 6 }), { seed: seed + 13 + i, tex: TEX.kraftDk, tint: CHAR, tintAlpha: 0.8, rim: 0, ow: 3.6, shadow: false, thick: false, dark: 0 });
      });
      // thumb claw
      part(ctx, ribbon(bez([66, -54], [70, -70], [62, -84], [50, -92], 5), 10, 1, { point: 5 }), { seed: seed + 19, tex: TEX.paper, tint: BONE, tintAlpha: 0.5, rim: 0, ow: 3, shadow: false, thick: false, dark: 0.6 });
      fastener(ctx, 66, -54, 4.5);
      ctx.restore();
    }, 6);
  }
  E.SPEC.burnt_bagel_bat = {
    w: 450, h: 330, fy: 304, frontH: 176, inset: [0.03, 0.03, 0.03, 0.0],
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 110, 1301);
      const fl = p.atk ? -0.42 : (p.hit ? 0.3 : p.s * 0.2);
      const hov = p.c * 5 + (p.atk ? 12 : 0);
      ctx.strokeStyle = C.marker; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, fy - 4); ctx.lineTo(cx, 210 + hov); ctx.stroke();
      ctx.strokeStyle = "#8a8f92"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(cx, fy - 4); ctx.lineTo(cx, 210 + hov); ctx.stroke();
      ctx.save();
      ctx.translate(0, hov);
      const by = 150;
      batWing(ctx, -1, cx, by - 10, fl, 1311);
      batWing(ctx, 1, cx, by - 6, fl * 0.85, 1331);
      // ears
      [[-1, 1351], [1, 1355]].forEach(function (e) {
        const sd = e[0];
        const ear = P([[cx + sd * 18, 104], [cx + sd * 30, 52], [cx + sd * 40, 40], [cx + sd * 50, 70], [cx + sd * 60, 112]]);
        part(ctx, ear, { seed: e[1], tex: TEX.kraftDk, tint: BAGEL, tintAlpha: 0.8, rim: 3, rimTint: "#c8884a",
          paint: function (c2) { c2.fillStyle = "rgba(20,8,2,0.7)"; beginClosed(c2, P([[cx + sd * 28, 104], [cx + sd * 36, 64], [cx + sd * 50, 104]])); c2.fill(); } });
      });
      // talons
      [[-22, 0.25], [20, -0.2]].forEach(function (t, i) {
        part(ctx, ribbon([{ x: cx + t[0], y: by + 44 }, { x: cx + t[0] * 1.2, y: by + 66 }], 12, 8), { seed: 1361 + i, tex: TEX.kraftDk, tint: CHAR, tintAlpha: 0.8, rim: 0, ow: 3.6, shadow: false, thick: false, dark: 0 });
        claws(ctx, cx + t[0] * 1.2, by + 66, 1.57 + t[1], 3, 18, 1365 + i * 3, BONE);
      });
      // bagel body
      const ring = K.blob(cx, by, 78, 62, 1371, 26, 2.5);
      const ringJ = jag(ring, 1372, 7, 4, function (m, n) { return n.y < -0.5; });
      part(ctx, ringJ, { seed: 1371, tex: TEX.kraft2, tint: BAGEL, tintAlpha: 0.82, rim: 5, rimTint: "#d8a868", shadow: { dx: 6, dy: 9, blur: 6, color: "rgba(0,0,0,0.6)" },
        shade: { hi: "rgba(255,200,140,0.35)", lo: "rgba(20,6,0,0.6)", dy: 1 },
        paint: function (c2) {
          const r = rng(1373);
          // char patches
          c2.fillStyle = "rgba(14,6,2,0.75)";
          [[cx - 50, by - 30, 18], [cx + 46, by + 20, 22], [cx + 20, by - 48, 12], [cx - 40, by + 36, 14]].forEach(function (b, i) { beginClosed(c2, K.blob(b[0], b[1], b[2], b[2] * 0.7, 1374 + i, 10, 2)); c2.fill(); });
          // seeds
          for (let i = 0; i < 22; i++) {
            const a = r() * Math.PI * 2, rr = 34 + r() * 36;
            const x = cx + Math.cos(a) * rr, y = by + Math.sin(a) * rr * 0.8;
            c2.fillStyle = r() > 0.4 ? "#efe2c0" : "#1a1008";
            c2.beginPath(); c2.ellipse(x, y, 3.2, 1.6, r() * 3, 0, 7); c2.fill();
          }
          // glossy shine
          c2.strokeStyle = "rgba(255,240,210,0.85)"; c2.lineWidth = 5; c2.lineCap = "round";
          c2.beginPath(); c2.arc(cx - 4, by - 2, 60, 3.6, 4.4); c2.stroke();
        } });
      ember(ctx, crack(1381, cx + 40, by - 34, 34, 1.9), BATEYE, 2.2);
      ember(ctx, crack(1382, cx - 62, by + 6, 30, 0.6), BATEYE, 2);
      // the bagel hole is the maw
      const open = p.atk ? 16 : (p.hit ? 10 : 2 + p.s * 3);
      // pale dough bevel around the hole so it reads as a bagel
      const bevel = K.wobbleEllipse(cx + 2, by + 14, 46, 32 + open * 0.5, 1389, 22, 1.6);
      part(ctx, bevel, { seed: 1389, tex: TEX.kraft, tint: "#d8a868", tintAlpha: 0.7, rim: 0, ow: 3.2, thick: false, shadow: false, dark: 0.7, light: 0.6,
        shade: { hi: "rgba(30,10,0,0.5)", lo: "rgba(255,230,190,0.3)", dy: 1 } });
      const hole = K.wobbleEllipse(cx + 2, by + 16, 34, 21 + open * 0.6, 1391, 18, 1.2);
      maw(ctx, hole, { seed: 1391, glow: "#ff7a1a", teeth: "#f8f0d8", toothLen: 14, topTeeth: 5, botTeeth: 4 });
      // fangs overhanging
      [[cx - 14, 1], [cx + 16, -1]].forEach(function (f) {
        const fang = P([[f[0] - 6, by + 2], [f[0] + 6, by + 2], [f[0] + f[1] * 2, by + 28 + open * 0.5]]);
        ctx.fillStyle = "#fbf6e6"; beginClosed(ctx, fang); ctx.fill(); ctx.strokeStyle = C.marker; ctx.lineWidth = 2.4; ctx.stroke();
      });
      glowEye(ctx, cx - 30, by - 28, 11, BATEYE, -1, { squint: p.hit, brow: true });
      glowEye(ctx, cx + 30, by - 30, 12, BATEYE, 1, { squint: p.hit, brow: true });
      ctx.restore();
    }
  };

  // ======================= CORD SNAKE =======================
  const RUBBER = "#24242c", RUBLT = "#4a4a58", ZAP = "#5ff2ff", COPPER = "#d8823a";
  E.SPEC.cord_snake = {
    w: 380, h: 340, fy: 314, frontH: 172, inset: [0.04, 0.02, 0.04, 0.0],
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 170, 1401);
      const rise = p.atk ? 1 : (p.hit ? -0.6 : p.s * 0.25);
      const hx = cx - 20 - rise * 24, hy = 84 - rise * 10;
      // spine: coil on the base rising into an S neck
      const sp = []
        .concat(bez([cx + 150, fy - 18], [cx + 90, fy + 2], [cx - 60, fy + 2], [cx - 120, fy - 20], 10))
        .concat(bez([cx - 120, fy - 20], [cx - 160, fy - 50], [cx - 60, fy - 70], [cx + 20, fy - 62], 10).slice(1))
        .concat(bez([cx + 20, fy - 62], [cx + 110, fy - 56], [cx + 120, fy - 150], [cx + 50, 160], 10).slice(1))
        .concat(bez([cx + 50, 160], [cx + 10, 150 - rise * 6], [hx + 30, hy + 110], [hx + 14, hy + 40], 10).slice(1));
      const N = sp.length;
      // frayed copper tail
      const t0 = sp[0];
      [[24, -18], [30, -4], [22, 10], [34, -12]].forEach(function (w, i) {
        ctx.strokeStyle = C.marker; ctx.lineWidth = 5; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.quadraticCurveTo(t0.x + w[0] * 0.5, t0.y + w[1] - 6, t0.x + w[0], t0.y + w[1]); ctx.stroke();
        ctx.strokeStyle = COPPER; ctx.lineWidth = 2.6;
        ctx.beginPath(); ctx.moveTo(t0.x, t0.y); ctx.quadraticCurveTo(t0.x + w[0] * 0.5, t0.y + w[1] - 6, t0.x + w[0], t0.y + w[1]); ctx.stroke();
      });
      zap(ctx, t0.x + 30, t0.y - 14, t0.x + 52, t0.y - 34, 1402, ZAP, 2);
      // articulated segments, tail to neck
      const segs = 11;
      const joints = [];
      for (let k = 0; k < segs; k++) {
        const a = Math.floor((k / segs) * (N - 1)), b = Math.floor(((k + 1) / segs) * (N - 1));
        const sub = sp.slice(a, b + 1);
        const w0 = 26 + (k / segs) * 26, w1 = 26 + ((k + 1) / segs) * 26;
        const rb = ribbon(sub, w0 + 4, w1 + 4);
        part(ctx, rb, { seed: 1411 + k * 3, tex: TEX.kraftDk, tint: k % 2 ? RUBBER : RUBLT, tintAlpha: 0.8, rim: 3, rimTint: "#8a8a98", shadow: { dx: 4, dy: 6, blur: 4, color: "rgba(0,0,0,0.55)" },
          hatch: { density: 6, cross: false, angle: 80, color: "rgba(0,0,0,0.35)" },
          paint: function (c2) {
            // insulation ridges
            c2.strokeStyle = "rgba(160,160,180,0.45)"; c2.lineWidth = 2;
            for (let i = 0; i < sub.length; i += 2) {
              const q = sub[i], q2 = sub[Math.min(sub.length - 1, i + 1)];
              const dx = q2.x - q.x, dy = q2.y - q.y, l = Math.hypot(dx, dy) || 1;
              c2.beginPath(); c2.moveTo(q.x - dy / l * 20, q.y + dx / l * 20); c2.lineTo(q.x + dy / l * 20, q.y - dx / l * 20); c2.stroke();
            }
          } });
        joints.push(sp[b]);
      }
      joints.slice(0, -1).forEach(function (j) { fastener(ctx, j.x, j.y, 4.5); });

      // cobra hood flaring behind the neck
      const hood = jag(wobblePoints(scalePts(P([[hx - 30, hy + 120], [hx - 66, hy + 80], [hx - 74, hy + 30], [hx - 50, hy - 6], [hx + 60, hy - 6], [hx + 94, hy + 30], [hx + 96, hy + 80], [hx + 66, hy + 124], [hx + 20, hy + 136]]), hx + 24, hy + 96, 0.74, 0.7), 1451, 2, true),
        1452, 13, 4, function (m, n) { return Math.abs(n.x) > 0.5; });
      part(ctx, hood, { seed: 1451, tex: TEX.kraftDk, tint: "#1a1a22", tintAlpha: 0.8, rim: 4, rimTint: "#6a6a80",
        paint: function (c2) {
          c2.strokeStyle = hexA(ZAP, 0.75); c2.lineWidth = 2.6; c2.lineJoin = "round";
          [[hx - 50, hy + 90, hx - 30, hy + 10], [hx + 80, hy + 90, hx + 60, hy + 10]].forEach(function (l) {
            c2.beginPath(); c2.moveTo(l[0], l[1]); c2.lineTo((l[0] + l[2]) / 2 + 10, (l[1] + l[3]) / 2 + 6); c2.lineTo((l[0] + l[2]) / 2 - 6, (l[1] + l[3]) / 2 - 6); c2.lineTo(l[2], l[3]); c2.stroke();
          });
          c2.strokeStyle = "rgba(120,120,150,0.5)"; c2.lineWidth = 2;
          for (let k = 0; k < 4; k++) { c2.beginPath(); c2.moveTo(hx + 10, hy + 120); c2.lineTo(hx - 50 + k * 40, hy + 10); c2.stroke(); }
        } });

      // hood detail: layered insulation scales, brass fasteners and a live spark seam
      for (let r = 0; r < 4; r++) {
        for (let q = 0; q < 3; q++) {
          const sx = hx - 30 + q * 34 + (r % 2) * 12, sy = hy + 14 + r * 22;
          const sc = P([[sx - 14, sy], [sx, sy - 9], [sx + 14, sy], [sx + 10, sy + 14], [sx - 10, sy + 14]]);
          part(ctx, sc, { seed: 1460 + r * 7 + q, tex: TEX.kraftDk, tint: (r + q) % 2 ? "#4a5468" : "#5c6a84", tintAlpha: 0.85, rim: 2, rimTint: "#c4d0e6",
            shadow: { dx: 2, dy: 3, blur: 2, color: "rgba(0,0,0,0.5)" }, hatch: false, outlineWidth: 2 });
        }
      }
      [[hx - 44, hy + 22], [hx + 76, hy + 22], [hx - 40, hy + 86], [hx + 74, hy + 86]].forEach(function (f) { fastener(ctx, f[0], f[1], 4); });
      zap(ctx, hx - 52, hy + 60, hx - 34, hy + 104, 1471, ZAP, 2);
      zap(ctx, hx + 84, hy + 58, hx + 66, hy + 104, 1472, ZAP, 2);

      // plug head: upper skull, dark maw, hinged lower jaw, prong fangs
      const open = p.atk ? 44 : (p.hit ? 28 : 22 + p.s * 5);
      const mawP = P([[hx - 92, hy + 6], [hx + 50, hy + 10], [hx + 40, hy + 20 + open * 0.6], [hx - 80, hy + 12 + open]]);
      maw(ctx, mawP, { seed: 1458, glow: ZAP, topTeeth: 0, botTeeth: 0 });
      const jawA = -(open - 12) * 0.004;
      joint(ctx, hx + 48, hy + 12, jawA, function () {
        const jaw = wobblePoints(P([[hx + 52, hy + 12], [hx + 40, hy + 32 + open * 0.5], [hx - 30, hy + 38 + open], [hx - 92, hy + 26 + open], [hx - 84, hy + 12 + open], [hx - 30, hy + 16 + open * 0.8], [hx + 30, hy + 14 + open * 0.3]]), 1461, 1, true);
        part(ctx, jaw, { seed: 1461, tex: TEX.paper, tint: "#a89c80", tintAlpha: 0.7, rim: 2, ow: 4.6, shadow: { dx: 3, dy: 4, blur: 3 } });
        ctx.fillStyle = "#e8e4dc"; ctx.strokeStyle = C.marker; ctx.lineWidth = 1.8;
        for (let i = 0; i < 6; i++) { const tx = hx - 80 + i * 18; const ty = hy + 16 + open * (0.95 - (i / 6) * 0.6); const tri = P([[tx, ty], [tx + 9, ty - 1], [tx + 4, ty - 14]]); beginClosed(ctx, tri); ctx.fill(); ctx.stroke(); }
      }, 5);
      const head = jag(wobblePoints(P([[hx - 100, hy + 8], [hx - 74, hy - 16], [hx - 30, hy - 34], [hx + 30, hy - 40], [hx + 66, hy - 22], [hx + 72, hy + 6], [hx + 52, hy + 14], [hx - 40, hy + 12]]), 1471, 1.4, true),
        1472, 9, 5, function (m, n) { return n.y < -0.5; });
      part(ctx, head, { seed: 1471, tex: TEX.paper, tint: "#cbbf9e", tintAlpha: 0.7, rim: 4, rimTint: "#f0e8d0",
        paint: function (c2) {
          c2.strokeStyle = "rgba(40,30,20,0.55)"; c2.lineWidth = 2.4;
          for (let i = 0; i < 4; i++) { c2.beginPath(); c2.moveTo(hx + 36 + i * 7, hy - 26); c2.lineTo(hx + 32 + i * 7, hy + 10); c2.stroke(); }
        } });
      // brow ridges
      [[hx - 52, hy - 18, hx + 6, hy - 64, 1473], [hx - 6, hy - 26, hx + 56, hy - 70, 1475]].forEach(function (hn) {
        part(ctx, ribbon(bez([hn[0], hn[1]], [hn[0] + 16, hn[1] - 16], [hn[2] - 20, hn[3] + 16], [hn[2], hn[3]], 8), 16, 2, { point: 5 }), { seed: hn[4], tex: TEX.kraftDk, tint: "#121218", tintAlpha: 0.85, rim: 2, rimTint: "#6a6a80", ow: 4, shadow: { dx: 2, dy: 3, blur: 2 } });
      });
      part(ctx, jag(P([[hx - 74, hy - 14], [hx - 40, hy - 24], [hx - 14, hy - 16], [hx + 20, hy - 28], [hx + 30, hy - 20], [hx - 10, hy - 6], [hx - 40, hy - 10], [hx - 70, hy - 4]]), 1477, 7, 2, function (m, n) { return n.y < 0; }),
        { seed: 1477, tex: TEX.kraftDk, tint: "#101016", tintAlpha: 0.85, rim: 2, ow: 3.6, shadow: { dx: 2, dy: 3, blur: 2 }, dark: 0 });
      // prong fangs from the upper jaw
      [hx - 82, hx - 52].forEach(function (fx, i) {
        const pr = P([[fx, hy + 6], [fx + 12, hy + 6], [fx + 11, hy + 40 + open * 0.5], [fx + 6, hy + 50 + open * 0.5], [fx + 1, hy + 40 + open * 0.5]]);
        part(ctx, pr, { seed: 1481 + i, tex: TEX.paper, tint: "#c8ccd0", tintAlpha: 0.6, rim: 0, ow: 3.6, thick: false, shadow: { dx: 2, dy: 3, blur: 2 } });
        ctx.fillStyle = "#1a1a1a"; ctx.beginPath(); ctx.arc(fx + 6, hy + 26, 2.6, 0, 7); ctx.fill();
      });
      // forked wire tongue
      const tg = p.atk ? 1 : (p.s > 0 ? 0.6 : 0.25);
      [[-1, 1497], [1, 1498]].forEach(function (f) {
        const tx0 = hx - 70, ty0 = hy + 14 + open * 0.5;
        const tip = { x: tx0 - 34 * tg - 18, y: ty0 + f[0] * 10 * tg + 8 };
        [[6, C.marker], [3, "#3a3a44"]].forEach(function (ln) { ctx.strokeStyle = ln[1]; ctx.lineWidth = ln[0]; ctx.beginPath(); ctx.moveTo(tx0, ty0); ctx.quadraticCurveTo(tx0 - 20, ty0 + 6, tip.x, tip.y); ctx.stroke(); });
        ctx.fillStyle = COPPER; ctx.beginPath(); ctx.arc(tip.x, tip.y, 3.2, 0, 7); ctx.fill(); ctx.strokeStyle = C.marker; ctx.lineWidth = 1.6; ctx.stroke();
      });
      glowEye(ctx, hx - 50, hy - 4, 9, ZAP, -1, { squint: p.hit, brow: false, halo: 3.6 });
      glowEye(ctx, hx - 4, hy - 10, 11, ZAP, 1, { squint: p.hit, brow: false, halo: 3.6 });
      zap(ctx, hx - 76, hy + 52 + open * 0.5, hx - 46, hy + 56 + open * 0.5, 1491, ZAP, 2.4);
      zap(ctx, hx - 100, hy - 24, hx - 124, hy - 50, 1493, ZAP, 2.2);
      zap(ctx, hx + 74, hy - 34, hx + 100, hy - 62, 1495 + (p.frame.length), ZAP, 2);
    }
  };

  // ======================= CHROME SCREAMER (elite) =======================
  const CHROME = "#aab4bc", CHROMEDK = "#56606a", VIOLET = "#b870ff";
  function chromePaint(seed, b) {
    return function (c2, pts) {
      const bb = boundsOf(pts);
      // mirror bands
      c2.fillStyle = "rgba(30,36,44,0.45)";
      c2.fillRect(bb.x, bb.y + bb.h * 0.55, bb.w, bb.h * 0.16);
      c2.strokeStyle = "rgba(255,255,255,0.95)"; c2.lineCap = "round";
      c2.lineWidth = 4; c2.beginPath(); c2.moveTo(bb.x + bb.w * 0.18, bb.y + bb.h * 0.2); c2.lineTo(bb.x + bb.w * 0.32, bb.y + bb.h * 0.08); c2.stroke();
      c2.lineWidth = 2.2; c2.beginPath(); c2.moveTo(bb.x + bb.w * 0.2, bb.y + bb.h * 0.36); c2.lineTo(bb.x + bb.w * 0.46, bb.y + bb.h * 0.14); c2.stroke();
    };
  }
  function chromePart(ctx, pts, seed, extra) {
    const o = { seed: seed, tex: TEX.paper, tint: CHROME, tintAlpha: 0.72, rim: 3, rimTint: "#e8eef2", ow: 5.4,
      hatch: { density: 6, cross: false, angle: 70, color: "rgba(20,30,40,0.3)" },
      shade: { hi: "rgba(255,255,255,0.45)", lo: "rgba(10,16,24,0.55)", dy: 1 },
      paint: chromePaint(seed) };
    if (extra) Object.keys(extra).forEach(function (k) { o[k] = extra[k]; });
    return part(ctx, pts, o);
  }
  E.SPEC.chrome_screamer = {
    w: 380, h: 410, fy: 384, frontH: 208, inset: [0.04, 0.02, 0.04, 0.0],
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 140, 1501);
      const lean = p.atk ? -0.1 : (p.hit ? 0.08 : -0.03);
      const scr = p.atk ? 1 : (p.hit ? 0.5 : 0.35 + p.s * 0.12);   // scream amount
      ctx.save();
      ctx.translate(cx, fy); ctx.rotate(lean); ctx.translate(-cx, -fy);
      // legs: angular chrome with knee spikes
      [[-1, 1511], [1, 1515]].forEach(function (lg) {
        const sd = lg[0];
        const leg = P([[cx + sd * 20, 262], [cx + sd * 44, 262], [cx + sd * 56, 312], [cx + sd * 48, fy - 8], [cx + sd * 30, fy - 8], [cx + sd * 36, 316]]);
        chromePart(ctx, leg, lg[1], { shadow: false });
        const spike = P([[cx + sd * 48, 300], [cx + sd * 76, 290], [cx + sd * 54, 316]]);
        chromePart(ctx, spike, lg[1] + 2, { shadow: false, rim: 0, ow: 3.6, dark: 0 });
        fastener(ctx, cx + sd * 50, 312, 4.5);
      });
      // arms raised beside the head, claws spread
      [[-1, 1531], [1, 1541]].forEach(function (a) {
        const sd = a[0];
        const sh = { x: cx + sd * 66, y: 178 };
        const up = (p.atk ? -0.35 : (p.hit ? 0.4 : p.s * 0.06)) + (sd < 0 ? -0.22 : 0.08);
        joint(ctx, sh.x, sh.y, sd * up, function () {
          const el = { x: sh.x + sd * 44, y: sh.y - 10 };
          chromePart(ctx, ribbon([sh, { x: (sh.x + el.x) / 2, y: sh.y - 2 }, el], 26, 20), a[1], { shadow: { dx: 3, dy: 5, blur: 4 } });
          joint(ctx, el.x, el.y, sd * (-0.2 + p.c * 0.05), function () {
            const hd = { x: el.x + sd * 6, y: el.y - 70 };
            chromePart(ctx, ribbon([el, { x: el.x + sd * 6, y: el.y - 36 }, hd], 20, 14), a[1] + 3, { shadow: false });
            claws(ctx, hd.x, hd.y, -1.57 + sd * 0.25, 4, 34, a[1] + 5, "#e8eef2");
          }, 5);
        }, 6);
      });
      // chest plate
      const chest = wobblePoints(P([[cx - 70, 168], [cx - 30, 150], [cx + 34, 150], [cx + 72, 170], [cx + 58, 232], [cx + 26, 268], [cx - 26, 268], [cx - 58, 232]]), 1551, 1.4, true);
      chromePart(ctx, chest, 1551, { shadow: { dx: 6, dy: 9, blur: 6, color: "rgba(0,0,0,0.6)" } });
      // glowing vent slots
      for (let i = 0; i < 3; i++) {
        const vy = 186 + i * 22;
        const slot = P([[cx - 34 + i * 4, vy], [cx + 34 - i * 4, vy - 2], [cx + 32 - i * 4, vy + 8], [cx - 32 + i * 4, vy + 10]]);
        ctx.fillStyle = "#0a0610"; beginClosed(ctx, slot); ctx.fill();
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = hexA(VIOLET, 0.5 + scr * 0.4); beginClosed(ctx, scalePts(slot, cx, vy + 4, 0.9, 0.5)); ctx.fill(); ctx.restore();
        ctx.strokeStyle = C.marker; ctx.lineWidth = 2.6; beginClosed(ctx, slot); ctx.stroke();
      }
      [[cx - 56, 176], [cx + 56, 178], [cx - 40, 246], [cx + 40, 246]].forEach(function (r) { fastener(ctx, r[0], r[1], 4); });
      // shoulder fins (asymmetric)
      chromePart(ctx, jag(P([[cx - 44, 170], [cx - 92, 70], [cx - 90, 120], [cx - 140, 96], [cx - 104, 168], [cx - 70, 196]]), 1521, 8, 3), 1521);
      chromePart(ctx, jag(P([[cx + 46, 172], [cx + 86, 104], [cx + 90, 140], [cx + 126, 134], [cx + 96, 186], [cx + 64, 198]]), 1523, 7, 3), 1523);
      fastener(ctx, cx - 66, 180, 6); fastener(ctx, cx + 66, 182, 6);

      // head: tall chrome skull-mask, huge screaming maw
      const hA = p.atk ? -0.2 : (p.hit ? 0.14 : -0.1 + p.s * 0.03);
      joint(ctx, cx, 150, hA, function () {
        // crest spikes (elite)
        chromePart(ctx, jag(P([[cx - 36, 60], [cx - 30, 20], [cx - 12, 44], [cx, 4], [cx + 14, 42], [cx + 34, 16], [cx + 38, 60]]), 1561, 6, 4, function (m, n) { return n.y < 0; }), 1561, { rim: 2 });
        const head = wobblePoints(P([[cx - 50, 92], [cx - 40, 56], [cx, 42], [cx + 40, 56], [cx + 52, 92], [cx + 44, 132], [cx + 26, 160], [cx - 26, 160], [cx - 44, 132]]), 1563, 1.4, true);
        chromePart(ctx, head, 1563);
        // brow plates (angry)
        chromePart(ctx, P([[cx - 46, 76], [cx - 4, 92], [cx - 6, 100], [cx - 48, 90]]), 1565, { rim: 0, ow: 3.6, shadow: false, dark: 0, tint: CHROMEDK });
        chromePart(ctx, P([[cx + 46, 76], [cx + 4, 92], [cx + 6, 100], [cx + 48, 90]]), 1567, { rim: 0, ow: 3.6, shadow: false, dark: 0, tint: CHROMEDK });
        glowEye(ctx, cx - 24, 98, 10, VIOLET, -1, { squint: p.hit, brow: false, halo: 2.6 });
        glowEye(ctx, cx + 24, 96, 8, VIOLET, 1, { squint: p.hit, brow: false, halo: 2.6 });
        const mh = 26 + scr * 40;
        const m = P([[cx - 26, 116], [cx - 10, 110], [cx + 10, 110], [cx + 26, 116], [cx + 24, 116 + mh * 0.7], [cx + 10, 116 + mh], [cx - 10, 116 + mh], [cx - 24, 116 + mh * 0.7]]);
        maw(ctx, m, { seed: 1569, glow: VIOLET, teeth: "#f0f4f8", toothLen: 15, topTeeth: 4, botTeeth: 3 });
        // sound-wave arcs
        ctx.save();
        ctx.lineCap = "round";
        for (let i = 0; i < 3; i++) {
          const rr = 70 + i * 22 + scr * 10;
          [[hexA(VIOLET, 0.35), 9], [C.marker, 5], [VIOLET, 3], ["#ffffff", 1.2]].forEach(function (st) {
            ctx.strokeStyle = st[0]; ctx.lineWidth = st[1];
            ctx.beginPath();
            for (let k = 0; k <= 8; k++) {
              const a = -0.5 + (k / 8) * 1.0;
              const j = (k % 2 ? 1 : -1) * 4;
              ctx.lineTo(cx + Math.cos(a + Math.PI) * (rr + j) - 0, 130 + Math.sin(a + Math.PI) * (rr + j) * 0.7);
            }
            ctx.stroke();
            ctx.beginPath();
            for (let k = 0; k <= 8; k++) {
              const a = -0.5 + (k / 8) * 1.0;
              const j = (k % 2 ? 1 : -1) * 4;
              ctx.lineTo(cx + Math.cos(a) * (rr + j), 130 + Math.sin(a) * (rr + j) * 0.7);
            }
            ctx.stroke();
          });
          if (scr < 0.4 && i === 1) break;
        }
        ctx.restore();
      }, 0);
      ctx.restore();
    }
  };

  // ======================= HIVE SKULL (boss) =======================
  const HONEY = "#e6a816", HONEYDK = "#8a5a06", WAX = "#c88a1c", BOSSBONE = "#d8c8a0", CHITIN = "#22160a", HIVEEYE = "#ffc21a";
  function hexPts(x, y, r) { const o = []; for (let i = 0; i < 6; i++) { const a = Math.PI / 6 + i * Math.PI / 3; o.push({ x: x + Math.cos(a) * r, y: y + Math.sin(a) * r }); } return o; }
  function bee(ctx, x, y, ang, seed, flap) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1.35, 1.35);
    // wings
    [[-1, -0.5], [1, 0.4]].forEach(function (w, i) {
      const wing = K.wobbleEllipse(-2 + w[0] * 2, -12 - flap * 3, 9, 14, seed + i, 12, 0.8);
      const wr = rot(wing, 0, -4, w[1] + flap * 0.3 * w[0]);
      ctx.fillStyle = "rgba(240,246,255,0.8)"; beginClosed(ctx, wr); ctx.fill();
      ctx.strokeStyle = C.marker; ctx.lineWidth = 2; ctx.stroke();
    });
    const body = K.wobbleEllipse(0, 0, 16, 10, seed + 3, 14, 0.8);
    part(ctx, body, { seed: seed + 3, tex: TEX.yellowCard, tint: HONEY, tintAlpha: 0.7, rim: 0, ow: 3, thick: false, shadow: false, dark: 0.6, light: 0.8,
      paint: function (c2) { c2.fillStyle = "#1a1006"; c2.fillRect(-6, -12, 5, 24); c2.fillRect(3, -12, 4, 24); } });
    ctx.fillStyle = C.marker; beginClosed(ctx, P([[16, -2], [26, 0], [16, 3]])); ctx.fill();
    ctx.beginPath(); ctx.arc(-16, -1, 6, 0, 7); ctx.fill();
    ctx.fillStyle = "#ff6a10"; ctx.beginPath(); ctx.arc(-18, -3, 2, 0, 7); ctx.fill();
    ctx.restore();
  }
  E.SPEC.hive_skull = {
    w: 520, h: 540, fy: 514, frontH: 272, inset: [0.04, 0.0, 0.04, 0.0], boss: true,
    draw: function (ctx, p, cx, fy) {
      L.standBase(ctx, cx, fy, 230, 1601);
      ctx.save(); ctx.translate(0, 70); fy -= 70;
      const breathe = p.s * 3;
      const sx = cx, top = 0;
      // wire stalks + bee swarm (behind)
      const bees = [[-150, 70, -0.6], [-200, 150, -0.2], [-180, 250, 0.3], [160, 60, 0.5], [210, 150, 0.1], [190, 252, -0.3], [-60, 18, -0.2], [70, 22, 0.3]];
      bees.forEach(function (b, i) {
        const sway = (i % 2 ? p.s : p.c) * 6 + (p.atk ? (b[0] < 0 ? -14 : 14) : 0);
        const bx = cx + b[0] + sway, by = b[1] + (p.atk ? 10 : 0) + (i % 3) * p.c * 3;
        const ox = cx + b[0] * 0.25, oy = 190;
        ctx.strokeStyle = C.marker; ctx.lineWidth = 3.6; ctx.lineCap = "round";
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + bx) / 2 - b[0] * 0.1, (oy + by) / 2 - 40, bx, by); ctx.stroke();
        ctx.strokeStyle = "#9a9ea2"; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(ox, oy); ctx.quadraticCurveTo((ox + bx) / 2 - b[0] * 0.1, (oy + by) / 2 - 40, bx, by); ctx.stroke();
        bee(ctx, bx, by, (b[0] < 0 ? 0 : Math.PI) + b[2], 1611 + i * 7, i % 2 ? p.s : p.c);
      });

      // bony collar spikes fanning behind the skull
      for (let i = 0; i < 9; i++) {
        const a = Math.PI + 0.25 + (i / 8) * (Math.PI - 0.5);
        const L1 = 150 + (i % 2) * 30;
        const bx = cx + Math.cos(a) * 70, by = 330 + Math.sin(a) * 30;
        const tip = { x: cx + Math.cos(a) * L1 * 1.25, y: 330 + Math.sin(a) * L1 * 0.62 + 40 };
        const nx = Math.cos(a + 1.57) * 14, ny = Math.sin(a + 1.57) * 14;
        part(ctx, [{ x: bx - nx, y: by - ny }, tip, { x: bx + nx, y: by + ny }], { seed: 1681 + i, tex: TEX.paper, tint: "#cbbd98", tintAlpha: 0.6, rim: 2, ow: 4.2, shadow: { dx: 3, dy: 5, blur: 4 } });
      }

      // honeycomb crown (towering, asymmetric)
      const cells = [];
      const R = 22;
      const rows = [[-4, 3, 196], [-4, 2, 160], [-3, 2, 124], [-3, 1, 88], [-2, 1, 52], [-2, 0, 16], [-1, -1, -20]];
      const lefts = [], rights = [];
      rows.forEach(function (rw, ri) {
        const lean = -ri * 7;
        for (let k = rw[0]; k <= rw[1]; k++) {
          if (ri === 4 && k === 0) continue;  // broken gap
          const x = cx + k * R * 1.74 + (ri % 2 ? R * 0.87 : 0) + 10 + lean, y = rw[2] + 10 - breathe * (ri * 0.3);
          cells.push({ x: x, y: y, ri: ri, k: k });
        }
        const lx = cx + rw[0] * R * 1.74 + (ri % 2 ? R * 0.87 : 0) + 10 + lean, rx = cx + rw[1] * R * 1.74 + (ri % 2 ? R * 0.87 : 0) + 10 + lean;
        const y = rw[2] + 10;
        lefts.push({ x: lx - R * 1.3, y: y + R * 0.6 }, { x: lx - R * 1.9 - (ri % 2) * 14, y: y - R * 0.3 }, { x: lx - R * 1.1, y: y - R * 0.7 });
        rights.push({ x: rx + R * 1.1, y: y - R * 0.7 }, { x: rx + R * 1.9 + (ri % 2 ? 0 : 16), y: y - R * 0.2 }, { x: rx + R * 1.3, y: y + R * 0.6 });
      });
      const topY = rows[rows.length - 1][2] + 10 - 6 * 7;
      // crown back plate silhouette: stepped tower with a spike off every tier
      const crownOutline = wobblePoints(
        lefts.reverse().concat([{ x: cx - 40, y: topY - 24 }, { x: cx - 18, y: topY + 6 }, { x: cx + 4, y: topY - 14 }]).concat(rights.reverse().reverse().slice().sort(function (a, b) { return a.y - b.y; }))
          .concat([{ x: cx + 150, y: 236 }, { x: cx - 150, y: 236 }]), 1701, 2.2, true);
      part(ctx, crownOutline, { seed: 1701, tex: TEX.yellowCard, tint: WAX, tintAlpha: 0.75, rim: 6, rimTint: "#f0cc70", shadow: { dx: 7, dy: 10, blur: 8, color: "rgba(0,0,0,0.65)" }, dark: 1.2 });
      cells.forEach(function (cl, i) {
        const hp = wobblePoints(hexPts(cl.x, cl.y, R * 0.92), 1711 + i, 0.8, true);
        const lit = (i * 7) % 5 === 0;
        part(ctx, hp, { seed: 1711 + i, tex: TEX.yellowCard, tint: lit ? HONEY : HONEYDK, tintAlpha: 0.75, rim: 0, ow: 3.4, thick: false, shadow: false, dark: 0.8, light: 0.7,
          paint: function (c2) {
            const inner = scalePts(hexPts(cl.x, cl.y + 2, R * 0.55), cl.x, cl.y + 2, 1, 1);
            c2.fillStyle = lit ? "rgba(255,230,120,0.9)" : "rgba(20,10,0,0.75)"; beginClosed(c2, inner); c2.fill();
          } });
        if (lit) {
          ctx.save(); ctx.globalCompositeOperation = "lighter";
          const g = ctx.createRadialGradient(cl.x, cl.y, 1, cl.x, cl.y, R * 1.4);
          g.addColorStop(0, hexA(HIVEEYE, 0.5 + p.atk * 0.3)); g.addColorStop(1, hexA(HIVEEYE, 0));
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cl.x, cl.y, R * 1.4, 0, 7); ctx.fill(); ctx.restore();
        }
      });
      // honey drips off the crown
      [[cx - 120, 196, 30], [cx - 30, 200, 44], [cx + 90, 196, 26], [cx + 140, 190, 34]].forEach(function (d, i) {
        part(ctx, ribbon([{ x: d[0], y: d[1] }, { x: d[0] + 2, y: d[1] + d[2] * 0.6 }, { x: d[0], y: d[1] + d[2] }], 12, 9), { seed: 1781 + i, tex: TEX.yellowCard, tint: HONEY, tintAlpha: 0.7, rim: 0, ow: 3, thick: false, shadow: false, dark: 0.5 });
      });

      // skull
      const skull = wobblePoints(P([[cx - 112, 300], [cx - 124, 250], [cx - 116, 206], [cx - 80, 180], [cx, 172], [cx + 80, 180], [cx + 118, 208], [cx + 126, 254], [cx + 112, 302], [cx + 80, 338], [cx + 40, 352], [cx - 40, 352], [cx - 82, 338]]), 1801, 2, true);
      part(ctx, skull, { seed: 1801, tex: TEX.paper, tint: BOSSBONE, tintAlpha: 0.6, rim: 6, rimTint: "#f8f0dc", ow: 6.4, shadow: { dx: 8, dy: 12, blur: 8, color: "rgba(0,0,0,0.65)" }, dark: 1.1,
        paint: function (c2) {
          // cracks
          c2.strokeStyle = C.marker; c2.lineWidth = 2.6; c2.lineJoin = "round";
          [[cx + 30, 176, 1.9, 70], [cx - 70, 190, 1.2, 50], [cx + 96, 214, 2.4, 40]].forEach(function (k, i) {
            const ck = crack(1803 + i, k[0], k[1], k[3], k[2]); c2.beginPath(); ck.forEach(function (q, j) { j ? c2.lineTo(q.x, q.y) : c2.moveTo(q.x, q.y); }); c2.stroke();
          });
          // cheekbone shadows
          c2.fillStyle = "rgba(60,40,20,0.35)";
          beginClosed(c2, P([[cx - 110, 280], [cx - 70, 292], [cx - 96, 320]])); c2.fill();
          beginClosed(c2, P([[cx + 110, 280], [cx + 70, 292], [cx + 96, 320]])); c2.fill();
        } });
      // heavy cracked brow ridge
      const brow = jag(wobblePoints(P([[cx - 116, 226], [cx - 60, 212], [cx - 4, 238], [cx + 56, 208], [cx + 118, 220], [cx + 112, 236], [cx + 56, 228], [cx, 258], [cx - 60, 232], [cx - 112, 240]]), 1807, 1.4, true), 1808, 9, 4, function (m, n) { return n.y < -0.3; });
      part(ctx, brow, { seed: 1807, tex: TEX.paper, tint: "#a8946a", tintAlpha: 0.7, rim: 2, ow: 4.6, shadow: { dx: 3, dy: 6, blur: 4, color: "rgba(0,0,0,0.6)" } });
      // deep sockets with honey-gold glare
      [[-1, cx - 52, 250, 30], [1, cx + 50, 246, 34]].forEach(function (e, i) {
        const sock = K.blob(e[1], e[2], e[3], e[3] * 0.8, 1811 + i, 14, 2);
        ctx.fillStyle = "#0a0502"; beginClosed(ctx, sock); ctx.fill();
        strokeWobbly(ctx, sock, { width: 5, seed: 1813 + i });
        glowEye(ctx, e[1], e[2] + 2, 13, HIVEEYE, e[0], { squint: p.hit, brow: true, halo: 4.4 });
      });
      // nasal cavity
      ctx.fillStyle = "#0a0502"; beginClosed(ctx, P([[cx - 2, 270], [cx - 16, 304], [cx + 14, 304]])); ctx.fill();
      ctx.strokeStyle = C.marker; ctx.lineWidth = 3; ctx.stroke();

      // cracked hinged lower jaw
      const open = p.atk ? 42 : (p.hit ? 26 : 12 + p.s * 5);
      const mouthIn = P([[cx - 70, 322], [cx + 70, 322], [cx + 62, 330 + open], [cx - 62, 330 + open]]);
      maw(ctx, mouthIn, { seed: 1841, glow: HIVEEYE, topTeeth: 0, botTeeth: 0 });
      // upper teeth row
      for (let i = 0; i < 8; i++) {
        if (i === 5) continue; // missing tooth
        const tx = cx - 68 + i * 17;
        const fang = (i === 0 || i === 7) ? 14 : 0;
        const tooth = P([[tx, 308], [tx + 15, 308], [tx + 13, 326], [tx + 7.5, 338 + fang], [tx + 2, 326]]);
        part(ctx, tooth, { seed: 1851 + i, tex: TEX.paper, tint: "#f6eedc", tintAlpha: 0.5, rim: 0, ow: 2.8, thick: false, shadow: false, dark: 0.6, light: 0 });
      }
      const jaw = wobblePoints(P([[cx - 96, 326 + open * 0.5], [cx - 70, 322 + open], [cx + 70, 322 + open], [cx + 96, 326 + open * 0.5], [cx + 86, 372 + open], [cx + 40, 396 + open], [cx - 40, 396 + open], [cx - 86, 372 + open]]), 1861, 1.6, true);
      part(ctx, jaw, { seed: 1861, tex: TEX.paper, tint: BOSSBONE, tintAlpha: 0.6, rim: 5, rimTint: "#f8f0dc", ow: 6, shadow: { dx: 6, dy: 9, blur: 6 },
        paint: function (c2) {
          c2.strokeStyle = C.marker; c2.lineWidth = 3.2;
          c2.beginPath(); c2.moveTo(cx + 18, 322 + open); c2.lineTo(cx + 8, 344 + open); c2.lineTo(cx + 24, 358 + open); c2.lineTo(cx + 10, 380 + open); c2.lineTo(cx + 20, 396 + open); c2.stroke();
        } });
      for (let i = 0; i < 7; i++) {
        const tx = cx - 60 + i * 18;
        const tooth = P([[tx, 330 + open], [tx + 14, 330 + open], [tx + 7, 312 + open - (i % 2) * 4]]);
        ctx.fillStyle = "#f6eedc"; beginClosed(ctx, tooth); ctx.fill(); ctx.strokeStyle = C.marker; ctx.lineWidth = 2.4; ctx.stroke();
      }
      fastener(ctx, cx - 92, 330 + open * 0.5, 6.5); fastener(ctx, cx + 92, 330 + open * 0.5, 6.5);
      // mandibles (chitin, serrated), pinned at the cheeks
      const md = p.atk ? 0.5 : (p.hit ? 0.3 : 0.1 + p.s * 0.06);
      [[-1, 1821], [1, 1831]].forEach(function (m) {
        const sd = m[0];
        joint(ctx, cx + sd * 108, 300, -sd * md, function () {
          const sp = bez([cx + sd * 104, 296], [cx + sd * 156, 340], [cx + sd * 124, 404], [cx + sd * 52, 398], 14);
          const rb = jag(ribbon(sp, 46, 4, { point: 12 }), m[1] + 1, 10, 3, function (q, n) { return n.y < -0.2 && q.y > 350; });
          part(ctx, rb, { seed: m[1], tex: TEX.kraftDk, tint: "#6a4416", tintAlpha: 0.8, rim: 4, rimTint: "#d8a858", shadow: { dx: 5, dy: 7, blur: 5, color: "rgba(0,0,0,0.6)" } });
        }, 7);
      });


      // bony hands gripping the stage
      [[-1, 1871], [1, 1881]].forEach(function (h) {
        const sd = h[0];
        const hx = cx + sd * 172, hy = fy - 34;
        const hp = K.blob(hx, hy, 34, 22, h[1], 12, 2);
        part(ctx, hp, { seed: h[1], tex: TEX.paper, tint: "#d8caa6", tintAlpha: 0.6, rim: 3, ow: 5 });
        for (let k = 0; k < 4; k++) {
          const fx = hx + sd * (-22 + k * 16), fy2 = hy + 6;
          part(ctx, ribbon(bez([fx, fy2], [fx + sd * 6, fy2 + 10], [fx + sd * 10, fy2 + 22], [fx + sd * 4, fy2 + 32], 5), 12, 2, { point: 5 }), { seed: h[1] + 3 + k, tex: TEX.paper, tint: "#efe4c8", tintAlpha: 0.5, rim: 0, ow: 3.2, thick: false, shadow: false, dark: 0.6 });
        }
        fastener(ctx, hx, hy - 6, 5);
      });
      ctx.restore();
    }
  };
})(typeof window !== "undefined" ? window : this);
