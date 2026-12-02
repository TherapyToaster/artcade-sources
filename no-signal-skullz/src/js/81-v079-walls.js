// =====================================================================
// v0.7.9 WALL MEDIA: more of Coty's art on the NO SIGNAL TV wall screens. Wall-only media (src/wall_meta.json, built by
// tools/build_walls.py) are frame strips in media/walls/<id>.webp, LAZY-LOADED only when a floor actually shows one (a "tuning"
// static loop plays until the strip arrives). Stills get a subtle glitch loop; the video is a muted seamless frame loop.
// Rotation: atlas animations + wall media in one list; each floor shows the next 2-3 sources, so every source appears within a
// few floors. A gallery piece that also has a wall strip (RED SKULLZ) uses the smoother strip on screens.
// =====================================================================
const WALL_META=window.WALLMETA||[],WALLC={},WALLCB={},WALLT={},WFAIL={};
function SCREEN_SRC(){if(SCREEN_SRC.L)return SCREEN_SRC.L;const viaWall=new Set(WALL_META.map(m=>m.gallery).filter(Boolean));
 const A=ART_ANIM.filter(i=>!viaWall.has(ART_META[i].id)).map(i=>({a:i})),Wm=WALL_META.map((m,j)=>({w:j})),L=[];
 // interleave new wall media with the older animations so a run sees new art early
 for(let k=0;k<Math.max(A.length,Wm.length);k++){if(Wm[k])L.push(Wm[k]);if(A[k])L.push(A[k])}return SCREEN_SRC.L=L}
function wallLoad(j,cb){if(WALLC[j]){cb&&cb(true);return}if(WFAIL[j]){cb&&cb(false);return}(WALLCB[j]=WALLCB[j]||[]).push(cb);if(WALLT[j])return;WALLT[j]=performance.now();
 const im=new Image();im.decoding='async';im.onload=()=>{const c=mk(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);
  try{g.getImageData(0,0,1,1)}catch(e){return fail()} // file:// or a CDN without CORS taints the canvas -> fall back
  WALLC[j]=c;WALLT[j]=performance.now()-WALLT[j];for(const f of WALLCB[j]||[])f&&f(true);WALLCB[j]=[]};
 const fail=()=>{WALLT[j]=-1;WFAIL[j]=1;for(const f of WALLCB[j]||[])f&&f(false);WALLCB[j]=[]};im.onerror=fail;im.src=(window.MEDIA_BASE||'media/')+'walls/'+WALL_META[j].id+'.webp'}
// the same bezel/scanlines as the atlas screens (screenBlock), drawing frames from the strip; until it loads: tuning static
function wallBlock(j){const ok=!!WALLC[j],k=(ok?'w':'wz')+j;if(BLOCKS.has(k))return BLOCKS.get(k);const M=WALL_META[j],n=ok?M.n:3,out=[];
 const s=Math.min(104/M.w,88/M.h),aw=Math.round(M.w*s),ah=Math.round(M.h*s),x=64-aw/2|0,y=58-ah/2|0;
 for(let f=0;f<n;f++){const c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#0009';g.fillRect(x-4,y-4,aw+12,ah+18);g.fillStyle='#14141c';g.fillRect(x-6,y-6,aw+12,ah+18);g.fillStyle='#2a2a36';g.fillRect(x-4,y-4,aw+8,ah+14);g.fillStyle='#050508';g.fillRect(x-1,y-1,aw+2,ah+2);
  if(ok){g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(WALLC[j],f*128+M.ox,M.oy,M.w,M.h,x,y,aw,ah)}
  else{let r=(j*977+f*131)|1;for(let yy=0;yy<ah;yy+=2)for(let xx=0;xx<aw;xx+=2){r=r*16807%2147483647;const v=(r%200)+30;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(x+xx,y+yy,2,2)}
   g.fillStyle='#000a';g.fillRect(x,y+ah/2-7,aw,13);g.fillStyle='#FFD400';g.font='bold 7px monospace';g.textAlign='center';g.fillText('TUNING…',64,y+ah/2+3)}
  g.fillStyle='rgba(0,0,0,.22)';for(let yy=0;yy<ah;yy+=2)g.fillRect(x,y+yy,aw,1);
  g.fillStyle='#ff0040';g.fillRect(x+aw-6,y+ah+4,3,2);g.fillStyle='#e3b303';g.font='bold 5px monospace';g.textAlign='left';g.fillText('NO SIGNAL TV',x,y+ah+7);out.push(rawU32(c))}
 BLOCKS.set(k,out);return out}
function wallTexs(tile,j){return onWall(tile,wallBlock(j),(WALLC[j]?'w':'wz')+tile+'/'+j)}
function screenAssign(picked,fk,R){const att=MUTE||document.body.classList.contains('attract'),L=att?SCREEN_SRC().filter(x=>x.a!=null):SCREEN_SRC().filter(x=>x.a!=null||!WFAIL[x.w]), // title attract loop: atlas only (no downloads)
 n=Math.max(1,picked.length),fl=WSPEC_FLOOR=(WSPEC_FLOOR||0)+1;
 picked.forEach((q,k)=>{const src=L[(((fk*3+k)%L.length)+L.length)%L.length];
  if(src.a!=null){const piece=src.a,M=ART_META[piece];WSPEC.set(q.c,{Ts:screenTexs(map[q.c],piece),ms:M.ms||120,ph:(R()*M.n)|0,face:q.o,screen:1,piece});return}
  const j=src.w,M=WALL_META[j],gi=M.gallery?ART_META.findIndex(m=>m.id==M.gallery):-1,tile=map[q.c];
  const S={Ts:wallTexs(tile,j),ms:WALLC[j]?M.ms:140,ph:(R()*M.n)|0,face:q.o,screen:1,piece:gi>=0?gi:-1,media:M.id,name:M.name,loaded:!!WALLC[j]};WSPEC.set(q.c,S);
  if(!WALLC[j])wallSoon(j,ok=>{if(WSPEC.get(q.c)!==S||WSPEC_FLOOR!==fl)return;
   if(ok){S.Ts=wallTexs(tile,j);S.ms=M.ms;S.loaded=true;return}
   const A=ART_ANIM.filter(i=>!WALL_META.some(m=>m.gallery==ART_META[i].id)),piece=A.length?A[(fk+k)%A.length]:ART_ANIM[0];if(piece==null)return;const AM=ART_META[piece]; // couldn't load: show an atlas piece instead
   Object.assign(S,{Ts:screenTexs(tile,piece),ms:AM.ms||120,piece,media:null,name:null,loaded:true})})})}
let WSPEC_FLOOR=0;const WPEND=[];
// downloads only start once a real run is on screen (never from the title screen / attract loop)
function wallSoon(j,cb){if(state=='play'&&!MUTE)wallLoad(j,cb);else WPEND.push([j,cb])}
setInterval(()=>{if(WPEND.length&&state=='play'&&!MUTE){const L=WPEND.splice(0);for(const [j,cb] of L)wallLoad(j,cb)}},250);
Object.defineProperties(TT,{wallMeta:{get:()=>WALL_META},wallLoaded:{get:()=>WALL_META.map((m,j)=>!!WALLC[j])},wallLoadMs:{get:()=>WALL_META.map((m,j)=>WALLT[j]||0)},screenSrc:{get:()=>SCREEN_SRC().map(s=>s.a!=null?ART_META[s.a].id:WALL_META[s.w].id)}});
