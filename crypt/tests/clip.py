import asyncio,glob,os,subprocess
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
async def main():
  os.makedirs('/tmp/cryptvid',exist_ok=True);[os.remove(f) for f in glob.glob('/tmp/cryptvid/*')]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir='/tmp/cryptvid',record_video_size={'width':1280,'height':720});pg=await ctx.new_page()
    await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.wait_for_timeout(1800)
    await pg.click('#bDescend');await pg.wait_for_timeout(1500);await pg.evaluate(BOT);await pg.click('#bGo')
    await pg.evaluate("()=>{CR.GS.run.P.god=true}")
    await pg.wait_for_timeout(14000)
    await pg.evaluate("()=>{const r=CR.GS.run;const t=r.F.rooms.find(x=>x.kind=='treasure');if(!r.room.visited||true){r.room.cleared=true;CR.goto(t.id)}}")
    await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{const r=CR.GS.run;const s=r.F.rooms.find(x=>x.kind=='shop');r.P.gold=Math.max(r.P.gold,20);CR.goto(s.id)}");await pg.wait_for_timeout(3500)
    await pg.evaluate("()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=112}")
    for i in range(60):
      await pg.wait_for_timeout(500)
      if await pg.evaluate("!CR.GS.run.ents.some(e=>e.boss)"):break
      if i==30:await pg.evaluate("()=>{const b=CR.GS.run.ents.find(e=>e.boss);if(b&&b.hp>b.max*.4)b.hp=b.max*.45}")
    await pg.wait_for_timeout(4000)
    await pg.evaluate("()=>{window.BOT.on=false;CR.enterHub()}");await pg.wait_for_timeout(3500)
    await ctx.close();await b.close()
  v=glob.glob('/tmp/cryptvid/*.webm')[0]
  subprocess.run(['ffmpeg','-y','-loglevel','error','-i',v,'-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','medium','-movflags','+faststart','/workspace/crypt/shots/crypt-v0.1-gameplay.mp4'],check=True)
  print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1','/workspace/crypt/shots/crypt-v0.1-gameplay.mp4'],capture_output=True,text=True).stdout)
asyncio.run(main())
