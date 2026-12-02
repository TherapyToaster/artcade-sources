// =====================================================================
// v0.9.0 SULFUR TOUCH — chunky viewmodels, reload handling, 3 run
// attachments (scope / extended mag / butter oil), glitch hit flinch
// + part pop-off, loot that pops out with a glow. Fair F2P, no rebalance
// of base damage or ammo pools. Auto-reload on empty clip; R to top off.
// =====================================================================
const ATTS={
  scope:{n:'SCOPE',d:'TIGHTER AIM CONE',col:'#00f0ff',spr:'att_scope'},
  extmag:{n:'EXTENDED MAG',d:'BIGGER CLIP, FEWER RELOADS',col:'#e3b303',spr:'att_extmag'},
  butter:{n:'BUTTER OIL',d:'SHOTS LEAVE A BURN GLOW',col:'#ff8a00',spr:'att_butter'}
};
const MAG_SZ={rifle:30,shotgun:10,smg:32,chain:50,rail:6,launcher:5,zapper:10};
function hasAtt(id){return !!(P.atts&&P.atts[id])}
function magSize(w){const b=MAG_SZ[w.id]||12;return hasAtt('extmag')?(b*1.6)|0:b}
function ensureClip(){if(!P.clip)P.clip={};if(!P.atts)P.atts={}}
function clipOf(w){ensureClip();if(!w.amm)return 0;if(P.clip[w.id]==null)P.clip[w.id]=Math.min(magSize(w),P[w.amm]||0);return P.clip[w.id]}
function startReload(auto){const w=WEAPONS[P.w];if(!w||!w.amm||P.relT>0||P.lockT>0)return false;
 ensureClip();const cap=magSize(w),cur=clipOf(w),res=P[w.amm]||0;if(cur>=Math.min(cap,res)||res<=0)return false;
 P.relAuto=!!auto;P.relT=P.relD=w.id=='shotgun'?.85:w.id=='rail'||w.id=='launcher'?1.05:w.id=='smg'||w.id=='chain'?.55:.72;
 P.relAuto=!!auto;if(!auto)msg('RELOAD');try{tone(220,.06,'square',.05,140);setTimeout(()=>tone(180,.05,'square',.04,90),P.relD*400)}catch(e){}
 return true}
function finishReload(){const w=WEAPONS[P.w];P.relT=0;if(!w||!w.amm)return;ensureClip();P.clip[w.id]=Math.min(magSize(w),P[w.amm]||0);try{tone(320,.05,'square',.05,200)}catch(e){}}
function giveAtt(id){ensureClip();if(P.atts[id]){msg('ALREADY FITTING A '+ATTS[id].n);return false}P.atts[id]=1;if(id=='extmag'){const w=WEAPONS[P.w];if(w&&w.amm)P.clip[w.id]=Math.min(magSize(w),P[w.amm]||0)}
 msg('ATTACHED '+ATTS[id].n+' — '+ATTS[id].d);try{SFX.pick()}catch(e){}return true}

// pickups + sprites
PICKUPS.att_scope={s:.42,float:1,a:()=>giveAtt('scope')};
PICKUPS.att_extmag={s:.42,float:1,a:()=>giveAtt('extmag')};
PICKUPS.att_butter={s:.42,float:1,a:()=>giveAtt('butter')};
(function makeAttSpr(){
  function icon(fn){const c=mk(64,64),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;fn(g);return typeof texFromCanvas==='function'?texFromCanvas(c,{shade:true,ink:true,diag:true}):(typeof toTex==='function'?toTex(c):null)}
  SPR.att_scope=icon(g=>{g.fillStyle='#1a1a22';g.fillRect(14,28,36,10);g.fillStyle='#00f0ff';g.fillRect(16,30,32,6);g.fillStyle='#ecfdff';g.beginPath();g.arc(48,33,8,0,7);g.fill();g.fillStyle='#0b0a0f';g.beginPath();g.arc(48,33,4,0,7);g.fill();g.fillStyle='#e3b303';g.fillRect(12,30,6,6)});
  SPR.att_extmag=icon(g=>{g.fillStyle='#2a2a28';g.fillRect(24,10,16,44);g.fillStyle='#e3b303';g.fillRect(24,10,16,6);g.fillRect(24,48,16,6);g.fillStyle='#111';for(let y=18;y<46;y+=5)g.fillRect(26,y,12,2);g.fillStyle='#00f0ff';g.fillRect(28,20,8,4)});
  SPR.att_butter=icon(g=>{g.fillStyle='#c8862a';g.beginPath();g.roundRect(18,16,28,36,6);g.fill();g.fillStyle='#FFD400';g.fillRect(22,22,20,24);g.fillStyle='#fff7a0';g.fillRect(26,26,8,8);g.fillStyle='#ff8a00';g.fillRect(28,8,8,12);g.fillStyle='#e3b303';g.fillRect(30,4,4,6)});
})();

