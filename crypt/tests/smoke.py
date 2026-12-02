import asyncio,sys
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
    pg=await b.new_page(viewport={'width':1280,'height':720})
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(URL);await pg.wait_for_timeout(800);await pg.screenshot(path='/workspace/crypt/shots/s-title.png')
    await pg.click('#bDescend');await pg.wait_for_timeout(300);await pg.screenshot(path='/workspace/crypt/shots/s-select.png')
    await pg.click('#bGo');await pg.wait_for_timeout(2500);await pg.screenshot(path='/workspace/crypt/shots/s-start.png')
    r=await pg.evaluate("()=>{const F=CR.GS.run.F;return {n:F.rooms.length,errs:CR.validateFloor(F)}}");print(r)
    # go to a normal room
    await pg.evaluate("()=>{const F=CR.GS.run.F;const r=F.rooms.find(r=>r.kind=='normal');CR.goto(r.id)}");await pg.wait_for_timeout(1200);await pg.screenshot(path='/workspace/crypt/shots/s-room.png')
    await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(600);await pg.screenshot(path='/workspace/crypt/shots/s-shoot.png');await pg.keyboard.up('ArrowUp')
    await pg.evaluate("()=>{const F=CR.GS.run.F;CR.GS.run.P.god=true;CR.goto(F.boss)}");await pg.wait_for_timeout(3000);await pg.screenshot(path='/workspace/crypt/shots/s-boss.png')
    await pg.keyboard.press('m');await pg.wait_for_timeout(200);await pg.screenshot(path='/workspace/crypt/shots/s-map.png');await pg.keyboard.press('m')
    await pg.evaluate("()=>CR.enterHub()");await pg.wait_for_timeout(500);await pg.screenshot(path='/workspace/crypt/shots/s-hub.png')
    print('errors',errs)
    await b.close()
asyncio.run(main())
