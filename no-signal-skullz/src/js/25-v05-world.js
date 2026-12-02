// ---------- v0.5 WORLD LOOK: per-floor textured floors + ceilings, parallax skyboxes, procedural wall mixing, animated tiles ----------
// FLOOR_ART / CEIL_ART: 64x64 painters fn(g,k) with optional frames n + ms. Precomputed into fog-level lookup tables per floor.
const FLV=24,SW=1024,SKYK0=0;let SH=H/2;let SKYK=SW*(Math.atan(PL)/Math.PI)/W; // fog levels · sky width (one full turn) · sky px per screen px (66.8° FOV)
const FLOOR_ART={
 carpet:{fn:g=>{ss(201);W5fill(g,'#4a3610');W5speck(g,['#54400f','#3e2c0c','#5c4618'],500);for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){g.fillStyle='#6a5020';g.beginPath();g.moveTo(x+8,y+2);g.lineTo(x+14,y+8);g.lineTo(x+8,y+14);g.lineTo(x+2,y+8);g.fill();g.fillStyle='#b88a1a';g.fillRect(x+7,y+7,2,2)}}},
 checker:{fn:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)&1?'#1c1a18':'#d0c4a8';g.fillRect(x*16,y*16,16,16)}ss(202);g.fillStyle='#0002';for(let k=0;k<8;k++)g.fillRect((sr()*60)|0,(sr()*60)|0,4+sr()*8,1);g.fillStyle='#e3b30355';g.fillRect(0,0,64,1);g.fillRect(0,0,1,64)}},
 parquet:{fn:g=>{ss(203);for(let by=0;by<4;by++)for(let bx=0;bx<4;bx++){const hz=(bx+by)&1;for(let p=0;p<4;p++){g.fillStyle=['#3a2014','#4a2a18','#2e1a10','#42261a'][(sr()*4)|0];if(hz)g.fillRect(bx*16,by*16+p*4,16,3);else g.fillRect(bx*16+p*4,by*16,3,16)}}g.fillStyle='#b10ac422';g.fillRect(0,20,64,6);g.fillStyle='#ffffff14';g.fillRect(10,0,3,64)}},
 mosaic:{fn:g=>{ss(204);W5tiles(g,'#060608',['#2a1a08','#3a0a40','#103030','#4a3a08','#14141c','#14141c'],4);g.fillStyle='#dbaa23';g.fillRect(0,0,64,1);g.fillRect(0,0,1,64)}},
 tealrug:{fn:g=>{W5fill(g,'#1e4444');g.strokeStyle='#7dc4c0';g.lineWidth=2;g.beginPath();g.arc(32,32,24,0,7);g.stroke();g.strokeStyle='#2e6464';g.lineWidth=5;g.beginPath();g.arc(32,32,15,0,7);g.stroke();g.fillStyle='#6a4a8a';g.beginPath();g.arc(32,32,6,0,7);g.fill();ss(205);W5speck(g,['#245050','#183a3a'],400)}},
 woodplank:{fn:g=>{ss(206);for(let y=0;y<64;y+=8){const o=(sr()*64)|0;for(let x=-64;x<64;x+=64){const b=100+sr()*30;g.fillStyle='rgb('+(b|0)+','+(b*.64|0)+','+(b*.4|0)+')';g.fillRect(x+o,y,64,8)}g.fillStyle='#0004';g.fillRect(0,y+7,64,1);g.fillRect(o,y,1,8);g.fillStyle='#ffffff10';for(let x=0;x<64;x+=5+((sr()*7)|0))g.fillRect(x,y+2+((sr()*4)|0),4,1)}}},
 grate:{n:2,ms:500,fn:(g,k)=>{W5fill(g,k?'#ff6a10':'#c04008');for(let y=0;y<64;y+=8)for(let x=0;x<64;x+=8){g.fillStyle='#1c1c20';g.fillRect(x,y,8,2);g.fillRect(x,y,2,8)}g.fillStyle='#0008';for(let y=0;y<64;y+=8)g.fillRect(0,y+2,64,1);g.fillStyle='#2c2c34';g.fillRect(0,0,64,2);g.fillRect(0,0,2,64)}},
 hazplate:{fn:g=>{W5fill(g,'#55555c');for(let y=0;y<64;y+=8)for(let x=0;x<64;x+=8){g.fillStyle='#6e6e78';const o=(y/8)&1?4:0;g.fillRect(x+o+1,y+2,4,1);g.fillRect(x+o+2,y+3,4,1)}for(let x=-16;x<64;x+=8){g.fillStyle='#FFD400';g.beginPath();g.moveTo(x,0);g.lineTo(x+4,0);g.lineTo(x+10,6);g.lineTo(x+6,6);g.fill()}g.fillStyle='#111';g.fillRect(0,6,64,1)}},
 asphalt:{n:4,ms:180,fn:(g,k)=>{ss(207);W5fill(g,'#1a1a18');W5speck(g,['#242420','#121210','#2c2c26'],600);g.fillStyle='#2a4a00';g.beginPath();g.ellipse(36,38,18,10,.3,0,7);g.fill();g.fillStyle='#4a7a00';g.beginPath();g.ellipse(36,38,14,7,.3,0,7);g.fill();
   g.fillStyle='#b8ff40';for(let i=0;i<4;i++){const a=(i+k*.25)*1.57;g.fillRect(36+Math.cos(a)*9|0,38+Math.sin(a)*4|0,3,1)}g.fillStyle='#e3b30366';g.fillRect(0,12,64,2)}},
 rooftop:{fn:g=>{ss(208);W5fill(g,'#3a3634');W5speck(g,['#4a4642','#2a2624','#56504a'],700,2);g.fillStyle='#141210';g.fillRect(0,31,64,2);g.fillRect(31,0,2,64);g.fillStyle='#ff00c830';g.beginPath();g.ellipse(18,46,10,5,0,0,7);g.fill();g.fillStyle='#00f0ff30';g.fillRect(14,45,8,1)}},
 pinkcheck:{fn:g=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){g.fillStyle=(x+y)&1?'#f8387f':'#fff0f4';g.fillRect(x*16,y*16,16,16)}g.fillStyle='#d8ab59';g.beginPath();g.arc(8,8,3,0,7);g.fill();g.fillStyle='#7c2945';g.fillRect(40,40,2,2)}},
 moonrock:{fn:g=>{ss(209);W5fill(g,'#3a3a44');W5speck(g,['#44444e','#30303a','#4e4e58'],700,2);for(let i=0;i<4;i++){const x=sr()*64,y=sr()*64,r=3+sr()*6;g.fillStyle='#24242c';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.fillStyle='#5a5a66';g.beginPath();g.arc(x+1,y+1,r*.7,0,7);g.fill()}}},
 neongrid:{n:4,ms:160,seq:[0,1,2,3,2,1],fn:(g,k)=>{W5fill(g,'#0e040e');const a=.35+k*.2;g.fillStyle='rgba(255,79,216,'+a+')';g.fillRect(0,0,64,2);g.fillRect(0,0,2,64);g.fillStyle='rgba(255,79,216,'+(a*.3)+')';g.fillRect(31,0,1,64);g.fillRect(0,31,64,1);g.fillStyle='#ff4fd8';g.fillRect(0,0,2,2)}},
 synthgrid:{n:4,ms:180,seq:[0,1,2,3,2,1],fn:(g,k)=>{W5fill(g,'#14062a');const gr=g.createLinearGradient(0,0,64,64);gr.addColorStop(0,'#1a0838');gr.addColorStop(1,'#0e0420');g.fillStyle=gr;g.fillRect(0,0,64,64);g.fillStyle=['#a0108a','#d020b0','#ff20c8','#ff70e0'][k];g.fillRect(0,0,64,2);g.fillRect(0,0,2,64);g.fillStyle='#00f0ff55';g.fillRect(0,32,64,1)}},
 goldtile:{fn:g=>{ss(210);W5tiles(g,'#2a1e08',['#8f7236','#7a6028','#9a7c3c'],32);g.strokeStyle='#e3b30388';g.lineWidth=1;g.beginPath();g.moveTo(16,6);g.lineTo(26,24);g.lineTo(6,24);g.closePath();g.stroke();g.beginPath();g.ellipse(48,48,6,3,0,0,7);g.stroke();g.fillStyle='#e3b303';g.fillRect(47,47,2,2)}},
 voidglitch:{n:4,ms:90,fn:(g,k)=>{W5fill(g,'#050505');ss(220+k);for(let i=0;i<70;i++){g.fillStyle=['#ff00c8','#00f0ff','#FFD400','#fff','#00ff66'][(sr()*5)|0];g.fillRect((sr()*64)|0,(sr()*64)|0,1+((sr()*6)|0),1)}g.fillStyle='#ff00c855';g.fillRect(0,0,64,1);g.fillRect(0,0,1,64);if(k==2){g.fillStyle='#ffffff18';g.fillRect(0,20,64,10)}}},
};
const CEIL_ART={
 dropceil:{fn:g=>{ss(301);W5fill(g,'#bcb49c');W5speck(g,['#aaa28a','#c8c0a8','#9a9280'],500);g.fillStyle='#8a8270';g.fillRect(0,0,64,2);g.fillRect(0,0,2,64);g.fillRect(31,0,2,64);g.fillRect(0,31,64,2);g.fillStyle='#fffbe0';g.fillRect(36,6,24,20);g.fillStyle='#e8e0c0';for(let x=38;x<60;x+=4)g.fillRect(x,6,1,20)}},
 dropceil2:{fn:g=>{CEIL_ART.dropceil.fn(g);g.fillStyle='#3a3a3a';g.fillRect(6,38,20,20);g.fillStyle='#8a8a8a';for(let y=40;y<58;y+=3)g.fillRect(8,y,16,1)}},
 spotceil:{fn:g=>{W5fill(g,'#0a0a10');g.fillStyle='#2a2a34';g.fillRect(0,30,64,4);g.fillStyle='#dbaa23';for(const x of[10,42]){g.fillRect(x,28,8,8);g.fillStyle='#fff7d0';g.fillRect(x+2,30,4,4);g.fillStyle='#dbaa23'}g.fillStyle='#14141c';g.fillRect(30,0,4,64)}},
 beams:{fn:g=>{ss(302);W5fill(g,'#2a1c12');W5speck(g,['#32221a','#22160e'],300);g.fillStyle='#5a3a1e';g.fillRect(0,24,64,14);g.fillStyle='#6a4626';g.fillRect(0,24,64,3);g.fillStyle='#0006';g.fillRect(0,38,64,2);g.fillStyle='#fff3c0';g.beginPath();g.arc(32,52,3,0,7);g.fill()}},
 pipes:{fn:g=>{W5fill(g,'#101014');for(const[y,c]of[[8,'#5a5a64'],[28,'#b87333'],[48,'#5a5a64']]){g.fillStyle=c;g.fillRect(0,y,64,8);g.fillStyle='#ffffff30';g.fillRect(0,y+1,64,2);g.fillStyle='#0006';g.fillRect(0,y+7,64,1)}g.fillStyle='#ff2000';g.fillRect(30,40,4,4)}},
 corrugated:{fn:g=>{for(let x=0;x<64;x+=4){g.fillStyle=(x/4)&1?'#3a3a40':'#4c4c54';g.fillRect(x,0,4,64)}ss(303);g.fillStyle='#7a3a1088';for(let k=0;k<8;k++)g.fillRect((sr()*64)|0,(sr()*64)|0,3,6);g.fillStyle='#000';g.fillRect(0,0,64,1)}},
};
// ----- SKYBOXES: built per floor into a 1024x100 base layer + a cloud layer (alpha 255 opaque, 128 half), scrolled with yaw -----
const SKIES={
 sunset:{n:'GLITCHY SUNSET',g:['#1a0630','#7a1a6a','#ff6a3a','#ffd06a'],sun:{t:'sun',x:300,y:42,r:26},line:'city',lc:'#1a0820',win:1,clouds:{c:'#ff7ab0',n:10,y:[8,30],sp:.006},fx:{glitch:.6}},
 stars:{n:'GALLERY STARFIELD',g:['#000006','#06061a','#140a2a','#2a0a3a'],stars:260,neb:1,fx:{shoot:1}},
 dreamy:{n:'DAYDREAM CLOUDS',g:['#2a4a7a','#6a8ac0','#c8b0e0','#f0d8e8'],clouds:{c:'#ffffff',n:24,y:[8,80],sp:.01},aurora:'#7dc4c0',stars:30},
 smog:{n:'FACTORY SMOG',g:['#1a0a04','#4a1a08','#a04010','#ff7a20'],sun:{t:'toastmoon',x:700,y:26,r:18},line:'chimney',lc:'#0e0604',clouds:{c:'#2a1408',n:18,y:[6,60],sp:.012},fx:{embers:1}},
 toastmoon:{n:'TOASTER MOON',g:['#020412','#0a1030','#1a1a4a','#3a2a5a'],sun:{t:'toastmoon',x:420,y:30,r:24},stars:180,line:'factory',lc:'#06040e',clouds:{c:'#3a3a6a',n:10,y:[30,70],sp:.008},fx:{embers:.5}},
 storm:{n:'STATIC STORM',g:['#050806','#101a10','#1a2a14','#2a3a1a'],clouds:{c:'#34442c',n:34,y:[0,66],sp:.03},line:'city',lc:'#050805',fx:{rain:0xff00ff9a,lightning:1,static:1}},
 city:{n:'NEON NIGHT CITY',g:['#02020a','#0a0420','#2a0a3a','#5a1050'],stars:80,line:'city',lc:'#06030c',win:1,clouds:{c:'#2a1040',n:12,y:[20,60],sp:.01},fx:{glitch:.2}},
 donutsky:{n:'DONUT SUNSET',g:['#3a0820','#a0205a','#ff6aa0','#ffd0a0'],sun:{t:'donut',x:512,y:36,r:26},clouds:{c:'#ffb0d0',n:16,y:[10,66],sp:.008},line:'stalls',lc:'#3a0a24'},
 eclipse:{n:'THE ECLIPSE',g:['#000004','#05050e','#14101e','#2a1a10'],sun:{t:'eclipse',x:512,y:40,r:30},stars:300,line:'crater',lc:'#0a0806',fx:{glitch:.3,shoot:1}},
 staticstorm:{n:'NEON STATIC STORM',g:['#1a0018','#3a0a38','#6a1060','#ff4fd8'],clouds:{c:'#5a1050',n:28,y:[0,60],sp:.04},line:'city',lc:'#12000e',fx:{lightning:2,static:1,glitch:.6}},
 synthsun:{n:'SYNTHWAVE SUNSET',g:['#01030a','#1a0640','#7a1a8a','#ff6a3a'],sun:{t:'synthsun',x:512,y:64,r:42},line:'mountains',lc:'#2a0a4a',stars:120},
 goldstars:{n:'GOLDEN NIGHT',g:['#000000','#0a0804','#1a1408','#3a2a10'],stars:240,starc:'#e3b303',line:'pyramids',lc:'#120c04',sun:{t:'moon',x:300,y:28,r:12},fx:{shoot:1}},
 void:{n:'THE NULL VOID',void:1,fx:{glitch:1.4,static:3}},
};
function skyCanvas(){const c=mk(SW,SH),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]}
const wrapX=fn=>{for(const d of[-SW,0,SW])fn(d)};
function skyLine(g,t,col,win){ss(400+t.length);g.fillStyle=col;
 if(t=='city'){let x=0;while(x<SW){const w=18+sr()*44,h=12+sr()*40,xx=x;wrapX(d=>{g.fillStyle=col;g.fillRect(xx+d,SH-h,w,h);if(sr()<.3)g.fillRect(xx+d+w/2,SH-h-8,1,8)});if(win){for(let wy=SH-h+4;wy<SH-3;wy+=5)for(let wx=x+3;wx<x+w-3;wx+=5)if(sr()<.3){g.fillStyle=['#FFD400','#00f0ff','#ff4fd8','#fff7a0'][(sr()*4)|0];g.fillRect(wx,wy,2,2);if(wx<12)g.fillRect(wx+SW,wy,2,2)}}x+=w+sr()*6}}
 else if(t=='chimney'||t=='factory'){let x=0;while(x<SW){const w=40+sr()*60,h=10+sr()*16,xx=x;wrapX(d=>{g.fillStyle=col;g.fillRect(xx+d,SH-h,w,h);for(let s=0;s<w;s+=12){g.beginPath();g.moveTo(xx+d+s,SH-h);g.lineTo(xx+d+s+12,SH-h-7);g.lineTo(xx+d+s+12,SH-h);g.fill()}});
   if(sr()<.6){const cx=x+w*sr(),ch=22+sr()*34;wrapX(d=>{g.fillStyle=col;g.fillRect(cx+d,SH-h-ch,6,ch+1);g.fillStyle='#ff5a0066';g.fillRect(cx+d,SH-h-ch,6,2)})}if(t=='factory'&&sr()<.4){const tx=x+10;wrapX(d=>{g.fillStyle=col;g.beginPath();g.roundRect(tx+d,SH-h-16,26,18,5);g.fill();g.fillRect(tx+d+5,SH-h-20,5,5);g.fillRect(tx+d+16,SH-h-20,5,5)})}x+=w}}
 else if(t=='stalls'){for(let x=0;x<SW;x+=64){const h=14+sr()*8;wrapX(d=>{g.fillStyle=col;g.fillRect(x+d+4,SH-h,56,h);for(let s=0;s<56;s+=8){g.fillStyle=(s/8)&1?'#fff0f4':'#f8387f';g.fillRect(x+d+4+s,SH-h-6,8,6)}})}}
 else if(t=='crater'){g.beginPath();g.moveTo(0,SH);for(let x=0;x<=SW;x+=8){g.lineTo(x,SH-6-Math.abs(Math.sin(x*.013))*10-sr()*5)}g.lineTo(SW,SH);g.fill()}
 else if(t=='mountains'){for(let x=0;x<SW;x+=90){const h=20+sr()*26,w=70+sr()*50;wrapX(d=>{g.fillStyle=col;g.beginPath();g.moveTo(x+d-w/2,SH);g.lineTo(x+d,SH-h);g.lineTo(x+d+w/2,SH);g.fill();g.strokeStyle='#ff00c8';g.lineWidth=1;g.beginPath();g.moveTo(x+d-w/2,SH);g.lineTo(x+d,SH-h);g.lineTo(x+d+w/2,SH);g.stroke()})}}
 else if(t=='pyramids'){for(let x=60;x<SW;x+=230){const h=26+sr()*24;wrapX(d=>{g.fillStyle=col;g.beginPath();g.moveTo(x+d-h*1.3,SH);g.lineTo(x+d,SH-h);g.lineTo(x+d+h*1.3,SH);g.fill();g.strokeStyle='#8f7236';g.beginPath();g.moveTo(x+d-h*1.3,SH);g.lineTo(x+d,SH-h);g.lineTo(x+d+h*1.3,SH);g.stroke();g.fillStyle='#e3b303';g.fillRect(x+d-1,SH-h-1,3,3)})}}}
