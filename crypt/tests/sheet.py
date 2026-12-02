# dump all HD sprites into one contact sheet (4x zoom) for visual review
import asyncio,sys,base64
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(URL);await pg.wait_for_timeout(800)
    pre=sys.argv[1] if len(sys.argv)>1 else ''
    d=await pg.evaluate("""(pre)=>{const S=window.__SPR||null;return null}""",pre)
    url=await pg.evaluate("""(pre)=>{const names=Object.keys(CR.SPR).filter(n=>n.startsWith(pre)&&CR.SPR[n].k===(CR.HD||2));const Z=4;let x=0,y=0,rowH=0;const W=1600;const pos=[];
      for(const n of names){const s=CR.SPR[n];const w=s.c.width*Z+8,h=s.c.height*Z+16;if(x+w>W){x=0;y+=rowH;rowH=0}pos.push([n,x,y]);x+=w;rowH=Math.max(rowH,h)}
      const c=document.createElement('canvas');c.width=W;c.height=y+rowH+4;const g=c.getContext('2d');g.fillStyle='#333';g.fillRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;
      for(const[n,x,y]of pos){const s=CR.SPR[n];g.drawImage(s.c,x+4,y+12,s.c.width*Z,s.c.height*Z);g.fillStyle='#ccc';g.font='9px monospace';g.fillText(n,x+2,y+9)}return c.toDataURL()}""",pre)
    open(f'/tmp/sheet_{pre or "all"}.png','wb').write(base64.b64decode(url.split(',')[1]));print('errs',errs)
    await b.close()
asyncio.run(main())
