// v0.17.3 — status bar lives at the top so the SULFUR-style gun sits on the
// bottom edge with nothing covering it. Top chrome (messages, boss bar,
// MAP/PAUSE, mode HUDs) shifts down under the bar. CLOSE stays 1.15.
(function(){
const VER='0.17.3';
const CLOSE=1.15;
// Nudge the default SMALL viewmodel now that the full height is free.
// NORMAL is unchanged. CLOSE is still applied in drawWeapon.
const SMALL_MUL=0.64;

function $(id){return document.getElementById(id)}

const CSS=`
:root{--hudh:64px}
body.playing #hud{
  top:var(--st,0px)!important;bottom:auto!important;left:0!important;right:0!important;
  max-width:none!important;display:flex!important;
  justify-content:space-around;align-items:center;flex-wrap:wrap;gap:8px 12px;
  padding:6px 10px!important;
  background:rgba(0,0,0,.88)!important;
  border:0!important;border-radius:0!important;
  box-shadow:inset 0 -2px 0 #e3b303,inset 0 -4px 0 #00f0ff,0 2px 0 #0a0a0f,0 4px 0 #ff00c8!important;
  font-size:clamp(9px,1.6vw,16px);z-index:5;pointer-events:none;
  text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff!important;
}
body.playing #hud .hx{display:block!important}
body.playing #c{
  inset:unset!important;
  top:var(--hudh,64px)!important;left:0!important;right:0!important;bottom:auto!important;
  width:100vw!important;height:calc(100vh - var(--hudh,64px))!important;
  object-fit:contain!important;object-position:50% 100%!important;
}
body.playing #msg{
  top:calc(var(--hudh) + 8px)!important;
  left:0;right:0;padding:0 72px;z-index:4;
}
body.playing.bossing #msg{top:calc(var(--hudh) + 36px)!important}
body.touch.playing #hud{
  top:var(--st,0px)!important;left:0!important;right:0!important;
  max-width:none!important;
  padding:5px calc(var(--sr,0px) + 118px) 5px calc(var(--sl,0px) + 8px)!important;
  justify-content:flex-start;gap:6px 10px;
  font-size:9px!important;background:rgba(0,0,0,.88)!important;
  border:0!important;border-radius:0!important;
  box-shadow:inset 0 -2px 0 #e3b303,inset 0 -4px 0 #00f0ff,0 2px 0 #0a0a0f,0 4px 0 #ff00c8!important;
}
body.touch.playing #hud #face{width:26px;height:26px;border-width:1px;box-shadow:none}
body.touch.playing #hud b{font-size:.75em}
body.touch.playing #hud .hx{display:block!important}
body.touch.playing #msg{
  top:calc(var(--hudh) + 6px)!important;
  left:8px;right:8px;padding:0 8px!important;font-size:9px;
}
body.touch.playing.bossing #msg{top:calc(var(--hudh) + 34px)!important}
body.touch.playing #bMap,body.touch.playing #bPause{
  top:calc(var(--st,0px) + 4px)!important;z-index:6;
  width:36px!important;height:26px!important;border-radius:6px!important;font-size:7px!important;
}
body.touch.playing #hud{min-height:34px}
body.touch.playing #bPause{right:calc(var(--sr) + 8px)!important}
body.touch.playing #bMap{right:calc(var(--sr) + 48px)!important}
body.touch.playing #rot{top:calc(var(--hudh) + 8px)!important}
@media (orientation:portrait){
  body.touch.playing #c{object-fit:cover!important;object-position:50% 100%!important}
  body.touch.playing #hud{font-size:8px!important;gap:5px 8px;padding-right:calc(var(--sr,0px) + 110px)!important}
  body.touch.playing #msg,body.touch.playing.bossing #msg{top:calc(var(--hudh) + 6px)!important;font-size:8px;padding:0 8px!important}
  body.touch.playing.bossing #msg{top:calc(var(--hudh) + 32px)!important}
}
#dclk{display:none}body.playing.daily #dclk{display:block}
`;

(function inject(){
  let s=$('hud-v0173');
  if(!s){s=document.createElement('style');s.id='hud-v0173';(document.head||document.documentElement).appendChild(s)}
  s.textContent=CSS;
})();

function ensureDailyClock(){
  const hud=$('hud');if(!hud)return null;
  let el=$('dclk');
  if(!el){
    el=document.createElement('div');el.id='dclk';
    el.innerHTML='<b>TIME</b><span>0:00</span>';
    hud.appendChild(el);
  }
  return el;
}
function tickDailyClock(){
  const el=ensureDailyClock();if(!el)return;
  const on=!!(typeof run==='object'&&run&&run.mode==='daily'&&(state==='play'||state==='tut'));
  el.style.display=on?'block':'none';
  if(!on)return;
  const t=run.time||0,m=(t/60)|0,sec=(t|0)%60;
  const sp=el.querySelector('span');if(sp)sp.textContent=m+':'+(sec<10?'0':'')+sec;
}

function syncHud(){
  const hud=$('hud');
  let h=0;
  if(document.body.classList.contains('playing')&&hud){
    const cs=getComputedStyle(hud);
    if(cs.display!=='none'&&cs.visibility!=='hidden'){
      const r=hud.getBoundingClientRect();
      h=Math.ceil(r.height||0);
    }
  }
  if(h<1)h=document.body.classList.contains('touch')?44:64;
  document.documentElement.style.setProperty('--hudh',h+'px');
  tickDailyClock();
  return h;
}

function playBox(){
  const c=$('c');
  if(c&&document.body.classList.contains('playing')){
    const r=c.getBoundingClientRect();
    if(r.width>8&&r.height>8)return {w:r.width,h:r.height};
  }
  return {w:innerWidth,h:innerHeight};
}

if(typeof fitRes==='function'){
  const _fit=fitRes;
  fitRes=function(){
    syncHud();
    const box=playBox();
    const desk=!(typeof isTouch!=='undefined'&&isTouch)&&!(window.TT&&TT.lowRes);
    const h=resHi()?(desk?UHI_H:HI_H):BASE_H,a=box.w/Math.max(1,box.h);
    return setRes(a>=1.6?Math.round(h*a):(h===UHI_H?576:h===HI_H?480:320),h);
  };
}

if(typeof show==='function'){
  const _show=show;
  show=function(id){
    _show.apply(this,arguments);
    requestAnimationFrame(()=>{syncHud();if(typeof fitRes==='function')fitRes()});
  };
}

addEventListener('resize',()=>{syncHud();if(typeof fitRes==='function')fitRes()},{passive:true});
if(typeof ResizeObserver==='function'){
  const hud=$('hud');
  if(hud)new ResizeObserver(()=>{syncHud();if(typeof fitRes==='function')fitRes()}).observe(hud);
}

// Keep canvas-top chrome just under the (now inset) top of the view,
// and lift key/combo labels off the gun at the bottom.
if(typeof render==='function'){
  const _ren=render;
  render=function(t,rdt){
    _ren(t,rdt);
    if(state!=='play')return;
    tickDailyClock();
    // 88-dungeon draws keys/combo at the bottom; reprint at the top so they
    // don't sit on the viewmodel. Softly cover the old glyphs first.
    if((P&&P.keys||0)>0 || ((P&&P.combo||0)>0&&(P.comboT||0)>0)){
      ctx.fillStyle='rgba(0,0,0,.65)';
      if((P.keys||0)>0)ctx.fillRect(0,H-16,70,16);
      if((P.combo||0)>0&&(P.comboT||0)>0)ctx.fillRect(W/2-40,H-24,80,16);
      if((P.keys||0)>0){
        ctx.fillStyle='#FFD400';ctx.font='7px monospace';ctx.textAlign='left';
        ctx.fillText('🔑 '+(P.keys||0),4,12);
      }
      if((P.combo||0)>0&&(P.comboT||0)>0){
        ctx.fillStyle='#FFD400';ctx.font='8px monospace';ctx.textAlign='center';
        ctx.fillText('COMBO '+(P.combo+1),W/2,12);ctx.textAlign='left';
      }
    }
  };
}

// Reload label in the 0.17.2 viewmodel sits on the bottom edge; nudge it up
// under the crosshair so it isn't on the gun.
if(typeof drawWeapon==='function'){
  const _dw=drawWeapon;
  drawWeapon=function(rdt){
    _dw(rdt);
    if(P&&P.relT>0){
      ctx.fillStyle='rgba(0,0,0,.0)'; // already drawn at H-8; reprint higher
      ctx.fillStyle='#e3b303';ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';
      ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-28);ctx.textAlign='left';
    }
  };
}

function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?SMALL_MUL:1}

if(typeof TT==='object'){
  TT.hudVer=VER;TT.liveVer=VER;TT.gunVer=VER;TT.wepClose=CLOSE;TT.wepSmall=wepSmall;TT.wepMul=wepMul;
  TT.syncHud=syncHud;
}

ensureDailyClock();
syncHud();
})();
