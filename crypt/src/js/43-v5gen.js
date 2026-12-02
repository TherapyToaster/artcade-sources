// ---- v0.5 generation: hand-made pit layouts, floor-scaled traps, one marked mini-boss room per floor.
// Pits are blocked tiles for pathfinding. Doors, spawns, pickups and cages must stay reachable (or pits get filled).
function pitGrid(r){const g=propGrid(r);if(r.pits)for(let i=0;i<91;i++)if(r.pits[i])g[i]=1;return g}
function v5Ok(r){const g=pitGrid(r);if(g[r.center[1]*13+r.center[0]])return false;const seen=reachable(g,r.center);
 for(const d of Object.keys(r.doors||{}).concat(Object.keys(r.secretDoors||{}))){const[a,b]=DOOR_TILE[d];if(!seen[b*13+a])return false}
 if(!(r.spawns||[]).every(s=>s.t=='boss'||s.t=='mini'||seen[s.y*13+s.x]))return false;
 if(!(r.pickups||[]).every(p=>seen[p.y*13+p.x]))return false;
 for(const p of r.props||[])if(p.k=='cage'){let touch=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=p.x+dx,ny=p.y+dy;if(nx>=0&&ny>=0&&nx<=12&&ny<=6&&seen[ny*13+nx])touch=true}if(!touch)return false}
 let free=0;for(let i=0;i<91;i++)if(!g[i]&&seen[i])free++;return free>=32}
function doorLane(x,y){for(const d in DOOR_TILE){const[dx,dy]=DOOR_TILE[d];if(Math.abs(dx-x)+Math.abs(dy-y)<2)return true}return false}
function hasCage(r,x,y){return (r.props||[]).some(p=>p.k=='cage'&&p.x==x&&p.y==y)}
function applyLayout(r,rows){const add=new Uint8Array(91);for(let y=0;y<7;y++)for(let x=0;x<13;x++)if(rows[y][x]=='o'&&!doorLane(x,y)&&!r.grid[y*13+x]&&!hasCage(r,x,y))add[y*13+x]=1;return add}
function addPits(r,RR,floor){r.pits=r.pits||new Uint8Array(91);if(r.kind!='normal'&&r.kind!='miniboss')return;
 if(r.kind=='normal'&&RR()<(floor==1?.4:.26))return;
 const pack=PIT_LAYOUTS[Math.min(floor,4)]||PIT_LAYOUTS[1];
 for(let t=0;t<pack.length+2;t++){const rows=t<pack.length?pack[t]:null;let add;
  if(rows)add=applyLayout(r,rows);
  else{add=new Uint8Array(91);const n=3+RR.int(3+floor);for(let k=0;k<n;k++){const x=1+RR.int(11),y=1+RR.int(5);if(!doorLane(x,y)&&!r.grid[y*13+x]&&!hasCage(r,x,y))add[y*13+x]=1}}
  const prev=r.pits;r.pits=add;if(v5Ok(r))return;r.pits=prev}
 r.pits=new Uint8Array(91)}
function v5FreeTrap(r,x,y){if(x<0||y<0||x>12||y>6)return false;const i=y*13+x;if(r.grid[i]||(r.pits&&r.pits[i]))return false;
 if((r.props||[]).some(p=>p.x==x&&p.y==y)||(r.terrain||[]).some(t=>t.x==x&&t.y==y))return false;
 if((r.spawns||[]).some(s=>s.x==x&&s.y==y)||(r.pickups||[]).some(p=>p.x==x&&p.y==y))return false;
 if((r.traps||[]).some(t=>t.x==x&&t.y==y))return false;if(r.center[0]==x&&r.center[1]==y)return false;if(doorLane(x,y))return false;return true}
function wheelRuns(r){const out=[];
 for(let y=1;y<=5;y++){let run=0,s=1;for(let x=1;x<=11;x++){const ok=v5FreeTrap(r,x,y);if(ok){if(!run)s=x;run++}else{if(run>=4)out.push({x:s,y,len:run,axis:'h'});run=0}}if(run>=4)out.push({x:s,y,len:run,axis:'h'})}
 for(let x=1;x<=11;x++){let run=0,s=1;for(let y=1;y<=5;y++){const ok=v5FreeTrap(r,x,y);if(ok){if(!run)s=y;run++}else{if(run>=3)out.push({x,y:s,len:run,axis:'v'});run=0}}if(run>=3)out.push({x,y:s,len:run,axis:'v'})}
 return out}
