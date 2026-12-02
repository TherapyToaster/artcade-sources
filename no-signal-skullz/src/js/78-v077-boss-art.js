// =====================================================================
// v0.7.7 BOSS ART — 96x96 multi-frame boss sprites (idle x2, move x2, attack, hurt, death; rage set; extra sets)
// Code-drawn in the house style: black + gold, hot pink / cyan glitch pass, 1px ink outline so they read at 320x200.
// FAT COTY rides a souped-up motorized wheelchair (rocket exhaust, spinning spoke wheels, safety flag, cup holder).
// =====================================================================
const BS=96;
function b7c(){const c=mk(BS,BS),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;return[c,g]}
function b7tex(c){const d=c.getContext('2d').getImageData(0,0,BS,BS);const u=new Uint32Array(d.data.buffer.slice(0));for(let i=0;i<u.length;i++){u[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0}u.ts=BS;return u}
// ink outline around everything (reads well when the sprite is tiny), optional glitch tear + rgb split
function b7ink(g,col='#0a0608'){const d=g.getImageData(0,0,BS,BS),o=new Uint8ClampedArray(d.data),A=(x,y)=>x>=0&&y>=0&&x<BS&&y<BS&&d.data[(y*BS+x)*4+3]>110;const n=parseInt(col.slice(1),16);
 for(let y=0;y<BS;y++)for(let x=0;x<BS;x++){if(A(x,y))continue;if(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)){const i=(y*BS+x)*4;o[i]=n>>16;o[i+1]=(n>>8)&255;o[i+2]=n&255;o[i+3]=255}}d.data.set(o);g.putImageData(d,0,0)}
function b7split(g,dx=2){const d=g.getImageData(0,0,BS,BS),o=g.createImageData(BS,BS);for(let y=0;y<BS;y++)for(let x=0;x<BS;x++){const i=(y*BS+x)*4,r=(y*BS+Math.min(BS-1,x+dx))*4,b=(y*BS+Math.max(0,x-dx))*4;
 o.data[i]=d.data[r];o.data[i+1]=d.data[i+1];o.data[i+2]=d.data[b+2];o.data[i+3]=Math.max(d.data[i+3],d.data[r+3],d.data[b+3])}g.putImageData(o,0,0)}
function b7tear(g,seed,n){let s=seed*9301+49297;const r=()=>((s=(s*9301+49297)%233280)/233280);for(let i=0;i<n;i++){const y=(r()*86)|0,h=1+((r()*3)|0),dx=((r()-.5)*12)|0;const d=g.getImageData(0,y,BS,h);g.putImageData(d,dx,y)}}
const E2=(g,x,y,rx,ry,col,a0=0,a1=7)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,rx,ry,0,a0,a1);g.fill()};
const RR=(g,x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()};
const LN=(g,pts,col,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()};
function b7shades(g,cx,y,w,col,glint=1){g.fillStyle='#111';g.fillRect(cx-w/2,y,w,2);RR(g,cx-w/2,y,w/2-1,9,3,col);RR(g,cx+1,y,w/2-1,9,3,col);
 g.fillStyle='#fff9';if(glint){g.fillRect(cx-w/2+3,y+2,5,2);g.fillRect(cx+4,y+2,5,2)}g.fillStyle='#0004';g.fillRect(cx-w/2,y+6,w,3)}
function b7cap(g,cx,y,w,col,txt,brim='#0a1430',tcol='#fff'){E2(g,cx,y,w,w*.6,col,Math.PI,0);g.fillRect(cx-w,y-1,w*2,3);RR(g,cx-w-2,y+1,w*2+12,5,2,brim);
 g.fillStyle='#fff3';g.fillRect(cx-w*.6,y-w*.45,w*.5,2);if(txt){g.fillStyle=tcol;g.font='bold 8px monospace';g.fillText(txt,cx-txt.length*2.4,y-4)}}
