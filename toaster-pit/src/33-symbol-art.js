// Toaster Pit v0.6 — high-res NFT slot icons, spray-outlined frames with drips; with tier frames and live FX.
// Photos are Coty's own NFTs (SkulRz PFP, Messed and Mixed, Mr. Toasty's Skullz).
(function () {
  var SIZE = 512, HUD = 128;
  var quality = true, ready = false, acc = 0, dirty = false;
  var entries = {};
  var P = PIT.PAL;

  // Tier look. IDs stay the same so payouts and odds are untouched.
  var MANIFEST = [
    { id: "plain",   file: "assets/nfts/symbols/plain.webp",   name: "Plain Toast",    short: "PLAIN",  collection: "SkulRz PFP",          title: "SkulRz PFP #4049",           tier: "common", frame: P.bone,    gem: P.boneLt,  fx: "idle" },
    { id: "butter",  file: "assets/nfts/symbols/butter.webp",  name: "Butter Skull",   short: "BUTTER", collection: "SkulRz PFP",          title: "SkulRz PFP #4356",           tier: "mid",    frame: P.cyan,    gem: P.cyan,    fx: "idle" },
    { id: "jam",     file: "assets/nfts/symbols/jam.webp",     name: "Jam Skull",      short: "JAM",    collection: "SkulRz PFP",          title: "SkulRz PFP #4429",           tier: "mid",    frame: P.magenta, gem: P.magenta, fx: "idle" },
    { id: "avocado", file: "assets/nfts/symbols/avocado.webp", name: "Avocado Toast",  short: "AVO",    collection: "SkulRz PFP",          title: "SkulRz PFP #4553",           tier: "mid",    frame: P.cyan,    gem: P.avoLt,   fx: "idle" },
    { id: "golden",  file: "assets/nfts/symbols/golden.webp",  name: "Golden Skull",   short: "GOLD",   collection: "Messed and Mixed",    title: "Messed and Mixed #124",      tier: "rare",   frame: P.gold,    gem: P.yellow,  fx: "shimmer" },
    { id: "skull",   file: "assets/nfts/symbols/skull.webp",   name: "Toasty Skull",   short: "SKULL",  collection: "Mr. Toasty's Skullz", title: "Mr. Toasty's Skulls #75",    tier: "top",    frame: P.yellow,  gem: P.yellow,  fx: "pulse" },
    { id: "burnt",   file: "assets/nfts/symbols/burnt.webp",   name: "Burnt Toast",    short: "BURNT",  collection: "SkulRz PFP",          title: "SkulRz PFP #4340",           tier: "cursed", frame: P.glitch,  gem: P.toast,   fx: "cursed" }
  ];

  function rgba(hex, a) {
    var c = PIT.hexToRgb(hex);
    return "rgba(" + c.r + "," + c.g + "," + c.b + "," + a + ")";
  }
  function shade(hex, f) {
    var c = PIT.hexToRgb(hex);
    function ch(v) { return Math.max(0, Math.min(255, Math.round(v * f))); }
    return "rgb(" + ch(c.r) + "," + ch(c.g) + "," + ch(c.b) + ")";
  }
  function roundRect(ctx, x, y, w, h, r) {
    var rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }

  function makeEntry(m) {
    var c = document.createElement("canvas");
    c.width = c.height = SIZE;
    var ctx = c.getContext("2d", { willReadFrequently: true });
    var hud = document.createElement("canvas");
    hud.width = hud.height = HUD;
    var hctx = hud.getContext("2d");
    hctx.imageSmoothingEnabled = true;
    hctx.imageSmoothingQuality = "high";
    return {
      id: m.id, name: m.name, short: m.short, collection: m.collection, title: m.title,
      tier: m.tier, frame: m.frame, gem: m.gem, fx: m.fx, file: m.file,
      canvas: c, ctx: ctx, hud: hud, hctx: hctx,
      img: null, phase: Math.random() * 12,
      grit: makeGrit(m)
    };
  }

  // v0.6: spray-paint outline with drips + scuffs on the frame band, baked once per symbol.
  function makeGrit(m) {
    var G = PIT.Graffiti;
    if (!G) return null;
    var c = document.createElement("canvas");
    c.width = c.height = SIZE;
    var ctx = c.getContext("2d"), S = SIZE, rng = PIT.makeRng(PIT.Graffiti.hash(m.id) % 100000 + 7);
    var col = m.tier === "cursed" ? P.glitch : (m.tier === "common" ? P.boneLt : m.frame);
    // frame-band only (keep the NFT portrait clean)
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, S, S);
    G.roundRectPath(ctx, 44, 44, S - 88, S - 88, 14);
    ctx.clip("evenodd");
    // grit speckle + scratches
    for (var i = 0; i < 900; i++) {
      ctx.fillStyle = rng() < 0.6 ? "rgba(0,0,0," + (0.25 + rng() * 0.4) + ")" : "rgba(255,250,235,0.18)";
      ctx.fillRect(rng() * S, rng() * S, 1 + rng() * 2, 1 + (rng() < 0.2 ? 1 : 0));
    }
    for (i = 0; i < 26; i++) {
      var sx = rng() * S, sy = rng() * S, L = 6 + rng() * 26, a = rng() * 6.28;
      ctx.strokeStyle = rng() < 0.5 ? "rgba(0,0,0,0.55)" : "rgba(255,255,255,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(a) * L, sy + Math.sin(a) * L); ctx.stroke();
    }
    // overspray haze in a corner
    G.sprayDot(ctx, rng() < 0.5 ? 0 : S, rng() < 0.5 ? 0 : S, 120, "#000000", 0.45, rng, 160);
    ctx.restore();
    // rough spray outline (black under, color over) + drips into the frame band
    G.sprayLine(ctx, G.roughRectPts(13, 13, S - 26, S - 26, rng, 5), 7, "#050505", rng, {});
    G.sprayLine(ctx, G.roughRectPts(15, 15, S - 30, S - 30, rng, 4), 5, col, rng, {});
    G.drips(ctx, 30, S - 30, 18, col, rng, 5, 20, 3.2);
    G.drips(ctx, 30, S - 30, S - 19, col, rng, 4, 9, 3);
    // tiny tag in the top band
    ctx.globalAlpha = 0.8;
    G.tag(ctx, m.tier === "cursed" ? "BURN" : (m.tier === "top" ? "TOASTY" : "PIT"), 52, 38, 18, m.tier === "cursed" ? P.toast : P.boneLt, rng, { rot: -0.05 });
    ctx.globalAlpha = 1;
    return c;
  }

  function paint(e, time) {
    var ctx = e.ctx, S = SIZE, t = time + e.phase;
    var frameW = 34, inner = frameW + 8, rOut = 28, rIn = 16;
    var fx = e.fx;
    var pulse = fx === "pulse" ? 0.5 + 0.5 * Math.sin(t * 4.2) : 0;
    ctx.clearRect(0, 0, S, S);

    // Backdrop glow (top skull pulses yellow; burnt smoulders red)
    if (fx === "pulse") {
      var g = ctx.createRadialGradient(S / 2, S / 2, S * 0.15, S / 2, S / 2, S * 0.72);
      g.addColorStop(0, rgba(P.yellow, 0.28 + pulse * 0.32));
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, S, S);
    } else if (fx === "cursed") {
      var cg = ctx.createRadialGradient(S / 2, S * 0.62, S * 0.1, S / 2, S / 2, S * 0.75);
      cg.addColorStop(0, rgba(P.toast, 0.28));
      cg.addColorStop(0.55, rgba(P.glitch, 0.18));
      cg.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = cg;
      ctx.fillRect(0, 0, S, S);
    }

    // Outer card
    ctx.save();
    roundRect(ctx, 4, 4, S - 8, S - 8, rOut);
    var body = ctx.createLinearGradient(0, 0, S, S);
    body.addColorStop(0, shade(e.frame, 1.25));
    body.addColorStop(0.45, e.frame);
    body.addColorStop(1, shade(e.frame, 0.45));
    ctx.fillStyle = body;
    ctx.fill();

    // Bevel: light top-left, dark bottom-right
    ctx.lineWidth = 6;
    ctx.strokeStyle = rgba("#ffffff", fx === "cursed" ? 0.18 : 0.45);
    ctx.beginPath();
    ctx.moveTo(18, S - 22);
    ctx.lineTo(18, 22);
    ctx.arcTo(18, 10, 32, 10, 14);
    ctx.lineTo(S - 22, 10);
    ctx.stroke();
    ctx.strokeStyle = rgba("#000000", 0.55);
    ctx.beginPath();
    ctx.moveTo(S - 16, 22);
    ctx.lineTo(S - 16, S - 22);
    ctx.arcTo(S - 16, S - 10, S - 30, S - 10, 14);
    ctx.lineTo(22, S - 10);
    ctx.stroke();

    // Inner chrome lip
    ctx.lineWidth = 4;
    ctx.strokeStyle = fx === "cursed" ? rgba("#ff5a00", 0.7) : rgba("#f0f0f4", 0.55);
    roundRect(ctx, frameW - 4, frameW - 4, S - (frameW - 4) * 2, S - (frameW - 4) * 2, rIn + 4);
    ctx.stroke();

    // Mat
    ctx.fillStyle = "#07070a";
    roundRect(ctx, inner - 2, inner - 2, S - (inner - 2) * 2, S - (inner - 2) * 2, rIn);
    ctx.fill();

    // Portrait
    var ix = inner + 2, iy = inner + 2, iw = S - (inner + 2) * 2, ih = iw;
    ctx.save();
    roundRect(ctx, ix, iy, iw, ih, rIn - 2);
    ctx.clip();
    if (e.img) {
      if (fx === "cursed") {
        // RGB-split and a slight shake so it reads cursed at a glance
        var jx = (Math.sin(t * 23) * 2.2) | 0;
        var jy = (Math.cos(t * 19) * 1.6) | 0;
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 1;
        ctx.drawImage(e.img, ix + jx, iy + jy, iw, ih);
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t * 11);
        ctx.drawImage(e.img, ix + jx + 4, iy + jy, iw, ih);
        ctx.fillStyle = rgba(P.glitch, 0.22);
        ctx.fillRect(ix, iy, iw, ih);
        ctx.globalCompositeOperation = "source-over";
        ctx.globalAlpha = 0.45;
        ctx.drawImage(e.img, ix + jx - 3, iy + jy, iw, ih);
        ctx.globalAlpha = 1;
        // Horizontal glitch slices
        if (quality) {
          var sl, sy, sh;
          for (sl = 0; sl < 3; sl++) {
            if (((Math.sin(t * 7 + sl * 2) * 0.5 + 0.5) > 0.72)) {
              sy = iy + ((t * 80 + sl * 97) % Math.max(8, ih - 20));
              sh = 8 + (sl * 6);
              var srcY = Math.max(0, (sy - iy) / ih * e.img.height);
              var srcH = Math.min(sh / ih * e.img.height, e.img.height - srcY);
              if (srcH > 1) {
                ctx.drawImage(e.img, 0, srcY, e.img.width, srcH,
                  ix + ((sl % 2) ? 10 : -12), sy, iw, sh);
              }
            }
          }
        }
      } else {
        // Toasty Skull's source is a dark glitch piece — lift it so it reads at slot size.
        if (fx === "pulse") ctx.filter = "brightness(1.48) contrast(1.18) saturate(1.2)";
        ctx.drawImage(e.img, ix, iy, iw, ih);
        ctx.filter = "none";
      }
    } else {
      ctx.fillStyle = shade(e.frame, 0.25);
      ctx.fillRect(ix, iy, iw, ih);
    }

    // Soft vignette
    var vg = ctx.createRadialGradient(S / 2, S / 2, S * 0.22, S / 2, S / 2, S * 0.52);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, fx === "cursed" ? "rgba(20,0,0,0.5)" : (fx === "pulse" ? "rgba(0,0,0,0.16)" : "rgba(0,0,0,0.28)"));
    ctx.fillStyle = vg;
    ctx.fillRect(ix, iy, iw, ih);

    // Idle diagonal shine (all tiers)
    var shineT = (t * 0.18) % 1.8;
    var shineX = (shineT - 0.35) * S * 1.5;
    ctx.save();
    ctx.translate(S / 2, S / 2);
    ctx.rotate(-Math.PI / 4);
    ctx.translate(-S / 2, -S / 2);
    var shg = ctx.createLinearGradient(shineX, 0, shineX + 90, 0);
    shg.addColorStop(0, "rgba(255,255,255,0)");
    shg.addColorStop(0.5, rgba("#ffffff", fx === "pulse" || fx === "shimmer" ? 0.28 : 0.16));
    shg.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = shg;
    ctx.fillRect(0, -S, S * 2, S * 3);
    ctx.restore();

    // Rare holographic sheen (gold + top)
    if (fx === "shimmer" || fx === "pulse") {
      var hp = ((t * 0.22) % 1);
      var hg = ctx.createLinearGradient(0, 0, S, S);
      hg.addColorStop(Math.max(0, hp - 0.18), "rgba(0,240,255,0)");
      var ha = fx === "pulse" ? 0.12 : 0.22;
      hg.addColorStop(hp, rgba(P.cyan, ha));
      hg.addColorStop(Math.min(1, hp + 0.08), rgba(P.magenta, ha * 0.8));
      hg.addColorStop(Math.min(1, hp + 0.16), rgba(P.yellow, ha * 0.75));
      hg.addColorStop(Math.min(1, hp + 0.28), "rgba(0,240,255,0)");
      ctx.globalCompositeOperation = "overlay";
      ctx.fillStyle = hg;
      ctx.fillRect(ix, iy, iw, ih);
      ctx.globalCompositeOperation = "source-over";
      // Gold shimmer sweep
      if (fx === "shimmer") {
        var gp = ((t * 0.35) % 1.4) - 0.2;
        var gx = ix + gp * iw;
        var gg = ctx.createLinearGradient(gx, iy, gx + 70, iy + ih);
        gg.addColorStop(0, "rgba(227,179,3,0)");
        gg.addColorStop(0.5, rgba(P.yellow, 0.45));
        gg.addColorStop(1, "rgba(227,179,3,0)");
        ctx.fillStyle = gg;
        ctx.fillRect(ix, iy, iw, ih);
      }
    }

    // Cursed static, scanlines, embers
    if (fx === "cursed") {
      if (quality) {
        var n = 90, i, px, py;
        ctx.fillStyle = rgba(P.glitch, 0.18 + 0.1 * Math.random());
        for (i = 0; i < n; i++) {
          px = ix + Math.random() * iw;
          py = iy + Math.random() * ih;
          ctx.fillRect(px, py, 1 + Math.random() * 3, 1);
        }
      }
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      var ln;
      for (ln = iy; ln < iy + ih; ln += 3) ctx.fillRect(ix, ln, iw, 1);
      // Ember flecks along the bottom
      var em, ex, ey, er;
      for (em = 0; em < 10; em++) {
        ex = ix + ((t * 30 + em * 53) % iw);
        ey = iy + ih - 8 - (em * 7 + Math.sin(t * 5 + em) * 6);
        er = 2 + (em % 3);
        ctx.fillStyle = rgba(em % 2 ? P.toast : P.yellow, 0.45 + 0.35 * Math.sin(t * 8 + em));
        ctx.beginPath();
        ctx.arc(ex, ey, er, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore(); // clip

    // Inner gold/chrome hairline
    ctx.lineWidth = 2;
    ctx.strokeStyle = rgba(e.frame, 0.85);
    roundRect(ctx, ix - 1, iy - 1, iw + 2, ih + 2, rIn - 2);
    ctx.stroke();

    // Bottom label bar
    var barH = 48, barY = S - frameW - barH + 10;
    ctx.fillStyle = "rgba(0,0,0,0.72)";
    ctx.fillRect(inner, barY, S - inner * 2, barH - 6);
    ctx.fillStyle = rgba(e.frame, 0.95);
    ctx.font = (PIT.Graffiti && PIT.Graffiti.ready) ? "30px " + PIT.Graffiti.FONT_STENCIL : "bold 28px monospace";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.shadowColor = rgba(e.frame, 0.7);
    ctx.shadowBlur = fx === "pulse" ? 10 + pulse * 10 : 4;
    ctx.fillText(e.short, inner + 14, barY + (barH - 6) / 2);
    ctx.shadowBlur = 0;
    if (fx === "cursed") {
      ctx.fillStyle = rgba(P.glitch, 0.95);
      ctx.font = (PIT.Graffiti && PIT.Graffiti.ready) ? "20px " + PIT.Graffiti.FONT_STENCIL : "bold 18px monospace";
      ctx.textAlign = "right";
      ctx.fillText("CURSED", S - inner - 14, barY + (barH - 6) / 2);
    }

    // Corner tier gem (top-right)
    var gx = S - inner - 8, gy = inner + 8, gs = 22;
    ctx.save();
    ctx.translate(gx, gy);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = shade(e.gem, 0.55);
    ctx.fillRect(-gs / 2 - 2, -gs / 2 - 2, gs + 4, gs + 4);
    var gemG = ctx.createLinearGradient(-gs / 2, -gs / 2, gs / 2, gs / 2);
    gemG.addColorStop(0, shade(e.gem, 1.4));
    gemG.addColorStop(0.5, e.gem);
    gemG.addColorStop(1, shade(e.gem, 0.5));
    ctx.fillStyle = gemG;
    ctx.fillRect(-gs / 2, -gs / 2, gs, gs);
    ctx.fillStyle = "rgba(255,255,255,0.65)";
    ctx.fillRect(-gs / 2 + 3, -gs / 2 + 3, gs * 0.35, gs * 0.18);
    ctx.restore();
    // Gem sparkle
    var sp = 0.5 + 0.5 * Math.sin(t * 6 + e.phase);
    ctx.fillStyle = rgba("#ffffff", 0.35 + sp * 0.5);
    ctx.beginPath();
    ctx.arc(gx, gy - 2, 2.2, 0, Math.PI * 2);
    ctx.fill();

    // v0.6 graffiti outline, drips and scuffs
    if (e.grit) ctx.drawImage(e.grit, 0, 0);

    // Top-tier extra outer pulse ring
    if (fx === "pulse") {
      ctx.lineWidth = 5;
      ctx.strokeStyle = rgba(P.yellow, 0.25 + pulse * 0.55);
      ctx.shadowColor = P.yellow;
      ctx.shadowBlur = 16 + pulse * 20;
      roundRect(ctx, 8, 8, S - 16, S - 16, rOut);
      ctx.stroke();
      ctx.shadowBlur = 0;
    }
  }

  function paintHud(e) {
    var ctx = e.hctx;
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.clearRect(0, 0, HUD, HUD);
    ctx.drawImage(e.canvas, 0, 0, HUD, HUD);
  }

  function paintAll(time) {
    var k;
    for (k in entries) {
      paint(entries[k], time);
      paintHud(entries[k]);
    }
    dirty = true;
    // Keep PIT.PIX in sync so the HUD and any leftover pixel path use NFT art
    if (PIT.PIX) {
      for (k in entries) {
        PIT.PIX.symbols[k] = entries[k].canvas;
        PIT.PIX.symbolHud[k] = entries[k].hud;
      }
    }
  }

  function loadOne(e, done) {
    var img = new Image();
    img.onload = function () { e.img = img; done(); };
    img.onerror = function () { done(); };
    img.src = (PIT.SYM_NFT_DATA && PIT.SYM_NFT_DATA[e.id]) || e.file;
  }

  PIT.SymbolArt = {
    init: function (cb) {
      var i, e, pending;
      for (i = 0; i < MANIFEST.length; i++) {
        e = makeEntry(MANIFEST[i]);
        entries[e.id] = e;
        paint(e, 0);
        paintHud(e);
      }
      if (PIT.PIX) {
        for (i = 0; i < MANIFEST.length; i++) {
          PIT.PIX.symbols[MANIFEST[i].id] = entries[MANIFEST[i].id].canvas;
          PIT.PIX.symbolHud[MANIFEST[i].id] = entries[MANIFEST[i].id].hud;
        }
      }
      pending = MANIFEST.length;
      function one() {
        pending--;
        if (pending <= 0) {
          ready = true;
          paintAll(0);
          if (cb) cb();
        }
      }
      for (i = 0; i < MANIFEST.length; i++) loadOne(entries[MANIFEST[i].id], one);
    },
    tick: function (dt) {
      acc += dt;
      var step = quality ? 0.05 : 0.16;
      if (acc < step) return false;
      acc = 0;
      var t = (typeof performance !== "undefined" ? performance.now() : Date.now()) / 1000;
      paintAll(t);
      return true;
    },
    canvas: function (id) { return entries[id] && entries[id].canvas; },
    hud: function (id) { return entries[id] && entries[id].hud; },
    setQuality: function (q) { quality = !!q; },
    isReady: function () { return ready; },
    manifest: function () { return MANIFEST.slice(); },
    drawSheet: function (dest) {
      var ctx = dest.getContext("2d"), W = dest.width, H = dest.height;
      var i, e, x, y, cell, pad, cols, rows, m, gx, gy, names;
      ctx.fillStyle = "#050506";
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = P.yellow;
      ctx.font = "bold 36px monospace";
      ctx.textAlign = "left";
      ctx.fillText("TOASTER PIT  ·  SYMBOLS", 36, 50);
      ctx.fillStyle = P.bone;
      ctx.font = "18px monospace";
      ctx.fillText("v" + PIT.VERSION + "   Coty's NFTs  ·  SkulRz PFP, Messed and Mixed, Mr. Toasty's Skullz", 36, 78);

      cols = 7;
      pad = 28;
      cell = Math.min(200, Math.floor((W - pad * 2) / cols) - 12);
      for (i = 0; i < MANIFEST.length; i++) {
        e = entries[MANIFEST[i].id];
        m = MANIFEST[i];
        x = pad + i * (cell + 16);
        y = 110;
        ctx.fillStyle = "#101014";
        ctx.fillRect(x - 6, y - 6, cell + 12, cell + 148);
        ctx.strokeStyle = m.frame;
        ctx.lineWidth = 2;
        ctx.strokeRect(x - 6, y - 6, cell + 12, cell + 148);
        if (e && e.canvas) {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          ctx.drawImage(e.canvas, x, y, cell, cell);
        }
        ctx.fillStyle = m.frame;
        ctx.font = "bold 16px monospace";
        ctx.textAlign = "center";
        ctx.fillText(m.name, x + cell / 2, y + cell + 24);
        ctx.fillStyle = P.bone;
        ctx.font = "12px monospace";
        ctx.fillText(m.tier.toUpperCase(), x + cell / 2, y + cell + 44);
        ctx.fillStyle = "#9a90a4";
        ctx.font = "11px monospace";
        var lines = [m.collection, m.title];
        ctx.fillText(lines[0], x + cell / 2, y + cell + 66);
        ctx.fillText(lines[1], x + cell / 2, y + cell + 82);
        var s = PIT.SYM_BY_ID && PIT.SYM_BY_ID[m.id];
        if (s && s.pay) {
          ctx.fillStyle = P.gold;
          ctx.font = "11px monospace";
          ctx.fillText("pays " + s.pay[3] + " / " + s.pay[4] + " / " + s.pay[5], x + cell / 2, y + cell + 108);
        }
      }
      ctx.textAlign = "left";
      ctx.fillStyle = "#666070";
      ctx.font = "12px monospace";
      ctx.fillText("Payouts and odds are unchanged from v0.3.  Charm icons stay crisp 4-tone pixel art.", 36, H - 24);
    }
  };
})();
