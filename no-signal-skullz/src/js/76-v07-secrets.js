// ---------- v0.7: Doom-style secrets with Coty's art, the Gallery, art screens on the walls, the 404 death easter egg ----------
// Every floor (normal, boss arena, finale, secret floor) has a secret pocket behind a HOLLOW wall (crack with warm light,
// faint flicker, dust trickling out when you're close). USE (E/SPACE or the phone USE button) or a shot sinks the wall into the
// floor. Inside hangs one of Coty's art pieces as a framed (animated if the piece is) painting. Walking up to it adds it to the
// Gallery. Gallery saves use STABLE piece ids (localStorage 'skullz_gallery' = {ids:[...], egg:0/1}), so pieces can be
// appended to tools/art_pieces.json later without breaking progress.
// Art screens: 2-3 normal walls per floor become NO SIGNAL TV screens looping Coty's animated pieces (frames from the atlas;
// a screen costs nothing unless it is drawn).
const ART_META=window.ARTMETA||[];let ART_N=ART_META.length;const ART_ANIM=ART_META.map((m,i)=>m.n>1?i:-1).filter(i=>i>=0);
const OPENING=new Map(),WSPEC=new Map();let GAL=null;const V07HOOKS=[];let HIDDEN=null,ARTC=null,ART_POCKET=-1,ART_PIECE=-1,ART_GOT=false,MAIN_SEC=-1;
function galLoad(){const g=load('skullz_gallery',{});g.ids=g.ids||[];g.seen=g.seen||[];if(typeof TT!=='undefined'&&TT.artReady&&ART_META&&ART_META.length){const ok=new Set(ART_META.map(m=>m.id));g.ids=g.ids.filter(id=>ok.has(id));g.seen=g.seen.filter(id=>ok.has(id))}return g}
function galHas(i){return galLoad().ids.includes(ART_META[i].id)}
function galFound(i){const g=galLoad(),id=ART_META[i].id;if(!g.seen.includes(id))g.seen.push(id);if(!g.ids.includes(id)){g.ids.push(id);save('skullz_gallery',g);return true}save('skullz_gallery',g);return false}
(function(){if(!window.ARTATLAS)return;const im=new Image();im.onload=()=>{ARTC=mk(im.width,im.height);ARTC.getContext('2d').drawImage(im,0,0);if(typeof map!='undefined'&&map&&state=='play')v07Specials()};im.src=window.ARTATLAS})();
function texCanvas(T){const c=mk(64,64),g=c.getContext('2d'),d=g.createImageData(64,64);new Uint32Array(d.data.buffer).set(T);g.putImageData(d,0,0);return c}
function canvasU32(c,w,h){const u=new Uint32Array(c.getContext('2d').getImageData(0,0,w,h).data.buffer.slice(0));for(let i=0;i<u.length;i++)u[i]=(u[i]|0xff000000)>>>0;return u}
function artDraw(g,i,f,x,y,w,h){const M=ART_META[i];if(!M||!ARTC)return false;g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';g.drawImage(ARTC,(f%M.n)*128+M.ox,M.row*128+M.oy,M.w,M.h,x,y,w,h);return true}
function fitIn(i,bw,bh){const M=ART_META[i];if(!M)return[bw,bh];const k=Math.min(bw/M.w,bh/M.h);return[Math.round(M.w*k),Math.round(M.h*k)]}
// v0.7.1: paintings/screens are composed from a per-piece transparent "block" (frame/bezel + art, drawn once per piece and cached)
// blitted onto the wall texture with typed arrays — no canvas readbacks during floor builds (the attract loop builds a floor per scene).
const BLOCKS=new Map(),TEXCACHE=new Map();
function rawU32(c){return new Uint32Array(c.getContext('2d',{willReadFrequently:true}).getImageData(0,0,128,128).data.buffer.slice(0))}
function paintBlock(piece){const k='p'+piece;if(BLOCKS.has(k))return BLOCKS.get(k);const M=ART_META[piece],n=M?M.n:1,out=[];const[aw,ah]=fitIn(piece,92,98),x=64-aw/2|0,y=56-ah/2|0;
 for(let f=0;f<n;f++){const c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#0008';g.fillRect(x-5,y-3,aw+14,ah+14);g.fillStyle='#5a3a08';g.fillRect(x-7,y-7,aw+14,ah+14);g.fillStyle='#e3b303';g.fillRect(x-6,y-6,aw+12,ah+12);
  g.fillStyle='#fff3a0';g.fillRect(x-6,y-6,aw+12,1);g.fillRect(x-6,y-6,1,ah+12);g.fillStyle='#8a5a10';g.fillRect(x-3,y-3,aw+6,ah+6);g.fillStyle='#000';g.fillRect(x-1,y-1,aw+2,ah+2);
  for(const[cx,cy]of[[x-6,y-6],[x+aw+3,y-6],[x-6,y+ah+3],[x+aw+3,y+ah+3]]){g.fillStyle='#ff00c8';g.fillRect(cx,cy,3,3)}
  if(!artDraw(g,piece,f,x,y,aw,ah)){g.fillStyle='#120018';g.fillRect(x,y,aw,ah);g.fillStyle='#FFD400';g.font='bold 40px monospace';g.textAlign='center';g.fillText('?',64,y+ah/2+14)}
  g.fillStyle='#1a1206';g.fillRect(46,y+ah+9,36,9);g.fillStyle='#e3b303';g.fillRect(47,y+ah+10,34,7);g.fillStyle='#1a1206';g.font='bold 7px monospace';g.textAlign='center';g.fillText('#'+(piece+1)+'/'+ART_N,64,y+ah+16);
  out.push(rawU32(c))}if(ARTC)BLOCKS.set(k,out);return out}
function screenBlock(piece){const k='s'+piece;if(BLOCKS.has(k))return BLOCKS.get(k);const M=ART_META[piece],n=M?M.n:1,out=[];const[aw,ah]=fitIn(piece,104,88),x=64-aw/2|0,y=58-ah/2|0;
 for(let f=0;f<n;f++){const c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
  g.fillStyle='#0009';g.fillRect(x-4,y-4,aw+12,ah+18);g.fillStyle='#14141c';g.fillRect(x-6,y-6,aw+12,ah+18);g.fillStyle='#2a2a36';g.fillRect(x-4,y-4,aw+8,ah+14);g.fillStyle='#050508';g.fillRect(x-1,y-1,aw+2,ah+2);
  artDraw(g,piece,f,x,y,aw,ah);g.fillStyle='rgba(0,0,0,.2)';for(let yy=0;yy<ah;yy+=2)g.fillRect(x,y+yy,aw,1);// scanlines
  g.fillStyle='#ff0040';g.fillRect(x+aw-6,y+ah+4,3,2);g.fillStyle='#e3b303';g.font='bold 5px monospace';g.textAlign='left';g.fillText('NO SIGNAL TV',x,y+ah+7);out.push(rawU32(c))}if(ARTC)BLOCKS.set(k,out);return out}
function onWall(wallTile,blk,key){if(TEXCACHE.has(key))return TEXCACHE.get(key);const T=TEX[wallTile-1]||TEX[0],base=new Uint32Array(16384);
 for(let y=0;y<128;y++){const r=(y>>1)*64;for(let x=0;x<128;x++)base[y*128+x]=(T[r+(x>>1)]|0xff000000)>>>0}
 const out=blk.map(F=>{const u=base.slice();for(let i=0;i<16384;i++){const c=F[i],a=c>>>24;if(!a)continue;if(a==255){u[i]=c;continue}const b=u[i],k=a/255,q=1-k;
   u[i]=(0xff000000|((((b>>>16)&255)*q+((c>>>16)&255)*k)<<16)|((((b>>>8)&255)*q+((c>>>8)&255)*k)<<8)|(((b&255)*q+(c&255)*k)|0))>>>0}return u});
 if(ARTC)TEXCACHE.set(key,out);return out}
function paintingTexs(wallTile,piece){return onWall(wallTile,paintBlock(piece),'p'+wallTile+'/'+piece)}
function screenTexs(wallTile,piece){return onWall(wallTile,screenBlock(piece),'s'+wallTile+'/'+piece)}
// warm the per-piece blocks in idle time after load so the first floors/attract scenes don't pay for them
function warmBlocks(){if(!ARTC){setTimeout(warmBlocks,300);return}const jobs=[];for(let i=0;i<ART_N;i++){if(ART_META[i]&&(ART_META[i].atlas!=null||ART_META[i].ext))continue;jobs.push(()=>paintBlock(i));if(ART_META[i]&&ART_META[i].n>1)jobs.push(()=>screenBlock(i))}
 const step=()=>{const j=jobs.shift();if(!j)return;j();(window.requestIdleCallback||setTimeout)(step,{timeout:200})};setTimeout(step,600)}
warmBlocks();
// reachability from the player with closed walls solid; HIDDEN = open cells you can't reach yet (secret pockets/vaults)
function v07Reach(){const w=MW,h=MH,seen=new Uint8Array(w*h),s=(P.y|0)*w+(P.x|0),q=[s];seen[s]=1;
 for(let k=0;k<q.length;k++){const c=q[k];for(const d of[1,-1,w,-w]){const j=c+d;if(j<0||j>=w*h||seen[j]||map[j])continue;seen[j]=1;q.push(j)}}return seen}
function v07Hidden(reach){HIDDEN=new Uint8Array(MW*MH);for(let i=0;i<MW*MH;i++)if(!map[i]&&!reach[i])HIDDEN[i]=1}
function v07Specials(){WSPEC.clear();const w=MW,h=MH;const special=new Set([exitAt,cursedAt,insiderAt,...secretSet]);
 if(GAL)galSpecials(special);else if(ART_POCKET>=0&&ART_N&&MAIN_SEC>=0){const opp=ART_POCKET+(ART_POCKET-MAIN_SEC);const cands=[opp,ART_POCKET+1,ART_POCKET-1,ART_POCKET+w,ART_POCKET-w].filter(j=>j>=0&&j<w*h&&map[j]&&!special.has(j)).sort((a,b)=>(map[a]==8)-(map[b]==8));
  if(cands.length){const a=cands[0],M=ART_META[ART_PIECE];WSPEC.set(a,{Ts:paintingTexs(map[a],ART_PIECE),ms:M&&M.ms||1e9,face:ART_POCKET,art:1,piece:ART_PIECE});special.add(a)}}
 if(!SCREEN_SRC().length)return;
 const reach=v07Reach();const fk=(run.special?97:0)+run.floor;let sr=strHash('SCREENS'+runSeed+'/'+fk);const R=()=>(sr=sr*16807%2147483647)/2147483647;
 const cand=[];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const c=y*w+x;if(!map[c]||special.has(c)||map[c]==8||map[c]==9||map[c]==10)continue;
  for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const ox=x+dx,oy=y+dy;if(ox<0||oy<0||ox>=w||oy>=h)continue;const o=oy*w+ox;if(map[o]||!reach[o])continue;
   let run2=0,px=ox,py=oy;while(px>=0&&py>=0&&px<w&&py<h&&!map[py*w+px]&&run2<12){run2++;px+=dx;py+=dy}
   if(run2>=3)cand.push({c,o,sc:run2+R()*4})}}
 cand.sort((a,b)=>b.sc-a.sc);const n=boss?2:3,picked=[];
 for(const q of cand){if(picked.length>=n)break;if(picked.some(p=>Math.hypot(p.c%w-q.c%w,((p.c/w)|0)-((q.c/w)|0))<7))continue;if(Math.hypot(q.c%w-(P.x|0),((q.c/w)|0)-(P.y|0))<2)continue;picked.push(q)}
 screenAssign(picked,fk,R)}
