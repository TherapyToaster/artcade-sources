// v0.24.6 — phone boot: drain the queued sprite/boss bakes (SKZ_LAZY, 00-core.js) after the menu is revealed, one bake per task.
// Two phases: the art a normal first floor needs (walls, enemy art + the v0.21 enemy atlas, pickups) comes first; the boss bakes
// (styleBosses, bosses151) are "late": they run between floors (upgrade screen / shop), when a boss floor is about to be built
// (the boss atlas asks for them), or after the title has sat idle for a few seconds. They never run during play.
// A title action that needs art not built yet waits behind a short LOADING overlay: a normal mode needs the first phase only;
// CYBERTOASTER, WHITE STATIC, CONTINUE, GALLERY and BESTIARY need everything. The attract flythrough waits for the final art.
// Desktop / ?eager=1: nothing here runs.
(function(){
  if(!SKZ_LAZY.on)return;
  const SAFE=new Set(['lsnd','lmus','lsh','lsg','l3d','lw','lp','lmore','lset','lcred']);
  const FULL=b=>{const m=b.getAttribute('data-start');return m==='toaster'||m==='static'||b.id==='tcontinue'||b.id==='lgal'||b.id==='lbest'||b.id==='tcontinue0'};
  if(typeof ATTRACT==='object'&&ATTRACT&&typeof ATTRACT.begin==='function'){
    const _b=ATTRACT.begin;
    ATTRACT.begin=function(){if(!SKZ_LAZY.done()){if(!ATTRACT._lazyW){ATTRACT._lazyW=1;SKZ_LAZY.whenDone(()=>{ATTRACT._lazyW=0;try{if(state==='title')ATTRACT.begin()}catch(e){}})}return}return _b.apply(this,arguments)};
  }
  let busy=false,held=null,heldFull=false,ov=null,urgent=false,lastIn=performance.now();
  ['pointerdown','keydown','touchstart'].forEach(t=>addEventListener(t,()=>{lastIn=performance.now()},{capture:true,passive:true}));
  function overlay(on){
    if(!ov){ov=document.createElement('div');ov.id='lazymsg';ov.setAttribute('aria-live','polite');
      ov.style.cssText="position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;flex-direction:column;background:rgba(5,4,10,.82);color:#FFD400;font:12px/1.8 'Press Start 2P',monospace;letter-spacing:2px;text-align:center;pointer-events:none";
      ov.innerHTML='<div>LOADING ART…</div><span class="bar" style="display:block;width:min(260px,70vw);height:8px;margin:10px auto;border:2px solid #FFD400;overflow:hidden;position:relative"><i style="position:absolute;left:0;top:0;bottom:0;width:0;background:#ff00c8"></i></span>';
      document.body.appendChild(ov)}
    ov.style.display=on?'flex':'none';
  }
  function paint(){if(ov){const i=ov.querySelector('i');if(i)i.style.width=Math.round(SKZ_LAZY.progress()*100)+'%'}}
  const st=()=>{try{return state}catch(e){return ''}};
  // may a late (boss) bake run right now?
  function lateOK(){if(urgent||(held&&heldFull))return true;const s=st();
    if(s==='up'||s==='shop'||s==='freed'||s==='dead'||s==='victory')return true;
    if(s==='title'&&!held&&performance.now()-lastIn>6000&&!document.documentElement.classList.contains('boot'))return true;return false}
  function pump(){busy=false;
    if(SKZ_LAZY.done()){urgent=false;finish();return}
    if(SKZ_LAZY.ready()&&!lateOK()){if(held&&!heldFull)finish();setTimeout(kick,1000);return}
    busy=true;SKZ_LAZY.step();paint();
    if(held&&(heldFull?SKZ_LAZY.done():SKZ_LAZY.ready())){busy=false;finish();setTimeout(kick,1000);return}
    setTimeout(pump,held||urgent?0:30);
  }
  function finish(){overlay(false);if(typeof TT==='object')TT.lazy=SKZ_LAZY.info();if(SKZ_LAZY.done())urgent=false;
    const b=held;held=null;heldFull=false;if(b)go(b,0)}
  // the enemy atlas is applied by a whenReady callback (a 0 ms timer): start the held action only once it is in
  function go(b,n){const ok=!SKZ_LAZY.atlasOK()||(typeof TT==='object'&&TT.enemyAtlas);if(!ok&&n<100){setTimeout(()=>go(b,n+1),20);return}try{if(window.SKZ_CLICK)window.SKZ_CLICK(b);else b.click()}catch(e){}}
  function kick(){if(busy||SKZ_LAZY.done())return;busy=true;setTimeout(pump,30)}
  // boss art is about to be needed (boss atlas request, see 99-v0211): finish everything now
  window.SKZ_LAZY_KICK=function(){if(SKZ_LAZY.done())return;urgent=true;kick()};
  const _rev=window.SKZ_REVEAL;
  window.SKZ_REVEAL=function(){const r=_rev&&_rev.apply(this,arguments);setTimeout(kick,window.SKZ_EARLY&&window.SKZ_EARLY.intent?0:250);return r};
  if(!document.documentElement.classList.contains('boot'))setTimeout(kick,250);
  setTimeout(kick,20000);
  document.addEventListener('click',e=>{
    if(SKZ_LAZY.done())return;
    const b=e.target&&e.target.closest&&e.target.closest('button,[role=button]');if(!b)return;
    const T=document.getElementById('title');if(!T||!T.contains(b))return;
    if(SAFE.has(b.id)||b.disabled)return;
    const full=FULL(b);if(!full&&SKZ_LAZY.ready())return;
    e.preventDefault();e.stopImmediatePropagation();
    held=b;heldFull=full;overlay(true);paint();kick();
  },true);
  if(typeof TT==='object')Object.defineProperty(TT,'lazyInfo',{get:()=>SKZ_LAZY.info()});
})();