function skySun(g,s){const{x,y,r}=s;wrapX(d=>{const X=x+d;
 if(s.t=='sun'||s.t=='synthsun'){const gr=g.createLinearGradient(0,y-r,0,y+r);gr.addColorStop(0,'#fff27a');gr.addColorStop(.5,'#ffb020');gr.addColorStop(1,'#ff2aa0');g.fillStyle=gr;g.beginPath();g.arc(X,y,r,0,7);g.fill();g.fillStyle=s.t=='synthsun'?'#3a0a50':'#a0306a';for(let i=0;i<6;i++)g.fillRect(X-r,y+i*5,r*2,1+i*.6);
   const h=g.createRadialGradient(X,y,r,X,y,r*2.2);h.addColorStop(0,'rgba(255,180,80,.35)');h.addColorStop(1,'rgba(255,180,80,0)');g.fillStyle=h;g.fillRect(X-r*2.2,y-r*2.2,r*4.4,r*4.4)}
 else if(s.t=='toastmoon'){const h=g.createRadialGradient(X,y,r*.6,X,y,r*2);h.addColorStop(0,'rgba(255,212,120,.4)');h.addColorStop(1,'rgba(255,212,120,0)');g.fillStyle=h;g.fillRect(X-r*2,y-r*2,r*4,r*4);W5toast(g,X,y,r*.9,'#b06a20','#f6d48a');g.fillStyle='#FFD400';g.fillRect(X-r*.25,y-r*.05,r*.5,r*.3);g.fillStyle='#d8a050';g.beginPath();g.arc(X-r*.35,y+r*.4,r*.1,0,7);g.arc(X+r*.3,y+r*.2,r*.08,0,7);g.fill();
   g.strokeStyle='#FFD400';g.lineWidth=1.5;g.beginPath();g.ellipse(X,y-r*1.2,r*.7,r*.16,0,0,7);g.stroke()}
 else if(s.t=='donut'){g.fillStyle='#d8ab59';g.beginPath();g.arc(X,y,r,0,7);g.fill();g.fillStyle='#f8387f';g.beginPath();g.arc(X,y,r*.88,0,7);g.fill();ss(9);for(let i=0;i<26;i++){const a=sr()*6.28,d=r*(.45+sr()*.4);g.fillStyle=['#fff','#FFD400','#00f0ff','#00ff66'][i&3];g.fillRect(X+Math.cos(a)*d,y+Math.sin(a)*d,3,1)}g.fillStyle='#ff6aa0';g.beginPath();g.arc(X,y,r*.3,0,7);g.fill()}
 else if(s.t=='eclipse'){const h=g.createRadialGradient(X,y,r*.9,X,y,r*2.4);h.addColorStop(0,'rgba(255,212,0,.9)');h.addColorStop(.3,'rgba(255,120,0,.35)');h.addColorStop(1,'rgba(255,0,64,0)');g.fillStyle=h;g.beginPath();g.arc(X,y,r*2.4,0,7);g.fill();for(const[c,dx]of[['#ff004088',-3],['#00f0ff88',3]]){g.fillStyle=c;g.beginPath();g.arc(X+dx,y,r,0,7);g.fill()}g.fillStyle='#000';g.beginPath();g.arc(X,y,r,0,7);g.fill()}
 else{g.fillStyle='#e3b303';g.beginPath();g.arc(X,y,r,0,7);g.fill();g.fillStyle='#0a0804';g.beginPath();g.arc(X+r*.4,y-r*.2,r*.9,0,7);g.fill()}})}
