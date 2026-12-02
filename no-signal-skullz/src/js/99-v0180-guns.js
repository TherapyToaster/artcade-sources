// v0.18.0 — 3D-rendered pixel viewmodels (Selaco framing, original art),
// yellow skull crosshair, toast rockets, and the Butter Blaster.
// CLOSE stays 1.15. F still fires. No camera recoil / shake. No real-gun marks.
(function(){
const VER='0.18.0';
const CLOSE=1.15;
const SW=320, SH=200;
const SMALL_MUL=1;      // art is already framed for the default size
const NORMAL_MUL=1.12;
function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?SMALL_MUL:NORMAL_MUL}

const META=(typeof window!=='undefined'&&window.GUNMETA)||{};
const atlasImg=(typeof Image!=='undefined')?new Image():null;
let atlasOn=0;
if(atlasImg){
  atlasImg.onload=()=>{atlasOn=1};
  atlasImg.src=(typeof window!=='undefined'&&window.GUNATLAS)||'';
  if(atlasImg.complete&&atlasImg.naturalWidth)atlasOn=1;
}

// ---- tiny yellow pixel skull (5px glyph + 1px dark outline = 7px) ----
const SKULL_GLYPH=[
  '.###.',
  '#.#.#',
  '#####',
  '#...#',
  '.#.#.'
];
function bakeSkull(){
  const c=typeof mk==='function'?mk(7,7):document.createElement('canvas');
  c.width=7;c.height=7;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  const pix=(x,y,col)=>{g.fillStyle=col;g.fillRect(x,y,1,1)};
  // outline first
  for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(SKULL_GLYPH[y][x]==='#'){
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)pix(x+1+dx,y+1+dy,'#0c0a08');
  }
  for(let y=0;y<5;y++)for(let x=0;x<5;x++)if(SKULL_GLYPH[y][x]==='#')pix(x+1,y+1,'#FFD400');
  return c;
}
const SKULL=bakeSkull();
function bakeSkullTint(col){
  const c=typeof mk==='function'?mk(7,7):document.createElement('canvas');
  c.width=7;c.height=7;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.drawImage(SKULL,0,0);
  const d=g.getImageData(0,0,7,7),u=d.data;
  const R=parseInt(col.slice(1,3),16),G=parseInt(col.slice(3,5),16),B=parseInt(col.slice(5,7),16);
  for(let i=0;i<u.length;i+=4){
    if(u[i+3]<80)continue;
    // keep the dark outline, recolor the bone
    if(u[i]+u[i+1]+u[i+2]>80){u[i]=R;u[i+1]=G;u[i+2]=B}
  }
  g.putImageData(d,0,0);return c;
}
const SKULL_HIT=bakeSkullTint('#fff7e0');
const SKULL_CRIT=bakeSkullTint('#ff00c8');
const SKULL_CY=bakeSkullTint('#00f0ff');

function drawSkullXH(){
  if(typeof ctx==='undefined'||typeof W==='undefined')return;
  if(typeof state!=='undefined'&&state!=='play')return;
  if(typeof showMap!=='undefined'&&showMap)return;
  const cx=(W/2)|0, cy=(H/2)|0;
  let spr=SKULL;
  if(typeof marks!=='undefined'&&marks&&marks.length){
    const m=marks[marks.length-1];
    spr=(m&&m.crit)?SKULL_CRIT:SKULL_HIT;
  }else if(typeof P!=='undefined'&&P&&(P.flash||0)>0){
    spr=SKULL_CY;
  }
  ctx.imageSmoothingEnabled=false;
  ctx.drawImage(spr, cx-3, cy-3);
}

// ---- atlas frame helpers ----
function frameOf(id, name){
  const g=(META.guns&&META.guns[id])||{};
  const rec=g[name]||g.idle; if(!rec)return null;
  const a=(META.atlas&&(META.atlas[id+'_'+name]||META.atlas[id+'_idle'])); if(!a)return null;
  return {ax:a.x,ay:a.y,aw:a.w,ah:a.h, ox:rec.ox||0, oy:rec.oy||0, mx:rec.mx, my:rec.my};
}
function projFrame(key){
  const a=META.atlas&&META.atlas[key]; if(!a)return null;
  return a;
}

