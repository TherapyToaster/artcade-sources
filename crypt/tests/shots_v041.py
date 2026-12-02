"""v0.4.1 screenshots: breakable props (intact / cracked / shattered) + per-hero gun close-ups.
Outputs -> shots/v0.4.1/<viewport>-NN-name.png at 844x390 and 390x844 (touch, DPR 2)."""
import asyncio,os
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
O='/workspace/crypt/shots/v0.4.1/'
os.makedirs(O,exist_ok=True)
# a normal room with tombstones/TVs (grid) plus tables/screens/crates. Clear enemies.
STAGE="""(h,seed)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,seed);const r=CR.GS.run;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;
 const R=r.F.rooms.find(q=>q.kind=='normal'&&((q.grid&&[...q.grid].some(v=>v==1||v==2))||(q.props||[]).length));
 if(R){CR.goto(R.id);CR.GS.banner=null}r.ents.length=0;r.ebul.length=0;r.room.cleared=true;return (r.room.furn||[]).map(p=>p.k)}"""
# controlled layout so before/after is readable: a row of blockers across the middle with a walk-around
LAYOUT="""(h)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,77);const r=CR.GS.run,P=r.P,R=r.room;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;
 r.ents.length=0;r.ebul.length=0;R.cleared=true;CR.setTerrain([]);
 // plant furniture by restamping the grid then re-init (keep baked art: first visit already baked; we add live props + painted already in start room is empty)
 // go to a normal room first so we have furniture art, OR paint live props (tables, screens, crates) which have sprites
 const N=r.F.rooms.find(q=>q.kind=='normal'&&q.grid&&[...q.grid].filter(v=>v==1||v==2).length>=4);
 if(N){CR.goto(N.id);CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true}
 P.x=40;P.y=72;P.aim=[1,0];P.fireT=CR.GS.t;return {furn:(r.room.furn||[]).map(p=>({k:p.k,x:p.x,y:p.y,hp:p.hp})),props:(r.room.pl||[]).filter(p=>!p.dead).map(p=>({k:p.k,x:p.x,y:p.y}))}}"""
async def shoot(b,w,h):
  tag=f'{w}x{h}'
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
  errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
  await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(1100)
  await pg.tap('#bDescend');await pg.wait_for_timeout(280);await pg.tap('#bGo');await pg.wait_for_timeout(280)
  n=[0]
  async def snap(name,wait=0):
    if wait:await pg.wait_for_timeout(wait)
    n[0]+=1;await pg.screenshot(path=O+f'{tag}-{n[0]:02d}-{name}.png')
  ev=pg.evaluate
  # --- props intact / cracked / shattered ---
  info=await ev(f"()=>({LAYOUT})('toasty')")
  # pick a cluster of furn + add tables/screens nearby if needed
  await ev("""()=>{const r=CR.GS.run,R=r.room,P=r.P;
    const furn=(R.furn||[]).filter(p=>!p.dead);
    // add a table and a screen in a visible row if the room has space
    const taken=new Set((R.furn||[]).map(p=>p.y*13+p.x).concat((R.pl||[]).map(p=>p.y*13+p.x)));
    const extra=[];for(const [k,x,y] of[['table',4,3],['screen',5,3],['crate',6,3]]){if(!taken.has(y*13+x)&&!R.grid[y*13+x])extra.push({k,x,y})}
    if(extra.length){R.props=(R.props||[]).concat(extra);R.pl=null;CR.initRoomProps(R)}
    P.x=36;P.y=88;P.aim=[1,-.2];P.fireT=CR.GS.t;CR.GS.banner=null}""")
  await snap('props-intact',400)
  # crack everything once (half HP) — visible crack stages + flash
  await ev("""()=>{for(const p of CR.liveProps())if(CR.isObstacle(p)){CR.hitProp(p,3.5,{});p.flash=6}const P=CR.GS.run.P;P.fireT=CR.GS.t;P.aim=[1,0]}""")
  await snap('props-cracked',180)
  # shatter the rest, path open, debris in the air
  await ev("""()=>{for(const p of CR.liveProps())if(CR.isObstacle(p))CR.hitProp(p,99,{bomb:1});const P=CR.GS.run.P;P.x=80;P.y=88;P.aim=[1,0];P.fireT=CR.GS.t}""")
  await snap('props-shattered-path-open',200)
  # --- gun close-ups per hero (and with a pickup weapon) ---
  for hero,aim,name in [('toasty',[1,0],'gun-toasty-toaster-blaster'),('butter',[1,-.25],'gun-butter-cannon'),
                        ('glitch',[1,.2],'gun-glitch-pistol'),('pyrite',[-1,0],'gun-pyrite-revolver')]:
    await ev(f"""()=>{{CR.startRun('{hero}',50);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true;
      const N=r.F.rooms.find(q=>q.kind=='normal');if(N){{CR.goto(N.id);CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true}}
      P.x=120;P.y=80;P.aim=[{aim[0]},{aim[1]}];P.fireT=CR.GS.t;P.gunKick=1.2;P.face={1 if aim[0]>=0 else -1}}}""")
    await snap(name,250)
  # toast cannon swap
  await ev("""()=>{CR.startRun('toasty',51);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true;
    const N=r.F.rooms.find(q=>q.kind=='normal');if(N){CR.goto(N.id);CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true}
    P.x=120;P.y=80;P.wpn='toastgun';P.ammo=20;P.aim=[1,0];P.fireT=CR.GS.t;P.gunKick=1.6}""")
  await snap('gun-toasty-toast-cannon',250)
  # hero intro with gun
  await ev("()=>{CR.startRun('toasty',52);CR.GS.banner=null;CR.heroIntro('toasty')}")
  await snap('intro-with-gun',800)
  # mid-shot: firing with muzzle flash, a table mid-crack, a tomb shattering
  await ev("""()=>{CR.startRun('butter',53);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true;
    const N=r.F.rooms.find(q=>q.kind=='normal'&&(q.furn||q.grid));if(N){CR.goto(N.id);CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true}
    CR.addProps([['table',6,3],['screen',8,3],['crate',4,4]]);
    const p=CR.liveProps().find(q=>q.k=='table');if(p)CR.hitProp(p,3.5,{});
    P.x=50;P.y=72;P.aim=[1,0];CR.fire(1,0)}""")
  await snap('firing-at-props',90)
  print(tag,'errors',errs[:3],'layout',info);await ctx.close()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for (w,h) in [(844,390),(390,844)]:await shoot(b,w,h)
    await b.close()
asyncio.run(main())