const SKYC={};
function buildSky(id){if(SKYC[id])return SKYC[id];const S=SKIES[id],[c,g]=skyCanvas(),stars=[];let frames=null;
 if(S.void){frames=[];const cols=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];for(let f=0;f<4;f++){g.fillStyle='#000';g.fillRect(0,0,SW,SH);for(let i=0;i<SW/32;i++){g.fillStyle=cols[(i+f)%7];g.globalAlpha=.55+.15*Math.sin(i+f);g.fillRect(i*32,0,32,SH*.62)}g.globalAlpha=1;g.fillStyle='#000';g.fillRect(0,SH*.62,SW,SH);for(let i=0;i<SW/32;i++){g.fillStyle=['#00f','#111','#f0f','#111','#0ff','#111','#ddd'][(i+f)%7];g.fillRect(i*32,SH*.62,32,8)}
   const gr=g.createLinearGradient(0,SH*.7,0,SH);gr.addColorStop(0,'#000');gr.addColorStop(1,'#2a002a');g.fillStyle=gr;g.fillRect(0,SH*.7,SW,SH);g.fillStyle='rgba(0,0,0,.55)';g.font='bold 40px monospace';for(let x=0;x<SW;x+=256){g.fillText('404',x+60+f*4,52)}ss(500+f);glitchRows(g,0);
   for(let i=0;i<12;i++){const y=(sr()*SH)|0,h=1+((sr()*4)|0),dx=((sr()-.5)*80)|0;const d=g.getImageData(0,y,SW,h);g.putImageData(d,dx,y)}frames.push(new Uint32Array(g.getImageData(0,0,SW,SH).data.buffer.slice(0)))}}
 else{const gr=g.createLinearGradient(0,0,0,SH);S.g.forEach((col,i)=>gr.addColorStop(i/(S.g.length-1),col));g.fillStyle=gr;g.fillRect(0,0,SW,SH);ss(id.length*31);
  if(S.neb)for(let i=0;i<7;i++){const x=sr()*SW,y=sr()*SH*.7,r=30+sr()*60,col=['177,10,196','125,196,192','227,179,3'][i%3];wrapX(d=>{const h=g.createRadialGradient(x+d,y,1,x+d,y,r);h.addColorStop(0,'rgba('+col+',.28)');h.addColorStop(1,'rgba('+col+',0)');g.fillStyle=h;g.fillRect(x+d-r,y-r,r*2,r*2)})}
  for(let i=0;i<(S.stars||0);i++){const x=(sr()*SW)|0,y=(sr()*SH*.8)|0;stars.push([x,y,sr()*6.28,sr()<.15]);g.fillStyle=S.starc?S.starc+'88':'#ffffff55';g.fillRect(x,y,1,1)}
  if(S.sun)skySun(g,S.sun);if(S.line)skyLine(g,S.line,S.lc,S.win)}
 const base=frames?frames[0]:new Uint32Array(g.getImageData(0,0,SW,SH).data.buffer.slice(0));for(let i=0;i<base.length;i++)base[i]|=0xff000000;if(frames)for(const fr of frames)for(let i=0;i<fr.length;i++)fr[i]|=0xff000000;
 // cloud layer
 const[c2,g2]=skyCanvas();ss(id.length*57+3);if(S.clouds){const C=S.clouds;for(let i=0;i<C.n;i++){const x=sr()*SW,y=C.y[0]+sr()*(C.y[1]-C.y[0]),w=30+sr()*70,h=4+sr()*8;wrapX(d=>{g2.fillStyle=C.c;g2.globalAlpha=.45;g2.beginPath();g2.ellipse(x+d,y,w,h*1.5,0,0,7);g2.fill();g2.globalAlpha=1;for(let k=0;k<4;k++){g2.beginPath();g2.ellipse(x+d+(k-1.5)*w*.35,y-(k&1)*h*.5,w*.32,h*.9,0,0,7);g2.fill()}})}}
 if(S.aurora){g2.fillStyle=S.aurora;g2.globalAlpha=.45;for(let b=0;b<3;b++){g2.beginPath();for(let x=0;x<=SW;x+=8)g2.lineTo(x,10+b*7+Math.sin(x*.012+b)*6);for(let x=SW;x>=0;x-=8)g2.lineTo(x,16+b*7+Math.sin(x*.012+b)*6+Math.sin(x*.05)*2);g2.fill()}g2.globalAlpha=1}
 const cd=g2.getImageData(0,0,SW,SH).data,cloud=new Uint32Array(SW*SH);let anyC=0;for(let i=0;i<SW*SH;i++){const a=cd[i*4+3];if(a>150)cloud[i]=(0xff000000|(cd[i*4+2]<<16)|(cd[i*4+1]<<8)|cd[i*4])>>>0;else if(a>40)cloud[i]=(0x80000000|(cd[i*4+2]<<16)|(cd[i*4+1]<<8)|cd[i*4])>>>0;if(cloud[i])anyC=1}
 return SKYC[id]={id,S,base,frames,cloud:anyC?cloud:null,stars,csp:S.clouds?S.clouds.sp:0,fx:S.fx||{},starc:S.starc?hexABGR(S.starc):0xffffffff}}
