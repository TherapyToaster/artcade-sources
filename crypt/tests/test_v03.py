"""v0.3 feature tests: 4 floors, new bosses + patterns, item pool, dodge roll, blanks, perks, weapons, props, hub NPCs, skins/challenges, secret boss, CRT/lefty.
Usage: python3 tests/test_v03.py [URL] -> writes tests/test_v03_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
R={};ERRS=[]
def ok(name,cond,info=None):R[name]={'ok':bool(cond),'info':info};print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info)[:400]))
async def page(b,w=1280,h=720,touch=False):
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch);pg=await ctx.new_page()
  pg.on('pageerror',lambda e:ERRS.append(str(e)));pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
  await pg.goto(URL);await pg.wait_for_timeout(600);return ctx,pg
async def main():
  t0=time.time()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
    ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(500)
    # floors: 4 distinct themes, bosses and enemy mixes
    f=await pg.evaluate("""()=>{const th=[1,2,3,4].map(i=>CR.THEMES[i].name),boss=[1,2,3,4].map(i=>CR.FLOOR_BOSS[i]);const mix={};
      for(const fl of[1,2,3,4]){const s=new Set();for(let seed=1;seed<=30;seed++){const F=CR.genFloor(seed,fl,CR.itemPool(),new Set());for(const r of F.rooms)for(const sp of r.spawns)s.add(sp.t);if(F.rooms[F.boss].kind!='boss')s.add('NOBOSS')}mix[fl]=[...s].sort()}
      return{th,boss,mix,max:CR.MAX_FLOOR}}""")
    mixes=[tuple(f['mix'][str(i)]) for i in (1,2,3,4)]
    ok('v3_four_floors_distinct',f['max']==4 and len(set(f['th']))==4 and len(set(f['boss']))==4 and len(set(mixes))==4 and 'lint' in f['mix']['3'] and 'drone' in f['mix']['4'] and 'fork' in f['mix']['4'],f)
    # art: new bosses (all frames, 64px logical), new enemies, props, item + weapon icons, distinct floor tilesets
    a=await pg.evaluate("""()=>{const S=CR.SPR;const miss=[];for(const b of['trig','blank','toasty','insider'])for(const fr of['i0','i1','a','a1','x','x1','s'])if(!S[b+'_'+fr]||S[b+'_'+fr].w!=64)miss.push(b+'_'+fr);
      for(const e of['replyguy_0','replyguy_2','popup_1','lint_1','sock_2','drone_1','fork_2'])if(!S['e_'+e])miss.push('e_'+e);
      for(const pk of['crate','vend','screen','table','tableF','barrel','terminal'])if(!S['p_'+pk])miss.push('p_'+pk);
      for(const k in CR.ITEMS)if(!S['i_'+k])miss.push('i_'+k);for(const w in CR.WEAPONS)if(!S['w_'+w])miss.push('w_'+w);for(const k of['pk_blank','pk_blank_s','portal_0','portal_1'])if(!S[k])miss.push(k);return miss}""")
    ok('v3_sprite_set_complete',not a,a)
    # items: pool roughly doubled (20 in v0.2.1), new relics at the wizard, boss unlocks, synergies
    it=await pg.evaluate("""()=>{const I=CR.ITEMS;return{n:Object.keys(I).length,relicShop:CR.RELIC_SHOP.length,bossUnlocks:Object.keys(I).filter(k=>I[k].by).map(k=>k+':'+I[k].by),syn:Object.keys(CR.SYNERGIES).length,base:CR.BASE_POOL.length}}""")
    ok('v3_item_pool_doubled',it['n']>=40 and it['relicShop']>=10 and len(it['bossUnlocks'])>=5 and it['syn']>=10,it)
    # dodge roll: keyboard Space, Shift and right mouse all start a roll; i-frames block damage; cooldown
    r=await pg.evaluate("""async()=>{CR.startRun('toasty',5);const P=CR.GS.run.P;CR.GS.run.ents.length=0;CR.GS.run.room.cleared=true;return P.hp}""")
    await pg.wait_for_timeout(200);await pg.keyboard.down('d');await pg.keyboard.press('Space');await pg.wait_for_timeout(50)
    rr=await pg.evaluate("""()=>{const P=CR.GS.run.P;const on=!!P.roll;const hp=P.hp;P.inv=0;CR.hurtPlayer(1);return{on,hpKept:P.hp==hp}}""");await pg.keyboard.up('d')
    await pg.wait_for_timeout(900);rs=await pg.evaluate("()=>{const P=CR.GS.run.P;P.rollCd=0;return !!P.roll}")
    await pg.keyboard.press('Shift');await pg.wait_for_timeout(40);sh=await pg.evaluate("!!CR.GS.run.P.roll");await pg.wait_for_timeout(900)
    await pg.evaluate("CR.GS.run.P.rollCd=0");await pg.mouse.move(900,300);await pg.mouse.down(button='right');await pg.wait_for_timeout(40);rm=await pg.evaluate("!!CR.GS.run.P.roll");await pg.mouse.up(button='right')
    await pg.wait_for_timeout(900);hit=await pg.evaluate("()=>{const P=CR.GS.run.P;P.inv=0;const h=P.hp;CR.hurtPlayer(1);return h-P.hp}")
    ok('v3_dodge_roll_keys_mouse_iframes',rr['on'] and rr['hpKept'] and not rs and sh and rm and hit==1,{'space':rr,'ended':not rs,'shift':sh,'rightMouse':rm,'hitAfterRoll':hit})
    # blank: clears every enemy bullet, uses a charge, key Q
    bl=await pg.evaluate("""()=>{const r=CR.GS.run,P=r.P;P.blanks=2;for(let i=0;i<30;i++)CR.ebullet(40+i*5,40,0,.1);const n=r.ebul.length;return n}""")
    await pg.wait_for_timeout(200);await pg.keyboard.press('q');await pg.wait_for_timeout(250);bl2=await pg.evaluate("[CR.GS.run.ebul.length,CR.GS.run.P.blanks]")
    ok('v3_blank_clears_bullets',bl>=30 and bl2[0]==0 and bl2[1]==1,{'before':bl,'after':bl2})
    # weapons: pick up, ammo drains, falls back to the default shot at 0
    w=await pg.evaluate("""()=>{const r=CR.GS.run,P=r.P;r.picks.push({t:'wpn',id:'toastgun',x:P.x,y:P.y});CR.step(12);const got=P.wpn,a0=P.ammo;for(let i=0;i<400&&P.wpn;i++){P.cd=0;CR.GS.run.P.aim=[1,0];window.__f=1;CR.step(1)}return{got,a0}}""")
    await pg.keyboard.down('ArrowRight');await pg.wait_for_timeout(2500);await pg.keyboard.up('ArrowRight')
    w2=await pg.evaluate("[CR.GS.run.P.wpn,CR.GS.run.P.ammo,CR.GS.run.shots.length]")
    ok('v3_weapon_pickup_and_ammo',w['got']=='toastgun' and w['a0']>0 and (w2[0] is None or w2[1]<w['a0']),{'picked':w,'after_firing':w2})
    # props: crate/vend/screen/barrel/table destructible with debris; vend drops gold; barrel explodes; flipped table blocks bullets
    pr=await pg.evaluate("""()=>{const r=CR.GS.run,R=r.room;R.props=[{k:'vend',x:2,y:1},{k:'barrel',x:6,y:5},{k:'table',x:9,y:3},{k:'screen',x:11,y:1},{k:'crate',x:4,y:5}];R.pl=null;CR.initRoomProps(R);
      const e=CR.spawnEnemy('slop',(6+1)*16+8+14,(5+1)*16+8);e.wake=0;const ehp=e.hp;const P=r.P;P.x=30;P.y=130;const coins0=r.picks.filter(p=>p.t=='coin').length;
      const byK=k=>R.pl.find(p=>p.k==k);for(let i=0;i<40;i++)CR.hitProp(byK('vend'),2);const fx0=CR.GS.fx.filter(f=>f.k=='shard').length;
      CR.hitProp(byK('barrel'),99);const eh=e.hp;CR.hitProp(byK('screen'),99);CR.hitProp(byK('crate'),99);
      const t=byK('table');const pass=CR.bulletSolid(t.px,t.py);CR.flipTable(t);const blk=CR.bulletSolid(t.px,t.py);
      return{vendDead:byK('vend').dead,shards:fx0,coins:r.picks.filter(p=>p.t=='coin').length-coins0,barrelDamaged:eh<ehp,dead:R.pl.filter(p=>p.dead).map(p=>p.k),tablePassBefore:!pass,tableBlocksAfter:blk,sgridOpen:R.sgrid[1*13+2]==0}}""")
    ok('v3_destructible_props_debris_drops',pr['vendDead'] and pr['shards']>=10 and pr['coins']>=3 and pr['barrelDamaged'] and len(pr['dead'])==4 and pr['tablePassBefore'] and pr['tableBlocksAfter'] and pr['sgridOpen'],pr)
    # alarm lighting in arena rooms + smart enemy callouts (speech bubbles)
    al=await pg.evaluate("""()=>{const r=CR.GS.run,R=r.room;R.cleared=false;R.arena=1;const on=CR.alarmOn(R);R.arena=0;const off=CR.alarmOn(R);R.cleared=true;
      CR.startRun('toasty',6);const r2=CR.GS.run;r2.ents.length=0;r2.ebul.length=0;r2.chatT=0;r2.room.cleared=false;const e=CR.spawnEnemy('replyguy',200,60);r2.P.god=true;r2.P.x=60;r2.P.y=72;let said=null;for(let i=0;i<900&&!said;i++){CR.step(1);if(e.say)said=e.say.s}CR.render();return{on,off,said,renderErr:CR.renderErr}}""")
    ok('v3_alarm_lights_and_enemy_callouts',al['on'] and not al['off'] and al['said'] and not al['renderErr'],al)
    # perks between floors: overlay with 3 cards, real click applies + loads next floor
    await pg.evaluate("()=>{CR.startRun('butter',8);CR.openPerks()}");await pg.wait_for_timeout(500)
    pk=await pg.evaluate("[document.getElementById('perk').classList.contains('show'),document.querySelectorAll('#perkCards .perkc').length,CR.GS.mode]")
    await pg.click('#perkCards .perkc:nth-child(2)');await pg.wait_for_timeout(200)
    pk2=await pg.evaluate("[CR.GS.mode,CR.GS.run.floor,CR.GS.run.perks.length,CR.SAVE.stats.perks]")
    await pg.evaluate("CR.openPerks()");await pg.wait_for_timeout(500);await pg.keyboard.press('3');await pg.wait_for_timeout(200);pk3=await pg.evaluate("[CR.GS.mode,CR.GS.run.floor,CR.GS.run.perks.length]")
    ok('v3_perk_pick_between_floors',pk[0] and pk[1]==3 and pk2[0]=='play' and pk2[1]==2 and pk2[2]==1 and pk3==['play',3,2],{'overlay':pk,'afterClick':pk2,'afterKey3':pk3})
    # boss patterns: every new boss cycles several attacks, fires bullet patterns, can be beaten, drops its unlock, no render errors
    bp=await pg.evaluate("""()=>{const out={};for(const id of['trig','blank','toasty','insider']){CR.startRun('toasty',3);const r=CR.GS.run;r.P.god=true;r.ents.length=0;const e=CR.spawnBoss(id);const sts=new Set();let maxB=0;
      for(let i=0;i<1800;i++){CR.step(1);sts.add(e.st);maxB=Math.max(maxB,r.ebul.length);if(i%30==0)CR.render();if(i==900)e.hp=e.max*.3}
      e.hp=1;CR.damageEnemy(e,50);for(let i=0;i<200;i++)CR.step(1);CR.render();out[id]={states:[...sts],maxBullets:maxB,dead:!!e.dead,kills:CR.SAVE.bossKills[id]||0}}
      return{out,relics:CR.SAVE.relics,skins:CR.SAVE.skinOwn,err:CR.renderErr}}""")
    good=all(len(v['states'])>=5 and v['maxBullets']>=12 and v['dead'] and v['kills']>=1 for v in bp['out'].values())
    ok('v3_boss_patterns_and_unlocks',good and not bp['err'] and all(k in bp['relics'] for k in ('steam','cape','goldtoast','nda')) and 'mono' in bp['skins'],bp)
    # secret boss: floor 4 secret room has a portal -> hidden arena -> @InsiderNoThreat -> return portal back to the source room
    sc=await pg.evaluate("""()=>{let seed=1,F;for(;seed<60;seed++){CR.startRun('toasty',seed);CR.loadFloor(4);F=CR.GS.run.F;const s=F.rooms.find(r=>r.kind=='secret');if(s&&s.portal!=null||s&&CR.GS.run)break}
      const r=CR.GS.run;r.P.god=true;const sec=F.rooms.find(r=>r.kind=='secret');CR.goto(sec.id);const portal=r.picks.find(p=>p.t=='portal');if(!portal)return{noPortal:true,seed};
      const P=r.P;P.x=portal.x;P.y=portal.y;CR.step(12);const room=r.room;const boss=r.ents.find(e=>e.boss);const ok1=room.secretBoss&&boss&&boss.boss=='insider';
      for(let i=0;i<200;i++)CR.step(1);boss.hp=1;CR.damageEnemy(boss,50);for(let i=0;i<600&&!r.picks.some(p=>p.t=='portal');i++)CR.step(1);const back=r.picks.find(p=>p.t=='portal');if(!back)return{ok1,noBack:true};P.x=back.x;P.y=back.y;CR.step(12);
      return{ok1,seed,returned:r.room.id==sec.id,hiddenOnMap:room.hidden,validate:CR.validateFloor(F).length}}""")
    ok('v3_secret_insider_portal_roundtrip',sc.get('ok1') and sc.get('returned') and sc.get('hiddenOnMap'),sc)
    # hub: buildings + new NPCs open by walking in; tailor sells gold-only skins; board pins challenges; curator lists trophies; persists
    await pg.evaluate("()=>{CR.SAVE.gold=200;CR.SAVE.skinOwn=['classic'];CR.SAVE.chal=[];CR.save();CR.enterHub()}");await pg.wait_for_timeout(400)
    async def walk_to(npc):
      await pg.evaluate(f"()=>{{const n=CR.NPCS.find(n=>n.id=='{npc}');const P=CR.GS.hub.P;P.x=n.tx*16+8;P.y=n.ty*16+8+14;CR.GS.hub.cool={{}}}}")
      await pg.keyboard.press('e');await pg.wait_for_timeout(700);return await pg.evaluate("document.getElementById('panel').classList.contains('show')?document.getElementById('pTitle').textContent:null")
    t1=await walk_to('tailor');rows=await pg.evaluate("[...document.querySelectorAll('#pList .row')].map(r=>r.textContent)")
    await pg.click('#pList .row:nth-child(3)');await pg.wait_for_timeout(80);await pg.click('#bClose');await pg.wait_for_timeout(100)
    t2=await walk_to('board');await pg.click('#pList .row:nth-child(2)');await pg.wait_for_timeout(80);await pg.click('#bClose');await pg.wait_for_timeout(100)
    t3=await walk_to('curator');cur=await pg.evaluate("document.getElementById('pList').textContent.slice(0,80)");await pg.click('#bClose')
    hubinfo=await pg.evaluate("()=>{const H=CR.GS.hub;return{npcs:CR.NPCS.map(n=>n.id),buildingTiles:Array.from(H.room.grid).filter(v=>v==9).length}}")
    await pg.reload();await pg.wait_for_timeout(500);sv=await pg.evaluate("({gold:CR.SAVE.gold,own:CR.SAVE.skinOwn,skins:CR.SAVE.skins,chal:CR.SAVE.chal})")
    run=await pg.evaluate("()=>{CR.startRun('toasty',4);return{chal:CR.GS.run.chal,skin:CR.GS.run.P.skin}}")
    holder=any('SOON' in r for r in rows)
    ok('v3_hub_new_npcs_shops_persist',t1 and t2 and t3 and len(hubinfo['npcs'])>=6 and hubinfo['buildingTiles']>=20 and 'burnt' in sv['own'] and sv['gold']==160 and sv['chal']==['turbo'] and run['chal']==['turbo'] and holder and 'TROPHIES' in cur,
       {'titles':[t1,t2,t3],'hub':hubinfo,'save':sv,'run':run,'holderPlaceholder':holder,'curator':cur})
    # settings: CRT mode + left-handed touch persist and apply
    await pg.evaluate("()=>{CR.SAVE.set.crt=1;CR.SAVE.set.lefty=1;CR.save()}");await pg.reload();await pg.wait_for_timeout(500)
    st=await pg.evaluate("()=>({crt:document.body.classList.contains('crt'),lefty:CR.SAVE.set.lefty})")
    ok('v3_settings_crt_lefty',st['crt'] and st['lefty']==1,st)
    await ctx.close()
    # touch: ROLL + BLANK buttons work by tap; left-handed mode swaps the move/aim sides
    for lefty in (0,1):
      ctx,pg=await page(b,844,390,True)
      await pg.evaluate(f"()=>{{CR.SAVE.set.lefty={lefty};CR.save()}}");await pg.tap('#bDescend');await pg.wait_for_timeout(200);await pg.tap('#bGo');await pg.wait_for_timeout(400)
      await pg.evaluate("()=>{const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.P.x=120;r.P.y=72;r.P.blanks=2}")
      await pg.tap('#tRoll');await pg.wait_for_timeout(30);roll=await pg.evaluate("!!CR.GS.run.P.roll");await pg.wait_for_timeout(700)
      await pg.tap('#tBlank');await pg.wait_for_timeout(60);bk=await pg.evaluate("CR.GS.run.P.blanks")
      cdp=await ctx.new_cdp_session(pg)
      async def touch(kind,pts):await cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in pts]})
      mx=740 if lefty else 100
      x0=await pg.evaluate("CR.GS.run.P.x");await touch('touchStart',[(0,(mx,300))])
      for k in range(8):await touch('touchMove',[(0,(mx+k*6,300))]);await pg.wait_for_timeout(40)
      await pg.wait_for_timeout(300);x1=await pg.evaluate("CR.GS.run.P.x");await touch('touchEnd',[])
      sides=await pg.evaluate("()=>{const g=id=>document.getElementById(id).getBoundingClientRect().left;return{jl:g('jl'),jr:g('jr'),roll:g('tRoll')}}")
      sideok=(sides['jl']>sides['jr'] and sides['roll']<422) if lefty else (sides['jl']<sides['jr'] and sides['roll']>422)
      await pg.screenshot(path=f'/workspace/crypt/shots/test-touch-v03-{"lefty" if lefty else "righty"}.png')
      ok('v3_touch_roll_blank'+('_lefty' if lefty else ''),roll and bk==1 and x1-x0>8 and sideok,{'roll':roll,'blanksLeft':bk,'moved':round(x1-x0,1),'sides':sides})
      await ctx.close()
    await b.close()
  ok('v3_no_console_errors',not ERRS,ERRS[:5])
  R['_meta']={'url':URL,'seconds':round(time.time()-t0,1),'passed':sum(1 for k,v in R.items() if k[0]!='_' and v['ok']),'total':sum(1 for k in R if k[0]!='_')}
  json.dump(R,open('/workspace/crypt/tests/test_v03_output.json','w'),indent=1);print(R['_meta'])
  sys.exit(0 if R['_meta']['passed']==R['_meta']['total'] else 1)
asyncio.run(main())
