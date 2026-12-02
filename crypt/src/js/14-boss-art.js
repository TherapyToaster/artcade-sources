// ---- HD FAT COTY: souped-up motorized wheelchair (twin rocket boosters, gold spoke wheels, safety flag, cup holder soda),
// FAT cap, gold shades, pink BIG shirt. Same look as the No Signal Skullz boss, repainted for the Crypt at 128x128 native.
// frames: i0 i1 (idle), m0 m1 (rolling), a (pizza throw), d (soda geyser), s (stunned), r0 r1 (RAM: max boost + rage brows)
const _E=(g,x,y,rx,ry,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),0,0,TAU);g.fill()};
const _RR=(g,x,y,w,h,r,col)=>{g.fillStyle=col;g.beginPath();g.roundRect?g.roundRect(x,y,w,h,r):g.rect(x,y,w,h);g.fill()};
const _LN=(g,pts,col,w=2)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.stroke()};
function _flame(g,x,y,len,w){const c=['#fff7a0','#ffd400','#ff8a00','#ff2a00'];for(let k=0;k<4;k++){const L=len*(1-k*.2),W=w*(1-k*.22);g.fillStyle=c[3-k];g.beginPath();g.moveTo(x-W,y);g.quadraticCurveTo(x,y+L*1.1,x+W,y);g.fill()}}
function _wheel(g,cx,cy,rx,ry,spin,rim){_E(g,cx,cy,rx+2,ry+2,'#151517');_E(g,cx,cy,rx,ry,'#2b2b31');_E(g,cx,cy,rx-2,ry-3,'#0c0c0e');
 g.strokeStyle='#c9ccd6';g.lineWidth=1;for(let k=0;k<6;k++){const a=spin+k*Math.PI/3;g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+Math.cos(a)*(rx-2),cy+Math.sin(a)*(ry-3));g.stroke()}
 g.strokeStyle=rim;g.lineWidth=1.6;g.beginPath();g.ellipse(cx,cy,rx-1,ry-1.5,0,0,TAU);g.stroke();_E(g,cx,cy,2,3,rim)}
function fatPaint(g,o){const xl=o.xl,m=o.m,f=o.f||0,rg=xl||m=='ram';const bob=(m=='move'||m=='idle'||m=='ram')&&f?1:0,sp=(m=='move'||m=='ram'?f*.5:f*.25);
 const shirt=xl?'#7a2cff':'#f8387f',belly=xl?'#9a5cff':'#ff5a96';
 const fl=m=='ram'?(f?24:20):m=='move'?(f?14:11):m=='atk'||m=='soda'?8:m=='stun'?0:(f?5:4);
 // flag pole (XL: siren)
 _LN(g,[84,40,88,8],'#c9ccd6',1.5);if(xl){_E(g,88,8,5,4,f?'#ff0040':'#ff8a00');g.fillStyle='#fff';g.fillRect(86,6,2,2)}else{g.fillStyle='#ff8a00';g.beginPath();g.moveTo(88,7);g.lineTo(74,12+f);g.lineTo(88,17);g.fill()}
 _wheel(g,16,74,10,18,sp*TAU,'#e3b303');_wheel(g,80,74,10,18,-sp*TAU,'#e3b303');
 for(const bx of[4,80]){_RR(g,bx,30,12,20,4,'#c9ccd6');g.fillStyle='#e3b303';g.fillRect(bx,34,12,2);g.fillRect(bx,43,12,2);_RR(g,bx+2,49,8,4,1,'#3a3d46');g.fillStyle='#ffffff66';g.fillRect(bx+2,31,2,16)}
 if(fl){_flame(g,10,53,fl,5);_flame(g,86,53,fl,5)}else{_E(g,10,58,5,6,'#777');_E(g,86,54,6,7,'#888')}
 _RR(g,22,58,52,8,3,'#c9ccd6');_RR(g,24,66,48,10,3,shirt);g.fillStyle='#ffffff44';g.fillRect(26,67,44,2);
 _RR(g,30,76,36,5,2,'#9aa0ad');_LN(g,[34,81,30,92],'#9aa0ad',2);_LN(g,[62,81,66,92],'#9aa0ad',2);
 _E(g,30,92,4,3,'#151517');_E(g,66,92,4,3,'#151517');_E(g,30,92,1.5,1.5,'#e3b303');_E(g,66,92,1.5,1.5,'#e3b303');
 _RR(g,37,80,22,7,1,'#e3b303'); // plate (text drawn later)
 const by=bob;_E(g,48,58+by,25,20,shirt);_E(g,48,62+by,18,13,belly);g.fillStyle='#ffffff55';g.fillRect(33,48+by,6,2);
 _RR(g,18,52,10,5,2,'#c9ccd6');_RR(g,68,52,10,5,2,'#c9ccd6');_LN(g,[73,52,73,45],'#222',2);_E(g,73,44,2.5,2.5,'#ff0040');
 // left arm: soda cup (raised + spraying in soda mode), pizza slice up in throw mode
 if(m=='soda'){_LN(g,[30,50+by,20,30],'#f2c8a8',6);_RR(g,13,18,11,14,2,'#c81020');g.fillStyle='#fff';g.fillRect(15,22,7,3);_LN(g,[20,18,24,8],'#fff',1.5);
  g.fillStyle='#f8387f';for(let k=0;k<5;k++){_E(g,24+k*3,6-k*1.5+(k%2),2,2,k%2?'#ff8ac0':'#f8387f')}}
 else{_RR(g,17,40,10,13,2,'#c81020');g.fillStyle='#fff';g.fillRect(19,44,6,3);_LN(g,[24,40,26,32],'#fff',1.5);
  if(m=='atk'){_LN(g,[30,50+by,22,30],'#f2c8a8',6);g.fillStyle='#ffd400';g.beginPath();g.moveTo(14,20);g.lineTo(30,18);g.lineTo(22,34);g.fill();g.fillStyle='#c8862a';g.fillRect(14,18,16,3);g.fillStyle='#ff2045';g.fillRect(19,23,3,3);g.fillRect(24,22,2,2)}
  else _LN(g,[28,50+by,24,46],'#f2c8a8',6)}
 _LN(g,[68,50+by,73,47],'#f2c8a8',6);
 if(m!='atk'&&m!='soda'){_RR(g,36,64+by,24,5,1,'#d8ab59');g.fillStyle='#8a5a20';g.fillRect(38,65+by,20,1)}
 const hy=24+by+(m=='stun'?2:0);_E(g,48,hy+4,17,15,'#f2c8a8');_E(g,48,hy+12,15,9,'#f2c8a8');_E(g,33,hy+6,3,4,'#e8b896');_E(g,63,hy+6,3,4,'#e8b896');
 // FAT cap
 const cy=hy-6;_E(g,48,cy,16,9.6,'#13204a');g.fillStyle='#13204a';g.fillRect(32,cy-1,32,4);_RR(g,30,cy+1,44,5,2,'#0a1430');g.fillStyle='#ffffff33';g.fillRect(38,cy-7,8,2);
 // eyes: gold shades / X eyes when stunned
 if(m=='stun'){for(const x of[41,55]){_LN(g,[x-3,hy+1,x+3,hy+5],'#111',1.6);_LN(g,[x+3,hy+1,x-3,hy+5],'#111',1.6)}}
 else{g.fillStyle='#111';g.fillRect(33,hy,30,2);_RR(g,33,hy,14,9,3,'#d8ab59');_RR(g,49,hy,14,9,3,'#d8ab59');g.fillStyle='#ffffffaa';g.fillRect(36,hy+2,5,2);g.fillRect(52,hy+2,5,2);g.fillStyle='#00000044';g.fillRect(33,hy+6,30,3)}
 if(rg&&m!='stun'){_LN(g,[35,hy-3,45,hy+1],'#111',2.2);_LN(g,[61,hy-3,51,hy+1],'#111',2.2)}
 _E(g,48,hy+17,6,4,'#6b4a32');
 if(m=='atk'||m=='ram'||m=='soda'){_E(g,48,hy+12,6,4,'#111');g.fillStyle='#fff';g.fillRect(44,hy+9,8,2)}else if(m=='stun'){_E(g,48,hy+12,3,3,'#111')}else{g.fillStyle='#111';g.fillRect(43,hy+12,10,2)}
 return{hy,cy,by}}