// ----- per-floor looks (floors 1-15; boss floors use their arena's look). mode: 0 ceiling, 1 ceiling with skylights over rooms, 2 open sky -----
const LOOKS={
 1:{sub:'NIGHT SHIFT',floor:'carpet',ceil:'dropceil',mode:0,tint:[1.05,1,.9],bias:{of_panel:3}},
 2:{sub:'SUNSET OVERTIME',floor:'checker',ceil:'dropceil2',mode:1,sky:'sunset',tint:[1.08,.95,.98],bias:{skullwall:3,of_brick:2}},
 4:{sub:'OPENING NIGHT',floor:'parquet',ceil:'spotceil',mode:0,tint:[1,.94,1.06],bias:{ga_white:3}},
 5:{sub:'ROOFTOP EXHIBIT',floor:'mosaic',ceil:'spotceil',mode:1,sky:'stars',tint:[.9,.92,1.12],bias:{ga_marble:3,itia:2}},
 7:{sub:'QUIET HOURS',floor:'tealrug',ceil:'beams',mode:0,tint:[.95,1.05,1.02],bias:{th_quilt:3}},
 8:{sub:'DAYDREAM WING',floor:'woodplank',ceil:'beams',mode:1,sky:'dreamy',tint:[1.06,1,1.06],bias:{th_wood:3,th_soft:2}},
 10:{sub:'NIGHT BAKE',floor:'grate',ceil:'pipes',mode:1,sky:'smog',tint:[1.1,.95,.86],bias:{fa_metal:3}},
 11:{sub:'OPEN-AIR OVENS',floor:'hazplate',ceil:null,mode:2,sky:'toastmoon',tint:[1,.95,1],bias:{fa_brick:3,bread:2},pAnim:.11},
 13:{sub:'STATIC STORM',floor:'asphalt',ceil:null,mode:2,sky:'storm',tint:[.9,1.05,.9],bias:{ac_concrete:3,acid:2},pAnim:.1},
 14:{sub:'NEON ROOFTOPS',floor:'rooftop',ceil:'corrugated',mode:1,sky:'city',tint:[1.03,.93,1.1],bias:{ac_tile:2,ac_shutter:3}},
};
const ARENA_LOOKS={
 foodcourt:{sub:'BOSS ARENA',floor:'pinkcheck',sky:'donutsky',anim:['ar_menu']},crater:{sub:'BOSS ARENA',floor:'moonrock',sky:'eclipse',anim:['ar_eclipse']},
 neon:{sub:'BOSS ARENA',floor:'neongrid',sky:'staticstorm',anim:['ar_ticker']},synth:{sub:'BOSS ARENA',floor:'synthgrid',sky:'synthsun',anim:['ar_synth']},
 pyramid:{sub:'SECRET ARENA',floor:'goldtile',sky:'goldstars',anim:['ar_eye']},void:{sub:'FINALE',floor:'voidglitch',sky:'void',anim:['ar_static','glitch'],pAnim:.3},
};
const WALLSETS={
 office:{base:{of_panel:4,of_panelB:2,skullwall:2,of_brick:2,of_file:1,art1:1,art2:1},trim:['of_vent','caution','of_panelB'],accent:['of_board','of_poster','of_eotm','itia'],anim:['of_crt','of_fluoro','of_clock'],crack:'of_crack',hollow:'of_hollow'},
 gallery:{base:{ga_white:4,ga_marble:2,itia:2,ga_velvet:1,art3:1,art4:1},trim:['ga_frame1','ga_frame2','ga_frame3'],accent:['ga_plaque','skullwall','itia'],anim:['ga_pulse','ga_vid','ga_bars'],crack:'ga_crack',hollow:'ga_hollow'},
 therapy:{base:{th_quilt:3,th_wood:3,speaker:2,th_soft:2,art5:1,art6:1},trim:['th_shelf','th_plant'],accent:['th_poster','th_poster2'],anim:['th_lava','th_eq','th_breathe'],crack:'th_crack',hollow:'th_hollow'},
 factory:{base:{fa_metal:3,fa_brick:3,bread:2,fa_pipes:2,oven:1},trim:['fa_haz','caution','conveyor'],accent:['fa_sign','fa_gauge'],anim:['fa_coil','fa_belt','fa_butter'],crack:'fa_crack',hollow:'fa_hollow'},
 acid:{base:{ac_concrete:3,acid:2,ac_tile:2,ac_shutter:2,stainless:1,ac_chain:1},trim:['server','caution','ac_chain'],accent:['ac_graf1','ac_graf2','ac_graf3'],anim:['ac_drip','ac_led','ac_neon','ac_window'],crack:'ac_crack',hollow:'ac_hollow'},
};
const ROOM_WALL={treasure:['rm_gold'],svault:['rm_gold'],vendor:['rm_shop'],trap:['rm_haz'],pit:['rm_stone','rm_stone','rm_torch'],arena:['rm_stone','rm_torch']};
const SKY_ROOMS=new Set(['arena','pit','store','nest','treasure','hall','vault','cross','trap']);
// ----- animated tiles + per-floor wall tint -----
let TEX0=[],ANIMS=[],CUR=null;const TINTC={},LUTC={};
function initV05(){TEX0=TEX.slice();ANIMS=[];
 for(const k in WALL_ANIM){const A=WALL_ANIM[k],fr=[];for(let j=0;j<A.n;j++)fr.push(toTex(draw(g=>A.fn(g,j,A.n))));ANIMS.push({k,i:TILE[k]-1,fr0:fr,fr,ms:A.ms,seq:A.seq,n:A.n})}
 const gl=[];for(let j=0;j<4;j++)gl.push(toTex(draw(g=>{g.drawImage(nosig,0,0);ss(600+j);for(let i=0;i<3+j*2;i++){const y=(sr()*60)|0,h=1+((sr()*4)|0),d=g.getImageData(0,y,64,h);g.putImageData(d,((sr()-.5)*20)|0,y)}g.fillStyle=['#ff00c840','#00f0ff40','#FFD40030','#0000'][j];g.fillRect(0,0,64,64)})));ANIMS.push({k:'glitch',i:7,fr0:gl,fr:gl,ms:90,n:4});
 const ex=[toTex(exitT),toTex(draw(g=>{g.drawImage(exitT,0,0);g.strokeStyle='#fff7a0';g.lineWidth=3;g.strokeRect(1.5,1.5,61,61);g.fillStyle='#e3b30330';g.fillRect(0,0,64,64)}))];ANIMS.push({k:'exit',i:8,fr0:ex,fr:ex,ms:450,n:2})}
