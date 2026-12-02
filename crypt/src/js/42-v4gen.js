// ---- v0.4 generation: destructible terrain segments, explosive keg clusters, caged Skullz, start-room checkpoint flag ----
// Everything here is placed AFTER the v0.3 room fill, only on free interior tiles, and every placement is re-validated:
// doors, spawns and pickups must stay reachable even if the player never destroys a single block (no soft-locks).
propGrid=function(r){const g=new Uint8Array(r.grid);for(const p of r.props||[])g[p.y*13+p.x]=1;for(const t of r.terrain||[])g[t.y*13+t.x]=1;return g};
function v4Free(r,x,y,doorD){if(x<0||y<0||x>12||y>6)return false;const i=y*13+x;if(r.grid[i])return false;
 if((r.props||[]).some(p=>p.x==x&&p.y==y)||(r.terrain||[]).some(t=>t.x==x&&t.y==y))return false;
 if(r.spawns.some(s=>s.x==x&&s.y==y)||r.pickups.some(p=>p.x==x&&p.y==y))return false;if(r.center[0]==x&&r.center[1]==y)return false;
 for(const d in DOOR_TILE){const[dx,dy]=DOOR_TILE[d];if(Math.abs(dx-x)+Math.abs(dy-y)<doorD)return false}return true}
function v4Ok(r){const g=propGrid(r);if(g[r.center[1]*13+r.center[0]])return false;const seen=reachable(g,r.center);
 for(const d of Object.keys(r.doors).concat(Object.keys(r.secretDoors))){const[a,b]=DOOR_TILE[d];if(!seen[b*13+a])return false}
 if(!r.spawns.every(s=>s.t=='boss'||seen[s.y*13+s.x]))return false;if(!r.pickups.every(p=>seen[p.y*13+p.x]))return false;
 let free=0;for(let i=0;i<91;i++)if(!g[i]&&seen[i])free++;return free>=38}
// at least one open, reachable neighbour (so a cage / keg can always be approached and shot)
function v4Touch(r,x,y){const g=propGrid(r),seen=reachable(g,r.center);for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>12||ny>6)continue;if(seen[ny*13+nx])return true}return false}
function addTerrain(r,RR,floor){r.terrain=r.terrain||[];if(r.kind!='normal'||RR()<.28)return;const segs=1+RR.int(floor>1?3:2);
 for(let s=0;s<segs;s++)for(let tries=0;tries<12;tries++){const shape=RR.int(4),x0=RR.int(13),y0=RR.int(7);let cells;
  if(shape==0){const L=2+RR.int(3);cells=[...Array(L)].map((_,i)=>[x0+i,y0])}else if(shape==1){const L=2+RR.int(2);cells=[...Array(L)].map((_,i)=>[x0,y0+i])}
  else if(shape==2)cells=[[x0,y0],[x0+1,y0],[x0,y0+1],[x0+1,y0+1]];else cells=[[x0,y0],[x0+1,y0],[x0+2,y0],[x0+1,y0+1]];
  if(!cells.every(([x,y])=>v4Free(r,x,y,3)))continue;const base=RR()<.3?'rubble':'brick';const add=cells.map(([x,y])=>({x,y,k:RR()<.25?'rubble':base}));
  r.terrain.push(...add);if(v4Ok(r))break;r.terrain.length-=add.length}}
function addKegs(r,RR,floor){if(r.kind!='normal'||RR()>.5)return;const k=floor%2==1?'bkeg':'batt';const n=2+RR.int(2);
 for(let tries=0;tries<14;tries++){const x0=RR.int(13),y0=RR.int(7);const cells=[[x0,y0]];for(const[dx,dy]of RR.shuffle([[1,0],[0,1],[-1,0],[0,-1]])){if(cells.length>=n)break;cells.push([x0+dx,y0+dy])}
  if(!cells.every(([x,y])=>v4Free(r,x,y,3)))continue;const add=cells.map(([x,y],i)=>({k:i==0&&RR()<.3?'barrel':k,x,y}));r.props.push(...add);
  if(v4Ok(r)&&add.every(p=>v4Touch(r,p.x,p.y)||cells.length>1))return;r.props.length-=add.length}}
function addCage(r,RR){for(let tries=0;tries<30;tries++){const x=1+RR.int(11),y=RR.int(7);if(!v4Free(r,x,y,3))continue;r.props.push({k:'cage',x,y});if(v4Ok(r)&&v4Touch(r,x,y)){r.cage=1;return true}r.props.pop()}return false}
function v4Decorate(F,floor){const FR=RNG(hash(F.seed+':v4:'+floor));
 for(const r of F.rooms){r.terrain=r.terrain||[];if(r.kind=='normal'){const RR=RNG((r.seed^0x9e3779b9)>>>0);addTerrain(r,RR,floor);addKegs(r,RR,floor)}
  if(r.kind=='start'){const cand=[[1,1],[11,1],[1,5],[11,5],[2,1],[10,1]];r.flag=null;for(const[x,y]of cand){if(!r.grid[y*13+x]&&!(r.props||[]).some(p=>p.x==x&&p.y==y)){r.flag={x,y};break}}if(!r.flag)r.flag={x:1,y:1}}}
 const cand=FR.shuffle(F.rooms.filter(r=>r.kind=='normal'&&r.dist>=1));let want=floor>=3?2:1;for(const r of cand){if(!want)break;if(addCage(r,RNG((r.seed^0x51ed)>>>0)))want--}}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);v4Decorate(F,floor);return F}}
