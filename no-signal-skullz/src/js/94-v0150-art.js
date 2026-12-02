// =====================================================================
// v0.15.0 ART — hand-redrawn 128px wall sets (with variation tiles) and
// 256px enemy sprites with extra walk / attack / hurt / death frames.
// Original Toasty glitch-palette pixel art, nearest-neighbor only.
// Bosses, pickups / props / chests / keys, and gun viewmodels / gloves
// ship in v0.15.1. Low quality uses a cached 128px enemy set.
// =====================================================================
(function(){
'use strict';
const ART_VER='0.15.0';
const WS=128, EH=256, EL=128;
const EN_CACHE={hi:{},lo:{}};
const WALL_VAR=[];
let _v15walls=0,_v15en=0;

function lcg(s){s=(s>>>0)||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function cellHash(ci){return (Math.imul(ci,2654435761)>>>0)}
function PBw(s){return new PB(s,s)}
function downTex(T,to){const fr=T.ts||(Math.sqrt(T.length)|0);const Q=new Uint32Array(to*to);Q.ts=to;const sc=fr/to;for(let y=0;y<to;y++)for(let x=0;x<to;x++)Q[y*to+x]=T[((y*sc)|0)*fr+((x*sc)|0)];return Q}

// ---------- wall kit (true 128, not EPX) ----------
function fill(Q,c){Q.rect(0,0,Q.w,Q.h,c)}
function nicks(Q,rnd,n,c){for(let i=0;i<n;i++){const x=(rnd()*Q.w)|0,y=(rnd()*Q.h)|0,w=1+(rnd()*4)|0,h=1+(rnd()*3)|0;Q.rect(x,y,w,h,c)}}
function drips(Q,rnd,n,c){for(let i=0;i<n;i++){const x=4+(rnd()*(Q.w-8))|0,y=(rnd()*40)|0,h=8+(rnd()*36)|0;Q.rect(x,y,1+(rnd()<0.4?1:0),h,c);if(rnd()<0.5)Q.rect(x,y+h,2,2,c)}}
function grit(Q,rnd,amt,c){const v=u32(c);for(let i=0;i<amt;i++){const x=(rnd()*Q.w)|0,y=(rnd()*Q.h)|0;Q.set(x,y,v)}}
function seam(Q,x,y,w,h,d='#1a1410',l='#fff6d844'){Q.rect(x,y,w,1,l);Q.rect(x,y+h-1,w,1,d);Q.rect(x,y,1,h,l);Q.rect(x+w-1,y,1,h,d)}
function screw(Q,x,y,c='#6a6458'){Q.rect(x,y,3,3,c);Q.rect(x+1,y+1,1,1,'#2a2818');Q.set(x,y,u32('#c8c0b0'))}
function bricks(Q,v,o){
  const rnd=lcg(0xA1500000^(v*9973)^(o.seed||0));
  const bw=o.bw||20,bh=o.bh||10,mort=o.mort||'#2a2218';
  const cols=o.cols||['#8a6a48','#7a5a3a','#9a7a58','#6e4e32'];
  fill(Q,mort);
  const rows=Math.ceil(Q.h/bh)+1;
  for(let r=0;r<rows;r++){
    const off=(r&1)?(bw>>1):0;
    for(let x=-off;x<Q.w+bw;x+=bw){
      const c=cols[(rnd()*cols.length)|0];
      const xx=x+1,yy=r*bh+1,ww=bw-2,hh=bh-2;
      Q.box(xx,yy,ww,hh,c,0,{bias:(rnd()-0.5)*0.18});
      if(rnd()<0.14)Q.rect(xx+1+(rnd()*(ww-4)|0),yy,1+(rnd()*3)|0,1,mort);
      if(rnd()<0.1)Q.rect(xx+2,yy+2,2+(rnd()*4)|0,1+(rnd()*6)|0,mixHex(c,'#1a1008',.45));
    }
  }
  nicks(Q,rnd,6+((v&3)*2),mort);
  if(o.moss)grit(Q,rnd,80,o.moss);
  drips(Q,rnd,v?3:2,o.drip||'#1a100855');
}
function planks(Q,v,o){
  const rnd=lcg(0xB00D0000^(v*7919)^(o.seed||1));
  const pw=o.pw||16,cols=o.cols||['#6a3e22','#7a4a28','#5a321c','#8a5a30'];
  fill(Q,o.gap||'#1a100c');
  for(let x=0,i=0;x<Q.w;x+=pw,i++){
    const c=cols[i%cols.length];
    Q.box(x+1,0,pw-2,Q.h,c,0,{bias:(v?0.04:-0.02)+((i&1)?0.06:-0.04)});
    for(let y=4;y<Q.h;y+=3+(rnd()*5)|0){if(rnd()<0.7)Q.rect(x+3,y,pw-8,1,mixHex(c,'#2a1810',.35))}
    if(rnd()<0.35){const ky=10+(rnd()*90)|0;Q.ell(x+pw/2,ky,3,2,mixHex(c,'#1a0c08',.4),{flat:1,tone:1})}
    Q.rect(x,0,1,Q.h,o.gap||'#1a100c');
  }
  nicks(Q,rnd,8,'#1a100c');
}
function metal(Q,v,o){
  const rnd=lcg(0x7E7A0000^(v*4243)^(o.seed||2));
  const cols=o.cols||['#6a7078','#5a6068','#7a8088'];
  fill(Q,o.gap||'#2a3038');
  const pw=o.pw||32,ph=o.ph||32;
  for(let y=0;y<Q.h;y+=ph)for(let x=0;x<Q.w;x+=pw){
    const c=cols[((x+y+v)/pw|0)%cols.length];
    Q.box(x+1,y+1,pw-2,ph-2,c,0,{bias:(rnd()-0.5)*0.1});
    screw(Q,x+3,y+3,o.screw||'#9aa0a8');screw(Q,x+pw-6,y+3,o.screw||'#9aa0a8');
    screw(Q,x+3,y+ph-6,o.screw||'#9aa0a8');screw(Q,x+pw-6,y+ph-6,o.screw||'#9aa0a8');
    if(rnd()<0.3)drips(Q,()=>rnd(),1,o.rust||'#5a2a1888');
  }
  grit(Q,rnd,40,'#c8d0d822');
}
function tiles(Q,v,o){
  const rnd=lcg(0x714E0000^(v*3331)^(o.seed||3));
  const tw=o.tw||16,th=o.th||16,grout=o.grout||'#2a2a28';
  const cols=o.cols||['#c8c0b0','#b8b0a0','#d0c8b8'];
  fill(Q,grout);
  for(let y=0;y<Q.h;y+=th)for(let x=0;x<Q.w;x+=tw){
    const c=cols[(rnd()*cols.length)|0];
    Q.box(x+1,y+1,tw-2,th-2,c,0,{bias:(rnd()-0.4)*0.12});
    if(rnd()<0.08)Q.rect(x+2,y+2,tw-5,1,mixHex(c,'#4a3020',.4));
  }
  nicks(Q,rnd,5,grout);
}
function concrete(Q,v,o){
  const rnd=lcg(0xC04C0000^(v*6151)^(o.seed||4));
  const base=o.base||'#5a5850';
  fill(Q,base);
  Q.box(0,0,128,128,base,0,{bias:-0.08});
  grit(Q,rnd,400,mixHex(base,'#2a2818',.4));
  grit(Q,rnd,200,mixHex(base,'#c8c0b0',.3));
  for(let i=0;i<(o.cracks||4)+v;i++){
    let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;
    for(let k=0;k<16;k++){Q.set(x,y,u32(o.crack||'#2a2818'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}
  }
  drips(Q,rnd,2+v,o.drip||'#1a181055');
}
function frame(Q,x,y,w,h,c='#e3b303',inn='#0b0a0f'){
  Q.box(x,y,w,h,c,0);
  Q.rect(x+4,y+4,w-8,h-8,inn);
  Q.rect(x+1,y+1,w-2,1,mixHex(c,'#fff6d8',.5));
  Q.rect(x+1,y+h-2,w-2,1,mixHex(c,'#6a4a10',.5));
}
function typo(Q,s,x,y,c,sc){
  // tiny 3x5 pixel caps for labels — original, not a font rip
  const G={
    A:[7,5,7,5,5],B:[6,5,6,5,6],C:[7,4,4,4,7],D:[6,5,5,5,6],E:[7,4,6,4,7],
    F:[7,4,6,4,4],G:[7,4,5,5,7],H:[5,5,7,5,5],I:[7,2,2,2,7],J:[7,1,1,5,7],
    K:[5,6,4,6,5],L:[4,4,4,4,7],M:[5,7,7,5,5],N:[5,7,7,7,5],O:[7,5,5,5,7],
    P:[7,5,7,4,4],Q:[7,5,5,7,3],R:[7,5,6,5,5],S:[7,4,7,1,7],T:[7,2,2,2,2],
    U:[5,5,5,5,7],V:[5,5,5,5,2],W:[5,5,7,7,5],X:[5,2,2,2,5],Y:[5,5,2,2,2],Z:[7,1,2,4,7],
    '0':[7,5,5,5,7],'1':[2,2,2,2,2],'2':[7,1,7,4,7],'3':[7,1,7,1,7],'4':[5,5,7,1,1],
    '5':[7,4,7,1,7],'6':[7,4,7,5,7],'7':[7,1,2,2,2],'8':[7,5,7,5,7],'9':[7,5,7,1,7],
    '#':[5,7,5,7,5],'-':[0,0,7,0,0],'.':[0,0,0,0,2],' ':[0,0,0,0,0],"'":[2,2,0,0,0],
    '+':[0,2,7,2,0]
  };
  sc=sc||1;let cx=x;
  for(const ch of (''+s).toUpperCase()){
    const g=G[ch]||G['-'];
    for(let r=0;r<5;r++)for(let b=0;b<3;b++)if(g[r]&(4>>b))Q.rect(cx+b*sc,y+r*sc,sc,sc,c);
    cx+=4*sc;
  }
}

function wallOf(name,v){
  const Q=PBw(WS);
  const paint=WALL_PAINT[name];
  if(paint) paint(Q,v&1);
  else fallbackWall(Q,name,v);
  return texFromPB(Q);
}
function fallbackWall(Q,name,v){
  const n=name||'';
  if(n.indexOf('metal')>=0||n.indexOf('stainless')>=0||n.indexOf('server')>=0) metal(Q,v,{});
  else if(n.indexOf('wood')>=0||n.indexOf('shelf')>=0) planks(Q,v,{});
  else if(n.indexOf('tile')>=0||n.indexOf('quilt')>=0) tiles(Q,v,{});
  else if(n.indexOf('brick')>=0||n.indexOf('panel')>=0) bricks(Q,v,{});
  else concrete(Q,v,{});
  typo(Q,n.slice(0,8),6,114,'#e3b30355',1);
}

const WALL_PAINT={
  of_panel(Q,v){const rnd=lcg(11+v*9);fill(Q,'#5a4a38');const col=v?'#c8b090':'#d2c0a0';for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){Q.box(x+1,y+1,30,30,col,0,{bias:0.08});seam(Q,x+1,y+1,30,30,'#3a2a1c','#fff6d866');screw(Q,x+4,y+4,'#8a8070');screw(Q,x+24,y+4,'#8a8070');screw(Q,x+4,y+24,'#8a8070');screw(Q,x+24,y+24,'#8a8070')}Q.rect(0,86,128,6,'#e3b303');Q.rect(0,87,128,2,'#fff6d8');Q.rect(0,90,128,2,'#9e7517');nicks(Q,rnd,6,'#6a5a40');if(v)drips(Q,rnd,2,'#4a302055')},
  of_panelB(Q,v){const rnd=lcg(22+v);fill(Q,'#4a3a2c');const col=v?'#b8a078':'#c8b48a';for(let y=0;y<128;y+=64)for(let x=0;x<128;x+=64){Q.box(x+2,y+2,60,60,col,0,{bias:0.06});seam(Q,x+2,y+2,60,60,'#2a2014','#fff6d888');screw(Q,x+6,y+6,'#8a8070');screw(Q,x+52,y+6,'#8a8070');screw(Q,x+6,y+52,'#8a8070');screw(Q,x+52,y+52,'#8a8070')}Q.rect(0,84,128,8,'#e3b303');Q.rect(0,85,128,2,'#fff6d8');nicks(Q,rnd,8,'#5a4a38');grit(Q,rnd,40,'#6a503088')},
  of_brick(Q,v){bricks(Q,v,{bw:20,bh:10,cols:['#8a5a3a','#7a4a2e','#9a6a48','#6e3e28'],mort:'#2a1c14',moss:v?'#3a5a2888':0})},
  of_file(Q,v){fill(Q,'#1a1814');for(let col=0;col<2;col++){const x=4+col*62;Q.box(x,4,58,120,v?'#4a3a28':'#3a4a58',1);for(let d=0;d<4;d++){const y=10+d*28;Q.box(x+4,y,50,24,'#2a2820',1);Q.rect(x+22,y+10,14,4,'#c8b070');Q.rect(x+24,y+11,10,2,'#2a2010')}}},
  of_vent(Q,v){metal(Q,v,{pw:128,ph:128,cols:['#4a5058']});for(let y=16;y<112;y+=8)Q.rect(16,y,96,4,'#0b0a0f');Q.rect(16,16,96,1,'#c8d0d8');if(v)Q.rect(20,40,4,40,'#1a1008')},
  of_board(Q,v){fill(Q,'#5a3a22');Q.box(6,6,116,116,'#c8a060',2);const rnd=lcg(44+v);for(let i=0;i<8;i++){const x=14+(rnd()*90)|0,y=14+(rnd()*90)|0,w=16+(rnd()*28)|0,h=12+(rnd()*20)|0;Q.box(x,y,w,h,['#ecfdff','#FFD400','#7dc4c0','#f8387f'][i%4],0,{flat:1,tone:2});Q.rect(x+w/2|0,y-2,2,4,'#c02020')}typo(Q,'NOTES',40,110,'#2a1810',2)},
  of_poster(Q,v){WALL_PAINT.of_panel(Q,0);frame(Q,16,10,96,100,'#e3b303','#1a0c18');Q.ell(64,48,22,26,'#cbbcd9');Q.rect(48,44,8,8,'#0b0a0f');Q.rect(72,44,8,8,'#0b0a0f');Q.rect(56,62,16,4,'#0b0a0f');Q.rect(40,84,48,8,'#FFD400');typo(Q,v?'HIRED':'TOASTY',30,86,'#0b0a0f',2);typo(Q,'EOTM',48,112,'#e3b303',1)},
  of_eotm(Q,v){fill(Q,'#1a1220');frame(Q,10,8,108,112,'#e3b303','#0b0a0f');Q.ell(64,50,24,28,'#cbbcd9');Q.rect(40,44,10,10,'#0b0a0f');Q.rect(70,44,10,10,'#0b0a0f');Q.box(36,20,56,10,'#FFD400',1);typo(Q,'STAR',46,22,'#0b0a0f',2);typo(Q,v?'TOAST':'SKULLZ',28,100,'#e3b303',2)},
  of_crt(Q,v){metal(Q,v,{pw:128,ph:128,cols:['#3a3a44']});Q.box(16,16,96,80,'#0b0a0f',2);Q.box(22,22,84,68,v?'#123828':'#102818',1,{bias:-0.2});for(let y=24;y<88;y+=3)Q.rect(22,y,84,1,'#00f0ff22');typo(Q,'NO SIGNAL',28,52,'#00f0ff',2);Q.box(28,100,20,12,'#2a2a30',1);Q.box(56,100,20,12,'#2a2a30',1);Q.box(84,100,16,12,'#c02020',1)},
  of_fluoro(Q,v){WALL_PAINT.of_panel(Q,v);for(let i=0;i<2;i++){const y=20+i*48;Q.box(8,y,112,16,'#3a3a40',2);Q.rect(14,y+4,100,8,v?'#e8f0c8':'#d0e0b0');Q.rect(14,y+4,100,2,'#fff6d8')}},
  of_clock(Q,v){WALL_PAINT.of_panel(Q,0);Q.ell(64,64,36,36,'#ecfdff');Q.ell(64,64,32,32,'#1a1814',{flat:1,tone:2});for(let i=0;i<12;i++){const a=i/12*Math.PI*2-Math.PI/2;Q.rect(64+Math.cos(a)*26-1,64+Math.sin(a)*26-1,3,3,'#e3b303')}Q.line(64,64,64+10,44,'#ecfdff',2);Q.line(64,64,84,64,'#FFD400',2);if(v)Q.line(64,64,64,86,'#c02020',1);Q.ell(64,64,3,3,'#e3b303')},

  ga_white(Q,v){tiles(Q,v,{tw:32,th:32,cols:v?['#e8e0d4','#ddd6ca','#f0ece4']:['#f4eee4','#e8e2d8','#fff8f0'],grout:'#c8c0b4'});grit(Q,lcg(5+v),30,'#c8b8a088')},
  ga_marble(Q,v){const rnd=lcg(90+v);fill(Q,'#e8e4dc');Q.box(0,0,128,128,'#e0dcd4',0,{bias:.15});for(let i=0;i<18;i++){let x=(rnd()*128)|0,y=(rnd()*128)|0;const c=i&1?'#b0aaa0':'#fff8f0';for(let k=0;k<40;k++){Q.set(x,y,u32(c));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}if(v)drips(Q,rnd,1,'#b0aaa055')},
  ga_velvet(Q,v){fill(Q,v?'#3a1020':'#4a1428');for(let x=0;x<128;x+=8)Q.rect(x,0,3,128,v?'#2a0c18':'#3a0e20');Q.rect(0,0,128,8,'#e3b303');Q.rect(0,120,128,8,'#e3b303');grit(Q,lcg(12+v),40,'#fff2')},
  ga_frame1(Q,v){WALL_PAINT.ga_white(Q,0);frame(Q,14,10,100,108,'#e3b303','#1a0c10');Q.rect(22,18,84,80,v?'#2a1830':'#1a2030');Q.ell(64,58,18,22,'#cbbcd9');Q.rect(52,52,6,6,'#0b0a0f');Q.rect(70,52,6,6,'#0b0a0f')},
  ga_frame2(Q,v){WALL_PAINT.ga_white(Q,0);frame(Q,18,8,92,112,'#9e7517','#0b0a0f');for(let i=0;i<20;i++)Q.rect(28+(i%5)*14,24+((i/5)|0)*20,10,14,['#b10ac4','#7dc4c0','#e3b303','#f8387f','#00f0ff'][i%5])},
  ga_frame3(Q,v){WALL_PAINT.ga_marble(Q,0);frame(Q,10,10,108,108,'#ecfdff','#101018');Q.ell(64,64,28,20,'#e3b303');Q.ell(64,64,10,10,'#0b0a0f');typo(Q,'STILL',36,100,'#e3b303',2)},
  ga_plaque(Q,v){WALL_PAINT.ga_white(Q,0);Q.box(24,40,80,48,'#c8b070',2);typo(Q,v?'COTY':'SKULLZ',36,58,'#2a1810',2);typo(Q,'EST 2024',40,78,'#2a1810',1)},
  ga_pulse(Q,v){fill(Q,'#0b0a12');for(let y=0;y<128;y+=4)Q.rect(0,y,128,2,v?'#b10ac4':'#3a1048');Q.rect(0,60,128,8,'#00f0ff');frame(Q,0,0,128,128,'#1a1020','transparent')},
  ga_vid(Q,v){fill(Q,'#0a0a10');Q.box(8,8,112,112,'#101018',2);for(let i=0;i<12;i++)Q.rect(16,16+i*8,96,4,i&1?'#00f0ff33':'#ff00c822');typo(Q,'PLAY',48,60,'#ecfdff',2)},
  ga_bars(Q,v){fill(Q,'#0b0a0f');for(let i=0;i<16;i++){const h=20+(i*7+v*13)%80;Q.rect(6+i*7,118-h,5,h,i&1?'#e3b303':'#7dc4c0')} },

  th_quilt(Q,v){const cols=['#7dc4c0','#cbbcd9','#e3b303','#f8387f','#6a8a9a','#d8ab59'];tiles(Q,v,{tw:32,th:32,cols:v?cols.slice().reverse():cols,grout:'#3a2a28'});for(let y=0;y<128;y+=32)for(let x=0;x<128;x+=32){if(((x+y)/32+v)&1){Q.line(x+4,y+4,x+28,y+28,'#fff6d844',1);Q.line(x+28,y+4,x+4,y+28,'#fff6d844',1)}}},
  th_wood(Q,v){planks(Q,v,{pw:18,cols:v?['#8a5a32','#7a4a28','#9a6a3a']:['#6a3e22','#7a4a28','#5a321c','#8a5a30']})},
  th_soft(Q,v){fill(Q,v?'#3a3048':'#4a3a58');Q.box(0,0,128,128,v?'#4a4060':'#5a4a6a',0,{bias:.1});grit(Q,lcg(3+v),80,'#cbbcd933');Q.rect(0,0,128,6,'#cbbcd9');Q.rect(0,122,128,6,'#cbbcd9')},
  th_shelf(Q,v){planks(Q,0,{pw:128,cols:['#4a2e1c']});for(let s=0;s<3;s++){const y=12+s*40;Q.box(4,y,120,8,'#6a4a2c',1);for(let i=0;i<4;i++){Q.box(10+i*30,y-22,22,22,['#ecfdff','#7dc4c0','#e3b303','#cbbcd9'][(i+v+s)%4],2)}}},
  th_plant(Q,v){WALL_PAINT.th_wood(Q,0);Q.box(44,80,40,36,'#6a3e22',2);Q.box(50,88,28,24,'#2a1810',1);for(let i=0;i<7;i++){const a=-1.2+i*0.4;Q.ell(64+Math.cos(a)*18,70+Math.sin(a)*10-8,8,14,v?'#3a8a48':'#2a6a38',{bias:.2})} },
  th_poster(Q,v){WALL_PAINT.th_soft(Q,0);frame(Q,18,12,92,104,'#cbbcd9','#1a1220');typo(Q,'BREATHE',30,40,'#7dc4c0',2);typo(Q,v?'SLOWLY':'DEEPLY',32,70,'#e3b303',2)},
  th_poster2(Q,v){WALL_PAINT.th_soft(Q,0);frame(Q,14,8,100,112,'#e3b303','#201018');Q.ell(64,56,26,26,'#cbbcd9');Q.rect(52,50,6,6,'#0b0a0f');Q.rect(70,50,6,6,'#0b0a0f');Q.rect(56,68,16,3,'#0b0a0f');typo(Q,'LISTEN',36,100,'#FFD400',2)},
  th_lava(Q,v){fill(Q,'#1a1020');Q.box(44,16,40,100,'#7dc4c0',6,{bias:-0.1});Q.ell(64,44,14,22,v?'#f8387f':'#ff6ab0',{bias:.3});Q.ell(64,80,16,20,v?'#b10ac4':'#e040c0',{bias:.2});Q.box(36,112,56,12,'#3a2a20',2)},
  th_eq(Q,v){WALL_PAINT.speaker&&WALL_PAINT.speaker(Q,v);fill(Q,'#120a1e');Q.box(18,8,92,112,'#2a1a3e',6);Q.ell(64,40,20,20,'#0b0a0f');Q.ell(64,40,8,8,'#b10ac4');Q.ell(64,88,24,24,'#0b0a0f');Q.ell(64,88,10,10,'#b10ac4');typo(Q,'SPACE',36,122,'#7dc4c0',2)},
  th_breathe(Q,v){WALL_PAINT.th_soft(Q,v);Q.ell(64,64,30+v*4,30+v*4,'#7dc4c088',{bias:.2});Q.ell(64,64,16,16,'#cbbcd9')},

  fa_metal(Q,v){metal(Q,v,{pw:32,ph:32,cols:v?['#5a6058','#4a5048','#6a7068']:['#6a7078','#5a6068','#7a8088'],rust:'#6a2a1888'})},
  fa_brick(Q,v){bricks(Q,v,{bw:24,bh:12,cols:['#6a3a2a','#5a2e22','#7a4a32','#4a241c'],mort:'#2a1814',drip:'#3a100866'})},
  fa_pipes(Q,v){fill(Q,'#2a2a28');Q.box(0,0,128,128,'#3a3a38',0,{bias:-0.15});for(let i=0;i<3;i++){const y=16+i*36;Q.box(0,y,128,20,i===1?'#5a5040':'#6a7068',4);Q.rect(0,y+2,128,3,'#c8d0d844');for(let x=16;x<128;x+=32){Q.box(x-4,y-4,8,28,'#4a4a48',2)}};if(v)drips(Q,lcg(8),3,'#5a2a1888')},
  fa_haz(Q,v){fill(Q,'#1a1a10');for(let i=-2;i<10;i++){Q.rect(i*16,0,8,128,v?'#e3b303':'#FFD400');Q.rect(i*16+8,0,8,128,'#0b0a0f')} },
  fa_sign(Q,v){WALL_PAINT.fa_metal(Q,0);frame(Q,16,24,96,80,'#e3b303','#0b0a0f');typo(Q,v?'HOT':'OVEN',36,56,'#e3b303',3)},
  fa_gauge(Q,v){WALL_PAINT.fa_metal(Q,0);Q.ell(64,64,36,36,'#ecfdff');Q.ell(64,64,30,30,'#1a1814');for(let i=0;i<9;i++){const a=-2.4+i*0.6;Q.rect(64+Math.cos(a)*24-1,64+Math.sin(a)*24-1,3,3,i>6?'#c02020':'#e3b303')}Q.line(64,64,64+Math.cos(v?0.8:-0.4)*20,64+Math.sin(v?0.8:-0.4)*20,'#c02020',2)},
  fa_coil(Q,v){fill(Q,'#1a1010');for(let i=0;i<6;i++){Q.ell(64,20+i*18,28-i,8,v?'#c04020':'#a03018',{bias:.1});Q.ell(64,20+i*18,16,4,'#2a1008')} },
  fa_belt(Q,v){fill(Q,'#1a1814');for(let y=20;y<110;y+=28){Q.box(0,y,128,18,'#3a3a38',0);for(let x=v*8;x<128;x+=16)Q.rect(x,y+4,10,10,'#2a2a28')} },
  fa_butter(Q,v){fill(Q,'#2a2210');for(let y=0;y<2;y++)for(let x=0;x<2;x++){Q.box(8+x*60,8+y*60,52,52,v?'#e8c850':'#d8b040',4);Q.rect(14+x*60,14+y*60,40,8,'#fff6d8')} },

  ac_concrete(Q,v){concrete(Q,v,{base:v?'#4a4840':'#5a5850',cracks:5})},
  ac_tile(Q,v){tiles(Q,v,{tw:16,th:16,cols:['#3a3a38','#2a2a28','#4a4a44'],grout:'#1a1a18'});if(v)drips(Q,lcg(2),3,'#9aff0044')},
  ac_shutter(Q,v){fill(Q,'#1a1a18');for(let y=0;y<128;y+=8)Q.box(0,y,128,6,v?'#3a3a40':'#4a4a50',0,{bias:-0.1});Q.rect(60,0,8,128,'#1a1a18')},
  ac_chain(Q,v){concrete(Q,0,{base:'#3a3a38'});for(let x=24;x<120;x+=40)for(let y=0;y<128;y+=12){Q.ell(x,y+6,6,5,'#8a9098');Q.ell(x+8,y+12,6,5,'#6a7078')} },
  ac_graf1(Q,v){concrete(Q,0,{});typo(Q,'SKULLZ',16,40,'#f8387f',3);typo(Q,v?'NO SIGNAL':'TOASTY',20,80,'#00f0ff',2)},
  ac_graf2(Q,v){concrete(Q,1,{});Q.ell(64,64,30,34,'#cbbcd9');Q.rect(48,56,10,10,'#0b0a0f');Q.rect(70,56,10,10,'#0b0a0f');Q.rect(54,80,20,4,'#0b0a0f');if(v)typo(Q,'BOO',48,110,'#e3b303',2)},
  ac_graf3(Q,v){concrete(Q,0,{});for(let i=0;i<8;i++)Q.rect(10+i*14,20+(i%3)*8,10,70,['#b10ac4','#00f0ff','#e3b303','#f8387f'][i%4]);typo(Q,v?'GLITCH':'STATIC',20,110,'#ecfdff',2)},
  ac_drip(Q,v){WALL_PAINT.acid?WALL_PAINT.acid(Q,v):concrete(Q,v,{base:'#14120a'});},
  ac_led(Q,v){metal(Q,0,{cols:['#2a2a30']});for(let i=0;i<16;i++)Q.rect(8+(i%8)*14,20+((i/8)|0)*48,10,10,((i+v)&1)?'#00f0ff':'#124044')},
  ac_neon(Q,v){fill(Q,'#0a0a12');Q.box(10,30,108,28,v?'#ff00c8':'#b10ac4',4);typo(Q,'OPEN',36,38,'#ecfdff',3);Q.box(18,80,92,20,'#00f0ff',2);typo(Q,'ALL NITE',28,86,'#0b0a0f',2)},
  ac_window(Q,v){bricks(Q,0,{cols:['#3a3a40','#2a2a30']});Q.box(16,16,96,96,'#0a1020',2);for(let y=0;y<2;y++)for(let x=0;x<2;x++)Q.rect(22+x*46,22+y*46,40,40,v?'#1a2840':'#102030');Q.rect(62,16,4,96,'#3a3a40');Q.rect(16,62,96,4,'#3a3a40')},

  ar_gold(Q,v){fill(Q,'#2a1c08');Q.box(0,0,128,128,'#e3b303',0,{bias:.05});for(let y=0;y<128;y+=16)Q.rect(0,y,128,2,'#9e7517');grit(Q,lcg(1+v),40,'#fff6d8')},
  ar_haz(Q,v){WALL_PAINT.fa_haz(Q,v)},
  ar_shop(Q,v){fill(Q,'#1a1020');Q.box(8,8,112,112,'#2a1a30',4);typo(Q,'SHOP',36,56,'#e3b303',3);if(v)typo(Q,'OPEN',44,84,'#00ff66',2)},
  ar_stone(Q,v){bricks(Q,v,{bw:28,bh:14,cols:['#5a5850','#4a4840','#6a6860'],mort:'#2a2820'})},
  ar_torch(Q,v){WALL_PAINT.ar_stone(Q,0);Q.box(56,40,16,50,'#3a2a20',2);Q.ell(64,36,14,16,v?'#FFD400':'#e3b303',{bias:.4});Q.ell(64,30,8,10,'#fff6d8')},
  rm_gold(Q,v){WALL_PAINT.ar_gold(Q,v)},
  rm_haz(Q,v){WALL_PAINT.fa_haz(Q,v)},
  rm_shop(Q,v){WALL_PAINT.ar_shop(Q,v)},
  rm_stone(Q,v){WALL_PAINT.ar_stone(Q,v)},
  rm_torch(Q,v){WALL_PAINT.ar_torch(Q,v)},
  gen_hollow(Q,v){WALL_PAINT.ar_stone(Q,v);Q.rect(24,8,80,120,'#050408');Q.rect(28,12,72,112,'#0b0a0f');grit(Q,lcg(9),20,'#e3b30322')},

  of_crack(Q,v){WALL_PAINT.of_panel(Q,v);const rnd=lcg(201+v);for(let i=0;i<7;i++){let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;for(let k=0;k<28;k++){Q.set(x,y,u32('#1a1008'));Q.set(x+1,y,u32('#2a1810'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}},
  of_hollow(Q,v){WALL_PAINT.of_panel(Q,v);Q.rect(28,8,72,120,'#050408');Q.rect(32,12,64,112,'#0b0a0f');grit(Q,lcg(9),16,'#e3b30322')},
  ga_crack(Q,v){WALL_PAINT.ga_white(Q,v);const rnd=lcg(202+v);for(let i=0;i<6;i++){let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;for(let k=0;k<24;k++){Q.set(x,y,u32('#6a6058'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}},
  ga_hollow(Q,v){WALL_PAINT.ga_white(Q,v);Q.rect(28,8,72,120,'#0b0a0f');Q.rect(32,12,64,112,'#101018')},
  th_crack(Q,v){WALL_PAINT.th_wood(Q,v);const rnd=lcg(203+v);for(let i=0;i<6;i++){let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;for(let k=0;k<24;k++){Q.set(x,y,u32('#1a1008'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}},
  th_hollow(Q,v){WALL_PAINT.th_wood(Q,v);Q.rect(28,8,72,120,'#0b0a0f')},
  fa_crack(Q,v){WALL_PAINT.fa_brick(Q,v);const rnd=lcg(204+v);for(let i=0;i<6;i++){let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;for(let k=0;k<24;k++){Q.set(x,y,u32('#1a1008'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}},
  fa_hollow(Q,v){WALL_PAINT.fa_metal(Q,v);Q.rect(28,8,72,120,'#0b0a0f')},
  ac_crack(Q,v){WALL_PAINT.ac_concrete(Q,v);const rnd=lcg(205+v);for(let i=0;i<8;i++){let x=8+(rnd()*110)|0,y=8+(rnd()*110)|0;for(let k=0;k<28;k++){Q.set(x,y,u32('#1a1810'));x+=(rnd()*3-1)|0;y+=(rnd()*2)|0}}},
  ac_hollow(Q,v){WALL_PAINT.ac_concrete(Q,v);Q.rect(28,8,72,120,'#050408');Q.rect(32,12,64,112,'#0b0a0f')},
  skullwall(Q,v){fill(Q,'#020203');const pal=v?['#e3b303','#cbbcd9','#ecfdff','#9e7517']:['#dbaa23','#9e7517','#e3b303','#ecfdff'];for(let y=0;y<4;y++)for(let x=0;x<4;x++){const c=pal[(x+y*3)%4],cx=x*32+16,cy=y*32+16;Q.rect(x*32,y*32,32,2,'#140e0a');Q.ell(cx,cy-2,10,10,c);Q.rect(cx-6,cy+4,12,8,c);Q.rect(cx-6,cy-2,4,4,'#000');Q.rect(cx+2,cy-2,4,4,'#000');Q.rect(cx-4,cy+8,2,4,'#000');Q.rect(cx+2,cy+8,2,4,'#000')}},
  itia(Q,v){fill(Q,'#0b0b10');Q.box(12,10,104,84,'#dbaa23',0);Q.rect(18,16,92,72,'#000');const rnd=lcg(77+v);for(let i=0;i<80;i++)Q.rect(20+(rnd()*86)|0,18+(rnd()*66)|0,4,2,['#b10ac4','#7dc4c0','#e3b303','#fff'][i%4]);if(v)Q.tear(30,3,6);typo(Q,'#ITIA',36,110,'#e3b303',2)},
  speaker(Q,v){fill(Q,'#120a1e');Q.box(20,8,88,112,'#2a1a3e',6);Q.ell(64,40,20,20,'#000');Q.ell(64,40,8,8,v?'#ff00c8':'#b10ac4');Q.ell(64,88,26,26,'#000');Q.ell(64,88,10,10,v?'#ff00c8':'#b10ac4');typo(Q,'SPACE',36,122,'#7dc4c0',2)},
  acid(Q,v){fill(Q,'#14120a');Q.rect(0,0,128,16,'#e3b303');drips(Q,lcg(4+v),6,v?'#c8ff40':'#e3b303');grit(Q,lcg(5),40,'#ffffff22');typo(Q,'ACID',40,96,'#e3b303',3)},
  stainless(Q,v){for(let y=0;y<128;y++)Q.rect(0,y,128,1,y%3?'#8c959a':'#a8b0b4');Q.rect(0,24,128,6,'#fff');Q.rect(0,20,128,16,'#ffffff55');Q.rect(8,48,112,72,0);seam(Q,8,48,112,72,'#5c6468','#e0e8ec');if(v)drips(Q,lcg(1),2,'#5a2a1844')},
  pinkfood(Q,v){fill(Q,'#f8387f');for(let i=0;i<4;i++){const x=24+(i%2)*64,y=28+((i/2)|0)*56;Q.ell(x,y,22,22,'#d8ab59');Q.ell(x,y,16,16,'#7c2945');Q.ell(x,y,6,6,'#f8387f')}const rnd=lcg(2+v);for(let i=0;i<40;i++)Q.rect((rnd()*128)|0,(rnd()*128)|0,1,3,['#00f0ff','#FFD400','#fff','#768d76'][i%4])},
  donut(Q,v){fill(Q,'#7c2945');Q.ell(64,64,52,52,'#d8ab59');Q.ell(64,64,46,46,v?'#ff6aa0':'#f8387f');Q.ell(64,64,16,16,'#7c2945');const rnd=lcg(3);for(let i=0;i<26;i++){const a=rnd()*6.28,r=18+rnd()*18;Q.rect(64+Math.cos(a)*r,64+Math.sin(a)*r,3,3,['#00f0ff','#FFD400','#fff'][i%3])}},
  moon(Q,v){fill(Q,'#04040c');Q.ell(64,60,42,42,'#d8d0b8');Q.ell(48,52,10,8,'#b0a888',{flat:1,tone:1});Q.ell(76,70,8,7,'#b0a888',{flat:1,tone:1});if(v)Q.ell(80,48,16,16,'#04040c',{flat:1,tone:2});grit(Q,lcg(1),30,'#fff4')},
  ticker(Q,v){fill(Q,'#01030a');Q.rect(0,0,128,20,'#00ff66');typo(Q,'SKULLZ +4',8,6,'#01030a',2);Q.rect(0,100,128,28,'#000');typo(Q,v?'TOAST UP':'GLITCH',8,110,'#00ff66',2)},
  neon(Q,v){fill(Q,'#080810');Q.box(8,24,112,32,v?'#00f0ff':'#ff00c8',3);typo(Q,'SKULLZ',24,32,'#ecfdff',3);Q.box(16,72,96,24,'#e3b303',2);typo(Q,'LIVE',44,78,'#0b0a0f',3)},
  synth(Q,v){fill(Q,'#01030a');Q.box(8,40,112,60,'#1a1020',4);for(let i=0;i<10;i++)Q.rect(14+i*10,50,8,40,i&1?'#2a2030':'#0b0a0f');Q.ell(84,28,14,14,v?'#FFD400':'#e3b303')},
  goldtruck(Q,v){fill(Q,'#0a0c10');Q.box(10,48,108,44,'#e3b303',6);Q.box(70,28,44,28,'#c8b070',4);Q.rect(76,34,14,12,'#00f0ff');Q.rect(96,34,12,12,'#00f0ff');Q.ell(34,96,14,14,'#1a1a18');Q.ell(96,96,14,14,'#1a1a18');Q.ell(34,96,6,6,'#6a6a70');Q.ell(96,96,6,6,'#6a6a70');if(v)Q.rect(16,56,20,8,'#FFD400')},
  pyramid(Q,v){fill(Q,'#0a0810');for(let y=20;y<110;y++){const w=(y-20)*1.1|0;Q.rect(64-w/2,y,w,1,'#e3b303')}Q.rect(22,34,20,12,'#030306');Q.ell(64,80,10,v?3:6,'#e3b303')},
  slogan(Q,v){fill(Q,'#1a1020');frame(Q,6,16,116,96,'#e3b303','#0b0a0f');typo(Q,'MR TOASTY',16,44,'#e3b303',2);typo(Q,v?'NO SIGNAL':'EATS STATIC',12,76,'#00f0ff',2)},
  insiderdoor(Q,v){fill(Q,'#1a1a18');Q.box(16,4,96,120,'#2a2a30',2);Q.rect(24,12,80,100,'#0b0a0f');typo(Q,'INSIDER',28,48,'#00f0ff',2);typo(Q,v?'OK':'NO THREAT',20,72,'#e3b303',2);Q.ell(96,80,6,6,'#c8b070')},

  bread(Q,v){fill(Q,'#2a1c10');for(let y=0;y<4;y++)for(let x=0;x<2;x++){Q.box(8+x*60,6+y*30,52,26,v?'#d8a050':'#c8862a',6);Q.rect(14+x*60,12+y*30,40,6,'#e8c878')} },
  oven(Q,v){metal(Q,0,{cols:['#3a3a40']});Q.box(16,16,96,80,'#1a1010',2);Q.rect(24,24,80,56,v?'#c04020':'#4a1810');Q.box(20,100,40,16,'#2a2a30',2);Q.box(68,100,40,16,'#2a2a30',2)},
  conveyor(Q,v){fill(Q,'#1a1a18');Q.box(0,36,128,56,'#3a3a38',0);for(let x=(v?8:0);x<128;x+=16)Q.rect(x,44,10,40,'#2a2a28');Q.box(0,28,128,10,'#4a4a48',0);Q.box(0,90,128,10,'#4a4a48',0)},
  server(Q,v){fill(Q,'#0a0a10');for(let y=0;y<8;y++){Q.box(8,6+y*15,112,13,'#1a1a24',1);for(let i=0;i<8;i++)Q.rect(14+i*13,10+y*15,8,6,((i+y+v)&1)?'#00f0ff':'#124040')} },

  caution(Q,v){fill(Q,'#0b0a0f');for(let i=-1;i<9;i++){const x=i*20-(v?6:0);Q.rect(x,0,10,128,'#FFD400');Q.rect(x+10,0,10,128,'#0b0a0f')}Q.rect(0,48,128,32,'#0b0a0f');typo(Q,'CAUTION',16,56,'#FFD400',3)},
  glitch(Q,v){fill(Q,'#0b0a0f');const rnd=lcg(99+v);for(let i=0;i<60;i++)Q.rect((rnd()*128)|0,(rnd()*128)|0,4+(rnd()*20)|0,2,['#00f0ff','#ff00c8','#e3b303','#ecfdff'][i%4]);if(v)Q.tear(40,4,8);Q.rgbSplit(3)},
  exit(Q,v){fill(Q,'#06140c');Q.box(8,8,112,112,'#00ff66',2,{flat:1,tone:2});Q.rect(16,16,96,96,'#06140c');typo(Q,'EXIT',32,56,'#00ff66',4);if(v)Q.rect(56,80,16,24,'#00ff66')},
  cursed(Q,v){fill(Q,'#100418');Q.box(0,0,128,128,'#2a0a30',0,{bias:-0.2});Q.ell(64,56,28,32,'#cbbcd9');Q.rect(48,48,10,10,'#ff00c8');Q.rect(70,48,10,10,'#ff00c8');typo(Q,v?'CURSED':'SEALED',28,108,'#ff00c8',2)}
};

// animated wall frames at 128
const ANIM_PAINT={
  of_crt:{n:6,ms:120,fn(Q,k){WALL_PAINT.of_crt(Q,0);Q.rect(22,22,84,68,k&1?'#143828':'#102010');for(let y=24;y<88;y+=3)Q.rect(22,y+(k&1),84,1,'#00f0ff33');typo(Q,k>2?'NO SIGNAL':'WAIT',28,52,k&1?'#00f0ff':'#128888',2)}},
  of_fluoro:{n:4,ms:180,fn(Q,k){WALL_PAINT.of_fluoro(Q,k===3?1:0);if(k===3){Q.rect(14,24,100,8,'#889060');Q.rect(14,72,100,8,'#889060')}}},
  of_clock:{n:8,ms:220,fn(Q,k){WALL_PAINT.of_clock(Q,0);const a=-Math.PI/2+k/8*Math.PI*2;Q.line(64,64,64+Math.cos(a)*20,64+Math.sin(a)*20,'#ecfdff',2)}},
  ga_pulse:{n:6,ms:100,fn(Q,k){fill(Q,'#0b0a12');const c=['#3a1048','#b10ac4','#ff00c8','#b10ac4','#3a1048','#1a0820'][k];for(let y=0;y<128;y+=4)Q.rect(0,y,128,2,c);Q.rect(0,58+k,128,8,'#00f0ff')}},
  ga_vid:{n:6,ms:140,fn(Q,k){WALL_PAINT.ga_vid(Q,0);for(let i=0;i<12;i++)Q.rect(16,16+i*8,96,4,((i+k)&1)?'#00f0ff44':'#ff00c833');typo(Q,k&1?'PLAY':'PAUS',48,60,'#ecfdff',2)}},
  ga_bars:{n:8,ms:90,fn(Q,k){fill(Q,'#0b0a0f');for(let i=0;i<16;i++){const h=16+((i*13+k*17)%90);Q.rect(6+i*7,118-h,5,h,i&1?'#e3b303':'#7dc4c0')}}},
  th_lava:{n:6,ms:160,fn(Q,k){fill(Q,'#1a1020');Q.box(44,16,40,100,'#7dc4c0',6);Q.ell(64,40+k,14,22,k&1?'#f8387f':'#ff6ab0',{bias:.3});Q.ell(64,84-(k%3)*2,16,20,'#b10ac4',{bias:.2});Q.box(36,112,56,12,'#3a2a20',2)}},
  th_eq:{n:8,ms:100,fn(Q,k){WALL_PAINT.th_eq(Q,0);for(let i=0;i<8;i++){const h=8+((i*5+k*9)%28);Q.rect(16+i*12,120-h,8,h,i&1?'#ff4fd8':'#FFD400')}}},
  th_breathe:{n:6,ms:200,fn(Q,k){WALL_PAINT.th_soft(Q,0);const r=22+k*3;Q.ell(64,64,r,r,'#7dc4c066',{bias:.2});Q.ell(64,64,16,16,'#cbbcd9')}},
  fa_coil:{n:4,ms:140,fn(Q,k){fill(Q,'#1a1010');for(let i=0;i<6;i++){Q.ell(64,20+i*18,28-i+(k&1),8,k&1?'#e05028':'#a03018',{bias:.1});Q.ell(64,20+i*18,16,4,'#2a1008')}}},
  fa_belt:{n:8,ms:80,fn(Q,k){fill(Q,'#1a1814');for(let y=20;y<110;y+=28){Q.box(0,y,128,18,'#3a3a38',0);for(let x=(k*4)%16;x<128;x+=16)Q.rect(x,y+4,10,10,'#2a2a28')}}},
  fa_butter:{n:4,ms:200,fn(Q,k){WALL_PAINT.fa_butter(Q,k&1);if(k>1)Q.rect(20,20,20,8,'#fff6d8')}},
  ac_drip:{n:6,ms:110,fn(Q,k){WALL_PAINT.acid(Q,0);[[16,0],[40,3],[66,1],[90,4],[110,2]].forEach(([x,ph])=>{const p=((k+ph)%6)/6;Q.rect(x,16,3,8+p*16,'#9aff00');Q.rect(x,40+p*60,3,4,'#9aff00')})}},
  ac_led:{n:8,ms:120,fn(Q,k){metal(Q,0,{cols:['#2a2a30']});for(let i=0;i<16;i++)Q.rect(8+(i%8)*14,20+((i/8)|0)*48,10,10,((i+k)&1)?'#00f0ff':'#124044')}},
  ac_neon:{n:4,ms:200,fn(Q,k){fill(Q,'#0a0a12');Q.box(10,30,108,28,k&1?'#ff00c8':'#4a1040',4);typo(Q,'OPEN',36,38,k&1?'#ecfdff':'#666',3);Q.box(18,80,92,20,k>1?'#00f0ff':'#044',2);typo(Q,'ALL NITE',28,86,'#0b0a0f',2)}},
  ac_window:{n:4,ms:260,fn(Q,k){WALL_PAINT.ac_window(Q,0);const glow=['#102030','#1a3048','#2a4860','#1a3048'][k];for(let y=0;y<2;y++)for(let x=0;x<2;x++)Q.rect(22+x*46,22+y*46,40,40,glow)}},
  ar_ticker:{n:8,ms:90,fn(Q,k){WALL_PAINT.ticker(Q,0);Q.rect(0,100,128,28,'#000');typo(Q,'SKULLZ +4  TOAST UP  GLITCH',8-k*8,110,'#00ff66',1)}},
  ar_synth:{n:4,ms:200,fn(Q,k){WALL_PAINT.synth(Q,0);Q.ell(84,28,14+k,14+k,'#FFD40055')}},
  ar_menu:{n:2,ms:420,fn(Q,k){WALL_PAINT.pinkfood(Q,0);Q.rect(8,8,112,40,'#111');typo(Q,k?'DONUTS':'PIZZA',24,16,k?'#f8387f':'#FFD400',3);typo(Q,'OPEN',48,36,k?'#00ff66':'#063',2)}},
  ar_eclipse:{n:4,ms:260,fn(Q,k){WALL_PAINT.moon(Q,0);Q.ell(64+k*4,60,16+k*4,16+k*4,'#04040c',{flat:1,tone:2})}},
  ar_eye:{n:4,ms:150,fn(Q,k){WALL_PAINT.pyramid(Q,0);Q.rect(44,68,40,24,'#030306');const h=[10,6,3,1][k];Q.ell(64,80,16,h,'#e3b303');if(k<2)Q.ell(64,80,6,Math.max(1,h*0.5),'#000')}}
};

function dressAtlas(T,v){
  const s=T.ts||64,Q=PBw(WS),inner=108,off=10;
  for(let y=0;y<inner;y++)for(let x=0;x<inner;x++){
    const sx=(x*s/inner)|0,sy=(y*s/inner)|0;
    Q.d[(y+off)*WS+(x+off)]=T[sy*s+sx];
  }
  const gold=v?'#7dc4c0':'#e3b303';
  Q.rect(0,0,128,10,gold);Q.rect(0,118,128,10,gold);Q.rect(0,0,10,128,gold);Q.rect(118,0,10,128,gold);
  Q.rect(2,2,124,2,mixHex(gold,'#fff6d8',.5));Q.rect(2,124,124,2,mixHex(gold,'#6a4a10',.5));
  Q.rect(8,8,112,2,'#0b0a0f');Q.rect(8,118,112,2,'#0b0a0f');
  const rnd=lcg(0xA7+v);grit(Q,rnd,50,'#0b0a0f22');
  if(v)nicks(Q,rnd,6,'#0b0a0f44');
  return texFromPB(Q);
}

function tileName(idx){
  if(idx<6)return 'art'+(idx+1);
  if(idx===6)return 'caution';
  if(idx===7)return 'glitch';
  if(idx===8)return 'exit';
  if(idx===9)return 'cursed';
  return (typeof WALL_KEYS!=='undefined'&&WALL_KEYS[idx-10])||'';
}

function bakeAnimFrames(spec){
  const frames=[];
  for(let k=0;k<spec.n;k++){const Q=PBw(WS);spec.fn(Q,k);const t=texFromPB(Q);t._v15=1;frames.push(t)}
  return frames;
}
function installWalls(){
  if(!TEX||!TEX.length)return;
  for(let i=0;i<TEX.length;i++){
    if(!TEX[i])continue;
    if(TEX[i]._v15&&WALL_VAR[i]&&WALL_VAR[i][0]){TEX[i]=WALL_VAR[i][0];continue}
    const name=tileName(i);
    if(i<6){
      const a=dressAtlas(TEX[i],0),b=dressAtlas(TEX[i],1);
      a._v15=1;b._v15=1;TEX[i]=a;WALL_VAR[i]=[a,b];
      continue;
    }
    if(!name){TEX[i]._v15=1;continue}
    if(ANIM_PAINT[name]){
      const frames=bakeAnimFrames(ANIM_PAINT[name]);
      TEX[i]=frames[0];WALL_VAR[i]=[frames[0]];
      continue;
    }
    const a=wallOf(name,0),b=wallOf(name,1);
    a._v15=1;b._v15=1;TEX[i]=a;WALL_VAR[i]=[a,b];
  }
  // patch the v0.5 ANIMS array (fr0/fr), not a name map
  if(typeof ANIMS!=='undefined'&&ANIMS && ANIMS.length){
    for(const a of ANIMS){
      const spec=ANIM_PAINT[a.k];
      if(!spec)continue;
      const frames=bakeAnimFrames(spec);
      a.fr0=frames;a.fr=frames.slice();a.n=spec.n;a.ms=spec.ms||a.ms;
      if(a.i!=null){TEX[a.i]=frames[0];WALL_VAR[a.i]=[frames[0]]}
    }
  }
  // keep world tints on the new art (applyTint copies TEX from TEX0)
  if(typeof TEX0!=='undefined')TEX0=TEX.slice();
  if(typeof TINTC!=='undefined'){for(const k in TINTC)delete TINTC[k]}
  if(typeof CUR!=='undefined'&&CUR&&CUR.L&&typeof applyTint==='function'){
    applyTint(CUR.L.tint||null);
  }
  _v15walls=1;
}

if(typeof stylizeWalls==='function'){
  const _sw15=stylizeWalls;
  stylizeWalls=function(){_sw15();installWalls()};
}
if(TEX&&TEX[0])installWalls();

const VAR_TINT={};
function varsFor(idx){
  const vv=WALL_VAR[idx];
  if(!vv)return null;
  const tint=CUR&&CUR.L&&CUR.L.tint;
  const key=tint?tint.join(','):'';
  if(!VAR_TINT[key]){
    VAR_TINT[key]=WALL_VAR.map(v=>!v?v:(!tint?v:v.map(x=>x&&tintTex(x,tint))));
  }
  return VAR_TINT[key][idx]||vv;
}
if(typeof applyTint==='function'){
  const _at15=applyTint;
  applyTint=function(t){for(const k in VAR_TINT)delete VAR_TINT[k];return _at15(t)};
}
if(typeof wallCol==='function'){
  const _wc15=wallCol;
  wallCol=function(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick){
    const idx=tile-1,vv=varsFor(idx);
    let prev;
    if(vv&&vv.length>1){prev=TEX[idx];TEX[idx]=vv[cellHash((ci||0)+((side?17:0)))%vv.length]}
    const r=_wc15(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick);
    if(prev!==undefined)TEX[idx]=prev;
    return r;
  };
}

TT.artVer=ART_VER;

// ---------- enemies at 256 (Low caches a 128 nearest downsample) ----------
function poseShift(pose){
  // walk cycle: 4 weight-shift frames; atk 3-beat; hurt 2; dead 3-stage collapse
  const S={ox:0,oy:0,lean:0,squat:0,punch:0,arm:0,flash:0,dead:0,side:0,back:0,blink:0,scale:1,rot:0,fade:0};
  if(pose==='idle1'){S.oy=3;S.blink=0}
  else if(pose==='idle2'){S.oy=1;S.blink=1}
  else if(pose==='idle3'){S.oy=4;S.arm=1}
  else if(pose==='w0'){S.ox=-12;S.oy=2;S.lean=-0.04;S.arm=-1}
  else if(pose==='w1'){S.ox=-4;S.oy=0;S.arm=0}
  else if(pose==='w2'){S.ox=12;S.oy=2;S.lean=0.04;S.arm=1}
  else if(pose==='w3'){S.ox=4;S.oy=0;S.arm=0}
  else if(pose==='atk'){S.oy=-10;S.punch=1;S.scale=1.04}
  else if(pose==='atk1'){S.oy=-18;S.punch=2;S.ox=8}
  else if(pose==='atk2'){S.oy=-4;S.punch=0;S.ox=-4}
  else if(pose==='hurt'){S.ox=10;S.oy=4;S.flash=1;S.lean=0.06}
  else if(pose==='hurt1'){S.ox=16;S.oy=8;S.flash=1;S.lean=0.1}
  else if(pose==='dead'){S.oy=28;S.dead=1;S.rot=0.6;S.scale=0.85}
  else if(pose==='dead1'){S.oy=48;S.dead=2;S.rot=1.0;S.scale=0.7}
  else if(pose==='dead2'){S.oy=70;S.dead=3;S.rot=1.2;S.scale=0.55;S.fade=1}
  else if(pose==='side'){S.side=1;S.ox=0}
  else if(pose==='back'){S.back=1}
  return S;
}
function inkOut(Q){Q.outline(INK,true)}
function shade(Q){autoShade(Q)}
function rim(Q,col){const v=u32(col),W=Q.w,H=Q.h,d=Q.d;for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){if(!d[y*W+x])continue;if(!d[(y-1)*W+x]||!d[y*W+(x-1)])Q.set(x,y,v)}}
function flashHurt(Q){const W=Q.w,H=Q.h,d=Q.d;for(let i=0;i<d.length;i++){const v=d[i];if(!v)continue;const r=Math.min(255,(v&255)+80),g=((v>>8)&255)*0.5|0,b=((v>>16)&255)*0.5|0;d[i]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}}

function ring(Q,cx,cy,rx,ry,c,w){
  w=w||2;const v=u32(c);
  for(let a=0;a<360;a+=2){const r=a*Math.PI/180;
    for(let k=0;k<w;k++)Q.set(cx+Math.cos(r)*(rx+k),cy+Math.sin(r)*(ry+k),v)}
}
function spark(Q,x,y,s,c){const v=u32(c);for(let i=-s;i<=s;i++){Q.set(x+i,y,v);Q.set(x,y+i,v)}}

function skullHead(Q,cx,cy,rx,ry,pal,S){
  if(S.back){Q.ell(cx,cy,rx,ry,pal.bone);if(pal.band)Q.box(cx-rx*0.85,cy-ry*0.2,rx*1.7,Math.max(8,ry*0.28),pal.band,2);return}
  Q.ell(cx,cy,rx,ry,pal.bone);
  Q.box(cx-rx*0.62,cy+ry*0.28,rx*1.24,ry*0.78,pal.bone,6);
  if(pal.band){Q.box(cx-rx-4,cy-ry*0.22,rx*2+8,Math.max(8,ry*0.3),pal.band,2);Q.rect(cx-rx-2,cy-ry*0.22,rx*2+4,3,mixHex(pal.band,'#fff6d8',.45))}
  const ex=Math.max(8,rx*0.28),ey=Math.max(9,ry*0.3);
  if(!S.blink){
    if(S.side){Q.ell(cx+rx*0.2,cy-ry*0.08,ex,ey,pal.eye||'#0b0a0f',{flat:1,tone:2});if(pal.glow)Q.ell(cx+rx*0.2-2,cy-ry*0.12,3,3,pal.glow,{flat:1,tone:2})}
    else{Q.ell(cx-rx*0.38,cy-ry*0.08,ex,ey,pal.eye||'#0b0a0f',{flat:1,tone:2});Q.ell(cx+rx*0.38,cy-ry*0.08,ex,ey,pal.eye||'#0b0a0f',{flat:1,tone:2});
      if(pal.glow){Q.ell(cx-rx*0.42,cy-ry*0.14,4,4,pal.glow,{flat:1,tone:2});Q.ell(cx+rx*0.34,cy-ry*0.14,4,4,pal.glow,{flat:1,tone:2})}}
  }else{
    Q.rect(cx-rx*0.5,cy,ex*1.4,3,pal.eye||'#0b0a0f');Q.rect(cx+rx*0.15,cy,ex*1.4,3,pal.eye||'#0b0a0f')
  }
  if(!S.side){Q.rect(cx-8,cy+ry*0.42,16,5,pal.ink||'#0b0a0f');for(let i=-2;i<=2;i++)Q.box(cx+i*(rx*0.22)-3,cy+ry*0.58,7,ry*0.32,pal.ink||'#0b0a0f',1)}
  else{Q.rect(cx-6,cy+ry*0.5,12,4,pal.ink||'#0b0a0f')}
}

function paintSkullKind(pose,kind){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.45,oy=S.oy*0.45;
  const pals={
    skull:{bone:'#cbbcd9',band:'#e3b303',eye:'#0b0a0f',glow:'#00f0ff',body:'#4a3a50',ink:'#0b0a0f'},
    minion:{bone:'#ecfdff',band:'#FFD400',eye:'#0b0a0f',glow:'#fff',body:'#3a2a40',ink:'#0b0a0f'},
    crumbling:{bone:'#a89a88',band:'#6a5a40',eye:'#1a1008',body:'#5a4a38',ink:'#0b0a0f'},
    burnt:{bone:'#3a2a28',band:'#c04020',eye:'#FFD400',glow:'#FFD400',body:'#2a1814',ink:'#0b0a0f'},
    clone:{bone:'#e8dcc8',band:'#FFD400',eye:'#0b0a0f',glow:'#e3b303',body:'#c8c0c8',ink:'#0b0a0f'},
    brawler:{bone:'#d8d0c8',band:'#e3b303',eye:'#0b0a0f',glow:'#00f0ff',body:'#3a2a20',ink:'#0b0a0f'}
  };
  const pal=pals[kind]||pals.skull;
  const cx=128+ox, cy=108+oy;
  const sc=kind==='minion'?0.86:1;
  const rx=78*sc, ry=70*sc;
  if(S.dead>=3){grit(Q,lcg(9),50,pal.bone);skullHead(Q,cx,200,40*sc,28*sc,pal,S);shade(Q);inkOut(Q);return Q}
  // soft ground blob only (not a body that shrinks the head)
  Q.ell(cx,242,50*sc,10,'#00000055',{flat:1,tone:2});
  if(kind==='brawler'||kind==='clone'||kind==='burnt'||kind==='crumbling'){
    // compact shoulders under the big skull so the face still dominates
    Q.box(cx-44*sc,cy+ry*0.7,88*sc,36,pal.body,8);
    if(kind==='brawler'){Q.box(cx-48*sc,cy+ry*0.82,96*sc,12,'#e3b303',2);Q.rect(cx-48*sc,cy+ry*0.86,96*sc,3,'#fff6d8')}
    if(kind==='burnt'){for(let i=0;i<5;i++)Q.rect(cx-24+i*10,cy+ry*0.75,4,22,'#c04020')}
    if(kind==='crumbling'){const rnd=lcg(3);nicks(Q,rnd,10,'#2a1810')}
    if(!S.dead){
      const reach=S.punch===2?40:S.punch===1?22:0;
      Q.box(cx-58*sc,cy+ry*0.6,18*sc,36,pal.body,4);
      Q.box(cx+40*sc+reach,cy+ry*0.55-(S.punch?16:0),18*sc,36,pal.body,4);
      if(kind==='brawler'){
        const hx=cx+58*sc+reach,hy=cy+ry*0.4-(S.punch?22:0);
        Q.box(hx,hy,10,20,'#c8862a',2);
        Q.rect(hx+3,hy-70,5,72,'#ecfdff');
        Q.rect(hx+1,hy-76,9,8,'#e3b303');
      }
    }
  }
  skullHead(Q,cx,cy,rx,ry,pal,S);
  if(kind==='minion'){Q.ell(cx-rx*0.85,cy-ry*0.15,18,22,pal.bone);Q.ell(cx+rx*0.85,cy-ry*0.15,18,22,pal.bone)}
  if(S.punch){spark(Q,cx-rx-8,cy-20,5,'#00f0ff');spark(Q,cx+rx+8,cy+10,4,'#ff00c8')}
  if(S.flash)flashHurt(Q);
  shade(Q);inkOut(Q);
  if(S.fade){const d=Q.d;for(let i=0;i<d.length;i++){if(d[i]){const a=160;d[i]=((a<<24)|(d[i]&0xffffff))>>>0}}}
  return Q;
}

function paintToasterE(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.4,oy=S.oy*0.4,cx=128+ox;
  Q.ell(cx,248,56,10,'#00000055',{flat:1,tone:2});
  const body='#c8c0c8',slot='#1a1018',toast='#c8862a';
  // fill ~3/4 of the 256 canvas, matching the old 128 toaster proportions
  if(!S.dead){
    Q.box(cx-28,214+oy,24,28,'#4a4a52',4);Q.box(cx+4,214+oy,24,28,'#4a4a52',4);
    Q.box(cx-32,236+oy,30,12,'#2a2a30',2);Q.box(cx+2,236+oy,30,12,'#2a2a30',2);
  }
  Q.box(cx-88,78+oy,176,140,body,16);
  Q.box(cx-62,56+oy,44,36,slot,6);Q.box(cx+18,56+oy,44,36,slot,6);
  const pop=S.punch===2?36:S.punch===1?22:10;
  Q.box(cx-58,36+oy-pop,36,40,toast,6);Q.box(cx+22,36+oy-pop,36,40,toast,6);
  Q.rect(cx-50,46+oy-pop,22,6,'#e8c878');Q.rect(cx+30,46+oy-pop,22,6,'#e8c878');
  Q.box(cx-80,128+oy,160,28,'#FFD400',2);Q.rect(cx-76,150+oy,152,5,'#e3b303');
  Q.box(cx-74,108+oy,24,18,'#ff0040',3);Q.box(cx+50,108+oy,24,18,'#ff0040',3);
  Q.box(cx-102,140+oy,18,36,'#55505a',4);Q.box(cx+84,140+oy,18,36,'#55505a',4);
  if(S.back){Q.rect(cx-70,100+oy,140,90,'#1a1418aa')}
  if(S.flash)flashHurt(Q);
  if(S.dead){Q.tear(130,8,12);Q.rgbSplit(2)}
  shade(Q);inkOut(Q);return Q;
}

function paintGlitchling(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.5,oy=S.oy*0.5,cx=128+ox,cy=128+oy;
  Q.ell(cx,248,40,9,'#00000055',{flat:1,tone:2});
  // glow rings behind, then the body on top
  if(S.punch){ring(Q,cx,cy,90,80,'#00f0ff',2);ring(Q,cx,cy,70,62,'#ff00c8',2)}
  Q.ell(cx,cy,70,62,'#b10ac4');
  Q.ell(cx-30,cy-12,22,26,'#00f0ff',{bias:.2});
  Q.ell(cx+28,cy-12,22,26,'#ff00c8',{bias:.2});
  if(!S.blink){Q.rect(cx-36,cy-16,16,16,'#0b0a0f');Q.rect(cx+20,cy-16,16,16,'#0b0a0f')}
  Q.rect(cx-16,cy+16,32,6,'#ecfdff');
  Q.box(cx-28,cy+44,20,60,'#7a2088',4);Q.box(cx+8,cy+44,20,60,'#7a2088',4);
  Q.box(cx-70,cy+8,24,44,'#00f0ff',4);Q.box(cx+46,cy+8,24,44,'#ff00c8',4);
  if(!S.dead)Q.rgbSplit(S.punch?4:2);
  if(S.flash)flashHurt(Q);
  shade(Q);inkOut(Q);return Q;
}

function paintHallu(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.4,oy=S.oy*0.4,cx=128+ox,cy=120+oy;
  // aura first (rings + sparks only — never a filled oval over the body)
  if(S.punch){
    ring(Q,cx,cy,100,110,'#ff00c8',3);
    ring(Q,cx,cy,84,94,'#b10ac4',2);
    spark(Q,cx-90,cy-40,6,'#ff00c8');spark(Q,cx+88,cy-10,5,'#00f0ff');spark(Q,cx,cy-100,5,'#ecfdff');
  }
  Q.ell(cx,cy,72,88,'#cbbcd9');
  Q.ell(cx,cy+12,56,72,'#8a7a9a',{bias:-0.08});
  if(!S.blink){
    Q.ell(cx-26,cy-16,16,20,'#ecfdff');Q.ell(cx+26,cy-16,16,20,'#ecfdff');
    Q.rect(cx-30,cy-18,14,14,'#0b0a0f');Q.rect(cx+16,cy-18,14,14,'#0b0a0f');
  }
  if(S.punch){Q.ell(cx,cy+20,16,18,'#0b0a0f',{flat:1,tone:2});Q.rect(cx-10,cy+12,20,6,'#ecfdff')} // howl
  else Q.rect(cx-14,cy+22,28,5,'#0b0a0f');
  for(let i=0;i<5;i++)Q.ell(cx-48+i*24,cy+78+Math.sin((i+oy)*0.8)*8,16,28,'#cbbcd9',{bias:.15});
  if(S.flash)flashHurt(Q);
  shade(Q);inkOut(Q);return Q;
}

function paintFakecrew(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.45,oy=S.oy*0.45,cx=128+ox,cy=96+oy;
  Q.ell(cx,248,48,10,'#00000055',{flat:1,tone:2});
  if(!S.dead){Q.box(cx-34,196+oy,28,44,'#3a3a48',5);Q.box(cx+6,196+oy,28,44,'#3a3a48',5);Q.box(cx-36,232+oy,32,14,'#1a1a20',3);Q.box(cx+4,232+oy,32,14,'#1a1a20',3)}
  Q.box(cx-56,128+oy,112,76,'#e07020',8);
  Q.rect(cx-12,128+oy,24,76,'#FFD400');
  Q.box(cx-70,136+oy,20,48,'#cbbcd9',4);Q.box(cx+50,136+oy,20,48,'#cbbcd9',4);
  skullHead(Q,cx,cy,62,56,{bone:'#cbbcd9',band:0,eye:'#0b0a0f',glow:'#00f0ff'},S);
  Q.box(cx-58,cy-70,116,28,'#e3b303',6);
  Q.rect(cx-58,cy-48,116,5,'#9e7517');
  if(S.flash)flashHurt(Q);shade(Q);inkOut(Q);return Q;
}

function paintAntenna(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.4,oy=S.oy*0.4,cx=128+ox,cy=150+oy;
  Q.ell(cx,248,44,10,'#00000055',{flat:1,tone:2});
  // signal rings behind / around the dish, never a filled cyan disc over the body
  if(S.punch||pose==='idle2'||pose==='atk1'){
    ring(Q,cx,64+oy,70,32,'#00f0ff',2);
    ring(Q,cx,64+oy,88,42,'#7dc4c0',2);
    if(S.punch)ring(Q,cx,64+oy,106,52,'#ecfdff',1);
  }
  Q.box(cx-40,150+oy,80,86,'#4a5060',10);
  Q.box(cx-22,216+oy,18,28,'#3a3a48',3);Q.box(cx+4,216+oy,18,28,'#3a3a48',3);
  Q.box(cx-6,78+oy,12,80,'#8a9098',2);
  Q.ell(cx,64+oy,64,32,'#c8d0d8');
  Q.ell(cx,64+oy,22,10,'#1a2030');
  skullHead(Q,cx,cy-4,36,32,{bone:'#cbbcd9',eye:'#0b0a0f',glow:'#00f0ff'},S);
  typo(Q,'RX',cx-16,200+oy,'#00f0ff',2);
  if(S.flash)flashHurt(Q);shade(Q);inkOut(Q);return Q;
}

function paintBomber(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.4,oy=S.oy*0.4,cx=128+ox,cy=140+oy;
  Q.ell(cx,248,50,10,'#00000055',{flat:1,tone:2});
  Q.ell(cx,cy,84,84,'#3a3a38');
  for(let i=-3;i<8;i++)Q.rect(cx-82,cy-30+i*14,164,8,(i+(S.punch?1:0))&1?'#FFD400':'#0b0a0f');
  Q.ell(cx,cy,56,56,'#4a3020');
  Q.rect(cx-10,cy-110+oy,12,36,'#c8c0b0');
  Q.ell(cx,cy-116+oy,14,12,S.punch?'#FFD400':'#c04020',{bias:.4});
  skullHead(Q,cx,cy-8,36,32,{bone:'#cbbcd9',eye:'#0b0a0f'},S);
  if(S.flash)flashHurt(Q);shade(Q);inkOut(Q);return Q;
}

function paintMimic(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.4,oy=S.oy*0.4,cx=128+ox,cy=150+oy;
  Q.ell(cx,248,56,10,'#00000055',{flat:1,tone:2});
  const open=S.punch?48:14;
  Q.box(cx-90,cy,180,96,'#8a5a28',8);
  Q.box(cx-90,cy-open-32,180,36,'#6a4020',8);
  Q.rect(cx-12,cy+24,24,32,'#e3b303');
  for(let i=0;i<9;i++){Q.rect(cx-70+i*16,cy-2,12,14,'#ecfdff');Q.rect(cx-70+i*16,cy-open-2,12,14,'#ecfdff')}
  Q.rect(cx-28,cy+10,16,16,'#c02020');Q.rect(cx+12,cy+10,16,16,'#c02020');
  if(S.flash)flashHurt(Q);shade(Q);inkOut(Q);return Q;
}

function paintWatcher(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.2,oy=S.oy*0.4,cx=128+ox,cy=118+oy;
  Q.ell(cx,248,42,10,'#00000055',{flat:1,tone:2});
  // tall CRT statue, fills the frame
  Q.box(cx-58,20+oy,116,220,'#1a1a22',8);
  Q.box(cx-48,32+oy,96,130,'#2a3040',4);
  for(let y=36;y<154;y+=4)Q.rect(cx-48,y+oy,96,1,'#00f0ff22');
  // attack: screen bloom around the face, statue stays visible
  if(S.punch){
    ring(Q,cx,88+oy,46,46,'#00f0ff',3);
    ring(Q,cx,88+oy,56,56,'#7dc4c0',2);
    spark(Q,cx-60,50+oy,4,'#00f0ff');spark(Q,cx+60,120+oy,4,'#00f0ff');
  }
  Q.ell(cx,88+oy,40,40,'#c8d0d8');
  if(!S.blink&&!S.dead){
    Q.rect(cx-22,80+oy,14,14,'#111');Q.rect(cx+8,80+oy,14,14,'#111');
    Q.rect(cx-24,80+oy,5,5,'#00f0ff');Q.rect(cx+21,80+oy,5,5,'#00f0ff');
  }
  Q.rect(cx-22,112+oy,44,5,'#8a9098');
  Q.rect(cx-48,48+oy,96,4,'#00f0ff88');
  Q.rect(cx-48,148+oy,96,4,'#00f0ff88');
  Q.box(cx-42,166+oy,84,64,'#3a3a48',6);
  typo(Q,'STILL',cx-28,216+oy,'#00f0ff',2);
  if(S.flash)flashHurt(Q);if(S.dead)Q.tear(90,8,12);
  shade(Q);inkOut(Q);return Q;
}

function paintHound(pose){
  const Q=PBw(EH),S=poseShift(pose),ox=S.ox*0.5,oy=S.oy*0.4,cx=128+ox,cy=148+oy;
  Q.ell(cx,248,60,10,'#00000055',{flat:1,tone:2});
  Q.ell(cx,cy+24,76,48,'#2a2018');
  Q.box(cx-52,cy+28,32,56,'#2a2018',6);Q.box(cx+20,cy+28,32,56,'#2a2018',6);
  Q.box(cx-56,cy+72,34,16,'#1a1410',3);Q.box(cx+22,cy+72,34,16,'#1a1410',3);
  Q.ell(cx-62,cy-36,24,42,'#8a5a20');
  Q.ell(cx+62,cy-36,24,42,'#8a5a20');
  skullHead(Q,cx,cy-24,52,46,{bone:'#cbbcd9',eye:'#111',glow:'#00f0ff'},S);
  Q.rect(cx-16,cy-4,32,8,'#111');
  if(!S.dead){for(let i=0;i<6;i++)Q.rect(cx-100+i*12,cy-90+(i%2)*8+oy,12,4,'#00f0ff')}
  if(S.punch){Q.ell(cx+56,cy-8,28,16,'#cbbcd9');Q.rect(cx+62,cy-14,22,8,'#111')}
  if(S.flash)flashHurt(Q);shade(Q);inkOut(Q);return Q;
}

const EN_PAINT={
  skull:(p)=>paintSkullKind(p,'skull'),
  toaster:paintToasterE,
  glitchling:paintGlitchling,
  hallu:paintHallu,
  clone:(p)=>paintSkullKind(p,'clone'),
  fakecrew:paintFakecrew,
  minion:(p)=>paintSkullKind(p,'minion'),
  crumbling:(p)=>paintSkullKind(p,'crumbling'),
  burnt:(p)=>paintSkullKind(p,'burnt'),
  antenna:paintAntenna,
  bomber:paintBomber,
  mimic:paintMimic,
  brawler:(p)=>paintSkullKind(p,'brawler'),
  watcher:paintWatcher,
  listener:paintHound
};

const POSES_IDLE=['idle0','idle1','idle2','idle3'];
const POSES_WALK=['w0','w1','w2','w3'];
const POSES_ATK=['atk','atk1','atk2'];
const POSES_HURT=['hurt','hurt1'];
const POSES_DEAD=['dead','dead1','dead2'];

function bakeOne(fn,pose){
  const Q=fn(pose==='idle0'?0:pose);
  return texFromPB(Q);
}
function bakeEnemy(key,fn){
  const pack=k=>({idle:k[0],walk:k[1],atk:k[2],hurt:k[3],dead:k[4],side:k[5],back:k[6]});
  const frames=[];
  const all=[...POSES_IDLE,...POSES_WALK,...POSES_ATK,...POSES_HURT,...POSES_DEAD,'side','back'];
  const hi={};
  const list={};
  all.forEach(p=>{list[p]=bakeOne(fn,p)});
  hi.idle=POSES_IDLE.map(p=>list[p]);
  hi.walk=POSES_WALK.map(p=>list[p]);
  hi.atk=POSES_ATK.map(p=>list[p]);
  hi.hurt=POSES_HURT.map(p=>list[p]);
  hi.dead=POSES_DEAD.map(p=>list[p]);
  hi.side=list.side;hi.back=list.back;
  const lo={};
  const dn=t=>downTex(t,EL);
  lo.idle=hi.idle.map(dn);lo.walk=hi.walk.map(dn);lo.atk=hi.atk.map(dn);
  lo.hurt=hi.hurt.map(dn);lo.dead=hi.dead.map(dn);lo.side=dn(hi.side);lo.back=dn(hi.back);
  EN_CACHE.hi[key]=hi;EN_CACHE.lo[key]=lo;
}

function swapEnemyRes(){
  const hi=typeof fxHigh==='function'?fxHigh():true;
  const pack=hi?EN_CACHE.hi:EN_CACHE.lo;
  for(const k in pack){
    ANIM[k]=pack[k];
    if(typeof SPR!=='undefined')SPR[k]=pack[k].idle[0];
  }
}

function installEnemies(){
  if(_v15en)return;
  for(const k in EN_PAINT) bakeEnemy(k,EN_PAINT[k]);
  if(typeof ENEMIES!=='undefined'&&ENEMIES.brawler) ENEMIES.brawler.spr='brawler';
  swapEnemyRes();
  _v15en=1;
}

if(typeof applySet==='function'){
  const _as15=applySet;
  applySet=function(){const r=_as15.apply(this,arguments);if(_v15en)swapEnemyRes();return r};
}
if(typeof setFx==='function'){
  const _fx15=setFx;
  setFx=function(){const r=_fx15.apply(this,arguments);if(_v15en)swapEnemyRes();return r};
}
if(typeof RES_HOOKS!=='undefined'&&RES_HOOKS.push){
  RES_HOOKS.push(function(k){if(_v15en&&(k==='res'||k==='fx'))swapEnemyRes()});
}

// bake after boot so 84/90 sprites exist to overwrite
function bootArt(){
  try{installWalls();installEnemies()}catch(err){console.error('v0150 art',err)}
}
if(SKZ_LAZY.on&&!SKZ_LAZY.done()){const tex0=!!(TEX&&TEX.length);SKZ_LAZY.defer('bootArt',()=>{if(tex0)bootArt();else{try{installEnemies()}catch(err){console.error('v0150 art',err)}}})}
else if(typeof SPR!=='undefined'&&SPR.skull) bootArt();
else setTimeout(bootArt,0);
// also after loadAtlas / start
if(typeof loadAtlas==='function'){
  const _la15=loadAtlas;
  loadAtlas=function(){const r=_la15.apply(this,arguments);if(r&&r.then)r.then(()=>bootArt());else bootArt();return r};
}


// use the extra hurt / death frames
if(typeof sprFrame==='function'){
  const _sf15=sprFrame;
  sprFrame=function(e,t){
    const key=e.D&&e.D.spr,set=ANIM[key];
    if(set&&(e.hit||0)>0&&set.hurt&&set.hurt.length>1){
      const i=Math.min(set.hurt.length-1, (e.hit>0.07)?0:1);
      return set.hurt[i];
    }
    return _sf15(e,t);
  };
}
if(typeof sprDead==='function'){
  sprDead=function(e){
    const set=ANIM[e.D&&e.D.spr];
    if(!set||!set.dead||!set.dead.length)return;
    if(!e._deadAt15)e._deadAt15=performance.now();
    const i=Math.min(set.dead.length-1, ((performance.now()-e._deadAt15)/100)|0);
    return set.dead[i];
  };
}


// eliteTex still paints from 64px SPRITES painters; new spr names need a fallback
function spritePainter64(key){
  return function(g){
    const T=ANIM[key]&&ANIM[key].idle&&ANIM[key].idle[0];
    if(!T)return;
    const ts=T.ts||(Math.sqrt(T.length)|0),c=document.createElement('canvas');c.width=c.height=ts;
    const cg=c.getContext('2d');const id=cg.createImageData(ts,ts);new Uint32Array(id.data.buffer).set(T);cg.putImageData(id,0,0);
    g.imageSmoothingEnabled=false;g.drawImage(c,0,0,ts,ts,0,0,64,64);
  };
}
if(typeof eliteTex==='function'){
  const _et15=eliteTex;
  eliteTex=function(spr,col){
    if(typeof SPRITES!=='undefined'&&!SPRITES[spr]) SPRITES[spr]=spritePainter64(spr);
    return _et15(spr,col);
  };
}

TT.artVer=ART_VER;
TT.wallVar=WALL_VAR;
TT.enCache=EN_CACHE;
TT.swapEnemyRes=swapEnemyRes;
})();
