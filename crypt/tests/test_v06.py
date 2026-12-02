"""v0.6 skull NFT wall art + atmosphere (smoke, juice, effects toggle).
Usage: python3 tests/test_v06.py [URL] -> writes tests/test_v06_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str)[:480]))
async def page(b,w=1280,h=720,touch=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.wait_for_timeout(700);return ctx,pg
SETUP="""(hero,seed)=>{CR.startRun(hero,seed);const r=CR.GS.run;r.ents.length=0;r.room.cleared=true;r.ebul=[];r.P.x=40;r.P.y=120;CR.GS.banner=null;CR.GS.heroIntro=null;CR.setTerrain([]);CR.addProps([]);if(CR.setPits)CR.setPits([]);if(CR.addTraps)CR.addTraps([]);return true}"""
async def wait_nft(ev,ms=2500):
    t0=time.time()
    while time.time()-t0<ms/1000:
        r=await ev("()=>({r:!!CR.NFT_READY,e:!!CR.NFT_ERR,w:CR.NFT_IMG&&CR.NFT_IMG.naturalWidth})")
        if r['r'] or r['e']:return r
        await asyncio.sleep(.1)
    return await ev("()=>({r:!!CR.NFT_READY,e:!!CR.NFT_ERR,w:CR.NFT_IMG&&CR.NFT_IMG.naturalWidth})")
async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(600)
        ev=pg.evaluate
        v=await ev("CR.VERSION");ok('v6_version',str(v).startswith('0.6') or str(v).startswith('0.7') or (str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)
        fxq0=await ev("()=>({fxq:CR.SAVE.set.fxq,hi:CR.fxHi()})")
        hooks=await ev("()=>['setArt','v6PlaceArt','artHitsDoor','v6Smoke','fxHi','v6Cap','v6ForceLow','drawWallArt','NFT_PIECES','doorRect'].filter(k=>CR[k]==null)")
        ok('v6_hooks_present',not hooks,hooks)
        nft=await wait_nft(ev)
        n=await ev("()=>CR.NFT_PIECES.length")
        ids=await ev("()=>{const s=new Set(CR.NFT_PIECES.map(p=>p.id));return {n:CR.NFT_PIECES.length,uniq:s.size,cell:CR.NFT_CELL,w:CR.NFT_ATLAS.w,h:CR.NFT_ATLAS.h}}")
        ok('v6_assets_load',nft['r'] and not nft['e'] and nft['w']==384 and 30<=ids['n']<=50 and ids['uniq']==ids['n'] and ids['cell']==48,{'nft':nft,'ids':ids})
        # generation: several art per floor, seeded, never overlapping doors
        g=await ev("""()=>{let hits=[],zero=0,floors=0,arts=0,rooms=0,det=true,kinds={};
          for(let s=1;s<=24;s++)for(let f=1;f<=4;f++){floors++;const F=CR.genFloor(s,f,CR.itemPool(),new Set());
            const F2=CR.genFloor(s,f,CR.itemPool(),new Set());
            const sig=r=>JSON.stringify((r.art||[]).map(a=>[a.id,a.x,a.y,a.w,a.h,a.frame,a.tilt]));
            if(F.rooms.map(sig).join('|')!=F2.rooms.map(sig).join('|'))det=false;
            let n=0;for(const r of F.rooms){if(r.hidden)continue;rooms++;const list=r.art||[];n+=list.length;arts+=list.length;
              if(!list.length && r.kind!='boss')zero++;
              const doors=Object.assign({},r.doors,r.secretDoors||{});
              for(const a of list){const h=CR.artHitsDoor(a,doors);if(h)hits.push(r.kind+':'+r.id+':'+h+':'+a.x+','+a.y);
                kinds[a.id]=(kinds[a.id]||0)+1}}
          }
          const uniq=Object.keys(kinds).length;
          return {floors,rooms,arts,avg:+(arts/Math.max(1,rooms)).toFixed(2),zero,hits:hits.slice(0,8),nhit:hits.length,det,uniq}}""")
        ok('v6_art_seeded_no_door_overlap',g['nhit']==0 and g['det'] and g['arts']>g['rooms'] and g['avg']>=2 and g['uniq']>=12,g)
        # wall art renders (no throw, hook draws, setArt works)
        rend=await ev("""()=>{(%s)('toasty',21);CR.setArt([['portrait',24,3,20,16,'n','wood'],['red',170,3,18,16,'n','gold'],['neon',4,40,12,20,'w','chrome']]);
          const r=CR.GS.run.room,doors=Object.assign({},r.doors,r.secretDoors||{});
          const hits=(r.art||[]).map(a=>CR.artHitsDoor(a,doors)).filter(Boolean);
          CR.GS.mode='play';try{CR.render()}catch(e){return {err:String(e),hits}}
          return {n:(r.art||[]).length,hits,renderErr:CR.renderErr||null,ids:r.art.map(a=>a.id)}}"""%SETUP)
        ok('v6_wall_art_renders',rend['n']>=3 and not rend['hits'] and not rend['renderErr'],rend)
        # hub gallery
        hub=await ev("""()=>{CR.enterHub();const r=CR.GS.hub&&CR.GS.hub.room;try{CR.render()}catch(e){return {err:String(e)}}
          return {n:r&&(r.art||[]).length,gallery:r&&(r.art||[]).filter(a=>a.gallery).length,renderErr:CR.renderErr||null}}""")
        ok('v6_hub_gallery',hub.get('n',0)>=3 and not hub.get('err') and not hub.get('renderErr'),hub)
        # smoke / particle caps hold on High and Low
        caps=await ev("""()=>{(%s)('toasty',7);CR.setFxq(1);CR.GS.fx=[];
          for(let i=0;i<200;i++)CR.v6Smoke(80,80,{n:1,life:80,col:'#888'});
          const hi={smoke:CR.v6Count(['smoke','fog','ember','mote']),cap:CR.v6Cap('smoke'),fx:CR.GS.fx.length,hi:CR.fxHi()};
          CR.explode(120,80,28,8,'barrel');const after={fx:CR.GS.fx.length,cap:CR.v6Cap('fx')};
          CR.setFxq(0);CR.GS.fx=[];
          for(let i=0;i<200;i++)CR.v6Smoke(80,80,{n:1,life:80,col:'#888'});
          const lo={smoke:CR.v6Count(['smoke','fog','ember','mote']),cap:CR.v6Cap('smoke'),fx:CR.GS.fx.length,hi:CR.fxHi()};
          return {hi,after,lo}}"""%SETUP)
        ok('v6_smoke_particle_caps',caps['hi']['smoke']<=caps['hi']['cap'] and caps['lo']['smoke']<=caps['lo']['cap'] and caps['lo']['cap']<caps['hi']['cap'] and caps['after']['fx']<=220 and caps['hi']['hi'] and not caps['lo']['hi'],caps)
        # effects toggle High/Low (and default high)
        tog=await ev("""()=>{CR.setFxq(1);const a=CR.fxHi()&&CR.v6Cap('smoke')>40;CR.setFxq(0);const b=!CR.fxHi()&&CR.v6Cap('smoke')<=20;CR.setFxq(1);const c=CR.fxHi();
          return {a,b,c}}""")
        ok('v6_effects_toggle',fxq0['fxq']==1 and fxq0['hi'] and tog['a'] and tog['b'] and tog['c'],{'default':fxq0,'tog':tog})
        # auto-low helper exists (don't trigger accidentally)
        auto=await ev("""()=>{CR._noAutoFx=1;CR.setFxq(1);CR.v6ForceLow();const lo=!CR.fxHi()&&CR.SAVE.set.fxq===0;CR.v6ForceHigh();const hi=CR.fxHi();return {lo,hi}}""")
        ok('v6_effects_auto_low_helper',auto['lo'] and auto['hi'],auto)
        # viewports + lefty, no console errors
        boot_errs=[]
        for w,h,lefty in [(844,390,False),(390,844,False),(740,360,False),(1024,600,False),(844,390,True)]:
            c2,p2=await page(b,w,h,touch=True)
            if lefty:
                await p2.evaluate("()=>{const s=JSON.parse(localStorage.getItem('crypt_save_v1')||'{\"v\":1}');s.v=1;s.set=Object.assign(s.set||{},{lefty:1});localStorage.setItem('crypt_save_v1',JSON.stringify(s))}")
                await p2.reload();await p2.wait_for_timeout(700)
            v2=await p2.evaluate("""()=>{try{CR.startRun('toasty',21);CR.GS.heroIntro=null;CR.GS.banner=null;CR.step(8);CR.render();
              const r=CR.GS.run.room;return {v:CR.VERSION,art:(r.art||[]).length,err:CR.renderErr||null,lefty:!!CR.SAVE.set.lefty,ready:!!CR.NFT_READY}}catch(e){return {err:String(e)}}}""")
            await c2.close()
            if not (str(v2.get('v','')).startswith('0.6') or str(v2.get('v','')).startswith('0.7') or (str(v2.get('v','')).startswith('0.8') or str(v2.get('v','')).startswith(('0.9','0.10')))) or v2.get('err') or (v2.get('art',0)<1 and not lefty):
                boot_errs.append((w,h,lefty,v2))
            elif lefty and not v2.get('lefty'):
                boot_errs.append((w,h,lefty,v2))
        ok('v6_viewports_and_lefty_boot',not boot_errs,boot_errs)
        real=[e for e in ERRS if 'favicon' not in e.lower() and '404' not in e]
        ok('v6_no_page_errors',len(real)==0,real[:8])
        await ctx.close();await b.close()
    out={'pass':sum(1 for v in R.values() if v['ok']),'fail':sum(1 for v in R.values() if not v['ok']),'n':len(R),'sec':round(time.time()-t0,2),'results':R,'errors':ERRS}
    open('/workspace/crypt/tests/test_v06_output.json','w').write(json.dumps(out,indent=2,default=str))
    print('v0.6 tests: {pass}/{n} passed in {sec}s ({fail} failed)'.format(**out))
    if out['fail']:sys.exit(1)
asyncio.run(main())
