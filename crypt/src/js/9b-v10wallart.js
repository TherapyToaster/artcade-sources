// ---- v0.10.3-v0.10.8: skull-only set, every visible piece animates (no cap), Effects Low animates at <=8 fps without scanlines/glitch slices ----
// ---- v0.10 NFT FEED SCREENS: Coty's NFT GIFs as framed, animated wall art (lazy sprite strips, seeded per run, credited) ----
const WA_MAX_ANIM=Infinity,WA_LOW_MS=125,WA_MAX_LOAD=2,WA_CACHE=12,WA_NEAR=18;
const WA_IMG=new Map();let WA_LOADING=0;const WA_QUEUE=[];let WA_ANIM_N=0,WA_HUB_N=0;
const WA_STATS={loads:0,errs:0,evict:0,drawn:0,anim:0,static:0};
const WA_OWN=WA_PIECES.map((p,i)=>p.own?i:-1).filter(i=>i>=0),WA_OTHER=WA_PIECES.map((p,i)=>p.own?-1:i).filter(i=>i>=0);
function waPump(){while(WA_LOADING<WA_MAX_LOAD&&WA_QUEUE.length){const e=WA_QUEUE.shift();if(e.dead)continue;WA_LOADING++;
  e.img.onload=()=>{WA_LOADING--;e.ok=1;WA_STATS.loads++;waPump()};e.img.onerror=()=>{WA_LOADING--;e.err=1;WA_STATS.errs++;waPump()};
  e.img.decoding='async';e.img.src='assets/wallart/'+e.pc.f+'?v='+VERSION}}
function waEvict(){if(WA_IMG.size<=WA_CACHE)return;const live=new Set();const R=waCurRoom();if(R&&R.art)for(const a of R.art)if(a.wa!=null)live.add(WA_PIECES[a.wa].id);
 const ents=[...WA_IMG.values()].filter(e=>!live.has(e.pc.id)&&!(WA_LOADING&&!e.ok&&!e.err)).sort((a,b)=>a.last-b.last);
 while(WA_IMG.size>WA_CACHE&&ents.length){const e=ents.shift();e.dead=1;try{e.img.onload=e.img.onerror=null;e.img.src=''}catch(_){}WA_IMG.delete(e.pc.id);WA_STATS.evict++}}
function waImg(pc){let e=WA_IMG.get(pc.id);if(!e){e={pc,img:new Image(),ok:0,err:0,last:0};WA_IMG.set(pc.id,e);WA_QUEUE.push(e);waPump();waEvict()}e.last=performance.now();return e}
function waCurRoom(){if(GS.run&&GS.run.room&&(GS.mode=='play'||GS.mode=='pause'||GS.mode=='perk'||GS.mode=='over'))return GS.run.room;if(GS.hub&&GS.hub.room)return GS.hub.room;return null}
function waCurP(){if(GS.run&&GS.run.P&&GS.mode=='play')return GS.run.P;if(GS.hub&&GS.hub.P&&GS.mode=='hub')return GS.hub.P;return null}
// ---------- placement ----------
function waBounds(R){if(typeof v7Sized=='function'&&v7Sized(R)){const S=Rsz(R);return {pw:S.pw,ph:S.ph}}return {pw:RPW,ph:RPH}}
function waDoorRects(R){const out=[];const D=Object.assign({},R.doors||{},R.secretDoors||{});
 for(const d in D)out.push(doorRect(d)); // classic door rects are always kept clear too
 if(typeof doorTiles=='function'){const B=waBounds(R);try{for(const t of doorTiles(R)){const cx=(t.x+1)*TILE+8,cy=(t.y+1)*TILE+8;
   if(t.d=='n')out.push({x:cx-18,y:0,w:36,h:24});else if(t.d=='s')out.push({x:cx-18,y:B.ph-24,w:36,h:24});
   else if(t.d=='w')out.push({x:0,y:cy-18,w:24,h:36});else out.push({x:B.pw-24,y:cy-18,w:24,h:36})}}catch(_){}}
 return out}
