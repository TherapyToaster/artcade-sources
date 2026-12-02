"""v0.4.1 tests: breakable in-room obstacle props (2-3 shots per hero, passable after shatter, hub safe),
physical held guns (drawn, aim-rotated, muzzle-spawned shots, sprite swaps on weapon pickup).
Usage: python3 tests/test_v041.py [URL]"""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):R[name]={'ok':bool(cond),'info':info};print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info)[:420]))
SETUP="""(hero,seed)=>{CR.startRun(hero,seed);const r=CR.GS.run;r.ents.length=0;r.room.cleared=true;r.ebul=[];r.P.x=40;r.P.y=120;r.P.god=true;r.P.wpn=null;r.P.cd=0;CR.GS.banner=null;CR.GS.heroIntro=null;CR.setTerrain([]);CR.addProps([]);return true}"""
async def main():
  t0=time.time()
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
    ctx=await b.new_context(viewport={'width':1280,'height':720});pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(str(e)));pg.on('console',lambda m:m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.evaluate("localStorage.clear()");await pg.reload();await pg.wait_for_timeout(600)
    v=await pg.evaluate("CR.VERSION");ok('v041_version',str(v).startswith('0.4') or str(v).startswith('0.5') or str(v).startswith('0.6') or str(v).startswith('0.7') or (str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)
    # sprites: guns + cracks
    sp=await pg.evaluate("""()=>{const S=CR.SPR||window.SPR,m=[];for(const k of['g_toasty','g_butter','g_glitch','g_pyrite','g_toastgun','g_beam','g_crumbler','g_bagel','crack1','crack2'])if(!S||!S[k])m.push(k);return{miss:m,n:S&&Object.keys(S).filter(k=>k.startsWith('g_')).length}}""")
    ok('v041_gun_and_crack_sprites',not sp['miss'] and sp['n']>=8,sp)
    # generation: doors, spawns, pickups stay reachable with every obstacle intact (60 seeds x 4 floors)
    g=await pg.evaluate("""()=>{let errs=[],doorBlk=0,nProp=0,floors=0;for(let s=1;s<=60;s++)for(let f=1;f<=4;f++){floors++;const F=CR.genFloor(s,f,CR.itemPool(),new Set());const e=CR.validateFloor(F);if(e.length)errs.push(s+':'+f+':'+e[0]);
      for(const r of F.rooms){nProp+=(r.props||[]).length;for(const p of r.props||[]){for(const d in r.doors){const D={n:[6,0],s:[6,6],w:[0,3],e:[12,3]}[d];if(p.x==D[0]&&p.y==D[1])doorBlk++}}
        for(const d in r.doors){const D={n:[6,0],s:[6,6],w:[0,3],e:[12,3]}[d];if(r.grid[D[1]*13+D[0]])doorBlk++}}}
      return{errs:errs.slice(0,4),nerr:errs.length,doorBlk,nProp,floors}}""")
    ok('v041_gen_doors_never_blocked',g['nerr']==0 and g['doorBlk']==0 and g['nProp']>200,g)
    # hits-to-break per hero: a single primary shot of each hero takes 2-3 hits on screen, crate, table, and a tombstone
    hb=await pg.evaluate("""async()=>{const out={};const kinds=['screen','crate','table','tomb'];
      for(const h of['toasty','butter','glitch','pyrite']){
        for(const kind of kinds){
          (%s)(h,30);const r=CR.GS.run,P=r.P,R=r.room;
          let p;if(kind=='tomb'){R.grid[3*13+8]=2;R._furnInit=0;R.furn=null;R.floors=R.floors||[];const c=document.createElement('canvas');c.width=32;c.height=32;R.floors[3*13+8]=c;R.pl=null;R.props=[];CR.initRoomProps(R);p=(R.furn||[]).find(q=>q.x==8&&q.y==3)}
          else{CR.addProps([[kind,8,3]]);p=CR.liveProps().find(q=>q.k==kind)}
          P.x=(5+1)*16+8;P.y=(3+1)*16+8;P.aim=[1,0];P.wpn=null;let n=0,hps=[],cracked=0;
          while(p&&!p.dead&&n<8){r.shots.length=0;P.cd=0;
            r.shots.push({x:P.x+10,y:P.y,vx:P.shotSpd,vy:0,r:P.size,dmg:P.dmg,life:50,pierce:0,bounce:0,bounced:false,hit:new Set(),golden:false,col:'#fff',ghost:false});
            CR.step(16);n++;hps.push(+p.hp.toFixed(2));if(p.hp<p.maxhp&&p.hp>0)cracked++}
          const i=p?p.y*13+p.x:0;
          out[h+'_'+kind]={n,hps,dead:!!(p&&p.dead),sgrid:!!R.sgrid[i],bSolid:p?CR.bulletSolid(p.px,p.py):null,cracked,dmg:P.dmg,max:p&&p.maxhp,k:p&&p.k}}}
      return out}"""%SETUP)
    def good(h,k):
      x=hb[h+'_'+k];return x['dead'] and 2<=x['n']<=3 and not x['sgrid'] and not x['bSolid'] and x['cracked']>=1
    allg=all(good(h,k) for h in('toasty','butter','glitch','pyrite') for k in('screen','crate','table','tomb'))
    ok('v041_hits_to_break_per_hero',allg,hb)
    # passability: after shatter, player can walk through the tile and shots pass; rubble decal is on the floor
    pa=await pg.evaluate("""async()=>{(%s)('toasty',31);const r=CR.GS.run,P=r.P,R=r.room;CR.addProps([['crate',6,3]]);const p=CR.liveProps()[0];
      const blocked=!!R.sgrid[3*13+6]&&CR.bulletSolid(p.px,p.py);
      CR.hitProp(p,99,{bomb:1});
      const open=!R.sgrid[3*13+6]&&!CR.bulletSolid(p.px,p.py);
      P.x=p.px;P.y=p.py;P.vx=0;P.vy=0;CR.step(4);
      const walked=Math.hypot(P.x-p.px,P.y-p.py)<8;
      const bg=R.bg.getContext('2d').getImageData(((6+1)*16+8)*CR.HD,((3+1)*16+10)*CR.HD,1,1).data;
      return{blocked,open,walked,dead:p.dead,shards:CR.GS.fx.filter(f=>f.k=='shard').length,px:P.x,py:P.y}}"""%SETUP)
    ok('v041_passable_after_break',pa['blocked'] and pa['open'] and pa['walked'] and pa['dead'] and pa['shards']>=8,pa)
    # heavy / explosive breaks instantly; enemy bullets only chip (3 shots leave it standing, many eventually break)
    he=await pg.evaluate("""async()=>{(%s)('toasty',32);const r=CR.GS.run;CR.addProps([['screen',8,3],['crate',6,3],['table',4,3]]);
      const a=CR.liveProps().find(p=>p.k=='screen'),b=CR.liveProps().find(p=>p.k=='crate'),c=CR.liveProps().find(p=>p.k=='table');
      CR.hitProp(a,4,{bomb:1});CR.hitProp(b,5,'boom');
      const insta=a.dead&&b.dead;
      let chip=[];for(let i=0;i<3;i++)CR.hitProp(c,3);chip.push({hp:c.hp,dead:!!c.dead});
      let n=3;while(!c.dead&&n<20){CR.hitProp(c,3);n++}
      return{insta,chip3:chip[0],enemyHits:n,enemyDead:!!c.dead,chipAlive:!chip[0]['dead']&&chip[0]['hp']>4}}"""%SETUP)
    ok('v041_heavy_instant_enemy_chips',he['insta'] and he['chipAlive'] and he['enemyDead'] and he['enemyHits']>=9,he)
    # flipped table still breaks in 2-3 shots (flip must not tank the HP) and blocks bullets until then
    ft=await pg.evaluate("""async()=>{(%s)('toasty',33);const r=CR.GS.run,P=r.P;CR.addProps([['table',8,3]]);const p=CR.liveProps()[0];
      const pass=CR.bulletSolid(p.px,p.py);CR.flipTable(p);const blk=CR.bulletSolid(p.px,p.py);const hp=p.hp;
      P.x=(5+1)*16+8;P.y=(3+1)*16+8;P.aim=[1,0];let n=0;while(!p.dead&&n<8){r.shots.length=0;P.cd=0;
        r.shots.push({x:P.x+10,y:P.y,vx:P.shotSpd,vy:0,r:P.size,dmg:P.dmg,life:50,pierce:0,bounce:0,bounced:false,hit:new Set(),golden:false,col:'#fff',ghost:false});CR.step(16);n++}
      return{pass:!pass,blk,hp,n,dead:p.dead,open:!r.room.sgrid[3*13+8]}}"""%SETUP)
    ok('v041_flipped_table_breaks_in_2_3',ft['pass'] and ft['blk'] and ft['hp']==7 and 2<=ft['n']<=3 and ft['dead'] and ft['open'],ft)
    # hub town decor is NOT breakable: grid stays, no furn conversion, tiles stay solid
    hu=await pg.evaluate("""()=>{CR.enterHub();const R=CR.GS.hub.room;const cells=[];for(let i=0;i<91;i++)if(R.grid[i])cells.push(R.grid[i]);
      const tombs=cells.filter(v=>v==1||v==2||v==3).length;const g2=R.grid[0*13+5];
      return{kind:R.kind,furn:R.furn||null,init:!!R._furnInit,nSolid:cells.length,tombs,g2,theme:'hub'}}""")
    ok('v041_hub_props_unaffected',hu['kind']=='hub' and not hu['furn'] and not hu['init'] and hu['nSolid']>=10 and hu['tombs']>=2 and hu['g2']==2,hu)
    # guns: drawn (sprite + info), angle follows aim in all quadrants, muzzle spawn, sprite changes on weapon pickup
    gn=await pg.evaluate("""async()=>{(%s)('toasty',40);const r=CR.GS.run,P=r.P;P.x=80;P.y=80;P.aim=[1,0];
      const sprites={};for(const h of['toasty','butter','glitch','pyrite']){(%s)(h,41);CR.GS.run.P.aim=[1,0];sprites[h]=CR.gunInfo()}
      (%s)('toasty',42);const P2=CR.GS.run.P;P2.x=80;P2.y=80;
      const angs={};for(const[ax,ay,name] of[[1,0,'r'],[-1,0,'l'],[0,-1,'u'],[0,1,'d'],[1,-1,'ur']]){P2.aim=[ax,ay];const g=CR.gunInfo();angs[name]={ang:g.ang,aim:g.aim,muzzle:g.muzzle,hand:g.hand}}
      P2.aim=[1,0];P2.cd=0;P2.wpn=null;P2.gunKick=0;const r2=CR.GS.run;r2.shots.length=0;const g0=CR.gunInfo();CR.fire(1,0);
      const sh=r2.shots[0],kick=P2.gunKick,shotN=r2.shots.length;const dM=Math.hypot(sh.x-g0.muzzle[0],sh.y-g0.muzzle[1]),dB=Math.hypot(sh.x-P2.x,sh.y-P2.y);
      const shot0=[+sh.x.toFixed(2),+sh.y.toFixed(2)];
      const before=CR.gunId(P2);r2.picks.push({t:'wpn',id:'toastgun',x:P2.x,y:P2.y,ammo:10});CR.step(8);const after=CR.gunId(P2);P2.wpn='beam';const beam=CR.gunId(P2);
      const ids=['toastgun','beam','crumbler','bagel'].map(k=>({k,spr:CR.GUNS[k].spr,ok:!!(CR.SPR||window.SPR)[CR.GUNS[k].spr]}));
      return{sprites,angs,dM,dB,shotN,kick,before,after,beam,ids,muzzle:g0.muzzle,shot:shot0,body:[P2.x,P2.y]}}"""%(SETUP,SETUP,SETUP))
    sprites_ok=all(gn['sprites'][h]['id']==h and gn['sprites'][h]['spr']=='g_'+h for h in('toasty','butter','glitch','pyrite'))
    import math
    def ang_ok(name,expect):
      a=gn['angs'][name]['ang'];return abs(((a-expect)+math.pi)%(2*math.pi)-math.pi)<0.15
    angs_ok=ang_ok('r',0) and ang_ok('l',math.pi) and ang_ok('u',-math.pi/2) and ang_ok('d',math.pi/2)
    # muzzle is clearly away from body, shot closer to muzzle than to body
    muz_ok=gn['dM']<gn['dB'] and gn['dB']>6 and gn['dM']<10
    swap_ok=gn['before']=='toasty' and gn['after']=='toastgun' and gn['beam']=='beam' and all(x['ok'] for x in gn['ids'])
    ok('v041_gun_drawn_per_hero',sprites_ok,gn['sprites'])
    ok('v041_gun_angle_follows_aim',angs_ok,gn['angs'])
    ok('v041_gun_muzzle_spawns_shots',muz_ok and gn['shotN']>=1 and gn['kick']>0,{'dM':gn['dM'],'dB':gn['dB'],'shot':gn['shot'],'muzzle':gn['muzzle'],'kick':gn.get('kick'),'err':gn})
    ok('v041_gun_sprite_swaps_on_weapon',swap_ok,{'before':gn['before'],'after':gn['after'],'beam':gn['beam'],'ids':gn['ids']})
    # no console errors
    ok('v041_no_console_errors',not ERRS,ERRS[:6])
    await ctx.close();await b.close()
  rep={'url':URL,'seconds':round(time.time()-t0,1),'passed':sum(1 for v in R.values() if v['ok']),'total':len(R),'results':R,'errors':ERRS}
  open('/workspace/crypt/tests/test_v041_output.json','w').write(json.dumps(rep,indent=2));print(rep['passed'],'/',rep['total'],'in',rep['seconds'],'s')
  if rep['passed']!=rep['total']:sys.exit(1)
asyncio.run(main())