function b7spark(g,x,y,s,col){g.fillStyle=col;g.fillRect(x-s,y,2*s+1,1);g.fillRect(x,y-s,1,2*s+1)}
function b7flame(g,x,y,len,w,dir=1){const c=['#fff7a0','#FFD400','#ff8a00','#ff2a00'];for(let k=3;k>=0;k--){const L=len*(1-k*.18),W=w*(1-k*.2);g.fillStyle=c[3-k];g.beginPath();g.moveTo(x-W,y);g.quadraticCurveTo(x,y+L*dir*1.1,x+W,y);g.fill()}}
function b7wheel(g,cx,cy,rx,ry,spin,rim='#d8ab59'){E2(g,cx,cy,rx+2,ry+2,'#151517');E2(g,cx,cy,rx,ry,'#2b2b31');E2(g,cx,cy,rx-2,ry-3,'#0c0c0e');
 g.strokeStyle='#c9ccd6';g.lineWidth=1;for(let k=0;k<6;k++){const a=spin+k*Math.PI/3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(rx-2),cy+Math.sin(a)*(ry-3));g.stroke()}
 g.strokeStyle=rim;g.lineWidth=1.5;g.beginPath();g.ellipse(cx,cy,rx-1,ry-1.5,0,0,7);g.stroke();E2(g,cx,cy,2,3,rim)}
// ---------------- FAT COTY on the motorized wheelchair ----------------
// o: {f:0/1 anim frame, m:'idle'|'move'|'atk'|'hurt'|'death', rage}
function b7fat(g,o){const rg=o.rage,m=o.m,f=o.f,bob=m=='move'?(f?1:0):(m=='idle'?(f?1:0):0),sp=(m=='move'?f*0.5:f*.25)+(m=='death'?.2:0);
 // rocket exhausts behind the chair (big when moving / ramming)
 const fl=m=='move'?(f?16:12):m=='atk'?20:m=='death'?0:(f?5:4);
 // safety flag pole (rage = siren)
 LN(g,[84,40,88,8],'#c9ccd6',1.5);if(rg){E2(g,88,8,5,4,(f?'#ff0040':'#ff8a00'));g.fillStyle='#fff';g.fillRect(86,6,2,2)}else{g.fillStyle='#ff8a00';g.beginPath();g.moveTo(88,8);g.lineTo(76,12+f);g.lineTo(88,16);g.fill();g.fillStyle='#111';g.font='bold 5px monospace';g.fillText('BIG',79,14+f)}
 // big wheels (3/4 front view: tall ellipses at the sides)
 b7wheel(g,16,74,10,18,sp*6.28,'#e3b303');b7wheel(g,80,74,10,18,-sp*6.28,'#e3b303');
 // rocket boosters bolted on both sides (drawn over the wheel tops so the exhaust reads head-on)
 for(const bx of[4,80]){RR(g,bx,30,12,20,4,'#c9ccd6');g.fillStyle='#e3b303';g.fillRect(bx,34,12,2);g.fillRect(bx,43,12,2);RR(g,bx+2,49,8,4,1,'#3a3d46');g.fillStyle='#fff6';g.fillRect(bx+2,31,2,16)}
 if(fl){b7flame(g,10,53,fl*(rg?1.35:1),5);b7flame(g,86,53,fl*(rg?1.35:1),5)}else{E2(g,10,56,5,6,'#666c');E2(g,86,52,6,7,'#777c');E2(g,14,40,4,4,'#888c')}
 // chair frame + seat
 RR(g,22,58,52,8,3,'#c9ccd6');RR(g,24,66,48,10,3,'#f8387f');g.fillStyle='#fff4';g.fillRect(26,67,44,2);
 RR(g,30,76,36,5,2,'#9aa0ad');LN(g,[34,81,30,92],'#9aa0ad',2);LN(g,[62,81,66,92],'#9aa0ad',2);
 E2(g,30,92,4,3,'#151517');E2(g,66,92,4,3,'#151517');E2(g,30,92,1.5,1.5,'#e3b303');E2(g,66,92,1.5,1.5,'#e3b303'); // casters
 RR(g,38,80,20,6,1,'#e3b303');g.fillStyle='#111';g.font='bold 6px monospace';g.fillText('FAT 1',39,85); // plate
 // body (big pink shirt, belly)
 const by=bob;E2(g,48,58+by,25,20,rg?'#7c2945':'#f8387f');E2(g,48,62+by,18,13,rg?'#8d3352':'#ff5a96');g.fillStyle='#fff5';g.fillRect(33,48+by,6,2);
 g.fillStyle='#f6e7da';g.font='bold 6px monospace';g.fillText('BIG',41,62+by);
 // armrests: joystick (right) + cup holder with giant soda (left)
 RR(g,18,52,10,5,2,'#c9ccd6');RR(g,68,52,10,5,2,'#c9ccd6');LN(g,[73,52,73,45],'#222',2);E2(g,73,44,2.5,2.5,'#ff0040');
 RR(g,17,40,10,13,2,'#c81020');g.fillStyle='#fff';g.fillRect(19,44,6,3);LN(g,[24,40,26,32],'#fff',1.5);
 // arms + hands
 if(m=='atk'){LN(g,[30,50+by,20,30],'#f2c8a8',6);g.fillStyle='#FFD400';g.beginPath();g.moveTo(14,22);g.lineTo(28,20);g.lineTo(22,34);g.fill();g.fillStyle='#ff5a00';g.fillRect(18,24,3,3);g.fillRect(23,23,2,2)} // pizza slice up
 else LN(g,[28,50+by,24,46],'#f2c8a8',6);LN(g,[68,50+by,73,47],'#f2c8a8',6);
 // pizza box on lap
 if(m!='atk'){RR(g,36,64+by,24,5,1,'#d8ab59');g.fillStyle='#8a5a20';g.fillRect(38,65+by,20,1)}
 // head
 const hy=24+by+(m=='hurt'?2:0);E2(g,48,hy+4,17,15,'#f2c8a8');E2(g,48,hy+12,15,9,'#f2c8a8');E2(g,33,hy+6,3,4,'#e8b896');E2(g,63,hy+6,3,4,'#e8b896');
 b7cap(g,48,hy-6,16,'#13204a','FAT');
 if(m=='hurt'||m=='death'){g.strokeStyle='#111';g.lineWidth=1.5;for(const x of[41,55]){LN(g,[x-3,hy+1,x+3,hy+5],'#111',1.5);LN(g,[x+3,hy+1,x-3,hy+5],'#111',1.5)}}else b7shades(g,48,hy,30,'#d8ab59');
 if(rg&&m!='death'){LN(g,[36,hy-2,44,hy+1],'#111',2);LN(g,[60,hy-2,52,hy+1],'#111',2)}
 E2(g,48,hy+17,6,4,'#6b4a32');// goatee
 if(m=='atk'||rg){E2(g,48,hy+12,6,4,'#111');g.fillStyle='#fff';g.fillRect(44,hy+9,8,2)}else{g.fillStyle='#111';g.fillRect(43,hy+12,10,2)}
 if(m=='death'){for(let k=0;k<3;k++)b7spark(g,30+k*18,hy-14+(k%2)*4,3,'#FFD400');g.fillStyle='#8888';E2(g,20,30,7,6,'#6668');E2(g,76,26,8,6,'#5558')}
 if(rg)b7tear(g,f+3,3)}