function pieceFor(){const key=(run.special?'s':'')+run.floor;run.artBy=run.artBy||{};if(run.artBy[key]!=null)return run.artBy[key];
 if(!run.artQ){let sr=strHash('ART'+runSeed);const R=()=>(sr=sr*16807%2147483647)/2147483647;const sh=a=>{for(let i=a.length-1;i>0;i--){const j=(R()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const all=[...Array(ART_N).keys()];run.artQ=sh(all.filter(i=>!galHas(i))).concat(sh(all.filter(i=>galHas(i))));run.artN=0}
 return run.artBy[key]=ART_N?run.artQ[(run.artN++)%ART_N]:-1}
// keep pocket pickups/props out of the line of sight to the painting: line them up along the side walls
function clearPocket(){if(ART_POCKET<0||MAIN_SEC<0)return;const w=MW,cx=ART_POCKET%w+.5,cy=((ART_POCKET/w)|0)+.5,d=ART_POCKET-MAIN_SEC,dx=d==1?1:d==-1?-1:0,dy=d==w?1:d==-w?-1:0;
 const px=-dy,py=dx;let k=0;const slot=()=>{const s=k++%2?-1:1,a=((k-1)>>1)*.32-.12;return[cx+px*.34*s+dx*a,cy+py*.34*s+dy*a]};
 for(const o of[...pickups,...props])if(((o.y|0)*w+(o.x|0))==ART_POCKET){[o.x,o.y]=slot()}}
const _bf07=buildFloor;buildFloor=function(){OPENING.clear();GAL=null;_bf07();for(const f of V07HOOKS)f();const halo=pickups.find(p=>p.t=='halo');
 ART_POCKET=GAL?GAL.front:secretAt>=0&&halo?(halo.y|0)*MW+(halo.x|0):-1;MAIN_SEC=secretAt;ART_PIECE=pieceFor();ART_GOT=false;stats.found=0;stats.secretsTotal=secretSet.size;
 if(!GAL)clearPocket();v07Specials();v07Hidden(v07Reach());
 if(ART_POCKET>=0&&!GAL)lights.push({x:ART_POCKET%MW+.5,y:((ART_POCKET/MW)|0)+.5,r:255,g:220,b:140,R:2.2,I:150,ph:0})}
// open a secret: the wall sinks into the floor over .6s (Doom style), then the cell opens
function openSecret(i){if(!secretSet.has(i)||!map[i]||OPENING.has(i))return false;OPENING.set(i,.001);stats.found=(stats.found||0)+1;stats.secret=1;run.secrets++;
 gainSkullz(5,{x:i%MW+.5,y:((i/MW)|0)+.5});secretBanner('SECRET FOUND!',SECRET_LINES[run.secrets%SECRET_LINES.length]);msg('SECRET FOUND! +5 SKULLZ ('+stats.found+'/'+stats.secretsTotal+')');
 if(run.secrets==1||Math.random()<.3)$('xname')&&($('xname').textContent='xTWITTER',setTimeout(()=>$('xname').textContent='MR. TOASTY',2500));
 SFX.secret();tone(55,.6,'sawtooth',.06,40);if(GAL&&i==GAL.door)galReveal(true);shake(1.2);flash('#FFD400',.15);gib(i%MW+.5,((i/MW)|0)+.5,['#FFD400','#fff','#8a7a60'],16,.1,1.2);return true}
function secretBanner(a,b){const e=$('secban');if(!e)return;e.innerHTML=a+(b?'<small>'+b+'</small>':'');e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
function tickSecrets(dt){for(const[i,p]of OPENING){const np=p+dt/.6;if(np>=1){OPENING.delete(i);map[i]=0;v07Hidden(v07Reach())}else OPENING.set(i,np)}
 // subtle tell (replaces the old 'THIS WALL SOUNDS HOLLOW' message): dust trickles from the crack when you're close, plus a soft draft sound once
 for(const i of secretSet){if(!map[i]||OPENING.has(i))continue;const x=i%MW+.5,y=((i/MW)|0)+.5,dd=Math.hypot(P.x-x,P.y-y);if(dd>3.2)continue;
  if(rnd()<dt*3){const ox=P.x-x,oy=P.y-y,l=Math.hypot(ox,oy)||1;parts.push({x:x+ox/l*.52+(rnd()-.5)*.3,y:y+oy/l*.52+(rnd()-.5)*.3,z:.75+rnd()*.2,vx:0,vy:0,vz:-.25-rnd()*.2,c:hexABGR(rnd()<.6?'#c8b890':'#ffd040'),l:1.6,sz:1,fl:1,dim:1})}
  if(dd<1.6&&!hintSaid.has(i)){hintSaid.add(i);tone(90,.5,'sine',.025,70)}}
 if(ART_POCKET>=0&&!ART_GOT&&ART_PIECE>=0&&!map[MAIN_SEC]&&Math.hypot(P.x-(ART_POCKET%MW+.5),P.y-(((ART_POCKET/MW)|0)+.5))<(GAL?1.7:.95)){ART_GOT=true;const fresh=galFound(ART_PIECE),n=galLoad().ids.length,nm=ART_META[ART_PIECE].name;
  secretBanner(fresh?'NEW ART FOUND':nm,fresh?nm+' ADDED TO THE GALLERY · '+n+'/'+ART_N:'ALREADY IN YOUR GALLERY · '+n+'/'+ART_N);[784,988,1175,1568].forEach((f,k)=>setTimeout(()=>tone(f,.22,'triangle',.07),k*110))}}
const _uw07=updateWorld;updateWorld=function(dt){_uw07(dt);tickSecrets(dt)};
use=function(){for(const q of props){if(q.gone||q.broken)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<1.3){if(q.D.chest&&!q.opened){openChest(q);return}if(q.D.vendor){openVendor(q);return}}}
 const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));if(r.d>1.4)return;
 if(secretSet.has(r.i)&&map[r.i]){openSecret(r.i)}
 else if(r.i===insiderAt&&insiderAt>=0)enterInsider();
 else if(r.i===exitAt){if(exitOpen)nextFloor();else msg('SEALED. FREE THE '+boss.name+' FIRST.')}
 else if(r.i===cursedAt&&cursedAt>=0){run.nextCurse=CURSES[(rnd2()*CURSES.length)|0];run.cursed++;SFX.curse();nextFloor()}
 else if(WSPEC.has(r.i)&&WSPEC.get(r.i).screen)msg('NOW PLAYING ON NO SIGNAL TV: '+(WSPEC.get(r.i).name||ART_META[WSPEC.get(r.i).piece].name)+' BY COTY LAKE')};
const _fire07=fire;fire=function(){_fire07();if(state=='play'){const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));if(r.d<7&&secretSet.has(r.i)&&map[r.i])openSecret(r.i)}};
// ---------- sound on/off (title) — also mutes the easter egg video ----------
let SOUND_OFF=meta().sound===0;au=function(){if(MUTE||SOUND_OFF)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC};
// ---------- 404 death easter egg: 2nd death ever, then every 5th death after (7, 12, ...) ----------
const EGG_SRC=(window.MEDIA_BASE||'media/')+'egg404.mp4';let eggVid=null;
function eggPreload(){if(eggVid)return;eggVid=document.createElement('video');eggVid.preload='auto';eggVid.playsInline=true;eggVid.setAttribute('playsinline','');eggVid.src=EGG_SRC;eggVid.load()}
function eggDue(n){return n==2||(n>2&&(n-2)%5==0)}
function playEgg(then){const o=$('egg');if(!o){then&&then();return}eggPreload();const v=eggVid;o.innerHTML='';o.appendChild(v);const sk=document.createElement('p');sk.textContent='TAP / CLICK / ANY KEY TO SKIP';o.appendChild(sk);
 v.muted=SOUND_OFF;v.currentTime=0;o.className='on';let done=false;const fin=()=>{if(done)return;done=true;removeEventListener('keydown',kf,true);o.className='out';v.pause();setTimeout(()=>{o.className='';o.innerHTML='';then&&then()},350)};
 const kf=e=>{e.preventDefault();e.stopPropagation();fin()};setTimeout(()=>{if(!done)addEventListener('keydown',kf,true)},250);o.onclick=fin;o.ontouchstart=e=>{e.preventDefault();fin()};v.onended=fin;v.onerror=fin;
 const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(fin)});const g=galLoad();if(!g.egg){g.egg=1;save('skullz_gallery',g)}}
