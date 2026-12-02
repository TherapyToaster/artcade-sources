// =====================================================================
// v0.4 ART — small Skullz currency, toast armor, dungeon props (crates, butter barrels,
// chests, braziers, CRTs, spikes, vendor cart), new enemies, new weapons. 64x64, code-drawn.
// =====================================================================
// small skull coin: v = 1 (bone white), 5 (gold), 25 (crystal). spark = sparkle frame
function miniSkull(g,cx,cy,r,bone,band,eye){g.fillStyle=bone;g.beginPath();g.ellipse(cx,cy,r,r*.95,0,0,7);g.fill();g.fillRect(cx-r*.62,cy+r*.3,r*1.24,r*.8);
  g.fillStyle=band;g.fillRect(cx-r-1,cy-r*.25,2*r+2,Math.max(2,r*.45));g.fillStyle=eye;g.fillRect(cx-r*.5,cy-r*.15,Math.max(1,r*.32),Math.max(1,r*.3));g.fillRect(cx+r*.2,cy-r*.15,Math.max(1,r*.32),Math.max(1,r*.3));
  g.fillStyle='#111';for(let x=cx-r*.5;x<cx+r*.5;x+=Math.max(2,r*.3))g.fillRect(x|0,(cy+r*.75)|0,1,Math.max(1,r*.35))}
function skullCoin(g,v,spark){const r=v>=25?11:v>=5?9:7,cy=58-r*1.4;
  const[bone,band,eye]=v>=25?['#bff7ff','#ff00c8','#fff']:v>=5?['#ffd84a','#c8862a','#000']:['#ecfdff','#FFD400','#000'];
  g.fillStyle='#0008';g.beginPath();g.ellipse(32,61,r,2,0,0,7);g.fill();miniSkull(g,32,cy,r,bone,band,eye);
  if(v>=25){g.strokeStyle='#00f0ff';g.lineWidth=1;g.beginPath();g.moveTo(24,cy-6);g.lineTo(30,cy-1);g.lineTo(28,cy+5);g.stroke()}
  if(spark){sparkle(g,32+r+2,cy-r,3,'#fff');sparkle(g,32-r-1,cy+2,2,v>=25?'#00f0ff':'#FFD400')}}
// toast armor pickups: tier 1 CRUST, 2 GOLDEN, 3 BURNT-GLITCH
function toastArmor(g,tier){const[crust,mid,trim]=tier==3?['#1a1016','#2c1d26','#ff00c8']:tier==2?['#c8862a','#ffd84a','#fff7a0']:['#7a4410','#e8b860','#f3c56c'];
  g.fillStyle=crust;g.beginPath();g.moveTo(14,30);g.quadraticCurveTo(12,12,32,12);g.quadraticCurveTo(52,12,50,30);g.lineTo(48,58);g.lineTo(16,58);g.closePath();g.fill();
  g.fillStyle=mid;g.beginPath();g.moveTo(19,30);g.quadraticCurveTo(18,17,32,17);g.quadraticCurveTo(46,17,45,30);g.lineTo(43,53);g.lineTo(21,53);g.closePath();g.fill();
  g.fillStyle=trim;g.fillRect(24,30,16,3);g.fillRect(30,24,4,24);
  if(tier==3){g.fillStyle='#00f0ff';g.fillRect(20,40,6,2);g.fillRect(38,26,5,2);glitchRows(g,4)}
  if(tier==2)sparkle(g,48,14,4,'#fff');g.fillStyle='#000';g.font='bold 6px monospace';g.fillText(['','CRUST','GOLD','BURNT'][tier],tier==3?19:21,47)}
function crumbShard(g){g.fillStyle='#c8862a';g.beginPath();g.moveTo(24,58);g.lineTo(28,44);g.lineTo(40,46);g.lineTo(42,58);g.closePath();g.fill();g.fillStyle='#e8b860';g.fillRect(29,49,8,5);sparkle(g,42,42,2,'#fff')}
function rocketBox(g){g.fillStyle='#5a3410';g.fillRect(12,36,40,22);for(let i=0;i<3;i++){g.fillStyle='#e8b860';g.beginPath();g.roundRect(16+i*11,26,9,14,3);g.fill();g.fillStyle='#ff5a00';g.fillRect(17+i*11,27,7,3)}g.fillStyle='#FFD400';g.font='bold 6px monospace';g.fillText('TOAST',18,52)}
// breakables + loot
function crate(g){g.fillStyle='#6b3a14';g.fillRect(10,20,44,40);g.fillStyle='#8a5020';g.fillRect(12,22,40,36);g.strokeStyle='#4a2608';g.lineWidth=3;g.beginPath();g.moveTo(12,22);g.lineTo(52,58);g.moveTo(52,22);g.lineTo(12,58);g.stroke();
  g.fillStyle='#e3b303';g.fillRect(24,34,16,10);g.fillStyle='#000';g.font='bold 7px monospace';g.fillText('TT',26,42);g.fillStyle='#4a2608';g.fillRect(10,20,44,2);g.fillRect(10,58,44,2)}
