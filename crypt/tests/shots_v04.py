"""v0.4 (Broforce update) screenshot set -> shots/v0.4/<viewport>[-lefty]-NN-name.png (headless Chrome, touch + DPR 2)."""
import asyncio,sys
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
O='/workspace/crypt/shots/v0.4/'
# stage: start a run as hero, stand in the start room with a custom terrain/props layout (room interior 13x7 tiles)
STAGE="""(h,seed,terr,props,start)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,seed);const r=CR.GS.run;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;
 if(!start){const R=r.F.rooms.find(q=>q.kind=='normal');R.grid.fill(0);R.spawns=[];R.pickups=[];R.props=[];R.terrain=[];R.lore=null;CR.goto(R.id);CR.GS.banner=null}
 r.ents.length=0;r.ebul.length=0;r.room.cleared=true;CR.setTerrain(terr||[]);const pl=CR.addProps(props||[]);r.P.x=40;r.P.y=88;r.P.aim=[1,0];return pl.length}"""
WALL=[[5,1],[5,2],[5,3],[6,3,'rubble'],[9,4],[9,5],[10,5,'rubble'],[2,5,'rubble']]
async def shoot(b,w,h,lefty=False):
  tag=f'{w}x{h}'+('-lefty' if lefty else '')
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(URL);await pg.evaluate("localStorage.clear()")
  if lefty:await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1}}))")
  await pg.reload();await pg.wait_for_timeout(1200)
  await pg.tap('#bDescend');await pg.wait_for_timeout(300);await pg.tap('#bGo');await pg.wait_for_timeout(300);await pg.evaluate(BOT)
  n=[0]
  async def snap(name,wait=0):
    if wait:await pg.wait_for_timeout(wait)
    n[0]+=1;await pg.screenshot(path=O+f'{tag}-{n[0]:02d}-{name}.png')
  async def ev(js,*a):return await pg.evaluate(js,*a) if a else await pg.evaluate(js)
  async def stage(h,seed,terr=None,props=None,start=False):await pg.evaluate(f"([h,s,t,p,st])=>({STAGE})(h,s,t,p,st)",[h,seed,terr or [],props or [],start])
  # 1 hero intro freeze-frame
  await ev("()=>{CR.startRun('toasty',404);CR.GS.banner=null;CR.heroIntro('toasty')}");await snap('intro-freeze-frame',900)
  # 2 a v0.4 room: breakable terrain, keg clusters, a caged Skullz
  await stage('toasty',11,WALL,[['bkeg',7,1],['batt',8,1],['barrel',7,2],['cage',11,3]])
  await ev("()=>{for(const [t,x,y] of [['glitchling',150,40],['slop',190,110],['replyguy',120,120]]){const e=CR.spawnEnemy(t,x,y);e.wake=40}}")
  await snap('room-terrain-kegs-cage',700)
  # 3 barrel chain explosion (mid-chain), 4 aftermath: chewed terrain + scorch decals
  await stage('butter',12,[[4,2],[4,3],[4,4],[6,1],[6,2],[8,4],[8,5],[10,3,'rubble'],[10,2,'rubble']],[['bkeg',5,3],['batt',6,3],['bkeg',7,3],['barrel',8,3],['batt',9,3],['bkeg',10,4]])
  await ev("()=>{for(const [x,y] of [[150,40],[200,70],[120,130]]){const e=CR.spawnEnemy('glitchling',x,y);e.wake=0;e.cd=999}CR.GS.run.P.x=36;CR.GS.run.P.y=40;const p=CR.liveProps()[0];CR.hitProp(p,99,{})}")
  await snap('barrel-chain-explosion',260)
  await snap('destroyed-terrain-aftermath',1700)
  # 5 cage rescue
  await stage('toasty',13,WALL,[['cage',4,4]])
  await ev("()=>{const P=CR.GS.run.P;P.x=(4+1)*16+8-26;P.y=(4+1)*16+8;const c=CR.liveProps().find(p=>p.k=='cage');CR.hitProp(c,99,{})}")
  await snap('cage-rescue',350)
  # 6-9 each hero's special
  foes="()=>{for(const [x,y] of [[160,60],[180,96],[200,70],[150,110],[205,120]]){const e=CR.spawnEnemy('glitchling',x,y);e.wake=0;e.cd=999;e.spd=0;e.hp=e.max=40}}"
  for hero,wait,name in [('toasty',420,'special-toasty-airstrike'),('butter',170,'special-butter-slide'),('glitch',120,'special-glitch-teleport'),('pyrite',520,'special-pyrite-grenade')]:
    await stage(hero,20,[[6,1],[6,2],[6,5],[7,5,'rubble']])
    await ev(foes)
    if hero=='glitch':await ev("()=>{const P=CR.GS.run.P;P.x=70;P.y=72;CR.setTerrain([[5,2],[5,3],[5,4]])}")
    await pg.wait_for_timeout(250);await ev("()=>CR.useSpecial()");await snap(name,wait)
  # 10 suicide bombers, fuses lit; 11 heavy loaf winding up
  await stage('glitch',30,[[7,1],[7,5]],[['barrel',9,2]])
  await ev("()=>{for(const [x,y] of [[200,50],[205,110],[170,128]]){const e=CR.spawnEnemy('bomber',x,y);e.wake=0}const e=CR.spawnEnemy('replyguy',150,60);e.wake=0}")
  await snap('suicide-bomber-fuse-bun',900)
  await stage('pyrite',31,[[5,4],[5,5],[6,5,'rubble'],[8,1]])
  await ev("()=>{const P=CR.GS.run.P;P.x=50;P.y=64;const e=CR.spawnEnemy('heavy',190,72);e.wake=0;e.cd=0}")
  await snap('heavy-loaf-big-gun',1250)
  # 12 checkpoint flag raise (start room, floor cleared)
  await stage('toasty',40,start=True)
  await ev("()=>{const R=CR.GS.run.room;const P=CR.GS.run.P;P.x=80;P.y=110;CR.raiseFlag()}")
  await snap('checkpoint-flag-raise',1100)
  # 13 bro swap: dying with a rescued Skull respawns you as them
  await stage('toasty',41,WALL)
  await ev("()=>{const P=CR.GS.run.P;P.god=false;P.lives=1;P.swapTo='butter';P.inv=0;P.hp=1;CR.hurtPlayer(1)}")
  await snap('bro-swap-respawn',600)
  print(tag,'errors',errs[:3]);await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for (w,h) in [(844,390),(390,844),(740,360),(1024,600)]:await shoot(b,w,h)
    await shoot(b,844,390,lefty=True)
    await b.close()
asyncio.run(main())
