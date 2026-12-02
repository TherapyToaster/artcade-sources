"""v0.7 perf: rAF fps + render CPU at phone sizes (1x1, 2x2, L) and lefty. Writes tests/perf_v07_output.json."""
import asyncio,json,os,sys,time
from playwright.async_api import async_playwright
URL=os.environ.get('CRYPT_URL','http://127.0.0.1:8931/index.html')
OUT='/workspace/crypt/tests/perf_v07_output.json'
PROBE="""()=>{if(window.__pp)return;const P=window.__pp={cpu:[],iv:[],last:0,st:0};const _r=window.render;window.render=function(){const t=performance.now();_r();P.cpu.push(performance.now()-t)};
 const _s=window.step;window.step=function(){const t=performance.now();_s();P.st=(P.st||0)+performance.now()-t};
 (function tick(t){if(P.last)P.iv.push(t-P.last);P.last=t;requestAnimationFrame(tick)})(performance.now())}"""
READ="""()=>{const P=window.__pp;const c=P.cpu.slice().sort((a,b)=>a-b),v=P.iv.slice().sort((a,b)=>a-b),n=c.length;const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 const r={frames:n,renderAvg:+avg(c).toFixed(2),renderP95:+(c[Math.max(0,Math.floor(n*.95)-1)]||0).toFixed(2),stepTotalMs:+(P.st||0).toFixed(1),fps:+(1000/Math.max(.001,avg(v))).toFixed(1),slowFrames:v.filter(x=>x>20).length};P.cpu=[];P.iv=[];P.st=0;return r}"""
FIND="""()=>{
  const found={};
  for(let s=1;s<=80;s++){
    for(let f=1;f<=4;f++){
      if(f===1){CR.startRun('toasty',s);CR.GS.run.P.god=true;CR.GS.heroIntro=null}
      else CR.loadFloor(f);
      for(const r of CR.GS.run.F.rooms){
        const sh=r.shape||'1x1';const k=sh.startsWith('L')?'L':sh;
        if(['2x1','2x2','L'].includes(k)&&!found[k])found[k]={seed:s,floor:f,id:r.id,shape:sh};
      }
      if(found['2x1']&&found['2x2']&&found['L'])return found;
    }
  }
  return found;
}"""

async def main():
    out={'url':URL,'when':time.strftime('%Y-%m-%d %H:%M %Z'),'scenes':{}}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        found=None
        for w,h,lefty,tag in [(844,390,0,'844x390'),(390,844,0,'390x844'),(740,360,0,'740x360'),(1024,600,0,'1024x600'),(844,390,1,'844x390-lefty')]:
            ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
            pg=await ctx.new_page();errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL);await pg.wait_for_timeout(600)
            await pg.evaluate("localStorage.clear()")
            await pg.evaluate("(L)=>localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,lefty:L}}))",bool(lefty))
            await pg.reload();await pg.wait_for_timeout(700)
            await pg.evaluate(PROBE)
            if found is None:
                found=await pg.evaluate(FIND);out['found']=found;print('FOUND',found)
            async def scene(name,setup,ms=2500):
                await pg.evaluate(setup);await pg.wait_for_timeout(400);await pg.evaluate(READ);await pg.wait_for_timeout(ms);out['scenes'][name]=await pg.evaluate(READ)
            await scene(f'{tag}_title',"()=>{}")
            await scene(f'{tag}_1x1_fight',"""()=>{CR.startRun('toasty',21);CR.GS.run.P.god=true;CR.GS.heroIntro=null;CR.giveItem('shotgun');
              const R=CR.GS.run.F.rooms.find(q=>q.kind=='normal'&&(!q.shape||q.shape=='1x1'))||CR.GS.run.room;CR.goto(R.id);CR.GS.banner=null}""")
            if found.get('2x2'):
                t=found['2x2']
                await scene(f'{tag}_2x2',f"""()=>{{CR.startRun('toasty',{t['seed']});CR.GS.run.P.god=true;CR.GS.heroIntro=null;if({t['floor']}>1)CR.loadFloor({t['floor']});CR.goto({t['id']});CR.GS.banner=null;const e=CR.spawnEnemy('slop',120,80);e.wake=0}}""")
            if found.get('L') and tag=='844x390':
                t=found['L']
                await scene(f'{tag}_L',f"""()=>{{CR.startRun('toasty',{t['seed']});CR.GS.run.P.god=true;CR.GS.heroIntro=null;if({t['floor']}>1)CR.loadFloor({t['floor']});CR.goto({t['id']});CR.GS.banner=null}}""")
            out.setdefault('errors',[]).extend(errs)
            await ctx.close()
        await b.close()
    Path(OUT).write_text(json.dumps(out,indent=2))
    print(json.dumps(out,indent=2))

if __name__=='__main__':
    from pathlib import Path
    asyncio.run(main())