const _end07=end;end=function(){const g=galLoad();g.deaths=(g.deaths||0)+1;save('skullz_gallery',g);eggPreload();_end07();if(eggDue(g.deaths))playEgg()};
// ---------- Gallery (title + pause) ----------
let galBack='title';
function thumbCanvas(i,found){const M=ART_META[i],c=mk(96,96),g=c.getContext('2d');c.className='gth'+(found?'':' lock');g.fillStyle='#0a0010';g.fillRect(0,0,96,96);const[w,h]=fitIn(i,86,82),x=48-w/2,y=44-h/2;
 if(found){artDraw(g,i,0,x,y,w,h);g.strokeStyle='#e3b303';g.lineWidth=2;g.strokeRect(x-1,y-1,w+2,h+2)}
 else{const s=mk(8,8);artDraw(s.getContext('2d'),i,0,0,0,8,8);g.imageSmoothingEnabled=false;g.drawImage(s,x,y,w,h);g.fillStyle='rgba(6,0,12,.86)';g.fillRect(x,y,w,h);g.strokeStyle='#3a2a50';g.lineWidth=2;g.strokeRect(x-1,y-1,w+2,h+2);
  g.fillStyle='#5a3a80';g.font='bold 34px monospace';g.textAlign='center';g.fillText('?',48,56)}
 g.fillStyle=found?'#FFD400':'#5a3a80';g.font='bold 8px monospace';g.textAlign='center';g.fillText(found?M.name+(M.n>1?' ▶':''):'#'+(i+1)+' LOCKED',48,93);return c}
