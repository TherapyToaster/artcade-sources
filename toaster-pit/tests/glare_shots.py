#!/usr/bin/env python3
"""v0.6.3 glare before/after shots (HQ mode). Usage: glare_shots.py OUTDIR"""
import sys, functools
from pathlib import Path
from playwright.sync_api import sync_playwright
print = functools.partial(print, flush=True)
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]); OUT.mkdir(parents=True, exist_ok=True)
URL = (ROOT / "index.html").as_uri()
ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
errs = []
BIG = """() => {
  const g = [['skull','skull','skull','skull','golden'],['jam','avocado','golden','jam','plain'],['golden','butter','plain','avocado','golden']];
  if (PIT.HUD.clearPops) PIT.HUD.clearPops();
  const ev = PIT.game.forceGrid(g, true);
  PIT.HUD.setLine('Toasty Skull. X eyes, good luck.');
  return ev && ev.total;
}"""
def frames(pg, n=3):
    pg.evaluate("n=>new Promise(r=>{let k=0;function f(){if(++k>=n)r(1);else requestAnimationFrame(f)}requestAnimationFrame(f)})", n)
def start(pg, touch):
    frames(pg)
    b = pg.evaluate("()=>{const b=PIT.HUD._buttons().find(b=>b.id==='start');return b&&{x:b.x+b.w/2,y:b.y+b.h/2}}")
    if b:
        (pg.touchscreen.tap if touch else pg.mouse.click)(b["x"], b["y"])
    frames(pg)
    if pg.evaluate("()=>PIT.game.screen") != "play":
        pg.evaluate("()=>PIT.game.start()")
    pg.wait_for_timeout(1500); frames(pg, 4)
    print("screen", pg.evaluate("()=>PIT.game.screen"), "hq", pg.evaluate("()=>PIT.Scene.quality()"))

with sync_playwright() as p:
    br = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome", args=ARGS)
    which = sys.argv[2] if len(sys.argv) > 2 else "all"
    if which in ("all", "desktop"):
        pg = br.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        pg.set_default_timeout(300000)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL, wait_until="load"); pg.wait_for_timeout(3800)
        start(pg, False)
        pg.screenshot(path=str(OUT / "play.png")); print("shot play")
        print("big total", pg.evaluate(BIG))
        pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / "big-win.png")); print("shot big-win")
        pg.close()
    if which in ("all", "phone"):
        ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        ctx.add_init_script("try{localStorage.setItem('tp_howto_seen','1')}catch(e){}")
        pg = ctx.new_page(); pg.set_default_timeout(300000)
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL, wait_until="load")
        pg.wait_for_function("()=>window.PIT&&PIT.HUD&&PIT.HUD._buttons().length>0", timeout=120000)
        start(pg, True)
        pg.evaluate("()=>{ if (PIT.HUD.modal && PIT.HUD.modal() && PIT.HUD.closeModal) PIT.HUD.closeModal(); }")
        frames(pg, 3)
        pg.screenshot(path=str(OUT / "phone-play.png"), timeout=240000); print("shot phone-play")
    br.close()
print("ERRORS", len(errs), errs)
