#!/usr/bin/env python3
"""Build: src/shell.html + src/atlas.png + src/js/*.js (concatenated in name order) -> dist/index.html (single self-contained file)."""
import base64,os,glob
d=os.path.dirname(os.path.abspath(__file__))
os.makedirs(f'{d}/dist',exist_ok=True)
sh=open(f'{d}/src/shell.html').read()
js="\n".join(open(p).read() for p in sorted(glob.glob(f'{d}/src/js/*.js')))
open(f'{d}/dist/game.js','w').write(js)  # combined source for syntax checks/debugging
at=base64.b64encode(open(f'{d}/src/atlas.png','rb').read()).decode()
aa=base64.b64encode(open(f'{d}/src/art_atlas.webp','rb').read()).decode()
ga=base64.b64encode(open(f'{d}/src/guns_v0200.webp','rb').read()).decode()
gm=open(f'{d}/src/guns_v0200.json').read()
out=sh.replace('__ATLAS__',at).replace('__ARTATLAS__',aa).replace('__ARTMETA__',open(f'{d}/src/art_meta.json').read()).replace('__VIDMETA__',open(f'{d}/src/vid_meta.json').read()).replace('__WALLMETA__',open(f'{d}/src/wall_meta.json').read()).replace('__GUNATLAS__',ga).replace('__GUNMETA__',gm).replace('__GAME__',js)
# v0.24.6: split the single 2.4 MB file. The game script and the three image atlases become hashed sidecar files
# (gzip on Pages; fetched in parallel via <link rel=preload>) so the phone gets a ~60 KB HTML and the JS early. SINGLE=1 = old single file.
if os.environ.get('SINGLE')!='1':
    import hashlib
    for old in glob.glob(f'{d}/dist/game-*.js')+glob.glob(f'{d}/dist/atlas-*.*'):os.remove(old)
    h=lambda b:hashlib.md5(b).hexdigest()[:8]
    side={}
    for key,src,ext in (('ATLAS','atlas.png','png'),('ARTATLAS','art_atlas.webp','webp'),('GUNATLAS','guns_v0200.webp','webp')):
        b=open(f'{d}/src/{src}','rb').read();name=f'atlas-{key.lower()}-{h(b)}.{ext}';open(f'{d}/dist/{name}','wb').write(b);side[key]=name
    jb=js.encode();gname=f'game-{h(jb)}.js';open(f'{d}/dist/{gname}','wb').write(jb)
    out=sh.replace("'data:image/png;base64,__ATLAS__'",repr(side['ATLAS'])).replace("'data:image/webp;base64,__ARTATLAS__'",repr(side['ARTATLAS'])).replace("'data:image/webp;base64,__GUNATLAS__'",repr(side['GUNATLAS']))
    out=out.replace('__ARTMETA__',open(f'{d}/src/art_meta.json').read()).replace('__VIDMETA__',open(f'{d}/src/vid_meta.json').read()).replace('__WALLMETA__',open(f'{d}/src/wall_meta.json').read()).replace('__GUNMETA__',gm)
    assert '<script>__GAME__</script>' in out and '__ATLAS__' not in out and '__GUNATLAS__' not in out
    out=out.replace('<script>__GAME__</script>',f'<script src="{gname}"></script>')
    pre=f'<link rel="preload" href="{gname}" as="script"><link rel="preload" href="{side["ATLAS"]}" as="image"><link rel="preload" href="{side["ARTATLAS"]}" as="image">'
    out=out.replace('<link rel="icon" href="data:,">','<link rel="icon" href="data:,">'+pre,1)
    assert pre in out
    print('split:',gname,len(jb),'bytes;',side)
open(f'{d}/dist/index.html','w').write(out)
print('dist/index.html',len(out.encode()),'bytes;',js.count('\n'),'JS lines')

# sidecar enemy atlas (never base64 into index.html)
import shutil
for fn in ('enemies_v0211.webp','enemies_v0211.json','bosses_v0211.webp','bosses_v0211.json'):
    src=f'{d}/src/{fn}'
    if os.path.exists(src):
        shutil.copy2(src, f'{d}/dist/{fn}')
        print('copied', fn, os.path.getsize(src), 'bytes')

# sidecar motion GIF pack (never base64 into index.html)
gifsrc=f'{d}/gif'
if os.path.isdir(gifsrc):
    gdest=f'{d}/dist/gif'
    if os.path.exists(gdest):
        shutil.rmtree(gdest)
    shutil.copytree(gifsrc, gdest)
    total=sum(os.path.getsize(os.path.join(r,f)) for r,ds,fs in os.walk(gdest) for f in fs)
    print('copied gif/', total, 'bytes')

# v0.24.0 WebGL renderer sidecar (vendored three.js r170 bundle)
shutil.copy2(f'{d}/src/three-sk.js', f'{d}/dist/three-sk.js'); print('copied three-sk.js')
