#!/usr/bin/env python3
"""Animation-pass captures: per-area screenshots, overlap audits at rest, fps sample.
Usage: PORT=8899 python3 tools/capture_anim.py [outdir]"""
import http.server, os, sys, threading, json
from pathlib import Path
from playwright.sync_api import sync_playwright
ROOT = Path(__file__).resolve().parents[1]
OUT = Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / "screenshots"
OUT.mkdir(parents=True, exist_ok=True)
PORT = int(os.environ.get("PORT", "8899"))
os.chdir(ROOT)
h = http.server.SimpleHTTPRequestHandler; h.log_message = lambda *a, **k: None
httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

# JS helpers injected into the page
HELP = r"""
window.__A = {
  C: () => window.__CRUMB,
  run: () => window.__CRUMB.getRun(),
  // put a horizontal run of `type` in row r, cols c0..c0+n-1, break accidental matches elsewhere
  plant(r, c0, n, type) {
    const b = this.run().board, T = ['bone','ember','crumb','butter','jam','spark'];
    let k = 0;
    for (let rr = 0; rr < Board.ROWS; rr++) for (let cc = 0; cc < Board.COLS; cc++) {
      b[rr][cc].type = T[(rr * 2 + cc + (k++ % 3 === 0 ? 1 : 0)) % 6]; b[rr][cc].locked = false;
    }
    for (let rr = 0; rr < Board.ROWS; rr++) for (let cc = 0; cc < Board.COLS; cc++) b[rr][cc].type = T[(cc + rr * 3) % 6];
    return b;
  },
  set(r, c, type) { this.run().board[r][c].type = type; },
  enemies(list) {
    const run = this.run();
    run.enemies.forEach(e => { e.hp = 0; e.deathT = 99; });
    run.enemies = [];
    list.forEach(([kind, lane, pos, extra]) => {
      const def = Game.ENEMY_DEFS[kind];
      const en = { id: run._eid++, kind, name: def.name, hp: def.hp, maxHp: def.hp, lane, pos, elite: !!def.elite, boss: !!def.boss,
        stunned: false, burn: 0, poison: 0, intent: { type: 'rest' }, _cycle: 0, _slow: false };
      Object.assign(en, extra || {});
      run.enemies.push(en);
    });
    return run.enemies;
  }
};
"""