// ---------------- TOASTY COTY — the Original (black skull, ACID cap, gold eyes, halo, cool rocks) ----------------
function b7toasty(g,o){const rg=o.rage,m=o.m,f=o.f,by=(f?2:0)-(m=='move'?1:0);
 if(rg){g.strokeStyle='#ff0040';g.lineWidth=3;g.beginPath();g.arc(48,30,26,0,7);g.stroke();E2(g,48,30,22,22,'#1a0006')}
 // hoodie body with butter drips
 E2(g,48,78+by,30,24,'#111114');E2(g,48,70+by,22,14,'#1c1c22');g.fillStyle='#e3c42a';for(let x=22;x<76;x+=5){const l=4+((x*7+f*3)%9);g.fillRect(x,58+by,3,l)}
 LN(g,[36,58+by,48,72+by,60,58+by],'#d8ab59',2);E2(g,48,73+by,4,4,'#d8ab59'); // gold chain + medallion
 g.fillStyle='#fff';g.font='bold 6px monospace';g.textAlign='center';g.fillText('NICE',48,86+by);g.textAlign='left';
 // hands: hearts on attack
 if(m=='atk'){LN(g,[24,66+by,12,48],'#111114',7);LN(g,[72,66+by,84,48],'#111114',7);for(const x of[12,84]){E2(g,x-2,44,3,3,'#ff4fd8');E2(g,x+2,44,3,3,'#ff4fd8');g.fillStyle='#ff4fd8';g.beginPath();g.moveTo(x-5,45);g.lineTo(x,51);g.lineTo(x+5,45);g.fill()}}
 else{LN(g,[24,66+by,20,84],'#111114',7);LN(g,[72,66+by,76,84],'#111114',7)}
 // skull head
 const hy=30+by+(m=='hurt'?3:0);E2(g,48,hy,19,18,rg?'#2a0a0e':'#16161a');g.fillRect(36,hy+8,24,12);
 E2(g,40,hy+1,6,5,'#000');E2(g,56,hy+1,6,5,'#000');
 const ec=m=='hurt'?'#fff':rg?'#ff0040':'#FFD400';E2(g,40,hy+1,3,3,ec);E2(g,56,hy+1,3,3,ec);if(!(m=='hurt'))for(const x of[40,56])b7spark(g,x,hy+1,4,ec);
 g.fillStyle='#000';g.beginPath();g.moveTo(48,hy+7);g.lineTo(45,hy+12);g.lineTo(51,hy+12);g.fill();for(let x=39;x<58;x+=4)RR(g,x,hy+14,3,5,1,'#d8d0c0');
 if(rg){LN(g,[32,hy-8,40,hy-2,37,hy+6],'#ff0040',1.5);LN(g,[60,hy-10,56,hy-3],'#ff0040',1.5)}
 b7cap(g,48,hy-12,19,'#e3b303','ACID','#0a1430','#111');
 // halo ring + orbiting cool rocks
 if(m!='death'){g.strokeStyle='#FFD400';g.lineWidth=2.5;g.beginPath();g.ellipse(48,hy-27,16,4,0,0,7);g.stroke()}
 const ra=f*.8+(m=='move'?.4:0);for(let k=0;k<3;k++){const a=ra+k*2.09,x=48+Math.cos(a)*36,y=50+Math.sin(a)*8;E2(g,x,y,4,3,['#7dc4c0','#b4b24e','#9e7517'][k]);g.fillStyle='#fff8';g.fillRect(x-2,y-2,2,1)}
 if(m=='death'){for(let k=0;k<6;k++)b7spark(g,20+k*11,14+(k%3)*6,2,'#FFD400')}
 if(rg)b7tear(g,f+11,4)}
