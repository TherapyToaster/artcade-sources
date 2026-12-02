// ---- v0.7 floor decorate: expand rooms into Isaac-style shapes, vary pits, special rooms ----
function v7WalkGrid(r){const S=Rsz(r),g=new Uint8Array(S.n);
 const src=r.grid7||r.grid;const sw=r.grid7?S.gw:13,sh=r.grid7?S.gh:7;
 if(src){for(let y=0;y<S.gh;y++)for(let x=0;x<S.gw;x++){
  if(v7MissingTile(r,x,y)){g[y*S.gw+x]=1;continue}
  if(y<sh&&x<sw)g[y*S.gw+x]=src[y*sw+x]?1:0}}
 if(r.pits)for(let i=0;i<S.n;i++)if(v7PitVal(r,i%S.gw,(i/S.gw)|0))g[i]=1;
 return g}
function v7Reach(r,from){const S=Rsz(r),seen=new Uint8Array(S.n),g=v7WalkGrid(r);
 const s=from[0]+from[1]*S.gw;if(s<0||s>=S.n||g[s])return seen;seen[s]=1;const q=[s];
 while(q.length){const c=q.shift(),x=c%S.gw,y=(c/S.gw)|0;
  for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=x+dx,ny=y+dy;if(!inFloor(r,nx,ny)||v7MissingTile(r,nx,ny))continue;
   const i=ny*S.gw+nx;if(seen[i]||g[i])continue;seen[i]=1;q.push(i)}}
 return seen}
function v7DoorLane(r,x,y){for(const t of doorTiles(r))if(Math.abs(t.x-x)+Math.abs(t.y-y)<2)return true;return false}
function v7FreeTile(r,x,y){const S=Rsz(r);if(!inFloor(r,x,y)||v7MissingTile(r,x,y)||v7DoorLane(r,x,y))return false;
 const g=r.grid7||r.grid,w=r.grid7?S.gw:13;if(g&&g[y*w+x])return false;if(r.pits&&(v7PitVal(r,x,y)||r.pits[y*S.gw+x]==2))return false;
 if(r.center&&r.center[0]==x&&r.center[1]==y)return false;
 if((r.props||[]).some(p=>p.x==x&&p.y==y))return false;if((r.spawns||[]).some(s=>s.x==x&&s.y==y))return false;
 if((r.pickups||[]).some(p=>p.x==x&&p.y==y))return false;if((r.traps||[]).some(t=>t.x==x&&t.y==y))return false;return true}
function v7Ok(r){const S=Rsz(r);if(!r.center||r.center[0]<0)return false;
 if(v7MissingTile(r,r.center[0],r.center[1]))return false;
 const seen=v7Reach(r,r.center);if(!seen[r.center[1]*S.gw+r.center[0]])return false;
 for(const t of doorTiles(r))if(!seen[t.y*S.gw+t.x])return false;
 if(!(r.spawns||[]).every(s=>s.t=='boss'||s.t=='mini'||(s.x>=0&&seen[s.y*S.gw+s.x])))return false;
 if(!(r.pickups||[]).every(p=>p.x<0||seen[p.y*S.gw+p.x]))return false;
 for(const p of r.props||[])if(p.k=='cage'){let touch=false;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=p.x+dx,ny=p.y+dy;if(inFloor(r,nx,ny)&&seen[ny*S.gw+nx])touch=true}if(!touch)return false}
 let free=0;for(let i=0;i<S.n;i++)if(!v7WalkGrid(r)[i]&&seen[i]&&!v7MissingTile(r,i%S.gw,(i/S.gw)|0))free++;
 return free>=Math.max(28,S.n*.32)}
