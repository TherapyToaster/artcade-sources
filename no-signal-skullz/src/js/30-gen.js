// ---------- state ----------
let props=[],pprojs=[],lights=[],secretSet=new Set(),hintSaid=new Set(),MW=24,MH=16,MHP=16,map,seen,secretAt,exitAt,cursedAt,insiderAt=-1,fx=[],hazards=[],exitOpen,ents,pickups,projs,parts,pops,P,stats,run,boss,FL,theme,state='title',runSeed=1776;
const qs=new URLSearchParams(location.search),fixedSeed=qs.get('seed')?((+qs.get('seed')|0)||1776):0;
function solid(x,y){x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0}
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
function shuffle(a,r=rnd){for(let i=a.length-1;i>0;i--){const j=(r()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function wpick(obj,r=rnd){let t=0;for(const k in obj)t+=obj[k];let x=r()*t;for(const k in obj){x-=obj[k];if(x<=0)return k}return Object.keys(obj)[0]}
function bfs(g,w,h,sx,sy){const d=new Int16Array(w*h).fill(-1),q=[sy*w+sx];d[q[0]]=0;for(let k=0;k<q.length;k++){const i=q[k],x=i%w,y=(i/w)|0;for(const[dx,dy]of N4){const j=(y+dy)*w+x+dx;if(!g[j]&&d[j]<0){d[j]=d[i]+1;q.push(j)}}}return d}
// ---------- persistence ----------
function load(k,def){try{return JSON.parse(localStorage.getItem(k))||def}catch(e){return def}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function crew(){return load('skullz_crew',{})}
function saveCrew(c){save('skullz_crew',c)}
function crewBonus(){return Math.min(25,Object.keys(crew()).length*5)}
const META_DEF={kills:0,elites:0,secrets:0,freed:0,buys:0,wins:0,bestFloor:0,runs:0,unlocked:[],loadout:{w:0,perk:''},daily:{},shake:1,seenUnlocks:[]};
function meta(){return Object.assign({},META_DEF,load('skullz_meta',{}))}
function saveMeta(m){save('skullz_meta',m)}
function checkUnlocks(m){const fresh=[];for(const u of UNLOCKS)if(!m.unlocked.includes(u.id)&&u.ok(m)){m.unlocked.push(u.id);fresh.push(u)}return fresh}
const unlocked=id=>meta().unlocked.includes(id);
// ---------- floor helpers ----------
const bossById=id=>BOSSES.find(b=>b.id==id);
// floors 3/6/9: the run's seeded Coty order; FINAL_FLOOR: The Glitch; run.special: the secret boss floor (No Insider Threat)
let bossFor=f=>run&&run.special&&f==run.floor?bossById(run.special):f%FINAL_FLOOR==0?bossById('glitch'):f%3==0?bossById((run&&run.bossOrder||BOSS_POOL)[((f/3)-1)%BOSS_POOL.length]):null;
// crew perks: every Coty you've freed (and kept in your crew) lends a perk. Daily runs ignore the crew for fairness.
function crewPerks(){if(run&&run.mode=='daily')return run.freed.map(n=>BOSSES.find(b=>b.freed==n)).filter(b=>b&&b.perk).map(b=>b.perk.id);const c=crew();return BOSSES.filter(b=>b.perk&&c[b.freed]).map(b=>b.perk.id)}
const perk=id=>crewPerks().includes(id);
function eatFood(P,n,name){if(P.hp>=P.maxhp)return false;const m=perk('feast')?1.5:1;P.hp=Math.min(P.maxhp,P.hp+n*m);msg('+'+Math.round(n*m)+' HEALTH ('+name+(m>1?' · FAT COTY APPROVES':'')+')')}
const isBoss=f=>!!bossFor(f);
let themeFor=f=>{const ff=((f-1)%FINAL_FLOOR)+1;return THEMES.find(t=>ff>=t.floors[0]&&ff<=t.floors[1])||THEMES[THEMES.length-1]};
function wallTex(x,y){const ws=theme.walls;return TILE[ws[(x*7+y*13)%ws.length]]||1}
function genMaze(f,force=[]){
  const cw=Math.min(18,8+f),ch=Math.min(12,6+((f+1)>>1)),w=cw*2+1,h=ch*2+1,g=new Uint8Array(w*h).fill(1),marks=[];
  const rk=new Array(w*h).fill(null);const vis=new Uint8Array(cw*ch),st=[[0,0]];vis[0]=1;g[w+1]=0;
  while(st.length){const[cx,cy]=st[st.length-1];const nb=N4.filter(([dx,dy])=>{const nx=cx+dx,ny=cy+dy;return nx>=0&&ny>=0&&nx<cw&&ny<ch&&!vis[ny*cw+nx]});
    if(!nb.length){st.pop();continue}const[dx,dy]=nb[(rnd()*nb.length)|0],nx=cx+dx,ny=cy+dy;vis[ny*cw+nx]=1;g[(cy*2+1+dy)*w+cx*2+1+dx]=0;g[(ny*2+1)*w+nx*2+1]=0;st.push([nx,ny])}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(g[y*w+x]&&((x&1)^(y&1))&&rnd()<.1)g[y*w+x]=0; // loops
  // room templates (stamped on odd-aligned spots, never over the start corner, never overlapping)
  const used=new Uint8Array(w*h),nT=2+Math.min(4,(f/2)|0)+((rnd()*2)|0)+force.length,kinds=[];
  for(let k=0;k<nT;k++){let id=k<force.length?force[k]:wpick(theme.rooms);if(k>=force.length&&kinds.filter(x=>x==id).length>=2)id=wpick(theme.rooms);
    if(id=='line'){const y=1+2*((rnd()*ch)|0);for(let x=1;x<w-1;x++)g[y*w+x]=0;kinds.push(id);continue}
    const T=ROOMS[id];const th=T.length,tw=T[0].length;if(tw>w-2||th>h-2)continue;
    for(let tries=0;tries<(k<force.length?40:12);tries++){const x0=1+2*((rnd()*((w-tw-1)/2+1))|0),y0=1+2*((rnd()*((h-th-1)/2+1))|0);if(x0+tw>w-1||y0+th>h-1||(x0<4&&y0<4))continue;
      let clash=false;for(let y=y0-1;y<=y0+th&&!clash;y++)for(let x=x0-1;x<=x0+tw;x++)if(used[y*w+x]){clash=true;break}if(clash)continue;
      for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const c=T[y][x],i=(y0+y)*w+x0+x;used[i]=1;rk[i]=id;g[i]=c=='#'||c=='S'?1:0;if(c!='.'&&c!='#')marks.push([i,c,id])}
      kinds.push(id);break}}
  return{g,w,h,marks,kinds,rk};
}
// boss arenas: return layout + boss spawn. Theme pass can add per-boss arenas here.
const ARENAS={
  throne(){const w=21,h=15,g=new Uint8Array(w*h).fill(1);for(let y=3;y<=13;y++)for(let x=1;x<=19;x++)g[y*w+x]=0;
    for(const[x,y]of[[5,5],[15,5],[5,11],[15,11],[10,11]])g[y*w+x]=2;g[w+10]=0;
    return{g,w,h,start:8*w+2,ex:8*w+20,pocket:w+10,sec:2*w+10,bx:14.5,by:8.5,face:0,
      items:[[2,4,'health'],[2,12,'ammo'],[18,4,'ammo'],[18,12,'shells'],[10,8,'health'],[3,8,'ammo'],[18,8,'cells']]}},
  void(){const w=27,h=19,g=new Uint8Array(w*h).fill(1);for(let y=3;y<=17;y++)for(let x=1;x<=25;x++)g[y*w+x]=0;
    for(const[x,y]of[[6,6],[20,6],[6,14],[20,14],[13,6],[13,14],[9,10],[17,10]])g[y*w+x]=2;g[w+13]=0;
    return{g,w,h,start:10*w+2,ex:10*w+26,pocket:w+13,sec:2*w+13,bx:16.5,by:10.5,face:0,
      items:[[2,4,'health'],[2,16,'health'],[24,4,'ammo'],[24,16,'shells'],[13,10,'cells'],[3,10,'ammo'],[24,10,'health'],[12,4,'ammo'],[14,16,'shells']]}},
  // Fat Coty's food court: wide room, donut pillars in two rows (food rains between them)
  court(){const w=23,h=15,g=new Uint8Array(w*h).fill(1);for(let y=3;y<=13;y++)for(let x=1;x<=21;x++)g[y*w+x]=0;
    for(const[x,y]of[[6,5],[11,5],[16,5],[6,11],[11,11],[16,11]])g[y*w+x]=2;g[w+11]=0;
    return{g,w,h,start:8*w+2,ex:8*w+22,pocket:w+11,sec:2*w+11,bx:15.5,by:8.5,face:0,
      items:[[2,4,'ammo'],[2,12,'shells'],[20,4,'ammo'],[20,12,'cells'],[3,8,'ammo']]}},
  // Toasty Coty's crater: round open bowl
  crater(){const w=23,h=19,g=new Uint8Array(w*h).fill(1),cx=11,cy=10;for(let y=3;y<h-1;y++)for(let x=1;x<w-1;x++)if(Math.hypot((x-cx)*.9,y-cy)<8.6)g[y*w+x]=0;
    for(const[x,y]of[[7,7],[15,7],[7,13],[15,13]])g[y*w+x]=2;g[w+11]=0;
    return{g,w,h,start:10*w+3,ex:10*w+21,pocket:w+11,sec:2*w+11,bx:14.5,by:10.5,face:0,
      items:[[4,8,'health'],[4,12,'ammo'],[18,8,'shells'],[18,12,'cells'],[11,15,'health'],[11,5,'ammo']]}},
  // Yellow Blankey's synthwave lot: long strip with truck props along the walls
  synth(){const w=27,h=13,g=new Uint8Array(w*h).fill(1);for(let y=2;y<=11;y++)for(let x=1;x<=25;x++)g[y*w+x]=0;
    for(const[x,y]of[[6,4],[13,4],[20,4],[6,9],[13,9],[20,9]])g[y*w+x]=2;g[w+13]=0;g[2*w+13]=1;
    return{g,w,h,start:6*w+2,ex:6*w+26,pocket:w+13,sec:2*w+13,bx:18.5,by:6.5,face:0,
      items:[[2,3,'health'],[2,10,'ammo'],[24,3,'shells'],[24,10,'cells'],[10,6,'ammo'],[16,7,'health']]}},
};
function spawnEnemy(type,x,y,o={}){const D=ENEMIES[type],f=run.floor,hpM=1+.16*(f-1);
  const e={t:type,D,x,y,hp:D.hp*hpM,spd:D.spd,r:D.r,s:D.s,cd:D.cd||0,hit:0,awake:!!o.awake,ph:rnd()*6,minion:!!o.minion,elite:null,ringT:0,hx:x,hy:y};e.max=e.hp;
  const ec=o.elite!=null?o.elite:(f>1&&!o.minion&&rnd()<Math.min(.3,.06+.02*f)*(FL.eliteMul||1));
  if(ec){const m=typeof ec=='object'?ec:ELITE_MODS[(rnd()*ELITE_MODS.length)|0];e.elite=m;e.hp*=2;e.max=e.hp;m.a(e);e.tex=eliteTex(D.spr,m.col)}
  ents.push(e);return e}
function makeBoss(B,x,y){const f=run.floor;let bm=1+.3*Math.max(0,((f/3)|0)-1);
  if(B.finale||B.secret)bm=1+.35*Math.max(0,((f/FINAL_FLOOR)|0)-1)+(B.secret?.1*((f/3)|0):0); // finale is tuned at its own HP, not floor-scaled
  return{t:'boss',B,x,y,hp:B.hp*bm,max:B.hp*bm,dm:bm,r:B.r,s:B.s,hit:0,awake:false,ph:0,phase:0,timers:[],bite:0,freed:false,name:B.n,fname:B.freed,spd:1}}
// v0.4 props + loot helpers
function addProp(k,x,y,o={}){const D=PROPS[k];const p=Object.assign({prop:1,k,D,x,y,hp:D.hp||0,hit:0,ph:rnd()*6,r:.34,opened:false},o);props.push(p);return p}
const BAND=f=>1+(((((f-1)%FINAL_FLOOR)+1)-1)/3|0)+3*((f-1)/FINAL_FLOOR|0); // 1..5 per run (+ more in endless)
const sortOwned=()=>P.owned.sort((a,b)=>WEAPONS[a].slot-WEAPONS[b].slot);
function rollWeapon(r=rnd,exclude=[],shop=false){const f=run.floor,b=BAND(f)+(shop?1:0);
  const c=WEAPONS.map((w,i)=>i).filter(i=>WEAPONS[i].tier<=b&&WEAPONS[i].kind!='melee'&&!P.owned.includes(i)&&!exclude.includes(i));
  if(!c.length)return -1;return c[(r()*c.length)|0]}
const WPN_AMMO={bul:50,sh:12,cell:8,rk:5};
function giveWeapon(w,fromFloor){const W=WEAPONS[w];if(!W)return;
  if(P.owned.includes(w)){if(W.amm){const n=Math.round(WPN_AMMO[W.amm]*P.amul);P[W.amm]+=n;msg('+'+n+' '+({bul:'BULLETS',sh:'SHELLS',cell:'CELLS',rk:'ROCKETS'})[W.amm]+' ('+W.n+')')}else gainSkullz(5);SFX.pick();return}
  P.owned.push(w);sortOwned();P.w=w;if(W.amm)P[W.amm]+=Math.round(WPN_AMMO[W.amm]*1.6);run.wfound=(run.wfound||0)+1;
  msg('NEW WEAPON: '+W.n+' — '+W.d+' (KEY '+(P.owned.indexOf(w)+1)+')');SFX.weapon();flash('#FFD400',.25);if(state=='play')pop(P.x+Math.cos(P.a),P.y+Math.sin(P.a),W.n,'#FFD400')}
function giveArmor(t){const A=ARMOR[t];if(P.at>=t&&P.ap>=A.ap){msg('ALREADY TOASTY ENOUGH ('+ARMOR[P.at].n+' '+Math.ceil(P.ap)+')');return false}
  P.at=Math.max(P.at,t);P.ap=Math.min(AP_CAP,Math.max(P.ap,A.ap));msg(A.n+'! '+Math.round(A.abs*100)+'% OF EVERY HIT GOES TO THE TOAST');SFX.armor();flash(A.col,.15)}
function chestLoot(p){const gold=p.D.chest==2||p.gold,f=run.floor,x=p.x,y=p.y,L=[];
  const n=gold?14+((rnd()*10)|0):5+((rnd()*6)|0)+f;
  for(let k=0;k<n;){const v=gold&&rnd()<.25?5:1;L.push({t:'skz',v});k+=v}if(gold&&rnd()<.35)L.push({t:'skz',v:25});
  const r=rnd();if(gold||r<.38){const w=rollWeapon();if(w>=0)L.push({t:'wpn',w});else L.push({t:'rockets'})}
  else if(r<.62)L.push({t:f>=9&&rnd()<.4?'armor2':'armor1'});else L.push({t:rnd()<.5?'ammo':'health'});
  if(gold&&rnd()<.5)L.push({t:f>=8?'armor3':'armor2'});
  for(const q of L){const a=rnd()*6.28,d=.25+rnd()*.45;let px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(solid(px,py)){px=x;py=y}pickups.push(Object.assign({x:px,y:py},q))}}
// v0.5.2: solid props (crates, barrels, CRTs, vendor) must never block the way. A solid prop is OK only if it stands in an
// open 3x3 room interior, at the end of a dead end (breakable ones), or (template props like the vendor/store crates)
// in a cell with 3+ open sides whose blocking doesn't cut off any walkable cell. Anything else is moved or removed.
function fixSolidProps(list,w,h,start){const open=i=>i>=0&&i<w*h&&!map[i];const n4=i=>[1,-1,w,-w].filter(d=>open(i+d)).length;
 const roomy=i=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!open(i+dy*w+dx))return false;return true};
 const cellOf=q=>((q.y|0)*w+(q.x|0));
 const count=blk=>{const seen=new Uint8Array(w*h);if(blk.has(start))return 0;const Q=[start];seen[start]=1;for(let k=0;k<Q.length;k++){const i=Q[k];for(const d of[1,-1,w,-w]){const j=i+d;if(open(j)&&!seen[j]&&!blk.has(j)){seen[j]=1;Q.push(j)}}}return Q.length};
 const keep=[],blk=new Set(),used=new Set(list.map(cellOf));
 for(const q of list){if(!q.D.solid){keep.push(q);continue}const c=cellOf(q),n=n4(c),brk=!!q.D.hp;
  const base=count(blk),cut=count(new Set([...blk,c]))<base-1;
  let ok=c!=start&&!cut&&(roomy(c)||(brk&&n==1)||(n>=3&&(q.D.vendor||q.tpl)));
  if(ok){keep.push(q);blk.add(c);continue}
  if(q.D.vendor||q.k=='crt'){ // relocate to the nearest open room interior
   let best=-1,bd=1e9;for(let i=0;i<w*h;i++){if(!open(i)||used.has(i)||i==start||!roomy(i))continue;const dd=Math.hypot(i%w-q.x,((i/w)|0)-q.y);if(dd<bd&&count(new Set([...blk,i]))>=count(blk)-1){bd=dd;best=i}}
   if(best>=0){used.add(best);q.x=best%w+.5;q.y=((best/w)|0)+.5;keep.push(q);blk.add(best);continue}}
  if(q.D.chest==null&&!q.D.vendor){ // crate/barrel/crt that can't stay: drop it (crates leave their loot roll to other crates)
   continue}keep.push(q)}
 return keep}
// v0.7.4 exit rule. A wall tile is a candidate when it has >=1 reachable open side and ALL its reachable open sides are at
// path distance >= EXIT_MIN * (deepest reachable cell). Maze floors also need it out of the spawn's line of sight and
// >= ~1/3 of the map diagonal away. Best = deepest (min side distance), then straight-line distance; small seeded pick among the top 3.
const EXIT_MIN=.6;
function losClear(g,w,ax,ay,bx,by,target){const L=Math.hypot(bx-ax,by-ay),n=Math.ceil(L*8);for(let k=1;k<n;k++){const t=k/n,x=ax+(bx-ax)*t,y=ay+(by-ay)*t,i=(y|0)*w+(x|0);if(i==target)return true;if(g[i])return false}return true}
function exitInfo(g,w,h,start,d,j){let mn=1e9,mxs=-1,best=-1;const x0=j%w,y0=(j/w)|0;for(const[dx,dy]of N4){const nx=x0+dx,ny=y0+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const k=ny*w+nx;if(g[k]||d[k]<0)continue;if(d[k]<mn)mn=d[k];if(d[k]>mxs){mxs=d[k];best=k}}return best<0?null:{mn,far:best}}
function pickExit(g,w,h,start,d,Sset,arena,keep=-1){let mx=0;for(let i=0;i<w*h;i++)if(!g[i]&&d[i]>mx)mx=d[i];
  const sx=start%w+.5,sy=((start/w)|0)+.5,diag=Math.hypot(w,h),C=[];
  const ok=(j,I)=>{const x=j%w,y=(j/w)|0;if(I.mn<EXIT_MIN*mx)return false;const eu=Math.hypot(x+.5-sx,y+.5-sy);if(eu<Math.min(arena?.5*w:diag/3,diag*.45))return false;if(!arena&&losClear(g,w,sx,sy,x+.5,y+.5,j))return false;return true};
  if(keep>=0){const I=exitInfo(g,w,h,start,d,keep);if(I&&ok(keep,I))return{ex:keep,far:I.far,mn:I.mn,mx}}
  const b=arena?0:1;for(let y=b;y<h-b;y++)for(let x=b;x<w-b;x++){const j=y*w+x;if(g[j]!=1||Sset.has(j)||j==start)continue;const I=exitInfo(g,w,h,start,d,j);if(!I||!ok(j,I))continue;
    C.push({ex:j,far:I.far,mn:I.mn,mx,sc:I.mn+.35*Math.hypot(x+.5-sx,y+.5-sy)})}
  if(!C.length)return null;C.sort((a,b)=>b.sc-a.sc);return C[(rnd()*Math.min(3,C.length))|0]}
function buildFloor(){
  const f=run.floor;seed=((runSeed*31+f*7919)%2147483646)+1;seed2=((runSeed*17+f*104729)%2147483646)+1;
  const B=bossFor(f);theme=themeFor(f);if(B){const AT=ARENA_THEMES[B.arena];theme=Object.assign({},theme,AT)}buildBg(theme);
  FL=Object.assign({},run.nextCurse?{curse:run.nextCurse}:{});if(FL.curse)FL.curse.a(FL);run.nextCurse=null;
  ents=[];pickups=[];projs=[];parts=[];pops=[];fx=[];hazards=[];props=[];pprojs=[];lights=[];secretSet=new Set();hintSaid=new Set();boss=null;secretAt=-1;cursedAt=-1;insiderAt=-1;exitOpen=true;
  let g,w,h,start,ex=-1,face=0,sec=-1,pocket=-1,cells=[],marks=[],kinds=[],Sset=new Set(),d,dS,far,rk=null;
  const force=[];if(!B&&f>=4&&f%3==1&&rnd()<.75)force.push('vendor');if(!B&&f>=2&&rnd()<.5)force.push('treasure');
  if(B){const A=ARENAS[theme.layout]();({g,w,h,start,ex,pocket,sec,face}=A);{const dA=bfs(g,w,h,start%w,(start/w)|0),E=pickExit(g,w,h,start,dA,new Set([sec,pocket]),true,ex);if(E)ex=E.ex}exitOpen=false;boss=makeBoss(B,A.bx,A.by);ents.push(boss);
    for(const[x,y,t]of A.items)if(!(t=='health'&&FL.noHealth))pickups.push({t,x:x+.5,y:y+.5});
    // arena braziers + skullz along the edges
    const open=[];for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(!g[y*w+x]&&Math.hypot(x-start%w,y-((start/w)|0))>3&&Math.hypot(x+.5-A.bx,y+.5-A.by)>2.5)open.push(y*w+x);
    shuffle(open);for(let k=0;k<Math.min(5,open.length);k++){const i=open[k];addProp('brazier',i%w+.5,((i/w)|0)+.5)}
    for(let k=5;k<Math.min(13,open.length);k++){const i=open[k];pickups.push({t:'skz',v:1,x:i%w+.5,y:((i/w)|0)+.5})}}
  else{
    for(let tries=0;tries<25;tries++){cells=[];sec=-1;pocket=-1;ex=-1;
    ({g,w,h,marks,kinds,rk}=genMaze(f,tries<12?force:[]));start=w+1;g[start]=0;
    Sset=new Set(marks.filter(m=>m[1]=='S').map(m=>m[0]));
    d=bfs(g,w,h,1,1);far=start;
    // v0.7.4: exit = a wall whose EVERY walkable side is far down the path (>=60% of the deepest reachable cell), not visible from spawn
    {const E=pickExit(g,w,h,start,d,Sset,false);if(!E)continue;ex=E.ex;far=E.far}
    for(let y=1;y<h;y+=2)for(let x=1;x<w;x+=2){const i=y*w+x;if(i!=start&&i!=far&&d[i]>=0)cells.push(i)}
    const dead=shuffle(cells.filter(i=>d[i]>2&&N4.filter(([dx,dy])=>!g[i+dy*w+dx]).length==1));
    if(dead.length){pocket=dead.shift();const x=pocket%w,y=(pocket/w)|0;for(const[dx,dy]of N4){const j=(y+dy)*w+x+dx;if(!g[j])sec=j}}
    if(sec<0){outer:for(const o of shuffle(cells.filter(i=>d[i]>2)))for(const[dx,dy]of N4){const x=o%w,y=(o/w)|0,wt=(y+dy)*w+x+dx,bx=x+2*dx,by=y+2*dy,bi=by*w+bx;
      if(!g[wt]||wt==ex||Sset.has(wt)||bx<1||by<1||bx>w-2||by>h-2||!g[bi])continue;if(N4.every(([ex2,ey])=>{const j=(by+ey)*w+bx+ex2;return j==wt||g[j]})){g[bi]=0;pocket=bi;sec=wt;break outer}}}
    if(sec>=0&&ex>=0&&!Sset.has(sec)){ // v0.7.4: re-check the exit with the secret wall + pocket closed (a deep dead end is often the pocket)
      const g3=g.slice();g3[sec]=1;if(pocket>=0)g3[pocket]=1;const d3=bfs(g3,w,h,1,1),S3=new Set([...Sset,sec]);let m3=0;for(let i=0;i<w*h;i++)if(!g3[i]&&d3[i]>m3)m3=d3[i];
      const I=exitInfo(g3,w,h,start,d3,ex);if(!I||I.mn<EXIT_MIN*m3){const E=pickExit(g3,w,h,start,d3,S3,false);if(!E)continue;ex=E.ex;far=E.far}
      break}}
    face=!g[w+2]?0:Math.PI/2;
    // reachability with the secret-vault walls opened (vault loot counts as reachable)
    {const g2=g.slice();for(const i of Sset)g2[i]=0;dS=bfs(g2,w,h,1,1)}
    const notS=j=>!Sset.has(j);
    // cursed door: a second exit at another far cell, only if the next floor is a normal floor
    if(!isBoss(f+1)&&!FL.curse&&f>1&&rnd()<.6){const cand=cells.filter(i=>i!=pocket&&d[i]>d[far]*.5&&Math.hypot(i%w-far%w,((i/w)|0)-((far/w)|0))>5);
      for(const c of shuffle(cand)){const fx=c%w,fy=(c/w)|0;for(const[dx,dy]of N4){const j=(fy+dy)*w+fx+dx;if(g[j]&&j!=ex&&j!=sec&&notS(j)&&fx+dx>0&&fy+dy>0&&fx+dx<w-1&&fy+dy<h-1){cursedAt=j;break}}if(cursedAt>=0)break}}
    // the INSIDER door: appears once you carry 3 insider shards (gold, leads to the secret boss floor)
    if(run.shards>=SHARDS_NEEDED&&!run.insiderDone){const cand=cells.filter(i=>i!=pocket&&d[i]>4);for(const c of shuffle(cand)){const fx2=c%w,fy=(c/w)|0;for(const[dx,dy]of N4){const j=(fy+dy)*w+fx2+dx;if(g[j]&&j!=ex&&j!=sec&&j!=cursedAt&&notS(j)&&fx2+dx>0&&fy+dy>0&&fx2+dx<w-1&&fy+dy<h-1){insiderAt=j;break}}if(insiderAt>=0)break}}
    // template marks (enemy nests, loot, props, traps, vendor). Vault marks use dS (vault opened).
    const taken=new Set([start,pocket]);let wPlaced=[];const near=(i)=>Math.hypot(i%w-1,((i/w)|0)-1);
    for(const[i,c,rid]of marks){const dd=rid=='svault'?dS[i]:d[i];if(i==pocket||dd<0||c=='S')continue;const x=i%w+.5,y=((i/w)|0)+.5;
      if((c=='e'||c=='E')&&dd<3)continue;taken.add(i);
      if(c=='e')spawnEnemy(wpick(theme.weights),x,y);else if(c=='E')spawnEnemy(wpick(theme.weights),x,y,{elite:f>1?ELITE_MODS[(rnd()*ELITE_MODS.length)|0]:false});
      else if(c=='p')pickups.push({t:shuffle(['ammo','shells','health','cells'])[0],x,y});else if(c=='b')pickups.push({t:'skz',x,y,v:3});
      else if(c=='c'){const mim=rid!='svault'&&f>=4&&rnd()<.12;addProp(rid=='svault'?'gchest':'chest',x,y,{mimic:mim})}
      else if(c=='w'){const ww=rollWeapon(rnd,wPlaced);if(ww>=0){wPlaced.push(ww);pickups.push({t:'wpn',w:ww,x,y})}else pickups.push({t:'skz',v:5,x,y})}
      else if(c=='x')addProp(rnd()<.25?'barrel':'crate',x,y,{tpl:1});else if(c=='l')addProp('brazier',x,y);else if(c=='s')addProp('spike',x,y,{t0:rnd()*2});
      else if(c=='v')addProp('vendor',x,y,{stock:null,tpl:1});
      else if(c=='k'){for(let q=0;q<3;q++)pickups.push({t:'skz',v:1,x:x+(rnd()-.5)*.6,y:y+(rnd()-.5)*.6});pickups.push({t:'skz',v:rnd()<.5?5:1,x,y})}}
    const open=shuffle(cells.filter(i=>i!=pocket&&d[i]>=5&&!taken.has(i)));
    const ne=Math.min(open.length,Math.round((5+f*2)*(FL.enemyMul||1))-Math.min(4,marks.filter(m=>m[1]=='e'||m[1]=='E').length));
    for(let k=0;k<ne;k++){const i=open[k];taken.add(i);spawnEnemy(wpick(theme.weights),i%w+.5,((i/w)|0)+.5)}
    const pk=shuffle(cells.filter(i=>!taken.has(i)));const kinds2=['health','ammo','ammo','shells','health','ammo','shells','health','cells','crumbs','rockets'];
    for(let k=0;k<Math.min(pk.length,4+f);k++){const i=pk[k],t=kinds2[k%kinds2.length];if(t=='health'&&FL.noHealth)continue;if(t=='rockets'&&!P.owned.includes(6))continue;taken.add(i);pickups.push({t,x:i%w+.5,y:((i/w)|0)+.5})}
    // v0.4: dungeon dressing — dead ends get crates/barrels and chests, corridors get skull trails, rooms get decor
    const free=()=>shuffle(cells.filter(i=>!taken.has(i)&&d[i]>=2));
    const deadEnds=shuffle(cells.filter(i=>!taken.has(i)&&d[i]>2&&N4.filter(([dx,dy])=>!g[i+dy*w+dx]).length==1));
    const nCh=(f==1?1:1+(rnd()<.5?1:0)),nCr=2+((rnd()*3)|0)+(f>6?1:0);
    for(let k=0;k<nCh&&deadEnds.length;k++){const i=deadEnds.pop();taken.add(i);addProp('chest',i%w+.5,((i/w)|0)+.5,{mimic:f>=4&&rnd()<.12})}
    for(let k=0;k<nCr&&deadEnds.length;k++){const i=deadEnds.pop();taken.add(i);addProp(rnd()<.3?'barrel':'crate',i%w+.5,((i/w)|0)+.5)}
    // v0.5.2: solid props only where you can walk around them (open room interior) or at the end of a dead end
    const n4=i=>N4.filter(([dx,dy])=>!g[i+dy*w+dx]).length,roomy=i=>{for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(g[i+dy*w+dx])return false;return true};
    if(f==1){const c1=cells.filter(i=>!taken.has(i)&&d[i]>=3&&d[i]<=12&&(roomy(i)||n4(i)==1));if(c1.length){const i=c1[0];taken.add(i);addProp('crate',i%w+.5,((i/w)|0)+.5)}}
    // a weapon lying on the floor every normal floor (if the template didn't already give one)
    if(!wPlaced.length){const ww=rollWeapon(rnd);const c2=free().filter(i=>d[i]>=(f==1?4:6)&&d[i]<=(f==1?14:99));if(ww>=0&&c2.length){const i=c2[0];taken.add(i);pickups.push({t:'wpn',w:ww,x:i%w+.5,y:((i/w)|0)+.5})}}
    // armor on the floor sometimes
    if(rnd()<.3+f*.02){const c3=free();if(c3.length){const i=c3[0];taken.add(i);pickups.push({t:f>=10&&rnd()<.3?'armor2':'armor1',x:i%w+.5,y:((i/w)|0)+.5})}}
    // skull trails: little lines of small skullz down corridors
    const nTr=3+((f/3)|0);for(const i of free().slice(0,nTr)){const dirs=N4.filter(([dx,dy])=>!g[i+dy*w+dx]);if(!dirs.length)continue;const[dx,dy]=dirs[(rnd()*dirs.length)|0];
      let x=i%w+.5,y=((i/w)|0)+.5;for(let q=0;q<5;q++){const ci=((y|0)*w)+(x|0);if(g[ci]||ci==sec)break;pickups.push({t:'skz',v:q==4&&rnd()<.3?5:1,x,y});x+=dx*.5;y+=dy*.5}}
    // decor + light sources
    const nDec=3+((f/2)|0);for(let q=0;q<nDec;q++){const k=wpick(theme.props||{brazier:1}),c4=free().filter(i=>!PROPS[k].solid||roomy(i));if(!c4.length)continue;const i=c4[0];taken.add(i);addProp(k,i%w+.5,((i/w)|0)+.5)}
  }
  MW=w;MH=h;MHP=h;map=new Int8Array(w*h);seen=new Uint8Array(w*h);setupLook(f,B,rk,w); // v0.5: per-floor look (walls mix, floor, ceiling/sky)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(g[i])map[i]=g[i]==2?TILE[theme.pillar]||mixWall(x,y):(x>0&&y>0&&x<w-1&&y<h-1&&rnd()<.06&&!Sset.has(i))?8:mixWall(x,y)}
  buildSkyMask(g,w,h);
  exitAt=ex;map[ex]=exitOpen?9:8;if(cursedAt>=0)map[cursedAt]=10;if(insiderAt>=0)map[insiderAt]=TILE.insiderdoor;
  for(const i of Sset){secretSet.add(i);map[i]=hollowTile()}
  if(sec>=0){secretAt=sec;secretSet.add(sec);map[sec]=hollowTile();pickups.push({t:'halo',x:pocket%w+.5,y:((pocket/w)|0)+.5});const px=pocket%w+.5,py=((pocket/w)|0)+.5;
    if(!B&&!run.insiderDone&&run.shards<SHARDS_NEEDED){pickups.push({t:'ishard',x:px+.28,y:py+.28})}
    if(!B&&rnd()<.5)addProp('gchest',px-.22,py+.22);
    if(!B&&f==5&&!run.truck){run.truck=1;pickups.push({t:'truck',x:px-.25,y:py-.25})}} // easter egg: THE TOASTER (stainless truck) in floor 5's secret pocket
  pickups=pickups.filter(p=>!map[(p.y|0)*w+(p.x|0)]);props=props.filter(p=>!map[(p.y|0)*w+(p.x|0)]); // safety: nothing inside walls
  props=fixSolidProps(props,w,h,start); // v0.5.2: no solid prop may block a corridor, doorway or chokepoint
  for(const p of props)if(p.D.light){const[r,g2,b,R,I]=p.D.light;lights.push({x:p.x,y:p.y,r,g:g2,b,R,I,ph:p.ph,src:p})}
  FL.baseFog=FL.fog||0;P.shield=perk('blankey')?30:0;P.slowT=0;P.lockT=0;P.lowMsg=0;
  P.x=start%w+.5;P.y=((start/w)|0)+.5;P.a=face;P.cd=0;P.flash=0;P.freedT=0;P.hurtT=0;P.calm=0;
  stats={kills:0,total:ents.length,secret:0,glitch:.6,rooms:kinds,secretsTotal:secretSet.size};
}
function synOn(id){return P.syn.includes(id)}
function tagCount(tag){let n=0;for(const u of UPS)if(u.tag==tag)n+=P.ups[u.id]||0;return n}
function refreshSyn(){const was=P.syn.slice();P.syn=SYNERGIES.filter(s=>tagCount(s.tag)>=s.need).map(s=>s.id);const fresh=P.syn.filter(s=>!was.includes(s));
  for(const id of fresh){const s=SYNERGIES.find(x=>x.id==id);if(id=='marrow'){P.maxhp+=30;P.hp+=30;P.dmg*=1.1}if(id=='overclock'){P.rof*=.85;P.crit+=.1}if(id=='sainted')P.revive=1;msg('SYNERGY: '+s.n+'!');SFX.secret()}return fresh}
function giveUp(u){u.a(P);P.ups[u.id]=(P.ups[u.id]||0)+1;refreshSyn()}
function upgradePool(){return UPS.filter(u=>(P.ups[u.id]||0)<(u.max||9)&&(!u.ok||u.ok(P)))}
function newRun(mode='standard'){
  const M=meta();run={mode,wfound:0,chests:0,crates:0,shards:0,special:null,specialNext:false,insiderDone:false,mean:false,floor:1,kills:0,elites:0,secrets:0,freed:[],bonesTotal:0,buys:0,cursed:0,t0:performance.now(),time:0,nextCurse:null,won:false};
  if(mode=='daily'){const d=today();run.day=d;run.practice=!!(M.daily[d]&&M.daily[d].counted);if(!run.practice){M.daily[d]=Object.assign({best:0,tries:0},M.daily[d]||{},{counted:1});saveMeta(M)}runSeed=strHash('SKULLZ-DAILY-'+d)}else runSeed=fixedSeed||((Math.random()*1e9)|0)+1;
  run.seed=runSeed;{let s3=(runSeed%2147483646)+1;const r3=()=>(s3=s3*16807%2147483647)/2147483647;run.bossOrder=shuffle(BOSS_POOL.slice(),r3)}
  const mh=100+(mode=='daily'?0:crewBonus());
  P={x:1.5,y:1.5,a:0,look:0,hp:mh,maxhp:mh,bul:AMMO_START.bul,sh:AMMO_START.sh,cell:0,rk:0,ap:0,at:0,mag:0,w:0,owned:[4,0],cd:0,flash:0,god:false,dmg:1,rof:1,spd:1,pel:0,leech:0,armor:1,crit:0,pierce:0,sight:false,amul:1,
     bones:0,bonus:0,regen:0,zap:0,sgdmg:1,revive:0,extraCard:0,ups:{},syn:[],kick:0,shake:0,hurtT:0,calm:0};
  sortOwned();
  if(mode=='daily'){P.w=(runSeed&1)?0:4;}
  if(mode!='daily'){if(M.unlocked.includes('wpn_rail')){P.owned.push(3);sortOwned();P.cell=AMMO_START.cell}
    const L=M.loadout||{};const wu=UNLOCKS.find(u=>u.kind=='weapon'&&u.w==L.w&&M.unlocked.includes(u.id));if(wu){if(!P.owned.includes(wu.w)){P.owned.push(wu.w);sortOwned()}P.w=wu.w;const am=WEAPONS[wu.w].amm;P[am]=Math.round(P[am]*1.5)+(am=='cell'?6:0)}
    const pu=UNLOCKS.find(u=>u.kind=='perk'&&u.id==L.perk&&M.unlocked.includes(u.id));if(pu){giveUp(UPS.find(x=>x.id==pu.u))}}
  buildFloor();
}
