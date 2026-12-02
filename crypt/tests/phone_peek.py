import asyncio
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(700);await pg.screenshot(path='shots/p-title.png')
    await pg.tap('#bDescend');await pg.wait_for_timeout(300);await pg.screenshot(path='shots/p-select.png')
    await pg.tap('#bGo');await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{const F=CR.GS.run.F;const r=F.rooms.find(r=>r.kind=='normal');CR.goto(r.id)}");await pg.wait_for_timeout(2500);await pg.screenshot(path='shots/p-room.png')
    await pg.evaluate("()=>CR.enterHub()");await pg.wait_for_timeout(400);await pg.screenshot(path='shots/p-hub.png')
    print(errs)
asyncio.run(main())
