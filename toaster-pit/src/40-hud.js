// Toaster Pit v0.7 — 2D HUD (v0.7: on-screen interactables, tooltips, tools strip), graffiti/stencil chrome, touch-first controls (Pointer Events,
// thumb-zone control bar, tap / long-press inspect, menu, how-to overlay, safe areas, hi-DPI). RGB-split, payout pops, mute button, crumb ticks.
(function () {
  var hud, ctx, W, H, dpr = 1;
  var buttons = [];
  var hoverId = null;
  var flash = null; // { text, color, t, life, rgb }
  var toastyLine = "Sit down. The toaster's already warm.";
  var toastyT = 0;
  var crumbAnim = 0, crumbShown = 0;
  var burnPulse = 0;
  var uiShake = 0;
  var pops = [];
  var lastCrumbTick = 0;
  var pointer = { x: 0, y: 0, down: false };
  var modal = null;           // { kind: 'howto' | 'menu' | 'inspect', ... }
  var press = null;           // active pointer press { id, x, y, t, btn, long }
  var insets = { t: 0, r: 0, b: 0, l: 0 };
  var probe = null;
  var lastBtnsAt = 0;
  var LONG_MS = 450;
  var frameStart = 0;         // performance.now() at the top of the game frame
  var isTouch = false;        // coarse pointer / touch device
  var BAR_BTN = 48;           // >= 44 px tap targets
  var L = {};                 // layout for this frame

  function S() {
    // Scale unit: 1 at 1280x720, integer-ish for pixel font.
    return Math.max(2, Math.round(Math.min(W / 420, H / 240)));
  }

  function btn(id, x, y, w, h, label, style) {
    buttons.push({ id: id, x: x, y: y, w: w, h: h, label: label, style: style || "gold" });
  }

  function hit(x, y) {
    var i, b;
    for (i = buttons.length - 1; i >= 0; i--) {
      b = buttons[i];
      if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) {
        if (b.id.indexOf("ia:") === 0 && PIT.Interact && PIT.Interact.raycast) {
          var picked = PIT.Interact.raycast(x, y);
          if (picked) for (var j = buttons.length - 1; j >= 0; j--) {
            var q = buttons[j];
            if (q.id === picked && x >= q.x && x <= q.x + q.w && y >= q.y && y <= q.y + q.h) return q;
          }
        }
        return b;
      }
    }
    return null;
  }

  // v0.6 graffiti chrome: rough spray borders, drips, tape, grit. Baked per size so it never flickers.
  var decoCache = {}, decoCount = 0;
  function deco(kind, w, h, border, extra) {
    var G = PIT.Graffiti;
    if (!G || !G.ready) return null;
    w = Math.round(w); h = Math.round(h);
    var key = kind + "|" + w + "|" + h + "|" + border + "|" + (extra || "") + "|" + dpr;
    if (decoCache[key]) return decoCache[key];
    if (decoCount > 80) { decoCache = {}; decoCount = 0; }
    var pad = 22, c = document.createElement("canvas"), k = Math.min(3, dpr || 1);
    c.width = (w + pad * 2) * k; c.height = (h + pad * 2 + 26) * k;
    var g = c.getContext("2d"), rng = PIT.makeRng(G.hash(key) % 99991 + 3);
    g.scale(k, k);
    g.translate(pad, pad);
    // grit inside
    for (var i = 0; i < (w * h) / 60; i++) {
      g.fillStyle = rng() < 0.6 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.35)";
      g.fillRect(rng() * w, rng() * h, 1 + rng() * 2, 1);
    }
    if (kind === "panel") {
      G.sprayLine(g, G.roughRectPts(1, 1, w - 2, h - 2, rng, 3), 2.4, border, rng, {});
      G.drips(g, 8, w - 8, h - 1, border, rng, Math.max(1, Math.round(w / 110)), 16, 2);
      // tape strip on a corner
      g.save();
      g.translate(4, 2);
      g.rotate(-0.6);
      g.fillStyle = "rgba(230,220,196,0.55)";
      g.fillRect(-14, -5, 30, 10);
      g.restore();
      g.save();
      g.translate(w - 6, h - 3);
      g.rotate(-0.55);
      g.fillStyle = "rgba(230,220,196,0.4)";
      g.fillRect(-12, -4, 24, 8);
      g.restore();
    } else {
      // sticker / stencil button: white die-cut edge + spray border + one drip
      g.strokeStyle = "rgba(243,238,230,0.9)";
      g.lineWidth = 2;
      G.roundRectPath(g, -3, -3, w + 6, h + 6, 6);
      g.stroke();
      G.sprayLine(g, G.roughRectPts(1, 1, w - 2, h - 2, rng, 2), extra === "hot" ? 3.2 : 2.2, border, rng, {});
      G.drip(g, 6 + rng() * (w - 12), h, 5 + rng() * 10, 2, border);
    }
    decoCache[key] = { c: c, pad: pad, w: w + pad * 2, h: h + pad * 2 + 26 };
    decoCount++;
    return decoCache[key];
  }

  function panel(x, y, w, h, fill, border) {
    ctx.fillStyle = fill || "rgba(0,0,0,0.78)";
    ctx.fillRect(x, y, w, h);
    var d = deco("panel", w, h, border || PIT.PAL.gold);
    if (d) { ctx.drawImage(d.c, Math.round(x) - d.pad, Math.round(y) - d.pad, d.w, d.h); return; }
    ctx.strokeStyle = border || PIT.PAL.gold;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
  }

  function drawBtn(b, s) {
    var hot = hoverId === b.id || (press && press.btn && press.btn.id === b.id);
    var pal = PIT.PAL;
    var fill, border, text, rgb = false;
    if (b.style === "burn") {
      fill = hot ? "#2a0008" : "#140005";
      border = pal.glitch;
      text = pal.glitch;
      rgb = true;
    } else if (b.style === "cyan") {
      fill = hot ? "#002830" : "#001014";
      border = pal.cyan;
      text = pal.cyan;
    } else if (b.style === "magenta") {
      fill = hot ? "#2a0020" : "#140010";
      border = pal.magenta;
      text = pal.magenta;
    } else if (b.style === "dim") {
      fill = "#0a0a0a";
      border = "#3a3a3a";
      text = "#6a6a6a";
    } else {
      fill = hot ? "#2a2000" : "#120e00";
      border = pal.gold;
      text = pal.yellow;
      rgb = true;
    }
    ctx.fillStyle = fill;
    ctx.fillRect(b.x, b.y, b.w, b.h);
    var d = deco("btn", b.w, b.h, border, hot ? "hot" : "");
    if (d) ctx.drawImage(d.c, Math.round(b.x) - d.pad, Math.round(b.y) - d.pad, d.w, d.h);
    else {
      ctx.strokeStyle = border;
      ctx.lineWidth = hot ? 3 : 2;
      ctx.strokeRect(b.x + 1, b.y + 1, b.w - 2, b.h - 2);
    }
    var scale = Math.max(2, Math.min(b.h >= 44 ? 3 : s, Math.floor((b.h - 12) / 7)));
    if (b.small) scale = 2;
    // shrink if the label is wide
    while (scale > 1 && PIT.textWidth(b.label, scale) > b.w - 8) scale--;
    var tw = PIT.textWidth(b.label, scale);
    var tx = b.x + ((b.w - tw) >> 1);
    var ty = b.y + ((b.h - 7 * scale) >> 1);
    if (rgb) PIT.drawRgbText(ctx, b.label, tx, ty, scale, text, Math.max(1, scale >> 1));
    else PIT.drawText(ctx, b.label, tx, ty, scale, text);
  }

  function drawCharmIcon(id, x, y, px) {
    var img = PIT.PIX.charmHud[id] || PIT.PIX.charms[id];
    if (!img) return;
    PIT.crisp(ctx);
    ctx.drawImage(img, x, y, px, px);
  }

  function drawSymbolIcon(id, x, y, px) {
    var img = (PIT.SymbolArt && PIT.SymbolArt.hud(id)) || PIT.PIX.symbolHud[id] || PIT.PIX.symbols[id];
    if (!img) return;
    // NFT icons are high-res — smooth them. Charm icons stay crisp elsewhere.
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, x, y, px, px);
    PIT.crisp(ctx);
  }

  function drawToastyLine(s) {
    if (!toastyLine) return;
    var scale = Math.max(2, s - 1);
    var maxW = W - 48 - insets.l - insets.r;
    if (W < 520) scale = 2;
    var lines = PIT.wrapText(toastyLine, scale, maxW);
    if (lines.length > 3) lines = lines.slice(0, 3);
    var boxH = lines.length * (7 * scale + 4) + 16;
    var boxW = 0, i;
    for (i = 0; i < lines.length; i++) boxW = Math.max(boxW, PIT.textWidth(lines[i], scale));
    boxW += 20;
    var x = (W - boxW) >> 1;
    var y = (L.lineBottom || (H - 70)) - boxH;
    L.toastyTop = y;
    panel(x, y, boxW, boxH, "rgba(0,0,0,0.82)", PIT.PAL.magenta);
    // tiny "MR. TOASTY" tag, RGB-split
    PIT.drawRgbText(ctx, "MR. TOASTY", x + 8, y - 10, Math.max(1, s - 2), PIT.PAL.cyan, 1);
    for (i = 0; i < lines.length; i++) {
      PIT.drawRgbText(ctx, lines[i], x + 10, y + 8 + i * (7 * scale + 4), scale, PIT.PAL.yellow, 1);
    }
  }

  function drawPops(s, dt) {
    var i, p, a, y, sc, tw, x;
    for (i = pops.length - 1; i >= 0; i--) {
      p = pops[i];
      p.t += dt;
      if (p.t > p.life) { pops.splice(i, 1); continue; }
      a = 1 - p.t / p.life;
      sc = (s + 2) * (1 + Math.sin(Math.min(1, p.t * 10) * Math.PI) * 0.35);
      y = (p.y0 != null ? p.y0 : H * 0.36) - p.t * (H * 0.16);
      tw = PIT.textWidth(p.text, sc);
      x = ((W - tw) >> 1) + (p.ox || 0);
      ctx.globalAlpha = Math.max(0, a);
      if (p.rgb) PIT.drawRgbText(ctx, p.text, x, y, sc, p.color, 2);
      else PIT.drawText(ctx, p.text, x, y, sc, p.color);
      ctx.globalAlpha = 1;
    }
  }

  function drawFlash(s) {
    if (!flash) return;
    flash.t += flash._dt || 0.016;
    if (flash.t > flash.life) { flash = null; return; }
    var a = 1 - flash.t / flash.life;
    if (a < 0.15 && (flash.t * 16 | 0) % 2 === 0) return;
    var scale = (s + 2) + (flash.rgb ? 1 : 0);
    while (scale > 2 && PIT.textWidth(flash.text, scale) > W - 24) scale--; // v0.7: fit long tool messages on phones
    var tw = PIT.textWidth(flash.text, scale);
    var x = (W - tw) >> 1, y = H * 0.28;
    if (flash.rgb) PIT.drawRgbText(ctx, flash.text, x, y, scale, flash.color, 2);
    else PIT.drawText(ctx, flash.text, x, y, scale, flash.color);
  }

  function drawBurnVeil() {
    if (burnPulse <= 0) return;
    ctx.fillStyle = "rgba(255,0,64," + (0.18 * burnPulse) + ")";
    ctx.fillRect(0, 0, W, H);
    // magenta/cyan edge, not blood
    ctx.fillStyle = "rgba(255,0,200," + (0.08 * burnPulse) + ")";
    ctx.fillRect(0, 0, W, 8);
    ctx.fillStyle = "rgba(0,240,255," + (0.08 * burnPulse) + ")";
    ctx.fillRect(0, H - 8, W, 8);
  }

  // ---------- layout ----------
  function layout() {
    var padB = Math.max(8, insets.b + 6);
    L.padL = Math.max(8, insets.l + 6);
    L.padR = Math.max(8, insets.r + 6);
    L.top = Math.max(8, insets.t + 6);
    L.barH = BAR_BTN;
    L.barY = H - padB - BAR_BTN;           // thumb zone: bottom of the screen
    L.secY = L.barY - BAR_BTN - 8;         // optional second row (RE-PULL / RESTOCK on narrow)
    L.narrow = W < 600;
    L.lineBottom = L.barY - 10;
  }

  function wrapLines(text, scale, maxW) { return PIT.wrapText(text, scale, maxW); }

  // ---------- play HUD ----------
  function statPanel(state, s) {
    var t2 = 2, x = L.padL, y = L.top, h, w;
    if (L.narrow) {
      // one full-width panel, two rows, scale 2 text (no overlap in portrait)
      w = W - L.padL - L.padR; h = 2 * (7 * t2) + 24;
      panel(x, y, w, h, "rgba(0,0,0,0.82)", PIT.PAL.gold);
      PIT.drawRgbText(ctx, "CRUMBS " + Math.floor(crumbShown), x + 8, y + 7, t2, PIT.PAL.yellow, 1);
      var dt = "DEBT " + state.debt;
      PIT.drawRgbText(ctx, dt, x + w - 8 - PIT.textWidth(dt, t2), y + 7, t2, PIT.PAL.toast, 1);
      PIT.drawText(ctx, "BANK " + state.banked, x + 8, y + 14 + 7 * t2, t2, PIT.PAL.gold);
      var r2 = "D" + state.deadline + " S" + state.session + "/" + PIT.SESSIONS_PER_DEADLINE + " PULLS " + state.pullsLeft;
      PIT.drawText(ctx, r2, x + w - 8 - PIT.textWidth(r2, t2), y + 14 + 7 * t2, t2, PIT.PAL.bone);
      return y + h;
    }
    var big = Math.max(2, s), sm = Math.max(2, s - 1);
    var l1 = "CRUMBS", l2 = String(Math.floor(crumbShown)), l3 = "BANK " + state.banked;
    w = Math.max(PIT.textWidth(l1, sm), PIT.textWidth("00000", big), PIT.textWidth(l3, sm)) + 24;
    h = 7 * sm * 2 + 7 * big + 30;
    panel(x, y, w, h, "rgba(0,0,0,0.8)", PIT.PAL.gold);
    PIT.drawRgbText(ctx, l1, x + 8, y + 7, sm, PIT.PAL.yellow, 1);
    PIT.drawText(ctx, l2, x + 8, y + 13 + 7 * sm, big, PIT.PAL.yellow);
    PIT.drawText(ctx, l3, x + 8, y + 19 + 7 * sm + 7 * big, sm, PIT.PAL.gold);
    var r1 = "DEBT " + state.debt, r2b = "DEADLINE " + state.deadline,
      r3 = "SESSION " + state.session + "/" + PIT.SESSIONS_PER_DEADLINE + "  PULLS " + state.pullsLeft;
    var rw = Math.max(PIT.textWidth(r1, sm), PIT.textWidth(r2b, sm), PIT.textWidth(r3, sm)) + 24;
    var rx = W - L.padR - rw;
    panel(rx, y, rw, h, "rgba(0,0,0,0.8)", PIT.PAL.toast);
    PIT.drawRgbText(ctx, r1, rx + 8, y + 7, sm, PIT.PAL.toast, 1);
    PIT.drawText(ctx, r2b, rx + 8, y + 13 + 7 * sm, sm, PIT.PAL.gold);
    PIT.drawText(ctx, r3, rx + 8, y + 19 + 14 * sm, sm, PIT.PAL.bone);
    return y + h;
  }

  // v0.7 tools strip: butter, holds, smacks, foam, tray + what the next pull carries
  function toolsStrip(state, bottom) {
    var t = state.tools;
    if (!t) return bottom;
    var nH = PIT.Tools.heldCount(state);
    var tags = PIT.Tools.nextTags(state);
    var items = [["BUTTER", t.butter, PIT.PAL.yellow], ["HOLDS", Math.max(0, t.holdsLeft - nH), PIT.PAL.cyan], ["SMACKS", t.smacksLeft, PIT.PAL.toast],
      ["FOAM", t.foam, PIT.PAL.cyan], ["TRAY", t.tray, PIT.PAL.gold]];
    var t2 = 2, x = L.padL, y = bottom + 6, i;
    if (L.narrow) {
      var w = W - L.padL - L.padR, rowH = 7 * t2 + 10;
      var line = items.map(function (it) { return (it[0] === "BUTTER" ? "BTR" : it[0] === "SMACKS" ? "SMK" : it[0] === "HOLDS" ? "HLD" : it[0]) + " " + it[1]; });
      var nextTxt = tags.length ? "NEXT: " + tags.join(" · ") : "";
      var nextRows = nextTxt ? wrapLines(nextTxt, t2, w - 16) : [];
      var h = rowH + nextRows.length * rowH + 4;
      panel(x, y, w, h, "rgba(0,0,0,0.74)", PIT.PAL.cyan);
      var cx = x + 8, gap = Math.max(6, (w - 16 - line.reduce(function (a, b) { return a + PIT.textWidth(b, t2); }, 0)) / 4);
      for (i = 0; i < line.length; i++) { PIT.drawText(ctx, line[i], cx, y + 6, t2, items[i][2]); cx += PIT.textWidth(line[i], t2) + gap; }
      for (i = 0; i < nextRows.length; i++) PIT.drawText(ctx, nextRows[i], x + 8, y + 6 + rowH * (i + 1), t2, PIT.PAL.magenta);
      return y + h;
    }
    var rows = items.map(function (it) { return it[0] + " " + it[1]; });
    var nx = tags.length ? ["NEXT PULL:"].concat(tags) : [];
    var all = rows.concat(nx), ww = 0;
    all.forEach(function (r) { ww = Math.max(ww, PIT.textWidth(r, t2)); });
    ww += 20;
    var hh = all.length * (7 * t2 + 7) + 10;
    panel(x, y, ww, hh, "rgba(0,0,0,0.72)", PIT.PAL.cyan);
    for (i = 0; i < all.length; i++) {
      var col = i < rows.length ? items[i][2] : PIT.PAL.magenta;
      PIT.drawText(ctx, all[i], x + 10, y + 7 + i * (7 * t2 + 7), t2, col);
    }
    return bottom; // desktop: charm bar keeps its old spot
  }

  function drawPlayHud(state, s) {
    var bottom = toolsStrip(state, statPanel(state, s));
    // Charm bar: tap or long-press an icon for info (44 px hit areas)
    var owned = Object.keys(state.charms);
    if (owned.length) {
      var icon = 32, gap = 12, hitS = 44;
      var cw = owned.length * (icon + gap) + 12;
      var cx = (W - cw) >> 1, cy = L.narrow ? bottom + 8 : L.top;
      if (!L.narrow && cx < W * 0.3) cy = bottom + 8;
      panel(cx, cy, cw, icon + 12, "rgba(0,0,0,0.75)", PIT.PAL.cyan);
      owned.forEach(function (id, i) {
        var ix = cx + 6 + gap / 2 + i * (icon + gap), iy = cy + 6;
        drawCharmIcon(id, ix, iy, icon);
        btn("charm:" + id, ix + icon / 2 - hitS / 2, iy + icon / 2 - hitS / 2, hitS, hitS, "", "cyan");
      });
    }
    // Reel cells + lever as tap targets (tap = pull lever, tap / long-press cell = symbol info)
    if (!modal && PIT.Scene && PIT.Scene.screenRects && !(PIT.Scene.isSpinning && PIT.Scene.isSpinning())) {
      var R = PIT.Scene.screenRects();
      if (R && R.cells && state.lastGrid) {
        for (var r = 0; r < 3; r++) for (var c = 0; c < 5; c++) {
          var q = R.cells[r][c];
          if (q) buttons.unshift({ id: "cell:" + r + "," + c, x: q.x, y: q.y, w: q.w, h: q.h, label: "", style: "gold" });
        }
      }
      if (R && R.lever && state.status === "play") {
        var lv = R.lever, lw = Math.max(44, lv.w), lh = Math.max(44, lv.h);
        buttons.unshift({ id: "pull", x: lv.x + lv.w / 2 - lw / 2, y: lv.y + lv.h / 2 - lh / 2, w: lw, h: lh, label: "", style: "gold" });
      }
      // v0.7: 3D interactables (stickers, dial, smack plate, tray, foam, TV, NFT frames) under every other target
      if (PIT.Interact && state.status === "play" && PIT.game && PIT.game.screen === "play") {
        var ia = PIT.Interact.rects().map(function (q) { return { id: q.id, x: q.x, y: q.y, w: q.w, h: q.h, label: "", style: "gold" }; });
        Array.prototype.unshift.apply(buttons, ia);
      }
    }
  }

  // v0.8: credit card for a wall piece (tap a frame). Non-blocking, fades after a few seconds.
  var creditCard = null;
  function drawCreditCard(dt) {
    var c = creditCard;
    if (!c) return;
    c.t += dt;
    if (c.t > c.life) { creditCard = null; return; }
    var a = Math.min(1, c.t * 8, (c.life - c.t) / 0.4);
    var maxW = Math.min(440, W - 24 - insets.l - insets.r), pad = 12;
    var title = String(c.title || "").toUpperCase();
    var body = [];
    wrapLines("FROM " + String(c.collection || "").toUpperCase(), 2, maxW - pad * 2).forEach(function (w) { body.push({ t: w, c: PIT.PAL.boneLt }); });
    wrapLines("ART BY " + (c.artist ? String(c.artist).toUpperCase() : "THE " + String(c.collection || "").toUpperCase() + " ARTIST"), 2, maxW - pad * 2).forEach(function (w) { body.push({ t: w, c: c.own ? PIT.PAL.yellow : PIT.PAL.cyan }); });
    var ts = fitScale(title, 3, maxW - pad * 2);
    var h = pad + 10 + 7 * ts + 8 + body.length * 19 + pad;
    var bottom = (L.toastyTop != null && toastyLine ? L.toastyTop - 18 : (L.lineBottom || H - 70) - 10);
    var x = (W - maxW) >> 1, y = Math.max(L.top + 40, bottom - h);
    ctx.save();
    ctx.globalAlpha = a;
    panel(x, y, maxW, h, "rgba(6,4,10,0.94)", c.own ? PIT.PAL.magenta : PIT.PAL.cyan);
    PIT.drawText(ctx, c.own ? "NOW ON THE WALL / COTY LAKE" : "NOW ON THE WALL", x + pad, y + 6, 1, PIT.PAL.bone);
    PIT.drawRgbText(ctx, title, x + pad, y + pad + 6, ts, PIT.PAL.yellow, 1);
    var yy = y + pad + 14 + 7 * ts;
    body.forEach(function (b) { PIT.drawText(ctx, b.t, x + pad, yy, 2, b.c); yy += 19; });
    ctx.restore();
    L.card = { x: x, y: y, w: maxW, h: h };
  }

  function creditRows(maxW) {
    var list = (PIT.Nfts && PIT.Nfts.credits) ? PIT.Nfts.credits() : [], rows = [];
    list.forEach(function (e) {
      var head = (e.collection + (e.count > 1 ? " (" + e.count + ")" : "") + (e.fresh ? " - NEW" : "")).toUpperCase();
      wrapLines(head, 2, maxW).forEach(function (w, k) { rows.push({ t: w, c: e.own ? PIT.PAL.magenta : PIT.PAL.yellow, head: true, gap: k === 0 }); });
      if (e.artists.length) wrapLines(("ART: " + e.artists.join(", ")).toUpperCase(), 2, maxW - 8).forEach(function (w) { rows.push({ t: w, c: e.own ? PIT.PAL.yellow : PIT.PAL.cyan }); });
    });
    return rows;
  }

  // v0.7 desktop hover tooltip for interactables and reels
  function drawTooltip(state, id) {
    var inf = PIT.Tools && PIT.Tools.info(state, id);
    if (!inf) return;
    var maxW = Math.min(400, W - 24), t2 = 2, body = [];
    inf.lines.forEach(function (ln) { wrapLines(ln, 2, maxW - 20).forEach(function (w) { body.push(w); }); });
    var ts = fitScale(inf.title, 3, maxW - 20);
    var h = 12 + 7 * ts + 8 + body.length * 19 + 8 + 7 * t2 + 12;
    var x = pointer.x + 18, y = pointer.y + 18;
    if (x + maxW > W - 8) x = pointer.x - maxW - 12;
    if (y + h > L.barY - 4) y = Math.max(L.top, pointer.y - h - 12);
    if (x < 8) x = 8;
    panel(x, y, maxW, h, "rgba(6,4,10,0.94)", inf.color || PIT.PAL.cyan);
    PIT.drawRgbText(ctx, inf.title, x + 10, y + 10, ts, inf.color || PIT.PAL.yellow, 1);
    var yy = y + 18 + 7 * ts;
    body.forEach(function (b) { PIT.drawText(ctx, b, x + 10, yy, 2, PIT.PAL.boneLt); yy += 19; });
    PIT.drawText(ctx, inf.status, x + 10, yy + 6, t2, inf.ready ? PIT.PAL.yellow : PIT.PAL.boneDk);
    L.tip = { id: id, x: x, y: y, w: maxW, h: h };
  }

  function openInspectTool(id) {
    var st = PIT.game && PIT.game.state, inf = st && PIT.Tools && PIT.Tools.info(st, id);
    if (!inf) return;
    var verb = id.indexOf("ia:sticker") === 0 ? "PEEL" : id === "ia:dial" ? "TURN" : id === "ia:smack" ? "SMACK" : id === "ia:tray" ? "CASH IN" : id === "ia:foam" ? "SPRAY" : id === "ia:tv" ? "BET" : id.indexOf("ia:nft:") === 0 ? "CLAIM" : id.indexOf("cell:") === 0 ? (st.tools.held[+id.split(",")[1]] ? "RELEASE" : "HOLD") : "TAP";
    var useId = id.indexOf("cell:") === 0 ? "hold:" + id.split(",")[1] : id;
    var lines = inf.lines.map(function (t) { return { t: t }; });
    lines.push({ t: inf.status, c: inf.ready ? PIT.PAL.yellow : PIT.PAL.boneDk });
    modal = { kind: "inspect", title: inf.title, lines: lines, use: useId, verb: verb, canUse: !!inf.ready, symbol: id.indexOf("cell:") === 0 && st.lastGrid ? st.lastGrid[+id.slice(5).split(",")[0]][+id.split(",")[1]] : null };
    PIT.audio && PIT.audio.click && PIT.audio.click();
  }

  function drawTitle(s) {
    var title = "TOASTER PIT";
    var ts = Math.max(4, s * 2);
    while (ts > 3 && PIT.textWidth(title, ts) > W - 24) ts--;
    var tw = PIT.textWidth(title, ts), ty = Math.max(L.top + 6, H * 0.08);
    PIT.drawRgbText(ctx, title, (W - tw) >> 1, ty, ts, PIT.PAL.yellow, Math.max(2, ts >> 2));
    var sub = "MR. TOASTY'S BASEMENT THERAPY";
    var ss = Math.max(2, s);
    while (ss > 2 && PIT.textWidth(sub, ss) > W - 24) ss--;
    PIT.drawRgbText(ctx, sub, (W - PIT.textWidth(sub, ss)) >> 1, ty + 9 * ts, ss, PIT.PAL.gold, 1);
    var tag = "FEED THE BREADLORD";
    PIT.drawText(ctx, tag, (W - PIT.textWidth(tag, 2)) >> 1, ty + 9 * ts + 10 * ss, 2, PIT.PAL.toast);
    var hint = isTouch ? "TAP SIT DOWN  ·  LONG-PRESS FOR INFO  ·  ? FOR HELP"
      : "SPACE/ENTER PULL  X FRIDGE  C CRT  Q QUALITY  M MUTE  ? HELP";
    var hs = 2;
    var hl = wrapLines(hint, hs, W - 32);
    for (var i = 0; i < hl.length; i++) {
      var hy = L.barY - 12 - (hl.length - i) * (7 * hs + 6);
      PIT.drawText(ctx, hl[i], (W - PIT.textWidth(hl[i], hs)) >> 1, hy, hs, PIT.PAL.bone);
    }
  }

  // ---------- fridge ----------
  function drawShop(state, s) {
    var cols = W < 560 ? 1 : 2;
    // narrow screens put RESTOCK in a second bar row: keep the panel above it
    var top = L.top, bottom = (cols === 1 ? L.secY : L.barY) - 10;
    var boxW = Math.min(W - L.padL - L.padR, cols === 1 ? 520 : 600);
    var x = (W - boxW) >> 1, y = top;
    var boxH = bottom - top;
    panel(x, y, boxW, boxH, "rgba(0,0,0,0.9)", PIT.PAL.cyan);
    var hs = boxW < 400 ? 2 : Math.max(2, Math.min(3, s));
    PIT.drawRgbText(ctx, "VENDING FRIDGE", x + 14, y + 10, hs, PIT.PAL.cyan, 1);
    PIT.drawText(ctx, "LOOSE " + state.loose + "  BANK " + state.banked + "  DEBT " + state.debt, x + 14, y + 16 + 7 * hs, 2, PIT.PAL.gold);
    var hint = isTouch ? "TAP A CHARM TO INSPECT AND BUY" : "CLICK A CHARM (OR 1-4) TO INSPECT AND BUY";
    PIT.drawText(ctx, hint, x + 14, y + 26 + 7 * hs + 14, PIT.textWidth(hint, 2) <= boxW - 28 ? 2 : 1, PIT.PAL.bone);
    var offers = state.shopOffers || [];
    var gy = y + 46 + 7 * hs + 14, gap = 8;
    var rows = Math.ceil(Math.max(1, offers.length) / cols);
    var cw = Math.floor((boxW - 28 - gap * (cols - 1)) / cols);
    var ch = Math.floor((y + boxH - 12 - gy - gap * (rows - 1)) / rows);
    ch = Math.max(44, Math.min(cols === 1 ? 118 : 150, ch));
    for (var i = 0; i < offers.length; i++) {
      var id = offers[i], c = PIT.CHARM_BY_ID[id];
      if (!c) continue;
      var ox = x + 14 + (i % cols) * (cw + gap), oy = gy + Math.floor(i / cols) * (ch + gap);
      var affordable = state.loose >= c.cost, owned = !!state.charms[id];
      panel(ox, oy, cw, ch, affordable ? "rgba(20,16,0,0.95)" : "rgba(10,10,10,0.95)", affordable ? PIT.PAL.gold : "#3a3a3a");
      var icon = Math.max(24, Math.min(48, ch - 16));
      drawCharmIcon(id, ox + 8, oy + ((ch - icon) >> 1), icon);
      var tx = ox + icon + 16, tsz = 2;
      PIT.drawText(ctx, c.name.toUpperCase(), tx, oy + 8, tsz, affordable ? PIT.PAL.yellow : PIT.PAL.bone);
      PIT.drawText(ctx, c.cost + " CRUMBS" + (owned ? "  OWNED" : ""), tx, oy + 12 + 7 * tsz, tsz, affordable ? PIT.PAL.gold : "#7a7a7a");
      var ds = 2, dy = oy + 18 + 14 * tsz;
      var dl = wrapLines(c.desc, ds, cw - icon - 26);
      if (dy + dl.length * 17 > oy + ch - 4) { ds = 1; dl = wrapLines(c.desc, 1, cw - icon - 26); }
      var lh = ds === 2 ? 17 : 11;
      for (var d = 0; d < dl.length && dy + 7 * ds < oy + ch - 4; d++) { PIT.drawText(ctx, dl[d], tx, dy, ds, PIT.PAL.bone); dy += lh; }
      btn("offer:" + id, ox, oy, cw, ch, "", "gold");
    }
    if (!offers.length) PIT.drawText(ctx, "THE FRIDGE IS EMPTY.", x + 14, gy + 20, 2, PIT.PAL.bone);
  }

  function centerPanel(h, border, fill) {
    var boxW = Math.min(W - L.padL - L.padR, 560);
    var x = (W - boxW) >> 1;
    var y = Math.max(L.top, ((L.barY - h) >> 1));
    panel(x, y, boxW, h, fill || "rgba(0,0,0,0.92)", border);
    return { x: x, y: y, w: boxW };
  }

  function fitScale(text, want, maxW) { var sc = want; while (sc > 2 && PIT.textWidth(text, sc) > maxW) sc--; return sc; }

  function drawDeadline(state, s) {
    var total = state.banked + state.loose, ok = total >= state.debt, ts = Math.max(2, s);
    var P0 = centerPanel(7 * (ts + 1) + 14 * ts + 60, ok ? PIT.PAL.gold : PIT.PAL.glitch);
    var tw = P0.w - 32;
    PIT.drawRgbText(ctx, "DEADLINE", P0.x + 16, P0.y + 14, fitScale("DEADLINE", ts + 1, tw), ok ? PIT.PAL.yellow : PIT.PAL.glitch, 1);
    var a = "THE BREADLORD WANTS " + state.debt, b = "YOU HAVE " + total;
    PIT.drawText(ctx, a, P0.x + 16, P0.y + 26 + 7 * (ts + 1), fitScale(a, ts, tw), PIT.PAL.gold);
    PIT.drawText(ctx, b, P0.x + 16, P0.y + 36 + 7 * (ts + 1) + 7 * ts, fitScale(b, ts, tw), ok ? PIT.PAL.yellow : PIT.PAL.toast);
  }

  function drawPaid(state, s) {
    var ts = Math.max(2, s);
    var P0 = centerPanel(7 * ts * 3 + 60, PIT.PAL.yellow), tw = P0.w - 32;
    var t = "THE BREADLORD IS FED", a = "NEXT DEBT " + PIT.debtFor(state.deadline + 1), b = "BANK " + state.banked + "  LOOSE " + state.loose;
    PIT.drawRgbText(ctx, t, P0.x + 16, P0.y + 14, fitScale(t, ts, tw), PIT.PAL.yellow, 1);
    PIT.drawText(ctx, a, P0.x + 16, P0.y + 24 + 7 * ts, fitScale(a, ts, tw), PIT.PAL.toast);
    PIT.drawText(ctx, b, P0.x + 16, P0.y + 34 + 14 * ts, 2, PIT.PAL.gold);
  }

  function drawBurnt(state, s) {
    var ts = Math.max(2, s);
    var P0 = centerPanel(7 * (ts + 2) + 14 * ts + 64, PIT.PAL.glitch, "rgba(10,0,0,0.94)"), tw = P0.w - 32;
    var bs = fitScale("BURNT", ts + 2, tw);
    PIT.drawRgbText(ctx, "BURNT", (W - PIT.textWidth("BURNT", bs)) >> 1, P0.y + 14, bs, PIT.PAL.glitch, 2);
    var a = "THE BREADLORD COLLECTED.", b = "DEADLINE " + state.deadline + "  DEBT " + state.debt;
    PIT.drawText(ctx, a, P0.x + 16, P0.y + 26 + 7 * bs, fitScale(a, ts, tw), PIT.PAL.toast);
    PIT.drawText(ctx, b, P0.x + 16, P0.y + 36 + 7 * bs + 7 * ts, 2, PIT.PAL.gold);
  }

  // ---------- thumb-zone control bar ----------
  function drawBar(screen, state) {
    var y = L.barY, h = BAR_BTN, g = 8;
    var muted = PIT.audio && PIT.audio.muted();
    var xL = L.padL, xR = W - L.padR;
    btn("mute", xL, y, 68, h, muted ? "MUTED" : "SOUND", muted ? "magenta" : "gold"); buttons[buttons.length - 1].small = true;
    btn("help", xL + 68 + g, y, 48, h, "?", "cyan");
    btn("menu", xR - 64, y, 64, h, "MENU", "cyan"); buttons[buttons.length - 1].small = true;
    var cx0 = xL + 68 + g + 48 + g, cx1 = xR - 64 - g, avail = cx1 - cx0;
    var prim = null, sec = null;
    var spinning = PIT.Scene && PIT.Scene.isSpinning && PIT.Scene.isSpinning();
    if (screen === "title") prim = ["start", "SIT DOWN", "gold"];
    else if (state && (screen === "play" || screen === "spin")) {
      if (!spinning && state.status === "play") prim = ["pull", (state.pullsLeft > 0 && !state._shopReady) ? "PULL" : "FRIDGE", "gold"];
      if (!spinning && PIT.canRepull(state)) sec = ["repull", "RE-PULL", "magenta"];
    } else if (state && screen === "shop") {
      prim = ["bank", "BANK + GO", "gold"];
      sec = ["restock", "RESTOCK " + PIT.RESTOCK_COST, state.loose >= PIT.RESTOCK_COST ? "cyan" : "dim"];
    } else if (state && screen === "deadline") {
      var ok = state.banked + state.loose >= state.debt;
      prim = [ok ? "pay" : "burnt", ok ? "PAY UP" : "GET BURNT", ok ? "gold" : "burn"];
    } else if (state && screen === "paid") prim = ["next", "NEXT DEADLINE", "gold"];
    else if (state && screen === "burnt") prim = ["retry", "SIT DOWN AGAIN", "gold"];
    if (spinning && screen !== "title") {
      ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(cx0, y, avail, h);
      var sp = "SPINNING";
      PIT.drawText(ctx, sp, cx0 + ((avail - PIT.textWidth(sp, 2)) >> 1), y + ((h - 14) >> 1), 2, PIT.PAL.bone);
    }
    if (sec && avail >= 260) {
      var pw = Math.min(260, avail - 120 - g);
      btn(prim[0], cx0 + ((avail - pw - 120 - g) >> 1), y, pw, h, prim[1], prim[2]);
      btn(sec[0], cx0 + ((avail - pw - 120 - g) >> 1) + pw + g, y, 120, h, sec[1], sec[2]);
    } else {
      if (prim) { var pw2 = Math.min(280, avail); btn(prim[0], cx0 + ((avail - pw2) >> 1), y, pw2, h, prim[1], prim[2]); }
      if (sec) { var sw = Math.min(170, W - L.padL - L.padR); btn(sec[0], W - L.padR - sw, L.secY, sw, h, sec[1], sec[2]); L.lineBottom = L.secY - 10; }
    }
  }

  // ---------- modals: how-to, menu, inspect ----------
  function modalBox(h) {
    ctx.fillStyle = "rgba(0,0,0,0.62)";
    ctx.fillRect(0, 0, W, H);
    var w = Math.min(W - L.padL - L.padR, 460);
    h = Math.min(h, H - L.top - 12);
    var x = (W - w) >> 1, y = Math.max(L.top, (H - h) >> 1);
    panel(x, y, w, h, "rgba(8,6,10,0.97)", PIT.PAL.magenta);
    return { x: x, y: y, w: w, h: h };
  }

  function drawModal(s) {
    var m = modal, B, i, y, t2 = 2;
    buttons = []; // only modal buttons are live
    if (m.kind === "howto") {
      var lines = ["TAP PULL TO SPIN. PAY THE BREADLORD BEFORE THE DEADLINE.", "TAP A REEL TO HOLD IT FOR THE NEXT PULL.",
        "PEEL STICKERS, TURN THE BUTTER DIAL, SMACK THE CABINET, CASH THE CRUMB TRAY, SPRAY FOAM ON BURNS, BET ON THE TV.",
        "EACH HAS LIMITED USES. FIND THE GLOWING SKULL FRAME. TAP ANY FRAME FOR THE ART CREDIT.", "BUY CHARMS AT THE FRIDGE. LONG-PRESS ANYTHING FOR INFO."];
      var wrapped = [];
      var maxW = Math.min(W - L.padL - L.padR, 460) - 56;
      lines.forEach(function (ln) { wrapLines(ln, t2, maxW).forEach(function (w, k) { wrapped.push({ t: w, first: k === 0 }); }); });
      B = modalBox(7 * 3 + wrapped.length * (7 * t2 + 10) + 60 + BAR_BTN + 30);
      var hs = fitScale("HOW TO PLAY", 3, B.w - 32);
      PIT.drawRgbText(ctx, "HOW TO PLAY", B.x + 16, B.y + 14, hs, PIT.PAL.yellow, 1);
      y = B.y + 30 + 7 * hs;
      for (i = 0; i < wrapped.length; i++) {
        if (wrapped[i].first) { ctx.fillStyle = PIT.PAL.magenta; ctx.fillRect(B.x + 18, y + 4, 8, 8); }
        PIT.drawText(ctx, wrapped[i].t, B.x + 36, y, t2, PIT.PAL.boneLt);
        y += 7 * t2 + 10;
      }
      PIT.drawText(ctx, "TAP ? ANYTIME TO SEE THIS AGAIN.", B.x + 16, y + 4, 1, PIT.PAL.cyan);
      btn("howto-ok", B.x + 16, B.y + B.h - BAR_BTN - 14, B.w - 32, BAR_BTN, "GOT IT", "gold");
    } else if (m.kind === "menu") {
      var q = PIT.Scene && PIT.Scene.quality(), crt = PIT.Scene && PIT.Scene.crtOn(), mu = PIT.audio && PIT.audio.muted();
      var rows = [["q", "QUALITY: " + (q ? "HIGH" : "LOW"), "cyan"], ["crt", "CRT SCANLINES: " + (crt ? "ON" : "OFF"), "cyan"],
        ["mute", "SOUND: " + (mu ? "OFF" : "ON"), mu ? "magenta" : "gold"], ["help", "HOW TO PLAY", "cyan"], ["credits", "WALL ART CREDITS", "cyan"]];
      if (PIT.game && PIT.game.state) rows.push(["restart", "RESTART RUN", "burn"]);
      rows.push(["close", "CLOSE", "gold"]);
      B = modalBox(40 + rows.length * (BAR_BTN + 8) + 16);
      PIT.drawRgbText(ctx, "MENU", B.x + 16, B.y + 12, 2, PIT.PAL.cyan, 1);
      for (i = 0; i < rows.length; i++) btn(rows[i][0], B.x + 16, B.y + 36 + i * (BAR_BTN + 8), B.w - 32, BAR_BTN, rows[i][1], rows[i][2]);
    } else if (m.kind === "credits") {
      var cw2 = Math.min(W - L.padL - L.padR, 460);
      B = modalBox(H);
      var hs2 = fitScale("WALL ART CREDITS", 3, B.w - 32);
      PIT.drawRgbText(ctx, "WALL ART CREDITS", B.x + 16, B.y + 12, hs2, PIT.PAL.cyan, 1);
      var crow = creditRows(B.w - 36);
      var top2 = B.y + 22 + 7 * hs2, foot = B.y + B.h - BAR_BTN - 20;
      var intro = wrapLines(((PIT.Nfts && PIT.Nfts.total) ? PIT.Nfts.total() : 0) + " ANIMATED PIECES ROTATE ON THE WALL. TAP A FRAME FOR ITS CREDIT. NO ARTIST LINE = CREDITED TO THE COLLECTION.", 2, B.w - 32);
      intro.forEach(function (w, k) { PIT.drawText(ctx, w, B.x + 16, top2 + k * 17, 2, PIT.PAL.bone); });
      top2 += intro.length * 17 + 10;
      var per = [], pg = [], hh = 0, avail = foot - top2 - 8;
      crow.forEach(function (r, idx) {
        var rh = r.head && r.gap ? 24 : 17;
        // never leave a heading alone at the bottom of a page
        var nextIsArt = crow[idx + 1] && !crow[idx + 1].head;
        if (pg.length && (hh + rh > avail || (r.head && r.gap && nextIsArt && hh + rh + 17 > avail))) { per.push(pg); pg = []; hh = 0; }
        pg.push(r); hh += rh;
      });
      if (pg.length) per.push(pg);
      m.pages = per.length;
      m.page = Math.max(0, Math.min(per.length - 1, m.page || 0));
      var yy2 = top2;
      (per[m.page] || []).forEach(function (r) {
        if (r.head && r.gap) yy2 += 7;
        PIT.drawText(ctx, r.t, B.x + (r.head ? 16 : 26), yy2, 2, r.c); yy2 += 17;
      });
      PIT.drawText(ctx, "PAGE " + (m.page + 1) + " / " + per.length, B.x + 16, foot - 4, 1, PIT.PAL.cyan);
      var third = (B.w - 48) / 3 | 0, by2 = B.y + B.h - BAR_BTN - 14;
      btn("credits-prev", B.x + 16, by2, third, BAR_BTN, "PREV", m.page > 0 ? "cyan" : "dim");
      btn("credits-next", B.x + 24 + third, by2, third, BAR_BTN, "NEXT", m.page < per.length - 1 ? "cyan" : "dim");
      btn("close", B.x + 32 + third * 2, by2, third, BAR_BTN, "CLOSE", "gold");
    } else if (m.kind === "inspect") {
      var title = m.title, info = m.lines || [];
      var mw = Math.min(W - L.padL - L.padR, 460) - 32;
      var body = [];
      info.forEach(function (ln) { wrapLines(ln.t, 2, mw - 72).forEach(function (w) { body.push({ t: w, c: ln.c }); }); });
      B = modalBox(30 + 64 + body.length * 22 + BAR_BTN + 40);
      var icon = 56;
      if (m.symbol) drawSymbolIcon(m.symbol, B.x + 16, B.y + 16, icon);
      else if (m.charm) drawCharmIcon(m.charm, B.x + 16, B.y + 16, icon);
      var tsz = fitScale(title, 3, B.w - icon - 48);
      PIT.drawRgbText(ctx, title, B.x + icon + 28, B.y + 18, tsz, PIT.PAL.yellow, 1);
      if (m.sub) PIT.drawText(ctx, m.sub, B.x + icon + 28, B.y + 26 + 7 * tsz, m.sub.length * 12 > B.w - icon - 48 ? 1 : 2, PIT.PAL.cyan);
      y = B.y + 16 + icon + 16;
      for (i = 0; i < body.length; i++) { PIT.drawText(ctx, body[i].t, B.x + 16, y, 2, body[i].c || PIT.PAL.boneLt); y += 22; }
      var by = B.y + B.h - BAR_BTN - 14;
      if (m.use) {
        var half2 = (B.w - 40) >> 1;
        btn(m.canUse ? "inspect-use" : "close", B.x + 16, by, half2, BAR_BTN, m.canUse ? m.verb : "NOT NOW", m.canUse ? "gold" : "dim");
        btn("close", B.x + 24 + half2, by, half2, BAR_BTN, "CLOSE", "cyan");
      } else if (m.buy) {
        var half = (B.w - 40) >> 1;
        btn(m.canBuy ? "inspect-buy" : "close", B.x + 16, by, half, BAR_BTN, m.canBuy ? "BUY " + m.cost : "TOO PRICEY", m.canBuy ? "gold" : "dim");
        btn("close", B.x + 24 + half, by, half, BAR_BTN, "CLOSE", "cyan");
      } else btn("close", B.x + 16, by, B.w - 32, BAR_BTN, "CLOSE", "cyan");
    }
  }

  function openInspectCharm(id, fromShop) {
    var c = PIT.CHARM_BY_ID[id], st = PIT.game && PIT.game.state;
    if (!c) return;
    var owned = !!(st && st.charms[id]);
    modal = { kind: "inspect", charm: id, title: c.name.toUpperCase(), sub: c.cost + " CRUMBS" + (owned ? "  ·  OWNED" : ""),
      lines: [{ t: c.desc.toUpperCase() }], buy: !!fromShop && !owned, canBuy: !!(st && st.loose >= c.cost), cost: c.cost, id: id };
    PIT.audio && PIT.audio.click && PIT.audio.click();
  }

  function openInspectSymbol(id) {
    var sym = PIT.SYM_BY_ID[id];
    if (!sym) return;
    var man = (PIT.SymbolArt && PIT.SymbolArt.manifest && PIT.SymbolArt.manifest()) || [];
    var m = man.filter(function (e) { return e.id === id; })[0] || {};
    var lines = [];
    if (sym.cursed) lines.push({ t: "3 OR MORE IN A LINE = BURN. THAT PULL PAYS NOTHING.", c: PIT.PAL.glitch });
    else lines.push({ t: "PAYS " + sym.pay[3] + " / " + sym.pay[4] + " / " + sym.pay[5] + " FOR 3 / 4 / 5 IN A LINE.", c: PIT.PAL.gold });
    lines.push({ t: "LINES: ROWS, COLUMNS AND DIAGONALS." });
    if (m.title) lines.push({ t: m.title.toUpperCase(), c: PIT.PAL.bone });
    modal = { kind: "inspect", symbol: id, title: (m.name || sym.name).toUpperCase(), sub: (m.tier || "").toUpperCase() + (m.collection ? "  ·  " + m.collection.toUpperCase() : ""), lines: lines };
    PIT.audio && PIT.audio.click && PIT.audio.click();
  }

  function setHowtoSeen() { try { localStorage.setItem("tp_howto_seen", "1"); } catch (e) {} }
  function howtoSeen() { try { return localStorage.getItem("tp_howto_seen") === "1"; } catch (e) { return false; } }

  // Info targets support long-press; everything else activates on release.
  function isInfoId(id) { return id && (id.indexOf("charm:") === 0 || id.indexOf("offer:") === 0 || id.indexOf("cell:") === 0 || id.indexOf("ia:") === 0); }

  function activate(id, viaLong) {
    if (!id) return;
    var st = PIT.game && PIT.game.state;
    if (id === "help") { modal = { kind: "howto" }; return; }
    if (id === "howto-ok") { modal = null; setHowtoSeen(); return; }
    if (id === "menu") { modal = { kind: "menu" }; return; }
    if (id === "credits") { modal = { kind: "credits", page: 0 }; PIT.audio && PIT.audio.click && PIT.audio.click(); return; }
    if (id === "credits-next" || id === "credits-prev") {
      if (modal && modal.kind === "credits") modal.page = Math.max(0, Math.min((modal.pages || 1) - 1, (modal.page || 0) + (id === "credits-next" ? 1 : -1)));
      return;
    }
    if (id === "close") { modal = null; return; }
    if (id === "q") { if (PIT.Scene) PIT.Scene.setQuality(!PIT.Scene.quality()); return; }
    if (id === "crt") { if (PIT.Scene) PIT.Scene.setCrt(!PIT.Scene.crtOn()); return; }
    if (id === "restart") { modal = null; if (PIT.HUD.onClick) PIT.HUD.onClick("restart"); return; }
    if (id.indexOf("charm:") === 0) { openInspectCharm(id.slice(6), false); return; }
    if (id.indexOf("offer:") === 0) { openInspectCharm(id.slice(6), true); return; }
    if (id.indexOf("cell:") === 0) {
      var rc = id.slice(5).split(",");
      // v0.7: tap a reel = hold it for the next pull; long-press = symbol info
      if (viaLong) { if (st && st.lastGrid) openInspectSymbol(st.lastGrid[+rc[0]][+rc[1]]); }
      else if (PIT.HUD.onClick) PIT.HUD.onClick("hold:" + rc[1]);
      return;
    }
    if (id.indexOf("ia:") === 0) {
      if (viaLong) openInspectTool(id);
      else if (PIT.HUD.onClick) PIT.HUD.onClick(id);
      return;
    }
    if (id === "inspect-use") {
      var uid = modal && modal.use;
      modal = null;
      if (uid && PIT.HUD.onClick) PIT.HUD.onClick(uid);
      return;
    }
    if (id === "inspect-buy") {
      var cid = modal && modal.id;
      modal = null;
      if (cid && PIT.HUD.onClick) PIT.HUD.onClick("buy:" + cid);
      return;
    }
    if (id === "mute" && modal && modal.kind === "menu") { if (PIT.HUD.onClick) PIT.HUD.onClick("mute"); return; }
    if (PIT.HUD.onClick) PIT.HUD.onClick(id);
  }

  function toLocal(e) {
    var r = hud.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (W / Math.max(1, r.width)), y: (e.clientY - r.top) * (H / Math.max(1, r.height)) };
  }

  function readInsets() {
    if (!probe) return;
    var cs = getComputedStyle(probe);
    insets.t = parseFloat(cs.paddingTop) || 0;
    insets.r = parseFloat(cs.paddingRight) || 0;
    insets.b = parseFloat(cs.paddingBottom) || 0;
    insets.l = parseFloat(cs.paddingLeft) || 0;
  }

  PIT.HUD = {
    init: function (canvas) {
      hud = canvas;
      ctx = hud.getContext("2d");
      probe = document.createElement("div");
      probe.style.cssText = "position:fixed;left:0;top:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
        "padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left);";
      document.body.appendChild(probe);
      isTouch = !!((window.matchMedia && window.matchMedia("(pointer: coarse)").matches) || (navigator.maxTouchPoints || 0) > 0);
      PIT.crisp(ctx);
      PIT.HUD.resize();
      layout();
      if (isTouch && !howtoSeen()) modal = { kind: "howto" };

      // Pointer Events: mouse, touch and pen share one path. Activate on release (no ghost clicks).
      hud.addEventListener("pointerdown", function (e) {
        if (e.button != null && e.button > 0) return;
        if (e.pointerType === "touch" || e.pointerType === "pen") isTouch = true;
        var p = toLocal(e);
        pointer.x = p.x; pointer.y = p.y; pointer.down = true;
        var b = hit(p.x, p.y);
        if (!b && modal) { // tap outside a modal closes it (how-to needs GOT IT or outside tap)
          press = { pid: e.pointerId, x: p.x, y: p.y, t: performance.now(), btn: { id: modal.kind === "howto" ? "howto-ok" : "close" }, long: false, outside: true };
        } else {
          press = { pid: e.pointerId, x: p.x, y: p.y, t: performance.now(), btn: b ? { id: b.id, x: b.x, y: b.y, w: b.w, h: b.h } : null, long: false };
        }
        try { hud.setPointerCapture(e.pointerId); } catch (err) {}
        e.preventDefault();
      });
      hud.addEventListener("pointermove", function (e) {
        var p = toLocal(e);
        pointer.x = p.x; pointer.y = p.y;
        if (press && press.pid === e.pointerId && Math.hypot(p.x - press.x, p.y - press.y) > 14 && !press.outside) {
          // finger slid off: cancel only if it left the button
          var bb = press.btn;
          if (bb && bb.w && !(p.x >= bb.x - 8 && p.x <= bb.x + bb.w + 8 && p.y >= bb.y - 8 && p.y <= bb.y + bb.h + 8)) press.btn = null;
        }
      });
      function up(e) {
        if (!press || press.pid !== e.pointerId) return;
        var pr = press;
        press = null;
        pointer.down = false;
        if (e.pointerType !== "mouse") { pointer.x = -999; pointer.y = -999; }
        if (pr.long || !pr.btn) return;
        activate(pr.btn.id, false);
      }
      hud.addEventListener("pointerup", up);
      hud.addEventListener("pointercancel", function (e) { if (press && press.pid === e.pointerId) press = null; pointer.down = false; });
      hud.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") { pointer.x = -999; pointer.y = -999; } });
    },

    resize: function () {
      dpr = Math.max(1, Math.min(3, window.devicePixelRatio || 1));
      var w = hud.clientWidth || window.innerWidth;
      var h = hud.clientHeight || window.innerHeight;
      hud.width = Math.round(w * dpr);
      hud.height = Math.round(h * dpr);
      W = w; H = h;
      decoCache = {}; decoCount = 0;
      readInsets();
      PIT.crisp(ctx);
    },

    setLine: function (line) {
      toastyLine = line;
      toastyT = 0;
      if (PIT.Scene) PIT.Scene.setToastyTalk(true);
      setTimeout(function () { if (PIT.Scene) PIT.Scene.setToastyTalk(false); }, 1200);
    },

    flash: function (text, color, rgb, life) {
      flash = { text: text, color: color || PIT.PAL.yellow, rgb: !!rgb, t: 0, life: life || 1.15 };
    },

    burnPulse: function () { burnPulse = 1; pops = []; },
    shake: function (amt) { uiShake = Math.max(uiShake, (amt || 0.12) * 28); },
    clearPops: function () { pops = []; },
    _buttons: function () { return buttons.map(function (b) { return { id: b.id, x: b.x, y: b.y, w: b.w, h: b.h, label: b.label }; }); },
    _size: function () { return { W: W, H: H, cw: hud.width, ch: hud.height, dpr: dpr, insets: insets, touch: isTouch }; },
    popPay: function (n, big) {
      pops.push({
        text: (n >= 0 ? "+" : "") + n,
        t: 0, life: big ? 1.55 : 1.15,
        color: big ? PIT.PAL.yellow : PIT.PAL.gold,
        rgb: !!big,
        y0: H * 0.36,
        ox: (pops.length % 3 - 1) * 24
      });
    },

    setCrumbs: function (n) { crumbAnim = n; },
    // v0.8: show a wall piece's credit { title, collection, artist, own }
    showCredit: function (piece, life) { if (piece) creditCard = { title: piece.title, collection: piece.collection, artist: piece.artist, own: !!piece.own, t: 0, life: life || 4.2 }; },
    _card: function () { return creditCard ? { title: creditCard.title, collection: creditCard.collection, artist: creditCard.artist, box: L.card || null } : null; },
    openCredits: function () { modal = { kind: "credits", page: 0 }; },
    _creditsPage: function () { return modal && modal.kind === "credits" ? { page: modal.page, pages: modal.pages } : null; },
    // modal API (keyboard + tests)
    modal: function () { return modal ? modal.kind : null; },
    showHowto: function () { modal = { kind: "howto" }; },
    openMenu: function () { modal = { kind: "menu" }; },
    closeModal: function () { if (modal && modal.kind === "howto") setHowtoSeen(); modal = null; },
    activate: activate,
    inspectCharm: openInspectCharm,
    inspectSymbol: openInspectSymbol,
    isTouch: function () { return isTouch; },
    hoverId: function () { return (isTouch && !pointer.down) ? null : hoverId; },
    inspectTool: openInspectTool,
    beginFrame: function () { frameStart = performance.now(); },
    // test hook: headless software-GL boxes deliver input ~1 s late, so playtests raise the long-press threshold
    _setLongMs: function (ms) { LONG_MS = ms || 450; },
    _tip: function () { return L.tip || null; },
    _cursor: function () { return hud ? hud.style.cursor : ""; },

    draw: function (screen, state, dt) {
      if (!ctx) return;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, hud.width, hud.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      PIT.crisp(ctx);
      buttons = [];
      layout();
      var s = S();
      var shook = uiShake > 0.4;
      if (shook) {
        ctx.save();
        ctx.translate((Math.random() - 0.5) * uiShake, (Math.random() - 0.5) * uiShake);
        uiShake = Math.max(0, uiShake - dt * 90);
      } else uiShake = 0;
      if (flash) flash._dt = dt;
      if (burnPulse > 0) burnPulse = Math.max(0, burnPulse - dt * 1.2);

      if (state) {
        var prev = crumbShown;
        if (crumbShown < state.loose) crumbShown += Math.max(1, Math.ceil((state.loose - crumbShown) * 0.25));
        else if (crumbShown > state.loose) crumbShown += Math.min(-1, Math.floor((state.loose - crumbShown) * 0.4));
        else crumbShown = state.loose;
        if (crumbShown > prev && PIT.audio && PIT.audio.coin) PIT.audio.coin();
      }

      drawBar(screen, state); // bar first so layout (second row) is known; drawn last below
      var barButtons = buttons; buttons = [];
      if (screen === "title") drawTitle(s);
      else if (state) {
        if (screen === "play" || screen === "spin") drawPlayHud(state, s);
        if (screen === "shop") drawShop(state, s);
        if (screen === "deadline") drawDeadline(state, s);
        if (screen === "paid") drawPaid(state, s);
        if (screen === "burnt") drawBurnt(state, s);
        if (screen !== "shop") drawToastyLine(s);
      }
      buttons = buttons.concat(barButtons);

      drawBurnVeil();
      drawFlash(s);
      drawPops(s, dt);
      L.card = null;
      if (!modal && state && (screen === "play" || screen === "spin")) drawCreditCard(dt); else if (creditCard && screen !== "play" && screen !== "spin") creditCard = null;

      buttons.forEach(function (b) { if (b.label) drawBtn(b, s); });

      L.tip = null;
      if (!modal && !isTouch && state && screen === "play" && hoverId && (hoverId.indexOf("ia:") === 0 || hoverId.indexOf("cell:") === 0)) drawTooltip(state, hoverId);

      if (modal) { drawModal(s); buttons.forEach(function (b) { if (b.label) drawBtn(b, s); }); }

      // Long-press to inspect. v0.7: measured at the START of the frame (before the 3D render),
      // after the browser has flushed queued pointerups, so a slow frame can't turn a tap into a long-press.
      if (press && press.btn && !press.long && isInfoId(press.btn.id) && frameStart - press.t > LONG_MS) {
        press.long = true;
        activate(press.btn.id, true);
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (e) {} }
      }

      var hov = (!isTouch || pointer.down) ? hit(pointer.x, pointer.y) : null;
      hoverId = hov ? hov.id : null;
      if (hud && !isTouch) hud.style.cursor = hoverId ? "pointer" : "default";

      var flags = [];
      if (PIT.Scene && !PIT.Scene.crtOn()) flags.push("CRT OFF");
      if (PIT.Scene && !PIT.Scene.quality()) flags.push("LOW");
      if (flags.length) PIT.drawText(ctx, flags.join("  "), L.padL, L.barY - 12, 1, PIT.PAL.bone);
      if (shook) ctx.restore();
      lastBtnsAt = performance.now();
    },

    buttons: function () { return buttons; },
    hit: hit
  };
})();
