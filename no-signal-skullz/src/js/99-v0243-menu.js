// v0.24.3 — clean title menu (SGS-14 follow-up, Coty: "I dont need all the credits… its cluddered").
// Title = logo · START/CONTINUE · compact mode grid · compact options row. Every credit (ACID Cult wall tiles, guest 1/1s,
// GIF / collection / artist list) plus the lore + run-progress blurbs move, as live DOM nodes (ids kept, so their updaters
// still work), into one scrollable CREDITS screen with BACK. Phone taps: a short, still touch on a title button fires on
// touchend (compat click suppressed → never double-fires), so a tiny finger wobble on the scrollable title no longer eats it.
(function(){
  'use strict';
  const CSS=`
#title .modes{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;width:min(620px,94vw);margin:6px auto 4px}
#title .modes>.btn{margin:0!important;min-height:50px;overflow:hidden;padding:8px 6px!important;font-size:clamp(9px,2.2vw,12px)!important;line-height:1.3}
#title .modes>.btn small{display:block;font-size:clamp(6px,1.4vw,8px)!important;opacity:.85;margin-top:3px}
#title .modes>[data-start=standard],#title .modes>#tcontinue{grid-column:1/-1;min-height:54px;font-size:clamp(12px,3.4vw,18px)!important}
#title .lo{display:grid!important;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;width:min(620px,94vw);margin:6px auto 10px}
#title .lo>button{min-height:44px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;padding:6px 10px!important;font-size:clamp(7px,1.9vw,10px)!important;margin:0!important}
#title #tstart,#title #greet,#title #tcap,#title #tsil,#title .drip,#title #quip{display:none!important}
#title h1.tth{margin-bottom:4px!important}
#title .lo>.more{display:none!important}#title .lo.open>.more{display:block!important}
#title .lo>#lmore{opacity:.85}
#title #load{display:none!important}
#cred{z-index:6;justify-content:flex-start!important;padding:max(10px,env(safe-area-inset-top)) 0 24px;touch-action:pan-y;-webkit-overflow-scrolling:touch;overscroll-behavior:contain}
#cred h2{color:#FFD400;font-size:clamp(12px,3vw,18px);margin:10px 0 8px;letter-spacing:3px;text-shadow:2px 0 #ff00c8,-2px 0 #00f0ff}
#cred h3{color:#00f0ff;font-size:clamp(8px,2vw,11px);margin:16px 0 4px;letter-spacing:2px}
#cred .cbox{width:min(720px,92vw);margin:0 auto;font-size:clamp(7px,1.8vw,10px);line-height:1.7;color:#e8f7ff}
#cred .cbox p,#cred .cbox div,#cred .cbox details{max-width:none!important;margin:6px auto!important;font-size:inherit!important;line-height:1.7!important}
#cred #credback{margin:16px auto 8px;min-width:160px;min-height:48px;position:sticky;bottom:10px}
#cred #credtop{min-height:40px;margin:0 auto 6px}
`;
  const st=document.createElement('style');st.id='v0243css';st.textContent=CSS;document.head.appendChild(st);
  const T=document.getElementById('title');if(!T)return;
  // credits screen
  const C=document.createElement('div');C.className='ov';C.id='cred';C.setAttribute('role','dialog');C.setAttribute('aria-label','Credits');
  C.innerHTML='<button class="btn" id="credtop">◀ BACK</button><h2>CREDITS</h2><div class="cbox"><h3>ART & WALLS</h3><div id="credart"></div><h3>ABOUT</h3><div id="credabout"></div><h3>YOUR RUNS</h3><div id="credruns"></div><p style="opacity:.7">parody fan game · all art credited to its owners</p></div><button class="btn" id="credback">◀ BACK</button>';
  document.body.appendChild(C);
  const ART=C.querySelector('#credart'),ABOUT=C.querySelector('#credabout'),RUNS=C.querySelector('#credruns');
  const isLore=e=>e.tagName==='P'&&!e.id&&!e.className&&/GLITCH CORRUPTED|be a nice human/i.test(e.textContent||'');
  function sweep(){
    for(const e of [...T.children]){
      if(e.id==='acidcred'||e.id==='gifcred'||(e.id&&/cred/i.test(e.id)&&e.id!=='credits'))ART.appendChild(e);
      else if(isLore(e))ABOUT.appendChild(e);
      else if(e.id==='dboard'||e.id==='tcrew'||e.id==='tstats'||e.id==='cotys'||e.tagName==='DETAILS')RUNS.appendChild(e);
    }
  }
  sweep();try{new MutationObserver(sweep).observe(T,{childList:true})}catch(e){}
  let from='title';
  function openCred(){from=(typeof state!=='undefined'&&state==='pause')?'pause':'title';try{if(typeof ATTRACT!=='undefined'&&ATTRACT.end)ATTRACT.end()}catch(e){}state='credits';show('cred');C.scrollTop=0}
  function closeCred(){if(from==='pause'){state='pause';show('pause')}else{state='title';try{titleUI()}catch(e){}show('title');try{ATTRACT.begin()}catch(e){}}}
  C.querySelector('#credback').addEventListener('click',closeCred);C.querySelector('#credtop').addEventListener('click',closeCred);
  const lo=T.querySelector('.lo');
  if(lo&&!document.getElementById('lcred')){const b=document.createElement('button');b.id='lcred';b.textContent='★ CREDITS';b.addEventListener('click',openCred);lo.appendChild(b)}
  if(lo&&!document.getElementById('lmore')){const ids=['lset','lgal','lbest','lsnd','lcred'];for(const id of ids){const e=document.getElementById(id);if(e)lo.appendChild(e)}
    const m=document.createElement('button');m.id='lmore';const lab=()=>{m.textContent=lo.classList.contains('open')?'▴ LESS':'▾ MORE OPTIONS'};
    const tag=()=>{for(const e of lo.children)if(!ids.includes(e.id)&&e.id!=='lmore')e.classList.add('more')};tag();try{new MutationObserver(tag).observe(lo,{childList:true})}catch(e){}
    m.addEventListener('click',()=>{lo.classList.toggle('open');lab()});lab();lo.appendChild(m)}
  if(lo&&!document.getElementById('l3d')&&window.GLR&&GLR.mobdev){const b=document.createElement('button');b.id='l3d';const on=()=>{try{return localStorage.getItem('skullz_gl')==='1'}catch(e){return false}};
    const lab=()=>{b.textContent='3D RENDERER (BETA): '+(on()?'ON':'OFF')+(on()!==!!(window.GLR&&GLR.ready||/[?&]gl=1/.test(location.search))?' · RELOAD':'')};
    b.addEventListener('click',()=>{try{localStorage.setItem('skullz_gl',on()?'0':'1');sessionStorage.removeItem('skullz_gl_off')}catch(e){}lab()});lab();
    const mm=document.getElementById('lmore');lo.insertBefore(b,mm||null)}
  addEventListener('keydown',e=>{if(typeof state!=='undefined'&&state==='credits'&&(e.key==='Escape'||e.key==='Backspace')){e.preventDefault();closeCred()}});
  // phone-proof taps on menu buttons: fire on a still, short touch; suppress the compat click so it can never double-fire
  function fastTap(root){
    let t0=0,x0=0,y0=0,tgt=null,moved=false;
    root.addEventListener('touchstart',e=>{if(e.touches.length!==1){tgt=null;return}const b=e.target.closest&&e.target.closest('button,.btn,[role=button]');tgt=b&&root.contains(b)?b:null;moved=false;t0=performance.now();x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
    root.addEventListener('touchmove',e=>{if(!tgt)return;const t=e.touches[0];if(Math.abs(t.clientX-x0)>14||Math.abs(t.clientY-y0)>14)moved=true},{passive:true});
    root.addEventListener('touchend',e=>{const b=tgt;tgt=null;if(!b||moved||performance.now()-t0>700||b.disabled)return;const t=e.changedTouches[0];const hit=document.elementFromPoint(t.clientX,t.clientY);if(!hit||!(hit===b||b.contains(hit)))return;
      if(b.tagName==='SUMMARY'||b.closest('details'))return;e.preventDefault();b.click()},{passive:false});
  }
  // v0.24.4: fastTap disabled — plain native click (the v0.23 behaviour that worked on Coty's phone)
  if(/[?&]fasttap=1/.test(location.search))for(const id of ['title','cred','set','gal','best','pause','dead','victory','freed','shop'])try{const el=document.getElementById(id);if(el)fastTap(el)}catch(e){}
  window.SKULLZ_CRED={open:openCred,close:closeCred};
})();