function waFits(R,a,skip){const B=waBounds(R);if(a.x<1||a.y<0||a.x+a.w>B.pw-1||a.y+a.h>B.ph-2)return false;
 for(const d of waDoorRects(R))if(rectsHit(a,d,2))return false;
 if(typeof v7HitsSeam=='function'&&v7Sized(R)&&v7HitsSeam(R,a.x,a.y,a.w,a.h))return false;
 for(const o of R.art||[])if(o!==skip&&rectsHit(a,o,3))return false;
 if(R.feed){const fx=(R.feed.x+1)*TILE,fy=(R.feed.y+1)*TILE;if(rectsHit(a,{x:fx-4,y:fy-4,w:24,h:24},2))return false}
 return true}
function waEnlarge(R,a){const s=Math.max(18,Math.min(24,Math.max(a.w,a.h)));const cx=a.x+a.w/2,cy=a.y+a.h/2;
 const side=a.wall=='w'||a.wall=='e';const t={x:Math.round(cx-s/2),y:Math.round(side?cy-s/2:Math.max(1,a.y)),w:s,h:s};
 if(!side&&t.y+t.h>26)t.y=Math.max(1,26-t.h);
 if(waFits(R,t,a)){a.x=t.x;a.y=t.y;a.w=t.w;a.h=t.h}}
function waAddSlot(R,rng){const B=waBounds(R);for(let g=0;g<24;g++){const s=18+rng.int(5),x=8+rng.int(Math.max(1,B.pw-16-s)),y=2+rng.int(3);
  const a={id:(typeof NFT_PIECES!='undefined'&&NFT_PIECES[0]?NFT_PIECES[0].id:'x'),x,y,w:s,h:s,wall:'n',frame:'iron',tilt:0,torn:0,flip:0,tint:null,anim:0};
  if(waFits(R,a,null)){R.art=R.art||[];R.art.push(a);return a}}return null}
function waPick(rng,used){for(let g=0;g<30;g++){const pool=WA_OWN.length>=3&&rng.chance(.3)?WA_OWN:WA_PIECES.map((_,i)=>i);const i=pool[rng.int(pool.length)];if(!used||!used.has(i)||g>25){used&&used.add(i);return i}}return 0}
function waAssign(R,seed,used,hub){if(!R)return R;R.art=R.art||[];if(R._wa||R.art.some(a=>a.wa!=null)){R._wa=1;return R}R._wa=1;
 if(R.kind=='mirrorExit'||R.reflect&&!R.art.length)return R;
 const rng=RNG(hash(String(seed)+':wa10'));const want=hub?2+rng.int(2):1+rng.int(3);
 if(hub){// town: the north wall is all buildings, so feed screens hang on the side walls (no doors there)
  const slots=rng.shuffle([[1,40,'w'],[1,70,'w'],[RPW-16,40,'e'],[RPW-16,70,'e']]).slice(0,want);const used=new Set();
  for(const[x,y,wall] of slots)R.art.push({id:'wa-hub',x,y,w:15,h:15,wall,frame:'iron',tilt:0,torn:0,flip:0,tint:null,anim:0,wa:waPick(rng,used),wseed:rng.int(997),hubwa:1});
  R._waPlain=null;return R}
 const nudge=a=>{if(waFits(R,a,a))return true;const o={x:a.x,y:a.y};for(const[dx,dy]of[[0,-4],[0,-8],[-6,0],[6,0],[0,-12],[-12,0],[12,0]]){a.x=o.x+dx;a.y=o.y+dy;if(waFits(R,a,a))return true}a.x=o.x;a.y=o.y;return false};
 const slots=rng.shuffle(R.art.filter(a=>a.wa==null).slice()).filter(nudge);
 while(slots.length<want){const s=waAddSlot(R,rng);if(!s)break;slots.push(s)}
 for(let k=0;k<Math.min(want,slots.length);k++){const a=slots[k];a.wa=waPick(rng,used);a.tilt=0;a.flip=0;a.torn=0;
  a.wseed=rng.int(997);if(!hub)waEnlarge(R,a)}
 R._waPlain=null;return R}
