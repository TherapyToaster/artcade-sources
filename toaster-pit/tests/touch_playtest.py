"""Toaster Pit v0.8.6 touch playtest: taps only (CDP touch events), mobile emulation.
Full session at 390x844 portrait, rotation to landscape, plus layout checks at 375x667.
Test setup shortcuts (documented): money/debt/session values are set via PIT.game.state
only to reach the buy and game-over branches quickly; every ACTION is a real tap."""
import json, os, sys, time
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
URL = os.environ.get("TP_URL") or (ROOT / "index.html").as_uri()
OUT = ROOT / "shots" / "v0.8.6" / "tests"
OUT.mkdir(parents=True, exist_ok=True)
errs, log, fails = [], [], []

def note(msg):
    print(msg, flush=True); log.append(msg)

def check(cond, msg):
    note(("PASS " if cond else "FAIL ") + msg)
    if not cond: fails.append(msg)

ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]

class Phone:
    def __init__(self, browser, w, h, dsf):
        self.ctx = browser.new_context(viewport={"width": w, "height": h}, device_scale_factor=dsf,
                                       is_mobile=True, has_touch=True)
        self.pg = self.ctx.new_page()
        self.pg.set_default_timeout(300000)
        self.pg.on("pageerror", lambda e: errs.append(f"[{w}x{h}] {e}"))
        self.pg.on("console", lambda m: errs.append(f"[{w}x{h}] {m.text}") if m.type == "error" else None)
        self.cdp = self.ctx.new_cdp_session(self.pg)
        self.pg.goto(URL, wait_until="load")
        self.pg.wait_for_function("()=>window.PIT&&PIT.HUD&&PIT.HUD._buttons().length>0", timeout=60000)
        # setup (perf only): software GL on the build box is very slow, so run in Q low-quality mode
        # unless TP_HQ=1. The Q toggle itself is still exercised by tapping the menu button below.
        if os.environ.get("TP_HQ") != "1":
            self.ev("()=>PIT.Scene.setQuality(false)")
        # setup (test box only): CDP touch input lands ~1 s late on software GL, so a 60 ms tap would
        # read as a long-press. Raise the threshold; long_press() holds well past it.
        self.ev("()=>PIT.HUD._setLongMs(3000)")
        self.frames(3)

    def ev(self, js, arg=None):
        return self.pg.evaluate(js, arg) if arg is not None else self.pg.evaluate(js)

    def frames(self, n=2):
        self.ev("n=>new Promise(r=>{let k=0;function f(){if(++k>=n)r(1);else requestAnimationFrame(f)}requestAnimationFrame(f)})", n)

    def buttons(self):
        return self.ev("()=>PIT.HUD._buttons().map(b=>({id:b.id,x:b.x,y:b.y,w:b.w,h:b.h,label:b.label||''}))")

    def find(self, pred, timeout=60):
        self.frames(2)
        t0 = time.time()
        while time.time() - t0 < timeout:
            for b in self.buttons():
                if pred(b): return b
            self.frames(1)
        return None

    def touch(self, kind, x, y):
        pts = [] if kind == "touchEnd" else [{"x": x, "y": y, "id": 1, "radiusX": 6, "radiusY": 6, "force": 1}]
        self.cdp.send("Input.dispatchTouchEvent", {"type": kind, "touchPoints": pts})

    def tap_xy(self, x, y, hold_ms=60):
        self.touch("touchStart", x, y); self.pg.wait_for_timeout(hold_ms); self.touch("touchEnd", x, y)
        self.frames(2)

    def tap(self, bid, timeout=60, hold_ms=60):
        pred = bid if callable(bid) else (lambda b: b["id"] == bid)
        b = self.find(pred, timeout)
        if not b:
            dbg = self.ev("()=>({screen:PIT.game.screen,modal:PIT.HUD.modal(),status:PIT.game.state&&PIT.game.state.status,pulls:PIT.game.state&&PIT.game.state.pullsLeft,spin:!!(PIT.Scene.isSpinning&&PIT.Scene.isSpinning()),btns:PIT.HUD._buttons().filter(b=>!b.id.startsWith('cell:')).map(b=>b.id+':'+b.label)})")
            check(False, f"button {getattr(bid, '__name__', bid) if not isinstance(bid, str) else bid} present {dbg}"); return None
        self.tap_xy(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2, hold_ms)
        return b

    def long_press(self, bid):
        return self.tap(bid, hold_ms=4500)

    def wait(self, js, timeout=90000):
        try:
            self.pg.wait_for_function(js, timeout=timeout); return True
        except Exception:
            return False

    def page_checks(self, tag):
        self.frames(2)
        st = self.ev("""()=>({sx:scrollX,sy:scrollY,scale:visualViewport?visualViewport.scale:1,
            sh:document.scrollingElement.scrollHeight,ih:innerHeight,sw:document.scrollingElement.scrollWidth,iw:innerWidth})""")
        check(st["sx"] == 0 and st["sy"] == 0 and st["scale"] == 1 and st["sh"] <= st["ih"] and st["sw"] <= st["iw"],
              f"{tag}: no scroll/zoom {st}")
        bs = [b for b in self.buttons() if not b["id"].startswith("cell:")]
        small = [b for b in bs if b["w"] < 44 or b["h"] < 44]
        check(not small, f"{tag}: all {len(bs)} tap targets >=44px" + (f" small={small}" if small else ""))
        vw, vh = st["iw"], st["ih"]
        off = [b["id"] for b in bs if b["x"] < -1 or b["y"] < -1 or b["x"] + b["w"] > vw + 1 or b["y"] + b["h"] > vh + 1]
        check(not off, f"{tag}: all targets on-screen" + (f" off={off}" if off else ""))
        bar = [b for b in bs if b["id"] in ("mute", "help", "menu")]
        check(bar and all(b["y"] > vh * 0.75 for b in bar), f"{tag}: control bar in bottom thumb zone")

    def gestures(self, tag):
        # swipe + double-tap + pinch-ish should not scroll/zoom
        self.touch("touchStart", 200, 400)
        for i in range(8): self.touch("touchMove", 200, 400 - i * 30); self.pg.wait_for_timeout(16)
        self.touch("touchEnd", 0, 0)
        self.tap_xy(195, 300, 30); self.tap_xy(195, 300, 30)
        self.frames(2)
        st = self.ev("()=>({sy:scrollY,scale:visualViewport.scale})")
        check(st["sy"] == 0 and st["scale"] == 1, f"{tag}: swipe/double-tap did not scroll or zoom {st}")

    def shot(self, name):
        self.frames(3)
        self.pg.screenshot(path=str(OUT / name), timeout=240000)
        note(f"shot {OUT / name}")


