// =====================================================================
// COTY ART — code-drawn 64x64 sprites for Mr. Toasty (hero) and the Coty bosses,
// in each X account's colors. Black + gold house style, magenta/cyan glitch pass.
// =====================================================================
function rgbSplit(g,dx=2){const d=g.getImageData(0,0,64,64),o=g.createImageData(64,64);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4,r=(y*64+Math.min(63,x+dx))*4,b=(y*64+Math.max(0,x-dx))*4;
  o.data[i]=d.data[r];o.data[i+1]=d.data[i+1];o.data[i+2]=d.data[b+2];o.data[i+3]=Math.max(d.data[i+3],d.data[r+3],d.data[b+3])}g.putImageData(o,0,0)}
function cap(g,x,y,w,col,txt,brim='#0a1430'){g.fillStyle=col;g.beginPath();g.ellipse(x,y,w,w*.62,0,Math.PI,0);g.fill();g.fillRect(x-w,y-1,w*2,3);g.fillStyle=brim;g.fillRect(x-w-1,y+1,w*2+10,4);
  if(txt){g.fillStyle='#fff';g.font='bold 7px monospace';g.fillText(txt,x-txt.length*2.1,y-3)}}
function shades(g,y,col='#d8ab59',w=34){g.fillStyle='#111';g.fillRect(32-w/2,y,w,2);g.fillStyle=col;g.beginPath();g.roundRect(32-w/2,y,w/2-2,8,3);g.roundRect(34,y,w/2-2,8,3);g.fill();g.fillStyle='#fff8';g.fillRect(32-w/2+2,y+1,4,2);g.fillRect(36,y+1,4,2)}
function skullFace(g,bone,crack){g.fillStyle=bone;g.beginPath();g.ellipse(32,30,17,16,0,0,7);g.fill();g.fillRect(20,36,24,13);
  g.fillStyle='#111';g.beginPath();g.moveTo(32,36);g.lineTo(29,41);g.lineTo(35,41);g.fill();for(let x=22;x<43;x+=4)g.fillRect(x,45,2,5);g.fillRect(21,44,23,1);
  if(crack){g.strokeStyle=crack;g.lineWidth=1;g.beginPath();g.moveTo(18,24);g.lineTo(26,20);g.lineTo(30,28);g.stroke()}}
// MR. TOASTY — the hero: skull in an ACID cap with gold-tinted shades, butter drip
function mrToasty(g){halo(g,32,8,15);cap(g,32,20,17,'#0a1430','ACID');skullFace(g,'#ecfdff','#00f0ff');shades(g,25,'#e3b303',32);
  g.fillStyle='#e3b303';drips(g,20,44,49,'#e3b303');sparkle(g,54,14,3,'#fff');sparkle(g,9,40,2,'#00f0ff')}
// FAT COTY — big head, navy cap, gold mirrored shades, goatee, hot pink / wine / gold
function fatCoty(g,rage){g.fillStyle=rage?'#7c2945':'#f8387f';g.fillRect(4,52,56,12); // shirt
  g.fillStyle='#f2c8a8';g.beginPath();g.ellipse(32,34,24,22,0,0,7);g.fill(); // big head
  skullFace(g,'#f6e7da',rage?'#7c2945':null);g.fillStyle='#f6e7da';g.beginPath();g.ellipse(32,34,22,20,0,0,7);g.fill();
  cap(g,32,16,20,'#13204a','FAT');shades(g,27,'#d8ab59',38);
  g.fillStyle='#6b4a32';g.fillRect(28,46,8,6);g.fillStyle='#111';g.fillRect(25,42,14,rage?6:2); // goatee + mouth
  if(rage){g.fillStyle='#f8387f';g.fillRect(27,44,10,3)}
  // donut in hand
  g.fillStyle='#f8387f';g.beginPath();g.arc(56,46,7,0,7);g.fill();g.fillStyle='#f6e7da';g.beginPath();g.arc(56,46,2.5,0,7);g.fill();for(let i=0;i<5;i++){g.fillStyle=['#00f0ff','#FFD400','#fff'][i%3];g.fillRect(52+i*2,42+(i%2)*3,1,2)}
  if(rage)glitchRows(g,3)}
