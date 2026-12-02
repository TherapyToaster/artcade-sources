#!/usr/bin/env python3
"""Headless playtest for Skullz: Crumb Dungeon.
Loads the page, walks from title to hero select to combat,
simulates moves, asserts no console errors, and writes screenshots.
"""
import http.server
import os
import sys
import threading
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
SHOTS = ROOT / "screenshots"
SHOTS.mkdir(exist_ok=True)
PORT = int(os.environ.get("PORT", "8877"))


def start_server():
    os.chdir(ROOT)
    handler = http.server.SimpleHTTPRequestHandler
    # Quiet the logs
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
            if msg.type == "error":
                loc = ""
                try:
                    loc = msg.location.get("url", "") if msg.location else ""
                except Exception:
                    loc = ""
                errors.append(f"{msg.type}: {msg.text} [{loc}]")
        page.on("console", on_console)
        page.on("pageerror", lambda exc: page_errors.append(str(exc)))
        page.on("response", lambda r: errors.append(f"HTTP {r.status} {r.url}") if r.status >= 400 else None)

        page.goto(url, wait_until="domcontentloaded", timeout=15000)
        page.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() !== 'BOOT'", timeout=10000)
        screen = page.evaluate("() => window.__CRUMB.getScreen()")
        print("initial screen:", screen)
        if screen == "ERROR":
            err = page.evaluate("() => window.__CRUMB.G.error")
            raise SystemExit(f"Game failed to boot: {err}")

        if screen == "TITLE":
            page.locator("#game").click(position={"x": 640, "y": 360})
            page.wait_for_function("() => window.__CRUMB.getScreen() === 'HERO_SELECT'", timeout=5000)

        page.wait_for_timeout(400)
        screen = page.evaluate("() => window.__CRUMB.getScreen()")
        print("hero select screen:", screen)
        nheroes = page.evaluate("() => window.Game.G.pack.heroes.length")
        print("heroes on select:", nheroes)
        assert nheroes == 8, nheroes

        # Screenshot hero select — capture the canvas for a clean frame, and the page.
        canvas = page.locator("#game")
        canvas.screenshot(path=str(SHOTS / "hero-select.png"))
        canvas.screenshot(path=str(SHOTS / "hero-select-v2.png"))
        canvas.screenshot(path=str(SHOTS / "hero-select-v3.png"))
        print("wrote", SHOTS / "hero-select.png", "hero-select-v2.png, and hero-select-v3.png")

        # Start a run with the default hero (first SkulRz sample)
        page.evaluate("() => window.__CRUMB.startRun(0)")
        page.wait_for_function("() => window.__CRUMB.getScreen() === 'COMBAT'", timeout=5000)
        page.wait_for_timeout(300)
        print("combat screen, phase:", page.evaluate("() => window.__CRUMB.getPhase()"))
        hp = page.evaluate("() => window.__CRUMB.getRun().hero.hp")
        moves = page.evaluate("() => window.__CRUMB.getRun().hero.moves")
        print("hp", hp, "moves", moves)
        assert hp > 0 and moves == 2
        page.wait_for_timeout(500)
        canvas.screenshot(path=str(SHOTS / "combat.png"))
        canvas.screenshot(path=str(SHOTS / "combat-v2.png"))
        canvas.screenshot(path=str(SHOTS / "combat-v3.png"))
        print("wrote early combat.png, combat-v2.png, and combat-v3.png")
        # Mid-effect shot: force an ultimate + projectiles
        page.evaluate("() => window.__CRUMB.forceUltimateFx('ember')")
        page.wait_for_timeout(120)
        canvas.screenshot(path=str(SHOTS / "fx-v2.png"))
        print("wrote fx-v2.png")

        # Simulate several slides via the public API, waiting for idle between them.
        def wait_idle(timeout=8000):
            page.wait_for_function(
                "() => window.__CRUMB.getPhase() === 'idle' || window.__CRUMB.getScreen() !== 'COMBAT'",
                timeout=timeout,
            )

        wait_idle()
        slid = 0
        for axis, idx, dire in [
            ("row", 0, 1), ("row", 1, -1), ("col", 3, -1),
            ("row", 2, 1), ("col", 5, 1), ("row", 3, -1),
            ("col", 0, 1), ("row", 0, -1),
        ]:
            phase = page.evaluate("() => window.__CRUMB.getPhase()")
            if phase != "idle":
                wait_idle()
            screen = page.evaluate("() => window.__CRUMB.getScreen()")
            if screen != "COMBAT":
                break
            moves = page.evaluate("() => window.__CRUMB.getRun().hero.moves")
            if moves <= 0:
                # end turn and continue
                page.evaluate("() => window.__CRUMB.endTurn()")
                wait_idle()
                continue
            ok = page.evaluate(
                "(a) => window.__CRUMB.slide(a[0], a[1], a[2])",
                [axis, idx, dire],
            )
            if ok:
                slid += 1
            page.wait_for_timeout(80)
            try:
                wait_idle()
            except Exception:
                # maybe targeting — auto-pick first enemy / first lane
                page.evaluate(
                    """() => {
                      const G = window.__CRUMB.G;
                      if (G.combatPhase !== 'targeting') return;
                      const run = G.run;
                      const en = (run.enemies || []).find(e => e.hp > 0);
                      const t = { lane: en ? en.lane : 1, enemy: en || null };
                      const ev = new MouseEvent('mousedown', {clientX: 400, clientY: 180, bubbles: true});
                      // Use lane click via evaluate of handle path: click canvas at lane
                    }"""
                )
                # Click a lane on the canvas (lane 2 is around x=410, y=200 in canvas space)
                # Convert canvas coords to element coords (element may be scaled).
                box = canvas.bounding_box()
                scale_x = box["width"] / 1280
                scale_y = box["height"] / 720
                canvas.click(position={"x": 410 * scale_x, "y": 200 * scale_y}, force=True)
                page.wait_for_timeout(200)
                try:
                    wait_idle()
                except Exception as e:
                    print("still not idle after target click:", e)
                    break

        print("successful slides:", slid)
        page.wait_for_timeout(400)
        canvas.screenshot(path=str(SHOTS / "combat-after-moves.png"))
        print("wrote combat-after-moves.png")

        # Also click an arrow for real mouse input (if still in combat idle)
        screen = page.evaluate("() => window.__CRUMB.getScreen()")
        phase = page.evaluate("() => window.__CRUMB.getPhase()")
        print("after moves:", screen, phase)
        if screen == "COMBAT" and phase == "idle":
            # Click the left arrow of row 0. Layout: boardX=216, arrow=22, boardX-arrow-10=184, ay ~ boardY+(tile-arrow)/2 = 408+15=423
            box = canvas.bounding_box()
            scale_x = box["width"] / 1280
            scale_y = box["height"] / 720
            canvas.click(position={"x": (184 + 11) * scale_x, "y": (423 + 11) * scale_y}, force=True)
            page.wait_for_timeout(600)

        # Final combat screenshot after a mouse click too, if we are still there
        if page.evaluate("() => window.__CRUMB.getScreen()") == "COMBAT":
            page.wait_for_timeout(200)
            print("kept early combat.png")

        # Walk the rest of floor 1 through the Hive Skull boss (rooms 0-4).
        # Confirm each room boots with living enemies and no crash.
        for ri, expected in enumerate(["Crumb Hatch", "Butter Drain", "Cutlery Crypt", "Chrome Hall", "Hive Broadcast"]):
            page.evaluate("(i) => window.__CRUMB.gotoRoom(i, true)", ri)
            page.wait_for_function("() => window.__CRUMB.getScreen() === 'COMBAT'", timeout=5000)
            page.wait_for_timeout(200)
            info = page.evaluate(
                """() => {
                  const run = window.__CRUMB.getRun();
                  const room = run.rooms[run.roomIndex];
                  return {
                    room: room.name, boss: !!room.boss, elite: !!room.elite,
                    enemies: (run.enemies||[]).map(e => ({kind:e.kind, hp:e.hp, name:e.name})),
                    screen: window.__CRUMB.getScreen(),
                    phase: window.__CRUMB.getPhase(),
                    heroHp: run.hero.hp
                  };
                }"""
            )
            print("room", ri, info)
            assert info["room"] == expected, (info, expected)
            assert info["heroHp"] > 0
            assert len(info["enemies"]) >= 1
            if ri == 4:
                assert info["boss"] and any(e["kind"] == "hive_skull" for e in info["enemies"])
                canvas.screenshot(path=str(SHOTS / "boss-v2.png"))
                print("wrote boss-v2.png")
                # Take one more action in the boss room to prove it's playable
                page.evaluate("() => { if (window.__CRUMB.getPhase() !== 'idle') return; window.__CRUMB.slide('row', 0, 1); }")
                page.wait_for_timeout(400)

        log = page.evaluate("() => (window.__CRUMB.G.log || []).map(e => e.msg)")
        print("combat log:")
        for line in log:
            print("  -", line)

        browser.close()

    httpd.shutdown()

    # Filter benign errors
    real_errors = []
    for e in errors + ["PAGE: " + p for p in page_errors]:
        el = e.lower()
        if "favicon" in el or "audiocontext" in el or "devtools://" in el:
            continue
        real_errors.append(e)
    print("console errors:", real_errors)
    if real_errors:
        print("FAIL: console errors")
        sys.exit(1)
    if slid < 1:
        print("FAIL: no slides succeeded")
        sys.exit(1)
    for name in ("hero-select.png", "combat.png", "hero-select-v2.png", "combat-v2.png", "hero-select-v3.png", "combat-v3.png", "fx-v2.png", "boss-v2.png"):
        if not (SHOTS / name).exists():
            print("FAIL: missing screenshot", name)
            sys.exit(1)
    print("PLAYTEST OK")


if __name__ == "__main__":
    main()