function tintTex(src,t){const d=new Uint32Array(src.length),r=t[0]*256|0,gg=t[1]*256|0,b=t[2]*256|0;for(let i=0;i<src.length;i++){const c=src[i];if(!c)continue;d[i]=(0xff000000|(Math.min(255,(((c>>>16)&255)*b)>>8)<<16)|(Math.min(255,(((c>>>8)&255)*gg)>>8)<<8)|Math.min(255,((c&255)*r)>>8))>>>0}if(src.ts)d.ts=src.ts;return d}
function applyTint(t){const key=t?t.join(','):'';if(!TINTC[key])TINTC[key]=t?{tex:TEX0.map(x=>x&&tintTex(x,t)),an:ANIMS.map(a=>a.fr0.map(x=>tintTex(x,t)))}:{tex:TEX0,an:ANIMS.map(a=>a.fr0)};
 const C=TINTC[key];for(let i=0;i<TEX0.length;i++)TEX[i]=C.tex[i];ANIMS.forEach((a,j)=>a.fr=C.an[j])}
function animTick(t){for(const a of ANIMS){const q=(t/a.ms)|0,j=a.seq?a.seq[q%a.seq.length]:q%a.n;TEX[a.i]=a.fr[j]}}
function lutFor(kind,name){const key=kind+name;if(LUTC[key])return LUTC[key];const A=(kind=='f'?FLOOR_ART:CEIL_ART)[name],n=A.n||1,out=[];
 for(let j=0;j<n;j++){const src=toTex(draw(g=>A.fn(g,j,n))),L=new Uint32Array(FLV*4096);for(let l=0;l<FLV;l++){const f=(l*256/(FLV-1))|0;for(let i=0;i<4096;i++)L[l*4096+i]=shade(src[i]|0xff000000,f)}out.push(L)}
 return LUTC[key]={fr:out,ms:A.ms||1e9,seq:A.seq}}
