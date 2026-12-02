// v0.8.0 SELACO PASS: punchy guns (recoil, view kick, muzzle light, shell casings, hit markers),
// sparks / smoke / wall chips / persistent bullet decals, mood lighting with flickering pools,
// extra breakable props (toaster boxes, monitors) + butter barrels, tactical minion AI
// (cover, peek, flank, retreat, alert barks, rare telegraphed frags), brief slow-mo on boss
// phase changes and the last enemy of a floor. ⚙ EFFECTS HIGH/LOW keeps phones smooth.
SET_DEF.fx=SET_DEF.fx||'high';SETC=null;
function fxHigh(){return sets().fx!=='low'}
function fxMul(n,lo){return fxHigh()?n:Math.max(1,(lo!=null?lo:Math.ceil(n*.35)))}
let smo=0,smoS=.3,decals=[],marks=[],vkT=0;
function slowMo(t,s){if(!fxHigh())return;smo=Math.max(smo,t);smoS=s||.3}
function viewKick(w){const k=w.kick||0;P.vk=Math.min(isTouch?10:16,(P.vk||0)+Math.abs(k)*0.7+1.2);P.vak=(P.vak||0)+(Math.random()-.5)*Math.min(0.06,Math.abs(k)*.008+.008)}
function hitMark(crit){marks.push({t:crit?.28:.14,crit:!!crit,l:crit?.28:.14});if(marks.length>6)marks.shift()}

// ---------- new SFX ----------
SFX.impact=()=>{noise(.05,.16,4200);tone(220,.04,'square',.03,80)};
SFX.shell=()=>{tone(1800+Math.random()*900,.03,'triangle',.03,900);noise(.03,.04,5000)};
SFX.flesh=()=>{noise(.04,.1,1800);tone(420,.04,'square',.03,180)};

// ---------- particles: smoke, chips, shells ----------
function smoke(x,y,n=5,z=.4){if(!fxHigh())return;n=fxMul(n,2);if(parts.length>480)parts.splice(0,n);
  for(let i=0;i<n;i++)parts.push({x:x+(rnd()-.5)*.15,y:y+(rnd()-.5)*.15,z:z+rnd()*.2,vx:(rnd()-.5)*.25,vy:(rnd()-.5)*.25,vz:.15+rnd()*.35,c:hexABGR(rnd()<.5?'#888888':'#c8c0b0'),l:.5+rnd()*.7,sz:2+(rnd()*2)|0,fl:1,dim:1})}
function chips(x,y,cols,n,sp=1.6){n=fxMul(n,2);if(parts.length>480)parts.splice(0,n);
  for(let i=0;i<n;i++){const a=rnd()*6.283,v=.4+rnd()*sp;parts.push({x,y,z:.4+rnd()*.25,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1+rnd()*2.2,c:hexABGR(cols[(rnd()*cols.length)|0]),l:.5+rnd()*.6,sz:1+(rnd()*2)|0})}}
function ejectShell(w){if(!w||w.kind=='melee'||w.kind=='rocket'||w.id=='zapper'||w.id=='rail')return;
  const n=w.id=='shotgun'?2:1;for(let i=0;i<n;i++){if(!fxHigh()&&i)break;const rgt=P.a+1.15+(rnd()-.5)*.3;
    parts.push({x:P.x+Math.cos(P.a)*.25+Math.cos(rgt)*.12,y:P.y+Math.sin(P.a)*.25+Math.sin(rgt)*.12,z:.5,vx:Math.cos(rgt)*(1.4+rnd()*1.2),vy:Math.sin(rgt)*(1.4+rnd()*1.2),vz:2.2+rnd()*1.6,c:hexABGR(w.id=='shotgun'?'#c89a10':'#e3b303'),l:2.2+rnd(),sz:2,shell:1})}}
function addDecal(R,a){if(!R||R.i<0||R.d>=18)return;const cap=fxHigh()?48:12,dx=Math.cos(a),dy=Math.sin(a);
  let wx=R.side?P.x+R.d*dx:P.y+R.d*dy;wx-=Math.floor(wx);if((!R.side&&dx<0)||(R.side&&dy>0))wx=1-wx;
  decals.push({i:R.i,side:R.side,u:wx,v:.32+rnd()*.36,sz:1+(rnd()*3)|0,burn:40+((rnd()*50)|0)});
  if(decals.length>cap)decals.splice(0,decals.length-cap)}