function v7FillPits(r){if(v7Ok(r))return;if(!r.pits)return;const S=Rsz(r);
 const need=[];for(const t of doorTiles(r))need.push([t.x,t.y]);if(r.center)need.push(r.center);
 for(const s of r.spawns||[])if(s.t!='boss')need.push([s.x,s.y]);for(const p of r.pickups||[])need.push([p.x,p.y]);
 for(const[x,y]of need)if(inFloor(r,x,y)&&r.pits[y*S.gw+x]==1)r.pits[y*S.gw+x]=0;
 if(v7Ok(r))return;
 const base=v7WalkGrid(Object.assign({},r,{pits:new Uint8Array(S.n)}));
 const open=v7Reach(Object.assign({},r,{pits:new Uint8Array(S.n)}),r.center);
 for(const[tx,ty]of need){if(!inFloor(r,tx,ty)||!open[ty*S.gw+tx])continue;if(v7Reach(r,r.center)[ty*S.gw+tx])continue;
  const prev=new Int16Array(S.n).fill(-1),start=r.center[1]*S.gw+r.center[0],q=[start];prev[start]=start;
  while(q.length){const c=q.shift();if(c==ty*S.gw+tx)break;const cx=c%S.gw,cy=(c/S.gw)|0;
   for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(!inFloor(r,nx,ny)||v7MissingTile(r,nx,ny))continue;const i=ny*S.gw+nx;if(prev[i]>=0||base[i])continue;prev[i]=c;q.push(i)}}
  if(prev[ty*S.gw+tx]>=0){let c=ty*S.gw+tx;while(c!=prev[c]&&c>=0){r.pits[c]=r.pits[c]==1?0:r.pits[c];c=prev[c]}}}
 if(!v7Ok(r)){for(let i=0;i<S.n;i++)if(r.pits[i]==1)r.pits[i]=0}}
function v7Occupied(F){const s=new Set();for(const r of F.rooms){if(r.hidden)continue;for(const c of roomCells(r))s.add(c.gx+','+c.gy)}return s}
function v7CanShape(r,shape,ox0,oy0,occ){const sh=V7_SHAPES[shape];if(!sh||sh.closet)return null;
 if(!sh.cells.some(([x,y])=>x==ox0&&y==oy0))return null;
 for(const d of Object.keys(r.doors||{}).concat(Object.keys(r.secretDoors||{}))){
  const[dx,dy]=DIRS[d];if(sh.cells.some(([x,y])=>x==ox0+dx&&y==oy0+dy))return null;
  if(d=='n'&&oy0!==0)return null;if(d=='s'&&oy0!==sh.bh-1)return null;if(d=='w'&&ox0!==0)return null;if(d=='e'&&ox0!==sh.bw-1)return null}
 const cells=[];
 for(const[cx,cy]of sh.cells){const gx=r.gx-ox0+cx,gy=r.gy-oy0+cy;
  if(gx<0||gy<0||gx>=GW||gy>=GH)return null;
  if(gx===r.gx&&gy===r.gy){cells.push({gx,gy,ox:cx,oy:cy,orig:1});continue}
  if(occ.has(gx+','+gy))return null;cells.push({gx,gy,ox:cx,oy:cy})}
 for(const c of cells){if(c.orig)continue;for(const d in DIRS){const[dx,dy]=DIRS[d],k=(c.gx+dx)+','+(c.gy+dy);
  if(occ.has(k)&&!cells.some(o=>o.gx==c.gx+dx&&o.gy==c.gy+dy))return null}}
 return cells}

function v7SeamBands(r){const bands=[];if(!r||!v7Sized(r))return bands;
 const occ=(ox,oy)=>cellOccupied(r,ox,oy);
 for(const c of roomCells(r)){
  if(occ(c.ox+1,c.oy))bands.push({x:(c.ox+1)*13*TILE,y:c.oy*7*TILE,w:2*TILE,h:9*TILE});
  if(occ(c.ox,c.oy+1))bands.push({x:c.ox*13*TILE,y:(c.oy+1)*7*TILE,w:15*TILE,h:2*TILE});
 }
 return bands}
function v7HitsSeam(r,x,y,w,h){w=w||0;h=h||0;const pad=3;
 for(const b of v7SeamBands(r))if(x<b.x+b.w+pad&&x+w>b.x-pad&&y<b.y+b.h+pad&&y+h>b.y-pad)return true;
 return false}
