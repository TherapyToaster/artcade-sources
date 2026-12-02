// ---- v0.3 bosses (128x128 native = 64 logical, same pipeline as Fat Coty: vector paint -> alpha threshold -> auto shade -> ink) ----
// frames per boss: i0 i1 (idle), a (attack), x (special), s (stunned / staggered)
function bossHD(name,paint,o,post){const c=mkc(128,128),g=c.getContext('2d');paint(g,o);const id=g.getImageData(0,0,128,128),u=new Uint32Array(id.data.buffer),P=new PB(128,128);
 for(let i=0;i<u.length;i++)P.d[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0;autoShade(P);if(post)post(P,o);P.outline(INK);return P.reg(name)}
const _P=(g,pts,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);g.closePath();g.fill()};
function cotyFace(g,cx,cy,r,o){// shared Coty head: skin, FAT-style cap, gold shades
 _E(g,cx,cy,r,r*.92,o.skin||'#f2c8a8');_E(g,cx-r+1,cy+3,3,4,'#e8b896');_E(g,cx+r-1,cy+3,3,4,'#e8b896');
 _E(g,cx,cy-r*.45,r*.95,r*.55,'#13204a');g.fillStyle='#13204a';g.fillRect(cx-r*.95,cy-r*.5,r*1.9,r*.35);_RR(g,cx-r*1.05,cy-r*.22,r*2.2,5,2,'#0a1430');
 g.fillStyle='#111';g.fillRect(cx-r*.8,cy+1,r*1.6,2);_RR(g,cx-r*.8,cy,r*.72,9,3,'#d8ab59');_RR(g,cx+r*.08,cy,r*.72,9,3,'#d8ab59');g.fillStyle='#ffffffaa';g.fillRect(cx-r*.65,cy+2,5,2);g.fillRect(cx+r*.22,cy+2,5,2)}
// TRIGGERED COTY: red-faced, steaming, fists up, hovering on a glitch cloud
function trigPaint(g,o){const m=o.m,f=o.f||0,b=f?1:0;
 for(let i=0;i<6;i++)_E(g,30+i*14,112+((i+f)%2)*2,11,6,i%2?'#ff2bd6':'#7a2cff');
 _E(g,64,86+b,31,24,'#d81830');_E(g,64,92+b,20,13,'#ff4050');_RR(g,46,100,36,8,3,'#a01020');
 const up=m=='a'||m=='x';for(const s of[-1,1]){const ax=64+s*30,ay=up?52:84;_LN(g,[64+s*22,78+b,ax,ay],'#d81830',10);_E(g,ax,ay,7,7,'#f2c8a8')}
 cotyFace(g,64,48+b,22,{skin:m=='s'?'#f2c8a8':'#ff9a8a'});_E(g,48,60+b,5,3,'#ff5060');_E(g,80,60+b,5,3,'#ff5060');
 if(m=='s'){_E(g,64,64+b,4,3,'#111')}else if(m=='a'||m=='x'){_E(g,64,64+b,8,6,'#111');g.fillStyle='#fff';g.fillRect(57,59+b,14,3)}else{g.fillStyle='#111';g.fillRect(55,63+b,18,3);g.fillStyle='#fff';for(let x=56;x<72;x+=4)g.fillRect(x,63+b,2,2)}
 _LN(g,[47,42+b,59,47+b],'#111',3);_LN(g,[81,42+b,69,47+b],'#111',3);
 for(const s of[-1,1])for(let k=0;k<3;k++)_E(g,64+s*(30+k*7+f*2),40-k*6-f*2,4+k,4+k,k%2?'#e8eef8':'#ffffff')}
// YELLOW BLANKEY: a quilted blanket ghost with a cape that spreads to wrap
function blankPaint(g,o){const m=o.m,f=o.f||0;const w=m=='x'?40:m=='a'?36:32;
 if(m=='a'||m=='x'){_P(g,[64,30,4,64+f*3,18,104,40,90],'#e0b000');_P(g,[64,30,124,64+f*3,110,104,88,90],'#e0b000')}
 g.fillStyle='#ffd400';g.beginPath();g.moveTo(64-w,108);g.lineTo(64-w,52);g.quadraticCurveTo(64-w,14,64,14);g.quadraticCurveTo(64+w,14,64+w,52);g.lineTo(64+w,108);
 for(let i=0;i<=6;i++){const x=64+w-i*(2*w/6);g.quadraticCurveTo(x-w/12,(i+f)%2?118:104,x-w/6,108)}g.closePath();g.fill();
 g.strokeStyle='#c89a00';g.lineWidth=1.5;g.setLineDash([3,3]);for(let x=64-w+12;x<64+w;x+=16){g.beginPath();g.moveTo(x,30);g.lineTo(x,104);g.stroke()}for(let y=44;y<104;y+=16){g.beginPath();g.moveTo(64-w+4,y);g.lineTo(64+w-4,y);g.stroke()}g.setLineDash([]);
 const ey=m=='s'?50:46;for(const s of[-1,1]){_E(g,64+s*13,ey,7,m=='i'?4:9,'#1a1020');_E(g,64+s*13-2,ey-2,2,2,'#ffffff');if(m=='i')_RR(g,64+s*13-8,ey-6,16,4,2,'#ffd400')}
 if(m=='a'||m=='x'){_E(g,64,66,9,6,'#1a1020');g.fillStyle='#ff6a90';g.fillRect(60,68,8,3)}else _LN(g,[56,64,64,68,72,64],'#1a1020',2);
 _E(g,44,58,5,3,'#ffb0a0');_E(g,84,58,5,3,'#ffb0a0')}
