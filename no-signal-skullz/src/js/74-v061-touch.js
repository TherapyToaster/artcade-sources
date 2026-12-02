// ---------- v0.6.1: screen fit, FOV, settings, phone controls (twin-stick FPS layout), pause, tutorial ----------
const SET_DEF={fov:80,sens:1,assist:1,auto:1,left:0,size:1,haptic:1,fs:1,stick:'twin',turn:1,invertY:0,level:1,setv:2};
let SETC=null;function sets(){if(!SETC){const m=meta();if(m.set&&!(m.set.setv>=2)){m.set.stick='twin';m.set.setv=2;saveMeta(m)} // v0.7.4: everyone moves to twin-stick + visible aim stick once (one-stick still in ⚙)
 SETC=Object.assign({},SET_DEF,m.set||{})}return SETC}
function saveSet(o){const m=meta();m.set=Object.assign({},SET_DEF,m.set||{},o);saveMeta(m);SETC=null;applySet()}
function applySet(){const S=sets();setFov(S.fov);document.body.classList.toggle('lefty',!!S.left);document.documentElement.style.setProperty('--bs',S.size)}
applySet();fitRes();addEventListener('resize',()=>{fitRes();rotHint()});addEventListener('orientationchange',()=>setTimeout(()=>{fitRes();rotHint()},250));
// no page scroll / pinch / double-tap zoom / long-press menus while the game has focus
for(const ev of['gesturestart','gesturechange','dblclick'])document.addEventListener(ev,e=>e.preventDefault(),{passive:false});
document.addEventListener('contextmenu',e=>{if(isTouch)e.preventDefault()});
document.addEventListener('touchmove',e=>{if(state=='play'||e.touches.length>1)e.preventDefault()},{passive:false});
if(isTouch)EXIT_NEAR=.5; // walls keep you >=.75 from a door centre, so on touch only the push-to-enter dwell can trigger it
const TOUCH=(()=>{const lk=$('alock'),z=$('tzone'),joy=$('joy'),kn=$('knob'),ajoy=$('ajoy'),akn=$('aknob'),bU=$('bUse'),bW=$('bWpn'),wh=$('wheel');
 let aX0=0,aY0=0,aDrag=false,aHold=false,tapQ=0,taps=0,tapShots=0,sx0=0,sy0=0,aid=null,ajx=0,ajy=0,asx=0,asy=0,aT=0,jid=null,jx=0,jy=0,lid=null,lx=0,fid=null,fx0=0,held=false,autoOn=false,buzzT=0,useOn=false,wid=null,wx=0,wy=0,wT=0,wMode=0,wHi=-1,wLast=-1;
 const R=()=>56*sets().size,leftSide=x=>sets().left?x>innerWidth*.55:x<innerWidth*.45;
 const look=dx=>{if(P&&state=='play')P.a+=dx*.0055*sets().sens};
 // v0.7.4 visible AIM stick: rests just inside the SWAP WEAPON/USE buttons (landscape) or above USE (portrait); mirrored for left-handed
 const aimHome=()=>{const S=sets(),bs=+S.size||1,W=innerWidth,H=innerHeight,portrait=H>W*1.05;let x,y;if(portrait){x=W-(28+70*bs);y=H-(28+70*bs)}else{x=W-(36+210*bs);y=H-(22+72*bs)}if(S.left)x=W-x;return[x,y]}; // v0.20.6: AIM stays in the lower-right thumb zone, left of SWAP
 const idleAim=()=>{const[x,y]=aimHome();ajoy.style.left=x+'px';ajoy.style.top=y+'px';ajoy.className='idle';akn.style.transform=''};
 const idleJoy=()=>{const S=sets();joy.style.left=(S.left?innerWidth-110:110)+'px';joy.style.top=(innerHeight-100)+'px';joy.className='idle';kn.style.transform='';idleAim()};
 z.addEventListener('touchstart',e=>{e.preventDefault();au();for(const t of e.changedTouches){if(leftSide(t.clientX)&&jid===null){jid=t.identifier;jx=t.clientX;jy=t.clientY;joy.style.left=jx+'px';joy.style.top=jy+'px';joy.className='on';kn.style.transform=''}
  else if(aid===null){aid=t.identifier;aT=performance.now();// v0.7.6: the stick centres under the thumb (so a tap never turns you); tap = shoot, hold = keep shooting
   ajx=t.clientX;ajy=t.clientY;aX0=t.clientX;aY0=t.clientY;aDrag=false;aHold=false;ajoy.style.left=ajx+'px';ajoy.style.top=ajy+'px';ajoy.className='on';aimMove(t)}}},{passive:false});
 function aimMove(t){if(!aDrag&&Math.hypot(t.clientX-aX0,t.clientY-aY0)>R()*TAP.move)aDrag=true;let dx=t.clientX-ajx,dy=t.clientY-ajy;const r=R(),l=Math.hypot(dx,dy);if(l>r){ajx+=dx*(1-r/l);ajy+=dy*(1-r/l);dx*=r/l;dy*=r/l;ajoy.style.left=ajx+'px';ajoy.style.top=ajy+'px'}
  akn.style.transform=`translate(${dx}px,${dy}px)`;asx=dx/r;asy=-dy/r}
 z.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier===jid){let dx=t.clientX-jx,dy=t.clientY-jy;const r=R(),l=Math.hypot(dx,dy);
   if(l>r){// floating stick follows the thumb past the rim
    jx+=dx*(1-r/l);jy+=dy*(1-r/l);dx*=r/l;dy*=r/l;joy.style.left=jx+'px';joy.style.top=jy+'px'}
   kn.style.transform=`translate(${dx}px,${dy}px)`;const m=Math.hypot(dx,dy)/r,k=m<.14?0:(m-.14)/.86/m;sx0=dx/r;sy0=-dy/r;
   if(sets().stick=='twin'){touch.mx=dx/r*k;touch.my=-dy/r*k;K.shift=m>.96?1:0}else{const ay=Math.abs(sy0),fy=ay<.12?0:Math.sign(sy0)*(ay-.12)/.88;touch.my=fy;touch.mx=0;K.shift=fy>.93?1:0}}
  else if(t.identifier===aid)aimMove(t)}},{passive:false});
 const zend=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;sx0=sy0=0;touch.mx=touch.my=0;K.shift=0;idleJoy()}if(t.identifier===aid){if(!aDrag&&!aHold&&performance.now()-aT<=TAP.ms){tapQ=performance.now();akn.style.transform='';akn.classList.remove('tap');void akn.offsetWidth;akn.classList.add('tap');ajoy.className='on';taps++;aid=null;aHold=false;asx=asy=0;setTimeout(()=>{if(aid===null)idleAim()},300);continue}aid=null;aHold=false;asx=asy=0;idleAim()}}};
 z.addEventListener('touchend',e=>{e.preventDefault();zend(e)},{passive:false});z.addEventListener('touchcancel',e=>{e.preventDefault();zend(e)},{passive:false});
 // v0.7.8: no FIRE button on touch — the AIM stick's centre is the trigger (tap = 1 shot, hold = keep firing)
 // USE: only shown (pulsing) when something usable is in reach
 bU.addEventListener('touchstart',e=>{e.preventDefault();au();bU.classList.add('down');if(state=='play')use()},{passive:false});bU.addEventListener('touchend',e=>{e.preventDefault();bU.classList.remove('down')},{passive:false});
 const small=(id,f)=>$(id).addEventListener('touchstart',e=>{e.preventDefault();au();f()},{passive:false});
 small('bMap',()=>{showMap=!showMap});small('bPause',()=>pauseGame());
 // weapon button: tap = next, swipe left/right = prev/next, hold = weapon wheel (slide to pick, release)
 function wheelOpen(){wMode=2;wh.innerHTML='';const n=P.owned.length,r=Math.min(130,innerHeight*.36),b=bW.getBoundingClientRect(),cx=b.left+b.width/2,cy=b.top+b.height/2,lefty=sets().left;
  P.owned.forEach((w,i)=>{const el=document.createElement('button');
   const ang=Math.PI*(1+(n>1?i/(n-1):.5)*.5);const ex=cx+Math.cos(ang)*r*(lefty?-1:1),ey=cy+Math.sin(ang)*r;
   el.style.left=Math.max(40,Math.min(innerWidth-40,ex))+'px';el.style.top=Math.max(40,ey)+'px';el.textContent=(i+1)+' '+WEAPONS[w].n;el.dataset.i=i;if(w===P.w)el.className='cur';wh.appendChild(el)});wh.className='on';wHi=-1}
 function wheelHi(x,y){let best=-1,bd=60;for(const el of wh.children){const r=el.getBoundingClientRect(),d=Math.hypot(r.left+r.width/2-x,r.top+r.height/2-y);if(d<bd){bd=d;best=+el.dataset.i}}wHi=best;for(const el of wh.children)el.classList.toggle('hi',+el.dataset.i===best)}
 function wheelClose(){wh.className='';if(wHi>=0&&P.owned[wHi]!=null)P.w=P.owned[wHi];wMode=0;wHi=-1}
 bW.addEventListener('touchstart',e=>{e.preventDefault();au();const t=e.changedTouches[0];if(wid!==null)return;wid=t.identifier;wx=t.clientX;wy=t.clientY;wT=performance.now();wMode=1;bW.classList.add('down');
  setTimeout(()=>{if(wid===t.identifier&&wMode==1&&state=='play')wheelOpen()},320)},{passive:false});
 bW.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){if(t.identifier!==wid)continue;if(wMode==2){wheelHi(t.clientX,t.clientY);continue}
  const dx=t.clientX-wx;if(Math.abs(dx)>28&&state=='play'){cycleWeapon(dx>0?1:-1);wx=t.clientX;wMode=3}}},{passive:false});
 const wend=e=>{for(const t of e.changedTouches){if(t.identifier!==wid)continue;wid=null;bW.classList.remove('down');if(wMode==2)wheelClose();else if(wMode==1&&state=='play')cycleWeapon(1);wMode=0}};
 bW.addEventListener('touchend',wend);bW.addEventListener('touchcancel',wend);
 // what's near: chest/vendor in reach, or a door/secret wall right in front
 function canUse(){for(const q of props){if(q.gone||q.broken)continue;if(Math.hypot(q.x-P.x,q.y-P.y)<1.3&&((q.D.chest&&!q.opened)||q.D.vendor))return true}
  const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));if(r.d>1.4)return false;return(secretSet.has(r.i)&&map[r.i])||(r.i===insiderAt&&insiderAt>=0)||r.i===exitAt||(r.i===cursedAt&&cursedAt>=0)}
 // v0.7.5 touch auto-aim: a CONE around the crosshair (12° up close -> 8° at 10+ tiles, plus the enemy's own size), line of
 // sight required, sticky (the locked enemy keeps a 1.5x cone). Out-of-range enemies can still be aimed at but never fired at.
 const AA={near:12,far:8,dFar:10,stick:1.5,max:14,pull:6,pullOut:3,heavy:4,override:.35};let lockE=null;
 const coneAt=d=>(AA.near-(AA.near-AA.far)*Math.min(1,Math.max(0,(d-2)/(AA.dFar-2))))*Math.PI/180;
 function wRange(w){if(w.kind=='melee')return[0,(w.reach||1.2)+.3];if(w.kind=='rocket')return[2.4,13];if(w.pel>1)return[0,8];if(w.kind=='chain')return[0,9];return[0,AA.max]}
 function target(){const w=WEAPONS[P.w],rg=wRange(w);let best=null,bs=1e9,bb=null,nm=null;for(const e of ents){if(e.hp<=0||(e.t=='boss'&&e.freed))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>AA.max||d<.2)continue;
  let da=Math.atan2(dy,dx)-P.a;da=Math.atan2(Math.sin(da),Math.cos(da));const rad=Math.atan((e.r||.3)/d),cone=coneAt(d)*(e===lockE?AA.stick:1);if(Math.abs(da)>cone+rad)continue;if(!los(P.x,P.y,e.x,e.y))continue;
  const sc=Math.abs(da)/(cone+rad)+d*.04-(e===lockE?.35:0);const cand={e,da,rad,d,cone,inR:d>=rg[0]&&d<=rg[1]};if(e.t=='boss')bb=cand;else if(!nm||d<nm.d)nm=cand;if(sc<bs){bs=sc;best=cand}}
  // v0.7.7: the boss keeps the lock unless a minion is MUCH closer (< .45x the boss distance)
  if(bb)best=nm&&nm.d<PRIO*bb.d?nm:bb;lockE=best?best.e:null;return best}
 const PRIO=.45;
 // fire only when: target in range, inside the fire cone (heavy slow guns: tighter 4°), and nothing solid along the barrel before it
 function shouldFire(tg,w){if(!tg||!tg.inR)return false;const fc=(w.cd>=.8?Math.min(tg.cone,AA.heavy*Math.PI/180):tg.cone)+tg.rad;if(Math.abs(tg.da)>fc)return false;
  return ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a)).d>tg.d-(tg.e.r||.3)-.05}
 // v0.7.5 auto-swap: empty gun -> best owned gun with ammo (highest slot; no rocket launcher point-blank if anything else has ammo) -> knife
 let swaps=0;
 function autoSwap(){const w=WEAPONS[P.w];if(!w.amm||P[w.amm]>0)return;let near=99;for(const e of ents)if(e.hp>0&&!(e.t=='boss'&&e.freed))near=Math.min(near,Math.hypot(e.x-P.x,e.y-P.y));
  let c=P.owned.filter(i=>{const W=WEAPONS[i];return W.amm&&P[W.amm]>0}).sort((a,b)=>WEAPONS[b].slot-WEAPONS[a].slot);if(near<2.6&&c.some(i=>WEAPONS[i].kind!='rocket'))c=c.filter(i=>WEAPONS[i].kind!='rocket');
  const nw=c.length?c[0]:P.owned.find(i=>!WEAPONS[i].amm);if(nw!=null&&nw!=P.w){P.w=nw;P.cd=Math.max(P.cd,.15);msg('OUT OF AMMO — SWITCHED TO '+WEAPONS[nw].n);swaps++}}
 // v0.7.5 auto-open: push into a hollow (secret) wall / door / exit to use it. Secret walls + chests: short push (.12s / .15s).
 // Exit, cursed door, INSIDER door: hold the push for .35s and it has to be a real push INTO the face (not sliding along it).
 const AO={secret:.12,chest:.15,exit:.35,face:.62,min:.35};let push={c:-1,t:0,said:-1};
 function pushInto(){const f=touch.my,st=touch.mx,l=Math.hypot(f,st);if(l<AO.min)return null;const c=Math.cos(P.a),s=Math.sin(P.a),vx=(c*f-s*st)/l,vy=(s*f+c*st)/l;
  const cx=P.x|0,cy=P.y|0;let best=null,bd=AO.face;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const dot=vx*dx+vy*dy;if(dot<bd)continue;const gap=dx>0?cx+1-P.x:dx<0?P.x-cx:dy>0?cy+1-P.y:P.y-cy;if(gap>.45)continue;
   const i=(cy+dy)*MW+cx+dx;if(!map[i])continue;bd=dot;best=i}return{cell:best,vx,vy}}
 function autoOpen(dt){const pi=pushInto();let c=-1,kind=null,chest=null;
  if(pi){if(pi.cell!=null){const i=pi.cell;if(secretSet.has(i)&&map[i]&&!OPENING.has(i))kind='secret';else if(i===exitAt)kind='exit';else if(i===cursedAt&&cursedAt>=0)kind='cursed';else if(i===insiderAt&&insiderAt>=0)kind='insider';if(kind)c=i}
   if(!kind)for(const q of props){if(q.gone||q.broken||!q.D.chest||q.opened)continue;const dx=q.x-P.x,dy=q.y-P.y,d=Math.hypot(dx,dy);if(d<1.05&&(dx*pi.vx+dy*pi.vy)/d>.6){chest=q;kind='chest';c=-2;break}}}
  if(c!==push.c){push={c,t:0,said:push.said};return}if(!kind)return;push.t+=dt;
  if(kind=='secret'&&push.t>=AO.secret){openSecret(c);push.t=-9}
  else if(kind=='chest'&&push.t>=AO.chest){openChest(chest);push.t=-9}
  else if(kind=='exit'){if(!exitOpen){if(push.said!==c){push.said=c;msg('SEALED. FREE THE '+(boss?boss.name:'BOSS')+' FIRST.')}return}if(push.t>=AO.exit){push.t=-9;nextFloor()}}
  else if(kind=='cursed'&&push.t>=AO.exit){push.t=-9;run.nextCurse=CURSES[(rnd2()*CURSES.length)|0];run.cursed++;SFX.curse();nextFloor()}
  else if(kind=='insider'&&push.t>=AO.exit){push.t=-9;enterInsider()}}
 let wShown=-1;
 // v0.7.3 ONE-STICK: stick Y = walk forward/back, stick X = turn (small deadzone, gentle near the centre, fast at the rim) with a
 // light sidestep blended in (STRAFE share of X) so pushing sideways also slides a little. Turning eases off while an enemy sits
 // on the crosshair so aim assist + auto-fire can do their job.
 const ONE={dead:.1,strafe:.3,rate:3.3};
 function oneStick(dt,tg){const S=sets();if(S.stick=='twin'||jid===null){if(S.stick!='twin'&&jid===null)touch.mx=0;return 0}const ax=Math.abs(sx0);if(ax<ONE.dead){touch.mx=0;return 0}
  const u=Math.min(1,(ax-ONE.dead)/(1-ONE.dead)),c=.22*u+.78*u*u*u,slow=tg&&Math.abs(tg.da)<tg.rad*2.2?.5:1,rate=Math.sign(sx0)*c*ONE.rate*(+S.turn||1)*slow;
  P.a+=rate*dt;touch.mx=Math.sign(sx0)*u*ONE.strafe;return rate}
 // v0.21.6 AIM stick: X = turn rate, Y = look pitch (vertical drag on this stick only). Firing unchanged.
 const AIM={dead:.08,rate:3.6,prate:1.55};
 // v0.7.6 AIM stick = trigger too. TAP: down+up within 220ms and the thumb moved < 12% of the stick radius -> one shot (queued up
 // to 250ms if the gun is still cooling down, so fire rate is kept). HOLD: still (< 12%) for > 220ms -> keeps firing while held,
 // and once a hold is firing it KEEPS firing if you then drag (fire-and-aim) until you lift. A drag that starts before 220ms = pure aim.
 const TAP={ms:220,move:.12,hold:220,queue:250};
 function aimStick(dt,tg){if(aid===null)return 0;const ay=Math.abs(asy);if(ay>=.3&&ay>Math.abs(asx)*.85&&P){const u=Math.min(1,(ay-.3)/.7),c=.2*u+.8*u*u*u,inv=sets().invertY?-1:1,pr=Math.sign(asy)*c*AIM.prate*(+sets().sens||1)*inv;if(typeof applyLook==='function')applyLook(pr*dt);else P.look=Math.max(-.62,Math.min(.62,(P.look||0)+pr*dt))}
 const ax=Math.abs(asx);if(ax<AIM.dead)return 0;const u=Math.min(1,(ax-AIM.dead)/(1-AIM.dead)),c=.2*u+.8*u*u*u,
  slow=tg&&Math.abs(tg.da)<tg.rad*2.2?.45:1,rate=Math.sign(asx)*c*AIM.rate*(+sets().turn||1)*slow;P.a+=rate*dt;return rate}
 function tick(dt){if(!isTouch||state!='play')return;const S=sets();autoSwap();const tg=target(),w=WEAPONS[P.w];oneStick(dt,tg);aimStick(dt,tg);
  // soft magnet while steering: pull toward the locked enemy; pushing the aim stick (or one-stick turn) AWAY from it overrides
  const steering=aid!==null||jid!==null||fid!==null;
  if(tg&&S.assist&&steering&&Math.abs(tg.da)>tg.rad*.2){const away=v=>Math.abs(v)>AA.override&&Math.sign(v)==-Math.sign(tg.da);
   if(!((aid!==null&&away(asx))||(jid!==null&&S.stick!='twin'&&away(sx0))))P.a+=tg.da*Math.min(1,dt*(Math.abs(tg.da)<tg.cone+tg.rad?AA.pull:AA.pullOut))}
  autoOn=!!(S.auto&&shouldFire(tg,w));ajoy.classList.toggle('auto',autoOn&&aid===null);
  const now=performance.now();if(aid!==null&&!aDrag&&!aHold&&now-aT>TAP.hold)aHold=true;
  if(tapQ){if(now-tapQ>TAP.queue)tapQ=0;else if(P.cd<=0&&P.freedT<=0){tapQ=0;tapShots++;fire()}}
  ajoy.classList.toggle('firing',aid!==null&&aHold);touch.fire=held||autoOn||(aid!==null&&aHold);
  lk.className=tg&&(S.assist||S.auto)?(autoOn?'on fire':'on'):'';
  autoOpen(dt);
  const u=canUse();if(u!==useOn){useOn=u;bU.classList.toggle('show',u)}
  if(wShown!==P.w){wShown=P.w;$('wpi').textContent=P.owned.indexOf(P.w)+1;$('wps').textContent=WEAPONS[P.w].n.split(' ').slice(-1)[0];wIcon(P.w)}
  const am=w.amm?String(P[w.amm]):'∞';if(am!==wAmmo){wAmmo=am;$('wpa').textContent=am}}
 // v0.7.8 SWAP WEAPON button: current weapon's pickup sprite + ammo
 let wAmmo=null;function wIcon(i){const T=SPR['w_'+WEAPONS[i].id],c=$('wpc');if(!T||!c)return;const ts=T.ts||64,t=mk(ts,ts),tg=t.getContext('2d'),d=tg.createImageData(ts,ts);d.data.set(new Uint8ClampedArray(T.buffer,T.byteOffset,ts*ts*4));tg.putImageData(d,0,0);
  let x0=ts,y0=ts,x1=-1,y1=-1;for(let y=0;y<ts;y++)for(let x=0;x<ts;x++)if(T[y*ts+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,64,64);if(x1<0)return;const w=x1-x0+1,h=y1-y0+1,k=Math.min(60/w,60/h);g.drawImage(t,x0,y0,w,h,32-w*k/2,32-h*k/2,w*k,h*k)} // cropped to the sprite so it reads at 30px
 function buzz(ms){if(!isTouch||MUTE||!sets().haptic||!navigator.vibrate)return;const now=performance.now();if(now<buzzT)return;buzzT=now+(ms>20?120:70);try{navigator.vibrate(ms)}catch(e){}}
 function reset(){sx0=sy0=0;jid=lid=fid=wid=aid=null;aDrag=aHold=false;tapQ=0;asx=asy=0;held=false;touch.mx=touch.my=0;touch.fire=false;K.shift=0;lk.className='';lockE=null;push={c:-1,t:0,said:-1};wh.className='';wMode=0;idleJoy()}
 idleJoy();addEventListener('resize',idleJoy);
 return{tick,buzz,reset,canUse,target,ONE,AIM,TAP,get taps(){return taps},get tapShots(){return tapShots},get aimFiring(){return aid!==null&&aHold},get aimDrag(){return aDrag},AA,AO,wRange,get swaps(){return swaps},get push(){return push},get lock(){return lockE},get aim(){return{x:asx,y:asy,on:aid!==null}},home:()=>aimHome(),get stick(){return{x:sx0,y:sy0,on:jid!==null,mx:touch.mx,my:touch.my}},get auto(){return autoOn},get held(){return held}}})();