function v7StripSeamDecor(r){if(!r||!v7Sized(r))return;
 const hit=(x,y,w,h)=>v7HitsSeam(r,x,y,w,h);
 if(r.art)r.art=r.art.filter(a=>!hit(a.x,a.y,a.w||16,a.h||16));
 if(r.vents)r.vents=r.vents.filter(v=>!hit(v.x-4,v.y-2,8,6));
 if(r.candles)r.candles=r.candles.filter(c=>!hit(c.x-2,c.y-2,6,6));
 if(r.lights)r.lights=r.lights.filter(L=>!hit(L.x-2,L.y-2,6,6));
 if(r.tvs)r.tvs=r.tvs.filter(tv=>!hit(tv.x,tv.y,tv.w||12,tv.h||10));
}

function v7ApplyShape(r,shape,cells,floor,RR){const sh=V7_SHAPES[shape],orig=cells.find(c=>c.orig)||cells[0];
 r.shape=shape;r.bw=sh.bw;r.bh=sh.bh;r.cells=cells;r.gw=13*sh.bw;r.gh=7*sh.bh;
 const ox=orig.ox,oy=orig.oy;
 const shift=(arr,xy)=>{if(!arr)return;for(const o of arr){if(o.x!=null)o.x+=ox*13;if(o.y!=null)o.y+=oy*7}};
 shift(r.spawns);shift(r.pickups);shift(r.props);shift(r.traps);shift(r.tl);
 if(ox||oy)r.terrain=[]; else if(r.terrain)r.terrain=r.terrain.filter(c=>c.x>=0&&c.y>=0&&c.x<=12&&c.y<=6);
 if(r.center)r.center=[r.center[0]+ox*13,r.center[1]+oy*7];
 if(r.art)for(const a of r.art){a.x+=(ox*13)*TILE;a.y+=(oy*7)*TILE}
 if(r.vents)for(const v of r.vents){v.x+=(ox*13)*TILE;v.y+=(oy*7)*TILE}
 if(r.candles)for(const c of r.candles){c.x+=(ox*13)*TILE;c.y+=(oy*7)*TILE}
 if(r.lights)for(const L of r.lights){L.x+=(ox*13)*TILE;L.y+=(oy*7)*TILE}
 const old=r.pits||new Uint8Array(91);r.pits13=old;r.pits=new Uint8Array(r.gw*r.gh);
 for(let y=0;y<7;y++)for(let x=0;x<13;x++)if(old[y*13+x])r.pits[(y+oy*7)*r.gw+(x+ox*13)]=old[y*13+x];
 r.grid7=new Uint8Array(r.gw*r.gh);
 const og=r.grid||new Uint8Array(91);
 for(let y=0;y<7;y++)for(let x=0;x<13;x++)r.grid7[(y+oy*7)*r.gw+(x+ox*13)]=og[y*13+x]||0;
 for(let y=0;y<r.gh;y++)for(let x=0;x<r.gw;x++)if(v7MissingTile(r,x,y))r.grid7[y*r.gw+x]=1;
 r.bg=null;v7AddPits(r,RR,floor);v7StylePits(r,floor,RR);v7FillPits(r);v7SlicePits13(r);v7StripSeamDecor(r)}
function v7SlicePits13(r){const orig=(r.cells||[]).find(c=>c.orig)||{ox:0,oy:0};const a=new Uint8Array(91);
 if(r.pits){for(let y=0;y<7;y++)for(let x=0;x<13;x++){const v=r.pits[(y+orig.oy*7)*r.gw+(x+orig.ox*13)];a[y*13+x]=v==1?1:0}}
 r.pits13=a}
