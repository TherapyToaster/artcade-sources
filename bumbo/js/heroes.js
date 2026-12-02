/**
 * Skullz: Crumb Dungeon — data-driven hero loader.
 * Maps SkulRz PFP tokens to playable heroes.
 * No wallet code, no on-chain calls, no ownership checks.
 *
 * SkulRz mapping:
 *   Body            -> base HP and damage (tight band, not a power ladder)
 *                     plus a class passive on some bodies
 *   Head            -> starting spell
 *   Eye             -> board passive
 *   Elements        -> tile affinity (SkulRth=Bone, SkulEctric=Spark)
 *   Hand, else Acc. -> starting item
 *   Background, Clothes -> cosmetic only
 *   Rarity Rank     -> badge only, NEVER affects power
 *
 * Trait values are trimmed. Missing Hand/Eye/Clothes/Accessories are tolerated.
 * Unknown values fall back to a deterministic hash bucket.
 */
(function (global) {
  function hashStr(s) {
    let h = 2166136261;
    s = String(s == null ? "" : s);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function bucket(s, arr) {
    if (!arr || !arr.length) return null;
    return arr[hashStr(s) % arr.length];
  }

  function trimVal(v) {
    if (v == null) return v;
    if (typeof v === "string") return v.trim();
    return v;
  }

  function normalizeAttrs(token) {
    const a = {};
    const attrs = (token && token.attributes) || [];
    if (Array.isArray(attrs)) {
      for (let i = 0; i < attrs.length; i++) {
        const at = attrs[i] || {};
        const k = String(at.trait_type || at.category || at.name || "").trim();
        if (!k) continue;
        a[k] = trimVal(at.value);
      }
    } else if (attrs && typeof attrs === "object") {
      Object.keys(attrs).forEach(function (k) {
        a[String(k).trim()] = trimVal(attrs[k]);
      });
    }
    return a;
  }

  function clone(o) {
    return o == null ? o : JSON.parse(JSON.stringify(o));
  }

  function itemRef(id, map) {
    if (!id) return null;
    const def = map.items && map.items[id];
    if (!def) return { id: id, name: id, charges: 1, desc: "" };
    return { id: def.id, name: def.name, charges: def.charges || 1, desc: def.desc || "" };
  }

  function spellRef(id, map) {
    if (!id) return null;
    const def = map.spells && map.spells[id];
    if (!def) return { id: id, name: id, cost: {}, desc: "" };
    return { id: def.id, name: def.name, cost: clone(def.cost) || {}, desc: def.desc || "" };
  }

  function passiveRef(id, map) {
    if (!id) return null;
    const def = map.passives && map.passives[id];
    if (!def) return { id: id, name: id, desc: "" };
    return { id: def.id, name: def.name, desc: def.desc || "" };
  }

  function skulrzTokenToHero(token, map, opts) {
    opts = opts || {};
    const traits = normalizeAttrs(token);
    const body = traits["Body"] || "Black";
    const head = traits["Head"] || "";
    const eye = traits["Eye"] || "";
    const elements = traits["Elements"] || "None";
    const hand = traits["Hand"] && traits["Hand"] !== "None" ? traits["Hand"] : null;
    const acc = traits["Accessories"] && traits["Accessories"] !== "None" ? traits["Accessories"] : null;
    const clothes = traits["Clothes"] || "";
    const bg = traits["Background"] || "";
    const rank = traits["Rarity Rank"];

    const bodyTable = (map.skulrz && map.skulrz.body) || {};
    const bodyBuckets = (map.skulrz && map.skulrz.body_buckets) || [
      { className: "Balanced Frame", hp: 21, atk: 2 }
    ];
    const stats = bodyTable[body] || Object.assign({}, bucket(body, bodyBuckets));

    const headTable = (map.skulrz && map.skulrz.head) || {};
    const headBuckets = (map.skulrz && map.skulrz.head_buckets) || ["flash_toast", "bone_rattle", "grave_shuffle", "ice_shard"];
    const spellId = (head && headTable[head]) || bucket(head || "default", headBuckets);

    const eyeTable = (map.skulrz && map.skulrz.eye) || {};
    const eyeBuckets = (map.skulrz && map.skulrz.eye_buckets) || ["focus_lens"];
    const eyePassiveId = eye ? (eyeTable[eye] || bucket(eye, eyeBuckets)) : null;

    const bodyPassiveTable = (map.skulrz && map.skulrz.body_passive) || {};
    const bodyPassiveId = bodyPassiveTable[body] || null;

    const handTable = (map.skulrz && map.skulrz.hand) || {};
    const accTable = (map.skulrz && map.skulrz.accessories) || {};
    const itemBuckets = (map.skulrz && map.skulrz.item_buckets) || ["oven_mitt"];
    let itemId = null;
    if (hand) itemId = (hand in handTable) ? handTable[hand] : bucket(hand, itemBuckets);
    else if (acc) itemId = (acc in accTable) ? accTable[acc] : bucket(acc, itemBuckets);

    const elTable = (map.skulrz && map.skulrz.elements) || {};
    const elPassiveId = elTable[elements] || null;

    const passives = [];
    if (bodyPassiveId) passives.push(passiveRef(bodyPassiveId, map));
    if (eyePassiveId) passives.push(passiveRef(eyePassiveId, map));
    if (elPassiveId) passives.push(passiveRef(elPassiveId, map));

    const localPortraits = opts.localPortraits || {};
    const name = token.name || "SkulRz";
    const portrait = localPortraits[name] || opts.portrait || token.image || null;

    // Rarity Rank is attached for the badge ONLY. It is never read by combat math.
    return {
      id: opts.id || ("skulrz-" + String(name).replace(/\s+/g, "-").toLowerCase()),
      collection: "SkulRz PFP",
      name: name,
      className: stats.className,
      hp: stats.hp,
      maxHp: stats.hp,
      atk: stats.atk,
      movesPerTurn: 2,
      startingSpell: spellRef(spellId, map),
      startingItem: itemRef(itemId, map),
      passives: passives.filter(Boolean),
      affinity: elements === "None" ? null : elements,
      cosmetics: {
        background: bg,
        clothes: clothes,
        body: body,
        head: head,
        eye: eye,
        hand: hand || "",
        accessories: acc || "",
        elements: elements,
        portrait: portrait
      },
      traits: traits,
      rarityRank: rank == null || rank === "" ? null : Number(rank),
      portrait: portrait,
      imageUrl: token.image || null,
      source: "skulrz"
    };
  }

  function instantiateHero(hero) {
    const h = clone(hero);
    h.maxHp = h.hp;
    h.mana = { bone: 0, ember: 0, crumb: 0, butter: 0, jam: 0, spark: 0 };
    h.manaMax = 8;
    h.moves = h.movesPerTurn || 2;
    h.movesMax = h.movesPerTurn || 2;
    h.items = [];
    h.spells = [];
    if (h.startingItem) {
      h.items.push(clone(h.startingItem));
    }
    if (h.startingSpell) {
      h.spells.push(clone(h.startingSpell));
    }
    h.flags = {
      ovenMittArmed: false,
      rustyCoilActive: false,
      goldenToast: h.items.some(function (it) { return it.id === "golden_toast"; }),
      redlineUsed: false,
      firstMatchManaUsed: false
    };
    h.hasPassive = function (id) {
      return (h.passives || []).some(function (p) { return p && p.id === id; });
    };
    return h;
  }

  async function fetchJson(path) {
    if (typeof fetch !== "function") {
      const fs = require("fs");
      const p = require("path");
      const full = p.isAbsolute(path) ? path : p.join(__dirname, "..", path);
      return JSON.parse(fs.readFileSync(full, "utf8"));
    }
    // Prefer embedded data so file:// works with no server.
    if (global.GAME_DATA) {
      if (path.indexOf("trait_map") !== -1 && global.GAME_DATA.traitMap) return clone(global.GAME_DATA.traitMap);
      if (path.indexOf("heroes.json") !== -1 && global.GAME_DATA.heroes) return clone(global.GAME_DATA.heroes);
      if (path.indexOf("skulrz_traits") !== -1 && global.GAME_DATA.skulrz) return clone(global.GAME_DATA.skulrz);
    }
    const res = await fetch(path);
    if (!res.ok) throw new Error("Failed to load " + path + " (" + res.status + ")");
    return res.json();
  }

  async function loadAllHeroes(opts) {
    opts = opts || {};
    const base = opts.base || "data/";
    const map = opts.traitMap || await fetchJson(base + "trait_map.json");
    const heroesFile = opts.heroesFile || await fetchJson(base + "heroes.json");
    let skulrzFile = opts.skulrzFile || null;
    if (!skulrzFile) {
      try {
        skulrzFile = await fetchJson(base + "skulrz_traits.json");
      } catch (err) {
        console.warn("SkulRz traits not loaded:", err && err.message);
        skulrzFile = { tokens: [], token_count: 0 };
      }
    }

    const localPortraits = (heroesFile && heroesFile.skulrz_local_portraits) || {};

    const tokens = (skulrzFile && skulrzFile.tokens) || [];
    const byName = {};
    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i] && tokens[i].name) byName[tokens[i].name] = tokens[i];
    }

    const sampleNames = heroesFile.skulrz_sample_names || [];
    const skulrzSamples = [];
    for (let i = 0; i < sampleNames.length; i++) {
      const tok = byName[sampleNames[i]];
      if (!tok) {
        console.warn("SkulRz sample not found:", sampleNames[i]);
        continue;
      }
      skulrzSamples.push(skulrzTokenToHero(tok, map, { localPortraits: localPortraits }));
    }

    function loadSkulrzByName(name) {
      const tok = byName[name];
      if (!tok) return null;
      return skulrzTokenToHero(tok, map, { localPortraits: localPortraits });
    }

    function loadAnySkulrzToken(token) {
      return skulrzTokenToHero(token, map, { localPortraits: localPortraits });
    }

    function loadSkulrzByIndex(i) {
      const tok = tokens[i];
      if (!tok) return null;
      return skulrzTokenToHero(tok, map, { localPortraits: localPortraits });
    }

    return {
      traitMap: map,
      skulrzSamples: skulrzSamples,
      heroes: skulrzSamples.slice(),
      allSkulrzTokens: tokens,
      loadSkulrzByName: loadSkulrzByName,
      loadSkulrzByIndex: loadSkulrzByIndex,
      skulrzTokenToHero: loadAnySkulrzToken,
      localPortraits: localPortraits
    };
  }

  const API = {
    hashStr: hashStr,
    bucket: bucket,
    trimVal: trimVal,
    normalizeAttrs: normalizeAttrs,
    skulrzTokenToHero: skulrzTokenToHero,
    instantiateHero: instantiateHero,
    loadAllHeroes: loadAllHeroes,
    itemRef: itemRef,
    spellRef: spellRef,
    passiveRef: passiveRef
  };

  if (typeof module !== "undefined" && module.exports) module.exports = API;
  global.Heroes = API;
})(typeof window !== "undefined" ? window : globalThis);