function eggThumb(){const c=mk(96,96),g=c.getContext('2d');c.className='gth egg';g.fillStyle='#000';g.fillRect(0,0,96,96);const im=new Image();im.onload=()=>{g.drawImage(im,0,8,96,54);g.fillStyle='#ff00c8';g.font='bold 8px monospace';g.textAlign='center';g.fillText('EASTER EGG ▶',48,80);g.fillText('404',48,90)};im.src=(window.MEDIA_BASE||'media/')+'egg404.jpg';
 g.fillStyle='#ff00c8';g.font='bold 8px monospace';g.textAlign='center';g.fillText('EASTER EGG ▶',48,80);return c}
function openGallery(from){galBack=from;state='gallery';const G=galLoad(),el=$('galg');el.innerHTML='';$('galn').textContent=G.ids.length+'/'+ART_N+' FOUND · ONE HIDES BEHIND A HOLLOW WALL ON EVERY FLOOR';
 for(let i=0;i<ART_N;i++){const f=G.ids.includes(ART_META[i].id),c=thumbCanvas(i,f);if(f)c.addEventListener('click',()=>galView(i));el.appendChild(c)}
 if(G.egg){const c=eggThumb();c.addEventListener('click',()=>{au();playEgg()});el.appendChild(c)}$('galv').style.display='none';show('gal')}