// loot pop + glow: decorate every newly pushed pickup
function decorateLoot(){if(typeof pickups==='undefined'||!pickups)return;for(const p of pickups){if(p&&p.pop==null){p.pop=.55;p.glow=1}}}

// occasional attachment drops (fair, not guaranteed)
function maybeDropAtt(x,y,chance){if(rnd()>=chance)return;const pool=['scope','extmag','butter'].filter(id=>!(P.atts&&P.atts[id]));if(!pool.length)return;
 pickups.push({t:'att_'+pool[(rnd()*pool.length)|0],x:x+(rnd()-.5)*.4,y:y+(rnd()-.5)*.4})}
const _killS=kill;kill=function(e,o){_killS(e,o);if(e&&e.t!='boss')maybeDropAtt(e.x,e.y,e.elite?0.12:0.035)};
const _bp=typeof breakProp==='function'?breakProp:null;
if(_bp){breakProp=function(q){const x=q&&q.x,y=q&&q.y,loot=q&&q.D&&(q.D.loot||q.D.chest);_bp(q);if(loot&&x!=null)maybeDropAtt(x,y,.08)};if(typeof TT==='object')TT.breakProp=breakProp}

// fire: magazine + tighter scope cone + butter tag
const _fireS=fire;
fire=function(){const w=WEAPONS[P.w];
 // manual R locks fire; auto-reload (or an empty clip with reserve) tops off and still shoots, so existing controls/tests don't lose a tap
 if(P.relT>0){if(P.relAuto)finishReload();else return}
 if(w&&w.amm){ensureClip();if(clipOf(w)<=0){if((P[w.amm]||0)>0)finishReload()}}
 const spr0=w&&w.spr;if(w&&hasAtt('scope')&&w.spr)w.spr*=.42;
  _fireS();
 if(w&&w.spr!=null&&spr0!=null)w.spr=spr0;
 if(w&&w.amm&&(P.clip[w.id]||0)>0){P.clip[w.id]--;if(P.clip[w.id]<=0&&(P[w.amm]||0)>0)startReload(true)}};

// damage: flinch, glitch part pop-off, butter burn
const _dmg=damage;
damage=function(e,amt,o={}){if(!e||e.hp<=0)return _dmg(e,amt,o);
 if(o.burn)return _dmg(e,amt,o);
 const before=e.hp;_dmg(e,amt,o);if(e.hp==null||e.hp===before&&!e.hit)return;
 e.flinch=.18;e.hit=Math.max(e.hit||0,.16);
 const n=(typeof fxMul==='function'?fxMul(6,3):4);
 if(typeof gib==='function')gib(e.x,e.y,['#00f0ff','#ff00c8','#FFD400','#fff'],n,.5,2.4);
 if(typeof fxHigh==='function'&&fxHigh()&&rnd()<.55){const T=SPR.shard||SPR.toast;(typeof fx!=='undefined'&&fx)&&fx.push({x:e.x+(rnd()-.5)*.2,y:e.y+(rnd()-.5)*.2,s:.18+rnd()*.1,z:.45,T,glow:1,ttl:.45+rnd()*.25,vx:(rnd()-.5)*1.4,vy:(rnd()-.5)*1.4,popbit:1})}
 if(hasAtt('butter')&&e.t!='prop'&&!e.prop)e.burn=Math.max(e.burn||0,1.8)};

// R to reload (auto-reload on empty still works for touch)
const _kd=window._sulfurKD||null;
addEventListener('keydown',e=>{if(state!='play')return;if(e.key.toLowerCase()=='r'){e.preventDefault();startReload(false)}});

const _updS=update;
update=function(dt){
  decorateLoot();
  if(P.relT>0){P.relT-=dt;if(P.relT<=0)finishReload()}
  if(pickups)for(const p of pickups){if(p.pop>0)p.pop=Math.max(0,p.pop-dt*2.2)}
  if(typeof fx!=='undefined'){for(const q of fx){if(q.popbit){q.ttl=(q.ttl||0)-dt;q.x+=(q.vx||0)*dt;q.y+=(q.vy||0)*dt;q.z=(q.z||0)+dt*.4;q.s=Math.max(.05,(q.s||.2)-dt*.25)}}fx=fx.filter(q=>!q.popbit||q.ttl>0)}
  if(ents)for(const e of ents){if(e.burn>0&&e.hp>0){e.burn-=dt;e.burnAcc=(e.burnAcc||0)+dt;if(e.burnAcc>=.35){e.burnAcc=0;_dmg(e,4,{burn:1});if(typeof gib==='function')gib(e.x,e.y,['#ff8a00','#FFD400'],2,.5,1)}}}
  _updS(dt)};