function wallImpact(R,a){if(!R||R.d>=20)return;const dx=Math.cos(a),dy=Math.sin(a),hx=P.x+dx*(R.d-.06),hy=P.y+dy*(R.d-.06);
  chips(hx,hy,['#FFD400','#fff','#888','#c8b080'],fxHigh()?6:2,1.8);smoke(hx,hy,fxHigh()?4:0,.45);addDecal(R,a);if(Math.hypot(hx-P.x,hy-P.y)<10)SFX.impact()}
function fleshImpact(e,crit){chips(e.x,e.y,['#fff',e.elite?e.elite.col:'#ff00c8','#00f0ff'],crit?8:3,1.6);if(fxHigh())smoke(e.x,e.y,2,.5);hitMark(crit);SFX.flesh()}

const _gib=gib;gib=function(x,y,cols,n,z0,sp){_gib(x,y,cols,fxMul(n,Math.ceil((n||8)*.4)),z0,sp);if(fxHigh()&&n>8)smoke(x,y,3,z0||.35)};

// ---------- fire juice ----------
const _fire=fire;
fire=function(){const w=WEAPONS[P.w],ammo=w.amm?P[w.amm]:99,locked=P.lockT>0,cd0=P.cd;
  _fire();
  if(locked||(w.amm&&ammo<=0))return;
  if(!(P.flash>0||(w.kind=='melee'&&P.swing>0)||P.cd>cd0))return;
  selacoFire(w)};
function selacoFire(w){
  viewKick(w);ejectShell(w);
  // punchier muzzle light
  if(w.flash&&w.flash.r){const c=w.flash.c=='#00f0ff'?[80,220,255]:w.flash.c=='#ff00c8'?[255,60,200]:[255,200,80];
    lightPulse(P.x+Math.cos(P.a)*.55,P.y+Math.sin(P.a)*.55,c[0],c[1],c[2],fxHigh()?4.2:3,fxHigh()?210:140,.09)}
  if(w.kind=='melee'||w.kind=='rocket'||w.kind=='chain')return;
  const pel=w.pel,HT=hittables();
  for(let p=0;p<pel;p++){const a=P.a+(rnd()-.5)*2*w.spr,dx=Math.cos(a),dy=Math.sin(a),R=ray(P.x,P.y,dx,dy);
    let hit=false;for(const e of HT){if(e.hp<=0||(e.t=='boss'&&e.freed))continue;const ex=e.x-P.x,ey=e.y-P.y,t=ex*dx+ey*dy;if(t>0&&t<R.d&&Math.abs(ex*dy-ey*dx)<(e.r||.32)){hit=true;if(p===0)fleshImpact(e,false);break}}
    if(!hit)wallImpact(R,a)}}

const _break=breakProp;
breakProp=function(q){const x=q.x,y=q.y,k=q.k;_break(q);
  chips(x,y,k=='monitor'||q.D.crt?['#00f0ff','#fff','#111','#FFD400']:k=='barrel'||q.D.boom?['#FFD400','#ff5a00','#fff']:['#8a5020','#e3b303','#c8b080','#fff'],fxHigh()?18:6,2.6);
  smoke(x,y,fxHigh()?10:3,.4);if(q.D.boom)lightPulse(x,y,255,160,40,5,240,.4)};

const _kill=kill;
kill=function(e,o={}){_kill(e,o);
  if(fxHigh()){chips(e.x,e.y,['#00f0ff','#ff00c8','#FFD400','#fff'],e.elite?14:8,2.4);smoke(e.x,e.y,6,.4)}
  const left=ents.filter(n=>n.hp>0&&!(n.t=='boss'&&n.freed)&&n.t!='boss').length;
  if(left===0&&(!boss||boss.freed||boss.hp<=0)){slowMo(.42,.28);pop(e.x,e.y,'CLEARED','#00f0ff')}};

const _ub=updateBoss;
updateBoss=function(b,dt,d,dx,dy,sees){const prev=b.phase,had=b.timers&&b.timers.length;_ub(b,dt,d,dx,dy,sees);
  if(had&&b.phase!==prev)slowMo(.55,.25)};

