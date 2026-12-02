"""Capture v0.8.1 touch-control and how-to overlay shots."""
import asyncio, os
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html?t=v081shots'
OUT='/workspace/crypt/shots/v0.8.1/'
os.makedirs(OUT, exist_ok=True)
SETUP="""()=>{
  window.BOT&&(window.BOT.on=false);
  CR.startRun('toasty',11);
  const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];
  CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.map=false;CR.GS.slide=null;
  if(CR.hideHowTo)CR.hideHowTo();
  if(CR.SAVE&&CR.SAVE.set)CR.SAVE.set.howToSeen=1;
}"""

async def shot(b,w,h,tag):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=3)
    pg=await ctx.new_page()
    await pg.goto(URL)
    await pg.evaluate("localStorage.clear()")
    await pg.evaluate("()=>localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,lefty:0,howToSeen:1}}))")
    await pg.reload();await pg.wait_for_timeout(700)
    await pg.evaluate(SETUP)
    await pg.wait_for_timeout(250)
    p1=OUT+f'{tag}-controls.png'
    await pg.screenshot(path=p1,full_page=False)
    await pg.evaluate("()=>CR.showHowTo()")
    await pg.wait_for_timeout(200)
    p2=OUT+f'{tag}-howto.png'
    await pg.screenshot(path=p2,full_page=False)
    await ctx.close()
    print('wrote',p1,p2)

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        await shot(b,390,844,'portrait-390x844')
        await shot(b,844,390,'landscape-844x390')
        await b.close()

if __name__=='__main__':
    asyncio.run(main())
