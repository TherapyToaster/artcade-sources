// v0.19.0 — viewmodels redrawn to Coty's approved mockups (A+B rifles, C gadgets).
// CLOSE stays 1.15. F still fires. No camera recoil / shake.
(function(){
  const VER='0.19.0';
  const CLOSE=1.15;
  if(typeof TT==='object'){
    TT.gunVer=VER; TT.liveVer=VER; TT.wepClose=CLOSE;
  }
  const st=document.createElement('style');
  st.id='hud-v0190-portrait';
  st.textContent='@media (orientation:portrait){body.touch #c,body.touch.playing #c{inset:unset!important;top:calc(var(--st, 0px) + 56px)!important;left:0!important;right:0!important;bottom:auto!important;width:100vw!important;height:calc(100vw * 0.625)!important;object-fit:contain!important;object-position:50% 0!important}}';
  document.head.appendChild(st);
})();