const _cola=colaPop;
colaPop=function(p){if(p.frag)return fragPop(p);_cola(p)};
function fragPop(p){gib(p.x,p.y,['#FFD400','#ff5a00','#fff'],12,.3,2.4);smoke(p.x,p.y,8,.3);SFX.boom();shake(1.6);lightPulse(p.x,p.y,255,160,40,3.2,180,.25);
  if(Math.hypot(p.x-P.x,p.y-P.y)<1.35)hurt(p.dmg||10,'proj');for(const e of ents)if(e.hp>0&&e.t!='boss'&&Math.hypot(e.x-p.x,e.y-p.y)<1.35)damage(e,p.dmg||10)}

// ---------- tactical minion AI ----------
const TAC_BARK={cover:['COVER!','GET DOWN','BEHIND THE BOX'],flank:['FLANK HIM','AROUND!','CUT HIM OFF'],retreat:['FALL BACK','TOO TOASTY','REGROUP'],frag:['FRAG OUT!','BUTTER OUT!','CATCH THIS']};
function tacBark(e,kind){if((run.barkT||0)>0)return;const L=TAC_BARK[kind];if(!L)return;pop(e.x,e.y,L[(rnd()*L.length)|0],e.elite?e.elite.col:'#FFD400');SFX.bark();run.barkT=1.4}
function findCover(e){let best=null,bd=1e9;const px=P.x,py=P.y;
  const trySpot=(sx,sy)=>{if(solid(sx,sy)||Math.hypot(sx-px,sy-py)<1.2)return;if(los(sx,sy,px,py))return; // hidden
    // peek = a step toward the player that regains sight
    const d=Math.hypot(px-sx,py-sy)||1,pkx=sx+(px-sx)/d*.7,pky=sy+(py-sy)/d*.7;
    const peek=(!solid(pkx,pky)&&los(pkx,pky,px,py))?{x:pkx,y:pky}:{x:sx,y:sy};
    const dd=Math.hypot(sx-e.x,sy-e.y);if(dd<6&&dd<bd){bd=dd;best={x:sx,y:sy,peek}}};
  for(const q of props){if(!q.D.solid||q.broken||q.gone)continue;if(Math.hypot(q.x-e.x,q.y-e.y)>5.5)continue;
    const dx=q.x-px,dy=q.y-py,l=Math.hypot(dx,dy)||1;trySpot(q.x+dx/l*.7,q.y+dy/l*.7)}
  // wall corners near the enemy
  const cx=e.x|0,cy=e.y|0;for(let y=cy-3;y<=cy+3;y++)for(let x=cx-3;x<=cx+3;x++){
    if(x<1||y<1||x>=MW-1||y>=MH-1||map[y*MW+x])continue;
    let wall=0;for(const[ox,oy]of[[1,0],[-1,0],[0,1],[0,-1]])if(map[(y+oy)*MW+x+ox])wall++;
    if(wall>=1)trySpot(x+.5,y+.5)}
  return best}
function tossFrag(e,dx,dy,d,dm){if((e.grenT||0)>0||run.floor<5||d<2.4||d>8)return false;
  e.grenT=10+rnd()*4;projs.push({x:e.x,y:e.y,vx:dx/d*3.4,vy:dy/d*3.4,dmg:10*dm,T:SPR.toast||SPR.shard,fuse:1.15,frag:1,s:.32});tacBark(e,'frag');tone(900,.1,'square',.04,400);return true}