// stable per-cell hash (keeps the world RNG stream untouched so layouts match v0.4)
function h3(x,y,s){let h=(Math.imul(x|0,374761393)+Math.imul(y|0,668265263)+Math.imul(s|0,1442695041))|0;h=Math.imul(h^(h>>>13),1274126177);h^=h>>>16;return(h>>>0)/4294967296}
function wpickH(o,r){let tot=0;for(const k in o)tot+=o[k];let a=r*tot;for(const k in o){a-=o[k];if(a<0)return k}return Object.keys(o)[0]}
function lookFor(f,B){const ff=((f-1)%FINAL_FLOOR)+1;if(B)return ARENA_LOOKS[B.arena]||ARENA_LOOKS.void;return LOOKS[ff]||LOOKS[1]}
function setupLook(f,B,rk,w){const L=lookFor(f,B),hs=(runSeed*131+f*977)|0;let ws,base;
 if(B){const cnt={};for(const k of theme.walls)cnt[k]=(cnt[k]||0)+1;ws={base:cnt,trim:[],accent:[],anim:L.anim,hollow:'gen_hollow',pAnim:L.pAnim||.16,pAcc:0};base=cnt}
 else{ws=Object.assign({pAnim:L.pAnim||.075,pAcc:.05},WALLSETS[theme.id]||WALLSETS.office);if(L.pAnim)ws.pAnim=L.pAnim;base=Object.assign({},ws.base);for(const k in L.bias||{})base[k]=(base[k]||0)+L.bias[k]}
 const mode=B?2:L.mode;CUR={L,ws,base,hs,rk:rk||null,w,mode,floor:lutFor('f',L.floor),ceil:L.ceil&&mode!=2?lutFor('c',L.ceil):null,sky:mode?buildSky(L.sky):null,SM:null,flashT:0,glT:0,ro:new Int16Array(SH),stats:{}};
 applyTint(B?null:L.tint);return CUR}