function waDecorate(F,seed,floor){if(!F||!F.rooms)return F;const used=new Set();for(const r of F.rooms){if(r.hidden)continue;waAssign(r,(r.seed||r.id)+':'+seed+':'+floor,used,0)}return F}
{const _gf=genFloor;genFloor=function(seed,floor,pool,used){const F=_gf(seed,floor,pool,used);try{waDecorate(F,seed,floor)}catch(e){console.warn('wallart',e)}return F}}
function waEnsure(R){if(!R||R._wa)return;const hub=GS.hub&&R===GS.hub.room;
 waAssign(R,hub?('hub:'+((SAVE.stats&&((SAVE.stats.kills|0)+(SAVE.stats.deaths|0)*7+(SAVE.stats.clears|0)*13))|0)+':'+WA_HUB_N):((R.seed||R.id||1)+':late'),null,hub)}
{const _eh=enterHub;enterHub=function(){WA_HUB_N++;const r=_eh.apply(this,arguments);try{waEnsure(GS.hub&&GS.hub.room)}catch(e){}return r}}
// ---------- drawing ----------
function waNoise(x,y,w,h,s){bx.fillStyle='#14121a';bx.fillRect(x,y,w,h);const t=(GS.t>>1)+s;
 for(let i=0;i<10;i++){const r=hash(t*31+i)%1000;bx.fillStyle=i%3==0?'#2a2733':i%3==1?'#3a3446':'#1e1b26';bx.fillRect(x+(r%w),y+((r>>3)%h),1+(r%3),.6)}
 bx.fillStyle='rgba(0,240,255,.35)';bx.fillRect(x,y+((GS.t+s)%h),w,.5)}
