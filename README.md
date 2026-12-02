# ARTcade sources

Source code for Coty Lake's (Therapy Toaster) browser games on Toasty's ARTcade (https://therapytoaster.com). Published builds live at https://therapytoaster.github.io/tt-live/.

One folder per game, current source only (no old version backups, no screenshots, no zips):

| Folder | Game | Source version |
|---|---|---|
| `toaster-pit/` | Toaster Pit (slot-machine roguelike) | v0.8.6 |
| `crypt/` | Mr. Toasty's Crypt | v0.10.7 |
| `prize-floor/` | Toasty's Prize Floor | v0.7.7 |
| `no-signal-skullz/` | Mr. Toasty's No Signal Skullz | v0.24.6 source tree (latest source tree kept on the box; later live versions only add wall packs and data in tt-live) |
| `bumbo/` | Bumbo | current |

## Left out on purpose
Other artists' NFT art and licensed GIF packs are NOT in this repo. Coty has permission to show them in the games with credit, but not necessarily to redistribute the files.
- `toaster-pit/assets/gifwall/` (animated NFT/GIF wall sheets) and the `tools/*.json` pack and artist metadata. The wall list `src/34b-gifwall-data.js` is kept (credits text only); the sheets it points at are missing, so the Pit's GIF wall will be empty until they are restored locally.
- `crypt/src/assets/wallart/` and `nft-atlas.webp` (NFT wall art). The Crypt runs without them (wall art simply stays empty).
- `prize-floor/gal*/` (framed NFT/GIF gallery works), `assets/nft-atlas.webp` and `assets/photo/` (provenance unclear). `src/06e-gal-data.js` is the credits catalog (text only).
- Built single-file outputs for Toaster Pit, screenshots (`shots/`, `screen08*/`), review footage, version backups and `*.zip`.

Coty's own art (Skullz, SkulRz PFP, Messed and Mixed, posters, symbols, `tv/coty-*` clips) is kept. Each game has its own `build.py` / `src/build.sh`.
