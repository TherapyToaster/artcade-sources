// =====================================================================
// v0.9.1 GUNS — recognizable classic FPS viewmodels in the SULFUR/Crypt
// pixel style. Existing slots only: no balance or control changes.
// Parody names, no real brands. Attachments still draw on the model.
// =====================================================================
(function(){
const GUN_VER='0.9.1';

// display names (ids, stats, slots unchanged)
const GNAMES={
  rifle:['CRUMB CANNON','FAT SEMI-AUTO HAND CANNON'],
  shotgun:['BUTTER PUMP','PUMP-ACTION · EIGHT PELLETS'],
  smg:['JAM BURST','COMPACT SMG · +10% CRIT'],
  chain:['THE WHISK','SIX-BARREL BUTTER HOSE'],
  launcher:['BURNT OFFERING','TOAST LAUNCHER · SPLASH 70'],
  rail:['850HP LIGHTBAR','PIERCES EVERYTHING'],
  zapper:['ARC CRISP','ARCS 3 TARGETS · USES CELLS'],
  knife:['BUTTER KNIFE','MELEE · NO AMMO · BREAKS CRATES']
};
for(const w of WEAPONS){const n=GNAMES[w.id];if(n){w.n=n[0];w.d=n[1]}}

// punchier, still-distinct shots (timing of fire itself is unchanged)
function _boom(nT,nP,a,b,c){noise(nT,nP,nP);if(a)tone(a[0],a[1],a[2],a[3],a[4]);if(b)tone(b[0],b[1],b[2],b[3],b[4]);if(c)tone(c[0],c[1],c[2],c[3],c[4])}
SFX.rifle=()=>{_boom(.1,.22, [140,.1,'square',.07,55], [420,.05,'square',.05,180], [70,.12,'sine',.14,30])};
SFX.shotgun=()=>{_boom(.32,.38, [80,.26,'sawtooth',.1,35], [40,.28,'sine',.2,20], [220,.08,'square',.05,90]);setTimeout(()=>{try{tone(240,.04,'square',.05,120);noise(.04,.08,1800)}catch(e){}},90)};
SFX.smg=()=>{_boom(.04,.11, [280,.035,'square',.045,110], [90,.04,'sine',.06,50])};
SFX.chain=()=>{_boom(.05,.12, [60,.05,'sawtooth',.05,35], [900,.02,'square',.03,400])};
SFX.launcher=()=>{_boom(.28,.22, [120,.28,'sawtooth',.08,50], [48,.3,'sine',.2,22], [300,.1,'triangle',.05,80])};
SFX.rail=()=>{tone(1600,.28,'sawtooth',.07,90);noise(.2,.2,5200);tone(50,.4,'sine',.22,22);tone(2400,.08,'square',.04,400)};
SFX.zap=()=>{tone(2200,.14,'sawtooth',.06,280);noise(.12,.14,7500);tone(80,.16,'sine',.1,40)};
SFX.knife=()=>{noise(.07,.12,5200);tone(980,.07,'triangle',.05,280);tone(400,.08,'sine',.05,200)};

// ---------- pixel bake ----------
const CH='#c8d0d4', ST='#8a9098', DK='#2a2c32', WD='#6b3a14', GD='#e3b303',
      OR='#ff8a00', CY='#00f0ff', PK='#ff00c8', SK='#f0e8d8', BK='#111216', RD='#ff3050';
function bake(w,h,fn,opt){const c=mk(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);fn(g,w,h);return hdCanvas(c,Object.assign({epx:false,shade:true,ink:true,diag:true},opt||{})).canvas()}
function rr(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function hx(g,x,y,c,s){g.fillStyle=c;g.fillRect(x,y,s||2,s||2)}
function hand(g,x,y,flip){const s=flip?-1:1;g.fillStyle=SK;rr(g,x-8,y,16,10,2,SK);
  for(let k=0;k<4;k++)rr(g,x-8+k*4.1,y-6,3.2,8,1,SK);
  rr(g,x+(flip?-14:9),y-2,5,8,1,SK);
  g.fillStyle='#4a5a66';for(let k=0;k<4;k++)g.fillRect(x-7+k*4.1,y-2,3,1);
  g.fillStyle=CY;g.fillRect(x-8,y+10,16,3);
  rr(g,x-4,y+13,8,16,2,SK)}
function charm(g,x,y){g.strokeStyle=GD;g.lineWidth=1;g.beginPath();g.moveTo(x,y-8);g.lineTo(x,y-1);g.stroke();
  rr(g,x-4,y-1,8,8,2,GD);g.fillStyle=BK;g.fillRect(x-2,y+1,1,2);g.fillRect(x+1,y+1,1,2);g.fillRect(x-1,y+4,2,1)}
function screw(g,x,y){g.fillStyle=ST;g.fillRect(x,y,3,3);g.fillStyle=BK;g.fillRect(x+1,y+1,1,1)}
function slot(g,x,y,w,h){g.fillStyle=BK;g.fillRect(x,y,w,h);g.fillStyle=ST;g.fillRect(x,y,w,1)}

// each baker paints a 240x160 viewmodel, barrel toward the top, grip near bottom
const MUZ={}; // muzzle in sprite space
const EJT={}; // ejection port
const MAGP={}; // mag top-left in sprite space (for drop / ext)
function mark(id,muzzle,eject,mag){MUZ[id]=muzzle;EJT[id]=eject;MAGP[id]=mag}

function drawPistol(g,anim){
  // 3/4 side, barrel up, slight left lean already in the boxes
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  // rear grip (wood)
  rr(g,118,96,28,50,3,WD);g.fillStyle='#4a240c';g.fillRect(118,112,4,34);g.fillStyle=GD;g.fillRect(122,108,20,3);
  // trigger guard + trigger
  g.fillStyle=DK;g.fillRect(108,94,16,18);g.fillStyle=BK;g.fillRect(112,98,10,12);g.fillStyle=GD;g.fillRect(116,102,4,10);
  // receiver under the slide
  rr(g,108,48,36,52,2,ST);
  // slide (racks back on fire)
  g.save();g.translate(0,sl*16);
  rr(g,106,10,40,62,3,CH);
  g.fillStyle='#e8eef2';g.fillRect(108,12,36,6);
  g.fillStyle=ST;for(let y=22;y<56;y+=5)g.fillRect(108,y,8,3);
  // toaster-vent personality — thin slots, not a toaster body
  for(let i=0;i<3;i++)slot(g,128,20+i*8,14,3);
  g.fillStyle=GD;g.fillRect(122,14,8,3);g.fillStyle=OR;g.fillRect(124,12,4,2);
  // barrel + muzzle brake
  rr(g,116,0,20,16,1,ST);
  g.fillStyle=DK;g.fillRect(118,0,16,4);g.fillStyle=BK;g.fillRect(122,-2,8,6);
  g.fillStyle=CH;g.fillRect(114,2,4,8);g.fillRect(132,2,4,8);
  // front sight
  g.fillStyle=GD;g.fillRect(124,0,4,5);
  g.restore();
  // hammer
  rr(g,140,88,8,10,1,DK);
  // mag (hangs below, longer if ext)
  const mh=28+(ext?16:0);
  rr(g,112,118+magY,18,mh,2,DK);
  g.fillStyle=GD;g.fillRect(114,118+magY,14,3);
  g.fillStyle=ST;for(let y=124;y<118+mh-2;y+=4)g.fillRect(114,y+magY,14,1);
  // skull plate + charm
  rr(g,122,128,14,14,2,GD);g.fillStyle=BK;g.fillRect(125,132,2,2);g.fillRect(131,132,2,2);g.fillRect(127,136,4,2);
  charm(g,150,150);
  // hands: support under trigger, firing hand on grip
  hand(g,100,112,true);hand(g,148,118,false);
  screw(g,114,70);screw(g,138,70);
}
function drawShotgun(g,anim){
  const pump=anim&&anim.pump||0, shell=anim&&anim.shell||0, ext=anim&&anim.ext||0;
  // pump 0..1: 0-0.45 retract toward grip, 0.45-1 slam forward
  const pY=pump<=0?0:pump<.45?pump/.45*22:(1-(pump-.45)/.55)*22;
  // stock
  rr(g,116,108,36,44,4,WD);g.fillStyle='#4a240c';g.fillRect(116,120,6,32);g.fillStyle=GD;g.fillRect(122,118,24,3);
  // receiver
  rr(g,108,62,40,52,2,ST);
  g.fillStyle=DK;g.fillRect(112,70,32,8);
  // ejection port + gold shell peek
  g.fillStyle=BK;g.fillRect(140,72,8,14);if(!shell){g.fillStyle=GD;g.fillRect(141,74,6,10);g.fillStyle=OR;g.fillRect(141,74,6,2)}
  // trigger
  g.fillStyle=DK;g.fillRect(112,100,14,16);g.fillStyle=BK;g.fillRect(115,104,8,10);g.fillStyle=GD;g.fillRect(118,108,3,8);
  // barrels (side-by-side, long)
  rr(g,114,2,14,66,1,CH);rr(g,130,2,14,66,1,CH);
  g.fillStyle=BK;g.fillRect(117,0,8,6);g.fillRect(133,0,8,6);
  g.fillStyle=GD;g.fillRect(122,2,4,4); // bead
  // pump forend (wood), slides
  g.save();g.translate(0,pY);
  rr(g,108,36,44,22,3,WD);
  g.fillStyle='#4a240c';for(let i=0;i<5;i++)g.fillRect(112+i*8,40,5,14);
  g.fillStyle=GD;g.fillRect(110,44,40,2);
  g.restore();
  // sidesaddle shells
  const n=ext?6:4;for(let i=0;i<n;i++){const y=78+i*8;g.fillStyle=GD;g.fillRect(100,y,10,6);g.fillStyle=OR;g.fillRect(100,y,3,6);g.fillStyle=CH;g.fillRect(108,y+1,2,4)}
  charm(g,156,148);
  hand(g,96,108,true); // front on pump — draw after pump so it follows? keep planted on pump
  // front hand rides the pump
  g.save();g.translate(0,pY);hand(g,100,50,true);g.restore();
  hand(g,150,120,false);
}
function drawSMG(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  // folding stock
  g.fillStyle=DK;g.fillRect(132,96,28,6);g.fillRect(154,96,6,28);rr(g,148,118,14,10,2,DK);
  // receiver
  rr(g,108,48,40,56,2,DK);
  g.fillStyle=PK;g.fillRect(108,48,40,3);
  g.fillStyle=CY;g.fillRect(108,72,40,2);
  // glitch ticks (small)
  g.fillStyle=CY;g.fillRect(112,54,6,2);g.fillStyle=PK;g.fillRect(136,58,4,2);
  // charging handle / bolt
  g.save();g.translate(0,sl*10);
  g.fillStyle=CH;g.fillRect(144,52,10,6);
  g.restore();
  // barrel + flash hider
  rr(g,118,8,20,44,1,ST);
  g.fillStyle=DK;g.fillRect(116,2,24,10);g.fillStyle=BK;g.fillRect(122,0,12,6);
  // mag well + mag
  const mh=32+(ext?14:0);
  rr(g,118,100,22,12,1,ST);
  rr(g,120,108+magY,18,mh,2,DK);
  g.fillStyle=GD;g.fillRect(122,108+magY,14,3);
  g.fillStyle=ST;for(let y=114;y<108+mh-2;y+=4)g.fillRect(122,y+magY,14,1);
  // trigger
  g.fillStyle=GD;g.fillRect(116,96,4,10);
  charm(g,154,150);
  hand(g,100,96,true);hand(g,146,112,false);
}
function drawChain(g,anim){
  // housing; barrels are drawn live, tight on the front of the motor
  rr(g,96,46,64,72,4,ST);
  g.fillStyle=DK;g.fillRect(104,54,48,20);
  g.fillStyle=GD;g.fillRect(96,66,64,4);
  g.fillStyle=CY;g.fillRect(104,56,48,3);
  for(let i=0;i<4;i++)slot(g,112+i*10,74,6,12);
  // carry handle
  g.fillStyle=DK;g.fillRect(118,38,20,12);g.fillRect(122,32,12,8);
  // ammo box + belt start
  rr(g,86,100,22,36,2,DK);g.fillStyle=GD;g.fillRect(88,104,18,4);
  for(let i=0;i<5;i++){g.fillStyle=GD;g.fillRect(92,112+i*4,10,3);g.fillStyle=OR;g.fillRect(92,112+i*4,3,3)}
  // grips
  rr(g,108,116,16,28,2,WD);rr(g,140,116,16,28,2,WD);
  charm(g,164,148);
  hand(g,92,122,true);hand(g,156,122,false);
}
function drawLauncher(g,anim){
  const load=anim&&anim.slide||0;
  // shoulder pad / stock
  rr(g,114,108,40,42,5,WD);g.fillStyle='#4a240c';g.fillRect(114,120,6,30);
  // fat tube
  rr(g,100,16,56,96,8,CH);
  g.fillStyle=ST;g.fillRect(100,48,56,4);
  g.fillStyle=DK;g.fillRect(108,24,40,56);
  // inner toast rocket (slides back on fire / in on reload)
  g.save();g.translate(0,load*20);
  rr(g,114,8,28,28,3,'#e8b860');g.fillStyle=OR;g.fillRect(120,8,16,8);g.fillStyle='#7a4410';g.fillRect(122,20,12,8);
  g.restore();
  // muzzle ring
  g.fillStyle=DK;g.fillRect(104,2,48,12);g.fillStyle=BK;g.fillRect(116,0,24,8);
  g.fillStyle=OR;g.fillRect(100,56,56,3);
  // sight
  g.fillStyle=GD;g.fillRect(124,12,8,6);
  // handle + trigger
  rr(g,118,96,20,18,2,DK);g.fillStyle=GD;g.fillRect(126,102,4,12);
  charm(g,158,148);
  hand(g,100,108,true);hand(g,152,118,false);
}
function drawRail(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  // long precision body
  rr(g,110,20,32,100,2,ST);
  for(let y=24;y<110;y+=4){g.fillStyle=y%8?CH:'#a8b0b4';g.fillRect(112,y,28,2)}
  // glowing rails
  g.fillStyle='#ffffff';g.fillRect(110,20,32,5);g.fillStyle=CY;g.fillRect(108,28,2,80);g.fillRect(140,28,2,80);
  // muzzle
  g.fillStyle=CH;g.fillRect(114,4,24,18);g.fillStyle='#fff';g.fillRect(120,0,12,8);
  // cell pack as mag
  const mh=22+(ext?10:0);
  rr(g,116,108+magY,24,mh,2,DK);
  g.fillStyle=CY;g.fillRect(118,110+magY,20,3);
  g.fillStyle=GD;g.font='bold 7px monospace';g.fillText('850',116,96);
  // stock
  rr(g,118,128,28,24,3,WD);
  charm(g,154,150);
  hand(g,100,112,true);hand(g,148,118,false);
  g;sl;
}
function drawZapper(g,anim){
  const magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  rr(g,108,50,40,62,4,'#0b1a22');
  g.fillStyle='#14324a';g.fillRect(112,56,32,40);
  for(let y=60;y<92;y+=6){g.fillStyle=CY;g.fillRect(114,y,28,2)}
  // coils at the muzzle (two prongs)
  g.fillStyle=ST;g.fillRect(114,16,8,36);g.fillRect(134,16,8,36);
  g.fillStyle=CY;g.fillRect(112,8,12,12);g.fillRect(132,8,12,12);
  g.fillStyle='#fff';g.fillRect(116,10,4,4);g.fillRect(136,10,4,4);
  // pack
  const mh=20+(ext?10:0);
  rr(g,116,112+magY,24,mh,2,DK);g.fillStyle=CY;g.fillRect(118,114+magY,20,3);
  rr(g,118,128,28,24,3,WD);
  charm(g,154,150);
  hand(g,100,110,true);hand(g,148,118,false);
}
function drawKnife(g){
  g.save();g.translate(150,130);g.rotate(-.42);
  // blade
  g.fillStyle=CH;g.beginPath();g.moveTo(0,-90);g.lineTo(14,-20);g.lineTo(-6,-16);g.closePath();g.fill();
  g.fillStyle='#fff';g.fillRect(2,-80,3,50);
  // butter on the blade
  g.fillStyle=GD;g.fillRect(-2,-60,12,16);g.fillStyle=OR;g.fillRect(0,-48,4,6);
  // drips
  g.fillStyle=GD;g.fillRect(2,-40,3,8);g.fillRect(8,-36,2,10);
  // handle
  rr(g,-8,-18,18,44,3,WD);g.fillStyle=GD;g.fillRect(-8,-6,18,3);
  g.restore();
  hand(g,142,118,false);
  charm(g,168,148);
}

function bakeGun(id,anim){
  return bake(240,160,g=>{
    if(id=='rifle')drawPistol(g,anim);
    else if(id=='shotgun')drawShotgun(g,anim);
    else if(id=='smg')drawSMG(g,anim);
    else if(id=='chain')drawChain(g,anim);
    else if(id=='launcher')drawLauncher(g,anim);
    else if(id=='rail')drawRail(g,anim);
    else if(id=='zapper')drawZapper(g,anim);
    else if(id=='knife')drawKnife(g);
    else drawPistol(g,anim);
  });
}

// rest pose + a few baked overlays
const GUN={};
for(const w of WEAPONS){
  GUN[w.id]={body:bakeGun(w.id,{slide:0,pump:0,magY:0,ext:0}),
             bodyExt:bakeGun(w.id,{slide:0,pump:0,magY:0,ext:1})};
}
// replace WC with larger detailed canvases (test_v090 wants width>=200)
for(let i=0;i<WEAPONS.length;i++)WC[i]=GUN[WEAPONS[i].id].body;

// muzzle / eject / mag anchors in 240x160 space (tuned to the drawings)
mark('rifle',{x:126,y:6},{x:148,y:40},{x:112,y:118});
mark('shotgun',{x:128,y:4},{x:148,y:76},{x:100,y:78});
mark('smg',{x:128,y:4},{x:148,y:52},{x:120,y:108});
mark('chain',{x:128,y:8},{x:96,y:110},{x:86,y:100});
mark('launcher',{x:128,y:4},{x:128,y:20},{x:114,y:8});
mark('rail',{x:126,y:2},{x:140,y:50},{x:116,y:108});
mark('zapper',{x:128,y:8},{x:128,y:20},{x:116,y:112});
mark('knife',{x:110,y:20},{x:140,y:80},{x:0,y:0});

// pickup / swap icons — recognizable side silhouettes
function iconOf(id){
  const c=mk(64,64),g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.strokeStyle=GD;g.lineWidth=1.5;g.beginPath();g.ellipse(32,58,20,4,0,0,7);g.stroke();
  g.save();g.translate(8,16);
  if(id=='rifle'){rr(g,8,18,18,22,2,WD);rr(g,10,4,16,22,2,CH);g.fillStyle=DK;g.fillRect(14,0,8,8);g.fillStyle=GD;g.fillRect(16,0,4,4);rr(g,12,36,10,16,1,DK)}
  else if(id=='shotgun'){g.fillStyle=CH;g.fillRect(20,0,6,28);g.fillRect(28,0,6,28);rr(g,16,20,22,12,2,WD);rr(g,18,30,20,16,3,WD)}
  else if(id=='smg'){rr(g,12,10,24,16,2,DK);g.fillStyle=PK;g.fillRect(12,10,24,2);g.fillStyle=ST;g.fillRect(20,2,8,10);rr(g,20,24,8,18,1,DK);g.fillStyle=CY;g.fillRect(14,16,10,2)}
  else if(id=='chain'){rr(g,14,20,24,18,3,ST);g.fillStyle=DK;for(let k=0;k<6;k++){const a=k*Math.PI/3;g.fillRect(24+Math.cos(a)*8,16+Math.sin(a)*8,4,10)}g.fillStyle=GD;g.fillRect(14,26,24,3)}
  else if(id=='launcher'){rr(g,14,4,24,36,6,CH);g.fillStyle=OR;g.fillRect(20,2,12,8);rr(g,18,36,16,12,2,WD)}
  else if(id=='rail'){rr(g,22,0,8,40,1,ST);g.fillStyle=CY;g.fillRect(20,8,2,28);g.fillRect(30,8,2,28);g.fillStyle=GD;g.font='bold 6px monospace';g.fillText('850',16,48)}
  else if(id=='zapper'){rr(g,16,16,20,22,3,'#0b1a22');g.fillStyle=CY;g.fillRect(18,8,6,12);g.fillRect(28,8,6,12);g.fillRect(18,20,16,2)}
  else if(id=='knife'){g.fillStyle=CH;g.beginPath();g.moveTo(20,2);g.lineTo(28,28);g.lineTo(16,30);g.fill();g.fillStyle=GD;g.fillRect(16,20,10,6);rr(g,16,30,12,16,2,WD)}
  g.restore();
  try{return texFromCanvas(c,{shade:true,ink:true,diag:true})}catch(e){return null}
}
for(const w of WEAPONS){const T=iconOf(w.id);if(T)SPR['w_'+w.id]=T}

// ---------- pose / swap announce ----------
function announceWep(force){const w=WEAPONS[P.w];if(!w)return;if(!force&&announceWep._i===P.w)return;announceWep._i=P.w;P.wNameT=1.2;try{msg(w.n+' — '+w.d)}catch(e){}}
const _cy=cycleWeapon;cycleWeapon=function(d){_cy(d);announceWep(true)};
const _sel=selWeapon;selWeapon=function(k){_sel(k);announceWep()};
const _gwG=giveWeapon;giveWeapon=function(w,fromFloor){const r=_gwG(w,fromFloor);announceWep._i=null;announceWep(true);return r};

const _fireG=fire;
fire=function(){
  const w=WEAPONS[P.w],f0=P.flash||0,s0=P.swing||0;
  _fireG();
  const did=(P.flash||0)>f0||(P.swing||0)>s0;
  if(!did)return;
  if(w.id=='rifle'||w.id=='smg'||w.id=='rail')P.slide=1;
  if(w.id=='shotgun')P.pump=1;
  if(w.id=='launcher')P.slide=1;
  if(w.id=='chain')P.spinV=Math.max(P.spinV||0,22);
  vmCasing(w);
};

function vmCasing(w){
  if(w.kind=='melee')return;
  const kind=w.id=='shotgun'?'shell':w.id=='launcher'?'toast':w.id=='rail'||w.id=='zapper'?'cell':'brass';
  P.vmCas=P.vmCas||[];const e=EJT[w.id]||{x:140,y:50};
  P.vmCas.push({x:e.x,y:e.y,vx:40+Math.random()*50,vy:-30-Math.random()*40,rot:Math.random()*6,rv:(Math.random()-.3)*8,t:.45,kind});
  if(P.vmCas.length>12)P.vmCas.shift();
}

// unique idle sway
const SWAY={
  rifle:{ax:1.4,ay:2.0,fx:.0017,fy:.0023,r:.01},
  shotgun:{ax:2.0,ay:2.6,fx:.0014,fy:.0018,r:.014},
  smg:{ax:1.1,ay:1.5,fx:.0026,fy:.0032,r:.008},
  chain:{ax:1.2,ay:1.4,fx:.0035,fy:.004,r:.006},
  launcher:{ax:2.2,ay:2.4,fx:.0012,fy:.0015,r:.016},
  rail:{ax:.7,ay:.9,fx:.001,fy:.0014,r:.004},
  zapper:{ax:1.6,ay:1.2,fx:.0045,fy:.003,r:.012},
  knife:{ax:1.8,ay:2.2,fx:.002,fy:.0024,r:.02}
};

function attOf(){return{scope:typeof hasAtt==='function'&&hasAtt('scope'),ext:typeof hasAtt==='function'&&hasAtt('extmag'),butter:typeof hasAtt==='function'&&hasAtt('butter')}}

function drawAtts(ctx,id,gx,gy,sc,att,t){
  if(att.scope){
    const sx=(id=='shotgun'?124:id=='chain'?122:116)*sc, sy=(id=='shotgun'||id=='chain'?18:8)*sc;
    ctx.fillStyle='#0b0a0f';ctx.fillRect(gx+sx,gy+sy,34*sc,10*sc);
    ctx.fillStyle=CY;ctx.fillRect(gx+sx+2*sc,gy+sy+2*sc,22*sc,6*sc);
    ctx.fillStyle='#ecfdff';ctx.beginPath();ctx.arc(gx+sx+30*sc,gy+sy+5*sc,6*sc,0,7);ctx.fill();
    ctx.fillStyle='#0b0a0f';ctx.beginPath();ctx.arc(gx+sx+30*sc,gy+sy+5*sc,3*sc,0,7);ctx.fill();
  }
  if(att.butter){
    const bx=(id=='knife'?160:86)*sc, by=(id=='knife'?70:70)*sc;
    ctx.fillStyle=GD;ctx.fillRect(gx+bx,gy+by,12*sc,10*sc);
    ctx.fillStyle=OR;ctx.fillRect(gx+bx+2*sc,gy+by-5*sc,8*sc,6*sc);
    ctx.globalAlpha=.5;ctx.fillStyle=GD;
    for(let i=0;i<3;i++)ctx.fillRect(gx+bx+(2+i*3)*sc,gy+by+(12+((t/80+i)|0)%5)*sc,2*sc,3*sc);
    ctx.globalAlpha=1;
  }
}

function drawBarrels(ctx,gx,gy,sc,ang){
  // six barrels clustered at the FRONT of the motor housing
  const cx=gx+128*sc, cy=gy+44*sc;
  for(let i=0;i<6;i++){
    const a=ang+i*Math.PI/3, x=cx+Math.cos(a)*12*sc, y=cy+Math.sin(a)*7*sc;
    ctx.fillStyle=i%2?ST:DK;
    ctx.fillRect(x-4*sc,y-34*sc,8*sc,36*sc);
    ctx.fillStyle=BK;ctx.fillRect(x-2.5*sc,y-36*sc,5*sc,6*sc);
  }
  ctx.fillStyle=GD;ctx.beginPath();ctx.arc(cx,cy,8*sc,0,7);ctx.fill();
  ctx.fillStyle=DK;ctx.beginPath();ctx.arc(cx,cy,3*sc,0,7);ctx.fill();
}

function drawCasings(ctx,gx,gy,sc,dt){
  const L=P.vmCas;if(!L||!L.length)return;
  for(let i=L.length-1;i>=0;i--){
    const c=L[i];c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=180*dt;c.rot+=c.rv*dt;
    if(c.t<=0){L.splice(i,1);continue}
    ctx.save();ctx.globalAlpha=Math.min(1,c.t*3);ctx.translate(gx+c.x*sc,gy+c.y*sc);ctx.rotate(c.rot);
    if(c.kind=='shell'){ctx.fillStyle=GD;ctx.fillRect(-5*sc,-2.5*sc,10*sc,5*sc);ctx.fillStyle=OR;ctx.fillRect(-5*sc,-2.5*sc,3*sc,5*sc)}
    else if(c.kind=='toast'){ctx.fillStyle='#e8b860';ctx.fillRect(-6*sc,-4*sc,12*sc,8*sc);ctx.fillStyle=OR;ctx.fillRect(-6*sc,-4*sc,12*sc,2*sc)}
    else if(c.kind=='cell'){ctx.fillStyle=CY;ctx.fillRect(-4*sc,-3*sc,8*sc,6*sc)}
    else{ctx.fillStyle=GD;ctx.fillRect(-4*sc,-1.5*sc,8*sc,3*sc);ctx.fillStyle='#c8a000';ctx.fillRect(2*sc,-1.5*sc,2*sc,3*sc)}
    ctx.restore();
  }
  ctx.globalAlpha=1;
}

const _dwG=drawWeapon;
drawWeapon=function(rdt){
  const w=WEAPONS[P.w];if(!w)return;
  P.kick=Math.max(0,(P.kick||0)-rdt*52);
  const r=P.kick|0, id=w.id, now=performance.now(), S=SWAY[id]||SWAY.rifle;
  const buzz=id=='zapper'?Math.sin(now*.06)*1.2:0;
  const spinShake=(id=='chain'&&(P.spinV||0)>2)?((P.spinV||0)*.04):0;
  const bobX=Math.sin(now*S.fx)*S.ax+buzz+spinShake*(Math.random()-.5);
  const bobY=Math.sin(now*S.fy)*S.ay+(P.moving?Math.sin(now*.008)*2:0);
  const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;
  // anim decays
  if(P.slide>0)P.slide=Math.max(0,P.slide-rdt*(id=='launcher'?3.2:8));
  if(P.pump>0)P.pump=Math.max(0,P.pump-rdt*2.8);
  P.spin=(P.spin||0)+(P.spinV||0)*rdt;
  if((P.flash||0)>0&&id=='chain')P.spinV=Math.max(P.spinV||0,18);
  P.spinV=Math.max(0,(P.spinV||0)-rdt*((P.flash||0)>0?1.5:9));
  if(P.wNameT>0)P.wNameT=Math.max(0,P.wNameT-rdt);

  const att=attOf();
  // reload choreography
  let drop=0,tilt=0,magY=0,slide=P.slide||0,pump=P.pump||0;
  if(P.relT>0&&P.relD){
    const u=1-P.relT/P.relD;
    if(id=='shotgun'){
      tilt=.12;drop=8;
      // insert shells mid-reload, pump at the end
      if(u>.15&&u<.8){/* shell goes in — tilt a bit */}
      if(u>.8)pump=Math.min(1,(u-.8)/.2);
    }else if(id=='launcher'){
      if(u<.35){drop=u/.35*16;tilt=u/.35*.2;slide=u/.35}
      else if(u<.7){drop=16;tilt=.2;slide=1}
      else{drop=16-(u-.7)/.3*16;tilt=.2-(u-.7)/.3*.2;slide=1-(u-.7)/.3}
    }else{
      if(u<.28){drop=u/.28*18;tilt=u/.28*.16}
      else if(u<.6){drop=18;tilt=.16;magY=(u-.28)/.32*30}
      else if(u<.85){drop=18-(u-.6)/.25*18;tilt=.16-(u-.6)/.25*.16;magY=30-(u-.6)/.25*30;slide=1}
      else{drop=0;tilt=0;slide=1-(u-.85)/.15}
    }
  }

  // lower-right FPS pose, barrel aimed up-left at the crosshair (same language as the knife)
  const k=(H/200)*1.12;
  const dw=240*k*.68, dh=160*k*.68;
  ctx.save();
  ctx.translate(W/2+42*k+bobX, H+4*k+bobY);
  ctx.rotate(-0.40-Math.min(.24,(P.kick||0)*.012+(P.vk||0)*.006)-tilt-sw*.35+(Math.sin(now*S.fx)*S.r));
  ctx.imageSmoothingEnabled=false;
  const gx=-dw*.20-sw*28*k, gy=-dh+r*k*.55+drop-sw*22*k;
  const spr=(att.ext&&GUN[id].bodyExt)||GUN[id].body;
  ctx.drawImage(spr,gx,gy,dw,dh);
  const sc=dw/240;
  if(id=='chain')drawBarrels(ctx,gx,gy,sc,P.spin||0);
  // live pump/slide already baked only at rest — overlay moving pump for shotgun if mid-anim
  if(id=='shotgun'&&(pump>0)){
    // dark smear of the wood forend sliding (body is rest pose; extra forend on top)
    const pY=(pump<=0?0:pump<.45?pump/.45*22:(1-(pump-.45)/.55)*22)*sc;
    ctx.fillStyle=WD;ctx.fillRect(gx+108*sc,gy+36*sc+pY,44*sc,22*sc);
    ctx.fillStyle='#4a240c';for(let i=0;i<5;i++)ctx.fillRect(gx+(112+i*8)*sc,gy+40*sc+pY,5*sc,14*sc);
  }
  drawAtts(ctx,id,gx,gy,sc,att,now);
  // dropping mag during reload
  if(magY>0&&MAGP[id]){
    const m=MAGP[id];
    ctx.fillStyle='#0b0a0f';ctx.fillRect(gx+m.x*sc,gy+(m.y+magY)*sc,16*sc,22*sc);
    ctx.fillStyle=GD;ctx.fillRect(gx+(m.x+1)*sc,gy+(m.y+magY)*sc,14*sc,3*sc);
  }
  drawCasings(ctx,gx,gy,sc,rdt);
  // muzzle flash in viewmodel space so it sits on the barrel tip
  let flashed=false;
  if(P.flash>0){
    const F=w.flash;
    if(F&&F.r){
      const m=MUZ[id]||{x:128,y:6}, q=P.flash/F.t, mx=gx+m.x*sc, my=gy+m.y*sc;
      ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(mx,my,F.r*(H/200)*1.15*q+4,0,7);ctx.fill();
      ctx.fillStyle=F.c;
      const rays=id=='smg'||id=='chain'?14:10;
      for(let i=0;i<rays;i++){const a=i*(6.28/rays)+Math.random()*.4,l=F.r*(H/200)*1.15*(1.3+Math.random());ctx.fillRect(mx+Math.cos(a)*l-2,my+Math.sin(a)*l*.7-2,4,4)}
      ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(mx,my,F.r*(H/200)*1.15*1.85*q,0,7);ctx.fill();ctx.globalAlpha=1;
      flashed=F;
    }
  }
  ctx.restore();

  if(flashed){const q=P.flash/flashed.t;ctx.globalAlpha=.16*q;ctx.fillStyle=flashed.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}

  if(P.relT>0){ctx.fillStyle=GD;ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-8);ctx.textAlign='left'}
  if(P.wNameT>0){
    const a=Math.min(1,P.wNameT*3, (P.wNameT<.25?P.wNameT/.25:1));
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle=GD;ctx.font=Math.max(8,Math.round(11*H/200))+'px monospace';ctx.textAlign='center';
    ctx.fillText(w.n,W/2,H*0.58);ctx.fillStyle='#ecfdff';ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';ctx.fillText(w.d,W/2,H*0.58+Math.round(10*H/200));
    ctx.textAlign='left';ctx.restore();
  }
};

if(typeof TT==='object'){TT.gunVer=GUN_VER;TT.GUN=GUN;TT.GNAMES=GNAMES;TT.announceWep=announceWep}
})();
