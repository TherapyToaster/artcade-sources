// ---- touch: floating twin sticks (left MOVE, right AIM + FIRE; tap or hold the right stick to shoot) ----
const TOUCH={l:{on:false,id:null,ox:0,oy:0,vx:0,vy:0,mag:0,t0:0,moved:0},r:{on:false,id:null,ox:0,oy:0,vx:0,vy:0,mag:0,t0:0,moved:0,hold:false},tapFire:0,interact:0,roll:0,blank:0,bomb:0,spec:0,
 reset(){for(const s of[this.l,this.r]){s.on=false;s.id=null;s.vx=s.vy=s.mag=0;s.hold=false}this.tapFire=0;this.interact=0;this.roll=this.blank=0;this.spec=0;this.bomb=0;layoutSticks()}};
const JR=50;
function cssInsets(){const s=getComputedStyle(document.documentElement);
 const n=k=>parseFloat(s.getPropertyValue(k))||0;
 return{t:n('--sat'),b:n('--sab'),l:n('--sal'),r:n('--sar')}}
function idlePos(side){const ins=cssInsets();
 const m=Math.min(84,Math.max(64,CW*.09));
 const left=(side=='l')!=!!SAVE.set.lefty;
 const x=left?m+ins.l:CW-m-ins.r;
 const y=CH-m-ins.b;
 return[x,y]}
// action buttons sit on the AIM thumb's side, just inside/above its stick (mirrored in left-handed mode)
function layoutButtons(){const[ax,ay]=idlePos('r'),s=SAVE.set.lefty?1:-1,rb=$('tRoll'),bb=$('tBlank');if(!rb)return;
 const big=Math.min(64,Math.max(52,CW*.06)),sm=Math.max(44,big*.78|0);
 rb.style.width=rb.style.height=big+'px';bb.style.width=bb.style.height=sm+'px';
 const place=(el,x,y)=>{el.style.left=(x-el.offsetWidth/2)+'px';el.style.top=(y-el.offsetHeight/2)+'px'};
 const ry=ay-JR-big*.75;place(rb,ax,ry);place(bb,ax+s*Math.max(big*.95,48),ry-Math.max(big*.9,56));
 const b=GS.run&&GS.run.P;bb.textContent='BLANK'+(b?' '+b.blanks:'');bb.classList.toggle('dim',!!b&&b.blanks<=0);rb.classList.toggle('dim',!!b&&b.rollCd>0)}
function layoutSticks(){for(const side of['l','r']){const s=TOUCH[side],el=$('j'+side);const[x,y]=s.on?[s.ox,s.oy]:idlePos(side);el.style.left=x+'px';el.style.top=y+'px';el.classList.toggle('on',s.on);el.style.opacity=s.on?1:.5;
 const k=el.firstElementChild;k.style.transform=`translate(${s.vx*JR}px,${s.vy*JR}px)`}layoutButtons()}
RESIZE_HOOKS.push(layoutSticks);
function pressTB(id){const map={tRoll:'roll',tBlank:'blank',tBomb:'bomb',tSpec:'spec'};const k=map[id];if(!k)return false;
 if(GS.mode=='play'||GS.mode=='hub'){TOUCH[k]=1;const el=$(id);if(el){el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),120)}}return true}
function touchHitEl(t){const pt=document.elementFromPoint(t.clientX,t.clientY);if(pt)return pt;return t.target||null}
function tStart(e){if(GS.howTo){if(e.cancelable)e.preventDefault();return}
 if(!document.body.classList.contains('playing')||GS.mode=='panel'||GS.mode=='pause'||GS.mode=='settings'||GS.mode=='perk'||GS.mode=='over'||GS.mode=='select'||GS.mode=='title')return;let used=false;
 for(const t of e.changedTouches){
  const hit=touchHitEl(t);const btn=hit&&hit.closest&&hit.closest('.tb');
  if(btn){used=true;if(btn.id=='tPause'){pause();continue}if(btn.id=='tMap'){if(GS.mode=='play')GS.map=!GS.map;continue}pressTB(btn.id);continue}
  if(hit&&hit.closest&&hit.closest('.ov'))continue;used=true;
  const side=((t.clientX<CW/2)!=!!SAVE.set.lefty)?'l':'r',s=TOUCH[side];if(s.on)continue;s.on=true;s.id=t.identifier;
  const ins=cssInsets(),m=60+Math.max(ins.l,ins.r,0);s.ox=clamp(t.clientX,m,CW-m);s.oy=clamp(t.clientY,m,CH-m);s.vx=s.vy=s.mag=0;if(side=='r'){s.t0=performance.now();s.moved=0;s.hold=false}else{s.t0=performance.now();s.moved=0}}
 layoutSticks();if(used&&e.cancelable)e.preventDefault()}
