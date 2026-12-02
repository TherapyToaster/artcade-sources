// v0.17.1 — compact first-person viewmodels (~35% shorter barrels),
// higher-quality pixel art, biome neon rim, better muzzle flashes.
// CLOSE stays 1.15. Gloved Toasty hands stay. No camera recoil / shake.
// No real-gun trademarks; original crumb / toast hardware only.
(function(){
const GUN_VER='0.17.1';
const CLOSE=1.15;
function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?0.46:1}

const ST='#6a7278', ST2='#4a5056', DK='#23262a', BK='#0e0c0a',
      HL='#c8c4b8', HL2='#ece6d8',
      WD='#6a4228', WD2='#3d2414', WD3='#8a5a34', WD4='#c49a68',
      BR='#c49a4a', BR2='#8a6a32', CU='#8a5a38', CU2='#6a3a28',
      BT='#c4a44a', CY='#00f0ff', NV='#0a1430', RS='#5a3a28',
      GLV='#e8dcc8', GLV2='#c4b49a', GLV3='#8a7060', GOLD='#e3b303';

function bake(w,h,fn){
  const c=mk(w,h),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,w,h);fn(g,w,h);
  const out=hdCanvas(c,{epx:false,shade:true,ink:true,diag:true}).canvas();
  polish(out);return out;
}
function rr(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}
function trap(g,x0,y0,w0,x1,y1,w1,c){g.fillStyle=c;g.beginPath();g.moveTo(x0-w0/2,y0);g.lineTo(x0+w0/2,y0);g.lineTo(x1+w1/2,y1);g.lineTo(x1-w1/2,y1);g.closePath();g.fill()}
function steelTrap(g,x0,y0,w0,x1,y1,w1){
  trap(g,x0,y0,w0+2,x1,y1,w1+2,BK);
  trap(g,x0,y0,w0,x1,y1,w1,ST2);
  trap(g,x0,y0,w0*.78,x1,y1,w1*.78,ST);
  g.globalAlpha=.9;trap(g,x0-w0*.28,y0,w0*.28,x1-w1*.28,y1,w1*.28,HL);g.globalAlpha=1;
  trap(g,x0+w0*.32,y0,w0*.18,x1+w1*.32,y1,w1*.16,DK);
}
function woodTrap(g,x0,y0,w0,x1,y1,w1){
  trap(g,x0,y0,w0+2,x1,y1,w1+2,BK);
  trap(g,x0,y0,w0,x1,y1,w1,WD);
  trap(g,x0,y0,w0*.7,x1,y1,w1*.7,WD2);
  trap(g,x0-w0*.22,y0,w0*.22,x1-w1*.22,y1,w1*.2,WD3);
  g.fillStyle=WD4;g.globalAlpha=.45;g.fillRect(x0-w0*.2,y0-1,w0*.35,2);g.globalAlpha=1;
}
function muzzle(g,x,y,rx,ry){
  g.fillStyle=BK;g.beginPath();g.ellipse(x,y,rx+1,(ry||rx*.72)+1,0,0,7);g.fill();
  g.fillStyle=DK;g.beginPath();g.ellipse(x,y,rx,ry||rx*.72,0,0,7);g.fill();
  g.fillStyle=BK;g.beginPath();g.ellipse(x,y,rx*.55,(ry||rx*.72)*.5,0,0,7);g.fill();
  g.fillStyle=HL2;g.globalAlpha=.55;g.beginPath();g.ellipse(x-rx*.15,y-(ry||rx*.72)*.25,rx*.4,(ry||rx*.72)*.18,0,0,7);g.fill();g.globalAlpha=1;
}
function polish(c){
  if(!c||!c.getContext)return c;
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
  const w=c.width,h=c.height,d=g.getImageData(0,0,w,h),u=d.data,src=new Uint8ClampedArray(u);
  const A=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;return src[((y*w+x)<<2)+3]>110?1:0};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)<<2;if(src[i+3]<110)continue;
    const empty=(!A(x-1,y))+(!A(x+1,y))+(!A(x,y-1))+(!A(x,y+1));
    if(empty){u[i]=(src[i]*0.28)|0;u[i+1]=(src[i+1]*0.28)|0;u[i+2]=(src[i+2]*0.32)|0;u[i+3]=255}
    else if(!A(x-1,y-1)&&src[i]+src[i+1]+src[i+2]>200){
      u[i]=Math.min(255,src[i]+36);u[i+1]=Math.min(255,src[i+1]+26);u[i+2]=Math.min(255,src[i+2]+14);
    }
  }
  g.putImageData(d,0,0);return c;
}
function edgeMask(c){
  const e=mk(c.width,c.height),g=e.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=false;g.drawImage(c,0,0);
  const w=c.width,h=c.height,d=g.getImageData(0,0,w,h),u=d.data,src=new Uint8ClampedArray(u);
  const A=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;return src[((y*w+x)<<2)+3]>110?1:0};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)<<2;
    if(src[i+3]<110){u[i]=u[i+1]=u[i+2]=u[i+3]=0;continue}
    const empty=(!A(x-1,y))+(!A(x+1,y))+(!A(x,y-1))+(!A(x,y+1));
    if(empty){u[i]=u[i+1]=u[i+2]=255;u[i+3]=255}else{u[i]=u[i+1]=u[i+2]=u[i+3]=0}
  }
  g.putImageData(d,0,0);return e;
}