// TOASTY COTY — black skull, gold glowing eyes, ACID cap, yellow halo ring
function toastyCoty(g,rage){g.strokeStyle=rage?'#ff0040':'#e3c42a';g.lineWidth=3;g.beginPath();g.arc(32,32,29,0,7);g.stroke();g.strokeStyle='#fff6';g.lineWidth=1;g.beginPath();g.arc(32,32,26,0,7);g.stroke();
  skullFace(g,'#1a1712','#665612');g.fillStyle=rage?'#ff0040':'#ffd21a';g.beginPath();g.ellipse(25,30,4,3.5,0,0,7);g.ellipse(39,30,4,3.5,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(24,29,2,2);g.fillRect(38,29,2,2);
  g.fillStyle='#c8b120';for(let x=22;x<43;x+=4)g.fillRect(x,45,2,5);cap(g,32,18,17,'#05070d','ACID','#05070d');
  if(rage){rgbSplit(g,3);glitchRows(g,4)}}
// TRIGGERED COTY — long dark hair, tux, gold headphones, neon TRIGGERED sign
function triggeredCoty(g,rage){g.fillStyle=rage?'#ff0040':'#ff4fd8';g.font='bold 9px monospace';g.fillText('TRIGGERED',8,8);g.strokeStyle=g.fillStyle;g.strokeRect(5,0,54,10);
  g.fillStyle='#120a10';g.beginPath();g.ellipse(32,34,20,22,0,0,7);g.fill(); // hair
  g.fillStyle='#111';g.fillRect(10,52,44,12);g.fillStyle='#fff';g.fillRect(28,52,8,12);g.fillStyle='#111';g.fillRect(30,54,4,3); // tux + bow
  skullFace(g,'#efe2d6',rage?'#ff0040':'#885c6f');g.fillStyle='#120a10';g.fillRect(14,14,36,8); // bangs
  g.fillStyle='#d8ab59';g.fillRect(12,26,5,12);g.fillRect(47,26,5,12);g.fillRect(14,20,36,3); // gold headphones
  g.fillStyle=rage?'#ff0040':'#111';g.fillRect(23,28,6,4);g.fillRect(35,28,6,4);g.fillStyle='#fff';g.fillRect(24,29,1,1);g.fillRect(36,29,1,1);
  g.fillStyle='#4a2e1e';g.fillRect(27,44,10,3); // mustache
  if(rage){g.fillStyle='#ff0040';g.fillRect(50,14,3,10);g.fillRect(50,26,3,3);glitchRows(g,3)}}
// YELLOW BLANKEY / CYBER_BOY — beanie, yellow headphones, purple+cyan hoodie, yellow censor bar, the blankey
function cyberBoy(g,mode){g.fillStyle='#4b1576';g.beginPath();g.roundRect(10,46,44,18,6);g.fill();g.fillStyle='#00f0ff';g.fillRect(10,50,8,14);g.fillRect(46,50,8,14);
  g.fillStyle='#f2d0b0';g.beginPath();g.ellipse(32,32,16,16,0,0,7);g.fill();
  g.fillStyle='#1d2433';g.beginPath();g.ellipse(32,22,18,13,0,Math.PI,0);g.fill();g.fillRect(14,20,36,6);g.fillStyle='#2e3a52';for(let x=15;x<50;x+=3)g.fillRect(x,20,1,6);
  g.fillStyle='#FFD400';g.fillRect(11,26,6,12);g.fillRect(47,26,6,12);g.fillRect(14,18,36,2);
  g.fillStyle='#FFD400';g.fillRect(16,29,32,6);g.fillStyle='#000';g.font='bold 5px monospace';g.fillText('CENSORED',17,34); // censor bar
  g.fillStyle='#3a2a1a';g.fillRect(26,38,12,2);g.fillStyle='#111';g.fillRect(28,42,8,1);
  // the blankey
  g.fillStyle=mode=='shield'?'#fff7a0':'#FFD400';g.beginPath();g.moveTo(44,40);g.quadraticCurveTo(62,44,58,63);g.lineTo(44,63);g.quadraticCurveTo(50,50,44,40);g.fill();g.fillStyle='#d9a800';g.fillRect(50,52,6,1);g.fillRect(48,57,8,1);
  if(mode=='shield'){g.strokeStyle='#FFD400';g.lineWidth=3;g.beginPath();g.arc(32,34,29,0,7);g.stroke()}
  if(mode=='rage'){tint(g.canvas,'#ff0040',.3);glitchRows(g,4)}}
// INSIDER NO THREAT — gold astronaut skull in a glowing gold triangle, comedy/tragedy masks
function insider(g,mask){g.fillStyle='#030306';g.fillRect(0,0,64,64);g.strokeStyle='#e3b303';g.lineWidth=3;g.beginPath();g.moveTo(32,1);g.lineTo(63,62);g.lineTo(1,62);g.closePath();g.stroke();
  for(let i=0;i<10;i++){g.strokeStyle='#8f723655';g.lineWidth=1;g.beginPath();g.moveTo(32,30);g.lineTo(32+Math.cos(i*.63)*40,30+Math.sin(i*.63)*40);g.stroke()}
  g.fillStyle='#4a3a18';g.beginPath();g.ellipse(32,34,17,17,0,0,7);g.fill(); // helmet
  skullFace(g,'#c99a3a','#855417');g.fillStyle='#030306';g.beginPath();g.ellipse(25,31,4,4,0,0,7);g.ellipse(39,31,4,4,0,0,7);g.fill();g.fillStyle='#e3b303';g.fillRect(24,30,2,2);g.fillRect(38,30,2,2);
  // the mask he's wearing this phase
  if(mask){const com=mask=='comedy';g.fillStyle=com?'#FFD400':'#ff0040';g.beginPath();g.ellipse(52,50,9,10,0,0,7);g.fill();g.fillStyle='#000';g.fillRect(47,46,3,2);g.fillRect(54,46,3,2);
    g.beginPath();com?g.arc(52,53,4,0,Math.PI):g.arc(52,57,4,Math.PI,0);g.fill()}
  g.fillStyle='#e3b303';g.font='bold 4px monospace';g.fillText('TRUST EVERYONE. BE MEAN.',3,61)}
// PROPS + PROJECTILES
function food(g,k){if(k=='burrito'){g.save();g.translate(32,40);g.rotate(-.4);g.fillStyle='#e8d29a';g.beginPath();g.roundRect(-16,-8,32,16,8);g.fill();g.fillStyle='#c8a868';for(let i=-12;i<12;i+=6)g.fillRect(i,-8,2,16);g.fillStyle='#ffffffaa';g.fillRect(-14,-6,10,3);g.restore()}
  else if(k=='pizza'){g.fillStyle='#f0b040';g.beginPath();g.moveTo(16,22);g.lineTo(48,22);g.lineTo(32,54);g.fill();g.fillStyle='#c84020';g.fillRect(16,20,32,4);for(const[x,y]of[[26,28],[36,30],[31,38]]){g.beginPath();g.arc(x,y,3,0,7);g.fill()}}
  else{g.fillStyle='#c84020';g.beginPath();g.roundRect(12,30,40,10,5);g.fill();g.fillStyle='#e8c070';g.fillRect(10,38,44,6);g.fillStyle='#FFD400';for(let x=14;x<50;x+=6)g.fillRect(x,31,3,2)}}
function heart(g){g.fillStyle='#ff4fd8';g.beginPath();g.moveTo(32,48);g.bezierCurveTo(8,32,16,12,32,24);g.bezierCurveTo(48,12,56,32,32,48);g.fill();g.fillStyle='#fff';g.fillRect(24,24,4,3)}
function balloon(g,t){g.fillStyle='#fff';g.beginPath();g.roundRect(4,16,56,24,8);g.fill();g.beginPath();g.moveTo(20,40);g.lineTo(16,50);g.lineTo(28,40);g.fill();g.fillStyle='#ff0040';g.font='bold 9px monospace';g.fillText(t,8,32)}
function colaCan(g){g.fillStyle='#c81020';g.beginPath();g.roundRect(22,16,20,34,4);g.fill();g.fillStyle='#ddd';g.fillRect(22,16,20,4);g.fillRect(22,46,20,4);g.fillStyle='#fff';g.font='bold 6px monospace';g.fillText('COLA',23,36);g.fillStyle='#FFD400';g.fillRect(36,10,2,6);sparkle(g,38,9,3,'#FFD400')}
function candle(g,red){g.fillStyle=red?'#ff0040':'#00ff66';g.fillRect(24,4,16,56);g.fillRect(31,0,2,64);g.fillStyle='#fff3';g.fillRect(26,6,4,52)}
function moonBlade(g){g.fillStyle='#e3c42a';g.beginPath();g.arc(32,32,22,0,7);g.fill();g.fillStyle='#000';g.beginPath();g.arc(42,26,20,0,7);g.fill();g.fillStyle='#ff004088';g.fillRect(8,30,10,3);g.fillStyle='#00f0ff88';g.fillRect(12,40,10,2)}
function netProj(g){g.strokeStyle='#FFD400';g.lineWidth=2;for(let i=0;i<5;i++){g.beginPath();g.moveTo(12+i*10,10);g.lineTo(12+i*10,54);g.stroke();g.beginPath();g.moveTo(10,12+i*10);g.lineTo(54,12+i*10);g.stroke()}}
function lockIcon(g){g.strokeStyle='#FFD400';g.lineWidth=5;g.beginPath();g.arc(32,24,11,Math.PI,0);g.stroke();g.fillStyle='#FFD400';g.fillRect(16,26,32,26);g.fillStyle='#000';g.fillRect(30,34,4,10)}
function goldBar(g,fake){g.fillStyle='#dab66a';g.beginPath();g.moveTo(14,48);g.lineTo(22,32);g.lineTo(50,32);g.lineTo(54,48);g.fill();g.fillStyle='#fff3';g.fillRect(24,34,22,3);if(fake){g.fillStyle='#ff0040';g.fillRect(28,40,3,3);g.fillRect(38,40,3,3)}}
function shardItem(g){g.fillStyle='#e3b303';g.beginPath();g.moveTo(32,10);g.lineTo(52,50);g.lineTo(12,50);g.closePath();g.fill();g.fillStyle='#030306';g.beginPath();g.ellipse(32,36,6,4,0,0,7);g.fill();g.fillStyle='#e3b303';g.fillRect(31,35,2,2);sparkle(g,50,14,3,'#fff')}
function stainlessTruck(g){g.fillStyle='#9aa3a8';g.beginPath();g.moveTo(4,46);g.lineTo(30,22);g.lineTo(60,34);g.lineTo(60,46);g.closePath();g.fill();g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(4,46);g.lineTo(30,22);g.lineTo(34,24);g.lineTo(10,46);g.fill();
  g.fillStyle='#fff';g.fillRect(4,40,20,2);g.fillStyle='#111';g.beginPath();g.arc(16,48,6,0,7);g.arc(50,48,6,0,7);g.fill();g.fillStyle='#FFD400';g.font='bold 7px monospace';g.fillText('850HP',30,58)}
// THEMED WALL TEXTURES (64x64)
const WALL_ART={
 skullwall:g=>{g.fillStyle='#020203';g.fillRect(0,0,64,64);for(let y=0;y<4;y++)for(let x=0;x<4;x++){const c=['#dbaa23','#9e7517','#e3b303','#ecfdff'][(x+y*3)%4];g.fillStyle='#140e0a';g.fillRect(x*16,y*16,16,1);g.fillStyle=c;g.beginPath();g.ellipse(x*16+8,y*16+7,5,5,0,0,7);g.fill();g.fillRect(x*16+5,y*16+9,6,4);g.fillStyle='#000';g.fillRect(x*16+5,y*16+6,2,2);g.fillRect(x*16+9,y*16+6,2,2)}},
 itia:g=>{g.fillStyle='#0b0b10';g.fillRect(0,0,64,64);g.fillStyle='#dbaa23';g.fillRect(8,6,48,40);g.fillStyle='#000';g.fillRect(11,9,42,34);for(let i=0;i<40;i++){g.fillStyle=['#b10ac4','#7dc4c0','#e3b303','#fff'][i%4];g.fillRect(12+((rnd()*38)|0),10+((rnd()*30)|0),4,2)}glitchRows(g,3);g.fillStyle='#e3b303';g.font='bold 8px monospace';g.fillText('#ITIA',16,57)},
 speaker:g=>{g.fillStyle='#120a1e';g.fillRect(0,0,64,64);g.fillStyle='#2a1a3e';g.beginPath();g.roundRect(14,6,36,52,4);g.fill();g.fillStyle='#000';g.beginPath();g.arc(32,22,9,0,7);g.arc(32,44,11,0,7);g.fill();g.fillStyle='#b10ac4';g.beginPath();g.arc(32,44,4,0,7);g.arc(32,22,3,0,7);g.fill();g.fillStyle='#7dc4c0';g.font='bold 5px monospace';g.fillText('SPACE',22,62)},
 acid:g=>{g.fillStyle='#14120a';g.fillRect(0,0,64,64);g.fillStyle='#e3b303';g.fillRect(0,0,64,8);drips(g,0,64,8,'#e3b303');g.fillStyle='#ffffff18';for(let i=0;i<6;i++){g.beginPath();g.arc(rnd()*64,30+rnd()*30,6+rnd()*6,0,7);g.fill()}g.fillStyle='#e3b303';g.font='bold 9px monospace';g.fillText('ACID',18,50)},
 stainless:g=>{for(let y=0;y<64;y++){g.fillStyle=y%3?'#8c959a':'#a8b0b4';g.fillRect(0,y,64,1)}g.fillStyle='#fff';g.fillRect(0,12,64,3);g.fillStyle='#ffffff55';g.fillRect(0,9,64,9);g.strokeStyle='#5c6468';g.strokeRect(2,22,60,38)},
 pinkfood:g=>{g.fillStyle='#f8387f';g.fillRect(0,0,64,64);for(let i=0;i<4;i++){const x=10+(i%2)*32,y=12+((i/2)|0)*30;g.fillStyle='#d8ab59';g.beginPath();g.arc(x+6,y+6,10,0,7);g.fill();g.fillStyle='#7c2945';g.beginPath();g.arc(x+6,y+6,8,0,7);g.fill();g.fillStyle='#f8387f';g.beginPath();g.arc(x+6,y+6,3,0,7);g.fill()}for(let i=0;i<30;i++){g.fillStyle=['#00f0ff','#FFD400','#fff','#768d76'][i%4];g.fillRect(rnd()*64,rnd()*64,1,3)}},
 donut:g=>{g.fillStyle='#7c2945';g.fillRect(0,0,64,64);g.fillStyle='#d8ab59';g.beginPath();g.arc(32,32,26,0,7);g.fill();g.fillStyle='#f8387f';g.beginPath();g.arc(32,32,23,0,7);g.fill();g.fillStyle='#7c2945';g.beginPath();g.arc(32,32,9,0,7);g.fill();for(let i=0;i<26;i++){const a=rnd()*6.28,r=12+rnd()*9;g.fillStyle=['#00f0ff','#FFD400','#fff'][i%3];g.fillRect(32+Math.cos(a)*r,32+Math.sin(a)*r,1,3)}},
 moon:g=>{g.fillStyle='#000002';g.fillRect(0,0,64,64);for(const[c,dx]of[['#ff004088',-3],['#00f0ff88',3],['#c8b120',0]]){g.fillStyle=c;g.beginPath();g.arc(32+dx,30,18,0,7);g.fill()}g.fillStyle='#000002';g.beginPath();g.arc(40,24,16,0,7);g.fill();glitchRows(g,5);for(let i=0;i<12;i++){g.fillStyle='#fff';g.fillRect(rnd()*64,rnd()*64,1,1)}},
 ticker:g=>{g.fillStyle='#1a0a18';g.fillRect(0,0,64,64);for(let i=0;i<8;i++){const up=rnd()<.5,h=8+rnd()*26,y=14+rnd()*(36-h/2);g.fillStyle=up?'#00ff66':'#ff0040';g.fillRect(4+i*7,y,5,h);g.fillRect(6+i*7,y-4,1,h+8)}g.fillStyle='#ff4fd8';g.font='bold 6px monospace';g.fillText('$COTY ▲▼',8,8)},
 neon:g=>{g.fillStyle='#3b1537';g.fillRect(0,0,64,64);g.strokeStyle='#ff4fd8';g.lineWidth=2;g.strokeRect(4,16,56,22);g.fillStyle='#ff4fd8';g.font='bold 8px monospace';g.fillText('TRIGGERED',7,30);g.strokeStyle='#7dc4c0';g.beginPath();g.moveTo(0,50);g.lineTo(64,46);g.stroke()},
 synth:g=>{const gr=g.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#01030a');gr.addColorStop(1,'#4b1576');g.fillStyle=gr;g.fillRect(0,0,64,64);g.fillStyle='#FFD400';g.beginPath();g.arc(42,18,9,0,7);g.fill();g.fillStyle='#01030a';g.beginPath();g.arc(46,15,8,0,7);g.fill();
   g.strokeStyle='#ff00c8';g.lineWidth=1;for(let i=0;i<6;i++){g.beginPath();g.moveTo(0,40+i*4);g.lineTo(64,40+i*4);g.stroke()}for(let i=0;i<9;i++){g.beginPath();g.moveTo(32,40);g.lineTo(i*8-0,64);g.stroke()}},
 goldtruck:g=>{g.fillStyle='#01030a';g.fillRect(0,0,64,64);g.fillStyle='#dab66a';g.beginPath();g.moveTo(2,50);g.lineTo(28,22);g.lineTo(62,34);g.lineTo(62,50);g.fill();g.fillStyle='#b7a877';for(let x=6;x<60;x+=6)g.fillRect(x,30+Math.abs(x-30)/4,2,20);g.fillStyle='#111';g.beginPath();g.arc(14,52,6,0,7);g.arc(50,52,6,0,7);g.fill()},
 pyramid:g=>{g.fillStyle='#030306';g.fillRect(0,0,64,64);g.strokeStyle='#8f7236';g.lineWidth=2;g.beginPath();g.moveTo(32,6);g.lineTo(60,58);g.lineTo(4,58);g.closePath();g.stroke();g.fillStyle='#e3b303';g.beginPath();g.ellipse(32,38,9,5,0,0,7);g.fill();g.fillStyle='#030306';g.beginPath();g.arc(32,38,3,0,7);g.fill()},
 slogan:g=>{g.fillStyle='#030306';g.fillRect(0,0,64,64);g.fillStyle='#e3b303';g.font='bold 8px monospace';g.fillText('TRUST',14,18);g.fillText('EVERYONE.',4,30);g.fillText('BE MEAN.',8,44);glitchRows(g,4);g.fillStyle='#855417';g.fillRect(0,54,64,2)},
 insiderdoor:g=>{g.fillStyle='#030306';g.fillRect(0,0,64,64);shardItem(g);g.strokeStyle='#e3b303';g.lineWidth=2;g.strokeRect(1,1,62,62);g.fillStyle='#e3b303';g.font='bold 7px monospace';g.fillText('INSIDER',8,62)},
};
