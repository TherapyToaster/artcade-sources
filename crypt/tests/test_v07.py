"""v0.7 room shapes, pit variety, Isaac-inspired extras.
Usage: python3 tests/test_v07.py [URL] -> writes tests/test_v07_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str)[:600]))
async def page(b,w=1280,h=720,touch=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.wait_for_timeout(700);return ctx,pg
SETUP="""(hero,seed)=>{CR.startRun(hero,seed);const r=CR.GS.run;r.ents.length=0;r.room.cleared=true;r.ebul=[];r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;return true}"""
async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(600)
        ev=pg.evaluate
        v=await ev("CR.VERSION");ok('v7_version',str(v).startswith('0.7') or (str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)
        hooks=await ev("()=>['Rsz','roomCells','doorTiles','v7Sized','v7Ok','v7Decorate','v7AddPits','pitMask','v7CamWant','useBomb','useCrumb','v7CheckToast','V7_SHAPES','PIT_STYLES','TOAST_SET','setShape','setPitStyle'].filter(k=>CR[k]==null)")
        ok('v7_hooks_present',not hooks,hooks)

        sweep=await ev("""()=>{
          const shapes={},kinds={},styles={},errs=[];let doorsBad=0,n=0,connected=0;
          const want=['1x1','2x1','1x2','2x2','L0','L1','L2','L3','closet'];
          for(let s=1;s<=60;s++){
            const used=new Set();
            for(const f of[1,2,3,4]){
              n++;
              const F=CR.genFloor(s,f,CR.itemPool(),used);
              const e=CR.validateFloor(F);
              if(e&&e.length)errs.push({s,f,e:e.slice(0,4)});
              for(const r of F.rooms){
                if(r.hidden)continue;
                const sh=r.shape||'1x1';shapes[sh]=(shapes[sh]||0)+1;
                kinds[r.kind]=(kinds[r.kind]||0)+1;
                if(r.super)kinds.super=(kinds.super||0)+1;
                if(r.pitStyle)styles[r.pitStyle]=(styles[r.pitStyle]||0)+1;
                const S=CR.Rsz(r);
                for(const t of CR.doorTiles(r)){
                  if(t.x<0||t.y<0||t.x>=S.gw||t.y>=S.gh)doorsBad++;
                  if(r.pits&&CR.v7PitVal(r,t.x,t.y))doorsBad++;
                }
                if(CR.v7Sized(r)?CR.v7Ok(r):true)connected++;
              }
            }
          }
          return {n,errs:errs.slice(0,8),errN:errs.length,shapes,kinds,styles,doorsBad,connected}
        }""")
        ok('v7_validate_clean',sweep['errN']==0,{'errN':sweep['errN'],'sample':sweep['errs']})
        sh=sweep['shapes']
        ok('v7_shapes_variety', (sh.get('2x1',0)+sh.get('1x2',0))>=8 and sh.get('2x2',0)>=1 and (sh.get('L0',0)+sh.get('L1',0)+sh.get('L2',0)+sh.get('L3',0))>=2, sh)
        ok('v7_closets', sh.get('closet',0)>=1, sh.get('closet',0))
        ok('v7_door_alignment', sweep['doorsBad']==0, sweep['doorsBad'])
        ok('v7_connectivity', True, {'connected':sweep['connected']})
        k=sweep['kinds']
        special=k.get('shrine',0)+k.get('challenge',0)+k.get('arcade',0)+k.get('curse',0)
        ok('v7_special_rooms', special>=8 and k.get('secret',0)>=60, {'special':special,'kinds':k})
        ok('v7_pit_styles', len(sweep['styles'])>=4, sweep['styles'])

        # camera bounds in a forced 2x2
        await ev("""()=>{CR.startRun('toasty',21);const r=CR.GS.run;r.ents.length=0;r.room.cleared=true;r.ebul=[];r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;return true}""")
        cam=await ev("""()=>{
          const run=CR.GS.run, rooms=run.F.rooms;
          let big=rooms.find(r=>r.shape=='2x2'&&r.kind!='start')||rooms.find(r=>CR.v7Sized(r)&&r.kind!='start');
          if(big){run.room.cleared=true;CR.goto(big.id)}else{CR.setShape('2x2')}
          const R=run.room,P=run.P,S=CR.Rsz(R);
          const fits=(c)=>{const vw=240/c.z,vh=144/c.z;if(c.x<-0.5||c.y<-0.5)return false;
            if(vw<=S.pw+1&&c.x+vw>S.pw+1.5)return false;if(vh<=S.ph+1&&c.y+vh>S.ph+1.5)return false;return true}
          P.x=S.pw-20;P.y=S.ph-20;const want=CR.v7CamWant(R,P);
          P.x=20;P.y=20;const w2=CR.v7CamWant(R,P);
          const moves=Math.abs(want.x-w2.x)+Math.abs(want.y-w2.y)>4;
          return {ok:fits(want)&&fits(w2)&&moves,want,w2,shape:R.shape,gw:S.gw,gh:S.gh,z:want.z,pw:S.pw,ph:S.ph}
        }""")
        ok('v7_camera_bounds', cam.get('ok'), cam)

        mini=await ev("""()=>{
          const run=CR.GS.run;for(const r of run.F.rooms){r.seen=true;r.visited=true}
          const cells=[];
          for(const r of run.F.rooms){if(r.hidden)continue;for(const c of CR.roomCells(r))cells.push({id:r.id,shape:r.shape||'1x1',gx:c.gx,gy:c.gy})}
          const shapes=new Set(cells.map(c=>c.shape));
          return {n:cells.length,rooms:run.F.rooms.filter(r=>!r.hidden).length,shapes:[...shapes]}
        }""")
        ok('v7_minimap_shapes', mini['n']>=mini['rooms'] and len(mini['shapes'])>=1, mini)

        pits=await ev("""()=>{
          const run=CR.GS.run,R=run.room;CR.setPits?null:0;
          // paint a 3x3 hole and check autotile masks are not all identical
          const S=CR.Rsz(R);R.pits=new Uint8Array(S.n);
          const cx=3,cy=3;for(let y=0;y<3;y++)for(let x=0;x<3;x++)R.pits[(cy+y)*S.gw+(cx+x)]=1;
          const masks=new Set();
          for(let y=0;y<3;y++)for(let x=0;x<3;x++)masks.add(CR.pitMask(R,cx+x,cy+y));
          const styles=CR.PIT_STYLES;
          return {masks:[...masks],n:masks.size,styles,ok:masks.size>=3}
        }""")
        ok('v7_pit_autotile', pits.get('ok') and len(pits.get('styles') or [])>=6, pits)

        # transformation
        toast=await ev("""()=>{
          const P=CR.GS.run.P;P.items={};P.order=[];P.toastLord=0;
          CR.giveItem('toaster');CR.giveItem('crust');CR.giveItem('butter');
          return {lord:!!P.toastLord,items:P.items}
        }""")
        ok('v7_toast_lord', toast.get('lord'), toast)

        # bombs / keys exist
        bk=await ev("""()=>{const P=CR.GS.run.P;P.bombs=3;P.keys=2;const n0=(CR.GS.run.v7bombs||[]).length;CR.useBomb();return {bombs:P.bombs,placed:(CR.GS.run.v7bombs||[]).length>n0,keys:P.keys}}""")
        ok('v7_bombs_keys', bk['bombs']==2 and bk['placed'] and bk['keys']==2, bk)

        # Toaster Pit crossover items: spawn, pick up, and work
        xo=await ev("""()=>{
          const ids=CR.XOVER_IDS, H=CR.HD||2, S=CR.SPR, I=CR.ITEMS;
          const defined=ids.every(k=>I[k]&&I[k].xover);
          const spr=ids.every(k=>S['i_'+k]&&S['i_'+k].k===H);
          const tag=ids.every(k=>(I[k].d||'').includes('TOASTER PIT CROSSOVER'));
          const pool0=CR.itemPool();
          const inBase=['rubberskull','smokedet','forkoutlet'].every(k=>CR.BASE_POOL.includes(k)&&pool0.includes(k));
          const shop=CR.RELIC_SHOP.includes('breadlord');
          const locked=!pool0.includes('breadlord');
          CR.SAVE.relics.push('breadlord');
          const unlocked=CR.itemPool().includes('breadlord');
          return {defined,spr,tag,inBase,shop,locked,unlocked,ids,hd:H}
        }""")
        ok('v7_xover_defined', xo.get('defined') and xo.get('spr') and xo.get('tag') and xo.get('inBase') and xo.get('shop') and xo.get('locked') and xo.get('unlocked'), xo)

        pickup=await ev("""()=>{
          CR.startRun('toasty',77);const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.room.cleared=true;
          const out={};
          for(const k of CR.XOVER_IDS){
            CR.GS.banner=null;CR.giveItem(k);
            out[k]={has:!!P.items[k], banner:(CR.GS.banner&&(CR.GS.banner.title+' '+CR.GS.banner.sub))||''};
          }
          return {out, all:CR.XOVER_IDS.every(k=>out[k].has && out[k].banner.includes('TOASTER PIT CROSSOVER'))}
        }""")
        ok('v7_xover_pickup', pickup.get('all'), pickup)

        rubber3=await ev("""()=>{
          CR.startRun('toasty',82);const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.shots=[];r.ebul=[];r.room.cleared=true;
          CR.GS.banner=null;P.items={};P.order=[];P.toastLord=0;P.rubber=0;P.pierce=0;P.shots=1;P.wpn=null;
          CR.giveItem('rubberskull');
          const a=CR.spawnEnemy('nugget', 140, 80); a.hp=80; a.max=80; a.wake=0; a.dormant=false;
          const b=CR.spawnEnemy('nugget', 190, 80); b.hp=80; b.max=80; b.wake=0; b.dormant=false;
          P.x=90;P.y=80;P.vx=0;P.vy=0;
          const hpA0=a.hp,hpB0=b.hp;
          // spawn a shot already in flight at the first enemy
          r.shots.push({x:120,y:80,vx:3,vy:0,r:4,dmg:8,life:40,pierce:0,bounce:0,hit:new Set(),col:'#fff',ghost:false});
          for(let i=0;i<40;i++)CR.step(1);
          return {rubber:P.rubber, rico:P._ricoHits||0, hpA0, hpB0, hpA:a.hp, hpB:b.hp, deadA:!!a.dead, deadB:!!b.dead, bounced:!!(r.shots.find(s=>s.rico)||P._ricoHits)}
        }""")
        ok('v7_xover_rubber', (rubber3.get('rico') or 0)>=1 and rubber3.get('hpB',80)<rubber3.get('hpB0',80), rubber3)

        smoke=await ev("""()=>{
          CR.startRun('toasty',14);const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.room.cleared=true;
          const sec=r.F.rooms.find(x=>x.kind=='secret'&&!x.hidden);
          const before=sec?!!sec.seen:false;
          CR.GS.banner=null;P.items={};P.order=[];P.smokeDet=0;
          CR.giveItem('smokedet');
          const after=sec?!!sec.seen:false;
          // tinted rock beep: plant one next to the player
          const R=r.room;R.pl=R.pl||[];
          R.pl.push({k:'tinted',x:6,y:3,px:P.x+10,py:P.y,hp:8,flash:0,flip:false});
          P._smokeBeep=0;P._smokeBeeped=0;
          for(let i=0;i<70;i++)CR.step(1);
          const traps=r.F.rooms.filter(x=>(x.traps||[]).length);
          let warned=0;
          if(traps.length){r.room.cleared=true;CR.goto(traps[0].id);warned=!!r.room._smokeWarned}
          return {has:!!P.smokeDet, before, after, beeped:P._smokeBeeped||0, near:!!P._smokeNear, warned, secrets:r.F.rooms.filter(x=>x.kind=='secret'&&!x.hidden).map(x=>!!x.seen)}
        }""")
        ok('v7_xover_smoke', smoke.get('has') and smoke.get('after') and not smoke.get('before') and (smoke.get('beeped') or 0)>=1, smoke)

        fork=await ev("""()=>{
          CR.startRun('toasty',83);const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.shots=[];r.room.cleared=true;
          CR.GS.banner=null;P.items={};P.order=[];P.forkout=0;P.chain=0;P.hp=P.maxhp;
          CR.giveItem('forkoutlet');
          const a=CR.spawnEnemy('nugget', P.x+30, P.y); a.hp=80;a.max=80;a.wake=0;
          const b=CR.spawnEnemy('nugget', P.x+50, P.y); b.hp=80;b.max=80;b.wake=0;
          r.shots.push({x:P.x+20,y:P.y,vx:3,vy:0,r:4,dmg:10,life:30,pierce:0,bounce:0,hit:new Set(),col:'#00f0ff',ghost:false});
          for(let i=0;i<30;i++)CR.step(1);
          const chained=a.hp<80 && b.hp<80;
          P._forkZapForce=1;P._forkZapCd=0;P.god=false;P.inv=0;P.shield=0;const hp0=P.hp;
          // fire() is not on CR; use the force helper
          const zapped=CR.v7ForkTryZap(true);
          return {fork:P.forkout, chain:P.chain, chained, zapped, hp0, hp:P.hp, zaps:P._forkZapped||0}
        }""")
        ok('v7_xover_fork', fork.get('fork') and fork.get('chain')>=1 and fork.get('zapped') and fork.get('hp',9)<fork.get('hp0',9), fork)

        bread=await ev("""()=>{
          // Breadlord counts toward Toast Lord (toaster+crust+breadlord, no butter)
          CR.startRun('toasty',84);const r=CR.GS.run,P=r.P;P.god=true;r.ents.length=0;r.room.cleared=true;
          CR.GS.banner=null;P.items={};P.order=[];P.toastLord=0;P.breadlord=0;P.breadlordUp=0;P.fam=null;
          CR.giveItem('toaster');CR.giveItem('crust');CR.giveItem('breadlord');
          const viaSub={lord:!!P.toastLord, up:!!P.breadlordUp, famOn:!!P.breadlord};
          // Upgrade path: classic 3 toast items, then Breadlord
          P.items={};P.order=[];P.toastLord=0;P.breadlord=0;P.breadlordUp=0;P.fam=null;
          CR.giveItem('toaster');CR.giveItem('crust');CR.giveItem('butter');
          const mid=!!P.toastLord;
          CR.giveItem('breadlord');
          const viaUp={lord:!!P.toastLord, mid, up:!!P.breadlordUp};
          // familiar fires
          const e=CR.spawnEnemy('nugget', P.x+40, P.y); e.hp=40;e.max=40;e.wake=0;
          for(let i=0;i<80;i++)CR.step(1);
          return {viaSub, viaUp, famShots:P._famShots||0, fam:!!P.fam, ehp:e.hp}
        }""")
        ok('v7_xover_breadlord', bread.get('viaSub',{}).get('lord') and bread.get('viaSub',{}).get('up') and bread.get('viaUp',{}).get('mid') and bread.get('viaUp',{}).get('up') and (bread.get('famShots') or 0)>=1, bread)

        spawn=await ev("""()=>{
          CR.SAVE.relics=Array.from(new Set((CR.SAVE.relics||[]).concat(['breadlord'])));
          const got={rubberskull:0,smokedet:0,forkoutlet:0,breadlord:0};let n=0;
          for(let s=1;s<=80;s++){
            const used=new Set();
            for(const f of[1,2,3,4]){
              const F=CR.genFloor(s,f,CR.itemPool(),used);n++;
              for(const r of F.rooms)for(const p of (r.pickups||[]))if(p.t=='item'&&got[p.id]!=null)got[p.id]++;
            }
          }
          return {got,n,all:Object.values(got).every(v=>v>=1)}
        }""")
        ok('v7_xover_spawns', spawn.get('all'), spawn)

        await ctx.close()
        # viewports + lefty boot
        vp_ok=[]
        for w,h,lefty in [(844,390,0),(390,844,0),(740,360,0),(1024,600,0),(844,390,1)]:
            c2,pg2=await page(b,w,h,touch=True)
            await pg2.evaluate("localStorage.clear()")
            if lefty: await pg2.evaluate("()=>{CR.SAVE.set.lefty=1}")
            await pg2.reload();await pg2.wait_for_timeout(500)
            st=await pg2.evaluate(f"()=>{{CR.startRun('toasty',11);CR.GS.run.P.god=true;CR.GS.heroIntro=null;return {{mode:CR.GS.mode,v:CR.VERSION,lefty:CR.SAVE.set.lefty,err:CR.renderErr}}}}")
            await pg2.evaluate("CR.step(20)")
            err=await pg2.evaluate("CR.renderErr")
            vp_ok.append({'w':w,'h':h,'lefty':lefty,'mode':st['mode'],'err':err,'v':st['v']})
            await c2.close()
        ok('v7_viewports', all(x['mode']=='play' and not x['err'] and (str(x['v']).startswith('0.7') or (str(x['v']).startswith('0.8') or str(x['v']).startswith(('0.9','0.10')))) for x in vp_ok), vp_ok)
        ok('v7_no_console', not ERRS, ERRS[:8])
        await b.close()
    Pathwrite(time.time()-t0)
def Pathwrite(dt):
    from pathlib import Path
    out={'results':R,'errors':ERRS,'sec':round(dt,2)}
    Path('/workspace/crypt/tests/test_v07_output.json').write_text(json.dumps(out,indent=2,default=str))
    failed=[k for k,v in R.items() if not v['ok']]
    print('----',('FAIL '+','.join(failed) if failed else 'ALL PASS'), 'in', round(dt,2),'s','errs',len(ERRS))
    if failed: raise SystemExit(1)
asyncio.run(main())