function addTraps(r,RR,floor){r.traps=r.traps||[];if(r.kind=='boss'||r.kind=='secret'||r.kind=='shop'||r.kind=='treasure'||r.kind=='start')return;
 const want=r.kind=='miniboss'?1+RR.int(2):(RR()<(floor>=3?.72:.52)?1+RR.int(1+(floor>2?2:1)):0);if(!want)return;
 const pool=['spike','spike','slick'];if(floor>=2)pool.push('zap','turret','plate');if(floor>=3)pool.push('zap','turret');if(floor>=4)pool.push('wheel','wheel');
 const cand=[];for(let y=0;y<7;y++)for(let x=0;x<13;x++)if(v5FreeTrap(r,x,y))cand.push([x,y]);RR.shuffle(cand);
 let n=want;
 for(const[x,y]of cand){if(n<=0)break;let k=RR.pick(pool);
  if(k=='turret'){const opts=[];if(v5FreeTrap(r,0,y))opts.push({x:0,y,dir:'e'});if(v5FreeTrap(r,12,y))opts.push({x:12,y,dir:'w'});if(v5FreeTrap(r,x,0))opts.push({x:x,y:0,dir:'s'});if(v5FreeTrap(r,x,6))opts.push({x:x,y:6,dir:'n'});
   if(!opts.length){k='spike'}else{const t=RR.pick(opts);r.traps.push({k:'turret',x:t.x,y:t.y,dir:t.dir});n--;continue}}
  if(k=='wheel'){const runs=wheelRuns(r);if(!runs.length){k=RR.pick(['spike','zap'])}else{const C=RR.pick(runs);r.traps.push({k:'wheel',x:C.x,y:C.y,len:C.len,axis:C.axis,crush:floor>=4&&RR()<.4});n--;continue}}
  if(!v5FreeTrap(r,x,y))continue;
  if(k=='plate'){r.traps.push({k:'plate',x,y});const near=[[x+2,y],[x-2,y],[x,y+1],[x,y-1],[x+1,y+1],[x-1,y-1]];let linked=false;
   for(const[nx,ny]of RR.shuffle(near))if(v5FreeTrap(r,nx,ny)){r.traps.push({k:'spike',x:nx,y:ny,fromPlate:1});r.traps[r.traps.length-2].linkX=nx;r.traps[r.traps.length-2].linkY=ny;linked=true;break}
   n--;continue}
  r.traps.push({k,x,y});n--}}
function doorsReachable(r){const g=propGrid(r),seen=reachable(g,r.center);for(const d of Object.keys(r.doors||{}).concat(Object.keys(r.secretDoors||{}))){const[x,y]=DOOR_TILE[d];if(!seen[y*13+x])return false}return !g[r.center[1]*13+r.center[0]]}
function stripBadTraps(r){if(!r.traps)return;r.traps=r.traps.filter(t=>t.x>=0&&t.y>=0&&t.x<=12&&t.y<=6&&(t.k=='turret'||!r.pits||!r.pits[t.y*13+t.x]))}
function clearCagePits(r){if(!r.pits)return;for(const p of r.props||[])if(p.k=='cage'){r.pits[p.y*13+p.x]=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=p.x+dx,ny=p.y+dy;if(nx>=0&&ny>=0&&nx<=12&&ny<=6&&doorLane(nx,ny)==false){/* keep at least one floor if all 4 were pits */}}}}
function pickMiniRoom(F,floor,FR){const cand=FR.shuffle(F.rooms.filter(r=>r.kind=='normal'&&r.dist>=2&&!r.cage));
 const fallback=F.rooms.filter(r=>r.kind=='normal'&&r.dist>=1&&!r.cage).concat(F.rooms.filter(r=>r.kind=='normal'));
 const screamFl=3+(hash(F.seed+':screamer')&1);const pool=(MINI_POOL[Math.min(floor,4)]||MINI_IDS).filter(k=>k!='scream');
 const id=(floor==screamFl)?'scream':FR.pick(pool);
 for(const room of cand.concat(fallback)){if(!room||room.kind!='normal')continue;
  const snap={kind:room.kind,mini:room.mini,spawns:room.spawns,arena:room.arena,center:room.center,pits:room.pits&&room.pits.slice(),traps:(room.traps||[]).slice(),terrain:(room.terrain||[]).slice(),grid:room.grid&&room.grid.slice()};
  room.kind='miniboss';room.mini=id;room.spawns=[{t:'mini',x:6,y:3,boss:id}];room.arena=1;room.traps=[];
  if(room.grid[3*13+6])room.grid[3*13+6]=0;
  if(room.terrain)room.terrain=room.terrain.filter(t=>!(t.x==6&&t.y==3)&&Math.abs(t.x-6)+Math.abs(t.y-3)>0);
  // keep a clear 3x3 around the arena spawn so the mini can stand
  if(room.terrain)room.terrain=room.terrain.filter(t=>Math.max(Math.abs(t.x-6),Math.abs(t.y-3))>1);
  room.center=centerTile(room.grid);
  const RR=RNG((room.seed^0x5a17)>>>0);addPits(room,RR,floor);if(!v5Ok(room))room.pits=new Uint8Array(91);addTraps(room,RR,floor);
  room.terrain=[];if(v5Ok(room)&&doorsReachable(room)){stripBadTraps(room);return}
  room.kind=snap.kind;room.mini=snap.mini;room.spawns=snap.spawns;room.arena=snap.arena;room.center=snap.center;room.pits=snap.pits;room.traps=snap.traps;room.terrain=snap.terrain;if(snap.grid)room.grid.set(snap.grid)}
 // last resort: first candidate, no pits
 const room=cand[0]||fallback[0];if(!room)return;
 room.kind='miniboss';room.mini=id;room.spawns=[{t:'mini',x:6,y:3,boss:id}];room.arena=1;room.traps=[];room.pits=new Uint8Array(91);room.terrain=[];addTraps(room,RNG((room.seed^0x5a17)>>>0),floor);stripBadTraps(room)}
