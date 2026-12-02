"""v0.5 gameplay clip: pit fall, traps hurting an enemy, mini-boss fight (Chrome Screamer + Quartz King)."""
import asyncio,glob,os,subprocess,re
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
STAGE=re.search(r'STAGE="""(.*?)"""',open('/workspace/crypt/tests/shots_v05.py').read(),re.S).group(1)
OUT='/workspace/crypt/shots/v0.5/crypt-v0.5-gameplay.mp4'
D='/tmp/cryptvid5'
async def main():
    os.makedirs(D,exist_ok=True)
    for f in glob.glob(D+'/*'):
        try:os.remove(f)
        except:pass
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720})
        pg=await ctx.new_page();await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.wait_for_timeout(1000);await pg.evaluate(BOT)
        ev=pg.evaluate;W=pg.wait_for_timeout
        async def stage(*a):
            await ev(f"([h,s,t,p,st])=>({STAGE})(h,s,t,p,st)",[a[0],a[1],a[2] if len(a)>2 and a[2] else [],a[3] if len(a)>3 and a[3] else [],False])
        # 1 title-ish start then pit fall
        await ev("()=>{CR.startRun('toasty',50);CR.GS.heroIntro=null;CR.GS.banner={title:'MR. TOASTY',sub:'WATCH YOUR STEP',col:'#ffd400',t:0,dur:80}}")
        await W(900)
        await stage('toasty',51)
        await ev("""()=>{CR.setPits([[4,3],[5,3],[6,3],[7,3],[8,3]]);const P=CR.GS.run.P;P.god=false;P.hover=0;P.inv=0;P.hp=6;P.x=40;P.y=(3+1)*16+8;P.safeX=40;P.safeY=P.y;P.vx=1.4}""")
        await W(400)
        await ev("""()=>{const P=CR.GS.run.P;P.x=(6+1)*16+8;P.y=(3+1)*16+8;CR.fallPlayer(P,true)}""")
        await W(1600)
        # 2 traps hurting an enemy
        await stage('toasty',52)
        await ev("""()=>{CR.addTraps([['spike',6,3],['zap',8,3],['slick',4,4]]);const r=CR.GS.run,P=r.P;P.x=40;P.y=50;P.god=true;
          r.room.tl.forEach(t=>{t.st=t.k=='spike'?'up':'on';t.on=1;t.stt=40});
          const e=CR.spawnEnemy('slop',(6+1)*16+8,(3+1)*16+8);e.wake=0;e.spd=0;e.hp=12}""")
        await W(2200)
        # 3 Chrome Screamer fight
        await stage('toasty',53)
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=50;P.y=110;P.god=true;r.ents.length=0;
          const e=CR.spawnMini('scream',150,78);e.st='intro';e.stt=40;e.wake=0;CR.GS.miniIntro={e,t:0};CR.GS.banner=null}""")
        await W(1800)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='scream');if(e){e.st='scream';e.stt=0;CR.GS.miniIntro=null}}""")
        await W(2200)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='scream');if(e){e.st='spit';e.stt=0}}""")
        await W(1600)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='scream');if(e){e.st='chomp';e.stt=0}}""")
        await W(1600)
        # 4 Quartz King: shards, pillars, shatter
        await stage('toasty',54)
        await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=48;P.y=110;P.god=true;r.ents.length=0;
          const e=CR.spawnMini('quartz',150,80);e.st='shards';e.stt=0;e.wake=0;e.crown=6;CR.GS.banner={title:'THE QUARTZ KING',sub:'CROWN OF POINTS',col:'#ffb0e0',t:0,dur:90}}""")
        await W(2200)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='quartz');if(e){e.st='pillars';e.stt=0}}""")
        await W(1800)
        await ev("""()=>{const e=CR.GS.run.ents.find(x=>x.mini=='quartz');if(e){e.hp=Math.floor(e.max*.3);e.shattered=0;e.st='idle'}}""")
        await W(2200)
        await ctx.close();await b.close()
    v=glob.glob(D+'/*.webm')[0]
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','1.0','-i',v,'-t','28','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','medium','-movflags','+faststart',OUT],check=True)
    print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
asyncio.run(main())