// Mr. Toasty gloves (same language as 0.11.1)
function sleeve(g,x,y,ang,len,wid){
  g.save();g.translate(x,y);g.rotate(ang);
  rr(g,-wid/2,0,wid,len,4,NV);g.fillStyle=CY;g.fillRect(-wid/2,0,wid,3);
  g.fillStyle='#1a2a50';g.fillRect(-wid/2+2,6,wid-4,len-8);
  g.restore();
}
function gloveBack(g,x,y,s,flip){
  g.save();g.translate(x,y);g.scale(flip?-s:s,s);
  rr(g,-13,10,26,14,3,NV);g.fillStyle=CY;g.fillRect(-13,10,26,2);
  rr(g,-14,-6,28,20,6,GLV);g.fillStyle=GLV2;g.fillRect(-12,4,24,4);
  for(let i=0;i<4;i++){g.fillStyle=GOLD;g.fillRect(-10+i*6,-2,4,2);g.fillStyle=GLV3;g.fillRect(-9+i*6,0,2,1)}
  for(let i=0;i<4;i++){rr(g,-12+i*6,-16,5,14,2,GLV);g.fillStyle=GLV3;g.fillRect(-11+i*6,-16,3,2)}
  rr(g,10,-4,10,16,4,GLV);g.fillStyle=GLV3;g.fillRect(12,-2,6,2);
  g.restore();
}
function triggerFinger(g,x,y,s){g.save();g.translate(x,y);g.scale(s,s);rr(g,-2,-10,5,16,2,GLV);g.fillStyle=GLV3;g.fillRect(-1,-10,3,2);g.restore()}
function handLeft(g,x,y,s){sleeve(g,x+6,y+10,.2,36,16*s);gloveBack(g,x,y,s,true)}
function handRight(g,x,y,s){sleeve(g,x-4,y+14,-.12,44,18*s);gloveBack(g,x,y,s,false)}
function handKnife(g,x,y,s){sleeve(g,x-8,y+18,-.2,50,20*s);gloveBack(g,x,y,s,false)}

