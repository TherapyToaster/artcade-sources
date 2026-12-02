#!/usr/bin/env python3
"""Build: src/shell.html + src/js/*.js (name order) -> dist/index.html (single self-contained file) + dist/game.js (debug copy)."""
import os,glob,re,shutil
d=os.path.dirname(os.path.abspath(__file__))
sh=open(f'{d}/src/shell.html').read()
js="\n".join(open(p).read() for p in sorted(glob.glob(f'{d}/src/js/*.js')))
ver=re.search(r"const VERSION='([^']+)'",js).group(1)
os.makedirs(f'{d}/dist',exist_ok=True)
open(f'{d}/dist/game.js','w').write(js)
# copy src/assets/* (logo, nft atlas, etc.) and only tag the logo in the shell when present
logo=''
os.makedirs(f'{d}/dist/assets',exist_ok=True)
if os.path.isdir(f'{d}/src/assets'):
    for fn in os.listdir(f'{d}/src/assets'):
        if os.path.isdir(os.path.join(f'{d}/src/assets',fn)):
            shutil.rmtree(os.path.join(f'{d}/dist/assets',fn),ignore_errors=True);shutil.copytree(os.path.join(f'{d}/src/assets',fn),os.path.join(f'{d}/dist/assets',fn));continue
        shutil.copy(os.path.join(f'{d}/src/assets',fn),os.path.join(f'{d}/dist/assets',fn))
if os.path.exists(f'{d}/src/assets/logo.webp'):
    logo='<img id="logo" alt="Mr. Toasty&#39;s Crypt" src="assets/logo.webp?v='+ver+'" onload="document.body.classList.add(\'haslogo\')" onerror="this.remove()">'
elif os.path.exists(f'{d}/dist/assets/logo.webp'):os.remove(f'{d}/dist/assets/logo.webp')
out=sh.replace('__VERSION__',ver).replace('__GAME__',js).replace('__LOGO__',logo)
open(f'{d}/dist/index.html','w').write(out)
print('dist/index.html',len(out.encode()),'bytes; v'+ver+';',js.count('\n'),'JS lines; logo:',bool(logo))
