#!/usr/bin/env python3
"""Record the animation demo clip. Usage: PORT=8902 python3 tools/record_demo.py out.mp4"""
import http.server, os, sys, threading, time, subprocess, shutil, glob
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "screenshots" / "anim-demo.mp4"
PORT = int(os.environ.get("PORT", "8902"))
os.chdir(ROOT)
h = http.server.SimpleHTTPRequestHandler; h.log_message = lambda *a, **k: None
httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
VID = Path("/tmp/demo_vid"); shutil.rmtree(VID, ignore_errors=True); VID.mkdir()
errs = []
PLANT = """(rows) => { const b = __CRUMB.getRun().board, T = ['bone','ember','crumb','butter','jam','spark'];
  for (let r = 0; r < Board.ROWS; r++) for (let c = 0; c < Board.COLS; c++) { b[r][c].type = T[(c + r * 3) % 6]; b[r][c].locked = false; }
  rows.forEach(([r, type, n]) => { for (let c = 0; c < n; c++) b[r][c].type = type; }); }"""
ENEMIES = """(list) => { const run = __CRUMB.getRun(); run.enemies = [];
  list.forEach(([kind, lane, pos, extra]) => { const def = Game.ENEMY_DEFS[kind];
    const en = { id: run._eid++, kind, name: def.name, hp: def.hp, maxHp: def.hp, lane, pos, elite: !!def.elite, boss: !!def.boss,
      stunned: false, burn: 0, poison: 0, intent: { type: 'rest' }, _cycle: 0, _slow: false };
    Object.assign(en, extra || {}); run.enemies.push(en); }); }"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    ctx = b.new_context(viewport={"width": 1280, "height": 720}, device_scale_factor=1,
                        record_video_dir=str(VID), record_video_size={"width": 1280, "height": 720})
    t_page = time.time()
    pg = ctx.new_page()
    pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
    pg.on("pageerror", lambda e: errs.append(str(e)))
    # make the canvas fill the viewport exactly for the recording
    pg.goto(f"http://127.0.0.1:{PORT}/index.html?seed=42")
    pg.add_style_tag(content="html,body{margin:0!important;padding:0!important;overflow:hidden!important;background:#000!important} body>*:not(#wrap):not(canvas){} #game{position:fixed!important;left:0!important;top:0!important;width:1280px!important;height:720px!important;z-index:9999!important;max-width:none!important;max-height:none!important;transform:none!important}")
    pg.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() === 'TITLE'", timeout=60000)
    cv = pg.locator("#game")
    def click(x, y):
        bb = cv.bounding_box(); pg.mouse.click(bb["x"] + x * bb["width"] / 1280, bb["y"] + y * bb["height"] / 720)
    def target(kind):
        pt = pg.evaluate("""(k) => { if (__CRUMB.getPhase() !== 'targeting') return null;
            const en = __CRUMB.getRun().enemies.find(e => e.hp > 0 && e.kind === k) || __CRUMB.getRun().enemies.find(e => e.hp > 0); if (!en) return null;
            const L = Game.LAYOUT, m = CUTOUT.enemyBounds(en.kind, L.laneX[en.lane] + 50, L.posY[en.pos], L.enemySize);
            return [m.x + m.w / 2, m.y + m.h * 0.55]; }""", kind)
        if pt: click(*pt)
    W = pg.wait_for_timeout
    # warm caches off-camera (the clip is trimmed to start after this)
    pg.evaluate("() => { __CRUMB.startRun(0); }"); W(1500)
    pg.evaluate("() => { __CRUMB.gotoRoom(4); }"); W(3500)
    pg.evaluate("() => { __CRUMB.forceUltimateFx('ember'); }"); W(1500)
    t_start = time.time() - t_page - 0.15
    # 1. room curtain + hinge pop
    pg.evaluate("() => { const r = __CRUMB.getRun(); r.over = false; r.hero.hp = r.hero.maxHp; __CRUMB.gotoRoom(0); }")
    pg.evaluate(ENEMIES, [["crust_gremlin", 0, 2, {"hp": 2}], ["fork_ghoul", 1, 2, {"hp": 4, "maxHp": 9, "intent": {"type": "stab", "damage": 3}}]])
    pg.evaluate("() => { const r = __CRUMB.getRun(); r.enemies.forEach(e => ANIM.enemySpawn(e, 0.35 + e.lane * 0.14, false)); r.hero.moves = 3; }")
    W(1700)
    # 2. matches -> glow -> combo -> tiles fly -> hit -> tear death
    pg.evaluate(PLANT, [[0, "bone", 5], [2, "ember", 4]])
    pg.evaluate("() => __CRUMB.slide('col', 7, 1)")
    W(520); target("crust_gremlin"); W(250); target("crust_gremlin"); W(250); target("fork_ghoul")
    W(1900)
    # 3. enemy turn: fork ghoul lunges, hero hurt
    pg.evaluate("() => { const g = __CRUMB.getRun().enemies.find(e => e.kind === 'fork_ghoul'); if (g) { g.hp = 4; g.intent = { type: 'stab', damage: 3 }; } }")
    pg.evaluate("() => __CRUMB.endTurn()")
    W(2000)
    # 4. ultimate (8 ember) -> fold death -> room clear
    pg.wait_for_function("() => __CRUMB.getPhase() === 'idle'", timeout=8000)
    pg.evaluate("() => { __CRUMB.getRun().hero.moves = 2; }")
    pg.evaluate(PLANT, [[1, "ember", 8]])
    pg.evaluate("() => __CRUMB.slide('row', 3, 1)")
    W(3600)
    # 5. loot page flip -> pick -> walk into the TV -> next room curtain
    pg.wait_for_function("() => __CRUMB.getScreen() === 'LOOT'", timeout=8000)
    W(1500)
    pg.evaluate("() => __CRUMB.pickLoot(0)")
    W(2700)
    # 6. boss intro
    pg.evaluate("() => { __CRUMB.gotoRoom(4); }")
    W(3300)
    t_end = time.time() - t_page
    pg.close(); ctx.close(); b.close()
httpd.shutdown()
src = glob.glob(str(VID / "*.webm"))[0]
dur = t_end - t_start
print("trim", round(t_start, 2), "dur", round(dur, 2), "errors", errs)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-ss", f"{t_start:.2f}", "-i", src, "-t", f"{dur:.2f}",
                "-vf", "fps=30,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-movflags", "+faststart", "-an", str(OUT)], check=True)
print("wrote", OUT, os.path.getsize(OUT))
