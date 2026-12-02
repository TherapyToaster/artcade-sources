// v0.24.5 — reveal the title menu only when the game is truly ready (see the boot gate in shell.html):
// the atlas callback has run (title built, CONTINUE inserted), then the page has painted a few smooth frames in a row
// (no more boot long tasks). Taps stamped before this moment are dropped by the gate.
(function(){
  const t0=performance.now();let good=0,last=0,readyT=0;
  function ready(){try{const l=document.getElementById('load');return typeof state!=='undefined'&&/PRESS/.test(l&&l.textContent||'')}catch(e){return false}}
  function done(why){try{window.SKZ_REVEAL&&window.SKZ_REVEAL(why)}catch(e){}if(typeof TT==='object')TT.boot=window.SKZ_BOOT}
  function tick(){const n=performance.now(),gap=last?n-last:999;last=n;
    if(!document.documentElement.classList.contains('boot'))return;
    if(ready()&&window.SKZ_EARLY&&window.SKZ_EARLY.intent){done('intent');return} /* v0.24.6: a remembered early tap is waiting: go now */
    if(ready()){if(!readyT)readyT=n;if(gap<120)good++;else good=0;
      if((good>=3&&n-readyT>250)||n-readyT>12000){done(good>=3?'smooth':'cap');return}}
    if(n-t0>40000){done('timeout');return}
    requestAnimationFrame(tick)}
  requestAnimationFrame(tick);
  // rAF never runs in a hidden tab / offscreen frame: a slow timer finishes the job there
  const iv=setInterval(()=>{if(!document.documentElement.classList.contains('boot')){clearInterval(iv);return}
    if(document.hidden&&ready()){done('hidden');clearInterval(iv)}},1000);
})();
