"""v0.4 "Bro-Force" feature tests: destructible terrain, keg chain reactions, cage rescue + bro swap, Fuse Bun + Heavy Loaf, panic,
hero specials (keys + touch), checkpoint flag, hero intro freeze-frame, SPECIAL button layout, bot soft-lock runs, perf.
Usage: python3 tests/test_v04.py [URL] -> writes tests/test_v04_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
R={};ERRS=[]
def ok(name,cond,info=None):R[name]={'ok':bool(cond),'info':info};print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info)[:420]))
def overlaps(rects):
  ks=[k for k in rects if rects[k]];ov=[]
  for i in range(len(ks)):
    for j in range(i+1,len(ks)):
      a,c=rects[ks[i]],rects[ks[j]]
      if not(a[2]<=c[0] or c[2]<=a[0] or a[3]<=c[1] or c[3]<=a[1]):ov.append(ks[i]+'/'+ks[j])
  return ov
async def page(b,w=1280,h=720,touch=False):
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1);pg=await ctx.new_page()
  pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)));pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
  await pg.goto(URL);await pg.wait_for_timeout(600);return ctx,pg
# a quiet empty test room: start run, clear enemies, player parked bottom-left
SETUP="""(hero,seed)=>{CR.startRun(hero,seed);const r=CR.GS.run;r.ents.length=0;r.room.cleared=true;r.ebul=[];r.P.x=40;r.P.y=120;CR.GS.banner=null;CR.setTerrain([]);CR.addProps([]);return true}"""
async def main():
  t0=time.time()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
    ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(500)
    v=await pg.evaluate("CR.VERSION");ok('v4_version',str(v).startswith('0.4') or str(v).startswith('0.5') or str(v).startswith('0.6') or str(v).startswith('0.7') or (str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)
    # generation: terrain / kegs / cages / flag on every floor, and every floor still validates (doors, spawns, pickups reachable with all terrain intact)
    g=await pg.evaluate("""()=>{let errs=[],terr=0,rooms=0,kegs=0,cageFloors=0,floors=0,flags=0,outer=0,doorBlk=0;for(let s=1;s<=60;s++)for(let f=1;f<=4;f++){floors++;const F=CR.genFloor(s,f,CR.itemPool(),new Set());const e=CR.validateFloor(F);if(e.length)errs.push(s+':'+f+':'+e[0]);
      let cg=0;for(const r of F.rooms){const t=r.terrain||[];terr+=t.length;if(t.length)rooms++;kegs+=(r.props||[]).filter(p=>p.k=='bkeg'||p.k=='batt').length;cg+=(r.props||[]).filter(p=>p.k=='cage').length;
       if(r.kind=='start'&&r.flag)flags++;for(const c of t){if(c.x<0||c.y<0||c.x>12||c.y>6)outer++;for(const d in r.doors){const D={n:[6,0],s:[6,6],w:[0,3],e:[12,3]}[d];if(Math.abs(D[0]-c.x)+Math.abs(D[1]-c.y)<3)doorBlk++}}
       if(r.kind!='normal'&&t.length)outer+=1000}if(cg)cageFloors++}
      const a=CR.genFloor(9,2,CR.itemPool(),new Set()),b=CR.genFloor(9,2,CR.itemPool(),new Set());const det=JSON.stringify(a.rooms.map(r=>[r.terrain,r.props]))==JSON.stringify(b.rooms.map(r=>[r.terrain,r.props]));
      return{errs:errs.slice(0,4),nerr:errs.length,terr,rooms,kegs,cageFloors,floors,flags,outer,doorBlk,det}}""")
    ok('v4_gen_terrain_kegs_cages_valid',g['nerr']==0 and g['terr']>800 and g['rooms']>300 and g['kegs']>200 and g['cageFloors']==g['floors'] and g['flags']==g['floors'] and g['outer']==0 and g['doorBlk']==0 and g['det'],g)
    # sprites
    sp=await pg.evaluate("()=>{const S=CR.SPR,m=[];for(const k of['e_bomber_0','e_bomber_1','e_bomber_2','e_heavy_0','e_heavy_1','e_heavy_2','p_bkeg','p_batt','p_cage','p_cage_b','flag_pole','flag_0','flagd_0','v4_toast','v4_nade','v4_jet','v4_life'])if(!S[k])m.push(k);return m}")
    ok('v4_sprites_complete',not sp,sp)
    # destructible terrain: explosions chew through tile by tile, heavy shots break blocks, light shots only chip; outer walls + doors never break
    t=await pg.evaluate("""async()=>{(%s)('toasty',3);const r=CR.GS.run,R=r.room;CR.setTerrain([[5,3],[6,3],[7,3],[8,3],[9,3],[3,1,'rubble']]);const i=k=>3*13+k;
      const solidBefore=CR.bulletSolid((6+1)*16+8,(3+1)*16+8);const fx0=CR.GS.fx.filter(f=>f.k=='shard').length;
      CR.explode((6+1)*16+8,(3+1)*16+8,20,14,'bomb');const after1=[5,6,7,8,9].map(k=>R.th[i(k)]>0);const shards=CR.GS.fx.filter(f=>f.k=='shard').length-fx0;
      const solidAfter=CR.bulletSolid((6+1)*16+8,(3+1)*16+8);const sg=R.sgrid[i(6)];
      // light shot chips, doesn't break in one hit; heavy (golden) breaks faster
      const hp0=R.th[i(8)];r.shots.push({x:(7+1)*16+8,y:(3+1)*16+8,vx:3,vy:0,r:2.5,dmg:3,life:40,pierce:0,bounce:0,hit:new Set(),col:'#fff'});CR.step(8);const chip=hp0-R.th[i(8)];
      r.shots.push({x:(7+1)*16+8,y:(3+1)*16+8,vx:3,vy:0,r:4.5,dmg:6,life:40,pierce:0,bounce:0,hit:new Set(),col:'#fff',golden:true});CR.step(8);const heavy=(hp0-chip)-R.th[i(8)];
      for(let k=0;k<4;k++)CR.explode(8,72,60,40,'bomb');for(let k=0;k<4;k++)CR.explode(120,8,60,40,'bomb');
      const outer=[[0,4],[7,0],[14,4],[7,8],[0,0],[3,0]].every(([x,y])=>CR.GS.run.room.grid&&(x==0||y==0||x==14||y==8));
      const wallsSolid=[[0,2],[3,0],[14,6],[10,8]].every(([x,y])=>solidAt(x,y,true));CR.GS.run.room.cleared=false;const doorsShut=[[7,0],[0,4]].every(([x,y])=>solidAt(x,y,true));CR.GS.run.room.cleared=true;
      return{solidBefore,after1,shards,solidAfter,sg,chip:+chip.toFixed(2),heavy:+heavy.toFixed(2),wallsSolid,doorsShut,broken:CR.V4().terrBroken}}"""%SETUP)
    ok('v4_terrain_destruction',t['solidBefore'] and t['after1'][1]==False and t['after1'][4]==True and t['shards']>=8 and not t['solidAfter'] and t['sg']==0 and 0<t['chip']<3 and t['heavy']>t['chip']*1.8 and t['wallsSolid'] and t['doorsShut'],t)
    # kegs: chain reaction with a stagger, scorch, big shake, damages enemies and the player
    k=await pg.evaluate("""async()=>{(%s)('toasty',4);const r=CR.GS.run;r.P.god=false;r.P.inv=0;const pl=CR.addProps([['bkeg',3,3],['batt',5,3],['bkeg',7,3],['barrel',9,3]]);
      const e=CR.spawnEnemy('slop',(10+1)*16+8,(3+1)*16+8);e.wake=0;e.spd=0;const ehp=e.hp;r.P.x=(2+1)*16+8;r.P.y=(4+1)*16+8;const hp0=r.P.hp;
      const bg=r.room.bg.getContext('2d').getImageData(((7+1)*16+8)*CR.HD,((3+1)*16+10)*CR.HD,1,1).data[0];
      CR.hitProp(pl[0],99,{});const deadAt=[];let maxShake=0;for(let f=0;f<60;f++){CR.step(1);maxShake=Math.max(maxShake,CR.GS.shake);pl.forEach((p,i)=>{if(p.dead&&deadAt[i]==null)deadAt[i]=f})}
      const bg2=r.room.bg.getContext('2d').getImageData(((7+1)*16+8)*CR.HD,((3+1)*16+10)*CR.HD,1,1).data[0];
      return{deadAt,maxShake:+maxShake.toFixed(1),enemyHurt:!!(e.hp<ehp||e.dead||!r.ents.includes(e)),playerHurt:r.P.hp<hp0,scorched:bg2<bg,chain:CR.V4().chain}}"""%SETUP)
    da=k['deadAt']
    ok('v4_keg_chain_reaction',len(da)==4 and all(x is not None for x in da) and da[1]>da[0] and da[3]>da[1] and k['maxShake']>=9 and k['enemyHurt'] and k['playerHurt'] and k['scorched'] and k['chain']>=4,k)
    # lit keg: shooting it to half lights a fuse; nearby enemies panic and run away from it
    pn=await pg.evaluate("""async()=>{(%s)('toasty',5);const r=CR.GS.run;const pl=CR.addProps([['bkeg',6,3]]);const p=pl[0];CR.hitProp(p,3.5,{});const lit=p.fuse>0;p.fuse=999;
      const e=CR.spawnEnemy('replyguy',(6+1)*16+8+22,(3+1)*16+8);e.wake=0;const d0=Math.hypot(e.x-p.px,e.y-p.py);CR.step(40);const d1=Math.hypot(e.x-p.px,e.y-p.py);
      const f=CR.spawnEnemy('glitchling',40,40);f.wake=0;f.burn={t:300,dps:.01};f.hp=999;CR.step(20);p.fuse=0;return{lit,d0,d1,panicked:e.panicked|0,burnPanic:f.panicked|0}}"""%SETUP)
    ok('v4_panic_near_lit_keg_and_on_fire',pn['lit'] and pn['d1']>pn['d0']+10 and pn['panicked']>0 and pn['burnPanic']>0,pn)
    # cage rescue: enemy bullets don't break it; player damage does -> +1 life, swap hero queued, SKULL RESCUED banner
    c=await pg.evaluate("""async()=>{(%s)('toasty',6);const r=CR.GS.run;const pl=CR.addProps([['cage',6,3]]);const cg=pl[0];const hero=cg.hero;CR.hitProp(cg,99);const enemySafe=!cg.dead;
      CR.hitProp(cg,99,{});return{hero,enemySafe,dead:cg.dead,lives:r.P.lives,swapTo:r.P.swapTo,banner:CR.GS.banner&&CR.GS.banner.title,freed:CR.V4().fx.length,rescues:CR.SAVE.stats.rescues}}"""%SETUP)
    ok('v4_cage_rescue_extra_life',c['enemySafe'] and c['dead'] and c['lives']==1 and c['swapTo']==c['hero'] and c['hero']!='toasty' and c['banner']=='SKULL RESCUED!' and c['freed']==1,c)
    # bro swap: next death respawns as the rescued Skull, keeps items/gold/perks; out of lives -> real death
    s=await pg.evaluate("""async()=>{(%s)('toasty',7);const r=CR.GS.run;const P=r.P;CR.giveItem('spork');CR.giveItem('lightbar');P.gold=33;P.lives=1;P.swapTo='glitch';CR.pickPerk;const dmg0=P.dmg;
      P.inv=0;P.hp=1;CR.hurtPlayer(1);const N=CR.GS.run.P;const res={over:r.over,hero:N.hero,items:N.order.slice(),gold:N.gold,hp:N.hp,max:N.maxhp,lives:N.lives,intro:!!CR.GS.heroIntro,pierce:N.pierce};
      CR.step(80);N.inv=0;N.hp=1;CR.hurtPlayer(1);res.overAfter=r.over;
      (%s)('butter',8);const r2=CR.GS.run;CR.SAVE.set.broswap=0;r2.P.lives=1;r2.P.swapTo='glitch';r2.P.inv=0;r2.P.hp=1;CR.hurtPlayer(1);res.noSwapHero=CR.GS.run.P.hero;res.noSwapOver=r2.over;CR.SAVE.set.broswap=1;return res}"""%(SETUP,SETUP))
    ok('v4_bro_swap_respawn_keeps_items',not s['over'] and s['hero']=='glitch' and 'spork' in s['items'] and 'lightbar' in s['items'] and 'rgb' in s['items'] and 'toaster' not in s['items'] and s['gold']==33 and s['hp']==s['max'] and s['lives']==0 and s['intro'] and s['pierce']>=1 and s['overAfter'] and s['noSwapHero']=='butter' and not s['noSwapOver'],s)
    # Fuse Bun: lights on sight, sprints at you, explodes (hurts you); killing a lit one still pops it; an unlit kill doesn't
    bm=await pg.evaluate("""async()=>{(%s)('toasty',9);const r=CR.GS.run,P=r.P;P.god=false;P.inv=0;P.x=60;P.y=72;const hp0=P.hp;CR.GS.hitstop=0;const e=CR.spawnEnemy('bomber',170,72);e.wake=0;CR.step(6);const lit=e.fuse>0;const d0=Math.hypot(e.x-P.x,e.y-P.y);
      let boomAt=null;for(let f=0;f<200;f++){CR.step(1);if(e.dead){boomAt=f;break}}const hurt=P.hp<hp0;
      const e2=CR.spawnEnemy('bomber',200,40);e2.wake=0;e2.fuse=60;const b0=CR.V4().bomberBooms||0;CR.killEnemy(e2);const litKill=(CR.V4().bomberBooms||0)-b0;
      const e3=CR.spawnEnemy('bomber',200,120);e3.wake=0;e3.fuse=0;CR.killEnemy(e3);const unlitKill=(CR.V4().bomberBooms||0)-b0-litKill;return{lit,d0,boomAt,hurt,litKill,unlitKill}}"""%SETUP)
    ok('v4_fuse_bun_bomber',bm['lit'] and bm['boomAt'] is not None and bm['boomAt']<120 and bm['hurt'] and bm['litKill']==1 and bm['unlitKill']==0,bm)
    # Heavy Loaf: spins up (laser sight), sweeps a heavy crumb stream that chews terrain
    hv=await pg.evaluate("""async()=>{(%s)('toasty',10);const r=CR.GS.run,P=r.P;P.god=true;P.x=110;P.y=30;CR.setTerrain([[2,3],[2,2],[2,4]]);const R=r.room;CR.GS.hitstop=0;const e=CR.spawnEnemy('heavy',200,72);e.wake=0;e.cd=0;
      let spun=0,heavyB=0;for(let f=0;f<160;f++){CR.step(1);if(e.spin>0)spun++;heavyB=Math.max(heavyB,r.ebul.filter(b=>b.heavy).length)}r.ebul=[];for(let k=0;k<4;k++){const b=CR.ebullet(120,72+(k&1)*4,-2.1,0,{});b.heavy=1}CR.step(60);const th=[R.th[3*13+2],R.th[2*13+2],R.th[4*13+2]];return{spun,heavyB,th,hp:e.max}}"""%SETUP)
    ok('v4_heavy_loaf',hv['spun']>=20 and hv['heavyB']>=3 and min(hv['th'])<12 and hv['hp']>=34,hv)
    # specials: each hero's special via keyboard (R, C) with a cooldown
    sr={}
    for hero,key in (('toasty','r'),('butter','c'),('glitch','r'),('pyrite','c')):
      await pg.evaluate(f"""()=>{{(%s)('{hero}',20);const r=CR.GS.run,P=r.P;P.god=true;P.x=60;P.y=72;P.aim=[1,0];for(const [x,y] of [[150,72],[165,60],[160,90]]){{const e=CR.spawnEnemy('glitchling',x,y);e.wake=0;e.hp=e.max=6;e.cd=9999;e.spd=0}}window.__k0=r.kills;window.__x0=P.x;window.__g0=P.gold}}"""%SETUP)
      await pg.keyboard.press(key);await pg.wait_for_timeout(60)
      a=await pg.evaluate("()=>{const r=CR.GS.run,P=r.P;return{cd:P.specCd,slide:!!(P.roll&&P.roll.slide),strikes:CR.V4().strikes.length,nades:CR.V4().nades.length,moved:P.x-window.__x0}}")
      await pg.evaluate("CR.step(110)")
      bb=await pg.evaluate("()=>{const r=CR.GS.run,P=r.P;const cd0=P.specCd;const again=CR.useSpecial();return{kills:r.kills-window.__k0,gold:P.gold-window.__g0,pounds:CR.V4().pounds|0,goldKills:CR.V4().goldKills|0,again,cd0}}")
      a.update(bb);sr[hero]=a
    spec_ok=(sr['toasty']['strikes']>=5 and sr['toasty']['kills']>=1 and sr['butter']['slide'] and sr['butter']['pounds']==1 and sr['glitch']['moved']>20 and sr['pyrite']['nades']==1 and sr['pyrite']['goldKills']>=1
      and all(sr[h]['cd']>0 and not sr[h]['again'] for h in sr))
    ok('v4_hero_specials_keys_cooldown',spec_ok,sr)
    # checkpoint flag: beating the floor boss raises the start-room flag + celebration card + reward
    fl=await pg.evaluate("""async()=>{CR.startRun('toasty',31);const r=CR.GS.run;r.P.god=true;CR.goto(r.F.boss);CR.GS.slide=null;CR.step(200);const b=r.ents.find(e=>e.boss);const bl0=r.P.blanks;b.hp=1;CR.damageEnemy(b,99);const before=!!r.F.rooms[r.F.start].flagUp;
      CR.step(130);const S=r.F.rooms[r.F.start];return{before,up:!!S.flagUp,card:!!CR.GS.flagCel,blanks:r.P.blanks-bl0,flags:r.flags|0,flagTile:S.flag}}""")
    ok('v4_checkpoint_flag_raise',not fl['before'] and fl['up'] and fl['card'] and fl['blanks']>=1 and fl['flags']==1 and fl['flagTile'],fl)
    # hero intro freeze-frame: gameplay frozen while the card is up, renders without errors, any key skips after the hold
    hi=await pg.evaluate("""async()=>{CR.startRun('butter',40);const r=CR.GS.run;CR.heroIntro('butter');const t0=r.time,x0=r.P.x;CR.step(20);const frozen=r.time==t0;CR.render();const err=CR.renderErr;CR.step(15);return{frozen,err,on:!!CR.GS.heroIntro}}""")
    await pg.keyboard.press('x');await pg.wait_for_timeout(80);gone=await pg.evaluate("!CR.GS.heroIntro")
    ok('v4_hero_intro_freeze_frame',hi['frozen'] and hi['err'] is None and hi['on'] and gone,{**hi,'skipped':gone})
    await ctx.close()
    # touch: SPECIAL button sits with ROLL/BLANK on the aim side, no overlaps with sticks/buttons/HUD, mirrored for lefty; tapping it fires the special
    lay={}
    for (w,h,lefty) in [(844,390,0),(390,844,0),(740,360,0),(1024,600,0),(844,390,1),(390,844,1),(740,360,1),(1024,600,1)]:
      ctx,pg=await page(b,w,h,True);await pg.tap('#bDescend');await pg.wait_for_timeout(200);await pg.tap('#bGo');await pg.wait_for_timeout(400)
      if lefty:await pg.evaluate("()=>{CR.SAVE.set.lefty=1;layoutSticks()}");await pg.wait_for_timeout(100)
      L=await pg.evaluate("""()=>{const g=id=>{const e=document.getElementById(id);const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return cs.display=='none'?null:[r.left,r.top,r.right,r.bottom].map(Math.round)};
        const H=CR.hudLayout(),c=(o)=>{const[a,b]=CR.toCss(o.x,o.y),[x2,y2]=CR.toCss(o.x+o.w,o.y+o.h);return[a,b,x2,y2].map(Math.round)};
        return{rects:{moveStick:g('jl'),aimStick:g('jr'),pause:g('tPause'),map:g('tMap'),roll:g('tRoll'),blank:g('tBlank'),spec:g('tSpec'),hearts:c(H.hearts),gold:c(H.gold),items:c(H.items),minimap:c(H.mm)},vw:innerWidth,vh:innerHeight}}""")
      ov=overlaps(L['rects']);sp_=L['rects']['spec'];inside=sp_ and sp_[0]>=0 and sp_[1]>=0 and sp_[2]<=L['vw'] and sp_[3]<=L['vh']
      side=(sp_[0]<L['vw']/2) if lefty else (sp_[2]>L['vw']/2)
      await pg.evaluate("()=>{const r=CR.GS.run;r.P.god=true;r.P.specCd=0;r.P.aim=[1,0]}");await pg.tap('#tSpec');await pg.wait_for_timeout(80);used=await pg.evaluate("CR.GS.run.P.specCd>0")
      lay[f'{w}x{h}'+('-lefty' if lefty else '')]={'ov':ov,'inside':bool(inside),'side':bool(side),'used':used,'spec':sp_}
      if (w,h,lefty)==(844,390,0):await pg.screenshot(path='/workspace/crypt/shots/test-touch-v04-844x390.png')
      await ctx.close()
    ok('v4_touch_special_button_layout',all(not v['ov'] and v['inside'] and v['side'] and v['used'] for v in lay.values()),lay)
    # bot: full runs through terrain-heavy floors (god) for soft-locks, plus mortal runs for crashes
    ctx,pg=await page(b);await pg.evaluate(BOT)
    runs=[]
    for hero,seed,god in (('toasty',101,True),('butter',202,True),('glitch',303,True),('pyrite',404,True),('toasty',505,False),('butter',606,False)):
      st=await pg.evaluate(f"""async()=>{{CR.SAVE.heroes=['toasty','butter','glitch','pyrite'];CR.startRun('{hero}',{seed});CR.GS.run.P.god={str(god).lower()};window.BOT.on=true;let last='',same=0,maxFloor=1,terr=0,spec=0,stuck=false;
        for(let i=0;i<260;i++){{CR.step(150);const r=CR.GS.run;if(!r||CR.GS.mode!='play'||r.over)break;if(r.P.specCd<=0&&r.ents.some(e=>!e.dead))CR.useSpecial();maxFloor=Math.max(maxFloor,r.floor);
          const sig=[r.floor,r.room.id,r.kills,r.P.gold,Math.round(r.ents.reduce((a,e)=>a+(e.dead?0:e.hp),0))].join(',');if(sig==last){{if(++same>=30 && !r.over && r.P.hp>0){{stuck=sig;break}}}}else{{same=0;last=sig}}}}
        const r=CR.GS.run;return{{mode:CR.GS.mode,maxFloor,stuck,terr:r?r.terrBroken|0:0,kegs:r?r.kegs|0:0,rescued:r?r.rescued|0:0,specs:r?r.specUsed|0:0,err:CR.renderErr,last:CR.GS.lastRun}}}}""")
      st['hero']=hero;st['god']=god;runs.append(st)
    god_ok=all((r['mode']=='over' and r['last'] and r['last']['won']) or r['maxFloor']>=3 for r in runs if r['god'])
    ok('v4_bot_runs_no_softlock',god_ok and not any(r['stuck'] for r in runs) and all(r['err'] is None for r in runs) and sum(r['terr'] for r in runs)>0 and sum(r['specs'] for r in runs)>0,runs)
    await ctx.close()
    # perf: phone viewport, busy room with a keg chain + terrain going up + specials, must hold ~60fps
    ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2);pg=await ctx.new_page();pg.on('pageerror',lambda e:ERRS.append('perf: '+str(e)))
    await pg.goto(URL);await pg.wait_for_timeout(800);await pg.evaluate(BOT)
    await pg.evaluate("""()=>{CR.startRun('toasty',2024);const r=CR.GS.run;r.P.god=true;CR.giveItem('shotgun');const F=r.F;const rm=F.rooms.filter(x=>x.kind=='normal').sort((a,b)=>(b.spawns.length+(b.terrain||[]).length)-(a.spawns.length+(a.terrain||[]).length))[0];CR.goto(rm.id);CR.GS.banner=null;
      CR.addProps([['bkeg',2,1],['batt',3,1],['bkeg',10,5],['batt',11,5]]);setTimeout(()=>{for(const p of CR.liveProps())if(p.k=='bkeg')CR.hitProp(p,99,{})},800);setInterval(()=>{const P=CR.GS.run&&CR.GS.run.P;if(P)P.specCd=0;CR.useSpecial()},1500);
      window.__fr=[];let last=0;(function tick(t){if(last)window.__fr.push(t-last);last=t;requestAnimationFrame(tick)})(performance.now())}""")
    await pg.wait_for_timeout(5000)
    pf=await pg.evaluate("()=>{const v=window.__fr.slice(30);const avg=v.reduce((a,b)=>a+b,0)/v.length;return{fps:+(1000/avg).toFixed(1),slow:v.filter(x=>x>25).length,n:v.length,err:CR.renderErr}}")
    ok('v4_perf_phone_explosions_60fps',pf['fps']>=55 and pf['err'] is None,pf)
    await ctx.close();await b.close()
  ok('v4_no_console_errors',not ERRS,ERRS[:5])
  R['_meta']={'url':URL,'seconds':round(time.time()-t0,1),'passed':sum(1 for k,v in R.items() if k[0]!='_' and v['ok']),'total':sum(1 for k in R if k[0]!='_')}
  json.dump(R,open('/workspace/crypt/tests/test_v04_output.json','w'),indent=1);print(R['_meta'])
  sys.exit(0 if R['_meta']['passed']==R['_meta']['total'] else 1)
asyncio.run(main())