def wait_idle(ph, timeout=180000):
    return ph.wait("()=>PIT.game.screen!=='spin' && !(PIT.Scene.isSpinning&&PIT.Scene.isSpinning())", timeout)

with sync_playwright() as p:
    br = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome", args=ARGS)

    # ---------------- full session, 390x844 portrait ----------------
    ph = Phone(br, 390, 844, 2)
    check(ph.ev("()=>PIT.VERSION") == "0.8.6", "version 0.7.0")
    check(ph.ev("()=>PIT.HUD.modal()") == "howto", "how-to overlay shows on first touch launch")
    ph.shot("howto-overlay.png")
    ph.tap("howto-ok")
    check(ph.wait("()=>PIT.HUD.modal()===null", 90000), "GOT IT closes how-to")
    check(ph.ev("()=>localStorage.getItem('tp_howto_seen')") is not None, "how-to remembered")
    ph.page_checks("title 390x844")
    ph.gestures("title 390x844")
    ph.tap("help")
    check(ph.wait("()=>PIT.HUD.modal()==='howto'", 90000), "? button reopens how-to")
    ph.tap_xy(195, 60)  # tap outside closes
    check(ph.wait("()=>PIT.HUD.modal()===null", 90000), "tap outside closes modal")

    ph.tap("start")
    check(ph.wait("()=>PIT.game.screen==='play'", 90000), "SIT DOWN tap starts a run")
    check(ph.ev("()=>PIT.audio.ctxState&&PIT.audio.ctxState()") == "running", "audio context running after first taps")

    # first pull via the PULL button
    pulls0 = ph.ev("()=>PIT.game.state.pullsLeft")
    ph.tap(lambda b: b["id"] == "pull" and b["label"] == "PULL")
    check(ph.wait(f"()=>PIT.game.state.pullsLeft<{pulls0}", 90000), "PULL tap spins (pullsLeft decremented)")
    wait_idle(ph)
    # double-fire guard: one tap = one pull
    check(ph.ev("()=>PIT.game.state.pullsLeft") == pulls0 - 1, "one tap = exactly one pull (no double fire)")
    ph.ev("()=>PIT.HUD.clearPops&&PIT.HUD.clearPops()")
    ph.shot("portrait-390x844.png")

    # second pull via the lever in the 3D scene
    rects = ph.ev("()=>PIT.Scene.screenRects()")
    lv = rects["lever"]
    p1 = ph.ev("()=>PIT.game.state.pullsLeft")
    ph.tap_xy(lv["x"] + lv["w"] / 2, lv["y"] + lv["h"] / 2)
    check(ph.wait(f"()=>PIT.game.state.pullsLeft<{p1}", 90000), f"tapping the lever pulls (lever rect {[round(v) for v in lv.values()]})")
    wait_idle(ph)

    # inspect a symbol: tap a reel cell
    c = rects["cells"][1][2]
    # v0.7: tap a reel = hold it; long-press = symbol info
    ph.tap_xy(c["x"] + c["w"] / 2, c["y"] + c["h"] / 2, 4500)
    check(ph.wait("()=>PIT.HUD.modal()==='inspect'", 90000), "long-press on a reel cell opens symbol info")
    ph.tap("close")
    check(ph.wait("()=>PIT.HUD.modal()===null", 90000), "CLOSE closes info")
    ph.tap_xy(c["x"] + c["w"] / 2, c["y"] + c["h"] / 2)
    check(ph.wait("()=>PIT.game.state.tools.held[2]===true", 90000), "tapping a reel cell holds that reel")
    ph.tap_xy(c["x"] + c["w"] / 2, c["y"] + c["h"] / 2)
    check(ph.wait("()=>PIT.game.state.tools.held[2]===false", 90000), "tapping a held reel releases it")

    # ---- v0.7 interactables, taps only (setup lines only shape the grid / result) ----
    def ia_tap(iid, cond_js, label, hold_ms=60):
        b = ph.find(lambda b: b["id"] == iid, 30)
        if not b:
            check(False, f"interactable {iid} has a tap target"); return
        check(b["w"] >= 44 and b["h"] >= 44, f"{iid} tap target >=44px ({round(b['w'])}x{round(b['h'])})")
        ph.tap_xy(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2, hold_ms)
        check(ph.wait(cond_js, 90000), label)
    ia_tap("ia:dial", "()=>PIT.game.state.tools.dial==='butter'", "tap BUTTER DIAL turns it to Butter Skull")
    ia_tap("ia:sticker:1", "()=>PIT.game.state.tools.stickers[1].peeled", "tap sticker peels it")
    ia_tap("ia:tray", "()=>PIT.game.state.tools.tray===0", "tap CRUMB TRAY cashes it in")
    sm0 = ph.ev("()=>PIT.game.state.tools.smacksLeft")
    ia_tap("ia:smack", f"()=>PIT.game.state.tools.smacksLeft==={sm0 - 1}", "tap SMACK plate uses a smack")
    wait_idle(ph)
    ph.ev("()=>PIT.game.forceGrid([['burnt','burnt','burnt','plain','jam'],['plain','jam','butter','plain','jam'],['jam','plain','avocado','butter','plain']], false)")
    f0 = ph.ev("()=>PIT.game.state.tools.foam")
    ia_tap("ia:foam", f"()=>PIT.game.state.tools.foam==={f0 - 1} && !PIT.game.state.lastGrid.flat().includes('burnt')", "tap CRUMB FOAM clears Burnt Toast")
    ph.ev("()=>PIT.game.forceGrid([['jam','jam','jam','plain','butter'],['plain','avocado','butter','plain','jam'],['butter','plain','avocado','butter','plain']], false)")
    tv0 = ph.ev("()=>PIT.game.state.tools.tvLeft")
    ia_tap("ia:tv", f"()=>PIT.game.state.tools.tvLeft==={tv0 - 1}", "tap TOASTY TV places the double-or-nothing bet")
    ph.wait("()=>PIT.game.screen==='play'", 90000)
    lucky = ph.ev("()=>PIT.game.state.tools.lucky")
    ia_tap(f"ia:nft:{lucky}", "()=>PIT.game.state.tools.luckyUsed===true", "tap the glowing NFT frame claims the lucky skull")
    # v0.8: tap a (non-lucky) wall frame = credit card for the animated piece on it
    other = 1 if lucky == 0 else 0
    ia_tap(f"ia:nft:{other}", "()=>!!PIT.HUD._card()", "v0.8: tap a wall frame shows its art credit")
    note("credit card: " + json.dumps(ph.ev("()=>PIT.HUD._card()")))
    ph.shot("phone-credit.png") if hasattr(ph, "shot") else None
    # long-press an interactable = info card with a USE button
    ia_tap("ia:dial", "()=>PIT.HUD.modal()==='inspect'", "long-press BUTTER DIAL opens its info card", 4500)
    d0 = ph.ev("()=>PIT.game.state.tools.dial")
    ph.tap("inspect-use")
    check(ph.wait(f"()=>PIT.game.state.tools.dial!=='{d0}' && PIT.HUD.modal()===null", 90000), "info card USE button works")
    ph.page_checks("interactables 390x844")
    ph.ev("()=>PIT.HUD.clearPops&&PIT.HUD.clearPops()")
    ph.shot("phone-interactables-390x844.png")

    # play out the session with taps until the FRIDGE button
    # (setup: trim the session to 1 remaining pull so the slow software-GL box finishes in time)
    ph.ev("()=>{const s=PIT.game.state; if(s.pullsLeft>1) s.pullsLeft=1;}")
    for i in range(20):
        if ph.find(lambda b: b["id"] == "pull" and b["label"] == "FRIDGE", 1): break
        ph.tap(lambda b: b["id"] in ("pull",) and b["label"] == "PULL", 30)
        wait_idle(ph)
    ph.tap(lambda b: b["id"] == "pull" and b["label"] == "FRIDGE")
    check(ph.wait("()=>PIT.game.screen==='shop'", 90000), "FRIDGE tap opens the shop")
    ph.ev("()=>{PIT.game.state.loose=Math.max(PIT.game.state.loose,99)}")  # setup: afford a charm
    ph.page_checks("shop 390x844")
    ph.shot("shop-mobile.png")
    offer = ph.find(lambda b: b["id"].startswith("offer:"))
    cid = offer["id"].split(":", 1)[1]
    ph.tap(offer["id"])
    check(ph.wait("()=>PIT.HUD.modal()==='inspect'", 90000), "tapping an offer opens inspect (no accidental buy)")
    check(not ph.ev(f"()=>!!PIT.game.state.charms['{cid}']"), "offer not bought by the inspect tap")
    ph.tap("inspect-buy")
    check(ph.wait(f"()=>!!PIT.game.state.charms['{cid}']", 90000), f"BUY in inspect buys {cid}")
    ph.tap("bank")
    check(ph.wait("()=>PIT.game.screen==='play'", 90000), "BANK + GO leaves the shop")
    check(ph.find(lambda b: b["id"] == "pull" and b["label"] == "PULL", 60) is not None,
          "next session shows PULL again (not FRIDGE)")

    # inspect a charm via long-press on its icon
    ph.long_press(f"charm:{cid}")
    check(ph.wait("()=>PIT.HUD.modal()==='inspect'", 90000), "long-press charm icon opens charm info")
    ph.tap("close"); ph.wait("()=>PIT.HUD.modal()===null", 90000)
    ph.tap(f"charm:{cid}")
    check(ph.wait("()=>PIT.HUD.modal()==='inspect'", 90000), "tap charm icon opens charm info")
    ph.tap("close"); ph.wait("()=>PIT.HUD.modal()===null", 90000)

    # mute via bar, unmute via menu, Q via menu, CRT via menu
    ph.tap("mute")
    check(ph.wait("()=>PIT.audio.muted()===true", 90000), "SOUND button mutes")
    ph.tap("menu")
    check(ph.wait("()=>PIT.HUD.modal()==='menu'", 90000), "MENU opens menu")
    ph.tap("mute")
    check(ph.wait("()=>PIT.audio.muted()===false", 90000), "menu sound toggle unmutes")
    q0 = ph.ev("()=>PIT.Scene.quality()")
    ph.tap("q")
    check(ph.wait(f"()=>PIT.Scene.quality()==={str(not q0).lower()}", 90000), "menu QUALITY toggles Q low-quality mode")
    ph.tap("q"); ph.wait(f"()=>PIT.Scene.quality()==={str(q0).lower()}", 90000)
    crt0 = ph.ev("()=>PIT.Scene.crtOn()")
    ph.tap("crt"); check(ph.ev("()=>PIT.Scene.crtOn()") != crt0, "menu CRT toggle works")
    ph.tap("crt")
    ph.tap("close")

    # rotate to landscape
    ph.pg.set_viewport_size({"width": 844, "height": 390})
    ph.ev("()=>window.dispatchEvent(new Event('orientationchange'))")
    ph.frames(3)
    sz = ph.ev("()=>PIT.HUD._size()")
    check(abs(sz["W"] - 844) < 2 and abs(sz["H"] - 390) < 2, f"HUD resized on rotate {sz}")
    ph.page_checks("landscape 844x390")
    ph.ev("()=>PIT.HUD.clearPops&&PIT.HUD.clearPops()")
    ph.shot("landscape-844x390.png")
    p2 = ph.ev("()=>PIT.game.state.pullsLeft")
    ph.tap(lambda b: b["id"] == "pull" and b["label"] == "PULL")
    check(ph.wait(f"()=>PIT.game.state.pullsLeft<{p2}", 90000), "PULL works in landscape")
    wait_idle(ph)
    ph.pg.set_viewport_size({"width": 390, "height": 844})
    ph.ev("()=>window.dispatchEvent(new Event('orientationchange'))")
    ph.frames(3)
    ph.page_checks("rotated back 390x844")

    # restart via menu
    ph.tap("menu"); ph.tap("restart")
    check(ph.wait("()=>PIT.game.screen==='play' && PIT.game.state.session===1 && PIT.HUD.modal()===null", 90000),
          "menu RESTART RUN starts a fresh run")

    # game over: setup last session with unpayable debt, then taps only
    ph.ev("()=>{const s=PIT.game.state; s.session=3; s.pullsLeft=0; s._shopReady=true; s.debt=99999;}")
    ph.tap(lambda b: b["id"] == "pull" and b["label"] == "FRIDGE")
    ph.wait("()=>PIT.game.screen==='shop'", 90000)
    ph.tap("bank")
    check(ph.wait("()=>PIT.game.screen==='deadline'", 90000), "deadline reached")
    ph.tap("burnt")
    check(ph.wait("()=>PIT.game.screen==='burnt'", 90000), "GET BURNT tap -> game over")
    ph.page_checks("burnt 390x844")
    ph.tap("retry")
    check(ph.wait("()=>PIT.game.screen==='play' && PIT.game.state.session===1", 90000), "retry tap restarts after game over")
    # stale double-tap guard: tapping where retry was must not restart again
    check(ph.ev("()=>PIT.audio.ctxState()") == "running", "audio still running at end")
    ph.ctx.close()

    # ---------------- 375x667 portrait + landscape (dsf 3) ----------------
    for (w, h, dsf, name) in [(375, 667, 3, "portrait-375x667.png"), (667, 375, 3, None), (390, 844, 3, None)]:
        ph = Phone(br, w, h, dsf)
        if ph.ev("()=>PIT.HUD.modal()") == "howto": ph.tap("howto-ok")
        ph.page_checks(f"title {w}x{h}")
        ph.tap("start"); ph.wait("()=>PIT.game.screen==='play'", 90000)
        pl = ph.ev("()=>PIT.game.state.pullsLeft")
        ph.tap(lambda b: b["id"] == "pull" and b["label"] == "PULL")
        check(ph.wait(f"()=>PIT.game.state.pullsLeft<{pl}", 90000), f"PULL works at {w}x{h} dsf{dsf}")
        wait_idle(ph)
        ph.page_checks(f"play {w}x{h}")
        ph.gestures(f"play {w}x{h}")
        if name:
            ph.ev("()=>PIT.HUD.clearPops&&PIT.HUD.clearPops()")
            ph.shot(name)
        ph.ctx.close()
    br.close()

check(not errs, f"0 console errors ({len(errs)}) {errs[:5]}")
(OUT / "touch-playtest.json").write_text(json.dumps({"log": log, "fails": fails, "errors": errs}, indent=1))
print("FAILS", len(fails), fails, flush=True)
sys.exit(1 if fails else 0)
