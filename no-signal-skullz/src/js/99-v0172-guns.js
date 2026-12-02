// v0.17.2 — SULFUR-like first-person viewmodels (framing only, original art).
// Lower-right 3/4 pose, chunky short bodies, 15–25° toward center.
// CLOSE stays 1.15. Toasty gloves stay. No camera recoil / shake. No real-gun marks.
(function(){
const GUN_VER='0.17.2';
const CLOSE=1.15;
function wepSmall(){return (typeof sets!=='function')||sets().wepSz!=='normal'}
function wepMul(){return wepSmall()?0.46:1}

const ST='#6a7278', ST2='#4a5056', DK='#23262a', BK='#0c0a08',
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
function face(g,pts,c){g.fillStyle=c;g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.fill()}
function strokeP(g,pts,c,w){g.strokeStyle=c;g.lineWidth=w||2;g.lineJoin='miter';g.beginPath();g.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)g.lineTo(pts[i][0],pts[i][1]);g.closePath();g.stroke()}
function dither(g,x,y,w,h,c,n){g.fillStyle=c;for(let i=0;i<n;i++){const px=x+((i*17+3)%Math.max(1,w)),py=y+((i*13+5)%Math.max(1,h));if(((px+py)&1)===0)g.fillRect(px,py,1,1)}}
function rr(g,x,y,w,h,r,c){g.fillStyle=c;g.beginPath();if(g.roundRect)g.roundRect(x,y,w,h,r);else g.rect(x,y,w,h);g.fill()}

// 3/4 prism. ox,oy = grip-end center of the TOP. len grows toward the muzzle (up-left ~22°).
function prism(g,ox,oy,len,wid,thick,dep,pal){
  const a=-Math.PI+0.40; // ~23° above left
  const ca=Math.cos(a),sa=Math.sin(a);
  const p=function(l,s,v){return[ox+ca*l-sa*s*0.35-dep*v*0.50, oy+sa*l+s*0.88+dep*v*0.80]}
  // corners: l 0..len, s -wid/2..wid/2, v 0 (top) / 1 (down)
  const T=[p(0,-wid/2,0),p(len,-wid/2,0),p(len,wid/2,0),p(0,wid/2,0)];
  const F=[p(0,-wid/2,0),p(0,wid/2,0),p(0,wid/2,1),p(0,-wid/2,1)]; // near (grip) end
  const L=[p(0,-wid/2,0),p(len,-wid/2,0),p(len,-wid/2,1),p(0,-wid/2,1)]; // left/top-ish side
  const N=[p(len,-wid/2,0),p(len,wid/2,0),p(len,wid/2,1),p(len,-wid/2,1)]; // muzzle end
  const S=[p(0,wid/2,0),p(len,wid/2,0),p(len,wid/2,1),p(0,wid/2,1)];
  face(g,S,pal.dk||DK);
  face(g,L,pal.mid||ST2);
  face(g,N,pal.dk||DK);
  face(g,T,pal.hi||ST);
  face(g,F,pal.mid||ST2);
  // highlight rim along the top-left edge
  g.strokeStyle=pal.rim||HL;g.lineWidth=2;g.beginPath();g.moveTo(T[0][0],T[0][1]);g.lineTo(T[1][0],T[1][1]);g.stroke();
  g.strokeStyle=pal.ink||BK;g.lineWidth=2;
  strokeP(g,T,pal.ink||BK,2);
  dither(g,(T[0][0]|0)-2,(T[0][1]|0)-2,Math.max(8,len|0),Math.max(6,wid|0),pal.dot||HL,10);
  return {T,N,tip:p(len,0,0.3),grip:p(0,0,1),a};
}
function muzzleHole(g,x,y,rx,ry){
  g.fillStyle=DK;g.beginPath();g.ellipse(x,y,rx+1,(ry||rx*.7)+1, -0.4,0,7);g.fill();
  g.fillStyle=BK;g.beginPath();g.ellipse(x,y,rx*.6,(ry||rx*.7)*.5,-0.4,0,7);g.fill();
  g.fillStyle=HL2;g.globalAlpha=.5;g.beginPath();g.ellipse(x-rx*.2,y-(ry||rx*.7)*.25,rx*.35,(ry||rx*.7)*.18,-0.4,0,7);g.fill();g.globalAlpha=1;
}

function polish(c){
  if(!c||!c.getContext)return c;
  const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
  const w=c.width,h=c.height,d=g.getImageData(0,0,w,h),u=d.data,src=new Uint8ClampedArray(u);
  const A=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;return src[((y*w+x)<<2)+3]>110?1:0};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)<<2;if(src[i+3]<110)continue;
    const empty=(!A(x-1,y))+(!A(x+1,y))+(!A(x,y-1))+(!A(x,y+1));
    if(empty){u[i]=(src[i]*0.22)|0;u[i+1]=(src[i+1]*0.22)|0;u[i+2]=(src[i+2]*0.26)|0;u[i+3]=255}
    else if(!A(x-1,y-1)&&src[i]+src[i+1]+src[i+2]>200){
      u[i]=Math.min(255,src[i]+38);u[i+1]=Math.min(255,src[i+1]+28);u[i+2]=Math.min(255,src[i+2]+16);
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

// Toasty gloves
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
function triggerFinger(g,x,y,s,ang){g.save();g.translate(x,y);g.rotate(ang||0);g.scale(s,s);rr(g,-2,-10,5,16,2,GLV);g.fillStyle=GLV3;g.fillRect(-1,-10,3,2);g.restore()}
function handLeft(g,x,y,s){sleeve(g,x+6,y+14,.85,56,16*s);gloveBack(g,x,y,s,true)}
function handRight(g,x,y,s){sleeve(g,x+8,y+18,.95,58,18*s);gloveBack(g,x,y,s,false)}
function handKnife(g,x,y,s){sleeve(g,x+8,y+20,.95,62,20*s);gloveBack(g,x,y,s,false)}

const STEEL={hi:ST,mid:ST2,dk:DK,rim:HL,ink:BK,dot:HL};
const WOOD={hi:WD3,mid:WD,dk:WD2,rim:WD4,ink:BK,dot:WD4};

function tipOf(ox,oy,len){
  const a=-Math.PI+0.40,ca=Math.cos(a),sa=Math.sin(a);
  return[ox+ca*len, oy+sa*len];
}

function drawPistol(g,anim){
  // CRUMB CANNON — short, fat 3/4 rifle. Stock at right, muzzle up-left.
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0;
  // stock (back)
  prism(g,200,128,34,26,22,7,WOOD);
  // receiver, overlaps stock
  prism(g,176,116,58,38,26,11,STEEL);
  // ejection / rail on top of receiver
  g.fillStyle=DK;g.fillRect(148,98,28,6);g.fillStyle=HL;g.fillRect(150,98,22,2);
  g.save();g.translate(-sl*10,-sl*4);
  // short chunky barrel, overlaps receiver
  const b=prism(g,132,100,70,18,16,7,STEEL);
  g.fillStyle=BR;g.fillRect(78,70,8,5); // front sight
  const tip=tipOf(132,100,70);
  muzzleHole(g,tip[0],tip[1],8,6);
  g.restore();
  // mag
  prism(g,164,132+magY,20,16,22,5,STEEL);
  g.fillStyle=DK;g.fillRect(158,138+magY,8,10);
  // wood pump / forend
  prism(g,140,114,28,20,14,5,WOOD);
  if(magY>0)handLeft(g,118,118+magY*.25,.8);
  else handLeft(g,112,108,.86);
  g.fillStyle=BR;g.fillRect(154,124,5,10);triggerFinger(g,158,132,1,-0.25);
  handRight(g,196,132,1.08);
}

function drawShotgun(g,anim){
  const pump=anim&&anim.pump||0;
  const pY=pump<=0?0:pump<.45?pump/.45*12:(1-(pump-.45)/.55)*12;
  prism(g,204,130,38,28,22,7,WOOD);          // stock
  prism(g,174,116,64,36,24,10,STEEL);        // receiver
  prism(g,128,96,66,16,12,6,STEEL);          // barrel
  prism(g,136,106,54,12,10,4,STEEL);         // mag tube
  const tip=tipOf(128,96,66);
  muzzleHole(g,tip[0],tip[1],8,5);
  g.fillStyle=BR;g.fillRect(tip[0]+6,tip[1]-6,7,4);
  g.save();g.translate(-pY*0.95,pY*0.42);
  prism(g,150,112,36,22,16,6,WOOD);          // pump
  g.fillStyle=WD2;for(let i=0;i<4;i++)g.fillRect(128+i*8,116,5,10);
  handLeft(g,118,112,.86);
  g.restore();
  const n=(anim&&anim.ext)?6:4;
  for(let i=0;i<n;i++){g.fillStyle=BR;g.fillRect(150,98+i*6,11,5);g.fillStyle=BT;g.fillRect(150,98+i*6,3,5)}
  g.fillStyle=BR;g.fillRect(160,124,5,10);triggerFinger(g,164,132,1,-0.25);
  handRight(g,200,134,1.08);
}

function drawSMG(g,anim){
  const sl=anim&&anim.slide||0, magY=anim&&anim.magY||0;
  // collapsing wire stock
  g.fillStyle=DK;g.fillRect(196,126,22,5);g.fillRect(214,126,5,16);rr(g,206,138,16,10,2,WD);
  prism(g,176,114,56,32,22,9,STEEL);
  g.save();g.translate(-sl*7,-sl*3);
  prism(g,132,96,54,16,12,5,STEEL);
  g.fillStyle=DK;for(let i=0;i<5;i++){g.fillRect(96+i*6,86,2,3);g.fillRect(96+i*6,96,2,3)}
  const tip=tipOf(132,96,54);
  muzzleHole(g,tip[0],tip[1],6,5);
  g.restore();
  prism(g,160,128+magY,18,14,22,4,STEEL);
  if(magY>0)handLeft(g,118,118+magY*.3,.78);else handLeft(g,114,104,.82);
  g.fillStyle=BT;g.fillRect(132,96,22,3);
  g.fillStyle=BR;g.fillRect(154,118,4,9);triggerFinger(g,158,126,1,-0.25);
  handRight(g,196,128,1.04);
}

function drawChain(g,anim){
  prism(g,186,124,36,24,20,6,WOOD);
  prism(g,170,110,70,48,32,12,STEEL); // fat motor body
  rr(g,140,112,70,30,6,ST);g.fillStyle=DK;g.fillRect(148,120,50,12);
  g.fillStyle=BR2;g.fillRect(140,140,70,3);
  // carry handle
  g.fillStyle=DK;g.fillRect(148,74,30,22);g.fillRect(154,64,18,14);
  g.fillStyle=HL;g.fillRect(156,64,14,3);
  handLeft(g,136,78,.86);
  // 6-barrel drum at the muzzle (left)
  const tip=tipOf(170,110,70);
  const cx=tip[0]+4,cy=tip[1]+6;
  g.fillStyle=DK;g.beginPath();g.ellipse(cx,cy,26,18,-0.40,0,7);g.fill();
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3-0.40,x=cx+Math.cos(a)*12,y=cy+Math.sin(a)*8;
    g.fillStyle=i%2?ST:DK;g.beginPath();g.ellipse(x,y,6,4,-0.40,0,7);g.fill();
    g.fillStyle=BK;g.beginPath();g.ellipse(x,y,3,2,-0.40,0,7);g.fill();
  }
  rr(g,132,116,26,34,3,ST);for(let i=0;i<6;i++){g.fillStyle=BR;g.fillRect(136,120+i*4,18,3);g.fillStyle=BT;g.fillRect(136,120+i*4,3,3)}
  g.fillStyle=BR;g.fillRect(160,122,4,9);triggerFinger(g,164,130,1,-0.25);
  handRight(g,200,130,1.08);
}

