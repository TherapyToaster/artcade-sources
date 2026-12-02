# Skullz: Crumb Dungeon

A small playable browser prototype of an original turn-based puzzle roguelike.  
Working title: **Skullz: Crumb Dungeon**. Coty Lake's game. Legend of Bum-bo is a gameplay reference only — every name, asset, and line of text is original, and no art is copied.

## How to run

No build step. Vanilla HTML5 canvas and JavaScript.

**Option A — static server (recommended):**

```bash
cd bumbo-game
python3 -m http.server 8080
```

Then open [http://localhost:8080](http://localhost:8080).

**Option B — open the file:**

Open `index.html` directly in a modern browser. Game data is also embedded in `js/data_embed.js`, so this works without a server.

## Controls

- **Slide a row or column:** click the arrow at either end, or drag the row or column. The line moves one step and wraps around. Locked tiles (Bread Tie) stay put.
- **Target:** after a match that needs a target, click a lane or an enemy. If only one enemy is left, the game aims for you.
- **Spells and items:** click them in the right-hand panel. Some ask you to click a lane, a row, or a tile.
- **End turn:** click **END TURN** or press `Space`. Enemies then take their telegraphed actions.
- `Enter` — confirm (leave the title, start a run, leave a result screen).
- `Esc` — cancel targeting.
- `M` — mute.
- `F` — toggle reduced effects (also a button in the header).

You start each turn with **2 moves**. Spark matches grant extra moves.

### Touch and phones

On a touch device the game fills the screen and re-lays itself out for portrait or landscape: the stage, the board and a big-button HUD (hero, HP, moves, mana, spells, items, END TURN). Every tap target is at least 44 CSS px.

- **Slide:** drag a row sideways or a column up or down. Or tap a tile, then tap another tile in the same row or column.
- **Spells and items:** tap once to read, tap again to use. Press and hold also shows the info.
- **Aim:** tap a lane or an enemy. **CANCEL** backs out of a spell or item.
- **?** reopens How to Play (shown once on first launch; `H` opens it on desktop). The toolbar also has FX and sound.
- Add `?touch=1` or `?touch=0` to the URL to force the touch layout on or off.
- `python3 tools/mobile_check.py` runs the phone audit (4 phone sizes plus desktop).

## Design summary

### Board

- 4 rows × 8 columns, plus a preview row of the next tiles to drop.
- A line of **4 or more** matching tiles fires and clears. Intersecting same-type matches combine. A group of **7 or more** is an **ultimate**.
- Cleared tiles fall, refill from the preview row, and **cascades count**.
- A rare **wild skull** tile counts as any type.

### Tiles

| Tile   | Match 4 / 5 / 6                         | Ultimate                         |
|--------|-----------------------------------------|----------------------------------|
| Bone   | 1 / 2 / 3 hits                          | Bone rain across all enemies     |
| Ember  | 1 / 3 / 5 damage (one big hit)          | Damages all enemies              |
| Crumb  | Heals                                  | Full heal                        |
| Butter | Barrier in a lane (max 3 per lane)      | A barrier in every lane          |
| Jam    | Stuns an enemy, cancelling its next action | Stun all enemies              |
| Spark  | Extra moves                             | A burst of extra moves           |

Jam is drawn as a gingham-lidded jar of **strawberry fruit jam** (magenta, gold shine, seeds, a green leaf) and never reads as blood.

Every match also adds **mana** of that tile's color, which pays for spells.

### Combat

Enemies advance down **3 lanes** toward the hero and show an icon for their next action. On your turn you make moves, cast spells, and use items. Then the enemies act.

**Floor 1** has 4 combat rooms and a boss room:

1. Crumb Hatch — Crust Gremlin  
2. Butter Drain — Butter Slime, Burnt Bagel Bat  
3. Cutlery Crypt — Fork Ghoul, Cord Snake  
4. Chrome Hall — Chrome Screamer (elite), Crust Gremlin  
5. Hive Broadcast — **Hive Skull** (boss)

Each enemy has a distinct silhouette (not just a round head) and a simple unique behavior: the gremlin marches and bites, the slime is slow and greasy, the ghoul stabs from mid-lane, the bagel-bat swoops between lanes, the cord-snake slithers two steps and shocks a column, the Screamer scrambles a row, and Hive Skull slams, summons, and glitches the board.

Between rooms you pick **1 of 3** loot items or spells. The floor transition is a cardboard **NO SIGNAL** TV prop whose paper static tears open onto the next floor. Losing shows a **SIGNAL LOST** screen with a **REBUILD & RETRY** button; winning shows **HIVE DISCONNECTED** with **PLAY AGAIN**. Golden Toast revives you once.

### Items and spells

- **Oven Mitt** (1 charge) — block the next hit.
- **Pop-Up Spring** (1 charge) — reroll a chosen row.
- **Rusty Coil** (1 charge) — Ember matches apply Burn for the rest of the room.
- **Bread Tie** (1 charge) — lock a tile so it will not slide.
- **Golden Toast** (1 charge, automatic) — revive once at half health.
- **Flash Toast** (4 Ember) — 4 damage to every enemy in a lane; scramble their intents.
- **Bone Rattle** (4 Bone) — 3 hits on one target, 1 hit on the others.
- **Grave Shuffle** (3 Jam) — permute the board, heal 2, and let new matches fire.
- **Ice Shard** (3 Jam) — stun every enemy in a lane (starting spell for some heroes).

### Heroes (data-driven, free to play)

Heroes load from `data/heroes.json` and `data/trait_map.json`. There is **no wallet code, no on-chain call, and no ownership check**. Rarer traits change **playstyle**, not raw power. Stats stay in a tight band.

**SkulRz PFP** is the only playable collection. A working loader turns **any** of the 213 tokens in `data/skulrz_traits.json` into a hero (`Heroes.skulrzTokenToHero`). Trait values are trimmed. Missing Hand, Eye, Clothes, or Accessories are fine. Unknown values fall back to a deterministic hash bucket.

- **Body** sets base HP and damage (tight band: HP 19–23, ATK 1–3). Gold and Diamond are average, not a power spike. Some bodies also grant a class passive (playstyle only).
- **Head** sets the starting spell.
- **Eye** sets a board passive.
- **Elements** gives a tile affinity: SkulRth leans toward Bone, SkulEctric toward Spark.
- **Hand**, or else **Accessories**, sets the starting item.
- **Background** and **Clothes** are cosmetic only.
- **Rarity Rank** is a badge only and **never** affects power.

Hero select shows **8 featured SkulRz** chosen for variety in Body, Head, and Elements. The first card, **SkulRz PFP #4343**, is the default. A prev/next browser under the grid walks all 213 tokens. Featured heroes use each token's own portrait.

### Art — cardboard cutout style

The whole game is drawn in an original hand-made craft style: kraft cardboard and paper cutouts with torn white rims, visible corrugated flutes, felt-marker outlines, scribble hatching, masking tape and brass paper fasteners, lit on a dark puppet-theatre stage. The look was *inspired by* the craft feel of The Legend of Bum-bo, but no Bum-bo character, logo, layout, text or image is copied, traced or embedded. Everything is drawn procedurally in code (`js/cutout*.js`).

- **Screens:** rope-hung hand-lettered **SKULLZ / CRUMB DUNGEON** title signs, a paper-card hero select, combat on a cardboard stage, a **SALVAGED FROM THE STATIC** loot pick with three taped paper cards, a cardboard TV prop for the **NO SIGNAL** transition (its paper static tears apart to reveal the next floor), and TV-prop death and victory screens.
- **Enemies:** seven big menacing cardboard puppets with glowing eyes, fasteners, white rim light and idle / attack / hit / death poses. The Crust Gremlin has lighter toast tones and a warm backlight so it reads on the dark stage; the Cord Snake has a scaled insulation hood with fasteners and sparks. The Hive Skull boss gets a crown, bees, a spotlight and a slow pulse.
- **Icons and FX:** every spell and item has a punched craft price-tag icon (oven mitt, pop-up spring, rusty coil, bread tie, golden toast, flash toast, bone rattle, grave shuffle, ice shard). Projectiles are cardboard bones, layered paper flames, purple-magenta fruit-jam blobs with seeds and a leaf, paper lightning, butter pats, crumbs and gold stars. Particles are paper scraps; the ultimate is a ring of flying cutouts plus a taped **ULTIMATE!** banner over the puzzle tray.
- **FX FULL / FX LOW:** press `F` or click the header toggle. LOW turns off particles, the ultimate ring, stage dust and the title sign sway; projectiles still fly so the game stays readable. The choice is saved in `localStorage`.
- **Readability rules:** no text is ever drawn over a character. Every frame records text boxes and character boxes, and `__CRUMB.auditOverlaps()` reports any collision (checked by the capture tools). Expensive pieces are baked once into bitmaps, so every screen holds 60 fps.
- Nothing crude, political or gory. Jam is purple-magenta fruit jam and never reads as blood.

The previous pixel-art build is kept in `/workspace/bumbo-game-pixel-backup/`.

## Files

```
index.html
css/style.css
js/board.js                  puzzle rules (DOM-free, unit-tested)
js/heroes.js                 SkulRz loaders (unit-tested)
js/sprites.js                base sprite / UI layer (overridden by the cutout files)
js/fx.js                     particle, projectile and ultimate state, FX FULL/LOW
js/cutout.js                 craft kit: cardboard/paper textures, torn rims, marker lines, tape, hand lettering, bitmap cache
js/cutout-enemies.js         enemy puppet helpers and frame baking
js/cutout-enemies-designs.js the seven enemy designs
js/cutout-art.js             tiles, hero standees, stage, header, panels, buttons, enemy placement
js/cutout-complete.js        craft icons, projectiles/particles/ultimate, TV prop, title/loot/transition/death/victory screens
js/atlas.js                  embedded legacy sprite sheets (fallback)
js/game.js                   screens, combat, input, render, overlap audit
js/main.js                   boot
js/data_embed.js             snapshot of the JSON, for file://
assets/fonts/                Gloria Hallelujah (OFL) and Permanent Marker (Apache 2.0), bundled locally
assets/portraits/            local copies of the eight SkulRz sample portraits
data/                        heroes, trait map, SkulRz traits
tools/capture_final.py       final screenshots of every screen + overlap audit
tools/capture_style.py       style screenshots + overlap audit
tools/enemy_lineup.py        enemy lineup and pose sheets
screenshots/
tests/board.test.js
tests/heroes.test.js
tests/playtest.py            headless walk through all five rooms, boss included
```

Do not write under `/workspace/skullz-*`. That tree is another project's live source and is read-only for this prototype.

## Tests

```bash
node tests/board.test.js
node tests/heroes.test.js
# headless browser checks (Python Playwright + Chrome/Chromium):
python3 tests/playtest.py            # plays through every room to the boss, prints PLAYTEST OK
python3 tools/capture_final.py       # writes screenshots/final-*.png and fails on any text/character overlap
```
