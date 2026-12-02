#!/usr/bin/env python3
"""Render screenshots/enemy-lineup.png: every enemy + boss side by side, plus pose rows."""
import base64, http.server, os, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "screenshots" / "enemy-lineup.png"
POSES = ROOT / "screenshots" / "enemy-poses.png"
PORT = int(os.environ.get("PORT", "8893"))

JS = r"""
async (mode) => {
  const CU = window.CUTOUT; const K = CU._kit;
  const kinds = ["crust_gremlin","butter_slime","fork_ghoul","burnt_bagel_bat","cord_snake","chrome_screamer","hive_skull"];
  const names = {crust_gremlin:"Crust Gremlin",butter_slime:"Butter Slime",fork_ghoul:"Fork Ghoul",burnt_bagel_bat:"Burnt Bagel Bat",cord_snake:"Cord Snake",chrome_screamer:"Chrome Screamer (elite)",hive_skull:"Hive Skull (BOSS)"};
  const frames = mode === "poses" ? ["idle0","idle2","attack","hit","death"] : ["idle0"];
  const cellW = mode === "poses" ? 230 : 330, cellH = mode === "poses" ? 250 : 440;
  const W = mode === "poses" ? 160 + cellW * frames.length : 40 + cellW * kinds.length + 140;
  const H = mode === "poses" ? 30 + cellH * kinds.length : cellH + 110;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#100c0a"; ctx.fillRect(0, 0, W, H);
  const g = ctx.createRadialGradient(W/2, H*0.45, 40, W/2, H*0.45, W*0.6);
  g.addColorStop(0, "rgba(255,210,140,0.18)"); g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  const drawOne = (kind, f, x, y, w, h) => {
    const spr = CU.CACHE.enemies[kind] && CU.CACHE.enemies[kind][f];
    if (!spr) { K.handText(ctx, "missing " + kind + " " + f, x, y + h/2, {size: 14, color: "#f88"}); return; }
    const sc = Math.min(w / spr.width, h / spr.height);
    const dw = spr.width * sc, dh = spr.height * sc;
    ctx.drawImage(spr, x + (w - dw) / 2, y + h - dh, dw, dh);
  };
  if (mode === "poses") {
    frames.forEach((f, j) => K.handText(ctx, f, 160 + j * cellW + cellW/2, 6, {size: 16, color: "#e8d8b0", align: "center"}));
    kinds.forEach((k, i) => {
      K.handText(ctx, names[k], 8, 30 + i * cellH + cellH/2, {size: 15, color: "#e8d8b0"});
      frames.forEach((f, j) => drawOne(k, f, 160 + j * cellW + 6, 30 + i * cellH + 6, cellW - 12, cellH - 12));
    });
  } else {
    K.handText(ctx, "Skullz: Crumb Dungeon  —  Floor 1 enemy lineup (cardboard cutout)", 24, 14, {size: 24, color: "#f0e0b8"});
    // relative scale matches in-game front-row heights
    const maxH = Math.max(...kinds.map(k => (window.__CUTOUT_ENEMIES.SPEC[k] || {}).frontH || 180));
    let x = 30;
    kinds.forEach((k) => {
      const sp = window.__CUTOUT_ENEMIES.SPEC[k];
      const spr = CU.CACHE.enemies[k] && CU.CACHE.enemies[k].idle0;
      const boss = k === "hive_skull";
      const w = boss ? cellW + 140 : cellW;
      if (spr && sp) {
        const dh = (sp.frontH / maxH) * (cellH - 30);
        const dw = dh * spr.width / spr.height;
        ctx.drawImage(spr, x + (w - dw) / 2, 60 + (cellH - 30) - dh, dw, dh);
      } else drawOne(k, "idle0", x, 60, w, cellH - 30);
      K.handText(ctx, names[k], x + w / 2, cellH + 50, {size: 17, color: boss ? "#f0c040" : "#e8d8b0", align: "center"});
      x += w;
    });
  }
  return c.toDataURL("image/png");
}
"""

def main():
    os.chdir(ROOT)
    h = http.server.SimpleHTTPRequestHandler
    h.log_message = lambda *a, **k: None
    httpd = http.server.ThreadingHTTPServer(("127.0.0.1", PORT), h)
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    errs = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/usr/bin/google-chrome", headless=True, args=["--no-sandbox", "--disable-gpu"])
        pg = b.new_page(viewport={"width": 1280, "height": 720})
        pg.on("console", lambda m: m.type in ("error", "warning") and errs.append(m.text))
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{PORT}/index.html?seed=42")
        pg.wait_for_function("() => window.CUTOUT && window.CUTOUT.CACHE.ready", timeout=60000)
        for mode, out in (("lineup", OUT), ("poses", POSES)):
            data = pg.evaluate(JS, mode)
            out.write_bytes(base64.b64decode(data.split(",", 1)[1]))
            print("wrote", out)
        b.close()
    httpd.shutdown()
    print("errors:", errs)
    sys.exit(1 if errs else 0)

if __name__ == "__main__":
    main()