function v5FillPits(r){if(v5Ok(r))return;if(!r.pits)return;
 const need=[];for(const d of Object.keys(r.doors||{}).concat(Object.keys(r.secretDoors||{}))){const[a,b]=DOOR_TILE[d];need.push([a,b])}
 need.push(r.center);for(const s of r.spawns||[])if(s.t!='boss')need.push([s.x,s.y]);for(const p of r.pickups||[])need.push([p.x,p.y]);
 // drop any pit sitting on a required tile, then carve a path from center by clearing pits
 for(const[x,y]of need)if(r.pits[y*13+x])r.pits[y*13+x]=0;
 if(v5Ok(r))return;
 const base=propGrid(r),open=reachable(base,r.center);
 for(const[tx,ty]of need){if(!open[ty*13+tx])continue;if(reachable(pitGrid(r),r.center)[ty*13+tx])continue;
  // walk a BFS on the no-pit grid and clear pits along a path
  const prev=new Int16Array(91).fill(-1),q=[r.center[1]*13+r.center[0]];prev[q[0]]=q[0];
  while(q.length){const c=q.shift();if(c==ty*13+tx)break;const cx=c%13,cy=(c/13)|0;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>12||ny>6)continue;const i=ny*13+nx;if(prev[i]>=0||base[i])continue;prev[i]=c;q.push(i)}}
  if(prev[ty*13+tx]>=0){let c=ty*13+tx;while(c!=prev[c]&&c>=0){r.pits[c]=0;c=prev[c]}}}
 if(!v5Ok(r))r.pits=new Uint8Array(91)}
function v5Decorate(F,floor){const FR=RNG(hash(F.seed+':v5:'+floor));
 for(const r of F.rooms){r.pits=r.pits||new Uint8Array(91);r.traps=r.traps||[];
  if(r.kind=='normal'){const RR=RNG((r.seed^0xc0ffee)>>>0);addPits(r,RR,floor);addTraps(r,RR,floor)}}
 pickMiniRoom(F,floor,FR);for(const r of F.rooms){v5FillPits(r);clearCagePits(r);stripBadTraps(r)}}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);v5Decorate(F,floor);return F}}
{const _vf=validateFloor;validateFloor=function(F){const errs=_vf(F);
 const minis=F.rooms.filter(r=>r.kind=='miniboss'&&!r.hidden);if(minis.length!=1)errs.push('mini count '+minis.length);
 for(const r of F.rooms){if(r.hidden)continue;if(r.kind!='secret'&&!v5Ok(r))errs.push('pits block '+r.id);
  if(r.pits){for(const d in r.doors){const[x,y]=DOOR_TILE[d];if(r.pits[y*13+x])errs.push('pit in door '+r.id+d)}
   for(const p of r.props||[])if(p.k=='cage'&&r.pits[p.y*13+p.x])errs.push('cage in pit '+r.id)}
  for(const t of r.traps||[]){if(t.x<0||t.y<0||t.x>12||t.y>6)errs.push('trap oob '+r.id);if(r.pits&&r.pits[t.y*13+t.x]&&t.k!='turret')errs.push('trap in pit '+r.id)}}
 return errs}}