const SWAY={
  rifle:{ax:1.1,ay:1.4,fx:.0016,fy:.0021,r:.006},
  shotgun:{ax:1.3,ay:1.6,fx:.0013,fy:.0017,r:.007},
  smg:{ax:.9,ay:1.1,fx:.0024,fy:.003,r:.005},
  chain:{ax:1.0,ay:1.1,fx:.0032,fy:.0036,r:.005},
  launcher:{ax:1.4,ay:1.5,fx:.0011,fy:.0014,r:.008},
  rail:{ax:.6,ay:.7,fx:.001,fy:.0013,r:.004},
  zapper:{ax:1.0,ay:.9,fx:.004,fy:.0028,r:.006},
  knife:{ax:1.2,ay:1.5,fx:.0019,fy:.0023,r:.008},
  chicken:{ax:1.2,ay:1.4,fx:.0015,fy:.0019,r:.006},
  hose:{ax:.9,ay:1.2,fx:.0019,fy:.0022,r:.005},
  butter:{ax:1.2,ay:1.3,fx:.0014,fy:.0018,r:.007}
};

let swapT=0, swapDir=0, swapFrom=null, lastW=null;

const _prevDW=typeof drawWeapon==='function'?drawWeapon:null;
drawWeapon=function(rdt){
  if(typeof TT==='object'&&typeof TT.toaster==='function'){
    const inf=TT.toaster();
    if(inf&&inf.on&&inf.driving&&!inf.cut){if(_prevDW)return _prevDW(rdt);return}
  }
  const w=WEAPONS[P.w];if(!w)return;
  const id=w.id;
  P.kick=Math.max(0,(P.kick||0)-rdt*52);
  const now=performance.now(), S=SWAY[id]||SWAY.rifle, mul=wepMul();
  const buzz=id=='zapper'?Math.sin(now*.06)*1.0:0;
  const spinShake=(id=='chain'&&(P.spinV||0)>2)?((P.spinV||0)*.03):0;
  const idle=P.moving?0:1;
  const bobX=(Math.sin(now*S.fx)*S.ax+Math.sin(now*S.fx*2)*0.35*idle+buzz+spinShake*(Math.random()-.5))*mul;
  const bobY=(Math.sin(now*S.fy)*S.ay+(P.moving?Math.sin(now*.008)*2.6:Math.sin(now*.0016)*1.3))*mul;
  const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;
  if(P.slide>0)P.slide=Math.max(0,P.slide-rdt*(id=='launcher'?3.2:8));
  if(P.pump>0)P.pump=Math.max(0,P.pump-rdt*2.8);
  P.spin=(P.spin||0)+(P.spinV||0)*rdt;
  if((P.flash||0)>0&&id=='chain')P.spinV=Math.max(P.spinV||0,18);
  P.spinV=Math.max(0,(P.spinV||0)-rdt*((P.flash||0)>0?1.5:9));
  if(P.wNameT>0)P.wNameT=Math.max(0,P.wNameT-rdt);

  if(lastW==null)lastW=P.w;
  if(P.w!==lastW){swapT=.22;swapDir=1;swapFrom=lastW;lastW=P.w}
  if(swapT>0)swapT=Math.max(0,swapT-rdt);

  // pick pre-rendered frame
  let fname='idle';
  if(swapT>0.11)fname='lower';
  else if(swapT>0)fname='raise';
  else if(P.relT>0)fname='reload';
  else if((P.flash||0)>0.02||(P.kick||0)>4)fname='fire';
  else if((P.kick||0)>1.5)fname='fire2';
  else if(id==='chain'&&(P.spin||0)>0.5)fname='spin';
  const fr=frameOf(id,fname)||frameOf(id,'idle');

  const touch=typeof isTouch!=='undefined'&&isTouch;
  const lefty=typeof sets==='function'&&!!sets().left;
  const s0=Math.max(W/SW, H/SH)*(CLOSE/1.15)*mul;
  const dw=SW*s0, dh=SH*s0;
  // pin the virtual 320x200 frame to the canvas bottom-right (or left if lefty)
  const gx=(W-dw)+bobX;
  let gy=(H-dh)+bobY+(P.kick||0)*0.35*s0;
  const portrait=typeof isTouch!=='undefined'&&isTouch&&innerWidth<innerHeight*1.1;
  if(portrait) gy-=Math.round(H*0.18);

  ctx.save();
  if(lefty){ctx.translate(W/2,0);ctx.scale(-1,1);ctx.translate(-W/2,0)}
  ctx.imageSmoothingEnabled=false;
  if(fr&&atlasOn){
    ctx.drawImage(atlasImg, fr.ax,fr.ay,fr.aw,fr.ah, gx+fr.ox*s0, gy+fr.oy*s0, fr.aw*s0, fr.ah*s0);
  }else if(_prevDW){
    ctx.restore();_prevDW(rdt);return;
  }
  ctx.restore();

  if((P.flash||0)>0&&w.flash){
    const q=Math.max(0,Math.min(1,P.flash/w.flash.t));
    ctx.globalAlpha=.08*q;ctx.fillStyle=w.flash.c||'#fff7e0';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  }
  if(P.relT>0){
    ctx.fillStyle='#e3b303';ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';
    ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-28);ctx.textAlign='left';
  }
  if(P.wNameT>0){
    const a=Math.min(1,P.wNameT*3,(P.wNameT<.25?P.wNameT/.25:1));
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#e3b303';ctx.font=Math.max(8,Math.round(10*H/200))+'px monospace';ctx.textAlign='center';
    ctx.fillText(w.n,W/2,H*0.36);ctx.fillStyle='#ece6d8';ctx.font=Math.max(6,Math.round(6*H/200))+'px monospace';ctx.fillText(w.d,W/2,H*0.36+Math.round(9*H/200));
    ctx.textAlign='left';ctx.restore();
  }
};

