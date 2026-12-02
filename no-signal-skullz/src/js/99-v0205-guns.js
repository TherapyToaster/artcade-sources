// v0.20.5 — same 3.5% / 3° muzzle-down aim as v0.20.3 (no up-shift clamp).
// Cutouts are extended so a lifted stock edge cannot show as a hard mid-screen chop.
// CLOSE=1.15. No center reticle. Size unchanged.
(function(){
  const VER='0.20.5';
  const CLOSE=1.15;
  if(typeof TT==='object'){
    TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.xh=false;
    if(TT.exitVer)TT.exitVer=VER;
  }
})();
