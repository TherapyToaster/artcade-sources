// v0.11.1 — first-person viewmodels (foreshortened, from behind/slightly
// above, barrel toward the crosshair). Mr. Toasty gloved hands clearly
// gripping. Recoil animates the gun only — no camera kick, yaw, or
// shot-shake. SMALL default (~28–32% view height, ~15% closer in v0.11.2) / NORMAL in GRAPHICS.
(function(){
const GUN_VER='0.11.2';
function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?0.46:1}

const ST='#5a6268', DK='#2a2e32', HL='#8a8c84',
      WD='#5a3820', WD2='#3d2414', WD3='#7a5230',
      BR='#b8924a', BR2='#8a6a32', CU='#8a5a38', CU2='#6a3a28',
      BT='#c4a44a', CY='#00f0ff', NV='#0a1430', BK='#12100e', RS='#5a3a28',
      GLV='#e8dcc8', GLV2='#c4b49a', GLV3='#8a7060', GOLD='#e3b303';

function bake(w,h,fn){const c=mk(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);fn(g,w,h);return hdCanvas(c,{epx:false,shade:true,ink:true,diag:true}).canvas()}
function rr(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function scratch(g,x,y,w,h,n){g.fillStyle=HL;for(let i=0;i<n;i++){const sx=x+((i*13+7)%Math.max(1,w)),sy=y+((i*9+3)%Math.max(1,h));g.fillRect(sx,sy,1+(i%3),1)}}
function grime(g,x,y,w,h,n){g.fillStyle=RS;for(let i=0;i<n;i++){const sx=x+((i*17+5)%Math.max(1,w)),sy=y+((i*11+2)%Math.max(1,h));g.fillRect(sx,sy,1+(i%2),1+(i%2))}}
function trap(g,x0,y0,w0,x1,y1,w1,c){g.fillStyle=c;g.beginPath();g.moveTo(x0-w0/2,y0);g.lineTo(x0+w0/2,y0);g.lineTo(x1+w1/2,y1);g.lineTo(x1-w1/2,y1);g.closePath();g.fill()}
function muzzle(g,x,y,rx,ry){g.fillStyle=DK;g.beginPath();g.ellipse(x,y,rx,ry||rx*.72,0,0,7);g.fill();g.fillStyle=BK;g.beginPath();g.ellipse(x,y,rx*.55,(ry||rx*.72)*.5,0,0,7);g.fill();g.fillStyle=HL;g.globalAlpha=.35;g.beginPath();g.ellipse(x,y-ry*.2,rx*.7,(ry||rx*.72)*.25,0,0,7);g.fill();g.globalAlpha=1}

// Mr. Toasty gloves: cream leather, navy cuff, cyan trim, gold knuckle stitch
function sleeve(g,x,y,ang,len,wid){
  g.save();g.translate(x,y);g.rotate(ang);
  rr(g,-wid/2,0,wid,len,4,NV);g.fillStyle=CY;g.fillRect(-wid/2,0,wid,3);
  g.fillStyle='#1a2a50';g.fillRect(-wid/2+2,6,wid-4,len-8);
  g.restore();
}
function gloveBack(g,x,y,s,flip){
  g.save();g.translate(x,y);g.scale(flip?-s:s,s);
  // cuff
  rr(g,-13,10,26,14,3,NV);g.fillStyle=CY;g.fillRect(-13,10,26,2);
  // palm / back
  rr(g,-14,-6,28,20,6,GLV);g.fillStyle=GLV2;g.fillRect(-12,4,24,4);
  // gold knuckle stitches
  for(let i=0;i<4;i++){g.fillStyle=GOLD;g.fillRect(-10+i*6,-2,4,2);g.fillStyle=GLV3;g.fillRect(-9+i*6,0,2,1)}
  // curled fingers (toward us slightly)
  for(let i=0;i<4;i++){rr(g,-12+i*6,-16,5,14,2,GLV);g.fillStyle=GLV3;g.fillRect(-11+i*6,-16,3,2)}
  // thumb
  rr(g,10,-4,10,16,4,GLV);g.fillStyle=GLV3;g.fillRect(12,-2,6,2);
  g.restore();
}
function triggerFinger(g,x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);
  rr(g,-2,-10,5,16,2,GLV);g.fillStyle=GLV3;g.fillRect(-1,-10,3,2);
  g.restore();
}

// support hand (left) higher/smaller = farther up the gun
function handLeft(g,x,y,s){sleeve(g,x+6,y+10,.2,36,16*s);gloveBack(g,x,y,s,true)}
function handRight(g,x,y,s){sleeve(g,x-4,y+14,-.12,44,18*s);gloveBack(g,x,y,s,false)}
function handKnife(g,x,y,s){sleeve(g,x-8,y+18,-.2,50,20*s);gloveBack(g,x,y,s,false)}

function woodTrap(g,x0,y0,w0,x1,y1,w1){trap(g,x0,y0,w0,x1,y1,w1,WD);trap(g,x0,y0,w0*.7,x1,y1,w1*.7,WD2)}
function steelTrap(g,x0,y0,w0,x1,y1,w1){trap(g,x0,y0,w0,x1,y1,w1,ST);g.fillStyle=HL;g.globalAlpha=.25;trap(g,x0-w0*.15,y0,w0*.35,x1-w1*.15,y1,w1*.35,HL);g.globalAlpha=1;g.fillStyle=DK;trap(g,x0,y0,w0,x0,y0+2,w0*.98,DK)}

// ---------- weapons: rear/above, barrel to top-center ----------
function drawPistol(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  // support hand wraps the front of the grip (two-handed pistol)
  if(magY<=0)handLeft(g,96,108,.82);
  // slide / barrel going away
  g.save();g.translate(0,-sl*10);
  steelTrap(g,128,72,46,118,12,16);
  // rear serrations (near)
  g.fillStyle=DK;for(let i=0;i<6;i++)g.fillRect(110+i*6,62,3,10);
  g.fillStyle=HL;g.fillRect(112,58,32,2);
  // ejection port top-right of slide
  g.fillStyle=BK;g.fillRect(138,40,14,16);
  // front sight
  g.fillStyle=BR;g.fillRect(116,10,6,5);
  muzzle(g,118,8,8,6);
  g.restore();
  // receiver
  steelTrap(g,132,108,52,128,72,40);
  // trigger guard + trigger (dominant finger)
  g.fillStyle=DK;g.beginPath();g.ellipse(122,118,12,10,0,0,7);g.stroke();
  g.lineWidth=3;g.strokeStyle=DK;g.beginPath();g.ellipse(122,118,11,9,0,0,7);g.stroke();g.lineWidth=1;
  g.fillStyle=BR;g.fillRect(120,114,4,10);
  triggerFinger(g,122,120,1);
  // grip (wood panels, near)
  woodTrap(g,140,154,36,132,112,28);
  g.fillStyle=BR2;g.fillRect(128,130,4,4);g.fillRect(128,144,4,4);
  // mag
  const mh=22+(ext?10:0);
  steelTrap(g,130,150+magY,16,128,128+magY,14);
  g.fillStyle=BR2;g.fillRect(122,128+magY,16,2);
  if(magY>0){handLeft(g,108,128+magY*.5,.75)} // support hand pulling mag
  // dominant grip
  handRight(g,158,128,1);
}
function drawShotgun(g,anim){
  const pump=anim&&anim.pump||0, ext=anim&&anim.ext||0;
  const pY=pump<=0?0:pump<.45?pump/.45*22:(1-(pump-.45)/.55)*22;
  // stock (very near, bottom)
  woodTrap(g,150,158,48,138,118,36);
  // receiver
  steelTrap(g,136,120,48,126,70,32);
  g.fillStyle=BK;g.fillRect(140,86,12,14);g.fillStyle=BR;g.fillRect(142,88,8,5);
  // barrel + mag tube going forward
  steelTrap(g,126,70,18,116,10,8);
  steelTrap(g,128,72,12,118,28,7);
  g.fillStyle=BR;g.fillRect(114,10,5,4);
  muzzle(g,116,8,6,5);
  // pump forend + support hand (racks toward camera = down)
  g.save();g.translate(0,pY);
  woodTrap(g,132,86,36,122,50,24);
  g.fillStyle=WD2;for(let i=0;i<5;i++)g.fillRect(114+i*7,58,5,16);
  handLeft(g,100,70,.8);
  g.restore();
  // sidesaddle
  const n=ext?6:4;for(let i=0;i<n;i++){g.fillStyle=BR;g.fillRect(98,86+i*7,10,5);g.fillStyle=BT;g.fillRect(98,86+i*7,3,5)}
  // trigger
  g.fillStyle=BR;g.fillRect(124,112,3,9);triggerFinger(g,126,116,1);
  handRight(g,160,126,1);
}
function drawSMG(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  // collapsing stock at the very near edge
  g.fillStyle=DK;g.fillRect(148,124,22,5);g.fillRect(166,124,5,22);rr(g,156,142,16,12,2,WD);
  steelTrap(g,134,112,44,122,48,28);
  g.fillStyle=BT;g.fillRect(112,52,28,2);
  g.save();g.translate(0,-sl*6);g.fillStyle=HL;g.fillRect(140,50,10,5);g.restore();
  // jacket + barrel
  steelTrap(g,122,50,16,116,10,8);
  g.fillStyle=DK;for(let y=16;y<46;y+=5){g.fillRect(112,y,3,2);g.fillRect(122,y,3,2)}
  muzzle(g,116,8,6,5);
  // mag in front of trigger
  const mh=24+(ext?10:0);
  steelTrap(g,126,128+magY,16,124,108+magY,14);
  if(magY>0)handLeft(g,96,118+magY*.4,.75);
  else handLeft(g,98,86,.78);
  g.fillStyle=BR;g.fillRect(118,104,3,9);triggerFinger(g,120,108,1);
  handRight(g,154,118,1);
}
function drawChain(g,anim){
  // motor housing, foreshortened cylinder going forward
  steelTrap(g,132,118,72,120,36,36);
  rr(g,96,108,80,40,8,ST);g.fillStyle=DK;g.fillRect(108,116,56,14);scratch(g,96,108,80,40,8);grime(g,96,108,80,40,5);
  g.fillStyle=BR2;g.fillRect(96,140,80,3);
  // carry handle over the receiver + support hand
  g.fillStyle=DK;g.fillRect(126,70,28,28);g.fillRect(132,58,16,16);
  g.fillStyle=HL;g.fillRect(134,58,12,3);
  handLeft(g,112,58,.82);
  // static 6-barrel cluster (runtime spin draws over this)
  g.fillStyle=DK;g.beginPath();g.ellipse(120,26,24,14,0,0,7);g.fill();
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=120+Math.cos(a)*12,y=24+Math.sin(a)*7;
    g.fillStyle=i%2?ST:DK;g.beginPath();g.ellipse(x,y,6,3.5,0,0,7);g.fill();
    g.fillStyle=BK;g.beginPath();g.ellipse(x,y,3,1.8,0,0,7);g.fill();
  }
  // belt box left of the body
  rr(g,72,112,28,40,3,ST);for(let i=0;i<7;i++){g.fillStyle=BR;g.fillRect(76,118+i*4,18,3);g.fillStyle=BT;g.fillRect(76,118+i*4,3,3)}
  // dual pistol grips
  woodTrap(g,128,156,18,124,128,14);
  woodTrap(g,166,156,16,158,128,12);
  g.fillStyle=BR;g.fillRect(118,124,3,8);triggerFinger(g,120,128,1);
  handRight(g,150,128,1.05);
}
function drawLauncher(g,anim){
  const load=anim&&anim.slide||0;
  // shouldered: stock very near bottom-right
  woodTrap(g,168,158,40,148,118,28);
  // fat tube going forward
  steelTrap(g,140,120,56,118,16,22);
  for(let i=0;i<4;i++){g.fillStyle=BR2;g.fillRect(122,40+i*18,6,4)}
  g.save();g.translate(0,-load*12);
  rr(g,110,10,20,14,4,BR2);g.fillStyle=DK;g.fillRect(116,10,10,4);
  g.restore();
  muzzle(g,118,8,10,7);
  // sights
  g.fillStyle=DK;g.fillRect(114,14,8,6);g.fillStyle=BR;g.fillRect(116,12,5,4);
  // support under the tube
  handLeft(g,96,80,.82);
  g.fillStyle=BR;g.fillRect(128,116,4,10);triggerFinger(g,130,120,1);
  handRight(g,158,124,1);
}
function drawRail(g,anim){
  const magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  woodTrap(g,150,158,36,134,90,28);
  // copper lightbar rails going forward
  steelTrap(g,132,92,26,118,10,10);
  g.fillStyle=CU;trap(g,126,90,4,116,12,2,CU);trap(g,138,90,4,122,12,2,CU);
  g.fillStyle=WD2;g.fillRect(118,48,22,8);
  g.fillStyle=CU;g.fillRect(116,6,10,5);
  muzzle(g,118,6,7,5);
  // battery box
  const mh=18+(ext?8:0);
  woodTrap(g,136,148+magY,24,132,118+magY,20);
  g.fillStyle=CU;g.fillRect(122,120+magY,6,4);g.fillRect(132,120+magY,6,4);
  if(magY>0)handLeft(g,102,124+magY*.4,.75);
  else handLeft(g,100,86,.8);
  g.fillStyle=BR2;g.font='bold 6px monospace';g.fillText('850',118,108);
  handRight(g,158,126,1);
}
function drawZapper(g,anim){
  const magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  woodTrap(g,148,156,40,132,88,32);
  // two coil posts going forward
  g.fillStyle=WD2;trap(g,122,90,8,112,16,4,WD2);trap(g,138,90,8,126,16,4,WD2);
  for(let y=22;y<86;y+=6){g.fillStyle=CU;g.fillRect(108,y,12,3);g.fillRect(124,y,12,3);g.fillStyle=CU2;g.fillRect(108,y,12,1)}
  rr(g,108,8,12,10,3,HL);rr(g,124,8,12,10,3,HL);
  g.fillStyle=CU;g.fillRect(112,6,4,4);g.fillRect(128,6,4,4);
  muzzle(g,122,6,6,4);
  const mh=16+(ext?8:0);
  woodTrap(g,136,150+magY,22,130,122+magY,18);
  if(magY>0)handLeft(g,100,126+magY*.4,.75);
  else handLeft(g,98,88,.8);
  g.fillStyle=BR;g.fillRect(122,108,3,9);triggerFinger(g,124,112,1);
  handRight(g,158,126,1);
}
function drawKnife(g,anim){
  const sw=anim&&anim.swing||0;
  g.save();g.translate(148,136);g.rotate(-.10-sw*.8);
  // wide butter-knife blade, foreshortened toward the crosshair
  g.fillStyle=HL;g.beginPath();g.moveTo(-10,8);g.lineTo(14,8);g.lineTo(8,-92);g.lineTo(-4,-92);g.closePath();g.fill();
  g.fillStyle=ST;g.beginPath();g.moveTo(-6,6);g.lineTo(8,6);g.lineTo(4,-88);g.lineTo(-2,-88);g.closePath();g.fill();
  g.fillStyle='#ece6d8';g.fillRect(0,-86,3,84);
  // rounded butter tip
  g.fillStyle=HL;g.beginPath();g.ellipse(2,-90,8,6,0,0,7);g.fill();
  g.fillStyle=BT;g.fillRect(-8,-22,18,10);
  // handle in the fist
  woodTrap(g,6,42,18,2,10,16);
  g.fillStyle=BR2;g.fillRect(-8,14,18,4);
  g.restore();
  handKnife(g,154,118,1.15);
}
function drawChicken(g,anim){
  // toy tube launcher, chicken stuffed in the muzzle
  woodTrap(g,150,156,36,136,100,28);
  steelTrap(g,136,104,44,118,28,22);
  g.fillStyle=WD;g.fillRect(108,64,28,12);
  // rubber chicken sticking out of the muzzle (foreshortened body + head)
  g.fillStyle='#e8c040';g.beginPath();g.ellipse(118,16,16,11,0,0,7);g.fill();
  g.fillStyle='#c43030';g.beginPath();g.moveTo(118,6);g.lineTo(124,0);g.lineTo(112,0);g.closePath();g.fill();
  g.fillStyle='#111';g.fillRect(112,14,3,3);g.fillRect(122,14,3,3);
  muzzle(g,118,28,10,6);
  handLeft(g,96,84,.8);
  g.fillStyle=BR;g.fillRect(126,112,4,9);triggerFinger(g,128,116,1);
  handRight(g,158,126,1);
}
function drawHose(g,anim){
  // coiled garden hose in the near field, nozzle pointing into the screen
  for(let i=0;i<6;i++){
    g.strokeStyle=i%2?'#2a6a20':'#1a4a14';g.lineWidth=7;
    g.beginPath();g.ellipse(148-i*5,138-i*6,30-i*2,10,0,0,7);g.stroke();
  }
  g.lineWidth=1;
  steelTrap(g,136,110,28,118,20,14);
  g.fillStyle='#8a9094';g.fillRect(108,28,20,16);
  g.fillStyle='#7ec8ff';g.globalAlpha=.7;g.beginPath();g.ellipse(118,12,8,5,0,0,7);g.fill();g.globalAlpha=1;
  muzzle(g,118,16,7,5);
  g.fillStyle=BR;g.fillRect(126,96,12,8);
  handLeft(g,100,108,.85);
  triggerFinger(g,126,100,1);
  handRight(g,154,112,1.05);
}