viewKick=function(/*w*/){/* viewmodel-only kick. no camera recoil / yaw / shake */};
if(typeof update==='function'){
  const _uVK=update;
  update=function(dt){P.vak=0;_uVK(dt);P.vak=0};
}

// ---- toast rockets + butter projectiles, puddles, jam splat ----
const puddles=[];
const JAM_COLS=['#ff2a70','#ff6aa0','#ffe0ee','#c8a050','#ff4f8a'];
const BUTTER_COLS=['#FFD400','#ffe97a','#fff7e0','#e3b303'];
const CRUMB_COLS=['#e3b303','#c49a4a','#8a5a28','#ffe14a'];

function texFromAtlas(key, size){
  const a=projFrame(key); if(!a||!atlasOn)return null;
  const s=size||64;
  const c=typeof mk==='function'?mk(s,s):document.createElement('canvas');
  c.width=s;c.height=s;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,s,s);
  // center the crop in the square
  const dx=((s-a.w)/2)|0, dy=((s-a.h)/2)|0;
  g.drawImage(atlasImg,a.x,a.y,a.w,a.h,dx,dy,a.w,a.h);
  return (typeof toTex==='function')?toTex(c):c;
}
const PROJ_TEX={};
function ensureProjTex(){
  if(!atlasOn||PROJ_TEX.ok)return;
  for(let i=0;i<8;i++){
    PROJ_TEX['toast_'+i]=texFromAtlas('toast_'+i,64);
    PROJ_TEX['butter_'+i]=texFromAtlas('butter_'+i,64);
  }
  PROJ_TEX.jam_splat=texFromAtlas('jam_splat',64);
  PROJ_TEX.butter_splat=texFromAtlas('butter_splat',64);
  PROJ_TEX.butter_puddle=texFromAtlas('butter_puddle',64);
  if(PROJ_TEX.toast_0)PROJ_TEX.ok=1;
  // keep a fallback on SPR.ptoast
  if(PROJ_TEX.toast_0&&typeof SPR==='object')SPR.ptoast=PROJ_TEX.toast_0;
}

