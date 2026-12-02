import asyncio,sys
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html';S='/workspace/crypt/shots/wallart'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for seed,fl in [(31337,2),(8080,4),(555,5)]:
      ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page()
      await pg.goto(URL);await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,howToSeen:1}}))");await pg.reload();await pg.wait_for_timeout(700)
      await pg.evaluate("([seed,fl])=>{CR.startRun('butter',seed);CR.GS.heroIntro=null;if(fl>1)CR.loadFloor(fl)}",[seed,fl]);await pg.wait_for_timeout(2500)
      info=await pg.evaluate("""([seed,fl])=>{const run=CR.GS.run;
        const i=run.F.rooms.findIndex(r=>!r.hidden&&r.kind=='normal'&&!CR.v7Sized(r)&&(r.art||[]).filter(a=>a.wa!=null).length>=3);
        const j=i>=0?i:run.F.rooms.findIndex(r=>!r.hidden&&!CR.v7Sized(r)&&(r.art||[]).some(a=>a.wa!=null));
        run.room.cleared=true;CR.goto(j);const r=run;r.P.god=true;r.ents.length=0;r.room.cleared=true;CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.slide=null;r.P.x=120;r.P.y=100;
        return (r.room.art||[]).filter(a=>a.wa!=null).map(a=>CR.WA_PIECES[a.wa].name+' / '+CR.WA_PIECES[a.wa].col)}""",[seed,fl])
      await pg.wait_for_timeout(1800);await pg.screenshot(path=f'{S}/844x390-room-floor{fl}.png');print(fl,info,await pg.evaluate('CR.GS.run.floor'));await ctx.close()
    await b.close()
asyncio.run(main())