function barrel(g){g.fillStyle='#c89a10';g.beginPath();g.roundRect(14,16,36,46,6);g.fill();g.fillStyle='#FFD400';g.fillRect(16,20,32,38);g.fillStyle='#8a6a08';g.fillRect(14,26,36,3);g.fillRect(14,50,36,3);
  g.fillStyle='#000';g.font='bold 6px monospace';g.fillText('BUTTER',17,40);g.fillStyle='#ff0040';g.beginPath();g.moveTo(32,42);g.lineTo(28,48);g.lineTo(36,48);g.fill();drips(g,18,46,16,'#fff7a0')}
function chest(g,mode){const gold=mode=='gold',open=mode=='open';g.fillStyle=gold?'#8a6a08':'#4a2608';g.fillRect(10,34,44,26);g.fillStyle=gold?'#e3b303':'#7a4410';g.fillRect(12,36,40,22);
  if(open){g.fillStyle='#000';g.fillRect(12,28,40,8);g.fillStyle=gold?'#ffd84a':'#7a4410';g.fillRect(10,14,44,10)}else{g.fillStyle=gold?'#ffd84a':'#8a5020';g.beginPath();g.roundRect(10,22,44,14,[8,8,0,0]);g.fill()}
  g.fillStyle=gold?'#fff7a0':'#c8862a';g.fillRect(10,34,44,3);g.fillRect(29,32,6,9);g.fillStyle='#000';g.fillRect(31,36,2,3);if(gold){sparkle(g,50,20,3,'#fff');sparkle(g,14,40,2,'#fff')}}
function mimicArt(g){chest(g,'');g.fillStyle='#000';g.fillRect(12,34,40,6);g.fillStyle='#fff';for(let x=13;x<51;x+=5){g.beginPath();g.moveTo(x,34);g.lineTo(x+4,34);g.lineTo(x+2,39);g.fill()}
  g.fillStyle='#ff0040';g.fillRect(19,26,5,4);g.fillRect(40,26,5,4);g.fillStyle='#ff00c8';g.fillRect(28,40,8,10)}
// ambient props
function brazier(g,fr){g.fillStyle='#3a3a40';g.fillRect(28,40,8,20);g.fillRect(20,58,24,4);g.fillStyle='#c8d0d4';g.beginPath();g.roundRect(16,30,32,14,4);g.fill();g.fillStyle='#111';g.fillRect(20,30,8,3);g.fillRect(36,30,8,3);
  const c=fr?['#ff5a00','#FFD400','#fff7a0']:['#ff3000','#ffb000','#fff'];g.fillStyle=c[0];g.beginPath();g.moveTo(18,32);g.quadraticCurveTo(fr?22:26,10,32,fr?6:12);g.quadraticCurveTo(fr?44:38,14,46,32);g.fill();
  g.fillStyle=c[1];g.beginPath();g.moveTo(24,32);g.quadraticCurveTo(fr?30:26,18,32,fr?16:20);g.quadraticCurveTo(fr?36:40,20,40,32);g.fill();g.fillStyle=c[2];g.fillRect(30,24,4,8)}
function crt(g,fr){g.fillStyle='#222';g.beginPath();g.roundRect(10,22,44,34,4);g.fill();g.fillStyle='#000';g.fillRect(14,26,36,24);
  if(fr){const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(14+i*5.15,26,5.15,16)});g.fillStyle='#FFD400';g.font='bold 5px monospace';g.fillText('NO SIGNAL',16,48)}
  else for(let i=0;i<120;i++){g.fillStyle=['#fff','#888','#000','#0ff'][(rnd()*4)|0];g.fillRect(14+((rnd()*36)|0),26+((rnd()*24)|0),2,1)}
  g.fillStyle='#333';g.fillRect(20,56,6,6);g.fillRect(38,56,6,6)}