// ---- compact painters (muzzle ~y=42–48; barrels ~35% shorter) ----
function drawPistol(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  if(magY<=0)handLeft(g,98,112,.82);
  g.save();g.translate(0,-sl*8);
  steelTrap(g,128,92,44,120,46,16);
  g.fillStyle=DK;for(let i=0;i<6;i++)g.fillRect(110+i*6,84,3,8);
  g.fillStyle=HL;g.fillRect(112,80,30,2);
  g.fillStyle=BK;g.fillRect(136,66,12,12);
  g.fillStyle=BR;g.fillRect(117,48,6,5);
  muzzle(g,120,44,8,6);
  g.restore();
  steelTrap(g,132,116,50,128,92,38);
  g.lineWidth=3;g.strokeStyle=DK;g.beginPath();g.ellipse(122,122,11,9,0,0,7);g.stroke();g.lineWidth=1;
  g.fillStyle=BR;g.fillRect(120,118,4,10);triggerFinger(g,122,124,1);
  woodTrap(g,140,156,36,132,116,28);
  g.fillStyle=BR2;g.fillRect(128,132,4,4);g.fillRect(128,144,4,4);
  steelTrap(g,130,150+magY,16,128,128+magY,14);
  g.fillStyle=BR2;g.fillRect(122,128+magY,16,2);
  if(magY>0)handLeft(g,108,128+magY*.5,.75);
  handRight(g,158,128,1);
}
function drawShotgun(g,anim){
  const pump=anim&&anim.pump||0, ext=anim&&anim.ext||0;
  const pY=pump<=0?0:pump<.45?pump/.45*18:(1-(pump-.45)/.55)*18;
  woodTrap(g,150,158,48,138,122,36);
  steelTrap(g,136,124,46,126,86,30);
  g.fillStyle=BK;g.fillRect(138,98,12,12);g.fillStyle=BR;g.fillRect(140,100,8,5);
  steelTrap(g,126,86,16,118,46,8);
  steelTrap(g,128,88,12,120,62,7);
  g.fillStyle=BR;g.fillRect(116,48,5,4);
  muzzle(g,118,44,7,5);
  g.save();g.translate(0,pY);
  woodTrap(g,132,100,34,122,72,22);
  g.fillStyle=WD2;for(let i=0;i<5;i++)g.fillRect(114+i*7,80,5,14);
  handLeft(g,100,90,.8);
  g.restore();
  const n=ext?6:4;for(let i=0;i<n;i++){g.fillStyle=BR;g.fillRect(100,96+i*7,10,5);g.fillStyle=BT;g.fillRect(100,96+i*7,3,5)}
  g.fillStyle=BR;g.fillRect(124,118,3,9);triggerFinger(g,126,122,1);
  handRight(g,160,128,1);
}
function drawSMG(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  g.fillStyle=DK;g.fillRect(148,126,22,5);g.fillRect(166,126,5,20);rr(g,156,142,16,12,2,WD);
  steelTrap(g,134,116,42,124,78,26);
  g.fillStyle=BT;g.fillRect(114,80,26,2);
  g.save();g.translate(0,-sl*5);g.fillStyle=HL;g.fillRect(138,76,10,5);g.restore();
  steelTrap(g,124,78,16,118,46,8);
  g.fillStyle=DK;for(let y=52;y<76;y+=5){g.fillRect(114,y,3,2);g.fillRect(124,y,3,2)}
  muzzle(g,118,44,6,5);
  steelTrap(g,126,132+magY,16,124,112+magY,14);
  if(magY>0)handLeft(g,96,120+magY*.4,.75);else handLeft(g,100,96,.78);
  g.fillStyle=BR;g.fillRect(118,110,3,9);triggerFinger(g,120,114,1);
  handRight(g,154,122,1);
}
function drawChain(g,anim){
  steelTrap(g,132,122,70,122,70,34);
  rr(g,98,112,78,38,8,ST);g.fillStyle=DK;g.fillRect(110,118,54,12);
  g.fillStyle=BR2;g.fillRect(98,142,78,3);
  g.fillStyle=DK;g.fillRect(126,86,28,24);g.fillRect(132,76,16,14);
  g.fillStyle=HL;g.fillRect(134,76,12,3);
  handLeft(g,112,76,.82);
  // compact 6-barrel cluster (runtime spin draws over this)
  g.fillStyle=DK;g.beginPath();g.ellipse(120,56,22,13,0,0,7);g.fill();
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,x=120+Math.cos(a)*11,y=54+Math.sin(a)*6;
    g.fillStyle=i%2?ST:DK;g.beginPath();g.ellipse(x,y,6,3.4,0,0,7);g.fill();
    g.fillStyle=BK;g.beginPath();g.ellipse(x,y,3,1.7,0,0,7);g.fill();
  }
  rr(g,74,114,28,38,3,ST);for(let i=0;i<7;i++){g.fillStyle=BR;g.fillRect(78,120+i*4,18,3);g.fillStyle=BT;g.fillRect(78,120+i*4,3,3)}
  woodTrap(g,128,156,18,124,130,14);
  woodTrap(g,166,156,16,158,130,12);
  g.fillStyle=BR;g.fillRect(118,128,3,8);triggerFinger(g,120,132,1);
  handRight(g,150,130,1.05);
}
function drawLauncher(g,anim){
  const load=anim&&anim.slide||0;
  woodTrap(g,168,158,40,148,122,28);
  steelTrap(g,140,124,54,122,52,22);
  for(let i=0;i<3;i++){g.fillStyle=BR2;g.fillRect(124,70+i*16,6,4)}
  g.save();g.translate(0,-load*10);
  rr(g,112,48,18,12,4,BR2);g.fillStyle=DK;g.fillRect(118,48,8,4);
  g.restore();
  muzzle(g,122,46,10,7);
  g.fillStyle=DK;g.fillRect(116,50,8,6);g.fillStyle=BR;g.fillRect(118,48,5,4);
  handLeft(g,98,96,.82);
  g.fillStyle=BR;g.fillRect(128,122,4,10);triggerFinger(g,130,126,1);
  handRight(g,158,128,1);
}
function drawRail(g,anim){
  const magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  woodTrap(g,150,158,36,134,108,28);
  steelTrap(g,132,108,24,120,48,10);
  trap(g,126,106,4,118,50,2,CU);trap(g,138,106,4,124,50,2,CU);
  g.fillStyle=WD2;g.fillRect(118,84,22,8);
  g.fillStyle=CU;g.fillRect(116,46,10,5);
  muzzle(g,120,44,7,5);
  woodTrap(g,136,150+magY,24,132,122+magY,20);
  g.fillStyle=CU;g.fillRect(122,124+magY,6,4);g.fillRect(132,124+magY,6,4);
  if(magY>0)handLeft(g,102,126+magY*.4,.75);else handLeft(g,100,100,.8);
  g.fillStyle=BR2;g.font='bold 6px monospace';g.fillText('850',118,118);
  handRight(g,158,128,1);
}
function drawZapper(g,anim){
  const magY=anim&&anim.magY||0, ext=anim&&anim.ext||0;
  woodTrap(g,148,156,40,132,108,32);
  trap(g,122,108,8,114,52,4,WD2);trap(g,138,108,8,128,52,4,WD2);
  for(let y=58;y<106;y+=6){g.fillStyle=CU;g.fillRect(110,y,12,3);g.fillRect(126,y,12,3);g.fillStyle=CU2;g.fillRect(110,y,12,1)}
  rr(g,110,48,12,10,3,HL);rr(g,126,48,12,10,3,HL);
  g.fillStyle=CU;g.fillRect(114,46,4,4);g.fillRect(130,46,4,4);
  muzzle(g,124,44,6,4);
  woodTrap(g,136,150+magY,22,130,124+magY,18);
  if(magY>0)handLeft(g,100,128+magY*.4,.75);else handLeft(g,98,104,.8);
  g.fillStyle=BR;g.fillRect(122,116,3,9);triggerFinger(g,124,120,1);
  handRight(g,158,128,1);
}
function drawKnife(g,anim){
  const sw=anim&&anim.swing||0;
  g.save();g.translate(148,136);g.rotate(-.10-sw*.8);
  // shorter butter blade — still rounded, still foreshortened
  g.fillStyle=HL;g.beginPath();g.moveTo(-10,8);g.lineTo(14,8);g.lineTo(8,-58);g.lineTo(-4,-58);g.closePath();g.fill();
  g.fillStyle=ST;g.beginPath();g.moveTo(-6,6);g.lineTo(8,6);g.lineTo(4,-54);g.lineTo(-2,-54);g.closePath();g.fill();
  g.fillStyle='#ece6d8';g.fillRect(0,-52,3,52);
  g.fillStyle=HL;g.beginPath();g.ellipse(2,-56,8,6,0,0,7);g.fill();
  g.fillStyle=BT;g.fillRect(-8,-18,18,10);
  woodTrap(g,6,42,18,2,10,16);
  g.fillStyle=BR2;g.fillRect(-8,14,18,4);
  g.restore();
  handKnife(g,154,118,1.15);
}
function drawChicken(g,anim){
  woodTrap(g,150,156,36,136,114,28);
  steelTrap(g,136,114,42,122,64,22);
  g.fillStyle=WD;g.fillRect(110,90,26,12);
  g.fillStyle='#e8c040';g.beginPath();g.ellipse(122,52,14,10,0,0,7);g.fill();
  g.fillStyle='#c43030';g.beginPath();g.moveTo(122,44);g.lineTo(128,38);g.lineTo(116,38);g.closePath();g.fill();
  g.fillStyle='#111';g.fillRect(116,50,3,3);g.fillRect(126,50,3,3);
  muzzle(g,122,62,10,6);
  handLeft(g,98,100,.8);
  g.fillStyle=BR;g.fillRect(126,120,4,9);triggerFinger(g,128,124,1);
  handRight(g,158,128,1);
}
function drawHose(g,anim){
  for(let i=0;i<6;i++){
    g.strokeStyle=i%2?'#2a6a20':'#1a4a14';g.lineWidth=7;
    g.beginPath();g.ellipse(148-i*5,138-i*6,30-i*2,10,0,0,7);g.stroke();
  }
  g.lineWidth=1;
  steelTrap(g,136,118,26,120,58,14);
  g.fillStyle='#8a9094';g.fillRect(110,62,20,14);
  g.fillStyle='#7ec8ff';g.globalAlpha=.7;g.beginPath();g.ellipse(120,50,8,5,0,0,7);g.fill();g.globalAlpha=1;
  muzzle(g,120,52,7,5);
  g.fillStyle=BR;g.fillRect(126,104,12,8);
  handLeft(g,100,112,.85);
  triggerFinger(g,126,108,1);
  handRight(g,154,118,1.05);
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
  if(typeof WEAPONS==='undefined')return atlas;
  for(let i=0;i<WEAPONS.length;i++){
    const id=WEAPONS[i].id;
    const body=bakeGunView(id,{slide:0,pump:0,magY:0,ext:0,swing:0});
    const bodyExt=bakeGunView(id,{slide:0,pump:0,magY:0,ext:1,swing:0});
    const bodyPump=bakeGunView(id,{slide:0,pump:1,magY:0,ext:0});
    const bodyMag=bakeGunView(id,{slide:0,pump:0,magY:28,ext:0});
    const edge=edgeMask(body);
    atlas[id]={body,bodyExt,bodyPump,bodyMag,edge};
    if(typeof WC!=='undefined')WC[i]=body;
  }
  if(typeof TT==='object')TT.GUN=atlas;
  if(typeof GUN==='object')Object.assign(GUN,atlas);
  return atlas;
}