function bakeGunView(id,anim){
  return bake(240,160,g=>{
    if(id=='rifle')drawPistol(g,anim);
    else if(id=='shotgun')drawShotgun(g,anim);
    else if(id=='smg')drawSMG(g,anim);
    else if(id=='chain')drawChain(g,anim);
    else if(id=='launcher')drawLauncher(g,anim);
    else if(id=='rail')drawRail(g,anim);
    else if(id=='zapper')drawZapper(g,anim);
    else if(id=='knife')drawKnife(g,anim);
    else if(id=='chicken')drawChicken(g,anim);
    else if(id=='hose')drawHose(g,anim);
    else drawPistol(g,anim);
  });
}

function installViewmodels(){
  const atlas=(typeof TT==='object'&&TT.GUN)||(typeof GUN==='object'&&GUN)||{};
  for(let i=0;i<WEAPONS.length;i++){
    const id=WEAPONS[i].id;
    const body=bakeGunView(id,{slide:0,pump:0,magY:0,ext:0,swing:0});
    const bodyExt=bakeGunView(id,{slide:0,pump:0,magY:0,ext:1,swing:0});
    const bodyPump=bakeGunView(id,{slide:0,pump:1,magY:0,ext:0});
    const bodyMag=bakeGunView(id,{slide:0,pump:0,magY:28,ext:0});
    atlas[id]={body,bodyExt,bodyPump,bodyMag};
    if(typeof WC!=='undefined')WC[i]=body;
  }
  if(typeof TT==='object')TT.GUN=atlas;
  if(typeof GUN==='object')Object.assign(GUN,atlas);
  return atlas;
}

