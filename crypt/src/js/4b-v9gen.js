// ---- v0.9 gen: place one cracked feed-mirror on floor 2 or 3; flip a floor into THE MIRROR FEED ----
function v9FlipGrid(g,w,h){if(!g)return g;const n=new Uint8Array(g.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++)n[y*w+(w-1-x)]=g[y*w+x];return n}
function v9FlipDir(d){return d=='w'?'e':d=='e'?'w':d}
function v9FlipDoors(map){if(!map)return map;const n={};for(const d in map)n[v9FlipDir(d)]=map[d];return n}
function v9FreeFeedTile(r){const gw=(r.gw||13),gh=(r.gh||7);
 const ok=(x,y)=>{if(x<1||y<1||x>gw-2||y>gh-2)return false;const w=r.grid7?gw:13,g=r.grid7||r.grid;if(g&&g[y*w+x])return false;if(r.pits){const pw=r.pits.length==(gw*gh)?gw:13;if(r.pits[y*pw+x])return false}if((r.props||[]).some(p=>p.x==x&&p.y==y))return false;if((r.spawns||[]).some(s=>s.x==x&&s.y==y))return false;if((r.pickups||[]).some(p=>p.x==x&&p.y==y))return false;if(r.center&&r.center[0]==x&&r.center[1]==y)return false;return true};
 const cand=[];for(let y=1;y<=gh-2;y++)for(let x=1;x<=gw-2;x++)if(ok(x,y))cand.push([x,y]);
 // Prefer a corner / south-wall tile, off the door cross, so runners don't fall in mid-traverse.
 const dc=(gw/2)|0,dr=(gh/2)|0;
 const score=(p)=>{const x=p[0],y=p[1];let s=0;if(Math.abs(x-dc)<=1)s+=30;if(Math.abs(y-dr)<=1)s+=30;s+=Math.abs(y-(gh-3))+Math.abs(x-(gw-3))*.25;return s};
 if(cand.length)return cand.sort((a,b)=>score(a)-score(b))[0];
 return [Math.max(2,gw-3),Math.max(2,gh-3)]}
function v9PlaceMirror(F,floor,seed){const FR=RNG(hash(seed+':feedplace:'+floor));
 const cand=FR.shuffle(F.rooms.filter(r=>r.kind=='normal'&&!r.hidden&&!r.arena&&r.dist>=1&&r.shape!='closet'&&!(r.gw>13)));
 const room=cand[0]||F.rooms.find(r=>r.kind=='normal'&&!r.hidden);if(!room)return null;
 const[x,y]=v9FreeFeedTile(room);room.feed={x,y,hp:18,broken:0,exit:0};F.hasFeed=1;F.feedRoom=room.id!=null?room.id:F.rooms.indexOf(room);
 if(room.id==null)room.id=F.feedRoom;return room}
function v9BusyTile(r,x,y){if(r.center&&r.center[0]==x&&r.center[1]==y)return true;
 if((r.spawns||[]).some(s=>s.x==x&&s.y==y))return true;
 if((r.pickups||[]).some(p=>p.x==x&&p.y==y))return true;
 if((r.traps||[]).some(t=>t.x==x&&t.y==y))return true;
 if((r.props||[]).some(p=>p.x==x&&p.y==y))return true;
 if((r.terrain||[]).some(p=>p.x==x&&p.y==y))return true;
 if(r.feed&&r.feed.x==x&&r.feed.y==y)return true;
 const gw=r.gw||13,gh=r.gh||7,dc=(gw/2)|0,dr=(gh/2)|0;
 if(Math.abs(x-dc)<=1&&(y<=1||y>=gh-2))return true;if(Math.abs(y-dr)<=1&&(x<=1||x>=gw-2))return true;
 return false}
function v9SpiceMini(F,floor,FR){const room=F.rooms.find(r=>r.kind=='miniboss'&&!r.hidden);if(!room)return;
 const noTwin=room.mini=='poly'||room.mini=='totem';
 // Geometry stays off the miniboss room: v0.4 gen forbids terrain on non-normal rooms
 // and a bad terrain key would crash initRoomProps (TERRAIN[k].hp). Champions only.
 const mods=['','','enraged','shielded'].concat(noTwin?[]:['twin']);
 const mod=FR.pick(mods);room.miniMod=mod}
function v9FlipRoom(r,minGx,maxGx){const gw=r.gw||13,gh=r.gh||7;
 r.gx=(minGx+maxGx)-r.gx;
 if(r.cells)for(const c of r.cells){c.gx=(minGx+maxGx)-c.gx;if(c.ox!=null&&r.bw)c.ox=(r.bw-1)-c.ox}
 if(r.grid&&r.grid.length==91)r.grid=v9FlipGrid(r.grid,13,7);
 if(r.grid7)r.grid7=v9FlipGrid(r.grid7,gw,gh);
 if(r.pits){const pw=r.pits.length==(gw*gh)?gw:13,ph=r.pits.length/pw;r.pits=v9FlipGrid(r.pits,pw,ph)}
 if(r.pits13)r.pits13=v9FlipGrid(r.pits13,13,7);
 r.doors=v9FlipDoors(r.doors);r.secretDoors=v9FlipDoors(r.secretDoors);r.secretOpen=v9FlipDoors(r.secretOpen)||{};
 r.crack=v9FlipDoors(r.crack)||{};
 const flipT=o=>{if(!o)return;if(o.x!=null){if(o.x<=20)o.x=(o._px?gw:/* tile */(o.x>12&&gw>13?gw: (o.x<=12||o.x<gw)? (o._world?gw: (o.x<=12?12:gw-1)) :gw-1))-o.x;}};
 // tile-space lists
 const flipTile=arr=>{if(!arr)return;for(const o of arr){if(o.x==null)continue;const w=(o.x>12||gw>13)&&r.grid7?gw:13;const ww=r.grid7&&o.x>=0?gw:13;o.x=(r.gw||13)-1-o.x;if(o.dir)o.dir=v9FlipDir(o.dir);if(o.linkX!=null)o.linkX=(r.gw||13)-1-o.linkX}};
 flipTile(r.spawns);flipTile(r.pickups);flipTile(r.props);flipTile(r.traps);flipTile(r.terrain);
 if(r.center)r.center=[(r.gw||13)-1-r.center[0],r.center[1]];
 if(r.feed)r.feed.x=(r.gw||13)-1-r.feed.x;
 // world-pixel decor: room width in px including walls
 const W=((r.gw||13)+2)*TILE;
 const flipPx=arr=>{if(!arr)return;for(const o of arr){if(o.x!=null)o.x=W-o.x-(o.w||0)}};
 flipPx(r.art);flipPx(r.vents);flipPx(r.candles);flipPx(r.lights);flipPx(r.tvs);
 r.bg=null;r.live=null;r.visited=false;r.seen=false;r.secretOpen={};r.cleared=false;r.alarmed=0;r.found=false}
