// v0.20.4 — keep the 3.5% / 3° muzzle-down aim, but keep every gun's stock on screen.
// Size stays the same unless a pose would not fit; then a minimal scale is applied.
// CLOSE=1.15. No center reticle. Bob and fire recoil are clamped to the overlay.
(function(){
  const VER='0.20.4';
  const CLOSE=1.15;
  if(typeof TT==='object'){
    TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.xh=false;
    if(TT.exitVer)TT.exitVer=VER;
  }
})();
