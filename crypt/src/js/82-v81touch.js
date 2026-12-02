for(const n of[document.documentElement,document.body]){try{n.style.webkitTouchCallout="none";n.style.webkitUserSelect="none";n.style.userSelect="none"}catch(e){}}
// ---- v0.8.1 how-to overlay + first-run on touch, reachable from pause/settings ----
function showHowTo(){const el=$('howTo');if(!el)return;el.classList.add('show');GS.howTo=1}
function hideHowTo(){const el=$('howTo');if(!el)return;el.classList.remove('show');GS.howTo=0;if(SAVE&&SAVE.set){SAVE.set.howToSeen=1;save()}}
function maybeShowHowTo(){if((navigator.webdriver&&!window.FORCE_HOWTO)||(window.BOT&&BOT.on))return;if(!IS_TOUCH||(SAVE.set&&SAVE.set.howToSeen)||GS.howTo)return;showHowTo()}
function bindHowTo(){const go=$('bHowGo'),hp=$('bHowPause'),hs=$('bHowSet'),el=$('howTo');
 const dismiss=e=>{if(e){e.stopPropagation();if(e.cancelable)e.preventDefault()}hideHowTo()};
 if(go){go.addEventListener('click',dismiss);go.addEventListener('touchend',dismiss,{passive:false})}
 if(el){el.addEventListener('click',e=>{if(e.target===el||e.target===el.querySelector('h2')||e.target.tagName=='P')dismiss(e)});
  el.addEventListener('touchend',e=>{if(e.target===el||(e.target&&e.target.closest&&e.target.closest('#howTo')&&!e.target.closest('#bHowGo'))){/* allow tap anywhere on the card */dismiss(e)}},{passive:false})}
 if(hp)hp.onclick=e=>{e.stopPropagation();if(GS.mode=='pause'){PREV_MODE=PREV_MODE||'play';setMode(PREV_MODE)}showHowTo()};
 if(hs)hs.onclick=e=>{e.stopPropagation();showHowTo()}}
bindHowTo();
{const _go=openSelect;openSelect=function(){const r=_go.apply(this,arguments);return r}}
{const _eh=enterHub;enterHub=function(){const r=_eh.apply(this,arguments);maybeShowHowTo();return r}}
// show after a run actually starts from the select screen (bGo)
{const sel=$('bGo');if(sel){const prev=sel.onclick;sel.addEventListener('click',()=>setTimeout(maybeShowHowTo,80))}}

function armTouchClicks(root){const els=(root||document).querySelectorAll('button,.card');
 for(const el of els){if(el.dataset.touchArm||el.classList.contains('tb')||(el.closest&&el.closest('#tc')))continue;
  el.dataset.touchArm='1';
  el.addEventListener('touchend',e=>{if(document.body.classList.contains('playing')&&!el.closest('.ov')&&!el.closest('#howTo'))return;
   if(e.cancelable)e.preventDefault();el.click()},{passive:false})}}
armTouchClicks();
{const _sm=setMode;setMode=function(m){const r=_sm.apply(this,arguments);setTimeout(()=>armTouchClicks(),0);return r}}