const GUN3=installViewmodels();

const MUZ={rifle:{x:118,y:8},shotgun:{x:116,y:8},smg:{x:116,y:8},chain:{x:120,y:16},
           launcher:{x:118,y:8},rail:{x:118,y:6},zapper:{x:122,y:6},knife:{x:148,y:52},
           chicken:{x:118,y:10},hose:{x:118,y:12}};
const EJT={rifle:{x:148,y:48},shotgun:{x:148,y:90},smg:{x:148,y:56},chain:{x:90,y:110},
           launcher:{x:118,y:20},rail:{x:140,y:50},zapper:{x:140,y:40},knife:{x:150,y:80},
           chicken:{x:140,y:40},hose:{x:140,y:40}};
const MAGP={rifle:{x:122,y:128},shotgun:{x:98,y:86},smg:{x:118,y:108},chain:{x:78,y:108},
            launcher:{x:110,y:10},rail:{x:122,y:120},zapper:{x:122,y:124},knife:{x:0,y:0},
            chicken:{x:120,y:120},hose:{x:120,y:120}};

function attOf(){return{scope:typeof hasAtt==='function'&&hasAtt('scope'),ext:typeof hasAtt==='function'&&hasAtt('extmag'),butter:typeof hasAtt==='function'&&hasAtt('butter')}}
function drawAtts(ctx,id,gx,gy,sc,att,t){
  if(att.scope){
    const sx=(id=='shotgun'?118:id=='chain'?116:110)*sc, sy=(id=='shotgun'||id=='chain'?36:28)*sc;
    ctx.fillStyle='#1a1814';ctx.fillRect(gx+sx,gy+sy,28*sc,8*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+sx+2*sc,gy+sy+2*sc,16*sc,4*sc);
    ctx.fillStyle='#c8c0b0';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,4.5*sc,0,7);ctx.fill();
    ctx.fillStyle='#1a1814';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,2.2*sc,0,7);ctx.fill();
  }
  if(att.butter){
    const bx=(id=='knife'?168:86)*sc, by=(id=='knife'?90:120)*sc;
    ctx.fillStyle=BT;ctx.fillRect(gx+bx,gy+by,11*sc,9*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+bx+2*sc,gy+by-4*sc,7*sc,5*sc);
    ctx.globalAlpha=.45;ctx.fillStyle=BT;
    for(let i=0;i<3;i++)ctx.fillRect(gx+bx+(2+i*3)*sc,gy+by+(10+((t/80+i)|0)%5)*sc,2*sc,3*sc);
    ctx.globalAlpha=1;
  }
}
function drawBarrels(ctx,gx,gy,sc,ang){
  // foreshortened 6-barrel cluster at the muzzle
  const cx=gx+120*sc, cy=gy+22*sc;
  for(let i=0;i<6;i++){
    const a=ang+i*Math.PI/3, x=cx+Math.cos(a)*10*sc, y=cy+Math.sin(a)*6*sc;
    ctx.fillStyle=i%2?ST:DK;
    ctx.beginPath();ctx.ellipse(x,y,4*sc,2.6*sc,0,0,7);ctx.fill();
    ctx.fillStyle=BK;ctx.beginPath();ctx.ellipse(x,y,2.2*sc,1.4*sc,0,0,7);ctx.fill();
  }
  ctx.fillStyle=BR2;ctx.beginPath();ctx.ellipse(cx,cy,5*sc,3*sc,0,0,7);ctx.fill();
}
function drawCasings(ctx,gx,gy,sc,dt){
  const L=P.vmCas;if(!L||!L.length)return;
  for(let i=L.length-1;i>=0;i--){
    const c=L[i];c.t-=dt;c.x+=c.vx*dt;c.y+=c.vy*dt;c.vy+=180*dt;c.rot+=c.rv*dt;
    if(c.t<=0){L.splice(i,1);continue}
    ctx.save();ctx.globalAlpha=Math.min(1,c.t*3);ctx.translate(gx+c.x*sc,gy+c.y*sc);ctx.rotate(c.rot);
    if(c.kind=='shell'){ctx.fillStyle=BR;ctx.fillRect(-5*sc,-2.5*sc,10*sc,5*sc);ctx.fillStyle=BT;ctx.fillRect(-5*sc,-2.5*sc,3*sc,5*sc)}
    else if(c.kind=='toast'){ctx.fillStyle=BR2;ctx.fillRect(-5*sc,-3*sc,10*sc,6*sc)}
    else if(c.kind=='cell'){ctx.fillStyle=CU;ctx.fillRect(-4*sc,-3*sc,8*sc,6*sc)}
    else{ctx.fillStyle=BR;ctx.fillRect(-4*sc,-1.5*sc,8*sc,3*sc);ctx.fillStyle=BR2;ctx.fillRect(2*sc,-1.5*sc,2*sc,3*sc)}
    ctx.restore();
  }
  ctx.globalAlpha=1;
}

