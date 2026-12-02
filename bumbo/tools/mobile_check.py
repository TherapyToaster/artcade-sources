#!/usr/bin/env python3
"""Touch/phone audit for Skullz: Crumb Dungeon.
Runs the game in Chromium phone emulation (hasTouch + isMobile) at 375x667, 390x844, 667x375 and 844x390,
drives it only with touch (tap, drag, tap-tap, long-press), and checks tap-target sizes, page scroll/zoom,
audio unlock, rotation, the How to Play overlay, and the text overlap audits. Also a desktop pass at 1280x720.
Usage: PORT=8899 python3 tools/mobile_check.py [game_dir_or_index.html] [outdir]"""
import http.server, os, sys, threading, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright

arg = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parents[1]
ROOT = arg if arg.is_dir() else arg.parent
PAGE = "index.html" if arg.is_dir() else arg.name
OUT = Path(sys.argv[2]) if len(sys.argv) > 2 else ROOT / "screenshots" / "mobile"
OUT.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get("PORT", "8899"))
os.chdir(ROOT)
h = http.server.SimpleHTTPRequestHandler; h.log_message = lambda *a, **k: None
httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{PORT}/{PAGE}?seed=42"
SIZES = [(375, 667), (390, 844), (667, 375), (844, 390)]
if os.environ.get("SIZES"):
    SIZES = [tuple(int(v) for v in s.split("x")) for s in os.environ["SIZES"].split(",")]
fails = []
def check(cond, msg):
    print(("  ok  " if cond else "  FAIL ") + msg, flush=True)
    if not cond: fails.append(msg)

def css_of_scene(pg, x, y, region="board"):
    return pg.evaluate("""([x,y,id]) => { const L = TOUCH.T.layout; const rg = L.regions.find(r => r.id === id) || L.regions[0];
      const b = document.getElementById('game').getBoundingClientRect();
      return [b.left + rg.dst.x + (x - rg.src.x) * rg.s, b.top + rg.dst.y + (y - rg.src.y) * rg.s]; }""", [x, y, region])

def hud_center(pg, pred):
    return pg.evaluate("""(p) => { const f = new Function('h', 'return ' + p); const h = TOUCH.T.hud.find(f); if (!h) return null;
      const b = document.getElementById('game').getBoundingClientRect(); return [b.left + h.x + h.w/2, b.top + h.y + h.h/2]; }""", pred)

def touch_drag(cdp, a, b, steps=8, hold=0.0):
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": a[0], "y": a[1]}]})
    for i in range(1, steps + 1):
        cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": a[0] + (b[0]-a[0]) * i / steps, "y": a[1] + (b[1]-a[1]) * i / steps}]})
        time.sleep(0.016)
    if hold: time.sleep(hold)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

def tap(cdp, p, hold=0.0):
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": p[0], "y": p[1]}]})
    time.sleep(hold or 0.04)
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})

def wait_idle(pg, t=12000):
    try:
        pg.wait_for_function("() => window.__CRUMB.getScreen() !== 'COMBAT' || (window.__CRUMB.getPhase() === 'idle' && !window.__CRUMB.G.slideAnim)", timeout=t)
    except Exception:
        st = pg.evaluate("() => { const G = window.__CRUMB.G; return [G.screen, G.combatPhase, !!G.slideAnim, G.targetHint, G.pause, !!G.afterPause, (G.run && G.run.enemies || []).map(e => e.kind + ':' + e.hp)]; }")
        print("  (wait_idle timed out)", st, flush=True)
        raise

def board_sig(pg):
    return pg.evaluate("() => JSON.stringify(window.__CRUMB.getRun().board.map(r => r.map(t => t.type)))")

def calm_board(pg):
    # no 4-in-a-line anywhere, even after one slide
    pg.evaluate("""() => { const b = window.__CRUMB.getRun().board; const T = ['bone','ember','crumb','butter','jam','spark'];
      for (let r = 0; r < b.length; r++) for (let c = 0; c < b[r].length; c++) { b[r][c].type = T[(c + r * 2) % 3 + (r % 2) * 3]; b[r][c].locked = false; } }""")

def small_targets(pg):
    tt = pg.evaluate("() => TOUCH.tapTargets()")
    return tt, [t for t in tt if t.get("full", True) and min(t["w"], t["h"]) < 44 - 0.01]