function v7Stamp(pits,gw,gh,x,y,v){if(x>=0&&y>=0&&x<gw&&y<gh)pits[y*gw+x]=v}
function v7AddPits(r,RR,floor){if(r.kind=='shop'||r.kind=='treasure'||r.kind=='start'||r.kind=='secret')return;
 const S=Rsz(r),gw=S.gw,gh=S.gh;r.pits=r.pits||new Uint8Array(S.n);
 const blocked=(x,y)=>!inFloor(r,x,y)||v7MissingTile(r,x,y)||v7DoorLane(r,x,y)||(r.grid7||r.grid)[r.grid7?(y*gw+x):(y*13+x)]||(r.center&&r.center[0]==x&&r.center[1]==y)||(r.props||[]).some(p=>p.x==x&&p.y==y&&(p.k=='cage'||p.k=='terminal'));
 const shapes=['hole','trench','ring','checker','moat','hole'];
 const nPat=v7Sized(r)?1+RR.int(2+(floor>2?1:0)):(RR()<(floor==1?.55:.7)?1:0);
 for(let n=0;n<nPat;n++){const kind=RR.pick(shapes),prev=r.pits.slice();
  if(kind=='hole'){const w=1+RR.int(2),h=1+RR.int(2),x=1+RR.int(Math.max(1,gw-w-2)),y=1+RR.int(Math.max(1,gh-h-2));
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(!blocked(x+i,y+j))v7Stamp(r.pits,gw,gh,x+i,y+j,1)}
  else if(kind=='trench'){if(RR()<.6){const y=1+RR.int(Math.max(1,gh-2)),x=1+RR.int(3),len=Math.min(gw-x-1,4+RR.int(gw>13?8:4));for(let i=0;i<len;i++)if(!blocked(x+i,y))v7Stamp(r.pits,gw,gh,x+i,y,1)}
   else{const x=1+RR.int(Math.max(1,gw-2)),y=1+RR.int(2),len=Math.min(gh-y-1,3+RR.int(gh>7?5:3));for(let i=0;i<len;i++)if(!blocked(x,y+i))v7Stamp(r.pits,gw,gh,x,y+i,1)}}
  else if(kind=='ring'){const x=2+RR.int(Math.max(1,gw-7)),y=1+RR.int(Math.max(1,gh-6)),w=3+RR.int(3),h=3+RR.int(2);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(i==0||j==0||i==w-1||j==h-1)if(!blocked(x+i,y+j))v7Stamp(r.pits,gw,gh,x+i,y+j,1)}
  else if(kind=='checker'){const x=2+RR.int(Math.max(1,gw-8)),y=1+RR.int(Math.max(1,gh-5)),w=3+RR.int(4),h=3+RR.int(2);
   for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(((i+j)&1)==0&&!blocked(x+i,y+j))v7Stamp(r.pits,gw,gh,x+i,y+j,1)}
  else if(kind=='moat'){const cx=(r.pickups&&r.pickups[0])?r.pickups[0].x:(r.center?r.center[0]:(gw/2|0)),cy=(r.pickups&&r.pickups[0])?r.pickups[0].y:(r.center?r.center[1]:(gh/2|0));
   for(const[dx,dy]of[[-2,0],[-2,1],[-2,-1],[-1,-2],[0,-2],[1,-2],[2,-1],[2,0],[2,1],[1,2],[0,2],[-1,2]])if(!blocked(cx+dx,cy+dy))v7Stamp(r.pits,gw,gh,cx+dx,cy+dy,1)}
  if(!v7Ok(r))r.pits=prev}
 // crumbling lips
 r.crumble=r.crumble||[];
 if(RR()<(floor>=2?.55:.35)){for(let y=0;y<gh;y++)for(let x=0;x<gw;x++){if(r.pits[y*gw+x]||blocked(x,y))continue;
  let n=0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]])if(inFloor(r,x+dx,y+dy)&&r.pits[(y+dy)*gw+(x+dx)]==1)n++;
  if(n>=1&&RR()<(n>=2?.4:.12)){r.pits[y*gw+x]=2;r.crumble.push({x,y,t:0})}}}
 // retracting bridges on later floors
 r.bridges=r.bridges||[];
 if(floor>=3&&v7Sized(r)&&RR()<.7){const cand=[];for(let i=0;i<S.n;i++)if(r.pits[i]==1)cand.push(i);
  RR.shuffle(cand);for(const i of cand.slice(0,1+RR.int(2))){r.pits[i]=3;r.bridges.push({i,on:1,t:RR.int(80),period:140+RR.int(80)})}}
 v7FillPits(r)}
