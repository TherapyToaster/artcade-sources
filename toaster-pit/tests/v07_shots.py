"""Toaster Pit v0.7.0 showcase shots: desktop play, hover tooltip, held reel + tray pile, phone portrait."""
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "shots" / "v0.7"; OUT.mkdir(parents=True, exist_ok=True)
ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
GRID = "[['jam','jam','jam','plain','butter'],['golden','avocado','butter','skull','jam'],['butter','plain','avocado','butter','golden']]"
SETUP = "()=>{PIT.HUD.closeModal(); PIT.game.start(); PIT.game.forceGrid(" + GRID + ", false); const s=PIT.game.state; s.loose=34; s.tools.tray=11; s.tools.held[3]=true; PIT.HUD.setCrumbs(34); PIT.HUD.clearPops(); PIT.HUD.setLine('Tap the stuff on the machine. It all does something.');}"
errs = []
with sync_playwright() as p:
    br = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome", args=ARGS)
    pg = br.new_page(viewport={"width": 1280, "height": 720}); pg.set_default_timeout(300000)
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto((ROOT / "index.html").as_uri()); pg.wait_for_timeout(4000)
    pg.evaluate(SETUP); pg.wait_for_timeout(2500)
    pg.mouse.move(1270, 700); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(OUT / "desktop-play.png"))
    b = pg.evaluate("()=>PIT.HUD._buttons().find(b=>b.id==='ia:tray')")
    pg.mouse.move(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(OUT / "desktop-hover-tooltip.png"))
    b = pg.evaluate("()=>PIT.HUD._buttons().find(b=>b.id==='ia:smack')")
    pg.mouse.move(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2); pg.wait_for_timeout(1500)
    pg.screenshot(path=str(OUT / "desktop-hover-smack.png"))
    pg.close()  # one heavy page at a time on the build box
    ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    ph = ctx.new_page(); ph.set_default_timeout(300000); ph.on("pageerror", lambda e: errs.append(str(e)))
    ph.goto((ROOT / "index.html").as_uri()); ph.wait_for_function("()=>window.PIT&&PIT.HUD&&PIT.HUD._buttons().length>0", timeout=240000)
    ph.wait_for_timeout(3000); ph.evaluate(SETUP); ph.wait_for_timeout(2500)
    ph.screenshot(path=str(OUT / "phone-portrait.png"))
    br.close()
print("errors", errs)