function fatFrameHD(name,o){const S=4/3;let meta;const c=mkc(128,128),g=c.getContext('2d');g.save();g.scale(S,S);meta=fatPaint(g,o);g.restore();
 const id=g.getImageData(0,0,128,128),u=new Uint32Array(id.data.buffer),P=new PB(128,128);for(let i=0;i<u.length;i++)P.d[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0;
 autoShade(P,v=>v===u32('#fff7a0')||v===u32('#ffd400')&&false);
 const T=(s,x,y,col)=>P.text(s,Math.round(x-text5w(s)/2),Math.round(y),col);
 T('FAT',48*S,(meta.cy-7)*S,'#ffffff');T(o.xl?'XL':'BIG',48*S,(56+meta.by)*S,o.xl?'#e8ffff':'#fff2f6');T(o.xl?'FAT 2':'FAT 1',48*S,81.5*S,'#111111');
 if(!o.xl){P.text('BIG',Math.round(77*S),Math.round(10.5*S+(o.f||0)),'#111111')}
 if(o.m=='stun'){for(let k=0;k<3;k++){const x=Math.round((30+k*18)*S),y=Math.round((meta.hy-22+(k%2)*4)*S);for(let i=-3;i<=3;i++){P.set(x+i,y,'#ffd400');P.set(x,y+i,'#ffd400')}}}
 P.outline(INK);if(o.xl&&o.f)P.tear(40+(o.m=='ram'?10:0),3,3);return P.reg(name)}
function buildBossArt(){for(const v of[0,1]){const xl=!!v,b='fat'+v+'_';
 fatFrameHD(b+'i0',{xl,m:'idle',f:0});fatFrameHD(b+'i1',{xl,m:'idle',f:1});fatFrameHD(b+'m0',{xl,m:'move',f:0});fatFrameHD(b+'m1',{xl,m:'move',f:1});
 fatFrameHD(b+'a',{xl,m:'atk'});fatFrameHD(b+'d',{xl,m:'soda',f:v});fatFrameHD(b+'s',{xl,m:'stun'});fatFrameHD(b+'r0',{xl,m:'ram',f:0});fatFrameHD(b+'r1',{xl,m:'ram',f:1})}}
buildBossArt();
function bossFrame(e){const t=e.anim;switch(e.st){case'stun':return's';case'ram':return t%4<2?'r1':'r0';case'aim':return t%6<3?'r1':'r0';case'throw':return 'a';case'soda':return 'd';
 case'idle':return t%16<8?'m0':'m1';default:return t%30<15?'i0':'i1'}}
