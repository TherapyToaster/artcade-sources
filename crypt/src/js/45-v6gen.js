// ---- v0.6 generation: seeded NFT wall art + steam vents, never covering doors ----
function v6Avoid(room){const o={};for(const d in (room.doors||{}))o[d]=room.doors[d];for(const d in (room.secretDoors||{}))o[d]=room.secretDoors[d];return o}
function v6PlaceArt(room,hub){
  if(!room||!NFT_PIECES||!NFT_PIECES.length)return room&&(room.art=room.art||[]),room&&room.art;
  const R=RNG(hash((room.seed||1)+':v6art'));
  const avoid=v6Avoid(room),art=[],used=[];
  const tryPut=(a)=>{if(a.x<1||a.y<0||a.x+a.w>RPW-1||a.y+a.h>RPH-2)return 0;if(artHitsDoor(a,avoid))return 0;if(artHitsList(a,used,4))return 0;art.push(a);used.push(a);return 1};
  const pick=()=>NFT_PIECES[R.int(NFT_PIECES.length)];
  const style=pc=>{const torn=R.chance(.16),tilt=R.chance(.22)?(R()-.5)*.2:0,flip=R.chance(.12);
    const frame=torn?R.pick(['torn','tape']):R.pick(['wood','gold','chrome','tape','iron']);
    const tint=R.chance(.3)?R.pick(['toast','butter','glitch','pyrite']):null;
    return {id:pc.id,torn,tilt,flip,frame,tint,anim:pc.anim||0}};
  if(hub||room.kind=='hub'){
    const slots=[[6,44,16,24,'w'],[218,44,16,24,'e'],[24,18,20,16,'n'],[186,18,20,16,'n']];
    const seen=new Set();
    for(const[x,y,w,h,wall] of slots){let pc=pick(),g=0;while(seen.has(pc.id)&&g++<40)pc=pick();seen.add(pc.id);const s=style(pc);tryPut({...s,x,y,w,h,wall,gallery:1})}
    room.art=art;return art}
  const n=room.kind=='shop'||room.kind=='treasure'?2:room.kind=='secret'?2:2+R.int(3);
  const bands=[[20,36],[50,78],[162,190],[208,226]];
  if(!room.doors||room.doors.n==null)bands.splice(2,0,[100,140]);
  // shuffle bands
  for(let i=bands.length-1;i>0;i--){const j=R.int(i+1),[a,b]=[bands[i],bands[j]];bands[i]=b;bands[j]=a}
  let placed=0;
  for(const[lo,hi] of bands){if(placed>=n)break;const pc=pick(),s=style(pc),w=16+R.int(10),h=14+R.int(6),x=lo+R.int(Math.max(1,hi-lo-w)),y=2+R.int(3);
    if(tryPut({...s,x,y,w,h,wall:'n'}))placed++}
  if(R.chance(.55)&&room.kind!='start'){
    const wall=R.chance(.5)?'w':'e',w=12+R.int(4),h=18+R.int(8),x=wall=='w'?2:RPW-2-w,y=R.chance(.5)?22+R.int(18):92+R.int(12),pc=pick(),s=style(pc);
    tryPut({...s,x,y,w,h,wall})}
  room.art=art;return art}
function v6PlaceVents(room){
  if(!room||room.kind=='hub')return room&&(room.vents=room.vents||[]),room&&room.vents;
  const R=RNG(hash((room.seed||1)+':vent')),n=R.chance(.55)?1+R.int(2):0,vents=[],g=room.grid,pits=room.pits;
  const doorCells=new Set();for(const d in (room.doors||{})){const t=typeof DOOR_TILE!=='undefined'?DOOR_TILE[d]:null;if(t)doorCells.add(t[1]*13+t[0])}
  let guard=40;
  while(vents.length<n&&guard--){const tx=1+R.int(11),ty=1+R.int(5),i=ty*13+tx;if(g&&g[i])continue;if(pits&&pits[i])continue;if(doorCells.has(i))continue;
    const x=(tx+1)*TILE+8,y=(ty+1)*TILE+10;if(vents.some(v=>Math.hypot(v.x-x,v.y-y)<24))continue;
    vents.push({x,y,k:R.chance(.4)?'chimney':'steam'})}
  room.vents=vents;return vents}
function v6Decorate(F){if(!F||!F.rooms)return F;for(const r of F.rooms){if(r.hidden)continue;v6PlaceArt(r,0);v6PlaceVents(r)}return F}
function v6DecorateHub(room){v6PlaceArt(room,1);room.vents=room.vents||[{x:56,y:18,k:'chimney'},{x:70,y:18,k:'steam'}];return room}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);v6Decorate(F);return F}}
function setArt(list){const R=GS.run&&GS.run.room;if(!R)return;R.art=(list||[]).map(a=>{if(Array.isArray(a)){const pc=NFT_PIECES[a[0]]||NFT_PIECES[0];return {id:typeof a[0]==='string'?a[0]:pc.id,x:a[1],y:a[2],w:a[3]||18,h:a[4]||16,wall:a[5]||'n',frame:a[6]||'wood',tilt:0,torn:0,flip:0,tint:null,anim:pc&&pc.anim||0}}return {...a}})}
function setVents(list){const R=GS.run&&GS.run.room;if(!R)return;R.vents=(list||[]).map(v=>Array.isArray(v)?{x:v[0],y:v[1],k:v[2]||'steam'}:{...v})}
