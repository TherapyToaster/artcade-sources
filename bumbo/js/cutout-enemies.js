/**
 * Skullz: Crumb Dungeon — menacing cardboard-cutout enemy standees.
 * Original designs: layered cardboard parts, brass-fastener joints, heavy marker,
 * scribble-hatch shadows, white paint-marker rim light, glowing marker eyes.
 * No gore, no blood. Jam (if any) is fruit jam. Honey and butter are gold/yellow.
 */
(function (global) {
  "use strict";
  const K = global.__CUTOUT_KIT;
  if (!K) { console.error("cutout-enemies: kit missing"); return; }
  const C = K.C, TEX = K.TEX;
  const piece = K.piece, blob = K.blob, wobbleRect = K.wobbleRect, wobbleEllipse = K.wobbleEllipse;
  const wobblePoints = K.wobblePoints;
  const strokeWobbly = K.strokeWobbly, scribbleHatch = K.scribbleHatch;
  const groundShadow = K.groundShadow, beginClosed = K.beginClosed, boundsOf = K.boundsOf;
  const rng = K.rng, makeCanvas = K.makeCanvas, handText = K.handText;

  // ---------- geometry ----------
  function P(arr) { return arr.map(function (p) { return { x: p[0], y: p[1] }; }); }
  function bez(p0, p1, p2, p3, n) {
    const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, u = 1 - t;
      out.push({
        x: u*u*u*p0[0] + 3*u*u*t*p1[0] + 3*u*t*t*p2[0] + t*t*t*p3[0],
        y: u*u*u*p0[1] + 3*u*u*t*p1[1] + 3*u*t*t*p2[1] + t*t*t*p3[1]
      });
    }
    return out;
  }
  // Tapered ribbon around a spine (array of {x,y}); returns closed polygon.
  function ribbon(spine, w0, w1, opts) {
    opts = opts || {};
    const L = [], R = [];
    const n = spine.length;
    for (let i = 0; i < n; i++) {
      const a = spine[Math.max(0, i - 1)], b = spine[Math.min(n - 1, i + 1)];
      let dx = b.x - a.x, dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len, ny = dx / len;
      const t = i / (n - 1);
      let w = (w0 + (w1 - w0) * t) / 2;
      if (opts.lumps) w *= 1 + Math.sin(t * opts.lumps * Math.PI + (opts.lumpPh || 0)) * 0.12;
      L.push({ x: spine[i].x + nx * w, y: spine[i].y + ny * w });
      R.push({ x: spine[i].x - nx * w, y: spine[i].y - ny * w });
    }
    const end = spine[n - 1];
    const tip = [];
    if (opts.point) {
      const a = spine[n - 2];
      const dx = end.x - a.x, dy = end.y - a.y, len = Math.hypot(dx, dy) || 1;
      tip.push({ x: end.x + dx / len * opts.point, y: end.y + dy / len * opts.point });
    } else if (w1 > 3) {
      const a = spine[n - 2];
      const ang = Math.atan2(end.y - a.y, end.x - a.x);
      for (let k = 1; k < 6; k++) {
        const aa = ang + Math.PI / 2 - (k / 6) * Math.PI;
        tip.push({ x: end.x + Math.cos(aa) * w1 / 2, y: end.y + Math.sin(aa) * w1 / 2 });
      }
    }
    return L.concat(tip, R.reverse());
  }
  // Jagged spikes along a polygon wherever pred(point, normal) is true.
  function jag(pts, seed, len, every, pred) {
    const r = rng(seed);
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const p = pts[i];
      out.push(p);
      if (i % every !== 0) continue;
      const q = pts[(i + 1) % n];
      const dx = q.x - p.x, dy = q.y - p.y;
      const l = Math.hypot(dx, dy) || 1;
      const nx = dy / l, ny = -dx / l;
      const m = { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      if (pred && !pred(m, { x: nx, y: ny })) continue;
      const L = len * (0.55 + r() * 0.8);
      const lean = (r() - 0.5) * 0.9;
      out.push({ x: m.x + nx * L + dx / l * L * lean, y: m.y + ny * L + dy / l * L * lean });
    }
    return out;
  }
  function rot(pts, cx, cy, a) {
    const ca = Math.cos(a), sa = Math.sin(a);
    return pts.map(function (p) {
      const dx = p.x - cx, dy = p.y - cy;
      return { x: cx + dx * ca - dy * sa, y: cy + dx * sa + dy * ca };
    });
  }
  function shift(pts, dx, dy) { return pts.map(function (p) { return { x: p.x + dx, y: p.y + dy }; }); }
  function scalePts(pts, cx, cy, sx, sy) {
    return pts.map(function (p) { return { x: cx + (p.x - cx) * sx, y: cy + (p.y - cy) * (sy == null ? sx : sy) }; });
  }

  // ---------- shading ----------
  // Heavy scribble shadow in the lower-right crescent of a piece (must be called inside its clip).
  function shadeHatch(ctx, pts, seed, k) {
    const b = boundsOf(pts);
    const d = Math.max(5, Math.min(18, Math.min(b.w, b.h) * 0.22)) * (k == null ? 1 : k);
    ctx.save();
    ctx.beginPath();
    ctx.rect(b.x - 400, b.y - 400, b.w + 800, b.h + 800);
    const sh = shift(pts, -d * 0.8, -d);
    ctx.moveTo(sh[0].x, sh[0].y);
    for (let i = 1; i < sh.length; i++) ctx.lineTo(sh[i].x, sh[i].y);
    ctx.closePath();
    ctx.clip("evenodd");
    ctx.fillStyle = "rgba(18,8,2,0.30)";
    ctx.fillRect(b.x - 20, b.y - 20, b.w + 40, b.h + 40);
    scribbleHatch(ctx, pts, { seed: seed + 61, density: 3.6, angle: -42, color: "rgba(10,5,0,0.75)", cross: true, width: 1.25, prob: 0.92 });
    ctx.restore();
  }
  // White paint-marker rim light on the upper-left edge (inside clip, before outline).
  function rimLight(ctx, pts, seed, strength) {
    if (strength === 0) return;
    const r = rng(seed + 77);
    ctx.save();
    ctx.beginPath();
    const b = boundsOf(pts);
    ctx.rect(b.x - 400, b.y - 400, b.w + 800, b.h + 800);
    const sh = shift(pts, 3.2, 4.2);
    ctx.moveTo(sh[0].x, sh[0].y);
    for (let i = 1; i < sh.length; i++) ctx.lineTo(sh[i].x, sh[i].y);
    ctx.closePath();
    ctx.clip("evenodd");
    ctx.strokeStyle = "rgba(255,252,240," + (strength || 0.92) + ")";
    ctx.lineWidth = 11;
    ctx.lineCap = "round";
    ctx.setLineDash([18 + r() * 20, 5 + r() * 6, 6 + r() * 8, 7 + r() * 5]);
    ctx.lineDashOffset = r() * 40;
    beginClosed(ctx, pts);
    ctx.stroke();
    ctx.restore();
  }

  // One cardboard part: heavy outline, torn rim, hatch shadow, rim light.
  function part(ctx, pts, o) {
    o = o || {};
    const seed = o.seed || 1;
    piece(ctx, pts, {
      seed: seed,
      tex: o.tex || TEX.kraft,
      tint: o.tint || C.kraft,
      tintAlpha: o.tintAlpha == null ? 0.82 : o.tintAlpha,
      rim: o.rim == null ? 4 : o.rim,
      rimAmp: o.rimAmp == null ? 3.4 : o.rimAmp,
      rimTint: o.rimTint,
      outlineWidth: o.ow || 5.6,
      outlineColor: o.oc,
      hatch: o.hatch === undefined ? { density: 8, cross: false, color: "rgba(20,10,4,0.2)" } : o.hatch,
      shade: o.shade,
      shadow: o.shadow === undefined ? { dx: 4, dy: 6, blur: 4, color: "rgba(0,0,0,0.55)" } : o.shadow,
      thickness: o.thick !== false, tdx: 2.6, tdy: 3.6,
      paint: function (c2, pp) {
        if (o.paint) o.paint(c2, pp);
        if (o.dark !== 0) shadeHatch(c2, pp, seed, o.dark);
        rimLight(c2, pp, seed, o.light);
      }
    });
    return pts;
  }

  // Brass split-pin paper fastener.
  function fastener(ctx, x, y, r) {
    r = r || 5;
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath(); ctx.arc(x + 1.2, y + 1.8, r + 0.6, 0, Math.PI * 2); ctx.fill();
    const g = ctx.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.1, x, y, r * 1.1);
    g.addColorStop(0, "#fff2b0"); g.addColorStop(0.35, "#e0b43c"); g.addColorStop(1, "#7a5410");
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = C.marker; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.strokeStyle = "rgba(60,36,6,0.8)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(x - r * 0.5, y + r * 0.15); ctx.lineTo(x + r * 0.5, y - r * 0.15); ctx.stroke();
    ctx.fillStyle = "rgba(255,255,240,0.95)";
    ctx.beginPath(); ctx.arc(x - r * 0.35, y - r * 0.4, r * 0.25, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  // Glowing angry eye drawn as marker highlight. side = -1 (viewer-left) or 1 (viewer-right).
  function glowEye(ctx, x, y, r, col, side, o) {
    o = o || {};
    ctx.save();
    // socket
    ctx.fillStyle = "#0c0604";
    ctx.beginPath(); ctx.ellipse(x, y, r * 1.55, r * 1.2, side * 0.25, 0, Math.PI * 2); ctx.fill();
    // glow halo (added light)
    ctx.globalCompositeOperation = "lighter";
    const g = ctx.createRadialGradient(x, y, 0, x, y, r * (o.halo || 3.4));
    g.addColorStop(0, hexA(col, 0.95)); g.addColorStop(0.3, hexA(col, 0.45)); g.addColorStop(1, hexA(col, 0));
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, r * (o.halo || 3.4), 0, Math.PI * 2); ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.translate(x, y);
    ctx.scale(side, 1);
    if (o.squint) {
      ctx.strokeStyle = col; ctx.lineWidth = r * 0.7; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-r, -r * 0.4); ctx.lineTo(r, r * 0.2); ctx.stroke();
      ctx.strokeStyle = "#fff8e0"; ctx.lineWidth = r * 0.25;
      ctx.beginPath(); ctx.moveTo(-r * 0.8, -r * 0.3); ctx.lineTo(r * 0.8, r * 0.15); ctx.stroke();
    } else {
      // angry almond: inner corner (toward nose, -x) low, outer corner high
      const eye = P([[-r * 1.05, r * 0.2], [-r * 0.3, -r * 0.35], [r * 0.95, -r * 0.8], [r * 1.1, -r * 0.1], [r * 0.4, r * 0.7], [-r * 0.6, r * 0.6]]);
      ctx.fillStyle = col;
      beginClosed(ctx, eye); ctx.fill();
      const g2 = ctx.createRadialGradient(r * 0.1, 0, 0, r * 0.1, 0, r);
      g2.addColorStop(0, "#fffbe8"); g2.addColorStop(0.5, hexA(col, 0.6)); g2.addColorStop(1, hexA(col, 0));
      ctx.fillStyle = g2; beginClosed(ctx, eye); ctx.fill();
      // slit pupil
      if (o.pupil !== false) {
        ctx.fillStyle = "#120804";
        ctx.beginPath(); ctx.ellipse(r * 0.2, 0, r * 0.18, r * 0.55, 0.15, 0, Math.PI * 2); ctx.fill();
      }
      ctx.strokeStyle = C.marker; ctx.lineWidth = 2.6; ctx.lineJoin = "round";
      beginClosed(ctx, eye); ctx.stroke();
      // marker highlight
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(-r * 0.25, -r * 0.15, r * 0.22, r * 0.14, -0.4, 0, Math.PI * 2); ctx.fill();
    }
    // brow slash (cardboard brow handled by caller); marker scowl
    if (o.brow !== false) {
      ctx.strokeStyle = C.marker; ctx.lineCap = "round"; ctx.lineWidth = r * 0.55;
      ctx.beginPath(); ctx.moveTo(-r * 1.4, -r * 0.55); ctx.lineTo(r * 1.3, -r * 1.45); ctx.stroke();
    }
    ctx.restore();
  }
  function hexA(hex, a) {
    const h = hex.replace("#", "");
    const n = parseInt(h.length === 3 ? h.split("").map(function (c) { return c + c; }).join("") : h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // Dark open maw with a warm inner glow and jagged cardboard teeth.
  function maw(ctx, pts, o) {
    o = o || {};
    const b = boundsOf(pts);
    ctx.save();
    beginClosed(ctx, pts);
    ctx.fillStyle = "#140805"; ctx.fill();
    ctx.clip();
    if (o.glow) {
      ctx.globalCompositeOperation = "lighter";
      const g = ctx.createRadialGradient(b.x + b.w / 2, b.y + b.h * 0.7, 1, b.x + b.w / 2, b.y + b.h * 0.7, Math.max(b.w, b.h) * 0.42);
      g.addColorStop(0, hexA(o.glow, 0.55)); g.addColorStop(1, hexA(o.glow, 0));
      ctx.fillStyle = g; ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.globalCompositeOperation = "source-over";
    }
    // throat hatch
    scribbleHatch(ctx, pts, { seed: (o.seed || 3) + 9, density: 4, color: "rgba(0,0,0,0.6)", cross: true, prob: 0.8 });
    const r = rng(o.seed || 3);
    const teethCol = o.teeth || C.bone;
    function row(y0, dir, n, x0, x1, len) {
      for (let i = 0; i < n; i++) {
        const u0 = i / n, u1 = (i + 1) / n;
        const ax = x0 + (x1 - x0) * u0, bx = x0 + (x1 - x0) * u1;
        const L = len * (0.6 + r() * 0.8);
        const tri = P([[ax, y0 - dir * 4], [bx, y0 - dir * 4], [(ax + bx) / 2 + (r() - 0.5) * 4, y0 + dir * L]]);
        ctx.fillStyle = teethCol; beginClosed(ctx, tri); ctx.fill();
        ctx.fillStyle = "rgba(60,40,20,0.35)";
        beginClosed(ctx, P([[(ax + bx) / 2, y0], [bx, y0 - dir * 4], [(ax + bx) / 2, y0 + dir * L]])); ctx.fill();
        ctx.strokeStyle = C.marker; ctx.lineWidth = 1.8; beginClosed(ctx, tri); ctx.stroke();
      }
    }
    if (o.topTeeth !== 0) row(b.y, 1, o.topTeeth || Math.max(3, (b.w / 13) | 0), b.x - 2, b.x + b.w + 2, o.toothLen || b.h * 0.32);
    if (o.botTeeth !== 0) row(b.y + b.h, -1, o.botTeeth || Math.max(3, (b.w / 16) | 0), b.x + b.w * 0.08, b.x + b.w * 0.92, (o.toothLen || b.h * 0.32) * 0.8);
    ctx.restore();
    strokeWobbly(ctx, pts, { width: 4.5, seed: (o.seed || 3) + 2, amp: 0.8 });
  }

  // Marker spark / energy zigzag.
  function zap(ctx, x0, y0, x1, y1, seed, col, w) {
    const r = rng(seed);
    const pts = [];
    const n = 6;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const j = (i === 0 || i === n) ? 0 : (r() - 0.5) * 16;
      const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1;
      pts.push({ x: x0 + dx * t + (-dy / l) * j, y: y0 + dy * t + (dx / l) * j });
    }
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.globalCompositeOperation = "lighter";
    ctx.strokeStyle = hexA(col, 0.35); ctx.lineWidth = (w || 3) * 3;
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    ctx.strokeStyle = C.marker; ctx.lineWidth = (w || 3) + 2.4;
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = (w || 3);
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = Math.max(1, (w || 3) * 0.35);
    ctx.beginPath(); pts.forEach(function (p, i) { i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y); }); ctx.stroke();
    ctx.restore();
  }

  // Rotate a sub-assembly about a fastener joint, then pin it.
  function joint(ctx, jx, jy, ang, fn, pinR) {
    ctx.save();
    ctx.translate(jx, jy); ctx.rotate(ang || 0); ctx.translate(-jx, -jy);
    fn(ctx);
    if (pinR !== 0) fastener(ctx, jx, jy, pinR || 5.5);
    ctx.restore();
  }

  function standBase(ctx, cx, fy, w, seed) {
    groundShadow(ctx, cx, fy + 8, w * 0.75, 15, 0.6);
    const tab = wobblePoints(P([[cx - w * 0.42, fy - 6], [cx + w * 0.42, fy - 6], [cx + w * 0.58, fy + 14], [cx - w * 0.58, fy + 14]]), seed, 1.2, true);
    piece(ctx, tab, {
      seed: seed, tex: TEX.kraftDk, tint: "#4a3018", tintAlpha: 0.6,
      rim: 3, rimAmp: 1.6, hatch: { density: 5, cross: false, color: "rgba(0,0,0,0.35)" },
      outlineWidth: 3.6, shadow: { dx: 2, dy: 3, blur: 3 }, thickness: true, tdx: 2, tdy: 3
    });
    return tab;
  }

  function poseOf(frame) {
    const idx = { idle0: 0, idle1: 1, idle2: 2, idle3: 3 }[frame];
    const ph = idx == null ? 0 : idx * Math.PI / 2;
    return {
      frame: frame, s: Math.sin(ph), c: Math.cos(ph),
      atk: frame === "attack" ? 1 : 0, hit: frame === "hit" ? 1 : 0
    };
  }

  const SPEC = {};   // kind -> { w, h, fy, frontH, inset:[l,t,r,b], draw(ctx, P) }

  function bake(kind, frame) {
    const sp = SPEC[kind];
    const { c, ctx } = makeCanvas(sp.w, sp.h);
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    const cx = sp.w / 2, fy = sp.fy;
    if (frame === "death") {
      // tipped-over standee with a popped fastener; no gore
      const src = bake(kind, "hit");
      ctx.save();
      ctx.translate(cx, fy);
      ctx.rotate(-0.55);
      ctx.scale(0.86, 0.86);
      ctx.globalAlpha = 0.9;
      ctx.drawImage(src, -cx, -fy);
      ctx.globalCompositeOperation = "source-atop";
      ctx.fillStyle = "rgba(20,12,6,0.45)";
      ctx.fillRect(-cx * 2, -fy * 2, sp.w * 3, sp.h * 3);
      ctx.restore();
      fastener(ctx, cx + 40, fy - 6, 5);
      fastener(ctx, cx - 54, fy - 2, 4);
      return c;
    }
    const pose = poseOf(frame);
    ctx.save();
    if (pose.hit) { ctx.translate(cx, fy); ctx.rotate(0.07); ctx.translate(-cx - 6, -fy); }
    sp.draw(ctx, pose, cx, fy);
    ctx.restore();
    if (sp.backlight) {
      // warm backlight halo so dark-toned standees separate from the dark stage
      const halo = makeCanvas(sp.w, sp.h);
      halo.ctx.shadowColor = sp.backlight; halo.ctx.shadowBlur = 16;
      halo.ctx.drawImage(c, 0, 0);
      halo.ctx.shadowBlur = 6; halo.ctx.drawImage(c, 0, 0);
      halo.ctx.globalCompositeOperation = "destination-out";
      halo.ctx.shadowBlur = 0; halo.ctx.drawImage(c, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = "destination-over"; ctx.drawImage(halo.c, 0, 0); ctx.restore();
    }
    return c;
  }

  global.__CUTOUT_ENEMIES = {
    SPEC: SPEC, bake: bake,
    FRAMES: ["idle0", "idle1", "idle2", "idle3", "hit", "attack", "death"],
    lib: { P: P, bez: bez, ribbon: ribbon, jag: jag, rot: rot, shift: shift, scalePts: scalePts,
      part: part, fastener: fastener, glowEye: glowEye, maw: maw, zap: zap, joint: joint,
      standBase: standBase, shadeHatch: shadeHatch, rimLight: rimLight, hexA: hexA }
  };
})(typeof window !== "undefined" ? window : this);