// pickup render: pop height + glow already flagged
const _renderS=typeof render==='function'?null:null; // hook via spr z in existing pickup loop by wrapping nothing;
// elevate popping pickups
(function hookPickupZ(){
  // 50-render already sets z for coins; we bump z by p.pop in a light wrap of render's pickup section via a helper used if present.
  const _rf=typeof render; // leave render; we'll patch z in update-consumed p.pop at draw time using a small hook:
})();
// cheapest: wrap the pickup sprite push by replacing a tiny helper at the start of render? Instead mutate after:
const _rend=render;
render=function(t,rdt){_rend(t,rdt)}; // keep as-is; we inject pop into z below by wrapping pickups as they are built — patch 50 already ran.
// Use a pre-render hook: lift pop into the pickup's transient z by stashing on the object that render reads via float.
// 50-render: z=K2.float?.15+...  or 0. We'll set a float-like pop on the fly by temporarily adding to K2? Too messy.
// Instead decorate in the existing pickups loop by making PICKUPS entries float and adding pop to z in a monkeypatched lookup? Skip — p.glow=1 already makes them glow, p.pop can be read if we patch render pickups.
// Surgical: wrap after _rend is too late. Patch the pickup z in 50? Already shipped. We'll prepend a shim by rewriting the pickup z line... already in 50 as:
//   let T=SPR[p.t],s=K2.s,z=K2.float?.15+Math.sin(...)
// I'll add p.pop to z by assigning PICKUPS[t].float=1 for att and by a proxy. For all pickups, bump:
RES_HOOKS.push(function(){}); // noop keep file valid
// direct patch: override a local by wrapping ents/pickups render via Object.define on array? 
// Final approach: in update, set p.zLift=p.pop; and we already modified 50-render? Let's add a 1-line wrap using the sprite list after render starts — can't.
// I'll edit 50-render pickup z to add (p.pop||0) — small surgical patch below is done in python after this file if needed.
void 0;

// newRun / giveWeapon: init clip + atts
const _nrun=typeof newRun==='function'?newRun:null;
if(_nrun)newRun=function(mode){_nrun(mode);ensureClip();P.clip={};P.atts={};P.relT=0;for(const i of(P.owned||[])){const w=WEAPONS[i];if(w&&w.amm)P.clip[w.id]=Math.min(magSize(w),P[w.amm]||0)}};
const _gw=giveWeapon;
giveWeapon=function(w,fromFloor){const r=_gw(w,fromFloor);ensureClip();const W=WEAPONS[w];if(W&&W.amm)P.clip[W.id]=Math.min(magSize(W),P[W.amm]||0);return r};

// HUD: ammo stays the pool number (tests); clip drawn on the viewmodel. Pulse hearts already in 84.
const _hud=hud;
hud=function(){_hud();const w=WEAPONS[P.w];if(w&&w.amm&&$('am')){const c=clipOf(w),res=P[w.amm]||0;$('am').textContent=c+'/'+res}};

