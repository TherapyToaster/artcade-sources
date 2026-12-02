// v0.21.5 — polish pass. No new features. HUD stays at the top, CLOSE=1.15,
// F fires, no crosshair, v0.20.5 gun pose, v0.20.6 touch layout.
// Fixes: title type covered by the attract world / logo hero, tutorial
// stacking on boss intros, cramped portrait HUD wrap, Toasty hoodie "NOE".
(function(){
  const VER='0.21.5';
  const CLOSE=1.15;
  function $(id){return document.getElementById(id)}
  function stampVer(){
    if(typeof TT!=='object')return;
    try{
      Object.defineProperty(TT,'ver',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
      Object.defineProperty(TT,'liveVer',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
    }catch(e){ TT.ver=VER; TT.liveVer=VER; }
    TT.wepClose=CLOSE; TT.xh=false; TT.polishVer=VER;
  }
  stampVer();

  const CSS=`
/* Readable title type over the attract flythrough */
#title{z-index:3!important}
#tfx{z-index:1!important}

body.attract #title h1.tth{
  background:radial-gradient(ellipse at 50% 50%,rgba(0,0,0,.82) 0,rgba(0,0,0,.62) 42%,rgba(0,0,0,.28) 68%,transparent 82%)!important;
}
#tstart,#greet,#tcap,#quip{
  position:relative;z-index:2;
}
#tstart{
  display:inline-block;
  padding:5px 14px;
  background:rgba(0,0,0,.92);
  box-shadow:0 0 0 1px #e3b30355, 0 0 16px #000;
  letter-spacing:4px;
}
#title{align-items:center}
#title #tstart{margin-left:auto;margin-right:auto}
.ov h1.tth small{
  position:relative;z-index:2;
  display:inline-block;
  padding:4px 10px;
  background:rgba(0,0,0,.9);
  max-width:94vw;
  box-sizing:border-box;
}

/* Portrait touch: keep HUD at the top, drop the weapon label (the swap button already shows it) so stats don't wrap under the face */
@media (orientation:portrait){
  body.touch.playing #hud > div:has(#wn){display:none!important}
  body.touch.playing #hud{align-items:center;flex-wrap:wrap;row-gap:2px}
}

/* Keep tutorial under other overlays if a fight intro or pause opens, and give the card a solid back */
#ttut{z-index:8}
#bcard,#pause,.ov#pause,.ov#set,.ov#gal{z-index:9}
`;

  (function inject(){
    let s=$('hud-v0215-polish');
    if(!s){s=document.createElement('style');s.id='hud-v0215-polish';(document.head||document.documentElement).appendChild(s)}
    s.textContent=CSS;
  })();

  function tutOpen(){
    const el=$('ttut');
    return (typeof tutOn!=='undefined'&&tutOn)||(el&&el.classList.contains('on'))||(typeof state!=='undefined'&&state==='tut');
  }
  function dismissTut(){
    if(!tutOpen())return;
    const el=$('ttut');
    if(typeof tutOn!=='undefined')tutOn=false;
    if(typeof save==='function'){
      try{save('skullz_tut6',1);save('skullz_tut0206',1)}catch(e){}
    }else{
      try{localStorage.setItem('skullz_tut6','1');localStorage.setItem('skullz_tut0206','1')}catch(e){}
    }
    if(el)el.className='';
    if(typeof state!=='undefined'&&state==='tut')state='play';
    if(typeof TOUCH==='object'&&TOUCH.reset)TOUCH.reset();
  }

  addEventListener('keydown',function(e){
    if(!tutOpen())return;
    const k=e.key;
    if(k==='Enter'||k===' '||k==='Escape'||k==='Esc'){
      e.preventDefault();
      dismissTut();
    }
  },true);

  function hook(fnName, obj){
    const host=obj||(typeof window!=='undefined'?window:null);
    if(!host||typeof host[fnName]!=='function'||host[fnName]._v0215)return;
    const _f=host[fnName];
    host[fnName]=function(){
      dismissTut();
      return _f.apply(this,arguments);
    };
    host[fnName]._v0215=1;
  }
  hook('pauseGame');
  hook('galOpen');
  if(typeof TT==='object'){
    hook('warp',TT);
    hook('fight',TT);
    hook('pauseGame',TT);
  }
  // Boss intro cards should also hide the how-to card
  const bcard=$('bcard');
  if(bcard&&typeof MutationObserver==='function'){
    new MutationObserver(function(){
      const vis=getComputedStyle(bcard).display!=='none'&&bcard.className.indexOf('on')>=0||getComputedStyle(bcard).display==='flex'||getComputedStyle(bcard).display==='block';
      if(vis)dismissTut();
    }).observe(bcard,{attributes:true,attributeFilter:['class','style']});
  }

  stampVer();
})();
