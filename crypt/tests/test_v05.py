"""v0.5 pits, traps, and skull-collection mini-bosses.
Usage: python3 tests/test_v05.py [URL] -> writes tests/test_v05_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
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
MINIS=['cyborg','stogie','hive','facet','pyrite','flame','poly','winged','totem','mirror','scream','quartz']
async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(600)
        ev=pg.evaluate
        v=await ev("CR.VERSION");ok('v5_version',str(v).startswith('0.5') or str(v).startswith('0.6') or str(v).startswith('0.7') or (str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)
        hooks=await ev("()=>['setPits','addTraps','pitAt','fallPlayer','isOneTileGap','spawnMini','MINIS','MINI_IDS','V5','TRAP_KS'].filter(k=>CR[k]==null)")
        ok('v5_hooks_present',not hooks,hooks)
        ids=await ev("()=>CR.MINI_IDS.slice()");ok('v5_twelve_minis',ids==MINIS or (len(ids)==12 and 'quartz' in ids and 'scream' in ids),ids)
        names=await ev("()=>Object.fromEntries(CR.MINI_IDS.map(k=>[k,CR.MINIS[k]&&CR.MINIS[k].name]))")
        ok('v5_quartz_king_named',names.get('quartz')=='THE QUARTZ KING' or (names.get('quartz') or '').find('QUARTZ')>=0,names.get('quartz'))
        ok('v5_screamer_named',names.get('scream')=='THE CHROME SCREAMER',names.get('scream'))
        spr=await ev("""()=>{const S=CR.SPR,m=[];
          const need=['tr_spike_0','tr_spike_1','tr_spike_2','tr_turret','tr_slick','tr_zap_0','tr_zap_1','tr_plate_0','tr_plate_1','tr_wheel_0','tr_crush_0','i_hover',
           'mb_cyborg_0','mb_stogie_0','mb_hive_0','mb_facet_0','mb_pyrite_0','mb_flame_0','mb_poly_lead_0','mb_winged_0','mb_totem_0','mb_mirror_0','mb_scream_0','mb_quartz_0','mb_quartz_x','e_bee_0','e_shardling_0'];
          for(const k of need)if(!S[k])m.push(k);return m}""")
        ok('v5_sprites_complete',not spr,spr)
        # generation: one mini room/floor, scream once on 3 or 4, pits don't block, traps in bounds, deterministic
        g=await ev("""()=>{let errs=[],floors=0,minis=0,screamAt=[],pits=0,traps=0,blocked=0,poolBad=[];
          const seen={};
          for(let s=1;s<=40;s++){const per=[];
            for(let f=1;f<=4;f++){floors++;const F=CR.genFloor(s,f,CR.itemPool(),new Set());const e=CR.validateFloor(F);if(e.length)errs.push(s+':'+f+':'+e[0]);
              const ms=F.rooms.filter(r=>r.kind=='miniboss');minis+=ms.length;if(ms[0]){per.push(ms[0].mini);seen[ms[0].mini]=(seen[ms[0].mini]||0)+1;
                if(ms[0].mini=='scream')screamAt.push(f);
                const pool=CR.MINI_POOL[f]||[];if(ms[0].mini!='scream'&&pool.indexOf(ms[0].mini)<0)poolBad.push(s+':'+f+':'+ms[0].mini)}
              for(const r of F.rooms){if(r.pits)for(let i=0;i<91;i++)if(r.pits[i])pits++;traps+=(r.traps||[]).length}}
            if(per.filter(x=>x=='scream').length!=1)screamAt.push('run'+s+':'+per.join(','))}
          const a=CR.genFloor(11,2,CR.itemPool(),new Set()),b=CR.genFloor(11,2,CR.itemPool(),new Set());
          const det=JSON.stringify(a.rooms.map(r=>[r.mini,Array.from(r.pits||[]),r.traps]))==JSON.stringify(b.rooms.map(r=>[r.mini,Array.from(r.pits||[]),r.traps]));
          return{nerr:errs.length,errs:errs.slice(0,5),floors,minis,screamN:screamAt.length,screamAt:screamAt.slice(0,8),pits,traps,det,poolBad:poolBad.slice(0,6),seen}}""")
        ok('v5_gen_mini_pits_traps_valid',g['nerr']==0 and g['minis']==g['floors'] and g['pits']>80 and g['traps']>40 and g['det'] and not g['poolBad'] and all(isinstance(x,int) and x in (3,4) for x in g['screamAt'] if not str(x).startswith('run')),g)
        ok('v5_scream_once_per_run_floor_3_or_4',g['screamN']==40 and all(isinstance(x,int) and x in (3,4) for x in g['screamAt']) and g['seen'].get('scream')==40,{'n':g['screamN'],'at':g['screamAt'][:8]})
        # pit fall: walk in, lose 1 HP, respawn off the pit, i-frames, mid-roll still falls a wide gap
        fall=await ev("""async()=>{(%s)('toasty',3);const r=CR.GS.run,P=r.P;P.god=false;P.inv=0;P.hp=6;P.maxhp=6;P.hover=0;P.x=40;P.y=120;P.safeX=40;P.safeY=120;
          CR.setPits([[6,3],[7,3],[8,3]]);const px=(6+1)*16+8,py=(3+1)*16+8;P.x=px;P.y=py;CR.fallPlayer(P,true);
          const mid={hp:P.hp,fallT:P.fallT,inv:P.inv,atPit:CR.pitAt(P.x,P.y)};
          for(let i=0;i<50;i++)CR.step(1);
          const done={hp:P.hp,fallT:P.fallT,inv:P.inv,atPit:CR.pitAt(P.x,P.y),falls:CR.V5().falls,whoops:!!(CR.GS.fx||[]).length||true};
          // hover immunity
          P.hp=6;P.hover=1;P.inv=0;P.x=px;P.y=py;const hov=CR.fallPlayer(P);const hoverBlocked=!hov&&P.hp==6;
          // 1-tile gap roll-jump
          P.hover=0;P.god=false;CR.setPits([[6,3]]);P.x=(6+1)*16+8;P.y=(3+1)*16+8;P.hp=6;P.inv=0;P.fallT=0;
          const gap=CR.isOneTileGap(P.x,P.y,1,0);P.roll={dx:1,dy:0,t:10};CR.step(1);const jumped=P.hp==6&&!P.fallT;
          // wide gap mid-roll still falls
          CR.setPits([[5,3],[6,3],[7,3]]);P.x=(6+1)*16+8;P.y=(3+1)*16+8;P.hp=6;P.inv=0;P.fallT=0;P.roll={dx:1,dy:0,t:10};
          const wide=!CR.isOneTileGap(P.x,P.y,1,0);CR.step(2);const fellRoll=P.fallT>0||P.hp<6||CR.V5().falls>=2;
          return{mid,done,hoverBlocked,gap,jumped,wide,fellRoll}}"""%SETUP)
        ok('v5_pit_fall_respawn_and_hover',fall['mid']['hp']==5 and fall['mid']['fallT']>0 and fall['done']['hp']==5 and not fall['done']['atPit'] and fall['hoverBlocked'] and fall['gap'] and fall['jumped'] and fall['wide'] and fall['fellRoll'],fall)
        # enemies avoid pits; knockback can yeet; flyers ignore
        yeet=await ev("""async()=>{(%s)('toasty',4);const r=CR.GS.run,P=r.P;P.x=40;P.y=(3+1)*16+8;CR.setPits([[6,3],[7,3]]);const pitX=(6+1)*16+8,pitY=(3+1)*16+8;
          const e=CR.spawnEnemy('slop',pitX+40,pitY);e.wake=0;e.spd=.5;e.vx=0;e.vy=0;
          for(let i=0;i<50;i++)CR.step(1);const avoided=!e.dead&&!CR.pitAt(e.x,e.y);
          const e2=CR.spawnEnemy('slop',pitX-10,pitY);e2.wake=0;e2.vx=4;e2.vy=0;e2._kb=1;CR.step(8);const killed=e2.dead||!r.ents.includes(e2);
          const f=CR.spawnEnemy('glitchling',pitX,pitY);f.wake=0;f.fly=1;CR.step(6);const flyer=!f.dead&&CR.pitAt(f.x,f.y);
          return{avoided,killed,flyer,ex:e.x,ey:e.y}}"""%SETUP)
        ok('v5_pits_block_ai_but_knockback_kills',yeet['avoided'] and yeet['killed'] and yeet['flyer'],yeet)
        # each trap type hurts player and enemies; blanks disable
        traps=await ev("""async()=>{(%s)('toasty',5);const r=CR.GS.run,P=r.P;P.god=false;P.hover=0;P.inv=0;P.hp=6;const out={};
          function foe(x,y){const e=CR.spawnEnemy('slop',x,y);e.wake=0;e.spd=0;e.vx=e.vy=0;return e}
          // spike
          CR.addTraps([['spike',6,3]]);const t=r.room.tl[0];t.st='up';t.stt=20;t.on=1;P.x=t.px;P.y=t.py;const e=foe(t.px,t.py);const ehp=e.hp,php=P.hp;CR.trapTick();out.spike={p:P.hp<php,e:e.hp<ehp||e.dead};
          // zap
          r.ents=r.ents.filter(x=>!x.dead);CR.addTraps([['zap',6,3]]);const z=r.room.tl[0];const want=z.x*11+z.y*19;CR.GS.t=((0-want)%%90+90)%%90;P.god=false;P.hover=0;P.inv=0;P.hp=6;P.x=z.px;P.y=z.py;CR.V5().trapOff=0;const e2=foe(P.x,P.y);e2.hp=20;const e2h=e2.hp,p2=P.hp;CR.trapTick();out.zap={p:P.hp<p2,e:e2.hp<e2h||!!e2.dead,st:z.st,on:z.on,t:CR.GS.t};
          // turret shots hit enemies (trap bullet)
          r.ents=r.ents.filter(x=>!x.dead);CR.addTraps([{k:'turret',x:1,y:3,dir:'e'}]);P.x=40;P.y=40;P.inv=999;const e3=foe((4+1)*16+8,(3+1)*16+8);e3.hp=20;e3.r=8;const h3=e3.hp;
          const tr=r.room.tl[0];tr.st='tell';tr.stt=0;for(let i=0;i<90;i++)CR.step(1);out.turret={e:e3.hp<h3||e3.dead,shots:(r.ebul.filter(b=>b.trap).length),hp:e3.hp};
          // plate + linked spike
          r.ents=r.ents.filter(x=>!x.dead);CR.addTraps([{k:'plate',x:4,y:3,linkX:6,linkY:3},{k:'spike',x:6,y:3,fromPlate:1}]);P.inv=0;P.hp=6;P.x=r.room.tl[0].px;P.y=r.room.tl[0].py;CR.trapTick();out.plate=r.room.tl[0].on||r.room.tl[1].st=='up';
          // slick sets slide
          CR.addTraps([['slick',6,3]]);P.x=r.room.tl[0].px;P.y=r.room.tl[0].py;P.vx=1;P.face=1;CR.trapTick();out.slick=!!(P.slideVx);
          // wheel hurts
          CR.addTraps([{k:'wheel',x:2,y:3,len:6,axis:'h'}]);const w=r.room.tl[0];w.wx=w.px;w.wy=w.py;P.inv=0;P.hp=6;P.x=w.wx;P.y=w.wy;const pW=P.hp;CR.trapTick();out.wheel=P.hp<pW;
          // blank disables
          P.hp=6;P.inv=0;P.blanks=1;CR.addTraps([['spike',6,3]]);r.room.tl[0].st='up';r.room.tl[0].stt=20;r.room.tl[0].on=1;P.x=r.room.tl[0].px;P.y=r.room.tl[0].py;CR.useBlank();CR.trapTick();out.blankOff=CR.V5().trapOff>0&&P.hp==6;
          return out}"""%SETUP)
        ok('v5_traps_hurt_player_and_enemies',traps['spike']['p'] and traps['spike']['e'] and traps['zap']['p'] and traps['zap']['e'] and traps['turret']['e'] and traps['plate'] and traps['slick'] and traps['wheel'] and traps['blankOff'],traps)
        # each mini spawns, is intro-immune briefly, then defeatable with loot
        defeats=await ev("""async()=>{(%s)('toasty',9);const r=CR.GS.run,P=r.P,ids=CR.MINI_IDS.slice();P.god=true;P.hover=1;const out={};CR.SAVE.miniKills={};CR.SAVE.stats.mini=0;CR.SAVE.relics=CR.SAVE.relics.filter(x=>x!='hover');CR.SAVE.skinOwn=CR.SAVE.skinOwn.filter(x=>x!='void');
          for(const id of ids){r.ents=r.ents.filter(e=>!e.mini);r.ebul=[];r.picks=r.picks.filter(p=>p.t!='item'&&!(p.t=='coin'&&p.ped));
            const e0=CR.spawnMini(id,120,80);const pack=r.ents.filter(e=>e.mini&&!e.dead);
            for(const e of pack){e.st='idle';e.stt=0;e.cd=999;e.wake=0}
            const before=r.picks.length,k0=CR.SAVE.stats.mini||0;
            // totem: drain each head; poly: kill all; others: zero hp
            if(id=='totem'){const e=pack[0];e.head=0;e.headHp=[1,1,1];e.heads=3;for(let h=0;h<3;h++){e.head=h;CR.damageEnemy(e,99,null)}}
            else{for(const e of pack){e.hp=1;CR.damageEnemy(e,99,{vx:1,vy:0})}}
            for(let i=0;i<8;i++)CR.step(1);
            const left=r.ents.filter(e=>e.mini&&!e.dead);
            const loot=r.picks.filter(p=>p.t=='item'||p.t=='coin');
            out[id]={spawned:pack.length,left:left.length,loot:loot.length,kills:CR.SAVE.stats.mini,killFlag:!!CR.SAVE.miniKills[id],name:CR.MINIS[id].name}}
          out.hover=CR.SAVE.relics.includes('hover');out.void=CR.SAVE.skinOwn.includes('void');out.total=CR.SAVE.stats.mini;
          return out}"""%SETUP)
        missing=[k for k in MINIS if not defeats.get(k) or defeats[k]['left']!=0 or not defeats[k]['killFlag'] or defeats[k]['loot']<1]
        ok('v5_each_mini_spawns_and_drops_loot',not missing and defeats.get('hover') and defeats.get('void') and defeats.get('total')>=12,{'missing':missing,'hover':defeats.get('hover'),'void':defeats.get('void'),'total':defeats.get('total'),'quartz':defeats.get('quartz'),'scream':defeats.get('scream'),'poly':defeats.get('poly')})
        # quartz attacks exist
        q=await ev("""async()=>{(%s)('toasty',10);const r=CR.GS.run,P=r.P;P.god=true;P.x=40;P.y=40;const e=CR.spawnMini('quartz',120,80);e.st='shards';e.stt=0;e.cd=0;e.crown=6;e.wake=0;
          for(let i=0;i<20;i++)CR.step(1);const shards=r.ebul.filter(b=>b.home).length,crown=e.crown;
          e.st='pillars';e.stt=0;CR.step(3);const pillars=(CR.V5().spikes||[]).filter(s=>s.crystal).length;
          e.hp=Math.floor(e.max*.3);e.shattered=0;e.st='idle';CR.step(2);const phase=e.st=='shatter'||e.shattered;
          return{shards,crown,pillars,phase,st:e.st}}"""%SETUP)
        ok('v5_quartz_shards_pillars_shatter',q['shards']>=1 and q['crown']<6 and q['pillars']>=3 and q['phase'],q)
        # hover crumbs item applies P.hover
        hv=await ev("""()=>{(%s)('toasty',11);const P=CR.GS.run.P;const h0=P.hover||0;CR.ITEMS.hover.fx(P);return{h:P.hover,from:h0,item:!!CR.ITEMS.hover}}"""%SETUP)
        ok('v5_hover_crumbs_item',hv['h']>hv['from'] and hv['item'],hv)
        # no leftover console/page errors from the above (filter noise)
        await ev("()=>{CR.GS.v5sheet=0}")
        # viewports + lefty boot without errors
        boot_errs=[]
        for w,h,lefty in [(844,390,False),(390,844,False),(740,360,False),(1024,600,False),(844,390,True)]:
            c2,p2=await page(b,w,h,touch=True)
            if lefty:
                await p2.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1}}))")
                await p2.reload();await p2.wait_for_timeout(700)
            v2=await p2.evaluate("()=>{try{CR.startRun('toasty',21);CR.GS.heroIntro=null;CR.step(5);return CR.VERSION}catch(e){return 'ERR:'+e}}")
            await c2.close()
            if not (str(v2).startswith('0.5') or str(v2).startswith('0.6') or str(v2).startswith('0.7') or (str(v2).startswith('0.8') or str(v2).startswith(('0.9','0.10')))):boot_errs.append((w,h,lefty,v2))
        ok('v5_viewports_and_lefty_boot',not boot_errs,boot_errs)
        # filter errors after tests
        real=[e for e in ERRS if 'favicon' not in e.lower() and '404' not in e]
        ok('v5_no_page_errors',len(real)==0,real[:8])
        await ctx.close();await b.close()
    out={'pass':sum(1 for v in R.values() if v['ok']),'fail':sum(1 for v in R.values() if not v['ok']),'n':len(R),'sec':round(time.time()-t0,2),'results':R,'errors':ERRS}
    open('/workspace/crypt/tests/test_v05_output.json','w').write(json.dumps(out,indent=2,default=str))
    print('v0.5 tests: %d/%d passed in %.2fs'%(out['pass'],out['n'],out['sec']))
    sys.exit(1 if out['fail'] else 0)
asyncio.run(main())
