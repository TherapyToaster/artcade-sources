// Toaster Pit v0.6.1 — tagged basement: back wall, side walls, cabinet skin and marquee.
// Procedural only; original tags (TOASTY, PIT, BREADLORD, CRUMBS). Palette-locked + grit.
(function () {
  var P = PIT.PAL, G = PIT.Graffiti;

  function canvas(w, h) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    return { canvas: c, ctx: c.getContext("2d") };
  }

  // ---------- back wall: 18 m x 6.2 m, bottom at y = -0.1 ----------
  // v0.6.1 layout follows what the pulled-back locked camera actually sees (raycast mask):
  // top band y 4.3-5.9 (both sides of the monitor), left gutter x -6.8..-4.1, right strip x 6.4..8.9.
  // Returns color, bump and a paint-only emissive map (bricks stay dark, paint glows).
  function backWall(quality) {
    var W = 2048, H = 704, PX = W / 18;
    var col = canvas(W, H), bump = canvas(W, H), minor = canvas(W, H), key = canvas(W, H), glow = canvas(W, H);
    var ctx = col.ctx, m = minor.ctx, k = key.ctx, rng = PIT.makeRng(616);
    function X(x) { return (x + 9) * PX; }
    function Y(y) { return (6.1 - y) * PX; }

    G.bricks(ctx, W, H, 30, 10, rng);
    G.bricks(bump.ctx, W, H, 30, 10, PIT.makeRng(606), ["#9a9a9a", "#8a8a8a", "#a4a4a4", "#909090", "#868686", "#9e9e9e"], "#303030");
    ctx.fillStyle = "#2a2724";
    ctx.fillRect(0, Y(0.55), W, H - Y(0.55));
    // buffed patches = clean dark grounds that make the pieces pop
    G.buffPatch(ctx, X(-8.7), Y(5.95), 7.5 * PX, 1.75 * PX, "#121014", rng);
    G.buffPatch(ctx, X(1.4), Y(5.95), 7.4 * PX, 1.75 * PX, "#141016", rng);
    G.buffPatch(ctx, X(-6.9), Y(1.9), 3.0 * PX, 1.75 * PX, "#18151a", rng);
    G.buffPatch(ctx, X(6.3), Y(5.0), 2.6 * PX, 3.2 * PX, "#121014", rng);
    // dim the wall straight behind the cabinet so the reels keep their contrast
    var vg = ctx.createRadialGradient(X(0), Y(1.6), 20, X(0), Y(1.6), 4.2 * PX);
    vg.addColorStop(0, "rgba(0,0,0,0.72)");
    vg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, W, H);

    // ---- minor layer: ghost tags, scribbles, stickers, posters ----
    m.globalAlpha = 0.4;
    G.tag(m, "PIT", X(-8.6), Y(2.7), 44, P.bone, rng, { rot: -0.1 });
    G.tag(m, "TOASTY", X(4.6), Y(1.0), 30, P.cyan, rng, { rot: 0.05 });
    m.globalAlpha = 1;
    G.wheatpaste(m, X(-2.45), Y(3.05), 0.95 * PX, 1.3 * PX, ["FEED THE", "BREADLORD", "BASEMENT THERAPY"], rng, { block: P.glitch, rot: -0.04 });
    G.wheatpaste(m, X(2.45), Y(3.05), 0.95 * PX, 1.3 * PX, ["ITS ART", "THERAPY", "PULL · PAY · REPEAT"], rng, { block: P.magenta, rot: 0.05 });
    G.wheatpaste(m, X(5.6), Y(1.55), 0.75 * PX, 0.9 * PX, ["PIT", "NO REFUNDS ON CRUMBS"], rng, { block: P.toast, rot: 0.04 });
    var kinds = ["skull", "toast", "word", "holo", "x", "word"];
    var words = ["PIT", "TOASTY", "BREADLORD", "CRUMBS", "XX", "PIT"];
    function bomb(cx, cy, rw, rh, n, sz) {
      for (var i = 0; i < n; i++) {
        var kind = kinds[(rng() * kinds.length) | 0], s = sz * (0.6 + rng() * 0.8);
        G.sticker(m, X(cx) + (rng() - 0.5) * rw * PX, Y(cy) + (rng() - 0.5) * rh * PX, kind === "word" ? s * 2.1 : s, s, kind, rng, { word: words[(rng() * words.length) | 0] });
      }
    }
    bomb(-4.3, 1.75, 0.5, 2.6, 12, 22);
    bomb(-5.5, 0.35, 1.6, 0.35, 8, 20);
    bomb(5.4, 1.35, 1.2, 0.5, 9, 20);
    bomb(-3.9, 4.35, 1.6, 0.25, 7, 18);
    bomb(4.2, 4.35, 1.6, 0.25, 7, 18);
    bomb(7.6, 2.0, 2.2, 0.5, 10, 22);
    for (var i = 0; i < 22; i++) {
      var sx = rng() * W, sy = Y(0.6) - rng() * (Y(0.6) - Y(5.9)), pts = [[sx, sy]];
      for (var q = 0; q < 4; q++) pts.push([pts[q][0] + (rng() - 0.3) * 70, pts[q][1] + (rng() - 0.5) * 40]);
      G.sprayLine(m, pts, 2.5 + rng() * 2, [P.yellow, P.magenta, P.cyan, P.toast, P.bone][(rng() * 5) | 0], rng, { drips: 0.4, dripLen: 24 });
    }

    // ---- key layer: the big, saturated, glowing pieces ----
    // top band, left of the monitor
    G.throwup(k, "BREADLORD", X(-6.0), Y(4.62), 130, P.glitch, P.magenta, rng, { cloud: P.cyan, rot: -0.02, drips: 10, outer: P.yellow, maxW: 4.3 * PX, glow: P.magenta });
    // top band, right of the monitor
    G.throwup(k, "TOASTY", X(1.75), Y(4.6), 140, P.yellow, P.toast, rng, { cloud: P.magenta, rot: 0.02, drips: 10, outer: P.boneLt, maxW: 4.1 * PX, glow: P.yellow });
    // left gutter (between fridge and cabinet), clear of the lever
    G.throwup(k, "PIT", X(-6.25), Y(0.62), 150, P.cyan, P.magenta, rng, { cloud: P.yellow, rot: -0.03, drips: 8, outer: P.yellow, maxW: 2.05 * PX, glow: P.cyan });
    // right strip beside the gallery
    G.throwup(k, "CRUMBS", X(6.45), Y(2.6), 100, P.toast, P.yellow, rng, { cloud: P.cyan, rot: 0.03, drips: 7, outer: P.boneLt, maxW: 2.35 * PX, glow: P.toast });
    // skull + toast stencils in the visible strips
    G.stencilSkull(k, X(-6.2), Y(2.95), 1.05 * PX, P.boneLt, rng, { drips: 5, rot: -0.04, glow: true });
    G.stencilSkull(k, X(7.65), Y(4.15), 0.95 * PX, P.magenta, rng, { drips: 4, rot: 0.05, glow: true });
    G.stencilToast(k, X(-8.2), Y(4.9), 0.8 * PX, P.yellow, rng, { drips: 3, rot: -0.06 });
    G.stencilSkull(k, X(-0.2), Y(5.65), 0.42 * PX, P.cyan, rng, { drips: 2 });
    // tags with glow
    G.tag(k, "TOASTY", X(-5.95), Y(1.65), 34, P.yellow, rng, { rot: -0.05, crown: true, drips: 3, glow: true });
    G.tag(k, "PIT", X(6.6), Y(3.35), 40, P.cyan, rng, { rot: 0.06, drips: 2, glow: true });
    G.tag(k, "BREADLORD", X(4.8), Y(1.85), 26, P.magenta, rng, { rot: -0.04, glow: true });
    G.tag(k, "X", X(-4.3), Y(3.25), 34, P.glitch, rng, { rot: 0, glow: true });

    // composite: color = bricks + minor + key, then grit over everything
    ctx.drawImage(minor.canvas, 0, 0);
    ctx.drawImage(key.canvas, 0, 0);
    G.grime(ctx, W, H, rng, quality === false ? 0.45 : 0.75);
    // emissive: black + faint minor + full key pieces (bloom-friendly accents)
    glow.ctx.fillStyle = "#000";
    glow.ctx.fillRect(0, 0, W, H);
    glow.ctx.globalAlpha = 0.35;
    glow.ctx.drawImage(minor.canvas, 0, 0);
    glow.ctx.globalAlpha = 1;
    glow.ctx.drawImage(key.canvas, 0, 0);
    return { color: col.canvas, bump: bump.canvas, glow: glow.canvas };
  }

  // ---------- side walls: 16 m x 6.2 m (z -9..7) ----------
  // Visible from the locked camera: the back corners only. Left wall u ~0.86-0.93, right wall u ~0.07-0.16.
  function sideWall() {
    var W = 2048, H = 704, PX = W / 16;
    var col = canvas(W, H), bump = canvas(W, H), key = canvas(W, H), glow = canvas(W, H);
    var ctx = col.ctx, k = key.ctx, rng = PIT.makeRng(717);
    G.bricks(ctx, W, H, 34, 11, rng, ["#34201a", "#2a1a14", "#40281c", "#2e1e18", "#221410"]);
    G.bricks(bump.ctx, W, H, 34, 11, PIT.makeRng(707), ["#9a9a9a", "#8a8a8a", "#a4a4a4", "#909090", "#868686"], "#303030");
    function Y(y) { return (6.1 - y) * PX; }
    function U(u) { return u * W; }
    // corner strips: dark buff + vertical pieces
    G.buffPatch(ctx, U(0.84), Y(6.0), 0.11 * W, 6.0 * PX, "#141016", rng);
    G.buffPatch(ctx, U(0.05), Y(6.0), 0.13 * W, 6.0 * PX, "#141016", rng);
    // left wall corner (u ~0.87-0.92)
    G.stencilSkull(k, U(0.895), Y(5.0), 0.85 * PX, P.cyan, rng, { drips: 4, glow: true });
    k.save(); k.translate(U(0.905), Y(1.0)); k.rotate(-Math.PI / 2);
    G.throwup(k, "PIT", 0, 0, 90, P.yellow, P.toast, rng, { cloud: P.magenta, drips: false, maxW: 2.6 * PX, glow: P.yellow });
    k.restore();
    // right wall corner (u ~0.08-0.15)
    k.save(); k.translate(U(0.1), Y(5.7)); k.rotate(Math.PI / 2);
    G.throwup(k, "TOASTY", 0, 0, 100, P.magenta, P.glitch, rng, { cloud: P.cyan, drips: false, maxW: 3.6 * PX, glow: P.magenta });
    k.restore();
    G.stencilSkull(k, U(0.125), Y(1.3), 0.8 * PX, P.yellow, rng, { drips: 3, glow: true });
    // the rest of the walls (seen in reflections / wide aspect) keep tags + stickers
    [0.25, 0.5].forEach(function (u0) {
      G.tag(k, "CRUMBS", U(u0), Y(3.4), 46, P.yellow, rng, { crown: true, drips: 3 });
      G.tag(k, "PIT", U(u0 + 0.12), Y(2.4), 50, P.cyan, rng, { drips: 2 });
      for (var i = 0; i < 10; i++) {
        var kinds = ["skull", "toast", "word", "holo", "x"], kind = kinds[(rng() * 5) | 0], s = 16 + rng() * 14;
        G.sticker(k, U(u0) + rng() * 4 * PX, Y(2.0) + rng() * 0.8 * PX, kind === "word" ? s * 2 : s, s, kind, rng, { word: ["PIT", "TOASTY", "CRUMBS"][(rng() * 3) | 0] });
      }
    });
    ctx.drawImage(key.canvas, 0, 0);
    G.grime(ctx, W, H, rng, 0.8);
    glow.ctx.fillStyle = "#000";
    glow.ctx.fillRect(0, 0, W, H);
    glow.ctx.drawImage(key.canvas, 0, 0);
    return { color: col.canvas, bump: bump.canvas, glow: glow.canvas };
  }

  // ---------- cabinet face skin (transparent decal over the gold bezels) ----------
  // fw/fh: decal plane size (m). hole: window rect (m) relative to decal center.
  function cabinetSkin(fw, fh, hole) {
    var PX = 360, W = Math.round(fw * PX), H = Math.round(fh * PX);
    var c = canvas(W, H), ctx = c.ctx, rng = PIT.makeRng(818);
    var hx = W / 2 + hole.x * PX - hole.w * PX / 2, hy = H / 2 - hole.y * PX - hole.h * PX / 2;
    var hw = hole.w * PX, hh = hole.h * PX;
    // scuffed black + magenta spray fades in the corners
    G.sprayDot(ctx, 0, H, 260, "#000000", 0.55, rng, 300);
    G.sprayDot(ctx, W, H, 240, "#000000", 0.5, rng, 260);
    G.sprayDot(ctx, W * 0.08, 0, 200, P.magenta, 0.38, rng, 300);
    G.sprayDot(ctx, W * 0.92, 10, 190, P.cyan, 0.32, rng, 260);
    G.sprayDot(ctx, W * 0.5, H, 220, P.toast, 0.22, rng, 200);
    // sprayed outline hugging the window (rough, drippy)
    G.sprayLine(ctx, G.roughRectPts(hx - 16, hy - 16, hw + 32, hh + 32, rng, 6), 5, P.magenta, rng, { drips: 0.35, dripLen: 40 });
    G.sprayLine(ctx, G.roughRectPts(hx - 26, hy - 24, hw + 52, hh + 50, rng, 8), 3, P.cyan, rng, { drips: 0.2, dripLen: 28 });
    // drips from the top bezel edge
    G.drips(ctx, 20, W - 20, hy - 34, P.yellow, rng, 10, 60, 3);
    G.drips(ctx, 20, W - 20, 6, "#0a0a0a", rng, 8, 70, 4);
    // tags on the bottom bezel
    var by = hy + hh + (H - (hy + hh)) * 0.72;
    G.tag(ctx, "TOASTY", hx + 20, by, 54, P.boneLt, rng, { rot: -0.03, drips: 3, crown: true });
    G.tag(ctx, "PIT", hx + hw - 170, by + 4, 50, P.glitch, rng, { rot: 0.06, drips: 2 });
    // stickers on the side bezels and corners
    var sideW = hx;
    var picks = [["skull", P.glitch], ["toast", P.black], ["holo"], ["word", P.yellow, "PIT"], ["x", P.magenta], ["word", P.black, "TOASTY"], ["skull", P.cyan], ["word", P.glitch, "BREADLORD"]];
    for (var i = 0; i < picks.length; i++) {
      var left = i % 2 === 0;
      var px = left ? sideW * 0.5 : W - sideW * 0.5;
      var py = hy + 30 + (Math.floor(i / 2) / 3) * (hh - 40);
      var pk = picks[i], s = sideW * (pk[0] === "word" ? 0.48 : 0.7);
      G.sticker(ctx, px, py, pk[0] === "word" ? s * 1.9 : s, s, pk[0], rng, { bg: pk[1], word: pk[2], rot: (rng() - 0.5) * 0.9 });
    }
    G.sticker(ctx, W * 0.12, hy - 46, 70, 70, "holo", rng, { rot: -0.3 });
    G.sticker(ctx, W * 0.86, hy + hh + 50, 96, 46, "word", rng, { word: "CRUMBS", bg: P.toast, rot: 0.15 });
    // scratches: chrome/gold showing through, and dark scuffs
    for (i = 0; i < 70; i++) {
      var sx = rng() * W, sy = rng() * H, L = 8 + rng() * 40, a = rng() * 0.8 - 0.4;
      ctx.strokeStyle = rng() < 0.55 ? "rgba(255,248,220,0.55)" : "rgba(0,0,0,0.6)";
      ctx.lineWidth = rng() < 0.8 ? 1 : 2;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L); ctx.stroke();
    }
    for (i = 0; i < 1400; i++) {
      ctx.fillStyle = "rgba(0,0,0," + (0.15 + rng() * 0.35) + ")";
      ctx.fillRect(rng() * W, rng() * H, 1 + rng() * 2, 1);
    }
    // never paint over the pay window
    ctx.clearRect(hx + 2, hy + 2, hw - 4, hh - 4);
    return c.canvas;
  }

  function marquee(text) {
    var W = 1024, H = 144, c = canvas(W, H), ctx = c.ctx, rng = PIT.makeRng(919);
    ctx.fillStyle = "#0b0909";
    ctx.fillRect(0, 0, W, H);
    // concrete-ish grit
    for (var i = 0; i < 4000; i++) {
      ctx.fillStyle = rng() < 0.5 ? "rgba(255,255,255,0.04)" : "rgba(0,0,0,0.5)";
      ctx.fillRect(rng() * W, rng() * H, 1 + rng() * 2, 1);
    }
    G.sprayDot(ctx, W * 0.2, H * 0.5, 220, P.magenta, 0.35, rng, 300);
    G.sprayDot(ctx, W * 0.8, H * 0.5, 220, P.cyan, 0.3, rng, 300);
    ctx.save();
    ctx.font = "100px " + G.FONT_WET;
    var mw = ctx.measureText(text).width;
    ctx.restore();
    var size = Math.min(104, 104 * (W * 0.86) / mw);
    ctx.save();
    ctx.font = size + "px " + G.FONT_WET;
    var w2 = ctx.measureText(text).width;
    ctx.restore();
    G.throwup(ctx, text, (W - w2) / 2, H * 0.74, size, P.yellow, P.toast, rng, { cloud: P.toast, drips: 10, outer: P.boneLt });
    G.sticker(ctx, 40, 34, 52, 52, "skull", rng, { bg: P.glitch, rot: -0.25 });
    G.sticker(ctx, W - 44, H - 36, 50, 50, "holo", rng, { rot: 0.3 });
    // frame: rough spray border
    G.sprayLine(ctx, G.roughRectPts(8, 8, W - 16, H - 16, rng, 4), 4, P.gold, rng, {});
    return c.canvas;
  }

  // Charred/sprayed floor decals (paint splats + stains), transparent.
  function floorSplats() {
    var W = 1024, H = 512, c = canvas(W, H), ctx = c.ctx, rng = PIT.makeRng(1001);
    for (var i = 0; i < 14; i++) G.sprayDot(ctx, rng() * W, rng() * H, 30 + rng() * 90, "#000000", 0.25, null, 0);
    var cols = [P.yellow, P.magenta, P.cyan, P.toast];
    for (i = 0; i < 18; i++) {
      var x = rng() * W, y = rng() * H, r = 6 + rng() * 22, col = cols[(rng() * 4) | 0];
      G.sprayDot(ctx, x, y, r * 2.5, col, 0.25, rng, 60);
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(x, y, r * 0.5, 0, 6.283); ctx.fill();
      for (var k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x + (rng() - 0.5) * r * 3, y + (rng() - 0.5) * r * 3, 1 + rng() * 3, 0, 6.283); ctx.fill(); }
    }
    G.stencilSkull(ctx, W * 0.5, H * 0.55, 120, "rgba(203,188,217,0.55)", rng, {});
    G.tag(ctx, "PIT", W * 0.15, H * 0.3, 60, P.yellow, rng, { rot: 0.1 });
    G.tag(ctx, "TOASTY", W * 0.62, H * 0.22, 54, P.magenta, rng, { rot: -0.08 });
    return c.canvas;
  }

  PIT.GraffitiWalls = {
    backWall: backWall,
    sideWall: sideWall,
    cabinetSkin: cabinetSkin,
    marquee: marquee,
    floorSplats: floorSplats
  };
})();
