// v0.20.3 — viewmodels sit 3.5% lower and tip 3° muzzle-down toward screen center.
// Size, lower-right entry, gloves, bob, fire anims, and CLOSE=1.15 are unchanged.
// No center reticle.
(function(){
  const VER='0.20.3';
  const CLOSE=1.15;
  if(typeof TT==='object'){
    TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.xh=false;
    if(TT.exitVer)TT.exitVer=VER;
  }
})();
