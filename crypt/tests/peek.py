# quick visual peek: python3 tests/peek.py [w h touch] -> /tmp/peek_*.png (gameplay, boss, hub, title)
import asyncio,sys
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html';BOT=open('/workspace/crypt/tests/bot.js').read()
w,h,touch=(int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]=='1') if len(sys.argv)>3 else (1280,720,False)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(URL);await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/peek_title.png')
    await pg.evaluate(BOT);await pg.evaluate("()=>{CR.startRun('toasty',2024);CR.GS.run.P.god=true;CR.GS.banner=null;const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>b.spawns.length-a.spawns.length)[0];CR.goto(r.id);CR.GS.banner=null}")
    await pg.wait_for_timeout(1500);await pg.screenshot(path='/tmp/peek_play.png')
    await pg.evaluate("()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=110}");await pg.wait_for_timeout(3500);await pg.screenshot(path='/tmp/peek_boss.png')
    await pg.evaluate("()=>{window.BOT.on=false;CR.enterHub();CR.GS.banner=null;CR.GS.hub.P.x=150;CR.GS.hub.P.y=95}");await pg.wait_for_timeout(900);await pg.screenshot(path='/tmp/peek_hub.png')
    print('errs',errs);await b.close()
asyncio.run(main())
