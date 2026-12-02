"""Toaster Pit v0.8.0: animated NFT wall checks + showcase shots (served over http so the WebP sheets load).
Checks: sheets load, frames animate, timed swap + deadline rotation, tap a frame -> credit card, hover tooltip credit,
menu -> credits pages, Q low quality = static, file:// fallback has no errors. Shots in shots/v0.8/."""
import os, sys, json, time
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parent.parent; OUT = ROOT / "shots" / "v0.8.6"; OUT.mkdir(parents=True, exist_ok=True)
URL = os.environ.get("TP_URL", "http://127.0.0.1:8781/index.html")
ARGS = ["--no-sandbox", "--use-gl=angle", "--use-angle=swiftshader", "--ignore-gpu-blocklist"]
GRID = "[['jam','jam','jam','plain','butter'],['golden','avocado','butter','skull','jam'],['butter','plain','avocado','butter','golden']]"
SETUP = "()=>{PIT.HUD.closeModal(); PIT.game.start(); PIT.game.forceGrid(" + GRID + ", false); PIT.HUD.clearPops(); PIT.HUD.setLine('Tap a frame on the wall for the art credit.');}"
errs, res = [], []
def check(ok, label):
    res.append((bool(ok), label)); print(("PASS " if ok else "FAIL ") + label, flush=True)
def errhook(pg, tag):
    pg.on("pageerror", lambda e: errs.append(f"[{tag}] pageerror {e}"))
    pg.on("console", lambda m: errs.append(f"[{tag}] console {m.text}") if m.type == "error" else None)
