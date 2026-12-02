"""v0.3 gameplay clip (<30s) -> shots/v0.3/crypt-v0.3-gameplay.mp4"""
import asyncio,glob,os,subprocess
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
OUT='/workspace/crypt/shots/v0.3/crypt-v0.3-gameplay.mp4'
async def main():
  os.makedirs('/tmp/cryptvid3',exist_ok=True);[os.remove(f) for f in glob.glob('/tmp/cryptvid3/*')]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir='/tmp/cryptvid3',record_video_size={'width':1280,'height':720});pg=await ctx.new_page()
    await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.wait_for_timeout(1200);await pg.evaluate(BOT)
    ev=pg.evaluate;W=pg.wait_for_timeout
    busy="()=>{const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>(b.spawns.length+(b.props||[]).length)-(a.spawns.length+(a.props||[]).length))[0];CR.goto(r.id)}"
    await ev("()=>{CR.startRun('glitch',303);CR.GS.run.P.god=true;CR.loadFloor(3);window.BOT.on=true}");await W(1400);await ev(busy);await W(3400)
    await ev("()=>{CR.startRun('toasty',41);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;CR.wpn('toastgun')}");await ev(busy);await W(3200)
    await ev("()=>{for(const p of CR.liveProps())if(p.k=='barrel'||p.k=='vend'||p.k=='screen')CR.hitProp(p,99)}");await W(1400)
    await ev("()=>{window.BOT.on=false;CR.startRun('toasty',52);CR.GS.run.P.god=true;CR.loadFloor(2);CR.GS.banner=null;CR.goto(CR.GS.run.F.boss);CR.GS.run.P.y=112}");await W(1900)
    await ev("()=>{window.BOT.on=true}");await W(3000);await ev("()=>{const b=CR.GS.run.ents.find(e=>e.boss);if(b)b.hp=b.max*.4}");await W(2800)
    await ev("()=>{window.BOT.on=false;CR.startRun('toasty',9);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;const F=CR.GS.run.F;const s=F.rooms.find(r=>r.kind=='secret');CR.goto(s.id);const pt=CR.GS.run.picks.find(p=>p.t=='portal');const P=CR.GS.run.P;P.x=pt.x;P.y=pt.y}");await W(1900)
    await ev("()=>{window.BOT.on=true}");await W(2200)
    await ev("()=>{window.BOT.on=false;CR.startRun('butter',12);CR.loadFloor(2);CR.GS.banner=null;CR.openPerks()}");await W(1600);await pg.keyboard.press('2');await W(300)
    await ev("()=>{CR.startRun('toasty',61);CR.GS.run.P.god=true;CR.loadFloor(4);CR.GS.banner=null;CR.goto(CR.GS.run.F.boss);CR.GS.run.P.y=112}");await W(2600)
    await ev("()=>{const b=CR.GS.run.ents.find(e=>e.boss);b.hp=1;CR.damageEnemy(b,99)}");await W(1000)
    await ev("()=>{const t=CR.GS.run.picks.find(p=>p.t=='trap');const P=CR.GS.run.P;if(t){P.x=t.x;P.y=t.y}}");await W(3200)
    await ctx.close();await b.close()
  v=glob.glob('/tmp/cryptvid3/*.webm')[0]
  # skip the page-load second; cap at 29s
  subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','1.3','-i',v,'-t','29','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','medium','-movflags','+faststart',OUT],check=True)
  print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
asyncio.run(main())
