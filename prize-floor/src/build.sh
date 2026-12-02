#!/bin/bash
# Assemble index.html from src parts
cd "$(dirname "$0")"
{ cat head.html; cat 01-core.js 02-world.js 02b-lobby.js 03-wings.js 03b-doors.js 04-pusher.js 05-machines.js 05b-games.js 05c-v04a.js 05c-v04b.js 05c2-pro.js 05d-dress.js 05e-bowl.js 06-player.js 06b-alive.js 06b2-npc.js 06c-gfx.js 06d-tv.js 06e-gal-data.js 06e-gal.js 07-main.js; printf '</script>\n</body>\n</html>\n'; } > ../index.html
echo "built $(wc -c < ../index.html) bytes"
