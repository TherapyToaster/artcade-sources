// ---------- v0.17.0: mobile pass, daily run, boss intro cards, animated title ----------
(function(){
const VER='0.17.0';
const GAME_URL='https://therapytoaster.github.io/tt-live/skullz/';
const CARD_META={
  fat:{handle:'@FatCoty',sub:'THE FINAL BITE.'},
  toasty:{handle:'@ToastyCoty',sub:'THE ORIGINAL.'},
  triggered:{handle:'@TriggeredCoty',sub:'EVERYTHING SETS HIM OFF.'},
  blankey:{handle:'@YellowBlankey',sub:'WRAPPED AROUND MR. TOASTY.'},
  nit:{handle:'@InsiderNoThreat',sub:'EVERYONE HAS SECRETS.'},
  pale:{handle:null,sub:'NO FACE. NO NAME. JUST THE SIGNAL.'},
  glitch:{handle:null,sub:'A FATAL EXCEPTION AT SKULLZ:404.'},
  cybertoaster:{handle:null,sub:'SELF-DRIVING. OUT OF YOUR LANE.',n:'ROGUE CYBERTOASTER'}
};

function pix(t,size){
  if(!t)return null;
  if(t instanceof HTMLCanvasElement)return t;
  const s=t.ts||64,c=document.createElement('canvas');c.width=c.height=s;
  const g=c.getContext('2d'),id=g.createImageData(s,s);
  const src=t.subarray?t.subarray(0,s*s):t;
  new Uint32Array(id.data.buffer).set(src);g.putImageData(id,0,0);
  if(size&&size!==s){const o=document.createElement('canvas');o.width=o.height=size;const x=o.getContext('2d');x.imageSmoothingEnabled=false;x.drawImage(c,0,0,size,size);return o}
  return c;
}
function sprKey(id){
  const map={fat:'fat',toasty:'toasty',triggered:'trig',blankey:'blankey',nit:'nit',pale:'wspale',glitch:'glitch',cybertoaster:'cybertoaster'};
  const B=(typeof BOSSES!=='undefined'&&BOSSES.find)&&BOSSES.find(b=>b.id===id);
  return (B&&B.phases&&B.phases[0]&&B.phases[0].spr)||map[id]||id;
}
function sprOf(id){
  const prim=sprKey(id);
  const keys=[prim,id,id+'H',prim+'H'];
  if(id==='cybertoaster')keys.unshift('cybertoasterH','cybertoaster');
  if(ANIM){for(const k of keys){const a=ANIM[k];if(a&&a.idle&&a.idle[0])return a.idle[0]}}
  if(SPR){for(const k of keys){if(SPR[k])return SPR[k]}}
  if(typeof SPRITES!=='undefined'){for(const k of keys){if(SPRITES[k])return SPRITES[k]}}
  if(SPR&&SPR.skull)return SPR.skull;
  return null;
}

// ----- boss intro cards -----
const BCARD={on:false,t:0,max:3.1,id:null,skipping:false};
function cardEl(){return $('bcard')}
function paintCard(id,name){
  const cv=$('bcardp');if(!cv)return;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#05070d';g.fillRect(0,0,160,160);
  const im=pix(sprOf(id),128);
  if(im)g.drawImage(im,16,8,128,128);
  else{g.fillStyle='#FFD400';g.fillRect(48,48,64,64)}
  // scanlines + mild static so it reads as pixel splash
  const idat=g.getImageData(0,0,160,160),d=idat.data;
  for(let y=0;y<160;y+=2)for(let x=0;x<160;x++){const i=(y*160+x)*4;d[i]=d[i]*0.78;d[i+1]=d[i+1]*0.78;d[i+2]=d[i+2]*0.78}
  g.putImageData(idat,0,0);
  g.fillStyle='rgba(0,240,255,.18)';g.fillRect(0,0,160,4);g.fillRect(0,156,160,4);
}
function showBossCard(spec){
  if(BCARD.on||!spec)return;
  const id=spec.id||(spec.B&&spec.B.id)||spec;
  const B=(typeof BOSSES!=='undefined'&&BOSSES.find&&BOSSES.find(b=>b.id===id))||spec.B||{};
  const meta=CARD_META[id]||{};
  const name=meta.n||spec.n||B.n||id;
  const handle=meta.handle||null;
  const sub=meta.sub||'';
  BCARD.on=true;BCARD.t=0;BCARD.id=id;BCARD.skipping=false;
  paintCard(id,name);
  const n=$('bcardn'),h=$('bcardh'),s=$('bcards'),k=$('bcardk'),el=cardEl();
  if(n)n.textContent=name;
  if(h){h.textContent=handle||'';h.style.display=handle?'':'none'}
  if(s)s.textContent=sub;
  if(k)k.textContent='TAP / KEY TO SKIP';
  if(el){el.className='on';el.setAttribute('aria-hidden','false')}
  document.body.classList.add('bosscard');
}
function hideBossCard(){
  if(!BCARD.on||BCARD.skipping)return;
  BCARD.skipping=true;
  const el=cardEl();
  if(el){el.className='out'}
  setTimeout(()=>{
    if(el){el.className='';el.setAttribute('aria-hidden','true')}
    document.body.classList.remove('bosscard');
    BCARD.on=false;BCARD.skipping=false;BCARD.id=null;
  },280);
}
function tickCard(dt){
  if(!BCARD.on)return;
  BCARD.t+=dt;
  const cv=$('bcardp');
  if(cv&&((BCARD.t*20)|0)%2===0){
    const g=cv.getContext('2d');
    if(Math.random()<.35){g.fillStyle='#00f0ff';g.globalAlpha=.18;g.fillRect(0,(Math.random()*160)|0,160,2+((Math.random()*6)|0));g.globalAlpha=1}
  }
  if(BCARD.t>=BCARD.max)hideBossCard();
}

// ----- title music + skull FX -----
let TM=null,tfxR=0,skullImgs=[];
// v0.22.3a: title music is opt-in (the ♪ MUSIC button on the title). A tap anywhere no longer starts a song.
// v0.24.5: never remembered across loads. A saved ON used to make the FIRST tap anywhere (e.g. CYBERTOASTER) start better.ogg.
// Title music now only ever starts from a tap on ♪ TITLE MUSIC in this session.
let TMOPT=false;try{localStorage.removeItem('skullz_titlemus')}catch(e){}
function titleMusWanted(){return state==='title'&&!SOUND_OFF&&!(typeof MUTE!=='undefined'&&false)&&MUS&&MUS.gest}
function titleMus(){
  const want=TMOPT&&state==='title'&&!SOUND_OFF&&MUS&&MUS.gest&&!CARDMODE;
  if(!want){if(TM){try{TM.pause()}catch(e){}TM=null}return}
  if(TM&&!TM.paused)return;
  try{
    TM=new Audio('media/static/music/better.ogg');
    TM.loop=true;TM.preload='auto';TM.volume=.38;
    const p=TM.play();if(p&&p.catch)p.catch(()=>{});
  }catch(e){TM=null}
}
function gatherSkulls(){
  if(skullImgs.length)return skullImgs;
  const out=[];
  const add=t=>{const c=pix(t,64);if(c)out.push(c)};
  if(SPR){
    ['skull','golden','toasty','mrtoasty'].forEach(k=>SPR[k]&&add(SPR[k]));
    for(let i=0;i<8;i++){const k='wsskin'+i;if(SPR[k])add(SPR[k])}
  }
  if(!out.length&&typeof HERO!=='undefined')out.push(HERO);
  skullImgs=out;return out;
}
function tickTitleFx(t,dt){
  const cv=$('tfx');if(!cv||state!=='title'||CARDMODE)return;
  const g=cv.getContext('2d');g.imageSmoothingEnabled=false;
  const W=cv.width,H=cv.height;
  g.clearRect(0,0,W,H);
  const sk=gatherSkulls();
  const reduce=typeof RMOTION!=='undefined'&&RMOTION.matches;
  const n=sk.length? (reduce?3:6):0,T=t*0.001;
  for(let i=0;i<n;i++){
    const a=T*(.45+i*.08)+i*1.15, r=62+i*10, x=W/2+Math.cos(a)*r, y=H/2+8+Math.sin(a*1.05)*34+Math.sin(T+i)*5;
    const im=sk[i%sk.length],s=34+((i*9)%12);
    g.globalAlpha=.7+.3*Math.sin(T*2+i);
    g.drawImage(im,x-s/2,y-s/2,s,s);
  }
  g.globalAlpha=1;
  const sy=((t/16)|0)%H;
  g.fillStyle='rgba(0,240,255,.16)';g.fillRect(0,sy,W,3);
  // light static
  g.fillStyle='rgba(255,255,255,.08)';
  for(let i=0;i<18;i++)g.fillRect((Math.random()*W)|0,(Math.random()*H)|0,2,1);
}
function hookLoop(){
  if(typeof loop!=='function')return;
  const _loop=loop;
  loop=function(t){
    if(BCARD.on){
      const rdt=Math.min(.05,(t-last)/1000);last=t;
      fpsA=fpsA*.95+(1/Math.max(rdt,1e-3))*.05;
      tickCard(rdt);
      if(typeof render==='function')render(t,rdt);
      requestAnimationFrame(loop);
      return;
    }
    document.body.classList.toggle('titlescr',state==='title');
    if(state==='title')tickTitleFx(t,0);
    document.body.classList.toggle('bossing',!!(boss&&boss.awake&&!boss.freed));
    document.body.classList.toggle('daily',!!(run&&run.mode==='daily'));
    _loop(t);
  };
}

// ----- daily share + board -----
function shareText(){
  const d=run&&run.day||today(),fl=(run&&run.floor)||1,sc=typeof score==='function'?score():0;
  return 'No Signal Skullz Daily '+d+': Floor '+fl+', '+sc.toLocaleString()+' pts\n'+GAME_URL;
}
function shareDaily(){
  const text=shareText(),btn=$('vshare')||$('dshare');
  const ok=()=>{if(btn){btn.textContent='COPIED';setTimeout(()=>{if(btn)btn.textContent='SHARE'},1400)}};
  const fail=()=>{try{const ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);ok()}catch(e){if(btn)btn.textContent='COPY FAILED'}};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(ok).catch(fail);
  else fail();
}
function paintBoard(){
  const el=$('dboard');if(!el||typeof meta!=='function')return;
  const d=today(),M=meta(),D=(M.daily||{})[d],hist=D&&D.history||[];
  const rows=Object.keys(M.daily||{}).sort().reverse().slice(0,7).map(k=>{
    const x=M.daily[k];return k+'  BEST '+(x.best||0).toLocaleString()+(k===d?'  ← TODAY':'');
  });
  el.innerHTML=rows.length?('<b>LOCAL DAILY BOARD</b><br>'+rows.join('<br>')+(D&&D.counted?'<br>TODAY\'S COUNTED RUN IS IN. RETRIES ARE PRACTICE.':'')):('<b>LOCAL DAILY BOARD</b><br>NO RUNS YET · '+d+' ET');
}

// ----- hooks -----
function hookStart(){
  if(typeof start!=='function')return;
  const _st=start;
  start=function(mode){
    hideBossCard();
    if(TM){try{TM.pause()}catch(e){}TM=null}
    _st.apply(this,arguments);
    if(mode==='daily'){
      document.body.classList.add('daily');
      msg(run.practice?'DAILY PRACTICE — NOT COUNTED':'DAILY RUN — COUNTED ATTEMPT · '+today()+' ET');
    }else document.body.classList.remove('daily');
  };
}
function hookTitleUI(){
  if(typeof titleUI!=='function')return;
  const _t=titleUI;
  titleUI=function(){
    _t();
    paintBoard();
    const st=$('tstart');if(st)st.textContent='PRESS START';
    titleMus();
  };
}
function hookEndScreens(){
  if(typeof showVictory==='function'){
    const _v=showVictory;
    showVictory=function(){_v();document.body.classList.toggle('daily',!!(run&&run.mode==='daily'));const b=$('vshare');if(b)b.textContent='SHARE'}
  }
  if(typeof end==='function'){
    const _e=end;
    end=function(){_e();document.body.classList.toggle('daily',!!(run&&run.mode==='daily'));const b=$('dshare');if(b)b.textContent='SHARE'}
  }
}
function hookBossWake(){
  if(typeof update!=='function')return;
  const _u=update;
  update=function(dt){
    const was=boss&&boss.awake,wid=boss&&boss.B&&boss.B.id;
    _u(dt);
    if(boss&&boss.awake&&!was&&!boss.freed)showBossCard(boss.B||boss);
  };
}
function hookRogue(){
  if(typeof spawnRogue!=='function')return;
  const _sr=spawnRogue;
  spawnRogue=function(){
    const existed=typeof rogue!=='undefined'&&rogue&&rogue.hp>0;
    const e=_sr.apply(this,arguments);
    if(!existed)showBossCard({id:'cybertoaster',n:'ROGUE CYBERTOASTER'});
    return e;
  };
}
function hookReload(){
  const br=$('bReload');if(!br)return;
  const go=e=>{e.preventDefault();au();br.classList.add('down');if(state==='play'&&typeof startReload==='function')startReload(false)};
  const up=e=>{e.preventDefault();br.classList.remove('down')};
  br.addEventListener('touchstart',go,{passive:false});
  br.addEventListener('touchend',up,{passive:false});
  br.addEventListener('touchcancel',up,{passive:false});
  br.addEventListener('mousedown',go);
  br.addEventListener('mouseup',up);
  br.addEventListener('mouseleave',up);
}
function hookFloorMsg(){
  if(typeof floorMsg!=='function')return;
  const _fm=floorMsg;
  floorMsg=function(){
    _fm();
    if(!(typeof isTouch!=='undefined'&&isTouch) && innerWidth>=700)return;
    const B=boss&&boss.B;
    if(B)msg((B.secret?'SECRET // ':'')+'BOSS // '+(B.freed||B.n||B.fname||'UNKNOWN'));
    else msg('FLOOR '+run.floor+(typeof FINAL_FLOOR!=='undefined'?'/'+FINAL_FLOOR:'')+(FL&&FL.curse?' // CURSED':'')+' // FIND THE EXIT');
  };
}
function hookShare(){
  const bind=id=>{const b=$(id);if(b)b.addEventListener('click',e=>{e.preventDefault();shareDaily()})};
  bind('vshare');bind('dshare');
}
function hookCardInput(){
  const skip=e=>{if(!BCARD.on)return;e.preventDefault();hideBossCard()};
  const el=cardEl();if(el){el.addEventListener('pointerdown',skip);el.addEventListener('touchstart',skip,{passive:false})}
  addEventListener('keydown',e=>{if(BCARD.on){e.preventDefault();hideBossCard()}},true);
}
function hookGesture(){
  const once=e=>{if(e&&e.isTrusted===false)return;au();if(MUS)MUS.gest=true};/* v0.24.5: a gesture alone never starts music */
  for(const ev of['pointerdown','keydown','touchstart'])addEventListener(ev,once,{capture:true,passive:true});
  if(typeof titleUI==='function'){/* music starts after first gesture via once */}
  // when returning to title, resume music
  const menu=document.querySelectorAll('[data-menu]');
  menu.forEach(b=>b.addEventListener('click',()=>setTimeout(titleMus,80)));
  const snd=$('lsnd');
  if(snd)snd.addEventListener('click',()=>setTimeout(titleMus,40));
  // v0.22.3a: explicit title-music toggle + PRESS START actually starts a run
  const lo=document.querySelector('#title .lo');
  if(lo&&!$('lmus')){const b=document.createElement('button');b.id='lmus';const lab=()=>{b.textContent='♪ TITLE MUSIC: '+(TMOPT?'ON':'OFF')};lab();
    b.addEventListener('click',()=>{TMOPT=!TMOPT;try{localStorage.setItem('skullz_titlemus',TMOPT?'1':'0')}catch(e){}lab();if(MUS)MUS.gest=true;titleMus()});
    if(snd&&snd.nextSibling)lo.insertBefore(b,snd.nextSibling);else lo.appendChild(b)}
  const ts=$('tstart');
  if(ts){ts.setAttribute('role','button');ts.tabIndex=0;ts.style.cursor='pointer';
    const go=e=>{if(state!=='title')return;e.preventDefault();const s=document.querySelector('#title [data-start=standard]');if(s)s.click()};
    ts.addEventListener('click',go);ts.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)})}
}

function boot170(){
  hookLoop();
  hookStart();
  hookTitleUI();
  hookEndScreens();
  hookBossWake();
  hookRogue();
  hookReload();
  hookFloorMsg();
  hookShare();
  hookCardInput();
  hookGesture();
  if(typeof TT==='object'){
    TT.liveVer=VER;
    TT.today=today;
    TT.shareDaily=shareDaily;
    TT.shareText=shareText;
    TT.showBossCard=id=>showBossCard(typeof id==='string'?{id}:id);
    TT.hideBossCard=hideBossCard;
    TT.dailySubmit=TT.dailySubmit||function(){};
    TT.bossCards=CARD_META;
  }
}
boot170();
})();
