#!/usr/bin/env python3
"""Capture style-preview screenshots for the cardboard-cutout restyle."""
import http.server
import os
import sys
import threading
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(exist_ok=True)
PORT = int(os.environ.get("PORT", "8891"))


def start_server():
    os.chdir(ROOT)
    handler = http.server.SimpleHTTPRequestHandler
    handler.log_message = lambda *a, **k: None
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), handler)
    t = threading.Thread(target=httpd.serve_forever, daemon=True)
    t.start()
    return httpd


def main():
    httpd = start_server()
    errors = []
    page_errors = []
    url = f"http://127.0.0.1:{PORT}/index.html?seed=42"

    with sync_playwright() as p:
        browser = p.chromium.launch(
            executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"),
            headless=True,
            args=["--no-sandbox", "--disable-gpu", "--font-render-hinting=none"],
        )
        page = browser.new_page(viewport={"width": 1480, "height": 980}, device_scale_factor=1)

        def on_console(msg):
            loc = ""
            try:
                loc = msg.location.get("url", "") if msg.location else ""
            except Exception:
                loc = ""
            text = f"{msg.type}: {msg.text} [{loc}]"
            print("CONSOLE", text)
            if msg.type in ("error", "warning"):
                errors.append(text)

        page.on("console", on_console)
        page.on("pageerror", lambda exc: page_errors.append(str(exc)) or print("PAGEERROR", exc))

        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_function(
            "() => window.__CRUMB && window.__CRUMB.getScreen() !== 'BOOT'",
            timeout=30000,
        )
        screen = page.evaluate("() => window.__CRUMB.getScreen()")
        print("initial screen:", screen)
        if screen == "ERROR":
            err = page.evaluate("() => window.__CRUMB.G && window.__CRUMB.G.error")
            raise SystemExit(f"Game failed to boot: {err}")

        if screen == "TITLE":
            page.locator("#game").click(position={"x": 640, "y": 360})
            page.wait_for_function("() => window.__CRUMB.getScreen() === 'HERO_SELECT'", timeout=8000)

        page.wait_for_timeout(700)
        # Ensure fonts are ready
        page.evaluate("() => document.fonts && document.fonts.ready")
        page.wait_for_timeout(200)

        canvas = page.locator("#game")
        canvas.screenshot(path=str(SHOTS / "style-hero-select.png"))
        print("wrote", SHOTS / "style-hero-select.png")
        hero_hits = page.evaluate("() => window.__CRUMB.auditOverlaps(2)")
        print("hero-select overlaps:", len(hero_hits))
        for h in hero_hits:
            print("  OVERLAP", h)

        # Start a run then arrange the three restyled enemies
        page.evaluate("() => window.__CRUMB.stylePreview()")
        page.wait_for_function("() => window.__CRUMB.getScreen() === 'COMBAT'", timeout=8000)
        page.wait_for_timeout(800)
        canvas.screenshot(path=str(SHOTS / "style-combat.png"))
        print("wrote", SHOTS / "style-combat.png")
        combat_hits = page.evaluate("() => window.__CRUMB.auditOverlaps(2)")
        print("combat overlaps:", len(combat_hits))
        for h in combat_hits:
            print("  OVERLAP", h)
        boxes = page.evaluate("() => window.__CRUMB.getBoxes()")
        print("combat boxes: texts", len(boxes.get("texts") or []), "sprites", len(boxes.get("sprites") or []))

        # Also a regular room-1 shot and a boss-only shot for iteration
        page.evaluate("""() => {
          const c = window.__CRUMB;
          c.startRun(0);
        }""")
        page.wait_for_timeout(500)
        canvas.screenshot(path=str(SHOTS / "style-combat-room1.png"))
        page.evaluate("() => { window.__CRUMB.gotoRoom(4, true); }")
        page.wait_for_timeout(500)
        # room1 audit before leaving
        r1 = page.evaluate("() => window.__CRUMB.auditOverlaps(2)")
        print("room1 overlaps:", len(r1))
        for h in r1:
            print("  OVERLAP", h)
        canvas.screenshot(path=str(SHOTS / "style-combat-boss.png"))
        print("wrote extra iteration shots")
        boss_hits = page.evaluate("() => window.__CRUMB.auditOverlaps(2)")
        print("boss overlaps:", len(boss_hits))
        for h in boss_hits:
            print("  OVERLAP", h)

        cutout = page.evaluate("""() => ({
          hasCutout: !!window.CUTOUT,
          ready: !!(window.CUTOUT && window.CUTOUT.CACHE && window.CUTOUT.CACHE.ready),
          tiles: window.CUTOUT && window.CUTOUT.CACHE ? Object.keys(window.CUTOUT.CACHE.tiles) : [],
          enemies: window.CUTOUT && window.CUTOUT.CACHE ? Object.keys(window.CUTOUT.CACHE.enemies) : [],
          screen: window.__CRUMB.getScreen(),
          fonts: document.fonts ? [...document.fonts].map(f => f.family) : [],
        })""")
        print("cutout state:", cutout)

        browser.close()

    httpd.shutdown()
    print("page_errors:", page_errors)
    print("console errors/warnings:", len(errors))
    for e in errors:
        print(" -", e)
    if page_errors:
        sys.exit(2)
    print("OK")


if __name__ == "__main__":
    main()