const SWAY={
  rifle:{ax:.8,ay:1.1,fx:.0017,fy:.0023,r:.006},
  shotgun:{ax:1.0,ay:1.3,fx:.0014,fy:.0018,r:.008},
  smg:{ax:.6,ay:.8,fx:.0026,fy:.0032,r:.005},
  chain:{ax:.7,ay:.8,fx:.0035,fy:.004,r:.004},
  launcher:{ax:1.1,ay:1.2,fx:.0012,fy:.0015,r:.01},
  rail:{ax:.4,ay:.5,fx:.001,fy:.0014,r:.003},
  zapper:{ax:.8,ay:.7,fx:.0045,fy:.003,r:.008},
  knife:{ax:1.0,ay:1.2,fx:.002,fy:.0024,r:.012},
  chicken:{ax:1.0,ay:1.2,fx:.0016,fy:.002,r:.008},
  hose:{ax:.7,ay:.9,fx:.002,fy:.0024,r:.006}
};

drawWeapon=function(rdt){
  const w=WEAPONS[P.w];if(!w)return;
  const id=w.id;
  if((id==='chicken'||id==='hose')&&!(TT.GUN&&TT.GUN[id]&&TT.GUN[id].body))installViewmodels();
  P.kick=Math.max(0,(P.kick||0)-rdt*52);
  const r=Math.max(0,P.kick)|0, now=performance.now(), S=SWAY[id]||SWAY.rifle, mul=wepMul();
  const buzz=id=='zapper'?Math.sin(now*.06)*1.0:0;
  const spinShake=(id=='chain'&&(P.spinV||0)>2)?((P.spinV||0)*.03):0;
  const bobX=(Math.sin(now*S.fx)*S.ax+buzz+spinShake*(Math.random()-.5))*mul;
  const bobY=(Math.sin(now*S.fy)*S.ay+(P.moving?Math.sin(now*.008)*2:0))*mul;
  const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;
  if(P.slide>0)P.slide=Math.max(0,P.slide-rdt*(id=='launcher'?3.2:8));
  if(P.pump>0)P.pump=Math.max(0,P.pump-rdt*2.8);
  P.spin=(P.spin||0)+(P.spinV||0)*rdt;
  if((P.flash||0)>0&&id=='chain')P.spinV=Math.max(P.spinV||0,18);
  P.spinV=Math.max(0,(P.spinV||0)-rdt*((P.flash||0)>0?1.5:9));
  if(P.wNameT>0)P.wNameT=Math.max(0,P.wNameT-rdt);

  const att=attOf();
  let drop=0,tilt=0,magY=0,slide=P.slide||0,pump=P.pump||0;
  if(P.relT>0&&P.relD){
    const u=1-P.relT/P.relD;
    if(id=='shotgun'){tilt=.08;drop=5*mul;if(u>.8)pump=Math.min(1,(u-.8)/.2)}
    else if(id=='launcher'){
      if(u<.35){drop=u/.35*10*mul;tilt=u/.35*.10;slide=u/.35}
      else if(u<.7){drop=10*mul;tilt=.10;slide=1}
      else{drop=10*mul-(u-.7)/.3*10*mul;tilt=.10-(u-.7)/.3*.10;slide=1-(u-.7)/.3}
    }else{
      if(u<.28){drop=u/.28*12*mul;tilt=u/.28*.10}
      else if(u<.6){drop=12*mul;tilt=.10;magY=(u-.28)/.32*28}
      else if(u<.85){drop=12*mul-(u-.6)/.25*12*mul;tilt=.10-(u-.6)/.25*.10;magY=28-(u-.6)/.25*28;slide=1}
      else{drop=0;tilt=0;slide=1-(u-.85)/.15}
    }
  }

  // SMALL ~28% of view height at 0.11.1; v0.11.2 brings the gun ~15% closer
  // (bigger + lower) at both SMALL and NORMAL, still well under the old huge size.
  // Leave the right-side aim stick / SWAP / PARRY clear on touch.
  const CLOSE=1.15;
  const k=(H/200)*1.12*mul;
  const dw=240*k*.68*CLOSE, dh=160*k*.68*CLOSE;
  const touch=typeof isTouch!=='undefined'&&isTouch;
  const lefty=typeof sets==='function'&&!!sets().left;
  const portrait=typeof isTouch!=='undefined'&&isTouch&&(typeof innerWidth==='number')&&innerWidth<innerHeight*1.1;
  let ax=W*(touch?(lefty?.48:.50):.54);
  // Lower in the frame so the gun sits closer to the camera. Desktop still
  // keeps a little HUD clearance; touch HUD is at the top.
  const lift=(touch?0:12)*(H/200);
  let ay=H-lift;
  if(portrait)ax=W*(lefty?.48:.50);
  ctx.save();
  ctx.translate(ax+bobX, ay+bobY);
  // tiny tilt only — barrel already points into the screen in the bake
  const kickTilt=Math.min(.10,(P.kick||0)*.008)*mul;
  ctx.rotate(-0.06-kickTilt-tilt-sw*.34+(Math.sin(now*S.fx)*S.r));
  ctx.imageSmoothingEnabled=false;
  const gx=-dw*.50-sw*18*k, gy=-dh+r*k*.45+drop-sw*16*k;
  const atlas=(typeof TT==='object'&&TT.GUN)||GUN3;
  const pack=atlas[id]||atlas.rifle;
  let spr=pack.body;
  if(att.ext&&pack.bodyExt)spr=pack.bodyExt;
  if(pump>.15&&pack.bodyPump)spr=pack.bodyPump;
  if(magY>8&&pack.bodyMag)spr=pack.bodyMag;
  if(spr)ctx.drawImage(spr,gx,gy,dw,dh);
  const sc=dw/240;
  if(id=='chain')drawBarrels(ctx,gx,gy,sc,P.spin||0);
  drawAtts(ctx,id,gx,gy,sc,att,now);
  drawCasings(ctx,gx,gy,sc,rdt);
  let flashed=false;
  if(P.flash>0){
    const F=w.flash;
    if(F&&F.r){
      const m=MUZ[id]||{x:118,y:8}, q=P.flash/F.t, mx=gx+m.x*sc, my=gy+m.y*sc, fl=F.r*(H/200)*mul*1.05;
      ctx.fillStyle='#fff7e0';ctx.beginPath();ctx.arc(mx,my,fl*q+3,0,7);ctx.fill();
      ctx.fillStyle=F.c;
      const rays=id=='smg'||id=='chain'?12:8;
      for(let i=0;i<rays;i++){const a=i*(6.28/rays)+Math.random()*.4,l=fl*(1.2+Math.random());ctx.fillRect(mx+Math.cos(a)*l-1.5,my+Math.sin(a)*l*.7-1.5,3,3)}
      ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(mx,my,fl*1.7*q,0,7);ctx.fill();ctx.globalAlpha=1;
      flashed=F;
    }
  }
  ctx.restore();

  if(flashed){const q=P.flash/flashed.t;ctx.globalAlpha=.12*q;ctx.fillStyle=flashed.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}

  if(P.relT>0){ctx.fillStyle=BR;ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-8);ctx.textAlign='left'}
  if(P.wNameT>0){
    const a=Math.min(1,P.wNameT*3,(P.wNameT<.25?P.wNameT/.25:1));
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle=BR;ctx.font=Math.max(8,Math.round(10*H/200))+'px monospace';ctx.textAlign='center';
    ctx.fillText(w.n,W/2,H*0.36);ctx.fillStyle='#ece6d8';ctx.font=Math.max(6,Math.round(6*H/200))+'px monospace';ctx.fillText(w.d,W/2,H*0.36+Math.round(9*H/200));
    ctx.textAlign='left';ctx.restore();
  }
};

// camera recoil off: firing must not yaw, kick the view, or shake the frame
viewKick=function(/*w*/){/* v0.11.1: viewmodel-only recoil (P.kick). no P.vk / P.vak */};
const _upd111=update;
update=function(dt){
  P.vak=0;
  _upd111(dt);
  P.vak=0;
};

if(typeof TT==='object'){
  TT.gunVer=GUN_VER;TT.GUN=GUN3;TT.wepSmall=wepSmall;TT.wepMul=wepMul;TT.wepClose=1.15;
  TT.bakeGunView=bakeGunView;TT.installViewmodels=installViewmodels;
}
})();
