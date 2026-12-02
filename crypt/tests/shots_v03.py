"""v0.3 screenshot set -> shots/v0.3/<viewport>[-lefty]-NN-name.png (headless Chrome, touch + DPR 2 for phone/tablet sizes)."""
import asyncio,sys,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
O='/workspace/crypt/shots/v0.3/'
async def shoot(b,w,h,lefty=False,full=True):
  tag=f'{w}x{h}'+('-lefty' if lefty else '')
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(URL);await pg.evaluate("localStorage.clear()")
  if lefty:await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1}}))")
  await pg.reload();await pg.wait_for_timeout(1500)
  n=[0]
  async def snap(name,wait=0):
    if wait:await pg.wait_for_timeout(wait)
    n[0]+=1;await pg.screenshot(path=O+f'{tag}-{n[0]:02d}-{name}.png')
  async def ev(js):return await pg.evaluate(js)
  if full:await snap('title')
  await pg.tap('#bDescend');await pg.wait_for_timeout(400)
  if full:await snap('select')
  await pg.tap('#bGo');await pg.wait_for_timeout(300);await ev(BOT)
  busy="()=>{const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>(b.spawns.length+(b.props||[]).length)-(a.spawns.length+(a.props||[]).length))[0];CR.goto(r.id);CR.GS.banner=null}"
  for fl in (1,2,3,4):
    await ev(f"()=>{{CR.startRun('{['toasty','butter','glitch','toasty'][fl-1]}',{300+fl});CR.GS.run.P.god=true;if({fl}>1)CR.loadFloor({fl});CR.GS.banner=null;window.BOT.on=true}}");await ev(busy)
    await snap(f'floor{fl}-gameplay',1900)
    if not full and fl==2:break
  if full:
    # an arena lockdown room with alarm lighting (floor 3)
    await ev("()=>{CR.startRun('butter',77);CR.GS.run.P.god=true;CR.loadFloor(3);CR.GS.banner=null;const F=CR.GS.run.F;let r=F.rooms.find(r=>r.arena);if(!r){r=F.rooms.filter(r=>r.kind=='normal').pop();r.arena=1}CR.goto(r.id);CR.GS.run.room.cleared=false;CR.GS.banner=null}")
    await snap('floor3-arena-alarm',1500)
    # destructible props going off (floor 4)
    await ev("()=>{CR.startRun('glitch',41);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;window.BOT.on=false;const F=CR.GS.run.F;const r=F.rooms.filter(r=>(r.props||[]).length).sort((a,b)=>b.props.length-a.props.length)[0];CR.goto(r.id);CR.GS.banner=null;CR.killAll()}")
    await pg.wait_for_timeout(700);await ev("()=>{for(const p of CR.liveProps())if(p.k!='terminal')CR.hitProp(p,99)}");await snap('floor4-props-shatter',160)
    # dodge roll mid-air
    await ev("()=>{const P=CR.GS.run.P;P.x=90;P.y=80;P.rollCd=0;CR.startRoll(P,1,0)}");await snap('dodge-roll',90)
  # boss intros + fights
  bosses=[(2,'trig'),(3,'blank'),(4,'toasty')] if full else [(2,'trig')]
  for fl,bid in bosses:
    await ev(f"()=>{{window.BOT.on=false;CR.startRun('toasty',{50+fl});CR.GS.run.P.god=true;CR.loadFloor({fl});CR.GS.banner=null;CR.goto(CR.GS.run.F.boss);CR.GS.run.P.y=112}}")
    await snap(f'boss-{bid}-intro',650)
    await ev("()=>{window.BOT.on=true}");await snap(f'boss-{bid}-fight',4200)
    await ev("()=>{const b=CR.GS.run.ents.find(e=>e.boss);if(b)b.hp=b.max*.4}");await snap(f'boss-{bid}-phase2',3600)
  if full:
    # secret boss via the floor-4 secret room portal
    await ev("()=>{window.BOT.on=false;CR.startRun('toasty',9);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;const F=CR.GS.run.F;const s=F.rooms.find(r=>r.kind=='secret');CR.goto(s.id);CR.GS.banner=null;const pt=CR.GS.run.picks.find(p=>p.t=='portal');const P=CR.GS.run.P;if(pt){P.x=pt.x-26;P.y=pt.y}}")
    await snap('secret-room-portal',500)
    await ev("()=>{const pt=CR.GS.run.picks.find(p=>p.t=='portal');const P=CR.GS.run.P;if(pt){P.x=pt.x;P.y=pt.y}}");await snap('boss-insider-intro',800)
    await ev("()=>{window.BOT.on=true}");await snap('boss-insider-fight',4200)
    await ev("()=>{const b=CR.GS.run.ents.find(e=>e.boss);if(b)b.hp=b.max*.4}");await snap('boss-insider-phase2',3600)
    # perk pick between floors
    await ev("()=>{window.BOT.on=false;CR.startRun('butter',12);CR.loadFloor(2);CR.openPerks()}");await snap('perk-pick',600)
    # win screen: beat Toasty Coty on floor 4, step into the exit
    await ev("()=>{CR.startRun('toasty',61);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;CR.goto(CR.GS.run.F.boss);CR.GS.run.P.y=112}");await pg.wait_for_timeout(2500)
    await ev("()=>{const b=CR.GS.run.ents.find(e=>e.boss);b.hp=1;CR.damageEnemy(b,99)}");await pg.wait_for_timeout(1500)
    await ev("()=>{const t=CR.GS.run.picks.find(p=>p.t=='trap');const P=CR.GS.run.P;P.x=t.x;P.y=t.y}");await snap('win-screen',3200)
  # hub + NPCs
  await ev("()=>{window.BOT.on=false;CR.SAVE.gold=180;CR.SAVE.relics=['soda','steam'];CR.SAVE.bossKills={fat0:2,trig:1};CR.SAVE.bestiary={glitchling:30,slop:12,replyguy:9,popup:4};CR.SAVE.stats.clears=1;CR.save();CR.enterHub();CR.GS.banner=null;CR.GS.hub.P.x=120;CR.GS.hub.P.y=100}")
  await snap('hub',900)
  for npc in (['tailor','curator','board','wizard'] if full else ['tailor']):
    await ev(f"()=>{{const n=CR.NPCS.find(n=>n.id=='{npc}');const P=CR.GS.hub.P;P.x=n.tx*16+8;P.y=n.ty*16+8+14;CR.GS.hub.cool={{}}}}");await pg.keyboard.press('e')
    await snap(f'hub-{npc}',700);await pg.evaluate("document.getElementById('bClose').click()");await pg.wait_for_timeout(250)
  if full:
    await ev("()=>{CR.SAVE.set.crt=1;applySettings();CR.startRun('glitch',88);CR.GS.run.P.god=true;CR.loadFloor(2);window.BOT.on=true}");await ev(busy);await snap('crt-mode',1800)
    await ev("()=>{CR.SAVE.set.crt=0;applySettings()}")
  print(tag,'errors',errs[:3]);await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for (w,h) in [(844,390),(390,844),(740,360),(1024,600)]:await shoot(b,w,h)
    for (w,h) in [(844,390),(390,844)]:await shoot(b,w,h,lefty=True,full=False)
    await b.close()
asyncio.run(main())