function drawLauncher(g,anim){
  const load=anim&&anim.slide||0;
  prism(g,204,128,40,28,22,7,WOOD);
  prism(g,176,112,92,40,30,12,STEEL); // fat tube, overlaps stock
  for(let i=0;i<3;i++){g.fillStyle=BR2;g.fillRect(130+i*16,100,7,5)}
  const tip=tipOf(176,112,92);
  g.save();g.translate(-load*8,-load*4);
  rr(g,tip[0]+6,tip[1]-6,22,16,4,BR2);g.fillStyle=DK;g.fillRect(tip[0]+10,tip[1]-4,10,8);
  g.restore();
  muzzleHole(g,tip[0],tip[1],12,8);
  g.fillStyle=DK;g.fillRect(tip[0]+8,tip[1]-10,8,6);g.fillStyle=BR;g.fillRect(tip[0]+10,tip[1]-12,5,4);
  handLeft(g,120,108,.88);
  g.fillStyle=BR;g.fillRect(164,122,5,10);triggerFinger(g,168,130,1,-0.25);
  handRight(g,200,132,1.08);
}

function drawRail(g,anim){
  const magY=anim&&anim.magY||0;
  prism(g,200,128,36,24,20,6,WOOD);
  prism(g,176,114,90,22,16,8,STEEL);
  const tip=tipOf(176,114,90);
  // copper rails on top
  g.strokeStyle=CU;g.lineWidth=3;
  g.beginPath();g.moveTo(160,104);g.lineTo(tip[0]+8,tip[1]-4);g.stroke();
  g.beginPath();g.moveTo(168,112);g.lineTo(tip[0]+16,tip[1]+4);g.stroke();
  g.fillStyle=CU;g.fillRect(tip[0]+6,tip[1]-8,10,5);
  muzzleHole(g,tip[0],tip[1],7,5);
  prism(g,164,130+magY,22,16,16,4,WOOD);
  g.fillStyle=CU;g.fillRect(158,128+magY,6,4);g.fillRect(168,130+magY,6,4);
  if(magY>0)handLeft(g,122,120+magY*.3,.78);else handLeft(g,118,106,.84);
  g.fillStyle=BR2;g.font='bold 7px monospace';g.fillText('850',136,118);
  handRight(g,198,130,1.04);
}

