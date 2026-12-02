// Toaster Pit v0.7 — main loop, input (pointer + keyboard), screen flow, and juice wiring.
(function () {
  var state = null;
  var screen = "title"; // title | play | spin | shop | deadline | paid | burnt
  var last = 0, running = false;
  var canvas3, canvasH;

  function startRun() {
    state = PIT.newRun();
    screen = "play";
    PIT.HUD.setLine(PIT.toastyLine(state, null));
    PIT.HUD.setCrumbs(0);
    if (PIT.Scene) {
      PIT.Scene.openFridge(false);
      var r, c, g = [];
      for (r = 0; r < 3; r++) {
        g[r] = [];
        for (c = 0; c < 5; c++) g[r][c] = "plain";
      }
      PIT.Scene.setGrid(g);
    }
    PIT.audio && PIT.audio.click();
  }

  function doPull(isRepull) {
    if (!state) return;
    if (screen !== "play") return;
    if (PIT.Scene && PIT.Scene.isSpinning()) return;
    if (!isRepull && state.pullsLeft <= 0) {
      openShop();
      return;
    }
    if (isRepull && !PIT.canRepull(state)) return;
    PIT.audio && PIT.audio.resume();
    PIT.audio && PIT.audio.lever();
    // Roll first so we can animate to the result.
    // applyPull mutates state (crumbs, pulls). We want crumbs to land after the spin,
    // so snapshot and apply visually first, then commit? Simpler: apply now, animate,
    // flash when the reels stop. Crumb counter will tick during the spin — that's ok
    // if we delay the loose credit. Let's delay credit until land.

    // Temporary: spin a grid without committing, then apply on land.
    // We need applyPull to also produce the grid. We'll call applyPull at the START
    // but hold the loose credit visually... actually applyPull already added crumbs.
    // Hold: custom path.

    var beforeLoose = state.loose;
    var ev, grid;
    if (isRepull) {
      // Refund last payout so the re-pull replaces it.
      if (state.lastResult) {
        state.loose = Math.max(0, state.loose - (state.lastResult.pay || 0));
        state.totalWon = Math.max(0, state.totalWon - (state.lastResult.pay || 0));
      }
    }
    ev = PIT.applyPull(state, !!isRepull);
    if (!ev) return;
    grid = state.lastGrid;
    // Hide crumbs until land: rewind loose, restore after animation.
    var gained = ev.pay;
    state.loose -= gained;
    screen = "spin";
    var heldCols = (!isRepull && state.pullBuff && state.pullBuff.held) || null;
    PIT.Scene.spinTo(grid, function () {
      state.loose += gained;
      PIT.HUD.setCrumbs(state.loose);
      PIT.HUD.setLine(PIT.toastyLine(state, ev));
      if (ev.burned && ev.blocked) {
        PIT.HUD.flash("BLOCKED", PIT.PAL.cyan, true, 1.1);
        PIT.audio && PIT.audio.ding(false);
        PIT.spawnCrumbs && PIT.spawnCrumbs(6);
        PIT.Scene.showWins && PIT.Scene.showWins(ev);
      } else if (ev.burned) {
        PIT.HUD.flash(ev.tools && ev.tools.spilled ? "BURN · TRAY SPILLED" : "BURN", PIT.PAL.glitch, true, 1.4);
        PIT.HUD.burnPulse();
        PIT.audio && PIT.audio.burn();
        PIT.Scene.burnFx && PIT.Scene.burnFx();
      } else if (gained > 0) {
        var big = gained >= 40;
        var jack = gained >= 80;
        var shakeAmt = jack ? 0.36 : big ? 0.22 : gained >= 16 ? 0.12 : 0.07;
        if (PIT.HUD.popPay) PIT.HUD.popPay(gained, big);
        if (PIT.audio && PIT.audio.win) PIT.audio.win(gained);
        else { PIT.audio && PIT.audio.pop(); PIT.audio && PIT.audio.ding(big); }
        if (state.charms && Object.keys(state.charms).length && PIT.audio && PIT.audio.charm) PIT.audio.charm();
        PIT.spawnCrumbs && PIT.spawnCrumbs(big ? 22 : 10, big);
        if (ev.wins && ev.wins.some(function (w) { return w.symbol === "butter"; })) {
          PIT.spawnButter && PIT.spawnButter(10);
          PIT.spawnSparks && PIT.spawnSparks(16);
        } else if (big) {
          PIT.spawnSparks && PIT.spawnSparks(12);
        }
        PIT.Scene.showWins && PIT.Scene.showWins(ev);
        PIT.Scene.popToast && PIT.Scene.popToast(big ? 4 : 2);
        PIT.Scene.shake(shakeAmt);
        if (big) PIT.Scene.flash && PIT.Scene.flash(0xFFD400, jack ? 0.48 : 0.28);
        if (jack) PIT.Scene.jackpot && PIT.Scene.jackpot();
      } else {
        PIT.audio && PIT.audio.click();
      }
      if (ev.tools && ev.tools.butterGain && !ev.burned) PIT.HUD.flash("+" + ev.tools.butterGain + " BUTTER", PIT.PAL.yellow, false, 0.9);
      // After last pull, stay on the result a beat, then the PULL button becomes FRIDGE.
      screen = "play";
      if (state.status === "shop") {
        // status already shop from applyPull; keep screen play until they click FRIDGE
        // so they can read the last result. Button label is FRIDGE.
        state.status = "play"; // temporarily, pullsLeft is 0 so next click opens shop
        state._shopReady = true;
      }
    }, heldCols);
  }

  // v0.7 interactables: stickers, butter dial, smack plate, crumb tray, foam, TV, NFT frames, reel holds
  function afterRegrade(res) {
    var ev = res.ev;
    PIT.Scene.showWins && PIT.Scene.showWins(ev);
    if (ev.burned && !ev.blocked) {
      PIT.HUD.burnPulse();
      PIT.audio && PIT.audio.burn();
      PIT.Scene.burnFx && PIT.Scene.burnFx();
      PIT.HUD.flash(res.spilled ? "BURN · TRAY SPILLED" : "BURN", PIT.PAL.glitch, true, 1.3);
    } else if (res.delta > 0) {
      PIT.audio && PIT.audio.win && PIT.audio.win(res.delta);
      PIT.spawnCrumbs && PIT.spawnCrumbs(res.delta >= 40 ? 18 : 8, res.delta >= 40);
      PIT.Scene.popToast && PIT.Scene.popToast(2);
    }
    if (res.delta) PIT.HUD.popPay && PIT.HUD.popPay(res.delta, res.delta >= 40);
    PIT.HUD.setCrumbs(state.loose);
  }

  function useTool(id) {
    if (!state || !PIT.Tools) return;
    if (PIT.Scene && PIT.Scene.isSpinning()) return;
    var res = PIT.Tools.use(state, id);
    if (!res || !res.ok) {
      PIT.audio && PIT.audio.deny();
      if (res && res.msg) PIT.HUD.flash(res.msg, PIT.PAL.bone, false, 0.9);
      PIT.Interact && PIT.Interact.deny(id);
      return;
    }
    PIT.Interact && PIT.Interact.fx(res);
    var A = PIT.audio || {};
    var line = PIT.TOOL_LINES[res.kind + (res.outcome ? ":" + res.outcome : "") + (res.kind === "tv" ? (res.won ? ":won" : ":lost") : "")] || PIT.TOOL_LINES[res.kind];
    if (line) PIT.HUD.setLine(PIT.pick(line));
    switch (res.kind) {
      case "hold": A.hold && A.hold(res.on); return;
      case "dial": A.dial && A.dial(); PIT.HUD.flash(res.msg, res.color, false, 0.8); return;
      case "peel":
        A.peel && A.peel();
        PIT.spawnSparks && PIT.spawnSparks(8);
        PIT.HUD.flash(res.msg, res.color, true, 1.0);
        return;
      case "tray":
        A.trayCash && A.trayCash(res.pile);
        PIT.spawnCrumbs && PIT.spawnCrumbs(Math.min(24, 6 + res.pile), res.pile >= 12);
        PIT.HUD.popPay && PIT.HUD.popPay(res.value, res.value >= 40);
        PIT.HUD.setCrumbs(state.loose);
        PIT.HUD.flash(res.msg, res.color, true, 1.0);
        return;
      case "tv":
        A.tvFlip && A.tvFlip(res.won);
        screen = "spin"; // brief lock while the TV flips
        setTimeout(function () {
          if (screen === "spin") screen = "play";
          PIT.HUD.popPay && PIT.HUD.popPay(res.delta, res.won && res.delta >= 40);
          PIT.HUD.setCrumbs(state.loose);
          PIT.HUD.flash(res.msg, res.color, true, 1.1);
          if (res.won) { PIT.Scene.flash && PIT.Scene.flash(0xFFD400, 0.12); PIT.spawnCrumbs && PIT.spawnCrumbs(10); }
          else PIT.Scene.shake && PIT.Scene.shake(0.08);
        }, 800);
        return;
      case "lucky":
        A.glint && A.glint();
        PIT.Scene.flash && PIT.Scene.flash(0xFFD400, 0.1);
        PIT.HUD.popPay && PIT.HUD.popPay(res.delta, false);
        PIT.HUD.setCrumbs(state.loose);
        PIT.HUD.flash(res.msg, res.color, true, 1.1);
        PIT.HUD.showCredit && PIT.Nfts && PIT.HUD.showCredit(PIT.Nfts.piece(res.index));
        return;
      case "egg": A.chatter && A.chatter(); PIT.HUD.flash(res.msg, res.color, false, 0.7); PIT.HUD.showCredit && PIT.Nfts && PIT.HUD.showCredit(PIT.Nfts.piece(res.index)); return;
      case "foam":
        A.foam && A.foam();
        PIT.HUD.flash(res.msg, res.color, true, 1.0);
        PIT.Scene.setGrid(state.lastGrid);
        afterRegrade(res);
        return;
      case "smack":
        A.smack && A.smack();
        PIT.Scene.shake && PIT.Scene.shake(0.1);
        PIT.HUD.flash(res.msg, res.color, true, 1.0);
        if (res.outcome === "reroll") {
          var held = [true, true, true, true, true];
          held[res.col] = false;
          screen = "spin";
          PIT.Scene.spinTo(state.lastGrid, function () { screen = "play"; afterRegrade(res); }, held);
        } else if (res.outcome === "burnt") {
          PIT.Scene.setGrid(state.lastGrid);
          afterRegrade(res);
        }
        return;
    }
  }

  function openShop() {
    if (!state) return;
    state.status = "shop";
    state._shopReady = false; // fix: flag stuck after session 1, so PULL kept showing FRIDGE
    screen = "shop";
    PIT.HUD.clearPops && PIT.HUD.clearPops();
    if (!state.shopOffers || !state.shopOffers.length) PIT.rollShop(state);
    PIT.HUD.setLine(PIT.toastyLine(state, state.lastResult));
    PIT.Scene && PIT.Scene.openFridge(true);
    PIT.audio && PIT.audio.hum(true);
    PIT.audio && PIT.audio.click();
  }

  function leaveShop() {
    if (!state || screen !== "shop") return;
    PIT.audio && PIT.audio.hum(false);
    PIT.audio && PIT.audio.bank();
    var next = PIT.leaveShop(state);
    PIT.Scene && PIT.Scene.openFridge(false);
    if (next === "deadline") {
      screen = "deadline";
      PIT.HUD.setLine(PIT.toastyLine(state, null));
      PIT.audio && PIT.audio.deadline();
    } else {
      screen = "play";
      var earned = state._interestEarned || 0;
      if (earned) PIT.HUD.flash("+" + earned + " INTEREST", PIT.PAL.cyan, true, 1.2);
      PIT.HUD.setLine(PIT.toastyLine(state, null));
    }
  }

  // Which ids are valid on which screen: a stale tap from the previous frame can't
  // restart a run or double-fire an action after the screen has changed.
  var VALID = {
    title: { start: 1 },
    play: { pull: 1, repull: 1, ia: 1, hold: 1 },
    spin: {},
    shop: { bank: 1, restock: 1, buy: 1 },
    deadline: { pay: 1, burnt: 1 },
    paid: { next: 1 },
    burnt: { retry: 1 }
  };
  function onClick(id) {
    PIT.audio && PIT.audio.resume();
    if (id === "restart") { startRun(); return; }
    if (id !== "mute") {
      var key = id.indexOf("buy:") === 0 ? "buy" : id.indexOf("ia:") === 0 ? "ia" : id.indexOf("hold:") === 0 ? "hold" : id;
      if (!(VALID[screen] && VALID[screen][key])) return;
    }
    if (id === "mute") {
      PIT.audio && PIT.audio.toggleMute();
      return;
    }
    if (id === "start" || id === "retry") {
      startRun();
      return;
    }
    if (id === "pull") {
      if (state && (state.pullsLeft <= 0 || state._shopReady)) openShop();
      else doPull(false);
      return;
    }
    if (id === "repull") { doPull(true); return; }
    if (id.indexOf("ia:") === 0 || id.indexOf("hold:") === 0) { useTool(id); return; }
    if (id === "bank") { leaveShop(); return; }
    if (id === "restock") {
      if (PIT.restockShop(state)) PIT.audio && PIT.audio.buy();
      else PIT.audio && PIT.audio.deny();
      return;
    }
    if (id.indexOf("buy:") === 0) {
      var cid = id.slice(4);
      var res = PIT.buyCharm(state, cid);
      if (res.ok) PIT.audio && PIT.audio.buy();
      else PIT.audio && PIT.audio.deny();
      return;
    }
    if (id === "pay") {
      var r = PIT.payDeadline(state);
      if (r.ok) {
        screen = "paid";
        PIT.HUD.setLine(PIT.toastyLine(state, null));
        PIT.audio && PIT.audio.paid();
        PIT.HUD.flash("PAID", PIT.PAL.yellow, true, 1.2);
      } else {
        screen = "burnt";
        PIT.HUD.setLine(PIT.toastyLine(state, null));
        if (PIT.audio && PIT.audio.gameOver) PIT.audio.gameOver();
        else if (PIT.audio) PIT.audio.burn();
        PIT.HUD.burnPulse();
        PIT.Scene && PIT.Scene.shake(0.28);
        PIT.Scene && PIT.Scene.burnFx && PIT.Scene.burnFx();
      }
      return;
    }
    if (id === "burnt") {
      PIT.payDeadline(state);
      screen = "burnt";
      PIT.HUD.setLine(PIT.toastyLine(state, null));
      if (PIT.audio && PIT.audio.gameOver) PIT.audio.gameOver();
      else if (PIT.audio) PIT.audio.burn();
      PIT.HUD.burnPulse();
      PIT.Scene && PIT.Scene.burnFx && PIT.Scene.burnFx();
      return;
    }
    if (id === "next") {
      PIT.nextDeadline(state);
      screen = "play";
      PIT.HUD.setLine(PIT.toastyLine(state, null));
      PIT.audio && PIT.audio.ding(true);
      return;
    }
  }

  function onKey(e) {
    var k = e.key;
    if (k === "?" || (k === "/" && e.shiftKey) || k === "h" || k === "H") { PIT.HUD.showHowto(); return; }
    if (PIT.HUD.modal && PIT.HUD.modal()) {
      if (k === "Escape" || k === "Enter" || k === " ") { e.preventDefault(); PIT.HUD.closeModal(); }
      if (k === "q" || k === "Q") PIT.Scene && PIT.Scene.setQuality(!PIT.Scene.quality());
      if (k === "m" || k === "M") PIT.audio && PIT.audio.toggleMute();
      return;
    }
    if (k === "Escape") { PIT.HUD.openMenu(); return; }
    if (screen === "shop" && k >= "1" && k <= "4" && state && state.shopOffers) {
      var off = state.shopOffers[+k - 1];
      if (off) onClick("buy:" + off);
      return;
    }
    if (k === "c" || k === "C") {
      if (PIT.Scene) PIT.Scene.setCrt(!PIT.Scene.crtOn());
      return;
    }
    if (k === "q" || k === "Q") {
      if (PIT.Scene) PIT.Scene.setQuality(!PIT.Scene.quality());
      return;
    }
    if (k === "m" || k === "M") {
      PIT.audio && PIT.audio.toggleMute();
      return;
    }
    if (k === "Enter" || k === " " || k === "Spacebar") {
      e.preventDefault();
      PIT.audio && PIT.audio.resume();
      if (screen === "title") startRun();
      else if (screen === "play") {
        if (state && (state.pullsLeft <= 0 || state._shopReady)) openShop();
        else doPull(false);
      } else if (screen === "shop") leaveShop();
      else if (screen === "deadline") onClick(state.banked + state.loose >= state.debt ? "pay" : "burnt");
      else if (screen === "paid") onClick("next");
      else if (screen === "burnt") onClick("retry");
      return;
    }
    if (k === "x" || k === "X" || k === "e" || k === "E") {
      if (screen === "play" && state && (state.pullsLeft <= 0 || state._shopReady)) openShop();
      return;
    }
    if (k === "t" || k === "T" || k === "r" || k === "R") {
      if (screen === "play") doPull(true);
      return;
    }
  }

  function frame(t) {
    var dt = last ? Math.min(0.05, (t - last) / 1000) : 0.016;
    last = t;
    if (PIT.HUD && PIT.HUD.beginFrame) PIT.HUD.beginFrame();
    if (state && PIT.audio && PIT.audio.setTension) {
      var lastSess = state.session >= (PIT.SESSIONS_PER_DEADLINE || 3);
      var maxP = PIT.pullsThisSession ? PIT.pullsThisSession(state) : (PIT.PULLS_PER_SESSION || 7);
      var ten = 0;
      if (screen === "paid" || screen === "title") ten = 0;
      else if (screen === "burnt") ten = 0.7;
      else if (lastSess) ten = 0.35 + 0.65 * (1 - (state.pullsLeft || 0) / Math.max(1, maxP));
      else if (state.pullsLeft <= 2) ten = 0.25;
      PIT.audio.setTension(ten);
    }
    if (PIT.Scene) PIT.Scene.render(dt);
    if (PIT.HUD) PIT.HUD.draw(screen, state, dt);
    requestAnimationFrame(frame);
  }

  function resize() {
    if (PIT.Scene) PIT.Scene.resize();
    if (PIT.HUD) PIT.HUD.resize();
  }

  function boot() {
    canvas3 = document.getElementById("c");
    canvasH = document.getElementById("hud");
    if (PIT.SymbolArt) PIT.SymbolArt.init();
    PIT.Scene.init(canvas3);
    PIT.HUD.init(canvasH);
    PIT.HUD.onClick = onClick;
    window.addEventListener("keydown", onKey);
    // Resize: window, rotation and the visual viewport (iOS URL bar / keyboard), coalesced per frame
    var rzPending = false;
    function queueResize() {
      if (rzPending) return;
      rzPending = true;
      requestAnimationFrame(function () { rzPending = false; resize(); });
    }
    window.addEventListener("resize", queueResize);
    window.addEventListener("orientationchange", function () { queueResize(); setTimeout(queueResize, 250); });
    if (window.visualViewport) window.visualViewport.addEventListener("resize", queueResize);
    // Audio unlock: iOS only allows it from touchend / click, so resume on release events too.
    function unlock() { PIT.audio && PIT.audio.resume(); }
    ["pointerup", "touchend", "click", "keydown"].forEach(function (ev) {
      window.addEventListener(ev, unlock, { capture: true, passive: true });
    });
    // No page scroll / zoom / callouts / selection while playing.
    var root = document.getElementById("wrap") || document.body;
    function block(e) { if (e.cancelable) e.preventDefault(); }
    ["touchstart", "touchmove"].forEach(function (ev) { root.addEventListener(ev, block, { passive: false }); });
    document.addEventListener("touchmove", block, { passive: false });
    ["gesturestart", "gesturechange", "gestureend", "dblclick", "contextmenu", "selectstart"].forEach(function (ev) {
      document.addEventListener(ev, block, { passive: false });
    });
    PIT.HUD.setLine(PIT.pick(PIT.TOASTY_LINES.title));
    requestAnimationFrame(frame);
    running = true;
  }

  // Public debug API for playtests and demos. No crossover cheats.
  PIT.game = {
    get state() { return state; },
    get screen() { return screen; },
    start: startRun,
    pull: function () { doPull(false); },
    repull: function () { doPull(true); },
    openShop: openShop,
    leaveShop: leaveShop,
    click: onClick,
    use: useTool,
    // Force a grid (for screenshots) — still uses official evaluate.
    forceGrid: function (grid, juice) {
      if (!state) startRun();
      var ev = PIT.evaluate(state, grid);
      state.lastGrid = grid;
      state.lastResult = ev;
      if (PIT.Scene) PIT.Scene.setGrid(grid);
      if (juice && PIT.Scene) {
        if (ev.burned && !ev.blocked) {
          PIT.Scene.burnFx && PIT.Scene.burnFx();
          if (PIT.audio && PIT.audio.burn) PIT.audio.burn();
        } else if (ev.pay > 0) {
          var big = ev.pay >= 40, jack = ev.pay >= 80;
          var shakeAmt = jack ? 0.36 : big ? 0.22 : ev.pay >= 16 ? 0.12 : 0.07;
          PIT.Scene.showWins && PIT.Scene.showWins(ev);
          PIT.Scene.popToast && PIT.Scene.popToast(big ? 4 : 2);
          PIT.Scene.shake(shakeAmt);
          if (big) PIT.Scene.flash(0xFFD400, jack ? 0.32 : 0.2);
          if (jack) PIT.Scene.jackpot && PIT.Scene.jackpot();
          PIT.spawnCrumbs && PIT.spawnCrumbs(big ? 22 : 10, big);
          if (big && PIT.spawnSparks) PIT.spawnSparks(14);
          if (PIT.HUD && PIT.HUD.popPay) PIT.HUD.popPay(ev.pay, big);
          if (PIT.audio && PIT.audio.win) PIT.audio.win(ev.pay);
        }
      }
      return ev;
    },
    give: function (n) { if (state) state.loose += n; },
    grant: function (id) { if (state) state.charms[id] = true; },
    setScreen: function (s) { screen = s; }
  };

  // v0.6: wait (briefly) for the embedded stencil / wet-paint fonts so walls and HUD use them.
  function bootWhenReady() {
    var done = false;
    function go() { if (done) return; done = true; boot(); }
    if (PIT.Graffiti && PIT.Graffiti.load) PIT.Graffiti.load().then(go, go);
    else go();
    setTimeout(go, 3000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootWhenReady);
  else bootWhenReady();
})();