function tacMove(e,tx,ty,dt,spd){const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||.01,v=(spd||e.spd)*dt;tryMove(e,e.x+dx/d*v,e.y+dy/d*v,.25);return d}
function thinkTactics(e,dt,d,dx,dy,sees,dm){
  e.grenT=(e.grenT||0)-dt;e.tacT=(e.tacT||0)-dt;e.modeT=(e.modeT||0)-dt;
  const low=e.hp/e.max<=.32,can=!!(e.D&&e.D.proj&&e.D.range);
  const shoot=()=>{if(!can||!sees||e.cd>0||d>=e.D.range)return;projs.push({x:e.x,y:e.y,vx:dx/d*e.D.pspd,vy:dy/d*e.D.pspd,dmg:e.D.dmg*dm*(e.elite?1.3:1),T:SPR[e.D.proj]});e.cd=Math.max(.7,e.D.cd||1)+rnd();SFX.toast()};
  if(low&&e.tac!='retreat'&&d<7){e.tac='retreat';e.modeT=1.6+rnd()*.6;tacBark(e,'retreat')}
  if(e.tac==='retreat'){const v=e.spd*1.15*dt;tryMove(e,e.x-dx/d*v,e.y-dy/d*v,.25);
    shoot();if(e.modeT<=0||d>7)e.tac='engage';return true}
  if(e.tac==='cover'&&e.cover){const left=tacMove(e,e.cover.x,e.cover.y,dt,e.spd*1.15);
    if(left<.28||!los(e.x,e.y,P.x,P.y)&&left<1.2){e.tac='hold';e.modeT=.35+rnd()*.35}return true}
  if(e.tac==='hold'){if(e.modeT<=0){e.tac='peek';e.modeT=.7+rnd()*.4}return true}
  if(e.tac==='peek'){const pk=e.cover&&e.cover.peek||{x:e.x+dx/d*.6,y:e.y+dy/d*.6};tacMove(e,pk.x,pk.y,dt,e.spd);
    if(sees&&can&&e.cd<=0&&d<e.D.range){shoot();e.tac='cover';e.modeT=.8}
    if(e.modeT<=0)e.tac='engage';return true}
  if(e.tac==='flank'){const sw=Math.sign(Math.sin((e.ph||0)*.4)||.2),v=e.spd*dt;tryMove(e,e.x+(-dy/d*sw*.9+dx/d*.25)*v,e.y+(dx/d*sw*.9+dy/d*.25)*v,.25);
    shoot();if(e.modeT<=0||d<1.6)e.tac='engage';return true}
  if(e.tacT<=0){e.tacT=.45+rnd()*.4;
    if(low)return false;
    if(sees&&d>2.4&&d<11){if(rnd()<.18&&tossFrag(e,dx,dy,d,dm))return true;
      const c=findCover(e);if(c&&rnd()<.6){e.cover=c;e.tac='cover';e.modeT=2.2;tacBark(e,'cover');return true}
      if(rnd()<.35){e.tac='flank';e.modeT=1.4+rnd()*.6;tacBark(e,'flank');return true}}}
  return false}

const _shooter=AI.shooter,_chase=AI.chase,_brute=AI.brute;
AI.shooter=function(e,dt,d,dx,dy,sees,dm){if(thinkTactics(e,dt,d,dx,dy,sees,dm))return;_shooter(e,dt,d,dx,dy,sees,dm)};
AI.chase=function(e,dt,d,dx,dy,sees,dm){
  if(e.hp/e.max<=.25&&d<5&&e.tac!=='retreat'){e.tac='retreat';e.modeT=1.1;tacBark(e,'retreat')}
  if(e.tac==='retreat'){const v=e.spd*dt;tryMove(e,e.x-dx/d*v+(e.ph?Math.cos(e.ph)*dy/d*v:.0),e.y-dy/d*v,.25);if((e.modeT=(e.modeT||1)-dt)<=0)e.tac='engage';return}
  _chase(e,dt,d,dx,dy,sees,dm)};
AI.brute=function(e,dt,d,dx,dy,sees,dm){if(e.chg)return _brute(e,dt,d,dx,dy,sees,dm);if(e.hp/e.max<=.28&&d<6&&e.tac!=='retreat'){e.tac='retreat';e.modeT=1.1;tacBark(e,'retreat')}if(e.tac==='retreat'){const v=e.spd*dt;tryMove(e,e.x-dx/d*v,e.y-dy/d*v,.3);if((e.modeT=(e.modeT||1)-dt)<=0)e.tac='engage';return}_brute(e,dt,d,dx,dy,sees,dm)};

