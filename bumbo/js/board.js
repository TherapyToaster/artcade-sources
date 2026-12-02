/**
 * Skullz: Crumb Dungeon — puzzle board logic.
 * DOM-free. Works in the browser and in Node tests.
 *
 * Board is 4 rows x 8 columns. A preview row sits above and feeds refills.
 * A move slides a whole row or column one step and wraps. Locked tiles stay put.
 * Lines of 4+ matching tiles (wilds count as any type) fire. Intersecting
 * same-type matches combine. A combined group of 7+ is an ultimate.
 */
(function (global) {
  const ROWS = 4;
  const COLS = 8;
  const TYPES = ["bone", "ember", "crumb", "butter", "jam", "spark"];
  const WILD = "wild";
  const ALL_TYPES = TYPES.concat([WILD]);

  let _id = 1;
  function makeTile(type, extra) {
    const t = { type: type, locked: false, id: _id++ };
    if (extra) Object.assign(t, extra);
    return t;
  }

  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function next() {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 0x100000000;
    };
  }

  function defaultWeights(affinity) {
    const w = { bone: 16, ember: 16, crumb: 16, butter: 16, jam: 16, spark: 16, wild: 1.2 };
    if (affinity === "SkulRth" || affinity === "bone_affinity") w.bone += 8;
    if (affinity === "SkulEctric" || affinity === "spark_affinity") w.spark += 8;
    return w;
  }

  function pickType(rand, weights) {
    const w = weights || defaultWeights();
    const entries = Object.keys(w).map(function (k) { return [k, w[k]]; });
    let total = 0;
    for (let i = 0; i < entries.length; i++) total += entries[i][1];
    let r = rand() * total;
    for (let i = 0; i < entries.length; i++) {
      r -= entries[i][1];
      if (r <= 0) return entries[i][0];
    }
    return entries[0][0];
  }

  function emptyBoard() {
    const b = [];
    for (let r = 0; r < ROWS; r++) {
      b[r] = [];
      for (let c = 0; c < COLS; c++) b[r][c] = null;
    }
    return b;
  }

  function cloneBoard(board) {
    return board.map(function (row) {
      return row.map(function (t) { return t ? Object.assign({}, t) : null; });
    });
  }

  function sameForType(tile, type) {
    if (!tile) return false;
    return tile.type === WILD || tile.type === type;
  }

  function findMatches(board) {
    const groups = [];

    function collectRuns(type) {
      const runs = [];
      // Horizontal
      for (let r = 0; r < ROWS; r++) {
        let c = 0;
        while (c < COLS) {
          if (!sameForType(board[r][c], type)) { c++; continue; }
          let end = c;
          while (end < COLS && sameForType(board[r][end], type)) end++;
          const len = end - c;
          if (len >= 4) {
            const cells = [];
            let hasType = false;
            for (let x = c; x < end; x++) {
              cells.push([r, x]);
              if (board[r][x] && board[r][x].type === type) hasType = true;
            }
            if (hasType) runs.push(cells);
          }
          c = end;
        }
      }
      // Vertical (a full column of 4 can match)
      for (let c = 0; c < COLS; c++) {
        let r = 0;
        while (r < ROWS) {
          if (!sameForType(board[r][c], type)) { r++; continue; }
          let end = r;
          while (end < ROWS && sameForType(board[end][c], type)) end++;
          const len = end - r;
          if (len >= 4) {
            const cells = [];
            let hasType = false;
            for (let y = r; y < end; y++) {
              cells.push([y, c]);
              if (board[y][c] && board[y][c].type === type) hasType = true;
            }
            if (hasType) runs.push(cells);
          }
          r = end;
        }
      }
      return runs;
    }

    function unionRuns(runs, type) {
      if (!runs.length) return;
      const parent = runs.map(function (_, i) { return i; });
      function find(i) { return parent[i] === i ? i : (parent[i] = find(parent[i])); }
      function union(a, b) { a = find(a); b = find(b); if (a !== b) parent[b] = a; }
      const sets = runs.map(function (cells) {
        const s = new Set();
        for (let i = 0; i < cells.length; i++) s.add(cells[i][0] + "," + cells[i][1]);
        return s;
      });
      for (let i = 0; i < runs.length; i++) {
        for (let j = i + 1; j < runs.length; j++) {
          let hit = false;
          sets[i].forEach(function (k) { if (sets[j].has(k)) hit = true; });
          if (hit) union(i, j);
        }
      }
      const merged = new Map();
      for (let i = 0; i < runs.length; i++) {
        const p = find(i);
        if (!merged.has(p)) merged.set(p, new Set());
        const dest = merged.get(p);
        sets[i].forEach(function (k) { dest.add(k); });
      }
      merged.forEach(function (set) {
        const cells = [];
        set.forEach(function (k) {
          const p = k.split(",");
          cells.push([+p[0], +p[1]]);
        });
        cells.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
        groups.push({
          type: type,
          cells: cells,
          length: cells.length,
          ultimate: cells.length >= 7
        });
      });
    }

    for (let i = 0; i < TYPES.length; i++) {
      unionRuns(collectRuns(TYPES[i]), TYPES[i]);
    }

    // All-wild runs of 4+ that are not already part of a typed match.
    // Treat them as a spark match (a wild skull hums with leftover current).
    const claimed = new Set();
    for (let g = 0; g < groups.length; g++) {
      const cells = groups[g].cells;
      for (let i = 0; i < cells.length; i++) claimed.add(cells[i][0] + "," + cells[i][1]);
    }
    function isWild(r, c) {
      return board[r] && board[r][c] && board[r][c].type === WILD;
    }
    function allWildRun(cells) {
      for (let i = 0; i < cells.length; i++) {
        if (claimed.has(cells[i][0] + "," + cells[i][1])) return false;
        if (!isWild(cells[i][0], cells[i][1])) return false;
      }
      return true;
    }
    const wildRuns = [];
    for (let r = 0; r < ROWS; r++) {
      let c = 0;
      while (c < COLS) {
        if (!isWild(r, c)) { c++; continue; }
        let end = c;
        while (end < COLS && isWild(r, end)) end++;
        if (end - c >= 4) {
          const cells = [];
          for (let x = c; x < end; x++) cells.push([r, x]);
          if (allWildRun(cells)) wildRuns.push(cells);
        }
        c = end;
      }
    }
    for (let c = 0; c < COLS; c++) {
      let r = 0;
      while (r < ROWS) {
        if (!isWild(r, c)) { r++; continue; }
        let end = r;
        while (end < ROWS && isWild(end, c)) end++;
        if (end - r >= 4) {
          const cells = [];
          for (let y = r; y < end; y++) cells.push([y, c]);
          if (allWildRun(cells)) wildRuns.push(cells);
        }
        r = end;
      }
    }
    unionRuns(wildRuns, "spark");

    return groups;
  }

  function hasAnyMatch(board) {
    return findMatches(board).length > 0;
  }

  function generateBoard(rand, weights) {
    const board = emptyBoard();
    const preview = [];
    const w = weights || defaultWeights();
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let tries = 0;
        do {
          board[r][c] = makeTile(pickType(rand, w));
          // Temporarily avoid wilds on generate to reduce opening matches,
          // but still allow a rare wild if it doesn't complete a 4-run.
          tries++;
        } while (tries < 24 && hasAnyMatch(board));
        if (hasAnyMatch(board)) {
          // Forced: pick a type that doesn't complete a run.
          for (let i = 0; i < TYPES.length; i++) {
            board[r][c] = makeTile(TYPES[i]);
            if (!hasAnyMatch(board)) break;
          }
        }
      }
    }
    for (let c = 0; c < COLS; c++) preview[c] = makeTile(pickType(rand, w));
    return { board: board, preview: preview };
  }

  function slideRow(board, row, dir) {
    // dir: -1 left, +1 right. Locked tiles stay; others wrap around them.
    if (row < 0 || row >= ROWS) return false;
    const old = board[row].slice();
    const movers = [];
    for (let c = 0; c < COLS; c++) {
      if (!(old[c] && old[c].locked)) movers.push(old[c]);
    }
    if (movers.length === 0) return false;
    if (dir > 0) movers.unshift(movers.pop());
    else movers.push(movers.shift());
    let mi = 0;
    for (let c = 0; c < COLS; c++) {
      if (old[c] && old[c].locked) board[row][c] = old[c];
      else board[row][c] = movers[mi++];
    }
    return true;
  }

  function slideCol(board, col, dir) {
    // dir: -1 up, +1 down.
    if (col < 0 || col >= COLS) return false;
    const old = [];
    for (let r = 0; r < ROWS; r++) old[r] = board[r][col];
    const movers = [];
    for (let r = 0; r < ROWS; r++) {
      if (!(old[r] && old[r].locked)) movers.push(old[r]);
    }
    if (movers.length === 0) return false;
    if (dir > 0) movers.unshift(movers.pop());
    else movers.push(movers.shift());
    let mi = 0;
    for (let r = 0; r < ROWS; r++) {
      if (old[r] && old[r].locked) board[r][col] = old[r];
      else board[r][col] = movers[mi++];
    }
    return true;
  }

  function clearCells(board, cells) {
    for (let i = 0; i < cells.length; i++) {
      const r = cells[i][0], c = cells[i][1];
      if (board[r]) board[r][c] = null;
    }
  }

  function applyGravityAndRefill(board, preview, rand, weights) {
    const w = weights || defaultWeights();
    const dropped = [];
    for (let c = 0; c < COLS; c++) {
      const stack = [];
      for (let r = 0; r < ROWS; r++) {
        if (board[r][c]) stack.push(board[r][c]);
      }
      for (let r = 0; r < ROWS; r++) board[r][c] = null;
      let write = ROWS - 1;
      for (let i = stack.length - 1; i >= 0; i--) {
        board[write][c] = stack[i];
        write--;
      }
      while (write >= 0) {
        const incoming = preview[c] || makeTile(pickType(rand, w));
        board[write][c] = incoming;
        dropped.push({ row: write, col: c, tile: incoming });
        preview[c] = makeTile(pickType(rand, w));
        write--;
      }
    }
    return dropped;
  }

  function matchEffect(match) {
    const n = match.length;
    const ult = !!match.ultimate;
    const t = match.type;
    const effect = { type: t, length: n, ultimate: ult, needsTarget: false, needsLane: false };
    if (t === "bone") {
      if (ult) { effect.kind = "bone_rain"; effect.hits = 2; effect.allEnemies = true; }
      else { effect.kind = "hits"; effect.hits = n >= 6 ? 3 : n >= 5 ? 2 : 1; effect.needsTarget = true; }
    } else if (t === "ember") {
      if (ult) { effect.kind = "ember_wave"; effect.damage = n >= 8 ? 4 : 3; effect.allEnemies = true; }
      else { effect.kind = "smash"; effect.damage = n >= 6 ? 5 : n >= 5 ? 3 : 1; effect.needsTarget = true; }
    } else if (t === "crumb") {
      if (ult) { effect.kind = "full_heal"; effect.heal = Infinity; }
      else { effect.kind = "heal"; effect.heal = n >= 6 ? 7 : n >= 5 ? 5 : 3; }
    } else if (t === "butter") {
      if (ult) { effect.kind = "butter_all"; effect.barriers = 1; effect.allLanes = true; }
      else { effect.kind = "barrier"; effect.barriers = n >= 6 ? 3 : n >= 5 ? 2 : 1; effect.needsLane = true; }
    } else if (t === "jam") {
      if (ult) { effect.kind = "jam_all"; effect.stun = true; effect.allEnemies = true; }
      else { effect.kind = "stun"; effect.stun = true; effect.needsTarget = true; }
    } else if (t === "spark") {
      if (ult) { effect.kind = "spark_ult"; effect.moves = 3; }
      else { effect.kind = "moves"; effect.moves = n >= 6 ? 2 : 1; }
    }
    effect.mana = ult ? 4 : n >= 6 ? 3 : n >= 5 ? 2 : 1;
    return effect;
  }

  function lockTile(board, r, c) {
    if (board[r] && board[r][c]) {
      board[r][c].locked = true;
      return true;
    }
    return false;
  }

  function unlockAll(board) {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        if (board[r][c]) board[r][c].locked = false;
  }

  function rerollRow(board, row, rand, weights) {
    const w = weights || defaultWeights();
    for (let c = 0; c < COLS; c++) {
      const wasLocked = board[row][c] && board[row][c].locked;
      board[row][c] = makeTile(pickType(rand, w));
      if (wasLocked) board[row][c].locked = true;
    }
  }

  function convertTile(board, r, c, type) {
    if (board[r] && board[r][c]) {
      board[r][c].type = type;
      return true;
    }
    return false;
  }

  function randomEmptyOrAny(board, rand, preferNonWild) {
    const cells = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++)
        if (board[r][c] && (!preferNonWild || board[r][c].type !== WILD) && !board[r][c].locked)
          cells.push([r, c]);
    if (!cells.length) return null;
    return cells[Math.floor(rand() * cells.length)];
  }

  function neighbors(r, c) {
    const out = [];
    if (r > 0) out.push([r - 1, c]);
    if (r < ROWS - 1) out.push([r + 1, c]);
    if (c > 0) out.push([r, c - 1]);
    if (c < COLS - 1) out.push([r, c + 1]);
    return out;
  }

  function shuffleBoard(board, rand) {
    const tiles = [];
    const slots = [];
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        if (board[r][c] && board[r][c].locked) continue;
        tiles.push(board[r][c]);
        slots.push([r, c]);
      }
    for (let i = tiles.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = tiles[i];
      tiles[i] = tiles[j];
      tiles[j] = tmp;
    }
    for (let i = 0; i < slots.length; i++) {
      board[slots[i][0]][slots[i][1]] = tiles[i];
    }
  }

  const API = {
    ROWS: ROWS,
    COLS: COLS,
    TYPES: TYPES,
    WILD: WILD,
    ALL_TYPES: ALL_TYPES,
    makeTile: makeTile,
    rng: rng,
    defaultWeights: defaultWeights,
    pickType: pickType,
    emptyBoard: emptyBoard,
    cloneBoard: cloneBoard,
    findMatches: findMatches,
    hasAnyMatch: hasAnyMatch,
    generateBoard: generateBoard,
    slideRow: slideRow,
    slideCol: slideCol,
    clearCells: clearCells,
    applyGravityAndRefill: applyGravityAndRefill,
    matchEffect: matchEffect,
    lockTile: lockTile,
    unlockAll: unlockAll,
    rerollRow: rerollRow,
    convertTile: convertTile,
    randomEmptyOrAny: randomEmptyOrAny,
    neighbors: neighbors,
    shuffleBoard: shuffleBoard
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  global.Board = API;
})(typeof window !== "undefined" ? window : globalThis);