function galView(i){const v=$('galv'),M=ART_META[i];v.innerHTML='';const im=new Image();im.alt=M.name+' by Coty Lake';im.src=(window.ART_BASE||'art/')+M.id+'.webp';
 im.onerror=()=>{const c=mk(M.w,M.h);artDraw(c.getContext('2d'),i,0,0,0,M.w,M.h);im.src=c.toDataURL()};
 const cap=document.createElement('p');cap.textContent=M.name+' · ART #'+(i+1)+' / '+ART_N+' · BY COTY LAKE · TAP TO CLOSE';v.append(im,cap);v.style.display='flex';v.onclick=()=>{v.style.display='none'}}
function closeGallery(){if($('galv').style.display=='flex'){$('galv').style.display='none';return}if(galBack=='pause'){state='pause';show('pause')}else{state='title';titleUI();show('title');ATTRACT.begin()}}
$('lgal')&&$('lgal').addEventListener('click',()=>{ATTRACT.end();openGallery('title')});$('pgal')&&$('pgal').addEventListener('click',()=>openGallery('pause'));$('gback')&&$('gback').addEventListener('click',closeGallery);
addEventListener('keydown',e=>{if(state=='gallery'&&!$('egg').className&&(e.key=='Escape'||e.key=='Backspace')){e.preventDefault();closeGallery()}});
$('lsnd')&&$('lsnd').addEventListener('click',()=>{const m=meta();m.sound=SOUND_OFF?1:0;SOUND_OFF=m.sound===0;saveMeta(m);titleUI()});
const _tui07=titleUI;titleUI=function(){_tui07();const b=$('lgal');if(b)b.textContent='🖼 GALLERY '+galLoad().ids.length+'/'+ART_N;const s=$('lsnd');if(s)s.textContent='🔊 SOUND: '+(SOUND_OFF?'OFF':'ON')};
(o=>Object.defineProperties(window.TT,Object.getOwnPropertyDescriptors(o)))({use:()=>use(),openSecret,openGallery,closeGallery,galLoad,playEgg,eggDue,die:()=>{P.hp=0;end()},
 get artPocket(){return ART_POCKET<0?null:{x:ART_POCKET%MW+.5,y:((ART_POCKET/MW)|0)+.5}},get artPiece(){return ART_PIECE},get artGot(){return ART_GOT},get artMeta(){return ART_META},
 get specials(){return [...WSPEC].map(([c,S])=>({x:c%MW,y:(c/MW)|0,face:{x:S.face%MW,y:(S.face/MW)|0},art:!!S.art,screen:!!S.screen,piece:S.piece,media:S.media||null,loaded:S.loaded!==false,frames:S.Ts.length}))},get hidden(){return HIDDEN},get gallery(){return GAL&&{door:{x:GAL.door%MW,y:(GAL.door/MW)|0},out:{x:GAL.out%MW,y:(GAL.out/MW)|0},front:{x:GAL.front%MW,y:(GAL.front/MW)|0},x0:GAL.x0,x1:GAL.x1,y0:GAL.y0,y1:GAL.y1,art:{x:GAL.dx,y:GAL.y1+1},h0:GAL.h0}},get reveal(){return REV&&{t:REV.t,dur:REV.dur}},get opening(){return OPENING.size},get stats(){return stats}});
