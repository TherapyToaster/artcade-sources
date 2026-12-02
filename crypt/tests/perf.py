"""Perf check: frame CPU time (update+render) and rAF fps per scene, measured by wrapping window.step/render (works on any build).
Usage: python3 tests/perf.py [URL] [cpu_throttle] -> JSON to stdout"""
import asyncio,json,sys
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
THR=float(sys.argv[2]) if len(sys.argv)>2 else 1
BOT=open('/workspace/crypt/tests/bot.js').read()
PROBE="""()=>{if(window.__pp)return;const P=window.__pp={cpu:[],iv:[],last:0};const _r=window.render;window.render=function(){const t=performance.now();_r();P.cpu.push(performance.now()-t)};
 const _s=window.step;window.step=function(){const t=performance.now();_s();P.st=(P.st||0)+performance.now()-t};
 (function tick(t){if(P.last)P.iv.push(t-P.last);P.last=t;requestAnimationFrame(tick)})(performance.now())}"""
READ="""()=>{const P=window.__pp;const c=P.cpu.slice().sort((a,b)=>a-b),v=P.iv.slice().sort((a,b)=>a-b),n=c.length;const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 const r={frames:n,renderAvg:+avg(c).toFixed(2),renderP95:+(c[Math.floor(n*.95)]||0).toFixed(2),stepTotalMs:+(P.st||0).toFixed(1),fps:+(1000/avg(v)).toFixed(1),slowFrames:v.filter(x=>x>20).length};P.cpu=[];P.iv=[];P.st=0;return r}"""
async def main():
  out={'url':URL,'throttle':THR,'scenes':{}}
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--enable-gpu-rasterization'])
    ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(800)
    if THR>1:
      cdp=await ctx.new_cdp_session(pg);await cdp.send('Emulation.setCPUThrottlingRate',{'rate':THR})
    await pg.evaluate(PROBE);await pg.evaluate(BOT)
    async def scene(name,setup,ms=4000):
      await pg.evaluate(setup);await pg.wait_for_timeout(600);await pg.evaluate(READ);await pg.wait_for_timeout(ms);out['scenes'][name]=await pg.evaluate(READ)
    await scene('title',"()=>{}")
    await scene('busy_room_fight',"()=>{CR.startRun('glitch',2024);CR.GS.run.P.god=true;CR.giveItem('shotgun');CR.giveItem('rgb');const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>b.spawns.length-a.spawns.length)[0];CR.goto(r.id);CR.GS.banner=null}")
    await scene('boss_fight',"()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=110}",5000)
    await scene('hub',"()=>{window.BOT.on=false;CR.enterHub();CR.GS.banner=null}")
    out['errors']=errs;await b.close()
  print(json.dumps(out))
asyncio.run(main())