// ---------- new breakable props ----------
function tboxArt(g){g.fillStyle='#7a5a28';g.fillRect(8,22,48,40);g.fillStyle='#c8a050';g.fillRect(10,24,44,36);g.fillStyle='#8a6a30';g.fillRect(10,24,44,6);g.fillStyle='#5a3a10';g.fillRect(8,40,48,3);
  g.fillStyle='#e3b303';g.fillRect(22,34,20,16);g.fillStyle='#0a0a0a';g.font='bold 7px monospace';g.fillText('TT',26,45);g.fillStyle='#6b3a14';g.font='bold 5px monospace';g.fillText('TOAST',18,56)}
function monitorArt(g,fr){g.fillStyle='#1a1a22';g.fillRect(8,14,48,36);g.fillStyle='#000';g.fillRect(12,18,40,28);
  if(fr){g.fillStyle='#00f0ff';g.fillRect(12,18,40,28);g.fillStyle='#ff00c8';g.font='bold 6px monospace';g.fillText('SYNC',18,34);g.fillStyle='#FFD400';g.fillRect(14,20,8,2)}
  else{for(let i=0;i<80;i++){g.fillStyle=['#00f0ff','#ff00c8','#111','#fff'][(rnd()*4)|0];g.fillRect(12+((rnd()*40)|0),18+((rnd()*28)|0),2,1)}}
  g.fillStyle='#333';g.fillRect(28,50,8,8);g.fillRect(18,56,28,4)}
SPRITES.tbox=tboxArt;SPRITES.monitor0=g=>monitorArt(g,0);SPRITES.monitor1=g=>monitorArt(g,1);
SPR.tbox=toTex(draw(tboxArt));SPR.monitor0=toTex(draw(SPRITES.monitor0));SPR.monitor1=toTex(draw(SPRITES.monitor1));
PROPS.tbox={spr:'tbox',hp:16,solid:1,s:.5,loot:1};
PROPS.monitor={anim:['monitor0','monitor1'],s:.58,solid:1,hp:14,crt:1,light:[80,220,255,2.5,85]};

// theme-colored hanging lights + extra breakables, applied after each floor builds
const LIGHT_PAL={office:[180,205,255],gallery:[255,40,200],therapy:[80,220,210],factory:[255,130,40],acid:[227,179,3],foodcourt:[255,100,160],crater:[180,200,255]};
const _build=buildFloor;
buildFloor=function(){decals=[];marks=[];smo=0;_build();dressFloor()};
function dressFloor(){
  // mood: soft distance fade so light pools read, unless a curse already set fog
  if(!FL.fog){FL.fog=fxHigh()?16:22;FL.baseFog=FL.fog}
  const pal=LIGHT_PAL[theme&&theme.id]||[255,200,80];
  const open=[],roomy=[];
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(map[i])continue;open.push(i);
    let ok=1;for(let dy=-1;dy<=1&&ok;dy++)for(let dx=-1;dx<=1;dx++)if(map[(y+dy)*MW+x+dx])ok=0;if(ok)roomy.push(i)}
  const used=new Set(props.map(q=>(q.y|0)*MW+(q.x|0)));
  used.add((P.y|0)*MW+(P.x|0));
  const take=(list,n)=>{const out=[];const L=list.filter(i=>!used.has(i));shuffle(L);for(let k=0;k<n&&k<L.length;k++){used.add(L[k]);out.push(L[k])}return out};
  // hanging / broken fluorescents in corridors and rooms (not solid, so they never block)
  const nL=fxHigh()?5+((run.floor/3)|0):3;
  for(const i of take(open,nL)){const x=i%MW+.5,y=((i/MW)|0)+.5,broken=rnd()<.3;
    lights.push({x,y,r:pal[0],g:pal[1],b:pal[2],R:broken?3.2:4.4,I:broken?90:150,ph:rnd()*6,broken,hang:1})}
  // a couple of warm pools so offices don't go fully cold
  for(const i of take(roomy.length?roomy:open,2)){lights.push({x:i%MW+.5,y:((i/MW)|0)+.5,r:255,g:170,b:60,R:3.6,I:120,ph:rnd()*6,hang:1})}
  // extra breakables: toaster boxes, monitors, a butter barrel — only in open interiors so paths stay clear
  const pool=roomy.filter(i=>!used.has(i)&&Math.hypot(i%MW+.5-P.x,((i/MW)|0)+.5-P.y)>3);
  const nP=isBoss(run.floor)?2:3+((rnd()*2)|0);let placed=0;
  for(const i of shuffle(pool)){if(placed>=nP)break;used.add(i);
    const roll=rnd(),k=roll<.34?'tbox':roll<.62?'monitor':roll<.84?'crate':'barrel';
    addProp(k,i%MW+.5,((i/MW)|0)+.5,{tpl:1});placed++}
  props=fixSolidProps(props,MW,MH,(P.y|0)*MW+(P.x|0));
  // re-bind prop lights (fixSolidProps may have moved some)
  lights=lights.filter(L=>!L.src);for(const p of props)if(p.D.light){const[r,g2,b,R,I]=p.D.light;lights.push({x:p.x,y:p.y,r,g:g2,b,R,I,ph:p.ph,src:p})}
}