function v9DefaultPack(r,FR){const kinds=['glitchling','slop','burntend','staticskull','crumbswarm','lint'];const n=2+FR.int(3),out=[];
 for(let i=0;i<n;i++){const x=2+FR.int(Math.max(1,(r.gw||13)-4)),y=2+FR.int(Math.max(1,(r.gh||7)-4));out.push({t:FR.pick(kinds),x,y,tint:'mirror'})}return out}
function v9BuildMirrorFloor(F,seed,floor){const rooms=F.rooms.map((r,i)=>{const c={};for(const k in r)c[k]=r[k];
  // deep-copy typed / arrays
  if(r.grid)c.grid=r.grid.slice();if(r.grid7)c.grid7=r.grid7.slice();if(r.pits)c.pits=r.pits.slice();if(r.pits13)c.pits13=r.pits13.slice();
  if(r.doors)c.doors=Object.assign({},r.doors);if(r.secretDoors)c.secretDoors=Object.assign({},r.secretDoors);
  c.spawns=(r.spawns||[]).map(s=>Object.assign({},s));c.pickups=(r.pickups||[]).map(p=>Object.assign({},p));
  c.props=(r.props||[]).map(p=>Object.assign({},p));c.traps=(r.traps||[]).map(t=>Object.assign({},t));
  c.terrain=(r.terrain||[]).map(t=>Object.assign({},t));c.cells=r.cells&&r.cells.map(c=>Object.assign({},c));
  c.art=r.art&&r.art.map(a=>Object.assign({},a));c.vents=r.vents&&r.vents.map(v=>Object.assign({},v));
  c.candles=r.candles&&r.candles.map(v=>Object.assign({},v));c.lights=r.lights&&r.lights.map(v=>Object.assign({},v));c.tvs=r.tvs&&r.tvs.map(v=>Object.assign({},v));
  if(r.feed)c.feed=Object.assign({},r.feed);if(r.center)c.center=r.center.slice();
  c.id=i;c.bg=null;c.live=null;return c});
 const vis=rooms.filter(r=>!r.hidden);const minGx=Math.min(...vis.map(r=>r.gx)),maxGx=Math.max(...vis.map(r=>r.gx));
 const FR=RNG(hash(seed+':mbuild:'+floor));
 const relic=FR.pick(MIRROR_ITEMS);
 const mMini=FR.pick(MIRROR_MINIS);
 for(const r of rooms){
  v9FlipRoom(r,minGx,maxGx);
  if(r.kind=='boss'){r.kind='reflect';r.spawns=[];r.arena=0;r.mini=null;r.secretBoss=0;
   const cx=r.center?r.center[0]:((r.gw||13)/2|0),cy=r.center?r.center[1]:((r.gh||7)/2|0);
   r.pickups=[{t:'item',id:relic,x:cx,y:cy}];r.feed={x:cx,y:Math.min((r.gh||7)-2,cy+2),hp:0,broken:1,exit:1};r.reflect=1;r.reflectItem=relic}
  else if(r.kind=='miniboss'){r.mini=mMini;r.spawns=[{t:'mini',x:r.center?r.center[0]:6,y:r.center?r.center[1]:3,boss:mMini}];r.miniMod='';r.cleared=false}
  else if(r.kind=='normal'){r.spawns=(r.spawns||[]).filter(s=>s.t!='boss'&&s.t!='mini').map(s=>Object.assign({},s,{tint:'mirror'}));if(!r.spawns.length)r.spawns=v9DefaultPack(r,FR);r.cleared=false}
  else {r.cleared=!!(r.kind=='start'||r.kind=='shop'||r.kind=='treasure');if(r.kind=='normal')r.cleared=false}
  if(r.feed&&!r.reflect){r.feed.broken=1;r.feed.exit=1;r.feed.hp=0} // entrance mirror in the entry room is already open as the way back? No: only the reflection room has the exit. The entry room's flipped feed should also work as a return door so you can leave early.
  if(r.feed&&!r.exit&&!r.reflect){r.feed.broken=1;r.feed.exit=1;r.feed.hp=0}
 }
 const out={seed:F.seed,start:F.start,boss:F.boss,rooms,hasFeed:1,feedRoom:F.feedRoom,mirror:1,reflectItem:relic,mirrorMini:mMini,orig:F};
 return out}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);
 if(floor==v9MirrorFloorN(seed))v9PlaceMirror(F,floor,seed);
 const FR=RNG(hash(seed+':spice:'+floor));v9SpiceMini(F,floor,FR);
 return F}}
