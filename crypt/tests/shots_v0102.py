"""v0.10.2 screenshots: new Nov 30 pieces hung on a room's walls (staged into the room's art slots) + caption + credits, 5 layouts."""
import asyncio,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html';S='/workspace/crypt/shots/wallart-v0102'
NEW=['wa156','wa160','wa167','wa163','wa166','wa158','wa165','wa162','wa159']
async def main():
  out=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
    for k,(w,h,lefty) in enumerate([(844,390,0),(390,844,0),(740,360,0),(1024,600,0),(844,390,1),(390,844,1)]):
      ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page();errs=[]
      pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.goto(URL);await pg.evaluate("(l)=>localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,howToSeen:1,lefty:l}}))",lefty);await pg.reload();await pg.wait_for_timeout(700)
      await pg.evaluate("()=>{CR.startRun('toasty',4242);CR.GS.heroIntro=null}");await pg.wait_for_timeout(1200)
      info=await pg.evaluate("""(ids)=>{const run=CR.GS.run;const i=run.F.rooms.findIndex(r=>!r.hidden&&!CR.v7Sized(r)&&(r.art||[]).filter(a=>a.wa!=null).length>=3);
        if(i>=0&&run.F.rooms[i]!==run.room){run.room.cleared=true;CR.goto(i)}const r=run;r.P.god=true;r.ents.length=0;r.room.cleared=true;CR.GS.banner=null;CR.GS.miniIntro=null;CR.GS.slide=null;
        const g=r.room.art.filter(a=>a.wa!=null);g.forEach((a,j)=>{a.wa=CR.WA_PIECES.findIndex(p=>p.id==ids[j%ids.length])});r.room._waPlain=null;
        const a=g[0];r.P.x=a.x+a.w/2;r.P.y=Math.max(a.y+a.h+8,30);return g.map(a=>CR.WA_PIECES[a.wa].id+' '+CR.WA_PIECES[a.wa].name)}""",NEW[(k*3)%9:]+NEW[:(k*3)%9])
      await pg.wait_for_timeout(1800)
      tag=f"{w}x{h}{'-lefty' if lefty else ''}"
      cap=await pg.evaluate("document.getElementById('waCap').textContent")
      await pg.screenshot(path=f'{S}/{tag}-room-new-pieces.png')
      await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(1500);fps=(await pg.evaluate("CR.perfStats(true)"))['fps']
      shot_c=None
      if not lefty:
        await pg.evaluate("()=>{CR.setMode('title')}");await pg.wait_for_timeout(200);await pg.tap('#bCredT');await pg.wait_for_timeout(400)
        # scroll the list to the new collections
        await pg.evaluate("()=>{const L=document.getElementById('waList');const row=[...L.querySelectorAll('.waRow')].find(r=>r.textContent.includes('Off the Rails'));if(row)L.scrollTop=row.offsetTop-L.offsetTop-40}")
        await pg.wait_for_timeout(200);shot_c=f'{S}/{tag}-credits.png';await pg.screenshot(path=shot_c)
      n=await pg.evaluate("document.querySelectorAll('#waCredits .waItem').length")
      out.append({'vp':tag,'pieces':info,'caption':cap,'fps':fps,'credits':n,'errs':errs})
      await ctx.close()
    await b.close()
  print(json.dumps(out,indent=1,ensure_ascii=False))
asyncio.run(main())