// ---------- lighting: broken flickers, Low-quality caps ----------
const _al=activeLights;
activeLights=function(t){_al(t);
  for(let i=0;i<AL.length;i++){const src=lights.find(L=>L.x===AL[i].x&&L.y===AL[i].y);if(src&&src.broken){const blink=((t/90|0)+((src.ph*13)|0))%7;AL[i].k*=blink<5?(.15+Math.random()*.2):(0.7+Math.random()*.3)}}
  const cap=fxHigh()?10:5;if(AL.length>cap)AL.length=cap};
const _flights=floorLights;
floorLights=function(dX,dY,pX,pY){if(!fxHigh()){ // Low: every other scanline, cheaper pools
    if(!AL.length)return;const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY;
    for(let y=Math.max(0,(HZ+8)|0);y<H;y+=2){const rd=(H/2)/(y-HZ);if(rd>11)continue;const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W;let fx=P.x+rd*r0x,fy=P.y+rd*r0y;
      const near=AL.filter(L=>Math.abs(L.x-(P.x+rd*dX))<L.R+rd*1.4&&Math.abs(L.y-(P.y+rd*dY))<L.R+rd*1.4);if(!near.length)continue;
      for(let x=0;x<W;x++,fx+=sx,fy+=sy){let r=0,g=0,b=0;for(const L of near){const dx=fx-L.x,dy=fy-L.y,d2=dx*dx+dy*dy;if(d2>=L.R2)continue;const q=1-Math.sqrt(d2)/L.R,k=q*q*L.k*.45;r+=k*L.r;g+=k*L.g;b+=k*L.b}
        if(r+g+b<3)continue;const i=y*W+x,c=buf[i];buf[i]=(0xff000000|(Math.min(255,((c>>>16)&255)+b)<<16)|(Math.min(255,((c>>>8)&255)+g)<<8)|Math.min(255,(c&255)+r))>>>0}}
    return}
  _flights(dX,dY,pX,pY)};

// ---------- wall decals ----------
const _wallCol=wallCol;
wallCol=function(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick){_wallCol(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick);
  if(!decals.length)return;let wx=side?P.x+pd*rx:P.y+pd*ry;wx-=Math.floor(wx);if((!side&&rx<0)||(side&&ry>0))wx=1-wx;
  const lh=H/pd,st=HZ-lh/2+(op||0)*lh;
  for(const D of decals){if(D.i!==ci||D.side!==side)continue;if(Math.abs(wx-D.u)>.045)continue;
    const y=(st+D.v*lh)|0,sz=D.sz||2,dark=shade(0xff2a2a2a,D.burn||60),chip=0xff80c0e0;
    for(let yy=y;yy<y+sz;yy++)if(yy>=0&&yy<H){buf[yy*W+x]=((yy+x)&1)?chip:dark}}};

// ---------- weapon recoil draw + HUD juice ----------
const _dw=drawWeapon;
drawWeapon=function(rdt){const w=WEAPONS[P.w];P.kick=Math.max(0,(P.kick||0)-rdt*52);const r=P.kick|0,bob=Math.sin(performance.now()*.008)*(P.moving?2:0);
  const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;
  ctx.save();ctx.translate(W/2,H);ctx.rotate(-Math.min(.16,(P.kick||0)*.012+(P.vk||0)*.006));
  ctx.drawImage(WC[P.w],-55-sw*30,-70+r+bob-sw*26);ctx.restore();
  if(P.flash>0){const F=w.flash;if(!F.r)return;const y=(w.fy||H-74)+r-((P.vk||0)*.3),k=P.flash/F.t;
    ctx.globalAlpha=.16*k;ctx.fillStyle=F.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,y,F.r*k+4,0,7);ctx.fill();ctx.fillStyle=F.c;
    for(let i=0;i<10;i++){const a=i*.628+Math.random()*.4,l=F.r*(1.3+Math.random());ctx.fillRect(W/2+Math.cos(a)*l-2,y+Math.sin(a)*l*.7-2,4,4)}
    ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(W/2,y,F.r*1.85*k,0,7);ctx.fill();ctx.globalAlpha=1}};