// ---------------- TRIGGERED COTY (magenta, steam, veins, cola, glitch hoodie) ----------------
function b7trig(g,o){const rg=o.rage,m=o.m,f=o.f,sh=m=='idle'?(f?1:-1):m=='move'?(f?2:-2):0,cx=48+sh;
 E2(g,cx,80,30,22,'#2a0f2a');E2(g,cx,72,22,12,'#3b1537');g.fillStyle='#ff4fd8';g.font='bold 7px monospace';g.fillText('TRIGGERED',cx-27,84);
 g.fillStyle='#ff00c8';g.fillRect(cx-26,86,52,1);g.fillStyle='#00f0ff';g.fillRect(cx-24,88,40,1);
 // candle chart on the hoodie
 for(let k=0;k<5;k++){const up=(k+f)%2,h=4+((k*5)%7);g.fillStyle=up?'#00ff66':'#ff0040';g.fillRect(cx-14+k*6,66-h,3,h);g.fillRect(cx-13+k*6,63-h,1,h+6)}
 // arms: cola bottle
 if(m=='atk'){LN(g,[cx+20,66,cx+34,36],'#3b1537',7);RR(g,cx+30,22,8,16,3,'#c81020');g.fillStyle='#fff';g.fillRect(cx+31,28,6,3);RR(g,cx+32,18,4,5,1,'#222')}
 else{LN(g,[cx+20,66,cx+28,74],'#3b1537',7);RR(g,cx+25,62,8,15,3,'#c81020');g.fillStyle='#fff';g.fillRect(cx+26,67,6,3)}
 LN(g,[cx-20,66,cx-30,76],'#3b1537',7);E2(g,cx-31,78,4,4,'#f0a0c8');
 // head
 const hy=34+(m=='hurt'?3:0),skin=rg?'#ff3070':'#ff7ab8';E2(g,cx,hy,19,19,skin);E2(g,cx-19,hy+2,3,5,skin);E2(g,cx+19,hy+2,3,5,skin);
 // veins
 LN(g,[cx-8,hy-13,cx-5,hy-9,cx-8,hy-6],'#b0105a',1.5);if(rg)LN(g,[cx+9,hy-14,cx+6,hy-10,cx+9,hy-7],'#b0105a',1.5);
 // angry brows + eyes
 LN(g,[cx-14,hy-6,cx-4,hy-2],'#111',3);LN(g,[cx+14,hy-6,cx+4,hy-2],'#111',3);
 const ec=m=='hurt'?'#111':rg?'#ff0040':'#fff';E2(g,cx-8,hy+1,4,3,ec);E2(g,cx+8,hy+1,4,3,ec);if(m!='hurt'){E2(g,cx-8,hy+1,1.5,1.5,'#111');E2(g,cx+8,hy+1,1.5,1.5,'#111')}
 // gritted teeth
 RR(g,cx-10,hy+8,20,7,2,'#111');g.fillStyle='#fff';g.fillRect(cx-9,hy+9,18,5);g.fillStyle='#111';for(let x=cx-7;x<cx+9;x+=3)g.fillRect(x,hy+9,1,5);g.fillRect(cx-9,hy+11,18,1);
 // steam from the ears
 if(m!='death'){const s=m=='atk'||rg?1.4:1;for(const sx of[-1,1]){for(let k=0;k<3;k++){const x=cx+sx*(24+k*5+f*2),y=hy-2-k*7-f*2;E2(g,x,y,(3+k)*s,(2.5+k)*s,'#f2eef4')}}}
 if(m=='death')for(let k=0;k<4;k++)b7spark(g,26+k*14,12+(k%2)*5,3,'#ff4fd8');
 if(rg)b7tear(g,f+21,4)}
