#!/usr/bin/env python3
"""Load Toaster Pit v0.8.6, confirm a locked camera, grab screenshots, check the console."""
import sys, json, base64, functools
print = functools.partial(print, flush=True)
import os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHOT = ROOT / "shots" / "v0.8.6" / "tests" / "desktop"
SHOT.mkdir(parents=True, exist_ok=True)
INDEX = ROOT / "index.html"

def cam_key(c):
    if not c: return None
    return tuple(round(c[k], 5) for k in ("x", "y", "z", "lx", "ly", "lz", "fov"))

def main():
    from playwright.sync_api import sync_playwright
    errors = []
    logs = []
    cams = {}
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True,
            executable_path="/usr/bin/google-chrome",
            args=["--no-sandbox","--use-gl=angle","--use-angle=swiftshader","--ignore-gpu-blocklist"])
        page = browser.new_page(viewport={"width": 1280, "height": 720},
                                device_scale_factor=1)
        page.set_default_timeout(300000)
        page.on("pageerror", lambda e: errors.append(f"pageerror: {e}"))
        page.on("console", lambda m: logs.append(f"{m.type}: {m.text}") if m.type in ("error", "warning") else None)

        page.goto(os.environ.get("TP_URL") or INDEX.as_uri(), wait_until="load", timeout=120000)
        page.wait_for_timeout(3800)
        page.evaluate("()=>PIT.HUD._setLongMs(3000)")  # test box: input lands late on software GL

        def snap_cam(label):
            c = page.evaluate("() => PIT.Scene.getCameraState && PIT.Scene.getCameraState()")
            cams[label] = c
            print("cam", label, json.dumps(c))
            return c

        # v0.6.2 desktop regression: no how-to modal on desktop, mouse clicks + keys work
        def frames(n=2):
            page.evaluate("n=>new Promise(r=>{let k=0;function f(){if(++k>=n)r(1);else requestAnimationFrame(f)}requestAnimationFrame(f)})", n)
        def click_btn(bid):
            frames(2)
            b = page.evaluate("id=>{const b=PIT.HUD._buttons().find(b=>b.id===id);return b&&{x:b.x+b.w/2,y:b.y+b.h/2}}", bid)
            if not b:
                errors.append(f"desktop: button {bid} missing"); return False
            page.mouse.click(b["x"], b["y"]); frames(2); return True
        desk = {}
        desk["modal_on_load"] = page.evaluate("() => PIT.HUD.modal()")
        click_btn("menu"); desk["menu_click"] = page.evaluate("() => PIT.HUD.modal()")
        page.keyboard.press("Escape"); frames(2); desk["esc_closes"] = page.evaluate("() => PIT.HUD.modal()")
        page.keyboard.press("?"); frames(2); desk["help_key"] = page.evaluate("() => PIT.HUD.modal()")
        page.keyboard.press("Escape"); frames(2)
        click_btn("start"); desk["mouse_start"] = page.evaluate("() => PIT.game.screen")
        page.wait_for_timeout(600)
        print("desktop", json.dumps(desk))
        if desk != {"modal_on_load": None, "menu_click": "menu", "esc_closes": None, "help_key": "howto", "mouse_start": "play"}:
            errors.append("desktop regression: " + json.dumps(desk))
        snap_cam("play")
        page.screenshot(path=str(SHOT / "play.png"))

        # v0.7 on-screen interactables: actual mouse clicks, not calls to useTool
        def ia_click(iid, cond, label):
            frames(2)
            b = page.evaluate("id=>PIT.HUD._buttons().find(b=>b.id===id)", iid)
            if not b:
                errors.append("interactable missing: " + iid); return
            page.mouse.click(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2)
            frames(3)
            try: page.wait_for_function(cond, timeout=120000); print("PASS", label)
            except: errors.append(label)
        ia_click("ia:dial", "()=>PIT.game.state.tools.dial==='butter'", "mouse turns butter dial")
        ia_click("ia:sticker:0", "()=>PIT.game.state.tools.stickers[0].peeled", "mouse peels cabinet sticker")
        page.evaluate("()=>{PIT.game.forceGrid([['plain','butter','jam','avocado','skull'],['jam','plain','skull','butter','avocado'],['butter','jam','plain','skull','golden']], false); PIT.game.state.tools.tray=9;}")
        ia_click("ia:tray", "()=>PIT.game.state.tools.tray===0", "mouse cashes crumb tray")
        page.evaluate("()=>PIT.game.state.tools.smacked=false")
        sm0 = page.evaluate("()=>PIT.game.state.tools.smacksLeft")
        ia_click("ia:smack", f"()=>PIT.game.state.tools.smacksLeft==={sm0-1}", "mouse smacks cabinet")
        page.evaluate("()=>{if(PIT.Scene.isSpinning()) PIT.Scene.finishSpin();}"); frames(3)
        page.evaluate("()=>PIT.game.forceGrid([['burnt','burnt','burnt','plain','jam'],['plain','jam','butter','plain','jam'],['jam','plain','avocado','butter','plain']], false)")
        f0 = page.evaluate("()=>PIT.game.state.tools.foam")
        ia_click("ia:foam", f"()=>PIT.game.state.tools.foam==={f0-1} && !PIT.game.state.lastGrid.flat().includes('burnt')", "mouse sprays foam")
        page.evaluate("()=>PIT.game.forceGrid([['jam','jam','jam','plain','butter'],['plain','avocado','butter','plain','jam'],['butter','plain','avocado','butter','plain']], false)")
        ia_click("ia:tv", "()=>PIT.game.state.tools.tvLeft===0", "mouse bets on TV")
        page.wait_for_function("()=>PIT.game.screen==='play'", timeout=120000)
        lucky = page.evaluate("()=>PIT.game.state.tools.lucky")
        ia_click(f"ia:nft:{lucky}", "()=>PIT.game.state.tools.luckyUsed===true", "mouse claims lucky skull frame")
        ia_click("cell:1,2", "()=>PIT.game.state.tools.held[2]===true", "mouse holds reel")
        # Use a normal fresh run for legacy regressions and shots below
        page.evaluate("()=>PIT.game.start()"); frames(3)
        b = page.evaluate("()=>PIT.HUD._buttons().find(b=>b.id==='ia:dial')")
        page.mouse.move(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2); frames(5)
        if page.evaluate("()=>PIT.HUD._cursor()") != "pointer": errors.append("interactable cursor not pointer")
        if page.evaluate("()=>PIT.HUD._tip()&&PIT.HUD._tip().id") != "ia:dial": errors.append("interactable tooltip missing")
        page.screenshot(path=str(SHOT / "hover-tooltip.png"))
        page.mouse.move(1200,650); frames(3)
        page.screenshot(path=str(SHOT / "play.png"))

        # Mid-spin motion blur — start a pull and shoot before it lands
        page.keyboard.press("Space")
        page.wait_for_timeout(450)
        spinning = page.evaluate("() => !!(PIT.Scene.isSpinning && PIT.Scene.isSpinning())")
        blur = page.evaluate("""() => {
          const d = PIT.Scene.debugReels && PIT.Scene.debugReels();
          return d && d.map(r => r && (r.uvOff != null ? r : r));
        }""")
        print("spinning", spinning)
        snap_cam("spinning")
        page.screenshot(path=str(SHOT / "spinning-blur.png"))
        page.evaluate("() => { if (PIT.Scene.finishSpin) PIT.Scene.finishSpin(); }")
        page.wait_for_timeout(400)

        # Shop — camera must not dolly
        page.evaluate("""() => {
          const G = PIT.game;
          if (!G.state) G.start();
          G.give(200);
          if (PIT.HUD.clearPops) PIT.HUD.clearPops();
          G.openShop();
        }""")
        page.wait_for_timeout(900)
        snap_cam("shop")
        page.screenshot(path=str(SHOT / "shop.png"))
        page.evaluate("""() => { PIT.game.leaveShop(); }""")
        page.wait_for_timeout(300)
        snap_cam("leave-shop")

        # Big win — four Toasty Skulls
        ev = page.evaluate("""() => {
          const skull = [
            ['skull','skull','skull','skull','golden'],
            ['jam','avocado','golden','jam','plain'],
            ['golden','butter','plain','avocado','golden']
          ];
          if (PIT.HUD.clearPops) PIT.HUD.clearPops();
          const ev = PIT.game.forceGrid(skull, true);
          PIT.HUD.setLine('Toasty Skull. X eyes, good luck.');
          return ev;
        }""")
        print("big-win ev", ev)
        page.wait_for_timeout(1200)
        snap_cam("big-win")
        page.screenshot(path=str(SHOT / "big-win.png"))

        # Jackpot / particles — five Toasty Skulls (320)
        evj = page.evaluate("""() => {
          const skull = [
            ['skull','skull','skull','skull','skull'],
            ['golden','golden','golden','jam','plain'],
            ['butter','avocado','plain','golden','butter']
          ];
          if (PIT.HUD.clearPops) PIT.HUD.clearPops();
          const ev = PIT.game.forceGrid(skull, true);
          return ev;
        }""")
        print("jackpot ev", evj)
        page.wait_for_timeout(550)
        snap_cam("jackpot")
        page.screenshot(path=str(SHOT / "jackpot.png"))

        # Burn
        evb = page.evaluate("""() => {
          const burnt = [
            ['burnt','burnt','burnt','burnt','burnt'],
            ['plain','burnt','jam','burnt','plain'],
            ['burnt','plain','burnt','plain','butter']
          ];
          if (PIT.HUD.clearPops) PIT.HUD.clearPops();
          const ev = PIT.game.forceGrid(burnt, true);
          PIT.HUD.flash('BURN', PIT.PAL.glitch, true, 1.6);
          PIT.HUD.setLine('Burnt. Wipe those crumbs off.');
          return ev;
        }""")
        print("burn ev", evb)
        page.wait_for_timeout(550)
        snap_cam("burn")
        page.screenshot(path=str(SHOT / "burn.png"))

        # Q low-quality toggle still works with the graffiti reskin
        page.keyboard.press("q")
        page.wait_for_timeout(500)
        lowq = page.evaluate("() => PIT.Scene.quality()")
        page.screenshot(path=str(SHOT / "lowq.png"))
        page.keyboard.press("q")
        page.wait_for_timeout(300)
        print("low quality toggled ->", lowq, "back ->", page.evaluate("() => PIT.Scene.quality()"))
        snap_cam("lowq")

        # Raw back-wall texture (procedural) for reference
        b64 = page.evaluate("""() => {
          const t = PIT.GraffitiWalls && PIT.GraffitiWalls.backWall(true);
          return t ? t.color.toDataURL('image/png').split(',')[1] : null;
        }""")
        if b64:
            (SHOT / "wall-texture.png").write_bytes(base64.b64decode(b64))

        info = page.evaluate("""() => ({
          graffiti: !!(PIT.Graffiti && PIT.Graffiti.ready),
          lowqWorked: true,
          version: PIT.VERSION,
          nftCount: PIT.Nfts && PIT.Nfts.count && PIT.Nfts.count(),
          artReady: !!(PIT.SymbolArt && PIT.SymbolArt.isReady && PIT.SymbolArt.isReady()),
          quality: PIT.Scene.quality(),
          hasBloom: !!(PIT.Post && PIT.Post.bloom && PIT.Post.bloom()),
          hasShake: !!(PIT.Post && PIT.Post.setShake),
          hasRgb: !!(PIT.Post && PIT.Post.setRgbSplit),
          audio: !!(PIT.audio && PIT.audio.win && PIT.audio.spinStart && PIT.audio.reelStop && PIT.audio.setTension && PIT.audio.gameOver),
          audioStarted: !!(PIT.audio && PIT.audio.started && PIT.audio.started()),
          muted: !!(PIT.audio && PIT.audio.muted && PIT.audio.muted()),
          screen: PIT.game.screen
        })""")
        info["lowqWorked"] = (lowq is False)
        print(json.dumps(info, indent=2))

        # Wall close-up: crop of the same locked-camera frame (left tagged wall), upscaled 2x
        from PIL import Image
        im = Image.open(SHOT / "play.png")
        W2, H2 = im.size
        crop = im.crop((0, int(H2 * 0.08), int(W2 * 0.36), int(H2 * 0.78)))
        crop.resize((crop.width * 2, crop.height * 2), Image.LANCZOS).save(SHOT / "wall-closeup.png")
        browser.close()

    print("---- console warnings/errors ----")
    for L in logs:
        print(L)
    print("---- page errors ----")
    for e in errors:
        print(e)
    if errors:
        print("FAIL: page errors")
        sys.exit(1)
    severe = [L for L in logs if L.startswith("error:")]
    severe = [L for L in severe if "ReadPixels" not in L and "willReadFrequently" not in L]
    if severe:
        print("FAIL: console errors")
        for L in severe:
            print(L)
        sys.exit(1)

    keys = [cam_key(cams[k]) for k in cams]
    if len(set(keys)) != 1:
        print("FAIL: camera moved:", json.dumps(cams, indent=2))
        sys.exit(1)
    print("camera locked at", keys[0])
    if info.get("version") != "0.8.6":
        print("FAIL: version", info.get("version"))
        sys.exit(1)
    if not info.get("graffiti"):
        print("FAIL: graffiti fonts not ready")
        sys.exit(1)
    if not info.get("lowqWorked"):
        print("FAIL: Q low quality did not toggle")
        sys.exit(1)
    if not info.get("audio"):
        print("FAIL: audio API incomplete")
        sys.exit(1)
    if not info.get("hasShake"):
        print("FAIL: no post shake")
        sys.exit(1)
    needed = ["play.png", "big-win.png", "burn.png", "shop.png", "wall-closeup.png"]
    for n in needed:
        if not (SHOT / n).exists():
            print("FAIL: missing shot", n)
            sys.exit(1)
    print("OK, shots in", SHOT)
    return 0

if __name__ == "__main__":
    sys.exit(main() or 0)
