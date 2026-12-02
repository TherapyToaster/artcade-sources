"""v0.4 (Broforce update) gameplay clip (<30s) -> shots/v0.4/crypt-v0.4-gameplay.mp4"""
import asyncio,glob,os,subprocess,re
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
SH=open('/workspace/crypt/tests/shots_v04.py').read()
STAGE=re.search(r'STAGE="""(.*?)"""',SH,re.S).group(1)
OUT='/workspace/crypt/shots/v0.4/crypt-v0.4-gameplay.mp4'
D='/tmp/cryptvid4'
async def main():
  os.makedirs(D,exist_ok=True);[os.remove(f) for f in glob.glob(D+'/*')]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720});pg=await ctx.new_page()
    await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.wait_for_timeout(1200);await pg.evaluate(BOT)
    ev=pg.evaluate;W=pg.wait_for_timeout
    async def stage(h,seed,terr=None,props=None,start=False):await ev(f"([h,s,t,p,st])=>({STAGE})(h,s,t,p,st)",[h,seed,terr or [],props or [],start])
    foes="()=>{for(const [x,y] of [[160,60],[180,96],[200,70],[150,110],[205,120]]){const e=CR.spawnEnemy('glitchling',x,y);e.wake=0;e.cd=999;e.spd=0;e.hp=e.max=40}}"
    # 1 BRO-style hero intro
    await ev("()=>{CR.startRun('toasty',404);CR.GS.banner=null;CR.heroIntro('toasty')}");await W(2300)
    # 2 bot playing a v0.4 floor (terrain, kegs, cages, new enemies)
    await ev("()=>{CR.GS.heroIntro=null;CR.startRun('toasty',41);const r=CR.GS.run;r.P.god=true;CR.loadFloor(2);CR.GS.banner=null;const F=r.F;const q=F.rooms.filter(q=>q.kind=='normal').sort((a,b)=>((b.terrain||[]).length+(b.props||[]).length*2)-((a.terrain||[]).length+(a.props||[]).length*2))[0];CR.goto(q.id);CR.GS.banner=null;window.BOT.on=true}");await W(3800)
    # 3 barrel chain reaction chewing through terrain
    await stage('butter',12,[[4,2],[4,3],[4,4],[6,1],[6,2],[8,4],[8,5],[10,3,'rubble'],[10,2,'rubble']],[['bkeg',5,3],['batt',6,3],['bkeg',7,3],['barrel',8,3],['batt',9,3],['bkeg',10,4]])
    await ev("()=>{for(const [x,y] of [[150,40],[200,70],[120,130]]){const e=CR.spawnEnemy('glitchling',x,y);e.wake=0;e.cd=999}CR.GS.run.P.x=36;CR.GS.run.P.y=40}");await W(500)
    await ev("()=>{CR.hitProp(CR.liveProps()[0],99,{})}");await W(2200)
    # 4 cage rescue
    await stage('toasty',13,[[5,1],[5,2],[9,4],[9,5]],[['cage',4,4]])
    await ev("()=>{const P=CR.GS.run.P;P.x=(4+1)*16+8-26;P.y=(4+1)*16+8}");await W(500);await ev("()=>{CR.hitProp(CR.liveProps().find(p=>p.k=='cage'),99,{})}");await W(1500)
    # 5 the four specials
    for hero,wait in [('toasty',1500),('butter',1000),('glitch',1000),('pyrite',1400)]:
      await stage(hero,20,[[6,1],[6,2],[6,5],[7,5,'rubble']]);await ev(foes)
      if hero=='glitch':await ev("()=>{const P=CR.GS.run.P;P.x=70;P.y=72;CR.setTerrain([[5,2],[5,3],[5,4]])}")
      await W(250);await ev("()=>CR.useSpecial()");await W(wait)
    # 6 fuse buns + heavy loaf
    await stage('glitch',30,[[7,1],[7,5]],[['barrel',9,2]])
    await ev("()=>{for(const [x,y] of [[200,50],[205,110],[170,128]]){const e=CR.spawnEnemy('bomber',x,y);e.wake=0}}");await W(2300)
    await stage('pyrite',31,[[5,4],[5,5],[6,5,'rubble'],[8,1]])
    await ev("()=>{const P=CR.GS.run.P;P.x=50;P.y=64;const e=CR.spawnEnemy('heavy',190,72);e.wake=0;e.cd=0}");await W(2200)
    # 7 checkpoint flag raise
    await stage('toasty',40,start=True);await ev("()=>{const P=CR.GS.run.P;P.x=80;P.y=110;CR.raiseFlag()}");await W(2300)
    # 8 bro swap on death
    await stage('toasty',41,[[5,1],[5,2],[9,4]])
    await ev("()=>{const P=CR.GS.run.P;P.god=false;P.lives=1;P.swapTo='butter';P.inv=0;P.hp=1;CR.hurtPlayer(1)}");await W(1800)
    await ctx.close();await b.close()
  v=glob.glob(D+'/*.webm')[0]
  subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','1.3','-i',v,'-t','29','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','medium','-movflags','+faststart',OUT],check=True)
  print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
asyncio.run(main())