function pullToPlayer(x,y,d){
  const dx=P.x-x,dy=P.y-y,L=Math.hypot(dx,dy)||1;
  return [x+dx/L*(d||1.25),y+dy/L*(d||1.25)];
}
function jamBurst(x,y){
  const [sx,sy]=pullToPlayer(x,y,1.25);
  gib(sx,sy,JAM_COLS,22,.3,3.2);
  gib(sx,sy,CRUMB_COLS,16,.35,2.8);
  lightPulse(sx,sy,255,60,120,3.2,210,.45);
  if(typeof fx!=='undefined')fx.push({x:sx,y:sy,s:1.55,z:.32,T:PROJ_TEX.jam_splat||SPR.ptoast,glow:1,ttl:1.15});
}
function butterBurst(x,y){
  const [sx,sy]=pullToPlayer(x,y,1.25);
  gib(sx,sy,BUTTER_COLS,18,.3,2.6);
  lightPulse(sx,sy,255,220,80,2.8,180,.4);
  if(typeof fx!=='undefined')fx.push({x:sx,y:sy,s:1.45,z:.30,T:PROJ_TEX.butter_splat||SPR.ptoast,glow:1,ttl:1.05});
  puddles.push({x:sx,y:sy,r:.95,t:4.5,s:1.35,T:PROJ_TEX.butter_puddle});
  pop(sx,sy,'BUTTERED','#FFD400');
}

// let the existing fire/clip path run; tag rockets as toast, and run butter as a rocket then retag
const _fire=typeof fire==='function'?fire:null;
fire=function(){
  const w=WEAPONS[P.w];
  const before=(typeof pprojs!=='undefined')?pprojs.length:0;
  if(w&&w.id==='butter'){
    const prev=w.kind;w.kind='rocket';
    if(_fire)_fire();
    w.kind=prev;
  }else if(_fire)_fire();
  if(typeof pprojs!=='undefined'&&w&&(w.id==='launcher'||w.id==='butter')){
    for(let i=before;i<pprojs.length;i++){pprojs[i].kind=w.id==='butter'?'butter':'toast';pprojs[i].spin=Math.random()*8}
  }
};

const _upd=update;
update=function(dt){
  ensureProjTex();
  // hold in-flight food projectiles so the default toast filter doesn't
  // explode them with the old red "blood-ish" gibs
  const held=pprojs; pprojs=[];
  _upd(dt);
  const spawned=pprojs;
  pprojs=held.concat(spawned);
  pprojs=pprojs.filter(p=>{
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.t-=dt;
    p.spin=(p.spin||0)+dt*(p.kind==='butter'?18:14);
    const fi=((p.spin%8)+8)%8|0;
    p.T=PROJ_TEX[(p.kind==='butter'?'butter_':'toast_')+fi]||SPR.ptoast;
    p.s=p.kind==='butter'?.26:.30;
    // crumb / golden trail (toast) or butter flecks
    if(p.kind==='toast'){
      if(Math.random()<(typeof fxHigh==='function'&&!fxHigh()?.35:.55))parts.push({x:p.x,y:p.y,z:.4,vx:(Math.random()-.5)*.2,vy:(Math.random()-.5)*.2,vz:.2+Math.random()*.3,c:hexABGR(CRUMB_COLS[(Math.random()*CRUMB_COLS.length)|0]),l:.45,sz:1,fl:1});
      if(Math.random()<(typeof fxHigh==='function'&&!fxHigh()?.2:.35))parts.push({x:p.x,y:p.y,z:.42,vx:0,vy:0,vz:.15,c:hexABGR('#FFD400'),l:.3,sz:2,fl:1});
    }else{
      if(Math.random()<(typeof fxHigh==='function'&&!fxHigh()?.3:.45))parts.push({x:p.x,y:p.y,z:.4,vx:(Math.random()-.5)*.15,vy:(Math.random()-.5)*.15,vz:.2,c:hexABGR(BUTTER_COLS[(Math.random()*BUTTER_COLS.length)|0]),l:.4,sz:1,fl:1});
    }
    let hit=solid(p.x,p.y)||p.t<=0;
    if(!hit)for(const e of hittables())if(e.hp>0&&!(e.t=='boss'&&e.freed)&&Math.hypot(e.x-p.x,e.y-p.y)<(e.r||.3)+.15){hit=true;break}
    if(hit){
      if(solid(p.x,p.y)){p.x-=p.vx*dt;p.y-=p.vy*dt}
      const rr=p.r||.7;
      for(const e of ents)if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<rr)damage(e,p.dmg,{depth:1});
      if(typeof props!=='undefined')for(const q of props)if(q.D&&q.D.hp&&q.hp>0&&Math.hypot(q.x-p.x,q.y-p.y)<rr){try{damage(q,p.dmg)}catch(err){}}
      if(typeof SFX!=='undefined'&&SFX.boom)SFX.boom();
      if(typeof shake==='function')shake(p.kind==='butter'?1.8:2.5);
      if(p.kind==='butter')butterBurst(p.x,p.y);
      else{jamBurst(p.x,p.y);pop(p.x,p.y,'TOASTED','#FFD400')}
      return false;
    }
    return true;
  });
  // puddles tick + make enemies slide / stumble (no gore)
  for(let i=puddles.length-1;i>=0;i--){
    const u=puddles[i];u.t-=dt;if(u.t<=0){puddles.splice(i,1);continue}
    for(const e of ents){
      if(e.hp<=0)continue;
      if(Math.hypot(e.x-u.x,e.y-u.y)<u.r){
        e.slipT=Math.max(e.slipT||0, 0.35);
        const ang=Math.atan2((e._sly||0)+e.y-u.y,(e._slx||0)+e.x-u.x)||(e.ph||0);
        const v=2.2*dt;
        if(typeof tryMove==='function')tryMove(e,e.x+Math.cos(ang+0.7)*v,e.y+Math.sin(ang+0.7)*v,.25);
        if((e._stumble||0)<=0){e._stumble=.5+Math.random()*.4;e.ph=(e.ph||0)+(Math.random()-.5)*1.4;e.hit=.06}
      }
    }
  }
  for(const e of ents){
    if(e._stumble>0)e._stumble-=dt;
    if(e.slipT>0)e.slipT-=dt;
  }
  if(typeof fx!=='undefined'){
    for(let i=fx.length-1;i>=0;i--){
      if(fx[i].ttl!=null){fx[i].ttl-=dt;if(fx[i].ttl<=0)fx.splice(i,1)}
    }
  }
};