// ---------------- YELLOW BLANKEY — CYBER_BOY (blanket ghost, visor, tassels) ----------------
function b7blankey(g,o){const rg=o.rage,m=o.m,f=o.f,sh=!!o.shield,by=f?2:0,col=rg?'#ffb000':'#FFD400',dk=rg?'#b06000':'#c9a300';
 if(sh){g.strokeStyle='#fff7a0';g.lineWidth=3;g.beginPath();g.ellipse(48,52,40,44,0,0,7);g.stroke();g.strokeStyle='#FFD40088';g.lineWidth=6;g.beginPath();g.ellipse(48,52,36,40,0,0,7);g.stroke()}
 // blanket body: dome + wavy hem with tassels
 g.fillStyle=col;g.beginPath();g.moveTo(14,86);g.quadraticCurveTo(10,20+by,48,12+by);g.quadraticCurveTo(86,20+by,82,86);
 const w=m=='move'?5:3;for(let k=0;k<=6;k++){const x=82-k*11.3,y=86+((k+f)%2?w:-w);g.lineTo(x,y)}g.closePath();g.fill();
 // folds + check pattern
 g.strokeStyle=dk;g.lineWidth=2;for(const x of[30,48,66]){g.beginPath();g.moveTo(x,40+by);g.quadraticCurveTo(x+(f?3:-3),62,x,84);g.stroke()}
 g.fillStyle='#fff7a055';for(let y=30;y<80;y+=10)for(let x=20+(y/10%2)*5;x<78;x+=10)g.fillRect(x,y+by,4,4);
 for(let k=0;k<7;k++){const x=16+k*11.3;LN(g,[x,88,x+(f?1:-1),94],dk,2)}
 // Cyber_Boy visor
 RR(g,22,30+by,52,13,6,'#0c0c12');const ec=m=='hurt'?'#fff':rg?'#ff0040':'#00f0ff';for(let k=0;k<2;k++){const x=k?56:32;g.fillStyle=ec;g.fillRect(x,34+by,8,5);g.fillStyle='#fff';g.fillRect(x+1,35+by,2,1)}
 if(m=='atk'){g.fillStyle=ec;g.fillRect(26,40+by,44,2)}
 // little blanket arms
 if(m=='atk'){E2(g,8,48,7,5,col);E2(g,88,48,7,5,col);b7spark(g,6,42,4,'#fff');b7spark(g,90,42,4,'#fff')}else{E2(g,12,62+by,6,8,col);E2(g,84,62+by,6,8,col)}
 g.fillStyle='#111';g.font='bold 7px monospace';g.fillText(rg?'R.E.D.':'#CYBER_BOY',rg?37:27,62+by);
 if(m=='death'){g.fillStyle='#fff7';for(let k=0;k<8;k++)g.fillRect(14+k*10,20+(k%3)*20,3,3)}
 if(rg)b7tear(g,f+31,3)}