function v7StylePits(r,floor,RR){const pack=PIT_STYLE_FOR[Math.min(floor||1,4)]||PIT_STYLES;r.pitStyle=RR.pick(pack);
 if(r.kind=='boss'&&floor>=3)r.pitStyle=RR.pick(['magma','coil']);if(r.kind=='secret')r.pitStyle=RR.pick(['void','grid'])}
function v7MakeCloset(r,RR){if(v7Sized(r)||r.kind!='normal')return false;
 const g=r.grid,bak=Uint8Array.from(g),keep=new Uint8Array(91);r._preCloset=bak;
 for(const d of Object.keys(r.doors||{}).concat(Object.keys(r.secretDoors||{}))){const[x,y]=DOOR_TILE[d];keep[y*13+x]=1;
  const tx=r.center[0],ty=r.center[1];let cx=x,cy=y;for(let k=0;k<16&&(cx!=tx||cy!=ty);k++){if(Math.abs(tx-cx)>=Math.abs(ty-cy))cx+=Math.sign(tx-cx);else cy+=Math.sign(ty-cy);if(cx>=0&&cy>=0&&cx<13&&cy<7)keep[cy*13+cx]=1}}
 keep[r.center[1]*13+r.center[0]]=1;
 for(const s of r.spawns||[])keep[s.y*13+s.x]=1;for(const p of r.pickups||[])keep[p.y*13+p.x]=1;
 for(const p of r.props||[])if(p.x>=0&&p.y>=0&&p.x<13&&p.y<7)keep[p.y*13+p.x]=1;
 for(let y=0;y<7;y++)for(let x=0;x<13;x++){const inn=x>=3&&x<=9&&y>=1&&y<=5;if(!inn&&!keep[y*13+x])g[y*13+x]=1}
 r.shape='closet';r.bw=1;r.bh=1;r.gw=13;r.gh=7;r.bg=null;v5FillPits(r);if(v5Ok(r))return true;g.set(bak);r.shape='1x1';r.bg=null;return false}
function v7PlaceSuper(F,RR,floor){floor=floor||1;const occ=v7Occupied(F);const secrets=F.rooms.filter(r=>r.kind=='secret'&&!r.hidden);
 if(secrets.length>=2)return;const hosts=F.rooms.filter(r=>!r.hidden&&r.kind!='boss'&&r.kind!='secret'&&Object.keys(r.secretDoors||{}).length==0);
 RR.shuffle(hosts);
 for(const h of hosts){for(const d of RR.shuffle(Object.keys(DIRS))){
  const[dx,dy]=DIRS[d],gx=h.gx+dx,gy=h.gy+dy;if(gx<0||gy<0||gx>=GW||gy>=GH||occ.has(gx+','+gy))continue;
  // don't touch other rooms
  let adj=0,bad=false;for(const e in DIRS){const[ex,ey]=DIRS[e],k=(gx+ex)+','+(gy+ey);if(occ.has(k)){adj++;const o=F.rooms.find(r=>roomHasCell(r,gx+ex,gy+ey));if(o&&(o.kind=='boss'||o.id==F.boss))bad=true}}
  if(bad||adj>1)continue;
  const s={id:F.rooms.length,gx,gy,dist:99,kind:'secret',super:1,doors:{},secretDoors:{},seed:RR.int(1e9),visited:false,seen:false,secretOpen:{},crack:{},live:null,props:[],pickups:[],spawns:[],cleared:true,pits:new Uint8Array(91),traps:[],grid:new Uint8Array(91),center:[6,3],theme:floor};
  s.secretDoors[OPP[d]]=h.id;h.secretDoors[d]=s.id;
  // modest loot
  s.pickups=[{t:'item',id:'glizzy',x:6,y:3,ped:1},{t:'bomb',v:2,x:4,y:3},{t:'key',v:1,x:8,y:3}];
  F.rooms.push(s);occ.add(gx+','+gy);return s}}}