results = {}
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=os.environ.get("CHROME", "/usr/bin/google-chrome"), headless=True, args=["--no-sandbox"])
    for (w, hh) in SIZES:
        key = f"{w}x{hh}"
        print(f"== phone {key}", flush=True)
        errs = []
        ctx = br.new_context(viewport={"width": w, "height": hh}, device_scale_factor=3, is_mobile=True, has_touch=True)
        pg = ctx.new_page()
        pg.on("console", lambda m: m.type == "error" and errs.append(m.text))
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL)
        pg.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() === 'TITLE'", timeout=60000)
        pg.wait_for_timeout(600)
        cdp = ctx.new_cdp_session(pg)
        r = {}
        r["meta"] = pg.evaluate("() => document.querySelector('meta[name=viewport]').content")
        check("user-scalable=no" in r["meta"] and "maximum-scale=1" in r["meta"], "viewport meta blocks zoom")
        check(pg.evaluate("() => TOUCH.active()"), "touch UI active")
        st = pg.evaluate("""() => { const c = getComputedStyle(document.getElementById('game')), b = getComputedStyle(document.body), h = getComputedStyle(document.documentElement);
          return {ta: c.touchAction, us: c.userSelect || c.webkitUserSelect, bta: b.touchAction, ob: b.overscrollBehaviorY, oh: h.overscrollBehaviorY, ov: b.overflow, co: c.webkitTouchCallout}; }""")
        r["css"] = st
        check(st["ta"] == "none" and st["bta"] == "none", "touch-action: none on canvas and body")
        check(st["ob"] == "none" and st["oh"] == "none", "overscroll-behavior: none")
        check(st["us"] == "none", "user-select: none")
        check(pg.evaluate("() => TOUCH.helpOpen()"), "How to Play shows on first launch")
        hb = pg.evaluate("() => { const b = document.querySelector('#howto .howto-ok').getBoundingClientRect(); const c = document.querySelector('#howto .howto-card').getBoundingClientRect(); const e = document.querySelector('#howto .howto-card'); return {b:[b.left,b.top,b.width,b.height], c:[c.left,c.top,c.width,c.height], sh: e.scrollHeight, ch: e.clientHeight}; }")
        r["howto"] = hb
        check(hb["b"][2] >= 44 and hb["b"][3] >= 44, f"Got it button >= 44px ({hb['b'][2]:.0f}x{hb['b'][3]:.0f})")
        check(hb["c"][0] >= -2 and hb["c"][1] >= -2 and hb["c"][0] + hb["c"][2] <= w + 2 and hb["c"][1] + hb["c"][3] <= hh + 2, "How to Play card fits the screen")
        check(hb["sh"] <= hb["ch"] + 1, f"How to Play text fits without scrolling ({hb['sh']} vs {hb['ch']})")
        pg.wait_for_timeout(300)
        pg.screenshot(path=str(OUT / f"{key}-howto.png"))
        bx = hb["b"]; tap(cdp, (bx[0] + bx[2] / 2, bx[1] + bx[3] / 2)); pg.wait_for_timeout(300)
        check(not pg.evaluate("() => TOUCH.helpOpen()"), "Got it closes the overlay")
        check(pg.evaluate("() => localStorage.getItem('crumb_howto_seen_v1') === '1'"), "dismissal saved in localStorage")
        check(pg.evaluate("() => window.__CRUMB.getScreen()") == "TITLE", "closing help does not skip the title")
        doc = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight})")
        r["doc"] = doc
        check(doc["sw"] <= doc["iw"] and doc["sh"] <= doc["ih"], f"page has no overflow ({doc})")
        cv = pg.evaluate("() => { const b = document.getElementById('game').getBoundingClientRect(); return [b.left, b.top, b.width, b.height]; }")
        check(abs(cv[0]) < 1 and abs(cv[1]) < 1 and abs(cv[2] - w) < 1 and abs(cv[3] - hh) < 1, f"canvas fills the viewport {cv}")
        pg.screenshot(path=str(OUT / f"{key}-title.png"))
        tt, small = small_targets(pg)
        check(not small, "title tap targets >= 44px" + (f" {small[:3]}" if small else ""))
        a0 = pg.evaluate("() => window.__CRUMB.G.audio.ctx ? window.__CRUMB.G.audio.ctx.state : 'none'")
        tap(cdp, (w / 2, hh / 2)); pg.wait_for_timeout(400)
        a1 = pg.evaluate("() => window.__CRUMB.G.audio.ctx ? window.__CRUMB.G.audio.ctx.state : 'none'")
        r["audio"] = [a0, a1]
        check(a1 == "running", f"audio context running after first tap ({a0} -> {a1})")
        check(pg.evaluate("() => window.__CRUMB.getScreen()") == "HERO_SELECT", "tap leaves the title")
        pg.wait_for_timeout(500)
        tt, small = small_targets(pg)
        check(not small, f"hero select tap targets >= 44px (smallest {min([min(t['w'],t['h']) for t in tt]):.1f})" + (f" small={small[:4]}" if small else ""))
        pg.screenshot(path=str(OUT / f"{key}-heroselect.png"))
        c2 = pg.evaluate("""() => { const L = TOUCH.T.layout, rg = L.regions.find(r => r.id === 'cards'); const h = window.__CRUMB.G.hits.find(h => h.id === 'hero-1');
          return [rg.dst.x + (h.x + h.w/2 - rg.src.x) * rg.s, rg.dst.y + (h.y + h.h/2 - rg.src.y) * rg.s]; }""")
        tap(cdp, c2); pg.wait_for_timeout(300)
        check(pg.evaluate("() => window.__CRUMB.G.selectedIndex") == 1, "tap a hero card selects it")
        nx = hud_center(pg, "h.id === 'act-browse-next'"); bi = pg.evaluate("() => window.__CRUMB.G.browseIndex")
        tap(cdp, nx); pg.wait_for_timeout(200)
        check(pg.evaluate("() => window.__CRUMB.G.browseIndex") != bi, "> button browses tokens")
        c0 = pg.evaluate("""() => { const L = TOUCH.T.layout, rg = L.regions.find(r => r.id === 'cards'); const h = window.__CRUMB.G.hits.find(h => h.id === 'hero-0');
          return [rg.dst.x + (h.x + h.w/2 - rg.src.x) * rg.s, rg.dst.y + (h.y + h.h/2 - rg.src.y) * rg.s]; }""")
        tap(cdp, c0); pg.wait_for_timeout(200)
        check(pg.evaluate("() => window.__CRUMB.G.selectedIndex") == 0, "tap back to the first hero")
        tap(cdp, hud_center(pg, "h.id === 'act-start'"))
        pg.wait_for_function("() => window.__CRUMB.getScreen() === 'COMBAT'", timeout=15000)
        check(True, "START RUN button starts a run")
        wait_idle(pg); pg.wait_for_timeout(1300)
        tt, small = small_targets(pg)
        r["combatTargets"] = sorted(set((t["id"].rstrip("0123456789"), round(min(t["w"], t["h"]), 1)) for t in tt))
        cell = pg.evaluate("() => { const rg = TOUCH.T.layout.regions.find(r => r.id === 'board'); return 52 * rg.s; }")
        en = pg.evaluate("() => { const rg = TOUCH.T.layout.regions.find(r => r.id === 'stage'); const e = window.__CRUMB.getRun().enemies.find(e => e.hp > 0); return [210 * rg.s, rg.s]; }")
        r["cellCss"] = round(cell, 1); r["laneCss"] = round(en[0], 1)
        check(not small, f"combat HUD targets >= 44px" + (f" small={small[:4]}" if small else ""))
        check(cell >= 44, f"board tiles >= 44px ({cell:.1f})")
        check(en[0] >= 44, f"lanes >= 44px wide ({en[0]:.1f})")
        ov = pg.evaluate("() => window.__CRUMB.auditOverlaps()"); hov = pg.evaluate("() => TOUCH.auditHud()")
        check(not ov, f"stage overlap audit: {len(ov)}")
        check(not hov, f"HUD overlap audit: {len(hov)} {hov[:3]}")
        calm_board(pg); pg.wait_for_timeout(100)
        m0 = pg.evaluate("() => window.__CRUMB.getRun().hero.moves"); s0 = board_sig(pg)
        a = css_of_scene(pg, 216 + 52 * 2 + 24, 468 + 52 * 1 + 24); b = css_of_scene(pg, 216 + 52 * 3 + 30, 468 + 52 * 1 + 24)
        touch_drag(cdp, a, b)
        pg.wait_for_timeout(60); wait_idle(pg)
        m1 = pg.evaluate("() => window.__CRUMB.getRun().hero.moves"); s1 = board_sig(pg)
        check(s1 != s0 and m1 == m0 - 1, f"drag a row slides it (moves {m0}->{m1})")
        pg.evaluate("() => { window.__CRUMB.getRun().hero.moves = 2; }"); calm_board(pg)
        s0 = board_sig(pg)
        a = css_of_scene(pg, 216 + 52 * 5 + 24, 468 + 52 * 2 + 24); b = css_of_scene(pg, 216 + 52 * 5 + 24, 468 + 52 * 1 + 10)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": a[0], "y": a[1]}]})
        for i in range(1, 7):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": a[0], "y": a[1] + (b[1]-a[1]) * i / 6}]}); time.sleep(0.02)
        pg.wait_for_timeout(150)
        dragging = pg.evaluate("() => window.__CRUMB.G.drag")
        check(bool(dragging and dragging.get("axis") == "col"), f"column follows the finger mid-drag ({dragging})")
        pg.screenshot(path=str(OUT / f"{key}-combat-drag.png"))
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        pg.wait_for_timeout(60); wait_idle(pg)
        check(board_sig(pg) != s0, "drag a column slides it")
        pg.evaluate("() => { window.__CRUMB.getRun().hero.moves = 2; }"); calm_board(pg); s0 = board_sig(pg)
        a = css_of_scene(pg, 216 + 24, 468 + 24); b = css_of_scene(pg, 216 + 24 + 13, 468 + 24)
        touch_drag(cdp, a, b); pg.wait_for_timeout(200)
        check(board_sig(pg) == s0 and pg.evaluate("() => window.__CRUMB.getRun().hero.moves") == 2, "short wiggle does not slide")
        pg.evaluate("() => { window.__CRUMB.G.tapSel = null; }")
        calm_board(pg); s0 = board_sig(pg)
        tap(cdp, css_of_scene(pg, 216 + 52 * 1 + 24, 468 + 52 * 3 + 24)); pg.wait_for_timeout(150)
        check(pg.evaluate("() => !!window.__CRUMB.G.tapSel"), "first tap selects a tile")
        tap(cdp, css_of_scene(pg, 216 + 52 * 4 + 24, 468 + 52 * 3 + 24)); pg.wait_for_timeout(60); wait_idle(pg)
        check(board_sig(pg) != s0, "second tap in the same row slides it")
        pg.evaluate("""() => { const h = window.__CRUMB.getRun().hero; h.moves = 2; Object.keys(h.mana).forEach(k => h.mana[k] = 9);
          h.items.push({id:'popup_spring', name:'Pop-Up Spring', charges:1, desc:'Reroll every tile in a chosen row.'}); }""")
        pg.wait_for_timeout(200)
        spc = hud_center(pg, "h.meta && h.meta.kind === 'spell'")
        sid = pg.evaluate("() => TOUCH.T.hud.find(h => h.meta && h.meta.kind === 'spell').meta.id")
        tap(cdp, spc); pg.wait_for_timeout(200)
        ph = pg.evaluate("() => window.__CRUMB.getPhase()"); sel = pg.evaluate("() => TOUCH.T.sel")
        check(ph == "idle" and sel and sel["id"] == sid, f"first tap on a spell shows its info ({sid})")
        pg.wait_for_timeout(200)
        pg.screenshot(path=str(OUT / f"{key}-spell-info.png"))
        hov = pg.evaluate("() => TOUCH.auditHud()")
        check(not hov, f"HUD overlap audit with spell info: {len(hov)} {hov[:3]}")
        tap(cdp, hud_center(pg, "h.meta && h.meta.kind === 'spell'")); pg.wait_for_timeout(250)
        ph = pg.evaluate("() => window.__CRUMB.getPhase()")
        if ph == "targeting":
            check(True, "second tap casts (now aiming)")
            pg.screenshot(path=str(OUT / f"{key}-targeting.png"))
            hov = pg.evaluate("() => TOUCH.auditHud()")
            check(not hov, f"HUD overlap audit while aiming: {len(hov)} {hov[:3]}")
            check(hud_center(pg, "h.id === 'hud-cancel'") is not None, "CANCEL button while aiming")
            en0 = pg.evaluate("() => { const e = window.__CRUMB.getRun().enemies.find(e => e.hp > 0); return [e.lane, e.hp]; }")
            lane_pt = css_of_scene(pg, [80, 310, 540][en0[0]] + 105, 200, "stage")
            tap(cdp, lane_pt); pg.wait_for_timeout(300)
            check(pg.evaluate("() => window.__CRUMB.getPhase()") != "targeting", "tap a lane/enemy picks the target")
        else:
            check(ph != "idle" or pg.evaluate("() => TOUCH.T.sel") is None, f"second tap casts ({ph})")
        wait_idle(pg, 20000)
        if pg.evaluate("() => window.__CRUMB.getScreen()") == "COMBAT":
            pg.wait_for_timeout(300)
            ic = hud_center(pg, "h.meta && h.meta.id === 'popup_spring'")
            check(ic is not None, "item button shown")
            if ic:
                tap(cdp, ic); pg.wait_for_timeout(150); tap(cdp, hud_center(pg, "h.meta && h.meta.id === 'popup_spring'")); pg.wait_for_timeout(200)
                check(pg.evaluate("() => window.__CRUMB.getPhase()") == "targeting", "item: second tap asks for a row")
                tap(cdp, css_of_scene(pg, 216 + 52 * 3 + 24, 468 + 52 * 2 + 24)); pg.wait_for_timeout(300)
                check(pg.evaluate("() => window.__CRUMB.getPhase()") != "targeting", "item: tap a row uses it")
                wait_idle(pg, 20000)
        if pg.evaluate("() => window.__CRUMB.getScreen()") == "COMBAT":
            pg.evaluate("() => TOUCH.clearSel()"); pg.wait_for_timeout(100)
            spc = hud_center(pg, "h.meta && h.meta.kind === 'spell'")
            if spc:
                tap(cdp, spc, hold=0.6); pg.wait_for_timeout(150)
                check(pg.evaluate("() => !!TOUCH.T.sel") and pg.evaluate("() => window.__CRUMB.getPhase()") == "idle", "long-press shows info without casting")
        if pg.evaluate("() => window.__CRUMB.getScreen()") == "COMBAT":
            wait_idle(pg, 20000)
            ph0 = pg.evaluate("() => window.__CRUMB.getRun().hero.moves = 2")
            tap(cdp, hud_center(pg, "h.id === 'hud-end'")); pg.wait_for_timeout(150)
            ended = pg.evaluate("() => window.__CRUMB.getPhase() !== 'idle'")
            check(ended, "END TURN tap ends the turn")
            wait_idle(pg, 20000)
        tap(cdp, hud_center(pg, "h.id === 'tb-help'")); pg.wait_for_timeout(200)
        check(pg.evaluate("() => TOUCH.helpOpen()"), "? button reopens How to Play")
        pg.evaluate("() => TOUCH.closeHelp()"); pg.wait_for_timeout(100)
        f0 = pg.evaluate("() => FX.FX.reduced"); tap(cdp, hud_center(pg, "h.id === 'tb-fx'")); pg.wait_for_timeout(150)
        check(pg.evaluate("() => FX.FX.reduced") != f0, "FX button toggles reduced effects")
        tap(cdp, hud_center(pg, "h.id === 'tb-fx'")); pg.wait_for_timeout(150)
        pg.evaluate("() => window.scrollTo(0, 0)")
        touch_drag(cdp, (w / 2, hh - 12), (w / 2, 10)); pg.wait_for_timeout(300)
        touch_drag(cdp, (w / 2, 60), (w / 2, hh - 10)); pg.wait_for_timeout(300)
        sc = pg.evaluate("() => [window.scrollX, window.scrollY, visualViewport.scale]")
        check(sc[0] == 0 and sc[1] == 0 and sc[2] == 1, f"no page scroll, pull-to-refresh or zoom after swipes {sc}")
        tap(cdp, (w / 2, 30)); tap(cdp, (w / 2, 30)); pg.wait_for_timeout(400)
        check(pg.evaluate("() => visualViewport.scale") == 1, "double tap does not zoom")
        pg.evaluate("() => { window.__CRUMB.gotoRoom(2, true); }"); pg.wait_for_timeout(2000); wait_idle(pg, 20000); pg.wait_for_timeout(500)
        ov = pg.evaluate("() => window.__CRUMB.auditOverlaps()"); hov = pg.evaluate("() => TOUCH.auditHud()")
        check(not ov and not hov, f"overlaps in room 3: stage {len(ov)} hud {len(hov)}")
        pg.screenshot(path=str(OUT / f"{key}-combat.png"))
        pg.evaluate("() => { window.__CRUMB.gotoRoom(4, true); }"); pg.wait_for_timeout(2600); wait_idle(pg, 20000); pg.wait_for_timeout(400)
        ov = pg.evaluate("() => window.__CRUMB.auditOverlaps()"); hov = pg.evaluate("() => TOUCH.auditHud()")
        check(not ov and not hov, f"overlaps in boss room: stage {len(ov)} hud {len(hov)}")
        pg.screenshot(path=str(OUT / f"{key}-boss.png"))
        pg.evaluate("() => window.__CRUMB.forceUltimateFx('jam')"); pg.wait_for_timeout(350)
        pg.screenshot(path=str(OUT / f"{key}-ultimate.png"))
        pg.wait_for_timeout(1500)
        pg.evaluate("() => window.__CRUMB.offerLoot()"); pg.wait_for_timeout(1500)
        tt, small = small_targets(pg)
        check(not small, "loot tap targets >= 44px" + (f" {small[:3]}" if small else ""))
        pg.screenshot(path=str(OUT / f"{key}-loot.png"))
        lc = pg.evaluate("""() => { const L = TOUCH.T.layout; const rg = L.regions.find(r => r.id === 'loot-card-0') || L.regions[0]; const h = window.__CRUMB.G.hits.find(h => h.id === 'loot0');
          return [rg.dst.x + (h.x + h.w/2 - rg.src.x) * rg.s, rg.dst.y + (h.y + h.h/2 - rg.src.y) * rg.s]; }""")
        tap(cdp, lc); pg.wait_for_timeout(400)
        check(pg.evaluate("() => window.__CRUMB.getScreen()") in ("TRANSITION", "COMBAT", "VICTORY"), "tap a loot card picks it")
        pg.evaluate("() => { window.__CRUMB.G.screen = 'DEATH'; }"); pg.wait_for_timeout(700)
        tt, small = small_targets(pg)
        check(not small, "death screen tap targets >= 44px" + (f" {small[:3]}" if small else ""))
        pg.screenshot(path=str(OUT / f"{key}-death.png"))
        tap(cdp, hud_center(pg, "h.id === 'act-restart'")); pg.wait_for_timeout(400)
        check(pg.evaluate("() => window.__CRUMB.getScreen()") == "HERO_SELECT", "REBUILD & RETRY tap restarts")
        pg.set_viewport_size({"width": hh, "height": w}); pg.wait_for_timeout(700)
        cv = pg.evaluate("() => { const b = document.getElementById('game').getBoundingClientRect(); return [b.width, b.height, TOUCH.T.vw, TOUCH.T.vh, TOUCH.T.layout.portrait]; }")
        check(abs(cv[0] - hh) < 1 and abs(cv[1] - w) < 1, f"rotation re-lays out the canvas {cv}")
        doc = pg.evaluate("() => ({sw: document.documentElement.scrollWidth, sh: document.documentElement.scrollHeight, iw: innerWidth, ih: innerHeight})")
        check(doc["sw"] <= doc["iw"] and doc["sh"] <= doc["ih"], "no overflow after rotation")
        tt, small = small_targets(pg)
        check(not small, "tap targets >= 44px after rotation")
        r["errors"] = errs
        check(not errs, f"no console errors ({errs[:3]})")
        results[key] = r
        ctx.close()

    if not os.environ.get("SKIP_DESKTOP"):
        print("== desktop 1280x720", flush=True)
        errs = []
        pg = br.new_page(viewport={"width": 1280, "height": 720})
        pg.on("console", lambda m: m.type == "error" and errs.append(m.text)); pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(URL); pg.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() === 'TITLE'", timeout=60000)
        pg.wait_for_timeout(400)
        check(not pg.evaluate("() => TOUCH.active()"), "desktop stays on the classic layout")
        check(not pg.evaluate("() => TOUCH.helpOpen()"), "How to Play not forced on desktop")
        cvl = pg.locator("#game"); box = cvl.bounding_box(); k = box["width"] / 1280
        pg.mouse.click(box["x"] + 640 * k, box["y"] + 360 * k); pg.wait_for_timeout(300)
        check(pg.evaluate("() => window.__CRUMB.getScreen()") == "HERO_SELECT", "mouse click leaves title")
        pg.keyboard.press("Enter"); pg.wait_for_function("() => window.__CRUMB.getScreen() === 'COMBAT'", timeout=15000)
        check(True, "Enter starts a run")
        wait_idle(pg); pg.wait_for_timeout(1200)
        calm_board(pg); s0 = board_sig(pg)
        pg.mouse.click(box["x"] + (186 + 10) * k, box["y"] + (482 + 10) * k); pg.wait_for_timeout(80); wait_idle(pg)
        check(board_sig(pg) != s0, "mouse click on a row arrow slides it")
        calm_board(pg); s0 = board_sig(pg)
        pg.mouse.move(box["x"] + (216 + 52 * 2 + 24) * k, box["y"] + (468 + 52 * 2 + 24) * k); pg.mouse.down()
        pg.mouse.move(box["x"] + (216 + 52 * 3 + 30) * k, box["y"] + (468 + 52 * 2 + 24) * k, steps=6); pg.mouse.up()
        pg.wait_for_timeout(80); wait_idle(pg)
        check(board_sig(pg) != s0, "mouse drag on a row also slides it")
        pg.evaluate("() => { const h = window.__CRUMB.getRun().hero; Object.keys(h.mana).forEach(k => h.mana[k] = 9); h.moves = 2; }")
        sp = pg.evaluate("() => window.__CRUMB.G.hits.find(h => h.id === 'spell0')")
        pg.mouse.click(box["x"] + (sp["x"] + 20) * k, box["y"] + (sp["y"] + 20) * k); pg.wait_for_timeout(200)
        ph = pg.evaluate("() => window.__CRUMB.getPhase()")
        check(ph != "idle" or pg.evaluate("() => window.__CRUMB.getRun().hero.mana.bone") < 9, f"mouse click casts a spell in one click ({ph})")
        if ph == "targeting":
            pg.keyboard.press("Escape"); pg.wait_for_timeout(100)
            check(pg.evaluate("() => window.__CRUMB.getPhase()") == "idle", "Esc cancels targeting")
        wait_idle(pg, 20000)
        f0 = pg.evaluate("() => FX.FX.reduced"); pg.keyboard.press("f"); pg.wait_for_timeout(100)
        check(pg.evaluate("() => FX.FX.reduced") != f0, "F toggles reduced effects"); pg.keyboard.press("f")
        pg.keyboard.press("h"); pg.wait_for_timeout(100); check(pg.evaluate("() => TOUCH.helpOpen()"), "H opens How to Play on desktop")
        pg.keyboard.press("Escape"); pg.wait_for_timeout(100); check(not pg.evaluate("() => TOUCH.helpOpen()"), "Esc closes it")
        pg.keyboard.press("Space"); pg.wait_for_timeout(150)
        check(pg.evaluate("() => window.__CRUMB.getPhase()") != "idle", "Space ends the turn")
        wait_idle(pg, 20000); pg.wait_for_timeout(300)
        ov = pg.evaluate("() => window.__CRUMB.auditOverlaps()")
        check(not ov, f"desktop overlap audit: {len(ov)}")
        cvl.screenshot(path=str(OUT / "desktop-1280x720.png"))
        check(not errs, f"desktop: no console errors ({errs[:3]})")
    br.close()

json.dump(results, open(OUT / "mobile_check.json", "w"), indent=1)
print("\nMOBILE CHECK", "OK" if not fails else f"FAILED ({len(fails)})")
for f in fails: print("  -", f)
sys.exit(1 if fails else 0)
