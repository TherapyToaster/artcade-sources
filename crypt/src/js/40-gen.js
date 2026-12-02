// ---- floor generation (Isaac-style grid) + room layouts ----
const GW=9,GH=8,DIRS={n:[0,-1],s:[0,1],w:[-1,0],e:[1,0]},OPP={n:'s',s:'n',w:'e',e:'w'};
const DOOR_TILE={n:[6,0],s:[6,6],w:[0,3],e:[12,3]}; // interior (13x7) tile right inside each door
const TEMPLATES=[
 null,
 [".............","..x.......x..",".............",".............",".............","..x.......x..","............."],
 [".............",".............",".....xxx.....",".....xxx.....",".....xxx.....",".............","............."],
 ["xx.........xx","x...........x",".............",".............",".............","x...........x","xx.........xx"],
 [".............",".xxx.....xxx.",".............",".....x.x.....",".............",".xxx.....xxx.","............."],
 [".............","...xx...xx...","...x.....x...",".............","...x.....x...","...xx...xx...","............."],
 [".............","..x..x.x..x..",".............","..x.......x..",".............","..x..x.x..x..","............."],
 ["....x...x....","....x...x....",".............",".............",".............","....x...x....","....x...x...."],
 [".............",".x.x.....x.x.",".............","....x...x....",".............",".x.x.....x.x.","............."],
];
function genFloor(seed,floor,pool,used){const R=RNG(hash(seed+':floor:'+floor));const N=floor==1?8+R.int(3):10+R.int(3);let tries=0;
 while(true){tries++;const g=new Map(),key=(x,y)=>x+','+y;const sx=4,sy=4;g.set(key(sx,sy),{gx:sx,gy:sy,d:0});const q=[[sx,sy]];const ends=[];
  while(q.length&&g.size<N){const[cx,cy]=q.shift();let added=0;for(const d of R.shuffle(['n','s','w','e'])){const[dx,dy]=DIRS[d],nx=cx+dx,ny=cy+dy;
    if(nx<0||ny<0||nx>=GW||ny>=GH||g.has(key(nx,ny))||g.size>=N)continue;let nb=0;for(const[ax,ay]of Object.values(DIRS))if(g.has(key(nx+ax,ny+ay)))nb++;
    if(nb>1||R()<.5)continue;g.set(key(nx,ny),{gx:nx,gy:ny,d:g.get(key(cx,cy)).d+1});q.push([nx,ny]);added++}
   if(!added&&(cx!=sx||cy!=sy))ends.push(key(cx,cy))}
  if(g.size<N&&tries<400)continue;
  // dead ends = exactly one neighbour
  const nbs=k=>{const r=g.get(k);let n=0;for(const[ax,ay]of Object.values(DIRS))if(g.has(key(r.gx+ax,r.gy+ay)))n++;return n};
  const dead=[...g.keys()].filter(k=>k!=key(sx,sy)&&nbs(k)==1);if(dead.length<3&&tries<400)continue;
  dead.sort((a,b)=>g.get(b).d-g.get(a).d);const bossK=dead[0];if(g.get(bossK).d<3&&tries<400)continue;
  // boss room must not touch the start room
  const rest=R.shuffle(dead.slice(1));const treasK=rest[0],shopK=rest[1];
  const rooms=[];const idOf=new Map();for(const[k,c]of g){const r={id:rooms.length,gx:c.gx,gy:c.gy,dist:c.d,kind:k==key(sx,sy)?'start':k==bossK?'boss':k==treasK?'treasure':k==shopK?'shop':'normal',doors:{},secretDoors:{},seed:R.int(1e9)};idOf.set(k,r.id);rooms.push(r)}
  for(const r of rooms)for(const d in DIRS){const[dx,dy]=DIRS[d];const k=key(r.gx+dx,r.gy+dy);if(idOf.has(k))r.doors[d]=idOf.get(k)}
  // secret room: empty cell touching the most rooms (not the boss room)
  let best=null,bestN=0;for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){if(g.has(key(x,y)))continue;let n=0,bad=false;for(const d in DIRS){const[dx,dy]=DIRS[d];const k=key(x+dx,y+dy);if(g.has(k)){if(k==bossK)bad=true;n++}}
   if(!bad&&n>bestN+(R()<.3?0:0)){best=[x,y];bestN=n}}
  if(best){const s={id:rooms.length,gx:best[0],gy:best[1],dist:99,kind:'secret',doors:{},secretDoors:{},seed:R.int(1e9)};rooms.push(s);
   for(const d in DIRS){const[dx,dy]=DIRS[d];const k=key(s.gx+dx,s.gy+dy);if(idOf.has(k)){const o=rooms[idOf.get(k)];s.secretDoors[d]=o.id;o.secretDoors[OPP[d]]=s.id}}}
  for(const r of rooms)fillRoom(r,floor,R,pool,used);
  return{seed,floor,rooms,start:idOf.get(key(sx,sy)),boss:idOf.get(bossK),tries}}}
