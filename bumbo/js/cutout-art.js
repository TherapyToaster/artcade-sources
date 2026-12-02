/**
 * Skullz: Crumb Dungeon — cutout art (tiles, enemies, hero standee, stage, UI).
 * Original designs. Jam is fruit jam, never blood. No third-party art.
 */
(function (global) {
  "use strict";
  const K = global.__CUTOUT_KIT;
  if (!K) { console.error("cutout-art: kit missing"); return; }
  const C = K.C, TEX = K.TEX, TILE_PAL = K.TILE_PAL, W = K.W, H = K.H;
  const piece = K.piece, blob = K.blob, wobbleRect = K.wobbleRect, wobbleEllipse = K.wobbleEllipse;
  const wobblePoints = K.wobblePoints, tearOffset = K.tearOffset;
  const strokeWobbly = K.strokeWobbly, fillTextured = K.fillTextured, scribbleHatch = K.scribbleHatch;
  const groundShadow = K.groundShadow, dropShadow = K.dropShadow;
  const handText = K.handText, measureHand = K.measureHand;
  const paperPanel = K.paperPanel, stickTape = K.stickTape, cachedDraw = K.cachedDraw;
  const beginClosed = K.beginClosed, boundsOf = K.boundsOf, rng = K.rng, hashStr = K.hashStr;
  const makeCanvas = K.makeCanvas, fillTextured_ = K.fillTextured;

  const CACHE = { tiles: {}, enemies: {}, portraits: {}, stage: {}, signs: {}, ready: false };

  function poly() { return Array.prototype.slice.call(arguments).map(function (p) { return { x: p[0], y: p[1] }; }); }

  // ---------- TILES ----------
  function paintTileIcon(ctx, type, cx, cy, s) {
    // s ~ scale, 1 = ~40px icon
    const pal = TILE_PAL[type] || TILE_PAL.bone;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    if (type === "bone") {
      // femur-ish bone, original
      const p = wobblePoints(poly([-16*s,-5*s],[-6*s,-3*s],[6*s,-3*s],[16*s,-6*s],[18*s,0],[16*s,6*s],[6*s,3*s],[-6*s,3*s],[-16*s,5*s],[-18*s,0]), 11, 1.2, true);
      // knobs
      const a = wobbleEllipse(-17*s, -5*s, 7*s, 6*s, 12, 14, 0.8);
      const b = wobbleEllipse(-17*s,  5*s, 7*s, 6*s, 13, 14, 0.8);
      const c1 = wobbleEllipse( 17*s, -6*s, 7*s, 6*s, 14, 14, 0.8);
      const d = wobbleEllipse( 17*s,  6*s, 7*s, 6*s, 15, 14, 0.8);
      [p, a, b, c1, d].forEach(function (sh) {
        fillTextured(ctx, sh, TEX.paper, { tint: pal.fill, tintAlpha: 0.75 });
        strokeWobbly(ctx, sh, { width: 2.4 * s, color: C.marker, seed: 20, amp: 0.6, double: true });
      });
      scribbleHatch(ctx, p, { seed: 9, density: 6, color: "rgba(80,50,20,0.28)", cross: true });
    } else if (type === "ember") {
      // flame tongues
      const flame = blob(0, 2*s, 11*s, 16*s, 31, 20, 1.4);
      // point the top
      flame[0].y -= 6*s; flame[1].y -= 3*s;
      fillTextured(ctx, flame, TEX.kraft, { tint: pal.fill, tintAlpha: 0.88, shade: { hi: "rgba(255,200,80,0.35)", lo: "rgba(80,20,0,0.3)", dy: -0.6 } });
      const inner = blob(0, 5*s, 6*s, 8*s, 32, 14, 1);
      fillTextured(ctx, inner, TEX.paper, { tint: C.butterLt, tintAlpha: 0.7 });
      scribbleHatch(ctx, flame, { seed: 10, density: 6, angle: -70, color: "rgba(80,20,0,0.3)", cross: false });
      strokeWobbly(ctx, flame, { width: 2.6 * s, color: C.marker, seed: 33, amp: 0.9 });
    } else if (type === "crumb") {
      // toast slice with a bite
      const toast = wobbleRect(-14*s, -14*s, 28*s, 26*s, 41, 1.4, 5*s);
      // bite on top-right
      const bite = [];
      for (let i = 0; i < toast.length; i++) {
        const p = toast[i];
        if (p.x > 4*s && p.y < -4*s) {
          bite.push({ x: p.x - 4*s - Math.sin(p.y)*2*s, y: p.y + 5*s });
        } else bite.push(p);
      }
      fillTextured(ctx, bite, TEX.kraft, { tint: C.crumbDk, tintAlpha: 0.7 }); // crust
      const inner = wobbleRect(-10*s, -10*s, 20*s, 19*s, 42, 1.1, 3*s);
      fillTextured(ctx, inner, TEX.paper, { tint: C.crumbLt, tintAlpha: 0.75 });
      // sesame
      ctx.fillStyle = C.kraftDeep;
      const r = rng(44);
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.ellipse((r()-0.5)*16*s, (r()-0.5)*12*s, 1.2*s, 0.7*s, r()*3, 0, Math.PI*2);
        ctx.fill();
      }
      strokeWobbly(ctx, bite, { width: 2.5*s, color: C.marker, seed: 45, amp: 0.8 });
    } else if (type === "butter") {
      // foil wrapper + pat
      const wrap = wobbleRect(-15*s, -8*s, 30*s, 18*s, 51, 1.2, 2*s);
      fillTextured(ctx, wrap, TEX.paper, { tint: "#d8d4c8", tintAlpha: 0.7 });
      strokeWobbly(ctx, wrap, { width: 1.8*s, color: C.inkSoft, seed: 52, amp: 0.5, double: false });
      // wrapper stripes
      ctx.strokeStyle = "rgba(80,80,90,0.25)";
      ctx.lineWidth = 1;
      for (let i = -10; i < 12; i += 4) {
        ctx.beginPath(); ctx.moveTo(i*s, -7*s); ctx.lineTo(i*s+3*s, 8*s); ctx.stroke();
      }
      const pat = wobbleRect(-11*s, -11*s, 22*s, 14*s, 53, 1.1, 2*s);
      fillTextured(ctx, pat, TEX.yellowCard, { tint: pal.fill, tintAlpha: 0.7, shade: { hi: "rgba(255,255,200,0.4)", lo: "rgba(140,110,20,0.25)" } });
      // ridges
      strokeWobbly(ctx, [{x:-8*s,y:-6*s},{x:-8*s,y:0}], { width: 1.2*s, color: C.butterDk, seed: 54, closed: false, double: false, amp: 0.4 });
      strokeWobbly(ctx, [{x:-2*s,y:-6*s},{x:-2*s,y:0}], { width: 1.2*s, color: C.butterDk, seed: 55, closed: false, double: false, amp: 0.4 });
      strokeWobbly(ctx, [{x:4*s,y:-6*s},{x:4*s,y:0}], { width: 1.2*s, color: C.butterDk, seed: 56, closed: false, double: false, amp: 0.4 });
      strokeWobbly(ctx, pat, { width: 2.4*s, color: C.marker, seed: 57, amp: 0.7 });
    } else if (type === "jam") {
      // fruit-jam jar — magenta/strawberry, green leaf, NEVER blood
      const jar = wobblePoints(poly(
        [-10*s, -6*s],[10*s, -6*s],[12*s, 12*s],[8*s, 16*s],[-8*s, 16*s],[-12*s, 12*s]
      ), 61, 1.0, true);
      fillTextured(ctx, jar, TEX.paper, { tint: "#e8f0ee", tintAlpha: 0.55 });
      const jam = wobblePoints(poly(
        [-9*s, 0],[9*s, 0],[10*s, 11*s],[7*s, 15*s],[-7*s, 15*s],[-10*s, 11*s]
      ), 62, 0.9, true);
      fillTextured(ctx, jam, TEX.paper, { tint: C.jam, tintAlpha: 0.8, shade: { hi: "rgba(255,180,210,0.4)", lo: "rgba(80,10,50,0.25)" } });
      // seeds (dark magenta, not black-red)
      ctx.fillStyle = C.jamDk;
      const r = rng(63);
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.ellipse((r()-0.5)*12*s, 5*s+(r()-0.5)*8*s, 1.1*s, 0.7*s, r()*2, 0, Math.PI*2);
        ctx.fill();
      }
      const lid = wobbleRect(-11*s, -12*s, 22*s, 8*s, 64, 0.9, 2*s);
      fillTextured(ctx, lid, TEX.kraft, { tint: C.gold, tintAlpha: 0.55 });
      // strawberry leaf on lid
      const leaf = blob(0, -16*s, 5*s, 4*s, 65, 10, 1);
      fillTextured(ctx, leaf, TEX.paper, { tint: C.jamLeaf, tintAlpha: 0.85 });
      strokeWobbly(ctx, leaf, { width: 1.5*s, color: C.marker, seed: 66, amp: 0.5, double: false });
      strokeWobbly(ctx, jar, { width: 2.4*s, color: C.marker, seed: 67, amp: 0.7 });
      strokeWobbly(ctx, lid, { width: 2.2*s, color: C.marker, seed: 68, amp: 0.6 });
    } else if (type === "spark") {
      // lightning bolt
      const bolt = wobblePoints(poly(
        [2*s, -18*s],[8*s, -18*s],[2*s, -2*s],[10*s, -2*s],[-4*s, 18*s],[0*s, 2*s],[-8*s, 2*s]
      ), 71, 1.1, true);
      fillTextured(ctx, bolt, TEX.paper, { tint: C.sparkLt, tintAlpha: 0.8, shade: { hi: "rgba(255,255,255,0.45)", lo: "rgba(20,60,70,0.25)" } });
      scribbleHatch(ctx, bolt, { seed: 72, density: 6, angle: 20, color: "rgba(10,50,60,0.25)", cross: false });
      strokeWobbly(ctx, bolt, { width: 2.5*s, color: C.marker, seed: 73, amp: 0.8 });
    } else if (type === "wild") {
      // small craft skull
      const cr = wobbleEllipse(0, -2*s, 13*s, 12*s, 81, 18, 1);
      fillTextured(ctx, cr, TEX.paper, { tint: C.wildLt, tintAlpha: 0.7 });
      const jaw = wobbleRect(-8*s, 6*s, 16*s, 8*s, 82, 0.9, 2*s);
      fillTextured(ctx, jaw, TEX.paper, { tint: C.wildLt, tintAlpha: 0.7 });
      // eyes
      ctx.fillStyle = C.marker;
      beginClosed(ctx, wobbleEllipse(-5*s, -3*s, 3*s, 3.4*s, 83, 8, 0.4)); ctx.fill();
      beginClosed(ctx, wobbleEllipse( 5*s, -3*s, 3*s, 3.4*s, 84, 8, 0.4)); ctx.fill();
      // nose
      ctx.beginPath(); ctx.moveTo(0, 1*s); ctx.lineTo(-2*s, 5*s); ctx.lineTo(2*s, 5*s); ctx.closePath(); ctx.fill();
      strokeWobbly(ctx, cr, { width: 2.4*s, color: C.marker, seed: 85, amp: 0.7 });
      strokeWobbly(ctx, jaw, { width: 2.2*s, color: C.marker, seed: 86, amp: 0.6 });
      // teeth ticks
      ctx.strokeStyle = C.marker; ctx.lineWidth = 1.3*s;
      ctx.beginPath(); ctx.moveTo(-4*s, 8*s); ctx.lineTo(-4*s, 13*s);
      ctx.moveTo(0, 8*s); ctx.lineTo(0, 13*s);
      ctx.moveTo(4*s, 8*s); ctx.lineTo(4*s, 13*s); ctx.stroke();
    }
    ctx.restore();
  }

  function bakeTile(type) {
    const { c, ctx } = makeCanvas(128, 128);
    const body = wobbleRect(16, 16, 96, 96, hashStr(type) + 3, 3.2, 10);
    groundShadow(ctx, 64, 114, 44, 10, 0.35);
    piece(ctx, body, {
      seed: hashStr(type),
      tex: TEX.kraft,
      tint: TILE_PAL[type] ? TILE_PAL[type].paper : C.paper,
      tintAlpha: 0.55,
      rim: 7, rimAmp: 3.5,
      rimTex: TEX.paper,
      hatch: { density: 9, cross: true, color: "rgba(40,24,10,0.2)" },
      outlineWidth: 4.2,
      shade: { hi: "rgba(255,255,240,0.22)", lo: "rgba(50,28,10,0.28)" },
      paint: function (c2) { paintTileIcon(c2, type, 64, 64, 1.55); }
    });
    return c;
  }

  function drawTileFace(ctx, type, ox, oy, size, locked, pulse) {
    const spr = CACHE.tiles[type];
    ctx.save();
    const cx = ox + size / 2, cy = oy + size / 2;
    ctx.translate(cx, cy);
    if (locked) {
      ctx.rotate(-0.03);
      ctx.globalAlpha = 0.95;
    } else if (pulse) {
      const bob = Math.sin(pulse * 3 + (type ? type.length : 0)) * 0.8;
      ctx.translate(0, bob);
      ctx.rotate(Math.sin(pulse * 1.4) * 0.015);
    }
    if (spr) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, -size * 0.58, -size * 0.58, size * 1.16, size * 1.16);
    } else {
      // live fallback
      const pts = wobbleRect(-size*0.48, -size*0.48, size*0.96, size*0.96, 1, 2, 6);
      piece(ctx, pts, { seed: 1, tint: (TILE_PAL[type]||{}).paper, rim: 4, outlineWidth: 2.5 });
      paintTileIcon(ctx, type, 0, 0, size / 48);
    }
    if (locked) {
      ctx.strokeStyle = C.kraftDeep;
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(-size*0.42, -size*0.42, size*0.84, size*0.84);
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  // ---------- ENEMIES ----------
  function standTab(ctx, cx, y, w, seed) {
    const tab = wobblePoints(poly([cx-w*0.4, y-4],[cx+w*0.4, y-4],[cx+w*0.55, y+14],[cx-w*0.55, y+14]), seed, 1.2, true);
    piece(ctx, tab, {
      seed: seed, tex: TEX.kraft2, tint: C.kraft, tintAlpha: 0.4,
      rim: 3, rimAmp: 1.6, hatch: { density: 8, cross: false, color: "rgba(40,20,8,0.2)" },
      outlineWidth: 2.4, shadow: { dx: 2, dy: 3, blur: 3 }, thickness: false
    });
    // corrugation on tab front
    scribbleHatch(ctx, tab, { seed: seed+1, density: 5, angle: 90, color: "rgba(90,60,28,0.22)", cross: false, prob: 0.9 });
    return tab;
  }

  function bakeCrustGremlin(frame) {
    const { c, ctx } = makeCanvas(256, 280);
    const bob = { idle0: 0, idle1: -3, idle2: 0, idle3: 3, hit: -5, death: 10 }[frame] || 0;
    const lean = { hit: 6, death: 10 }[frame] || 0;
    const mohawkNudge = { idle1: -3, idle3: 3, hit: 5 }[frame] || 0;
    ctx.translate(lean, bob);
    groundShadow(ctx, 128, 258, 58, 14, 0.4);
    standTab(ctx, 128, 236, 70, 101);

    if (frame === "death") {
      // crumbled chunks
      [[90,200,22],[130,210,18],[110,180,24],[160,200,14],[80,190,14]].forEach(function (ch, i) {
        const b = blob(ch[0], ch[1], ch[2], ch[2]*0.8, 110+i, 12, 1.6);
        piece(ctx, b, { seed: 110+i, tex: TEX.kraft, tint: C.crumb, tintAlpha: 0.7, rim: 4, outlineWidth: 2.6, shadow: { dx: 2, dy: 3, blur: 3 } });
      });
      return c;
    }

    // legs
    function leg(x, y, seed) {
      const lg = wobbleRect(x, y, 16, 36, seed, 1.3, 3);
      piece(ctx, lg, { seed: seed, tex: TEX.kraft2, tint: C.crumbDk, tintAlpha: 0.75, rim: 3, outlineWidth: 2.6, shadow: false, thickness: false, hatch: { density: 7, cross: false } });
      const ft = wobbleEllipse(x+10, y+36, 14, 6, seed+1, 12, 0.8);
      piece(ctx, ft, { seed: seed+1, tex: TEX.kraft, tint: C.crumb, tintAlpha: 0.7, rim: 2, outlineWidth: 2.2, shadow: false, thickness: false, hatch: false });
    }
    leg(92, 198, 120);
    leg(148, 198, 121);

    // loaf body
    const body = blob(128, 168, 54, 42, 130, 22, 2.2);
    piece(ctx, body, {
      seed: 130, tex: TEX.kraft, tint: C.crumbLt, tintAlpha: 0.78,
      rim: 7, rimAmp: 3.4, outlineWidth: 5.2,
      hatch: { density: 7, cross: true, color: "rgba(60,30,10,0.32)" },
      shade: { hi: "rgba(255,220,160,0.28)", lo: "rgba(60,30,10,0.3)" },
      paint: function (c2) {
        // sesame seeds
        const r = rng(135);
        c2.fillStyle = C.kraftDeep;
        c2.strokeStyle = C.marker;
        c2.lineWidth = 0.8;
        for (let i = 0; i < 11; i++) {
          const sx = 128 + (r()-0.5)*80, sy = 168 + (r()-0.5)*50;
          c2.beginPath(); c2.ellipse(sx, sy, 3.2, 1.8, r()*3, 0, Math.PI*2);
          c2.fill(); c2.stroke();
        }
      }
    });

    // skinny arms
    function arm(x, y, up, flip, seed) {
      ctx.save();
      ctx.translate(x, y);
      if (flip) ctx.scale(-1, 1);
      const upN = up ? -10 : 4;
      const armP = wobblePoints(poly([0,0],[28,4+upN],[34,28+upN],[24,30+upN],[18,10+upN],[-2,8]), seed, 1.3, true);
      piece(ctx, armP, { seed: seed, tex: TEX.kraft2, tint: C.crumbDk, tintAlpha: 0.7, rim: 3, outlineWidth: 2.6, shadow: false, thickness: false, hatch: { density: 8, cross: false } });
      const fist = blob(32, 32+upN, 9, 9, seed+2, 10, 1);
      piece(ctx, fist, { seed: seed+2, tex: TEX.kraft, tint: C.crumb, tintAlpha: 0.7, rim: 2, outlineWidth: 2.2, shadow: false, thickness: false, hatch: false });
      ctx.restore();
    }
    const armUp = (String(frame).indexOf("idle") === 0 && frame !== "idle2");
    arm(78, 150, false, true, 140);
    arm(178, 148, armUp, false, 141);

    // head
    const head = blob(128, 108, 34, 32, 150, 18, 1.8);
    piece(ctx, head, {
      seed: 150, tex: TEX.kraft, tint: C.crumbLt, tintAlpha: 0.8,
      rim: 6, outlineWidth: 4.6,
      hatch: { density: 8, color: "rgba(70,35,10,0.26)", cross: true },
      shade: { hi: "rgba(255,230,180,0.3)", lo: "rgba(70,35,10,0.25)" }
    });

    // mohawk — three jagged crust spikes, burnt tips
    function spike(x, top, w, seed) {
      const baseY = 86;
      const sp = wobblePoints(poly([x-w, baseY],[x+w, baseY],[x+w*0.25, top],[x-w*0.15, top+6]), seed, 1.8, true);
      piece(ctx, sp, {
        seed: seed, tex: TEX.kraft2, tint: C.crumbDk, tintAlpha: 0.8,
        rim: 3, outlineWidth: 2.8, shadow: false, thickness: false,
        hatch: { density: 5, angle: -80, cross: false, color: "rgba(30,10,4,0.35)" },
        paint: function (c2) {
          // burnt tip
          const tip = blob(x, top+8, w*0.55, 10, seed+3, 8, 1);
          fillTextured(c2, tip, TEX.kraftDk, { tint: C.kraftDeep, tintAlpha: 0.7 });
        }
      });
    }
    spike(108, 38, 11, 160);
    spike(128, 22 + mohawkNudge, 13, 161);
    spike(148, 40, 11, 162);

    // face — angry marker
    const blink = frame === "idle3";
    ctx.save();
    ctx.lineJoin = "round"; ctx.lineCap = "round";
    // brows
    strokeWobbly(ctx, [{x:108,y:96},{x:122,y:100}], { width: 3.2, color: C.marker, seed: 170, closed: false, double: false, amp: 0.6 });
    strokeWobbly(ctx, [{x:148,y:96},{x:134,y:100}], { width: 3.2, color: C.marker, seed: 171, closed: false, double: false, amp: 0.6 });
    if (blink) {
      strokeWobbly(ctx, [{x:110,y:108},{x:122,y:108}], { width: 2.6, color: C.marker, seed: 172, closed: false, double: false, amp: 0.4 });
      strokeWobbly(ctx, [{x:146,y:108},{x:134,y:108}], { width: 2.6, color: C.marker, seed: 173, closed: false, double: false, amp: 0.4 });
    } else {
      // white eyes with ink pupils + yellow gleam (toasty accent, small)
      function eye(x, y) {
        const e = wobbleEllipse(x, y, 8, 8, 174+x, 10, 0.4);
        fillTextured(ctx, e, TEX.paper, { flat: "#f4eedc" });
        strokeWobbly(ctx, e, { width: 2.1, color: C.marker, seed: 175, amp: 0.3, double: false });
        ctx.fillStyle = C.marker;
        ctx.beginPath(); ctx.ellipse(x+1, y+1, 3.4, 3.8, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = C.gold;
        ctx.beginPath(); ctx.ellipse(x-2, y-2, 1.5, 1.5, 0, 0, Math.PI*2); ctx.fill();
      }
      eye(114, 108);
      eye(142, 108);
    }
    // grimace mouth
    const mouth = wobblePoints(poly([116,124],[128,130],[140,124],[138,132],[128,136],[118,132]), 180, 0.8, true);
    fillTextured(ctx, mouth, TEX.kraftDk, { tint: C.kraftDeep, tintAlpha: 0.8 });
    strokeWobbly(ctx, mouth, { width: 2.2, color: C.marker, seed: 181, amp: 0.5, double: false });
    ctx.restore();
    return c;
  }

  function bakeButterSlime(frame) {
    const { c, ctx } = makeCanvas(256, 280);
    const drip = { idle0: 10, idle1: 18, idle2: 26, idle3: 14, hit: 6, death: 0 }[frame] || 12;
    const squash = frame === "hit" ? 1.18 : 1;
    groundShadow(ctx, 128, 258, 72, 16, 0.38);
    standTab(ctx, 128, 238, 80, 201);

    if (frame === "death") {
      const puddle = blob(128, 220, 90, 22, 210, 18, 2);
      piece(ctx, puddle, { seed: 210, tex: TEX.yellowCard, tint: C.butter, tintAlpha: 0.75, rim: 5, outlineWidth: 3.2,
        hatch: { density: 8, color: "rgba(100,80,10,0.22)" } });
      // simple eyes
      ctx.fillStyle = C.marker;
      ctx.fillRect(104, 214, 12, 3); ctx.fillRect(140, 214, 12, 3);
      return c;
    }

    const cy = 168 + (frame === "hit" ? 10 : 0);
    const rx = 78 * squash, ry = 52 / squash;

    // puddle base
    const puddle = blob(128, 230, 86, 16, 220, 16, 1.6);
    piece(ctx, puddle, { seed: 220, tex: TEX.yellowCard, tint: C.butterDk, tintAlpha: 0.55, rim: 3, outlineWidth: 2.2,
      shadow: false, thickness: false, hatch: false });

    // main mound
    const body = blob(128, cy, rx, ry, 221, 24, 2.4);
    piece(ctx, body, {
      seed: 221, tex: TEX.yellowCard, tint: C.butter, tintAlpha: 0.7,
      rim: 6, rimAmp: 3, outlineWidth: 4.4,
      hatch: { density: 8, angle: -30, cross: true, color: "rgba(110,85,10,0.22)" },
      shade: { hi: "rgba(255,255,210,0.4)", lo: "rgba(140,110,20,0.3)", dy: 0.85 },
      paint: function (c2) {
        // glossy highlight
        const hi = blob(100, cy-18, 22, 12, 222, 10, 1);
        fillTextured(c2, hi, TEX.paper, { tint: C.butterLt, tintAlpha: 0.45 });
      }
    });

    // drips (yellow butter, never red)
    function dripDrop(x, len, seed) {
      const d = wobblePoints(poly([x-6, 210],[x+7, 210],[x+6, 210+len],[x, 222+len],[x-5, 210+len]), seed, 1.2, true);
      piece(ctx, d, { seed: seed, tex: TEX.yellowCard, tint: C.butter, tintAlpha: 0.75, rim: 3, outlineWidth: 2.4, shadow: false, thickness: false, hatch: false });
    }
    dripDrop(86, drip, 230);
    dripDrop(168, drip * 0.75, 231);

    // wax-paper wrapper perched on top
    const wrap = wobbleRect(86, cy - ry - 8, 84, 28, 240, 1.6, 3);
    piece(ctx, wrap, {
      seed: 240, tex: TEX.paper, tint: "#e8e4d6", tintAlpha: 0.55,
      rim: 3, outlineWidth: 2.4, shadow: { dx: 2, dy: 2, blur: 2 },
      hatch: { density: 10, angle: 15, cross: false, color: "rgba(80,80,70,0.15)" },
      paint: function (c2) {
        handText(c2, "BUTTER", 128, cy - ry + 2, { size: 13, font: "marker", color: C.inkSoft, align: "center", baseline: "middle" });
      }
    });
    // folded flap
    const flap = wobblePoints(poly([160, cy-ry-6],[188, cy-ry-16],[186, cy-ry+10],[162, cy-ry+14]), 241, 1.1, true);
    piece(ctx, flap, { seed: 241, tex: TEX.paper, tint: "#ddd6c4", tintAlpha: 0.5, rim: 2, outlineWidth: 2, shadow: false, thickness: false, hatch: false });

    // face
    const blink = frame === "idle2";
    if (blink) {
      strokeWobbly(ctx, [{x:108,y:cy-10},{x:122,y:cy-10}], { width: 2.8, color: C.marker, seed: 250, closed: false, double: false, amp: 0.3 });
      strokeWobbly(ctx, [{x:138,y:cy-10},{x:152,y:cy-10}], { width: 2.8, color: C.marker, seed: 251, closed: false, double: false, amp: 0.3 });
    } else {
      function eye(x, y) {
        const e = wobbleEllipse(x, y, 9, 10, 252+x, 10, 0.4);
        fillTextured(ctx, e, TEX.paper, { flat: "#fbf6e0" });
        strokeWobbly(ctx, e, { width: 2.2, color: C.marker, seed: 253, amp: 0.3, double: false });
        ctx.fillStyle = C.marker;
        ctx.beginPath(); ctx.ellipse(x+1, y+1, 4, 4.5, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.ellipse(x-2, y-2, 1.8, 1.8, 0, 0, Math.PI*2); ctx.fill();
      }
      eye(114, cy-10);
      eye(146, cy-10);
    }
    // smile
    strokeWobbly(ctx, [{x:116,y:cy+10},{x:128,y:cy+16},{x:144,y:cy+10}], { width: 2.6, color: C.marker, seed: 254, closed: false, double: false, amp: 0.5 });
    return c;
  }

  function hexagon(cx, cy, r, seed) {
    const pts = [];
    for (let i = 0; i < 6; i++) {
      const a = Math.PI / 6 + i * Math.PI / 3;
      pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
    }
    return wobblePoints(pts, seed, 1.1, true);
  }

  function bakeHiveSkull(frame) {
    const { c, ctx } = makeCanvas(320, 360);
    const pulse = { idle0: 0, idle1: 3, idle2: 0, idle3: -3, hit: 5, death: 0 }[frame] || 0;
    ctx.translate(0, pulse * 0.3);
    groundShadow(ctx, 160, 338, 90, 18, 0.45);
    standTab(ctx, 160, 316, 100, 301);

    if (frame === "death") {
      [[110,250,28],[160,270,24],[210,248,26],[140,300,18],[190,300,18]].forEach(function (ch, i) {
        const h = hexagon(ch[0], ch[1], ch[2], 310+i);
        piece(ctx, h, { seed: 310+i, tex: TEX.kraft, tint: i===0?C.honey:C.bone, tintAlpha: 0.7, rim: 4, outlineWidth: 2.8, shadow: { dx: 2, dy: 3, blur: 3 } });
      });
      return c;
    }

    // insectoid legs — spindly cardboard strips, varied silhouettes
    function leg(x0, y0, x1, y1, x2, y2, seed) {
      const p = wobblePoints(poly(
        [x0-5,y0],[x0+5,y0],[x1+6,y1],[x2+8,y2],[x2-6,y2],[x1-5,y1]
      ), seed, 1.4, true);
      piece(ctx, p, { seed: seed, tex: TEX.kraftDk, tint: C.boneDk, tintAlpha: 0.7, rim: 3, outlineWidth: 2.6, shadow: false, thickness: false, hatch: { density: 6, angle: 20, cross: false } });
    }
    leg(100, 230, 70, 270, 48, 310, 320);
    leg(120, 240, 100, 280, 86, 314, 321);
    leg(220, 230, 250, 270, 272, 310, 322);
    leg(200, 240, 220, 280, 234, 314, 323);
    // upper arms / mandibles
    leg(90, 180, 50, 200, 36, 230, 324);
    leg(230, 180, 270, 200, 284, 230, 325);

    // main skull
    const cranium = blob(160, 168, 86, 78, 330, 26, 2.2);
    piece(ctx, cranium, {
      seed: 330, tex: TEX.kraft, tint: C.bone, tintAlpha: 0.62,
      rim: 7, rimAmp: 3.5, outlineWidth: 5.0,
      hatch: { density: 8, cross: true, color: "rgba(70,50,25,0.22)" },
      shade: { hi: "rgba(255,250,230,0.3)", lo: "rgba(70,50,20,0.3)" }
    });
    const jaw = wobblePoints(poly([110,210],[210,210],[222,250],[200,272],[160,280],[120,272],[98,250]), 331, 1.6, true);
    piece(ctx, jaw, {
      seed: 331, tex: TEX.kraft, tint: C.bone, tintAlpha: 0.62,
      rim: 5, outlineWidth: 4.2,
      hatch: { density: 9, cross: false, color: "rgba(70,50,25,0.2)" }
    });

    // honeycomb crown — 7 hex cells, amber honey (not blood)
    const cells = [
      [160, 96, 22, true],
      [128, 80, 16, false],
      [192, 80, 16, false],
      [108, 108, 15, false],
      [212, 108, 15, false],
      [132, 118, 14, false],
      [188, 118, 14, false]
    ];
    cells.forEach(function (cl, i) {
      const hx = cl[0] + (i % 2 === 0 ? pulse : -pulse * 0.4);
      const hxg = hexagon(hx, cl[1], cl[2], 340+i);
      piece(ctx, hxg, {
        seed: 340+i, tex: TEX.yellowCard,
        tint: cl[3] ? C.honey : C.honeyLt,
        tintAlpha: 0.75,
        rim: 3, outlineWidth: 2.4, shadow: false, thickness: false,
        hatch: { density: 7, angle: -50, cross: false, color: "rgba(90,60,0,0.25)" },
        shade: { hi: "rgba(255,230,120,0.4)", lo: "rgba(100,70,0,0.3)" }
      });
    });

    // honey drip from a side cell — golden amber, never red
    const drip = wobblePoints(poly([214,122],[226,122],[224,122+28+pulse],[218,138+pulse],[212,122+24]), 350, 1, true);
    piece(ctx, drip, { seed: 350, tex: TEX.yellowCard, tint: C.honey, tintAlpha: 0.8, rim: 2, outlineWidth: 2, shadow: false, thickness: false, hatch: false });

    // face — empty craft sockets with amber glow (not gore)
    function socket(x, y, seed) {
      const s = blob(x, y, 18, 22, seed, 12, 1);
      fillTextured(ctx, s, TEX.kraftDk, { tint: C.ink, tintAlpha: 0.85 });
      strokeWobbly(ctx, s, { width: 2.8, color: C.marker, seed: seed, amp: 0.5, double: false });
      // amber glow
      const g = ctx.createRadialGradient(x+2, y+2, 1, x, y, 16);
      g.addColorStop(0, "rgba(239,204,96,0.65)");
      g.addColorStop(1, "rgba(212,160,23,0)");
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.ellipse(x, y, 10, 12, 0, 0, Math.PI*2); ctx.fill();
    }
    socket(132, 178, 360);
    socket(188, 178, 361);
    // triangular nose
    const nose = wobblePoints(poly([160,196],[150,218],[170,218]), 362, 0.7, true);
    fillTextured(ctx, nose, TEX.kraftDk, { tint: C.ink, tintAlpha: 0.8 });
    strokeWobbly(ctx, nose, { width: 2.2, color: C.marker, seed: 363, amp: 0.4, double: false });

    // teeth — marker rectangles on the jaw, clean craft look
    for (let i = 0; i < 6; i++) {
      const tx = 122 + i * 14;
      const tooth = wobbleRect(tx, 242, 10, 18, 370+i, 0.6, 1.2);
      fillTextured(ctx, tooth, TEX.paper, { tint: C.cream, tintAlpha: 0.7 });
      strokeWobbly(ctx, tooth, { width: 1.8, color: C.marker, seed: 371+i, amp: 0.35, double: false });
    }

    // antenna
    strokeWobbly(ctx, [{x:154,y:78},{x:148,y:42},{x:136,y:28}], { width: 3.4, color: C.marker, seed: 380, closed: false, double: false, amp: 1.2 });
    strokeWobbly(ctx, [{x:166,y:78},{x:174,y:40},{x:188,y:26}], { width: 3.4, color: C.marker, seed: 381, closed: false, double: false, amp: 1.2 });
    const kn1 = wobbleEllipse(134, 24, 8, 8, 382, 10, 0.5);
    const kn2 = wobbleEllipse(190, 22, 8, 8, 383, 10, 0.5);
    [kn1, kn2].forEach(function (kn, i) {
      piece(ctx, kn, { seed: 382+i, tex: TEX.yellowCard, tint: C.honey, tintAlpha: 0.75, rim: 2, outlineWidth: 2.2, shadow: false, thickness: false, hatch: false });
    });
    return c;
  }

  const ENEMY_BAKERS = {
    crust_gremlin: bakeCrustGremlin,
    butter_slime: bakeButterSlime,
    hive_skull: bakeHiveSkull
  };
  const ENEMY_FRAMES = ["idle0", "idle1", "idle2", "idle3", "hit", "death", "attack"];

  function bakeEnemies() {
    CACHE.enemies = {};
    const NE = global.__CUTOUT_ENEMIES;
    if (NE) {
      Object.keys(NE.SPEC).forEach(function (k) {
        CACHE.enemies[k] = {};
        NE.FRAMES.forEach(function (f) {
          try { CACHE.enemies[k][f] = NE.bake(k, f); }
          catch (e) { console.error("bake enemy", k, f, e); }
        });
      });
    }
    Object.keys(ENEMY_BAKERS).forEach(function (k) {
      if (CACHE.enemies[k]) return;
      CACHE.enemies[k] = {};
      ENEMY_FRAMES.forEach(function (f) {
        try { CACHE.enemies[k][f] = ENEMY_BAKERS[k](f); }
        catch (e) { console.error("bake enemy", k, f, e); }
      });
    });
  }

  function enemyFrameName(t, status) {
    status = status || {};
    if (status.dead || (status.deathT > 0 && status.hp <= 0)) return "death";
    if (status.hit && status.hit > 0) return "hit";
    if (status.atk && status.atk > 0) return "attack";
    return ENEMY_FRAMES[((t * 5) | 0) % 4];
  }

  const HEADER_CLEAR = 62;
  const BOSS_PULSE = 0.03;

  function layoutRef() {
    const L = global.Game && global.Game.LAYOUT;
    return L || { posY: [154, 188, 222], enemySize: 84 };
  }

  function enemyMetrics(kind, ox, oy, size) {
    size = size || 84;
    const NE = global.__CUTOUT_ENEMIES;
    const sp = NE && NE.SPEC[kind];
    const spr = CACHE.enemies[kind] && (CACHE.enemies[kind].idle0 || CACHE.enemies[kind].idle1);
    const feetX = ox + size / 2;
    let feetY = oy + size + 6;
    if (!sp || !spr) {
      const dw0 = size * 1.7, dh0 = dw0 * 1.1;
      return { feetX: feetX, feetY: feetY, dw: dw0, dh: dh0, imgX: feetX - dw0 / 2, imgY: feetY - dh0, x: feetX - dw0 / 2, y: feetY - dh0, w: dw0, h: dh0 };
    }
    const LY = layoutRef();
    const frontFeet = LY.posY[LY.posY.length - 1] + size + 6;
    const backFeet = LY.posY[0] + size + 6;
    if (sp.boss) feetY = frontFeet;                 // the boss towers from the front of the stage
    const u = Math.max(0, Math.min(1, (feetY - backFeet) / Math.max(1, frontFeet - backFeet)));
    const depth = sp.boss ? 1 : 0.84 + 0.16 * u;    // back rows read smaller
    // canvas-space: feet at sp.fy of sp.h; character height ~ frontH on screen
    let scale = (sp.frontH * depth) / (sp.fy - 20);
    const margin = sp.boss ? (1 + BOSS_PULSE) : 1.02;
    let imgY = feetY - sp.fy * scale * margin;
    if (imgY < HEADER_CLEAR) {
      scale = (feetY - HEADER_CLEAR) / (sp.fy * margin);
    }
    const dw = sp.w * scale, dh = sp.h * scale;
    const imgX = feetX - dw / 2;
    imgY = feetY - sp.fy * scale;
    const ins = sp.inset || [0, 0, 0, 0];
    const bx = imgX + dw * ins[0], by = imgY + dh * ins[1];
    const bw = dw * (1 - ins[0] - ins[2]), bh = (feetY + 6 - by) - dh * ins[3];
    // boss pulse grows from the feet: include it in the box
    const pulseTop = sp.boss ? (feetY - by) * BOSS_PULSE : 0;
    return { feetX: feetX, feetY: feetY, dw: dw, dh: dh, imgX: imgX, imgY: imgY, scale: scale,
      x: bx - (sp.boss ? bw * BOSS_PULSE / 2 : 0), y: by - pulseTop, w: bw * (1 + (sp.boss ? BOSS_PULSE : 0)), h: bh + pulseTop, boss: !!sp.boss };
  }

  function enemyBounds(kind, ox, oy, size) {
    return enemyMetrics(kind, ox, oy, size);
  }

  // Dramatic boss spotlight cone (cached bitmap, blitted each frame).
  function bossSpot(ctx, m, t) {
    const w = Math.round(m.w * 1.5), top = 56, h = Math.round(m.feetY + 26 - top);
    const x = Math.round(m.feetX - w / 2);
    cachedDraw(ctx, "bossSpot:" + x + "," + w + "," + h, x, top, w, h, 0, function (c2) {
      c2.save();
      c2.globalCompositeOperation = "lighter";
      const g = c2.createLinearGradient(0, top, 0, top + h);
      g.addColorStop(0, "rgba(255,214,120,0.28)");
      g.addColorStop(1, "rgba(255,190,90,0.10)");
      c2.fillStyle = g;
      c2.beginPath();
      c2.moveTo(m.feetX - w * 0.14, top); c2.lineTo(m.feetX + w * 0.14, top);
      c2.lineTo(x + w, top + h - 10); c2.lineTo(x, top + h - 10); c2.closePath(); c2.fill();
      const pool = c2.createRadialGradient(m.feetX, top + h - 14, 4, m.feetX, top + h - 14, w * 0.5);
      pool.addColorStop(0, "rgba(255,210,120,0.35)"); pool.addColorStop(1, "rgba(255,210,120,0)");
      c2.fillStyle = pool;
      c2.beginPath(); c2.ellipse(m.feetX, top + h - 14, w * 0.5, 22, 0, 0, Math.PI * 2); c2.fill();
      c2.restore();
    });
    // slow flicker on top
    ctx.save();
    ctx.globalAlpha = 0.08 + 0.06 * Math.sin((t || 0) * 3.1);
    ctx.globalCompositeOperation = "lighter";
    ctx.fillStyle = "#ffcc66";
    ctx.beginPath(); ctx.ellipse(m.feetX, m.feetY + 12, w * 0.42, 18, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawEnemy(ctx, kind, ox, oy, size, t, status) {
    status = status || {};
    const frames = CACHE.enemies[kind];
    const P = status.pose || null;
    const fn = (P && P.frame && frames && frames[P.frame]) ? P.frame : enemyFrameName(t, status);
    const spr = frames && (frames[fn] || frames.idle0);
    const m = enemyMetrics(kind, ox, oy, size);
    if (m.boss && !status.dead && (!P || P.alpha > 0)) bossSpot(ctx, m, t);
    // paper-puppet deaths (fold / tear / fall flat) live in anim.js
    if (status.dead && frames && global.ANIM && ANIM.drawEnemyDeath) {
      ANIM.drawEnemyDeath(ctx, kind, frames, m, status);
      return m;
    }
    if (P && P.alpha <= 0) return m;
    if (P && P.shadow) {
      ctx.save();
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = "#140c06";
      const sw = m.w * 0.42 * Math.max(0.5, 1 + P.dy / 160);
      ctx.beginPath(); ctx.ellipse(m.feetX + P.dx, m.feetY + 2, sw, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    const live = !status.dead;
    const sway = live ? Math.sin((t || 0) * 1.5 + ox * 0.01) * 0.012 : 0;
    let sc = 1;
    if (m.boss && live) sc = 1 + BOSS_PULSE * (0.5 + 0.5 * Math.sin((t || 0) * 2.4));
    if (!P && status.atk && status.atk > 0) sc *= 1 + Math.min(1, status.atk * 3) * 0.05;   // lunge toward the player
    ctx.save();
    if (status.stunned) ctx.translate(Math.sin((t || 0) * 22) * 2, 0);
    if (status.hit && status.hit > 0) ctx.translate((Math.random() - 0.5) * 4, 0);
    if (P) {
      // hinged from the feet like a standee on its stand
      ctx.globalAlpha *= P.alpha;
      ctx.translate(m.feetX + P.dx, m.feetY + P.dy);
      ctx.rotate(sway + P.rot);
      ctx.scale(sc * P.sx, sc * P.sy);
    } else {
      ctx.translate(m.feetX, m.feetY);
      ctx.rotate(sway);
      ctx.scale(sc, sc);
    }
    if (status.dead) ctx.globalAlpha = Math.max(0, 1 - (status.deathT || 0) / 0.55);
    if (spr) {
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(spr, m.imgX - m.feetX, m.imgY - m.feetY, m.dw, m.dh);
      if (status.hit && status.hit > 0) {
        // flash only the cutout's own pixels
        ctx.globalAlpha = Math.min(0.5, status.hit * 1.8);
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(spr, m.imgX - m.feetX, m.imgY - m.feetY, m.dw, m.dh);
      }
    }
    ctx.restore();
    if (status.stunned && global.SPR && SPR.drawStunStars) {
      SPR.drawStunStars(ctx, m.feetX, m.y + 14, t);
    }
    return m;
  }

  // ---------- HERO STANDEE ----------
  function standeeBounds(x, y, w, h, opts) {
    opts = opts || {};
    const compact = !!opts.compact;
    const noTab = !!opts.noTab || compact;
    const padX = compact ? 14 : 22;
    const padTop = compact ? 12 : 18;
    const padBot = noTab ? (compact ? 10 : 16) : (compact ? 18 : 28);
    return { x: x - padX, y: y - padTop, w: w + padX * 2, h: h + padTop + padBot };
  }

  function fitText(ctx, text, maxW, size, font) {
    text = String(text == null ? "" : text);
    if (!text) return "";
    size = size || 14;
    if (measureHand(ctx, text, size, font) <= maxW) return text;
    const ell = "...";
    let t = text;
    while (t.length > 1 && measureHand(ctx, t + ell, size, font) > maxW) {
      t = t.slice(0, -1);
    }
    return t.replace(/\s+$/, "") + ell;
  }

  let imgIds = 0;
  function drawPortraitStandee(ctx, img, x, y, w, h, t, selected, label, opts) {
    opts = opts || {};
    const compact = !!opts.compact;
    const animated = !compact && selected;
    if (img && !img.__cid) img.__cid = "i" + (++imgIds);
    const key = "stand:" + (img ? img.__cid : "none") + ":" + x + "," + y + "," + w + "," + h +
      (selected ? "S" : "") + (compact ? "C" : "") + (opts.noTab ? "N" : "") + ":" + (label || "");
    const tilt = animated ? Math.sin((t || 0) * 1.4) * 0.02 : 0;
    const bob = animated ? Math.sin((t || 0) * 2.2) * 1.5 : 0;
    const cx = x + w / 2, cy = y + h / 2;
    ctx.save();
    if (animated) {
      ctx.translate(cx, cy + bob);
      ctx.rotate(tilt);
      ctx.translate(-cx, -cy);
    }
    cachedDraw(ctx, key, x, y, w, h, 48, function (c2) {
      drawPortraitStandeeRaw(c2, img, x, y, w, h, 0, selected, label, opts);
    });
    ctx.restore();
  }

  function drawPortraitStandeeRaw(ctx, img, x, y, w, h, t, selected, label, opts) {
    opts = opts || {};
    const compact = !!opts.compact;
    const noTab = !!opts.noTab || compact;
    const seed = hashStr((label || "") + w + (compact ? "c" : "")) || 9;
    const tilt = compact ? 0 : (selected ? 0 : ((seed % 5) - 2) * 0.01);
    const bob = 0;
    ctx.save();
    const cx = x + w / 2, cy = y + h / 2;
    ctx.translate(cx, cy + bob);
    ctx.rotate(tilt);

    const cardW = w + (compact ? 10 : 18), cardH = h + (compact ? 12 : 28);
    const backing = wobbleRect(-cardW / 2, -cardH / 2, cardW, cardH, seed, 2.4, 6);
    groundShadow(ctx, 0, cardH / 2 + 8, cardW * 0.55, 10, selected ? 0.5 : 0.35);
    // cardboard backing
    piece(ctx, backing, {
      seed: seed,
      tex: TEX.kraft,
      tint: C.kraft,
      tintAlpha: 0.45,
      rim: compact ? 4 : 7, rimAmp: compact ? 2 : 3.4,
      rimTex: TEX.paper,
      hatch: { density: 8, cross: true, color: "rgba(50,28,10,0.22)" },
      outlineWidth: selected ? (compact ? 3.6 : 4.6) : (compact ? 3.0 : 3.8),
      outlineColor: C.marker,
      shade: { hi: "rgba(255,240,200,0.18)", lo: "rgba(50,28,10,0.28)" }
    });
    // stand tab (skipped in compact card portraits so text can sit cleanly beside)
    if (!noTab) {
      const tab = wobblePoints(poly([-w*0.28, cardH/2-6],[w*0.28, cardH/2-6],[w*0.36, cardH/2+14],[-w*0.36, cardH/2+14]), seed+2, 1, true);
      piece(ctx, tab, { seed: seed+2, tex: TEX.kraft2, tint: C.kraftMid, tintAlpha: 0.5, rim: 2.5, outlineWidth: 2.2, shadow: { dx: 1, dy: 2, blur: 2 }, thickness: false, hatch: { density: 5, angle: 90, cross: false } });
    }

    // white photo mat / torn paper around the print
    const mat = wobbleRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8, seed+4, 1.6, 3);
    fillTextured(ctx, mat, TEX.paper, { tint: C.cream, tintAlpha: 0.5 });
    strokeWobbly(ctx, mat, { width: 1.6, color: C.kraftDk, seed: seed+5, amp: 0.6, double: false });

    // the printed SkulRz image itself
    ctx.save();
    beginClosed(ctx, wobbleRect(-w / 2, -h / 2, w, h, seed+6, 1.1, 2));
    ctx.clip();
    ctx.imageSmoothingEnabled = true;
    if (img) {
      ctx.drawImage(img, -w / 2, -h / 2, w, h);
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.12;
      if (TEX.paper) ctx.drawImage(TEX.paper, -w / 2, -h / 2, w, h);
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    } else {
      fillTextured(ctx, wobbleRect(-w/2, -h/2, w, h, seed+8, 1, 2), TEX.kraft, { tint: C.kraftMid, tintAlpha: 0.6 });
      // simple marker skull doodle as a placeholder print
      const sk = wobbleEllipse(0, -h*0.04, w*0.28, h*0.28, seed+9, 14, 1);
      fillTextured(ctx, sk, TEX.paper, { tint: C.bone, tintAlpha: 0.7 });
      strokeWobbly(ctx, sk, { width: 2.2, color: C.marker, seed: seed+10, amp: 0.6, double: false });
      ctx.fillStyle = C.marker;
      ctx.beginPath(); ctx.ellipse(-w*0.1, -h*0.06, w*0.06, h*0.08, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse( w*0.1, -h*0.06, w*0.06, h*0.08, 0, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
    // thick marker around the photo
    strokeWobbly(ctx, wobbleRect(-w / 2, -h / 2, w, h, seed+6, 1.1, 2), { width: 2.8, color: C.marker, seed: seed+7, amp: 0.7 });

    // corner tape on the print
    const tapeSc = compact ? 0.32 : 0.45;
    stickTape(ctx, -w / 2 + 4, -h / 2 + 2, -0.55, seed, tapeSc);
    stickTape(ctx,  w / 2 - 4, -h / 2 + 3,  0.5, seed+1, tapeSc);

    if (label && !compact) {
      handText(ctx, label, 0, cardH / 2 - 6, {
        size: Math.max(9, Math.min(14, w * 0.16)),
        font: "marker", color: C.ink, align: "center", baseline: "middle"
      });
    }
    if (selected && !compact) {
      // little gold star scribble, kept inside the backing so it can't cover nearby text
      handText(ctx, "*", -cardW / 2 + 8, -cardH / 2 + 2, { size: 16, font: "marker", color: C.gold, align: "center" });
    }
    ctx.restore();
  }

  // ---------- STAGE BACKGROUND ----------
  function drawProp(ctx, pts, opts) {
    piece(ctx, pts, opts || {});
  }

  function paintStage(ctx, room) {
    const name = (room && room.name) || "Choose Your Skull";
    const isBoss = !!(room && room.boss);
    const isElite = !!(room && room.elite);
    const seed = hashStr(name);

    // dark stage void
    ctx.fillStyle = isBoss ? "#120e08" : "#0c0a08";
    ctx.fillRect(0, 0, W, H);

    // far backdrop cardboard wall — large irregular sheets of dark kraft, layered
    const wallY = 0, wallH = 310;
    for (let i = 0; i < 7; i++) {
      const x = -40 + i * 210 + (i % 2) * 12;
      const pts = wobbleRect(x, -20, 250, wallH + 20 + (i % 3) * 16, seed + i, 5, 6);
      piece(ctx, pts, {
        seed: seed + i,
        tex: i % 2 ? TEX.kraftDk : TEX.stone,
        tint: isBoss ? "#1e160e" : "#16120e",
        tintAlpha: 0.82,
        rim: 8, rimAmp: 5,
        rimTex: TEX.kraft,
        rimTint: C.kraftLt,
        hatch: { density: 11, cross: true, color: "rgba(0,0,0,0.32)", prob: 0.45 },
        outlineWidth: 3.8,
        outlineColor: C.marker,
        shadow: { dx: 10, dy: 8, blur: 14, color: "rgba(0,0,0,0.55)" },
        thickness: true, tdx: 5, tdy: 6
      });
    }

    // crypt arch — a cardboard archway mid-back
    (function () {
      const ax = 280, ay = 40, aw = 360, ah = 230;
      const outerA = wobblePoints(poly(
        [ax, ay+ah],[ax, ay+20],[ax+40, ay],[ax+aw-40, ay],[ax+aw, ay+20],[ax+aw, ay+ah]
      ), seed+20, 3, false);
      // We'll draw as a solid panel with a hole: two side pillars + a lintel
      const left = wobbleRect(ax, ay+30, 50, ah-30, seed+21, 2.5, 4);
      const right = wobbleRect(ax+aw-50, ay+30, 50, ah-30, seed+22, 2.5, 4);
      const lintel = wobbleRect(ax-8, ay, aw+16, 50, seed+23, 2.8, 6);
      [left, right, lintel].forEach(function (p, i) {
        piece(ctx, p, {
          seed: seed+21+i, tex: TEX.stone, tint: "#3a342c", tintAlpha: 0.7,
          rim: 5, outlineWidth: 3.4, hatch: { density: 9, cross: true, color: "rgba(0,0,0,0.25)" },
          shadow: { dx: 5, dy: 5, blur: 6 }
        });
      });
      // keystone
      const key = wobblePoints(poly([ax+aw/2-16,ay-4],[ax+aw/2+16,ay-4],[ax+aw/2+12,ay+40],[ax+aw/2-12,ay+40]), seed+24, 1.2, true);
      piece(ctx, key, { seed: seed+24, tex: TEX.kraft, tint: C.kraftMid, tintAlpha: 0.6, rim: 3, outlineWidth: 2.6, shadow: false });
    })();

    // kitchen props, mid layer — cardboard cutouts, original
    // oven / stove on the left
    (function () {
      const ox = 40, oy = 150;
      const body = wobbleRect(ox, oy, 150, 130, seed+30, 2.4, 5);
      piece(ctx, body, {
        seed: seed+30, tex: TEX.kraftDk, tint: "#4a4036", tintAlpha: 0.7,
        rim: 6, outlineWidth: 3.6,
        hatch: { density: 8, cross: true, color: "rgba(0,0,0,0.25)" }
      });
      // window
      const win = wobbleRect(ox+18, oy+16, 114, 64, seed+31, 1.6, 3);
      piece(ctx, win, {
        seed: seed+31, tex: TEX.kraft, tint: isBoss ? C.emberDk : "#1a1410", tintAlpha: 0.7,
        rim: 3, outlineWidth: 2.6, shadow: false, thickness: false,
        hatch: false,
        paint: function (c2) {
          if (!isBoss) {
            // warm oven glow — amber, not neon
            const g = c2.createRadialGradient(ox+75, oy+56, 4, ox+75, oy+56, 50);
            g.addColorStop(0, "rgba(224,120,48,0.7)");
            g.addColorStop(1, "rgba(122,48,16,0)");
            c2.fillStyle = g;
            c2.fillRect(ox+18, oy+16, 114, 64);
          }
        }
      });
      // knob
      const knob = wobbleEllipse(ox+75, oy+108, 11, 11, seed+32, 10, 0.5);
      piece(ctx, knob, { seed: seed+32, tex: TEX.yellowCard, tint: C.gold, tintAlpha: 0.65, rim: 2, outlineWidth: 2.2, shadow: false, thickness: false, hatch: false });
    })();

    // hanging pan
    (function () {
      strokeWobbly(ctx, [{x:250,y:20},{x:250,y:110}], { width: 3, color: C.marker, seed: seed+40, closed: false, double: false, amp: 1.2 });
      const pan = wobbleEllipse(250, 140, 36, 16, seed+41, 16, 1.2);
      piece(ctx, pan, { seed: seed+41, tex: TEX.stone, tint: "#4a4a48", tintAlpha: 0.7, rim: 4, outlineWidth: 3, shadow: { dx: 4, dy: 6, blur: 5 },
        hatch: { density: 7, angle: 10, cross: false } });
      const handle = wobbleRect(282, 132, 36, 9, seed+42, 0.8, 2);
      piece(ctx, handle, { seed: seed+42, tex: TEX.wood, tint: C.wood, tintAlpha: 0.6, rim: 2, outlineWidth: 2, shadow: false, thickness: false, hatch: false });
    })();

    // shelf with jam jars and a butter dish — fruit jam magenta
    (function () {
      const sx = 680, sy = 160;
      const shelf = wobbleRect(sx, sy+50, 200, 16, seed+50, 1.6, 3);
      piece(ctx, shelf, { seed: seed+50, tex: TEX.wood, tint: C.wood, tintAlpha: 0.65, rim: 3, outlineWidth: 2.8, hatch: { density: 6, angle: 0, cross: false } });
      // brackets
      piece(ctx, wobbleRect(sx+10, sy+64, 10, 28, seed+51, 0.8, 1), { seed: 51, tex: TEX.kraftDk, tint: C.kraftDeep, tintAlpha: 0.5, rim: 2, outlineWidth: 1.8, shadow: false, thickness: false, hatch: false });
      piece(ctx, wobbleRect(sx+180, sy+64, 10, 28, seed+52, 0.8, 1), { seed: 52, tex: TEX.kraftDk, tint: C.kraftDeep, tintAlpha: 0.5, rim: 2, outlineWidth: 1.8, shadow: false, thickness: false, hatch: false });
      // jars
      function jar(jx, color, leaf) {
        const body = wobblePoints(poly([jx-14,sy+8],[jx+14,sy+8],[jx+16,sy+48],[jx+10,sy+54],[jx-10,sy+54],[jx-16,sy+48]), seed+53+jx, 1, true);
        piece(ctx, body, { seed: seed+53, tex: TEX.paper, tint: "#e8eee8", tintAlpha: 0.45, rim: 2, outlineWidth: 2.2, shadow: { dx: 2, dy: 3, blur: 2 }, thickness: false, hatch: false,
          paint: function (c2) {
            const jam = wobblePoints(poly([jx-12,sy+22],[jx+12,sy+22],[jx+13,sy+48],[jx-13,sy+48]), 1, 0.6, true);
            fillTextured(c2, jam, TEX.paper, { tint: color, tintAlpha: 0.8 });
          }
        });
        const lid = wobbleRect(jx-16, sy, 32, 12, seed+54, 0.7, 2);
        piece(ctx, lid, { seed: 54, tex: TEX.kraft, tint: C.gold, tintAlpha: 0.55, rim: 2, outlineWidth: 1.8, shadow: false, thickness: false, hatch: false });
        if (leaf) {
          const lf = blob(jx, sy-6, 7, 5, 55, 8, 0.8);
          piece(ctx, lf, { seed: 55, tex: TEX.paper, tint: C.jamLeaf, tintAlpha: 0.8, rim: 1.5, outlineWidth: 1.4, shadow: false, thickness: false, hatch: false });
        }
      }
      jar(sx+40, C.jam, true);       // strawberry jam
      jar(sx+90, C.jamLt, true);     // lighter berry
      jar(sx+140, C.honey, false);   // honey — amber
      // butter dish
      const dish = wobbleRect(sx+160, sy+28, 36, 18, seed+56, 1, 3);
      piece(ctx, dish, { seed: 56, tex: TEX.paper, tint: C.cream, tintAlpha: 0.55, rim: 2, outlineWidth: 2, shadow: false, thickness: false, hatch: false });
      const pat = wobbleRect(sx+166, sy+22, 24, 12, seed+57, 0.8, 2);
      piece(ctx, pat, { seed: 57, tex: TEX.yellowCard, tint: C.butter, tintAlpha: 0.7, rim: 2, outlineWidth: 1.8, shadow: false, thickness: false, hatch: false });
    })();

    // toast rack / bread loaf prop
    (function () {
      const lx = 470, ly = 200;
      const loaf = blob(lx+40, ly+40, 44, 22, seed+60, 16, 1.8);
      piece(ctx, loaf, {
        seed: seed+60, tex: TEX.kraft, tint: C.crumb, tintAlpha: 0.7,
        rim: 4, outlineWidth: 3,
        hatch: { density: 7, cross: false, color: "rgba(80,40,10,0.25)" },
        paint: function (c2) {
          // crust darker edge already from shade
        }
      });
      // end slice
      const sl = wobbleEllipse(lx, ly+40, 12, 20, seed+61, 12, 1);
      piece(ctx, sl, { seed: 61, tex: TEX.paper, tint: C.crumbLt, tintAlpha: 0.7, rim: 2, outlineWidth: 2.2, shadow: false, thickness: false, hatch: { density: 6, cross: false } });
    })();

    // pipes / crypt rib — cardboard tubes
    (function () {
      const px = 900;
      const pipe = wobbleRect(px, 30, 22, 250, seed+70, 2, 4);
      piece(ctx, pipe, { seed: seed+70, tex: TEX.stone, tint: "#4a4640", tintAlpha: 0.65, rim: 4, outlineWidth: 3,
        hatch: { density: 6, angle: 0, cross: false, color: "rgba(0,0,0,0.2)" } });
      const elbow = wobbleRect(px, 140, 80, 18, seed+71, 1.4, 3);
      piece(ctx, elbow, { seed: 71, tex: TEX.stone, tint: "#4a4640", tintAlpha: 0.65, rim: 3, outlineWidth: 2.6, shadow: false, hatch: false });
    })();

    // STAGE FLOOR — cardboard planks receding a little
    const floorY = 300;
    // a big floor sheet first
    const floor = wobbleRect(-20, floorY, W+40, H-floorY+20, seed+80, 3, 4);
    piece(ctx, floor, {
      seed: seed+80, tex: TEX.wood, tint: "#2a1c10", tintAlpha: 0.75,
      rim: 0, outline: false, shadow: false, thickness: false,
      hatch: { density: 16, angle: 4, cross: false, color: "rgba(0,0,0,0.15)", prob: 0.4 }
    });
    // individual planks as cutout strips (front ones more detailed)
    for (let i = 0; i < 9; i++) {
      const py = floorY + 8 + i * 48;
      const ph = 42 - i * 1.2;
      const plank = wobbleRect(-16, py, W+32, ph, seed+81+i, 2.2, 3);
      piece(ctx, plank, {
        seed: seed+81+i, tex: TEX.wood, tint: i % 2 ? "#3a2818" : "#2e2014", tintAlpha: 0.55,
        rim: 3, rimAmp: 2, outlineWidth: 2.4,
        hatch: { density: 10, angle: 2, cross: false, color: "rgba(0,0,0,0.18)" },
        shadow: { dx: 0, dy: 3, blur: 3, color: "rgba(0,0,0,0.25)" },
        thickness: false
      });
    }

    // spotlight cones — warm, theatrical, soft
    ctx.save();
    const spots = isBoss
      ? [[640, -20, 560, 0.32], [400, -40, 320, 0.14]]
      : [[500, -30, 500, 0.28], [220, -20, 280, 0.14], [760, 0, 260, 0.12]];
    spots.forEach(function (sp) {
      const g = ctx.createRadialGradient(sp[0], 80, 10, sp[0], 200, sp[2]);
      g.addColorStop(0, "rgba(220,180,90," + sp[3] + ")");
      g.addColorStop(0.5, "rgba(180,140,60," + (sp[3] * 0.45) + ")");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sp[0], 240, sp[2], 180, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();

    // proscenium side curtains — tall dark kraft sheets, original, not copied
    (function () {
      const left = wobblePoints(poly([-30,-20],[150,-10],[120,460],[-30,480],[10,200]), seed+90, 5, true);
      const right = wobblePoints(poly([1310,-20],[1130,-10],[1160,460],[1310,480],[1270,200]), seed+91, 5, true);
      [left, right].forEach(function (pts, i) {
        piece(ctx, pts, {
          seed: seed+90+i, tex: TEX.kraftDk, tint: isBoss ? "#2a1a0c" : "#1c1410", tintAlpha: 0.85,
          rim: 7, rimAmp: 4, rimTex: TEX.kraft, rimTint: C.kraftMid,
          outlineWidth: 4, hatch: { density: 9, cross: true, color: "rgba(0,0,0,0.35)" },
          shadow: { dx: i ? -10 : 10, dy: 8, blur: 16, color: "rgba(0,0,0,0.55)" },
          thickness: true, tdx: i ? -4 : 4, tdy: 5
        });
      });
    })();

    // soft vignette for stage lighting (not CRT)
    const vig = ctx.createRadialGradient(W*0.40, H*0.38, 80, W*0.42, H*0.48, 720);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(0.55, "rgba(0,0,0,0.18)");
    vig.addColorStop(1, "rgba(0,0,0,0.72)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function getStage(room) {
    const key = (room && room.name) || "default";
    if (!CACHE.stage[key]) {
      const { c, ctx } = makeCanvas(W, H);
      paintStage(ctx, room);
      CACHE.stage[key] = c;
    }
    return CACHE.stage[key];
  }

  function drawScene(ctx, time, room, reduced) {
    const st = getStage(room);
    ctx.drawImage(st, 0, 0);
    if (reduced) return;
    // mild animated overlays: dust motes, sign sway is baked so just dust + oven glow shimmer
    ctx.save();
    for (let i = 0; i < 18; i++) {
      const px = (i * 113 + time * (6 + i % 4) * 5) % W;
      const py = 30 + ((i * 59) % 280) + Math.sin(time * 0.6 + i) * 6;
      ctx.fillStyle = i % 3 === 0 ? "rgba(220,190,120,0.18)" : "rgba(200,180,140,0.1)";
      ctx.beginPath(); ctx.arc(px, py, 1.2, 0, Math.PI * 2); ctx.fill();
    }
    // gentle spotlight flicker
    const flick = 0.04 + Math.sin(time * 1.7) * 0.015;
    ctx.fillStyle = "rgba(220,180,90," + flick + ")";
    ctx.beginPath();
    ctx.ellipse(500, 220, 400, 180, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function presentFlat(scene, dest) {
    const ctx = dest.getContext("2d");
    if (!ctx) return;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = "#080706";
    ctx.fillRect(0, 0, W, H);
    ctx.drawImage(scene, 0, 0);
  }

  // ---------- COMBAT UI bits ----------
  function drawHeader(ctx, G, SPR, PAL) {
    cachedDraw(ctx, "hdr:" + (G.run ? G.run.roomIndex + (G.run.rooms[G.run.roomIndex]||{}).name : "-") + ((global.FX && FX.FX && FX.FX.reduced)?1:0) + ((G.audio && G.audio.on)?1:0), 0, 0, 1280, 56, 14, function (c2) { drawHeaderRaw(c2, G, SPR, PAL); });
  }
  function drawHeaderRaw(ctx, G, SPR, PAL) {
    const pts = wobbleRect(-8, -6, W+16, 54, 401, 2.2, 5);
    piece(ctx, pts, {
      seed: 401, tex: TEX.kraft, tint: C.kraft, tintAlpha: 0.5,
      rim: 5, outlineWidth: 3, shadow: { dx: 0, dy: 5, blur: 6 },
      hatch: { density: 12, angle: 8, cross: false, color: "rgba(40,20,8,0.12)" },
      thickness: false
    });
    stickTape(ctx, 40, 6, -0.4, 0, 0.7);
    stickTape(ctx, 1240, 8, 0.45, 1, 0.7);
    handText(ctx, "Skullz: Crumb Dungeon", 16, 8, { size: 24, font: "marker", color: C.ink, shadow: true });
    if (G.run) {
      const room = G.run.rooms[G.run.roomIndex];
      const label = "Floor 1    Room " + (G.run.roomIndex + 1) + "/5";
      handText(ctx, label, 470, 12, { size: 15, font: "gloria", color: C.inkSoft });
      if (room && room.name) {
        handText(ctx, "·   " + room.name, 680, 8, { size: 18, font: "marker", color: C.ink, shadow: true });
      }
    }
    const reduced = global.FX && FX.FX && FX.FX.reduced;
    const fxLabel = reduced ? "FX LOW" : "FX FULL";
    const fxW = 90, fxX = 1040, fxY = 10, fxH = 28;
    paperPanel(ctx, fxX, fxY, fxW, fxH, { seed: 410, tape: false, rim: 3, amp: 1.2, tilt: 0.02, outlineWidth: 2 });
    handText(ctx, fxLabel, fxX + fxW/2, fxY + 6, { size: 13, font: "marker", color: C.ink, align: "center" });
    if (G && G.hits) { /* hit target registered by game */ }
    const mute = (G.audio && G.audio.on) ? "SOUND" : "MUTED";
    handText(ctx, mute, 1160, 14, { size: 14, font: "marker", color: G.audio && G.audio.on ? C.inkSoft : C.ember });
  }

  function drawLanes(ctx, G, LAYOUT, LANES, run, opts) {
    cachedDraw(ctx, "lanes:" + (opts && opts.hoverLane) + ":" + run.lanes.map(function (l) { return l.barriers; }).join(","), 0, LAYOUT.laneY, 1280, LAYOUT.laneH + 40, 20, function (c2) { drawLanesRaw(c2, G, LAYOUT, LANES, run, opts); });
  }
  function drawLanesRaw(ctx, G, LAYOUT, LANES, run, opts) {
    opts = opts || {};
    for (let l = 0; l < LANES; l++) {
      const lx = LAYOUT.laneX[l], ly = LAYOUT.laneY, lw = LAYOUT.laneW;
      const hoverLane = opts.hoverLane === l;
      const seed = 500 + l;
      // low cardboard standing-pad — characters sit in front of the dark stage, not inside a tall box
      const padY = ly + LAYOUT.laneH - 28;
      const floor = wobblePoints(poly(
        [lx+22, padY-10],[lx+lw-22, padY-10],[lx+lw-4, padY+26],[lx+6, padY+26]
      ), seed, 2.4, true);
      piece(ctx, floor, {
        seed: seed, tex: TEX.kraft, tint: hoverLane ? C.gold : "#6a5238", tintAlpha: 0.58,
        rim: 6, rimAmp: 3, outlineWidth: hoverLane ? 4.0 : 3.2,
        outlineColor: hoverLane ? C.gold : C.marker,
        hatch: { density: 8, angle: 6, cross: false, color: "rgba(40,20,8,0.28)" },
        shadow: { dx: 3, dy: 10, blur: 10, color: "rgba(0,0,0,0.45)" },
        thickness: true, tdx: 2, tdy: 4
      });
      // faint depth seams on the dark stage (not filled boxes)
      for (let p = 0; p < 3; p++) {
        strokeWobbly(ctx, [{x:lx+30, y: LAYOUT.posY[p]+74},{x:lx+lw-30, y: LAYOUT.posY[p]+74}], {
          width: 1.5, color: "rgba(230,210,160,0.16)", seed: seed+p, closed: false, double: false, amp: 1.0
        });
      }
      // Lane numbers live on the front edge of the pad, only when that lane is highlighted,
      // so they never sit on a back-row standee or under the header.
      if (hoverLane) {
        handText(ctx, "lane " + (l+1), lx + 16, padY + 2, { size: 13, font: "gloria", color: C.ink });
      }
      if (run.lanes[l].barriers > 0 && global.SPR) {
        SPR.drawBarrier(ctx, lx + 16, LAYOUT.laneY + LAYOUT.laneH - 22, lw - 32, 14, run.lanes[l].barriers);
        handText(ctx, "x" + run.lanes[l].barriers, lx + lw - 40, LAYOUT.laneY + LAYOUT.laneH - 22, { size: 13, font: "marker", color: C.butterDk });
      }
    }
  }

  function drawBoardFrame(ctx, LAYOUT, Board, previewY) {
    const L = LAYOUT;
    // preview trough — cardboard tray
    const tw = Board.COLS * L.cell + 24, th = L.tile + 24;
    paperPanel(ctx, L.boardX - 14, previewY() - 14, tw, th, {
      seed: 601, cardboard: true, tint: C.kraftMid, rim: 5, tape: true, tapeScale: 0.55,
      amp: 2, outlineWidth: 3, tilt: -0.005
    });
    handText(ctx, "NEXT", L.boardX - 74, previewY() + 12, { size: 18, font: "marker", color: C.paper, stroke: C.marker, strokeWidth: 4, ink: false });

    // board well — a cardboard game tray
    const bw = Board.COLS * L.cell + 20, bh = Board.ROWS * L.cell + 20;
    paperPanel(ctx, L.boardX - 12, L.boardY - 12, bw, bh, {
      seed: 602, cardboard: true, tex: TEX.kraftDk, tint: "#3a2c1c", rim: 6,
      tape: false, amp: 2.2, outlineWidth: 3.6, tilt: 0.002,
      hatch: { density: 11, cross: false, color: "rgba(0,0,0,0.2)" }
    });
  }

  function drawSidePanel(ctx, x, y, w, h) {
    paperPanel(ctx, x, y, w, h, {
      seed: 701, cardboard: false, tint: C.paper, rim: 6, tape: true, tapeScale: 0.8,
      amp: 2.4, outlineWidth: 3.2, tilt: 0.006, corner: 10,
      hatch: { density: 16, prob: 0.3, cross: false, color: "rgba(40,24,10,0.08)" }
    });
  }

  function drawButton(ctx, x, y, w, h, label, hovered, enabled, scale) {
    cachedDraw(ctx, "btn:" + x + "," + y + label + (hovered?1:0) + (enabled?1:0) + scale, x, y, w, h, 20, function (c2) { drawButtonRaw(c2, x, y, w, h, label, hovered, enabled, scale); });
  }
  function drawButtonRaw(ctx, x, y, w, h, label, hovered, enabled, scale) {
    ctx.save();
    ctx.translate(x + w/2, y + h/2);
    const tilt = hovered ? -0.015 : 0.01;
    ctx.rotate(tilt);
    const pts = wobbleRect(-w/2, -h/2, w, h, hashStr(label)+3, 1.8, 5);
    piece(ctx, pts, {
      seed: hashStr(label),
      tex: enabled ? TEX.yellowCard : TEX.kraftDk,
      tint: enabled ? (hovered ? C.gold : C.butter) : C.kraftDk,
      tintAlpha: 0.7,
      rim: 4, outlineWidth: hovered ? 4 : 3.2,
      hatch: { density: 8, cross: false, color: "rgba(40,24,10,0.18)" },
      shadow: { dx: hovered ? 2 : 4, dy: hovered ? 2 : 5, blur: 4 },
      thickness: false
    });
    handText(ctx, label, 0, -((scale||3)*4), {
      size: scaleToSizeLocal(scale || 3),
      font: "marker",
      color: enabled ? C.ink : "#6a6050",
      align: "center", baseline: "middle",
      shadow: true
    });
    ctx.restore();
  }
  function scaleToSizeLocal(scale) {
    if (scale <= 1) return 13;
    if (scale === 2) return 18;
    if (scale === 3) return 24;
    return 12 + scale * 7;
  }

  function hpBar(ctx, x, y, w, h, hp, max, opts) {
    cachedDraw(ctx, "hp:" + x + "," + y + "," + hp + "/" + max, x, y, w, h + 4, 6, function (c2) { hpBarRaw(c2, x, y, w, h, hp, max, opts); });
  }
  function hpBarRaw(ctx, x, y, w, h, hp, max, opts) {
    opts = opts || {};
    const back = wobbleRect(x, y, w, h+2, 801, 0.8, 2);
    fillTextured(ctx, back, TEX.kraftDk, { tint: C.hpBack, tintAlpha: 0.8 });
    strokeWobbly(ctx, back, { width: 1.8, color: C.marker, seed: 802, amp: 0.4, double: false });
    const f = Math.max(0, Math.min(1, hp / Math.max(1, max)));
    const col = f < 0.3 ? C.hp : f < 0.55 ? C.ember : C.hpOk;
    if (f > 0) {
      const fill = wobbleRect(x+2, y+1, Math.max(3, (w-4)*f), h, 803, 0.5, 1.5);
      fillTextured(ctx, fill, TEX.paper, { tint: col, tintAlpha: 0.85 });
      scribbleHatch(ctx, fill, { seed: 804, density: 5, angle: -50, color: "rgba(40,10,10,0.2)", cross: false });
    }
  }

  function manaBar(ctx, x, y, w, h, value, max, type, t, anim) {
    cachedDraw(ctx, "mana:" + x + "," + y + type + "," + Math.round(((anim == null ? value : anim)) * 4) + "/" + max, x, y, w, h + 2, 6, function (c2) { manaBarRaw(c2, x, y, w, h, value, max, type, t, anim); });
  }
  function manaBarRaw(ctx, x, y, w, h, value, max, type, t, anim) {
    const shown = anim == null ? value : anim;
    const pal = TILE_PAL[type] || TILE_PAL.bone;
    const back = wobbleRect(x, y, w, h+1, hashStr(type)+4, 0.6, 1.5);
    fillTextured(ctx, back, TEX.kraftDk, { tint: "#2a2218", tintAlpha: 0.8 });
    strokeWobbly(ctx, back, { width: 1.5, color: C.marker, seed: 5, amp: 0.35, double: false });
    const f = Math.max(0, Math.min(1, shown / Math.max(1, max)));
    if (f > 0) {
      const fill = wobbleRect(x+2, y+1, Math.max(2, (w-4)*f), h-1, hashStr(type)+6, 0.4, 1);
      fillTextured(ctx, fill, TEX.paper, { tint: pal.fill, tintAlpha: 0.85 });
    }
  }

  // ---------- bake & public ----------

  function craftColor(color, scale) {
    if (!color) return C.ink;
    const s = String(color).toLowerCase();
    if (s === "#00e8ff") return C.ink;
    if (s === "#ffd400") return (scale && scale >= 3) ? C.gold : C.ink;
    if (s === "#8888a0") return "#6a5a48";
    if (s === "#d8d8e0") return C.inkSoft;
    if (s === "#c8c8d4") return "#4a3c2c";
    if (s === "#ff2a4a" || s === "#ff4455") return C.ember;
    if (s.indexOf("rgba(") === 0) return color;
    return color;
  }

  function drawCraftArrow(ctx, x, y, dir, hovered, disabled) {
    cachedDraw(ctx, "arrow:" + x + "," + y + dir + (hovered?1:0) + (disabled?1:0), x, y, 22, 22, 10, function (c2) { drawCraftArrowRaw(c2, x, y, dir, hovered, disabled); });
  }
  function drawCraftArrowRaw(ctx, x, y, dir, hovered, disabled) {
    ctx.save();
    ctx.translate(x + 11, y + 11);
    const seed = 900 + (dir ? dir.charCodeAt(0) : 0);
    const pts = wobbleRect(-11, -11, 22, 22, seed, 1.1, 3);
    piece(ctx, pts, {
      seed: seed,
      tex: TEX.kraft,
      tint: disabled ? C.kraftDk : (hovered ? C.gold : C.kraftLt),
      tintAlpha: 0.75,
      rim: 2.2, outlineWidth: hovered ? 2.6 : 2.0,
      shadow: { dx: 1.5, dy: 2, blur: 2 },
      thickness: false,
      hatch: { density: 7, cross: false, color: "rgba(40,20,8,0.18)", prob: 0.6 }
    });
    ctx.fillStyle = disabled ? "#6a6050" : C.marker;
    ctx.strokeStyle = C.marker;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = "round";
    ctx.beginPath();
    if (dir === "L") { ctx.moveTo(5, -6); ctx.lineTo(-6, 0); ctx.lineTo(5, 6); }
    else if (dir === "R") { ctx.moveTo(-5, -6); ctx.lineTo(6, 0); ctx.lineTo(-5, 6); }
    else if (dir === "U") { ctx.moveTo(-6, 5); ctx.lineTo(0, -6); ctx.lineTo(6, 5); }
    else { ctx.moveTo(-6, -5); ctx.lineTo(0, 6); ctx.lineTo(6, -5); }
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawCraftIntent(ctx, type, x, y, size) {
    cachedDraw(ctx, "intent:" + x + "," + y + type + size, x, y, (size||18), (size||18), 8, function (c2) { drawCraftIntentRaw(c2, type, x, y, size); });
  }
  function drawCraftIntentRaw(ctx, type, x, y, size) {
    const s = size || 18;
    ctx.save();
    ctx.translate(x + s/2, y + s/2);
    const pts = wobbleRect(-s/2, -s/2, s, s, 910, 0.9, 2);
    piece(ctx, pts, {
      seed: 910, tex: TEX.paper, tint: C.paper, tintAlpha: 0.7,
      rim: 2, outlineWidth: 1.8, shadow: { dx: 1, dy: 2, blur: 2 },
      thickness: false, hatch: false
    });
    ctx.strokeStyle = C.marker;
    ctx.fillStyle = C.marker;
    ctx.lineWidth = 1.7;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const t = String(type || "move");
    ctx.beginPath();
    if (t === "move" || t === "advance") {
      ctx.moveTo(0, -s*0.22); ctx.lineTo(0, s*0.18);
      ctx.moveTo(-s*0.16, s*0.05); ctx.lineTo(0, s*0.22); ctx.lineTo(s*0.16, s*0.05);
      ctx.stroke();
    } else if (t === "attack" || t === "hit" || t === "slash") {
      // butter knife, not a sword gore
      ctx.moveTo(-s*0.18, s*0.18); ctx.lineTo(s*0.2, -s*0.2);
      ctx.stroke();
      ctx.beginPath(); ctx.arc(s*0.18, -s*0.18, 2, 0, Math.PI*2); ctx.fill();
    } else if (t === "spawn" || t === "summon") {
      ctx.moveTo(-s*0.12, 0); ctx.lineTo(s*0.12, 0);
      ctx.moveTo(0, -s*0.12); ctx.lineTo(0, s*0.12);
      ctx.stroke();
    } else {
      ctx.moveTo(-s*0.14, -s*0.05); ctx.lineTo(s*0.14, -s*0.05);
      ctx.moveTo(-s*0.14, s*0.1); ctx.lineTo(s*0.14, s*0.1);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRoomSign(ctx, name, x, y, w) {
    name = name || "";
    w = w || 240;
    const h = 48;
    ctx.save();
    ctx.translate(x + w/2, y + h/2);
    ctx.rotate(-0.04);
    strokeWobbly(ctx, [{x: -w/2+20, y: -h/2-18},{x: -w/2+30, y: -h/2}], { width: 2, color: C.kraftDeep, seed: 11, closed: false, double: false, amp: 1.2, thinBleed: true });
    strokeWobbly(ctx, [{x:  w/2-20, y: -h/2-18},{x:  w/2-30, y: -h/2}], { width: 2, color: C.kraftDeep, seed: 12, closed: false, double: false, amp: 1.2, thinBleed: true });
    const sign = wobbleRect(-w/2, -h/2, w, h, hashStr(name)+7, 2.2, 5);
    piece(ctx, sign, {
      seed: hashStr(name)+7, tex: TEX.kraft, tint: C.kraftLt, tintAlpha: 0.45,
      rim: 5, outlineWidth: 3.2,
      hatch: { density: 10, cross: false, color: "rgba(40,20,8,0.15)" },
      shadow: { dx: 4, dy: 6, blur: 5 }
    });
    handText(ctx, name, 0, -6, {
      size: name.length > 14 ? 18 : 22, font: "marker", color: C.ink,
      align: "center", baseline: "middle", wobble: true, seed: hashStr(name), shadow: true
    });
    ctx.restore();
  }


  function bakeAll() {
    K.buildTextures();
    ["bone","ember","crumb","butter","jam","spark","wild"].forEach(function (t) {
      CACHE.tiles[t] = bakeTile(t);
    });
    bakeEnemies();
    CACHE.ready = true;
  }

  async function loadFonts() {
    if (typeof FontFace === "undefined" || typeof document === "undefined") return;
    const faces = [
      new FontFace("Gloria Hallelujah", "url(assets/fonts/GloriaHallelujah-Regular.ttf)"),
      new FontFace("Permanent Marker", "url(assets/fonts/PermanentMarker-Regular.ttf)")
    ];
    for (let i = 0; i < faces.length; i++) {
      try {
        const f = await faces[i].load();
        document.fonts.add(f);
      } catch (e) { console.warn("font load failed", e); }
    }
  }

  let installed = false;
  function install() {
    if (installed) return;
    installed = true;
    const SPR = global.SPR;
    const FX = global.FX;
    if (SPR) {
      const oEnemy = SPR.drawEnemy;
      const oTile = SPR.drawTileFace;
      const oPort = SPR.drawPortraitGlitch;
      const oPanel = SPR.panel;
      const oBtn = SPR.drawButton;
      const oHp = SPR.hpBar;
      const oMana = SPR.manaBar;
      const oText = SPR.drawText;
      const oGlitch = SPR.drawTextGlitch;
      const oTW = SPR.textWidth;

      SPR.drawEnemy = function (ctx, kind, ox, oy, size, t, status) {
        if (CACHE.enemies[kind]) return drawEnemy(ctx, kind, ox, oy, size, t, status);
        // wrap leftover pixel enemies as printed standees so they don't clash as badly
        if (oEnemy) {
          const { c, ctx: ic } = makeCanvas(Math.max(64, size*2), Math.max(64, size*2));
          oEnemy(ic, kind, 8, 8, size*2-16, t, status);
          drawPortraitStandee(ctx, c, ox, oy, size, size, t, false, "");
          return;
        }
        return oEnemy && oEnemy(ctx, kind, ox, oy, size, t, status);
      };
      SPR.drawTileFace = function (ctx, type, ox, oy, size, locked, pulse) {
        return drawTileFace(ctx, type, ox, oy, size, locked, pulse);
      };
      SPR.drawPortraitGlitch = function (ctx, img, x, y, w, h, t, selected) {
        return drawPortraitStandee(ctx, img, x, y, w, h, t, selected, "");
      };
      SPR.panel = function (ctx, x, y, w, h, border, opts) {
        opts = opts || {};
        paperPanel(ctx, x, y, w, h, {
          seed: hashStr(x+","+y+","+w),
          cardboard: false,
          tint: C.paper,
          title: opts.title,
          titleSize: 18,
          rim: 5, tape: true, outlineWidth: opts.thick ? 4 : 2.8
        });
      };
      SPR.drawButton = drawButton;
      SPR.hpBar = hpBar;
      SPR.manaBar = manaBar;
      SPR.drawText = function (ctx, str, x, y, color, scale, tracking) {
        const sc = scale || 2;
        const size = sc <= 1 ? 11 : sc === 2 ? 15 : K.scaleToSize(sc);
        handText(ctx, str, x, y, {
          size: size,
          color: craftColor(color, sc),
          font: "marker",
          shadow: sc >= 4
        });
      };
      SPR.drawTextGlitch = function (ctx, str, x, y, color, scale, t) {
        SPR.drawText(ctx, str, x, y, color, scale);
      };
      SPR.textWidth = function (str, scale, tracking) {
        if (typeof document === "undefined") return oTW(str, scale, tracking);
        const sc = scale || 2;
        const size = sc <= 1 ? 11 : sc === 2 ? 15 : K.scaleToSize(sc);
        const c = document.createElement("canvas").getContext("2d");
        return K.measureHand(c, str, size, "marker");
      };
      SPR.drawArrow = drawCraftArrow;
      SPR.drawIntent = drawCraftIntent;
    }
    if (FX) {
      FX.FX.crtOn = false;
      const oScene = FX.drawScene;
      const oPresent = FX.present;
      FX.drawScene = function (ctx, time, room, reduced) {
        return drawScene(ctx, time, room, reduced);
      };
      FX.present = function (sceneCanvas, destCanvas) {
        return presentFlat(sceneCanvas, destCanvas);
      };
    }
  }

  async function ready() {
    await loadFonts();
    bakeAll();
    return CACHE;
  }

  const API = {
    ready: ready,
    install: install,
    C: C,
    CACHE: CACHE,
    drawTileFace: drawTileFace,
    drawEnemy: drawEnemy,
    drawPortraitStandee: drawPortraitStandee,
    standeeBounds: standeeBounds,
    enemyBounds: enemyBounds,
    enemyMetrics: enemyMetrics,
    fitText: fitText,
    HEADER_CLEAR: HEADER_CLEAR,
    drawScene: drawScene,
    paintStage: paintStage,
    presentFlat: presentFlat,
    drawHeader: drawHeader,
    drawLanes: drawLanes,
    drawBoardFrame: drawBoardFrame,
    drawSidePanel: drawSidePanel,
    paperPanel: paperPanel,
    handText: handText,
    hpBar: hpBar,
    manaBar: manaBar,
    drawButton: drawButton,
    bakeAll: bakeAll,
    drawRoomSign: drawRoomSign,
    drawCraftArrow: drawCraftArrow,
    drawCraftIntent: drawCraftIntent,
    craftColor: craftColor,
    cachedDraw: cachedDraw,
    _kit: K
  };
  global.CUTOUT = API;
})(typeof window !== "undefined" ? window : this);