function bonePile(g){for(let i=0;i<6;i++){g.save();g.translate(18+i*6,56-(i%3)*3);g.rotate(-.6+i*.4);bone(g,-7,0,14,i%2?'#ecfdff':'#cbbcd9');g.restore()}miniSkull(g,32,46,6,'#ecfdff','#FFD400','#000')}
function spikes(g,up){g.fillStyle='#222';g.fillRect(6,58,52,5);if(!up){g.fillStyle='#555';for(let x=8;x<56;x+=8)g.fillRect(x,56,4,2);return}
  for(let x=8;x<56;x+=8){g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(x,58);g.lineTo(x+3,36);g.lineTo(x+6,58);g.fill();g.fillStyle='#ff0040';g.fillRect(x+2,36,2,4)}}
// the vendor: a friendly (un-glitched) toaster at a cart. Generic: "TOASTY'S CART"
function vendorArt(g){g.save();g.translate(14,2);g.scale(.56,.56);toaster(g,false);g.restore();g.fillStyle='#e3b303';g.fillRect(6,40,52,6);g.fillStyle='#5a3410';g.fillRect(8,46,48,12);
  g.fillStyle='#111';g.beginPath();g.arc(16,60,4,0,7);g.arc(48,60,4,0,7);g.fill();g.fillStyle='#000';g.font='bold 6px monospace';g.fillText('SHOP',23,45);sparkle(g,56,8,3,'#FFD400')}
// v0.4 enemies
function burntToast(g){toaster(g,true);tint(g.canvas,'#2a1008',.55);g.fillStyle='#ff5a00';g.fillRect(18,40,10,2);g.fillRect(36,24,2,10);g.fillRect(40,46,8,2);g.fillStyle='#ff3000';g.fillRect(17,31,6,4);g.fillRect(41,31,6,4)}
function antennaSkull(g){skull(g,'bad');g.strokeStyle='#c8d0d4';g.lineWidth=2;g.beginPath();g.moveTo(24,10);g.lineTo(16,0);g.moveTo(40,10);g.lineTo(48,0);g.stroke();g.fillStyle='#00f0ff';g.fillRect(14,0,4,3);g.fillRect(46,0,4,3);g.strokeStyle='#00f0ff';g.lineWidth=1;g.beginPath();g.moveTo(8,4);g.lineTo(12,8);g.lineTo(6,10);g.stroke()}
function butterBomber(g){g.fillStyle='#FFD400';g.beginPath();g.roundRect(14,28,36,30,4);g.fill();g.fillStyle='#fff7a0';g.fillRect(16,30,32,6);g.fillStyle='#e3b303';g.fillRect(14,46,36,3);
  g.fillStyle='#ff0040';g.fillRect(20,38,6,4);g.fillRect(38,38,6,4);g.fillStyle='#111';g.fillRect(24,50,16,3);g.strokeStyle='#888';g.lineWidth=2;g.beginPath();g.moveTo(32,28);g.quadraticCurveTo(36,18,30,12);g.stroke();g.fillStyle='#ff5a00';g.fillRect(28,8,5,5);g.fillStyle='#fff';g.fillRect(29,9,2,2)}