function reachable(grid,from){const seen=new Uint8Array(91),q=[from];seen[from[1]*13+from[0]]=1;let n=0;
 while(q.length){const[x,y]=q.pop();n++;for(const[dx,dy]of Object.values(DIRS)){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>12||ny>6)continue;const i=ny*13+nx;if(seen[i]||grid[i])continue;seen[i]=1;q.push([nx,ny])}}return seen}
function makeLayout(R,kind){if(kind!='normal'){const grid=new Uint8Array(91);if(kind=='boss'){for(const[x,y]of[[1,1],[11,1],[1,5],[11,5]])grid[y*13+x]=2}return grid}
 for(let attempt=0;attempt<12;attempt++){const grid=new Uint8Array(91);const t=R()<.35?null:R.pick(TEMPLATES);const prop=R()<.25?2:1;
  if(t){for(let y=0;y<7;y++)for(let x=0;x<13;x++)if(t[y][x]=='x')grid[y*13+x]=prop}
  else{for(let y=0;y<4;y++)for(let x=0;x<7;x++)if(R()<.12){for(const[mx,my]of[[x,y],[12-x,y],[x,6-y],[12-x,6-y]])grid[my*13+mx]=prop}}
  // keep door lanes clear
  for(const d in DOOR_TILE){const[x,y]=DOOR_TILE[d];grid[y*13+x]=0;const[dx,dy]=DIRS[OPP[d]];grid[(y+dy)*13+x+dx]=0}
  const seen=reachable(grid,DOOR_TILE.n);if(!Object.values(DOOR_TILE).every(([x,y])=>seen[y*13+x]))continue;
  // fill pockets that cannot be reached from the doors (so nothing ever spawns or drops somewhere unreachable)
  let free=0;for(let i=0;i<91;i++){if(!grid[i]&&!seen[i])grid[i]=prop;if(!grid[i])free++}if(free<45)continue;return grid}
 return new Uint8Array(91)}
function centerTile(grid){let best=[6,3],bd=99;for(let y=0;y<7;y++)for(let x=0;x<13;x++){if(grid[y*13+x])continue;const d=Math.abs(x-6)+Math.abs(y-3)*1.2;if(d<bd){bd=d;best=[x,y]}}return best}
function fillRoom(r,floor,R,pool,used){const RR=RNG(r.seed);r.grid=makeLayout(RR,r.kind);r.center=centerTile(r.grid);r.spawns=[];r.pickups=[];r.cleared=r.kind!='normal'&&r.kind!='boss';
 if(r.kind=='normal'){let budget=3+floor+RR.int(2)+(r.dist>3?1:0);const types=Object.keys(ENEMIES).filter(k=>ENEMIES[k].w>0&&(ENEMIES[k].fl||[1]).includes(Math.min(floor,MAX_FLOOR)));const free=[];
  for(let y=0;y<7;y++)for(let x=0;x<13;x++){if(r.grid[y*13+x])continue;let ok=true;for(const d in DOOR_TILE){const[dx,dy]=DOOR_TILE[d];if(Math.abs(dx-x)+Math.abs(dy-y)<4)ok=false}if(ok)free.push([x,y])}
  if(floor>1&&r.dist>=2&&RR()<.24){r.arena=1;budget+=2}
  RR.shuffle(free);const theme=RR.pick(types);while(budget>0&&free.length){const tp=RR()<.4?theme:RR.pick(types);const[x,y]=free.pop();r.spawns.push({t:tp,x,y,champ:floor>1&&RR()<.12+.03*floor});budget-=['slop','ragetoaster','jamjar','spambot','doomscroll','sock','fork','popup','heavy'].includes(tp)?2:1}}
 if(r.kind=='boss')r.spawns.push({t:'boss',x:6,y:2,boss:FLOOR_BOSS[floor]||'fat0'});
 const take=()=>{const avail=pool.filter(k=>!used.has(k));const k=avail.length?RR.pick(avail):'crust';used.add(k);return k};
 if(r.kind=='treasure'){r.pickups.push({t:'item',id:take(),x:6,y:3,ped:1});if(RR()<.45)r.pickups.push({t:'wpn',id:RR.pick(WEAPON_IDS),x:9,y:4,ped:1})}
 if(r.kind=='shop'){r.pickups.push({t:'item',id:take(),x:3,y:3,price:15,ped:1},{t:'item',id:take(),x:6,y:3,price:15,ped:1},{t:'item',id:take(),x:9,y:3,price:15,ped:1},{t:'heart',x:6,y:5,price:3,ped:1})}
 if(r.kind=='secret'){for(let i=0;i<7+RR.int(5);i++)r.pickups.push({t:'coin',x:3+RR.int(7),y:2+RR.int(3),v:1,jx:RR.int(10)-5,jy:RR.int(10)-5});if(RR()<.4)r.pickups.push({t:'item',id:take(),x:6,y:3,ped:1});if(floor==MAX_FLOOR)r.pickups.push({t:'portal',x:6,y:5})}
 placeProps(r,floor,RR);
}
// destructible / interactive props: placed on free tiles so every door, spawn and pickup stays reachable
const PROP_MIX={1:['crate','crate','barrel','table','table','terminal'],2:['screen','screen','vend','table','barrel','terminal'],3:['crate','table','table','barrel','crate','terminal'],4:['vend','screen','barrel','crate','table','terminal']};
function propGrid(r){const g=new Uint8Array(r.grid);for(const p of r.props||[])g[p.y*13+p.x]=1;return g}
function placeProps(r,floor,RR){r.props=[];if(r.kind=='boss'||r.kind=='secret')return;const mix=PROP_MIX[Math.min(floor,MAX_FLOOR)]||PROP_MIX[1];
 let want=r.kind=='normal'?1+RR.int(3):r.kind=='start'?(RR()<.6?1:0):r.kind=='shop'?1:RR()<.5?1:0;if(!want)return;
 const taken=new Set(r.spawns.map(s=>s.y*13+s.x).concat(r.pickups.map(p=>p.y*13+p.x)));taken.add(r.center[1]*13+r.center[0]);
 const cand=[];for(let y=0;y<7;y++)for(let x=0;x<13;x++){if(r.grid[y*13+x]||taken.has(y*13+x))continue;let ok=true;for(const d in DOOR_TILE){const[dx,dy]=DOOR_TILE[d];if(Math.abs(dx-x)+Math.abs(dy-y)<3)ok=false}if(ok)cand.push([x,y])}
 RR.shuffle(cand);const doors=Object.keys(r.doors).concat(Object.keys(r.secretDoors));
 for(const[x,y]of cand){if(!want)break;const k=r.kind=='start'?'terminal':r.kind=='shop'?'vend':r.kind=='treasure'?'crate':RR.pick(mix);
  if(k=='terminal'&&r.props.some(p=>p.k=='terminal'))continue;r.props.push({k,x,y});const g=propGrid(r);const seen=reachable(g,r.center);
  const ok=doors.every(d=>{const[a,b]=DOOR_TILE[d];return seen[b*13+a]})&&r.spawns.every(s=>s.t=='boss'||seen[s.y*13+s.x])&&r.pickups.every(p=>seen[p.y*13+p.x]);
  if(!ok){r.props.pop();continue}want--}
 if(r.props.some(p=>p.k=='terminal'))r.lore=RR.int(LORE.length)}