function waDrawPiece(a){const pc=WA_PIECES[a.wa];if(!pc)return;const e=waImg(pc),hi=fxHi(),s=a.wseed||0;
 const x=a.x,y=a.y,w=a.w,h=a.h,own=!!pc.own,rim=own?'#ffd400':'#c8862a';
 // glitch frame: ink bezel, rim, RGB split edges, burnt corner bolts
 bx.fillStyle='#0b0a0f';bx.fillRect(x-2.5,y-2.5,w+5,h+5);
 bx.fillStyle=rim;bx.fillRect(x-2,y-2,w+4,.75);bx.fillRect(x-2,y+h+1.25,w+4,.75);bx.fillRect(x-2,y-2,.75,h+4);bx.fillRect(x+w+1.25,y-2,.75,h+4);
 const jit=hi&&((GS.t+s*7)%150)<5?1:0;
 bx.fillStyle='#ff2bd6';bx.fillRect(x-2.75-jit*.6,y-1,.5,h*.6);bx.fillRect(x+w*.3,y-2.75,w*.5,.5);
 bx.fillStyle='#00f0ff';bx.fillRect(x+w+2.25+jit*.6,y+h*.35,.5,h*.6);bx.fillRect(x+w*.1,y+h+2.25,w*.45,.5);
 bx.fillStyle='#8a5a12';bx.fillRect(x-2,y-2,1.5,1.5);bx.fillRect(x+w+.5,y-2,1.5,1.5);bx.fillRect(x-2,y+h+.5,1.5,1.5);bx.fillRect(x+w+.5,y+h+.5,1.5,1.5);
 // screen
 bx.save();bx.beginPath();bx.rect(x,y,w,h);bx.clip();
 if(e.ok&&e.img.naturalWidth){const n=Math.max(1,pc.n|0);let f=0;
  if(n>1&&WA_ANIM_N<WA_MAX_ANIM){const ms=hi?Math.max(40,pc.ms):Math.max(WA_LOW_MS,pc.ms);f=((performance.now()/ms)+s)%n|0;WA_ANIM_N++;WA_STATS.anim++;if(!hi)WA_STATS.lowAnim=(WA_STATS.lowAnim||0)+1}else WA_STATS.static++;
  const sm=bx.imageSmoothingEnabled;bx.imageSmoothingEnabled=true;
  bx.drawImage(e.img,f*WA_CELL,0,WA_CELL,WA_CELL,x,y,w,h);
  if(jit){const by=y+((s*13+GS.t)%Math.max(1,h-3));bx.drawImage(e.img,f*WA_CELL,(by-y)/h*WA_CELL,WA_CELL,3/h*WA_CELL,x+1.5,by,w,3)}
  bx.imageSmoothingEnabled=sm}
 else waNoise(x,y,w,h,s);
 if(hi){bx.fillStyle='rgba(11,10,15,.18)';for(let yy=y+((GS.t>>2)&1)*.5;yy<y+h;yy+=1.5)bx.fillRect(x,yy,w,.4)}
 bx.restore();
 // LIVE dot
 if(!hi||((GS.t+s)>>4)%2){bx.fillStyle='#ff2045';bx.fillRect(x+w-2.5,y+1,1.5,1.5)}
 WA_STATS.drawn++}
{const _dwa=drawWallArt;drawWallArt=function(R){if(!R)return _dwa(R);try{waEnsure(R)}catch(e){}
 const all=R.art||[];if(!all.some(a=>a.wa!=null))return _dwa(R);
 if(!R._waPlain||R._waPlainSrc!==all||R._waPlainN!==all.length){R._waPlain=all.filter(a=>a.wa==null);R._waPlainSrc=all;R._waPlainN=all.length}
 R.art=R._waPlain;try{_dwa(R)}finally{R.art=all}
 for(const a of all)if(a.wa!=null&&!a.hubwa)waDrawPiece(a);
 bx.globalAlpha=1;bx.globalCompositeOperation='source-over'}}
// town: the live drawHub (70-render) never calls drawWallArt, so draw the hub's feed screens on top of it
{const _dh=drawHub;drawHub=function(){_dh();const H=GS.hub;if(!H||!H.room)return;try{waEnsure(H.room)}catch(e){}
 bx.save();bx.translate(ROOMX,ROOMY);for(const a of H.room.art||[])if(a.hubwa&&a.wa!=null)waDrawPiece(a);bx.restore();bx.globalAlpha=1;bx.globalCompositeOperation='source-over'}}
// ---------- caption when the player walks near ----------
let WA_NEAR_A=null;
function waRectDist(P,a){const dx=Math.max(a.x-P.x,0,P.x-(a.x+a.w)),dy=Math.max(a.y-P.y,0,P.y-(a.y+a.h));return Math.hypot(dx,dy)}
function waNearest(){const P=waCurP(),R=waCurRoom();if(!P||!R||!R.art)return null;let best=null,bd=1e9;
 for(const a of R.art){if(a.wa==null)continue;const d=waRectDist(P,a);if(d<bd){bd=d;best=a}}return bd<=WA_NEAR?best:null}