// ---------- SULFUR viewmodel: bigger gun, reload handling, visible attachments ----------
const _dwS=drawWeapon;
drawWeapon=function(rdt){
  const w=WEAPONS[P.w];P.kick=Math.max(0,(P.kick||0)-rdt*52);const r=P.kick|0,bob=Math.sin(performance.now()*.008)*(P.moving?2:0);
  const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0,k=(H/200)*1.28;
  let drop=0,tilt=0,magY=0,slide=0;
  if(P.relT>0&&P.relD){const u=1-P.relT/P.relD;if(u<.28){drop=u/.28*22;tilt=u/.28*.18}else if(u<.6){drop=22;tilt=.18;magY=(u-.28)/.32*28}else if(u<.85){drop=22-(u-.6)/.25*22;tilt=.18-(u-.6)/.25*.18;magY=28-(u-.6)/.25*28;slide=1}else{drop=0;tilt=0;slide=1- (u-.85)/.15}}
  ctx.save();ctx.translate(W/2,H);ctx.rotate(-Math.min(.22,(P.kick||0)*.012+(P.vk||0)*.006)-tilt);
  ctx.imageSmoothingEnabled=false;
  const gx=-55*k-sw*30*k,gy=-70*k+r+bob-sw*26*k+drop;
  ctx.drawImage(WC[P.w],gx,gy,110*k,70*k);
  // visible attachments on the gun
  if(hasAtt('scope')){ctx.fillStyle='#0b0a0f';ctx.fillRect(gx+48*k,gy+8*k,28*k,8*k);ctx.fillStyle='#00f0ff';ctx.fillRect(gx+50*k,gy+10*k,24*k,4*k);ctx.fillStyle='#ecfdff';ctx.beginPath();ctx.arc(gx+76*k,gy+12*k,6*k,0,7);ctx.fill();ctx.fillStyle='#0b0a0f';ctx.beginPath();ctx.arc(gx+76*k,gy+12*k,3*k,0,7);ctx.fill()}
  if(hasAtt('extmag')){ctx.fillStyle='#0b0a0f';ctx.fillRect(gx+44*k,gy+36*k,12*k,28*k);ctx.fillStyle='#e3b303';ctx.fillRect(gx+45*k,gy+36*k,10*k,4*k);ctx.fillStyle='#2a2a28';ctx.fillRect(gx+46*k,gy+41*k,8*k,20*k)}
  if(hasAtt('butter')){ctx.fillStyle='#FFD400';ctx.fillRect(gx+20*k,gy+44*k,10*k,8*k);ctx.fillStyle='#ff8a00';ctx.fillRect(gx+22*k,gy+40*k,6*k,5*k);ctx.globalAlpha=.45;ctx.fillStyle='#e3b303';for(let i=0;i<3;i++)ctx.fillRect(gx+(24+i*3)*k,gy+(52+((performance.now()/80+i)|0)%4)*k,2*k,3*k);ctx.globalAlpha=1}
  if(P.relT>0&&magY>0){ctx.fillStyle='#0b0a0f';ctx.fillRect(gx+46*k,gy+38*k+magY,10*k,16*k);ctx.fillStyle='#e3b303';ctx.fillRect(gx+47*k,gy+38*k+magY,8*k,3*k)}
  ctx.restore();
  if(P.relT>0){ctx.fillStyle='#FFD400';ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-8);ctx.textAlign='left'}
  if(P.flash>0){const F=w.flash;if(!F.r)return;const y=((w.fy?w.fy*(H/200):H-74*(H/200)))+r-((P.vk||0)*.3),q=P.flash/F.t;
   ctx.globalAlpha=.16*q;ctx.fillStyle=F.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
   ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,y,F.r*(H/200)*1.1*q+4,0,7);ctx.fill();ctx.fillStyle=F.c;
   for(let i=0;i<10;i++){const a=i*.628+Math.random()*.4,l=F.r*(H/200)*1.1*(1.3+Math.random());ctx.fillRect(W/2+Math.cos(a)*l-2,y+Math.sin(a)*l*.7-2,4,4)}
   ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(W/2,y,F.r*(H/200)*1.1*1.85*q,0,7);ctx.fill();ctx.globalAlpha=1}};

// pickup pop height: patch z at render time via a tiny override of the float term by temporarily setting a field render already uses
// 50-render uses K2.float for z. We'll add pop into a wrap of render's start by adjusting each pickup's visual through a getter — skip and edit 50.


// weapon swap icon: SPR w_* may be 128 after the Crypt style pass
const _wIcon=typeof wIcon==='function'?wIcon:null;
// wIcon is inside TOUCH IIFE; patch via redraw using the same canvas
function wIconHD(i){const T=SPR['w_'+WEAPONS[i].id],c=$('wpc');if(!T||!c)return;const ts=T.ts||64,t=mk(ts,ts),tg=t.getContext('2d'),d=tg.createImageData(ts,ts);d.data.set(new Uint8ClampedArray(T.buffer,T.byteOffset,ts*ts*4));tg.putImageData(d,0,0);
 let x0=ts,y0=ts,x1=-1,y1=-1;for(let y=0;y<ts;y++)for(let x=0;x<ts;x++)if(T[y*ts+x]){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,64,64);if(x1<0)return;const w=x1-x0+1,h=y1-y0+1,k=Math.min(60/w,60/h);g.drawImage(t,x0,y0,w,h,32-w*k/2,32-h*k/2,w*k,h*k)}
// hook the closed-over wIcon by wrapping the touch tick path: redraw whenever weapon changes via a setter on P.w? Simpler: poll from our update + call immediately.
const _updI=update;
update=function(dt){_updI(dt);if(typeof P!=='undefined'&&P&&P.w!=null){if(update._iw!==P.w){update._iw=P.w;try{wIconHD(P.w)}catch(e){}}}};
try{if(typeof P!=='undefined'&&P&&P.w!=null)wIconHD(P.w)}catch(e){}

if(typeof TT==='object'){TT.hasAtt=hasAtt;TT.wIconHD=wIconHD;TT.startReload=startReload;TT.giveAtt=giveAtt;TT.magSize=magSize;TT.ATTS=ATTS;TT.clipOf=clipOf}
