"""v0.6 gameplay clip (~15-20s): wall art, combat weight, smoke, explosion -> shots/v0.6/crypt-v0.6-gameplay.mp4"""
import asyncio,glob,os,subprocess
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
OUT='/workspace/crypt/shots/v0.6/crypt-v0.6-gameplay.mp4'
D='/tmp/cryptvid6'
STAGE="""(h,seed)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,seed);const r=CR.GS.run;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;
 const R=r.F.rooms.filter(q=>!q.hidden&&q.kind=='normal').sort((a,b)=>(b.art?b.art.length:0)-(a.art?a.art.length:0))[0]||r.room;
 CR.goto(R.id);CR.GS.banner=null;r.ents.length=0;r.ebul.length=0;r.room.cleared=true;if(CR.setPits)CR.setPits([]);if(CR.addTraps)CR.addTraps([]);
 r.P.x=48;r.P.y=108;r.P.aim=[1,0];CR.GS.fx=[];CR.setFxq(1);return true}"""
async def main():
    os.makedirs(D,exist_ok=True)
    for f in glob.glob(D+'/*'):
        try:os.remove(f)
        except:pass
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720})
        pg=await ctx.new_page();await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,shake:1,light:1}}))")
        await pg.reload();await pg.wait_for_timeout(1000)
        ev=pg.evaluate;W=pg.wait_for_timeout
        # 1 wall-art room + toast shots
        await ev(f"({STAGE})('toasty',21)")
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=50;P.y=110;CR.wpn('toastgun');P.ammo=40;
          CR.GS.banner={title:'THE SKULL WALL',sub:'HEAVIER. SMOKIER.',col:'#ffd400',t:0,dur:80};
          const e=CR.spawnEnemy('slop',160,90);e.wake=0;e.hp=20;const e2=CR.spawnEnemy('replyguy',180,70);e2.wake=0}""")
        await W(900)
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.aim=[1,-.08];
          for(let i=0;i<8;i++){P.cd=0;P.ammo=40;try{fire(1,-.08)}catch(e){}}
          for(let i=0;i<10;i++)CR.step(1)}""")
        await W(500)
        await ev("""()=>{const r=CR.GS.run,P=r.P;
          CR.explode(150,80,28,12,'barrel');CR.v6Smoke(150,80,{n:14,life:80,col:'#8a8494',vy:-.3,spread:14,s:3});CR.v6Ember(150,80,10);
          for(const e of r.ents)if(!e.dead&&!e.boss&&!e.mini){CR.damageEnemy(e,8);if(!e.dead)CR.killEnemy(e)}
          for(let i=0;i<8;i++)CR.step(1)}""")
        await W(2000)
        # 2 barrel chain + smoke
        await ev(f"({STAGE})('toasty',22)")
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=60;P.y=100;if(CR.addProps)CR.addProps([['barrel',6,3],['barrel',7,3],['barrel',8,4]]);
          CR.GS.banner={title:'WATCH THE SMOKE',sub:'KEGS + EMBERS',col:'#ff8a00',t:0,dur:70};
          const e=CR.spawnEnemy('slop',160,88);e.wake=0;e.hp=16}""")
        await W(600)
        await ev("""()=>{CR.explode(120,72,36,16,'barrel');CR.explode(136,88,28,12,'barrel');for(const e of CR.GS.run.ents)if(!e.dead)CR.killEnemy(e)}""")
        await W(2200)
        # 3 mini entrance smoke + combat
        await ev(f"({STAGE})('toasty',23)")
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=48;P.y=112;r.ents.length=0;
          const e=CR.spawnMini('scream',150,78);e.st='intro';e.stt=50;e.wake=0;CR.GS.banner={title:'THE CHROME SCREAMER',sub:'SMOKE AND SCREAM',col:'#c9ccd6',t:0,dur:80};
          CR.v6BossSmoke(150,86)}""")
        await W(2000)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='scream');if(e){e.st='scream';e.stt=0;CR.GS.miniIntro=null}
          const P=CR.GS.run.P;CR.wpn('toastgun');P.ammo=20;CR.explode(130,90,18,6,'gun')}""")
        await W(2400)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='scream');if(e){e.st='spit';e.stt=0};CR.explode(160,80,22,8,'barrel')}""")
        await W(2200)
        # 4 hub gallery beat
        await ev("()=>{CR.enterHub();const P=CR.GS.hub.P;P.x=120;P.y=70;CR.GS.banner={title:'THE GALLERY',sub:'SKULLZ ON THE WALL',col:'#ffd400',t:0,dur:80}}")
        await W(2500)
        await ctx.close();await b.close()
    v=glob.glob(D+'/*.webm')[0]
    # trim to ~18s starting after 0.8s settle
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.4','-i',v,'-t','18','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','medium','-movflags','+faststart',OUT],check=True)
    print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
    print('wrote',OUT)
asyncio.run(main())
