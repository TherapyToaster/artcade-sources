// v0.17.1 — original 256px figurine skull enemies, from Coty's own sculptures
// (shape/material reference only; not traced). Neon magenta / purple chrome light.
// No brand signs, no Hellboy look, no VIP+ / Slender props.
(function(){
const VER='0.17.1';
const BH=256;
function PBn(s){return new PB(s,s)}
function done(Q){if(typeof autoShade==='function')autoShade(Q);if(Q.outline)Q.outline(typeof INK!=='undefined'?INK:'#0b0a0f',true);return texFromPB(Q)}
function flashHurt(Q){const d=Q.d;for(let i=0;i<d.length;i++){const v=d[i];if(!v)continue;const r=Math.min(255,(v&255)+90),g=((v>>8)&255)*.5|0,b=((v>>16)&255)*.5|0;d[i]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}}
function spark(Q,x,y,s,c){const v=typeof u32==='function'?u32(c):0xff00c8ff;for(let i=-s;i<=s;i++){Q.set(x+i,y,v);Q.set(x,y+i,v)}}
function pose(p){
  const S={ox:0,oy:0,jaw:0,flash:0,dead:0,scale:1,flap:0,shield:3,open:0,mode:0};
  if(p==='idle1')S.oy=3;
  else if(p==='idle2')S.oy=1;
  else if(p==='w0'){S.ox=-8;S.oy=2}
  else if(p==='w1')S.oy=0;
  else if(p==='w2'){S.ox=8;S.oy=2}
  else if(p==='w3')S.oy=0;
  else if(p==='atk'){S.open=1;S.jaw=18;S.ox=8;S.oy=-4;S.scale=1.04}
  else if(p==='atk1'){S.open=2;S.jaw=26;S.ox=14;S.flap=1}
  else if(p==='atk2'){S.open=1;S.jaw=10;S.ox=-4}
  else if(p==='hurt'){S.flash=1;S.ox=10}
  else if(p==='hurt1'){S.flash=1;S.ox=16;S.oy=6}
  else if(p==='dead'){S.dead=1;S.oy=30;S.scale=.8}
  else if(p==='dead1'){S.dead=2;S.oy=50;S.scale=.65}
  else if(p==='dead2'){S.dead=3;S.oy=70;S.scale=.5}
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
function neonRim(Q,cx,cy){
  spark(Q,cx-50,cy-20,2,'#ff00c8');spark(Q,cx+52,cy-8,2,'#00f0ff');
  spark(Q,cx-30,cy+36,1,'#b050ff');spark(Q,cx+36,cy+28,1,'#ff6ad8');
}
function boneHead(Q,cx,cy,rx,ry,pal,S){
  const jaw=S.jaw||0;
  Q.ell(cx,cy,rx,ry,pal.bone);
  if(pal.hi)Q.ell(cx-rx*.28,cy-ry*.38,rx*.42,ry*.32,pal.hi);
  // sockets
  Q.ell(cx-rx*.34,cy-ry*.02,rx*.2,ry*.2,pal.eye||'#0b0a0f');
  Q.ell(cx+rx*.34,cy-ry*.02,rx*.2,ry*.2,pal.eye||'#0b0a0f');
  if(pal.glow){
    Q.ell(cx-rx*.34,cy-ry*.02,rx*.08,ry*.1,pal.glow);
    Q.ell(cx+rx*.34,cy-ry*.02,rx*.08,ry*.1,pal.glow);
  }
  // nose
  Q.ell(cx,cy+ry*.22,rx*.1,ry*.12,pal.eye||'#0b0a0f');
  // teeth / maxilla
  const tw=rx*1.05,tx=cx-tw/2,ty=cy+ry*.42;
  Q.box(tx,ty,tw,10,pal.teeth||pal.bone,2);
  for(let i=0;i<6;i++)Q.rect(tx+4+i*(tw-8)/6,ty,3,9,pal.eye||'#0b0a0f');
  // mandible
  Q.box(cx-rx*.55,ty+10+jaw,rx*1.1,14+Math.min(10,jaw/2),pal.jaw||pal.bone,5);
  if(jaw>8){for(let i=0;i<5;i++)Q.rect(cx-rx*.4+i*rx*.18,ty+10+jaw,3,8,pal.eye||'#0b0a0f')}
  // magenta / cyan chrome streaks (not a photo trace — stylized rims)
  if(pal.chrome){
    Q.rect(cx-rx*.2,cy-ry*.55,rx*.55,3,pal.chrome);
    Q.rect(cx+rx*.15,cy-ry*.15,3,ry*.4,'#00f0ff');
    Q.rect(cx-rx*.55,cy+ry*.1,4,ry*.25,'#ff00c8');
  }
  neonRim(Q,cx,cy);
}

// ----- painters -----
function paintScream(Q,S){
  const cx=128+S.ox, cy=118+S.oy, sc=S.scale||1;
  const pal={bone:'#9aa0a8',hi:'#e8eef4',jaw:'#6a7078',eye:'#0b0a0f',glow:'#00f0ff',chrome:'#ff6ad8',teeth:'#d0d4d8'};
  if(S.dead){boneHead(Q,cx,200,40*sc,28*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,70*sc,62*sc,pal,S);
  // scream cone telegraph on attack
  if(S.open){
    for(let i=0;i<5;i++){const a=-1.2+i*.5,l=30+S.open*12;Q.line(cx,cy+40,cx+Math.cos(a)*l,cy+40+Math.sin(a)*l*1.2,'#ff00c8',2)}
  }
  if(S.flash)flashHurt(Q);
}
function paintTwoface(Q,S){
  const cx=128+S.ox, cy=118+S.oy, sc=S.scale||1;
  if(S.dead){boneHead(Q,cx,200,40*sc,28*sc,{bone:'#c8c0c8',eye:'#0b0a0f',glow:'#ff00c8'},S);if(S.flash)flashHurt(Q);return}
  // left half: dark chrome; right half: mirror chrome (original design, split face)
  boneHead(Q,cx,cy,68*sc,60*sc,{bone:'#d8dce0',hi:'#fff',jaw:'#a8b0b8',eye:'#0b0a0f',glow:'#00f0ff',chrome:'#ecfdff',teeth:'#f0f4f8'},S);
  // dark left plate
  const rx=68*sc,ry=60*sc;
  for(let y=cy-ry;y<cy+ry+20;y++)for(let x=cx-rx;x<cx;x++){
    const v=Q.get(x,y);if(!v)continue;
    const r=Math.max(8,(v&255)*0.18)|0,g=Math.max(6,((v>>8)&255)*0.12)|0,b=Math.max(16,((v>>16)&255)*0.45)|0;
    Q.set(x,y,(0xff000000|(b<<16)|(g<<8)|r)>>>0);
  }
  // amber lens on the dark side only
  Q.ell(cx-rx*.34,cy-ry*.02,rx*.12,ry*.12,'#ff8a30');
  Q.ell(cx-rx*.34,cy-ry*.02,rx*.05,ry*.05,'#fff0c0');
  if(S.flash)flashHurt(Q);
}
function paintEmber(Q,S){
  // Horned Ember: jagged fire-thorns from the temples (NOT filed circular stumps, no cigar, no Hellboy silhouette)
  const cx=128+S.ox, cy=122+S.oy, sc=S.scale||1;
  const pal={bone:'#6a1810',hi:'#ff5a20',jaw:'#3a0c08',eye:'#1a0808',glow:'#FFD400',chrome:'#ff8a00',teeth:'#c04020'};
  if(S.dead){boneHead(Q,cx,200,40*sc,28*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,66*sc,58*sc,pal,S);
  const col='#ff4a10', col2='#FFD400';
  // 3–4 branched fire thorns, swept back and up (unique crown, not two short brow stumps)
  const thorns=[[-38,-70,10,28],[-22,-88,8,26],[8,-92,8,30],[28,-74,10,26],[-10,-100,7,18],[18,-102,7,16]];
  for(const [dx,dy,w,h] of thorns){
    Q.box(cx+dx*sc,cy+dy*sc,w*sc,h*sc,col,2);
    Q.rect(cx+dx*sc+2,cy+dy*sc,2,h*sc*.6,col2);
  }
  // glowing fissures across the brow and cheek
  Q.rect(cx-30,cy-8,60,2,'#ff8a00');Q.rect(cx+16,cy+12,3,22,'#FFD400');
  if(S.open||S.flash){spark(Q,cx-40,cy-80,3,'#FFD400');spark(Q,cx+36,cy-86,2,'#ff5a20')}
  if(S.flash)flashHurt(Q);
}
function paintHive(Q,S){
  const cx=128+S.ox, cy=120+S.oy, sc=S.scale||1;
  const pal={bone:'#c89640',hi:'#ffe566',jaw:'#8a6230',eye:'#2a1808',glow:'#ff00c8',chrome:'#ff00c8',teeth:'#e8c070'};
  if(S.dead){boneHead(Q,cx,200,36*sc,26*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,68*sc,60*sc,pal,S);
  // honeycomb cells across the cranium (stylized hex dots, not a photo stamp)
  const hex='#6a3a10';
  for(let row=0;row<5;row++)for(let col=0;col<6;col++){
    const x=cx-42+(col*16)+((row&1)?8:0), y=cy-48+row*12;
    Q.rect(x,y,10,8,hex);Q.rect(x+2,y+2,6,4,'#ffe566');
  }
  if(S.flash)flashHurt(Q);
}
function paintHivelet(Q,S){
  const cx=128+S.ox, cy=150+S.oy, sc=(S.scale||1)*.62;
  const pal={bone:'#e3b303',hi:'#fff0a0',jaw:'#8a6230',eye:'#0b0a0f',glow:'#ff00c8'};
  if(S.dead){boneHead(Q,cx,210,28*sc,20*sc,pal,S);return}
  boneHead(Q,cx,cy,50*sc,44*sc,pal,S);
  if(S.flash)flashHurt(Q);
}
function facetHead(Q,cx,cy,rx,ry,pal,S){
  // low-poly planes instead of a smooth skull
  const faces=[
    [cx,cy-ry,rx*.9,ry*.5],[cx-rx*.7,cy-ry*.2,rx*.55,ry*.7],[cx+rx*.7,cy-ry*.2,rx*.55,ry*.7],
    [cx,cy+ry*.15,rx*1.05,ry*.55],[cx-rx*.5,cy+ry*.5,rx*.5,ry*.35],[cx+rx*.5,cy+ry*.5,rx*.5,ry*.35]
  ];
  for(const [x,y,w,h] of faces)Q.box(x-w/2,y-h/2,w,h,pal.bone,3);
  Q.box(cx-rx*.28-rx*.18,cy-ry*.12,rx*.32,ry*.32,pal.eye||'#0b0a0f',2);
  Q.box(cx+rx*.28-rx*.14,cy-ry*.12,rx*.32,ry*.32,pal.eye||'#0b0a0f',2);
  if(pal.glow){
    Q.rect(cx-rx*.3,cy-ry*.08,rx*.1,ry*.16,pal.glow);
    Q.rect(cx+rx*.22,cy-ry*.08,rx*.1,ry*.16,pal.glow);
  }
  const jaw=S.jaw||0;
  Q.box(cx-rx*.6,cy+ry*.4+jaw,rx*1.2,16,pal.jaw||pal.bone,3);
  Q.rect(cx-rx*.15,cy-ry*.7,rx*.5,3,pal.hi||'#fff');
  neonRim(Q,cx,cy);
}
function paintGem(col){return function(Q,S){
  const cx=128+S.ox, cy=124+S.oy, sc=S.scale||1;
  const pals={
    black:{bone:'#1a1a22',hi:'#6a6a78',jaw:'#0a0a10',eye:'#000',glow:'#00f0ff'},
    bronze:{bone:'#8a5a28',hi:'#e3b303',jaw:'#5a3818',eye:'#1a1008',glow:'#ff8a30'},
    silver:{bone:'#b8c0c8',hi:'#ecfdff',jaw:'#6a7278',eye:'#0b0a0f',glow:'#00f0ff'},
    crystal:{bone:'#d8f0ff',hi:'#ffffff',jaw:'#9ad0e8',eye:'#0a3040',glow:'#00f0ff'}
  };
  const pal=pals[col];
  if(S.dead){facetHead(Q,cx,200,36*sc,26*sc,pal,S);if(S.flash)flashHurt(Q);return}
  facetHead(Q,cx,cy,64*sc,56*sc,pal,S);
  if(col==='crystal'){spark(Q,cx,cy-60,3,'#fff');spark(Q,cx+30,cy-20,2,'#00f0ff')}
  if(S.flash)flashHurt(Q);
}}
function paintTotem(Q,S){
  const cx=128+S.ox, sc=S.scale||1;
  if(S.dead){Q.box(cx-40,180,80,24,'#8a8a90',6);boneHead(Q,cx,200,30,22,{bone:'#c0b8b0',eye:'#0b0a0f'},S);return}
  const pal={bone:'#b8a898',hi:'#e8dcc8',jaw:'#7a6a58',eye:'#1a1010',glow:'#ff00c8',chrome:'#ff00c8',teeth:'#e8dcc8'};
  // three stacked heads: top covers eyes, mid covers ears, bottom covers mouth (see/hear/speak no)
  const ys=[72+S.oy,124+S.oy,176+S.oy];
  const modes=['eyes','ears','mouth'];
  for(let i=0;i<3;i++){
    const cy=ys[i], hi=S.mode===i||S.open;
    boneHead(Q,cx,cy,48*sc,38*sc,pal,S);
    // hands
    const hc='#c8b8a0';
    if(i===0){ // over eyes
      Q.box(cx-44,cy-10,36,22,hc,4);Q.box(cx+8,cy-10,36,22,hc,4);
      for(let f=0;f<4;f++){Q.rect(cx-40+f*8,cy-16,5,10,hc);Q.rect(cx+12+f*8,cy-16,5,10,hc)}
    }else if(i===1){ // over ears
      Q.box(cx-58,cy-8,18,28,hc,4);Q.box(cx+40,cy-8,18,28,hc,4);
    }else{ // over mouth
      Q.box(cx-28,cy+10,56,20,hc,4);
      for(let f=0;f<4;f++)Q.rect(cx-24+f*14,cy+6,8,10,hc);
    }
    if(hi)spark(Q,cx,cy-24,2,i===0?'#00f0ff':i===1?'#FFD400':'#ff00c8');
  }
  // pedestal
  Q.box(cx-36,214,72,16,'#4a4038',4);
  if(S.flash)flashHurt(Q);
}
function paintWinged(Q,S){
  const cx=128+S.ox, cy=128+S.oy, sc=S.scale||1;
  const pal={bone:'#14141c',hi:'#3a3a48',jaw:'#0a0a10',eye:'#000',glow:'#ff8a20',chrome:'#ff00c8',teeth:'#2a2a32'};
  const flap=S.flap||(S.ox?1:0);
  const wy=flap?-16:0;
  // gold wings (feathered planes, original)
  const gold='#e3b303', gold2='#fff0a0', gold3='#ff6ad8';
  function wing(side){
    const sx=side*-1;
    const x=cx+sx*54, y=cy-10+wy;
    Q.box(x,y,sx>0?70:-70,18,gold,6);
    for(let i=0;i<5;i++){
      const fx=x+sx*(8+i*12), fy=y+8+i*4;
      Q.box(fx,fy,sx>0?16:-16,28,i%2?gold:gold2,3);
      Q.rect(fx,fy,2,24,gold3);
    }
  }
  if(!S.dead){wing(-1);wing(1)}
  if(S.dead){boneHead(Q,cx,200,36*sc,26*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,56*sc,50*sc,pal,S);
  // single ember eye
  Q.ell(cx+18,cy-2,8,8,'#ff8a20');Q.ell(cx+18,cy-2,3,3,'#fff0c0');
  if(S.flash)flashHurt(Q);
}
function paintPyrite(Q,S){
  const cx=128+S.ox, cy=122+S.oy, sc=S.scale||1;
  const pal={bone:'#c8c0b8',hi:'#ecfdff',jaw:'#8a8078',eye:'#0b0a0f',glow:'#e3b303',chrome:'#ff00c8',teeth:'#e8e0d8'};
  if(S.dead){boneHead(Q,cx,200,40*sc,28*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,70*sc,62*sc,pal,S);
  // gold crystal cluster encrusting the left temple / crown (not a photo stamp)
  const gold=['#e3b303','#ffe566','#8a6a20','#fff6d8'];
  const crystals=[[-50,-70,18,28],[-32,-88,16,26],[-14,-78,20,22],[-48,-48,22,20],[-28,-52,14,18],[8,-86,14,20],[-58,-28,16,16],[22,-70,12,16]];
  for(const [dx,dy,w,h] of crystals){
    const c=gold[(Math.abs(dx+dy)|0)%gold.length];
    Q.box(cx+dx*sc,cy+dy*sc,w*sc,h*sc,c,3);
    Q.rect(cx+dx*sc+2,cy+dy*sc+2,3,h*sc*.5,'#fff6d8');
  }
  if(S.flash)flashHurt(Q);
}
function paintRose(Q,S){
  // Rose Quartz Crown — pale skull, pink/rose clusters growing from the crown. Original, not traced.
  const cx=128+S.ox, cy=128+S.oy, sc=S.scale||1;
  const pal={bone:'#e8d0d4',hi:'#fff4f8',jaw:'#c8a0a8',eye:'#2a1018',glow:'#ff6ad8',chrome:'#ff00c8',teeth:'#f4e4e8'};
  if(S.dead){boneHead(Q,cx,200,38*sc,26*sc,pal,S);if(S.flash)flashHurt(Q);return}
  boneHead(Q,cx,cy,64*sc,56*sc,pal,S);
  const n=S.shield==null?3:S.shield;
  const rose=['#ff9ac8','#ff5aa8','#fff0f8','#c05090','#ffc0dc'];
  const clusters=[
    [-28,-86,16,28],[-10,-100,14,30],[10,-96,16,32],[28,-84,14,26],
    [-40,-70,12,20],[36,-68,12,18],[-16,-74,10,16],[18,-76,10,16],
    [-6,-88,12,18],[8,-86,10,16]
  ];
  const show=Math.max(0,Math.min(clusters.length, n===0?0:n===1?3:n===2?6:clusters.length));
  for(let i=0;i<show;i++){
    const [dx,dy,w,h]=clusters[i], c=rose[i%rose.length];
    Q.box(cx+dx*sc,cy+dy*sc,w*sc,h*sc,c,3);
    Q.rect(cx+dx*sc+2,cy+dy*sc,3,h*sc*.7,'#fff0f8');
  }
  if(S.open){spark(Q,cx,cy-90,3,'#fff0f8');spark(Q,cx-24,cy-80,2,'#ff5aa8')}
  if(S.flash)flashHurt(Q);
}

const PAINT={
  cscream:paintScream, twoface:paintTwoface, ember:paintEmber,
  hive:paintHive, hivelet:paintHivelet,
  gemblack:paintGem('black'), gembronze:paintGem('bronze'), gemsilver:paintGem('silver'), gemcrystal:paintGem('crystal'),
  totem:paintTotem, winged:paintWinged, pyrite:paintPyrite, rosecrown:paintRose
};

const META=[
  {id:'cscream',n:'CHROME SCREAMER',sub:'SONIC CONE',blurb:'OPEN-JAW CHROME SKULL. SCREAMS A CONE OF SIGNAL AT RANGE.'},
  {id:'twoface',n:'TWO-FACE CHROME',sub:'FLICKER',blurb:'HALF MIRROR, HALF SHADOW. FLICKERS OUT OF SIGHT, THEN BITES.'},
  {id:'ember',n:'HORNED EMBER SKULL',sub:'FIRE TRAIL',blurb:'FIRE-THORN CROWN. LEAVES A BURNING TRAIL WHERE IT WALKS.'},
  {id:'hive',n:'HIVE SKULL',sub:'SWARM',blurb:'HONEYCOMB BONE. EACH HIT SHEDS A SMALL SKULL FROM THE COMB.'},
  {id:'gemcrystal',n:'GEM SKULL PACK',sub:'SHATTER',blurb:'FACETED PACK LED BY THE CLEAR CRYSTAL. THEY SHATTER INTO SHARDS.'},
  {id:'totem',n:'SEE-NO TOTEM',sub:'TURRET',blurb:'THREE STACKED SKULLS. A STATIONARY TURRET THAT CYCLES EYE, EAR, AND MOUTH.'},
  {id:'winged',n:'WINGED CHROME',sub:'SWOOPER',blurb:'BLACK SKULL, GOLD WINGS. DIVES FROM ABOVE.'},
  {id:'pyrite',n:'PYRITE CLUSTER',sub:'MINIBOSS',blurb:'GOLD CRYSTAL-ENCRUSTED TANK. DROPS BONUS LOOT WHEN IT FALLS.'},
  {id:'rosecrown',n:'ROSE QUARTZ CROWN',sub:'SHIELD',blurb:'PINK QUARTZ GROWS FROM THE CROWN. BREAK THE SHIELD CRYSTALS, OR THEY REGROW.'}
];

const WEIGHTS={
  office:{cscream:1,totem:1,twoface:1},
  gallery:{twoface:2,hive:2,gemcrystal:1,gemblack:1,winged:1,cscream:1,rosecrown:1},
  therapy:{hive:2,winged:2,totem:1,ember:1,gemsilver:1,gemcrystal:1,rosecrown:2},
  factory:{ember:3,pyrite:1,hive:1,gembronze:1,winged:1,cscream:1},
  acid:{pyrite:2,ember:2,totem:2,twoface:1,gemcrystal:1,winged:1,rosecrown:1,cscream:1}
};

function installEnemies(){
  const defs={
    cscream:{n:'CHROME SCREAMER',spr:'cscream',ai:'cscream',hp:48,spd:1.7,dmg:10,r:.34,s:.72,bob:.2,bones:2,score:18,range:8,cd:2.2,gib:['#c8d0d8','#ff00c8','#00f0ff'],bark:['SCREAM','NO SIGNAL']},
    twoface:{n:'TWO-FACE CHROME',spr:'twoface',ai:'twoface',hp:44,spd:2.5,dmg:9,r:.32,s:.7,bob:.22,bones:2,score:16,gib:['#1a1020','#ecfdff','#ff8a30'],bark:['WHICH SIDE?','GONE']},
    ember:{n:'HORNED EMBER SKULL',spr:'ember',ai:'ember',hp:70,spd:1.85,dmg:11,r:.36,s:.78,bob:.12,bones:3,score:22,gib:['#ff4a10','#FFD400','#3a0c08'],bark:['BURN','TRAIL']},
    hive:{n:'HIVE SKULL',spr:'hive',ai:'chase',hp:55,spd:2.1,dmg:8,r:.36,s:.76,bob:.15,bones:2,score:20,gib:['#c89640','#ffe566','#ff00c8'],bark:['SWARM','COMB']},
    hivelet:{n:'HIVELET',spr:'hivelet',ai:'chase',hp:14,spd:3.2,dmg:5,r:.24,s:.42,bob:.2,bones:0,score:4,gib:['#e3b303','#ff00c8'],bark:['']},
    gemblack:{n:'ONYX GEM SKULL',spr:'gemblack',ai:'chase',hp:36,spd:2.3,dmg:8,r:.3,s:.64,bob:.18,bones:1,score:12,shatter:5,gib:['#1a1a22','#00f0ff'],bark:['CRACK']},
    gembronze:{n:'BRONZE GEM SKULL',spr:'gembronze',ai:'chase',hp:36,spd:2.2,dmg:8,r:.3,s:.64,bob:.18,bones:1,score:12,shatter:5,gib:['#8a5a28','#e3b303'],bark:['CRACK']},
    gemsilver:{n:'SILVER GEM SKULL',spr:'gemsilver',ai:'chase',hp:36,spd:2.4,dmg:8,r:.3,s:.64,bob:.18,bones:1,score:12,shatter:5,gib:['#b8c0c8','#ecfdff'],bark:['CRACK']},
    gemcrystal:{n:'CRYSTAL GEM SKULL',spr:'gemcrystal',ai:'chase',hp:55,spd:2.0,dmg:9,r:.34,s:.72,bob:.16,bones:3,score:22,shatter:8,pack:1,gib:['#d8f0ff','#00f0ff','#fff'],bark:['SPLIT']},
    totem:{n:'SEE-NO TOTEM',spr:'totem',ai:'totem',hp:120,spd:0,dmg:12,r:.42,s:.95,bob:0,bones:4,score:30,range:11,cd:1.8,gib:['#b8a898','#ff00c8','#00f0ff'],bark:['SEE NO','HEAR NO','SAY NO']},
    winged:{n:'WINGED CHROME',spr:'winged',ai:'winged',hp:40,spd:3.4,dmg:12,r:.3,s:.7,bob:.7,bones:2,score:20,gib:['#14141c','#e3b303','#ff8a20'],bark:['DIVE','ABOVE']},
    pyrite:{n:'PYRITE CLUSTER',spr:'pyrite',ai:'ember',hp:220,spd:1.15,dmg:16,r:.46,s:1.05,bob:.08,bones:10,score:60,loot:'pyrite',gib:['#e3b303','#ffe566','#c8c0b8','#ff00c8'],bark:['MINE','CLUSTER']},
    rosecrown:{n:'ROSE QUARTZ CROWN',spr:'rosecrown',ai:'rosecrown',hp:80,spd:1.5,dmg:10,r:.36,s:.8,bob:.14,bones:4,score:28,range:9,cd:2.0,gib:['#ff9ac8','#fff0f8','#e8d0d4'],bark:['GROW','QUARTZ']}
  };
  if(typeof ENEMIES==='undefined')return;
  Object.keys(defs).forEach(k=>{ENEMIES[k]=defs[k]});
}

function bakeAll(){
  if(typeof ANIM==='undefined'||typeof SPR==='undefined')return;
  const C=(typeof TT==='object'&&TT.enCache)||{hi:{},lo:{}};
  function down(T,to){
    if(!T)return T;if(!Array.isArray&&T.ts){/*n*/}
    if(Array.isArray(T))return T.map(t=>down(t,to));
    const fr=T.ts||(Math.sqrt(T.length)|0);const Q=new Uint32Array(to*to);Q.ts=to;const sc=fr/to;
    for(let y=0;y<to;y++)for(let x=0;x<to;x++)Q[y*to+x]=T[((y*sc)|0)*fr+((x*sc)|0)];
    return Q;
  }
  for(const k of Object.keys(PAINT)){
    const extra=k==='rosecrown'?['s0','s1','s2','s3']:k==='totem'?[]:null;
    const hi=bakeSet(PAINT[k],extra);
    if(k==='rosecrown'){hi.s0=[hi.s0?hi.s0[0]:hi.idle[0]];}
    const lo={};for(const pk of Object.keys(hi))lo[pk]=Array.isArray(hi[pk])?hi[pk].map(t=>down(t,128)):down(hi[pk],128);
    C.hi[k]=hi;C.lo[k]=lo;
    ANIM[k]= (typeof fxHigh==='function'&&!fxHigh())?lo:hi;
    SPR[k]=ANIM[k].idle[0];
  }
  // crystal shard pickup/proj
  if(typeof SPR!=='undefined'){
    const Q=PBn(64);Q.box(24,8,16,48,'#ff9ac8',3);Q.rect(28,10,4,40,'#fff0f8');SPR.cshard=texFromPB(Q);SPR.cshard.ts=64;
  }
  if(typeof TT==='object'&&TT.swapEnemyRes){/* already assigned into cache; swap will pick hi/lo */}
}

// ----- AI -----
const FLAMES=[];
function inCone(e,range,arc){
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy);if(d>range||d<.15)return false;
  const face=e.a||Math.atan2(dy,dx), ang=Math.atan2(dy,dx);
  let da=ang-face;while(da>Math.PI)da-=Math.PI*2;while(da<-Math.PI)da+=Math.PI*2;
  return Math.abs(da)<arc/2;
}
function faceP(e){e.a=Math.atan2(P.y-e.y,P.x-e.x)}
function installAI(){
  if(typeof AI==='undefined')return;
  AI.cscream=function(e,dt,d,dx,dy,sees,dm){
    if(!e.dm)e.dm=1;faceP(e);e.cd=(e.cd||0)-dt;
    if(sees&&e.cd<=0&&d<(e.D.range||8)){
      e.cd=e.D.cd||2.2;e.atkT=.4;pop(e.x,e.y,'SCREAM','#ff00c8');
      try{tone(220,.18,'sawtooth',.07,80)}catch(err){}
      if(inCone(e,e.D.range||8,1.15)){hurt((e.D.dmg||10)*dm,'proj');P.slowT=Math.max(P.slowT||0,.45)}
      // visual shard-cone
      if(typeof shoot==='function'){for(let i=-2;i<=2;i++)shoot(e,(e.a||0)+i*.22,7,4,SPR.cshard||SPR.shard)}
      return;
    }
    if(AI.chase)AI.chase(e,dt,d,dx,dy,sees,dm);
  };
  AI.twoface=function(e,dt,d,dx,dy,sees,dm){
    e.cloakT=(e.cloakT||1.2)-dt;
    if(e.cloakT<=0){e.cloak=e.cloak?0:1;e.cloakT=e.cloak?.8:1.1}
    if(e.cloak){e.s=(e.D.s||.7)*0.15}else e.s=e.D.s||.7;
    if(AI.chase)AI.chase(e,dt,d,dx,dy,sees,dm);
  };
  AI.ember=function(e,dt,d,dx,dy,sees,dm){
    e.trailT=(e.trailT||0)-dt;
    if(e.trailT<=0&&e.spdNow>.15){e.trailT=.28;FLAMES.push({x:e.x,y:e.y,t:1.5,dmg:Math.max(4,(e.D.dmg||8)*.45)})}
    if(AI.chase)AI.chase(e,dt,d,dx,dy,sees,dm);
  };
  AI.totem=function(e,dt,d,dx,dy,sees,dm){
    if(!e.dm)e.dm=1;e.modeT=(e.modeT||2.4)-dt;if(e.modeT<=0){e.mode=((e.mode||0)+1)%3;e.modeT=2.5;e.D.spr='totem'}
    e._mode=e.mode||0;faceP(e);e.cd=(e.cd||0)-dt;
    if(!sees)return;
    if(e.cd>0)return;
    e.cd=e.D.cd||1.8;e.atkT=.35;
    const dm2=dm||1;
    if(e._mode===0){ // eyes: accurate shard
      if(typeof shoot==='function')shoot(e,e.a,8,(e.D.dmg||12)*dm2,SPR.shard);
    }else if(e._mode===1){ // ears: shock ring + slow
      for(let i=0;i<10;i++){const a=i/10*6.283;if(typeof projs!=='undefined')projs.push({x:e.x,y:e.y,vx:Math.cos(a)*3.2,vy:Math.sin(a)*3.2,dmg:6*dm2,T:SPR.orb||SPR.shard})}
      if(d<4){P.slowT=Math.max(P.slowT||0,.8);pop(P.x,P.y,'DAZED','#FFD400')}
    }else{ // mouth: scream cone
      pop(e.x,e.y,'SAY NO','#ff00c8');
      if(inCone(e,10,1.2))hurt((e.D.dmg||12)*dm2,'proj');
      if(typeof shoot==='function'){for(let i=-2;i<=2;i++)shoot(e,(e.a||0)+i*.2,6,5,SPR.cshard||SPR.shard)}
    }
  };
  AI.winged=function(e,dt,d,dx,dy,sees,dm){
    e.swoopT=(e.swoopT||0)-dt;
    if(e.swooping){
      e.swooping-=dt;e.D.bob=.25;
      tryMove(e,e.x+e.svx*dt,e.y+e.svy*dt,e.r||.3);
      if(d<.7){hurt((e.D.dmg||12)*dm,'melee');e.swooping=0}
      if(e.swooping<=0){e.swoopT=1.6;e.D.bob=.7}
      return;
    }
    e.D.bob=.7;
    if(sees&&e.swoopT<=0&&d>1.6&&d<9){
      const n=d||.01;e.svx=dx/n*7.2;e.svy=dy/n*7.2;e.swooping=.55;e.atkT=.5;pop(e.x,e.y,'DIVE','#e3b303');return;
    }
    // circle
    const a=Math.atan2(dy,dx)+1.2;tryMove(e,e.x+Math.cos(a)*e.D.spd*dt,e.y+Math.sin(a)*e.D.spd*dt,e.r||.3);
  };
  AI.rosecrown=function(e,dt,d,dx,dy,sees,dm){
    if(!e.dm)e.dm=1;if(e.shield==null)e.shield=3;
    e.shieldT=(e.shieldT||0)-dt;
    if(e.shieldT<=0&&e.shield<3){e.shield++;e.shieldT=2.6;pop(e.x,e.y,'CRYSTAL GROWS','#ff9ac8')}
    faceP(e);e.cd=(e.cd||0)-dt;
    if(sees&&e.cd<=0&&d<(e.D.range||9)){
      e.cd=e.D.cd||2;e.atkT=.4;
      if(typeof shoot==='function'){for(let i=-2;i<=2;i++)shoot(e,(e.a||0)+i*.18,6.5,(e.D.dmg||10)*dm*.55,SPR.cshard||SPR.shard)}
      return;
    }
    if(AI.chase)AI.chase(e,dt,d,dx,dy,sees,dm);
  };
}

function hookCombat(){
  if(typeof damage==='function'){
    const _d=damage;
    damage=function(e,amt){
      if(e&&e.D&&e.D.spr==='rosecrown'){
        if(e.shield==null)e.shield=3;
        if(e.shield>0){
          e.shield--;e.shieldT=4;
          if(typeof gib==='function')gib(e.x,e.y,['#ff9ac8','#fff0f8'],10,.3);
          if(typeof pop==='function')pop(e.x,e.y,'SHIELD CRACK','#ff5aa8');
          amt=Math.max(1,amt*0.28);
        }
      }
      if(e&&e.D&&e.D.spr==='hive'&&e.hp>0&&!e._hiveLock){
        const before=e.hp;
        const r=_d(e,amt);
        if(e.hp>0&&e.hp<before&&(e.hiveCd||0)<=0){
          e.hiveCd=1.15;e._hiveN=(e._hiveN||0)+1;
          if(e._hiveN<=6&&typeof spawnEnemy==='function'){
            const m=spawnEnemy('hivelet',e.x+(Math.random()-.5)*.7,e.y+(Math.random()-.5)*.7,{minion:true,awake:true,elite:false});
            if(m){m.hp=m.max=14;if(typeof stats!=='undefined')stats.total++}
          }
        }
        return r;
      }
      const r=_d(e,amt);
      return r;
    };
  }
  if(typeof update==='function'){
    const _u=update;
    update=function(dt){
      _u(dt);
      // hive cooldown
      if(typeof ents!=='undefined')for(const e of ents){if(e.hiveCd>0)e.hiveCd-=dt}
      // flames
      for(let i=FLAMES.length-1;i>=0;i--){
        const f=FLAMES[i];f.t-=dt;
        if(f.t<=0){FLAMES.splice(i,1);continue}
        if(typeof P!=='undefined'&&Math.hypot(f.x-P.x,f.y-P.y)<.55){if(typeof hurt==='function')hurt(f.dmg*dt*2.2,'proj')}
      }
    };
  }
  // shatter + pyrite loot on death
  if(typeof damage==='function'){
    // wrap already done; hook via a second check in a death observer on update
  }
  if(typeof dropBones==='function'){
    const _db=dropBones;
    dropBones=function(e,n){
      _db(e,n);
      if(!e||!e.D)return;
      if(e.D.shatter&&typeof projs!=='undefined'){
        const k=e.D.shatter;for(let i=0;i<k;i++){const a=i/k*6.283;projs.push({x:e.x,y:e.y,vx:Math.cos(a)*4.2,vy:Math.sin(a)*4.2,dmg:5,T:SPR.cshard||SPR.shard})}
      }
      if(e.D.loot==='pyrite'){
        if(typeof pickups!=='undefined'){
          pickups.push({t:'health',x:e.x,y:e.y});
          pickups.push({t:'crumbs',x:e.x+.3,y:e.y});
          pickups.push({t:Math.random()<.5?'cells':'ammo',x:e.x,y:e.y+.3});
          if(typeof rollWeapon==='function'){const w=rollWeapon();if(w>=0)pickups.push({t:'wpn',w,x:e.x-.2,y:e.y})}
        }
        if(typeof pop==='function')pop(e.x,e.y,'PYRITE CACHE','#e3b303');
      }
    };
  }
}

function hookWorld(){
  if(typeof themeFor==='function'){
    const _t=themeFor;
    themeFor=function(f){
      const t=_t(f);if(!t)return t;
      const ex=WEIGHTS[t.id];if(!ex)return t;
      return Object.assign({},t,{weights:Object.assign({},t.weights,ex)});
    };
  }
  if(typeof spawnEnemy==='function'){
    const _sp=spawnEnemy;
    spawnEnemy=function(type,x,y,o){
      const e=_sp(type,x,y,o);
      if(e&&type==='gemcrystal'&&!(o&&o.minion)&&!(o&&o.nopack)){
        const pals=['gemblack','gembronze','gemsilver'];
        for(let i=0;i<2;i++){
          const a=Math.random()*6.28,xx=x+Math.cos(a)*1.1,yy=y+Math.sin(a)*1.1;
          if(typeof solid==='function'&&solid(xx,yy))continue;
          const m=_sp(pals[i%3],xx,yy,{awake:!!(o&&o.awake),nopack:1});
          if(m&&typeof stats!=='undefined')stats.total++;
        }
      }
      if(e&&type==='rosecrown')e.shield=3;
      return e;
    };
  }
  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      _bf();
      if(run&&run.mode==='static'&&typeof spawnEnemy==='function'){
        const bag=['winged','twoface','hive','rosecrown','ember','cscream'];
        const n=2;let tries=20,placed=0;
        while(placed<n&&tries-- >0){
          const x=2+Math.random()*(MW-4),y=2+Math.random()*(MH-4);
          if(typeof solid==='function'&&solid(x,y))continue;
          spawnEnemy(bag[placed%bag.length],x,y,{awake:false});placed++;
        }
      }
    };
  }
  if(typeof sprFrame==='function'){
    const _sf=sprFrame;
    sprFrame=function(e,t){
      if(e&&e.D&&e.D.spr==='rosecrown'&&ANIM.rosecrown){
        const k='s'+Math.max(0,Math.min(3,e.shield==null?3:e.shield));
        const set=ANIM.rosecrown;
        if((e.hit||0)>0)return set.hurt[0]||set.idle[0];
        if((e.atkT||0)>0)return set.atk[(((t/90)|0)%set.atk.length)];
        const frames=set[k]||set.idle;return frames[(((t/140)|0)%frames.length)];
      }
      if(e&&e.cloak&&(((t/90)|0)%2===0)){
        const T=_sf(e,t);return T; // still drawn via s shrink; skip extra
      }
      return _sf(e,t);
    };
  }
  if(typeof render==='function'){
    const _r=render;
    render=function(t,rdt){
      _r(t,rdt);
      // flame decals in screen space via simple pops? draw as world squares if ctx available
      if(!FLAMES.length||typeof ctx==='undefined'||typeof proj3!=='undefined'){
        // best-effort: use existing pops/particles
      }
      if(typeof ctx!=='undefined'&&typeof proj3==='function'&&P){
        const dX=Math.cos(P.a),dY=Math.sin(P.a),pX=-dY,pY=dX,inv=1;
        for(const f of FLAMES){
          const pr=proj3(f.x,f.y,dX,dY,pX,pY,inv);if(!pr)continue;
          const tx=pr[0],ty=pr[1];if(ty<.3)continue;
          const sx=(W/2)*(1+tx/ty),sy=H/2,lh=H/ty,ss=Math.max(2,6/ty);
          ctx.globalAlpha=Math.min(1,f.t*1.2);ctx.fillStyle=(f.t>.7?'#FFD400':'#ff4a10');
          ctx.fillRect(sx-ss, (HZ+lh/2-.15*lh)-ss, ss*2,ss*2);ctx.globalAlpha=1;
        }
      }
    };
  }
}

// ----- bestiary -----
function openBestiary(from){
  window._bestFrom=from||'title';
  if(typeof ATTRACT!=='undefined'&&ATTRACT.end&&state==='title'){/* keep title under */}
  const g=$('bestg');if(!g)return;
  g.innerHTML='';
  if($('bestn'))$('bestn').textContent=META.length+' FIGURINE SKULLZ · ORIGINAL PIXEL ART';
  META.forEach(m=>{
    const card=document.createElement('div');card.className='bcard';
    const c=document.createElement('canvas');c.width=c.height=96;
    const x=c.getContext('2d');x.imageSmoothingEnabled=false;x.fillStyle='#000';x.fillRect(0,0,96,96);
    const T=SPR[m.id]||SPR.gemcrystal||SPR.skull;
    if(T){
      const s=T.ts||64,tmp=document.createElement('canvas');tmp.width=tmp.height=s;
      const tg=tmp.getContext('2d'),id=tg.createImageData(s,s);
      new Uint32Array(id.data.buffer).set(T.subarray?T.subarray(0,s*s):T);
      tg.putImageData(id,0,0);x.drawImage(tmp,0,0,96,96);
    }
    const b=document.createElement('b');b.textContent=m.n;
    const sp=document.createElement('span');sp.textContent=m.sub;
    const p=document.createElement('p');p.textContent=m.blurb;
    card.append(c,b,sp,p);g.appendChild(card);
  });
  if(typeof show==='function'){state='bestiary';show('best')}
  else{const el=$('best');if(el)el.style.display='flex'}
}
function closeBestiary(){
  const back=window._bestFrom||'title';
  if(back==='pause'){state='pause';if(typeof show==='function')show('pause')}
  else{state='title';if(typeof titleUI==='function')titleUI();if(typeof show==='function')show('title');if(typeof ATTRACT!=='undefined'&&ATTRACT.begin)ATTRACT.begin()}
}

function boot(){
  installEnemies();
  SKZ_LAZY.defer('figurines',()=>bakeAll(),{skipIf:SKZ_LAZY.atlasOK,alt:()=>{if(typeof SPR!=='undefined'&&typeof PBn==='function'){const Q=PBn(64);Q.box(24,8,16,48,'#ff9ac8',3);Q.rect(28,10,4,40,'#fff0f8');SPR.cshard=texFromPB(Q);SPR.cshard.ts=64}}});
  installAI();
  hookCombat();
  hookWorld();
  const lb=$('lbest'),pb=$('pbest'),bb=$('bestback');
  if(lb)lb.addEventListener('click',()=>{if(typeof ATTRACT!=='undefined'&&ATTRACT.end)ATTRACT.end();openBestiary('title')});
  if(pb)pb.addEventListener('click',()=>openBestiary('pause'));
  if(bb)bb.addEventListener('click',closeBestiary);
  if(typeof TT==='object'){
    TT.liveVer=VER;TT.figurines=META.map(m=>m.id);TT.openBestiary=openBestiary;
    TT.figVer=VER;
  }
}
boot();
})();