// haptics: being hit, and a tiny tick when your shots land
{const _h=hurt;hurt=function(n,s){const hp=P.hp,ap=P.ap;_h(n,s);if(P.hp<hp||P.ap<ap)TOUCH.buzz(35)}}
{const _d=damage;damage=function(e,...a){const r=_d(e,...a);TOUCH.buzz(8);return r}}
// pause (touch II button) + settings screen (title ⚙ and pause menu)
let setBack='title';
function pauseGame(){if(state!='play')return;TOUCH.reset();state='pause';show('pause')}
function resumeGame(){state='play';show(null);TOUCH.reset()}
$('presume').addEventListener('click',resumeGame);
function openSettings(from){setBack=from;state='set';drawSettings();show('set')}
$('lset').addEventListener('click',()=>{ATTRACT.end();openSettings('title')});$('pset').addEventListener('click',()=>openSettings('pause'));
$('sback').addEventListener('click',()=>{if(setBack=='pause'){state='pause';show('pause')}else{state='title';titleUI();show('title');ATTRACT.begin()}});
function drawSettings(){const S=sets(),on=v=>v?'ON':'OFF',rows=[];
 rows.push(['FIELD OF VIEW',`<button data-k="fov">${S.fov}° ${S.fov==80?'(DEFAULT)':S.fov<=66?'(CLASSIC)':''}</button>`]);
 rows.push(['<h3>PHONE / TOUCH</h3>','']);
 rows.push(['MOVE STICK',`<button data-k="stick">${S.stick=='twin'?'TWIN-STICK (MOVE + STRAFE)':'ONE-STICK (WALK + TURN)'}</button>`]);
 rows.push(['TURN SPEED (STICKS)',`<input type="range" min="0.4" max="2" step="0.1" value="${S.turn}" data-k="turn"> <span id="turnv">${(+S.turn).toFixed(1)}</span>`]);
 rows.push(['LOOK SENSITIVITY',`<input type="range" min="0.3" max="2.5" step="0.1" value="${S.sens}" data-k="sens"> <span id="sensv">${(+S.sens).toFixed(1)}</span>`]);
 rows.push(['INVERT Y LOOK',`<button data-k="invertY">${on(S.invertY)}</button>`]);rows.push(['AUTO-LEVEL LOOK',`<button data-k="level">${on(S.level)}</button>`]);
 rows.push(['AIM ASSIST',`<button data-k="assist">${on(S.assist)}</button>`]);rows.push(['AUTO-FIRE ON TARGET',`<button data-k="auto">${on(S.auto)}</button>`]);
 rows.push(['LEFT-HANDED (SWAP SIDES)',`<button data-k="left">${on(S.left)}</button>`]);rows.push(['BUTTON SIZE',`<button data-k="size">${S.size<1?'SMALL':S.size>1?'LARGE':'MEDIUM'}</button>`]);
 rows.push(['VIBRATION',`<button data-k="haptic">${on(S.haptic)}</button>`]);rows.push(['FULLSCREEN ON START',`<button data-k="fs">${on(S.fs)}</button>`]);
 const el=$('setrows');el.innerHTML=rows.map(([a,b])=>b?`<div class="row"><span>${a}</span><span>${b}</span></div>`:a).join('');
 for(const b of el.querySelectorAll('button[data-k]'))b.onclick=()=>{const k=b.dataset.k,S2=sets();let v;if(k=='fov'){const L=[66,74,80,86,92];v=L[(L.indexOf(S2.fov)+1)%L.length]}else if(k=='size'){const L=[.85,1,1.2];v=L[(L.indexOf(S2.size)+1)%L.length]}else if(k=='stick')v=S2.stick=='twin'?'one':'twin';else v=S2[k]?0:1;saveSet({[k]:v});drawSettings()};
 const r=el.querySelector('input[data-k=sens]');r.oninput=()=>{$('sensv').textContent=(+r.value).toFixed(1)};r.onchange=()=>saveSet({sens:+r.value});
 const tr=el.querySelector('input[data-k=turn]');if(tr){tr.oninput=()=>{$('turnv').textContent=(+tr.value).toFixed(1)};tr.onchange=()=>saveSet({turn:+tr.value})}}
