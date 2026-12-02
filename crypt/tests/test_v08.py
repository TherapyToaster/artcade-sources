"""v0.8 on-brand enemy roster: no goat, new types, AI checks, packed-room perf, viewports.
Usage: python3 tests/test_v08.py [URL] -> writes tests/test_v08_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from pathlib import Path
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str)[:700]))
async def page(b,w=1280,h=720,touch=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.wait_for_timeout(700);return ctx,pg
SETUP="""(hero,seed)=>{CR.startRun(hero,seed);const r=CR.GS.run;r.ents.length=0;r.ebul=[];r.shots=[];r.room.cleared=true;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;return true}"""
async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(600)
        ev=pg.evaluate
        v=await ev("CR.VERSION");ok('v8_version',(str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)

        goat=await ev("""()=>{
          const keys=Object.keys(CR.ENEMIES||{});
          const goats=keys.filter(k=>k==='goat'||(CR.ENEMIES[k]&&String(CR.ENEMIES[k].name||'').toUpperCase().includes('SCAPE GOAT')));
          const packs=[];
          const used=new Set();
          let spawnedGoat=0;
          for(let s=1;s<=24;s++)for(const f of[1,2,3,4]){
            const F=CR.genFloor(s,f,CR.itemPool(),used);
            for(const r of F.rooms)for(const sp of (r.spawns||[]))if(sp.t==='goat')spawnedGoat++;
          }
          const wave=String(CR.v7SpawnWave);
          const budgetHas=false;
          return {keys,goats,spawnedGoat,waveHasGoat:wave.includes("'goat'")||wave.includes('"goat"'),hasFn:typeof CR.v7SpawnWave==='function',deathLine:(CR.DEATH_LINES||[]).includes('IM ALWAYS THE SCAPE GOAT.'),relic:CR.ITEMS.goathorn&&CR.ITEMS.goathorn.name,relicD:CR.ITEMS.goathorn&&CR.ITEMS.goathorn.d}
        }""")
        ok('v8_no_goat_enemy', goat.get('goats')==[] and goat.get('spawnedGoat')==0 and not goat.get('waveHasGoat'), goat)

        ids=await ev("""()=>{
          const need=CR.V8_NEW, H=CR.HD||2, S=CR.SPR, E=CR.ENEMIES;
          const missing=need.filter(k=>!E[k]);
          const spr=need.map(k=>{
            const ok=S['e_'+k+'_0']||S['e_'+k+'_00']||(k==='crumbswarm'&&S['e_crumbfly_0']);
            return {k,ok:!!ok,hd:ok&&ok.k===H};
          });
          const rage=!!S.e_ragetoaster_0 && S.e_ragetoaster_0.k===H && !!E.ragetoaster && !E.goat;
          const spring=CR.ITEMS.goathorn && CR.ITEMS.goathorn.name==='POP-UP SPRING' && !/SCAPE GOAT HORN/.test(CR.ITEMS.goathorn.name);
          const floors={};
          for(const k of need.concat(['ragetoaster']))floors[k]=E[k]&&E[k].fl;
          return {missing,spr,rage,spring,floors,allSpr:spr.every(s=>s.ok&&s.hd)}
        }""")
        ok('v8_new_enemies_defined', not ids['missing'] and ids['allSpr'] and ids['rage'] and ids['spring'], ids)

        spawn=await ev("""()=>{
          CR.SAVE.relics=CR.SAVE.relics||[];
          const got={}; for(const k of CR.V8_NEW.concat(['ragetoaster']))got[k]=0;
          let n=0;
          for(let s=1;s<=80;s++){
            const used=new Set();
            for(const f of[1,2,3,4]){
              const F=CR.genFloor(s,f,CR.itemPool(),used);n++;
              for(const r of F.rooms)for(const sp of (r.spawns||[]))if(got[sp.t]!=null)got[sp.t]++;
            }
          }
          return {got,n,all:Object.values(got).every(v=>v>=1)}
        }""")
        ok('v8_new_enemies_in_pools', spawn.get('all'), spawn)

        # each new enemy (plus ragetoaster) spawns, takes damage, dies with no render error
        combat=await ev("""()=>{
          (%s)('toasty',101);
          const r=CR.GS.run,P=r.P,out={};
          const list=CR.V8_NEW.concat(['ragetoaster']);
          for(const k of list){
            r.ents.length=0;r.ebul=[];r.shots=[];P.x=120;P.y=80;P.god=true;
            const e=CR.spawnEnemy(k,160,80);
            const ents=r.ents.filter(x=>!x.dead);
            const target=ents.find(x=>x.t===k || (k==='crumbswarm'&&x.t==='crumbfly'))||ents[0];
            const spawned=!!target;
            let hp0=target&&target.hp, hp1=null, died=false, err=null;
            try{
              if(target){CR.damageEnemy(target, Math.max(1,(target.hp||1)*0.4));hp1=target.hp;CR.killEnemy(target);died=!!target.dead}
              CR.step(8);
              err=CR.renderErr;
            }catch(ex){err=String(ex)}
            out[k]={spawned,hp0,hp1,hurt:hp1!=null&&hp1<hp0,died,err,n:ents.length,t:target&&target.t};
          }
          return {out, ok:list.every(k=>out[k].spawned&&out[k].hurt&&out[k].died&&!out[k].err)}
        }"""%SETUP)
        ok('v8_spawn_damage_die', combat.get('ok'), combat)

        # AI-specific
        ai=await ev("""()=>{
          const res={};
          // BURNT END splits
          (%s)('toasty',201);
          let r=CR.GS.run; r.P.x=80;r.P.y=80;
          let e=CR.spawnEnemy('burntend',140,80); e.hp=1;
          CR.killEnemy(e); CR.step(4);
          const bits=r.ents.filter(x=>!x.dead&&x.t==='crumbmini');
          res.split={died:!!e.dead, n:bits.length, ok:!!e.dead && bits.length>=2};

          // BUTTER BLOB trail
          (%s)('toasty',202);
          r=CR.GS.run; r.P.x=80;r.P.y=80; r.puddles=[];
          e=CR.spawnEnemy('butterblob',100,80); e.wake=0;
          for(let i=0;i<24;i++)CR.step(1);
          const trails=(r.puddles||[]).filter(p=>p.butter||p.slide);
          res.trail={n:trails.length, tagged:e._trails||0, ok:trails.length>=1 || (e._trails||0)>=1};

          // SPAM BOT summon cap
          (%s)('toasty',203);
          r=CR.GS.run; r.P.x=80;r.P.y=80;
          e=CR.spawnEnemy('spambot',140,80); e.cd=0;
          for(let i=0;i<400;i++){e.cd=Math.min(e.cd,0);CR.step(1)}
          const nugs=r.ents.filter(x=>!x.dead&&x.t==='nugget'&&x._fromSpam===e);
          res.summon={n:nugs.length, summons:e._summons||0, ok:nugs.length<=3 && (e._summons||0)>=1};

          // STATIC SKULL RGB burst
          (%s)('toasty',204);
          r=CR.GS.run; r.P.x=80;r.P.y=80;
          e=CR.spawnEnemy('staticskull',140,80); e.cd=0; e.wake=0;
          for(let i=0;i<80;i++)CR.step(1);
          const rgb=(r.ebul||[]).filter(b=>b.col==='#ff2bd6'||b.col==='#00f0ff'||b.col==='#ffd400');
          res.static={bursts:e._rgbBurst||0, shots:rgb.length, ok:(e._rgbBurst||0)>=1 || rgb.length>=3};

          // DOOMSCROLLER telegraph
          (%s)('toasty',205);
          r=CR.GS.run; r.P.x=80;r.P.y=80;
          e=CR.spawnEnemy('doomscroll',160,80); e.cd=0; e.wake=0;
          let sawTell=false,sawFire=false;
          for(let i=0;i<180;i++){CR.step(1);if(e.st==='tell')sawTell=true;if(e.st==='fire')sawFire=true}
          res.laser={sawTell,sawFire,lasers:e._lasers||0, ok:sawTell && (sawFire || (e._lasers||0)>=1)};

          // RAGE TOASTER wall toast
          (%s)('toasty',206);
          r=CR.GS.run; r.P.x=120;r.P.y=80;
          e=CR.spawnEnemy('ragetoaster',80,80); e.wake=0; e.st='run'; e.cx=-1; e.cy=0; e.x=24; e.y=80;
          if(typeof CR.v8RageSlam==='function')CR.v8RageSlam(e);
          else { /* force a slam if hook missing */ }
          CR.step(2);
          const toast=(r.ebul||[]).some(b=>b.kind==='toast');
          res.rage={pop:e._toastPop||0, toast, ok:(e._toastPop||0)>=1 || toast};

          // RATIO WRAITH grows then pops
          (%s)('toasty',207);
          r=CR.GS.run; r.P.x=80;r.P.y=80;
          e=CR.spawnEnemy('ratiowraith',140,80); e.wake=0; e.hp=200; e.max=200;
          const r0=e.r;
          for(let i=0;i<6;i++){if(!e.dead)CR.damageEnemy(e,2,{vx:1,vy:0,ghost:false})}
          res.ratio={hits:e._hits||0, r0, r:e.r, popped:!!e._popped||!!e.dead, ok:(e._hits||0)>=2 && (e.r>r0 || e._popped)};

          // JAM JAR lob puddle
          (%s)('toasty',208);
          r=CR.GS.run; r.P.x=80;r.P.y=80;
          e=CR.spawnEnemy('jamjar',150,80); e.cd=0; e.wake=0;
          for(let i=0;i<80;i++)CR.step(1);
          const jams=(r.puddles||[]).filter(p=>p.jam);
          res.jam={lobs:e._lobs||0, puddles:jams.length, ebul:(r.ebul||[]).some(b=>b.kind==='jam'||b._jam), ok:(e._lobs||0)>=1 || jams.length>=1 || (r.ebul||[]).some(b=>b._jam)};

          return res;
        }"""%(SETUP,SETUP,SETUP,SETUP,SETUP,SETUP,SETUP,SETUP))
        ok('v8_ai_split', ai.get('split',{}).get('ok'), ai.get('split'))
        ok('v8_ai_trail', ai.get('trail',{}).get('ok'), ai.get('trail'))
        ok('v8_ai_summon_cap', ai.get('summon',{}).get('ok'), ai.get('summon'))
        ok('v8_ai_static_burst', ai.get('static',{}).get('ok'), ai.get('static'))
        ok('v8_ai_laser_telegraph', ai.get('laser',{}).get('ok'), ai.get('laser'))
        ok('v8_ai_rage_toast', ai.get('rage',{}).get('ok'), ai.get('rage'))
        ok('v8_ai_ratio', ai.get('ratio',{}).get('ok'), ai.get('ratio'))
        ok('v8_ai_jam', ai.get('jam',{}).get('ok'), ai.get('jam'))

        await ctx.close()

        # packed-room perf at 844x390
        c2,pg2=await page(b,844,390,touch=True)
        await pg2.evaluate("localStorage.clear()");await pg2.reload();await pg2.wait_for_timeout(600)
        await pg2.evaluate("""()=>{
          CR.startRun('toasty',303);const r=CR.GS.run,P=r.P,S=CR.Rsz(r.room);
          P.god=true;r.ents.length=0;r.ebul=[];r.room.cleared=true;
          CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.bossIntro=null;window.BOT&& (window.BOT.on=true);
          const kinds=CR.V8_NEW.concat(['ragetoaster','glitchling','slop','nugget']);
          const gw=S.gw||13, gh=S.gh||7;
          let i=0;
          for(let y=2;y<gh-1;y+=2)for(let x=2;x<gw-1;x+=2){
            const k=kinds[i%kinds.length];i++;
            CR.spawnEnemy(k,(x+1)*16+8,(y+1)*16+8);
          }
        }""")
        await pg2.wait_for_timeout(400)
        await pg2.evaluate("CR.perfStats(true)")
        await pg2.wait_for_timeout(3000)
        perf=await pg2.evaluate("()=>({...CR.perfStats(true), err:CR.renderErr, n:CR.GS.run.ents.filter(e=>!e.dead).length, v:CR.VERSION})")
        ok('v8_perf_packed_844x390', perf.get('fps',0)>=55 and not perf.get('err') and perf.get('n',0)>=8, perf)
        await c2.close()

        # viewports + lefty
        vp_ok=[]
        for w,h,lefty in [(844,390,0),(390,844,0),(740,360,0),(1024,600,0),(844,390,1)]:
            c3,pg3=await page(b,w,h,touch=True)
            await pg3.evaluate("localStorage.clear()")
            if lefty: await pg3.evaluate("()=>{CR.SAVE.set.lefty=1}")
            await pg3.reload();await pg3.wait_for_timeout(500)
            st=await pg3.evaluate("""()=>{
              CR.startRun('toasty',11);CR.GS.run.P.god=true;CR.GS.heroIntro=null;
              const r=CR.GS.run; r.ents.length=0; r.room.cleared=true;
              CR.spawnEnemy('burntend',140,70);CR.spawnEnemy('staticskull',160,80);CR.spawnEnemy('ragetoaster',100,90);
              return {mode:CR.GS.mode,v:CR.VERSION,lefty:CR.SAVE.set.lefty,err:CR.renderErr}
            }""")
            await pg3.evaluate("CR.step(20)")
            err=await pg3.evaluate("CR.renderErr")
            vp_ok.append({'w':w,'h':h,'lefty':lefty,'mode':st['mode'],'err':err,'v':st['v']})
            await c3.close()
        ok('v8_viewports', all(x['mode']=='play' and not x['err'] and (str(x['v']).startswith('0.8') or str(x['v']).startswith(('0.9','0.10'))) for x in vp_ok), vp_ok)
        ok('v8_no_console', not ERRS, ERRS[:8])
        await b.close()
    Pathwrite(time.time()-t0)
def Pathwrite(dt):
    out={'results':R,'errors':ERRS,'sec':round(dt,2)}
    Path('/workspace/crypt/tests/test_v08_output.json').write_text(json.dumps(out,indent=2,default=str))
    failed=[k for k,v in R.items() if not v['ok']]
    print('----',('FAIL '+','.join(failed) if failed else 'ALL PASS'), 'in', round(dt,2),'s','errs',len(ERRS))
    if failed: raise SystemExit(1)
asyncio.run(main())
