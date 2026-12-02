// ---------- textures ----------
const SPR={};for(const k in SPRITES)SPR[k]=toTex(draw(SPRITES[k]));
for(const k in BOSS_ART){const[b,c,a]=BOSS_ART[k];SPR[k]=toTex(tint(draw(SPRITES[b]),c,a))}
const MRTOASTY=draw(g=>toaster(g,false));
// elite glow variants, made on demand and cached: two frames (tinted + bright outline) for pulsing
const ELITE_TEX={};
function eliteTex(spr,col){const k=spr+col;if(ELITE_TEX[k])return ELITE_TEX[k];
  const mkf=a=>{const c=draw(SPRITES[spr]);tint(c,col,a);const g=c.getContext('2d'),d=g.getImageData(0,0,64,64),o=g.createImageData(64,64);const A=(x,y)=>x>=0&&y>=0&&x<64&&y<64&&d.data[(y*64+x)*4+3]>127;
    const n=parseInt(col.slice(1),16);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=(y*64+x)*4;if(A(x,y)){o.data.set(d.data.subarray(i,i+4),i)}else if(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)){o.data[i]=n>>16;o.data[i+1]=(n>>8)&255;o.data[i+2]=n&255;o.data[i+3]=255}}
    g.putImageData(o,0,0);return toTex(c)};
  return ELITE_TEX[k]=[mkf(.25),mkf(.5)]}
// walls
const hazard=draw(g=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){g.fillStyle=((x+y)>>3)&1?'#FFD400':'#0a0a0a';g.fillRect(x,y,1,1)}g.fillStyle='#000';g.fillRect(0,20,64,24);g.fillStyle='#FFD400';g.font='bold 11px monospace';g.fillText('CAUTION',7,36)});
const nosig=draw(g=>{const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*9.2,0,9.2,30)});g.fillStyle='#000';g.fillRect(0,30,64,34);g.fillStyle='#FFD400';g.font='bold 9px monospace';g.fillText('NO SIGNAL',4,42);g.font='bold 18px monospace';g.fillText('404',14,60);glitchRows(g,4)});
const exitT=draw(g=>{g.fillStyle='#000';g.fillRect(0,0,64,64);g.save();g.translate(12,2);g.scale(.62,.62);mrToasty(g);g.restore();g.fillStyle='#e3b303';g.font='bold 12px monospace';g.fillText('EXIT',18,60);g.strokeStyle='#e3b303';g.strokeRect(1,1,62,62)});
const cursedT=draw(g=>{g.fillStyle='#1a0008';g.fillRect(0,0,64,64);g.save();g.translate(12,2);g.scale(.62,.62);skull(g,'bad');g.restore();g.fillStyle='#ff0040';g.font='bold 9px monospace';g.fillText('CURSED',16,60);g.strokeStyle='#ff0040';g.lineWidth=2;g.strokeRect(1,1,62,62);glitchRows(g,6)});
const TEX=[];
// tile ids: 1-6 atlas, 7 caution, 8 glitch wall, 9 exit, 10 cursed door, 11+ named WALL_ART textures (themes refer to walls by name)
const TILE={art1:1,art2:2,art3:3,art4:4,art5:5,art6:6,caution:7,glitch:8,exit:9,cursed:10};const WALL_KEYS=Object.keys(WALL_ART);WALL_KEYS.forEach((k,i)=>TILE[k]=11+i);
const atlas=new Image();
// tile ids: 1-7 walls, 8 glitch wall, 9 exit, 10 cursed exit
function loadAtlas(cb){atlas.onload=()=>{const c=mk(384,64),g=c.getContext('2d');g.drawImage(atlas,0,0);for(let i=0;i<6;i++){const t=mk(64,64);t.getContext('2d',{willReadFrequently:true}).drawImage(c,i*64,0,64,64,0,0,64,64);TEX[i]=toTex(t)}TEX[6]=toTex(hazard);TEX[7]=toTex(nosig);TEX[8]=toTex(exitT);TEX[9]=toTex(cursedT);WALL_KEYS.forEach((k,i)=>TEX[10+i]=toTex(draw(WALL_ART[k])));initV05();cb()};atlas.src=window.ATLAS}
// sky + floor per theme
let bg=new Uint32Array(W*H);RES_HOOKS.push(k=>{if(k=='res'){bg=new Uint32Array(W*H);if(typeof theme!='undefined'&&theme)buildBg(theme)}});
function buildBg(th){const[sr,sg,sb]=th.sky,[gr,gg,gb]=th.gnd,[lr,lg,lb]=th.line;for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c;
  if(y<H/2){const f=y/(H/2);c=0xff000000|((sb*f*1.4)|0)<<16|((sg*f)|0)<<8|((sr*f)|0)}else{const f=(y-H/2)/(H/2);c=0xff000000|((gb*f)|0)<<16|((gg*f)|0)<<8|((gr*f)|0);if(y%6==0)c=0xff000000|lb<<16|lg<<8|lr}
  bg[y*W+x]=c}}
