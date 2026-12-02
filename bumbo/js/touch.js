/**
 * Skullz: Crumb Dungeon — touch and phone layer.
 * On touch devices the 1280x720 stage is cut into cardboard pieces (stage, board, hero) and
 * laid out to fit the phone in portrait or landscape, with a big-button HUD for spells,
 * items and END TURN. Every tap target here is at least 44 CSS px.
 * Desktop (mouse, no touch) never enters this path.
 */
(function (global) {
  const W = 1280, H = 720;
  const MIN_TAP = 44;
  const HOWTO_KEY = "crumb_howto_seen_v1";

  const T = {
    api: null,            // helpers from game.js
    canvas: null,
    touchUI: false,       // full-viewport touch mode
    layout: null,         // current layout
    dpr: 1,
    vw: 0, vh: 0,
    hud: [],              // HUD hit rects, CSS px
    hudBoxes: [],         // HUD text boxes for the overlap audit
    sel: null,            // selected spell/item in the HUD { kind, id }
    selT: 0,
    help: null,           // DOM overlay
    helpOpen: false,
    toast: null,
    dirty: true
  };

  // ---------- detection ----------
  function queryFlag() {
    try {
      const v = new URL(location.href).searchParams.get("touch");
      if (v === "1" || v === "0") return v;
    } catch (e) {}
    return null;
  }
  function detectTouch() {
    const q = queryFlag();
    if (q === "1") return true;
    if (q === "0") return false;
    const coarse = global.matchMedia && matchMedia("(pointer: coarse)").matches;
    const hoverNone = global.matchMedia && matchMedia("(hover: none)").matches;
    return !!(coarse || (hoverNone && navigator.maxTouchPoints > 0));
  }

  function viewport() {
    const vv = global.visualViewport;
    const w = Math.round(vv ? vv.width : innerWidth);
    const h = Math.round(vv ? vv.height : innerHeight);
    return { w: Math.max(1, w), h: Math.max(1, h) };
  }

  // ---------- geometry helpers ----------
  function R(x, y, w, h) { return { x: x, y: y, w: w, h: h }; }
  function fitInto(src, box) {
    const s = Math.min(box.w / src.w, box.h / src.h);
    const w = src.w * s, h = src.h * s;
    return { rect: R(box.x + (box.w - w) / 2, box.y + (box.h - h) / 2, w, h), s: s };
  }
  function region(id, src, dst, opts) {
    opts = opts || {};
    return { id: id, src: src, dst: dst, s: dst.w / src.w, input: opts.input !== false, frame: opts.frame !== false, popup: !!opts.popup };
  }
  function inRect(px, py, r) { return px >= r.x && py >= r.y && px <= r.x + r.w && py <= r.y + r.h; }

  // Source rectangles on the 1280x720 stage.
  const SRC = {
    full: R(0, 0, W, H),
    stage: R(60, 58, 740, 290),
    board: R(206, 360, 432, 320),
    hero: R(12, 452, 148, 150),
    heroCards: R(20, 138, 952, 372),
    browse: R(100, 512, 610, 104),
    signal: R(980, 132, 290, 494),
    lootTitle: R(230, 34, 820, 136),
    lootCard: function (i) { return R(162 + i * 330, 196, 306, 410); },
    endTV: R(170, 30, 940, 556),
    ult: R(130, 90, 640, 420),
    combo: R(670, 446, 240, 124)
  };

  // ---------- layout ----------
  function computeLayout(G, vw, vh) {
    const portrait = vh >= vw;
    const m = 4;
    const L = { vw: vw, vh: vh, portrait: portrait, regions: [], toolbar: null, toolbarVertical: false, hud: null, actions: [], compact: true, screen: G.screen };
    const fitScale = Math.min(vw / W, vh / H);
    // Big screens (tablets) keep the whole stage; arrows and panel are already big enough.
    if (fitScale >= 0.86) {
      L.compact = false;
      const f = fitInto(SRC.full, R(0, 0, vw, vh));
      L.regions.push(region("full", SRC.full, f.rect, { frame: false }));
      const spaceBelow = vh - (f.rect.y + f.rect.h);
      if (spaceBelow >= 52) L.toolbar = R(m, vh - 50, vw - 2 * m, 48);
      else { L.toolbar = R(f.rect.x + 304 * f.s, f.rect.y + Math.max(0, (56 * f.s - 48) / 2), 3 * 48, 48); L.toolbarOverlay = true; }
      return L;
    }
    const screen = G.screen;
    let content;
    if (portrait) {
      L.toolbar = R(0, 0, vw, 48);
      content = R(m, 50, vw - 2 * m, vh - 50 - m);
    } else if (screen === "COMBAT") {
      content = null;   // combat landscape lays out its own toolbar
    } else {
      L.toolbar = R(vw - 52, m, 48, vh - 2 * m);
      L.toolbarVertical = true;
      content = R(m, m, vw - 52 - 2 * m, vh - 2 * m);
    }

    if (screen === "COMBAT") {
      if (portrait) {
        const sS = (vw - 2 * m) / SRC.stage.w;
        const stage = R(m, 50, vw - 2 * m, SRC.stage.h * sS);
        const sB = Math.min((vw - 2 * m) / SRC.board.w, 1.2);
        const bw = SRC.board.w * sB, bh = SRC.board.h * sB;
        const board = R((vw - bw) / 2, stage.y + stage.h + 4, bw, bh);
        L.regions.push(region("stage", SRC.stage, stage));
        L.regions.push(region("board", SRC.board, board));
        L.hud = R(m, board.y + bh + 4, vw - 2 * m, vh - (board.y + bh + 4) - m);
      } else {
        let sB = Math.min((vh - 56) / SRC.board.h, 0.58 * vw / SRC.board.w, 1.25);
        sB = Math.max(sB, MIN_TAP / 52 + 0.002);
        const bw = SRC.board.w * sB, bh = SRC.board.h * sB;
        const rx = vw - bw - m;
        L.toolbar = R(rx, m, bw, 48);
        const board = R(rx, Math.max(56, vh - bh - m), bw, bh);
        const lw = rx - 2 * m;
        const sS = lw / SRC.stage.w;
        const stage = R(m, m, lw, SRC.stage.h * sS);
        L.regions.push(region("stage", SRC.stage, stage));
        L.regions.push(region("board", SRC.board, board));
        L.hud = R(m, stage.y + stage.h + 4, lw, vh - (stage.y + stage.h + 4) - m);
      }
      // the hero standee lives in the HUD (drawn small, not a tap target)
      return L;
    }

    // action bar for screens with buttons
    const acts = actionsFor(G);
    if (acts.length) {
      L.actionBar = R(content.x, content.y + content.h - 52, content.w, 52);
      content = R(content.x, content.y, content.w, content.h - 56);
      L.actions = acts;
    }

    if (screen === "HERO_SELECT") {
      if (portrait) {
        const sC = content.w / SRC.heroCards.w;
        const cards = R(content.x, content.y, content.w, SRC.heroCards.h * sC);
        const sBr = Math.min(content.w / SRC.browse.w, 0.9);
        const br = R(content.x + (content.w - SRC.browse.w * sBr) / 2, cards.y + cards.h + 4, SRC.browse.w * sBr, SRC.browse.h * sBr);
        const rest = R(content.x, br.y + br.h + 4, content.w, content.y + content.h - (br.y + br.h + 4));
        L.regions.push(region("cards", SRC.heroCards, cards));
        L.regions.push(region("browse", SRC.browse, br, { input: false }));
        if (rest.h > 80) L.regions.push(region("signal", SRC.signal, fitInto(SRC.signal, rest).rect, { input: false }));
      } else {
        const sC = Math.min(0.64 * content.w / SRC.heroCards.w, (content.h - 4) / (SRC.heroCards.h + SRC.browse.h));
        const cards = R(content.x, content.y, SRC.heroCards.w * sC, SRC.heroCards.h * sC);
        const br = R(content.x, cards.y + cards.h + 4, SRC.browse.w * sC, SRC.browse.h * sC);
        const rest = R(cards.x + cards.w + 6, content.y, content.x + content.w - (cards.x + cards.w + 6), content.h);
        L.regions.push(region("cards", SRC.heroCards, cards));
        L.regions.push(region("browse", SRC.browse, br, { input: false }));
        L.regions.push(region("signal", SRC.signal, fitInto(SRC.signal, rest).rect, { input: false }));
      }
      return L;
    }
    if (screen === "LOOT" && portrait && content.h > 300) {
      const tt = fitInto(SRC.lootTitle, R(content.x, content.y, content.w, Math.min(70, content.h * 0.14)));
      L.regions.push(region("loot-title", SRC.lootTitle, tt.rect, { input: false, frame: false }));
      const top = tt.rect.y + tt.rect.h + 4;
      const each = (content.y + content.h - top - 8) / 3;
      for (let i = 0; i < 3; i++) {
        const box = R(content.x, top + i * (each + 4), content.w, each);
        L.regions.push(region("loot-card-" + i, SRC.lootCard(i), fitInto(SRC.lootCard(i), box).rect, { frame: false }));
      }
      return L;
    }
    if (screen === "DEATH" || screen === "VICTORY") {
      L.regions.push(region("end", SRC.endTV, fitInto(SRC.endTV, content).rect, { input: false }));
      return L;
    }
    // title, transition, landscape loot: whole stage
    L.regions.push(region("full", SRC.full, fitInto(SRC.full, content).rect, { frame: screen !== "TITLE" }));
    return L;
  }

  // Screen-level buttons that stand in for small stage buttons.
  function actionsFor(G) {
    const s = G.screen;
    if (s === "HERO_SELECT") {
      const a = [
        { id: "browse-prev", label: "<", w: 48 },
        { id: "browse-next", label: ">", w: 48 }
      ];
      if (findHit("browse-use")) a.push({ id: "browse-use", label: "USE THIS ONE", w: 0 });
      a.push({ id: "start", label: "START RUN", w: 0, main: true });
      return a;
    }
    if (s === "DEATH") return [{ id: "restart", label: "REBUILD & RETRY", w: 0, main: true }];
    if (s === "VICTORY") return [{ id: "again", label: "PLAY AGAIN", w: 0, main: true }];
    return [];
  }

  function findHit(id) {
    const G = T.api && T.api.G;
    if (!G || !G.hits) return null;
    for (let i = 0; i < G.hits.length; i++) if (G.hits[i].id === id) return G.hits[i];
    return null;
  }

  // ---------- sizing ----------
  function resize() {
    if (!T.touchUI || !T.canvas) return;
    const v = viewport();
    const dpr = Math.min(global.devicePixelRatio || 1, 2);
    T.vw = v.w; T.vh = v.h; T.dpr = dpr;
    const cw = Math.round(v.w * dpr), ch = Math.round(v.h * dpr);
    if (T.canvas.width !== cw || T.canvas.height !== ch) {
      T.canvas.width = cw; T.canvas.height = ch;
    }
    T.canvas.style.width = v.w + "px";
    T.canvas.style.height = v.h + "px";
    T.dirty = true;
  }

  // ---------- drawing ----------
  const COL = {
    bg: "#16100a", kraft: "#c4a06a", kraftLt: "#e0c894", kraftDk: "#6a4a28", ink: "#1a1208",
    marker: "#14100c", paper: "#f3ead4", butter: "#e2c84a", gold: "#c9a030", muted: "#7a6248", dim: "#a08868"
  };
  const FONT_M = '"Permanent Marker", "Comic Sans MS", cursive';
  const FONT_G = '"Gloria Hallelujah", "Comic Sans MS", cursive';
  let kraftPat = null, paperPat = null, patCtx = null;
  function patterns(ctx) {
    if (patCtx === ctx && kraftPat) return;
    const K = global.__CUTOUT_KIT;
    try {
      if (K && K.TEX && K.TEX.kraft) kraftPat = ctx.createPattern(K.TEX.kraft, "repeat");
      if (K && K.TEX && K.TEX.paper) paperPat = ctx.createPattern(K.TEX.paper, "repeat");
      patCtx = ctx;
    } catch (e) { kraftPat = null; paperPat = null; }
  }

  function rrect(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function card(ctx, r, fill, opts) {
    opts = opts || {};
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    rrect(ctx, r.x + 2, r.y + 3, r.w, r.h, 6); ctx.fill();
    rrect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fillStyle = fill; ctx.fill();
    if (opts.pattern) { ctx.globalAlpha = opts.patAlpha || 0.55; ctx.fillStyle = opts.pattern; ctx.fill(); ctx.globalAlpha = 1; }
    ctx.lineWidth = opts.line || 2.2; ctx.strokeStyle = opts.stroke || COL.marker; ctx.stroke();
    ctx.restore();
  }

  function fitText(ctx, text, maxW, size, minSize, font) {
    text = String(text);
    let s = size;
    ctx.font = s + "px " + font;
    while (s > minSize && ctx.measureText(text).width > maxW) { s -= 1; ctx.font = s + "px " + font; }
    if (ctx.measureText(text).width > maxW) {
      let t = text;
      while (t.length > 1 && ctx.measureText(t + "…").width > maxW) t = t.slice(0, -1);
      text = t.replace(/\s+$/, "") + "…";
    }
    return { text: text, size: s, w: ctx.measureText(text).width };
  }

  // Text that records its box for the HUD overlap audit.
  function label(ctx, id, text, x, y, maxW, size, opts) {
    opts = opts || {};
    const f = fitText(ctx, text, maxW, size, opts.min || 10, opts.font || FONT_M);
    ctx.font = f.size + "px " + (opts.font || FONT_M);
    ctx.fillStyle = opts.color || COL.ink;
    ctx.textBaseline = "middle";
    ctx.textAlign = opts.align || "left";
    const tx = opts.align === "center" ? x + maxW / 2 : x;
    ctx.fillText(f.text, tx, y);
    ctx.textAlign = "left";
    const bx = opts.align === "center" ? x + (maxW - f.w) / 2 : x;
    T.hudBoxes.push({ kind: "text", id: id, x: bx, y: y - f.size * 0.62, w: f.w, h: f.size * 1.24, box: opts.box || null });
    return f;
  }

  function wrap(ctx, text, maxW, font) {
    ctx.font = font;
    const words = String(text || "").split(/\s+/), out = [];
    let line = "";
    words.forEach(function (w) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
    });
    if (line) out.push(line);
    return out;
  }

  function addHud(id, r, fn, meta) {
    T.hud.push({ id: id, x: r.x, y: r.y, w: r.w, h: r.h, fn: fn, meta: meta || {} });
    T.hudBoxes.push({ kind: "button", id: id, x: r.x, y: r.y, w: r.w, h: r.h });
  }

  function button(ctx, id, r, text, fn, opts) {
    opts = opts || {};
    const on = opts.enabled !== false;
    const active = !!opts.active;
    const fill = !on ? "#8a7458" : active ? COL.gold : (opts.main ? COL.butter : COL.kraftLt);
    card(ctx, r, fill, { pattern: kraftPat, patAlpha: 0.35, line: active ? 3.2 : 2.4 });
    if (text) {
      const pad = 6;
      label(ctx, id + "-label", text, r.x + pad, r.y + r.h / 2 + 1, r.w - pad * 2, opts.size || 17,
        { align: "center", color: on ? COL.ink : "#3a2c1c", min: 10, box: r });
    }
    if (fn) addHud(id, r, on ? fn : null, opts.meta);
  }

  function iconBtn(ctx, id, r, kind, fn, opts) {
    button(ctx, id, r, "", fn, opts);
    const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    ctx.save();
    ctx.strokeStyle = COL.ink; ctx.fillStyle = COL.ink; ctx.lineWidth = 2.4; ctx.lineCap = "round"; ctx.lineJoin = "round";
    if (kind === "help") {
      ctx.font = "22px " + FONT_M; ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText("?", cx, cy + 1);
    } else if (kind === "fx") {
      const red = global.FX && FX.FX && FX.FX.reduced;
      // a little starburst; crossed out when effects are low
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4, r1 = 4, r2 = i % 2 ? 8 : 11;
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2); ctx.stroke();
      }
      ctx.font = "10px " + FONT_M; ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillText(red ? "LOW" : "FULL", cx, r.y + r.h - 3);
    } else if (kind === "sound") {
      const on = T.api.G.audio.on;
      ctx.beginPath();
      ctx.moveTo(cx - 10, cy - 4); ctx.lineTo(cx - 5, cy - 4); ctx.lineTo(cx + 1, cy - 10); ctx.lineTo(cx + 1, cy + 10); ctx.lineTo(cx - 5, cy + 4); ctx.lineTo(cx - 10, cy + 4); ctx.closePath(); ctx.fill();
      if (on) {
        ctx.beginPath(); ctx.arc(cx + 3, cy, 6, -0.9, 0.9); ctx.stroke();
        ctx.beginPath(); ctx.arc(cx + 3, cy, 11, -0.9, 0.9); ctx.stroke();
      } else {
        ctx.beginPath(); ctx.moveTo(cx + 5, cy - 6); ctx.lineTo(cx + 13, cy + 6); ctx.moveTo(cx + 13, cy - 6); ctx.lineTo(cx + 5, cy + 6); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawToolbar(ctx, L) {
    const G = T.api.G;
    const tb = L.toolbar; if (!tb) return;
    const S = 44, gap = 4;
    const btns = [
      ["help", function () { openHelp(); }],
      ["fx", function () { if (global.FX) FX.toggleReduced(); }],
      ["sound", function () { G.audio.on = !G.audio.on; T.api.unlockAudio(); }]
    ];
    if (L.toolbarVertical) {
      btns.forEach(function (b, i) {
        iconBtn(ctx, "tb-" + b[0], R(tb.x + (tb.w - S) / 2, tb.y + i * (S + gap), S, S), b[0], b[1]);
      });
      return;
    }
    if (!L.toolbarOverlay) {
      ctx.save();
      ctx.fillStyle = kraftPat || COL.kraft;
      ctx.fillStyle = COL.kraftDk;
      ctx.restore();
    }
    const bx0 = tb.x + tb.w - btns.length * (S + gap) - 2;
    btns.forEach(function (b, i) {
      iconBtn(ctx, "tb-" + b[0], R(bx0 + i * (S + gap), tb.y + (tb.h - S) / 2, S, S), b[0], b[1]);
    });
    if (!L.toolbarOverlay) {
      let txt = "Skullz: Crumb Dungeon";
      if (G.run && G.run.rooms && (G.screen === "COMBAT" || G.screen === "LOOT")) {
        const room = G.run.rooms[G.run.roomIndex] || {};
        txt = "Room " + (G.run.roomIndex + 1) + "/5  " + (room.name || "");
      }
      const box = R(tb.x + 6, tb.y + 4, bx0 - tb.x - 12, tb.h - 8);
      if (box.w > 40) label(ctx, "tb-title", txt, box.x, tb.y + tb.h / 2, box.w, 20, { color: COL.kraftLt, min: 11, box: box });
    }
  }

  function drawRegion(ctx, buf, rg) {
    const d = rg.dst, s = rg.src;
    ctx.save();
    if (rg.frame) {
      ctx.fillStyle = "rgba(0,0,0,0.5)";
      rrect(ctx, d.x + 2, d.y + 3, d.w, d.h, 6); ctx.fill();
    }
    rrect(ctx, d.x, d.y, d.w, d.h, rg.frame ? 6 : 0);
    ctx.clip();
    ctx.drawImage(buf, s.x, s.y, s.w, s.h, d.x, d.y, d.w, d.h);
    ctx.restore();
    if (rg.frame) {
      ctx.save();
      rrect(ctx, d.x, d.y, d.w, d.h, 6);
      ctx.lineWidth = 2.5; ctx.strokeStyle = COL.marker; ctx.stroke();
      rrect(ctx, d.x + 2, d.y + 2, d.w - 4, d.h - 4, 5);
      ctx.lineWidth = 1; ctx.strokeStyle = "rgba(224,200,148,0.35)"; ctx.stroke();
      ctx.restore();
    }
  }

  // Popups: moments that happen off the cropped pieces get their own card on top.
  function drawPopups(ctx, buf, L) {
    if (!L.compact || L.screen !== "COMBAT") return;
    const F = global.FX && FX.FX;
    const stage = L.regions[0], board = L.regions[1];
    if (!stage || !board) return;
    const area = L.portrait
      ? R(stage.dst.x, stage.dst.y, stage.dst.w, board.dst.y + board.dst.h - stage.dst.y)
      : R(stage.dst.x, stage.dst.y, board.dst.x + board.dst.w - stage.dst.x, Math.max(stage.dst.h, board.dst.y + board.dst.h - stage.dst.y));
    if (F && F.ult && F.ult.life > 0 && F.ult.t < F.ult.life) {
      const u = Math.min(1, F.ult.t / F.ult.life);
      const f = fitInto(SRC.ult, R(area.x, area.y + area.h * 0.1, area.w, area.h * 0.8));
      ctx.save();
      ctx.globalAlpha = u < 0.1 ? u / 0.1 : (u > 0.85 ? (1 - u) / 0.15 : 1);
      drawRegion(ctx, buf, region("ult", SRC.ult, f.rect, { input: false, frame: true }));
      ctx.restore();
    }
    const A = global.ANIM && ANIM.A;
    if (A && A.combo && A.combo.t < 1.9) {
      const s = board.s;
      const w = SRC.combo.w * s * 0.8, h = SRC.combo.h * s * 0.8;
      const dst = R(board.dst.x + board.dst.w - w - 4, board.dst.y + 4, w, h);
      ctx.save();
      ctx.globalAlpha = A.combo.t > 1.5 ? Math.max(0, 1 - (A.combo.t - 1.5) / 0.4) : 1;
      drawRegion(ctx, buf, region("combo", SRC.combo, dst, { input: false, frame: false }));
      ctx.restore();
    }
  }

  function heroInfo(G) {
    const pack = G.pack || {}, map = pack.traitMap || {};
    return function (kind, id) {
      const src = kind === "spell" ? (map.spells || {})[id] : (map.items || {})[id];
      return src || {};
    };
  }

  function costStr(cost) {
    if (!cost) return "";
    return Object.keys(cost).map(function (k) { return cost[k] + " " + k; }).join(" + ");
  }

  function drawCombatHud(ctx, L) {
    const G = T.api.G, A = T.api;
    const run = G.run; if (!run || !L.hud) return;
    const hero = run.hero;
    const hb = L.hud;
    if (hb.h < 60) return;
    patterns(ctx);
    // panel
    card(ctx, hb, COL.kraft, { pattern: kraftPat, patAlpha: 0.9, line: 2.6 });
    const pad = 6;
    let y = hb.y + pad;
    const x0 = hb.x + pad, w0 = hb.w - pad * 2;
    const idle = G.combatPhase === "idle";

    // Row 1: hero standee, HP, moves, END TURN
    // Rows: hero/HP/END, mana, buttons, info. Extra height goes to the hero row and buttons.
    const spare = hb.h - pad * 2 - 26 - 52 - 12;
    const h1 = Math.max(48, Math.min(112, spare - 60));
    const endW = Math.max(96, Math.min(150, w0 * 0.32));
    const standW = Math.min(h1, 92);
    const stDst = R(x0, y, standW, h1);
    drawRegion(ctx, T._buf, region("hero", SRC.hero, fitInto(SRC.hero, stDst).rect, { input: false, frame: true }));
    T.hudBoxes.push({ kind: "sprite", id: "hud-hero", x: stDst.x, y: stDst.y, w: stDst.w, h: stDst.h });
    const midX = x0 + standW + 6, midW = w0 - standW - endW - 12;
    // HP bar
    const barH = Math.min(14, Math.max(10, h1 * 0.2));
    const hpLY = y + Math.max(9, h1 * 0.2), barY = y + Math.max(17, h1 * 0.36), mvY = y + Math.min(h1 - 10, Math.max(38, h1 * 0.74));
    ctx.save();
    rrect(ctx, midX, barY, midW, barH, 4); ctx.fillStyle = "#3a2a18"; ctx.fill();
    const frac = Math.max(0, Math.min(1, hero.hp / (hero.maxHp || hero.hp || 1)));
    if (frac > 0) { rrect(ctx, midX, barY, Math.max(6, midW * frac), barH, 4); ctx.fillStyle = "#7fae4a"; ctx.fill(); }
    rrect(ctx, midX, barY, midW, barH, 4); ctx.lineWidth = 1.6; ctx.strokeStyle = COL.marker; ctx.stroke();
    ctx.restore();
    const rowBox = R(midX, y, midW, h1);
    label(ctx, "hud-hp", "HP " + hero.hp + "/" + (hero.maxHp || hero.hp), midX, hpLY, midW, 14, { box: rowBox });
    // moves pips
    const mf = label(ctx, "hud-moves", "Moves", midX, mvY, Math.min(56, midW), 13, { box: rowBox });
    for (let i = 0; i < Math.max(2, hero.moves); i++) {
      const px = midX + mf.w + 8 + i * 15;
      if (px + 12 > midX + midW) break;
      ctx.beginPath(); ctx.arc(px + 6, mvY, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = i < hero.moves ? "#7cc8d0" : "#5a4630"; ctx.fill();
      ctx.lineWidth = 1.5; ctx.strokeStyle = COL.marker; ctx.stroke();
    }
    const endR = R(x0 + w0 - endW, y + Math.max(0, (h1 - 48) / 2), endW, 48);
    button(ctx, "hud-end", endR, G.combatPhase === "enemy" ? "ENEMY TURN" : "END TURN", function () {
      T.sel = null; A.endTurn();
    }, { enabled: idle, main: true, size: 18 });
    y += h1 + 4;

    // Row 2: mana chips
    const colors = ["bone", "ember", "crumb", "butter", "jam", "spark"];
    const chipW = w0 / 6;
    colors.forEach(function (c, i) {
      const cx = x0 + i * chipW;
      if (global.SPR && SPR.drawTileFace) SPR.drawTileFace(ctx, c, cx + 2, y + 2, 20, false, G.time);
      const v = hero.mana[c] || 0;
      label(ctx, "hud-mana-" + c, String(v), cx + 25, y + 12, chipW - 28, 14, { color: v > 0 ? COL.ink : COL.muted, box: R(cx, y, chipW, 24) });
    });
    y += 26;

    // Row 3: spells and items
    const list = [];
    (hero.spells || []).forEach(function (sp) { list.push({ kind: "spell", obj: sp }); });
    (hero.items || []).forEach(function (it) { list.push({ kind: "item", obj: it }); });
    const minBW = 52, gap = 4;
    const cols = Math.max(1, Math.min(list.length || 1, Math.floor((w0 + gap) / (minBW + gap))));
    const rows = Math.max(1, Math.ceil(list.length / cols));
    const bw = Math.min(170, (w0 - gap * (cols - 1)) / cols);
    const roomLeft = hb.y + hb.h - pad - y - rows * 4 - 70;
    const bh = Math.max(48, Math.min(60, roomLeft / rows));
    const info = heroInfo(G);
    if (!list.length) {
      label(ctx, "hud-nospells", "No spells or items yet", x0, y + 24, w0, 13, { font: FONT_G, color: COL.ink, box: R(x0, y, w0, 48) });
    }
    list.forEach(function (e, i) {
      const col = i % cols, row = (i / cols) | 0;
      const r = R(x0 + col * (bw + gap), y + row * (bh + gap), bw, bh);
      const id = e.obj.id;
      const isSel = T.sel && T.sel.kind === e.kind && T.sel.id === id;
      const afford = e.kind === "spell" ? A.canAfford(hero, e.obj.cost) : (id === "golden_toast" ? true : e.obj.charges > 0);
      const usable = idle && afford && id !== "golden_toast";
      button(ctx, "hud-" + e.kind + "-" + i, r, "", function (meta, how) { pressAction(e, usable, how); },
        { enabled: true, active: isSel, main: usable, meta: { kind: e.kind, id: id } });
      if (!usable) { ctx.save(); rrect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fillStyle = "rgba(40,28,16,0.35)"; ctx.fill(); ctx.restore(); }
      const isz = Math.min(34, bh - 12);
      if (global.SPR && SPR.drawIcon) SPR.drawIcon(ctx, id, r.x + 5, r.y + (bh - isz) / 2, isz);
      const tx = r.x + isz + 9, tw = r.w - isz - 13;
      if (tw > 34) {
        label(ctx, "hud-" + e.kind + "-name-" + i, e.obj.name, tx, r.y + bh / 2 - 8, tw, 13, { min: 9, box: r });
        const sub = e.kind === "spell" ? costStr(e.obj.cost) : (id === "golden_toast" ? "auto" : "x" + e.obj.charges);
        label(ctx, "hud-" + e.kind + "-sub-" + i, sub, tx, r.y + bh / 2 + 9, tw, 11, { font: FONT_G, min: 8, color: "#3a2a18", box: r });
      } else if (e.kind === "item") {
        label(ctx, "hud-item-ch-" + i, "x" + e.obj.charges, r.x + r.w - 20, r.y + r.h - 9, 18, 11, { box: r });
      }
    });
    y += Math.max(1, rows) * (bh + gap);

    // Row 4: info strip (what a tapped spell does, who to aim at, or the latest news)
    const infoR = R(x0, y, w0, hb.y + hb.h - pad - y);
    if (infoR.h >= 26) {
      let head = "", body = "", cancel = false;
      if (G.combatPhase === "targeting" && G.targetHint) {
        head = touchWords(G.targetHint);
        body = "";
        cancel = !!(G._spellCast || G._itemUse);
      } else if (T.sel) {
        const d = info(T.sel.kind, T.sel.id);
        const owned = T.sel.kind === "spell" ? (hero.spells || []).find(function (s) { return s.id === T.sel.id; }) : (hero.items || []).find(function (s) { return s.id === T.sel.id; });
        if (!owned) T.sel = null;
        else {
          const afford = T.sel.kind === "spell" ? A.canAfford(hero, owned.cost) : true;
          head = owned.name + (T.sel.kind === "spell" ? "  (" + costStr(owned.cost) + ")" : "");
          const tail = T.sel.id === "golden_toast" ? " Works on its own." : !afford ? " Not enough mana yet." : !idle ? "" : " Tap it again to use.";
          body = (owned.desc || d.desc || "") + tail;
        }
      } else if (G.combatPhase === "enemy") {
        head = "Enemies act...";
      } else {
        const last = G.log && G.log[0] ? G.log[0].msg : "";
        head = last || "Drag a row or column to slide it.";
        if (!last) body = "Match 4 or more tiles to fire. Tap a spell to read it.";
      }
      const cw = cancel ? 92 : 0;
      const textW = infoR.w - cw - (cancel ? 6 : 0);
      ctx.save();
      rrect(ctx, infoR.x, infoR.y, infoR.w, infoR.h, 5);
      ctx.fillStyle = paperPat || COL.paper; ctx.fill();
      ctx.lineWidth = 1.6; ctx.strokeStyle = COL.marker; ctx.stroke();
      ctx.restore();
      const hlh = 18, blh = 15;
      let ty = infoR.y + 3 + hlh / 2;
      const bottom = infoR.y + infoR.h - 2;
      const hl = wrap(ctx, head, textW - 12, "14px " + FONT_M).slice(0, Math.max(1, Math.min(2, Math.floor((infoR.h - 4) / hlh))));
      hl.forEach(function (ln, i) { label(ctx, "hud-info-h" + i, ln, infoR.x + 6, ty, textW - 12, 14, { min: 9, box: infoR }); ty += hlh; });
      if (body) {
        ty += (blh - hlh) / 2;
        const left = Math.floor((bottom - (ty - blh / 2)) / blh);
        let bl = wrap(ctx, body, textW - 12, "12px " + FONT_G);
        if (bl.length > left) { bl = bl.slice(0, Math.max(0, left)); if (bl.length) bl[bl.length - 1] = bl[bl.length - 1].replace(/[\s.,;:]+$/, "") + "…"; }
        bl.forEach(function (ln, i) { label(ctx, "hud-info-b" + i, ln, infoR.x + 6, ty, textW - 12, 12, { font: FONT_G, min: 8, box: infoR }); ty += blh; });
      }
      if (cancel) {
        button(ctx, "hud-cancel", R(infoR.x + infoR.w - cw - 2, infoR.y + Math.max(0, (infoR.h - 44) / 2), cw, Math.min(44, infoR.h) < 44 ? 44 : 44), "CANCEL", function () { A.cancelTargeting(); }, { size: 15 });
      }
    }
  }

  function touchWords(s) {
    if (!T.touchUI) return s;
    return String(s).replace(/^Click/, "Tap");
  }

  function pressAction(e, usable, how) {
    const A = T.api;
    const same = T.sel && T.sel.kind === e.kind && T.sel.id === e.obj.id;
    if (how === "long") { T.sel = { kind: e.kind, id: e.obj.id }; T.selT = A.G.time; A.beep(300, 0.04); return; }
    if (!same) { T.sel = { kind: e.kind, id: e.obj.id }; T.selT = A.G.time; A.beep(360, 0.04); return; }
    if (!usable) { A.beep(140, 0.06, "sawtooth", 0.03); return; }
    T.sel = null;
    if (e.kind === "spell") A.castSpell(e.obj); else A.useItem(e.obj);
  }

  function drawActions(ctx, L) {
    const bar = L.actionBar; if (!bar || !L.actions.length) return;
    const gap = 6;
    const fixed = L.actions.reduce(function (s, a) { return s + (a.w || 0); }, 0);
    const flex = L.actions.filter(function (a) { return !a.w; }).length;
    const fw = flex ? (bar.w - fixed - gap * (L.actions.length - 1)) / flex : 0;
    let x = bar.x;
    L.actions.forEach(function (a) {
      const w = a.w || fw;
      const hitNow = findHit(a.id);
      button(ctx, "act-" + a.id, R(x, bar.y + 2, w, 48), a.label, function () {
        const h = findHit(a.id);
        if (h && h.fn) { h.fn(h.meta, h.x + h.w / 2, h.y + h.h / 2); T.api.beep(480, 0.06); }
      }, { enabled: !!hitNow, main: !!a.main, size: a.w ? 22 : 18 });
      x += w + gap;
    });
  }

  // Compose the visible canvas from the presented 1280x720 buffer.
  function present(buf) {
    const G = T.api.G;
    const cv = T.canvas;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    T._buf = buf;
    const v = viewport();
    if (v.w !== T.vw || v.h !== T.vh) resize();
    const L = computeLayout(G, T.vw, T.vh);
    T.layout = L;
    T.hud = []; T.hudBoxes = [];
    patterns(ctx);
    ctx.setTransform(T.dpr, 0, 0, T.dpr, 0, 0);
    ctx.imageSmoothingEnabled = true;
    if (ctx.imageSmoothingQuality) ctx.imageSmoothingQuality = "high";
    ctx.fillStyle = COL.bg; ctx.fillRect(0, 0, T.vw, T.vh);
    if (kraftPat) { ctx.globalAlpha = 0.12; ctx.fillStyle = kraftPat; ctx.fillRect(0, 0, T.vw, T.vh); ctx.globalAlpha = 1; }
    L.regions.forEach(function (rg) { drawRegion(ctx, buf, rg); });
    drawPopups(ctx, buf, L);
    if (G.screen === "COMBAT" && L.compact) drawCombatHud(ctx, L);
    drawActions(ctx, L);
    drawToolbar(ctx, L);
    drawToast(ctx);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  function drawToast(ctx) {
    const t = T.toast; if (!t) return;
    const G = T.api.G;
    const age = G.time - t.t0;
    if (age > 1.8) { T.toast = null; return; }
    ctx.save();
    ctx.globalAlpha = age > 1.4 ? (1.8 - age) / 0.4 : 1;
    ctx.font = "15px " + FONT_M;
    const w = Math.min(T.vw - 20, ctx.measureText(t.text).width + 24);
    const r = R((T.vw - w) / 2, T.vh * 0.42, w, 34);
    card(ctx, r, COL.paper, { line: 2 });
    ctx.globalAlpha = 1;
    label(ctx, "toast", t.text, r.x + 12, r.y + 17, r.w - 24, 15, { box: r });
    ctx.restore();
  }
  function toast(text) { T.toast = { text: text, t0: T.api.G.time }; }

  // ---------- input mapping ----------
  // client coords -> { space: "hud", hit } | { space: "scene", x, y, region } | { space: "none" }
  function mapPoint(clientX, clientY) {
    const r = T.canvas.getBoundingClientRect();
    const px = (clientX - r.left) * (T.vw / r.width);
    const py = (clientY - r.top) * (T.vh / r.height);
    for (let i = T.hud.length - 1; i >= 0; i--) {
      const h = T.hud[i];
      if (inRect(px, py, h)) return { space: "hud", hit: h, px: px, py: py };
    }
    const L = T.layout;
    if (L) {
      for (let i = L.regions.length - 1; i >= 0; i--) {
        const rg = L.regions[i];
        if (!rg.input) continue;
        if (inRect(px, py, rg.dst)) {
          return { space: "scene", x: rg.src.x + (px - rg.dst.x) / rg.s, y: rg.src.y + (py - rg.dst.y) / rg.s, region: rg, px: px, py: py };
        }
      }
    }
    return { space: "none", px: px, py: py };
  }
  // CSS px per scene px for the region a point fell in (used for drag thresholds).
  function scaleAt(m) { return m && m.region ? m.region.s : 1; }

  // ---------- how to play ----------
  function buildHelp() {
    if (T.help) return T.help;
    const d = document.createElement("div");
    d.id = "howto";
    d.setAttribute("role", "dialog");
    d.setAttribute("aria-modal", "true");
    d.setAttribute("aria-labelledby", "howto-title");
    d.hidden = true;
    d.innerHTML =
      '<div class="howto-card">' +
      '<h2 id="howto-title">How to Play</h2>' +
      '<ol>' +
      '<li><b>Drag</b> a row sideways or a column up or down. It slides one space and wraps around.</li>' +
      '<li>Or <b>tap a tile</b>, then tap another tile in the same row or column to slide toward it.</li>' +
      '<li>Line up <b>4 or more</b> matching tiles to fire them. 7 or more is an <b>ultimate</b>.</li>' +
      '<li><b>Tap a spell or item</b> to read it. Tap it again to use it. Press and hold also shows the info.</li>' +
      '<li>When asked, <b>tap a lane or an enemy</b> to aim.</li>' +
      '<li>You get 2 moves a turn. Tap <b>END TURN</b> when you are done.</li>' +
      '</ol>' +
      '<p class="howto-note">Jam is fruit jam: sticky and sweet. Tap <b>?</b> any time to see this again.</p>' +
      '<button type="button" class="howto-ok">Got it</button>' +
      '</div>';
    document.body.appendChild(d);
    const ok = d.querySelector(".howto-ok");
    function close(ev) { if (ev) { ev.preventDefault(); ev.stopPropagation(); } closeHelp(); }
    ok.addEventListener("click", close);
    ok.addEventListener("pointerup", function (ev) { if (ev.pointerType !== "mouse") close(ev); });
    d.addEventListener("pointerdown", function (ev) { T.api.unlockAudio(); if (ev.target === d) close(ev); });
    d.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    T.help = d;
    return d;
  }
  function openHelp() {
    const d = buildHelp();
    d.hidden = false; T.helpOpen = true;
    const ok = d.querySelector(".howto-ok");
    try { ok.focus({ preventScroll: true }); } catch (e) {}
  }
  function closeHelp() {
    if (!T.help) return;
    T.help.hidden = true; T.helpOpen = false;
    try { localStorage.setItem(HOWTO_KEY, "1"); } catch (e) {}
    if (T.canvas) try { T.canvas.focus({ preventScroll: true }); } catch (e) {}
  }
  function toggleHelp() { if (T.helpOpen) closeHelp(); else openHelp(); }
  function helpSeen() { try { return localStorage.getItem(HOWTO_KEY) === "1"; } catch (e) { return false; } }

  // ---------- init ----------
  function init(canvas, api) {
    T.canvas = canvas; T.api = api;
    T.touchUI = detectTouch();
    const root = document.documentElement;
    if (T.touchUI) {
      root.classList.add("touch-ui");
      resize();
      const re = function () { T.dirty = true; requestAnimationFrame(resize); };
      global.addEventListener("resize", re);
      global.addEventListener("orientationchange", function () { re(); setTimeout(resize, 250); });
      if (global.visualViewport) visualViewport.addEventListener("resize", re);
      // keep the page pinned (iOS can still nudge it after rotation)
      global.addEventListener("scroll", function () { if (global.scrollX || global.scrollY) global.scrollTo(0, 0); }, { passive: true });
      if (!helpSeen()) openHelp();
    }
    buildHelp();
    return T;
  }

  function auditHud() {
    const out = [];
    const texts = T.hudBoxes.filter(function (b) { return b.kind === "text"; });
    const sprites = T.hudBoxes.filter(function (b) { return b.kind === "sprite"; });
    texts.forEach(function (t) {
      if (t.box && (t.x < t.box.x - 1 || t.x + t.w > t.box.x + t.box.w + 1 || t.y < t.box.y - 1 || t.y + t.h > t.box.y + t.box.h + 1)) {
        out.push({ kind: "text-outside-box", text: t.id, box: t.box, t: [t.x, t.y, t.w, t.h] });
      }
      sprites.forEach(function (s) {
        if (t.x < s.x + s.w && t.x + t.w > s.x && t.y < s.y + s.h && t.y + t.h > s.y) out.push({ kind: "text-on-sprite", text: t.id, sprite: s.id });
      });
    });
    for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < texts.length; j++) {
      const a = texts[i], b = texts[j];
      if (a.x + 1 < b.x + b.w && a.x + a.w > b.x + 1 && a.y + 1 < b.y + b.h && a.y + a.h > b.y + 1) out.push({ kind: "text-on-text", a: a.id, b: b.id });
    }
    // HUD and its texts must not sit on top of the stage pieces
    const L = T.layout;
    if (L) L.regions.forEach(function (rg) {
      if (rg.popup) return;
      T.hudBoxes.forEach(function (b) {
        if (b.id.indexOf("tb-") === 0 && L.toolbarOverlay) return;
        const d = rg.dst;
        if (b.x + 1 < d.x + d.w && b.x + b.w > d.x + 1 && b.y + 1 < d.y + d.h && b.y + b.h > d.y + 1) out.push({ kind: "hud-on-stage", id: b.id, region: rg.id });
      });
    });
    return out;
  }

  // Smallest tap target, CSS px: HUD buttons plus every stage hit shown on screen.
  function tapTargets() {
    const out = [];
    T.hud.forEach(function (h) { out.push({ id: h.id, w: h.w, h: h.h, space: "hud" }); });
    const L = T.layout, G = T.api.G;
    if (L) (G.hits || []).forEach(function (h) {
      L.regions.forEach(function (rg) {
        if (!rg.input) return;
        const ix = Math.max(h.x, rg.src.x), iy = Math.max(h.y, rg.src.y);
        const ax = Math.min(h.x + h.w, rg.src.x + rg.src.w), ay = Math.min(h.y + h.h, rg.src.y + rg.src.h);
        if (ax <= ix || ay <= iy) return;
        out.push({ id: h.id, w: (ax - ix) * rg.s, h: (ay - iy) * rg.s, space: rg.id, full: (ax - ix) >= h.w - 0.5 && (ay - iy) >= h.h - 0.5 });
      });
    });
    return out;
  }

  global.TOUCH = {
    T: T, init: init, present: present, mapPoint: mapPoint, scaleAt: scaleAt, resize: resize,
    openHelp: openHelp, closeHelp: closeHelp, toggleHelp: toggleHelp, helpOpen: function () { return T.helpOpen; },
    active: function () { return T.touchUI; },
    compact: function () { return !!(T.touchUI && T.layout && T.layout.compact); },
    clearSel: function () { T.sel = null; }, toast: toast, touchWords: touchWords,
    auditHud: auditHud, tapTargets: tapTargets, computeLayout: computeLayout, SRC: SRC
  };
})(typeof window !== "undefined" ? window : globalThis);