function roomKAt(x,y){const R=CUR.rk;if(!R)return null;const w=CUR.w,i=y*w+x;if(R[i])return[R[i],.8];for(const d of[1,-1,w,-w])if(R[i+d])return[R[i+d],.3];return null}
function mixWall(x,y){const C=CUR,WS=C.ws,s=C.hs;let n;
 const rk=roomKAt(x,y),RW=rk&&ROOM_WALL[rk[0]];
 if(RW&&h3(x,y,s+7)<rk[1])n=RW[(h3(x,y,s+8)*RW.length)|0];
 else{const r=h3(x,y,s);let a=WS.pAnim;
  if(r<a&&WS.anim.length)n=WS.anim[(h3(x,y,s+1)*WS.anim.length)|0];
  else if(r<(a+=WS.pAcc)&&WS.accent.length)n=WS.accent[(h3(x,y,s+2)*WS.accent.length)|0];
  else if(r<(a+=.035)&&WS.crack)n=WS.crack;
  else if(WS.trim.length&&h3(x,y,s+4)<.15)n=WS.trim[(h3(x,y,s+5)*WS.trim.length)|0];
  else{const jx=(h3(y,7,s)*3)|0,jy=(h3(x,9,s)*3)|0;n=wpickH(C.base,h3((x+jx)>>2,(y+jy)>>2,s+3)*.9999)}}
 C.stats[n]=(C.stats[n]||0)+1;return TILE[n]||1}
function hollowTile(){return TILE[CUR.ws.hollow]||TILE.gen_hollow}
function buildSkyMask(g,w,h){if(CUR.mode!=1)return;const R=CUR.rk,M=new Uint8Array(w*h);for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){const i=y*w+x;if(g[i])continue;let open=true;for(let dy=-1;dy<=1&&open;dy++)for(let dx=-1;dx<=1;dx++)if(g[i+dy*w+dx]){open=false;break}if(open||(R&&R[i]&&SKY_ROOMS.has(R[i])))M[i]=1}CUR.SM=M}
// ----- per-frame: sky, then floor + ceiling casting from the lookup tables -----
let colB=new Int32Array(W),colC=new Int32Array(W);
RES_HOOKS.push(k=>{SKYK=SW*(Math.atan(PL)/Math.PI)/W;if(k=='res'){const hChanged=SH!==(H/2);SH=H/2;colB=new Int32Array(W);colC=new Int32Array(W);if(hChanged){for(const id in SKYC)delete SKYC[id];if(CUR){CUR.ro=new Int16Array(SH);if(CUR.L&&CUR.L.sky&&CUR.mode)CUR.sky=buildSky(CUR.L.sky)}}}});
function drawSky(t,rdt){const K=CUR.sky,S=K.S,fx=K.fx;let off=(P.a/6.28318)*SW;off=((off%SW)+SW)%SW;const drift=t*K.csp,ro=CUR.ro;
 const base=K.frames?K.frames[((t/110)|0)%K.frames.length]:K.base,cl=K.cloud,yOff=Math.round((HZ||SH)-SH);
 for(let x=0;x<W;x++){colB[x]=(off+x*SKYK)|0;colC[x]=(off*1.15+drift+x*SKYK)|0}
 let gl=(fx.glitch||0)*(boss&&boss.B.finale?1+(boss.phase||0)*.6:1)+(stats?stats.glitch*.2:0);
 if(CUR.glT>0)CUR.glT-=rdt;else{ro.fill(0);if(gl&&Math.random()<gl*.05){CUR.glT=.08+Math.random()*.18;const y0=(Math.random()*SH)|0,hh=2+((Math.random()*14*gl)|0),d=((Math.random()-.5)*120)|0;for(let y=y0;y<Math.min(SH,y0+hh);y++)ro[y]=d}}
 const yEnd=Math.min(H,SH+yOff);for(let sy=0;sy<yEnd;sy++){const y=Math.max(0,Math.min(SH-1,sy-yOff)),rb=y*SW,r0=sy-yOff<0?0:ro[y];let i=sy*W;
  if(cl){for(let x=0;x<W;x++,i++){const cc=cl[rb+(colC[x]&1023)];if(cc>=0xff000000){buf[i]=cc;continue}const b=base[rb+((colB[x]+r0)&1023)];buf[i]=cc?(((b>>>1)&0x7f7f7f7f)+((cc>>>1)&0x7f7f7f7f)|0xff000000)>>>0:b}}
  else for(let x=0;x<W;x++,i++)buf[i]=base[rb+((colB[x]+r0)&1023)]}
 // twinkling stars
 for(const s of K.stars){const sx=((s[0]-off)%SW+SW)%SW/SKYK;if(sx>=W)continue;const tw=Math.sin(t*.003+s[2]*9);if(tw<.2)continue;const x=sx|0,yy=s[1]+yOff;if(yy<1||yy>=H)continue;const i=yy*W+x;if(cl&&cl[s[1]*SW+((colC[x])&1023)])continue;buf[i]=tw>.85?0xffffffff:K.starc;if(s[3]&&tw>.7&&x+1<W){buf[i+1]=K.starc;buf[i-W]=K.starc}}
 if(fx.shoot){const p=(t%5200)/700;if(p<1){const sx=(((t/5200)|0)*137)%W,sy=8+(((t/5200)|0)*53)%30;for(let k=0;k<14;k++){const x=(sx+p*90-k*1.6)|0,y=(sy+p*30-k*.55)|0;if(x>=0&&x<W&&y>=0&&y<SH&&y+yOff>=0&&y+yOff<H)buf[(y+yOff)*W+x]=k<3?0xffffffff:0xffd0f0ff}}}
 if(fx.embers)for(let i=0;i<40*fx.embers;i++){const x=((i*61+(t*.01*(i%3)))%W)|0,y=(SH-1-((t*.018*(1+i%4)+i*23)%SH)+yOff)|0;if(y>=0&&y<H&&((t/90+i)|0)%5)buf[y*W+x]=i&1?0xff005aff:0xff00d4ff}
 if(fx.static)for(let i=0;i<60*fx.static;i++){const v=(Math.random()*200)|0;const yy=((Math.random()*SH)|0)+yOff;if(yy>=0&&yy<H)buf[yy*W+((Math.random()*W)|0)]=(0xff000000|(v<<16)|(v<<8)|v)>>>0}
 if(fx.lightning){if(CUR.flashT>0){CUR.flashT-=rdt;for(let i=Math.max(0,yOff)*W,ie=Math.min(H,SH+yOff)*W;i<ie;i++){const c=buf[i];buf[i]=(((c>>>1)&0x7f7f7f7f)+0x7f7f7f7f|0xff000000)>>>0}const b=CUR.bolt;for(let k=0;k<b.length-1;k++){const[x0,y0]=b[k],[x1,y1]=b[k+1];for(let q=0;q<=8;q++){const x=(x0+(x1-x0)*q/8)|0,y=(y0+(y1-y0)*q/8)|0;if(x>=0&&x<W-1&&y>=0&&y<SH&&y+yOff>=0&&y+yOff<H){const j=(y+yOff)*W+x;buf[j]=0xffffffff;buf[j+1]=fx.lightning==2?0xffd84fff:0xffd0ffd0}}}}
  else if(Math.random()<rdt*.28){CUR.flashT=.09+Math.random()*.08;let x=Math.random()*W,y=0;CUR.bolt=[[x,y]];while(y<SH){x+=(Math.random()-.5)*26;y+=8+Math.random()*10;CUR.bolt.push([x,y])}if(fl.t<=0)flash(fx.lightning==2?'#ffc0f0':'#d8ffd0',.12);try{noise(.5,.05,300)}catch(e){}}}}