function tMove(e){for(const t of e.changedTouches){for(const side of['l','r']){const s=TOUCH[side];if(!s.on||s.id!==t.identifier)continue;let dx=(t.clientX-s.ox)/JR,dy=(t.clientY-s.oy)/JR;const m=Math.hypot(dx,dy);
 if(m>1){// drag the base along so the stick never "runs out"
  s.ox+=(dx/m)*(m-1)*JR;s.oy+=(dy/m)*(m-1)*JR;dx/=m;dy/=m}const mm=Math.min(1,m);s.mag=mm<.12?0:mm;s.vx=s.mag?dx:0;s.vy=s.mag?dy:0;if(side=='r')s.moved=Math.max(s.moved,Math.hypot(t.clientX-s.ox,t.clientY-s.oy));else s.moved=Math.max(s.moved||0,Math.hypot(t.clientX-s.ox,t.clientY-s.oy))}}
 layoutSticks();const used=TOUCH.l.on||TOUCH.r.on;const onOv=e.target&&e.target.closest&&e.target.closest('.ov');
 if((used||(document.body.classList.contains('playing')&&!onOv))&&e.cancelable)e.preventDefault()}
function tEnd(e){let used=false;for(const t of e.changedTouches){for(const side of['l','r']){const s=TOUCH[side];if(!s.on||s.id!==t.identifier)continue;
 used=true;
 const quick=performance.now()-(s.t0||0)<230&&(s.moved||0)<16;
 if(side=='r'&&quick)TOUCH.tapFire=1;
 if(side=='l'&&quick)TOUCH.interact=1;
 s.on=false;s.id=null;s.vx=s.vy=s.mag=0;s.hold=false}}layoutSticks();
 const onMenu=e.target&&e.target.closest&&e.target.closest('.ov')&&(e.target.closest('button')||e.target.closest('.card')||e.target.closest('.row'));
 if((used||(document.body.classList.contains('playing')&&!onMenu))&&e.cancelable)e.preventDefault()}
addEventListener('touchstart',tStart,{passive:false});addEventListener('touchmove',tMove,{passive:false});addEventListener('touchend',tEnd,{passive:false});addEventListener('touchcancel',tEnd,{passive:false});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('gesturestart',e=>{if(e.cancelable)e.preventDefault()});
addEventListener('gesturechange',e=>{if(e.cancelable)e.preventDefault()});
addEventListener('dblclick',e=>{if(document.body.classList.contains('playing')&&e.cancelable)e.preventDefault()},{passive:false});
function touchTick(){const r=TOUCH.r;if(r.on&&r.mag<=.28&&performance.now()-r.t0>230)r.hold=true;if(TOUCH.interact){TOUCH._intHold=(TOUCH._intHold||0)+1;if(TOUCH._intHold>2){TOUCH.interact=0;TOUCH._intHold=0}}else TOUCH._intHold=0}
$('tPause').addEventListener('click',e=>{e.stopPropagation();pause()});
$('tMap').addEventListener('click',e=>{e.stopPropagation();if(GS.mode=='play')GS.map=!GS.map});
if(IS_TOUCH)document.body.classList.add('touch');
const tAct=(id,k)=>{const el=$(id);if(!el)return;const f=e=>{e.stopPropagation();if(e.cancelable)e.preventDefault();if(GS.mode=='play'||GS.mode=='hub'){TOUCH[k]=1;el.classList.add('hit');setTimeout(()=>el.classList.remove('hit'),120)}};el.addEventListener('touchstart',f,{passive:false});el.addEventListener('mousedown',f)};
tAct('tRoll','roll');tAct('tBlank','blank');