function v7ConvertSpecial(F,floor,RR){const kinds=['shrine','challenge','arcade','curse'];
 const cand=F.rooms.filter(r=>r.kind=='normal'&&!r.hidden&&r.shape!='closet'&&!r.arena);
 RR.shuffle(cand);const n=1+(RR()<.4&&cand.length>3?1:0);
 for(let i=0;i<n&&i<cand.length;i++){const r=cand[i],k=RR.pick(kinds);r.kind=k;r.special=k;
  r.terrain=[];
  if(k=='shrine'){r.spawns=[];r.arena=0;r.shrineUses=2;r.cleared=true}
  else if(k=='challenge'){r.arena=1;r.waves=3;r.wave=0;r.spawns=r.spawns||[]}
  else if(k=='arcade'){r.spawns=[];r.cleared=true;r.pickups=r.pickups||[];if(!(r.pickups||[]).some(p=>p.x==r.center[0]&&p.y==r.center[1]))r.pickups.push({t:'slot',x:r.center[0],y:r.center[1],ped:1})}
  else if(k=='curse'){r.curseTax=1;r.pickups=(r.pickups||[]).concat([{t:'item',id:RR.pick(BASE_POOL),x:r.center[0],y:r.center[1],ped:1}])}}}
function v7AddRocks(F,RR){for(const r of F.rooms){if(r.hidden||r.kind=='shop'||r.kind=='start'||r.kind=='hub'||r.kind=='treasure')continue;
  if(RR()>.55)continue;const S=Rsz(r);const n=1+RR.int(r.kind=='secret'?1:2);
  const cand=[];for(let y=1;y<S.gh-1;y++)for(let x=1;x<S.gw-1;x++)if(v7FreeTile(r,x,y))cand.push([x,y]);
  RR.shuffle(cand);for(let k=0;k<n&&k<cand.length;k++){const[x,y]=cand[k];r.props=r.props||[];r.props.push({k:RR()<(r.kind=='secret'?.5:.18)?'tinted':'rock',x,y})}}}
function v7AddKeysBombs(F,RR,floor){for(const r of F.rooms){if(r.hidden||r.kind=='shop')continue;const S=Rsz(r);
  const cand=[];for(let y=1;y<S.gh-1;y++)for(let x=1;x<S.gw-1;x++)if(v7FreeTile(r,x,y))cand.push([x,y]);RR.shuffle(cand);let i=0;
  if(RR()<.22&&cand[i]){const[x,y]=cand[i++];r.pickups=r.pickups||[];r.pickups.push({t:RR()<.5?'key':'bomb',v:1,x,y})}
  if(r.kind=='treasure'&&RR()<.85&&cand[i]){const[x,y]=cand[i++];r.pickups=r.pickups||[];r.pickups.push({t:'chest',lock:1,x,y})}
  if(RR()<.12&&cand[i]){const[x,y]=cand[i++];r.pickups=r.pickups||[];r.pickups.push({t:'crumb',x,y})}}}
function v7Expand(F,floor,RR){const occ=v7Occupied(F);
 const tryPut=(r,shapes)=>{for(const shape of shapes){const sh=V7_SHAPES[shape];if(!sh||sh.closet)continue;const opts=[];
  for(const[ox,oy]of sh.cells){const cells=v7CanShape(r,shape,ox,oy,occ);if(cells)opts.push({cells,shape})}
  if(!opts.length)continue;const pick=opts[RR.int(opts.length)];v7ApplyShape(r,pick.shape,pick.cells,floor,RR);
  for(const c of pick.cells)occ.add(c.gx+','+c.gy);return pick.shape}return null};
 // later-floor 2x2 boss
 if(floor>=3){const boss=F.rooms[F.boss];if(boss&&!v7Sized(boss))tryPut(boss,['2x2','L0','L1'])}
 const normals=F.rooms.filter(r=>r.kind=='normal'&&!r.hidden);RR.shuffle(normals);
 let n2=0,nL=0,nH=0,nC=0;
 for(const r of normals){if(v7Sized(r))continue;
  if(n2< (floor>=2?1:0) && RR()<.55 && tryPut(r,['2x2'])){n2++;continue}
  if(nL<(floor>=1?1:0)+ (floor>=3?1:0) && RR()<.5 && tryPut(r,['L0','L1','L2','L3'])){nL++;continue}
  if(nH<2+(floor>=2?1:0) && tryPut(r,RR()<.5?['2x1','1x2']:['1x2','2x1'])){nH++;continue}}
 // closets from leftover 1x1 normals
 for(const r of normals){if(v7Sized(r)||r.shape=='closet'||nC>=1+(floor>=3?1:0))continue;if(RR()<.35&&v7MakeCloset(r,RR))nC++}
 // restyle leftover 1x1 pits
 for(const r of F.rooms){if(r.hidden||v7Sized(r)||r.shape=='closet'||r.kind=='miniboss'){if(r&&!r.hidden&&!r.pitStyle)v7StylePits(r,floor,RR);continue}
  if(!r.pitStyle)v7StylePits(r,floor,RR);
  if(r.kind=='normal'&&(!r.pits||!r.pits.some(v=>v))){if(RR()<.5)v7AddPits(r,RR,floor)}
  else if(r.kind=='normal'&&r.pits){const prev=Uint8Array.from(r.pits);v7AddPits(r,RR,floor);if(!v5Ok(r)){r.pits=prev;v5FillPits(r)}v7StylePits(r,floor,RR)}}}