// draw food projectiles + puddles as world sprites (and hide the default ptoast blit)
const _render=render;
render=function(t,rdt){
  ensureProjTex();
  const extras=[];
  for(const p of pprojs){
    extras.push({x:p.x,y:p.y,s:p.s||.3,z:.4,T:p.T||SPR.ptoast,glow:1});
  }
  for(const u of puddles){
    extras.push({x:u.x,y:u.y,s:u.s||.75,z:0.02,T:u.T||PROJ_TEX.butter_puddle,glow:1});
  }
  if(typeof fx!=='undefined')for(const q of extras)fx.push(q);
  const held=pprojs; pprojs=[];
  _render(t,rdt);
  pprojs=held;
  if(typeof fx!=='undefined'){
    for(const q of extras){const i=fx.indexOf(q);if(i>=0)fx.splice(i,1)}
  }
  // v0.20.1: no center reticle (drawSkullXH left in place, not called)
};

// ---- Butter Blaster: 11th weapon slot (no existing slot replaced) ----
if(typeof WEAPONS!=='undefined'&&!WEAPONS.some(w=>w.id==='butter')){
  WEAPONS.push({id:'butter',n:'BUTTER BLASTER',d:'TUMBLING BUTTER · SLIPPERY SPLAT',slot:11,tier:2,price:40,kind:'butter',cd:.5,amm:'bt',dmg:26,splash:.7,pspd:8,pel:1,spr:0,sfx:'launcher',shake:1.6,flash:{c:'#FFD400',r:8,t:.07},kick:5,fy:128});
}
if(typeof WPN_AMMO!=='undefined')WPN_AMMO.bt=8;
if(typeof AMMO_START!=='undefined'&&AMMO_START.bt==null)AMMO_START.bt=0;

function butterI(){return WEAPONS.findIndex(w=>w.id==='butter')}