function drawFX(t,rdt,ox,oy){
  P.vk=Math.max(0,(P.vk||0)-rdt*38);if(P.vak){/* recovered in update */}
  for(const m of marks)m.t-=rdt;marks=marks.filter(m=>m.t>0);
  const cx=W/2+ox,cy=H/2+oy;
  for(const m of marks){const a=Math.min(1,m.t/m.l),s=3+(1-a)*5;ctx.globalAlpha=a;ctx.strokeStyle=m.crit?'#ff00c8':'#00f0ff';ctx.lineWidth=m.crit?2:1.4;
    ctx.beginPath();ctx.moveTo(cx-s,cy-s);ctx.lineTo(cx-s*.3,cy-s*.3);ctx.moveTo(cx+s,cy-s);ctx.lineTo(cx+s*.3,cy-s*.3);
    ctx.moveTo(cx-s,cy+s);ctx.lineTo(cx-s*.3,cy+s*.3);ctx.moveTo(cx+s,cy+s);ctx.lineTo(cx+s*.3,cy+s*.3);ctx.stroke()}
  ctx.globalAlpha=1;
  if(smo>0){const a=Math.min(.28,smo*1.2);ctx.globalAlpha=a;ctx.fillStyle='#00f0ff';ctx.fillRect(0,0,W,6);ctx.fillRect(0,H-6,W,6);ctx.globalAlpha=1}
}

// view-kick recover + shell clinks
const _upd=update;
update=function(dt){if(P.vak){P.a+=P.vak;P.vak*=Math.max(0,1-12*dt);if(Math.abs(P.vak)<.0004)P.vak=0}_upd(dt);
  for(const q of parts){if(q.shell&&q.z===0&&!q.clink){q.clink=1;if(fxHigh())SFX.shell()}}
  if(parts.length>(fxHigh()?560:120))parts.splice(0,parts.length-(fxHigh()?560:120))};

// ---------- settings: EFFECTS HIGH / LOW ----------
const _ds=drawSettings;
drawSettings=function(){_ds();const el=$('setrows');if(!el)return;
  const box=document.createElement('div');box.innerHTML=`<h3>GRAPHICS</h3><div class="row"><span>EFFECTS</span><span><button type="button" id="fxbtn">${fxHigh()?'HIGH':'LOW'}</button></span></div>`;
  const fov=el.querySelector('.row');if(fov&&fov.nextSibling)el.insertBefore(box,fov.nextSibling);else el.insertBefore(box,el.firstChild);
  const b=$('fxbtn');if(b)b.onclick=()=>{saveSet({fx:fxHigh()?'low':'high'});drawSettings()}};

// ---------- test hooks (defineProperty so getters are not invoked at assign time) ----------
Object.assign(TT,{fxHigh,setFx:v=>{saveSet({fx:v});return sets().fx},wallImpact,addDecal,slowMo,viewKick,ejectShell,findCover,thinkTactics,fragPop,tacBark});
function hook(k,g){Object.defineProperty(TT,k,{get:g,configurable:true})}
hook('decals',()=>decals.length);hook('marks',()=>marks.length);hook('shells',()=>parts?parts.filter(q=>q.shell).length:0);
hook('smo',()=>smo);hook('fx',()=>sets().fx||'high');
hook('brokenLights',()=>lights.filter(L=>L.broken).length);hook('hangLights',()=>lights.filter(L=>L.hang).length);
hook('fxProps',()=>props.filter(q=>q.k=='tbox'||q.k=='monitor'||q.k=='barrel'||q.k=='crate').map(q=>q.k));