const MUZ={rifle:{x:120,y:44},shotgun:{x:118,y:44},smg:{x:118,y:44},chain:{x:120,y:50},
           launcher:{x:122,y:46},rail:{x:120,y:44},zapper:{x:124,y:44},knife:{x:150,y:80},
           chicken:{x:122,y:48},hose:{x:120,y:50}};

function attOf(){return{scope:typeof hasAtt==='function'&&hasAtt('scope'),ext:typeof hasAtt==='function'&&hasAtt('extmag'),butter:typeof hasAtt==='function'&&hasAtt('butter')}}
function drawAtts(ctx,id,gx,gy,sc,att,t){
  if(att.scope){
    const sx=(id=='shotgun'?118:id=='chain'?116:112)*sc, sy=(id=='shotgun'||id=='chain'?70:64)*sc;
    ctx.fillStyle='#1a1814';ctx.fillRect(gx+sx,gy+sy,28*sc,8*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+sx+2*sc,gy+sy+2*sc,16*sc,4*sc);
    ctx.fillStyle='#c8c0b0';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,4.5*sc,0,7);ctx.fill();
    ctx.fillStyle='#1a1814';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,2.2*sc,0,7);ctx.fill();
  }
  if(att.butter){
    const bx=(id=='knife'?168:86)*sc, by=(id=='knife'?96:124)*sc;
    ctx.fillStyle=BT;ctx.fillRect(gx+bx,gy+by,11*sc,9*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+bx+2*sc,gy+by-4*sc,7*sc,5*sc);
    ctx.globalAlpha=.45;ctx.fillStyle=BT;
    for(let i=0;i<3;i++)ctx.fillRect(gx+bx+(2+i*3)*sc,gy+by+(10+((t/80+i)|0)%5)*sc,2*sc,3*sc);
    ctx.globalAlpha=1;
  }
}
function drawBarrels(ctx,gx,gy,sc,ang){
  const cx=gx+120*sc, cy=gy+54*sc;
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

// pixel-art muzzle flashes (no soft circles)
const FLASH=[];
(function bakeFlash(){
  function fr(paint){
    const c=mk(48,48),g=c.getContext('2d');g.imageSmoothingEnabled=false;paint(g);return c;
  }
  function star(g,col,r,arms){
    g.fillStyle=col;
    for(let i=0;i<arms;i++){
      const a=i*(Math.PI*2/arms),x=24+Math.cos(a)*r,y=24+Math.sin(a)*r*.72;
      const w=i%2?3:5,h=i%2?10:16;
      g.fillRect(x-w/2,y-h/2,w,h);
      g.fillRect(x-h/2,y-w/2,h,w);
    }
  }
  FLASH[0]=fr(g=>{star(g,'#fff7e0',4,8);star(g,'#ffc040',10,8);g.fillStyle='#fff';g.fillRect(21,21,6,6)});
  FLASH[1]=fr(g=>{star(g,'#ffe9a0',6,6);star(g,'#ff8a20',12,6);g.fillStyle='#fff';g.fillRect(20,20,8,8);g.fillStyle='#00f0ff';g.fillRect(22,10,4,6);g.fillRect(22,32,4,6)});
  FLASH[2]=fr(g=>{star(g,'#fff',3,4);g.fillStyle='#ffd080';for(let i=0;i<10;i++){const a=i*.62,l=8+(i%3)*4;g.fillRect(24+Math.cos(a)*l-1,24+Math.sin(a)*l*.7-1,3,3)}g.fillStyle='#fff';g.fillRect(22,22,4,4)});
})();

function biomeNeon(){
  if(typeof theme==='object'&&theme){
    if(typeof theme.motes==='string'&&theme.motes[0]==='#')return theme.motes;
    if(Array.isArray(theme.line)&&theme.line.length>=3){
      const [r,g,b]=theme.line;return 'rgb('+r+','+g+','+b+')';
    }
  }
  return '#ff00c8';
}
const neonTmp=typeof document!=='undefined'?mk(240,160):null;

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

const _prevDW=typeof drawWeapon==='function'?drawWeapon:null;
drawWeapon=function(rdt){
  if(typeof TT==='object'&&typeof TT.toaster==='function'){
    const inf=TT.toaster();
    if(inf&&inf.on&&inf.driving&&!inf.cut){if(_prevDW)return _prevDW(rdt);return}
  }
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

  const k=(H/200)*1.12*mul;
  const dw=240*k*.68*CLOSE, dh=160*k*.68*CLOSE;
  const touch=typeof isTouch!=='undefined'&&isTouch;
  const lefty=typeof sets==='function'&&!!sets().left;
  const portrait=typeof isTouch!=='undefined'&&isTouch&&(typeof innerWidth==='number')&&innerWidth<innerHeight*1.1;
  let ax=W*(touch?(lefty?.48:.50):.54);
  const lift=(touch?0:12)*(H/200);
  let ay=H-lift;
  if(portrait)ax=W*(lefty?.48:.50);
  ctx.save();
  ctx.translate(ax+bobX, ay+bobY);
  const kickTilt=Math.min(.10,(P.kick||0)*.008)*mul;
  ctx.rotate(-0.06-kickTilt-tilt-sw*.34+(Math.sin(now*S.fx)*S.r));
  ctx.imageSmoothingEnabled=false;
  const gx=-dw*.50-sw*18*k, gy=-dh+r*k*.45+drop-sw*16*k;
  const atlas=(typeof TT==='object'&&TT.GUN)||{};
  const pack=atlas[id]||atlas.rifle||{};
  let spr=pack.body;
  if(att.ext&&pack.bodyExt)spr=pack.bodyExt;
  if(pump>.15&&pack.bodyPump)spr=pack.bodyPump;
  if(magY>8&&pack.bodyMag)spr=pack.bodyMag;
  if(spr)ctx.drawImage(spr,gx,gy,dw,dh);
  // subtle biome neon edge (1px, no blur)
  if(pack.edge&&neonTmp){
    const tg=neonTmp.getContext('2d');tg.imageSmoothingEnabled=false;
    tg.globalCompositeOperation='copy';tg.fillStyle=biomeNeon();tg.fillRect(0,0,240,160);
    tg.globalCompositeOperation='destination-in';tg.drawImage(pack.edge,0,0);
    ctx.globalAlpha=.38;ctx.drawImage(neonTmp,gx,gy,dw,dh);ctx.globalAlpha=1;
  }
  const sc=dw/240;
  if(id=='chain')drawBarrels(ctx,gx,gy,sc,P.spin||0);
  drawAtts(ctx,id,gx,gy,sc,att,now);
  drawCasings(ctx,gx,gy,sc,rdt);
  let flashed=false;
  if(P.flash>0){
    const F=w.flash;
    if(F&&F.t){
      const m=MUZ[id]||{x:120,y:44}, q=Math.max(0,Math.min(1,P.flash/F.t));
      const mx=gx+m.x*sc, my=gy+m.y*sc;
      const fr=FLASH[((now/30)|0)%FLASH.length];
      const fs=Math.max(22*(H/200)*sc,(F.r||8)*(H/200)*mul*8*sc)*(0.8+0.2*q);
      ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=Math.min(1,.4+q);ctx.drawImage(fr,mx-fs,my-fs,fs*2,fs*2);ctx.globalAlpha=1;
      // chunky core
      ctx.fillStyle='#fff7e0';ctx.fillRect(mx-2,my-2,4,4);
      flashed=F;
    }
  }
  ctx.restore();

  if(flashed){const q=P.flash/flashed.t;ctx.globalAlpha=.10*q;ctx.fillStyle=flashed.c||'#fff7e0';ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}

  if(P.relT>0){ctx.fillStyle=BR;ctx.font=Math.max(6,Math.round(7*H/200))+'px monospace';ctx.textAlign='center';ctx.fillText('RELOADING',W/2,H-8);ctx.textAlign='left'}
  if(P.wNameT>0){
    const a=Math.min(1,P.wNameT*3,(P.wNameT<.25?P.wNameT/.25:1));
    ctx.save();ctx.globalAlpha=a;ctx.fillStyle=BR;ctx.font=Math.max(8,Math.round(10*H/200))+'px monospace';ctx.textAlign='center';
    ctx.fillText(w.n,W/2,H*0.36);ctx.fillStyle='#ece6d8';ctx.font=Math.max(6,Math.round(6*H/200))+'px monospace';ctx.fillText(w.d,W/2,H*0.36+Math.round(9*H/200));
    ctx.textAlign='left';ctx.restore();
  }
};

viewKick=function(/*w*/){/* viewmodel-only recoil. no camera kick / yaw / shake */};
if(typeof update==='function'){
  const _u=update;
  update=function(dt){P.vak=0;_u(dt);P.vak=0};
}

const GUN4=installViewmodels();
if(typeof TT==='object'){
  TT.gunVer=GUN_VER;TT.GUN=GUN4;TT.wepSmall=wepSmall;TT.wepMul=wepMul;TT.wepClose=CLOSE;
  TT.bakeGunView=bakeGunView;TT.installViewmodels=installViewmodels;
}
})();