function drawZapper(g,anim){
  const magY=anim&&anim.magY||0;
  prism(g,198,126,38,26,22,7,WOOD);
  prism(g,170,114,48,32,22,8,STEEL);
  // two short coil posts near the muzzle
  const base=tipOf(170,114,40);
  for(const ox of[0,20]){
    g.fillStyle=WD2;g.fillRect(base[0]+ox-2,base[1]+8,10,28);
    for(let y=base[1]+10;y<base[1]+36;y+=6){g.fillStyle=CU;g.fillRect(base[0]+ox-4,y,14,3);g.fillStyle=CU2;g.fillRect(base[0]+ox-4,y,14,1)}
    rr(g,base[0]+ox-4,base[1]-6,14,12,3,HL);
    g.fillStyle=CU;g.fillRect(base[0]+ox,base[1]-10,6,5);
  }
  muzzleHole(g,base[0]+8,base[1]-8,7,5);
  prism(g,162,130+magY,20,14,16,4,WOOD);
  if(magY>0)handLeft(g,120,122+magY*.3,.78);else handLeft(g,116,108,.84);
  g.fillStyle=BR;g.fillRect(154,122,4,9);triggerFinger(g,158,130,1,-0.25);
  handRight(g,198,130,1.04);
}

function drawKnife(g,anim){
  const sw=anim&&anim.swing||0;
  g.save();g.translate(168,130);g.rotate(-0.40-sw*.7);
  // short wide butter blade, 3/4, pointing up-left
  face(g,[[8,8],[-10,-8],[-44,-36],[-28,-46],[16,2]],HL);
  face(g,[[6,6],[-8,-6],[-36,-32],[-24,-40],[12,2]],ST);
  g.fillStyle='#ece6d8';
  g.beginPath();g.moveTo(-24,-40);g.lineTo(-36,-32);g.lineTo(-38,-34);g.lineTo(-26,-42);g.closePath();g.fill();
  g.fillStyle=HL;g.beginPath();g.ellipse(-34,-38,8,5,-0.5,0,7);g.fill();
  g.fillStyle=BT;g.fillRect(-10,-8,22,10);
  prism(g,8,10,24,16,16,4,WOOD);
  g.fillStyle=BR2;g.fillRect(-2,6,18,4);
  g.restore();
  handKnife(g,184,126,1.14);
}