// ---------------- INSIDER NO THREAT (gold pyramid head, all-seeing eye, masks, BE MEAN tee) ----------------
function b7nit(g,o){const m=o.m,f=o.f,rg=o.rage,mask=o.mask,by=f?1:0;
 E2(g,48,82+by,28,20,'#0c0c0e');g.fillStyle='#e3b303';g.font='bold 6px monospace';g.fillText('TRUST EVERYONE.',25,78+by);g.fillStyle='#ff0040';g.font='bold 8px monospace';g.fillText('BE MEAN.',29,88+by);
 // chains
 LN(g,[28,64+by,48,72+by,68,64+by],'#c9ccd6',2);
 // arms holding a mask
 LN(g,[24,68+by,14,m=='atk'?44:60],'#0c0c0e',7);LN(g,[72,68+by,82,m=='atk'?44:60],'#0c0c0e',7);
 const mc=mask=='comedy'?'#FFD400':mask=='tragedy'?'#ff0040':null;
 // pyramid head + eye
 const hy=by+(m=='hurt'?3:0);g.fillStyle='#e3b303';g.beginPath();g.moveTo(48,6+hy);g.lineTo(78,58+hy);g.lineTo(18,58+hy);g.fill();
 g.fillStyle='#9e7517';g.beginPath();g.moveTo(48,6+hy);g.lineTo(78,58+hy);g.lineTo(52,58+hy);g.fill();
 g.strokeStyle='#6b4a10';g.lineWidth=1;for(let y=18;y<58;y+=8){g.beginPath();g.moveTo(48-(y-6)*.58,y+hy);g.lineTo(48+(y-6)*.58,y+hy);g.stroke()}
 if(mc){// mask over the face
  E2(g,48,38+hy,15,13,mc);E2(g,42,35+hy,3,2.5,'#111');E2(g,54,35+hy,3,2.5,'#111');
  if(mask=='comedy'){g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(48,40+hy,6,.2,Math.PI-.2);g.stroke()}else{g.strokeStyle='#111';g.lineWidth=2;g.beginPath();g.arc(48,49+hy,6,Math.PI+.3,-.3);g.stroke();g.fillStyle='#00f0ff';g.fillRect(41,39+hy,2,5)}}
 else{E2(g,48,34+hy,11,7,'#fff');E2(g,48,34+hy,5,5,rg?'#ff0040':'#1a1a1a');E2(g,48,34+hy,2,2,'#fff');for(let k=0;k<8;k++){const a=k*.785;LN(g,[48+Math.cos(a)*13,34+hy+Math.sin(a)*9,48+Math.cos(a)*17,34+hy+Math.sin(a)*12],'#fff7a0',1)}}
 if(m=='atk')for(let k=0;k<5;k++)b7spark(g,14+k*17,8+(k%2)*6,3,'#FFD400');
 if(m=='death')for(let k=0;k<5;k++)b7spark(g,18+k*15,16+(k%2)*8,3,'#fff');
 if(rg)b7tear(g,f+41,3)}
// ---------------- frame sets ----------------
const B7DRAW={fat:b7fat,toasty:b7toasty,triggered:b7trig,blankey:b7blankey,nit:b7nit};
function b7frame(fn,o){const[c,g]=b7c();fn(g,o);b7ink(g);if(o.rage||o.m=='hurt')b7split(g,o.m=='hurt'?3:2);return c}
function b7set(fn,extra={}){const S={};for(const rage of[0,1]){const k=rage?'rage':'base',mk2=(m,f)=>b7frame(fn,Object.assign({m,f,rage},extra));
  S[k]={idle:[mk2('idle',0),mk2('idle',1)],move:[mk2('move',0),mk2('move',1)],atk:[mk2('atk',0),mk2('atk',1)],hurt:[mk2('hurt',0)],death:[mk2('death',0),mk2('death',1)]}}return S}
const B7CAN={};for(const id in B7DRAW)B7CAN[id]=b7set(B7DRAW[id]);
B7CAN.blankey.shield=b7set(b7blankey,{shield:1}).base;
B7CAN.nit.comedy=b7set(b7nit,{mask:'comedy'}).base;B7CAN.nit.tragedy=b7set(b7nit,{mask:'tragedy'}).rage;
const B7TEX={};for(const id in B7CAN){B7TEX[id]={};for(const k in B7CAN[id]){B7TEX[id][k]={};for(const m in B7CAN[id][k])B7TEX[id][k][m]=B7CAN[id][k][m].map(b7tex)}}
// pick the frame for a boss this render frame
function bossTex(e,t){const S=B7TEX[e.B.id];if(!S)return null;
 if(e.freed){if(e.freedAt==null)e.freedAt=t;const dt=t-e.freedAt;if(dt<1100)return S.base.death[((dt/160)|0)%2];return null}
 let set=e.rage?S.rage:S.base;if(e.shielded&&S.shield)set=S.shield;else if(e.mask&&S[e.mask])set=S[e.mask];
 const fr=k=>set[k][((t/(k=='move'?110:k=='atk'?90:420))|0)%set[k].length];
 if((e.hurtT||0)>0&&(e.hit||0)<=0)return fr('hurt');
 if((e.atkT||0)>0||e.windup>0||e.charge)return fr('atk');
 if((e.spdNow||0)>.35)return fr('move');return fr('idle')}
