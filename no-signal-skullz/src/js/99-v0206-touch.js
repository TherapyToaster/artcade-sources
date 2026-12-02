// v0.20.6 — mobile / touch control pass.
// Tested on 375x667 and 390x844, portrait and landscape, plus desktop 1280x720.
// CLOSE stays 1.15. No camera recoil/shake, no center reticle, HUD stays at the top,
// v0.20.5 gun pose is unchanged. F still fires. Pointer lock is desktop-only.
(function(){
  const VER='0.20.6';
  const CLOSE=1.15;
  const TUT_KEY='skullz_tut0206';

  function $(id){return document.getElementById(id)}

  const CSS=`
html,body,canvas,#tc,#tc *,#ttut,#rot,#c{
  -webkit-touch-callout:none!important;
  -webkit-user-select:none!important;
  user-select:none!important;
}
#joy,#ajoy,#ttut,#rot{touch-action:none}
/* gunov is z-index 5; keep the sticks visible over the viewmodel in landscape */
body.touch.playing #joy,body.touch.playing #ajoy{z-index:6!important}
#alock,#alock.on,#alock.fire{display:none!important}
/* undo the v0.18.1 mid-screen lift that put AIM / SWAP / RELOAD / PARRY out of thumb reach and under the HUD */
body.touch.playing #bWpn{
  right:calc(var(--sr) + 12px)!important;
  left:auto!important;
  bottom:calc(var(--sb) + 14px)!important;
  top:auto!important;
  width:calc(88px*var(--bs,1))!important;
  height:calc(64px*var(--bs,1))!important;
  min-width:44px!important;min-height:44px!important;
  z-index:7;
}
body.touch.playing #bReload,body.touch.playing #bParry{
  min-width:44px!important;min-height:44px!important;
  width:48px!important;height:48px!important;
  font-size:8px!important;
  top:auto!important;z-index:7;
}
body.touch.playing #bReload{
  right:calc(var(--sr) + 12px + 88px*var(--bs,1) + 8px)!important;
  left:auto!important;
  bottom:calc(var(--sb) + 22px)!important;
}
body.touch.playing #bParry{
  right:calc(var(--sr) + 12px)!important;
  left:auto!important;
  bottom:calc(var(--sb) + 14px + 64px*var(--bs,1) + 8px)!important;
}
body.touch.playing #bUse{
  right:calc(var(--sr) + 12px + 88px*var(--bs,1) + 8px)!important;
  left:auto!important;
  bottom:calc(var(--sb) + 22px + 56px)!important;
  width:52px!important;height:52px!important;
  min-width:44px!important;min-height:44px!important;
}
body.lefty.touch.playing #bWpn,body.lefty.touch.playing #bParry{
  right:auto!important;left:calc(var(--sl) + 12px)!important;
}
body.lefty.touch.playing #bReload,body.lefty.touch.playing #bUse{
  right:auto!important;left:calc(var(--sl) + 12px + 88px*var(--bs,1) + 8px)!important;
}
body.touch.playing #bMap,body.touch.playing #bPause{
  width:44px!important;height:44px!important;
  min-width:44px!important;min-height:44px!important;
  top:calc(var(--st,0px) + 2px)!important;
  border-radius:10px!important;font-size:8px!important;
  z-index:8;
}
body.touch.playing #hud{
  padding-right:calc(var(--sr,0px) + 108px)!important;
  min-height:44px;
}
/* portrait: give the 3D view the space above a bottom control dock so the game is actually playable */
@media (orientation:portrait){
  body.touch.playing #c,body.touch #c{
    inset:unset!important;
    top:var(--hudh,56px)!important;left:0!important;right:0!important;bottom:auto!important;
    width:100vw!important;
    height:calc(100vw * 0.625)!important;
    object-fit:contain!important;object-position:50% 0!important;
  }
  /* stack SWAP / RELOAD / PARRY above the bottom sticks so they don't sit on FIRE */
  body.touch.playing #bWpn{
    bottom:calc(var(--sb) + 14px + 124px*var(--bs,1) + 28px)!important;
  }
  body.touch.playing #bReload{
    bottom:calc(var(--sb) + 14px + 124px*var(--bs,1) + 28px)!important;
  }
  body.touch.playing #bParry{
    bottom:calc(var(--sb) + 14px + 124px*var(--bs,1) + 28px + 64px*var(--bs,1) + 8px)!important;
  }
  body.touch.playing #bUse{
    bottom:calc(var(--sb) + 14px + 124px*var(--bs,1) + 28px + 64px*var(--bs,1) + 8px)!important;
  }
}
#rot{top:calc(var(--hudh,56px) + 10px)!important;white-space:normal;max-width:min(420px,92vw);text-align:center;line-height:1.5;padding:10px 14px}
#ttut{touch-action:none;-webkit-touch-callout:none;background:rgba(0,0,0,.78)!important}
#ttut p,#ttut .tutcard p,#ttut .tutcard .tap{
  position:static!important;left:auto!important;right:auto!important;bottom:auto!important;
  margin:14px 0 0;color:#FFD400;animation:blink 1.1s steps(2) infinite;text-align:center;
}
#ttut .tutcard{
  position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);
  width:min(420px,92vw);max-height:min(90vh,640px);overflow:auto;
  background:rgba(8,8,14,.94);border:3px solid #FFD400;border-radius:16px;
  padding:16px 16px 12px;text-align:center;color:#fff;
  font:10px 'Press Start 2P',monospace;line-height:1.7;
  box-shadow:6px 6px 0 #ff00c8,-3px -3px 0 #00f0ff;
}
#ttut .tutcard h2{margin:0 0 12px;color:#FFD400;font:14px 'Press Start 2P',monospace;letter-spacing:1px}
#ttut .tutcard ul{list-style:none;margin:0;padding:0;text-align:left}
#ttut .tutcard li{margin:0 0 10px;padding-left:0;color:#fff}
#ttut .tutcard li b{color:#FFD400}
#ttut .tutcard li small{display:block;color:#00f0ff;font-size:8px;margin-top:3px}
#ttut .tutcard .tap{margin:14px 0 0;color:#FFD400;animation:blink 1.1s steps(2) infinite;text-align:center}
@media (orientation:portrait){
  #ttut .tutcard{width:min(360px,94vw);font-size:9px;padding:14px 12px 10px}
  #ttut .tutcard h2{font-size:12px}
}
`;

  (function inject(){
    let s=$('hud-v0206-touch');
    if(!s){s=document.createElement('style');s.id='hud-v0206-touch';(document.head||document.documentElement).appendChild(s)}
    s.textContent=CSS;
    // remove the mid-screen lift stylesheet so our bottom-anchor rules win on specificity ties
    const old=$('hud-v0181-touch');if(old)old.remove();
  })();

  function tutText(){
    const el=$('ttut');if(!el)return;
    el.innerHTML='<div class="tutcard"><h2>HOW TO PLAY</h2><ul>'
      +'<li><b>LEFT STICK</b> — MOVE</li>'
      +'<li><b>RIGHT STICK</b> — AIM<small>DRAG UP / DOWN TO LOOK UP AND DOWN</small></li>'
      +'<li><b>TAP OR HOLD FIRE</b> — SHOOT<small>THE KNOB IN THE AIM STICK</small></li>'
      +'<li><b>SWAP WEAPON</b> — CHANGE GUNS<small>HOLD IT FOR THE WHEEL</small></li>'
      +'<li>WALK INTO DOORS TO OPEN THEM</li>'
      +'<li><b>MAP</b> AND <b>PAUSE</b> ARE AT THE TOP</li>'
      +'</ul><div class="tap">TAP ANYWHERE TO PLAY</div></div>';
  }

  function dismissTut(){
    const el=$('ttut');
    const open=(typeof tutOn!=='undefined'&&tutOn)||(el&&el.classList.contains('on'))||(typeof state!=='undefined'&&state==='tut');
    if(!open)return;
    if(typeof tutOn!=='undefined')tutOn=false;
    if(typeof save==='function'){save('skullz_tut6',1);save(TUT_KEY,1)}
    else{try{localStorage.setItem(TUT_KEY,'1');localStorage.setItem('skullz_tut6','1')}catch(e){}}
    if(el)el.className='';
    if(typeof state!=='undefined'&&(state==='tut'||state==='play'))state='play';
    if(typeof TOUCH==='object'&&TOUCH.reset)TOUCH.reset();
    if(typeof rotHint==='function')rotHint();
  }

  // Drop the v0.6.1 #ttut listeners so they cannot clear tutOn and hide the card
  // before this dismiss path can save skullz_tut0206 and call rotHint().
  let tt=$('ttut');
  if(tt&&tt.parentNode){
    const neu=tt.cloneNode(true);
    tt.parentNode.replaceChild(neu,tt);
    tt=neu;
  }
  if(tt){
    tt.addEventListener('touchstart',e=>{e.preventDefault();dismissTut()},{passive:false});
    tt.addEventListener('click',e=>{e.preventDefault();dismissTut()});
  }

  if(typeof start==='function'){
    const _s=start;
    start=function(mode){
      const first=isTouch&&!(typeof load==='function'?load(TUT_KEY,0):0);
      _s(mode);
      if(first){
        tutText();
        if(typeof tutOn!=='undefined')tutOn=true;
        state='tut';
        if(tt)tt.className='on';
        const rot=$('rot');if(rot)rot.className='';
        if(typeof TOUCH==='object'&&TOUCH.reset)TOUCH.reset();
      }
    };
  }

  if(typeof TT==='object'){
    TT.gunVer=VER;
    TT.liveVer=VER;
    TT.wepClose=CLOSE;
    TT.xh=false;
    TT.touchVer=VER;
    if(TT.exitVer)TT.exitVer=VER;
  }
})();
