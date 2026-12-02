// Toaster Pit v0.7 — interactable rules (pure, no DOM / Three). Every on-screen clickable has a
// cost, a cooldown or limited uses, so the player has to choose. Original Mr. Toasty content only.
(function () {
  var T = PIT.TOOL = {
    BUTTER_START: 3, BUTTER_DEADLINE: 2, BUTTER_CAP: 9, DIAL_MUL: 2.5,
    HOLDS: 2, MAX_HELD: 2,
    SMACKS: 3, SMACK_REROLL: 0.55, SMACK_DUD: 0.80,   // 55% re-roll a reel, 25% dud, 20% Burnt Toast
    FOAM: 2,
    TRAY_CAP: 24,
    TV_PER_SESSION: 1,
    LUCKY_MUL: 1.6, LUCKY_CRUMBS: 3,
    STICKERS: 3, NFT_FRAMES: 8
  };

  PIT.STICKERS = [
    { id: "goldLeaf",  name: "Gold Leaf",     short: "GOLD x2",  kind: "skull", bg: "#e3b303", desc: "Next pull: Golden Skull shows up twice as often.", w: { golden: 2 } },
    { id: "jamJar",    name: "Jam Jar",       short: "JAM x2",   kind: "word",  bg: "#ff00c8", word: "JAM", desc: "Next pull: Jam Skull shows up twice as often.", w: { jam: 2 } },
    { id: "avoSmash",  name: "Avo Smash",     short: "AVO x2",   kind: "toast", bg: "#5a7a20", desc: "Next pull: Avocado Toast shows up twice as often.", w: { avocado: 2 } },
    { id: "xEyes",     name: "X Eyes",        short: "SKULL x2", kind: "x",     bg: "#000000", desc: "Next pull: Toasty Skull shows up twice as often.", w: { skull: 2 } },
    { id: "coolRack",  name: "Cooling Rack",  short: "NO BURN",  kind: "word",  bg: "#00f0ff", word: "COOL", desc: "Next pull: Burnt Toast is a third as likely.", w: { burnt: 0.33 } },
    { id: "hotCrust",  name: "Hot Crust",     short: "PAY x1.5", kind: "word",  bg: "#ff5a00", word: "HOT", desc: "Next pull pays 1.5x.", pay: 1.5 },
    { id: "extraPop",  name: "Extra Pop",     short: "+1 PULL",  kind: "toast", bg: "#FFD400", desc: "+1 pull this session, right now.", pull: 1 },
    { id: "crumbBomb", name: "Crumb Bomb",    short: "TRAY +6",  kind: "word",  bg: "#d4a05a", word: "+6", desc: "Dumps 6 crumbs into the crumb tray.", tray: 6 }
  ];
  PIT.STICKER_BY_ID = {};
  PIT.STICKERS.forEach(function (s) { PIT.STICKER_BY_ID[s.id] = s; });

  PIT.DIAL = ["off", "butter", "jam", "avocado", "golden", "skull"];
  function dialCost(id) { var s = PIT.SYM_BY_ID[id]; return s && s.tier >= 4 ? 2 : 1; }

  function rng(state) { return PIT._rng(state); }
  function has(state, id) { return PIT.hasCharm(state, id); }
  function freshBuff() { return { w: {}, pay: 1, tags: [] }; }
  function mulW(buff, id, m) { buff.w[id] = (buff.w[id] == null ? 1 : buff.w[id]) * m; }

  function rollStickers(state) {
    var pool = PIT.STICKERS.slice(), out = [], i, j, tmp;
    for (i = pool.length - 1; i > 0; i--) { j = (rng(state) * (i + 1)) | 0; tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp; }
    for (i = 0; i < T.STICKERS; i++) out.push({ id: pool[i].id, peeled: false });
    state.tools.stickers = out;
    state.tools.stickerGen = (state.tools.stickerGen || 0) + 1;
  }
  function rollLucky(state) {
    state.tools.lucky = (rng(state) * 6) | 0; // v0.8: one of the six central frames (all clear of the cabinet; visible on desktop)
    state.tools.luckyUsed = false;
  }
  function sessionRefill(state) {
    var t = state.tools;
    t.holdsLeft = T.HOLDS + (has(state, "popupTimer") ? 1 : 0);
    t.held = [false, false, false, false, false];
    t.smacksLeft = T.SMACKS + (has(state, "triggeredBtn") ? 1 : 0);
    t.tvLeft = T.TV_PER_SESSION;
    t.smacked = false; t.tvUsed = false;
    rollLucky(state);
  }

  function heldCount(t) { var n = 0, i; for (i = 0; i < 5; i++) if (t.held[i]) n++; return n; }
  function gridHas(grid, id) {
    var r, c;
    if (!grid) return false;
    for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) if (grid[r][c] === id) return true;
    return false;
  }
  function trayValue(n) { return n + Math.floor(n * n / 24); }

  // Re-score the current pull after a tool changed the grid. Pays (or takes back) the difference.
  function regrade(state, grid) {
    var pb = state.pullBuff || freshBuff();
    var old = state.lastResult ? (state.lastResult.pay || 0) : 0;
    var wasBurn = !!(state.lastResult && state.lastResult.burned && !state.lastResult.blocked);
    var saveP = state.pullsThisSession;
    state.pullsThisSession = pb.pts != null ? pb.pts : saveP;
    state.smokeUsed = !!pb.smoke;
    var ev = PIT.evaluate(state, grid);
    state.pullsThisSession = saveP;
    state.smokeUsed = !!pb.smoke || (ev.burned && ev.blocked);
    var delta = ev.pay - old;
    state.loose = Math.max(0, state.loose + delta);
    state.totalWon = Math.max(0, state.totalWon + delta);
    state.lastGrid = grid;
    state.lastResult = ev;
    var spilled = 0;
    if (ev.burned && !ev.blocked && !wasBurn && state.tools.tray > 0) { spilled = state.tools.tray; state.tools.tray = 0; }
    ev.tools = { spilled: spilled };
    return { ev: ev, delta: delta, spilled: spilled };
  }

  PIT.Tools = {
    init: function (state) {
      state.tools = { butter: T.BUTTER_START, dial: "off", foam: T.FOAM, tray: 0, stickers: [], stickerGen: 0 };
      state.nextBuff = freshBuff();
      state.pullBuff = null;
      rollStickers(state);
      sessionRefill(state);
    },
    onSession: function (state) { if (state.tools) sessionRefill(state); },
    onDeadline: function (state) {
      var t = state.tools; if (!t) return;
      t.butter = Math.min(T.BUTTER_CAP, t.butter + T.BUTTER_DEADLINE + (has(state, "butterKnife") ? 2 : 0));
      t.foam = Math.max(t.foam, T.FOAM + (has(state, "smokeDetector") ? 1 : 0));
      rollStickers(state);
    },
    onCharm: function (state, id) {
      var t = state.tools; if (!t) return;
      if (id === "butterKnife") t.butter = Math.min(T.BUTTER_CAP, t.butter + 2);
      if (id === "smokeDetector") t.foam += 1;
      if (id === "popupTimer") t.holdsLeft += 1;
      if (id === "triggeredBtn") t.smacksLeft += 1;
    },

    // Called by applyPull before the grid is rolled.
    beginPull: function (state, isRepull) {
      var t = state.tools; if (!t) return;
      if (isRepull && state.pullBuff) { state.pullBuff.held = null; return; } // a re-pull keeps the same buffs, no holds
      var pb = state.nextBuff || freshBuff();
      state.nextBuff = freshBuff();
      pb.pts = state.pullsThisSession;
      pb.smoke = !!state.smokeUsed;
      pb.butterSpent = 0;
      if (t.dial !== "off") {
        var cost = dialCost(t.dial);
        if (t.butter >= cost) {
          t.butter -= cost;
          mulW(pb, t.dial, T.DIAL_MUL);
          pb.butterSpent = cost;
          pb.tags.push("BUTTERED " + PIT.SYM_BY_ID[t.dial].name.toUpperCase());
        } else pb.tags.push("NO BUTTER");
      }
      var n = heldCount(t);
      if (n && state.lastGrid) {
        pb.held = t.held.slice();
        t.holdsLeft = Math.max(0, t.holdsLeft - n);
      } else pb.held = null;
      t.held = [false, false, false, false, false];
      t.smacked = false; t.tvUsed = false;
      state.pullBuff = pb;
    },
    // Called by applyPull after scoring.
    afterPull: function (state, ev) {
      var t = state.tools; if (!t) return;
      var info = { trayGain: 0, spilled: 0, butterGain: 0 };
      if (ev.burned && !ev.blocked) { info.spilled = t.tray; t.tray = 0; }
      else {
        var g = 1 + (ev.wins ? ev.wins.length : 0) + (has(state, "crumbTray") ? 1 : 0);
        info.trayGain = Math.min(T.TRAY_CAP - t.tray, g);
        t.tray += info.trayGain;
      }
      var bl = (ev.wins || []).filter(function (w) { return w.symbol === "butter"; }).length;
      if (bl) { info.butterGain = Math.min(T.BUTTER_CAP - t.butter, bl); t.butter += info.butterGain; }
      ev.tools = info;
    },

    canAct: function (state) { return !!(state && state.status === "play" && state.tools); },
    heldCount: function (state) { return heldCount(state.tools); },
    trayValue: trayValue,
    dialCost: dialCost,

    // ---- actions. Each returns { ok, kind, msg, color, ... } ----
    peel: function (state, i) {
      var t = state.tools, st = t && t.stickers[i];
      if (!this.canAct(state) || !st) return { ok: false, msg: "NOT NOW" };
      if (st.peeled) return { ok: false, msg: "ALREADY PEELED" };
      var def = PIT.STICKER_BY_ID[st.id], k;
      st.peeled = true;
      var nb = state.nextBuff || (state.nextBuff = freshBuff());
      if (def.w) for (k in def.w) mulW(nb, k, def.w[k]);
      if (def.pay) nb.pay *= def.pay;
      if (def.w || def.pay) nb.tags.push(def.short);
      if (def.pull) {
        state.pullsLeft += def.pull;
        state._shopReady = false;
      }
      if (def.tray) t.tray = Math.min(T.TRAY_CAP, t.tray + def.tray);
      return { ok: true, kind: "peel", index: i, sticker: def, msg: def.short, color: PIT.PAL.magenta };
    },

    turnDial: function (state) {
      var t = state.tools;
      if (!this.canAct(state)) return { ok: false, msg: "NOT NOW" };
      var i = PIT.DIAL.indexOf(t.dial);
      t.dial = PIT.DIAL[(i + 1) % PIT.DIAL.length];
      var label = t.dial === "off" ? "BUTTER OFF" : "BUTTER: " + PIT.SYM_BY_ID[t.dial].name.toUpperCase();
      return { ok: true, kind: "dial", dial: t.dial, msg: label, color: PIT.PAL.yellow };
    },

    toggleHold: function (state, c) {
      var t = state.tools;
      if (!this.canAct(state) || !state.lastGrid) return { ok: false, msg: "PULL FIRST" };
      if (t.held[c]) { t.held[c] = false; return { ok: true, kind: "hold", col: c, on: false, msg: "RELEASED", color: PIT.PAL.bone }; }
      var n = heldCount(t);
      if (n >= T.MAX_HELD) return { ok: false, msg: "MAX " + T.MAX_HELD + " HELD" };
      if (t.holdsLeft - n <= 0) return { ok: false, msg: "NO HOLDS LEFT" };
      t.held[c] = true;
      return { ok: true, kind: "hold", col: c, on: true, msg: "HOLD", color: PIT.PAL.cyan };
    },

    smack: function (state) {
      var t = state.tools;
      if (!this.canAct(state) || !state.lastGrid) return { ok: false, msg: "PULL FIRST" };
      if (t.smacksLeft <= 0) return { ok: false, msg: "HAND HURTS. NEXT SESSION" };
      if (t.smacked) return { ok: false, msg: "ONE SMACK A PULL" };
      if (t.tvUsed) return { ok: false, msg: "TV ALREADY BET THIS PULL" };
      t.smacksLeft -= 1; t.smacked = true;
      var x = rng(state), grid = state.lastGrid.map(function (row) { return row.slice(); }), res;
      if (x < T.SMACK_REROLL) {
        var col = (rng(state) * 5) | 0, r;
        for (r = 0; r < 3; r++) grid[r][col] = PIT._rollSymbol(state, r, col);
        res = regrade(state, grid);
        return { ok: true, kind: "smack", outcome: "reroll", col: col, delta: res.delta, ev: res.ev, spilled: res.spilled,
          msg: "REEL " + (col + 1) + " JUMPED", color: PIT.PAL.yellow };
      }
      if (x < T.SMACK_DUD) return { ok: true, kind: "smack", outcome: "dud", delta: 0, msg: "THUNK. NOTHING", color: PIT.PAL.bone };
      var cells = [], rr, cc;
      for (rr = 0; rr < 3; rr++) for (cc = 0; cc < 5; cc++) if (grid[rr][cc] !== "burnt") cells.push([rr, cc]);
      var pick = cells.length ? cells[(rng(state) * cells.length) | 0] : [1, 2];
      grid[pick[0]][pick[1]] = "burnt";
      res = regrade(state, grid);
      return { ok: true, kind: "smack", outcome: "burnt", cell: pick, delta: res.delta, ev: res.ev, spilled: res.spilled,
        msg: "TOO HARD. BURNT TOAST", color: PIT.PAL.glitch };
    },

    foam: function (state) {
      var t = state.tools;
      if (!this.canAct(state) || !state.lastGrid) return { ok: false, msg: "PULL FIRST" };
      if (t.foam <= 0) return { ok: false, msg: "FOAM EMPTY" };
      if (!gridHas(state.lastGrid, "burnt")) return { ok: false, msg: "NOTHING BURNT" };
      if (t.tvUsed) return { ok: false, msg: "TV ALREADY BET THIS PULL" };
      t.foam -= 1;
      var n = 0, grid = state.lastGrid.map(function (row) {
        return row.map(function (id) { if (id === "burnt") { n++; return "plain"; } return id; });
      });
      var res = regrade(state, grid);
      return { ok: true, kind: "foam", cleared: n, delta: res.delta, ev: res.ev, msg: "FOAMED " + n + " BURNT", color: PIT.PAL.cyan };
    },

    cashTray: function (state) {
      var t = state.tools;
      if (!this.canAct(state)) return { ok: false, msg: "NOT NOW" };
      if (t.tray <= 0) return { ok: false, msg: "TRAY EMPTY" };
      var n = t.tray, v = trayValue(n);
      t.tray = 0;
      state.loose += v;
      state.totalWon += v;
      return { ok: true, kind: "tray", pile: n, value: v, delta: v, msg: "+" + v + " FROM THE TRAY", color: PIT.PAL.yellow };
    },

    tv: function (state) {
      var t = state.tools, lr = state.lastResult;
      if (!this.canAct(state) || !lr) return { ok: false, msg: "PULL FIRST" };
      if (t.tvLeft <= 0) return { ok: false, msg: "TV'S DONE THIS SESSION" };
      if (t.tvUsed) return { ok: false, msg: "ONE BET A PULL" };
      if (!(lr.pay > 0)) return { ok: false, msg: "NEEDS A PAYING PULL" };
      t.tvLeft -= 1; t.tvUsed = true;
      var stake = lr.pay;
      if (rng(state) < 0.5) {
        state.loose += stake; state.totalWon += stake; lr.pay += stake;
        return { ok: true, kind: "tv", won: true, delta: stake, msg: "DOUBLE! +" + stake, color: PIT.PAL.yellow };
      }
      state.loose = Math.max(0, state.loose - stake); state.totalWon = Math.max(0, state.totalWon - stake); lr.pay = 0;
      return { ok: true, kind: "tv", won: false, delta: -stake, msg: "NOTHING. -" + stake, color: PIT.PAL.glitch };
    },

    frame: function (state, i) {
      var t = state.tools;
      if (!this.canAct(state)) return { ok: false, msg: "NOT NOW" };
      if (i === t.lucky && !t.luckyUsed) {
        t.luckyUsed = true;
        var nb = state.nextBuff || (state.nextBuff = freshBuff());
        mulW(nb, "golden", T.LUCKY_MUL); mulW(nb, "skull", T.LUCKY_MUL);
        nb.tags.push("LUCKY");
        state.loose += T.LUCKY_CRUMBS; state.totalWon += T.LUCKY_CRUMBS;
        return { ok: true, kind: "lucky", index: i, delta: T.LUCKY_CRUMBS, msg: "LUCKY SKULL +" + T.LUCKY_CRUMBS, color: PIT.PAL.yellow };
      }
      return { ok: true, kind: "egg", index: i, delta: 0, msg: PIT.pick(["RATTLE", "GLITCH", "X EYES", "HI", "NICE PIECE"]), color: PIT.PAL.bone };
    },

    // ---- one entry point for HUD ids ----
    use: function (state, id) {
      var p = id.split(":");
      if (p[0] === "hold") return this.toggleHold(state, +p[1]);
      if (p[0] !== "ia") return { ok: false };
      switch (p[1]) {
        case "sticker": return this.peel(state, +p[2]);
        case "dial": return this.turnDial(state);
        case "smack": return this.smack(state);
        case "foam": return this.foam(state);
        case "tray": return this.cashTray(state);
        case "tv": return this.tv(state);
        case "nft": return this.frame(state, +p[2]);
      }
      return { ok: false };
    },

    // Tooltip / inspect info: { title, lines: [..], status, ready }
    info: function (state, id) {
      var t = state && state.tools, p = id.split(":"), P = PIT.PAL;
      if (!t) return null;
      if (p[0] === "cell") {
        var rc = p[1].split(","), c = +rc[1], sid = state.lastGrid ? state.lastGrid[+rc[0]][c] : "plain";
        var n = heldCount(t), on = t.held[c];
        return { title: "REEL " + (c + 1) + (on ? " · HELD" : ""), lines: ["TAP TO HOLD THIS REEL FOR THE NEXT PULL.", "HOLDS LEFT THIS SESSION: " + Math.max(0, t.holdsLeft - n) + " · MAX " + T.MAX_HELD + " AT ONCE.", "SYMBOL: " + PIT.SYM_BY_ID[sid].name.toUpperCase() + ". LONG-PRESS FOR INFO."],
          status: on ? "TAP TO RELEASE" : (t.holdsLeft - n > 0 && n < T.MAX_HELD ? "READY" : "NO HOLDS"), ready: on || (t.holdsLeft - n > 0 && n < T.MAX_HELD && !!state.lastGrid), color: P.cyan };
      }
      if (p[0] !== "ia") return null;
      var lr = state.lastResult, burnt = gridHas(state.lastGrid, "burnt");
      switch (p[1]) {
        case "sticker":
          var st = t.stickers[+p[2]], d = st && PIT.STICKER_BY_ID[st.id];
          if (!d) return null;
          return { title: d.name.toUpperCase() + " STICKER", lines: [d.desc.toUpperCase(), "PEEL ONCE PER DEADLINE. NEW STICKERS EVERY DEADLINE."], status: st.peeled ? "PEELED" : "TAP TO PEEL", ready: !st.peeled, color: P.magenta };
        case "dial":
          var dn = t.dial === "off" ? "OFF" : PIT.SYM_BY_ID[t.dial].name.toUpperCase();
          return { title: "BUTTER DIAL · " + dn, lines: ["TAP TO TURN. THE NEXT PULL SPENDS BUTTER TO MAKE THAT SYMBOL 2.5X MORE LIKELY.", "1 PAT (GOLDEN / TOASTY SKULL: 2). BUTTER SKULL LINES EARN PATS."], status: "BUTTER " + t.butter + "/" + T.BUTTER_CAP, ready: true, color: P.yellow };
        case "smack":
          return { title: "SMACK THE CABINET", lines: ["FREE HIT AFTER A PULL: 55% ONE REEL RE-ROLLS, 25% NOTHING, 20% A TILE TURNS TO BURNT TOAST.", "ONE PER PULL. " + (T.SMACKS) + " PER SESSION."], status: "SMACKS " + t.smacksLeft, ready: t.smacksLeft > 0 && !t.smacked && !t.tvUsed && !!state.lastGrid, color: P.toast };
        case "foam":
          return { title: "CRUMB FOAM", lines: ["SPRAY AFTER A PULL: EVERY BURNT TOAST ON THE REELS TURNS INTO PLAIN TOAST AND THE PULL IS RE-SCORED.", "REFILLS EVERY DEADLINE."], status: "CHARGES " + t.foam + (burnt ? "" : " · NO BURNT"), ready: t.foam > 0 && burnt && !t.tvUsed, color: P.cyan };
        case "tray":
          return { title: "CRUMB TRAY · " + t.tray, lines: ["CRUMBS PILE UP EVERY PULL (+1, +1 PER PAYING LINE). CASH IN ANYTIME. BIGGER PILES PAY A BONUS.", "A BURN SPILLS THE WHOLE TRAY."], status: "CASH IN: " + trayValue(t.tray), ready: t.tray > 0, color: P.gold };
        case "tv":
          return { title: "TOASTY TV", lines: ["DOUBLE OR NOTHING ON THE LAST PULL'S PAYOUT. 50 / 50.", "ONCE PER SESSION. AFTER BETTING, NO SMACK OR FOAM THAT PULL."], status: (lr && lr.pay > 0 ? "STAKE " + lr.pay : "NEEDS A WIN") + " · " + t.tvLeft + " LEFT", ready: t.tvLeft > 0 && !t.tvUsed && !!(lr && lr.pay > 0), color: P.cyan };
        case "nft":
          var i = +p[2], lucky = i === t.lucky && !t.luckyUsed, man = PIT.Nfts && PIT.Nfts.piece ? PIT.Nfts.piece(i) : null;
          var cl = man ? ["FROM " + String(man.collection).toUpperCase(), "ART BY " + (man.artist ? String(man.artist).toUpperCase() : "THE " + String(man.collection).toUpperCase() + " ARTIST")] : [];
          return { title: man ? String(man.title).toUpperCase() : "SKULL FRAME", lines: cl.concat(lucky ? ["THIS ONE IS GLOWING. TAP FOR +" + T.LUCKY_CRUMBS + " CRUMBS AND LUCKIER GOLDEN / TOASTY SKULLS NEXT PULL."] : ["ONE FRAME GLOWS EACH SESSION. FIND IT. THE WALL CHANGES EVERY DEADLINE."]), status: lucky ? "LUCKY" : "WALL ART", ready: lucky, color: lucky ? P.yellow : (man && man.own ? P.magenta : P.cyan), credit: man };
      }
      return null;
    },

    // Tags for the HUD "NEXT PULL" line
    nextTags: function (state) {
      var t = state.tools, out = [];
      if (!t) return out;
      if (state.nextBuff) out = out.concat(state.nextBuff.tags);
      if (t.dial !== "off") out.push((t.butter >= dialCost(t.dial) ? "BUTTER " : "NO BUTTER ") + PIT.SYM_BY_ID[t.dial].name.split(" ")[0].toUpperCase());
      var n = heldCount(t);
      if (n) out.push(n + " HELD");
      return out;
    }
  };

  // Every new run gets its tools.
  var baseNewRun = PIT.newRun;
  PIT.newRun = function (seed) { var s = baseNewRun(seed); PIT.Tools.init(s); return s; };
})();
