// v0.20.0 — high-res illustrated cutout viewmodels (yellow MR. TOASTY gloves,
// black sleeves). CLOSE stays 1.15. F still fires. No camera recoil / shake.
// Guns are drawn on a device-resolution overlay so they stay as clean as the
// source art; the world canvas stays pixelated.
(function(){
const VER='0.20.0';
const CLOSE=1.15;
// v0.20.3/v0.20.5: sit a little lower and tip the muzzle down toward screen center.
// v0.20.5 removes the v0.20.4 up-shift clamp (it raised the guns) and keeps this pose.
// Cutouts are extended past the 1280x720 frame so the cropped stock edge is no longer
// lifted into view as a hard mid-screen chop. A stock that runs off the bottom-right
// is intended. Drop is a fraction of overlay height; pitch is extra muzzle-down (CCW).
const AIM_DROP=0.035;
const AIM_PITCH=3*Math.PI/180;
const SW=1280, SH=720;
function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?1:1.12}

const META=(typeof window!=='undefined'&&window.GUNMETA)||{};
const atlasImg=(typeof Image!=='undefined')?new Image():null;
let atlasOn=0;
if(atlasImg){
  atlasImg.onload=()=>{atlasOn=1};
  atlasImg.src=(typeof window!=='undefined'&&window.GUNATLAS)||'';
  if(atlasImg.complete&&atlasImg.naturalWidth)atlasOn=1;
}

function frameOf(id, name){
  const g=(META.guns&&META.guns[id])||{};
  const rec=g[name]||g.idle; if(!rec)return null;
  const a=(META.atlas&&(META.atlas[id+'_'+name]||META.atlas[id+'_idle'])); if(!a)return null;
  return {ax:a.x,ay:a.y,aw:a.w,ah:a.h, ox:rec.ox||0, oy:rec.oy||0, mx:rec.mx, my:rec.my, pivx:rec.pivx, pivy:rec.pivy};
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

function bakeFlash(){
  const mkc=(s,paint)=>{const c=document.createElement('canvas');c.width=c.height=s;const g=c.getContext('2d');paint(g,s);return c};
  const star=(g,s,col,r,arms)=>{
    g.fillStyle=col;
    const cx=s/2,cy=s/2;
    for(let i=0;i<arms;i++){
      const a=i*(Math.PI*2/arms),x=cx+Math.cos(a)*r,y=cy+Math.sin(a)*r*.72;
      const w=i%2?s*0.06:s*0.1,h=i%2?s*0.22:s*0.34;
      g.fillRect(x-w/2,y-h/2,w,h);g.fillRect(x-h/2,y-w/2,h,w);
    }
  };
  return [
    mkc(96,g=>{star(g,96,'#ffc040',16,8);star(g,96,'#fff7e0',8,8);g.fillStyle='#fff';g.fillRect(42,42,12,12)}),
    mkc(96,g=>{star(g,96,'#ff8a20',22,6);star(g,96,'#ffe9a0',12,6);g.fillStyle='#fff';g.fillRect(40,40,16,16);g.fillStyle='#00f0ff';g.fillRect(44,16,8,12);g.fillRect(44,68,8,12)}),
    mkc(96,g=>{star(g,96,'#ffd080',10,4);g.fillStyle='#fff';for(let i=0;i<10;i++){const a=i*.62,l=16+(i%3)*8;g.fillRect(48+Math.cos(a)*l-2,48+Math.sin(a)*l*.7-2,6,6)}g.fillRect(44,44,8,8)})
  ];
}
const FLASH=(typeof document!=='undefined')?bakeFlash():[];

let swapT=0, swapDir=0, lastW=null;
let gunov=null, gtx=null;

function isPortrait(){
  return typeof isTouch!=='undefined'&&isTouch&&innerWidth<innerHeight*1.1;
}
function containedRect(){
  const r=cv.getBoundingClientRect();
  const scale=Math.min(r.width/Math.max(1,W), r.height/Math.max(1,H));
  const dw=W*scale, dh=H*scale;
  const left=r.left+(r.width-dw)/2;
  let top=r.top+(r.height-dh)/2;
  if(isPortrait()) top=r.top;
  return {left,top,dw,dh};
}
function ensureGunLayer(){
  if(!gunov){
    gunov=document.createElement('canvas');
    gunov.id='gunov';
    gunov.setAttribute('aria-hidden','true');
    gunov.style.cssText='position:fixed;pointer-events:none;z-index:5;image-rendering:auto;display:none;';
    document.body.appendChild(gunov);
    gtx=gunov.getContext('2d');
  }
  const {left,top,dw,dh}=containedRect();
  const dpr=Math.min(2.5, devicePixelRatio||1);
  const pw=Math.max(1,Math.round(dw*dpr)), ph=Math.max(1,Math.round(dh*dpr));
  if(gunov.width!==pw||gunov.height!==ph){gunov.width=pw;gunov.height=ph}
  gunov.style.left=left+'px';
  gunov.style.top=top+'px';
  gunov.style.width=dw+'px';
  gunov.style.height=dh+'px';
  return gtx;
}
function hideGunLayer(){
  if(gunov){
    if(gtx)gtx.clearRect(0,0,gunov.width,gunov.height);
    gunov.style.display='none';
  }
}

const _prevDW=typeof drawWeapon==='function'?drawWeapon:null;
drawWeapon=function(rdt){
  if(typeof TT==='object'&&typeof TT.toaster==='function'){
    const inf=TT.toaster();
    if(inf&&inf.on&&inf.driving&&!inf.cut){hideGunLayer();if(_prevDW)return _prevDW(rdt);return}
  }
  const playing=(typeof state==='undefined'||state==='play')&&!(typeof showMap!=='undefined'&&showMap);
  if(!playing){hideGunLayer();return}

  const w=WEAPONS[P.w];if(!w){hideGunLayer();return}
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
  if(P.w!==lastW){swapT=.22;swapDir=1;lastW=P.w}
  if(swapT>0)swapT=Math.max(0,swapT-rdt);

  // reload / swap dips are transforms on the single idle cutout
  let drop=0, tilt=0;
  if(P.relT>0&&P.relD){
    const u=1-P.relT/P.relD;
    if(u<.28){drop=u/.28;tilt=u/.28*.08}
    else if(u<.7){drop=1;tilt=.08}
    else{drop=1-(u-.7)/.3;tilt=.08-(u-.7)/.3*.08}
  }
  let swapDrop=0;
  if(swapT>0.11)swapDrop=1;
  else if(swapT>0)swapDrop=swapT/0.11;

  const g=ensureGunLayer();
  gunov.style.display='block';
  const OW=gunov.width, OH=gunov.height;
  g.clearRect(0,0,OW,OH);

  const s0=Math.max(OW/SW, OH/SH)*(CLOSE/1.15)*mul;
  const dw=SW*s0, dh=SH*s0;
  const lefty=typeof sets==='function'&&!!sets().left;
  const kpx=OH/200; // scale 0180-style bob (tuned on a 200px-tall view) to overlay pixels
  const gx=(OW-dw)+bobX*kpx;
  const gy=(OH-dh)+bobY*kpx+(P.kick||0)*0.35*s0*0.55 + drop*OH*0.10 + swapDrop*OH*0.46 - sw*OH*0.08 + AIM_DROP*OH;

  const fr=frameOf(id,'idle')||frameOf(id);
  // Pivot at the original sleeve / lower-left of the 1280x720 frame (v0.20.3),
  // not the extended cutout, so adding stock below/right cannot raise the gun.
  const pivx=(fr&&fr.pivx!=null)?fr.pivx:((fr&&fr.ox||0)+Math.min(fr&&fr.aw||SW, SW-(fr&&fr.ox||0))*0.12);
  const pivy=(fr&&fr.pivy!=null)?fr.pivy:Math.min((fr&&fr.oy||0)+(fr&&fr.ah||SH), SH);
  const px=gx+pivx*s0;
  const py=gy+pivy*s0;
  const kickTilt=Math.min(.09,(P.kick||0)*.007)*mul;
  g.save();
  if(lefty){g.translate(OW/2,0);g.scale(-1,1);g.translate(-OW/2,0)}
  g.translate(px,py);
  g.rotate(-0.03-AIM_PITCH-kickTilt-tilt-sw*.34+(Math.sin(now*S.fx)*S.r));
  g.translate(-px,-py);
  g.imageSmoothingEnabled=true;
  if(g.imageSmoothingQuality)g.imageSmoothingQuality='high';
  if(fr&&atlasOn){
    g.drawImage(atlasImg, fr.ax,fr.ay,fr.aw,fr.ah, gx+fr.ox*s0, gy+fr.oy*s0, fr.aw*s0, fr.ah*s0);
  }
  if((P.flash||0)>0&&w.flash&&fr){
    const q=Math.max(0,Math.min(1,P.flash/w.flash.t));
    const mx=gx+fr.mx*s0, my=gy+fr.my*s0;
    const frs=FLASH[((now/30)|0)%FLASH.length];
    const fs=Math.max(28, (w.flash.r||8)*kpx*7)*(0.75+0.25*q);
    if(frs){g.globalAlpha=Math.min(1,.45+q);g.drawImage(frs,mx-fs,my-fs,fs*2,fs*2);g.globalAlpha=1}
    g.fillStyle='#fff7e0';g.fillRect(mx-3,my-3,6,6);
  }
  g.restore();

  // HUD-style feedback stays on the pixel canvas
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
if(typeof RES_HOOKS!=='undefined')RES_HOOKS.push(function(){if(gunov){gunov.width=0;ensureGunLayer()}});
addEventListener('resize',()=>{if(gunov&&gunov.style.display!=='none')ensureGunLayer()});

// keep the portrait canvas fix from v0.19.0 (re-assert in case order changes)
(function(){
  let st=document.getElementById('hud-v0190-portrait');
  if(!st){st=document.createElement('style');st.id='hud-v0190-portrait';document.head.appendChild(st)}
  st.textContent='@media (orientation:portrait){body.touch #c,body.touch.playing #c{inset:unset!important;top:calc(var(--st, 0px) + 56px)!important;left:0!important;right:0!important;bottom:auto!important;width:100vw!important;height:calc(100vw * 0.625)!important;object-fit:contain!important;object-position:50% 0!important}}';
})();

if(typeof TT==='object'){
  TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.wepSmall=wepSmall;TT.wepMul=wepMul;
  TT.gunLayer=()=>gunov;
  TT.gunMode='cutout';
  TT.aimDrop=AIM_DROP;TT.aimPitch=AIM_PITCH;
  TT.resetGunSwap=function(){swapT=0;lastW=P&&P.w};
}
})();
