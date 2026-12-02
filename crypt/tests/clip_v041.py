"""v0.4.1 clip (<15s): shooting tombstones, TVs and tables apart, guns visible.
-> shots/v0.4.1/crypt-v0.4.1-props.mp4"""
import asyncio,glob,os,subprocess
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
OUT='/workspace/crypt/shots/v0.4.1/crypt-v0.4.1-props.mp4'
D='/tmp/cryptvid41'
async def main():
  os.makedirs(D,exist_ok=True);[os.remove(f) for f in glob.glob(D+'/*')]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720});pg=await ctx.new_page()
    await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.wait_for_timeout(900)
    ev=pg.evaluate;W=pg.wait_for_timeout
    # 1 intro with gun
    await ev("()=>{CR.startRun('toasty',404);CR.GS.banner=null;CR.heroIntro('toasty')}");await W(1800)
    # 2 a furnished room, walk and shoot props apart
    await ev("""()=>{CR.GS.heroIntro=null;CR.startRun('toasty',77);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;
      const N=r.F.rooms.find(q=>q.kind=='normal'&&q.grid&&[...q.grid].filter(v=>v==1||v==2).length>=6);
      if(N){CR.goto(N.id);CR.GS.banner=null;CR.GS.heroIntro=null}r.ents.length=0;r.ebul.length=0;r.room.cleared=true;
      P.x=36;P.y=72;P.aim=[1,0];P.wpn=null}""")
    await W(400)
    # auto-fire along the room, shooting whatever is ahead
    await ev("""()=>{const r=CR.GS.run,P=r.P;window.__shoot=setInterval(()=>{if(!CR.GS.run)return;P.cd=0;P.aim=[1,0];CR.fire(1,0);P.x=Math.min(P.x+2.2,200);P.fireT=CR.GS.t},80)}""")
    await W(2800)
    await ev("()=>{clearInterval(window.__shoot);for(const p of CR.liveProps())if(CR.isObstacle(p)&&p.hp<7)CR.hitProp(p,3.5,{})}")
    await W(500)
    await ev("()=>{for(const p of CR.liveProps())if(CR.isObstacle(p))CR.hitProp(p,99,{bomb:1});const P=CR.GS.run.P;P.x=80;P.aim=[1,0];P.fireT=CR.GS.t}")
    await W(1100)
    # 3 butter + glitch guns, firing
    await ev("""()=>{CR.startRun('butter',80);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true;
      CR.addProps([['table',6,3],['screen',8,3],['crate',7,4],['table',9,4]]);P.x=50;P.y=72;P.aim=[1,0]}""")
    await ev("""()=>{const r=CR.GS.run,P=r.P;window.__shoot=setInterval(()=>{P.cd=0;CR.fire(1,0);P.fireT=CR.GS.t},120)}""")
    await W(1600)
    await ev("()=>{clearInterval(window.__shoot);CR.startRun('glitch',81);const r=CR.GS.run,P=r.P;P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;r.ents.length=0;r.room.cleared=true;CR.addProps([['crate',6,3],['screen',8,3]]);P.x=50;P.y=72;P.aim=[1,-.2];window.__shoot=setInterval(()=>{P.cd=0;CR.fire(1,-.2);P.fireT=CR.GS.t},90)}")
    await W(1400)
    await ev("()=>{clearInterval(window.__shoot)}")
    await W(300)
    await ctx.close();await b.close()
  v=glob.glob(D+'/*.webm')[0]
  subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','1.1','-i',v,'-t','13.5','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','medium','-movflags','+faststart',OUT],check=True)
  print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
asyncio.run(main())
