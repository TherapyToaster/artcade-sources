"""Short clip of cracking the feed-mirror and walking into THE MIRROR FEED."""
import asyncio,glob,os,subprocess
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html?t=v09clip'
OUT='/workspace/crypt/shots/v0.9/crypt-v0.9-enter-mirror.mp4'
D='/tmp/cryptvid9'
os.makedirs(D,exist_ok=True)
os.makedirs('/workspace/crypt/shots/v0.9/',exist_ok=True)
for f in glob.glob(D+'/*'):
    try:os.remove(f)
    except:pass

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720})
        pg=await ctx.new_page()
        await pg.goto(URL)
        await pg.evaluate("localStorage.clear()")
        await pg.evaluate("()=>localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,fx:1,lefty:0,howToSeen:1}}))")
        await pg.reload();await pg.wait_for_timeout(800)
        ev=pg.evaluate;W=pg.wait_for_timeout
        await ev("""()=>{
          window.BOT&&(window.BOT.on=false);
          if(CR.hideHowTo)CR.hideHowTo();
          CR.startRun('toasty',7);
          const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.ebul=[];r.room.cleared=true;
          CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.slide=null;CR.GS.map=false;
          const n=CR.v9MirrorFloorN(7);CR.loadFloor(n);CR.GS.heroIntro=null;CR.GS.slide=null;
          r.P.god=true;r.ents.length=0;CR.gotoFeed();
          const P=r.P,f=r.room.feed;
          P.x=(f.x+1)*16+8+40;P.y=(f.y+1)*16+8+16;
          r.room.feed.broken=0;
          CR.GS.banner={title:'THE MIRROR FEED',sub:'SHOOT THE GLASS.',col:'#00f0ff',t:0,dur:200};
        }""")
        await W(900)
        # walk toward the mirror and break it with shots
        await ev("""()=>{
          const r=CR.GS.run,P=r.P,f=r.room.feed,px=(f.x+1)*16+8,py=(f.y+1)*16+8;
          P.x=px+36;P.y=py+8;
          // fire into the glass
          for(let i=0;i<8;i++){CR.GS.run.shots.push?0:0}
          CR.breakFeed();
          CR.GS.banner={title:'THE FEED CRACKS',sub:'WALK IN.',col:'#00f0ff',t:0,dur:120};
        }""")
        await W(800)
        await ev("""()=>{
          CR.enterMirror();
          const r=CR.GS.run,P=r.P;P.god=true;
          CR.GS.banner={title:CR.MIRROR_NAME,sub:'STATIC FORM. A FLIPPED COPY.',col:'#00f0ff',t:0,dur:180};
          if(!r.ents.filter(e=>!e.dead).length){
            const e=CR.spawnEnemy('glitchling',160,80);if(e)e.mirrorTint=1;
            const e2=CR.spawnEnemy('staticskull',180,100);if(e2)e2.mirrorTint=1;
          }
          P.vx=0.6;
        }""")
        await W(2200)
        await ev("""()=>{
          const r=CR.GS.run;
          const id=r.F.rooms.findIndex(x=>x.kind==='reflect');
          if(id>=0){r.room.cleared=true;CR.goto(id);CR.GS.slide=null}
          r.P.x=80;r.P.y=100;r.ents.length=0;
          CR.GS.banner={title:'REFLECTION ROOM',sub:'A SHARD OF THE FEED.',col:'#00f0ff',t:0,dur:200};
        }""")
        await W(1800)
        await ctx.close();await b.close()
    vs=glob.glob(D+'/*.webm')
    if not vs: raise SystemExit('no webm recorded in '+D)
    v=max(vs,key=os.path.getmtime)
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.3','-i',v,'-t','8','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','medium','-movflags','+faststart',OUT],check=True)
    print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
    print('wrote',OUT)

if __name__=='__main__':
    asyncio.run(main())
