// v0.17.2 — distinct figurine silhouettes (not floating balls).
// Original 256px pixel art, varied height/width, some skeletal bodies/legs.
(function(){
const BH=256;
function PBn(s){return new PB(s,s)}
function done(Q){if(typeof autoShade==='function')autoShade(Q);if(Q.outline)Q.outline(typeof INK!=='undefined'?INK:'#0b0a0f',true);return texFromPB(Q)}
function flashHurt(Q){const d=Q.d;for(let i=0;i<d.length;i++){const v=d[i];if(!v)continue;const r=Math.min(255,(v&255)+90),g=((v>>8)&255)*.5|0,b=((v>>16)&255)*.5|0;d[i]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}}
function spark(Q,x,y,s,c){const v=typeof u32==='function'?u32(c):0xff00c8ff;for(let i=-s;i<=s;i++){Q.set(x+i,y,v);Q.set(x,y+i,v)}}
function pose(p){
  const S={ox:0,oy:0,jaw:0,flash:0,dead:0,scale:1,flap:0,shield:3,open:0,mode:0};
  if(p==='idle1')S.oy=2;
  else if(p==='idle2')S.oy=1;
  else if(p==='w0'){S.ox=-6;S.oy=3}
  else if(p==='w1')S.oy=0;
  else if(p==='w2'){S.ox=6;S.oy=3}
  else if(p==='w3')S.oy=0;
  else if(p==='atk'){S.open=1;S.jaw=22;S.ox=6;S.oy=-4;S.flap=1}
  else if(p==='atk1'){S.open=2;S.jaw=32;S.ox=10;S.flap=2}
  else if(p==='atk2'){S.open=1;S.jaw=14;S.ox=-4;S.flap=1}
  else if(p==='hurt'){S.flash=1;S.ox=8}
  else if(p==='hurt1'){S.flash=1;S.ox=14;S.oy=6}
  else if(p==='dead'){S.dead=1;S.oy=36;S.scale=.8;S.flap=-1}
  else if(p==='dead1'){S.dead=2;S.oy=56;S.scale=.65}
  else if(p==='dead2'){S.dead=3;S.oy=74;S.scale=.5}
  else if(typeof p==='string'&&p.slice(0,2)==='s'&&p.length===2)S.shield=+p[1];
  return S;
}
function bakeSet(paint, extra){
  function fr(p){const Q=PBn(BH);paint(Q,pose(p));const t=done(Q);t.ts=BH;return t}
  const pack={idle:[fr('idle'),fr('idle1'),fr('idle2'),fr('idle1')],
    walk:[fr('w0'),fr('w1'),fr('w2'),fr('w3')],
    atk:[fr('atk'),fr('atk1'),fr('atk2')],
    hurt:[fr('hurt'),fr('hurt1')],
    dead:[fr('dead'),fr('dead1'),fr('dead2')]};
  if(extra){for(const k of extra)pack[k]=[fr(k)]}
  pack.side=pack.idle[0];pack.back=pack.idle[1];
  return pack;
}

function boneBody(Q,cx,hy,pal,S,kind){
  // hy = hip/chest y. Hunched ribcage + arms + legs under a skull.
  const bone=pal.bone||'#c8c0b8', dk=pal.jaw||'#6a6058', hi=pal.hi||'#ece6d8';
  const lean=S.ox?Math.sign(S.ox)*3:0;
  // spine
  Q.rect(cx-2+lean,hy-8,5,36,bone);
  Q.rect(cx-1+lean,hy-8,2,36,hi);
  // ribs
  for(let i=0;i<5;i++){
    const y=hy-4+i*6,w=16-i,ox=lean;
    Q.box(cx-w+ox,y,w*2,3,bone,1);Q.rect(cx-w+ox,y,2,3,dk);Q.rect(cx+w-2+ox,y,2,3,dk);
  }
  // pelvis
  Q.box(cx-12+lean,hy+28,24,8,bone,2);
  if(kind==='spider'){
    const legs=[[-38,16,-54,46],[-28,20,-40,58],[-16,24,-18,62],[16,24,18,62],[28,20,40,58],[38,16,54,46]];
    const phase=S.ox||0;
    for(let i=0;i<legs.length;i++){
      const[ax,ay,bx,by]=legs[i], sway=(i%2?1:-1)*phase;
      Q.line(cx+ax,hy+ay,cx+bx+sway,hy+by,bone,3);
      Q.line(cx+bx+sway,hy+by,cx+bx+sway+(ax<0?-8:8),hy+by+10,dk,3);
    }
    return;
  }
  // arms
  Q.line(cx-14+lean,hy,cx-28+lean,hy+22,bone,3);
  Q.line(cx+14+lean,hy,cx+26+lean,hy+18,bone,3);
  Q.box(cx-32+lean,hy+20,8,6,bone,2);Q.box(cx+22+lean,hy+16,8,6,bone,2);
  // legs (hunched, staggered walk)
  const lswing=S.ox||0, rswing=-lswing;
  Q.line(cx-8+lean,hy+34,cx-14+lswing,hy+58,bone,4);
  Q.line(cx-14+lswing,hy+58,cx-16+lswing,hy+78,dk,4);
  Q.box(cx-22+lswing,hy+76,12,5,bone,1);
  Q.line(cx+8+lean,hy+34,cx+12+rswing,hy+56,bone,4);
  Q.line(cx+12+rswing,hy+56,cx+16+rswing,hy+78,dk,4);
  Q.box(cx+10+rswing,hy+76,12,5,bone,1);
}

function sockets(Q,x1,y1,x2,y2,rx,ry,pal){
  Q.ell(x1,y1,rx,ry,pal.eye||'#0b0a0f');Q.ell(x2,y2,rx,ry,pal.eye||'#0b0a0f');
  if(pal.glow){Q.ell(x1,y1,rx*.4,ry*.5,pal.glow);Q.ell(x2,y2,rx*.4,ry*.5,pal.glow)}
}

function paintScream(Q,S){
  const cx=128+S.ox, sc=S.scale||1;
  const pal={bone:'#9aa0a8',hi:'#e8eef4',jaw:'#5a6068',eye:'#0b0a0f',glow:'#00f0ff',teeth:'#d0d4d8'};
  const cy=78+S.oy; // high, tall figure
  if(S.dead){Q.box(cx-30,210,60,16,pal.bone,4);if(S.flash)flashHurt(Q);return}
  // elongated cranium (tall, not a ball)
  const rx=38*sc, ry=58*sc;
  Q.box(cx-rx,cy-ry,rx*2,ry*1.55,pal.bone,18);
  Q.ell(cx,cy-ry*.15,rx,ry*.7,pal.bone);
  Q.ell(cx-rx*.3,cy-ry*.45,rx*.45,ry*.28,pal.hi);
  if(pal.chrome!==undefined){}
  Q.rect(cx-rx*.2,cy-ry*.7,rx*.7,3,'#ff6ad8');Q.rect(cx+rx*.2,cy-ry*.1,3,ry*.4,'#00f0ff');
  sockets(Q,cx-16,cy-8,cx+16,cy-8,11,13,pal);
  Q.box(cx-6,cy+10,12,16,pal.eye||'#0b0a0f',2); // long nasal slit
  // huge hanging open jaw
  const jaw=26+(S.jaw||0)+(S.open?12:0);
  Q.box(cx-28,cy+28,56,10,pal.bone,3);
  for(let i=0;i<7;i++)Q.rect(cx-24+i*8,cy+28,3,10,pal.eye||'#0b0a0f');
  Q.box(cx-32,cy+28+jaw,64,16,pal.jaw,8);
  for(let i=0;i<6;i++)Q.rect(cx-26+i*9,cy+28+jaw,4,10,pal.eye||'#0b0a0f');
  // jaw hinges
  Q.rect(cx-34,cy+28,5,jaw,pal.jaw);Q.rect(cx+29,cy+28,5,jaw,pal.jaw);
  if(S.open){for(let i=0;i<5;i++){const a=-1.3+i*.5,l=36+S.open*10;Q.line(cx,cy+40,cx+Math.cos(a)*l,cy+40+Math.sin(a)*l,'#ff00c8',2)}}
  boneBody(Q,cx,cy+70+jaw*.3,pal,S,'hunched');
  spark(Q,cx-40,cy-40,2,'#ff00c8');spark(Q,cx+36,cy-20,2,'#00f0ff');
  if(S.flash)flashHurt(Q);
}
function paintTwoface(Q,S){
  const cx=128+S.ox, cy=100+S.oy, sc=S.scale||1;
  if(S.dead){Q.box(cx-24,210,48,14,'#c8c0c8',4);return}
  // two jagged, offset halves — not a circle
  const jag=[[-40,-56],[-18,-70],[6,-52],[8,-20],[4,20],[-10,48],[-28,36],[-48,8],[-52,-24]];
  function half(side,col,hi,offx,offy){
    const pts=jag.map(([x,y])=>[cx+side*x+offx,cy+y+offy]);
    // fill via trapezoid strips
    for(let i=1;i<pts.length-1;i++){
      const Qx=pts[0][0],Qy=pts[0][1],ax=pts[i][0],ay=pts[i][1],bx=pts[i+1][0],by=pts[i+1][1];
      // crude scan: bounding box paint with in-triangle skip is heavy; use boxes along edges
      Q.line(ax,ay,bx,by,col,10);
    }
    Q.box(cx+offx+side*8-22,cy+offy-40,36,80,col,8);
    Q.box(cx+offx+side*4-16,cy+offy-58,28,24,hi,6);
  }
  half(-1,'#1a1228','#3a2850',-10,-4);
  half(1,'#d8dce0','#ffffff',10,6);
  // jagged split
  for(let i=0;i<9;i++){
    const y=cy-60+i*14, j=((i%2)?8:-8);
    Q.rect(cx-3+j,y,8,16,'#0b0a0f');
  }
  sockets(Q,cx-22,cy-6,cx+24,cy+2,9,11,{eye:'#0b0a0f',glow:'#00f0ff'});
  Q.ell(cx-22,cy-6,6,6,'#ff8a30');Q.ell(cx-22,cy-6,2,2,'#fff0c0');
  Q.box(cx-8,cy+16,10,12,'#0b0a0f',1);
  Q.box(cx-20,cy+36,18,12,'#1a1228',3);Q.box(cx+6,cy+40,20,12,'#c8d0d8',3);
  spark(Q,cx+30,cy-40,2,'#ecfdff');
  if(S.flash)flashHurt(Q);
}
function paintEmber(Q,S){
  const cx=128+S.ox, cy=108+S.oy, sc=S.scale||1;
  const pal={bone:'#6a1810',hi:'#ff5a20',jaw:'#3a0c08',eye:'#1a0808',glow:'#FFD400'};
  if(S.dead){Q.box(cx-24,210,48,14,pal.bone,4);return}
  // angular diamond skull, pointed chin
  Q.box(cx-36,cy-28,72,56,pal.bone,2);
  // tapered crown and jaw (triangles via stacked boxes)
  Q.box(cx-28,cy-48,56,24,pal.bone,2);
  Q.box(cx-16,cy-62,32,16,pal.bone,2);
  Q.box(cx-22,cy+24,44,18,pal.bone,2);
  Q.box(cx-12,cy+40,24,18,pal.jaw,2); // pointed chin
  Q.box(cx-6,cy+56,12,10,pal.jaw,1);
  Q.ell(cx-14,cy-36,16,10,pal.hi);
  sockets(Q,cx-16,cy-4,cx+16,cy-4,9,10,pal);
  Q.box(cx-5,cy+12,10,12,pal.eye||'#1a0808',1);
  // flame / thorn crown — tall, irregular
  const thorns=[[-36,-86,10,32],[-20,-108,9,40],[-6,-120,8,44],[10,-112,9,38],[26,-92,11,34],[4,-96,7,20],[-30,-70,8,16],[32,-74,8,18]];
  for(const[dx,dy,w,h]of thorns){
    Q.box(cx+dx,cy+dy,w,h,'#ff4a10',2);Q.rect(cx+dx+2,cy+dy,2,h*.7,'#FFD400');
  }
  Q.rect(cx-28,cy-10,56,2,'#ff8a00');Q.rect(cx+14,cy+8,3,20,'#FFD400');
  if(S.open||S.flash){spark(Q,cx-30,cy-100,3,'#FFD400');spark(Q,cx+28,cy-90,2,'#ff5a20')}
  if(S.flash)flashHurt(Q);
}
function paintHive(Q,S){
  const cx=128+S.ox, cy=100+S.oy, sc=S.scale||1;
  const pal={bone:'#c89640',hi:'#ffe566',jaw:'#8a6230',eye:'#2a1808',glow:'#ff00c8'};
  if(S.dead){Q.box(cx-24,210,48,14,pal.bone,4);return}
  // lumpy irregular comb — stacked offset blobs, not a circle
  const lumps=[[0,-8,54,40],[ -36,8,40,36],[34,4,38,34],[-20,-36,36,30],[22,-32,32,28],[-48,-16,28,28],[44,-18,26,26],[-10,28,44,24],[18,32,36,22],[0,-52,24,20]];
  for(const[dx,dy,w,h]of lumps)Q.box(cx+dx-w/2,cy+dy-h/2,w,h,pal.bone,8);
  const hex='#6a3a10';
  for(let row=0;row<6;row++)for(let col=0;col<7;col++){
    const x=cx-48+(col*15)+((row&1)?7:0), y=cy-52+row*14;
    if(((row*7+col)%5)===0)continue; // missing cells = irregular
    Q.rect(x,y,11,9,hex);Q.rect(x+2,y+2,7,5,'#ffe566');
  }
  sockets(Q,cx-16,cy-2,cx+18,cy,8,9,pal);
  Q.box(cx-6,cy+12,12,8,pal.eye||'#2a1808',1);
  boneBody(Q,cx,cy+44,pal,S,'spider');
  if(S.flash)flashHurt(Q);
}
function paintHivelet(Q,S){
  const cx=128+S.ox, cy=160+S.oy;
  const pal={bone:'#e3b303',hi:'#fff0a0',jaw:'#8a6230',eye:'#0b0a0f',glow:'#ff00c8'};
  if(S.dead){Q.box(cx-14,220,28,10,pal.bone,3);return}
  Q.box(cx-22,cy-16,28,24,pal.bone,6);Q.box(cx-6,cy-20,26,22,pal.bone,6);Q.box(cx-14,cy+4,30,16,pal.bone,5);
  sockets(Q,cx-8,cy-2,cx+10,cy-2,5,6,pal);
  // tiny legs
  for(const[ax,bx]of[[-16,-24],[-6,-8],[8,10],[16,26]])Q.line(cx+ax,cy+16,cx+bx,cy+32,pal.jaw,2);
  if(S.flash)flashHurt(Q);
}
function paintGem(col){return function(Q,S){
  const cx=128+S.ox, cy=120+S.oy, sc=S.scale||1;
  const pals={
    black:{bone:'#1a1a22',hi:'#6a6a78',jaw:'#0a0a10',eye:'#000',glow:'#00f0ff'},
    bronze:{bone:'#8a5a28',hi:'#e3b303',jaw:'#5a3818',eye:'#1a1008',glow:'#ff8a30'},
    silver:{bone:'#b8c0c8',hi:'#ecfdff',jaw:'#6a7278',eye:'#0b0a0f',glow:'#00f0ff'},
    crystal:{bone:'#d8f0ff',hi:'#ffffff',jaw:'#9ad0e8',eye:'#0a3040',glow:'#00f0ff'}
  };
  const pal=pals[col];
  if(S.dead){Q.box(cx-16,210,20,20,pal.bone,2);Q.box(cx,206,16,16,pal.hi,2);return}
  // sharp low-poly facets — no circles
  const faces=col==='crystal'?
    [[0,-64,70,36],[ -48,-20,56,50],[48,-16,54,48],[0,10,80,40],[-36,40,48,28],[36,42,46,28],[0,-20,40,30]]:
    [[0,-48,56,28],[-40,-12,46,40],[40,-8,44,38],[0,16,64,32],[-28,36,38,22],[28,38,36,22]];
  for(const[dx,dy,w,h]of faces)Q.box(cx+dx-w/2,cy+dy-h/2,w,h,pal.bone,3);
  Q.box(cx-28,cy-16,22,22,pal.eye||'#0b0a0f',2);
  Q.box(cx+8,cy-16,22,22,pal.eye||'#0b0a0f',2);
  if(pal.glow){Q.rect(cx-20,cy-10,8,12,pal.glow);Q.rect(cx+16,cy-10,8,12,pal.glow)}
  Q.box(cx-22,cy+28,44,16,pal.jaw||pal.bone,2);
  Q.rect(cx-10,cy-70,28,3,pal.hi||'#fff');
  if(col==='crystal'){spark(Q,cx,cy-72,3,'#fff');spark(Q,cx+28,cy-24,2,'#00f0ff')}
  if(S.flash)flashHurt(Q);
}}
function paintTotem(Q,S){
  const cx=128+S.ox, sc=S.scale||1;
  if(S.dead){Q.box(cx-40,200,80,20,'#8a8a90',6);return}
  const pal={bone:'#b8a898',hi:'#e8dcc8',jaw:'#7a6a58',eye:'#1a1010',glow:'#ff00c8',teeth:'#e8dcc8'};
  // bony column
  Q.box(cx-14,40,28,180,pal.jaw,3);Q.rect(cx-4,42,8,176,pal.hi);
  const ys=[58+S.oy,128+S.oy,198+S.oy];
  for(let i=0;i<3;i++){
    const cy=ys[i], hi=S.mode===i||S.open;
    // slightly squarer heads, stacked
    Q.box(cx-36,cy-28,72,52,pal.bone,10);
    Q.ell(cx-10,cy-22,16,10,pal.hi);
    sockets(Q,cx-16,cy-6,cx+16,cy-6,9,9,pal);
    Q.box(cx-5,cy+8,10,8,pal.eye||'#1a1010',1);
    const hc='#c8b8a0';
    if(i===0){Q.box(cx-42,cy-12,34,20,hc,4);Q.box(cx+8,cy-12,34,20,hc,4);
      for(let f=0;f<4;f++){Q.rect(cx-40+f*8,cy-18,5,10,hc);Q.rect(cx+12+f*8,cy-18,5,10,hc)}}
    else if(i===1){Q.box(cx-58,cy-10,18,28,hc,4);Q.box(cx+40,cy-10,18,28,hc,4)}
    else{Q.box(cx-28,cy+10,56,18,hc,4);for(let f=0;f<4;f++)Q.rect(cx-24+f*14,cy+6,8,10,hc)}
    if(hi)spark(Q,cx,cy-28,2,i===0?'#00f0ff':i===1?'#FFD400':'#ff00c8');
  }
  Q.box(cx-40,230,80,14,'#4a4038',4);
  if(S.flash)flashHurt(Q);
}
function paintWinged(Q,S){
  const cx=128+S.ox, cy=120+S.oy, sc=S.scale||1;
  const pal={bone:'#14141c',hi:'#3a3a48',jaw:'#0a0a10',eye:'#000',glow:'#ff8a20',chrome:'#ff00c8',teeth:'#2a2a32'};
  const flap=S.flap||0;
  const wy=flap===2?-28:flap===1?-16:flap===-1?12:0;
  const gold='#e3b303', gold2='#fff0a0', gold3='#ff6ad8';
  function wing(side){
    const sx=side;
    // wide spread — almost full 256 width
    const x=cx+sx*36, y=cy-8+wy;
    Q.box(x,y,sx>0?90:-90,16,gold,8);
    for(let i=0;i<6;i++){
      const fx=x+sx*(6+i*14), fy=y+6+i*5+(flap===2?-i*3:i*2);
      Q.box(fx,fy,sx>0?20:-20,36+i*2,i%2?gold:gold2,4);
      Q.rect(fx,fy,2,30,gold3);
    }
  }
  if(!S.dead){wing(-1);wing(1)}
  if(S.dead){Q.box(cx-24,210,48,14,pal.bone,4);return}
  // compact dark skull (not a big ball) so wings dominate the silhouette
  Q.box(cx-28,cy-24,56,44,pal.bone,8);
  Q.box(cx-18,cy-34,36,16,pal.bone,6);
  sockets(Q,cx-12,cy-6,cx+12,cy-6,8,8,pal);
  Q.ell(cx+14,cy-6,7,7,'#ff8a20');Q.ell(cx+14,cy-6,3,3,'#fff0c0');
  Q.box(cx-16,cy+16,32,12,pal.jaw,4);
  if(S.flash)flashHurt(Q);
}
function paintPyrite(Q,S){
  const cx=128+S.ox, cy=88+S.oy, sc=S.scale||1;
  const pal={bone:'#c8c0b8',hi:'#ecfdff',jaw:'#8a8078',eye:'#0b0a0f',glow:'#e3b303'};
  if(S.dead){Q.box(cx-30,210,60,16,'#e3b303',4);return}
  // big jagged crystal-cluster BODY, skull face emerging
  const gold=['#e3b303','#ffe566','#8a6a20','#fff6d8','#c8a030'];
  const crystals=[
    [-20,-70,36,50],[16,-64,32,44],[-48,-40,40,48],[40,-36,36,46],
    [-60,-8,34,40],[52,-6,32,38],[-36,20,44,36],[28,24,40,34],
    [-8,-20,50,40],[0,40,36,28],[-54,28,28,24],[58,30,26,22],
    [-24,-90,20,28],[10,-96,18,30],[32,-80,16,24]
  ];
  for(const[dx,dy,w,h]of crystals){
    const c=gold[(Math.abs(dx*3+dy)|0)%gold.length];
    Q.box(cx+dx,cy+dy,w,h,c,3);
    Q.rect(cx+dx+3,cy+dy+3,4,h*.5,'#fff6d8');
  }
  // skull face inset
  Q.box(cx-28,cy-8,56,44,pal.bone,8);
  sockets(Q,cx-14,cy+4,cx+14,cy+4,8,9,{eye:'#0b0a0f',glow:'#e3b303'});
  Q.box(cx-5,cy+16,10,8,'#0b0a0f',1);
  boneBody(Q,cx,cy+70,pal,S,'hunched');
  if(S.flash)flashHurt(Q);
}
function paintRose(Q,S){
  const cx=128+S.ox, cy=130+S.oy, sc=S.scale||1;
  const pal={bone:'#e8d0d4',hi:'#fff4f8',jaw:'#c8a0a8',eye:'#2a1018',glow:'#ff6ad8',teeth:'#f4e4e8'};
  if(S.dead){Q.box(cx-24,210,48,14,pal.bone,4);return}
  // slightly narrower pale skull
  Q.box(cx-34,cy-28,68,52,pal.bone,12);
  Q.ell(cx-8,cy-24,20,12,pal.hi);
  sockets(Q,cx-16,cy-4,cx+16,cy-4,9,10,pal);
  Q.box(cx-5,cy+12,10,10,pal.eye||'#2a1018',1);
  Q.box(cx-24,cy+24,48,14,pal.jaw,6);
  // TALL spiky quartz crown — the silhouette is the spikes
  const n=S.shield==null?3:S.shield;
  const rose=['#ff9ac8','#ff5aa8','#fff0f8','#c05090','#ffc0dc'];
  const spikes=[
    [-8,-118,12,90],[-24,-100,11,78],[10,-108,12,86],[26,-92,10,70],
    [-40,-78,10,56],[38,-74,10,52],[-16,-86,8,48],[18,-84,8,50],
    [-32,-64,9,36],[32,-62,9,34],[-2,-96,8,40],[8,-90,7,36]
  ];
  const show=n===0?0:n===1?3:n===2?7:spikes.length;
  for(let i=0;i<show;i++){
    const[dx,dy,w,h]=spikes[i],c=rose[i%rose.length];
    Q.box(cx+dx,cy+dy,w,h,c,3);
    Q.rect(cx+dx+2,cy+dy,3,h*.75,'#fff0f8');
  }
  if(S.open){spark(Q,cx,cy-110,3,'#fff0f8');spark(Q,cx-20,cy-90,2,'#ff5aa8')}
  if(S.flash)flashHurt(Q);
}

const PAINT={
  cscream:paintScream, twoface:paintTwoface, ember:paintEmber,
  hive:paintHive, hivelet:paintHivelet,
  gemblack:paintGem('black'), gembronze:paintGem('bronze'), gemsilver:paintGem('silver'), gemcrystal:paintGem('crystal'),
  totem:paintTotem, winged:paintWinged, pyrite:paintPyrite, rosecrown:paintRose
};

function down(T,to){
  if(!T)return T;
  if(Array.isArray(T))return T.map(t=>down(t,to));
  const fr=T.ts||(Math.sqrt(T.length)|0);const Q=new Uint32Array(to*to);Q.ts=to;const sc=fr/to;
  for(let y=0;y<to;y++)for(let x=0;x<to;x++)Q[y*to+x]=T[((y*sc)|0)*fr+((x*sc)|0)];
  return Q;
}
function bakeAll(){
  if(typeof ANIM==='undefined'||typeof SPR==='undefined')return;
  const C=(typeof TT==='object'&&TT.enCache)||{hi:{},lo:{}};
  for(const k of Object.keys(PAINT)){
    const extra=k==='rosecrown'?['s0','s1','s2','s3']:null;
    const hi=bakeSet(PAINT[k],extra);
    const lo={};for(const pk of Object.keys(hi))lo[pk]=Array.isArray(hi[pk])?hi[pk].map(t=>down(t,128)):down(hi[pk],128);
    C.hi[k]=hi;C.lo[k]=lo;
    ANIM[k]=(typeof fxHigh==='function'&&!fxHigh())?lo:hi;
    SPR[k]=ANIM[k].idle[0];
  }
  if(typeof TT==='object')TT.enCache=C;
}

// vary height / width so they don't read as the same orb
const SCALE={
  cscream:{s:1.15,bob:.05,r:.38},
  twoface:{s:.82,bob:.16,r:.3},
  ember:{s:.95,bob:.08,r:.34},
  hive:{s:1.05,bob:.06,r:.42},
  hivelet:{s:.38,bob:.12,r:.22},
  gemblack:{s:.58,bob:.14,r:.26},
  gembronze:{s:.6,bob:.14,r:.26},
  gemsilver:{s:.58,bob:.14,r:.26},
  gemcrystal:{s:.78,bob:.1,r:.3},
  totem:{s:1.35,bob:0,r:.44},
  winged:{s:.95,bob:.72,r:.32},
  pyrite:{s:1.22,bob:.06,r:.48},
  rosecrown:{s:1.12,bob:.1,r:.36}
};

if(typeof ENEMIES==='object'){
  for(const k of Object.keys(SCALE)){
    if(!ENEMIES[k])continue;
    Object.assign(ENEMIES[k],SCALE[k]);
  }
}
SKZ_LAZY.defer('silhouettes',()=>bakeAll(),{skipIf:SKZ_LAZY.atlasOK});
if(typeof TT==='object'){TT.silVer='0.17.2';TT.liveVer='0.17.2'}
})();