function crumbling(g){skull(g,'bad');tint(g.canvas,'#ff5a00',.45);g.fillStyle='#c8862a';for(let i=0;i<8;i++)g.fillRect(14+((rnd()*36)|0),48+((rnd()*12)|0),3,2)}
// player toast rocket
function toastRocket(g){g.fillStyle='#ff5a00';g.beginPath();g.arc(32,32,16,0,7);g.fill();g.fillStyle='#e8b860';g.beginPath();g.roundRect(20,20,24,24,6);g.fill();g.fillStyle='#7a4410';g.fillRect(22,22,20,3);g.fillStyle='#fff';g.fillRect(28,28,6,6)}
// world weapon sprites (on the floor, gold glow ring)
function wpnIcon(g,id){g.strokeStyle='#FFD400';g.lineWidth=1.5;g.beginPath();g.ellipse(32,58,22,4,0,0,7);g.stroke();g.save();g.translate(32,46);
  const W={rifle:()=>{g.fillStyle='#c8d0d4';g.beginPath();g.roundRect(-14,-12,28,20,4);g.fill();g.fillStyle='#e3b303';g.fillRect(-10,-15,6,3);g.fillRect(4,-15,6,3);g.fillStyle='#111';g.fillRect(14,-4,8,4)},
   shotgun:()=>{g.fillStyle='#222';g.fillRect(-22,-6,36,4);g.fillRect(-22,-1,36,4);g.fillStyle='#6b3a14';g.fillRect(10,-6,14,10);g.fillStyle='#e3b303';g.fillRect(-22,-8,4,2)},
   chain:()=>{g.fillStyle='#333';g.fillRect(-12,-10,22,16);g.fillStyle='#111';for(let k=-8;k<=4;k+=6)g.fillRect(10,k,16,3);g.strokeStyle='#FFD400';g.lineWidth=2;g.beginPath();g.ellipse(26,-2,3,9,0,0,7);g.stroke()},
   rail:()=>{g.fillStyle='#5c6468';g.fillRect(-24,-8,48,10);g.fillStyle='#fff';g.fillRect(-24,-10,48,3);g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('850HP',-14,0)},
   knife:()=>{g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(-20,-2);g.lineTo(8,-6);g.lineTo(10,0);g.lineTo(-20,2);g.fill();g.fillStyle='#FFD400';g.fillRect(-12,-5,10,3);g.fillStyle='#6b3a14';g.fillRect(10,-4,14,6)},
   smg:()=>{g.fillStyle='#1a1a22';g.fillRect(-16,-8,28,10);g.fillRect(-2,2,6,10);g.fillStyle='#ff00c8';g.fillRect(-16,-8,28,2);g.fillStyle='#00f0ff';g.font='bold 6px monospace';g.fillText('404',-12,0);g.fillStyle='#111';g.fillRect(12,-6,10,4)},
   launcher:()=>{g.fillStyle='#c8d0d4';g.beginPath();g.roundRect(-22,-12,36,18,5);g.fill();g.fillStyle='#111';g.fillRect(-18,-14,10,3);g.fillRect(0,-14,10,3);g.fillStyle='#ff5a00';g.fillRect(14,-8,8,10);g.fillStyle='#e8b860';g.fillRect(-16,-18,6,5)},
   zapper:()=>{g.fillStyle='#0b1a22';g.beginPath();g.roundRect(-18,-12,30,18,4);g.fill();g.fillStyle='#00f0ff';g.fillRect(12,-6,10,4);g.strokeStyle='#00f0ff';g.lineWidth=1.5;g.beginPath();g.moveTo(22,-4);g.lineTo(26,-10);g.lineTo(28,-2);g.lineTo(32,-8);g.stroke();g.fillStyle='#FFD400';g.fillRect(-14,-16,8,4)}};
  (W[id]||W.rifle)();g.restore();sparkle(g,52,24,3,'#fff');sparkle(g,12,30,2,'#FFD400')}
// new wall textures for the TOAST FACTORY biome + the cracked secret hint
Object.assign(WALL_ART,{
 bread:g=>{g.fillStyle='#3a200a';g.fillRect(0,0,64,64);for(let y=0;y<4;y++)for(let x=0;x<2;x++){const ox=x*32+(y&1)*16-8,oy=y*16;g.fillStyle='#7a4410';g.beginPath();g.roundRect(ox+1,oy+1,30,14,5);g.fill();g.fillStyle='#e8b860';g.beginPath();g.roundRect(ox+3,oy+3,26,10,4);g.fill();g.fillStyle='#c8862a';g.fillRect(ox+8,oy+6,2,2);g.fillRect(ox+20,oy+9,2,2)}},
 oven:g=>{g.fillStyle='#1a1a1e';g.fillRect(0,0,64,64);g.fillStyle='#2c2c34';g.fillRect(4,4,56,56);for(let y=12;y<58;y+=10){g.fillStyle='#ff3000';g.fillRect(8,y,48,2);g.fillStyle='#ffb000';g.fillRect(8,y,48,1)}g.fillStyle='#c8d0d4';g.fillRect(4,4,56,4);g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('450°',22,10)},
 conveyor:g=>{g.fillStyle='#111';g.fillRect(0,0,64,64);g.fillStyle='#3a3a40';g.fillRect(0,36,64,16);for(let x=0;x<64;x+=8){g.fillStyle='#555';g.fillRect(x,38,4,12)}g.fillStyle='#FFD400';for(let x=0;x<64;x+=16){g.fillRect(x,28,12,8);g.fillStyle='#7a4410';g.fillRect(x+2,30,8,4);g.fillStyle='#FFD400'}g.fillStyle='#ff5a00';g.fillRect(0,54,64,3)},
 server:g=>{g.fillStyle='#05070d';g.fillRect(0,0,64,64);for(let y=4;y<60;y+=8){g.fillStyle='#14182a';g.fillRect(6,y,52,6);for(let x=10;x<54;x+=6){g.fillStyle=rnd()<.6?'#00ff66':rnd()<.5?'#ff0040':'#00f0ff';g.fillRect(x,y+2,2,2)}}g.fillStyle='#ff00c8';g.fillRect(0,0,2,64);g.fillRect(62,0,2,64)},
});
