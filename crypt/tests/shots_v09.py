"""Capture v0.9 mirror-feed and new-mini shots into /workspace/crypt/shots/v0.9/."""
import asyncio,os
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html?t=v09shots'
OUT='/workspace/crypt/shots/v0.9/'
os.makedirs(OUT,exist_ok=True)

BOOT="""()=>{
  window.BOT&&(window.BOT.on=false);
  if(CR.SAVE&&CR.SAVE.set){CR.SAVE.set.howToSeen=1;CR.SAVE.set.fx=1}
  if(CR.hideHowTo)CR.hideHowTo();
}"""

FEED="""()=>{
  CR.startRun('toasty',7);
  const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];
  CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.map=false;CR.GS.slide=null;
  const n=CR.v9MirrorFloorN(7);CR.loadFloor(n);CR.GS.heroIntro=null;CR.GS.slide=null;
  r.P.god=true;CR.gotoFeed();
  const P=CR.GS.run.P, R=CR.GS.run.room, f=R.feed;
  P.x=(f.x+1)*16+8+28; P.y=(f.y+1)*16+8+10;
  CR.GS.banner={title:CR.MIRROR_NAME||'THE MIRROR FEED',sub:'A CRACKED COPY OF THIS FLOOR.',col:'#00f0ff',t:0,dur:999};
}"""

async def mk(b,w,h):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=3)
    pg=await ctx.new_page()
    await pg.goto(URL)
    await pg.evaluate("localStorage.clear()")
    await pg.evaluate("()=>localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,fx:1,lefty:0,howToSeen:1},unlocked:['mirrorfeed'],seen:{feed:1}}))")
    await pg.reload();await pg.wait_for_timeout(800)
    await pg.evaluate(BOOT)
    return ctx,pg

async def snap(pg,name):
    path=OUT+name
    await pg.wait_for_timeout(120)
    await pg.screenshot(path=path,full_page=False)
    print('wrote',path)
    return path

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])

        # 1) breakable mirror room (intact) 844x390
        ctx,pg=await mk(b,844,390)
        await pg.evaluate(FEED)
        await pg.evaluate("()=>{if(CR.GS.run.room.feed)CR.GS.run.room.feed.broken=0}")
        await pg.evaluate("()=>{for(let i=0;i<4;i++)CR.step(1)}")
        await snap(pg,'mirror-room-intact-844x390.png')
        # broken
        await pg.evaluate("()=>{CR.breakFeed();CR.GS.banner={title:'THE FEED CRACKS',sub:'WALK IN.',col:'#00f0ff',t:0,dur:999};for(let i=0;i<3;i++)CR.step(1)}")
        await snap(pg,'mirror-room-broken-844x390.png')
        await ctx.close()

        # 2) inside the feed, both orientations
        for w,h,tag in [(844,390,'844x390'),(390,844,'390x844')]:
            ctx,pg=await mk(b,w,h)
            await pg.evaluate(FEED)
            await pg.evaluate("""()=>{
              CR.breakFeed();CR.enterMirror();
              const r=CR.GS.run,P=r.P;P.god=true;P.x=80;P.y=90;
              CR.GS.banner={title:CR.MIRROR_NAME,sub:'STATIC FORM. TIMER TICKS.',col:'#00f0ff',t:0,dur:999};
              // populate a couple tinted foes if empty
              if(!r.ents.filter(e=>!e.dead).length){
                const e=CR.spawnEnemy('glitchling',150,80);if(e)e.mirrorTint=1;
                const e2=CR.spawnEnemy('staticskull',170,100);if(e2)e2.mirrorTint=1;
              }
              for(let i=0;i<6;i++)CR.step(1);
            }""")
            await snap(pg,f'inside-feed-{tag}.png')
            await ctx.close()

        # 3) reflection reward room
        ctx,pg=await mk(b,844,390)
        await pg.evaluate(FEED)
        await pg.evaluate("""()=>{
          CR.breakFeed();CR.enterMirror();
          const r=CR.GS.run;
          const id=r.F.rooms.findIndex(x=>x.kind==='reflect');
          if(id>=0){r.room.cleared=true;CR.goto(id);CR.GS.slide=null}
          r.P.god=true;r.P.x=80;r.P.y=100;r.ents.length=0;
          CR.GS.banner={title:'REFLECTION ROOM',sub:'A SHARD OF THE FEED. THE EXIT IS OPEN.',col:'#00f0ff',t:0,dur:999};
          for(let i=0;i<5;i++)CR.step(1);
        }""")
        await snap(pg,'mirror-reward-room-844x390.png')
        await ctx.close()

        # 4) updated bestiary / skull collection (play mode, hide HUD chrome)
        ctx,pg=await mk(b,844,390)
        await pg.evaluate("""()=>{
          CR.startRun('toasty',7);
          const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;
          CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.slide=null;CR.GS.map=false;
          if(CR.hideHowTo)CR.hideHowTo();
          CR.SAVE.miniKills=CR.SAVE.miniKills||{};
          for(const k of (CR.MINI_IDS_ALL||[])) CR.SAVE.miniKills[k]=1;
          if(!CR.SAVE.unlocked.includes('mirrorfeed'))CR.SAVE.unlocked.push('mirrorfeed');
          CR.showMiniSheet();
          for(const id of ['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec']){
            const e=document.getElementById(id);if(e)e.style.visibility='hidden';
          }
        }""")
        await pg.wait_for_timeout(250)
        await snap(pg,'bestiary-new-minis-844x390.png')
        await ctx.close()

        # 5) new mini fight shots
        fights=[('kettle','THE WHISTLING KETTLE','steam'),('notif','PUSH NOTIF','banners'),('buffer','THE BUFFERING WHEEL','spin')]
        ctx,pg=await mk(b,844,390)
        for i,(mid,title,st) in enumerate(fights):
            await pg.evaluate("""([mid,title,st])=>{
              CR.startRun('toasty',30+Math.random()*10|0);
              const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.ebul=[];r.room.cleared=true;r.room.miniMod='';
              CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.slide=null;CR.GS.map=false;
              P.x=50;P.y=110;
              const e=CR.spawnMini(mid,150,78);
              e.st=st;e.stt=0;e.cd=0;e.wake=0;e.st='intro';e.stt=8;
              CR.GS.banner={title,sub:(CR.MINIS[mid]||{}).sub||'',col:(CR.MINIS[mid]||{}).col||'#ffd400',t:0,dur:999};
              // kick a visible attack after a beat
              e.st=st;e.stt=0;
              for(let i=0;i<18;i++)CR.step(1);
            }""", [mid,title,st])
            await snap(pg,f'miniboss-{mid}-844x390.png')
        await ctx.close()
        await b.close()

if __name__=='__main__':
    asyncio.run(main())