function waCredit(pc){return pc.own?'ART BY COTY LAKE':(pc.art?'BY '+pc.art+' \u00b7 ':'')+'USED WITH THE ARTIST\u2019S PERMISSION'}
function waCaptionTick(){const el=$('waCap');if(!el)return;const a=(GS.slide||GS.paused)?null:waNearest();
 if(a===WA_NEAR_A)return;WA_NEAR_A=a;if(!a){el.classList.remove('show');return}
 const pc=WA_PIECES[a.wa];el.querySelector('b').textContent=pc.name;el.querySelector('span').textContent=pc.col+' \u00b7 '+waCredit(pc);el.classList.toggle('own',!!pc.own);el.classList.add('show')}
{const _fr=frame;frame=function(t){WA_ANIM_N=0;_fr(t);try{waCaptionTick()}catch(e){}}}
// ---------- credits list ----------
function waBuildCredits(){const L=$('waList');if(!L||L.dataset.built)return;L.dataset.built='1';
 const own=WA_PIECES.filter(p=>p.own),oth=WA_PIECES.filter(p=>!p.own);
 const head=document.createElement('p');head.className='waSum';head.textContent=WA_PIECES.length+' PIECES ON THE WALLS \u00b7 '+own.length+' BY COTY LAKE \u00b7 '+oth.length+' FROM '+new Set(oth.map(p=>p.col)).size+' COLLECTIONS, USED WITH EACH ARTIST\u2019S PERMISSION';L.appendChild(head);
 const sec=(title,list)=>{const h=document.createElement('h3');h.textContent=title;L.appendChild(h);
  const groups=new Map();for(const p of list){if(!groups.has(p.col))groups.set(p.col,[]);groups.get(p.col).push(p)}
  for(const[col,ps] of groups){const d=document.createElement('div');d.className='waRow';d.dataset.n=ps.length;
   const c=document.createElement('b');c.textContent=col+(ps[0].own?'  \u2014 COTY LAKE':'');d.appendChild(c);
   const s=document.createElement('span');s.textContent=ps.map(p=>p.name+(p.art?' (by '+p.art+')':'')).join(' \u00b7 ');d.appendChild(s);
   for(const p of ps){const i=document.createElement('i');i.className='waItem';i.dataset.id=p.id;i.hidden=true;i.textContent=p.name+' | '+p.col+' | '+p.by;d.appendChild(i)}
   L.appendChild(d)}};
 sec('COTY LAKE \u00b7 OWN ART',own);sec('GUEST ARTISTS \u00b7 BY COLLECTION',oth)}
function showWallArt(){waBuildCredits();const el=$('waCredits');if(!el)return;el.classList.add('show');GS.waOpen=1;const L=$('waList');if(L)L.scrollTop=0}
function hideWallArt(){const el=$('waCredits');if(el)el.classList.remove('show');GS.waOpen=0}
(function waBindUI(){const add=(parent,id,label,before)=>{const p=$(parent);if(!p||$(id))return;const b=document.createElement('button');b.className='btn alt';b.id=id;b.textContent=label;
  b.onclick=e=>{e.stopPropagation();showWallArt()};if(before&&$(before)&&$(before).parentNode)$(before).parentNode.insertBefore(b,$(before));else p.appendChild(b)};
 const tb=$('bSetT');if(tb&&!$('bCredT')){const b=document.createElement('button');b.className='btn alt';b.id='bCredT';b.textContent='CREDITS';b.onclick=e=>{e.stopPropagation();showWallArt()};tb.parentNode.insertBefore(b,tb)}
 add('pause','bWallPause','WALL ART','bQuit');add('settings','bWallSet','WALL ART','bSetClose');
 const c=$('bWaClose');if(c)c.onclick=e=>{e.stopPropagation();hideWallArt()};
 addEventListener('keydown',e=>{if(GS.waOpen&&(e.key=='Escape'||e.key=='Enter')){e.stopImmediatePropagation();e.preventDefault();hideWallArt()}},{capture:true});
 if(typeof armTouchClicks=='function')armTouchClicks()})();
Object.assign(window.CR,{WA_PIECES,WA_EXCLUDED_N,WA_STATS,WA_MAX_ANIM,waAssign,waDecorate,waEnsure,waNearest,waDoorRects,waFits,waImg,
 waCache:()=>[...WA_IMG.values()].map(e=>({id:e.pc.id,ok:e.ok,err:e.err})),waLoading:()=>WA_LOADING,waQueue:()=>WA_QUEUE.length,
 showWallArt,hideWallArt,waAnimLast:()=>WA_ANIM_N,enterHub,genFloor});
