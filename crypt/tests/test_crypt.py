"""Mr. Toasty's Crypt test suite (v0.1 core + v0.2 visual/perf + v0.3 floors/bosses/items/hub/feel checks) (headless Chrome via Playwright).
Usage: python3 tests/test_crypt.py [URL]   -> prints a summary, writes tests/test_output.json, exits 1 on any failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
R={};ERRS=[]
def ok(name,cond,info=None):R[name]={'ok':bool(cond),'info':info};print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info)[:300]))
def overlaps(rects):
  ks=[k for k in rects if rects[k]];ov=[]
  for i in range(len(ks)):
    for j in range(i+1,len(ks)):
      a,c=rects[ks[i]],rects[ks[j]]
      if not(a[2]<=c[0] or c[2]<=a[0] or a[3]<=c[1] or c[3]<=a[1]):ov.append(ks[i]+'/'+ks[j])
  return ov
async def page(b,w=1280,h=720,touch=False):
  ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1);pg=await ctx.new_page()
  tag=f'{w}x{h}{" touch" if touch else ""}'
  pg.on('pageerror',lambda e:ERRS.append(tag+': '+str(e)));pg.on('console',lambda m:m.type=='error' and ERRS.append(tag+' console: '+m.text))
  await pg.goto(URL);await pg.wait_for_timeout(600);return ctx,pg
async def main():
  t0=time.time()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
    ctx,pg=await page(b)
    # 1) floor generation validity: 100 seeds x 2 floors
    g=await pg.evaluate("""()=>{const out={bad:[],counts:{1:[],2:[],3:[],4:[]},secrets:0,maxTries:0,bossDist:[],determinism:true};
      for(let s=1;s<=100;s++){const used=new Set();for(const f of[1,2,3,4]){const F=CR.genFloor(s,f,CR.itemPool(),used);const e=CR.validateFloor(F);
        const main=F.rooms.filter(r=>r.kind!='secret');out.counts[f].push(main.length);if(F.rooms.some(r=>r.kind=='secret'))out.secrets++;out.maxTries=Math.max(out.maxTries,F.tries);
        const lim=f==1?[8,10]:[10,12];if(main.length<lim[0]||main.length>lim[1])e.push('count out of range '+main.length);
        out.bossDist.push(F.rooms[F.boss].dist);if(e.length)out.bad.push({s,f,e:e.slice(0,3)});
        const F2=CR.genFloor(s,f,CR.itemPool(),new Set());const sig=x=>JSON.stringify(x.rooms.map(r=>[r.gx,r.gy,r.kind,Array.from(r.grid).join(''),r.spawns.length]));if(sig(F)!=sig(F2))out.determinism=false}}
      const st=a=>({min:Math.min(...a),max:Math.max(...a),avg:+(a.reduce((x,y)=>x+y,0)/a.length).toFixed(2)});return{bad:out.bad,f1:st(out.counts[1]),f2:st(out.counts[2]),f3:st(out.counts[3]),f4:st(out.counts[4]),secrets:out.secrets,maxTries:out.maxTries,bossDist:st(out.bossDist),determinism:out.determinism}}""")
    ok('gen_400_floors_valid',not g['bad'],g)
    ok('gen_room_counts',g['f1']['min']>=8 and g['f1']['max']<=10 and all(g[k]['min']>=10 and g[k]['max']<=12 for k in ('f2','f3','f4')),{'f1':g['f1'],'f2':g['f2'],'f3':g['f3'],'f4':g['f4']})
    ok('gen_boss_far_from_start',g['bossDist']['min']>=3,g['bossDist'])
    ok('gen_deterministic_per_seed',g['determinism'])
    ok('gen_secret_room_most_floors',g['secrets']>=360,{'floors_with_secret':g['secrets'],'of':400})
    # 2) connectivity in live play: walk the door graph with real enterRoom calls and check every room's doors lead back
    c=await pg.evaluate("""()=>{CR.startRun('toasty',777);const F=CR.GS.run.F;const seen=new Set([F.start]);const q=[F.start];let back=true;
      while(q.length){const id=q.shift();CR.goto(id);const r=CR.GS.run.room;for(const d in r.doors){const o=r.doors[d];if(F.rooms[o].doors[{n:'s',s:'n',w:'e',e:'w'}[d]]!==id)back=false;if(!seen.has(o)){seen.add(o);q.push(o)}}}
      return{reached:seen.size,main:F.rooms.filter(r=>r.kind!='secret').length,bossReached:seen.has(F.boss),back}}""")
    ok('live_rooms_connected_boss_reachable',c['reached']==c['main'] and c['bossReached'] and c['back'],c)
    # 3) desktop input: WASD moves, arrows + mouse shoot
    await pg.evaluate("()=>{CR.startRun('toasty',5);CR.GS.run.P.god=true}");await pg.wait_for_timeout(300)
    x0=await pg.evaluate("CR.GS.run.P.x");await pg.keyboard.down('d');await pg.wait_for_timeout(400);await pg.keyboard.up('d');x1=await pg.evaluate("CR.GS.run.P.x")
    await pg.keyboard.down('ArrowUp');await pg.wait_for_timeout(250);sh=await pg.evaluate("CR.GS.run.shots.length");await pg.keyboard.up('ArrowUp')
    await pg.wait_for_timeout(900);await pg.mouse.move(900,200);await pg.mouse.down();await pg.wait_for_timeout(250);sm=await pg.evaluate("CR.GS.run.shots.map(s=>Math.sign(s.vx)).filter(v=>v>0).length");await pg.mouse.up()
    ok('desktop_wasd_arrows_mouse',x1-x0>10 and sh>0 and sm>0,{'moved':x1-x0,'arrowShots':sh,'mouseShotsRight':sm})
    # 4) full runs with the test bot (god mode) for each hero: 4 floors, 4 different bosses, a perk pick between floors -> win screen -> hub
    await ctx.close()
    for hero in ['toasty','butter','glitch']:
      ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(500);await pg.evaluate(BOT)
      await pg.evaluate(f"()=>{{CR.startRun('{hero}',{hash(hero)%1000+11});CR.GS.run.P.god=true}}")
      seen=set();mode='play';rooms=set()
      bosses=set()
      for i in range(700):
        await pg.evaluate("CR.step(300)");st=await pg.evaluate("()=>{const r=CR.GS.run;const b=r&&r.ents.find(e=>e.boss);return{mode:CR.GS.mode,floor:r?r.floor:0,kind:r?r.room.kind:'',room:r?r.room.id:-1,boss:b?b.boss:null}}")
        if st['boss']:bosses.add(st['boss'])
        mode=st['mode'];seen.add((st['floor'],st['kind']));rooms.add((st['floor'],st['room']))
        if mode!='play':break
      await pg.wait_for_timeout(300);fin=await pg.evaluate("({mode:CR.GS.mode,last:CR.GS.lastRun,save:CR.SAVE,over:document.getElementById('over').classList.contains('show'),title:document.getElementById('oTitle').textContent})")
      ok(f'bot_full_run_{hero}',fin['mode']=='over' and fin['last'] and fin['last']['won'] and all((f,'boss') in seen for f in (1,2,3,4)) and fin['save']['stats']['boss']>=4 and fin['save']['stats']['perks']==3 and {'fat0','trig','blank','toasty'}<=bosses and fin['title']=='YOU BEAT THE CRYPT',
         {'rooms_visited':len(rooms),'bosses':sorted(bosses),'perks':fin['save']['stats']['perks'],'rolls':fin['save']['stats']['rolls'],'unlocked':fin['save']['relics'],'kinds':sorted(set(k for f,k in seen)),'banked':fin['last'] and fin['last']['bank'],'soda_unlocked':'soda' in fin['save']['relics'],'title':fin['title']})
      if hero=='toasty':
        await pg.click('#bToHub');await pg.wait_for_timeout(400);m=await pg.evaluate("CR.GS.mode")
        await pg.evaluate("window.BOT.on=false");
        # walk up into the stairs -> character select -> start a new run
        await pg.evaluate("()=>{const P=CR.GS.hub.P;P.x=120;P.y=48}")  # past the statue, in line with the stairs
        await pg.keyboard.down('w');await pg.wait_for_timeout(1500);await pg.keyboard.up('w');sel=await pg.evaluate("document.getElementById('select').classList.contains('show')")
        await pg.click('#bGo');await pg.wait_for_timeout(300);m2=await pg.evaluate("[CR.GS.mode,CR.GS.run&&CR.GS.run.floor,CR.SAVE.stats.runs]")
        ok('death_or_clear_to_hub_to_new_run',m=='hub' and sel and m2[0]=='play' and m2[1]==1 and m2[2]==2,{'hub':m,'select':sel,'newRun':m2})
      await ctx.close()
    # 5) death banks 75%, save/load of meta progress, shops
    ctx,pg=await page(b);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(500)
    d=await pg.evaluate("""async()=>{CR.startRun('glitch',9);const P=CR.GS.run.P;P.gold=40;P.hp=1;P.inv=0;CR.GS.run.room.cleared=true;
      const e={t:'ragetoaster',x:P.x,y:P.y,r:6,hp:5,max:5,spd:0,cd:999,wake:0,flash:0,st:0,a:0,alpha:1,face:1,vx:0,vy:0};CR.GS.run.ents.push(e);CR.step(2);
      await new Promise(r=>setTimeout(r,1700));return{mode:CR.GS.mode,gold:CR.SAVE.gold,deaths:CR.SAVE.stats.deaths}}""")
    ok('death_banks_75_percent',d['mode']=='over' and d['gold']==30 and d['deaths']==1,d)
    await pg.click('#bToHub');await pg.wait_for_timeout(300)
    await pg.evaluate("()=>{CR.SAVE.gold=500;CR.save()}")
    # open each NPC panel through the real walk-in trigger, buy things with real clicks
    async def walk_to(npc):
      await pg.evaluate(f"()=>{{const n=CR.NPCS.find(n=>n.id=='{npc}');const P=CR.GS.hub.P;P.x=n.tx*16+8;P.y=n.ty*16+8+14;CR.GS.hub.cool={{}}}}")
      await pg.keyboard.press('e');await pg.wait_for_timeout(700);return await pg.evaluate("document.getElementById('panel').classList.contains('show')?document.getElementById('pTitle').textContent:null")
    t1=await walk_to('smith')
    for k in [1,2,3,1]:await pg.click(f'#pList .row:nth-child({k})');await pg.wait_for_timeout(60)
    await pg.click('#bClose');t2=await walk_to('wizard')
    await pg.click('#pList .row:nth-child(1)');await pg.wait_for_timeout(60);await pg.click('#pList .row:nth-child(5)');await pg.wait_for_timeout(60);await pg.click('#bClose')
    t3=await walk_to('cat');await pg.click('#bClose')
    before=await pg.evaluate("JSON.stringify({g:CR.SAVE.gold,up:CR.SAVE.up,rel:CR.SAVE.relics,h:CR.SAVE.heroes})")
    await pg.reload();await pg.wait_for_timeout(600)
    after=await pg.evaluate("JSON.stringify({g:CR.SAVE.gold,up:CR.SAVE.up,rel:CR.SAVE.relics,h:CR.SAVE.heroes})")
    applied=await pg.evaluate("()=>{CR.startRun('toasty',3);const P=CR.GS.run.P;return{maxhp:P.maxhp,dmg:P.dmg,gold:P.gold,pool:CR.itemPool().includes('halo')}}")
    B=json.loads(after)
    ok('hub_npcs_open_by_walking_in',t1=='BRICK THE TOASTMASTER' and t2=='THE STONE PLACE WIZARD' and t3=='THE OFFICE CAT',[t1,t2,t3])
    ok('save_load_meta_progress',before==after and B['up']['hp']==2 and B['up']['dmg']==1 and B['up']['purse']==1 and 'halo' in B['rel'] and 'pyrite' in B['h'] and B['g']==500-25-50-30-20-30-75,
       {'saved':B,'run_applies':applied})
    ok('upgrades_apply_to_new_run',applied['maxhp']==10 and abs(applied['dmg']-4.0)<1e-6 and applied['gold']==5 and applied['pool'],applied)
    await pg.evaluate("localStorage.setItem('crypt_save_v1','{not json')");await pg.reload();await pg.wait_for_timeout(500)
    cs=await pg.evaluate("({gold:CR.SAVE.gold,heroes:CR.SAVE.heroes,mode:CR.GS.mode})")
    ok('corrupt_save_falls_back_cleanly',cs['gold']==0 and cs['heroes']==['toasty','butter','glitch'],cs)
    # 6) music: every floor gets its own song (and differs from the next floor), boss + hub tracks
    mu=await pg.evaluate("""()=>{const out=[];for(let s=1;s<=50;s++){CR.GS.run={seed:s};const a=CR.AU,f1=songFor('f1'),f2=songFor('f2'),b1=songFor('boss1'),h=songFor('hub');
      out.push(f1.root%12!=f2.root%12&&Math.abs(f1.bpm-f2.bpm)>=10&&f1.groove!=f2.groove&&b1.bpm>=150&&h.bpm<95)}CR.GS.run=null;return out.filter(Boolean).length}""")
    ok('music_unique_per_floor',mu==50,{'seeds_ok':mu,'of':50})
    await ctx.close()
    # 7) touch layouts: no overlaps between sticks, buttons, HUD blocks, and (on 844x390) sticks stay off the room
    for (w,h,lefty) in [(844,390,0),(740,360,0),(915,412,0),(667,375,0),(932,430,0),(1024,600,0),(390,844,0),(844,390,1),(740,360,1),(390,844,1)]:
      ctx,pg=await page(b,w,h,True);await pg.tap('#bDescend');await pg.wait_for_timeout(200);await pg.tap('#bGo');await pg.wait_for_timeout(400)
      if lefty:await pg.evaluate("()=>{CR.SAVE.set.lefty=1;layoutSticks()}");await pg.wait_for_timeout(100)
      L=await pg.evaluate("""()=>{const g=id=>{const e=document.getElementById(id);const r=e.getBoundingClientRect();const cs=getComputedStyle(e);return cs.display=='none'?null:[r.left,r.top,r.right,r.bottom].map(Math.round)};
        const H=CR.hudLayout(),c=(o)=>{const[a,b]=CR.toCss(o.x,o.y),[x2,y2]=CR.toCss(o.x+o.w,o.y+o.h);return[a,b,x2,y2].map(Math.round)};const l=CR.layout();
        const room=(()=>{const[a,b]=CR.toCss(l.ROOMX,l.ROOMY),[x2,y2]=CR.toCss(l.ROOMX+240,l.ROOMY+144);return[a,b,x2,y2].map(Math.round)})();
        return{rects:{moveStick:g('jl'),aimStick:g('jr'),pause:g('tPause'),map:g('tMap'),roll:g('tRoll'),blank:g('tBlank'),hearts:c(H.hearts),gold:c(H.gold),items:c(H.items),minimap:c(H.mm)},room,vw:innerWidth,vh:innerHeight}}""")
      ov=overlaps(L['rects']);inside=all(r[0]>=0 and r[1]>=0 and r[2]<=L['vw'] and r[3]<=L['vh'] for r in L['rects'].values() if r)
      offroom=overlaps({'room':L['room'],'jl':L['rects']['moveStick']})+overlaps({'room':L['room'],'jr':L['rects']['aimStick']})
      name=f'touch_layout_{w}x{h}'+('_lefty' if lefty else '')
      ok(name,not ov and inside and (offroom==[] if (w,h)==(844,390) else True) and L['rects']['roll'] and L['rects']['blank'],{'overlaps':ov,'on_screen':inside,'sticks_over_room':offroom})
      if (w,h,lefty)==(844,390,0):
        await pg.screenshot(path='/workspace/crypt/shots/test-touch-844x390.png')
        cdp=await ctx.new_cdp_session(pg)
        async def touch(kind,pts):await cdp.send('Input.dispatchTouchEvent',{'type':kind,'touchPoints':[{'x':x,'y':y,'id':i} for i,(x,y) in pts]})
        await pg.evaluate("()=>{const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;CR.SAVE.set.autofire=0}")
        x0=await pg.evaluate("CR.GS.run.P.x");await touch('touchStart',[(0,(100,300))]);
        for k in range(8):await touch('touchMove',[(0,(100+k*6,300))]);await pg.wait_for_timeout(40)
        await pg.wait_for_timeout(300);x1=await pg.evaluate("CR.GS.run.P.x");await touch('touchEnd',[])
        await pg.evaluate("()=>{const r=CR.GS.run;r.P.x=120;r.P.y=72;r.shots.length=0}")
        await touch('touchStart',[(1,(740,300))]);await touch('touchMove',[(1,(740,250))]);await touch('touchMove',[(1,(740,240))]);await pg.wait_for_timeout(300)
        up=await pg.evaluate("CR.GS.run.shots.filter(s=>s.vy<-1).length");await touch('touchEnd',[]);await pg.wait_for_timeout(600)
        await pg.evaluate("CR.GS.run.shots.length=0");await touch('touchStart',[(2,(740,300))]);await pg.wait_for_timeout(60);await touch('touchEnd',[]);await pg.wait_for_timeout(120)
        tap=await pg.evaluate("CR.GS.run.shots.length");await pg.wait_for_timeout(500)
        await pg.evaluate("CR.GS.run.shots.length=0");await touch('touchStart',[(3,(740,300))]);await pg.wait_for_timeout(900);hold=await pg.evaluate("CR.GS.run.P.shotN");await touch('touchEnd',[])
        await pg.evaluate("()=>{const r=CR.GS.run;CR.SAVE.set.autofire=1;r.shots.length=0;r.P.cd=0;r.ents.push({t:'slop',x:r.P.x+60,y:r.P.y,r:6,hp:999,max:999,spd:0,cd:9999,wake:0,flash:0,st:0,a:0,alpha:1,face:1,vx:0,vy:0})}")
        await pg.wait_for_timeout(500);auto=await pg.evaluate("CR.GS.run.shots.filter(s=>s.vx>0).length")
        await pg.tap('#tMap');await pg.wait_for_timeout(100);mp=await pg.evaluate("CR.GS.map");await pg.tap('#tMap');await pg.tap('#tPause');await pg.wait_for_timeout(100);pz=await pg.evaluate("CR.GS.mode")
        ok('touch_controls_move_aim_tap_hold_auto',x1-x0>8 and up>0 and tap>=1 and hold>3 and auto>0 and mp and pz=='pause',{'moved':round(x1-x0,1),'aimShotsUp':up,'tapShots':tap,'holdShotsTotal':hold,'autoFire':auto,'mapBtn':mp,'pause':pz})
      await ctx.close()
    # 9) v0.2 visual checks: HD sprite set, rich/lit frames, juice FX, no render exceptions
    ctx,pg=await page(b,844,390,True);await pg.evaluate(BOT)
    v=await pg.evaluate("""()=>{const S=CR.SPR,ks=Object.keys(S);const H=CR.HD||2;const hd=ks.filter(k=>S[k].k===H);
      const heroes=['toasty','butter','glitch','pyrite'].every(h=>['d','u','s'].every(d=>['i0','i1','w0','w1','w2','w3','a'].every(p=>S['h_'+h+'_'+d+'_'+p]&&S['h_'+h+'_'+d+'_'+p].k===H)));
      const boss=[0,1].every(v=>['i0','i1','m0','m1','a','d','s','r0','r1'].every(f=>S['fat'+v+'_'+f]&&S['fat'+v+'_'+f].w==64));
      const items=Object.keys(CR.ITEMS).every(k=>S['i_'+k]&&S['i_'+k].k===H);
      const enemies=['glitchling_0','glitchling_1','slop_0','slop_2','watcher_00','watcher_12','ragetoaster_2','unfollow_1','lurker_1','nugget_1'].every(n=>S['e_'+n]);
      return{hdCount:hd.length,heroes,boss,items,enemies}}""")
    ok('visual_hd_sprite_set',v['hdCount']>=160 and v['heroes'] and v['boss'] and v['items'] and v['enemies'],v)
    async def framestats():
      return await pg.evaluate("""()=>{CR.render();const c=document.getElementById('c'),g=document.createElement('canvas');g.width=160;g.height=80;const x=g.getContext('2d');x.drawImage(c,0,0,160,80);
        const d=x.getImageData(0,0,160,80).data;const cols=new Set();let lum=0,ctr=0,crn=0;for(let y=0;y<80;y++)for(let i=0;i<160;i++){const k=(y*160+i)*4;cols.add((d[k]>>3)<<10|(d[k+1]>>3)<<5|(d[k+2]>>3));const L=(d[k]+d[k+1]+d[k+2])/3;lum+=L;
          if(i>60&&i<100&&y>30&&y<55)ctr+=L/(40*25);if((i<45||i>115)&&(y>14&&y<30))crn+=L/(45*2*16)}
        return{colors:cols.size,avgLum:+(lum/12800).toFixed(1),center:+ctr.toFixed(1),edge:+crn.toFixed(1)}}""")
    await pg.evaluate("()=>{CR.SAVE.set.autofire=0;window.BOT&&(window.BOT.on=false);CR.startRun('toasty',2024);CR.GS.run.P.god=true;CR.GS.banner=null;const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>b.spawns.length-a.spawns.length)[0];CR.goto(r.id);CR.GS.banner=null;CR.GS.run.P.x=120;CR.GS.run.P.y=72}")
    await pg.wait_for_timeout(1200);fs=await framestats()
    fx=await pg.evaluate("""()=>{const kinds=new Set();const r=CR.GS.run,P=r.P;P.ammo=40;CR.SAVE.set.autofire=1;
      for(let i=0;i<240;i++){P.cd=0;P.aim=[1,0];try{fire(1,0)}catch(e){}CR.step(1);for(const f of CR.GS.fx)kinds.add(f.k);if(r.shots.some(s=>s.tr&&s.tr.length>=4))kinds.add('trail')}
      if(!r.ents.some(e=>!e.dead&&!e.boss)){const e=CR.spawnEnemy('slop',140,80);e.hp=1;e.wake=0}
      CR.killAll();for(let i=0;i<40;i++){CR.step(1);for(const f of CR.GS.fx)kinds.add(f.k)}return{kinds:[...kinds].sort(),doorT:CR.GS.door.t,cleared:r.room.cleared}}""")
    ok('visual_gameplay_frame_rich_and_lit',fs['colors']>=120 and fs['center']>fs['edge'],fs)
    ok('visual_juice_fx_fire',all(k in fx['kinds'] for k in ['muzzle','spark','pop','ring','trail']) and fx['cleared'] and fx['doorT']==1,fx)
    for setup in ["()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=110}","()=>{CR.GS.map=true}","()=>{CR.GS.map=false;window.BOT.on=false;CR.enterHub()}","()=>{CR.SAVE.set.light=0;CR.SAVE.set.fx=0}","()=>{CR.SAVE.set.light=1;CR.SAVE.set.fx=1;CR.setMode('title')}"]:
      await pg.evaluate(setup);await pg.wait_for_timeout(700)
    hubfs=await framestats()
    re_=await pg.evaluate("CR.renderErr")
    ok('visual_no_render_exceptions',re_ is None,re_)
    # 10) perf at 844x390 (phone layout, DPR 2): frame CPU (update+render) and fps across busy scenes
    await pg.evaluate("()=>{CR.startRun('glitch',2024);CR.GS.run.P.god=true;CR.giveItem('shotgun');CR.giveItem('rgb');window.BOT.on=true;const F=CR.GS.run.F;const r=F.rooms.filter(r=>r.kind=='normal').sort((a,b)=>b.spawns.length-a.spawns.length)[0];CR.goto(r.id);CR.GS.banner=null}")
    await pg.wait_for_timeout(500);await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(3000);p1=await pg.evaluate("CR.perfStats(true)")
    await pg.evaluate("()=>{const r=CR.GS.run;CR.goto(r.F.boss);r.P.y=110}");await pg.wait_for_timeout(500);await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(3000);p2=await pg.evaluate("CR.perfStats(true)")
    await pg.evaluate("()=>{window.BOT.on=false;CR.enterHub()}");await pg.wait_for_timeout(500);await pg.evaluate("CR.perfStats(true)");await pg.wait_for_timeout(2500);p3=await pg.evaluate("CR.perfStats(true)")
    R['_perf']={'room_fight':p1,'boss_fight':p2,'hub':p3}
    ok('perf_844x390_60fps',all(x['fps']>=55 and x['cpuAvg']<8 for x in (p1,p2,p3)),{'room':[p1['fps'],p1['cpuAvg'],p1['cpuP95']],'boss':[p2['fps'],p2['cpuAvg'],p2['cpuP95']],'hub':[p3['fps'],p3['cpuAvg'],p3['cpuP95']]})
    await ctx.close()
    import os
    sz=os.path.getsize('/workspace/crypt/dist/index.html')+sum(os.path.getsize(os.path.join(dp,f)) for dp,_,fs_ in os.walk('/workspace/crypt/dist/assets') if 'wallart' not in dp for f in fs_)  # v0.10 wall-art strips are lazy-loaded per room; budgeted in test_wallart if os.path.isdir('/workspace/crypt/dist/assets') else os.path.getsize('/workspace/crypt/dist/index.html')
    ok('build_size_under_1_5MB',sz<1.5e6,{'bytes':sz})
    await b.close()
  ok('no_console_errors',not ERRS,ERRS[:5])
  R['_meta']={'url':URL,'seconds':round(time.time()-t0,1),'passed':sum(1 for k,v in R.items() if k[0]!='_' and v['ok']),'total':sum(1 for k in R if k[0]!='_')}
  json.dump(R,open('/workspace/crypt/tests/test_output.json','w'),indent=1);print(R['_meta'])
  sys.exit(0 if R['_meta']['passed']==R['_meta']['total'] else 1)
asyncio.run(main())
