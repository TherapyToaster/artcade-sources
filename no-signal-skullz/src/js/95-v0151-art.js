// =====================================================================
// v0.15.1 ART — bosses, pickups / props / chests / keys, gloves + guns,
// plus 0.15.0 follow-ups (attack frames, enemy fill, rogue CyberToaster).
// Original Toasty glitch-palette pixel art, nearest-neighbor only.
// Gun pose / size / CLOSE=1.15 and no camera recoil are unchanged.
// =====================================================================
(function(){
'use strict';
const ART_VER='0.15.1';
const BH=256, PH=128;

function lcg(s){s=(s>>>0)||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function PBn(s){return new PB(s,s)}
function inkOut(Q){Q.outline(INK,true)}
function shade(Q){autoShade(Q)}
function done(Q){shade(Q);inkOut(Q);return texFromPB(Q)}
function downTex(T,to){const fr=T.ts||(Math.sqrt(T.length)|0);const Q=new Uint32Array(to*to);Q.ts=to;const sc=fr/to;for(let y=0;y<to;y++)for(let x=0;x<to;x++)Q[y*to+x]=T[((y*sc)|0)*fr+((x*sc)|0)];return Q}
function ring(Q,cx,cy,rx,ry,c,w){w=w||2;const v=u32(c);for(let a=0;a<360;a+=2){const r=a*Math.PI/180;for(let k=0;k<w;k++)Q.set(cx+Math.cos(r)*(rx+k),cy+Math.sin(r)*(ry+k),v)}}
function spark(Q,x,y,s,c){const v=u32(c);for(let i=-s;i<=s;i++){Q.set(x+i,y,v);Q.set(x,y+i,v)}}
function typo(Q,s,x,y,c,sc){
  const G={A:[7,5,7,5,5],B:[7,5,7,5,7],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],F:[7,4,6,4,4],G:[7,4,5,5,7],H:[5,5,7,5,5],I:[7,2,2,2,7],K:[5,6,4,6,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],P:[7,5,7,4,4],R:[7,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],U:[5,5,5,5,7],W:[5,5,7,7,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7],'0':[7,5,5,5,7],'1':[2,2,2,2,2],'-':[0,0,7,0,0],'.':[0,0,0,0,2],' ':[0,0,0,0,0]};
  sc=sc||2;let cx=x;for(const ch of (''+s).toUpperCase()){const g=G[ch]||G['-'];for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(g[r]&(4>>b))Q.rect(cx+b*sc,y+r*sc,sc,sc,c);cx+=4*sc}
}

// ---------- bosses at 256, extra frames ----------
function paintFat(Q,o){
  const rg=o.rage,m=o.m,f=o.f|0,bob=(m==='move'?(f%2?4:0):(m==='idle'?(f%2?3:0):0));
  const cx=128, by=bob+(m==='hurt'?6:0);
  // wheels
  Q.ell(40,200,22,36,'#2b2b31');Q.ell(216,200,22,36,'#2b2b31');
  for(let k=0;k<6;k++){const a=(f*.4+k)*Math.PI/3;Q.line(40,200,40+Math.cos(a)*16,200+Math.sin(a)*26,'#c9ccd6',2);Q.line(216,200,216+Math.cos(a)*16,200+Math.sin(a)*26,'#c9ccd6',2)}
  Q.ell(40,200,6,8,'#e3b303');Q.ell(216,200,6,8,'#e3b303');
  // boosters + exhaust
  Q.box(8,86,28,48,'#c9ccd6',4);Q.box(220,86,28,48,'#c9ccd6',4);
  Q.rect(8,98,28,4,'#e3b303');Q.rect(220,98,28,4,'#e3b303');
  const fl=m==='move'?28+f*4:m==='atk'?40:m==='death'?0:10;
  if(fl){Q.ell(22,150,10,fl,rg?'#ff8a00':'#FFD400',{bias:.4});Q.ell(234,150,10,fl,rg?'#ff8a00':'#FFD400',{bias:.4});Q.ell(22,150+fl*.3,6,fl*.5,'#fff7a0');Q.ell(234,150+fl*.3,6,fl*.5,'#fff7a0')}
  // chair + body
  Q.box(56,150+by,144,28,'#c9ccd6',4);Q.box(62,172+by,132,28,rg?'#7c2945':'#f8387f',4);
  Q.ell(cx,148+by,56,44,rg?'#7c2945':'#f8387f');
  typo(Q,'BIG',cx-22,148+by,'#f6e7da',3);
  Q.box(88,186+by,80,16,'#e3b303',2);typo(Q,'FAT 1',98,188+by,'#111',2);
  // cup + joystick
  Q.box(36,118+by,24,32,'#c81020',4);Q.rect(40,126+by,16,8,'#fff');
  Q.box(196,128+by,22,16,'#c9ccd6',2);Q.ell(207,122+by,6,6,'#ff0040');
  // pizza or attack slice
  if(m==='atk'){Q.box(28,70+by,36,28,'#d8ab59',4);Q.ell(46,78+by,16,14,'#FFD400');Q.rect(40,74+by,6,6,'#ff5a00')}
  else Q.box(96,168+by,64,14,'#d8ab59',2);
  // head
  const hy=70+by;Q.ell(cx,hy,40,36,'#f2c8a8');
  Q.box(cx-40,hy-36,80,18,rg?'#3a1020':'#13204a',4);typo(Q,'FAT',cx-22,hy-32,'#fff',3);
  if(m==='hurt'||m==='death'){Q.line(cx-22,hy-8,cx-8,hy+4,'#111',3);Q.line(cx-8,hy-8,cx-22,hy+4,'#111',3);Q.line(cx+8,hy-8,cx+22,hy+4,'#111',3);Q.line(cx+22,hy-8,cx+8,hy+4,'#111',3)}
  else{Q.box(cx-36,hy-6,32,16,'#d8ab59',3);Q.box(cx+4,hy-6,32,16,'#d8ab59',3);Q.rect(cx-30,hy-4,10,4,'#fff6d8');Q.rect(cx+10,hy-4,10,4,'#fff6d8')}
  Q.ell(cx,hy+20,14,10,'#6b4a32');
  if(m==='death'){spark(Q,60,40,5,'#FFD400');spark(Q,200,50,4,'#FFD400');spark(Q,128,24,6,'#fff6d8')}
}
function paintToasty(Q,o){
  const rg=o.rage,m=o.m,f=o.f|0,by=(f%2?4:0)-(m==='move'?2:0),cx=128;
  if(rg){ring(Q,cx,80+by,70,70,'#ff0040',4);Q.ell(cx,80+by,58,58,'#1a0006')}
  Q.ell(cx,180+by,68,56,'#111114');Q.ell(cx,164+by,50,34,'#1c1c22');
  for(let x=60;x<196;x+=10)Q.rect(x,140+by,6,10+((x+f*3)%12),'#e3c42a'); // butter drips
  typo(Q,'NICE',cx-28,200+by,'#fff',3);
  Q.ell(cx,170+by,10,10,'#d8ab59'); // medallion
  if(m==='atk'){
    Q.box(20,120+by,28,48,'#111114',6);Q.box(208,120+by,28,48,'#111114',6);
    Q.ell(34,110+by,10,10,'#ff4fd8');Q.ell(222,110+by,10,10,'#ff4fd8');
  }
  const hy=80+by+(m==='hurt'?6:0);
  Q.ell(cx,hy,48,46,rg?'#2a0a0e':'#16161a');Q.box(cx-32,hy+10,64,28,rg?'#2a0a0e':'#16161a',4);
  Q.ell(cx-20,hy-4,14,14,'#000');Q.ell(cx+20,hy-4,14,14,'#000');
  const ec=m==='hurt'?'#fff':rg?'#ff0040':'#FFD400';
  Q.ell(cx-20,hy-4,7,7,ec,{flat:1,tone:2});Q.ell(cx+20,hy-4,7,7,ec,{flat:1,tone:2});
  spark(Q,cx-20,hy-4,5,ec);spark(Q,cx+20,hy-4,5,ec);
  for(let i=0;i<5;i++)Q.box(cx-26+i*12,hy+18,8,12,'#d8d0c0',1);
  Q.box(cx-44,hy-52,88,22,'#e3b303',4);typo(Q,'ACID',cx-28,hy-48,'#111',3);
  if(m==='death'){spark(Q,70,40,6,'#FFD400');spark(Q,190,36,5,'#ff0040')}
}
function paintTrig(Q,o){
  const rg=o.rage,m=o.m,f=o.f|0,sh=m==='idle'?(f%2?4:-4):m==='move'?(f%2?8:-8):0,cx=128+sh,by=m==='hurt'?6:0;
  Q.ell(cx,190+by,70,50,rg?'#3a0a30':'#2a0f2a');
  Q.ell(cx,170+by,52,30,'#3b1537');
  typo(Q,'TRIGGERED',cx-64,176+by,'#ff4fd8',3);
  // candle chart
  for(let k=0;k<6;k++){const up=(k+f)&1,h=12+((k*7+f)%20);Q.rect(cx-30+k*10,150+by-h,7,h,up?'#00ff66':'#ff0040')}
  if(m==='atk'){Q.box(cx+40,80+by,20,44,'#c81020',5);Q.rect(cx+43,96+by,14,8,'#fff')}
  else Q.box(cx+36,150+by,20,36,'#c81020',4);
  const hy=86+by;
  Q.ell(cx,hy,44,42,'#f0a0c8');
  Q.box(cx-40,hy-40,80,16,'#1a0a18',3);
  Q.rect(cx-18,hy-8,12,14,'#111');Q.rect(cx+6,hy-8,12,14,'#111');
  Q.rect(cx-16,hy-10,4,4,'#00f0ff');Q.rect(cx+8,hy-10,4,4,'#ff00c8');
  if(rg)Q.rgbSplit(3);
  if(m==='death'){Q.tear(90,8,14);spark(Q,cx,40,6,'#ff4fd8')}
}
function paintBlankey(Q,o){
  const rg=o.rage,m=o.m,f=o.f|0,sh=!!o.shield,by=f%2?4:0;
  const col=rg?'#ffb000':'#FFD400',dk=rg?'#b06000':'#c9a300';
  if(sh){ring(Q,128,120,100,108,'#fff7a0',3);ring(Q,128,120,88,96,'#FFD400',5)}
  // blanket dome filling the frame
  Q.ell(128,130+by,100,110,col);
  Q.ell(128,150+by,80,70,dk,{bias:-.15});
  for(let k=0;k<7;k++){const x=40+k*28,w=m==='move'?12:8;Q.ell(x,230+((k+f)%2?w:-w),16,18,col)}
  const rnd=lcg(3+f);for(let i=0;i<40;i++)Q.rect(40+(rnd()*176)|0,60+(rnd()*140)|0,6,6,'#fff7a044');
  // face peeking from under the blanket
  Q.ell(128,110+by,36,32,'#f2c8a8');
  if(m==='hurt'||m==='death'){Q.line(110,100+by,122,112+by,'#111',3);Q.line(122,100+by,110,112+by,'#111',3);Q.line(134,100+by,146,112+by,'#111',3);Q.line(146,100+by,134,112+by,'#111',3)}
  else{Q.rect(112,104+by,12,12,'#111');Q.rect(132,104+by,12,12,'#111')}
  Q.rect(118,122+by,20,4,'#111');
  typo(Q,'BLANK',84,30+by,'#6a4a10',3);
  if(m==='atk'&&!sh){spark(Q,50,80,6,'#fff7a0');spark(Q,206,90,5,'#FFD400')}
  if(m==='death'){Q.tear(120,10,16)}
}
function paintNit(Q,o){
  const m=o.m,f=o.f|0,rg=o.rage,mask=o.mask,by=(f%2?3:0)+(m==='hurt'?8:0),cx=128;
  Q.ell(cx,200+by,64,44,'#0c0c0e');
  typo(Q,'BE MEAN',cx-48,186+by,rg?'#ff0040':'#e3b303',3);
  typo(Q,'TRUST',cx-36,208+by,'#c9ccd6',2);
  // arms + mask
  Q.box(36,150+by,20,50,'#0c0c0e',6);Q.box(200,150+by,20,50,'#0c0c0e',6);
  const mc=mask==='comedy'?'#FFD400':mask==='tragedy'?'#ff0040':null;
  if(m==='atk'||mc){
    const mx=m==='atk'?cx:200,my=m==='atk'?60+by:130+by;
    Q.ell(mx,my,28,32,mc||'#e3b303');
    if(mask==='tragedy'||rg){Q.rect(mx-14,my-8,10,10,'#111');Q.rect(mx+4,my-8,10,10,'#111');Q.rect(mx-10,my+10,20,8,'#111')}
    else{Q.rect(mx-14,my-6,10,8,'#111');Q.rect(mx+4,my-6,10,8,'#111');Q.rect(mx-8,my+8,16,4,'#111')}
  }
  // pyramid head
  const hy=by;
  for(let y=16;y<150;y++){const w=((y-16)*0.85)|0;Q.rect(cx-w/2,y+hy,Math.max(2,w),1,'#e3b303')}
  for(let y=16;y<150;y++){const w=((y-16)*0.85)|0;Q.rect(cx,y+hy,Math.max(1,w/2),1,'#9e7517')}
  // all-seeing eye
  const eh=m==='hurt'?6:m==='atk'?16:12;
  Q.ell(cx,96+hy,28,eh,'#ecfdff');
  Q.ell(cx,96+hy,12,Math.max(3,eh*0.55),'#e3b303');
  Q.ell(cx,96+hy,6,Math.max(2,eh*0.3),'#0b0a0f');
  if(m==='death'){spark(Q,cx,20,7,'#e3b303');Q.tear(80,8,12)}
}

function b15frame(painter,o){const Q=PBn(BH);painter(Q,o);if(o.rage&&o.m!=='death'){/* already handled */}return done(Q)}
function b15set(painter,extra){
  extra=extra||{};const S={};
  for(const rage of[0,1]){
    const k=rage?'rage':'base';
    const mk=(m,f)=>b15frame(painter,Object.assign({m,f,rage},extra));
    S[k]={idle:[mk('idle',0),mk('idle',1),mk('idle',2),mk('idle',3)],
          move:[mk('move',0),mk('move',1),mk('move',2),mk('move',3)],
          atk:[mk('atk',0),mk('atk',1),mk('atk',2)],
          hurt:[mk('hurt',0),mk('hurt',1)],
          death:[mk('death',0),mk('death',1),mk('death',2)]};
  }
  return S;
}
if(typeof B7TEX!=='undefined')SKZ_LAZY.defer('bosses151',()=>{
  B7TEX.fat=b15set(paintFat);
  B7TEX.toasty=b15set(paintToasty);
  B7TEX.triggered=b15set(paintTrig);
  B7TEX.blankey=b15set(paintBlankey);
  B7TEX.blankey.shield=b15set(paintBlankey,{shield:1}).base;
  B7TEX.nit=b15set(paintNit);
  B7TEX.nit.comedy=b15set(paintNit,{mask:'comedy'}).base;
  B7TEX.nit.tragedy=b15set(paintNit,{mask:'tragedy'}).rage;
});

// ---------- rogue CyberToaster: 256 wedge, full anim sets ----------
function paintWedge(Q,o){
  const holder=!!o.holder, crack=o.crack|0, m=o.m||'idle', f=o.f|0;
  const body=holder?'#e3b303':'#9aa3a8', lite=holder?'#ffe27a':'#c8d0d4', dark=holder?'#8a6a18':'#5c6468', trim=holder?'#00f0ff':'#ecfdff';
  const bob=m==='move'?(f%2?4:0):0, lean=m==='atk'?8:m==='hurt'?-6:0;
  const ox=lean, oy=bob+(m==='death'?20:0);
  // large readable wedge filling the canvas (side-front 3/4)
  const x0=16+ox, y0=70+oy;
  // shadow
  Q.ell(128+ox,236+oy,90,14,'#00000066',{flat:1,tone:2});
  // underbelly
  Q.box(x0,150+oy,224,56,dark,8);
  // main wedge body
  for(let y=0;y<90;y++){
    const t=y/90, w=40+t*180;
    const xx=x0+20+(180-w)/2, yy=y0+y;
    Q.rect(xx,yy,w,1, y<8?lite:body);
    if(y>70)Q.rect(xx,yy,w,1,dark);
  }
  // highlight edge
  Q.line(x0+36,y0+8,x0+20,y0+88,lite,4);
  // toast slots (identity)
  for(let i=0;i<4;i++){
    const sx=x0+100+i*22, sy=y0+18-(m==='atk'?6:0);
    Q.box(sx,sy,16,36,'#1a1814',2);
    Q.rect(sx+3,sy+4,10,10,'#5a3820');
    Q.rect(sx+4,sy+6,8,6,'#e8c040');
    if(holder)Q.rect(sx+4,sy-10,8,12,'#e8c040');
  }
  // windshield
  Q.box(x0+28,y0+22,70,40,'#7ec8ff',6);
  Q.rect(x0+32,y0+26,62,10,trim);
  if(crack){
    for(let i=0;i<crack;i++){Q.line(x0+50,y0+36,x0+40+i*12,y0+22+i*8,'#ecfdff',2);Q.line(x0+50,y0+36,x0+70-i*8,y0+50+i*4,'#ecfdff',1)}
    if(crack>=3)Q.rect(x0+36,y0+28,40,20,'#00f0ff44');
  }
  // nose grille
  Q.box(x0+8,y0+70,36,28,dark,3);
  for(let i=0;i<4;i++)Q.rect(x0+12,y0+74+i*6,28,3,'#1a1814');
  // wheels
  const spin=m==='move'||m==='atk';
  Q.ell(x0+50,210+oy,28,28,'#111');Q.ell(x0+186,210+oy,28,28,'#111');
  Q.ell(x0+50,210+oy,12,12,trim);Q.ell(x0+186,210+oy,12,12,trim);
  if(spin){Q.rect(x0+48,196+oy,4,28,lite);Q.rect(x0+184,196+oy,4,28,lite)}
  // badge
  Q.box(x0+150,y0+64,64,20,'#0a1430',2);
  typo(Q,'TOAST',x0+156,y0+68,holder?'#00f0ff':'#FFD400',2);
  if(m==='hurt'){Q.rect(x0+20,y0+40,20,8,'#ff0040')}
  if(m==='death'){Q.tear(120,10,16);spark(Q,80,60,5,'#FFD400')}
  if(m==='atk'){spark(Q,x0+20,y0+80,5,trim);Q.ell(x0+8,y0+96,16,8,'#FFD400',{bias:.4})} // ram flare
}

function bakeWedgeSet(holder,crack){
  const mk=(m,f)=>{const Q=PBn(BH);paintWedge(Q,{holder,crack,m,f});return done(Q)};
  const pack={idle:[mk('idle',0),mk('idle',1),mk('idle',2),mk('idle',3)],
              walk:[mk('move',0),mk('move',1),mk('move',2),mk('move',3)],
              atk:[mk('atk',0),mk('atk',1),mk('atk',2)],
              hurt:[mk('hurt',0),mk('hurt',1)],
              dead:[mk('death',0),mk('death',1),mk('death',2)]};
  pack.side=mk('idle',0);pack.back=mk('idle',1);
  return pack;
}
function installToasterBoss(){
  const sets={
    cybertoaster:bakeWedgeSet(false,0),
    cybertoasterH:bakeWedgeSet(true,0),
    cybertoasterC:bakeWedgeSet(false,3),
    cybertoasterHC:bakeWedgeSet(true,3)
  };
  if(typeof ANIM!=='undefined')for(const k in sets){ANIM[k]=sets[k];SPR[k]=sets[k].idle[0]}
  else for(const k in sets)SPR[k]=sets[k].idle[0];
}

// ---------- pickups, props, chests, keys at 128 ----------
function paintPickup(name,v){
  const Q=PBn(PH),cx=64,cy=64;
  const rnd=lcg((name.length*17+v*9)|0);
  if(name==='health'||name==='toast'){
    Q.box(22,28,84,72,'#c8862a',10);Q.rect(28,36,72,10,'#e8c878');Q.rect(28,80,72,8,'#8a5a20');
    typo(Q,'HP',40,54,'#0b0a0f',3);
  }else if(name==='ammo'||name==='shells'||name==='cells'||name==='rockets'){
    const col=name==='shells'?'#c8862a':name==='cells'?'#00f0ff':name==='rockets'?'#ff5a00':'#6a7060';
    Q.box(20,30,88,76,col,6);Q.box(26,36,76,28,'#1a1814',3);
    typo(Q,name==='shells'?'SHL':name==='cells'?'CEL':name==='rockets'?'RKT':'AMMO',28,80,'#0b0a0f',2);
    for(let i=0;i<3;i++)Q.rect(32+i*20,42,12,16,'#FFD400');
  }else if(name==='halo'){
    ring(Q,cx,cy-4,36,12,'#FFD400',4);ring(Q,cx,cy-4,28,8,'#fff6d8',2);
    Q.ell(cx,cy+16,28,26,'#cbbcd9');Q.rect(cx-12,cy+8,8,8,'#0b0a0f');Q.rect(cx+4,cy+8,8,8,'#0b0a0f');
  }else if(name==='bone'||name==='skz'||name.indexOf('skz')===0){
    const gold=/5/.test(name), cry=/25/.test(name);
    const bone=cry?'#bff7ff':gold?'#ffd84a':'#ecfdff';
    Q.ell(cx,cy,26,24,bone);Q.box(cx-16,cy+8,32,20,bone,4);
    Q.rect(cx-14,cy-4,8,8,'#0b0a0f');Q.rect(cx+6,cy-4,8,8,'#0b0a0f');
    if(gold||cry)Q.box(cx-28,cy-8,56,10,gold?'#c8862a':'#ff00c8',2);
    if(v)spark(Q,cx+22,cy-16,3,cry?'#00f0ff':'#FFD400');
  }else if(name.indexOf('armor')===0){
    const t=name==='armor3'?2:name==='armor2'?1:0;
    const c=['#c8862a','#FFD400','#2a1814'][t];
    Q.box(28,32,72,72,c,8);typo(Q,['CRUST','GOLD','BURNT'][t],30,60,'#0b0a0f',2);
  }else if(name==='crumbs'){
    for(let i=0;i<8;i++)Q.ell(24+(rnd()*80)|0,30+(rnd()*70)|0,8+rnd()*6,6,'#c8862a');
  }else if(name==='burrito'||name==='pizza'||name==='glizzy'){
    Q.ell(cx,cy,36,22,name==='pizza'?'#FFD400':'#c8862a');Q.ell(cx,cy,24,14,'#7c2945');
  }else if(name==='goldbar'||name==='fakebar'){
    Q.box(20,48,88,36,name==='fakebar'?'#8a7a40':'#e3b303',6);Q.rect(24,52,80,8,'#fff6d8');
  }else if(name==='ishard'||name==='shard'||name==='orb'){
    Q.ell(cx,cy,22,28,'#00f0ff');Q.ell(cx,cy,10,14,'#ecfdff');
  }else if(name==='key'){
    Q.ell(36,48,16,16,'#e3b303');Q.rect(48,44,52,8,'#e3b303');Q.rect(84,44,8,20,'#e3b303');Q.rect(72,44,8,16,'#e3b303');
    Q.ell(36,48,6,6,'#0b0a0f');
  }else if(name==='crate'){
    Q.box(16,20,96,96,'#8a5a28',6);Q.rect(20,24,88,8,'#d8ab59');Q.rect(62,20,6,96,'#5a3818');Q.rect(16,64,96,6,'#5a3818');
  }else if(name==='barrel'){
    Q.ell(cx,24,28,10,'#6a3a20');Q.box(36,24,56,84,'#6a3a20',4);Q.ell(cx,108,28,10,'#4a2814');
    Q.rect(36,48,56,8,'#e3b303');
  }else if(name==='chest'||name==='chestO'||name==='chestG'||name==='chestGO'){
    const gold=name.indexOf('G')>=0, open=name.indexOf('O')>=0;
    Q.box(16,open?64:48,96,56,gold?'#8a6a08':'#4a2608',6);
    for(let i=0;i<4;i++)Q.rect(20, (open?70:54)+i*12,88,3,'#2a1404');
    Q.box(18,open?20:50,92,open?28:20,gold?'#e3b303':'#7a4410',6);
    Q.rect(22,open?24:54,84,4,gold?'#fff6d8':'#d8ab59');
    Q.rect(16,open?64:48,8,8,'#c8862a');Q.rect(104,open?64:48,8,8,'#c8862a');
    Q.rect(56,open?64:60,16,20,'#FFD400');Q.rect(60,open?68:64,8,8,'#1a1008');
    if(open){Q.rect(24,70,80,8,'#1a1008');for(let i=0;i<6;i++)Q.rect(28+i*12,74,8,12,'#ecfdff')}
  }else if(name==='brazier0'||name==='brazier1'){
    Q.box(40,80,48,40,'#4a4a50',4);Q.box(32,70,64,16,'#6a6a70',3);
    const h=name==='brazier1'?36:24;Q.ell(cx,70-h/2,18,h,'#FFD400',{bias:.4});Q.ell(cx,70-h/2-8,10,14,'#fff7a0');
  }else if(name==='crt0'||name==='crt1'){
    Q.box(20,16,88,96,'#2a2a30',6);Q.box(28,24,72,56,'#0b0a0f',3);
    for(let y=28;y<76;y+=6)Q.rect(28,y,72,1,name==='crt1'?'#0a4040':'#1a2222');
    typo(Q,name==='crt1'?'PLAY':'404',36,48,'#00f0ff',2);
  }else if(name==='bonepile'){
    for(let i=0;i<6;i++){Q.ell(30+i*12,70+(i%2)*8,14,8,'#cbbcd9');Q.rect(28+i*12,78+(i%2)*8,16,4,'#cbbcd9')}
  }else if(name==='spikeD'||name==='spikeU'){
    const up=name==='spikeU';
    Q.box(36,up?20:70,56,40,'#4a4a50',4);
    for(let i=0;i<4;i++){Q.rect(44+i*12,up?8:50,8,up?24:28,'#c8d0d4')}
  }else if(name==='vendor'){
    Q.box(16,20,96,100,'#2a1a30',6);Q.box(24,28,80,40,'#0b0a0f',3);typo(Q,'SHOP',36,42,'#e3b303',3);
  }else if(name==='corpse'){
    Q.ell(cx,cy+10,40,16,'#6a5a70');Q.ell(40,cy,16,14,'#cbbcd9');
  }else{
    Q.ell(cx,cy,28,28,'#e3b303');
  }
  return done(Q);
}

function installPickups(){
  const names=['health','ammo','shells','cells','halo','bone','toast','orb','shard','skz','skz1','crumbs','armor1','armor2','armor3','rockets','burrito','pizza','glizzy','goldbar','fakebar','ishard','key','crate','barrel','chest','chestO','chestG','chestGO','brazier0','brazier1','crt0','crt1','bonepile','spikeD','spikeU','vendor','corpse'];
  // also skz5 / skz25 coin frames if present
  for(let v of[1,5,25])for(let i=0;i<8;i++)names.push('skz'+v+'f'+i);
  if(typeof SPR==='undefined')return;
  for(const n of names){
    if(!SPR[n]&&n.indexOf('skz')!==0&&n!=='key')continue;
    const tex=paintPickup(n, /f[1-7]/.test(n)?1:0);
    SPR[n]=tex;
    if(typeof ANIM!=='undefined'&&ANIM[n]&&ANIM[n].idle)ANIM[n].idle=[tex,paintPickup(n,1)];
  }
  // generic skz
  if(SPR.skz1)SPR.skz=SPR.skz1;
  if(!SPR.key)SPR.key=paintPickup('key',0);
}

// ---------- gloves + gun viewmodels (same pose / size / CLOSE) ----------
function dressGloves(){
  if(typeof gloveBack!=='function')return;
  const _gb=gloveBack,_sl=typeof sleeve==='function'?sleeve:null;
  gloveBack=function(g,x,y,s,flip){
    _gb(g,x,y,s,flip);
    g.save();g.translate(x,y);g.scale(flip?-s:s,s);
    // extra leather ramps + stitch highlights, same silhouette
    g.fillStyle='#fff6d8';g.globalAlpha=.55;g.fillRect(-11,-5,8,2);g.fillRect(2,-5,6,2);
    g.globalAlpha=1;g.fillStyle='#c8b89a';g.fillRect(-12,6,24,1);
    g.fillStyle='#0b0a0f';g.fillRect(-10,-1,3,1);g.fillRect(-4,-1,3,1);g.fillRect(2,-1,3,1);g.fillRect(8,-1,3,1);
    g.restore();
  };
  if(_sl){
    sleeve=function(g,x,y,ang,len,wid){
      _sl(g,x,y,ang,len,wid);
      g.save();g.translate(x,y);g.rotate(ang);
      g.fillStyle='#00f0ff';g.fillRect(-wid/2+1,1,wid-2,1);
      g.fillStyle='#fff6d822';g.fillRect(-wid/2+3,8,4,Math.max(4,len-12));
      g.restore();
    };
  }
}
function relineGuns(){
  dressGloves();
  if(typeof installViewmodels==='function')installViewmodels();
  // keep version + close flags exactly
  if(typeof TT!=='undefined'){TT.gunVer='0.11.2';TT.wepClose=1.15}
}

function boot151(){
  try{
    installToasterBoss();
    installPickups();
    relineGuns();
  }catch(err){console.error('v0151 art',err)}
}
SKZ_LAZY.defer('boot151',()=>boot151());
// if 94 enemy bake is async later, bosses are already in
if(typeof loadAtlas==='function'){
  const _la151=loadAtlas;
  loadAtlas=function(){const r=_la151.apply(this,arguments);if(r&&r.then)r.then(()=>boot151());else setTimeout(boot151,0);return r};
}

TT.artVer=ART_VER;
TT.bossArtVer=ART_VER;
})();
