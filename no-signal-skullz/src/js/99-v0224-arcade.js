// v0.22.4 — ARTcade cabinets in the secret gallery (the hollow-wall room appended below every floor, 77-v072-gallery).
// Each cabinet is a grounded, solid prop standing flush against a gallery wall. Walk up -> "PLAY <GAME> · E / USE";
// USE opens Coty's game from the tt-live Pages site in a fullscreen same-origin iframe overlay with an EXIT button + Esc.
// Opening pauses the run (pause menu underneath), suspends Skullz audio and drops held input; closing returns paused.
// No effect on the run economy: no loot, no score, no unlocks.
(function(){
  const VER='0.22.4';
  const GAMES=[
    {id:'crypt',  n:'CRYPT',           full:"MR. TOASTY'S CRYPT",        col:'#FFD400'},
    {id:'toasty-bros', n:'TOASTY BROS', full:'TOASTY BROS',              col:'#ff00c8'},
    {id:'crumb-dungeon', n:'CRUMB DUNGEON', full:'SKULLZ: CRUMB DUNGEON', col:'#00f0ff'},
    {id:'burnt-offerings', n:'BURNT OFFERINGS', full:'BURNT OFFERINGS',   col:'#ff5a00'},
    {id:'toaster-pit', n:'TOASTER PIT', full:'TOASTER PIT',              col:'#00ff66'},
  ];
  const ROOT=(()=>{try{const p=location.pathname,i=p.lastIndexOf('/skullz/');if(i>=0)return location.origin+p.slice(0,i+1);return new URL('../',location.href).href}catch(e){return '../'}})(); // v0.24.0: works from skullz/next/ and backups too
  const url=g=>ROOT+g.id+'/';
  // ---------- cabinet sprite (96x96, cabinet ~58px wide, full height; grounding uses the opaque bottom) ----------
  const TW=96,TH=96,THUMB={};
  function bake(g){
    const c=document.createElement('canvas');c.width=TW;c.height=TH;const x=c.getContext('2d');x.imageSmoothingEnabled=false;
    const L=19,R=77,w=R-L;
    // body + side shade
    x.fillStyle='#0b0a0f';x.fillRect(L-1,4,w+2,TH-4);
    x.fillStyle='#1c1830';x.fillRect(L,5,w,TH-6);x.fillStyle='#2a2448';x.fillRect(L,5,6,TH-6);x.fillStyle='#120f20';x.fillRect(R-6,5,6,TH-6);
    // marquee
    x.fillStyle=g.col;x.fillRect(L+2,7,w-4,15);x.fillStyle='#0b0a0f';x.fillRect(L+3,8,w-6,13);
    x.fillStyle=g.col;x.font='bold 7px monospace';x.textAlign='center';x.textBaseline='middle';
    const words=g.n.split(' ');if(words.length>1&&x.measureText(g.n).width>w-8){x.fillText(words[0],TW/2,11.5);x.fillText(words.slice(1).join(' '),TW/2,17.5)}else x.fillText(g.n,TW/2,14.5);
    // screen bezel + screen (the game's own arcade thumb when loaded)
    x.fillStyle='#05040a';x.fillRect(L+4,25,w-8,30);
    const im=THUMB[g.id];
    if(im&&im.complete&&im.naturalWidth){const sw=w-12,sh=26,ar=im.naturalWidth/im.naturalHeight;let dw=sw,dh=sw/ar;if(dh<sh){dh=sh;dw=sh*ar}
      x.save();x.beginPath();x.rect(L+6,27,sw,sh);x.clip();x.imageSmoothingEnabled=true;x.drawImage(im,TW/2-dw/2,27+sh/2-dh/2,dw,dh);x.restore()}
    else{for(let i=0;i<26;i+=2){x.fillStyle=i%4?'#1a3040':'#203a50';x.fillRect(L+6,27+i,w-12,2)}x.fillStyle=g.col;x.fillText('PLAY',TW/2,40)}
    // scanlines
    x.fillStyle='rgba(0,0,0,.22)';for(let i=27;i<53;i+=2)x.fillRect(L+6,i,w-12,1);
    // control deck
    x.fillStyle='#2a2448';x.fillRect(L-2,57,w+4,9);x.fillStyle='#0b0a0f';x.fillRect(L-2,65,w+4,1);
    x.fillStyle='#e3b303';x.fillRect(L+10,59,4,4);x.fillStyle='#ff00c8';x.fillRect(L+w-24,59,4,4);x.fillStyle='#00f0ff';x.fillRect(L+w-16,59,4,4);
    // coin door + kick plate
    x.fillStyle='#120f20';x.fillRect(L+w/2-8,70,16,12);x.fillStyle=g.col;x.fillRect(L+w/2-2,73,4,6);
    x.fillStyle='#0b0a0f';x.fillRect(L,TH-6,w,6);x.fillStyle=g.col;x.fillRect(L,TH-7,w,1);
    const d=x.getImageData(0,0,TW,TH).data,u=new Uint32Array(TW*TH);
    for(let i=0;i<TW*TH;i++){const a=d[i*4+3];u[i]=a<128?0:((255<<24)|(d[i*4+2]<<16)|(d[i*4+1]<<8)|d[i*4])>>>0}
    u.tw=TW;u.th=TH;return u}
  function install(){
    if(typeof PROPS!=='object'||typeof SPR!=='object')return;
    GAMES.forEach((g,i)=>{const k='arcade'+i;if(!SPR[k])SPR[k]=bake(g);if(!PROPS[k])PROPS[k]={spr:k,s:1.0,solid:1,r:.27,arcade:1,game:i};
      if(!THUMB[g.id]){const im=new Image();im.onload=()=>{SPR[k]=bake(g)};im.src=url(g)+(g.id==='crumb-dungeon'?'arcade-thumb.svg':'arcade-thumb.jpg');THUMB[g.id]=im}});
  }
  // ---------- placement in the secret gallery ----------
  function place(){
    const G=(typeof GAL!=='undefined')?GAL:null;if(!G||!map)return 0;const w=MW;
    for(const q of props)if(q.D&&q.D.arcade)q.gone=true;
    const slots=[[G.x0+.32,G.y0+1.35],[G.x1+.68,G.y0+1.35],[G.x0+.32,G.y0+2.75],[G.x1+.68,G.y0+2.75],[G.dx-1.5,G.y1+.68]];
    let n=0;
    slots.forEach((s,i)=>{if(i>=GAMES.length)return;const c=((s[1])|0)*w+((s[0])|0);if(map[c])return;
      props.push({prop:1,k:'arcade'+i,D:PROPS['arcade'+i],x:s[0],y:s[1],hp:0,hit:0,ph:0,r:.27,opened:false,arcade:1});n++});
    // keep loot off the cabinets: move gallery pickups that sit on a cabinet into the open middle of the room
    const free=[[G.dx+1.5,G.y0+1.6],[G.dx-1.5,G.y0+1.6],[G.dx+1.5,G.y0+3.0],[G.dx-1.5,G.y0+3.0]];let f=0;
    for(const p of pickups){if(p.x<G.x0||p.x>G.x1+1||p.y<G.y0||p.y>G.y1+1)continue;
      if(props.some(q=>q.D&&q.D.arcade&&!q.gone&&Math.hypot(q.x-p.x,q.y-p.y)<.75)){const s=free[f++%free.length];p.x=s[0];p.y=s[1]}}
    lights.push({x:(G.x0+G.x1+1)/2,y:G.y0+1.8,r:120,g:200,b:255,R:3.2,I:70,ph:.3});
    if(window.TT)TT.arcadeN=n;return n}
  if(typeof buildFloor==='function'){const _b=buildFloor;buildFloor=function(){install();const r=_b.apply(this,arguments);try{place()}catch(e){console.warn('arcade',e)}return r}}
  // ---------- prompt + use ----------
  function nearCab(){if(!P)return null;let best=null,bd=1.25;for(const q of props){if(q.gone||!q.D||!q.D.arcade)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<bd){bd=d;best=q}}return best}
  let lastPrompt=null;
  if(typeof update==='function'){const _u=update;update=function(dt){const r=_u.apply(this,arguments);try{if(state==='play'){const q=nearCab();if(q&&q!==lastPrompt){const g=GAMES[q.D.game];msg('PLAY '+g.full+' · '+((typeof isTouch!=='undefined'&&isTouch)?'TAP USE':'E / SPACE'))}lastPrompt=q}}catch(e){}return r}}
  if(typeof use==='function'){const _use=use;use=function(){const q=state==='play'&&nearCab();if(q){openGame(GAMES[q.D.game]);return}return _use.apply(this,arguments)}}
  // touch: the USE button only shows near chests/vendors/secrets, so show it near a cabinet too
  let useShown=false;
  if(typeof update==='function'){const _u2=update;update=function(dt){const r=_u2.apply(this,arguments);try{const b=document.getElementById('bUse');if(b){const nc=state==='play'&&!!nearCab();if(nc){b.classList.add('show');useShown=true}else if(useShown){useShown=false;let keep=false;try{keep=TOUCH.canUse()}catch(e){}if(!keep)b.classList.remove('show')}}}catch(e){}return r}}
  // ---------- overlay ----------
  let OV=null,FR=null,cur=null;
  function css(){if(document.getElementById('arcss'))return;const s=document.createElement('style');s.id='arcss';s.textContent=`
#arcov{position:fixed;inset:0;z-index:100000;display:none;flex-direction:column;background:#000}
#arcov.on{display:flex}
#arcbar{flex:0 0 auto;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:max(6px,env(safe-area-inset-top)) max(10px,env(safe-area-inset-right)) 6px max(10px,env(safe-area-inset-left));background:#0b0a0f;border-bottom:2px solid #FFD400;font:10px 'Press Start 2P',monospace;color:#FFD400}
#arcbar b{font-weight:normal;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#arcx{font:11px 'Press Start 2P',monospace;color:#000;background:#FFD400;border:2px solid #000;padding:9px 14px;cursor:pointer;touch-action:manipulation}
#arcfr{flex:1 1 auto;width:100%;border:0;background:#000}`;document.head.appendChild(s)}
  function build(){if(OV)return;css();OV=document.createElement('div');OV.id='arcov';OV.setAttribute('role','dialog');
    OV.innerHTML='<div id="arcbar"><b id="arct">ARTCADE</b><button id="arcx" aria-label="Exit game">✕ EXIT · ESC</button></div>';
    document.body.appendChild(OV);const x=OV.querySelector('#arcx');
    x.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closeGame()});
    x.addEventListener('touchstart',e=>{e.preventDefault();e.stopPropagation();closeGame()},{passive:false});
    for(const ev of['touchstart','touchmove','touchend','pointerdown','mousedown'])OV.addEventListener(ev,e=>e.stopPropagation())}
  function escKey(e){if(!cur)return;if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopImmediatePropagation();closeGame()}}
  addEventListener('keydown',escKey,true);
  function clearInput(){try{if(typeof K==='object')for(const k in K)K[k]=0}catch(e){}try{mouseDown=false}catch(e){}try{TOUCH.reset()}catch(e){}try{if(typeof touch==='object'){touch.mx=0;touch.my=0;touch.turn=0;touch.fire=false}}catch(e){}}
  function openGame(g){
    build();if(cur)return;cur=g;
    try{if(document.pointerLockElement)document.exitPointerLock()}catch(e){}
    try{if(typeof pauseGame==='function')pauseGame()}catch(e){}
    clearInput();
    try{if(typeof AC!=='undefined'&&AC&&AC.state==='running')AC.suspend()}catch(e){}
    OV.querySelector('#arct').textContent='ARTCADE · '+g.full;
    FR=document.createElement('iframe');FR.id='arcfr';FR.title=g.full;FR.allow='autoplay; fullscreen; gamepad';FR.src=url(g);
    FR.addEventListener('load',()=>{try{FR.contentWindow.addEventListener('keydown',escKey,true);FR.contentWindow.focus()}catch(e){}});
    OV.appendChild(FR);OV.classList.add('on');document.body.classList.add('arcade-open');
    if(window.TT)TT.arcadeOpen=g.id}
  function closeGame(){
    if(!cur)return;cur=null;
    try{FR.src='about:blank'}catch(e){}try{FR.remove()}catch(e){}FR=null;
    OV.classList.remove('on');document.body.classList.remove('arcade-open');
    clearInput();
    try{if(typeof state!=='undefined'&&state!=='pause'&&typeof show==='function'&&run&&P){state='pause';show('pause')}}catch(e){}
    try{if(typeof AC!=='undefined'&&AC&&AC.state==='suspended'&&!(typeof SOUND_OFF!=='undefined'&&SOUND_OFF))AC.resume()}catch(e){}
    try{window.focus()}catch(e){}
    if(window.TT)TT.arcadeOpen=null}
  install();
  if(window.TT){TT.arcade={games:GAMES,open:i=>openGame(GAMES[i]),close:closeGame,place,url};TT.v0224=VER}
})();
