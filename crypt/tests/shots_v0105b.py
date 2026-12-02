"""v0.10.5 screenshots: 2026-11-30c pieces (wa173 r.p.c, wa176 REQUIEM 427, wa177 POISON) on the walls hung on a room's walls (staged into the room's art slots) + caption + credits, 5 layouts."""
import asyncio,json
from playwright.async_api import async_playwright
URL='http://127.0.0.1:8931/index.html';S='/workspace/crypt/shots/wallart-v0105-ship'
NEW=['wa174','wa175','wa176','wa173','wa177','wa174','wa175','wa176','wa173']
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
      if k==0:
        await pg.wait_for_timeout(1500)
        for fi in range(30):
          await pg.screenshot(path=f'{S}/seq/f{fi:02d}.png');await pg.wait_for_timeout(40)
      cap=await pg.evaluate("document.getElementById('waCap').textContent")
      await pg.screenshot(path=f'{S}/{tag}-room-new-pieces.png')
      await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(1500);fps=(await pg.evaluate("CR.perfStats(true)"))['fps']
      wc=None
      if k==0:
        await pg.evaluate("""()=>{const R=CR.GS.run.room;const sl=[[20,3,'n'],[48,3,'n'],[76,3,'n'],[150,3,'n'],[178,3,'n'],[206,3,'n'],[1,40,'w'],[224,40,'e']];const ids=['wa174','wa175','wa176','wa173','wa177','wa174','wa175','wa176'];
          R.art=sl.map(([x,y,wall],i)=>({id:'x',x,y,w:wall=='n'?22:15,h:wall=='n'?22:15,wall,wa:CR.WA_PIECES.findIndex(p=>p.id==ids[i]),wseed:i,frame:'iron'}));R._waPlain=null;R._wa=1;R.cleared=false;CR.GS.run.P.god=true;
          const ks=['ragetoaster','glitchling','slop','nugget','burntend','butterblob'];let i=0;for(let y=2;y<6;y++)for(let x=2;x<12;x+=2){if(i>=24)break;const e=CR.spawnEnemy(ks[i++%ks.length],(x+1)*16+8,(y+1)*16+8);if(e)e.wake=0}}""")
        await pg.wait_for_timeout(2500);await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(3000)
        wc=await pg.evaluate("()=>({...CR.perfStats(true),anim:CR.waAnimLast(),alive:CR.GS.run.ents.filter(e=>!e.dead).length,err:CR.renderErr})")
        await pg.screenshot(path=f'{S}/844x390-worstcase-new-pieces-24-enemies.png')
      shot_c=None
      if not lefty:
        await pg.evaluate("()=>{CR.setMode('title')}");await pg.wait_for_timeout(200);await pg.tap('#bCredT');await pg.wait_for_timeout(400)
        # scroll the list to the new collections
        await pg.evaluate("()=>{const L=document.getElementById('waList');const row=[...L.querySelectorAll('.waRow')].find(r=>r.textContent.includes('REQUIEM'));if(row)L.scrollTop=row.offsetTop-L.offsetTop-40}")
        await pg.wait_for_timeout(200);shot_c=f'{S}/{tag}-credits.png';await pg.screenshot(path=shot_c)
      n=await pg.evaluate("document.querySelectorAll('#waCredits .waItem').length")
      out.append({'worst':wc,'vp':tag,'pieces':info,'caption':cap,'fps':fps,'credits':n,'errs':errs})
      await ctx.close()
    await b.close()
  print(json.dumps(out,indent=1,ensure_ascii=False))
asyncio.run(main())
