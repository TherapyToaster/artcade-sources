// ---- HD item icons (EPX-upscaled + auto-shaded from the 12x12 maps), NPCs (animated), FX sprites (glows, flames, TV static) ----
for(const k in ITEM_ART)hdify('i_'+k,ITEM_ART[k]);
// NPCs (32x40 native = 16x20 logical), 3 frames each
function npcArt(){
 // BRICK THE TOASTMASTER: chrome toaster head with bread slots, glowing eyes, leather apron, hammer (swing frames)
 for(let f=0;f<3;f++){const P=new PBX(36,40);const sw=[0,-5,3][f];
  P.box(11,26,4,10,'#3a2a1a',1);P.box(19,26,4,10,'#3a2a1a',1);P.rect(10,35,6,2,'#1a1410');P.rect(18,35,6,2,'#1a1410');
  P.box(7,18,20,12,'#8a5a2b',3);P.box(10,19,14,11,'#5a3a1c',2);P.rect(12,22,10,1,'#c8862a');
  P.box(3,3,28,15,'#b9c2cc',4);P.rect(5,4,24,2,'#eef4fa');P.rect(10,1,5,4,'#d8a04a');P.rect(19,1,5,4,'#d8a04a');P.rect(10,1,5,1,'#f0c878');P.rect(19,1,5,1,'#f0c878');
  P.rect(9,4,7,1,INK);P.rect(18,4,7,1,INK);P.rect(8,9,6,3,INK);P.rect(20,9,6,3,INK);P.rect(9,10,3,1,'#ffd400');P.rect(21,10,3,1,'#ffd400');
  P.rect(12,14,10,1,'#5c6570');P.rect(30,8,3,3,'#5c6570');
  P.ell(28,22+sw*.3,3,3.4,'#e8b48a');P.line(28,22+sw*.3,32,12+sw,'#6b4a20',2);P.box(29,7+sw,7,5,'#5c6570',1);P.rect(29,7+sw,7,1,'#c9ccd6');P.ell(6,22,3,3.4,'#e8b48a');
  P.outline(INK);P.reg('npc_smith_'+f)}
 // THE STONE PLACE WIZARD: purple robe + starry hat, white beard, staff orb pulse
 for(let f=0;f<3;f++){const P=new PBX(36,40);
  P.box(7,18,20,20,'#7a2cff',4);P.rect(9,36,16,2,'#3b1a70');for(const[x,y]of[[11,24],[20,30],[15,33]])P.set(x,y,'#ffd400');
  P.ell(17,14,7,6,'#f0d8c0');P.rect(13,12,2,2,INK);P.rect(19,12,2,2,INK);P.set(13,12,'#9be7ff');P.set(19,12,'#9be7ff');
  P.ell(17,21+(f==1?1:0),7,7,'#f4f1e8',{clip:(x,y)=>y>=16});P.rect(14,17,6,1,'#c8c2b8');
  P.tri(5,10,29,10,17-(f==2?2:0),-6,'#7a2cff');P.box(4,8,26,4,'#5a1ec0',1);P.set(13,3,'#ffd400');P.set(19,6,'#ffd400');P.set(16,0,'#ffffff');
  P.line(31,10,31,38,'#8a5a2b',2);const r=[3,3.6,4.2][f];P.ell(31,8,r,r,'#00f0ff');P.set(30,7,'#ffffff');P.ell(27,24,3,3.4,'#f0d8c0');
  P.outline(INK);P.reg('npc_wizard_'+f)}
 // THE OFFICE CAT: sitting cat, tail swish, blink
 for(let f=0;f<3;f++){const P=new PBX(36,40);
  const tx=[0,3,-2][f];P.line(24,34,30+tx,28,'#3a3644',3);P.line(30+tx,28,31+tx,20,'#3a3644',3);
  P.ell(16,30,9,8,'#3a3644');P.ell(16,32,5,5,'#55506a');P.ell(16,18,8,7,'#3a3644');P.tri(8,16,11,6,14,13,'#3a3644');P.tri(18,13,21,6,24,16,'#3a3644');P.set(11,10,'#f8387f');P.set(21,10,'#f8387f');
  if(f==2){P.rect(11,17,4,1,INK);P.rect(18,17,4,1,INK)}else{P.rect(11,16,4,3,'#ffd400');P.rect(18,16,4,3,'#ffd400');P.rect(13,16,1,3,INK);P.rect(20,16,1,3,INK)}
  P.set(16,20,'#f8387f');P.rect(15,21,3,1,INK);P.line(5,19,10,20,'#9a94a8');P.line(5,22,10,21,'#9a94a8');P.line(22,20,27,19,'#9a94a8');P.line(22,21,27,22,'#9a94a8');
  P.rect(10,37,4,2,'#55506a');P.rect(18,37,4,2,'#55506a');P.outline(INK);P.reg('npc_cat_'+f)}
 for(const n of['smith','wizard','cat'])SPR['npc_'+n]=SPR['npc_'+n+'_0']}
npcArt();
// radial glow sprites (soft; used with 'lighter' for coloured light + as light-hole stamps)
const GLOWS={};
function glow(col){if(GLOWS[col])return GLOWS[col];const c=mkc(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);const[r,gg,b]=hex2rgb(col);
 gr.addColorStop(0,`rgba(${r},${gg},${b},1)`);gr.addColorStop(.35,`rgba(${r},${gg},${b},.45)`);gr.addColorStop(1,`rgba(${r},${gg},${b},0)`);g.fillStyle=gr;g.fillRect(0,0,64,64);return GLOWS[col]=c}
// candle flame frames (native 6x10)
for(let f=0;f<3;f++){const P=new PBX(6,10);const h=[7,8,6][f],sx=[0,1,-1][f];P.ell(3+sx*.5,9-h/2,2.2,h/2,['#ff6a00','#ff9a00','#ffd400','#fff7c0']);P.rect(3,8,1,2,'#2a1a10');P.reg('flame_'+f)}
// CRT static frames (native 18x14)
const STATIC=[];{const R=RNG(99);for(let f=0;f<4;f++){const P=new PBX(18,14);for(let y=0;y<14;y++)for(let x=0;x<18;x++){const v=R();P.set(x,y,v<.4?'#1a1a22':v<.7?'#6a7080':v<.92?'#c8d0dc':'#ffffff')}
 if(f==3){P.rect(0,5,18,4,'#0b0a0f');P.text('NO',2,6,'#00f0ff')}if(f==1)P.rect(0,R.int(10),18,2,'#ff2bd6');STATIC.push(P.canvas())}}
// muzzle star + hit spark (native)
{const P=new PBX(14,14);P.rect(6,0,2,14,'#fff7c0');P.rect(0,6,14,2,'#fff7c0');P.rect(5,5,4,4,'#ffffff');P.set(3,3,'#ffd400');P.set(10,10,'#ffd400');P.set(10,3,'#ffd400');P.set(3,10,'#ffd400');P.reg('muzzle')}
{const P=new PBX(10,10);P.rect(4,0,2,10,'#ffffff');P.rect(0,4,10,2,'#ffffff');P.reg('sparkle')}