function v7Decorate(F,floor){if(!F||!F.rooms)return F;const RR=RNG(hash(F.seed+':v7:'+floor));
 v7Expand(F,floor,RR);v7ConvertSpecial(F,floor,RR);v7PlaceSuper(F,RR,floor);v7AddRocks(F,RR);v7AddKeysBombs(F,RR,floor);
 for(const r of F.rooms){if(r.hidden)continue;v7Cleanup(r,floor);
  if(r.art&&typeof artHitsDoor=='function'){const doors=Object.assign({},r.doors,r.secretDoors||{});r.art=r.art.filter(a=>!artHitsDoor(a,doors))}
  v7StripSeamDecor(r)}
 F.v7=1;return F}
function v7ClearDoors(r){const drop=(x,y)=>r.props=(r.props||[]).filter(p=>!(p.x==x&&p.y==y));
 for(const d in(r.doors||{})){const[x,y]=DOOR_TILE[d];if(r.grid)r.grid[y*13+x]=0;drop(x,y)}
 if(r.grid7){for(const t of doorTiles(r)){r.grid7[t.y*((r.gw)||13)+t.x]=0;drop(t.x,t.y)}}}
function v7Cleanup(r,floor){v7ClearDoors(r);
 if(v7Sized(r)){v7FillPits(r);v7SlicePits13(r);if(typeof stripBadTraps=='function')stripBadTraps(r);return}
 if(r.pits)v5FillPits(r);if(!r.pitStyle)v7StylePits(r,floor||1,RNG((r.seed||1)^0x51));
 const g=r.grid,w=13;
 r.props=(r.props||[]).filter(p=>{if(p.x<0||p.y<0||p.x>12||p.y>6)return false;if(g&&g[p.y*w+p.x]&&p.k!='cage')return false;if(r.pits&&r.pits[p.y*w+p.x])return false;return true});
 r.pickups=(r.pickups||[]).filter(p=>{if(p.x==null||p.y==null)return true;if(p.x<0||p.y<0||p.x>12||p.y>6)return true;if(g&&g[p.y*w+p.x])return false;if(r.pits&&r.pits[p.y*w+p.x])return false;return true});
 if(typeof stripBadTraps=='function')stripBadTraps(r);
 if(typeof v5Ok=='function'&&r.kind!='secret'&&!v5Ok(r)){
  if(r.pits)r.pits=new Uint8Array(91);
  r.props=(r.props||[]).filter(p=>p.k!='rock'&&p.k!='tinted');
  if(typeof propGrid=='function'&&typeof reachable=='function'&&r.center){
   const seen=reachable(propGrid(r),r.center);
   r.pickups=(r.pickups||[]).filter(p=>p.x==null||p.y==null||(p.x>=0&&p.y>=0&&p.x<13&&p.y<7&&seen[p.y*13+p.x]));
  }
  if(!v5Ok(r)&&r.shape=='closet'&&r._preCloset){r.grid.set(r._preCloset);r.shape='1x1';r.bg=null;if(r.pits)r.pits=new Uint8Array(91)}
 }}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);v7Decorate(F,floor);return F}}