// TOASTY COTY: a giant chrome toaster wearing Coty's cap + shades; toast pops on attack, coils glow
function toastyPaint(g,o){const m=o.m,f=o.f||0,pop=m=='a'?-22:m=='x'?-10:-4-f;
 for(const x of[40,74]){_RR(g,x,30+pop,22,30,6,'#e0a050');_RR(g,x+3,34+pop,16,22,4,'#f6d36b')}
 _RR(g,18,40,92,66,16,m=='x'?'#d8a0a0':'#c9d2dc');g.fillStyle='#eef4fa';g.fillRect(26,44,76,4);g.fillStyle='#1a1a22';g.fillRect(36,40,26,6);g.fillRect(70,40,26,6);
 _RR(g,108,56,10,22,3,'#5c6570');_RR(g,114,58,10,8,2,'#ff2045');
 _E(g,64,26+pop*.2,24,9,'#13204a');g.fillStyle='#13204a';g.fillRect(40,24+pop*.2,48,6);_RR(g,34,30+pop*.2,58,5,2,'#0a1430');
 g.fillStyle='#111';g.fillRect(34,58,60,3);_RR(g,34,56,28,13,4,'#d8ab59');_RR(g,66,56,28,13,4,'#d8ab59');g.fillStyle='#ffffffaa';g.fillRect(38,59,8,3);g.fillRect(70,59,8,3);
 if(m=='a'||m=='x'){_RR(g,48,76,32,10,4,'#111');g.fillStyle='#fff';g.fillRect(50,77,28,3)}else if(m=='s'){_E(g,64,80,5,4,'#111')}else{g.fillStyle='#111';g.fillRect(50,79,28,3)}
 g.fillStyle='#2a1410';g.fillRect(28,90,72,10);for(let x=30;x<98;x+=6){g.fillStyle=(x/6+f)%2?'#ff8a00':'#ff3a00';g.fillRect(x,92,4,6)}
 for(const x of[28,92]){_RR(g,x,104,10,10,3,'#3a3e4a')}}
// INSIDER NO THREAT: a firewall with a padlock-shield face (security parody), red alert when attacking
function insiderPaint(g,o){const m=o.m,f=o.f||0;const al=m=='a'||m=='x';
 for(let y=28;y<112;y+=10)for(let x=10+((y/10)%2)*9;x<118;x+=18){g.fillStyle=((x+y+f*10)%3)?(al?'#c8301a':'#b8502a'):(al?'#ff5a2a':'#d8703a');g.fillRect(x,y,16,8)}
 for(let x=14;x<118;x+=20)_P(g,[x,28,x+8,28,x+4,16-((x/20+f)%2)*6],al?'#ff2045':'#ff8a00');
 _P(g,[64,36,92,46,90,78,64,98,38,78,36,46],'#1e2a55');_P(g,[64,42,86,50,84,76,64,92,44,76,42,50],al?'#3a0a14':'#3a4f9a');
 _RR(g,52,58,24,20,3,'#ffd400');g.strokeStyle='#ffd400';g.lineWidth=4;g.beginPath();g.arc(64,58,8,Math.PI,0);g.stroke();
 _E(g,64,66,4,4,'#111');g.fillStyle='#111';g.fillRect(62,66,4,7);if(al){_E(g,64,66,2.2,2.2,'#ff2045')}else _E(g,64,66,1.5,1.5,'#00f0ff');
 _RR(g,98,8,18,10,3,'#c9ccd6');_E(g,101,13,3,3,m=='s'?'#333':'#ff2045');_LN(g,[107,18,107,28],'#5c6570',2)}
function insiderPost(P,o){P.text('NO THREAT',64-26,100,'#ffffff');if(o.m=='x'||o.m=='a'){P.tear(40,3,o.f?3:-3);P.tear(84,2,o.f?-2:2)}}
function trigPost(P,o){P.text('MAD',64-8,86,'#ffd400');if(o.m=='x')P.tear(50,4,4),P.tear(90,3,-3)}
function toastyPost(P,o){P.text('TOASTY',64-17,48,'#3a3e4a')}
function buildV3Bosses(){const defs={trig:[trigPaint,trigPost],blank:[blankPaint,null],toasty:[toastyPaint,toastyPost],insider:[insiderPaint,insiderPost]};
 for(const id in defs){const[pf,po]=defs[id];bossHD(id+'_i0',pf,{m:'i',f:0},po);bossHD(id+'_i1',pf,{m:'i',f:1},po);bossHD(id+'_a',pf,{m:'a',f:0},po);bossHD(id+'_a1',pf,{m:'a',f:1},po);
  bossHD(id+'_x',pf,{m:'x',f:0},po);bossHD(id+'_x1',pf,{m:'x',f:1},po);bossHD(id+'_s',pf,{m:'s',f:0},po)}}
buildV3Bosses();
