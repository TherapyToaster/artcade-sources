import asyncio,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.goto(URL);await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,howToSeen:1}}))");await pg.reload();await pg.wait_for_timeout(800)
    r=await pg.evaluate("""()=>{CR.startRun('toasty',4242);const run=CR.GS.run;run.P.god=true;run.ents.length=0;run.room.cleared=true;CR.GS.heroIntro=null;CR.GS.banner=null;
      const F=run.F;return F.rooms.map(r=>({id:r.id,k:r.kind,n:(r.art||[]).filter(a=>a.wa!=null).length,art:(r.art||[]).length}))}""")
    print(r)
    await pg.wait_for_timeout(1500)
    await pg.screenshot(path='/workspace/crypt/shots/wallart/smoke1.png')
    # move player near first gif art
    st=await pg.evaluate("""()=>{const run=CR.GS.run,R=run.room;const a=R.art.find(a=>a.wa!=null);if(!a)return null;run.P.x=a.x+a.w/2;run.P.y=a.y+a.h+12;return {a,cache:CR.waCache()}}""")
    print(json.dumps(st)[:600])
    await pg.wait_for_timeout(800)
    await pg.screenshot(path='/workspace/crypt/shots/wallart/smoke2.png')
    print(await pg.evaluate("()=>({cap:document.getElementById('waCap').className,t:document.getElementById('waCap').textContent,stats:CR.WA_STATS,err:CR.renderErr})"))
    print(errs)
    await b.close()
asyncio.run(main())
