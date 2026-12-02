// ---- v0.4 art (all procedural HD): Fuse Bun + Heavy Loaf, butter keg + glitch battery, skull cage, terrain blocks, checkpoint flag, special FX ----
function v4Art(){
 // FUSE BUN: round toasted bun on tiny legs, angry eyes, a fuse on top (frame 2 = sprinting, fuse lit)
 for(let f=0;f<3;f++){const P=new PBX(28,30);const l=f==1?1:0,run=f==2;P.box(8+l,22,4,6,'#5a3a18',1);P.box(16-l,22,4,6,'#5a3a18',1);
  P.ell(14,15,11,9,'#d88a2a');P.ell(14,12,9,5,'#e8a848',{flat:1});for(const[x,y]of[[9,10],[14,9],[19,11],[12,13]])P.rect(x,y,2,1,'#fff2c0');
  P.rect(8,15,4,3,INK);P.rect(16,15,4,3,INK);P.set(9,15,run?'#ff2045':'#ffffff');P.set(17,15,run?'#ff2045':'#ffffff');P.line(7,13,12,15,INK);P.line(21,13,16,15,INK);
  P.rect(11,20,6,run?3:1,INK);P.line(14,6,15,1,'#3a3e4a',2);if(run){P.rect(14,0,3,2,'#ffd400');P.set(15,0,'#ffffff')}P.outline(INK);P.reg('e_bomber_'+f)}
 // HEAVY LOAF: big bread-loaf brute with a crumb cannon (frame 2 = firing, muzzle glow)
 for(let f=0;f<3;f++){const P=new PBX(40,36);const o=f==1?1:-1,fire=f==2;P.box(11+o,27,6,7,'#4a2e16',1);P.box(22-o,27,6,7,'#4a2e16',1);
  P.box(5,6,28,23,'#c8862a',8);P.box(7,4,24,8,'#e0a050',5);for(const x of[11,18,25])P.line(x,6,x+3,10,'#8a5a2b',1);
  P.rect(11,14,6,3,INK);P.rect(21,14,6,3,INK);P.rect(12,14,2,1,'#ff2045');P.rect(22,14,2,1,'#ff2045');P.line(10,12,17,14,INK,1);P.line(28,12,21,14,INK,1);P.rect(14,21,10,2,INK);
  P.box(18,19,20,7,'#5c6570',2);P.rect(20,20,16,1,'#c9ccd6');for(let i=0;i<3;i++)P.rect(34,20+i*2,5,1,'#3a3e4a');if(fire){P.rect(38,19,2,6,'#ffd400');P.set(39,22,'#ffffff')}
  P.outline(INK);P.reg('e_heavy_'+f)}
 // kegs: BUTTER KEG (yellow, a butter pat logo) + GLITCH BATTERY (cyan cells, +/- caps)
 icon('p_bkeg',32,32,P=>{P.box(6,4,20,25,'#e0b030',5);P.rect(6,8,20,2,'#8a5a12');P.rect(6,23,20,2,'#8a5a12');P.box(10,12,12,8,'#fff2a8',2);P.rect(12,14,8,3,'#f6d36b');P.rect(9,5,5,2,'#fff6d8');P.text('B',13,13,'#c8862a')});
 icon('p_batt',32,32,P=>{P.box(7,6,18,23,'#2a3040',3);P.rect(12,2,8,5,'#c9ccd6');for(let i=0;i<4;i++)P.rect(10,10+i*4,12,3,i<3?'#00f0ff':'#ff2bd6');P.rect(9,7,3,1,'#9be7ff');P.text('+',13,0,'#ffd400')});
 // skull cage: floor plate + bars drawn as two layers so the prisoner Skull sits between them
 icon('p_cage_b',32,40,P=>{P.box(2,32,28,7,'#3a3e4a',2);P.rect(3,33,26,1,'#9aa4b0')});
 {const P=new PBX(32,40);for(let x=3;x<30;x+=6){P.rect(x,5,1,28,'#e0e6f0');P.rect(x+1,5,1,28,'#5c6570')}P.box(1,1,30,5,'#7a8290',2);P.rect(2,2,28,1,'#c9ccd6');P.rect(1,0,30,1,INK);P.rect(0,1,1,5,INK);P.rect(31,1,1,5,INK);P.rect(1,6,30,1,INK);
  P.box(13,24,7,6,'#ffd400',1);P.rect(16,26,1,2,INK);P.rect(14,22,1,3,'#c9ccd6');P.rect(18,22,1,3,'#c9ccd6');P.reg('p_cage')}
 // checkpoint flag: pole + 3 flutter frames (grey "lowered" + gold "raised" variants) with a skull emblem
 {const P=new PBX(8,56);P.rect(3,4,2,50,'#c9ccd6');P.rect(3,4,1,50,'#ffffff');P.ell(4,3,3,3,'#ffd400');P.box(0,52,8,4,'#5c6570',1);P.outline(INK);P.reg('flag_pole')}
 for(const[pre,c1,c2,sk]of[['flagd_','#6a7078','#4a5058','#9aa4b0'],['flag_','#ff2bd6','#ffd400','#ffffff']])for(let f=0;f<3;f++){const P=new PBX(30,20);
  for(let x=0;x<28;x++){const wv=Math.round(Math.sin(x*.35+f*2.1)*1.5*(x/28));for(let y=1;y<17;y++)P.set(x+1,y+wv,y<9?c1:c2)}
  for(const[x,y,w,h]of[[10,5,8,2],[9,7,10,5],[10,12,8,2]])P.rect(x,y+Math.round(Math.sin(14*.35+f*2.1)*.8),w,h,sk);P.rect(11,8,2,2,INK);P.rect(15,8,2,2,INK);P.outline(INK);P.reg(pre+f)}
 // special FX sprites: falling toast slice, gold grenade, the toaster "jet" that drops the strike
 icon('v4_toast',20,20,P=>{P.box(2,4,16,14,'#e0a050',4);P.box(4,6,12,10,'#f6d36b',3);P.rect(6,8,8,1,'#c8862a');P.rect(6,12,8,1,'#c8862a')});
 icon('v4_nade',14,16,P=>{P.ell(7,10,5.5,5.5,'#ffd400');P.rect(5,2,4,4,'#c8862a');P.rect(8,1,4,2,'#c9ccd6');P.set(5,9,'#fff6d8');P.set(6,8,'#fff6d8')});
 icon('v4_jet',56,22,P=>{P.box(10,5,34,13,'#c9ccd6',5);P.rect(14,6,26,2,'#eef4fa');P.rect(18,3,6,3,'#e0a050');P.rect(28,3,6,3,'#e0a050');P.tri(4,10,12,6,12,16,'#9aa4b0');P.tri(44,11,54,4,50,12,'#ff2045');P.tri(20,17,36,17,26,21,'#9aa4b0');P.rect(40,9,3,3,'#00f0ff')});
 icon('v4_life',12,12,P=>{P.ell(6,5,5,4.5,'#f4f1e8');P.rect(3,8,6,3,'#f4f1e8');P.rect(3,4,2,2,INK);P.rect(7,4,2,2,INK);P.set(5,9,INK);P.set(7,9,INK)});
}
v4Art();
// terrain blocks: per-theme brick + rubble with 3 damage stages, built lazily the first time a theme shows up
function terrSpr(theme,k,stage){const name='t_'+theme+'_'+k+'_'+stage;if(SPR[name])return name;const T=THEMES[theme]||THEMES[1];const P=new PBX(32,36);const R=RNG(hash(name));
 const c1=k=='rubble'?mix(T.brick,'#6a6258',.45):T.brick,c2=k=='rubble'?mix(T.brick2,'#4a443c',.45):T.brick2,hi=T.brickHi;
 const top=mix(mix(c1,k=='rubble'?'#8a8478':'#a08a70',.5),hi,.35),front=mix(mix(c2,'#5a5248',.4),'#000',.2);P.box(0,22,32,14,front,2,{notop:1});for(let x=(k=='brick'?0:4);x<32;x+=k=='brick'?8:11)P.rect(x,24,1,10,mix(front,'#000',.35));P.rect(0,22,32,1,mix(front,'#000',.5));
 P.box(0,0,32,23,top,3);if(k=='brick'){for(let r=0;r<3;r++){const y=1+r*7;for(let x=(r%2)*8-8;x<32;x+=16){const a=Math.max(1,x+1),b=Math.min(31,x+15);if(b<=a)continue;P.rect(a,y,b-a,6,R()<.5?top:mix(top,c2,.35));P.rect(a,y,b-a,1,mix(top,'#ffffff',.25))}P.rect(1,y+6,30,1,mix(c2,'#000',.45))}}
 else{P.rect(1,1,30,21,mix(top,c2,.4));for(let i=0;i<8;i++){const ex=4+R.int(24),ey=4+R.int(15),rr=2.5+R()*3;P.ell(ex,ey,rr,rr*.8,R()<.5?top:mix(top,'#ffffff',.15))}}
 P.rect(1,0,30,1,mix(hi,'#ffffff',.35));
 for(let s=0;s<stage;s++){let x=6+R.int(20),y=3+R.int(8);for(let i=0;i<9+s*4;i++){P.set(x,y,'#000000');P.set(x+1,y,mix(c1,'#000',.6));x+=R.int(3)-1;y+=R.chance(.7)?1:0}for(let i=0;i<4;i++)P.rect(R.int(30),R.int(26),2,2,mix(c2,'#000',.55))}
 P.outline(INK);P.reg(name);return name}
{const _ef=enemyFrame;enemyFrame=function(e){const t=GS.t+((e.x*7+e.y*3)|0);if(e.t=='bomber')return 'e_bomber_'+(e.fuse>0?((t>>2)%2?2:(t>>3)%2):((t>>3)%2));
 if(e.t=='heavy')return 'e_heavy_'+(e.fireN>0&&GS.t%4<2?2:(e.spin>0?0:(t>>4)%2));return _ef(e)}}