// validation used by tests (and asserted in dev builds): connectivity, boss reachable, special rooms are dead ends, layouts walkable
function validateFloor(F){const errs=[];const R=F.rooms.filter(r=>!r.hidden),main=R.filter(r=>r.kind!='secret');
 if(main.length<8||main.length>12)errs.push('room count '+main.length);
 const seen=new Set([F.start]),q=[F.start];while(q.length){const r=R[q.pop()];for(const d in r.doors){const o=r.doors[d];if(R[o].doors[OPP[d]]!==r.id)errs.push('door mismatch '+r.id+d);if(!seen.has(o)){seen.add(o);q.push(o)}}}
 if(seen.size!=main.length)errs.push('disconnected '+seen.size+'/'+main.length);if(!seen.has(F.boss))errs.push('boss unreachable');
 for(const k of['boss','treasure','shop']){const rs=R.filter(r=>r.kind==k);if(rs.length!=1)errs.push(k+' count '+rs.length);for(const r of rs)if(Object.keys(r.doors).length!=1)errs.push(k+' not dead end')}
 const boss=R[F.boss];if(Object.values(boss.doors).includes(F.start))errs.push('boss next to start');
 for(const r of R){for(const d in r.doors){const[x,y]=DOOR_TILE[d];if(r.grid[y*13+x])errs.push('door blocked '+r.id+d)}
  const pg=propGrid(r);for(const p of r.props||[]){if(r.grid[p.y*13+p.x])errs.push('prop on wall '+r.id)}const seenT=reachable(pg,r.center);if(r.grid[r.center[1]*13+r.center[0]])errs.push('center blocked '+r.id);for(const d of Object.keys(r.doors).concat(Object.keys(r.secretDoors))){const[x,y]=DOOR_TILE[d];if(!seenT[y*13+x])errs.push('door unreachable '+r.id+d)}
  for(const s of r.spawns){if(s.t!='boss'&&(r.grid[s.y*13+s.x]||!seenT[s.y*13+s.x]))errs.push('spawn blocked '+r.id)}
  for(const p of r.props||[])if(r.spawns.some(s=>s.x==p.x&&s.y==p.y)||r.pickups.some(q=>q.x==p.x&&q.y==p.y))errs.push('prop overlaps '+r.id);
  for(const p of r.pickups)if(r.grid[p.y*13+p.x]||!seenT[p.y*13+p.x])errs.push('pickup blocked '+r.id)}
 const sec=R.filter(r=>r.kind=='secret');if(sec.length>1)errs.push('multiple secrets');for(const s of sec){if(!Object.keys(s.secretDoors).length)errs.push('secret orphan');if(Object.values(s.secretDoors).includes(F.boss))errs.push('secret touches boss')}
 return errs}
