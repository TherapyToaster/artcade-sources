import asyncio
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
O='/workspace/crypt/shots/'
async def shoot(b,tag,w,h,touch):
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1);pg=await ctx.new_page()
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(1500);await pg.screenshot(path=O+f'{tag}-1-title.png')
  await (pg.tap if touch else pg.click)('#bDescend');await pg.wait_for_timeout(400);await pg.screenshot(path=O+f'{tag}-2-select.png')
  await pg.evaluate(BOT);await pg.evaluate("()=>{CR.startRun('toasty',2024);CR.GS.run.P.god=true;CR.giveItem('shotgun');CR.GS.banner=null}")
  # a fight in a busy room
  await pg.evaluate("()=>{const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>b.spawns.length-a.spawns.length)[0];CR.goto(r.id);CR.GS.banner=null}")
  await pg.wait_for_timeout(1700);await pg.screenshot(path=O+f'{tag}-3-gameplay.png')
  await pg.evaluate("CR.step(9000)");await pg.wait_for_timeout(200)
  if touch:await pg.tap('#tMap')
  else:await pg.keyboard.press('m')
  await pg.wait_for_timeout(300);await pg.screenshot(path=O+f'{tag}-4-map.png')
  if touch:await pg.tap('#tMap')
  else:await pg.keyboard.press('m')
  await pg.evaluate("()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=110}");await pg.wait_for_timeout(2300);await pg.screenshot(path=O+f'{tag}-5-boss-intro.png')
  got=False
  for i in range(80):
    st=await pg.evaluate("(CR.GS.run.ents.find(e=>e.boss)||{}).st")
    if st=='aim':
      await pg.wait_for_timeout(250);await pg.screenshot(path=O+f'{tag}-6-boss-ram-lane.png');got=True;break
    await pg.wait_for_timeout(100)
  await pg.evaluate("()=>{const b=CR.GS.run.ents.find(e=>e.boss);if(b)b.hp=b.max*.45}")
  for i in range(80):
    st=await pg.evaluate("(CR.GS.run.ents.find(e=>e.boss)||{}).st")
    if st in('soda','throw'):
      await pg.wait_for_timeout(500);await pg.screenshot(path=O+f'{tag}-7-boss-phase2.png');break
    await pg.wait_for_timeout(100)
  await pg.evaluate("()=>{window.BOT.on=false;CR.SAVE.gold=137;CR.SAVE.up.hp=1;CR.SAVE.relics=['soda'];CR.save();CR.enterHub();CR.GS.banner=null;CR.GS.hub.P.x=150;CR.GS.hub.P.y=95}")
  await pg.wait_for_timeout(800);await pg.screenshot(path=O+f'{tag}-8-hub.png')
  await pg.evaluate("()=>{const P=CR.GS.hub.P;P.x=3*16+8;P.y=2*16+8+14;CR.GS.hub.cool={}}")
  if touch:
    cdp=await ctx.new_cdp_session(pg);await cdp.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':100,'y':300,'id':0}]});await pg.wait_for_timeout(200);await cdp.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
  else:await pg.keyboard.press('e')
  await pg.wait_for_timeout(400);await pg.screenshot(path=O+f'{tag}-9-hub-shop.png')
  print(tag,'errors',errs,'lane',got);await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    await shoot(b,'desktop',1280,720,False);await shoot(b,'phone',844,390,True);await b.close()
asyncio.run(main())