function drawChicken(g,anim){
  prism(g,200,128,36,24,18,6,WOOD);
  prism(g,174,114,70,32,22,9,STEEL);
  g.fillStyle=WD;g.fillRect(140,108,24,10);
  const tip=tipOf(174,114,70);
  // rubber chicken at the muzzle, 3/4
  g.fillStyle='#e8c040';g.beginPath();g.ellipse(tip[0]+4,tip[1]+2,18,13,-0.40,0,7);g.fill();
  g.fillStyle='#c43030';g.beginPath();g.moveTo(tip[0]-4,tip[1]-10);g.lineTo(tip[0]+8,tip[1]-20);g.lineTo(tip[0]-14,tip[1]-16);g.closePath();g.fill();
  g.fillStyle='#111';g.fillRect(tip[0]-6,tip[1],3,3);g.fillRect(tip[0]+4,tip[1]-2,3,3);
  g.fillStyle='#c43030';g.beginPath();g.ellipse(tip[0]-8,tip[1]+6,5,3,-0.3,0,7);g.fill();
  handLeft(g,118,108,.84);
  g.fillStyle=BR;g.fillRect(158,122,5,10);triggerFinger(g,162,130,1,-0.25);
  handRight(g,200,132,1.06);
}

function drawHose(g,anim){
  // coiled garden hose at the right (grip side)
  for(let i=0;i<6;i++){
    g.strokeStyle=i%2?'#2a6a20':'#1a4a14';g.lineWidth=8;
    g.beginPath();g.ellipse(200-i*5,132-i*4,26-i*2,11,0.2,0,7);g.stroke();
  }
  g.lineWidth=1;
  prism(g,170,114,64,20,16,6,STEEL);
  const tip=tipOf(170,114,64);
  g.fillStyle='#8a9094';g.fillRect(tip[0]+4,tip[1]-6,18,14);
  g.fillStyle='#7ec8ff';g.globalAlpha=.7;g.beginPath();g.ellipse(tip[0]-2,tip[1]-2,8,5,-0.4,0,7);g.fill();g.globalAlpha=1;
  muzzleHole(g,tip[0],tip[1],7,5);
  g.fillStyle=BR;g.fillRect(148,116,12,8);
  handLeft(g,124,114,.86);
  triggerFinger(g,156,122,1,-0.2);
  handRight(g,196,128,1.08);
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

const MUZ={rifle:{x:68,y:73},shotgun:{x:67,y:70},smg:{x:82,y:75},chain:{x:110,y:89},
           launcher:{x:91,y:76},rail:{x:93,y:79},zapper:{x:141,y:90},knife:{x:132,y:92},
           chicken:{x:110,y:87},hose:{x:111,y:89}};

function attOf(){return{scope:typeof hasAtt==='function'&&hasAtt('scope'),ext:typeof hasAtt==='function'&&hasAtt('extmag'),butter:typeof hasAtt==='function'&&hasAtt('butter')}}
function drawAtts(ctx,id,gx,gy,sc,att,t){
  if(att.scope){
    const sx=100*sc, sy=70*sc;
    ctx.fillStyle='#1a1814';ctx.fillRect(gx+sx,gy+sy,28*sc,8*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+sx+2*sc,gy+sy+2*sc,16*sc,4*sc);
    ctx.fillStyle='#c8c0b0';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,4.5*sc,0,7);ctx.fill();
    ctx.fillStyle='#1a1814';ctx.beginPath();ctx.arc(gx+sx+24*sc,gy+sy+4*sc,2.2*sc,0,7);ctx.fill();
  }
  if(att.butter){
    const bx=(id=='knife'?170:90)*sc, by=(id=='knife'?100:126)*sc;
    ctx.fillStyle=BT;ctx.fillRect(gx+bx,gy+by,11*sc,9*sc);
    ctx.fillStyle=BR2;ctx.fillRect(gx+bx+2*sc,gy+by-4*sc,7*sc,5*sc);
  }
}
function drawBarrels(ctx,gx,gy,sc,ang){
  const cx=gx+110*sc, cy=gy+90*sc;
  for(let i=0;i<6;i++){
    const a=ang+i*Math.PI/3-0.35, x=cx+Math.cos(a)*12*sc, y=cy+Math.sin(a)*8*sc;
    ctx.fillStyle=i%2?ST:DK;
    ctx.beginPath();ctx.ellipse(x,y,6*sc,4*sc,-0.35,0,7);ctx.fill();
    ctx.fillStyle=BK;ctx.beginPath();ctx.ellipse(x,y,3*sc,2*sc,-0.35,0,7);ctx.fill();
  }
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

const FLASH=[];
(function bakeFlash(){
  function fr(paint){const c=mk(48,48),g=c.getContext('2d');g.imageSmoothingEnabled=false;paint(g);return c}
  function star(g,col,r,arms){
    g.fillStyle=col;
    for(let i=0;i<arms;i++){
      const a=i*(Math.PI*2/arms),x=24+Math.cos(a)*r,y=24+Math.sin(a)*r*.72;
      const w=i%2?3:5,h=i%2?10:16;
      g.fillRect(x-w/2,y-h/2,w,h);g.fillRect(x-h/2,y-w/2,h,w);
    }
  }
  FLASH[0]=fr(g=>{star(g,'#fff7e0',4,8);star(g,'#ffc040',10,8);g.fillStyle='#fff';g.fillRect(21,21,6,6)});
  FLASH[1]=fr(g=>{star(g,'#ffe9a0',6,6);star(g,'#ff8a20',12,6);g.fillStyle='#fff';g.fillRect(20,20,8,8);g.fillStyle='#00f0ff';g.fillRect(22,10,4,6)});
  FLASH[2]=fr(g=>{star(g,'#fff',3,4);g.fillStyle='#ffd080';for(let i=0;i<10;i++){const a=i*.62,l=8+(i%3)*4;g.fillRect(24+Math.cos(a)*l-1,24+Math.sin(a)*l*.7-1,3,3)}g.fillStyle='#fff';g.fillRect(22,22,4,4)});
})();

function biomeNeon(){
  if(typeof theme==='object'&&theme){
    if(typeof theme.motes==='string'&&theme.motes[0]==='#')return theme.motes;
    if(Array.isArray(theme.line)&&theme.line.length>=3){const[r,gv,b]=theme.line;return 'rgb('+r+','+gv+','+b+')'}
  }
  return '#ff00c8';
}
const neonTmp=typeof document!=='undefined'?mk(240,160):null;

const SWAY={
  rifle:{ax:1.1,ay:1.4,fx:.0016,fy:.0021,r:.01},
  shotgun:{ax:1.3,ay:1.6,fx:.0013,fy:.0017,r:.012},
  smg:{ax:.9,ay:1.1,fx:.0024,fy:.003,r:.008},
  chain:{ax:1.0,ay:1.1,fx:.0032,fy:.0036,r:.007},
  launcher:{ax:1.4,ay:1.5,fx:.0011,fy:.0014,r:.014},
  rail:{ax:.6,ay:.7,fx:.001,fy:.0013,r:.006},
  zapper:{ax:1.0,ay:.9,fx:.004,fy:.0028,r:.01},
  knife:{ax:1.2,ay:1.5,fx:.0019,fy:.0023,r:.014},
  chicken:{ax:1.2,ay:1.4,fx:.0015,fy:.0019,r:.01},
  hose:{ax:.9,ay:1.2,fx:.0019,fy:.0022,r:.009}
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
  // gentle idle breath + walk bob (viewmodel only)
  const idle=P.moving?0:1;
  const bobX=(Math.sin(now*S.fx)*S.ax+Math.sin(now*S.fx*2)*0.35*idle+buzz+spinShake*(Math.random()-.5))*mul;
  const bobY=(Math.sin(now*S.fy)*S.ay+(P.moving?Math.sin(now*.008)*2.6:Math.sin(now*.0016)*1.3))*mul;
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
    if(id=='shotgun'){tilt=.06;drop=5*mul;if(u>.8)pump=Math.min(1,(u-.8)/.2)}
    else if(id=='launcher'){
      if(u<.35){drop=u/.35*10*mul;tilt=u/.35*.08;slide=u/.35}
      else if(u<.7){drop=10*mul;tilt=.08;slide=1}
      else{drop=10*mul-(u-.7)/.3*10*mul;tilt=.08-(u-.7)/.3*.08;slide=1-(u-.7)/.3}
    }else{
      if(u<.28){drop=u/.28*12*mul;tilt=u/.28*.08}
      else if(u<.6){drop=12*mul;tilt=.08;magY=(u-.28)/.32*28}
      else if(u<.85){drop=12*mul-(u-.6)/.25*12*mul;tilt=.08-(u-.6)/.25*.08;magY=28-(u-.6)/.25*28;slide=1}
      else{drop=0;tilt=0;slide=1-(u-.85)/.15}
    }
  }

  const k=(H/200)*1.12*mul;
  const dw=240*k*.68*CLOSE, dh=160*k*.68*CLOSE;
  const touch=typeof isTouch!=='undefined'&&isTouch;
  const lefty=typeof sets==='function'&&!!sets().left;
  const portrait=touch&&(typeof innerWidth==='number')&&innerWidth<innerHeight*1.1;
  // lower-right (mirrored to lower-left when lefty). On touch, sit inward of the action buttons.
  let side;
  if(touch){side=lefty?(portrait?.40:.38):(portrait?.60:.58)}
  else side=lefty?0.18:0.88;
  const ax=W*side;
  const lift=(touch?2:8)*(H/200);
  const ay=H-lift;
  ctx.save();
  ctx.translate(ax+bobX*(lefty?-1:1), ay+bobY);
  if(lefty)ctx.scale(-1,1);
  const kickTilt=Math.min(.08,(P.kick||0)*.007)*mul;
  // art already carries the 3/4 angle; only a tiny local kick / reload tilt
  ctx.rotate(kickTilt+tilt+sw*.28+(Math.sin(now*S.fx)*S.r));
  ctx.imageSmoothingEnabled=false;
  // sit the sprite on the bottom-right of the anchor
  const gx=-dw+6*k-sw*14*k, gy=-dh+4*k+r*k*.4+drop-sw*12*k;
  const atlas=(typeof TT==='object'&&TT.GUN)||{};
  const pack=atlas[id]||atlas.rifle||{};
  let spr=pack.body;
  if(att.ext&&pack.bodyExt)spr=pack.bodyExt;
  if(pump>.15&&pack.bodyPump)spr=pack.bodyPump;
  if(magY>8&&pack.bodyMag)spr=pack.bodyMag;
  if(spr)ctx.drawImage(spr,gx,gy,dw,dh);
  if(pack.edge&&neonTmp){
    const tg=neonTmp.getContext('2d');tg.imageSmoothingEnabled=false;
    tg.globalCompositeOperation='copy';tg.fillStyle=biomeNeon();tg.fillRect(0,0,240,160);
    tg.globalCompositeOperation='destination-in';tg.drawImage(pack.edge,0,0);
    ctx.globalAlpha=.36;ctx.drawImage(neonTmp,gx,gy,dw,dh);ctx.globalAlpha=1;
  }
  const sc=dw/240;
  if(id=='chain')drawBarrels(ctx,gx,gy,sc,P.spin||0);
  drawAtts(ctx,id,gx,gy,sc,att,now);
  drawCasings(ctx,gx,gy,sc,rdt);
  let flashed=false;
  if(P.flash>0){
    const F=w.flash;
    if(F&&F.t){
      const m=MUZ[id]||{x:66,y:68}, q=Math.max(0,Math.min(1,P.flash/F.t));
      const mx=gx+m.x*sc, my=gy+m.y*sc;
      const fr=FLASH[((now/30)|0)%FLASH.length];
      const fs=Math.max(22*(H/200)*sc,(F.r||8)*(H/200)*mul*8*sc)*(0.8+0.2*q);
      ctx.imageSmoothingEnabled=false;
      ctx.globalAlpha=Math.min(1,.4+q);ctx.drawImage(fr,mx-fs,my-fs,fs*2,fs*2);ctx.globalAlpha=1;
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

viewKick=function(/*w*/){/* viewmodel-only kick. no camera recoil / yaw / shake */};
if(typeof update==='function'){
  const _u=update;
  update=function(dt){P.vak=0;_u(dt);P.vak=0};
}

const GUN5=installViewmodels();
if(typeof TT==='object'){
  TT.gunVer=GUN_VER;TT.GUN=GUN5;TT.wepSmall=wepSmall;TT.wepMul=wepMul;TT.wepClose=CLOSE;
  TT.bakeGunView=bakeGunView;TT.installViewmodels=installViewmodels;
  TT.liveVer='0.17.2';
}
})();
