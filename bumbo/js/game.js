/**
 * Skullz: Crumb Dungeon — game state, combat, screens, input, and render.
 * Original game. Legend of Bum-bo is a gameplay reference only.
 */
(function (global) {
  const PAL = SPR.PAL;
  const W = 1280;
  const H = 720;
  const LANES = 3;
  const POSITIONS = 3; // 0 back (spawn), 1 mid, 2 front

  const ENEMY_DEFS = {
    crust_gremlin:     { kind: "crust_gremlin",     name: "Crust Gremlin",     hp: 7,  dmg: 2 },
    butter_slime:      { kind: "butter_slime",      name: "Butter Slime",      hp: 12, dmg: 2 },
    fork_ghoul:        { kind: "fork_ghoul",        name: "Fork Ghoul",        hp: 9,  dmg: 3 },
    burnt_bagel_bat:   { kind: "burnt_bagel_bat",   name: "Burnt Bagel Bat",   hp: 6,  dmg: 2 },
    cord_snake:        { kind: "cord_snake",        name: "Cord Snake",        hp: 8,  dmg: 2 },
    chrome_screamer:   { kind: "chrome_screamer",   name: "Chrome Screamer",   hp: 18, dmg: 3, elite: true },
    hive_skull:        { kind: "hive_skull",        name: "Hive Skull",        hp: 30, dmg: 4, boss: true }
  };

  const FLOOR1 = [
    { name: "Crumb Hatch",    enemies: [{ kind: "crust_gremlin", lane: 0 }, { kind: "crust_gremlin", lane: 2 }] },
    { name: "Butter Drain",   enemies: [{ kind: "butter_slime", lane: 1 }, { kind: "burnt_bagel_bat", lane: 0 }] },
    { name: "Cutlery Crypt",  enemies: [{ kind: "fork_ghoul", lane: 0 }, { kind: "cord_snake", lane: 2 }] },
    { name: "Chrome Hall",    enemies: [{ kind: "chrome_screamer", lane: 1 }, { kind: "crust_gremlin", lane: 2 }], elite: true },
    { name: "Hive Broadcast", enemies: [{ kind: "hive_skull", lane: 1, pos: 1 }], boss: true }
  ];

  const LOOT_POOL = [
    "oven_mitt", "popup_spring", "rusty_coil", "bread_tie", "golden_toast",
    "flash_toast", "bone_rattle", "grave_shuffle", "ice_shard"
  ];

  const LAYOUT = {
    boardX: 216,
    boardY: 468,
    cell: 52,
    tile: 48,
    previewGap: 32,
    arrow: 20,
    laneX: [80, 310, 540],
    laneY: 56,
    laneW: 210,
    laneH: 272,
    posY: [154, 188, 222],
    enemySize: 84,
    heroY: 470,
    heroX: 34,
    heroSize: 104,
    panelX: 930,
    panelY: 56,
    panelW: 326
  };

  const G = {
    canvas: null,
    ctx: null,
    screen: "BOOT",
    time: 0,
    dt: 0,
    mouse: { x: 0, y: 0, down: false },
    hits: [],
    hover: null,
    pack: null,
    selectedIndex: 0,
    portraits: {},
    browseIndex: 0,
    browseHero: null,
    usingBrowse: false,
    run: null,
    log: [],
    floaters: [],
    shake: 0,
    pause: 0,
    afterPause: null,
    combatPhase: "idle",
    cascadeWave: 0,
    matchGroups: [],
    effectQueue: [],
    currentEffect: null,
    targetHint: "",
    loot: null,
    transition: { t: 0, caption: "", next: null },
    seeds: 1,
    audio: { ctx: null, on: true },
    ready: false,
    error: null,
    slideAnim: null,
    flashCells: [],
    fallT: 0,
    fallAnim: null,
    scene: null,
    visCtx: null,
    manaShown: {},
    corpses: [],
    settingsHover: false
  };

  function hasPassive(hero, id) {
    return (hero.passives || []).some(function (p) { return p && p.id === id; });
  }

  function log(msg) {
    G.log.unshift({ msg: String(msg), t: G.time });
    if (G.log.length > 12) G.log.pop();
  }

  function AN() { return global.ANIM && ANIM.A && ANIM.A.baked ? ANIM : null; }
  function floater(text, x, y, color, o) {
    const an = AN();
    if (an) { an.floater(text, x, y, color || PAL.yellow, o); return; }
    G.floaters.push({ text: String(text), x: x, y: y, color: color || PAL.yellow, t: 0, life: 1.0 });
  }
  // Pop a word or number off the hero standee (arcs out and fades fast).
  function heroFloat(text, color, delay) {
    floater(text, LAYOUT.heroX + LAYOUT.heroSize / 2 + 10, LAYOUT.heroY + 8, color, { side: 1, delay: delay || 0 });
  }
  // Visual-only delay helper: game state changes now, the picture catches up.
  function vis(delay, fn) {
    const an = AN();
    if (an && delay > 0) an.later(delay, fn); else fn();
  }
  // after() with a 0-second wait never fires; run immediately instead.
  function seq(sec, fn) { if (sec > 0) after(sec, fn); else fn(); }
  function flipCells(cells, stagger) {
    if (!AN() || reducedFX()) return;
    G.flipCells = G.flipCells || {};
    cells.forEach(function (rc, i) { G.flipCells[rc[0] + "," + rc[1]] = { t: -(stagger || 0) * i }; });
  }

  function shake(n) { G.shake = Math.max(G.shake, n); }

  function after(sec, fn) {
    G.pause = sec;
    G.afterPause = fn;
  }

  function beep(freq, dur, type, gain) {
    if (!G.audio.on) return;
    try {
      if (!G.audio.ctx) G.audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ac = G.audio.ctx;
      if (ac.state === "suspended") ac.resume();
      const o = ac.createOscillator();
      const g = ac.createGain();
      o.type = type || "square";
      o.frequency.value = freq;
      g.gain.value = gain == null ? 0.04 : gain;
      o.connect(g); g.connect(ac.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + (dur || 0.08));
      o.stop(ac.currentTime + (dur || 0.08) + 0.02);
    } catch (e) { /* audio optional */ }
  }

  // ---------- Boot ----------
  async function boot(canvas) {
    G.canvas = canvas;
    G.scene = document.createElement("canvas");
    G.scene.width = W;
    G.scene.height = H;
    G.ctx = G.scene.getContext("2d");
    G.ctx.imageSmoothingEnabled = true;
    if (G.ctx.imageSmoothingQuality) G.ctx.imageSmoothingQuality = "high";
    G.visCtx = canvas.getContext("2d");
    if (G.visCtx) {
      G.visCtx.imageSmoothingEnabled = true;
      if (G.visCtx.imageSmoothingQuality) G.visCtx.imageSmoothingQuality = "high";
    }
    if (global.TOUCH) {
      TOUCH.init(canvas, {
        G: G, endTurn: function () { endPlayerTurn(); beep(200, 0.08); }, castSpell: castSpell, useItem: useItem,
        canAfford: canAfford, beep: beep, unlockAudio: unlockAudio, cancelTargeting: cancelTargeting
      });
      if (TOUCH.active()) {
        G.presentBuf = document.createElement("canvas");
        G.presentBuf.width = W; G.presentBuf.height = H;
      }
    }
    bindInput(canvas);
    if (global.FX) FX.init(canvas);
    try {
      if (global.CUTOUT && CUTOUT.ready) await CUTOUT.ready();
      if (global.CUTOUT && CUTOUT.install) CUTOUT.install();
      if (global.ANIM) {
        ANIM.bind({ shake: shake, G: G });
        if (global.FX) {
          const baseTrigger = FX.triggerUlt;
          FX.triggerUlt = function (type) {
            baseTrigger(type);
            if (!AN()) return;
            if (!FX.FX.reduced) FX.FX.ult.life = 1.25;
            ANIM.ultStart(type);
          };
          const baseUlt = FX.drawUlt;
          FX.drawUlt = function (ctx, w, h) { if (AN()) ANIM.drawUlt(ctx); else baseUlt(ctx, w, h); };
        }
      }
      if (global.SPR && SPR.warmCache) await SPR.warmCache();
      G.pack = await Heroes.loadAllHeroes({ base: "data/" });
      // preload sample portraits
      const waits = [];
      (G.pack.heroes || []).forEach(function (h) {
        if (h.portrait) waits.push(loadPortrait(h.portrait, h.id));
      });
      await Promise.all(waits);
      G.selectedIndex = 0;
      G.usingBrowse = false;
      initBrowseToSample(0);
      G.screen = "TITLE";
      G.ready = true;
    } catch (err) {
      G.error = String(err && err.message ? err.message : err);
      G.screen = "ERROR";
      console.error(err);
    }
    requestAnimationFrame(frame);
  }

  function loadPortrait(src, id) {
    return new Promise(function (res) {
      const img = new Image();
      img.onload = function () { G.portraits[id] = img; res(img); };
      img.onerror = function () { res(null); };
      img.src = src;
    });
  }

  let lastTs = 0;
  function frame(ts) {
    let dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    if (global.ANIM) dt = ANIM.step(dt);   // hit-stop freezes the world for a beat
    G.dt = dt;
    G.time += dt;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function update(dt) {
    if (G.shake > 0) G.shake = Math.max(0, G.shake - dt * 18);
    if (G.tapSel && (G.screen !== "COMBAT" || G.combatPhase !== "idle")) G.tapSel = null;
    if (G.drag && (G.screen !== "COMBAT" || G.combatPhase !== "idle")) G.drag = null;
    for (let i = G.floaters.length - 1; i >= 0; i--) {
      const f = G.floaters[i];
      f.t += dt;
      f.y -= dt * 36;
      if (f.t >= f.life) G.floaters.splice(i, 1);
    }
    if (G.slideAnim) {
      G.slideAnim.t += dt;
      if (G.slideAnim.auto && G.slideAnim.t > G.slideAnim.dur) G.slideAnim = null;
    }
    if (G.fallAnim) G.fallAnim.t += dt;
    if (G.flashT != null) G.flashT += dt;
    if (G.flipCells) {
      for (const k in G.flipCells) {
        G.flipCells[k].t += dt;
        if (G.flipCells[k].t > 0.4) delete G.flipCells[k];
      }
    }
    if (global.FX) FX.update(dt);
    if (G.run && G.run.enemies) {
      G.run.enemies.forEach(function (en) {
        if (en.hit > 0) en.hit = Math.max(0, en.hit - dt);
        if (en.atk > 0) en.atk = Math.max(0, en.atk - dt);
        if (global.ANIM) ANIM.updateEnemy(en, dt);
        else if (en.hp <= 0) en.deathT = (en.deathT || 0) + dt;
      });
    }
    if (G.run && G.run.hero) {
      G.manaShown = G.manaShown || {};
      ["bone","ember","crumb","butter","jam","spark"].forEach(function (c) {
        const tgt = G.run.hero.mana[c] || 0;
        if (G.manaShown[c] == null) G.manaShown[c] = tgt;
        G.manaShown[c] += (tgt - G.manaShown[c]) * Math.min(1, dt * 8);
      });
    }
    if (G.screen === "TRANSITION") {
      G.transition.t += dt;
      if (G.transition.t > 2.1 && G.transition.next) {
        const n = G.transition.next;
        G.transition.next = null;
        n();
      }
    }
    if (G.pause > 0) {
      G.pause -= dt;
      if (G.pause <= 0) {
        G.pause = 0;
        const fn = G.afterPause;
        G.afterPause = null;
        if (fn) fn();
      }
    }
  }

  // ---------- Run / rooms ----------
  function querySeed() {
    try {
      const u = new URL(window.location.href);
      const s = u.searchParams.get("seed");
      if (s) return parseInt(s, 10) || Date.now();
    } catch (e) {}
    return (Date.now() ^ (Math.random() * 0x7fffffff)) >>> 0;
  }

  function currentHero() {
    if (G.usingBrowse && G.browseHero) return G.browseHero;
    const heroes = (G.pack && G.pack.heroes) || [];
    return heroes[G.selectedIndex] || heroes[0] || G.browseHero;
  }

  function tokenIndexByName(name) {
    const tokens = (G.pack && G.pack.allSkulrzTokens) || [];
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] && tokens[i].name === name) return i;
    }
    return 0;
  }

  function initBrowseToSample(sampleIndex) {
    const heroes = (G.pack && G.pack.heroes) || [];
    const h = heroes[sampleIndex];
    if (!h) return;
    G.browseIndex = tokenIndexByName(h.name);
    G.browseHero = h;
    ensurePortrait(h);
  }

  function setBrowseIndex(i) {
    const tokens = (G.pack && G.pack.allSkulrzTokens) || [];
    if (!tokens.length) return;
    const n = tokens.length;
    i = ((i % n) + n) % n;
    G.browseIndex = i;
    const hero = G.pack.loadSkulrzByIndex ? G.pack.loadSkulrzByIndex(i) : G.pack.skulrzTokenToHero(tokens[i]);
    G.browseHero = hero;
    // If this token is one of the featured samples, highlight that card.
    const samples = G.pack.heroes || [];
    const si = samples.findIndex(function (h) { return h && hero && h.name === hero.name; });
    if (si >= 0) {
      G.selectedIndex = si;
      G.usingBrowse = false;
    } else {
      G.usingBrowse = true;
    }
    ensurePortrait(hero);
  }

  function ensurePortrait(hero) {
    if (!hero) return;
    if (G.portraits[hero.id]) return;
    const src = hero.portrait || hero.imageUrl;
    if (src) loadPortrait(src, hero.id);
  }

  function startRun(heroIndex) {
    let proto;
    if (heroIndex == null) {
      proto = currentHero();
    } else {
      proto = (G.pack.heroes || [])[heroIndex];
    }
    if (!proto) return;
    const hero = Heroes.instantiateHero(proto);
    const seed = querySeed();
    const rand = Board.rng(seed);
    const affinity = hero.affinity || (hasPassive(hero, "bone_affinity") ? "SkulRth" : hasPassive(hero, "spark_affinity") ? "SkulEctric" : null);
    const weights = Board.defaultWeights(affinity);
    const gen = Board.generateBoard(rand, weights);
    G.run = {
      hero: hero,
      seed: seed,
      rand: rand,
      weights: weights,
      board: gen.board,
      preview: gen.preview,
      floor: 1,
      roomIndex: 0,
      rooms: FLOOR1,
      enemies: [],
      lanes: [{ barriers: 0 }, { barriers: 0 }, { barriers: 0 }],
      turn: 0,
      over: false,
      won: false,
      _eid: 1
    };
    G.log = [];
    G.floaters = [];
    G.cascadeWave = 0;
    enterRoom(0, true);
  }

  function enterRoom(index, skipTv) {
    const run = G.run;
    run.roomIndex = index;
    const room = run.rooms[index];
    run.enemies = [];
    run.lanes = [{ barriers: 0 }, { barriers: 0 }, { barriers: 0 }];
    run.hero.flags.rustyCoilActive = false;
    run.hero.flags.ovenMittArmed = false;
    run.hero.flags.redlineUsed = false;
    // new board each room
    const gen = Board.generateBoard(run.rand, run.weights);
    run.board = gen.board;
    run.preview = gen.preview;
    (room.enemies || []).forEach(function (e) {
      spawnEnemy(run, e.kind, e.lane, e.pos == null ? 0 : e.pos);
    });
    if (hasPassive(run.hero, "mirror_shell")) {
      run.lanes[1].barriers = Math.min(3, run.lanes[1].barriers + 1);
      log("Mirror Shell: a butter barrier rises in the middle lane.");
    }
    log((room.boss ? "BOSS: " : room.elite ? "ELITE: " : "") + room.name);
    if (index === 0) {
      log(global.TOUCH && TOUCH.active()
        ? "Drag a row or column to slide it. Match 4+ tiles."
        : "Click a row or column arrow to slide it. Match 4+ tiles.");
    }
    if (!skipTv) {
      // already came from TV
    }
    G.screen = "COMBAT";
    G.combatPhase = "idle";
    G.comboCount = 0;
    G.flipCells = {};
    startPlayerTurn();
    const an = AN();
    if (an) {
      an.clearFx();
      an.heroAct(null);
      const introDur = an.roomEnter(room, run.enemies, {
        onBossDone: function () { if (G.combatPhase === "intro") G.combatPhase = "idle"; }
      });
      if (introDur > 0) G.combatPhase = "intro";
    }
  }

  function spawnEnemy(run, kind, lane, pos) {
    const def = ENEMY_DEFS[kind];
    if (!def) return null;
    const en = {
      id: run._eid++,
      kind: def.kind,
      name: def.name,
      hp: def.hp,
      maxHp: def.hp,
      lane: lane,
      pos: pos == null ? 0 : pos,
      elite: !!def.elite,
      boss: !!def.boss,
      stunned: false,
      burn: 0,
      poison: 0,
      intent: null,
      _cycle: 0,
      _slow: false
    };
    en.intent = pickIntent(en, run);
    run.enemies.push(en);
    return en;
  }

  function living(run) {
    return (run.enemies || []).filter(function (e) { return e.hp > 0; });
  }

  function enemiesInLane(run, lane) {
    return living(run).filter(function (e) { return e.lane === lane; })
      .sort(function (a, b) { return b.pos - a.pos; });
  }

  function frontEnemy(run, lane) {
    const list = enemiesInLane(run, lane);
    return list[0] || null;
  }

  function startPlayerTurn() {
    const run = G.run;
    const hero = run.hero;
    run.turn++;
    hero.moves = hero.movesMax;
    hero.flags.redlineUsed = false;
    hero.flags.firstMatchManaUsed = false;
    if (hasPassive(hero, "matrix_bleed") || hasPassive(hero, "wild_drip")) {
      const cell = spawnWildSafely(run);
      if (cell) log((hasPassive(hero, "matrix_bleed") ? "Matrix Bleed" : "Wild Drip") + ": a wild skull appears.");
    }
    if (hasPassive(hero, "reactor_leak")) {
      const c = Math.floor(run.rand() * Board.COLS);
      run.preview[c].type = "ember";
      log("Reactor Leak: a preview tile melts into Ember.");
    }
    G.combatPhase = "idle";
    G.cascadeWave = 0;
  }

  function spawnWildSafely(run) {
    const candidates = [];
    for (let r = 0; r < Board.ROWS; r++) {
      for (let c = 0; c < Board.COLS; c++) {
        const t = run.board[r][c];
        if (!t || t.locked || t.type === "wild") continue;
        const prev = t.type;
        t.type = "wild";
        const ok = !Board.hasAnyMatch(run.board);
        t.type = prev;
        if (ok) candidates.push([r, c]);
      }
    }
    const pool = candidates.length ? candidates : null;
    if (!pool) {
      const any = Board.randomEmptyOrAny(run.board, run.rand, true);
      if (!any) return null;
      Board.convertTile(run.board, any[0], any[1], "wild");
      return any;
    }
    const cell = pool[Math.floor(run.rand() * pool.length)];
    Board.convertTile(run.board, cell[0], cell[1], "wild");
    return cell;
  }

  // ---------- Sliding & matches ----------
  function trySlide(axis, index, dir) {
    if (G.screen !== "COMBAT" || G.combatPhase !== "idle") return false;
    const run = G.run;
    if (run.hero.moves <= 0) {
      log("No moves left — end your turn, or spend Spark.");
      beep(140, 0.06, "sawtooth", 0.03);
      return false;
    }
    const ok = axis === "row" ? Board.slideRow(run.board, index, dir) : Board.slideCol(run.board, index, dir);
    if (!ok) return false;
    run.hero.moves--;
    beep(axis === "row" ? 320 : 280, 0.05, "square", 0.03);
    G.cascadeWave = 0;
    G.comboCount = 0;
    G.flashCells = [];
    const reduced = global.FX && FX.FX.reduced;
    const dur = reduced ? 0.04 : (AN() ? 0.26 : 0.18);
    G.slideAnim = { axis: axis, index: index, dir: dir, t: 0, dur: dur };
    G.combatPhase = "sliding";
    after(dur, function () {
      G.slideAnim = null;
      beginResolve();
    });
    return true;
  }

  function beginResolve() {
    const run = G.run;
    const matches = Board.findMatches(run.board);
    if (!matches.length) {
      G.combatPhase = "idle";
      G.flashCells = [];
      G.matchGroups = [];
      return;
    }
    G.matchGroups = matches;
    G.flashCells = [];
    matches.forEach(function (m) {
      m.cells.forEach(function (cell) { G.flashCells.push({ r: cell[0], c: cell[1], type: m.type, ult: m.ultimate }); });
    });
    const anyUlt = matches.some(function (m) { return m.ultimate; });
    beep(anyUlt ? 880 : 520, 0.09, "square", 0.05);
    G.flashT = 0;
    G.comboCount = (G.comboCount || 0) + matches.length;
    const an = AN();
    if (an) {
      if (G.comboCount >= 2) an.combo(G.comboCount);
      matches.forEach(function (m) {
        if (m.ultimate) FX.triggerUlt(m.type);
        else if (!reducedFX()) {
          const mid = m.cells[Math.floor(m.cells.length / 2)];
          an.ring(boardCellX(mid[1]) + LAYOUT.tile / 2, boardCellY(mid[0]) + LAYOUT.tile / 2, 10, 40 + m.cells.length * 8,
            (SPR.TILE_COLOR && SPR.TILE_COLOR[m.type]) || PAL.yellow, 0.3, 1, 4);
        }
      });
    } else if (global.FX) {
      matches.forEach(function (m) {
        m.cells.forEach(function (cell) {
          FX.burst(
            boardCellX(cell[1]) + LAYOUT.tile / 2,
            boardCellY(cell[0]) + LAYOUT.tile / 2,
            (SPR.TILE_COLOR && SPR.TILE_COLOR[m.type]) || PAL.yellow,
            m.ultimate ? 22 : 12,
            { speed: m.ultimate ? 160 : 95 }
          );
        });
        if (m.ultimate) FX.triggerUlt(m.type);
      });
    }
    G.combatPhase = "flash";
    const wait = anyUlt && !(global.FX && FX.FX.reduced) ? (an ? 1.0 : 0.48) : (an && !reducedFX() ? 0.36 : 0.32);
    after(wait, presentEffects);
  }

  function presentEffects() {
    const run = G.run;
    G.effectQueue = G.matchGroups.map(function (m) {
      return { match: m, effect: Board.matchEffect(m) };
    });
    // Neon Rift: after a match, one adjacent tile shifts into the match color.
    if (hasPassive(run.hero, "neon_rift")) {
      G.matchGroups.forEach(function (m) {
        const adj = [];
        m.cells.forEach(function (cell) {
          Board.neighbors(cell[0], cell[1]).forEach(function (n) {
            const t = run.board[n[0]][n[1]];
            if (t && !t.locked && t.type !== m.type && t.type !== "wild") adj.push(n);
          });
        });
        if (adj.length) {
          const n = adj[Math.floor(run.rand() * adj.length)];
          Board.convertTile(run.board, n[0], n[1], m.type);
          floater("RIFT", boardCellX(n[1]) + 20, boardCellY(n[0]) + 10, PAL.cyan);
        }
      });
    }
    nextEffect();
  }

  function nextEffect() {
    if (!G.run || G.run.over) return;
    if (!G.effectQueue.length) {
      doClearAndFall();
      return;
    }
    const item = G.effectQueue.shift();
    G.currentEffect = item;
    const effect = item.effect;
    if (effect.needsTarget || effect.needsLane) {
      const auto = autoTarget(effect);
      if (auto) {
        applyEffect(effect, auto);
        nextEffect();
        return;
      }
      G.combatPhase = "targeting";
      G.targetHint = effect.needsLane
        ? "Click a LANE for " + String(effect.type).toUpperCase()
        : "Click an ENEMY for " + String(effect.type).toUpperCase();
      return;
    }
    applyEffect(effect, { all: true });
    nextEffect();
  }

  function autoTarget(effect) {
    const run = G.run;
    const life = living(run);
    if (effect.allEnemies || effect.allLanes) return { all: true };
    if (effect.needsTarget) {
      if (life.length === 0) return { none: true };
      if (life.length === 1) return { enemy: life[0], lane: life[0].lane };
      return null;
    }
    if (effect.needsLane) {
      if (life.length === 1) return { lane: life[0].lane, enemy: life[0] };
      // Prefer a lane with an enemy and room for a barrier
      return null;
    }
    return { all: true };
  }

  function onTargetPicked(target) {
    if (G.combatPhase !== "targeting" || !G.currentEffect) return;
    applyEffect(G.currentEffect.effect, target);
    G.currentEffect = null;
    G.targetHint = "";
    G.combatPhase = "resolving";
    nextEffect();
  }

  function applyEffect(effect, target) {
    const run = G.run;
    const hero = run.hero;
    let manaAmt = effect.mana || 0;
    if (hasPassive(hero, "core_charge")) manaAmt += 1;
    if (hasPassive(hero, "bone_affinity") && effect.type === "bone") manaAmt += 1;
    if (hasPassive(hero, "spark_affinity") && effect.type === "spark") manaAmt += 1;
    if (hasPassive(hero, "focus_lens") && !hero.flags.firstMatchManaUsed) {
      manaAmt += 1;
      hero.flags.firstMatchManaUsed = true;
    }
    if (effect.type && hero.mana[effect.type] != null) {
      hero.mana[effect.type] = Math.min(hero.manaMax, hero.mana[effect.type] + manaAmt);
    }
    const cascadeBonus = (G.cascadeWave > 0 && hasPassive(hero, "cascade_hum")) ? 1 : 0;
    const ultTag = effect.ultimate ? " ULTIMATE!" : "";
    const an = AN();
    const lag = an && !reducedFX() ? 0.42 : 0;
    G._visDelay = (effect.type === "bone" || effect.type === "ember" || effect.type === "jam") ? lag : 0;
    if (an) {
      const act = { bone: "attack", ember: "attack", jam: "attack", crumb: "heal", butter: "cheer", spark: "cheer" }[effect.type];
      if (act) an.heroAct(act);
    }

    if (effect.type === "bone") {
      const hits = effect.hits || 1;
      const dmg = hits * hero.atk + cascadeBonus;
      log("BONE " + effect.length + "-match:" + ultTag + " " + hits + " hit" + (hits > 1 ? "s" : "") + ".");
      dealDamage(run, effect, target, dmg, { hits: hits, poison: hasPassive(hero, "ooze"), fxType: "bone" });
      shake(effect.ultimate ? 10 : 5);
      beep(200, 0.1, "sawtooth", 0.05);
      launchProjectiles("bone", effect, target);
    } else if (effect.type === "ember") {
      let dmg = (effect.damage || 1) + cascadeBonus;
      if (hasPassive(hero, "overclock")) dmg += 1;
      if (hasPassive(hero, "redline") || hasPassive(hero, "ember_step")) {
        if (!hero.flags.redlineUsed) {
          hero.flags.redlineUsed = true;
          hero.moves += 1;
          floater("+1 MOVE", LAYOUT.panelX + 40, 120, PAL.ember);
          log("Redline: +1 move.");
        }
      }
      log("EMBER " + effect.length + "-match:" + ultTag + " " + dmg + " damage.");
      const burn = hero.flags.rustyCoilActive ? 2 : 0;
      dealDamage(run, effect, target, dmg, { burn: burn, fxType: "ember" });
      shake(effect.ultimate ? 11 : 6);
      beep(440, 0.1, "square", 0.05);
      launchProjectiles("ember", effect, target);
    } else if (effect.type === "crumb") {
      let heal = effect.kind === "full_heal" ? (hero.maxHp - hero.hp) : (effect.heal || 3);
      if (hasPassive(hero, "overclock") && effect.kind !== "full_heal") heal = Math.max(1, heal - 1);
      if (hasPassive(hero, "requiem") && effect.kind !== "full_heal") heal += 1;
      heal += cascadeBonus;
      hero.hp = Math.min(hero.maxHp, hero.hp + heal);
      if (an) {
        flyCells("crumb", function () { return { x: LAYOUT.heroX + LAYOUT.heroSize / 2, y: LAYOUT.heroY + LAYOUT.heroSize / 2 }; });
        heroFloat("+" + heal, PAL.green, lag);
      } else floater("+" + heal, LAYOUT.heroX + 200, LAYOUT.heroY + 20, PAL.green);
      log("CRUMB " + effect.length + "-match:" + ultTag + " heal " + (effect.kind === "full_heal" ? "FULL" : heal) + ".");
      beep(660, 0.1, "sine", 0.04);
      if (global.FX && !an) {
        const hx = LAYOUT.heroX + 52, hy = LAYOUT.heroY + 52;
        FX.sparkle(hx, hy, PAL.green, effect.ultimate ? 28 : 16);
        if (effect.ultimate && !an) FX.triggerUlt("crumb");
      }
      if (hasPassive(hero, "requiem") && hero.hp < hero.maxHp / 2 && !effect.ultimate) {
        const lane = (target && target.lane != null) ? target.lane : 1;
        addBarrier(run, lane, 1);
      }
      if (hasPassive(hero, "crumb_guard") && effect.length >= 5) {
        const lane = (target && target.lane != null) ? target.lane : preferredLane(run);
        addBarrier(run, lane, 1);
      }
    } else if (effect.type === "butter") {
      const n = effect.barriers || 1;
      if (effect.allLanes) {
        for (let l = 0; l < LANES; l++) addBarrier(run, l, n);
        log("BUTTER ULTIMATE: a barrier in every lane.");
      } else {
        const lane = target && target.lane != null ? target.lane : preferredLane(run);
        addBarrier(run, lane, n);
        log("BUTTER " + effect.length + "-match: +" + n + " barrier in lane " + (lane + 1) + ".");
        if (an) flyCells("butter", function () { return { x: LAYOUT.laneX[lane] + 105, y: LAYOUT.posY[2] + 96 }; });
        else if (global.FX) FX.burst(LAYOUT.laneX[lane] + 100, LAYOUT.posY[2] + 50, PAL.butter, 14, { speed: 70, kind: "sq" });
      }
      if (effect.allLanes && an) {
        for (let l = 0; l < LANES; l++) (function (l) { flyCells("butter", function () { return { x: LAYOUT.laneX[l] + 105, y: LAYOUT.posY[2] + 96 }; }, 2); })(l);
      }
      beep(300, 0.08, "triangle", 0.04);
      if (effect.allLanes && global.FX && !an) FX.triggerUlt("butter");
    } else if (effect.type === "jam") {
      log("JAM " + effect.length + "-match:" + ultTag + " fruit-sticky stun.");
      const sticky = hasPassive(hero, "sticky_jam") ? 1 : 0;
      stunTargets(run, effect, target, sticky);
      beep(500, 0.1, "triangle", 0.05);
      launchProjectiles("jam", effect, target);
      if (effect.ultimate && global.FX && !an) FX.triggerUlt("jam");
    } else if (effect.type === "spark") {
      let moves = effect.moves || 1;
      if (hasPassive(hero, "phase_step")) moves += 1;
      if (hasPassive(hero, "spark_line") && effect.length >= 5) moves += 1;
      hero.moves += moves;
      if (an) {
        flyCells("spark", function () { return { x: LAYOUT.heroX + 70, y: LAYOUT.heroY + LAYOUT.heroSize + 92 }; });
        floater("+" + moves + " MOVE", LAYOUT.boardX + 160, LAYOUT.boardY - 20, PAL.spark, { delay: lag * 0.6 });
      } else floater("+" + moves + " MOVE", LAYOUT.boardX + 160, LAYOUT.boardY - 20, PAL.spark);
      log("SPARK " + effect.length + "-match:" + ultTag + " +" + moves + " move" + (moves > 1 ? "s" : "") + ".");
      beep(760, 0.08, "square", 0.04);
      if (global.FX && !an) {
        FX.sparkle(LAYOUT.boardX + 180, LAYOUT.boardY - 10, PAL.spark, effect.ultimate ? 24 : 12);
        if (effect.ultimate) FX.triggerUlt("spark");
      }
    }
    G._visDelay = 0;
  }

  // Matched tiles peel off the board and fly at their target like thrown paper.
  function flyCells(type, targetFn, maxN) {
    const an = AN(); if (!an) return 0;
    const cells = (G.currentEffect && G.currentEffect.match && G.currentEffect.match.cells) || [];
    const n = Math.min(maxN || 3, cells.length);
    let longest = 0;
    for (let i = 0; i < n; i++) {
      const cell = cells[Math.floor(i * cells.length / Math.max(1, n))];
      const x0 = boardCellX(cell[1]) + LAYOUT.tile / 2, y0 = boardCellY(cell[0]) + LAYOUT.tile / 2;
      const tg = targetFn(i);
      longest = Math.max(longest, an.flyTile(type, x0, y0, tg.x + (i - 1) * 8, tg.y, i * 0.05, function (x, y) {
        an.tileBurst(type, x, y, 0.7);
      }));
    }
    return longest;
  }

  function launchProjectiles(type, effect, target) {
    if (!global.FX || (FX.FX && FX.FX.reduced)) return;
    const run = G.run;
    if (!run) return;
    const life = living(run);
    let targets = [];
    if (effect && effect.allEnemies) targets = life.slice();
    else if (target && target.enemy && target.enemy.hp > 0) targets = [target.enemy];
    else if (target && target.lane != null) {
      const f = frontEnemy(run, target.lane);
      if (f) targets = [f];
    }
    const cells = (G.currentEffect && G.currentEffect.match && G.currentEffect.match.cells) || [];
    if (!targets.length) return;
    if (AN()) {
      targets.forEach(function (en, ti) {
        flyCells(type, function () { return { x: enemyCX(en), y: enemyCY(en) }; }, targets.length > 1 ? 2 : 3);
      });
      return;
    }
    targets.forEach(function (en, i) {
      const cell = cells.length ? cells[i % cells.length] : null;
      const x0 = cell ? boardCellX(cell[1]) + LAYOUT.tile / 2 : LAYOUT.boardX + 200;
      const y0 = cell ? boardCellY(cell[0]) + LAYOUT.tile / 2 : LAYOUT.boardY;
      FX.projectile(type, x0, y0, enemyCX(en), enemyCY(en));
    });
  }

  function preferredLane(run) {
    for (let l = 0; l < LANES; l++) if (frontEnemy(run, l)) return l;
    return 1;
  }

  function addBarrier(run, lane, n) {
    const max = 3;
    const before = run.lanes[lane].barriers;
    run.lanes[lane].barriers = Math.min(max, before + n);
    const gained = run.lanes[lane].barriers - before;
    if (gained > 0) floater("+" + gained + " BARRIER", LAYOUT.laneX[lane] + 60, LAYOUT.posY[2] + 50, PAL.butter);
  }

  function dealDamage(run, effect, target, dmg, opts) {
    opts = opts || {};
    const life = living(run);
    let targets = [];
    if (effect.allEnemies) targets = life.slice();
    else if (target && target.enemy && target.enemy.hp > 0) targets = [target.enemy];
    else if (target && target.lane != null) {
      const f = frontEnemy(run, target.lane);
      if (f) targets = [f];
    }
    targets.forEach(function (en) {
      hitEnemy(run, en, dmg, opts);
    });
  }

  function hitEnemy(run, en, dmg, opts) {
    opts = opts || {};
    if (!en || en.hp <= 0 || dmg <= 0) return;
    en.hp -= dmg;
    if (opts.poison) en.poison = Math.min(3, (en.poison || 0) + 1);
    if (opts.burn) en.burn = Math.max(en.burn || 0, opts.burn);
    const an = AN();
    if (an) {
      const lag = G._visDelay || 0;
      const kill = en.hp <= 0;
      const b = enemyBox(en);
      const side = b.feetX > LAYOUT.laneX[1] + 105 ? 1 : -1;
      vis(lag, function () {
        en.hit = 0.22;
        an.enemyHurt(en, dmg, { fxType: opts.fxType, kill: kill });
        floater("-" + dmg, b.feetX + side * b.w * 0.3, b.y + b.h * 0.3, PAL.yellow, { side: side });
      });
      if (kill) {
        en.hp = 0;
        en._deathDelay = lag + 0.14;
        en.deathT = 0;
        floater("OUT", b.feetX, b.y + 8, PAL.chrome, { delay: lag + 0.2 });
        log(en.name + " is offline.");
        beep(140, 0.16, "sawtooth", 0.05);
      }
      return;
    }
    en.hit = 0.22;
    floater("-" + dmg, enemyX(en) + 40, enemyY(en) + 10, PAL.yellow);
    if (global.FX) {
      FX.burst(enemyCX(en), enemyCY(en),
               PAL.yellow, 10, { speed: 110, kind: "sq" });
    }
    if (en.hp <= 0) {
      en.hp = 0;
      en.deathT = 0.001;
      floater("OUT", enemyX(en) + 40, enemyY(en), PAL.chrome);
      log(en.name + " is offline.");
      beep(140, 0.16, "sawtooth", 0.05);
      if (global.FX) FX.burst(enemyX(en) + 36, enemyY(en) + 36, PAL.chromeHi, 18, { speed: 140 });
    }
  }

  function stunTargets(run, effect, target, bonusDmg) {
    const life = living(run);
    let targets = [];
    if (effect.allEnemies) targets = life.slice();
    else if (target && target.enemy) targets = [target.enemy];
    else if (target && target.lane != null) targets = enemiesInLane(run, target.lane);
    targets.forEach(function (en) {
      if (en.hp <= 0) return;
      en.stunned = true;
      floater("STUN", enemyX(en) + 36, enemyY(en), PAL.jam, { delay: G._visDelay || 0 });
      if (bonusDmg) hitEnemy(run, en, bonusDmg, {});
    });
  }

  function doClearAndFall() {
    const run = G.run;
    const cells = [];
    const seen = new Set();
    (G.matchGroups || []).forEach(function (m) {
      m.cells.forEach(function (c) {
        const k = c[0] + "," + c[1];
        if (!seen.has(k)) { seen.add(k); cells.push(c); }
      });
    });
    const before = {};
    for (let r = 0; r < Board.ROWS; r++)
      for (let c = 0; c < Board.COLS; c++)
        if (run.board[r][c]) before[run.board[r][c].id] = { r: r, c: c };
    const an = AN();
    if (an && !reducedFX()) {
      cells.forEach(function (c) {
        const t = run.board[c[0]] && run.board[c[0]][c[1]];
        if (t) an.tileBurst(t.type, boardCellX(c[1]) + LAYOUT.tile / 2, boardCellY(c[0]) + LAYOUT.tile / 2, 0.45);
      });
    }
    Board.clearCells(run.board, cells);
    Board.applyGravityAndRefill(run.board, run.preview, run.rand, run.weights);
    G.flashCells = [];
    G.matchGroups = [];
    const items = [];
    for (let r = 0; r < Board.ROWS; r++) {
      for (let c = 0; c < Board.COLS; c++) {
        const tile = run.board[r][c];
        if (!tile) continue;
        if (before[tile.id]) {
          if (before[tile.id].r !== r || before[tile.id].c !== c)
            items.push({ tile: tile, fr: before[tile.id].r, fc: before[tile.id].c, tr: r, tc: c });
        } else {
          items.push({ tile: tile, fr: -1, fc: c, tr: r, tc: c, isNew: true });
        }
      }
    }
    const reduced = global.FX && FX.FX.reduced;
    const dur = reduced ? 0.06 : (an ? 0.44 : 0.24);
    G.fallAnim = { t: 0, dur: dur, items: items };
    G.flashT = null;
    G.combatPhase = "falling";
    after(dur, function () {
      G.fallAnim = null;
      G.cascadeWave += 1;
      const more = Board.findMatches(run.board);
      if (more.length) {
        log("Cascade!");
        beginResolve();
      } else {
        G.cascadeWave = 0;
        G.combatPhase = "idle";
        checkRoomClear();
      }
    });
  }

  function checkRoomClear() {
    const run = G.run;
    if (!run || run.over) return false;
    if (living(run).length > 0) return false;
    const room = run.rooms[run.roomIndex];
    log(room.name + " is quiet.");
    G.combatPhase = "cleared";
    const an = AN();
    let wait = 0.55;
    if (an) {
      (run.enemies || []).forEach(function (en) {
        if (en.hp > 0) return;
        const left = Math.max(0, en._deathDelay || 0) + an.deathDur(en) - (en.deathT || 0);
        wait = Math.max(wait, left + 0.3);
      });
      an.heroAct(room.boss ? "victory" : "cheer");
      if (!room.boss) an.later(Math.max(0, wait - 1.2), function () { an.heroAct("victory"); });
    }
    after(wait, function () {
      if (room.boss) {
        run.won = true;
        G.screen = "VICTORY"; try{window.__ttHS&&window.__ttHS(((G.run&&G.run.roomIndex)||0)+1)}catch(e){}
        beep(660, 0.2, "square", 0.06);
      } else {
        offerLoot();
      }
    });
    return true;
  }

  // ---------- Enemy turn ----------
  function endPlayerTurn() {
    if (G.screen !== "COMBAT") return;
    if (G.combatPhase !== "idle") return;
    G.combatPhase = "enemy";
    after(0.25, function () { runEnemyTurn(); });
  }

  function runEnemyTurn() {
    const run = G.run;
    const order = living(run).slice().sort(function (a, b) {
      return b.pos - a.pos || a.lane - b.lane;
    });
    function step(i) {
      if (run.over || run.hero.hp <= 0) return;
      if (i >= order.length) {
        if (checkRoomClear()) return;
        if (run.hero.hp <= 0) return;
        startPlayerTurn();
        return;
      }
      const en = order[i];
      if (en.hp <= 0) { step(i + 1); return; }
      const an = AN();
      if (!an) {
        performEnemy(en, run);
        if (run.over) return;   // keep the death-screen timer hitHero just set
        after(0.42, function () { step(i + 1); });
        return;
      }
      // anticipation -> action -> follow-through, one paper puppet at a time
      const intent = en.intent || { type: "rest" };
      const stunned = !!en.stunned;
      const lead = stunned ? 0 : an.enemyWindup(en, intent);
      seq(lead, function () {
        if (run.over) return;
        if (en.hp <= 0) { step(i + 1); return; }
        performEnemy(en, run);
        if (run.over) return;
        let rec;
        if (en.hp <= 0) rec = Math.max(0.4, an.deathDur(en) * 0.6);
        else if (stunned) rec = 0.36;
        else rec = Math.max(0.3, an.enemyStrike(en, intent) * 0.85);
        after(rec, function () { step(i + 1); });
      });
    }
    step(0);
  }

  function pickIntent(en, run) {
    const k = en.kind;
    if (k === "crust_gremlin") {
      return en.pos < 2 ? { type: "move" } : { type: "attack", damage: 2 };
    }
    if (k === "butter_slime") {
      if (en._slow) { en._slow = false; return { type: "charge" }; }
      en._slow = true;
      if (en.pos < 2) return { type: "move" };
      return { type: "grease", damage: 2 };
    }
    if (k === "fork_ghoul") {
      if (en.pos === 0) return { type: "move" };
      return { type: "stab", damage: 3 };
    }
    if (k === "burnt_bagel_bat") {
      if (en.intent && en.intent.type === "swoop") return { type: "rest" };
      return { type: "swoop", damage: 2 };
    }
    if (k === "cord_snake") {
      if (en.pos < 2) return { type: "slither" };
      return { type: "shock", damage: 2 };
    }
    if (k === "chrome_screamer") {
      const c = (en._cycle || 0) % 3;
      en._cycle = (en._cycle || 0) + 1;
      if (c === 0 && en.pos < 2) return { type: "move" };
      if (c === 1) return { type: "attack", damage: 3 };
      return { type: "scream", damage: en.pos >= 2 ? 2 : 0 };
    }
    if (k === "hive_skull") {
      const c = (en._cycle || 0) % 4;
      en._cycle = (en._cycle || 0) + 1;
      if (c === 0) return { type: "slam", damage: 4 };
      if (c === 1) return { type: "summon" };
      if (c === 2) return { type: "glitch" };
      return { type: "slam", damage: 2, allLanes: true };
    }
    return { type: "attack", damage: 2 };
  }

  function tryAdvance(en, run, steps) {
    for (let i = 0; i < (steps || 1); i++) {
      if (en.pos >= 2) return;
      const occ = run.enemies.some(function (o) {
        return o !== en && o.hp > 0 && o.lane === en.lane && o.pos === en.pos + 1;
      });
      if (occ) return;
      en.pos++;
      floater(">", enemyX(en) + 40, enemyY(en) + 40, PAL.cyan);
    }
  }

  function performEnemy(en, run) {
    if (en.burn) {
      hitEnemy(run, en, en.burn, {});
      floater("BURN", enemyX(en) + 36, enemyY(en) - 8, PAL.ember);
      en.burn = 0;
      if (en.hp <= 0) return;
    }
    if (en.poison) {
      hitEnemy(run, en, en.poison, {});
      floater("OOZE", enemyX(en) + 36, enemyY(en) - 8, PAL.poison);
      if (en.hp <= 0) return;
    }
    if (en.stunned) {
      log(en.name + " is jammed and skips a beat.");
      floater("SKIP", enemyX(en) + 36, enemyY(en), PAL.jam);
      en.stunned = false;
      en.intent = pickIntent(en, run);
      return;
    }
    const i = en.intent || { type: "rest" };
    if (i.damage || i.type === "summon" || i.type === "glitch" || i.type === "scream") en.atk = 0.45;
    if (i.type === "move") {
      tryAdvance(en, run, 1);
      log(en.name + " crawls closer.");
    } else if (i.type === "slither") {
      tryAdvance(en, run, 2);
      log(en.name + " slithers down the lane.");
    } else if (i.type === "attack" || i.type === "slam") {
      if (i.allLanes) {
        log(en.name + " slams every lane!");
        for (let l = 0; l < LANES; l++) hitHero(run, i.damage, l);
      } else {
        log(en.name + " strikes for " + i.damage + ".");
        hitHero(run, i.damage, en.lane);
      }
    } else if (i.type === "grease") {
      log(en.name + " sloshes a butter-slick strike.");
      hitHero(run, i.damage, en.lane);
    } else if (i.type === "stab") {
      log(en.name + " reaches in with a fork.");
      hitHero(run, i.damage, en.lane);
    } else if (i.type === "swoop") {
      const lane = (en.lane + 1 + (run.rand() < 0.5 ? 0 : 1)) % 3;
      const occ = run.enemies.some(function (o) {
        return o !== en && o.hp > 0 && o.lane === lane && o.pos === en.pos;
      });
      if (!occ) en.lane = lane;
      log(en.name + " swoops into lane " + (en.lane + 1) + ".");
      hitHero(run, i.damage, en.lane);
    } else if (i.type === "shock") {
      log(en.name + " shocks you and scrambles a column.");
      hitHero(run, i.damage, en.lane);
      const sc = Math.floor(run.rand() * Board.COLS), sd = run.rand() < 0.5 ? -1 : 1;
      Board.slideCol(run.board, sc, sd);
      if (AN() && !G.slideAnim) G.slideAnim = { axis: "col", index: sc, dir: sd, t: 0, dur: reducedFX() ? 0.05 : 0.32, auto: true };
    } else if (i.type === "scream") {
      if (i.damage) hitHero(run, i.damage, en.lane);
      const rr = Math.floor(run.rand() * Board.ROWS);
      Board.rerollRow(run.board, rr, run.rand, run.weights);
      const rowCells = []; for (let c = 0; c < Board.COLS; c++) rowCells.push([rr, c]);
      flipCells(rowCells, 0.04);
      log(en.name + " screams. A row dissolves into static.");
      shake(7);
    } else if (i.type === "summon") {
      let free = null;
      for (let l = 0; l < LANES; l++) {
        const occ = run.enemies.some(function (o) { return o.hp > 0 && o.lane === l && o.pos === 0; });
        if (!occ) { free = l; break; }
      }
      if (free != null) {
        const kid = spawnEnemy(run, "crust_gremlin", free, 0);
        if (kid && AN()) ANIM.enemySpawn(kid, 0.25, false);
        log("Hive Skull hatches a Crust Gremlin!");
      } else {
        hitHero(run, 2, en.lane);
      }
    } else if (i.type === "glitch") {
      for (let n = 0; n < 2; n++) {
        const cell = Board.randomEmptyOrAny(run.board, run.rand, true);
        if (cell) { Board.convertTile(run.board, cell[0], cell[1], Board.pickType(run.rand, run.weights)); flipCells([cell], 0); }
      }
      log("Hive Skull glitches the board.");
    } else if (i.type === "charge" || i.type === "rest") {
      log(en.name + " gathers itself.");
    }
    en.intent = pickIntent(en, run);
  }

  function hitHero(run, dmg, lane) {
    if (dmg <= 0) return;
    if (run.lanes[lane] && run.lanes[lane].barriers > 0) {
      run.lanes[lane].barriers--;
      floater("BLOCK", LAYOUT.laneX[lane] + 70, LAYOUT.posY[2] + 56, PAL.butter);
      if (AN()) {
        ANIM.debris("butter", LAYOUT.laneX[lane] + 105, LAYOUT.posY[2] + 96, 8, { speed: 220, size: 16, floor: LAYOUT.posY[2] + 104 });
        ANIM.ring(LAYOUT.laneX[lane] + 105, LAYOUT.posY[2] + 96, 10, 70, "#f2d75a", 0.3, 0.5, 5);
      }
      log("A butter barrier eats the hit.");
      beep(240, 0.07, "triangle", 0.04);
      return;
    }
    if (run.hero.flags.ovenMittArmed) {
      run.hero.flags.ovenMittArmed = false;
      if (AN()) { ANIM.heroAct("block"); heroFloat("MITT", PAL.yellow, 0.1); }
      else floater("MITT", LAYOUT.heroX + 200, LAYOUT.heroY + 20, PAL.yellow);
      log("The Oven Mitt takes the heat.");
      beep(400, 0.08, "sine", 0.04);
      return;
    }
    run.hero.hp -= dmg;
    const an = AN();
    if (an) {
      vis(reducedFX() ? 0 : 0.12, function () {
        if (!run.over) an.heroAct("hurt");
        an.kick(-6, 2); an.hitstop(0.05);
        an.debris("card", LAYOUT.heroX + LAYOUT.heroSize / 2, LAYOUT.heroY + 40, 7, { speed: 240, size: 14, floor: LAYOUT.heroY + LAYOUT.heroSize + 16 });
        an.debris("fastener", LAYOUT.heroX + LAYOUT.heroSize / 2, LAYOUT.heroY + 30, 1, { speed: 200, size: 14, floor: LAYOUT.heroY + LAYOUT.heroSize + 16 });
      });
      heroFloat("-" + dmg, PAL.red, reducedFX() ? 0 : 0.12);
    } else floater("-" + dmg, LAYOUT.heroX + 200, LAYOUT.heroY + 20, PAL.red);
    shake(8);
    beep(110, 0.14, "sawtooth", 0.06);
    if (run.hero.hp <= 0) {
      const toast = run.hero.items.find(function (it) { return it.id === "golden_toast" && it.charges > 0; });
      if (toast) {
        toast.charges = 0;
        run.hero.items = run.hero.items.filter(function (it) { return !(it.id === "golden_toast" && it.charges <= 0); });
        run.hero.hp = Math.ceil(run.hero.maxHp / 2);
        if (an) { heroFloat("TOAST!", PAL.yellow, 0.3); an.later(0.3, function () { an.heroAct("victory", 0.8); }); }
        else floater("TOAST!", LAYOUT.heroX + 200, LAYOUT.heroY + 20 - 20, PAL.yellow);
        log("Golden Toast pops you back into the broadcast.");
        beep(700, 0.2, "square", 0.06);
      } else {
        run.hero.hp = 0;
        run.over = true;
        G.combatPhase = "dead";
        if (an) an.later(0.14, function () { an.heroAct("fall"); });
        after(an ? 1.3 : 0.7, function () { G.screen = "DEATH"; try{window.__ttHS&&window.__ttHS(((G.run&&G.run.roomIndex)||0)+1)}catch(e){} });
      }
    }
  }

  // ---------- Spells & items ----------
  function canAfford(hero, cost) {
    if (!cost) return true;
    for (const k in cost) if ((hero.mana[k] || 0) < cost[k]) return false;
    return true;
  }
  function payCost(hero, cost) {
    for (const k in cost) hero.mana[k] -= cost[k];
  }

  function castSpell(spell) {
    if (G.screen !== "COMBAT" || (G.combatPhase !== "idle" && G.combatPhase !== "targeting")) return;
    if (G.combatPhase === "targeting") return;
    const run = G.run;
    if (!canAfford(run.hero, spell.cost)) { log("Not enough mana for " + spell.name + "."); return; }
    const id = spell.id;
    if (id === "grave_shuffle") {
      payCost(run.hero, spell.cost);
      Board.shuffleBoard(run.board, run.rand);
      run.hero.hp = Math.min(run.hero.maxHp, run.hero.hp + 2);
      log("Grave Shuffle: the board is rewritten. +2 HP.");
      if (AN()) {
        ANIM.heroAct("cast");
        heroFloat("+2", PAL.green, 0);
        const all = []; for (let r = 0; r < Board.ROWS; r++) for (let c = 0; c < Board.COLS; c++) all.push([r, c]);
        flipCells(all, 0.006);
      } else floater("+2", LAYOUT.heroX + 200, LAYOUT.heroY + 20, PAL.green);
      G.combatPhase = "resolving";
      G.cascadeWave = 0;
      after(0.2, beginResolve);
      return;
    }
    // Targeted spells
    G.combatPhase = "targeting";
    G.currentEffect = { spell: spell, effect: null };
    G.targetHint = id === "flash_toast" || id === "ice_shard"
      ? "Click a LANE for " + spell.name
      : "Click an ENEMY for " + spell.name;
    G._spellCast = spell;
  }

  function finishSpell(spell, target) {
    const run = G.run;
    if (!canAfford(run.hero, spell.cost)) { G.combatPhase = "idle"; return; }
    payCost(run.hero, spell.cost);
    const id = spell.id;
    const an = AN();
    if (an) {
      an.heroAct("cast");
      const hx = LAYOUT.heroX + LAYOUT.heroSize / 2, hy = LAYOUT.heroY + 30;
      const tgts = id === "bone_rattle" ? living(run) : enemiesInLane(run, target.lane != null ? target.lane : (target.enemy ? target.enemy.lane : 1));
      const kind = id === "flash_toast" ? "ember" : id === "ice_shard" ? "spark" : "bone";
      tgts.slice(0, 4).forEach(function (en, i) {
        an.flyTile(kind, hx, hy, enemyCX(en), enemyCY(en), 0.18 + i * 0.06, function (x, y) {
          an.tileBurst(kind, x, y, 0.8);
          if (id === "ice_shard") an.debris("ice", x, y, 8, { speed: 220, size: 14 });
        }, { dur: 0.32, size: 40 });
      });
      G._visDelay = reducedFX() ? 0 : 0.5;
    }
    if (id === "flash_toast") {
      const lane = target.lane;
      enemiesInLane(run, lane).forEach(function (en) {
        hitEnemy(run, en, 4, {});
        en.intent = pickIntent(en, run);
      });
      log("Flash Toast scorches lane " + (lane + 1) + ".");
      shake(6);
    } else if (id === "bone_rattle") {
      const main = target.enemy || frontEnemy(run, target.lane);
      living(run).forEach(function (en) {
        const hits = (main && en.id === main.id) ? 3 : 1;
        hitEnemy(run, en, hits * run.hero.atk, { poison: hasPassive(run.hero, "ooze") });
      });
      log("Bone Rattle shakes every skull.");
      shake(6);
    } else if (id === "ice_shard") {
      enemiesInLane(run, target.lane).forEach(function (en) {
        en.stunned = true;
        floater("FROST", enemyX(en) + 36, enemyY(en), PAL.ice || PAL.cyan);
      });
      log("Ice Shard freezes lane " + (target.lane + 1) + ".");
    }
    G._visDelay = 0;
    G._spellCast = null;
    G.targetHint = "";
    G.combatPhase = "idle";
    checkRoomClear();
  }

  function useItem(item) {
    if (G.screen !== "COMBAT" || G.combatPhase !== "idle") return;
    if (!item || item.charges <= 0) return;
    const run = G.run;
    if (item.id === "oven_mitt") {
      item.charges--;
      run.hero.flags.ovenMittArmed = true;
      log("Oven Mitt is on. The next hit is yours to ignore.");
    } else if (item.id === "rusty_coil") {
      item.charges--;
      run.hero.flags.rustyCoilActive = true;
      log("Rusty Coil smolders. Ember matches will Burn.");
    } else if (item.id === "popup_spring") {
      G.combatPhase = "targeting";
      G._itemUse = item;
      G.targetHint = "Click a ROW to reroll it.";
      return;
    } else if (item.id === "bread_tie") {
      G.combatPhase = "targeting";
      G._itemUse = item;
      G.targetHint = "Click a TILE to lock it.";
      return;
    } else if (item.id === "golden_toast") {
      log("Golden Toast waits. It will pop on its own if you fall.");
      return;
    }
    pruneItems(run);
  }

  function finishItem(item, target) {
    const run = G.run;
    if (item.id === "popup_spring" && target && target.row != null) {
      item.charges--;
      Board.rerollRow(run.board, target.row, run.rand, run.weights);
      const rc = []; for (let c = 0; c < Board.COLS; c++) rc.push([target.row, c]);
      flipCells(rc, 0.04);
      log("Pop-Up Spring ricochets row " + (target.row + 1) + ".");
      pruneItems(run);
      G._itemUse = null;
      G.targetHint = "";
      G.combatPhase = "resolving";
      after(0.15, beginResolve);
      return;
    }
    if (item.id === "bread_tie" && target && target.row != null && target.col != null) {
      if (Board.lockTile(run.board, target.row, target.col)) {
        item.charges--;
        log("Bread Tie locks a tile in place.");
      }
      pruneItems(run);
    }
    G._itemUse = null;
    G.targetHint = "";
    G.combatPhase = "idle";
  }

  function pruneItems(run) {
    run.hero.items = run.hero.items.filter(function (it) {
      return it.id === "golden_toast" || it.charges > 0;
    });
  }

  // ---------- Loot ----------
  function offerLoot() {
    const run = G.run;
    const map = G.pack.traitMap;
    const pool = LOOT_POOL.slice();
    // shuffle
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(run.rand() * (i + 1));
      const t = pool[i]; pool[i] = pool[j]; pool[j] = t;
    }
    const picks = [];
    for (let i = 0; i < pool.length && picks.length < 3; i++) {
      const id = pool[i];
      if (map.spells[id]) picks.push({ kind: "spell", def: map.spells[id] });
      else if (map.items[id]) picks.push({ kind: "item", def: map.items[id] });
    }
    G.loot = picks;
    if (AN()) ANIM.pageFlipFrom(G.scene);
    G.screen = "LOOT";
    G.combatPhase = "loot";
  }

  function pickLoot(i) {
    const run = G.run;
    const offer = G.loot && G.loot[i];
    if (!offer) return;
    if (offer.kind === "item") {
      const existing = run.hero.items.find(function (it) { return it.id === offer.def.id; });
      if (existing) existing.charges += offer.def.charges || 1;
      else run.hero.items.push({ id: offer.def.id, name: offer.def.name, charges: offer.def.charges || 1, desc: offer.def.desc });
      log("Picked up " + offer.def.name + ".");
    } else {
      const existing = run.hero.spells.find(function (s) { return s.id === offer.def.id; });
      if (existing) {
        // perk: cheaper spell, still not a power spike — reduce one cost by 1 (min 1)
        const keys = Object.keys(existing.cost || {});
        if (keys.length) existing.cost[keys[0]] = Math.max(1, existing.cost[keys[0]] - 1);
        log(offer.def.name + " resonates. It costs a little less.");
      } else {
        run.hero.spells.push({ id: offer.def.id, name: offer.def.name, cost: JSON.parse(JSON.stringify(offer.def.cost)), desc: offer.def.desc });
        log("Learned " + offer.def.name + ".");
      }
    }
    G.loot = null;
    startTransition("WALKING INTO THE BROADCAST...", function () {
      enterRoom(run.roomIndex + 1, true);
    });
  }

  function startTransition(caption, next) {
    G.screen = "TRANSITION";
    G.transition = { t: 0, caption: caption, next: next };
    beep(90, 0.3, "sawtooth", 0.04);
  }

  // geometry helpers used by combat floaters (need to exist before render section)
  function boardCellX(c) { return LAYOUT.boardX + c * LAYOUT.cell; }
  function boardCellY(r) { return LAYOUT.boardY + r * LAYOUT.cell; }
  function previewY() { return LAYOUT.boardY - LAYOUT.cell - LAYOUT.previewGap; }
  function enemyX(en) { return LAYOUT.laneX[en.lane] + 50; }
  function enemyY(en) { return LAYOUT.posY[en.pos]; }
  function enemyBox(en) {
    const ex = enemyX(en), ey = enemyY(en);
    if (global.CUTOUT && CUTOUT.enemyBounds) return CUTOUT.enemyBounds(en.kind, ex, ey, LAYOUT.enemySize);
    return { x: ex, y: ey, w: LAYOUT.enemySize, h: LAYOUT.enemySize, feetX: ex + LAYOUT.enemySize / 2, feetY: ey + LAYOUT.enemySize };
  }
  function enemyCX(en) { const b = enemyBox(en); return b.x + b.w / 2; }
  function enemyCY(en) { const b = enemyBox(en); return b.y + b.h * 0.55; }

  // Input binding is in part 2, along with draw. Expose mid-state for the rest of the file.
  global.__GAME_LOGIC = {
    G: G, W: W, H: H, LANES: LANES, LAYOUT: LAYOUT, PAL: PAL, FLOOR1: FLOOR1, ENEMY_DEFS: ENEMY_DEFS,
    hasPassive: hasPassive, log: log, floater: floater, shake: shake, after: after, beep: beep,
    boot: boot, startRun: startRun, enterRoom: enterRoom, trySlide: trySlide, endPlayerTurn: endPlayerTurn,
    onTargetPicked: onTargetPicked, castSpell: castSpell, finishSpell: finishSpell,
    useItem: useItem, finishItem: finishItem, pickLoot: pickLoot, startTransition: startTransition,
    living: living, enemiesInLane: enemiesInLane, frontEnemy: frontEnemy,
    boardCellX: boardCellX, boardCellY: boardCellY, previewY: previewY, enemyX: enemyX, enemyY: enemyY,
    canAfford: canAfford, preferredLane: preferredLane
  };

  // ---------- Input ----------
  function canvasPos(ev) {
    const r = G.canvas.getBoundingClientRect();
    const sx = G.canvas.width / r.width;
    const sy = G.canvas.height / r.height;
    return { x: (ev.clientX - r.left) * sx, y: (ev.clientY - r.top) * sy };
  }

  // ---------- Audio unlock (mobile browsers start audio suspended) ----------
  function unlockAudio() {
    try {
      if (!G.audio.ctx) G.audio.ctx = new (window.AudioContext || window.webkitAudioContext)();
      const ac = G.audio.ctx;
      if (ac.state === "suspended" && ac.resume) ac.resume();
      if (!G.audio.unlocked) {
        // a silent one-sample blip finishes the unlock on iOS
        const b = ac.createBuffer(1, 1, 22050);
        const src = ac.createBufferSource();
        src.buffer = b; src.connect(ac.destination);
        if (src.start) src.start(0);
        G.audio.unlocked = true;
      }
    } catch (e) { /* audio optional */ }
  }

  function cancelTargeting() {
    if (G.combatPhase !== "targeting") return;
    G._itemUse = null; G._spellCast = null; G.currentEffect = null;
    G.targetHint = ""; G.combatPhase = "idle";
  }

  // ---------- Board gestures: drag a line, or tap-tap ----------
  function cellAt(x, y) {
    for (let r = 0; r < Board.ROWS; r++) {
      const ty = boardCellY(r);
      if (y < ty - 2 || y > ty + LAYOUT.cell - 2) continue;
      for (let c = 0; c < Board.COLS; c++) {
        const tx = boardCellX(c);
        if (x >= tx - 2 && x <= tx + LAYOUT.cell - 2) return { r: r, c: c };
      }
    }
    return null;
  }
  function boardReady() {
    return G.screen === "COMBAT" && G.combatPhase === "idle" && G.run && !G.slideAnim;
  }
  function tapTile(cell) {
    const sel = G.tapSel;
    if (!sel) { G.tapSel = { r: cell.r, c: cell.c, t: G.time }; beep(420, 0.03, "square", 0.02); return; }
    if (sel.r === cell.r && sel.c === cell.c) { G.tapSel = null; return; }
    if (sel.r === cell.r) { G.tapSel = null; trySlide("row", cell.r, cell.c > sel.c ? 1 : -1); return; }
    if (sel.c === cell.c) { G.tapSel = null; trySlide("col", cell.c, cell.r > sel.r ? 1 : -1); return; }
    G.tapSel = { r: cell.r, c: cell.c, t: G.time };
    beep(420, 0.03, "square", 0.02);
  }
  function commitDrag(d) {
    const off = d.off || 0;
    G.drag = null;
    if (!d.axis || Math.abs(off) < LAYOUT.cell * 0.33) return false;
    const dir = off > 0 ? 1 : -1;
    const ok = trySlide(d.axis, d.axis === "row" ? d.cell.r : d.cell.c, dir);
    if (ok && G.slideAnim) {
      // pick the slide up where the finger left it so the tiles don't jump back
      const frac = Math.min(0.85, Math.abs(off) / LAYOUT.cell);
      const a = G.slideAnim;
      const skip = a.dur * frac * 0.6;
      a.t = skip;
      if (G.pause > skip) G.pause -= skip;
    }
    return ok;
  }

  function bindInput(canvas) {
    const touchUI = !!(global.TOUCH && TOUCH.active());
    const P = {};   // active pointers
    const LONG_MS = 450;
    function scenePoint(ev) {
      if (touchUI) return TOUCH.mapPoint(ev.clientX, ev.clientY);
      const p = canvasPos(ev);
      return { space: "scene", x: p.x, y: p.y, region: null };
    }
    function setMouse(m) {
      if (m && m.space === "scene") { G.mouse.x = m.x; G.mouse.y = m.y; }
      else { G.mouse.x = -9999; G.mouse.y = -9999; }
    }
    function runHud(h, how) {
      if (h && h.fn) h.fn(h.meta, how);
    }
    canvas.addEventListener("pointerdown", function (ev) {
      ev.preventDefault();
      unlockAudio();
      if (touchUI && TOUCH.helpOpen()) return;
      try { canvas.setPointerCapture(ev.pointerId); } catch (e) {}
      const m = scenePoint(ev);
      const isMouse = ev.pointerType === "mouse";
      if (isMouse && ev.button !== 0) return;
      setMouse(m);
      G.mouse.down = true;
      const st = { id: ev.pointerId, type: ev.pointerType, m0: m, x0: ev.clientX, y0: ev.clientY, t0: performance.now(), moved: false, long: false, drag: null };
      P[ev.pointerId] = st;
      // board drag/tap (all pointer types)
      if (m.space === "scene" && boardReady()) {
        const cell = cellAt(m.x, m.y);
        if (cell) { st.drag = { cell: cell, axis: null, off: 0, sx: m.x, sy: m.y }; return; }
      }
      if (m.space === "hud") {
        const h = m.hit;
        if (h.meta && h.meta.kind) {
          st.longTimer = setTimeout(function () { st.long = true; runHud(h, "long"); }, LONG_MS);
        }
        return;   // HUD buttons fire on release
      }
      if (isMouse) {
        // desktop: click fires on press, exactly as before
        st.done = true;
        if (m.space === "scene") onClick(m.x, m.y);
      }
    });
    canvas.addEventListener("pointermove", function (ev) {
      const st = P[ev.pointerId];
      if (st) ev.preventDefault();
      const m = scenePoint(ev);
      if (!st) { if (ev.pointerType === "mouse") setMouse(m); return; }
      const dx = ev.clientX - st.x0, dy = ev.clientY - st.y0;
      if (!st.moved && Math.hypot(dx, dy) > 10) {
        st.moved = true;
        if (st.longTimer) { clearTimeout(st.longTimer); st.longTimer = null; }
      }
      if (st.drag) {
        const d = st.drag;
        const k = touchUI ? (st.m0.region ? st.m0.region.s : 1) : (canvas.getBoundingClientRect().width / W);
        const ddx = dx / k, ddy = dy / k;    // scene px
        if (!d.axis && st.moved && boardReady()) {
          d.axis = Math.abs(ddx) >= Math.abs(ddy) ? "row" : "col";
          G.tapSel = null;
        }
        if (d.axis) {
          if (!boardReady() || G.run.hero.moves <= 0) { d.off = 0; G.drag = null; return; }
          const raw = d.axis === "row" ? ddx : ddy;
          // follows the finger, then stiffens past most of a cell (one slide per drag)
          const lim = LAYOUT.cell * 0.8, ab = Math.abs(raw);
          d.off = Math.sign(raw) * (ab <= lim * 0.75 ? ab : lim * 0.75 + (lim * 0.25) * (1 - Math.exp(-(ab - lim * 0.75) / (lim * 0.5))));
          G.drag = { axis: d.axis, index: d.axis === "row" ? d.cell.r : d.cell.c, off: d.off };
        }
        return;
      }
      if (ev.pointerType !== "touch" || m.space === "scene") setMouse(m);
    });
    function endPointer(ev, cancelled) {
      const st = P[ev.pointerId];
      delete P[ev.pointerId];
      G.mouse.down = false;
      if (!st) return;
      ev.preventDefault();
      if (st.longTimer) { clearTimeout(st.longTimer); st.longTimer = null; }
      const m = st.m0;
      if (st.drag) {
        if (cancelled) { G.drag = null; return; }
        if (st.drag.axis) {
          if (G.run && G.run.hero.moves <= 0 && Math.abs(st.drag.off) > 0) log("No moves left — end your turn, or spend Spark.");
          commitDrag(st.drag);
        } else if (!st.moved && boardReady()) {
          if (G.run.hero.moves > 0) tapTile(st.drag.cell);
          else { log("No moves left — end your turn, or spend Spark."); beep(140, 0.06, "sawtooth", 0.03); }
        }
        G.drag = null;
        if (st.type === "touch") setMouse(null);
        return;
      }
      if (cancelled || st.done) { if (st.type === "touch") setMouse(null); return; }
      if (st.long) { if (st.type === "touch") setMouse(null); return; }
      // a tap: allow a little wobble, and require the release to land on the same target
      const end = scenePoint(ev);
      if (!st.moved || Math.hypot(ev.clientX - st.x0, ev.clientY - st.y0) < 24) {
        if (m.space === "hud") {
          if (end.space === "hud" && end.hit.id === m.hit.id) { runHud(end.hit, "tap"); }
        } else if (m.space === "scene") {
          if (G.screen === "TITLE") onClick(640, 360);
          else onClick(m.x, m.y);
        } else if (G.screen === "TITLE") {
          onClick(640, 360);
        }
      }
      if (st.type === "touch") setMouse(null);
    }
    canvas.addEventListener("pointerup", function (ev) { endPointer(ev, false); });
    canvas.addEventListener("pointercancel", function (ev) { endPointer(ev, true); });
    canvas.addEventListener("pointerleave", function (ev) { if (ev.pointerType === "mouse" && !P[ev.pointerId]) setMouse(null); });
    canvas.addEventListener("lostpointercapture", function (ev) { if (P[ev.pointerId]) endPointer(ev, true); });
    // No long-press menus, double-tap zoom, pinch, or text selection on the game.
    canvas.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    ["touchstart", "touchmove", "touchend"].forEach(function (t) {
      canvas.addEventListener(t, function (ev) { if (ev.cancelable) ev.preventDefault(); if (t === "touchend") unlockAudio(); }, { passive: false });
    });
    if (touchUI) {
      document.addEventListener("touchmove", function (ev) { if (ev.cancelable && !(ev.target && ev.target.closest && ev.target.closest(".howto-card"))) ev.preventDefault(); }, { passive: false });
      document.addEventListener("gesturestart", function (ev) { ev.preventDefault(); });
      document.addEventListener("dblclick", function (ev) { ev.preventDefault(); });
      document.addEventListener("contextmenu", function (ev) { ev.preventDefault(); });
    }
    window.addEventListener("pointerdown", unlockAudio, { capture: true });
    window.addEventListener("touchend", unlockAudio, { capture: true });
    window.addEventListener("keydown", unlockAudio, { capture: true });
    window.addEventListener("keydown", function (ev) {
      if (global.TOUCH && TOUCH.helpOpen() && (ev.key === "Enter" || ev.key === " ")) { ev.preventDefault(); TOUCH.closeHelp(); return; }
      if (ev.key === "Enter") {
        if (G.screen === "TITLE") { G.screen = "HERO_SELECT"; }
        else if (G.screen === "HERO_SELECT") startRun();
        else if (G.screen === "DEATH" || G.screen === "VICTORY") { G.screen = "HERO_SELECT"; G.run = null; }
      }
      if (G.screen === "HERO_SELECT") {
        const nSamples = (G.pack.heroes || []).length;
        if (ev.key === "ArrowLeft") {
          ev.preventDefault();
          if (G.usingBrowse) setBrowseIndex(G.browseIndex - 1);
          else {
            G.selectedIndex = (G.selectedIndex + nSamples - 1) % nSamples;
            G.usingBrowse = false;
            initBrowseToSample(G.selectedIndex);
          }
          beep(360, 0.05);
        }
        if (ev.key === "ArrowRight") {
          ev.preventDefault();
          if (G.usingBrowse) setBrowseIndex(G.browseIndex + 1);
          else {
            G.selectedIndex = (G.selectedIndex + 1) % nSamples;
            G.usingBrowse = false;
            initBrowseToSample(G.selectedIndex);
          }
          beep(360, 0.05);
        }
        if (ev.key === "[" || ev.key === ",") {
          ev.preventDefault();
          setBrowseIndex(G.browseIndex - 1);
          beep(320, 0.05);
        }
        if (ev.key === "]" || ev.key === ".") {
          ev.preventDefault();
          setBrowseIndex(G.browseIndex + 1);
          beep(320, 0.05);
        }
      }
      if (ev.key === " " || ev.key === "Spacebar" || ev.code === "Space") {
        ev.preventDefault();
        if (G.screen === "COMBAT" && G.combatPhase === "idle") endPlayerTurn();
      }
      if (ev.key === "m" || ev.key === "M") G.audio.on = !G.audio.on;
      if (ev.key === "f" || ev.key === "F") {
        if (global.FX) FX.toggleReduced();
      }
      if (ev.key === "h" || ev.key === "H" || ev.key === "?") {
        if (global.TOUCH) TOUCH.toggleHelp();
      }
      if (ev.key === "Escape") {
        if (global.TOUCH && TOUCH.helpOpen()) { TOUCH.closeHelp(); return; }
        if (G.combatPhase === "targeting") {
          G._itemUse = null; G._spellCast = null; G.currentEffect = null;
          G.targetHint = ""; G.combatPhase = "idle";
        }
        G.tapSel = null;
      }
    });
  }

  // On phones the toolbar's big buttons replace the header's FX/SOUND, and the whole
  // title screen is the "enter" button, so those small stage targets are not registered.
  const PHONE_SKIP = { fx: 1, mute: 1, enter: 1 };
  function hit(id, x, y, w, h, fn, meta) {
    if (PHONE_SKIP[id] && global.TOUCH && TOUCH.compact()) return;
    G.hits.push({ id: id, x: x, y: y, w: w, h: h, fn: fn, meta: meta || {} });
  }

  function hitAt(mx, my) {
    for (let i = G.hits.length - 1; i >= 0; i--) {
      const h = G.hits[i];
      if (mx >= h.x && my >= h.y && mx <= h.x + h.w && my <= h.y + h.h) return h;
    }
    return null;
  }

  function onClick(x, y) {
    if (G.screen === "TITLE") { G.screen = "HERO_SELECT"; beep(440, 0.08); return; }
    if (G.screen === "ERROR") return;
    const h = hitAt(x, y);
    if (h && h.fn) { h.fn(h.meta, x, y); return; }

    // Targeting clicks that use board geometry (tiles, rows, enemies, lanes)
    if (G.screen === "COMBAT" && G.combatPhase === "targeting") {
      handleTargetClick(x, y);
    }
  }

  function handleTargetClick(x, y) {
    const run = G.run;
    // Item: reroll a row
    if (G._itemUse && G._itemUse.id === "popup_spring") {
      for (let r = 0; r < Board.ROWS; r++) {
        const ry = boardCellY(r);
        if (y >= ry && y <= ry + LAYOUT.tile) {
          finishItem(G._itemUse, { row: r });
          return;
        }
      }
      return;
    }
    // Item: lock a tile
    if (G._itemUse && G._itemUse.id === "bread_tie") {
      for (let r = 0; r < Board.ROWS; r++) {
        for (let c = 0; c < Board.COLS; c++) {
          const tx = boardCellX(c), ty = boardCellY(r);
          if (x >= tx && x <= tx + LAYOUT.tile && y >= ty && y <= ty + LAYOUT.tile) {
            finishItem(G._itemUse, { row: r, col: c });
            return;
          }
        }
      }
      return;
    }
    // Lane / enemy
    const lane = laneAt(x, y);
    const en = enemyAt(x, y);
    const target = { lane: lane, enemy: en || (lane != null ? frontEnemy(run, lane) : null) };
    if (G._spellCast) {
      if (lane == null && !en) return;
      if (lane == null && en) target.lane = en.lane;
      finishSpell(G._spellCast, target);
      return;
    }
    if (G.currentEffect && G.currentEffect.effect) {
      const ef = G.currentEffect.effect;
      if (ef.needsLane && lane == null && !en) return;
      if (ef.needsTarget && !en && lane == null) return;
      if (lane == null && en) target.lane = en.lane;
      onTargetPicked(target);
    }
  }

  function laneAt(x, y) {
    for (let l = 0; l < LANES; l++) {
      const lx = LAYOUT.laneX[l], ly = LAYOUT.laneY;
      if (x >= lx && x <= lx + LAYOUT.laneW && y >= ly && y <= ly + LAYOUT.laneH + 30) return l;
    }
    return null;
  }

  function enemyAt(x, y) {
    if (!G.run) return null;
    const life = living(G.run);
    for (let i = 0; i < life.length; i++) {
      const en = life[i];
      const ex = enemyX(en), ey = enemyY(en);
      const bb = enemyBox(en);
      if (x >= bb.x && x <= bb.x + bb.w && y >= bb.y && y <= bb.y + bb.h) return en;
    }
    return null;
  }

  // ---------- Draw ----------
  function reducedFX() { return global.FX && FX.FX.reduced; }

  function draw() {
    const ctx = G.ctx;
    if (!ctx) return;
    G.hits = [];
    G.boxes = { texts: [], sprites: [] };
    ctx.save();
    if (G.shake > 0 && !reducedFX()) {
      ctx.translate(Math.round((Math.random() - 0.5) * G.shake), Math.round((Math.random() - 0.5) * G.shake));
    }
    const an = AN();
    if (an) an.applyCamera(ctx, G.shake);
    if (global.FX) {
      const room = G.run && G.run.rooms ? G.run.rooms[G.run.roomIndex] : null;
      FX.drawScene(ctx, G.time, room, reducedFX());
      if (an && G.screen === "COMBAT") an.drawSceneExtras(ctx, G.time);
    } else {
      ctx.fillStyle = PAL.bg;
      ctx.fillRect(0, 0, W, H);
    }
    drawHeader(ctx);
    recordBox("sprites", "header", 0, 0, W, (global.CUTOUT && CUTOUT.HEADER_CLEAR) || 58);

    if (G.screen === "BOOT") {
      SPR.drawText(ctx, "LOADING THE BROADCAST...", 360, 350, PAL.yellow, 3);
    } else if (G.screen === "ERROR") {
      SPR.drawText(ctx, "SIGNAL ERROR", 430, 320, PAL.red, 4);
      SPR.drawText(ctx, G.error || "unknown", 200, 380, PAL.chrome, 2);
    } else if (G.screen === "TITLE") {
      drawTitle(ctx);
    } else if (G.screen === "HERO_SELECT") {
      drawHeroSelect(ctx);
    } else if (G.screen === "COMBAT") {
      drawCombat(ctx);
    } else if (G.screen === "LOOT") {
      if (!(global.CUTOUT && CUTOUT.drawCraftScreen)) drawCombat(ctx);
      drawLoot(ctx);
    } else if (G.screen === "TRANSITION") {
      drawTransition(ctx);
      if (an) an.drawTransitionHero(ctx, G, recordBox);
    } else if (G.screen === "DEATH") {
      drawDeath(ctx);
      if (an) an.drawEndHero(ctx, G, recordBox, "death");
    } else if (G.screen === "VICTORY") {
      drawVictory(ctx);
      if (an) an.drawEndHero(ctx, G, recordBox, "victory");
    }

    if (global.FX) FX.draw(ctx);
    if (an) an.drawWorld(ctx, G, recordBox);

    G.floaters.forEach(function (f) {
      ctx.globalAlpha = Math.max(0, 1 - f.t / f.life);
      const sc = f.text.indexOf("-") === 0 || f.text.indexOf("+") === 0 ? 3 : 2;
      const w = SPR.textWidth(f.text, sc);
      // outline
      SPR.drawText(ctx, f.text, f.x - w / 2 + 1, f.y + 1, "#000", sc);
      SPR.drawText(ctx, f.text, f.x - w / 2, f.y, f.color, sc);
      ctx.globalAlpha = 1;
    });

    if (an) an.drawFloaters(ctx);

    if (global.FX) FX.drawUlt(ctx, W, H);
    if (an) an.drawTop(ctx, G);

    ctx.restore();

    if (global.TOUCH && TOUCH.active() && G.presentBuf) {
      if (global.FX) FX.present(G.scene, G.presentBuf);
      else G.presentBuf.getContext("2d").drawImage(G.scene, 0, 0);
      TOUCH.present(G.presentBuf);
    } else
    if (global.FX) {
      FX.present(G.scene, G.canvas);
    } else if (G.visCtx) {
      G.visCtx.drawImage(G.scene, 0, 0);
    }

    G.hover = hitAt(G.mouse.x, G.mouse.y);
    if (G.hover || (G.combatPhase === "targeting")) {
      G.canvas.style.cursor = "pointer";
    } else {
      G.canvas.style.cursor = "default";
    }
  }

  function drawHeader(ctx) {
    if (global.CUTOUT && CUTOUT.drawHeader) {
      CUTOUT.drawHeader(ctx, G, SPR, PAL);
      hit("fx", 1040, 10, 90, 28, function () {
        if (global.FX) FX.toggleReduced();
      });
      hit("mute", 1154, 12, 90, 22, function () { G.audio.on = !G.audio.on; });
      return;
    }
    // chrome header bar
    const g = ctx.createLinearGradient(0, 0, 0, 48);
    g.addColorStop(0, "#16161e");
    g.addColorStop(1, "#050508");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, 48);
    ctx.fillStyle = PAL.yellow;
    ctx.fillRect(0, 48, W, 2);
    ctx.fillStyle = "rgba(0,232,255,0.25)";
    ctx.fillRect(0, 49, W, 1);
    SPR.drawTextGlitch(ctx, "SKULLZ: CRUMB DUNGEON", 16, 16, PAL.yellow, 2, G.time);
    if (G.run) {
      const room = G.run.rooms[G.run.roomIndex];
      const label = "FLOOR 1   ROOM " + (G.run.roomIndex + 1) + "/5   " + room.name;
      SPR.drawText(ctx, label, 560, 18, PAL.chrome, 2);
    }
    // settings: FX toggle
    const reduced = reducedFX();
    const fxLabel = reduced ? "FX LOW" : "FX FULL";
    const fxW = SPR.textWidth(fxLabel, 1) + 16;
    const fxX = 1040, fxY = 12, fxH = 22;
    const fxHov = pointIn(G.mouse.x, G.mouse.y, fxX, fxY, fxW, fxH);
    ctx.fillStyle = fxHov ? "rgba(255,212,0,0.18)" : "rgba(0,0,0,0.4)";
    ctx.fillRect(fxX, fxY, fxW, fxH);
    ctx.strokeStyle = reduced ? PAL.chrome : PAL.yellow;
    ctx.lineWidth = 1;
    ctx.strokeRect(fxX, fxY, fxW, fxH);
    SPR.drawText(ctx, fxLabel, fxX + 8, fxY + 6, reduced ? PAL.chrome : PAL.yellow, 1);
    hit("fx", fxX, fxY, fxW, fxH, function () {
      if (global.FX) FX.toggleReduced();
    });
    const mute = G.audio.on ? "M MUTE" : "M MUTED";
    SPR.drawText(ctx, mute, 1160, 18, G.audio.on ? PAL.muted : PAL.red, 1);
    hit("mute", 1154, 12, 90, 22, function () { G.audio.on = !G.audio.on; });
  }

  function drawTitle(ctx) {
    if (global.CUTOUT && CUTOUT.drawCraftScreen) return CUTOUT.drawCraftScreen(ctx, "title", G, { hit: hit, record: recordBox, text: textBox, pickLoot: function (i) { pickLoot(i); beep(600, 0.1); } });
    SPR.drawTV(ctx, 240, 120, 800, 390, G.time, "CLICK TO ENTER THE BROADCAST", true);
    SPR.drawTextGlitch(ctx, "SKULLZ", 420, 210, PAL.yellow, 9, G.time * 2);
    SPR.drawText(ctx, "CRUMB DUNGEON", 370, 310, PAL.chromeHi, 5);
    SPR.drawText(ctx, "A PUZZLE ROGUELIKE", 500, 400, PAL.muted, 2);
    hit("title", 0, 0, W, H, function () { G.screen = "HERO_SELECT"; });
    // Featured SkulRz portraits (or procedural fallbacks) in the corners
    const samples = (G.pack && G.pack.heroes) || [];
    const left = samples[0];
    const right = samples[2] || samples[1] || samples[0];
    function titleHero(hero, x, y, t) {
      const img = hero && G.portraits[hero.id];
      if (img) SPR.drawPortraitGlitch(ctx, img, x, y, 110, 110, t, true);
      else SPR.drawHeroSkull(ctx, x, y, 110, hero && hero.traits, t, false);
    }
    titleHero(left, 40, 520, G.time);
    titleHero(right, 1130, 520, G.time + 1);
  }

  function fitLabel(ctx, text, maxW, scale) {
    text = String(text == null ? "" : text);
    if (!text) return "";
    if (SPR.textWidth(text, scale) <= maxW) return text;
    const ell = "...";
    let t = text;
    while (t.length > 1 && SPR.textWidth(t + ell, scale) > maxW) t = t.slice(0, -1);
    return t.replace(/\s+$/, "") + ell;
  }

  function recordBox(kind, id, x, y, w, h) {
    if (!G.boxes) G.boxes = { texts: [], sprites: [] };
    const bucket = (kind === "sprite" || kind === "sprites") ? "sprites" : "texts";
    G.boxes[bucket].push({ id: String(id), x: x, y: y, w: w, h: h });
  }

  function textBox(ctx, id, str, x, y, scale, color) {
    const sc = scale || 1;
    const tw = SPR.textWidth(str, sc);
    const th = sc <= 1 ? 16 : sc === 2 ? 22 : 8 + sc * 9;
    recordBox("texts", id, x, y, tw, th);
    SPR.drawText(ctx, str, x, y, color, sc);
    return tw;
  }

  function boxesOverlap(a, b, pad) {
    pad = pad == null ? 1 : pad;
    return a.x + pad < b.x + b.w && a.x + a.w > b.x + pad &&
           a.y + pad < b.y + b.h && a.y + a.h > b.y + pad;
  }

  function auditOverlaps(pad) {
    pad = pad == null ? 2 : pad;
    const hits = [];
    const boxes = G.boxes || { texts: [], sprites: [] };
    const sprites = boxes.sprites || [];
    const texts = boxes.texts || [];
    const header = sprites.filter(function (s) { return s.id === "header"; });
    const characters = sprites.filter(function (s) { return s.id !== "header"; });
    texts.forEach(function (t) {
      characters.forEach(function (s) {
        if (boxesOverlap(t, s, pad)) {
          hits.push({ kind: "text-on-sprite", text: t.id, sprite: s.id, textBox: t, spriteBox: s });
        }
      });
    });
    // Characters must not clip the cardboard header.
    characters.forEach(function (s) {
      if (s.id.indexOf("enemy-") !== 0 && s.id !== "hero-standee") return;
      header.forEach(function (h) {
        if (boxesOverlap(s, h, pad)) {
          hits.push({ kind: "sprite-clips-header", sprite: s.id, spriteBox: s, textBox: h });
        }
      });
    });
    return hits;
  }

  function drawHeroSelect(ctx) {
    SPR.drawTextGlitch(ctx, "CHOOSE YOUR SKULL", 370, 62, PAL.yellow, 4, G.time);
    SPR.drawText(ctx, "FREE TO PLAY  -  TRAITS CHANGE PLAYSTYLE, NOT POWER", 330, 100, PAL.muted, 2);

    const heroes = G.pack.heroes || [];
    const tokens = G.pack.allSkulrzTokens || [];
    SPR.drawText(ctx, "SKULRZ PFP   " + tokens.length + " TOKENS", 28, 122, PAL.chrome, 2);

    // 2 rows of 4 featured samples
    const cardW = 226, cardH = 176, gapX = 12, gapY = 10;
    const gridX = 24, gridY = 144;
    heroes.forEach(function (h, i) {
      const col = i % 4;
      const row = (i / 4) | 0;
      const x = gridX + col * (cardW + gapX);
      const y = gridY + row * (cardH + gapY);
      const selected = !G.usingBrowse && i === G.selectedIndex;
      drawHeroCard(ctx, h, x, y, cardW, cardH, selected, i);
    });

    // Collection browser for all tokens
    const bxBar = 24, byBar = 512, bwBar = 948, bhBar = 104;
    SPR.panel(ctx, bxBar, byBar, bwBar, bhBar, PAL.cyan, {});

    const prevX = bxBar + 14, prevY = byBar + 28, btnS = 46;
    const nextX = bxBar + bwBar - 60, nextY = prevY;
    const prevH = pointIn(G.mouse.x, G.mouse.y, prevX, prevY, btnS, btnS);
    const nextH = pointIn(G.mouse.x, G.mouse.y, nextX, nextY, btnS, btnS);
    SPR.drawButton(ctx, prevX, prevY, btnS, btnS, "<", prevH, true, 3);
    SPR.drawButton(ctx, nextX, nextY, btnS, btnS, ">", nextH, true, 3);
    hit("browse-prev", prevX, prevY, btnS, btnS, function () { setBrowseIndex(G.browseIndex - 1); beep(320, 0.05); });
    hit("browse-next", nextX, nextY, btnS, btnS, function () { setBrowseIndex(G.browseIndex + 1); beep(320, 0.05); });

    const browsed = G.browseHero;
    if (browsed) {
      ensurePortrait(browsed);
      const img = G.portraits[browsed.id];
      const ps = 52;
      const compact = { compact: true, noTab: true };
      // Portrait sits in its own column between the arrows; text starts after its full standee bounds.
      const px = prevX + btnS + 22;
      const py = byBar + 26;
      if (global.CUTOUT && CUTOUT.drawPortraitStandee) {
        CUTOUT.drawPortraitStandee(ctx, img || null, px, py, ps, ps, G.time, G.usingBrowse, "", compact);
      } else if (img) {
        SPR.drawPortraitGlitch(ctx, img, px, py, ps, ps, G.time, G.usingBrowse);
      } else {
        ctx.fillStyle = "#0a0a12";
        ctx.fillRect(px, py, ps, ps);
        SPR.drawHeroSkull(ctx, px + 2, py + 2, ps - 4, browsed.traits, G.time, false);
      }
      const sb = (global.CUTOUT && CUTOUT.standeeBounds)
        ? CUTOUT.standeeBounds(px, py, ps, ps, compact)
        : { x: px - 4, y: py - 4, w: ps + 8, h: ps + 8 };
      recordBox("sprites", "browse-portrait", sb.x, sb.y, sb.w, sb.h);

      const useX = nextX - 196, useY = byBar + 32, useW = 128, useH = 40;
      const tx = Math.ceil(sb.x + sb.w + 12);
      const maxW = useX - 16 - tx;
      const body = (browsed.cosmetics && browsed.cosmetics.body) || "";
      const head = (browsed.cosmetics && browsed.cosmetics.head) || "";
      const el = browsed.affinity || "";
      const name = fitLabel(ctx, browsed.name, maxW, 2);
      textBox(ctx, "browse-name", name, tx, byBar + 16, 2, PAL.yellow);
      const traits = fitLabel(ctx, [body, head].filter(Boolean).join("  /  "), maxW, 1);
      if (traits) textBox(ctx, "browse-traits", traits, tx, byBar + 42, 1, PAL.chrome);
      const stats = fitLabel(ctx, (el ? el + "    " : "") + "HP " + browsed.hp + "   ATK " + browsed.atk, maxW, 1);
      textBox(ctx, "browse-stats", stats, tx, byBar + 60, 1, PAL.ink);
      const page = "Browse  " + (G.browseIndex + 1) + " / " + tokens.length;
      textBox(ctx, "browse-page", page, tx, byBar + 78, 1, PAL.muted);

      const useHov = pointIn(G.mouse.x, G.mouse.y, useX, useY, useW, useH);
      const already = G.usingBrowse || (!G.usingBrowse && heroes[G.selectedIndex] && heroes[G.selectedIndex].name === browsed.name);
      SPR.drawButton(ctx, useX, useY, useW, useH, already ? "SELECTED" : "USE THIS", useHov, true, 2);
      hit("browse-use", useX, useY, useW, useH, function () {
        setBrowseIndex(G.browseIndex);
        G.usingBrowse = !(heroes.some(function (h) { return h.name === browsed.name; }));
        if (!G.usingBrowse) {
          const si = heroes.findIndex(function (h) { return h.name === browsed.name; });
          if (si >= 0) G.selectedIndex = si;
        }
        beep(400, 0.06);
      });
    }

    const sel = currentHero();
    if (sel) {
      SPR.panel(ctx, 992, 144, 264, 464, PAL.yellow, { title: "SIGNAL" });
      SPR.drawText(ctx, fullName(sel), 1006, 174, PAL.yellow, 1);
      SPR.drawText(ctx, sel.collection, 1006, 192, PAL.muted, 1);
      SPR.drawText(ctx, sel.className, 1006, 216, PAL.cyan, 2);
      SPR.drawText(ctx, "HP " + sel.hp + "   ATK " + sel.atk, 1006, 246, PAL.ink, 2);
      if (sel.rarityRank != null) {
        ctx.fillStyle = "#000";
        ctx.fillRect(1006, 272, 110, 22);
        ctx.strokeStyle = PAL.chrome;
        ctx.strokeRect(1006, 272, 110, 22);
        SPR.drawText(ctx, "RANK " + sel.rarityRank, 1012, 278, PAL.chrome, 1);
        SPR.drawText(ctx, "(BADGE ONLY)", 1006, 300, PAL.muted, 1);
      }
      let yy = 326;
      if (sel.startingSpell) {
        SPR.drawIcon(ctx, sel.startingSpell.id, 1006, yy - 4, 28);
        SPR.drawText(ctx, "SPELL", 1040, yy, PAL.yellow, 1); yy += 16;
        SPR.drawText(ctx, sel.startingSpell.name, 1040, yy, PAL.ink, 2); yy += 28;
      }
      if (sel.startingItem) {
        SPR.drawIcon(ctx, sel.startingItem.id, 1006, yy - 4, 28);
        SPR.drawText(ctx, "ITEM", 1040, yy, PAL.yellow, 1); yy += 16;
        SPR.drawText(ctx, sel.startingItem.name, 1040, yy, PAL.ink, 2); yy += 28;
      }
      SPR.drawText(ctx, "PASSIVES", 1006, yy, PAL.yellow, 1); yy += 16;
      (sel.passives || []).forEach(function (p) {
        SPR.drawText(ctx, p.name, 1006, yy, PAL.chrome, 1); yy += 14;
        wrapText(ctx, p.desc, 1006, yy, 236, 1, PAL.muted);
        yy += 36;
      });
    }

    const bx = 300, by = 628, bw = 400, bh = 50;
    const hover = G.mouse.x >= bx && G.mouse.x <= bx + bw && G.mouse.y >= by && G.mouse.y <= by + bh;
    SPR.drawButton(ctx, bx, by, bw, bh, "START RUN", hover, true, 3);
    if (!reducedFX()) {
      const sx = bx + ((G.time * 80) % (bw + 40)) - 20;
      ctx.fillStyle = "rgba(255,255,255,0.10)";
      ctx.fillRect(sx, by + 4, 18, bh - 8);
    }
    hit("start", bx, by, bw, bh, function () { startRun(); beep(520, 0.1); });
  }

  function shortName(hero) {
    const n = (hero && hero.name) || "";
    const m = n.match(/#(\d+)/);
    if (hero && hero.source === "skulrz" && m) return "#" + m[1];
    return n;
  }

  function fullName(hero) {
    return (hero && hero.name) || "";
  }

  function drawHeroCard(ctx, hero, x, y, w, h, selected, idx) {
    // selected: a little lift — the cardboard panel already gets a thicker outline
    SPR.panel(ctx, x, y, w, h, selected ? PAL.yellow : PAL.chromeLo, { thick: selected });
    const img = G.portraits[hero.id];
    const compact = { compact: true, noTab: true };
    // Portrait gets its own left column. Insets clear taped corners and torn rims.
    const ps = 58;
    const px = x + 28;
    const py = y + 28;
    if (global.CUTOUT && CUTOUT.drawPortraitStandee) {
      CUTOUT.drawPortraitStandee(ctx, img || null, px, py, ps, ps, G.time, selected, "", compact);
    } else if (img) {
      SPR.drawPortraitGlitch(ctx, img, px, py, ps, ps, G.time, selected);
    } else {
      ctx.fillStyle = "#1a1a22";
      ctx.fillRect(px, py, ps, ps);
      SPR.drawHeroSkull(ctx, px + 2, py + 2, ps - 4, hero.traits || {}, G.time, false);
    }
    const sb = (global.CUTOUT && CUTOUT.standeeBounds)
      ? CUTOUT.standeeBounds(px, py, ps, ps, compact)
      : { x: px, y: py, w: ps, h: ps };
    recordBox("sprites", "card-portrait-" + idx, sb.x, sb.y, sb.w, sb.h);

    // Text column: starts after the full standee (backing, torn mat, tape) and
    // ends short of the right taped corner.
    const tx = Math.max(x + 104, Math.ceil(sb.x + sb.w + 8));
    const maxW = (x + w - 16) - tx;
    let yy = y + 18;
    const lh = 22;
    const idLine = fitLabel(ctx, shortName(hero) + (hero.rarityRank != null ? "    Rk " + hero.rarityRank : ""), maxW, 1);
    textBox(ctx, "card-id-" + idx, idLine, tx, yy, 1, PAL.yellow);
    yy += lh;
    if (hero.className) {
      const cn = fitLabel(ctx, hero.className, maxW, 1);
      textBox(ctx, "card-class-" + idx, cn, tx, yy, 1, PAL.cyan);
      yy += lh;
    }
    const stats = fitLabel(ctx, "HP " + hero.hp + "   ATK " + hero.atk, maxW, 1);
    textBox(ctx, "card-stats-" + idx, stats, tx, yy, 1, PAL.ink);
    yy += lh;
    if (hero.startingSpell) {
      const sp = fitLabel(ctx, hero.startingSpell.name, maxW, 1);
      textBox(ctx, "card-spell-" + idx, sp, tx, yy, 1, PAL.chrome);
      yy += lh;
    }
    if (hero.startingItem) {
      const it = fitLabel(ctx, hero.startingItem.name, maxW, 1);
      textBox(ctx, "card-item-" + idx, it, tx, yy, 1, PAL.chrome);
      yy += lh;
    }
    if (hero.affinity && yy + 16 < y + h - 14) {
      const af = fitLabel(ctx, hero.affinity, maxW, 1);
      textBox(ctx, "card-aff-" + idx, af, tx, yy, 1, PAL.muted);
    }
    hit("hero-" + idx, x, y, w, h, function () {
      G.selectedIndex = idx;
      G.usingBrowse = false;
      initBrowseToSample(idx);
      beep(360, 0.05);
    });
  }

  function wrapText(ctx, text, x, y, maxW, scale, color) {
    const words = String(text || "").toUpperCase().split(" ");
    let line = "", yy = y;
    for (let i = 0; i < words.length; i++) {
      const test = line ? line + " " + words[i] : words[i];
      if (SPR.textWidth(test, scale) > maxW && line) {
        SPR.drawText(ctx, line, x, yy, color, scale);
        line = words[i];
        yy += 12;
      } else line = test;
    }
    if (line) SPR.drawText(ctx, line, x, yy, color, scale);
    return yy;
  }

  function drawCombat(ctx) {
    const run = G.run;
    if (!run) return;
    const hero = run.hero;
    const room = run.rooms[run.roomIndex];

    // Lanes with perspective floors
    if (global.CUTOUT && CUTOUT.drawLanes) {
      const targetingLane = G.combatPhase === "targeting" && !G._itemUse;
      CUTOUT.drawLanes(ctx, G, LAYOUT, LANES, run, {
        hoverLane: targetingLane ? laneAt(G.mouse.x, G.mouse.y) : -1
      });
    } else
    for (let l = 0; l < LANES; l++) {
      const lx = LAYOUT.laneX[l], ly = LAYOUT.laneY, lw = LAYOUT.laneW;
      const targetingLane = G.combatPhase === "targeting" && !G._itemUse;
      const hoverLane = targetingLane && laneAt(G.mouse.x, G.mouse.y) === l;
      // glass panel
      ctx.fillStyle = hoverLane ? "rgba(255,212,0,0.16)" : "rgba(8,8,16,0.62)";
      ctx.fillRect(lx, ly, lw, LAYOUT.laneH);
      // perspective floor
      ctx.fillStyle = "rgba(255,212,0,0.05)";
      ctx.beginPath();
      ctx.moveTo(lx + 20, ly + 16);
      ctx.lineTo(lx + lw - 20, ly + 16);
      ctx.lineTo(lx + lw - 6, ly + LAYOUT.laneH - 8);
      ctx.lineTo(lx + 6, ly + LAYOUT.laneH - 8);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hoverLane ? PAL.yellow : (l === 1 ? PAL.chrome : PAL.chromeLo);
      ctx.lineWidth = hoverLane ? 3 : 2;
      ctx.strokeRect(lx, ly, lw, LAYOUT.laneH);
      // corner brackets
      ctx.strokeStyle = PAL.yellow;
      ctx.lineWidth = 2;
      const L = 8;
      ctx.beginPath();
      ctx.moveTo(lx, ly + L); ctx.lineTo(lx, ly); ctx.lineTo(lx + L, ly);
      ctx.moveTo(lx + lw - L, ly); ctx.lineTo(lx + lw, ly); ctx.lineTo(lx + lw, ly + L);
      ctx.stroke();
      SPR.drawText(ctx, "LANE " + (l + 1), lx + 8, ly + 6, PAL.muted, 1);
      for (let p = 0; p < 3; p++) {
        ctx.fillStyle = "rgba(255,212,0,0.08)";
        ctx.fillRect(lx + 10, LAYOUT.posY[p] + 70, lw - 20, 2);
        SPR.drawText(ctx, String(3 - p), lx + 8, LAYOUT.posY[p] + 56, "rgba(136,136,160,0.5)", 1);
      }
      if (run.lanes[l].barriers > 0) {
        SPR.drawBarrier(ctx, lx + 16, LAYOUT.laneY + LAYOUT.laneH - 22, lw - 32, 14, run.lanes[l].barriers);
        SPR.drawText(ctx, "x" + run.lanes[l].barriers, lx + lw - 36, LAYOUT.laneY + LAYOUT.laneH - 20, PAL.butter, 1);
      }
    }

    // Room name lives in the header so it cannot clip a standee.

    // Enemies — living and recently dead
    const labelQueue = [];
    (run.enemies || []).slice().sort(function (a, b) {
      return ((a.boss ? -1 : a.pos) - (b.boss ? -1 : b.pos));
    }).forEach(function (en) {
      const an = AN();
      if (en.hp <= 0 && (en.deathT || 0) > (an ? an.deathDur(en) : 0.55)) return;
      const ex = enemyX(en), ey = enemyY(en);
      const pose = an ? an.enemyPose(en, ex, ey, G.time) : null;
      const hover = G.combatPhase === "targeting" && enemyAt(G.mouse.x, G.mouse.y) === en;
      if (hover) {
        const hb0 = enemyBox(en);
        ctx.fillStyle = "rgba(255,212,0,0.16)";
        ctx.beginPath(); ctx.ellipse(hb0.x + hb0.w / 2, hb0.feetY + 6, hb0.w * 0.55, 20, 0, 0, Math.PI * 2); ctx.fill();
      }
      if ((en.elite || en.boss) && !(global.CUTOUT && CUTOUT.drawEnemy)) {
        ctx.strokeStyle = en.boss ? PAL.yellow : PAL.cyan;
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.7 + Math.sin(G.time * 4) * 0.25;
        ctx.strokeRect(ex - 5, ey - 5, LAYOUT.enemySize + 10, LAYOUT.enemySize + 10);
        ctx.globalAlpha = 1;
      }
      const status = {
        stunned: en.stunned,
        hit: en.hit || 0,
        atk: en.atk || 0,
        dead: en.hp <= 0,
        deathT: en.deathT || 0,
        hp: en.hp,
        pose: pose,
        en: en
      };
      const vis0 = SPR.drawEnemy(ctx, en.kind, ex + (pose ? pose.ox : 0), ey + (pose ? pose.oy : 0), LAYOUT.enemySize, G.time, status);
      // labels and the overlap audit use the enemy's resting spot, not its mid-tween pose
      const vis = pose ? enemyBox(en) : (vis0 ||
        (global.CUTOUT && CUTOUT.enemyBounds && CUTOUT.enemyBounds(en.kind, ex, ey, LAYOUT.enemySize)));
      const vb = vis && vis.w ? vis : { x: ex, y: ey, w: LAYOUT.enemySize, h: LAYOUT.enemySize, feetX: ex + LAYOUT.enemySize / 2, feetY: ey + LAYOUT.enemySize };
      recordBox("sprites", "enemy-" + en.kind + "-" + en.lane + "-" + en.pos, vb.x, vb.y, vb.w, vb.h);
      if (en.hp > 0 && !(pose && pose.alpha <= 0)) labelQueue.push({ en: en, vb: vb });
    });

    // Hero standee (bottom-left column, clear of lanes and the board).
    const heroPs = LAYOUT.heroSize;
    const heroPx = LAYOUT.heroX, heroPy = LAYOUT.heroY;
    const img = G.portraits[hero.id];
    const hpz = AN() ? ANIM.heroPose(G.time) : null;
    if (hpz && global.CUTOUT && CUTOUT.drawPortraitStandee) {
      const fx = heroPx + heroPs / 2, fy = heroPy + heroPs + 14;
      ctx.save();
      ctx.translate(fx + hpz.dx, fy + hpz.dy);
      ctx.rotate(hpz.rot);
      ctx.scale(hpz.sx, hpz.sy);
      ctx.translate(-fx, -fy);
      if (hpz.back) ANIM.drawStandeeBack(ctx, heroPx, heroPy, heroPs, heroPs);
      else CUTOUT.drawPortraitStandee(ctx, img, heroPx, heroPy, heroPs, heroPs, G.time, true, "");
      ctx.restore();
      if (hpz.ring > 0) ANIM.drawHeroRing(ctx, heroPx + heroPs / 2, heroPy + heroPs / 2, hpz.ring, G.time);
    } else if (global.CUTOUT && CUTOUT.drawPortraitStandee) {
      CUTOUT.drawPortraitStandee(ctx, img, heroPx, heroPy, heroPs, heroPs, G.time, true, "");
    } else if (img) {
      SPR.drawPortraitGlitch(ctx, img, heroPx, heroPy, heroPs, heroPs, G.time, true);
    } else {
      SPR.drawHeroSkull(ctx, heroPx, heroPy, heroPs, hero.traits || {}, G.time, false);
    }
    const hb = (global.CUTOUT && CUTOUT.standeeBounds)
      ? CUTOUT.standeeBounds(heroPx, heroPy, heroPs, heroPs, {})
      : { x: heroPx, y: heroPy, w: heroPs, h: heroPs };
    recordBox("sprites", "hero-standee", hb.x, hb.y, hb.w, hb.h);

    // Enemy labels: try below the feet, then above the head, then beside; pick the first
    // slot that hits no character and stays out of the header and the board.
    const spritesNow = (G.boxes.sprites || []).slice();
    const headerY = (global.CUTOUT && CUTOUT.HEADER_CLEAR) || 62;
    const boardTop = previewY() - 18;   // top of the NEXT tray's torn rim
    labelQueue.forEach(function (q) {
      const en = q.en, vb = q.vb;
      const nm = (en.boss ? "BOSS  " : "") + en.name;
      const nameW = SPR.textWidth(nm, 1);
      const bw = Math.max(110, nameW + 4), bh = 40;
      const lane = { x: LAYOUT.laneX[en.lane] - 10, w: LAYOUT.laneW + 70 };
      const cands = [
        { x: vb.feetX - bw / 2, y: vb.y + vb.h + 2 },
        { x: vb.feetX - bw / 2, y: vb.y - bh - 2 },
        { x: vb.x + vb.w + 2, y: vb.y + vb.h * 0.5 - bh / 2 },
        { x: vb.x - bw - 2, y: vb.y + vb.h * 0.5 - bh / 2 }
      ];
      let pick = null;
      for (let c = 0; c < cands.length && !pick; c++) {
        const b = { x: cands[c].x, y: cands[c].y, w: bw, h: bh };
        if (b.y < headerY || b.y + b.h > boardTop) continue;
        if (b.x < 0 || b.x + b.w > LAYOUT.panelX - 4) continue;
        const clash = spritesNow.some(function (sp) { return sp.id !== "header" && boxesOverlap(b, sp, 1); });
        if (!clash) pick = b;
      }
      if (!pick) pick = { x: vb.feetX - bw / 2, y: Math.min(boardTop - bh, Math.max(headerY, vb.y + vb.h + 2)), w: bw, h: bh };
      const lx = pick.x, ly = pick.y;
      ctx.save();
      if (AN()) ANIM.flutter(ctx, lx + bw / 2, ly - 5, en.lane * 1.7 + en.pos, 0.018);
      if (global.CUTOUT && CUTOUT.paperPanel) {
        CUTOUT.paperPanel(ctx, lx - 6, ly - 5, bw + 8, bh + 6, {
          seed: 1300 + en.lane * 7 + en.pos, tape: false, rim: 2, amp: 1, outlineWidth: 1.8,
          tilt: 0, shadow: { dx: 2, dy: 3, blur: 3 }, hatch: false
        });
      }
      SPR.hpBar(ctx, lx, ly, 88, 8, en.hp, en.maxHp, { glow: true, t: G.time });
      recordBox("texts", "hpbar-" + en.kind + "-" + en.lane, lx, ly, 88, 8);
      textBox(ctx, "hp-" + en.kind + "-" + en.lane, en.hp + "/" + en.maxHp, lx + 22, ly + 10, 1, PAL.ink);
      textBox(ctx, "name-" + en.kind + "-" + en.lane, nm, lx, ly + 23, 1, en.boss ? PAL.yellow : PAL.chrome);
      if (en.intent) SPR.drawIntent(ctx, en.intent.type, lx + 92, ly - 2, 18);
      let tagX = lx + 50;
      if (en.stunned) { textBox(ctx, "stun-" + en.kind, "STUN", tagX, ly + 10, 1, PAL.jam); tagX += 40; }
      if (en.poison) { textBox(ctx, "psn-" + en.kind, "P" + en.poison, tagX, ly + 10, 1, PAL.poison); tagX += 26; }
      if (en.burn) textBox(ctx, "burn-" + en.kind, "BURN", tagX, ly + 10, 1, PAL.ember);
      ctx.restore();
    });

    const infoX = hb.x + 10;
    const infoY = hb.y + hb.h + 2;
    ctx.save();
    if (AN()) ANIM.flutter(ctx, infoX + 77, infoY - 6, 4.2, 0.01);
    if (global.CUTOUT && CUTOUT.paperPanel) {
      CUTOUT.paperPanel(ctx, infoX - 8, infoY - 6, 170, 78, {
        seed: 1401, tape: false, rim: 2, amp: 1, outlineWidth: 1.8,
        tilt: 0, shadow: { dx: 2, dy: 3, blur: 3 }, hatch: false
      });
    }
    textBox(ctx, "hero-name", shortName(hero), infoX, infoY, 1, PAL.yellow);
    SPR.hpBar(ctx, infoX, infoY + 20, 130, 14, hero.hp, hero.maxHp, { glow: true, t: G.time });
    textBox(ctx, "hero-hp", "HP " + Math.max(0, hero.hp) + "/" + hero.maxHp, infoX, infoY + 38, 1, PAL.ink);
    if (hero.flags.ovenMittArmed) {
      SPR.drawIcon(ctx, "oven_mitt", infoX + 66, infoY - 4, 20);
      textBox(ctx, "hero-mitt", "MITT ON", infoX + 88, infoY, 1, PAL.yellow);
    }

    const movesY = infoY + 56;
    const movesX = infoX - 62 + 52;
    textBox(ctx, "moves-label", "MOVES", infoX, movesY, 1, PAL.muted);
    for (let i = 0; i < Math.max(hero.movesMax, hero.moves); i++) {
      const on = i < hero.moves;
      const mx = movesX + 62 + i * 20, my = movesY;
      if (global.CUTOUT && CUTOUT._kit) {
        const K = CUTOUT._kit;
        K.cachedDraw(ctx, "move:" + mx + "," + my + (on ? 1 : 0), mx, my, 15, 15, 8, function (c2) {
          const sq = K.wobbleRect(mx, my, 15, 15, 77+i, 0.7, 2);
          K.piece(c2, sq, {
            seed: 77+i,
            tex: on ? K.TEX.yellowCard : K.TEX.kraftDk,
            tint: on ? K.C.sparkLt : K.C.kraftDk,
            tintAlpha: 0.75, rim: 2, outlineWidth: 1.8,
            shadow: { dx: 1, dy: 1, blur: 1 }, thickness: false, hatch: false
          });
        });
      } else {
        ctx.fillStyle = on ? PAL.spark : PAL.chromeLo;
        ctx.fillRect(mx, my, 14, 14);
      }
    }
    textBox(ctx, "moves-count", "x" + hero.moves, movesX + 62 + Math.max(3, hero.moves) * 20 + 4, movesY - 2, 1, PAL.spark);
    ctx.restore();

    if (G.combatPhase === "targeting" && G.targetHint && !(global.TOUCH && TOUCH.compact())) {
      const hintText = global.TOUCH ? TOUCH.touchWords(G.targetHint) : G.targetHint;
      const tw = SPR.textWidth(hintText, 2);
      if (global.CUTOUT && CUTOUT.paperPanel) {
        // paper tag (the craft text colours are ink, so a black box would hide them)
        ctx.save();
        if (AN()) ANIM.flutter(ctx, W / 2, 54, 2.7, 0.02);
        CUTOUT.paperPanel(ctx, W / 2 - tw / 2 - 14, 54, tw + 28, 30, {
          seed: 1501, tape: false, rim: 2, amp: 1, outlineWidth: 1.8, tilt: 0,
          shadow: { dx: 2, dy: 3, blur: 3 }, hatch: false, tint: "#f6e7a8"
        });
        SPR.drawTextGlitch(ctx, hintText, W / 2 - tw / 2, 60, PAL.yellow, 2, G.time);
        ctx.restore();
      } else {
      ctx.fillStyle = "rgba(0,0,0,0.8)";
      ctx.fillRect(W / 2 - tw / 2 - 14, 54, tw + 28, 30);
      ctx.strokeStyle = PAL.yellow;
      ctx.strokeRect(W / 2 - tw / 2 - 14, 54, tw + 28, 30);
      SPR.drawTextGlitch(ctx, hintText, W / 2 - tw / 2, 60, PAL.yellow, 2, G.time);
      }
    }
    if (G.combatPhase === "enemy") {
      SPR.drawTextGlitch(ctx, "ENEMIES ACT...", 80, 340, PAL.red, 2, G.time * 4);
    }

    drawBoard(ctx);
    drawPanel(ctx);
  }

  // Finger-follow offset for the line being dragged (locked tiles stay put, as in a real slide).
  function dragOffset(r, c) {
    const d = G.drag;
    if (!d || !d.off || !G.run) return null;
    const t = G.run.board[r] && G.run.board[r][c];
    if (t && t.locked) return null;
    if (d.axis === "row" && r === d.index) return { x: d.off, y: 0 };
    if (d.axis === "col" && c === d.index) return { x: 0, y: d.off };
    return null;
  }
  function tileScreenPos(r, c) {
    const p = tileScreenPosBase(r, c);
    const o = dragOffset(r, c);
    if (o) { p.x += o.x; p.y += o.y; }
    return p;
  }
  function tileScreenPosBase(r, c) {
    if (AN()) return tileScreenPosAnim(r, c);
    let x = boardCellX(c), y = boardCellY(r);
    const a = G.slideAnim;
    if (a) {
      const u = (global.FX ? FX.easeOut : function (t) { return t; })(Math.min(1, a.t / a.dur));
      if (a.axis === "row" && r === a.index) {
        x += -a.dir * LAYOUT.cell * (1 - u);
      } else if (a.axis === "col" && c === a.index) {
        y += -a.dir * LAYOUT.cell * (1 - u);
      }
    }
    if (G.fallAnim && G.fallAnim.items) {
      for (let i = 0; i < G.fallAnim.items.length; i++) {
        const it = G.fallAnim.items[i];
        if (it.tr === r && it.tc === c) {
          const u = (global.FX ? FX.easeOut : function (t) { return t; })(Math.min(1, G.fallAnim.t / G.fallAnim.dur));
          const fy = it.isNew ? previewY() : boardCellY(it.fr);
          const fx = boardCellX(it.fc);
          x = fx + (boardCellX(it.tc) - fx) * u;
          y = fy + (boardCellY(it.tr) - fy) * u;
          break;
        }
      }
    }
    return { x: x, y: y };
  }

  function tileScreenPosAnim(r, c) {
    let x = boardCellX(c), y = boardCellY(r), sx = 1, sy = 1, rot = 0;
    const red = reducedFX();
    const a = G.slideAnim;
    if (a) {
      const u = Math.min(1, a.t / a.dur);
      const e = ANIM.slideEase(u);
      const lean = red ? 0 : Math.sin(u * Math.PI);
      if (a.axis === "row" && r === a.index) {
        x += -a.dir * LAYOUT.cell * (1 - e);
        rot = a.dir * 0.12 * lean; sx = 1 + 0.08 * lean; sy = 1 - 0.06 * lean;
      } else if (a.axis === "col" && c === a.index) {
        y += -a.dir * LAYOUT.cell * (1 - e);
        rot = -a.dir * 0.08 * lean; sy = 1 + 0.08 * lean; sx = 1 - 0.06 * lean;
      }
    }
    const f = G.fallAnim;
    if (f && f.items) {
      for (let i = 0; i < f.items.length; i++) {
        const it = f.items[i];
        if (it.tr !== r || it.tc !== c) continue;
        const stag = red ? 0 : 0.022;
        const delay = it.tc * stag + (it.isNew ? 0.04 : 0);
        const len = Math.max(0.02, f.dur - (Board.COLS - 1) * stag - 0.04);
        const u = Math.max(0, Math.min(1, (f.t - delay) / len));
        const e = ANIM.fallEase(u);
        const fy = it.isNew ? previewY() : boardCellY(it.fr);
        const fx = boardCellX(it.fc);
        x = fx + (boardCellX(it.tc) - fx) * e;
        y = fy + (boardCellY(it.tr) - fy) * e;
        if (!red) {
          if (it.isNew) sx *= Math.max(0.12, Math.sin(Math.min(1, u * 1.6) * Math.PI / 2));
          if (u > 0.3 && u < 0.62) { const v = Math.sin((u - 0.3) / 0.32 * Math.PI); sy *= 1 - 0.14 * v; sx *= 1 + 0.1 * v; }
          rot += Math.sin(u * Math.PI) * 0.06 * ((it.tc % 2) ? 1 : -1);
        }
        break;
      }
    }
    const fl = G.flipCells && G.flipCells[r + "," + c];
    if (fl && fl.t >= 0) {
      const v = Math.min(1, fl.t / 0.34);
      sx *= Math.max(0.08, Math.abs(Math.cos(v * Math.PI)));
      y -= Math.sin(v * Math.PI) * 8;
    } else if (fl) sx *= 1;
    return { x: x, y: y, sx: sx, sy: sy, rot: rot };
  }

  // Glowing marker line through each match group while it flashes.
  function drawMatchGlow(ctx, top) {
    if (!AN() || !G.matchGroups || !G.matchGroups.length || G.combatPhase === "falling") return;
    const L = LAYOUT, t = G.flashT || 0;
    const grow = Math.min(1, t / 0.14);
    ctx.save();
    ctx.lineCap = "round"; ctx.lineJoin = "round";
    G.matchGroups.forEach(function (m) {
      const col = (SPR.TILE_COLOR && SPR.TILE_COLOR[m.type]) || PAL.yellow;
      const set = {};
      m.cells.forEach(function (c) { set[c[0] + "," + c[1]] = 1; });
      const segs = [];
      m.cells.forEach(function (c) {
        if (set[c[0] + "," + (c[1] + 1)]) segs.push([c, [c[0], c[1] + 1]]);
        if (set[(c[0] + 1) + "," + c[1]]) segs.push([c, [c[0] + 1, c[1]]]);
      });
      function P(c) { return [boardCellX(c[1]) + L.tile / 2, boardCellY(c[0]) + L.tile / 2]; }
      const pulse = 0.75 + Math.sin(G.time * 18) * 0.25;
      if (!top) {
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 0.5 * pulse * grow;
        ctx.strokeStyle = col; ctx.lineWidth = m.ultimate ? 44 : 34;
        segs.forEach(function (sg) { const a = P(sg[0]), b = P(sg[1]); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); });
        ctx.globalCompositeOperation = "source-over";
      } else {
        ctx.globalAlpha = 0.85 * grow;
        segs.forEach(function (sg) {
          const a = P(sg[0]), b = P(sg[1]);
          const mx = a[0] + (b[0] - a[0]) * grow, my = a[1] + (b[1] - a[1]) * grow;
          ctx.strokeStyle = "#1a120a"; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(mx, my); ctx.stroke();
          ctx.strokeStyle = "#fff4c8"; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(mx, my); ctx.stroke();
        });
      }
    });
    ctx.restore();
  }

  function drawBoard(ctx) {
    const run = G.run;
    const L = LAYOUT;
    // preview trough
    if (global.CUTOUT && CUTOUT.drawBoardFrame) {
      CUTOUT.drawBoardFrame(ctx, LAYOUT, Board, previewY);
      recordBox("sprites", "next-tray", LAYOUT.boardX - 18, previewY() - 18, Board.COLS * LAYOUT.cell + 30, LAYOUT.tile + 30);
    } else {
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(L.boardX - 10, previewY() - 10, Board.COLS * L.cell + 12, L.tile + 20);
    ctx.fillStyle = "rgba(255,212,0,0.07)";
    ctx.fillRect(L.boardX - 10, previewY() - 10, Board.COLS * L.cell + 12, L.tile + 20);
    ctx.strokeStyle = "rgba(255,212,0,0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(L.boardX - 10, previewY() - 10, Board.COLS * L.cell + 12, L.tile + 20);
    }
    SPR.drawText(ctx, "NEXT", L.boardX - 72, previewY() + 18, PAL.yellow, 1);
    for (let c = 0; c < Board.COLS; c++) {
      const t = run.preview[c];
      const x = boardCellX(c), y = previewY();
      ctx.globalAlpha = 0.88;
      if (t) SPR.drawTileFace(ctx, t.type, x, y, L.tile, false, G.time);
      ctx.globalAlpha = 1;
    }

    // board well (cutout already painted the tray in drawBoardFrame)
    if (!(global.CUTOUT && CUTOUT.drawBoardFrame)) {
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(L.boardX - 8, L.boardY - 8, Board.COLS * L.cell + 8, Board.ROWS * L.cell + 8);
    ctx.strokeStyle = "rgba(200,200,212,0.3)";
    ctx.strokeRect(L.boardX - 8, L.boardY - 8, Board.COLS * L.cell + 8, Board.ROWS * L.cell + 8);
    }

    const ho = G.hover;
    if (ho && ho.meta && ho.meta.axis === "row" && G.combatPhase === "idle") {
      ctx.fillStyle = "rgba(255,212,0,0.10)";
      ctx.fillRect(L.boardX - 2, boardCellY(ho.meta.index) - 2, Board.COLS * L.cell, L.tile + 4);
    }
    if (ho && ho.meta && ho.meta.axis === "col" && G.combatPhase === "idle") {
      ctx.fillStyle = "rgba(0,232,255,0.10)";
      ctx.fillRect(boardCellX(ho.meta.index) - 2, L.boardY - 2, L.tile + 4, Board.ROWS * L.cell);
    }

    const flashSet = {};
    G.flashCells.forEach(function (f) { flashSet[f.r + "," + f.c] = f; });

    // clip board + wrap gutter
    ctx.save();
    ctx.beginPath();
    ctx.rect(L.boardX - 6, L.boardY - 6, Board.COLS * L.cell + 4, Board.ROWS * L.cell + 4);
    ctx.clip();

    const anim = !!AN();
    if (anim) drawMatchGlow(ctx, false);
    function paintTile(r, c, x, y, tf) {
      const t = run.board[r][c];
      if (!t) return;
      const fl = flashSet[r + "," + c];
      if (anim && tf && (tf.sx !== 1 || tf.sy !== 1 || tf.rot !== 0 || fl)) {
        // paper tile: pivot around its center, then draw normally
        const cx = x + L.tile / 2, cy = y + L.tile / 2;
        let s = 1, rr = tf.rot;
        if (fl && !reducedFX()) {
          const ft = G.flashT || 0;
          s = ft < 0.12 ? 1 + 0.28 * Math.sin(ft / 0.12 * Math.PI / 2) : 1.12 + Math.sin(G.time * 22) * 0.05;
          rr += Math.sin(G.time * 30 + r * 1.3 + c) * 0.07;
        }
        ctx.save();
        ctx.translate(cx, cy); ctx.rotate(rr); ctx.scale(tf.sx * s, tf.sy * s); ctx.translate(-cx, -cy);
        if (fl && fl.ult && !reducedFX() && SPR.drawGlow) SPR.drawGlow(ctx, "yellow", x - 8, y - 8, L.tile + 16, 0.9);
        SPR.drawTileFace(ctx, t.type, x, y, L.tile, t.locked, G.time);
        ctx.restore();
        return;
      }
      // glow for ember / spark / wild
      if (!reducedFX() && (t.type === "ember" || t.type === "spark" || t.type === "wild") && SPR.drawGlow) {
        const pulse = 0.45 + Math.sin(G.time * 8 + r + c) * 0.2;
        SPR.drawGlow(ctx, t.type === "wild" ? "yellow" : t.type, x, y, L.tile, pulse);
      }
      if (fl) {
        ctx.save();
        const pulse = 1 + Math.sin(G.time * 22) * 0.12;
        ctx.translate(x + L.tile / 2, y + L.tile / 2);
        ctx.scale(pulse, pulse);
        ctx.translate(-(x + L.tile / 2), -(y + L.tile / 2));
        if (fl.ult && !reducedFX() && SPR.drawGlow) {
          SPR.drawGlow(ctx, "yellow", x - 8, y - 8, L.tile + 16, 0.9);
        }
        SPR.drawTileFace(ctx, t.type, x, y, L.tile, t.locked, G.time);
        ctx.restore();
        // pop ring
        ctx.strokeStyle = fl.ult ? PAL.yellow : (SPR.TILE_COLOR[t.type] || PAL.yellow);
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2;
        const rr = L.tile / 2 + 6 + Math.sin(G.time * 16) * 3;
        ctx.beginPath();
        ctx.arc(x + L.tile / 2, y + L.tile / 2, rr, 0, Math.PI * 2);
        ctx.stroke();
        ctx.globalAlpha = 1;
      } else {
        SPR.drawTileFace(ctx, t.type, x, y, L.tile, t.locked, G.time);
      }
    }

    const a = G.slideAnim || (G.drag && G.drag.off ? G.drag : null);
    for (let r = 0; r < Board.ROWS; r++) {
      for (let c = 0; c < Board.COLS; c++) {
        const pos = tileScreenPos(r, c);
        paintTile(r, c, pos.x, pos.y, pos);
        // wrap copies during a slide
        if (a && a.axis === "row" && r === a.index) {
          const span = Board.COLS * L.cell;
          paintTile(r, c, pos.x + span, pos.y, pos);
          paintTile(r, c, pos.x - span, pos.y, pos);
        } else if (a && a.axis === "col" && c === a.index) {
          const span = Board.ROWS * L.cell;
          paintTile(r, c, pos.x, pos.y + span, pos);
          paintTile(r, c, pos.x, pos.y - span, pos);
        }
      }
    }
    if (anim) drawMatchGlow(ctx, true);
    ctx.restore();

    // tap-tap selection and the line being dragged
    drawBoardTouch(ctx);

    // Arrows (phones slide by dragging instead; the arrows would be far below 44px there)
    if (global.TOUCH && TOUCH.compact()) return;
    const canMove = G.combatPhase === "idle" && run.hero.moves > 0;
    for (let r = 0; r < Board.ROWS; r++) {
      const ay = boardCellY(r) + (L.tile - L.arrow) / 2;
      const lx = L.boardX - L.arrow - 10;
      const rx = L.boardX + Board.COLS * L.cell - (L.cell - L.tile) + 8;
      const hL = pointIn(G.mouse.x, G.mouse.y, lx, ay, L.arrow, L.arrow);
      const hR = pointIn(G.mouse.x, G.mouse.y, rx, ay, L.arrow, L.arrow);
      SPR.drawArrow(ctx, lx, ay, "L", hL, !canMove);
      SPR.drawArrow(ctx, rx, ay, "R", hR, !canMove);
      hit("rowL" + r, lx, ay, L.arrow, L.arrow, function () { trySlide("row", r, -1); }, { axis: "row", index: r, dir: -1 });
      hit("rowR" + r, rx, ay, L.arrow, L.arrow, function () { trySlide("row", r, 1); }, { axis: "row", index: r, dir: 1 });
    }
    for (let c = 0; c < Board.COLS; c++) {
      const ax = boardCellX(c) + (L.tile - L.arrow) / 2;
      const uy = L.boardY - L.arrow - 4;
      const dy = L.boardY + Board.ROWS * L.cell - (L.cell - L.tile) + 6;
      const hU = pointIn(G.mouse.x, G.mouse.y, ax, uy, L.arrow, L.arrow);
      const hD = pointIn(G.mouse.x, G.mouse.y, ax, dy, L.arrow, L.arrow);
      SPR.drawArrow(ctx, ax, uy, "U", hU, !canMove);
      SPR.drawArrow(ctx, ax, dy, "D", hD, !canMove);
      hit("colU" + c, ax, uy, L.arrow, L.arrow, function () { trySlide("col", c, -1); }, { axis: "col", index: c, dir: -1 });
      hit("colD" + c, ax, dy, L.arrow, L.arrow, function () { trySlide("col", c, 1); }, { axis: "col", index: c, dir: 1 });
    }
  }

  function drawBoardTouch(ctx) {
    const L = LAYOUT;
    const d = G.drag;
    if (d && d.axis) {
      ctx.save();
      ctx.strokeStyle = "#c9a030"; ctx.lineWidth = 3; ctx.setLineDash([7, 5]);
      if (d.axis === "row") ctx.strokeRect(L.boardX - 4, boardCellY(d.index) - 3, Board.COLS * L.cell - (L.cell - L.tile) + 8, L.tile + 6);
      else ctx.strokeRect(boardCellX(d.index) - 3, L.boardY - 4, L.tile + 6, Board.ROWS * L.cell - (L.cell - L.tile) + 8);
      ctx.restore();
    }
    const sel = G.tapSel;
    if (sel && G.combatPhase === "idle") {
      ctx.save();
      // faint guides along the row and column it can slide
      ctx.fillStyle = "rgba(226,200,74,0.16)";
      ctx.fillRect(L.boardX - 2, boardCellY(sel.r) - 2, Board.COLS * L.cell - (L.cell - L.tile) + 4, L.tile + 4);
      ctx.fillRect(boardCellX(sel.c) - 2, L.boardY - 2, L.tile + 4, Board.ROWS * L.cell - (L.cell - L.tile) + 4);
      const pulse = reducedFX() ? 0 : Math.sin(G.time * 8) * 1.5;
      ctx.strokeStyle = "#14100c"; ctx.lineWidth = 5;
      ctx.strokeRect(boardCellX(sel.c) - 3 - pulse, boardCellY(sel.r) - 3 - pulse, L.tile + 6 + pulse * 2, L.tile + 6 + pulse * 2);
      ctx.strokeStyle = "#e2c84a"; ctx.lineWidth = 3;
      ctx.strokeRect(boardCellX(sel.c) - 3 - pulse, boardCellY(sel.r) - 3 - pulse, L.tile + 6 + pulse * 2, L.tile + 6 + pulse * 2);
      ctx.restore();
    }
  }

  function pointIn(x, y, rx, ry, rw, rh) {
    return x >= rx && y >= ry && x <= rx + rw && y <= ry + rh;
  }

  function drawPanel(ctx) {
    const run = G.run, hero = run.hero;
    const x = LAYOUT.panelX, y = LAYOUT.panelY, w = LAYOUT.panelW;
    SPR.panel(ctx, x, y, w, 620, PAL.chromeLo);

    SPR.drawText(ctx, hero.className, x + 16, y + 14, PAL.cyan, 2);
    if (hero.flags.rustyCoilActive) SPR.drawText(ctx, "COIL LIVE", x + 200, y + 16, PAL.ember, 1);

    SPR.drawText(ctx, "MANA", x + 16, y + 44, PAL.yellow, 2);
    const colors = ["bone", "ember", "crumb", "butter", "jam", "spark"];
    colors.forEach(function (c, i) {
      const mx = x + 16, my = y + 70 + i * 30;
      // tiny tile icon
      SPR.drawTileFace(ctx, c, mx, my - 2, 18, false, G.time);
      SPR.drawText(ctx, c.toUpperCase(), mx + 24, my + 2, PAL.ink, 1);
      const shown = (G.manaShown && G.manaShown[c] != null) ? G.manaShown[c] : (hero.mana[c] || 0);
      SPR.manaBar(ctx, mx + 100, my, 150, 12, hero.mana[c] || 0, hero.manaMax, c, G.time, shown);
      SPR.drawText(ctx, String(hero.mana[c] || 0), mx + 256, my + 2, PAL.chrome, 1);
    });

    let sy = y + 258;
    SPR.drawText(ctx, "SPELLS", x + 16, sy, PAL.yellow, 2);
    sy += 24;
    (hero.spells || []).forEach(function (sp, i) {
      const afford = canAfford(hero, sp.cost);
      const bx = x + 12, by = sy, bw = w - 24, bh = 50;
      const hv = pointIn(G.mouse.x, G.mouse.y, bx, by, bw, bh);
      ctx.fillStyle = hv && afford ? "rgba(255,212,0,0.18)" : "rgba(0,0,0,0.45)";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = afford ? PAL.yellow : PAL.chromeLo;
      ctx.lineWidth = hv && afford ? 2 : 1;
      ctx.strokeRect(bx, by, bw, bh);
      SPR.drawIcon(ctx, sp.id, bx + 6, by + 7, 34);
      SPR.drawText(ctx, sp.name, bx + 46, by + 8, afford ? PAL.yellow : PAL.muted, 2);
      SPR.drawText(ctx, costLabel(sp.cost), bx + 46, by + 28, afford ? PAL.chrome : PAL.muted, 1);
      if (G.combatPhase === "idle") {
        hit("spell" + i, bx, by, bw, bh, function () { castSpell(sp); });
      }
      sy += 56;
    });

    SPR.drawText(ctx, "ITEMS", x + 16, sy, PAL.yellow, 2);
    sy += 24;
    (hero.items || []).forEach(function (it, i) {
      const bx = x + 12, by = sy, bw = w - 24, bh = 42;
      const hv = pointIn(G.mouse.x, G.mouse.y, bx, by, bw, bh);
      ctx.fillStyle = hv ? "rgba(255,212,0,0.18)" : "rgba(0,0,0,0.45)";
      ctx.fillRect(bx, by, bw, bh);
      ctx.strokeStyle = hv ? PAL.yellow : PAL.chrome;
      ctx.strokeRect(bx, by, bw, bh);
      SPR.drawIcon(ctx, it.id, bx + 6, by + 5, 32);
      const ch = it.id === "golden_toast" ? "AUTO" : ("x" + it.charges);
      SPR.drawText(ctx, it.name, bx + 44, by + 12, PAL.ink, 2);
      SPR.drawText(ctx, ch, bx + bw - 64, by + 12, PAL.yellow, 2);
      if (G.combatPhase === "idle") {
        hit("item" + i, bx, by, bw, bh, function () { useItem(it); });
      }
      sy += 48;
    });
    if (!hero.items.length) {
      SPR.drawText(ctx, "NONE", x + 16, sy, PAL.muted, 1);
      sy += 24;
    }

    const ebx = x + 12, eby = y + 560, ebw = w - 24, ebh = 44;
    const canEnd = G.combatPhase === "idle";
    const eh = pointIn(G.mouse.x, G.mouse.y, ebx, eby, ebw, ebh);
    SPR.drawButton(ctx, ebx, eby, ebw, ebh, "END TURN", eh, canEnd, 3);
    if (canEnd) hit("end", ebx, eby, ebw, ebh, function () { endPlayerTurn(); beep(200, 0.08); });

    let ly = 680;
    G.log.slice(0, 3).forEach(function (e, i) {
      ctx.globalAlpha = 1 - i * 0.25;
      SPR.drawText(ctx, e.msg, 16, ly, PAL.chrome, 1);
      ctx.globalAlpha = 1;
      ly += 12;
    });
  }

  function costLabel(cost) {
    if (!cost) return "";
    return Object.keys(cost).map(function (k) { return cost[k] + " " + k.toUpperCase(); }).join("  ");
  }

  function drawLoot(ctx) {
    if (global.CUTOUT && CUTOUT.drawCraftScreen) return CUTOUT.drawCraftScreen(ctx, "loot", G, { hit: hit, record: recordBox, text: textBox, pickLoot: function (i) { pickLoot(i); beep(600, 0.1); } });
    ctx.fillStyle = "rgba(0,0,0,0.76)";
    ctx.fillRect(0, 0, W, H);
    SPR.drawTextGlitch(ctx, "SIGNAL LOOT", 450, 86, PAL.yellow, 5, G.time);
    SPR.drawText(ctx, "PICK ONE", 560, 148, PAL.chrome, 3);
    (G.loot || []).forEach(function (o, i) {
      const x = 180 + i * 320, y = 210, w = 290, h = 340;
      const hv = pointIn(G.mouse.x, G.mouse.y, x, y, w, h);
      SPR.panel(ctx, x, y, w, h, hv ? PAL.yellow : PAL.chrome, { thick: hv });
      SPR.drawIcon(ctx, o.def.id, x + 110, y + 36, 64);
      SPR.drawText(ctx, o.kind.toUpperCase(), x + 16, y + 110, PAL.muted, 2);
      SPR.drawText(ctx, o.def.name, x + 16, y + 140, PAL.yellow, 3);
      wrapText(ctx, o.def.desc, x + 16, y + 186, 258, 2, PAL.ink);
      if (o.kind === "spell") {
        SPR.drawText(ctx, "COST  " + costLabel(o.def.cost), x + 16, y + 292, PAL.cyan, 2);
      } else {
        SPR.drawText(ctx, "CHARGES  " + (o.def.charges || 1), x + 16, y + 292, PAL.cyan, 2);
      }
      hit("loot" + i, x, y, w, h, function () { pickLoot(i); beep(600, 0.1); });
    });
  }

  function drawTransition(ctx) {
    if (global.CUTOUT && CUTOUT.drawCraftScreen) return CUTOUT.drawCraftScreen(ctx, "transition", G, { hit: hit, record: recordBox, text: textBox, pickLoot: function (i) { pickLoot(i); beep(600, 0.1); } });
    // Dramatic zoom + static CRT
    const t = G.transition.t || 0;
    const zoom = 1 + Math.min(0.35, t * 0.22);
    ctx.save();
    ctx.translate(W / 2, H / 2);
    ctx.scale(zoom, zoom);
    ctx.translate(-W / 2, -H / 2);
    SPR.drawTV(ctx, 160, 50, 960, 540, G.time * 4 + t * 10, G.transition.caption || "NO SIGNAL", true);
    ctx.restore();
    // white flash near the end
    if (t > 1.7) {
      ctx.fillStyle = "#fff";
      ctx.globalAlpha = (t - 1.7) / 0.4;
      ctx.fillRect(0, 0, W, H);
      ctx.globalAlpha = 1;
    }
    // RGB bars
    if (t < 0.4) {
      ctx.globalAlpha = 1 - t / 0.4;
      ctx.fillStyle = PAL.cyan;
      ctx.fillRect(0, 0, W, H / 3);
      ctx.fillStyle = PAL.yellow;
      ctx.fillRect(0, H / 3, W, H / 3);
      ctx.fillStyle = PAL.red;
      ctx.fillRect(0, 2 * H / 3, W, H / 3);
      ctx.globalAlpha = 1;
    }
  }

  function drawDeath(ctx) {
    if (global.CUTOUT && CUTOUT.drawCraftScreen) return CUTOUT.drawCraftScreen(ctx, "death", G, { hit: hit, record: recordBox, text: textBox, pickLoot: function (i) { pickLoot(i); beep(600, 0.1); } });
    SPR.drawTV(ctx, 180, 60, 920, 430, G.time, "THE BROADCAST SWALLOWED YOU", true);
    SPR.drawTextGlitch(ctx, "SIGNAL LOST", 400, 220, PAL.red, 6, G.time);
    const bx = 480, by = 560, bw = 320, bh = 56;
    const hv = pointIn(G.mouse.x, G.mouse.y, bx, by, bw, bh);
    SPR.drawButton(ctx, bx, by, bw, bh, "RESTART", hv, true, 4);
    hit("restart", bx, by, bw, bh, function () {
      G.run = null;
      G.screen = "HERO_SELECT";
    });
  }

  function drawVictory(ctx) {
    if (global.CUTOUT && CUTOUT.drawCraftScreen) return CUTOUT.drawCraftScreen(ctx, "victory", G, { hit: hit, record: recordBox, text: textBox, pickLoot: function (i) { pickLoot(i); beep(600, 0.1); } });
    SPR.drawTV(ctx, 180, 60, 920, 410, G.time, "YOU WALKED THROUGH THE STATIC", true);
    SPR.drawTextGlitch(ctx, "HIVE SKULL", 390, 200, PAL.yellow, 6, G.time);
    SPR.drawText(ctx, "DISCONNECTED", 430, 280, PAL.cyan, 5);
    const bx = 480, by = 560, bw = 320, bh = 56;
    const hv = pointIn(G.mouse.x, G.mouse.y, bx, by, bw, bh);
    SPR.drawButton(ctx, bx, by, bw, bh, "PLAY AGAIN", hv, true, 3);
    hit("again", bx, by, bw, bh, function () {
      G.run = null;
      G.screen = "HERO_SELECT";
    });
  }


  // ---------- Public API ----------
  const API = {
    boot: boot,
    startRun: startRun,
    trySlide: trySlide,
    endPlayerTurn: endPlayerTurn,
    G: G,
    ENEMY_DEFS: ENEMY_DEFS,
    FLOOR1: FLOOR1,
    LAYOUT: LAYOUT
  };

  global.Game = API;
  global.__CRUMB = {
    stylePreview: function (list) {
      // Arrange Crust Gremlin, Butter Slime, and Hive Skull on stage for a style shot.
      if (!G.run) startRun(0);
      const run = G.run;
      if (!run) return;
      G.screen = "COMBAT";
      G.combatPhase = "idle";
      run.roomIndex = 0;
      // Copy rooms so we never mutate the FLOOR1 constant.
      run.rooms = FLOOR1.map(function (r) {
        return Object.assign({}, r, { enemies: (r.enemies || []).slice() });
      });
      run.enemies = [];
      function put(kind, lane, pos) {
        const def = ENEMY_DEFS[kind];
        const en = {
          id: "prev-" + kind,
          kind: def.kind, name: def.name,
          hp: def.hp, maxHp: def.hp, dmg: def.dmg,
          lane: lane, pos: pos == null ? 1 : pos,
          stunned: 0, hit: 0, deathT: 0, intent: { type: "move" },
          elite: !!def.elite, boss: !!def.boss
        };
        run.enemies.push(en);
        return en;
      }
      (list || [["crust_gremlin", 0, 2], ["hive_skull", 1, 1], ["butter_slime", 2, 2]]).forEach(function (e) {
        const en = put(e[0], e[1], e[2]);
        if (e[3]) Object.assign(en, e[3]);
      });
      return run.enemies.length;
    },
    offerLoot: function () { if (!G.run) startRun(0); offerLoot(); },
    startTransition: function (cap) { startTransition(cap || 'NO SIGNAL', null); },
    auditOverlaps: auditOverlaps,
    getBoxes: function () { return G.boxes; },
    getScreen: function () { return G.screen; },
    getPhase: function () { return G.combatPhase; },
    getRun: function () { return G.run; },
    selectHero: function (i) { G.selectedIndex = i; },
    startRun: startRun,
    slide: trySlide,
    endTurn: endPlayerTurn,
    pickLoot: pickLoot,
    gotoRoom: function (i, skip) { if (G.run) enterRoom(i, skip !== false); },
    forceUltimateFx: function (type) {
      type = type || "ember";
      if (global.FX) {
        FX.triggerUlt(type);
        const run = G.run;
        const cells = [];
        if (run) {
          for (let r = 0; r < 2; r++)
            for (let c = 0; c < 4; c++)
              cells.push([r, c]);
          (run.enemies || []).forEach(function (en) {
            if (en.hp <= 0) return;
            cells.forEach(function (cell, i) {
              if (i > 3) return;
              FX.projectile(type,
                boardCellX(cell[1]) + 24, boardCellY(cell[0]) + 24,
                enemyX(en) + 36, enemyY(en) + 36);
            });
            FX.burst(enemyX(en) + 36, enemyY(en) + 36, SPR.TILE_COLOR[type] || PAL.yellow, 20);
          });
          for (let i = 0; i < 8; i++) {
            FX.burst(LAYOUT.boardX + 80 + i * 40, LAYOUT.boardY + 40, SPR.TILE_COLOR[type] || PAL.yellow, 10);
          }
        }
      }
      shake(12);
      G.combatPhase = G.combatPhase || "flash";
    },
    setReduced: function (b) { if (global.FX) FX.setReduced(b); },
    G: G
  };
})(typeof window !== "undefined" ? window : globalThis);