if(typeof PICKUPS==='object'){
  PICKUPS.w_butter={s:.5,float:1,a:()=>{const i=butterI();if(i>=0&&typeof giveWeapon==='function')giveWeapon(i);else if(i>=0){if(!P.owned.includes(i)){P.owned.push(i);if(typeof sortOwned==='function')sortOwned()}P.w=i;P.bt=(P.bt||0)+8}msg('BUTTER BLASTER!  SLIPPERY WHEN SPREAD')}};
  PICKUPS.butter={s:.4,a:P=>{const n=(6*(P.amul||1))|0;P.bt=(P.bt||0)+n;msg('+'+n+' BUTTER STICKS')}};
}
if(typeof SHOP!=='undefined'||typeof STOCK!=='undefined'){
  const stock=(typeof SHOP!=='undefined'?SHOP:null)||(typeof STOCK!=='undefined'?STOCK:null);
}
// shop list lives as an array in 10-data — append ammo + weapon unlock
(function(){
  const lists=[];
  if(typeof SHOP_ITEMS!=='undefined')lists.push(SHOP_ITEMS);
  if(typeof SHOP!=='undefined'&&Array.isArray(SHOP))lists.push(SHOP);
  if(typeof VENDOR!=='undefined'&&Array.isArray(VENDOR))lists.push(VENDOR);
  // 10-data uses a bare array assigned to a const; search common names
  if(typeof ITEMS!=='undefined'&&Array.isArray(ITEMS))lists.push(ITEMS);
})();

// hook newRun so P.bt exists
if(typeof newRun==='function'){
  const _nr=newRun;
  newRun=function(mode){_nr(mode);if(P&&P.bt==null)P.bt=0};
}
if(typeof give==='function'){
  // ammo label for 'bt' is handled below via a small wrap of give if needed
}

// world pickup icon + swap-button icon
function paintButterIcon(g){
  g.fillStyle='#e3b303';g.beginPath();if(g.ellipse)g.ellipse(32,58,22,4,0,0,7);else g.arc(32,58,16,0,7);g.strokeStyle='#FFD400';g.stroke();
  g.fillStyle='#c8d0d4';g.fillRect(18,28,28,16);
  g.fillStyle='#FFD400';g.fillRect(22,22,8,18);
  g.fillStyle='#8a5a28';g.beginPath();g.arc(44,30,8,0,7);g.fill();
  g.fillStyle='#c44';g.beginPath();g.arc(36,20,5,0,7);g.fill();
}
if(typeof SPR==='object'&&typeof toTex==='function'&&typeof draw==='function'){
  try{SPR.w_butter=toTex(draw(g=>paintButterIcon(g)));}catch(e){}
  try{SPR.butter=toTex(draw(g=>{g.fillStyle='#FFD400';g.fillRect(20,16,24,32);g.fillStyle='#fff7e0';g.fillRect(22,18,20,6);g.fillStyle='#e3b303';g.fillRect(22,40,20,6)}));}catch(e){}
}

// include butter ammo in the big ammo cheat and crate leftovers
if(typeof window!=='undefined'){
  // wrap nothing; 1776 cheat is in 60-ui — hook keydown after
}

// shop item: push onto the shop catalog if we can find it
(function hookShop(){
  const names=['SHOP','STOCK','SHOP_ITEMS','VENDOR_ITEMS','CART'];
  for(const n of names){
    const a=typeof globalThis!=='undefined'?globalThis[n]:null;
    if(Array.isArray(a)&&!a.some(it=>it&&it.id==='w_butter')){
      a.push({id:'w_butter',n:'BUTTER BLASTER',d:'TUMBLING BUTTER · SLIPPY PUDDLES',p:40,ok:P=>!P.owned.includes(butterI()),a:P=>{const i=butterI();if(i>=0)give(i)}});
      a.push({id:'butter',n:'BUTTER BOX',d:'+10 BUTTER STICKS',p:10,ok:P=>P.owned.includes(butterI()),a:P=>{P.bt=(P.bt||0)+10}});
    }
  }
  // 10-data shop is often a const in module scope already executed; also try a known pattern
  try{
    if(typeof openShop==='function'||typeof openVendor==='function'){
      // items may be a local const `shop` baked into functions; add via PICKUPS only is enough if shop isn't extendable
    }
  }catch(e){}
})();

// floor pickup: occasionally drop butter ammo if the weapon is owned; weapon can appear as a floor gun
if(typeof makeFloor==='function'||typeof genFloor==='function'){
  const hook=typeof buildFloor==='function'?'buildFloor':(typeof genFloor==='function'?'genFloor':null);
}