// first-person weapon art + skeleton hands
function hand(g,x,y,flip){g.fillStyle='#ecfdff';g.fillRect(x-9,y,18,9);for(let k=0;k<4;k++){g.fillRect(x-9+k*5,y-6,3,7);g.fillStyle='#4a5a66';g.fillRect(x-9+k*5,y-3,3,1);g.fillStyle='#ecfdff'}
 g.fillRect(x+(flip?-13:9),y-2,4,7);g.fillStyle='#00f0ff';g.fillRect(x-9,y+9,18,2);g.fillStyle='#ecfdff';g.fillRect(x-3,y+11,6,12)}
const WEAPON_ART={
 rifle:g=>{g.fillStyle='#c8d0d4';g.beginPath();g.roundRect(-20,-50,40,46,8);g.fill();g.fillStyle='#8c959a';g.fillRect(-20,-30,40,3);g.fillStyle='#111';g.fillRect(-14,-52,10,6);g.fillRect(4,-52,10,6);g.fillStyle='#e3b303';g.fillRect(-12,-56,6,4);g.fillRect(6,-56,6,4);g.fillStyle='#ff5a00';g.fillRect(-12,-50,6,2);g.fillRect(6,-50,6,2);g.fillStyle='#0a1430';g.fillRect(16,-24,8,10);g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('TT',-5,-12);hand(g,-22,-16,true);hand(g,22,-16,false)},
 old_rifle:g=>{g.fillStyle='#111';g.fillRect(-8,-62,16,62);g.fillStyle='#ecfdff';for(let y=-58;y<0;y+=10)g.fillRect(-8,y,16,4);g.fillStyle='#00f0ff';g.fillRect(-4,-68,8,8);hand(g,-16,-22,true)},
 shotgun:g=>{g.fillStyle='#222';g.fillRect(-16,-52,14,52);g.fillRect(2,-52,14,52);g.fillStyle='#000';g.fillRect(-13,-54,8,6);g.fillRect(5,-54,8,6);g.fillStyle='#ecfdff';for(let k=-48;k<-34;k+=4)g.fillRect(-18,k,36,2);g.fillStyle='#6b3a14';g.fillRect(-22,-18,44,18);hand(g,-24,-26,true);hand(g,24,-26,false)},
 chain:g=>{g.fillStyle='#333';g.fillRect(-22,-40,44,40);g.fillStyle='#111';for(let k=-15;k<=15;k+=10)g.fillRect(k-3,-66,6,30);g.strokeStyle='#FFD400';g.lineWidth=3;g.beginPath();g.ellipse(0,-58,22,5,0,0,7);g.stroke();g.fillStyle='#00f0ff';g.fillRect(-22,-22,44,6);hand(g,-28,-18,true);hand(g,28,-18,false)},
 rail:g=>{g.fillStyle='#5c6468';g.fillRect(-26,-46,52,40);for(let y=-46;y<-6;y+=3){g.fillStyle=y%2?'#8c959a':'#a8b0b4';g.fillRect(-26,y,52,1)}g.fillStyle='#fff';g.fillRect(-26,-50,52,6);g.fillStyle='#ffffff66';g.fillRect(-30,-54,60,14);g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('850HP',-14,-20);hand(g,-28,-14,true);hand(g,28,-14,false)},
 // v0.4 weapons
 knife:g=>{g.save();g.translate(14,-8);g.rotate(-.5);g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(-4,-58);g.quadraticCurveTo(6,-50,5,-14);g.lineTo(-5,-14);g.closePath();g.fill();g.fillStyle='#fff';g.fillRect(-3,-50,2,30);
   g.fillStyle='#FFD400';g.fillRect(-4,-40,9,8);drips(g,-4,5,-32,'#FFD400');g.fillStyle='#6b3a14';g.fillRect(-6,-14,12,22);g.fillStyle='#e3b303';g.fillRect(-6,-8,12,2);g.restore();hand(g,16,-12,false)},
 smg:g=>{g.fillStyle='#1a1a22';g.fillRect(-14,-48,28,44);g.fillStyle='#ff00c8';g.fillRect(-14,-48,28,4);g.fillStyle='#00f0ff';g.fillRect(-14,-24,28,3);g.fillStyle='#000';g.fillRect(-5,-54,10,8);
   g.fillStyle='#00f0ff';g.font='bold 7px monospace';g.fillText('404',-9,-32);g.fillStyle='#333';g.fillRect(-6,-6,12,10);hand(g,-18,-18,true);hand(g,18,-18,false)},
 launcher:g=>{g.fillStyle='#c8d0d4';g.beginPath();g.roundRect(-26,-54,52,50,10);g.fill();g.fillStyle='#8c959a';g.fillRect(-26,-30,52,3);g.fillStyle='#111';g.fillRect(-18,-58,14,8);g.fillRect(4,-58,14,8);
   g.fillStyle='#e8b860';g.fillRect(-16,-62,10,6);g.fillRect(6,-62,10,6);g.fillStyle='#ff5a00';g.fillRect(-22,-20,44,4);g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('BURNT',-14,-36);hand(g,-28,-14,true);hand(g,28,-14,false)},
 zapper:g=>{g.fillStyle='#0b1a22';g.beginPath();g.roundRect(-22,-50,44,46,8);g.fill();g.fillStyle='#14324a';g.fillRect(-18,-44,36,30);for(let y=-42;y<-16;y+=6){g.fillStyle='#00f0ff';g.fillRect(-16,y,32,2)}
   g.fillStyle='#c8d0d4';g.fillRect(-6,-60,4,12);g.fillRect(2,-60,4,12);g.fillStyle='#00f0ff';g.fillRect(-7,-64,6,4);g.fillRect(1,-64,6,4);hand(g,-24,-14,true);hand(g,24,-14,false)},
 old_rail:g=>{g.fillStyle='#0b1a22';g.fillRect(-12,-66,24,66);g.fillStyle='#00f0ff';for(let y=-62;y<-6;y+=8)g.fillRect(-12,y,24,3);bone(g,-14,-30,28,'#ecfdff');g.fillStyle='#fff';g.fillRect(-3,-70,6,6);hand(g,-22,-16,true);hand(g,22,-16,false)},
};
const WC=WEAPONS.map(w=>{const c=mk(110,70),g=c.getContext('2d');g.save();g.translate(55,70);(WEAPON_ART[w.id]||WEAPON_ART.rifle)(g);g.restore();return c});
const HERO=draw(mrToasty),GOLD=draw(g=>skull(g,'gold')),KING=draw(g=>skull(g,'king')),BAD=draw(g=>skull(g,'bad'));

const COTY_ART={fat:draw(SPRITES.fat),toasty:draw(SPRITES.toasty),trig:draw(SPRITES.trig),blankey:draw(SPRITES.blankey),nit:draw(SPRITES.nit)};