errs, bad = [], 0
fps_report = {}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True,
                          args=["--no-sandbox", "--enable-gpu-rasterization", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1280, "height": 720})
    pg.on("console", lambda m: m.type in ("error", "warning") and errs.append(m.text))
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/index.html?seed=42")
    pg.wait_for_function("() => window.__CRUMB && window.__CRUMB.getScreen() === 'TITLE'", timeout=60000)
    pg.evaluate(HELP)
    cv = pg.locator("#game")

    import base64
    def shot(name, audit=False):
        global bad
        data = pg.evaluate("() => document.getElementById('game').toDataURL('image/png')")
        (OUT / name).write_bytes(base64.b64decode(data.split(",", 1)[1]))
        msg = ""
        if audit:
            hits = pg.evaluate("() => window.__CRUMB.auditOverlaps(2)")
            bad += len(hits)
            msg = f" overlaps {len(hits)} {[(x['text'], x['sprite']) for x in hits][:4]}"
        print("wrote", name, msg)

    def fps(label, ms=3000):
        v = pg.evaluate("""(ms) => new Promise(res => { let n = 0, worst = 0, last = performance.now(); const t0 = last;
          function f(t) { n++; worst = Math.max(worst, t - last); last = t; if (t - t0 < ms) requestAnimationFrame(f); else res({ fps: n * 1000 / (t - t0), worstMs: worst }); }
          requestAnimationFrame(f); })""", ms)
        fps_report[label] = v
        print("fps", label, json.dumps(v))

    W = pg.wait_for_timeout
    def click_canvas(x, y):
        bb = cv.bounding_box()
        pg.mouse.click(bb["x"] + x * bb["width"] / 1280, bb["y"] + y * bb["height"] / 720)
    def pick_target(kind=None):
        # if the game is waiting for a target, click the first living enemy (or the given kind)
        pt = pg.evaluate("""(k) => { if (__A.C().getPhase() !== 'targeting') return null;
            const en = __A.run().enemies.find(e => e.hp > 0 && (!k || e.kind === k)); if (!en) return null;
            const L = Game.LAYOUT, m = CUTOUT.enemyBounds(en.kind, L.laneX[en.lane] + 50, L.posY[en.pos], L.enemySize);
            return [m.x + m.w / 2, m.y + m.h * 0.55]; }""", kind)
        if pt: click_canvas(pt[0], pt[1])
        return pt
    # ---------- Room curtain + hinge pop ----------
    pg.evaluate("() => { __A.C().startRun(0); }")
    W(230); shot("anim-room-curtain.png")
    W(420); shot("anim-room-hinge-pop.png")
    W(1400); shot("anim-idle.png", audit=True)
    fps("combat-idle")

    # ---------- Tiles: glow lines, combo, flyers ----------
    def setup_matches(extra_rows):
        pg.evaluate("""(rows) => { const b = __A.plant(); rows.forEach(([r, type, n]) => { for (let c = 0; c < n; c++) b[r][c].type = type; }); }""", extra_rows)
    pg.evaluate("() => __A.enemies([['crust_gremlin', 0, 2], ['fork_ghoul', 1, 2], ['butter_slime', 2, 1]])")
    W(700)
    setup_matches([[0, "bone", 4], [2, "crumb", 4]])
    pg.evaluate("() => __A.C().slide('col', 7, 1)")
    W(140); shot("anim-tiles-slide-overshoot.png")
    W(260); shot("anim-tiles-match-glow-combo.png")
    W(150); pick_target("fork_ghoul"); W(150); shot("anim-tiles-fly.png")
    W(240); shot("anim-hit-knockback.png")
    for _ in range(4):
        W(400); pick_target()
    W(1600)
    pg.wait_for_function("() => __A.C().getPhase() === 'idle'", timeout=8000)

    # ---------- Ultimate (7+) ----------
    setup_matches([[1, "ember", 8]])
    pg.evaluate("() => __A.C().slide('row', 3, 1)")
    W(450); shot("anim-ultimate.png")
    fps("ultimate", 1200)
    pg.wait_for_function("() => __A.C().getPhase() === 'idle' || __A.C().getScreen() !== 'COMBAT'", timeout=10000)

    # ---------- Deaths: tear / fold / flat ----------
    pg.evaluate("() => { __A.C().gotoRoom(0); }"); W(1300)
    pg.evaluate("() => __A.enemies([['crust_gremlin', 0, 2, {hp: 1}], ['fork_ghoul', 1, 2, {hp: 1}], ['butter_slime', 2, 2, {hp: 1}]])")
    W(300)
    setup_matches([[0, "bone", 8]])
    pg.evaluate("() => __A.C().slide('row', 3, 1)")
    W(1700); shot("anim-deaths-1.png")
    W(400); shot("anim-deaths-2.png")
    W(350); shot("anim-deaths-3.png")
    W(3000)

    # ---------- Enemy attacks: each kind ----------
    kinds = [("crust_gremlin", "attack", 2), ("butter_slime", "grease", 2), ("fork_ghoul", "stab", 3),
             ("burnt_bagel_bat", "swoop", 2), ("cord_snake", "shock", 2), ("chrome_screamer", "scream", 2), ("hive_skull", "slam", 4)]
    for kind, it, dmg in kinds:
        pg.evaluate("() => { const r = __A.run(); r.over = false; r.hero.hp = r.hero.maxHp; __A.C().gotoRoom(0); }")
        W(1200)
        pg.evaluate("""([k, it, d]) => { const en = __A.enemies([[k, 1, 2]])[0]; en.intent = { type: it, damage: d };
                         const r = __A.run(); r.lanes.forEach(l => l.barriers = 0); r.hero.hp = 99; }""", [kind, it, dmg])
        W(500)
        pg.evaluate("() => __A.C().endTurn()")
        windup = {"hive_skull": 0.5, "chrome_screamer": 0.4, "fork_ghoul": 0.36}.get(kind, 0.32)
        W(int(250 + windup * 650)); shot(f"anim-attack-windup-{kind}.png")
        W(int(windup * 350 + 140)); shot(f"anim-attack-strike-{kind}.png")
        W(1500)

    # ---------- Hero: cast + hurt + heal ----------
    pg.evaluate("() => { const r = __A.run(); r.hero.hp = 10; __A.C().gotoRoom(0); }"); W(1300)
    setup_matches([[0, "crumb", 5]])
    pg.evaluate("() => __A.C().slide('col', 7, 1)")
    W(700); shot("anim-hero-heal.png")
    W(1500)
    pg.evaluate("() => { ANIM.heroAct('cast'); }"); W(330); shot("anim-hero-cast.png")
    W(800)

    # ---------- Boss intro ----------
    pg.evaluate("() => { __A.run().hero.hp = 30; __A.C().gotoRoom(4); }")
    W(500); shot("anim-boss-spotlight.png")
    W(900); shot("anim-boss-namecard.png", audit=True)
    W(500); shot("anim-boss-rumble.png")
    W(1600); shot("anim-boss-ready.png", audit=True)

    # ---------- Loot page flip + TV walk ----------
    pg.evaluate("() => __A.C().offerLoot()"); W(260); shot("anim-loot-pageflip.png")
    W(800)
    pg.evaluate("() => __A.C().startTransition('WALKING INTO THE BROADCAST...')")
    W(420); shot("anim-tv-walk.png", audit=True)
    W(500); shot("anim-tv-jump.png")
    W(1400)
    pg.evaluate("() => { window.__CRUMB.G.screen = 'VICTORY'; }"); W(600); shot("anim-victory-hero.png", audit=True)
    pg.evaluate("() => { window.__CRUMB.G.screen = 'DEATH'; }"); W(600); shot("anim-death-hero.png", audit=True)

    # ---------- Reduced FX ----------
    pg.evaluate("() => { __A.C().setReduced(true); __A.C().gotoRoom(1); }")
    W(400)
    pg.evaluate("() => __A.enemies([['crust_gremlin', 0, 2], ['fork_ghoul', 1, 2]])")
    setup_matches([[0, "bone", 8]])
    pg.evaluate("() => __A.C().slide('row', 3, 1)")
    W(300); shot("anim-reduced-fx.png")
    fps("reduced", 1500)
    pg.evaluate("() => __A.C().setReduced(false)")
    stats = pg.evaluate("() => ANIM.stats()")
    print("anim stats", stats)
    b.close()
httpd.shutdown()
print("fps report", json.dumps(fps_report))
print("console/page errors:", errs)
print("TOTAL OVERLAPS", bad)
sys.exit(1 if errs or bad else 0)