// touch start: fullscreen + landscape lock (where the browser allows it), first-time controls tutorial, rotate hint in portrait
let tutOn=false;
{const _s=start;start=function(mode){if(isTouch&&sets().fs){try{const d=document.documentElement,rq=d.requestFullscreen||d.webkitRequestFullscreen;if(rq&&!document.fullscreenElement){const p=rq.call(d);p&&p.then&&p.then(()=>{try{screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape').catch(()=>{})}catch(e){}},()=>{})}}catch(e){}}
 _s(mode);TOUCH.reset();if(isTouch&&!load('skullz_tut6',0)){tutText();tutOn=true;state='tut';$('ttut').className='on'}rotHint()}}
function tutText(){const one=sets().stick!='twin',q=s=>$('ttut').querySelector(s);if(!q('.tl'))return;
 q('.tl').innerHTML=one?'LEFT STICK = MOVE<br>UP / DOWN = WALK<br>LEFT / RIGHT = TURN':'LEFT STICK = MOVE';
 q('.tr').innerHTML='RIGHT STICK = AIM —<br>DRAG UP / DOWN TO LOOK<br>TAP OR HOLD CENTER<br>TO FIRE<br>'+(sets().auto?'(AUTO-FIRES NEAR ENEMIES)':'(AUTO-FIRE IS OFF ⚙)');
 q('.tf').innerHTML='SWAP WEAPON<br>BUTTON SWITCHES GUNS<br>(HOLD IT = WHEEL)<br><br>WALK INTO DOORS<br>TO OPEN';
 q('.tm').innerHTML='MAP · PAUSE ▲'}
$('ttut').addEventListener('touchstart',e=>{e.preventDefault();if(!tutOn)return;tutOn=false;save('skullz_tut6',1);$('ttut').className='';state='play';TOUCH.reset()},{passive:false});
$('ttut').addEventListener('click',()=>{if(!tutOn)return;tutOn=false;save('skullz_tut6',1);$('ttut').className='';state='play'});
let rotDone=false;function rotHint(){const el=$('rot');const show=isTouch&&!rotDone&&!tutOn&&state=='play'&&innerHeight>innerWidth;el.className=show?'on':'';if(show)setTimeout(()=>{if(!tutOn){el.className='';rotDone=true}},5000)}
$('rot').addEventListener('touchstart',e=>{e.preventDefault();rotDone=true;$('rot').className=''},{passive:false});
// leaving the page/app mid-run on a phone pauses the game
document.addEventListener('visibilitychange',()=>{if(document.hidden&&isTouch&&state=='play')pauseGame()});
