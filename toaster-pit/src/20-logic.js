// Toaster Pit — pure game rules. No DOM, no Three. Coty's approved brief.
(function () {
  var SYM = PIT.SYMBOLS = [
    { id: "plain",   name: "Plain Toast",    pay: [0, 0, 0, 3, 8, 16],  weight: 30, tier: 1 },
    { id: "butter",  name: "Butter Skull",   pay: [0, 0, 0, 8, 19, 35], weight: 18, tier: 2 },
    { id: "jam",     name: "Jam Skull",      pay: [0, 0, 0, 8, 19, 35], weight: 18, tier: 2 },
    { id: "avocado", name: "Avocado Toast",  pay: [0, 0, 0, 19, 45, 80],weight: 11, tier: 3 },
    { id: "golden",  name: "Golden Skull",   pay: [0, 0, 0, 40, 96, 192],weight: 6,  tier: 4 },
    { id: "skull",   name: "Toasty Skull",   pay: [0, 0, 0, 64, 144, 320],weight: 4, tier: 5 },
    { id: "burnt",   name: "Burnt Toast",    pay: [0, 0, 0, 0, 0, 0],   weight: 10, tier: 0, cursed: true }
  ];
  PIT.SYM_BY_ID = {};
  SYM.forEach(function (s) { PIT.SYM_BY_ID[s.id] = s; });

  PIT.CHARMS = [
    { id: "crumbTray",    name: "Crumb Tray",         cost: 15, desc: "+1 crumb for every Plain Toast in a winning line. The cabinet tray also catches +1 crumb a pull." },
    { id: "butterKnife",  name: "Butter Knife",       cost: 25, desc: "Butter Skull lines pay double. +2 butter pats for the dial now and every deadline." },
    { id: "rubberSkull",  name: "Rubber Skull",       cost: 60, desc: "Toasty Skulls count as wild." },
    { id: "smokeDetector",name: "Smoke Detector",     cost: 40, desc: "Blocks the first Burn each session. +1 Crumb Foam charge now and every deadline." },
    { id: "popupTimer",   name: "Pop-Up Timer",       cost: 50, desc: "+1 pull per session. +1 reel hold per session." },
    { id: "therapyCouch", name: "Therapy Couch",      cost: 35, desc: "+5% interest on banked crumbs." },
    { id: "glitchFilter", name: "Glitch Filter",      cost: 70, desc: "Some tiles glitch into a copy of the best symbol next to them." },
    { id: "crustCollector",name:"Crust Collector",    cost: 45, desc: "+1 multiplier for good every time a pull pays nothing." },
    { id: "extensionCord",name: "Extension Cord",     cost: 55, desc: "Lines of 3 pay like lines of 4." },
    { id: "okayestMug",   name: "World's Okayest Mug",cost: 20, desc: "The first pull of each session pays double." },
    { id: "forkOutlet",   name: "Fork in the Outlet", cost: 80, desc: "All payouts are tripled, but Burnt Toast shows up twice as often." },
    { id: "sourdough",    name: "Sourdough Starter",  cost: 30, desc: "Plain Toast is worth +1 more every session." },
    { id: "triggeredBtn", name: "Triggered Button",   cost: 40, desc: "One free re-pull per deadline. +1 cabinet smack per session." },
    { id: "jamSession",   name: "Jam Session",        cost: 50, desc: "Jam Skulls also count as Avocado Toast." },
    { id: "goldenCrumbs", name: "Golden Crumbs",      cost: 65, desc: "The center slot is 10% more likely to land Golden Skull." }
  ];
  PIT.CHARM_BY_ID = {};
  PIT.CHARMS.forEach(function (c) { PIT.CHARM_BY_ID[c.id] = c; });

  PIT.DEBTS = [75, 200, 500, 1200, 3000];
  PIT.SESSIONS_PER_DEADLINE = 3;
  PIT.PULLS_PER_SESSION = 7;
  PIT.BASE_INTEREST = 0.05;
  PIT.COUCH_INTEREST = 0.05;
  PIT.ROWS = 3;
  PIT.COLS = 5;
  PIT.CRUST_CAP = 8;
  PIT.RESTOCK_COST = 8;
  PIT.SHOP_OFFERS = 4;

  PIT.debtFor = function (deadline) {
    if (deadline <= PIT.DEBTS.length) return PIT.DEBTS[deadline - 1];
    var d = PIT.DEBTS[PIT.DEBTS.length - 1], i;
    for (i = PIT.DEBTS.length; i < deadline; i++) d = Math.floor(d * 2.5);
    return d;
  };

  PIT.hasCharm = function (state, id) { return !!(state.charms && state.charms[id]); };

  PIT.pullsThisSession = function (state) {
    return PIT.PULLS_PER_SESSION + (PIT.hasCharm(state, "popupTimer") ? 1 : 0);
  };

  PIT.interestRate = function (state) {
    return PIT.BASE_INTEREST + (PIT.hasCharm(state, "therapyCouch") ? PIT.COUCH_INTEREST : 0);
  };

  PIT.newRun = function (seed) {
    return {
      seed: seed || ((Math.random() * 0x7fffffff) | 0),
      rngCount: 0,
      deadline: 1,
      debt: PIT.debtFor(1),
      session: 1,
      pullsLeft: PIT.PULLS_PER_SESSION,
      pullsThisSession: 0,
      loose: 0,
      banked: 0,
      totalWon: 0,
      charms: {},
      crustMult: 1,
      sourdoughBonus: 0,
      smokeUsed: false,
      triggeredUsed: false,
      lastGrid: null,
      lastResult: null,
      shopOffers: [],
      status: "play", // play | shop | deadline | burnt | paid
      sessionsCleared: 0
    };
  };

  function rng(state) {
    // Deterministic stream from the run seed.
    if (!state._rng) state._rng = PIT.makeRng(state.seed);
    state.rngCount++;
    return state._rng();
  }

  function weights(state) {
    var w = {}, i, s, fork = PIT.hasCharm(state, "forkOutlet");
    for (i = 0; i < SYM.length; i++) {
      s = SYM[i];
      w[s.id] = s.weight * (fork && s.cursed ? 2 : 1);
      // v0.7: sticker / butter dial / lucky-frame buffs for this pull
      if (state.pullBuff && state.pullBuff.w && state.pullBuff.w[s.id] != null) w[s.id] *= state.pullBuff.w[s.id];
    }
    return w;
  }

  function rollSymbol(state, r, c) {
    var w = weights(state), id, total = 0, t, x;
    // Golden Crumbs: center cell (row 1, col 2) is 10% more likely to be Golden Skull.
    if (PIT.hasCharm(state, "goldenCrumbs") && r === 1 && c === 2) {
      for (id in w) total += w[id];
      w.golden += total * 0.10;
    }
    total = 0;
    for (id in w) total += w[id];
    x = rng(state) * total;
    t = 0;
    for (id in w) {
      t += w[id];
      if (x <= t) return id;
    }
    return "plain";
  }

  function neighbors(grid, r, c) {
    var out = [], d = [[-1,0],[1,0],[0,-1],[0,1]], i, rr, cc;
    for (i = 0; i < 4; i++) {
      rr = r + d[i][0]; cc = c + d[i][1];
      if (rr >= 0 && rr < 3 && cc >= 0 && cc < 5) out.push(grid[rr][cc]);
    }
    return out;
  }

  function bestNeighbor(ids) {
    var best = null, bt = -1, i, s;
    for (i = 0; i < ids.length; i++) {
      s = PIT.SYM_BY_ID[ids[i]];
      if (!s || s.cursed) continue;
      if (s.tier > bt) { bt = s.tier; best = s.id; }
    }
    return best;
  }

  function applyGlitch(state, grid) {
    if (!PIT.hasCharm(state, "glitchFilter")) return grid;
    var r, c, copy = grid.map(function (row) { return row.slice(); });
    for (r = 0; r < 3; r++) {
      for (c = 0; c < 5; c++) {
        if (rng(state) < 0.22) {
          var b = bestNeighbor(neighbors(grid, r, c));
          if (b) copy[r][c] = b;
        }
      }
    }
    return copy;
  }

  // Resolve a consecutive slice into a pay or a burn, honoring wilds and Jam Session.
  function resolveSlice(state, ids) {
    var wild = PIT.hasCharm(state, "rubberSkull");
    var jamAvo = PIT.hasCharm(state, "jamSession");
    var mapped = ids.map(function (s) { return (jamAvo && s === "jam") ? "avocado" : s; });
    var burntN = 0, i, s, non = [], seen = {};
    for (i = 0; i < mapped.length; i++) {
      s = mapped[i];
      if (s === "burnt") burntN++;
      else if (wild && ids[i] === "skull") continue; // skull wild (use original id)
      else {
        non.push(s);
        seen[s] = true;
      }
    }
    // Pure burnt line (wilds may sit in it, but do not cause a Burn by themselves).
    var onlyBurntOrWild = mapped.every(function (x, idx) {
      return x === "burnt" || (wild && ids[idx] === "skull");
    });
    if (burntN >= 3 && onlyBurntOrWild) return { burn: true, len: ids.length, symbol: "burnt" };

    var keys = Object.keys(seen);
    if (keys.length === 0) {
      // all wild skulls
      if (ids.every(function (x) { return x === "skull"; })) {
        return { burn: false, symbol: "skull", len: ids.length, cells: ids };
      }
      return null;
    }
    if (keys.length !== 1) return null;
    if (keys[0] === "burnt") return null;
    // every cell is that symbol or a wild skull (burnt breaks a pay line)
    for (i = 0; i < mapped.length; i++) {
      if (mapped[i] === "burnt") return null;
      if (mapped[i] !== keys[0] && !(wild && ids[i] === "skull")) return null;
    }
    return { burn: false, symbol: keys[0], len: ids.length, cells: ids };
  }

  function takeMaximal(state, cells, acc, coords) {
    var n = cells.length, len, start, sl, res, used;
    used = [];
    for (start = 0; start < n; start++) used[start] = false;
    for (len = n; len >= 3; len--) {
      for (start = 0; start + len <= n; start++) {
        // skip if this whole slice is already inside a longer claimed run
        var covered = true, k;
        for (k = 0; k < len; k++) if (!used[start + k]) { covered = false; break; }
        if (covered) continue;
        sl = cells.slice(start, start + len);
        res = resolveSlice(state, sl);
        if (res) {
          if (coords) res.positions = coords.slice(start, start + len);
          acc.push(res);
          for (k = 0; k < len; k++) used[start + k] = true;
        }
      }
    }
  }

  function findLines(state, grid) {
    var lines = [], r, c, col, diag, coords;
    // rows (length 5, runs of 3+)
    for (r = 0; r < 3; r++) {
      coords = [[r, 0], [r, 1], [r, 2], [r, 3], [r, 4]];
      takeMaximal(state, grid[r].slice(), lines, coords);
    }
    // columns (length 3)
    for (c = 0; c < 5; c++) {
      col = [grid[0][c], grid[1][c], grid[2][c]];
      takeMaximal(state, col, lines, [[0, c], [1, c], [2, c]]);
    }
    // diagonals of length 3, both directions, starting at any valid origin
    for (c = 0; c <= 2; c++) {
      diag = [grid[0][c], grid[1][c + 1], grid[2][c + 2]];
      takeMaximal(state, diag, lines, [[0, c], [1, c + 1], [2, c + 2]]);
      diag = [grid[2][c], grid[1][c + 1], grid[0][c + 2]];
      takeMaximal(state, diag, lines, [[2, c], [1, c + 1], [0, c + 2]]);
    }
    return lines;
  }

  function linePay(state, line) {
    if (line.burn) return 0;
    var s = PIT.SYM_BY_ID[line.symbol];
    if (!s) return 0;
    var len = line.len;
    var base = s.pay[len] || 0;
    if (PIT.hasCharm(state, "extensionCord") && len === 3) base = s.pay[4] || base;
    if (line.symbol === "plain" && PIT.hasCharm(state, "sourdough")) {
      base += state.sourdoughBonus;
    }
    if (line.symbol === "butter" && PIT.hasCharm(state, "butterKnife")) base *= 2;
    if (line.symbol === "plain" && PIT.hasCharm(state, "crumbTray") && line.cells) {
      var n = 0, i;
      for (i = 0; i < line.cells.length; i++) if (line.cells[i] === "plain") n++;
      base += n;
    }
    return base;
  }

  PIT.evaluate = function (state, grid) {
    var lines = findLines(state, grid);
    var burned = false, i, pay = 0, wins = [];
    for (i = 0; i < lines.length; i++) {
      if (lines[i].burn) burned = true;
      else {
        var p = linePay(state, lines[i]);
        pay += p;
        wins.push({ symbol: lines[i].symbol, len: lines[i].len, pay: p });
      }
    }
    var blocked = false;
    if (burned) {
      if (PIT.hasCharm(state, "smokeDetector") && !state.smokeUsed) {
        blocked = true;
        // winnings stand, first Burn of the session is blocked
      } else {
        pay = 0;
        wins = [];
      }
    }
    // Multipliers on the surviving total
    if (pay > 0) {
      pay *= (state.crustMult || 1);
      if (PIT.hasCharm(state, "forkOutlet")) pay *= 3;
      if (PIT.hasCharm(state, "okayestMug") && state.pullsThisSession === 0) pay *= 2;
      if (state.pullBuff && state.pullBuff.pay) pay *= state.pullBuff.pay; // v0.7 Hot Crust sticker
      pay = Math.floor(pay);
    }
    return { pay: pay, burned: burned, blocked: blocked, wins: wins, lines: lines };
  };

  PIT.spinGrid = function (state) {
    var grid = [], r, c;
    var held = (state.pullBuff && state.pullBuff.held) || null;
    for (r = 0; r < 3; r++) {
      grid[r] = [];
      for (c = 0; c < 5; c++) {
        // v0.7 reel holds: a held reel keeps last pull's symbols
        if (held && held[c] && state.lastGrid) grid[r][c] = state.lastGrid[r][c];
        else grid[r][c] = rollSymbol(state, r, c);
      }
    }
    grid = applyGlitch(state, grid);
    // A locked reel is immutable even when Glitch Filter changes its neighbors.
    if (held && state.lastGrid) for (c = 0; c < 5; c++) if (held[c]) for (r = 0; r < 3; r++) grid[r][c] = state.lastGrid[r][c];
    return grid;
  };
  PIT._rng = rng;
  PIT._rollSymbol = rollSymbol;

  // Apply a finished pull to the run. `isRepull` does not spend a pull and replaces the last result.
  PIT.applyPull = function (state, isRepull) {
    if (state.status !== "play") return null;
    if (!isRepull && state.pullsLeft <= 0) return null;
    if (PIT.Tools) PIT.Tools.beginPull(state, !!isRepull);
    var grid = PIT.spinGrid(state);
    var ev = PIT.evaluate(state, grid);
    if (ev.burned && ev.blocked) state.smokeUsed = true;
    if (ev.pay <= 0 && !ev.burned) {
      // Crust Collector: +1 multiplier for good when a pull pays nothing (cap).
      if (PIT.hasCharm(state, "crustCollector") && state.crustMult < PIT.CRUST_CAP) {
        state.crustMult += 1;
      }
    }
    state.loose += ev.pay;
    state.totalWon += ev.pay;
    state.lastGrid = grid;
    state.lastResult = ev;
    if (!isRepull) {
      state.pullsLeft -= 1;
      state.pullsThisSession += 1;
    }
    if (isRepull) state.triggeredUsed = true;
    if (PIT.Tools) PIT.Tools.afterPull(state, ev);
    if (state.pullsLeft <= 0) state.status = "shop";
    return ev;
  };

  PIT.canRepull = function (state) {
    return PIT.hasCharm(state, "triggeredBtn") && !state.triggeredUsed && state.status === "play" && state.lastGrid;
  };

  PIT.unownedCharms = function (state) {
    return PIT.CHARMS.filter(function (c) { return !state.charms[c.id]; });
  };

  PIT.rollShop = function (state) {
    var pool = PIT.unownedCharms(state).slice();
    var offers = [], i, j, tmp;
    // Fisher-Yates with run rng
    for (i = pool.length - 1; i > 0; i--) {
      j = (rng(state) * (i + 1)) | 0;
      tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
    }
    for (i = 0; i < pool.length && offers.length < PIT.SHOP_OFFERS; i++) offers.push(pool[i].id);
    state.shopOffers = offers;
    return offers;
  };

  PIT.restockShop = function (state) {
    if (state.loose < PIT.RESTOCK_COST) return false;
    if (PIT.unownedCharms(state).length === 0) return false;
    state.loose -= PIT.RESTOCK_COST;
    PIT.rollShop(state);
    return true;
  };

  PIT.buyCharm = function (state, id) {
    var c = PIT.CHARM_BY_ID[id];
    if (!c || state.charms[id]) return { ok: false, reason: "owned" };
    if (state.shopOffers.indexOf(id) < 0) return { ok: false, reason: "not-offered" };
    if (state.loose < c.cost) return { ok: false, reason: "poor" };
    state.loose -= c.cost;
    state.charms[id] = true;
    state.shopOffers = state.shopOffers.filter(function (x) { return x !== id; });
    if (PIT.Tools) PIT.Tools.onCharm(state, id);
    // Pop-Up Timer bought mid-run doesn't add a pull to a finished session,
    // but will apply starting next session via pullsThisSession().
    return { ok: true, charm: c };
  };

  // Leave the shop: bank leftover loose crumbs, then either next session or the deadline.
  PIT.leaveShop = function (state) {
    state.banked += state.loose;
    state.loose = 0;
    if (state.session >= PIT.SESSIONS_PER_DEADLINE) {
      state.status = "deadline";
      return "deadline";
    }
    return PIT.startSession(state);
  };

  PIT.startSession = function (state) {
    state.session += 1;
    state.sessionsCleared += 1;
    state.sourdoughBonus = PIT.hasCharm(state, "sourdough") ? state.sessionsCleared : state.sourdoughBonus;
    // Therapy interest on banked crumbs
    var rate = PIT.interestRate(state);
    var earned = Math.floor(state.banked * rate);
    state.banked += earned;
    state.pullsLeft = PIT.pullsThisSession(state);
    state.pullsThisSession = 0;
    state.smokeUsed = false;
    state.lastGrid = null;
    state.lastResult = null;
    state.status = "play";
    state._interestEarned = earned;
    if (PIT.Tools) PIT.Tools.onSession(state);
    return "play";
  };

  PIT.payDeadline = function (state) {
    var total = state.banked + state.loose;
    if (total >= state.debt) {
      // spend from loose first, then bank
      var need = state.debt;
      if (state.loose >= need) state.loose -= need;
      else { need -= state.loose; state.loose = 0; state.banked -= need; }
      state.status = "paid";
      return { ok: true };
    }
    state.status = "burnt";
    return { ok: false };
  };

  PIT.nextDeadline = function (state) {
    state.deadline += 1;
    state.debt = PIT.debtFor(state.deadline);
    state.session = 0; // startSession increments
    state.triggeredUsed = false;
    state.smokeUsed = false;
    if (PIT.Tools) PIT.Tools.onDeadline(state);
    PIT.startSession(state);
    // After startSession, session is 1, pulls reset. Good.
    // But sessionsCleared and sourdough keep growing across deadlines — intended.
    return state;
  };

  // v0.7 lines for the interactables. Same rules: jam and crumbs, nothing crude.
  PIT.TOOL_LINES = {
    peel: ["Peel it slow. The good ones leave glue.", "Sticker power. Use it before the deadline does.", "That one was stuck on with butter."],
    dial: ["Butter on the dial. Smooth odds.", "A little butter turns any reel.", "Dial it in. Butter's not free."],
    "smack:reroll": ["Percussive maintenance. It works.", "One good smack and the reel listens.", "The cabinet felt that one."],
    "smack:dud": ["Thunk. The toaster ignored you.", "All palm, no luck.", "That's just a sore hand."],
    "smack:burnt": ["Too hard. Something got toasted.", "Easy. You knocked the crumbs into the coils.", "Smack it gentle next time."],
    foam: ["Foam's out. Burn's gone. Plain toast again.", "Crumb foam. Smells like a bakery.", "Fire's out. Score it again."],
    tray: ["Crumbs off the tray, into the pocket.", "Patience pays. The tray agrees.", "Cleaned the tray. Felt good."],
    "tv:won": ["The TV likes you. Double crumbs.", "Static says yes.", "Double. Don't get used to it."],
    "tv:lost": ["The TV took it. Static says sorry.", "Nothing. The screen just laughed.", "Lost the flip. Shake it off."],
    lucky: ["You found the lucky skull. Golden odds next pull.", "That frame was glowing for you.", "Lucky skull. The wall approves."],
    egg: ["The skulls say hi.", "Wall art likes attention.", "Rattle rattle. That's Coty's crew."],
    hold: ["Holding that reel. Choose the rest.", "Lock it in.", "Hold it. Let the others spin."]
  };

  // Mr. Toasty's lines. Jam and crumbs, never gore, never politics, never crude.
  PIT.TOASTY_LINES = {
    title: [
      "Sit down. The toaster's already warm.",
      "Basement session is in session.",
      "The Breadlord wants crumbs. Let's work."
    ],
    miss: [
      "Just crumbs on the tray.",
      "Dry pull. Shake it off.",
      "Nothing popped. Try again.",
      "The Breadlord is still waiting.",
      "That one was all crust, no jam."
    ],
    small: [
      "Crumbs for the Breadlord. Nice pull.",
      "A little butter never hurt a session.",
      "That's a toaster pop I can get behind.",
      "Bank some of that. Interest is therapy too.",
      "The machine likes you today. A little."
    ],
    big: [
      "Oh that's a session. Look at those crumbs.",
      "Don't spend it all on the fridge.",
      "Therapy's working. For now.",
      "Golden crumbs. Don't get them in the couch."
    ],
    skull: [
      "Toasty Skull. X eyes, good luck.",
      "Bone and a toast crown. That's a hook.",
      "The skull's on your side. For a pull."
    ],
    golden: [
      "Golden. Like butter, but louder.",
      "Golden Skull. That's the good tray.",
      "Shine in the basement. Take it."
    ],
    jam: [
      "Jam's looking rich. Purple, not a mess.",
      "A jar of jam. Keep it on the toast.",
      "Sweet pull. That's jam talking."
    ],
    burn: [
      "BURN. That's a tray full of smoke.",
      "The toaster got too honest.",
      "Burnt. Wipe those crumbs off.",
      "Smoke in the basement. That's a Burn."
    ],
    blocked: [
      "Smoke Detector caught it. Winnings stand.",
      "Alarm's on your side. First Burn's blocked."
    ],
    shop: [
      "The fridge is humming. Pick carefully.",
      "Charms change the toaster. Choose well.",
      "Spend or bank. Interest is patient."
    ],
    paid: [
      "Paid. The Breadlord is fed. For now.",
      "Debt's clear. He'll be back, hungrier.",
      "Nice banking. Next deadline gets meaner."
    ],
    burntOut: [
      "Burnt. The basement keeps the crumbs.",
      "The Breadlord collected. Sit down again anytime.",
      "Session's over. The toaster will wait."
    ],
    deadline: [
      "Debt's due. Feed the Breadlord.",
      "Deadline. Count your crumbs.",
      "Three sessions down. Pay up or get burnt."
    ],
    lastPull: [
      "Last pull of the session.",
      "One more pop. Make it count."
    ]
  };

  PIT.toastyLine = function (state, ev) {
    var lines, pool;
    if (state.status === "shop") pool = "shop";
    else if (state.status === "deadline") pool = "deadline";
    else if (state.status === "burnt") pool = "burntOut";
    else if (state.status === "paid") pool = "paid";
    else if (!ev) pool = "title";
    else if (ev.burned && ev.blocked) pool = "blocked";
    else if (ev.burned) pool = "burn";
    else if (ev.pay <= 0) pool = "miss";
    else {
      var has = function (id) {
        return ev.wins && ev.wins.some(function (w) { return w.symbol === id; });
      };
      if (has("skull")) pool = "skull";
      else if (has("golden")) pool = "golden";
      else if (has("jam")) pool = "jam";
      else if (ev.pay >= 40) pool = "big";
      else pool = "small";
      if (state.pullsLeft === 1 && (pool === "small" || pool === "miss")) pool = "lastPull";
    }
    lines = PIT.TOASTY_LINES[pool] || PIT.TOASTY_LINES.miss;
    return lines[(Math.random() * lines.length) | 0];
  };
})();
