#!/usr/bin/env python3
"""Final screen captures plus overlap audits. Usage: capture_final.py [outdir]"""
import http.server, os, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get("PORT", "8897"))
os.chdir(ROOT)
h = http.server.SimpleHTTPRequestHandler; h.log_message = lambda *a, **k: None
httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
errs, bad = [], 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.on("console", lambda m: m.type in ("error", "warning") and errs.append(m.text))
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/index.html?seed=42")
    pg.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() === 'TITLE'", timeout=60000)
    cv = pg.locator("#game")
    def shot(name, js=None, wait=700):
        global bad
        if js: pg.evaluate(js)
        pg.wait_for_timeout(wait)
        cv.screenshot(path=str(OUT / name))
        hits = pg.evaluate("() => window.__CRUMB.auditOverlaps(2)")
        bad += len(hits)
        print(name, "overlaps", len(hits), [(x["text"], x["sprite"]) for x in hits][:5])
    shot("final-title.png")
    shot("final-hero-select.png", "() => { window.__CRUMB.G.screen = 'HERO_SELECT'; }")
    shot("final-combat.png", "() => window.__CRUMB.stylePreview()")
    shot("final-boss.png", "() => { window.__CRUMB.startRun(0); window.__CRUMB.gotoRoom(4, true); }")
    shot("final-loot.png", "() => window.__CRUMB.offerLoot()")
    shot("final-transition.png", "() => { window.__CRUMB.startTransition('WALKING INTO THE BROADCAST...'); window.__CRUMB.G.transition.t = 0.95; }", 250)
    shot("final-death.png", "() => { window.__CRUMB.G.screen = 'DEATH'; }")
    shot("final-victory.png", "() => { window.__CRUMB.G.screen = 'VICTORY'; }")
    b.close()
httpd.shutdown()
print("console/page errors:", errs)
print("TOTAL OVERLAPS", bad)
sys.exit(1 if errs or bad else 0)
