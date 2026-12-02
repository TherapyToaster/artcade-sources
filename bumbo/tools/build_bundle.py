#!/usr/bin/env python3
"""Build the single-file deploy bundle (index.html with every script, font, portrait and icon inlined).
Usage: python3 tools/build_bundle.py <src_game_dir> <out_index.html>"""
import base64, re, sys, mimetypes
from pathlib import Path

src = Path(sys.argv[1]); out = Path(sys.argv[2])

def data_uri(path, mime=None):
    p = src / path
    mime = mime or {".ttf": "font/ttf", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon"}[p.suffix.lower()]
    return "data:%s;base64,%s" % (mime, base64.b64encode(p.read_bytes()).decode())

def inline_assets(text):
    # any quoted relative asset path -> data URI
    def rep(m):
        q, path = m.group(1), m.group(2)
        return q + data_uri(path) + q
    text = re.sub(r'(["\'])((?:assets/(?:fonts|portraits|sprites)/)[^"\']+\.(?:ttf|jpg|jpeg|png))\1', rep, text)
    return re.sub(r'url\((assets/(?:fonts|portraits|sprites)/[^)"\']+\.(?:ttf|jpg|jpeg|png))\)', lambda m: "url(%s)" % data_uri(m.group(1)), text)

html = (src / "index.html").read_text()
# favicon
html = html.replace('<link rel="icon" href="favicon.ico">', '<link rel="icon" href="%s">' % data_uri("favicon.ico"))
# fonts + stylesheet merged into one <style>
fonts = re.search(r'  <style>\n(.*?)  </style>\n', html, re.S)
font_css = "\n".join(l.strip() for l in fonts.group(1).strip().splitlines())
font_css = re.sub(r'url\("([^"]+)"\)', lambda m: 'url("%s")' % data_uri(m.group(1)), font_css)
css = (src / "css/style.css").read_text()
css = inline_assets(css)
html = html.replace(fonts.group(0), "")
html = html.replace('  <link rel="stylesheet" href="css/style.css">\n', "  <style>\n\n" + font_css + "\n\n" + css + "\n  </style>\n")
# the "run a local server" tip is only for the folder version
html = re.sub(r'\n    &nbsp;·&nbsp; Open this file or run <code>python3 -m http.server</code> in this folder\.', "", html)
# scripts
def script(m):
    name = m.group(1)
    js = (src / "js" / name).read_text()
    js = inline_assets(js)
    return "<script>\n/* ==== %s ==== */\n%s\n</script>" % (name, js)
html = re.sub(r'  <script src="js/([^"]+)"></script>\n?', lambda m: script(m) + "\n", html)
out.write_text(html)
print("wrote", out, len(html))
