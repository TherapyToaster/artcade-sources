import asyncio,sys,os
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
OUT=sys.argv[2] if len(sys.argv)>2 else '/workspace/crypt/shots/v0.2.1'
async def main():
  os.makedirs(OUT,exist_ok=True)
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for name,vp,kw in [('desktop',{'width':1280,'height':720},{}),('phone',{'width':844,'height':390},{'device_scale_factor':2,'is_mobile':True,'has_touch':True})]:
      ctx=await b.new_context(viewport=vp,**kw);pg=await ctx.new_page();errs=[]
      pg.on('console',lambda m:m.type=='error' and errs.append(m.text));pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(2500)
      info=await pg.evaluate("()=>{const l=document.getElementById('logo');const r=l&&l.getBoundingClientRect();return {has:document.body.classList.contains('haslogo'),nat:l&&[l.naturalWidth,l.naturalHeight],box:r&&[r.x,r.y,r.width,r.height].map(Math.round),ver:document.querySelector('meta[name=crypt-version]').content}}")
      f=f'{OUT}/{name}-1-title.png';await pg.screenshot(path=f);print(name,info,errs,f);await ctx.close()
    await b.close()
asyncio.run(main())
