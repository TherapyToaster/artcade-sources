// Toaster Pit v0.6 — gritty graffiti kit: stencil/wet-paint type (OFL fonts, embedded),
// spray paint, drips, tags, throw-ups, stencils, stickers, wheatpaste, grime.
// All art here is procedural and original. Tags are our own words only.
(function () {
  var P = PIT.PAL;
  var FONT_STENCIL = '"TP Stencil", "Arial Black", Impact, sans-serif';
  var FONT_WET = '"TP Wet", "TP Stencil", Impact, sans-serif';
  var ready = false;

  // Original pixel text kept as fallback (and for tiny 1x text).
  var pixDraw = PIT.drawText, pixRgb = PIT.drawRgbText, pixWidth = PIT.textWidth;

  function hashStr(s) {
    var h = 2166136261, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  function rgba(hex, a) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }

  // ---------- type ----------
  // Draws `text` so its cap-height matches the 7px pixel glyphs and its width matches
  // PIT.textWidth, so every v0.5 layout still lines up.
  function gText(ctx, text, x, y, scale, color, opt) {
    opt = opt || {};
    text = String(text).toUpperCase(); // pixel font was caps-only; keep the stencil look
    var wet = opt.wet != null ? opt.wet : scale >= 6;
    var target = Math.max(1, pixWidth(text, scale) - scale);
    var size = Math.round(scale * (wet ? 9.2 : 9.9));
    ctx.save();
    ctx.font = size + "px " + (wet ? FONT_WET : FONT_STENCIL);
    ctx.textBaseline = "alphabetic";
    ctx.textAlign = "left";
    var m = ctx.measureText(text).width || target;
    var sx = Math.max(0.55, Math.min(1.2, target / m));
    ctx.translate(Math.round(x), Math.round(y + 7 * scale));
    ctx.scale(sx, 1);
    ctx.lineJoin = "round";
    if (opt.shadow !== false) {
      ctx.fillStyle = "rgba(0,0,0,0.85)";
      ctx.fillText(text, Math.max(1, scale * 0.7) / sx, Math.max(1, scale * 0.7));
    }
    if (opt.stroke !== false) {
      ctx.strokeStyle = opt.strokeColor || "#000";
      ctx.lineWidth = Math.max(2, scale * 0.75) / sx;
      ctx.strokeText(text, 0, 0);
    }
    if (opt.halo && scale >= 3) {
      ctx.shadowColor = rgba(color.charAt(0) === "#" ? color : "#ffd400", 0.45);
      ctx.shadowBlur = scale * 1.6;
    }
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    ctx.restore();
    return target + scale;
  }

  function installType() {
    PIT.drawText = function (ctx, text, x, y, scale, color) {
      scale = scale || 2;
      if (!ready || scale < 2) return pixDraw(ctx, text, x, y, scale, color);
      return gText(ctx, String(text), x, y, scale, color, { halo: scale >= 4 });
    };
    PIT.drawRgbText = function (ctx, text, x, y, scale, main, split) {
      scale = scale || 2;
      if (!ready || scale < 2) return pixRgb(ctx, text, x, y, scale, main, split);
      split = split == null ? Math.max(1, Math.round(scale / 2)) : split;
      text = String(text);
      gText(ctx, text, x - split, y, scale, P.cyan, { shadow: true, stroke: false });
      gText(ctx, text, x + split, y, scale, P.magenta, { shadow: false, stroke: false });
      return gText(ctx, text, x, y, scale, main || P.yellow, { shadow: false, halo: scale >= 4 });
    };
  }

  function loadFonts() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve(false);
    var all = Promise.all([
      document.fonts.load('40px "TP Stencil"', "TOASTY"),
      document.fonts.load('40px "TP Wet"', "TOASTY")
    ]).then(function (r) {
      ready = !!(document.fonts.check('40px "TP Stencil"'));
      return ready;
    }, function () { return false; });
    var timeout = new Promise(function (res) { setTimeout(function () { res(false); }, 2500); });
    return Promise.race([all, timeout]);
  }

  // ---------- spray kit ----------
  function gauss(rng) { return (rng() + rng() + rng() + rng() - 2) / 2; }

  function sprayDot(ctx, x, y, r, color, alpha, rng, n) {
    var g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, rgba(color, alpha));
    g.addColorStop(0.55, rgba(color, alpha * 0.55));
    g.addColorStop(1, rgba(color, 0));
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    if (rng && n) {
      ctx.fillStyle = rgba(color, Math.min(1, alpha * 0.9));
      for (var i = 0; i < n; i++) {
        var a = rng() * 6.283, d = Math.abs(gauss(rng)) * r * 1.5;
        ctx.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 1, 1);
      }
    }
  }

  function drip(ctx, x, y, len, w, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.strokeStyle = color;
    ctx.lineCap = "round";
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + w * 0.15, y + len);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + w * 0.15, y + len, w * 0.85, 0, 6.283);
    ctx.fill();
    ctx.restore();
  }

  function drips(ctx, x0, x1, y, color, rng, count, maxLen, w) {
    for (var i = 0; i < count; i++) {
      var x = x0 + rng() * (x1 - x0);
      drip(ctx, x, y - 1, 4 + Math.pow(rng(), 1.6) * maxLen, (w || 2) * (0.6 + rng() * 0.8), color);
    }
  }

  // Spray stroke along a polyline: overspray halo + hard core + optional drips.
  function sprayLine(ctx, pts, width, color, rng, opt) {
    opt = opt || {};
    var i;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = rgba(color, 0.18);
    ctx.lineWidth = width * 2.6;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
    // speckle overspray
    ctx.fillStyle = rgba(color, 0.7);
    for (i = 1; i < pts.length; i++) {
      var ax = pts[i - 1][0], ay = pts[i - 1][1], bx = pts[i][0], by = pts[i][1];
      var L = Math.hypot(bx - ax, by - ay), k, n = Math.ceil(L / 2);
      for (k = 0; k < n; k++) {
        var t = rng(), px = ax + (bx - ax) * t, py = ay + (by - ay) * t;
        ctx.fillRect(px + gauss(rng) * width * 1.8, py + gauss(rng) * width * 1.8, 1, 1);
      }
      if (opt.drips && rng() < opt.drips) drip(ctx, (ax + bx) / 2, (ay + by) / 2, 6 + rng() * (opt.dripLen || 26), width * 0.45, color);
    }
    ctx.restore();
  }

  function roughRectPts(x, y, w, h, rng, j) {
    var pts = [], s, i, n;
    var edges = [[x, y, x + w, y], [x + w, y, x + w, y + h], [x + w, y + h, x, y + h], [x, y + h, x, y]];
    for (s = 0; s < 4; s++) {
      n = 6;
      for (i = 0; i < n; i++) {
        var t = i / n, e = edges[s];
        pts.push([e[0] + (e[2] - e[0]) * t + (rng() - 0.5) * j, e[1] + (e[3] - e[1]) * t + (rng() - 0.5) * j]);
      }
    }
    pts.push(pts[0].slice());
    return pts;
  }

  // Tag: fast handstyle, skewed stencil caps, underline swoosh with an arrow.
  function tag(ctx, text, x, y, size, color, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((opt.rot != null ? opt.rot : (rng() - 0.5) * 0.25));
    ctx.transform(1, 0, -0.28, 1, 0, 0);
    ctx.font = size + "px " + FONT_STENCIL;
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    var w = ctx.measureText(text).width;
    if (opt.glow) { ctx.save(); ctx.shadowColor = color; ctx.shadowBlur = size * 0.5; ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore(); }
    ctx.strokeStyle = rgba(color, 0.22);
    ctx.lineWidth = size * 0.22;
    ctx.strokeText(text, 0, 0);
    ctx.strokeStyle = opt.outline || "rgba(0,0,0,0.85)";
    ctx.lineWidth = Math.max(2, size * 0.09);
    ctx.strokeText(text, 0, 0);
    ctx.fillStyle = color;
    ctx.fillText(text, 0, 0);
    // swoosh
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, size * 0.07);
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, size * 0.18);
    ctx.quadraticCurveTo(w * 0.5, size * 0.42, w + size * 0.3, size * 0.05);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(w + size * 0.3, size * 0.05);
    ctx.lineTo(w + size * 0.08, size * 0.02);
    ctx.moveTo(w + size * 0.3, size * 0.05);
    ctx.lineTo(w + size * 0.18, size * 0.24);
    ctx.stroke();
    if (opt.crown) {
      ctx.beginPath();
      var cx = w * 0.15, cy = -size * 0.95, cw = size * 0.55;
      ctx.moveTo(cx, cy + cw * 0.5);
      ctx.lineTo(cx + cw * 0.1, cy);
      ctx.lineTo(cx + cw * 0.33, cy + cw * 0.3);
      ctx.lineTo(cx + cw * 0.55, cy - cw * 0.08);
      ctx.lineTo(cx + cw * 0.77, cy + cw * 0.3);
      ctx.lineTo(cx + cw, cy);
      ctx.lineTo(cx + cw * 0.95, cy + cw * 0.5);
      ctx.stroke();
    }
    if (opt.drips) drips(ctx, 0, w, size * 0.05, color, rng, opt.drips, size * 0.7, Math.max(1.5, size * 0.05));
    ctx.restore();
    return w;
  }

  // Throw-up / piece: wet-paint bubble letters, black outline, light second outline,
  // two-tone fill, highlights, and drips. Our own words only.
  function throwup(ctx, text, x, y, size, fill, fill2, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || 0);
    ctx.font = size + "px " + FONT_WET;
    var w = ctx.measureText(text).width;
    if (opt.maxW && w > opt.maxW) { size = size * opt.maxW / w; ctx.font = size + "px " + FONT_WET; w = ctx.measureText(text).width; }
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    // overspray cloud behind the piece
    var bg = opt.cloud || P.magenta;
    sprayDot(ctx, w * 0.5, -size * 0.35, Math.max(w * 0.62, size), bg, 0.28, rng, 220);
    // v0.6.1 neon glow pass (bloom-friendly) behind the outline
    if (opt.glow) {
      ctx.save();
      ctx.shadowColor = opt.glow;
      ctx.shadowBlur = size * 0.45;
      ctx.strokeStyle = opt.glow;
      ctx.lineWidth = size * 0.24;
      ctx.strokeText(text, 0, 0);
      ctx.strokeText(text, 0, 0);
      ctx.restore();
    }
    // 3D block shadow
    ctx.fillStyle = "#050305";
    for (var d = 1; d <= Math.round(size * 0.08); d++) ctx.fillText(text, d, d);
    ctx.strokeStyle = opt.outer || P.boneLt;
    ctx.lineWidth = size * 0.2;
    ctx.strokeText(text, 0, 0);
    ctx.strokeStyle = "#000";
    ctx.lineWidth = size * 0.11;
    ctx.strokeText(text, 0, 0);
    var g = ctx.createLinearGradient(0, -size * 0.85, 0, size * 0.1);
    g.addColorStop(0, fill);
    g.addColorStop(0.55, fill);
    g.addColorStop(0.56, fill2 || fill);
    g.addColorStop(1, fill2 || fill);
    ctx.fillStyle = g;
    ctx.fillText(text, 0, 0);
    // highlight dashes
    ctx.strokeStyle = "rgba(255,255,255,0.75)";
    ctx.lineWidth = Math.max(1.5, size * 0.035);
    ctx.lineCap = "round";
    for (var i = 0; i < 5; i++) {
      var hx = (i + 0.3) * w / 5.2, hy = -size * (0.55 + rng() * 0.12);
      ctx.beginPath();
      ctx.moveTo(hx, hy);
      ctx.lineTo(hx + size * 0.08, hy - size * 0.05);
      ctx.stroke();
    }
    if (opt.drips !== false) drips(ctx, w * 0.05, w * 0.95, -size * 0.02, fill2 || fill, rng, opt.drips || 7, size * 0.75, Math.max(2, size * 0.045));
    ctx.restore();
    return w;
  }

  // Our canon skull: bone dome, toast crown, X eyes. Stencil-cut (bridges) look.
  function stencilSkull(ctx, x, y, s, color, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || 0);
    // overspray
    sprayDot(ctx, 0, 0, s * 0.95, color, opt.glow ? 0.3 : 0.16, rng, 160);
    ctx.fillStyle = color;
    // cranium + jaw
    ctx.beginPath();
    ctx.arc(0, -s * 0.08, s * 0.5, Math.PI * 0.92, Math.PI * 2.08);
    ctx.lineTo(s * 0.34, s * 0.32);
    ctx.lineTo(-s * 0.34, s * 0.32);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-s * 0.26, s * 0.3, s * 0.52, s * 0.18);
    // toast crown (slice outline on top)
    ctx.beginPath();
    ctx.moveTo(-s * 0.36, -s * 0.5);
    ctx.quadraticCurveTo(-s * 0.48, -s * 0.92, -s * 0.12, -s * 0.86);
    ctx.quadraticCurveTo(0, -s * 1.02, s * 0.12, -s * 0.86);
    ctx.quadraticCurveTo(s * 0.48, -s * 0.92, s * 0.36, -s * 0.5);
    ctx.closePath();
    ctx.fill();
    // cut-outs (stencil holes): X eyes, nose, teeth gaps, crown crust line
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "butt";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = s * 0.09;
    [[-0.2, -0.05], [0.2, -0.05]].forEach(function (e) {
      var ex = e[0] * s, ey = e[1] * s, r = s * 0.11;
      ctx.beginPath();
      ctx.moveTo(ex - r, ey - r); ctx.lineTo(ex + r, ey + r);
      ctx.moveTo(ex + r, ey - r); ctx.lineTo(ex - r, ey + r);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(0, s * 0.1); ctx.lineTo(-s * 0.06, s * 0.22); ctx.lineTo(s * 0.06, s * 0.22); ctx.closePath();
    ctx.fill();
    ctx.lineWidth = s * 0.035;
    for (var t = -2; t <= 2; t++) {
      ctx.beginPath(); ctx.moveTo(t * s * 0.1, s * 0.33); ctx.lineTo(t * s * 0.1, s * 0.46); ctx.stroke();
    }
    ctx.lineWidth = s * 0.04;
    ctx.beginPath();
    ctx.moveTo(-s * 0.3, -s * 0.56);
    ctx.quadraticCurveTo(0, -s * 0.66, s * 0.3, -s * 0.56);
    ctx.stroke();
    // stencil bridge (vertical gap) — the classic cut stencil look
    ctx.fillRect(-s * 0.015, -s * 1.05, s * 0.03, s * 0.5);
    ctx.globalCompositeOperation = "source-over";
    if (opt.drips) drips(ctx, -s * 0.28, s * 0.28, s * 0.46, color, rng, opt.drips, s * 0.6, Math.max(1.5, s * 0.04));
    ctx.restore();
  }

  function stencilToast(ctx, x, y, s, color, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || 0);
    sprayDot(ctx, 0, 0, s * 0.9, color, 0.14, rng, 120);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(-s * 0.42, s * 0.45);
    ctx.lineTo(-s * 0.42, -s * 0.15);
    ctx.quadraticCurveTo(-s * 0.62, -s * 0.62, -s * 0.15, -s * 0.58);
    ctx.quadraticCurveTo(0, -s * 0.72, s * 0.15, -s * 0.58);
    ctx.quadraticCurveTo(s * 0.62, -s * 0.62, s * 0.42, -s * 0.15);
    ctx.lineTo(s * 0.42, s * 0.45);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineWidth = s * 0.08;
    [[-0.15, -0.05], [0.15, -0.05]].forEach(function (e) {
      var ex = e[0] * s, ey = e[1] * s, r = s * 0.08;
      ctx.beginPath();
      ctx.moveTo(ex - r, ey - r); ctx.lineTo(ex + r, ey + r);
      ctx.moveTo(ex + r, ey - r); ctx.lineTo(ex - r, ey + r);
      ctx.stroke();
    });
    ctx.lineWidth = s * 0.05;
    ctx.beginPath();
    ctx.arc(0, s * 0.16, s * 0.13, 0.2, Math.PI - 0.2);
    ctx.stroke();
    ctx.globalCompositeOperation = "source-over";
    if (opt.drips) drips(ctx, -s * 0.35, s * 0.35, s * 0.44, color, rng, opt.drips, s * 0.5, Math.max(1.5, s * 0.04));
    ctx.restore();
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  // Die-cut vinyl sticker with a thick white border. Kinds: skull, toast, word, holo, x.
  function sticker(ctx, x, y, w, h, kind, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot != null ? opt.rot : (rng() - 0.5) * 0.7);
    var r = Math.min(w, h) * (kind === "x" || kind === "skull" ? 0.5 : 0.18);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    roundRectPath(ctx, -w / 2 + 2, -h / 2 + 3, w, h, r);
    ctx.fill();
    ctx.fillStyle = "#f3eee6";
    roundRectPath(ctx, -w / 2, -h / 2, w, h, r);
    ctx.fill();
    var b = Math.max(2, Math.min(w, h) * 0.08);
    var bg = opt.bg || [P.glitch, P.black, P.magenta, P.cyan, P.yellow, P.toast][(rng() * 6) | 0];
    if (kind === "holo") {
      var hg = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
      hg.addColorStop(0, P.cyan); hg.addColorStop(0.33, P.magenta); hg.addColorStop(0.66, P.yellow); hg.addColorStop(1, P.cyan);
      bg = hg;
    }
    ctx.fillStyle = bg;
    roundRectPath(ctx, -w / 2 + b, -h / 2 + b, w - b * 2, h - b * 2, Math.max(1, r - b));
    ctx.fill();
    var fg = opt.fg || (bg === P.yellow || bg === P.cyan || kind === "holo" ? "#0a0a0a" : P.boneLt);
    var s = Math.min(w, h);
    if (kind === "skull" || kind === "holo") stencilSkull(ctx, 0, s * 0.08, s * 0.55, fg, rng);
    else if (kind === "toast") stencilToast(ctx, 0, s * 0.04, s * 0.6, fg, rng);
    else if (kind === "x") {
      ctx.strokeStyle = fg; ctx.lineWidth = s * 0.14; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.2); ctx.lineTo(s * 0.2, s * 0.2);
      ctx.moveTo(s * 0.2, -s * 0.2); ctx.lineTo(-s * 0.2, s * 0.2); ctx.stroke();
    } else {
      var word = opt.word || "PIT";
      var fs = h * 0.55;
      ctx.font = fs + "px " + FONT_STENCIL;
      var mw = ctx.measureText(word).width;
      var sc = Math.min(1, (w - b * 4) / mw);
      ctx.save();
      ctx.scale(sc, 1);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = fg;
      ctx.fillText(word, 0, fs * 0.04);
      ctx.restore();
    }
    // wear: scuffs + a peeled corner
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    for (var i = 0; i < 6; i++) ctx.fillRect(-w / 2 + rng() * w, -h / 2 + rng() * h, 1 + rng() * 4, 1);
    if (rng() < 0.6) {
      ctx.fillStyle = "#d8d0c4";
      ctx.beginPath();
      ctx.moveTo(w / 2 - b * 3, -h / 2);
      ctx.lineTo(w / 2, -h / 2);
      ctx.lineTo(w / 2, -h / 2 + b * 3);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Wheatpaste poster: torn cream paper, halftone, our own copy.
  function wheatpaste(ctx, x, y, w, h, lines, rng, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(opt.rot || (rng() - 0.5) * 0.08);
    var pts = [], i, n = 18;
    for (i = 0; i <= n; i++) pts.push([-w / 2 + (w * i) / n, -h / 2 + (rng() - 0.3) * h * 0.04]);
    for (i = 0; i <= n; i++) pts.push([w / 2 + (rng() - 0.5) * w * 0.03, -h / 2 + (h * i) / n]);
    for (i = n; i >= 0; i--) pts.push([-w / 2 + (w * i) / n, h / 2 - (rng() - 0.2) * h * 0.08]);
    for (i = n; i >= 0; i--) pts.push([-w / 2 + (rng() - 0.5) * w * 0.03, -h / 2 + (h * i) / n]);
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    ctx.fillStyle = opt.paper || "#d9cfb8";
    ctx.fill();
    ctx.save();
    ctx.clip();
    // aged stains
    for (i = 0; i < 8; i++) sprayDot(ctx, -w / 2 + rng() * w, -h / 2 + rng() * h, 10 + rng() * w * 0.3, "#7a5a30", 0.14, null, 0);
    // halftone block
    var ink = opt.ink || "#141014";
    ctx.fillStyle = opt.block || P.glitch;
    ctx.fillRect(-w / 2 + w * 0.08, -h / 2 + h * 0.08, w * 0.84, h * 0.42);
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    for (var hy = -h / 2 + h * 0.08; hy < -h / 2 + h * 0.5; hy += 5) {
      for (var hx = -w / 2 + w * 0.08; hx < w / 2 - w * 0.08; hx += 5) {
        var rr = 0.6 + ((hx + w) / (w * 2)) * 1.6;
        ctx.beginPath(); ctx.arc(hx, hy, rr, 0, 6.283); ctx.fill();
      }
    }
    if (opt.icon !== false) stencilSkull(ctx, 0, -h / 2 + h * 0.3, h * 0.28, ink, rng);
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var ly = -h / 2 + h * 0.6;
    for (i = 0; i < lines.length; i++) {
      var fs = i === 0 ? h * 0.13 : h * 0.075;
      ctx.font = fs + "px " + (i === 0 ? FONT_WET : FONT_STENCIL);
      var mw = ctx.measureText(lines[i]).width, sc = Math.min(1, (w * 0.86) / mw);
      ctx.save(); ctx.translate(0, ly); ctx.scale(sc, 1); ctx.fillText(lines[i], 0, 0); ctx.restore();
      ly += fs * 1.25;
    }
    // creases + paste wrinkles
    ctx.strokeStyle = "rgba(60,40,20,0.25)";
    ctx.lineWidth = 1;
    for (i = 0; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(-w / 2 + rng() * w, -h / 2);
      ctx.lineTo(-w / 2 + rng() * w, h / 2);
      ctx.stroke();
    }
    ctx.restore();
    // a torn strip missing
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.moveTo(w * 0.1, h / 2 + 2);
    ctx.lineTo(w * 0.22, h * 0.28);
    ctx.lineTo(w * 0.38, h * 0.36);
    ctx.lineTo(w * 0.5, h / 2 + 2);
    ctx.closePath();
    ctx.fill();
    ctx.globalCompositeOperation = "source-over";
    ctx.restore();
  }

  function grime(ctx, W, H, rng, amt) {
    amt = amt == null ? 1 : amt;
    var i;
    // damp stains
    for (i = 0; i < 26 * amt; i++) sprayDot(ctx, rng() * W, rng() * H, 20 + rng() * 120, rng() < 0.5 ? "#1a1208" : "#000000", 0.12 + rng() * 0.18, null, 0);
    // vertical water streaks
    for (i = 0; i < 40 * amt; i++) {
      var x = rng() * W, y = rng() * H * 0.6, L = 40 + rng() * H * 0.5;
      var g = ctx.createLinearGradient(x, y, x, y + L);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.3, "rgba(10,8,4," + (0.12 + rng() * 0.2) + ")");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, 2 + rng() * 6, L);
    }
    // soot at the floor line
    var sg = ctx.createLinearGradient(0, H * 0.82, 0, H);
    sg.addColorStop(0, "rgba(0,0,0,0)");
    sg.addColorStop(1, "rgba(0,0,0,0.55)");
    ctx.fillStyle = sg;
    ctx.fillRect(0, H * 0.82, W, H * 0.18);
    // speckle grit
    for (i = 0; i < W * H * 0.004 * amt; i++) {
      ctx.fillStyle = rng() < 0.5 ? "rgba(0,0,0,0.5)" : "rgba(255,240,210,0.08)";
      ctx.fillRect(rng() * W, rng() * H, 1 + (rng() * 2) | 0, 1);
    }
    // cracks
    ctx.strokeStyle = "rgba(0,0,0,0.55)";
    ctx.lineWidth = 1;
    for (i = 0; i < 10 * amt; i++) {
      var cx = rng() * W, cy = rng() * H;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (var k = 0; k < 6; k++) { cx += (rng() - 0.5) * 30; cy += rng() * 22; ctx.lineTo(cx, cy); }
      ctx.stroke();
    }
  }

  function bricks(ctx, W, H, bw, bh, rng, tones, mortar) {
    ctx.fillStyle = mortar || "#151010";
    ctx.fillRect(0, 0, W, H);
    tones = tones || ["#3a2418", "#2c1c14", "#4a2c1a", "#322018", "#241610", "#3e2a20"];
    var m = Math.max(2, Math.round(bh * 0.22)), row, col, x, y;
    for (row = 0; row * (bh + m) < H + bh; row++) {
      var ox = (row % 2) * (bw / 2);
      for (col = -1; col * (bw + m) < W + bw; col++) {
        x = col * (bw + m) + ox + (rng() - 0.5);
        y = row * (bh + m);
        ctx.fillStyle = tones[(rng() * tones.length) | 0];
        ctx.fillRect(x, y, bw, bh);
        ctx.fillStyle = "rgba(0,0,0," + (0.18 + rng() * 0.2) + ")";
        ctx.fillRect(x, y + bh - 2, bw, 2);
        ctx.fillStyle = "rgba(255,200,140," + (0.04 + rng() * 0.06) + ")";
        ctx.fillRect(x + 1, y + 1, bw - 3, 1);
        if (rng() < 0.12) { // chipped brick
          ctx.fillStyle = "rgba(0,0,0,0.4)";
          ctx.fillRect(x + rng() * bw * 0.7, y + rng() * bh * 0.5, 2 + rng() * 6, 2 + rng() * 4);
        }
      }
    }
  }

  // Buffed / rollered patch over old paint (mismatched grey/black blocks).
  function buffPatch(ctx, x, y, w, h, color, rng) {
    ctx.save();
    ctx.globalAlpha = 0.86;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y + rng() * 6);
    ctx.lineTo(x + w, y + rng() * 6);
    ctx.lineTo(x + w - rng() * 8, y + h);
    ctx.lineTo(x + rng() * 8, y + h);
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = 0.25;
    for (var i = 0; i < h; i += 3) {
      ctx.fillStyle = rng() < 0.5 ? "#000" : "#fff";
      ctx.fillRect(x + 2, y + i, w - 4, 1);
    }
    ctx.restore();
  }

  PIT.Graffiti = {
    get ready() { return ready; },
    FONT_STENCIL: FONT_STENCIL,
    FONT_WET: FONT_WET,
    load: loadFonts,
    hash: hashStr,
    rgba: rgba,
    text: gText,
    sprayDot: sprayDot,
    sprayLine: sprayLine,
    roughRectPts: roughRectPts,
    drip: drip,
    drips: drips,
    tag: tag,
    throwup: throwup,
    stencilSkull: stencilSkull,
    stencilToast: stencilToast,
    sticker: sticker,
    wheatpaste: wheatpaste,
    grime: grime,
    bricks: bricks,
    buffPatch: buffPatch,
    roundRectPath: roundRectPath
  };
  installType();
})();