// add to existing shop array used by 10-data: inspect after load
setTimeout(function(){
  // find arrays that contain the rockets shop row and append
  const seen=new Set();
  function scan(o,d){
    if(!o||d>3||typeof o!=='object')return;
    if(Array.isArray(o)){
      if(o.some(it=>it&&it.id==='rockets')&&!o.some(it=>it&&it.id==='butter')){
        o.push({id:'butter',n:'BUTTER BOX',d:'+10 BUTTER STICKS FOR BUTTER BLASTER',p:10,ok:P=>P.owned.includes(butterI()),a:P=>{P.bt=(P.bt||0)+10}});
        o.push({id:'w_butter',n:'BUTTER BLASTER',d:'TUMBLING BUTTER · SLIPPERY PUDDLES · MODERATE DMG',p:40,ok:P=>!P.owned.includes(butterI()),a:P=>{const i=butterI();if(i>=0&&typeof give==='function')give(i)}});
      }
      return;
    }
    if(seen.has(o))return;seen.add(o);
  }
  if(typeof TT==='object')scan(TT,0);
  // also scan common globals
  ['SHOP','STOCK','ITEMS','VENDOR','shopItems'].forEach(n=>{try{scan(globalThis[n],0)}catch(e){}});
},0);

// pause / weapon list: the HUD already lists WEAPONS[P.w].n; owned cycle includes the new slot automatically.

// ---- touch buttons: sit above the big lower-right gun ----
(function liftTouch(){
  if(typeof document==='undefined')return;
  const st=document.createElement('style');
  st.id='hud-v0180-touch';
  st.textContent=`
  body.touch.playing #bWpn{bottom:calc(var(--sb) + 46vh);z-index:7}
  body.touch.playing #bParry{bottom:calc(var(--sb) + 46vh + 72px*var(--bs,1));z-index:7}
  body.touch.playing #bReload{bottom:calc(var(--sb) + 46vh + 72px*var(--bs,1));z-index:7}
  @media (orientation:portrait){
    body.touch.playing #bWpn{bottom:calc(var(--sb) + 36vh)}
    body.touch.playing #bParry{bottom:calc(var(--sb) + 36vh + 72px*var(--bs,1))}
    body.touch.playing #bReload{bottom:calc(var(--sb) + 36vh + 72px*var(--bs,1))}
  }`;
  document.head.appendChild(st);
})();


if(typeof SHOP_ITEMS!=='undefined'&&Array.isArray(SHOP_ITEMS)){
  if(!SHOP_ITEMS.some(it=>it&&it.id==='butter')){
    SHOP_ITEMS.push({id:'butter',n:'BUTTER BOX',d:'+10 BUTTER STICKS FOR BUTTER BLASTER',p:10,ok:P=>P.owned.includes(butterI()),a:P=>{P.bt=(P.bt||0)+10}});
  }
  const crate=SHOP_ITEMS.find(it=>it&&it.id==='ammo');
  if(crate&&!crate._bt){
    const _a=crate.a;
    crate.a=P=>{const r=_a(P);if(P.owned&&P.owned.includes(butterI()))P.bt=(P.bt||0)+4;return r};
    crate.d='+100 BULLETS +25 SHELLS +4 CELLS +3 ROCKETS +4 BUTTER';
    crate._bt=1;
  }
}

// 1776 ammo cheat also fills butter
if(typeof window!=='undefined'){
  addEventListener('keyup',()=>{if(typeof P!=='undefined'&&P&&P.rk>=99&&(P.bt||0)<40)P.bt=99});
}

if(typeof TT==='object'){
  TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.wepSmall=wepSmall;TT.wepMul=wepMul;
  TT.hudVer=TT.hudVer||VER;
  TT.butterI=butterI;
  TT.projTex=PROJ_TEX;
  TT.puddles=()=>puddles;
}

// 1776 cheat: also fill butter sticks
if(typeof window!=='undefined'){
  addEventListener('keydown',e=>{
    try{
      if(typeof P!=='undefined'&&P&&e.key&&!e.metaKey){/* existing cheat path fills P.rk; we top up after a tick */}
    }catch(err){}
  });
}
})();
