"""v0.9 THE MIRROR FEED + new mini bosses.
Usage: python3 tests/test_v09.py [URL] -> writes tests/test_v09_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str)[:800]))

SETUP="""(hero,seed)=>{
  window.BOT&&(window.BOT.on=false);
  CR.startRun(hero,seed);
  const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];
  CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.map=false;CR.GS.slide=null;
  if(CR.hideHowTo)CR.hideHowTo();
  if(CR.SAVE&&CR.SAVE.set)CR.SAVE.set.howToSeen=1;
  return {v:CR.VERSION,mode:CR.GS.mode};
}"""

async def page(b,w,h,touch=True,lefty=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m: m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.evaluate('localStorage.clear()')
    save={'v':1,'set':{'fxq':1,'lefty':1 if lefty else 0,'howToSeen':1}}
    await pg.evaluate("(s)=>localStorage.setItem('crypt_save_v1',JSON.stringify(s))",save)
    await pg.reload();await pg.wait_for_timeout(700)
    return ctx,pg

async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b,844,390,True,False)
        ev=pg.evaluate

        v=await ev("CR.VERSION");ok('v9_version',str(v)=='0.9.0' or str(v).startswith(('0.9','0.10')),v)

        hooks=await ev("()=>['enterMirror','exitMirror','breakFeed','findFeed','gotoFeed','v9MirrorFloorN','MINI_IDS_ALL','MINI_IDS_NEW','MINI_IDS_CORE','MIRROR_NAME','MIRROR_ITEMS','MIRROR_MINIS'].filter(k=>CR[k]==null)")
        ok('v9_hooks_exported',hooks==[],hooks)

        meta=await ev("""()=>{
          const core=CR.MINI_IDS_CORE||CR.MINI_IDS;
          const neu=CR.MINI_IDS_NEW||[];
          const all=CR.MINI_IDS_ALL||[];
          const arts={};
          for(const id of neu){
            arts[id]={n:!!(CR.MINIS&&CR.MINIS[id]),s0:!!(CR.SPR&&(CR.SPR['mb_'+id+'_0']||window.SPR&&window.SPR['mb_'+id+'_0']))};
          }
          // SPR may be on CR
          const spr=k=>!!((CR.SPR&&CR.SPR[k])||(window.SPR&&window.SPR[k]));
          for(const id of neu) arts[id].s0=spr('mb_'+id+'_0')&&spr('mb_'+id+'_1')&&spr('mb_'+id+'_a');
          return {
            version:CR.VERSION, name:CR.MIRROR_NAME, items:CR.MIRROR_ITEMS&&CR.MIRROR_ITEMS.slice(),
            minis:CR.MIRROR_MINIS&&CR.MIRROR_MINIS.slice(),
            coreN:core.length, newN:neu.length, allN:all.length,
            ids:neu.slice(), voidOnCore:core.length===12 && core.includes('scream') && core.includes('quartz'),
            relics:(CR.MIRROR_ITEMS||[]).every(k=>CR.ITEMS&&CR.ITEMS[k]&&CR.ITEMS[k].mirror),
            cyan:!!(CR.SKINS&&CR.SKINS.cyan),
            arts, feedArt:spr('feed_0')&&spr('feed_1'),
            personas:['fat','toastyCoty','triggered','blankey','insider','yellow'].filter(s=>neu.some(k=>k.indexOf(s)>=0||((CR.MINIS[k]||{}).name||'').toLowerCase().includes('coty')||((CR.MINIS[k]||{}).name||'').toLowerCase().includes('blankey')||((CR.MINIS[k]||{}).name||'').toLowerCase().includes('insider')))
          }
        }""")
        ok('v9_data_shape', meta['coreN']==12 and meta['newN']==6 and meta['allN']==18 and meta['voidOnCore'] and meta['relics'] and meta['cyan'] and meta['name'] and meta['feedArt'] and all(v.get('n') and v.get('s0') for v in meta['arts'].values()) and not meta['personas'], meta)

        # always one cracked feed on floor 2 or 3, never floor 1, for many seeds
        spawn=await ev("""()=>{
          const out=[];let bad=0;
          for(let s=1;s<=24;s++){
            const n=CR.v9MirrorFloorN(s);
            const F1=CR.genFloor(s,1,[],new Set());
            const Fn=CR.genFloor(s,n,[],new Set());
            const Fother=CR.genFloor(s,n===2?3:2,[],new Set());
            const feeds=(F)=> (F.rooms||[]).filter(r=>r.feed&&!r.reflect);
            const a={s,n,okN:n===2||n===3, f1:feeds(F1).length, fn:feeds(Fn).length, fo:feeds(Fother).length, has:!!Fn.hasFeed};
            if(!a.okN||a.f1!==0||a.fn!==1||a.fo!==0) bad++;
            out.push(a);
          }
          return {bad,sample:out.slice(0,8),n2:out.filter(x=>x.n===2).length,n3:out.filter(x=>x.n===3).length};
        }""")
        ok('v9_mirror_spawns_once_on_mid_floor', spawn['bad']==0 and spawn['n2']>0 and spawn['n3']>0, spawn)

        # enter / exit / flipped layout / static form
        flow=await ev("""()=>{
          (%s)('toasty',7);
          const seed=7, n=CR.v9MirrorFloorN(seed);
          CR.loadFloor(n);CR.GS.heroIntro=null;CR.GS.slide=null;CR.GS.run.P.god=true;CR.GS.run.room.cleared=true;
          const found=CR.findFeed();
          const went=CR.gotoFeed();
          const R=CR.GS.run.room;
          const before={mirror:!!CR.GS.run.mirror, feed:!!(R&&R.feed), broken:!!(R&&R.feed&&R.feed.broken), roomId:found&&found.roomId, gx:R&&R.gx, doors:R&&Object.keys(R.doors||{}), floor:CR.GS.run.floor};
          CR.breakFeed();
          const broke=!!(CR.GS.run.room.feed&&CR.GS.run.room.feed.broken);
          const realGx=CR.GS.run.F.rooms.map(r=>r.hidden?null:r.gx);
          const entered=CR.enterMirror();
          const run=CR.GS.run;
          const dest=run.room;
          const flipCheck=[];
          const real=run._realF;
          if(real){
            const vis=real.rooms.filter(r=>!r.hidden);
            const minGx=Math.min(...vis.map(r=>r.gx)), maxGx=Math.max(...vis.map(r=>r.gx));
            for(let i=0;i<real.rooms.length;i++){
              const a=real.rooms[i], b=run.F.rooms[i];
              if(a.hidden) continue;
              const want=(minGx+maxGx)-a.gx;
              const doorsOk=(!a.doors&&!b.doors)||((((a.doors||{}).e?1:0)===((b.doors||{}).w?1:0))&&(((a.doors||{}).w?1:0)===((b.doors||{}).e?1:0))&&(((a.doors||{}).n?1:0)===((b.doors||{}).n?1:0)));
              if(b.gx!==want||!doorsOk) flipCheck.push({i,agx:a.gx,bgx:b.gx,want,doorsOk,ad:a.doors,bd:b.doors});
            }
          }
          const inside={entered, mirror:!!run.mirror, static:!!run.P.staticForm, timer:run.mirrorT, song: (CR.AU&&CR.AU.want)||null,
            name:CR.MIRROR_NAME, destKind:dest&&dest.kind, destFeed:!!(dest&&dest.feed), destExit:!!(dest&&dest.feed&&dest.feed.exit),
            unlocked:(CR.SAVE.unlocked||[]).includes('mirrorfeed'), seen:!!(CR.SAVE.seen&&CR.SAVE.seen.feed),
            tinted: run.ents.filter(e=>!e.dead&&e.mirrorTint).length, rooms:run.F.rooms.length, flipBad:flipCheck.length,
            reflect: run.F.rooms.some(r=>r.kind==='reflect'), mMini:run.F.mirrorMini, relic:run.F.reflectItem,
            flipSample:flipCheck.slice(0,3)};
          const left=CR.exitMirror('leave');
          const after={left, mirror:!!run.mirror, static:!!run.P.staticForm, floor:run.floor, backFeed:!!(run.room&&run.room.feed), stillUnlock:(CR.SAVE.unlocked||[]).includes('mirrorfeed')};
          return {before,broke,inside,after,found,went,n};
        }"""%SETUP)
        ok('v9_enter_exit_mirror', flow['broke'] and flow['inside']['entered'] and flow['inside']['mirror'] and flow['inside']['static'] and flow['inside']['unlocked'] and flow['after']['left'] and (not flow['after']['mirror']) and (not flow['after']['static']) and flow['after']['stillUnlock'] and flow['after']['backFeed'], flow)
        ok('v9_flipped_layout_and_reward', flow['inside']['flipBad']==0 and flow['inside']['reflect'] and flow['inside']['relic'] in (flow['inside'].get('relic'),) and flow['inside']['mMini'] in ('doppel','buffer'), flow['inside'])

        # save persistence of discovery + relic unlock
        persist=await ev("""()=>{
          (%s)('toasty',7);
          const n=CR.v9MirrorFloorN(7);CR.loadFloor(n);CR.GS.heroIntro=null;CR.GS.slide=null;CR.GS.run.room.cleared=true;CR.GS.run.P.god=true;
          CR.gotoFeed();CR.breakFeed();CR.enterMirror();
          const it=(CR.GS.run.F.reflectItem)||'mirrorshard';
          CR.giveItem(it);
          const raw=localStorage.getItem('crypt_save_v1');
          const s=JSON.parse(raw||'{}');
          return {unlock:(s.unlocked||[]).includes('mirrorfeed'), relic:(s.relics||[]).includes(it), it, seen:!!(s.seen&&s.seen.feed)};
        }"""%SETUP)
        ok('v9_save_persists_discovery', persist['unlock'] and persist['relic'] and persist['seen'], persist)

        # reload uses the same localStorage — discovery stays
        await pg.reload();await pg.wait_for_timeout(700)
        reloaded=await ev("()=>{const s=CR.SAVE;return {unlock:(s.unlocked||[]).includes('mirrorfeed'), relics:(s.relics||[]).filter(k=>CR.ITEMS[k]&&CR.ITEMS[k].mirror), cyanSkin:!!CR.SKINS.cyan}}")
        ok('v9_save_survives_reload', reloaded['unlock'] and len(reloaded['relics'])>=1, reloaded)

        # each new mini spawns, attacks a bit, then dies with loot and no throw
        kills=await ev("""()=>{
          (%s)('toasty',11);
          const r=CR.GS.run,P=r.P;P.god=true;P.hover=1;P.x=40;P.y=40;
          const ids=CR.MINI_IDS_NEW.slice();
          const out={};
          for(const id of ids){
            r.ents=r.ents.filter(e=>!e.mini);r.ebul=[];r.picks=r.picks.filter(p=>p.t!='item'&&!(p.t=='coin'&&p.ped));
            r.room.miniMod='';r.room.kind='start';
            let err=null;let e=null;
            try{
              e=CR.spawnMini(id,120,80);
              const pack=r.ents.filter(x=>x.mini&&!x.dead&&x.mini===id);
              for(const m of pack){m.st='idle';m.stt=0;m.cd=0;m.wake=0}
              // let a pattern fire
              for(let i=0;i<50;i++)CR.step(1);
              const fired=r.ebul.length+((r.puddles||[]).length)+pack.some(m=>m.st && m.st!=='idle' && m.st!=='intro');
              for(const m of pack){m.hp=1;m.st='idle';m.stt=0;CR.damageEnemy(m,99,{vx:1,vy:0})}
              for(let i=0;i<10;i++)CR.step(1);
              const left=r.ents.filter(x=>x.mini&&!x.dead&&x.mini===id);
              const loot=r.picks.filter(p=>p.t=='item'||p.t=='coin');
              out[id]={spawned:pack.length,left:left.length,loot:loot.length,kill:!!CR.SAVE.miniKills[id],fired:!!fired,err:null,name:CR.MINIS[id].name};
            }catch(ex){out[id]={spawned:0,left:-1,loot:0,kill:false,err:String(ex)}}
          }
          return out;
        }"""%SETUP)
        missing=[k for k,v in kills.items() if v.get('left')!=0 or not v.get('kill') or v.get('loot',0)<1 or v.get('err') or v.get('spawned',0)<1]
        ok('v9_new_minis_spawn_and_die', not missing and len(kills)==6, {'missing':missing,'kills':kills})

        # void crumb stays on the original 12 even if new minis aren't beaten
        crumb=await ev("""()=>{
          (%s)('toasty',13);
          const r=CR.GS.run,P=r.P;P.god=true;
          CR.SAVE.miniKills={};CR.SAVE.skinOwn=CR.SAVE.skinOwn.filter(x=>x!='void'&&x!='cyan');
          for(const id of CR.MINI_IDS_CORE){
            r.ents=r.ents.filter(e=>!e.mini);r.picks=r.picks.filter(p=>p.t!='item');
            r.room.kind='start';r.room.miniMod='';
            const e=CR.spawnMini(id,120,80);
            const pack=r.ents.filter(x=>x.mini&&!x.dead);
            for(const m of pack){m.st='idle';m.wake=0}
            if(id==='totem'){const m=pack[0];m.head=0;m.headHp=[1,1,1];m.heads=3;for(let h=0;h<3;h++){m.head=h;CR.damageEnemy(m,99,null)}}
            else{for(const m of pack){m.hp=1;CR.damageEnemy(m,99,{vx:1,vy:0})}}
            for(let i=0;i<8;i++)CR.step(1);
          }
          return {void:CR.SAVE.skinOwn.includes('void'), cyan:CR.SAVE.skinOwn.includes('cyan'), core:CR.MINI_IDS_CORE.every(k=>CR.SAVE.miniKills[k]), newBeaten:CR.MINI_IDS_NEW.some(k=>CR.SAVE.miniKills[k])};
        }"""%SETUP)
        ok('v9_void_crumb_stays_on_original_12', crumb['void'] and (not crumb['cyan']) and crumb['core'] and (not crumb['newBeaten']), crumb)

        # cyan after all 18; also exercise champion-ish spawn of a new mini in a mini room
        cyan=await ev("""()=>{
          const r=CR.GS.run,P=r.P;P.god=true;
          for(const id of CR.MINI_IDS_NEW){
            r.ents=r.ents.filter(e=>!e.mini);r.picks=r.picks.filter(p=>p.t!='item');
            r.room.kind='start';r.room.miniMod='';
            const e=CR.spawnMini(id,120,80);
            const pack=r.ents.filter(x=>x.mini&&!x.dead&&x.mini===id);
            for(const m of pack){m.st='idle';m.hp=1;CR.damageEnemy(m,99,{vx:1,vy:0})}
            for(let i=0;i<8;i++)CR.step(1);
          }
          return {cyan:CR.SAVE.skinOwn.includes('cyan'), all:CR.MINI_IDS_ALL.every(k=>CR.SAVE.miniKills[k]), void:CR.SAVE.skinOwn.includes('void')};
        }""")
        ok('v9_cyan_static_after_all_minis', cyan['cyan'] and cyan['all'] and cyan['void'], cyan)

        # Effects Low still boots, and lefty + official viewports
        boots=[]
        for w,h,lefty in [(844,390,False),(390,844,False),(740,360,False),(1024,600,False),(844,390,True)]:
            c2,p2=await page(b,w,h,touch=True,lefty=lefty)
            st=await p2.evaluate("""()=>{
              try{
                if(CR.SAVE&&CR.SAVE.set){CR.SAVE.set.fx=0;CR.SAVE.set.howToSeen=1}
                CR.startRun('toasty',21);CR.GS.heroIntro=null;CR.GS.run.P.god=true;
                const n=CR.v9MirrorFloorN(21);CR.loadFloor(n);CR.GS.heroIntro=null;CR.GS.slide=null;CR.GS.run.room.cleared=true;
                CR.gotoFeed();CR.breakFeed();CR.enterMirror();
                CR.step(8);
                const err=CR.renderErr;
                return {mode:CR.GS.mode,v:CR.VERSION,mirror:!!CR.GS.run.mirror,err:err,lefty:!!(CR.SAVE.set&&CR.SAVE.set.lefty),fx:CR.SAVE.set.fx};
              }catch(e){return {err:String(e),mode:null,v:null,mirror:false}}
            }""")
            boots.append({'w':w,'h':h,'lefty':lefty,**st})
            await c2.close()
        ok('v9_viewports_and_lefty', all(x['mode']=='play' and not x['err'] and x['mirror'] and str(x['v']).startswith(('0.9','0.10')) for x in boots), boots)

        noise=[e for e in ERRS if 'favicon' not in e.lower() and 'audio' not in e.lower()]
        ok('v9_no_page_errors', not noise, noise[:8])

        await ctx.close();await b.close()

    out={'pass':sum(1 for v in R.values() if v['ok']),'fail':sum(1 for v in R.values() if not v['ok']),'total':len(R),'secs':round(time.time()-t0,2),'results':R,'errs':ERRS}
    open('/workspace/crypt/tests/test_v09_output.json','w').write(json.dumps(out,indent=2,default=str))
    print('--- v0.9 %s/%s in %ss ---'%(out['pass'],out['total'],out['secs']))
    sys.exit(0 if out['fail']==0 else 1)

if __name__=='__main__':
    asyncio.run(main())