with sync_playwright() as p:
    br = p.chromium.launch(headless=True, executable_path="/usr/bin/google-chrome", args=ARGS)
    pg = br.new_page(viewport={"width": 1280, "height": 720}); pg.set_default_timeout(300000); errhook(pg, "desktop")
    pg.goto(URL, timeout=240000); pg.wait_for_function("()=>window.PIT&&PIT.Nfts&&PIT.game", timeout=240000)
    pg.wait_for_timeout(3000); pg.evaluate(SETUP)
    check(pg.evaluate("()=>PIT.VERSION") == "0.8.6", "version 0.8.6")
    pg.wait_for_function("()=>PIT.Nfts._debug().loaded>=10", timeout=240000)
    d = pg.evaluate("()=>PIT.Nfts._debug()")
    check(d["sheets"] and d["loaded"] >= 10 and all(w["anim"] for w in d["wall"]), f"10 wall frames on animated sheets (loaded {d['loaded']}, failed {d['failed']}, pool {d['pool']})")
    check(d["pool"] == 200, "200 pieces in rotation (211 minus 11 held back)")
    check(d["fresh"] == 49, "49 add-on pieces in the pool (13 + 3 + 6 + 15 + 6 + 6)")
    HELD = ["g208", "g209", "g211"]
    NEW6 = ["g203", "g204", "g205", "g206", "g207", "g210"]
    check(sorted(d["newest"]) == NEW6, f"6 v0.8.6 pieces in the pool, g208/g209/g211 held ({d['newest']})")
    r6 = [w["id"] for w in d["wall"] if w["rank"] == 6]
    check(sorted(r6) == NEW6, f"all six shown v0.8.6 pieces in the first hang ({r6})")
    w0 = [w["id"] for w in d["wall"]]
    check(w0[0] == "g203", f"Coty's new GLITCHED SKULLZ #094 leads the own-art frames ({w0[:2]})")
    hid = [g["id"] for g in pg.evaluate("()=>PIT.GIFWALL.filter(g=>g.hide&&g.id>='g203')")]
    check(sorted(hid) == HELD, f"three Dec 2 pieces held back ({hid})")
    ga = pg.evaluate("()=>Object.fromEntries(PIT.GIFWALL.filter(g=>['g190','g048','g184','g014'].includes(g.id)).map(g=>[g.id,g.a]))")
    check(ga.get("g190") == "Grims" and ga.get("g184") == ga.get("g014") == "lineofakc.eth", f"artist spelling matches older pieces ({ga})")
    ch = pg.evaluate("()=>[PIT.GIFWALL.find(g=>g.id==='g159').a, PIT.GIFWALL.find(g=>g.id==='g172').a]")
    check(ch == ["Custom Horror", "Custom Horror"], f"Custom Horror spelling unified ({ch})")
    nw = sum(1 for w in d["wall"] if w["isNew"])
    check(nw >= 5, f"first hang shows the new additions ({nw} frames)")
    ids0 = [w["id"] for w in d["wall"]]
    check(len(set(ids0)) == 10, "no duplicate piece on the wall")
    own = pg.evaluate("()=>PIT.Nfts.list().filter(x=>x.own).length")
    check(own >= 4, f"first hang includes Coty's own art ({own} frames)")
    k1 = [w["k"] for w in d["wall"]]; pg.wait_for_timeout(2500)
    k2 = [w["k"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]
    moving = sum(1 for a, b, w in zip(k1, k2, d["wall"]) if a != b and w["n"] > 1)
    check(moving >= 3, f"frames animate (cell index changed on {moving} frames)")
    pg.mouse.move(1270, 700); pg.wait_for_timeout(1200)
    pg.screenshot(path=str(OUT / "desktop-play.png"))
    # hover tooltip shows credit
    b = pg.evaluate("()=>{const l=PIT.game.state.tools.lucky;return PIT.HUD._buttons().find(b=>b.id==='ia:nft:'+((l+1)%6))}")
    check(b is not None, "frame is a hit target")
    pg.mouse.move(b["x"] + b["w"] / 2, b["y"] + b["h"] / 2); pg.wait_for_timeout(500); pg.mouse.move(b["x"] + b["w"] / 2 + 2, b["y"] + b["h"] / 2 + 2)
    try: pg.wait_for_function("()=>PIT.HUD._tip()&&PIT.HUD._tip().id.startsWith('ia:nft:')", timeout=60000)
    except Exception: pass
    tip = pg.evaluate("()=>PIT.HUD._tip()")
    check(tip and tip["id"].startswith("ia:nft:"), "hover shows tooltip on frame")
    inf = pg.evaluate("(id)=>PIT.Tools.info(PIT.game.state,id)", tip["id"] if tip else "ia:nft:0")
    check(inf and any(l.startswith("ART BY") for l in inf["lines"]) and any(l.startswith("FROM") for l in inf["lines"]), f"tooltip credit: {inf['title'] if inf else None} / {inf['lines'][:2] if inf else None}")
    pg.screenshot(path=str(OUT / "desktop-hover-credit.png"))
    pg.mouse.down(); pg.wait_for_timeout(80); pg.mouse.up(); pg.wait_for_timeout(900)
    card = pg.evaluate("()=>PIT.HUD._card()")
    idx = int(b["id"].split(":")[2]); pc = pg.evaluate(f"()=>PIT.Nfts.piece({idx})")
    check(card and card["title"] == pc["title"], f"tap frame -> credit card: {card and card['title']} | {card and card['collection']} | {card and card['artist']}")
    pg.mouse.move(1270, 700); pg.wait_for_timeout(700)
    pg.screenshot(path=str(OUT / "desktop-credit.png"))
    # v0.8.1: tap a frame showing one of the Nov 30 additions -> its credit
    ni = pg.evaluate("()=>{const l=PIT.game.state.tools.lucky;return PIT.Nfts._debug().wall.findIndex((w,i)=>w.rank===6&&w.id>='g204'&&i!==l&&i<6)}")
    nb2 = pg.evaluate(f"()=>PIT.HUD._buttons().find(b=>b.id==='ia:nft:{ni}')") if ni >= 0 else None
    if nb2:
        pg.wait_for_timeout(4500)
        pg.mouse.click(nb2["x"] + nb2["w"] / 2, nb2["y"] + nb2["h"] / 2)
        try: pg.wait_for_function(f"()=>PIT.HUD._card()&&PIT.HUD._card().title===PIT.Nfts.piece({ni}).title", timeout=60000)
        except Exception: pass
        c2 = pg.evaluate("()=>PIT.HUD._card()"); pn = pg.evaluate(f"()=>PIT.Nfts.piece({ni})")
        check(c2 and pn["id"] >= "g204" and c2["title"] == pn["title"], f"new piece credit: {pn['id']} {c2 and c2['title']} | {c2 and c2['collection']} | {c2 and c2['artist']}")
        pg.mouse.move(1270, 700); pg.wait_for_timeout(700)
        pg.screenshot(path=str(OUT / "desktop-new-piece-credit.png"))
    else: check(False, "a new piece hangs in a central frame")
    # lucky frame still works and also shows credit
    l = pg.evaluate("()=>PIT.game.state.tools.lucky")
    lb = pg.evaluate(f"()=>PIT.HUD._buttons().find(b=>b.id==='ia:nft:{l}')")
    pg.mouse.click(lb["x"] + lb["w"] / 2, lb["y"] + lb["h"] / 2); pg.wait_for_timeout(900)
    check(pg.evaluate("()=>PIT.game.state.tools.luckyUsed===true"), "glowing frame still claims the lucky skull")
    # credits menu
    pg.evaluate("()=>{PIT.HUD.openMenu()}")
    try: pg.wait_for_function("()=>PIT.HUD._buttons().some(b=>b.id==='credits')", timeout=60000)
    except Exception: pass
    cb = pg.evaluate("()=>PIT.HUD._buttons().find(b=>b.id==='credits')")
    check(cb is not None, "menu has WALL ART CREDITS")
    pg.mouse.click(cb["x"] + cb["w"] / 2, cb["y"] + cb["h"] / 2)
    try: pg.wait_for_function("()=>PIT.HUD._creditsPage()&&PIT.HUD._creditsPage().pages>=1&&PIT.HUD._buttons().some(b=>b.id==='credits-next')", timeout=60000)
    except Exception: pass
    cp = pg.evaluate("()=>PIT.HUD._creditsPage()")
    check(cp and cp["pages"] >= 2, f"credits modal paged ({cp})")
    pg.screenshot(path=str(OUT / "desktop-credits-menu.png"))
    nb = pg.evaluate("()=>PIT.HUD._buttons().find(b=>b.id==='credits-next')")
    pg.mouse.click(nb["x"] + nb["w"] / 2, nb["y"] + nb["h"] / 2)
    try: pg.wait_for_function("()=>PIT.HUD._creditsPage().page===1", timeout=60000)
    except Exception: pass
    pg.wait_for_timeout(600)
    check(pg.evaluate("()=>PIT.HUD._creditsPage().page") == 1, "credits NEXT page")
    pg.screenshot(path=str(OUT / "desktop-credits-page2.png"))
    pg.evaluate("()=>PIT.HUD.closeModal()")
    # timed swap + deadline rotation
    before = [w["id"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]
    pg.evaluate("()=>PIT.Nfts._swapNow()"); pg.wait_for_timeout(4000)
    after = [w["id"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]
    ch = sum(1 for a, b2 in zip(before, after) if a != b2); check(1 <= ch <= 2, f"timed swap changes a frame ({ch})")
    pg.evaluate("()=>{PIT.game.state.deadline+=1}"); pg.wait_for_timeout(6000)
    after2 = [w["id"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]
    check(sum(1 for a, b2 in zip(after, after2) if a != b2) >= 9, "new deadline rehangs the wall")
    pg.evaluate("()=>{PIT.game.state.deadline-=1}")
    # Q low quality: static
    pg.evaluate("()=>PIT.Scene.setQuality(false)"); pg.wait_for_timeout(1500)
    s1 = [w["k"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]; pg.wait_for_timeout(1500)
    s2 = [w["k"] for w in pg.evaluate("()=>PIT.Nfts._debug()")["wall"]]
    check(all(k == 0 for k in s1) and s1 == s2, "Q low quality: frames hold their first frame")
    pg.evaluate("()=>PIT.Scene.setQuality(true)")
    pg.close()
    # phone portrait
    ctx = br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    ph = ctx.new_page(); ph.set_default_timeout(300000); errhook(ph, "phone")
    ph.goto(URL, timeout=240000); ph.wait_for_function("()=>window.PIT&&PIT.HUD&&PIT.HUD._buttons().length>0", timeout=240000)
    ph.wait_for_timeout(3000); ph.evaluate(SETUP); ph.evaluate("()=>PIT.HUD._setLongMs(5000)")
    ph.wait_for_function("()=>PIT.Nfts._debug().loaded>=10", timeout=240000); ph.wait_for_timeout(2000)
    ph.screenshot(path=str(OUT / "phone-portrait.png"))
    l = ph.evaluate("()=>PIT.game.state.tools.lucky")
    fb = ph.evaluate(f"()=>PIT.HUD._buttons().find(b=>b.id==='ia:nft:{1 if l == 0 else 0}')")
    if fb:
        cdp = ctx.new_cdp_session(ph); x, y = fb["x"] + fb["w"] / 2, fb["y"] + fb["h"] / 2
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": x, "y": y}]}); ph.wait_for_timeout(60)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); ph.wait_for_timeout(1200)
        try: ph.wait_for_function("()=>PIT.HUD._card()", timeout=30000)
        except Exception: pass
        card = ph.evaluate("()=>PIT.HUD._card()")
        check(card is not None, f"phone: tap frame -> credit card ({card and card['title']})")
        ph.screenshot(path=str(OUT / "phone-credit.png"))
    else: check(False, "phone: a frame is tappable")
    ctx.close()
    # file:// fallback: stills, no errors
    pf = br.new_page(viewport={"width": 1280, "height": 720}); pf.set_default_timeout(300000); errhook(pf, "file")
    pf.goto((ROOT / "index.html").as_uri(), timeout=240000); pf.wait_for_function("()=>window.PIT&&PIT.Nfts&&PIT.game", timeout=240000); pf.wait_for_timeout(3000)
    fd = pf.evaluate("()=>PIT.Nfts._debug()")
    check(not fd["sheets"] and fd["loaded"] == 0, "file:// falls back to embedded stills")
    pf.close(); br.close()
check(not errs, f"0 console errors ({len(errs)}) {errs[:6]}")
print(json.dumps({"pass": sum(1 for r in res if r[0]), "total": len(res)}))
sys.exit(0 if all(r[0] for r in res) else 1)
