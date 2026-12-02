const fs = require('fs');
const path = require('path');
const H = require('../js/heroes.js');

(async function () {
  let fails = 0;
  function assert(c, m) { if (!c) { fails++; console.error('FAIL:', m); } else console.log('  ok:', m); }

  const map = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/trait_map.json'), 'utf8'));
  const heroesFile = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/heroes.json'), 'utf8'));
  const skulrz = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/skulrz_traits.json'), 'utf8'));

  const mapKeys = Object.keys(map);
  const heroFileKeys = Object.keys(heroesFile);
  assert(mapKeys.indexOf('skulrz') !== -1 && mapKeys.length === 5, 'trait map has only the SkulRz collection block, keys=' + mapKeys.join(','));
  assert(heroFileKeys.indexOf('skulrz_sample_names') !== -1 && heroFileKeys.every(k => k.indexOf('skulrz') === 0 || k === 'collection_note'), 'heroes file is SkulRz-only, keys=' + heroFileKeys.join(','));
  assert(heroesFile.skulrz_sample_names.length === 8, '8 SkulRz samples listed, got ' + heroesFile.skulrz_sample_names.length);
  assert(heroesFile.skulrz_sample_names[0] === 'SkulRz PFP #4343', 'first sample is the default #4343');

  const pack = await H.loadAllHeroes({ traitMap: map, heroesFile: heroesFile, skulrzFile: skulrz });
  assert(Array.isArray(pack.skulrzSamples) && Array.isArray(pack.heroes) && Array.isArray(pack.allSkulrzTokens), 'loader exposes the SkulRz hero pack');
  assert(pack.skulrzSamples.length === 8, '8 SkulRz samples, got ' + pack.skulrzSamples.length);
  assert(pack.heroes.length === 8, '8 heroes on select screen, got ' + pack.heroes.length);
  assert(pack.heroes.every(h => h.source === 'skulrz' && h.collection === 'SkulRz PFP'), 'every select hero is SkulRz');

  const def = pack.heroes[0];
  assert(def.name === 'SkulRz PFP #4343', 'default hero is SkulRz PFP #4343');
  assert(def.className === 'Stitch Frame' && def.hp === 23 && def.atk === 1, 'Zomby body stats');
  assert(def.startingSpell && def.startingSpell.id === 'bone_rattle', 'Meat head -> Bone Rattle');
  assert(def.affinity === 'SkulEctric', 'only SkulEctric sample is the default');
  assert(def.passives.some(p => p.id === 'ooze'), 'Zomby body remaps to ooze');
  assert(def.passives.some(p => p.id === 'sticky_jam'), 'Pink eye -> Sticky Jam');
  assert(def.passives.some(p => p.id === 'spark_affinity'), 'SkulEctric spark affinity');
  assert(!!def.portrait && def.portrait.indexOf('skulrz-4343') !== -1, 'local portrait for default');

  // Variety across the 8 featured samples: Body, Head, Elements
  const bodies = new Set(pack.heroes.map(h => h.traits.Body));
  const heads = new Set(pack.heroes.map(h => h.traits.Head));
  const elements = new Set(pack.heroes.map(h => h.affinity || 'None'));
  assert(bodies.size === 8, '8 distinct bodies: ' + [...bodies].join(','));
  assert(heads.size >= 6, 'varied heads, got ' + heads.size + ': ' + [...heads].join(','));
  assert(elements.has('SkulEctric') && elements.has('SkulRth') && elements.has('None'), 'elements cover all three bands');

  // Load every SkulRz token — no throws, trim works, rarity unused
  const all = pack.allSkulrzTokens.map(t => pack.skulrzTokenToHero(t));
  assert(all.length === 213, '213 tokens load, got ' + all.length);
  const hps = new Set(all.map(h => h.hp));
  const atks = new Set(all.map(h => h.atk));
  assert([...hps].every(hp => hp >= 18 && hp <= 24), 'HP in tight band 18-24: ' + [...hps].join(','));
  assert([...atks].every(a => a >= 1 && a <= 3), 'ATK in tight band 1-3: ' + [...atks].join(','));

  // Trailing spaces trimmed: Clothes "Naked " etc.
  const naked = all.filter(h => h.cosmetics.clothes === 'Naked');
  const nakedRaw = all.filter(h => (h.traits.Clothes || '').endsWith(' '));
  assert(naked.length > 0, 'trimmed Clothes "Naked" present (' + naked.length + ')');
  assert(nakedRaw.length === 0, 'no raw trailing spaces left in traits.Clothes, got ' + nakedRaw.length);

  // Rarity must not correlate with power — Gold body is average, Rank 4 is not stronger
  const gold = all.find(h => h.traits.Body === 'Gold');
  const meat = all.find(h => h.traits.Body === 'Meat');
  assert(gold && gold.hp === 21 && gold.atk === 2, 'Gold body is average, not a power spike');
  assert(meat && meat.hp === 23 && meat.atk === 1, 'Meat is tanky tradeoff, not strictly better');

  // Same body = same hp/atk regardless of rarity rank
  const bodyStats = {};
  all.forEach(h => {
    const b = h.traits.Body;
    const key = h.hp + ':' + h.atk;
    bodyStats[b] = bodyStats[b] || new Set();
    bodyStats[b].add(key);
  });
  const inconsistent = Object.keys(bodyStats).filter(b => bodyStats[b].size > 1);
  assert(inconsistent.length === 0, 'same body => same stats regardless of rank: ' + inconsistent.join(','));

  const sorted = all.slice().sort((a,b) => a.rarityRank - b.rarityRank);
  assert(sorted[0].rarityRank === 4, 'lowest rank is 4, got ' + sorted[0].rarityRank);
  assert(typeof sorted[0].rarityRank === 'number', 'rank is a number for the badge');

  // Elements
  const electric = all.find(h => h.affinity === 'SkulEctric');
  const rth = all.find(h => h.affinity === 'SkulRth');
  assert(electric && electric.passives.some(p => p.id === 'spark_affinity'), 'SkulEctric spark affinity');
  assert(rth && rth.passives.some(p => p.id === 'bone_affinity'), 'SkulRth bone affinity');

  // Portraits for samples
  pack.skulrzSamples.forEach(h => {
    assert(!!h.portrait && h.portrait.indexOf('assets/portraits/') === 0, h.name + ' has a local portrait: ' + h.portrait);
  });

  // Missing eye still loads
  const missingEye = pack.allSkulrzTokens.find(t => !(t.attributes || []).some(a => a.trait_type === 'Eye'));
  assert(!!missingEye, 'fixture has a token missing Eye');
  const me = pack.skulrzTokenToHero(missingEye);
  assert(me && me.hp > 0 && me.startingSpell, 'missing Eye still produces a hero with a spell');

  // Remapped passives and items that used to live only on the retired collection
  function hasPassive(id) { return all.some(h => h.passives.some(p => p.id === id)); }
  function hasItem(id) { return all.some(h => h.startingItem && h.startingItem.id === id); }
  function hasSpell(id) { return all.some(h => h.startingSpell && h.startingSpell.id === id); }
  ['mirror_shell','core_charge','overclock','phase_step','requiem','ooze',
   'matrix_bleed','neon_rift','redline','reactor_leak'].forEach(id => {
    assert(hasPassive(id), 'passive ' + id + ' is reachable on a SkulRz trait');
  });
  ['flash_toast','bone_rattle','grave_shuffle','ice_shard'].forEach(id => {
    assert(hasSpell(id), 'spell ' + id + ' is reachable on a SkulRz head');
  });
  ['oven_mitt','popup_spring','rusty_coil','bread_tie','golden_toast'].forEach(id => {
    assert(hasItem(id), 'item ' + id + ' is reachable as a SkulRz starting item');
  });

  // Spot-check remaps
  const chrome = all.find(h => h.traits.Body === 'Chrome Bot');
  const galaxyEye = all.find(h => h.traits.Eye === 'Galaxy');
  const halo = all.find(h => h.traits.Accessories === 'Halo' && (!h.traits.Hand || h.traits.Hand === 'None'));
  assert(chrome && chrome.passives.some(p => p.id === 'mirror_shell'), 'Chrome Bot -> Mirror Shell');
  assert(galaxyEye && galaxyEye.passives.some(p => p.id === 'matrix_bleed'), 'Galaxy eye -> Matrix Bleed');
  assert(halo && halo.startingItem && halo.startingItem.id === 'golden_toast', 'Halo accessory (no hand) -> Golden Toast');

  // Instantiation
  const run = H.instantiateHero(def);
  assert(run.mana.bone === 0 && run.spells.length === 1, 'instantiated run state');
  assert(run.hasPassive('ooze'), 'hasPassive helper');

  // Browse helper
  assert(typeof pack.loadSkulrzByIndex === 'function', 'loadSkulrzByIndex exists');
  const mid = pack.loadSkulrzByIndex(20);
  assert(mid && mid.name === pack.allSkulrzTokens[20].name, 'browse by index matches token 20');

  if (fails) { console.error('\n' + fails + ' FAILURES'); process.exit(1); }
  console.log('\nAll hero loader tests passed. ' + all.length + ' SkulRz heroes buildable.');
})();