const BAY16=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function fogLv(fg,bias,x,y){const raw=fg*bias*(FLV-1)/256,lo=Math.max(0,Math.min(FLV-2,raw|0)),bay=BAY16[(y&3)*4+(x&3)]/16;return((raw-lo)>bay?lo+1:lo)*4096}
function floorTi(fx,fy){let u=(fx*64)|0,v=(fy*64)|0;const h=(Math.imul(fx|0,374761393)+Math.imul(fy|0,668265263));if(h&1)u=63-(u&63);else u&=63;if(h&2)v=63-(v&63);else v&=63;return(v<<6)|u}
function castWorld(t,rdt,dX,dY,pX,pY,flick){const C=CUR;if(!C){buf.set(bg);return}const mode=C.mode;if(mode)drawSky(t,rdt);
 const F=C.floor,fq=(t/F.ms)|0,FT=F.fr[F.seq?F.seq[fq%F.seq.length]:fq%F.fr.length],CT=C.ceil?C.ceil.fr[0]:null,SM=C.SM,mw=MW,mh=MH;
 const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY,h2=H/2,hz=HZ||h2,fb=(C.L.fb||.9)*flick,cb=(C.L.cb||.75)*flick;
 const yF=Math.max(0,Math.ceil(hz));
 for(let y=yF;y<H;y++){const rd=h2/(y-hz+.5),fg=FL.fog?Math.max(0,256*(1-rd/FL.fog)):Math.max(50,Math.min(256,280-rd*20));
  const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W;let fx=P.x+rd*r0x,fy=P.y+rd*r0y;const yi=y*W;
  for(let x=0;x<W;x++,fx+=sx,fy+=sy)buf[yi+x]=FT[fogLv(fg,fb,x,y)+floorTi(fx,fy)]}
 const yC=Math.min(H,yF);
 if(!CT){if(!mode)buf.fill(0xff000000,0,yC*W);return} // no ceiling: open sky already drawn (mode 1/2) or black void
 if(mode==2)return;
 for(let y=0;y<yC;y++){const rd=H*CEILK/(hz-y-.5),fg=FL.fog?Math.max(0,256*(1-rd/FL.fog)):Math.max(50,Math.min(256,280-rd*20));
  const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W;let fx=P.x+rd*r0x,fy=P.y+rd*r0y;const yc=y*W;
  if(mode==1){for(let x=0;x<W;x++,fx+=sx,fy+=sy){const cx=fx|0,cy=fy|0;if(!(cx>=0&&cy>=0&&cx<mw&&cy<mh&&SM[cy*mw+cx]))buf[yc+x]=CT[fogLv(fg,cb,x,y)+floorTi(fx,fy)]}}
  else for(let x=0;x<W;x++,fx+=sx,fy+=sy)buf[yc+x]=CT[fogLv(fg,cb,x,y)+floorTi(fx,fy)]}}
// rain (in front of everything on open-sky floors) — 50% blended streaks + floor splashes
function skyOverlay(t){const C=CUR;if(!C||C.mode!=2||!C.sky)return;const rc=C.sky.fx.rain;if(!rc)return;const off=(P.a/6.28318)*W*5.4;
 for(let i=0;i<90;i++){const sp=.12+(i%4)*.05,x0=((i*97.3-off+t*.02)%W+W)%W,y0=((i*37.7+t*sp)%(H+20))-10;for(let k=0;k<7;k++){const x=(x0-k*.5)|0,y=(y0+k)|0;if(x<0||x>=W||y<0||y>=H)continue;const j=y*W+x,c=buf[j];buf[j]=(((c>>>1)&0x7f7f7f7f)+((rc>>>1)&0x7f7f7f7f)|0xff000000)>>>0}}
 for(let i=0;i<14;i++){const q=((t/120)|0)+i*7,x=(q*73)%W,y=((HZ||H/2)+20+((q*31)%(H/2-22)))|0;if(y<H&&(q+i)%3==0){const j=y*W+x;buf[j]=rc;if(x+1<W)buf[j+1]=rc;if(x>0)buf[j-1]=rc}}}
