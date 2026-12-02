// v0.18.1 — detail / framing / style pass on the v0.18.0 viewmodels.
// Art is smaller (30-35% width, ~40% height, 3/4 hold). CLOSE stays 1.15.
// F still fires. No camera recoil / shake. No gore. Original designs.
(function(){
const VER='0.18.1';
const CLOSE=1.15;

// touch: lift SWAP / PARRY / RELOAD clearly above the gun; AIM rest is in 74-v061 aimHome
(function liftTouch(){
  if(typeof document==='undefined')return;
  const old=document.getElementById('hud-v0180-touch');
  if(old)old.remove();
  const st=document.createElement('style');
  st.id='hud-v0181-touch';
  st.textContent=`
  body.touch.playing #bWpn{bottom:calc(var(--sb) + 58vh);z-index:7}
  body.touch.playing #bParry{bottom:calc(var(--sb) + 58vh + 72px*var(--bs,1));z-index:7}
  body.touch.playing #bReload{bottom:calc(var(--sb) + 58vh + 72px*var(--bs,1));z-index:7}
  @media (orientation:portrait){
    body.touch.playing #bWpn{bottom:calc(var(--sb) + 42vh)}
    body.touch.playing #bParry{bottom:calc(var(--sb) + 42vh + 72px*var(--bs,1))}
    body.touch.playing #bReload{bottom:calc(var(--sb) + 42vh + 72px*var(--bs,1))}
  }`;
  document.head.appendChild(st);
})();

if(typeof TT==='object'){
  TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;
  TT.hudVer=TT.hudVer||VER;
}
})();
