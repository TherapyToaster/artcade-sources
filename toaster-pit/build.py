#!/usr/bin/env python3
"""Bundle vendor/three.min.js + vendor/addons + src/*.js into a single self-contained index.html."""
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
VENDOR = ROOT / "vendor" / "three.min.js"
ADDONS = ROOT / "vendor" / "addons"
OUT = ROOT / "index.html"

CSS = """
html,body{margin:0;padding:0;background:#000;overflow:hidden;height:100%;width:100%;
  position:fixed;inset:0;overscroll-behavior:none;
  touch-action:none;-ms-touch-action:none;
  user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;
  -webkit-text-size-adjust:100%;text-size-adjust:100%;
  font-family:monospace;color:#FFD400;}
#wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;width:100%;height:100%;background:#000;
  touch-action:none;overscroll-behavior:none;-webkit-touch-callout:none;user-select:none;-webkit-user-select:none;}
#c,#hud{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;-webkit-touch-callout:none;
  user-select:none;-webkit-user-select:none;-webkit-user-drag:none;outline:none;}
#c{z-index:0;background:#000;}
#hud{z-index:1;pointer-events:auto;}
""".strip()

# v0.6: OFL fonts (Saira Stencil One, Rubik Wet Paint), ASCII subsets embedded as data URLs
import base64
FONTS = ROOT / "vendor" / "fonts"
font_css = ""
for fam, fname in (("TP Stencil", "SairaStencilOne-Regular.subset.ttf"), ("TP Wet", "RubikWetPaint-Regular.subset.ttf")):
    fp = FONTS / fname
    if fp.exists():
        b64 = base64.b64encode(fp.read_bytes()).decode()
        font_css += "@font-face{font-family:'%s';src:url(data:font/ttf;base64,%s) format('truetype');font-display:block;}\n" % (fam, b64)
CSS = "/* Fonts: Saira Stencil One (c) 2019 The Saira Stencil Project Authors; Rubik Wet Paint (c) 2020 The Rubik Filtered Project Authors. SIL Open Font License 1.1 */\n" + font_css + CSS

three = VENDOR.read_text()
three = re.sub(r"^console\.warn\([^)]+\)", "0", three, count=1)

js_parts = ["/* ==== three.min.js (r160.1, MIT) ==== */\n" + three]
if ADDONS.is_dir():
    for path in sorted(ADDONS.glob("*.js")):
        js_parts.append("/* ==== addons/" + path.name + " ==== */\n" + path.read_text())
for path in sorted(SRC.glob("*.js")):
    js_parts.append("/* ==== " + path.name + " ==== */\n" + path.read_text())
js = "\n\n".join(js_parts)

html = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<link rel="icon" href="data:,">
<title>Toaster Pit — Mr. Toasty's Basement</title>
<style>
""" + CSS + """
</style>
</head>
<body>
<div id="wrap">
<canvas id="c" aria-label="Toaster Pit"></canvas>
<canvas id="hud" aria-hidden="true"></canvas>
</div>
<script>
""" + js + """
</script>
</body>
</html>
"""
OUT.write_text(html)
print(f"wrote {OUT} ({OUT.stat().st_size:,} bytes, {len(js_parts)} modules)")
