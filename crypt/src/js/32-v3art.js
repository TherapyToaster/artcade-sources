// ---- v0.3 art: new item + weapon icons, per-floor enemies, destructible props, blank/portal pickups (all procedural HD) ----
function icon(name,w,h,fn){const P=new PBX(w,h);fn(P);P.outline(INK);return P.reg(name)}
const II=(k,fn)=>icon('i_'+k,24,24,fn);
II('jam',P=>{P.box(5,9,14,13,'#c81040',3);P.box(4,5,16,5,'#f4f1e8',1);P.rect(7,13,10,5,'#f4f1e8');P.ell(12,15.5,2.6,2.2,'#ff2045');P.rect(11,12,2,1,'#48e070');P.rect(6,10,2,6,'#ff6a90')});
II('crumbs',P=>{for(const[x,y,r]of[[6,17,3],[12,19,2.5],[17,16,3.2],[9,12,2]])P.ell(x,y,r,r*.8,'#d88a2a');P.tri(11,13,15,13,13,3,'#ff8a00');P.tri(12,13,14,13,13,7,'#ffd400')});
II('coffee',P=>{P.box(6,7,12,15,'#6b4a32',2);P.rect(6,12,12,4,'#f4f1e8');P.rect(8,8,3,3,'#9be7ff');P.rect(12,9,3,3,'#9be7ff');P.line(14,7,17,1,'#48e070',2);P.rect(5,5,14,2,'#c9ccd6')});
II('magnet',P=>{P.box(3,4,7,15,'#ff2045',1);P.box(14,4,7,15,'#ff2045',1);P.box(3,14,18,7,'#ff2045',3);P.rect(3,3,7,4,'#c9ccd6');P.rect(14,3,7,4,'#c9ccd6');P.set(20,10,'#ffd400');P.set(1,10,'#ffd400')});
II('crt',P=>{P.box(3,4,18,16,'#5c6570',3);P.rect(6,7,12,9,'#00a8c0');for(let y=8;y<16;y+=2)P.rect(6,y,12,1,'#0b6a80');P.rect(8,9,3,2,'#e8ffff');P.rect(9,20,6,2,'#3a3e4a')});
II('cheese',P=>{P.box(3,12,18,6,'#e0a050',2);P.rect(3,10,18,3,'#ffd400');P.rect(6,13,2,3,'#ffd400');P.rect(14,13,2,4,'#ffd400');P.box(3,5,18,6,'#e8b060',2);P.rect(5,7,3,1,'#8a5a20');P.rect(13,6,3,1,'#8a5a20')});
II('spork',P=>{P.line(5,20,13,11,'#c9ccd6',2);P.ell(16,8,5,4.5,'#e8ecf2');P.rect(15,2,1,4,'#e8ecf2');P.rect(18,2,1,4,'#e8ecf2');P.rect(13,3,1,3,'#e8ecf2')});
II('slipper',P=>{P.ell(12,15,10,6,'#f8387f');P.ell(9,12,6,4.5,'#ffb0d0');for(const[x,y]of[[5,11],[8,9],[12,10],[10,13]])P.set(x,y,'#ffffff');P.ell(19,14,2,2,'#ff8ac0')});
II('sourdough',P=>{P.box(6,7,12,15,'#bfe8f0',2);P.rect(7,12,10,9,'#f4e8c8');for(const[x,y]of[[9,15],[13,17],[11,19]])P.ell(x,y,1.2,1.2,'#d8c8a0');P.box(5,4,14,4,'#8a5a2b',1)});
II('hotsauce',P=>{P.box(7,9,10,13,'#ff2045',3);P.rect(10,3,4,7,'#ff2045');P.rect(10,2,4,2,'#ffd400');P.rect(8,13,8,5,'#f4f1e8');P.tri(10,17,14,17,12,13,'#ff8a00')});
II('rack',P=>{P.box(3,17,18,4,'#5c6570',1);for(const x of[5,12]){P.box(x,5,7,13,'#e0a050',2);P.rect(x+1,7,5,9,'#f6d36b')}P.rect(3,15,18,1,'#c9ccd6')});
II('firewall',P=>{for(let y=10;y<22;y+=4)for(let x=2+(y%8?0:4);x<22;x+=8)P.box(x,y,7,3,'#c8502a',1);P.tri(6,10,10,10,8,3,'#ff8a00');P.tri(13,10,18,10,15,1,'#ffd400');P.tri(14,10,17,10,15,5,'#fff7a0')});
II('wifi',P=>{for(const[r,c]of[[10,'#00f0ff'],[7,'#48e070'],[4,'#ffd400']]){P.ell(12,18,r,r,c,{flat:1,clip:(x,y)=>y<17-((10-r)/3)});P.ell(12,18,r-2,r-2,'#000000',{flat:1,clip:(x,y)=>y<17})}P.ell(12,18,2,2,'#ffffff')});
II('kernel',P=>{P.ell(12,13,7,6,'#ffd400');P.ell(10,10,4,3.5,'#fff2a8');P.ell(15,15,3,2.6,'#f4f1e8');for(const[a,b]of[[3,4],[20,3],[2,20],[21,19]])P.set(a,b,'#ff8a00');P.rect(11,19,3,3,'#c8862a')});
II('timer',P=>{P.ell(12,13,8,8,'#c9ccd6');P.ell(12,13,6,6,'#f4f1e8');P.rect(10,2,4,3,'#ff2045');P.line(12,13,12,8,INK);P.line(12,13,15,15,INK);P.set(12,13,'#ff2045')});
II('pixel',P=>{P.box(3,3,18,18,'#24202e',2);P.rect(10,10,4,4,'#ff2bd6');P.rect(14,10,2,2,'#00f0ff');P.rect(6,6,2,2,'#4a4458');P.tear(10,2,3)});
II('steam',P=>{for(const[x,y,r]of[[8,15,5],[14,12,6],[17,17,4],[10,8,3.5]])P.ell(x,y,r,r*.85,'#e8eef8');P.rect(5,20,14,2,'#9aa4b8')});
II('cape',P=>{P.tri(12,2,2,22,22,22,'#ffd400');P.tri(12,6,7,22,17,22,'#f6d36b');P.rect(9,2,6,3,'#c8862a');for(const x of[6,12,18])P.set(x,19,'#c8862a')});
II('goldtoast',P=>{P.box(4,4,16,17,'#c8862a',5);P.box(6,7,12,12,'#ffd400',3);P.rect(8,9,3,2,'#fff7a0');P.set(17,5,'#ffffff');P.set(3,12,'#fff7a0')});
II('nda',P=>{P.box(5,2,14,20,'#f4f1e8',1);for(let y=5;y<14;y+=3)P.rect(7,y,10,1,'#9aa4b8');P.line(7,18,10,16,'#1e2a55');P.line(10,16,13,19,'#1e2a55');P.line(13,19,17,16,'#1e2a55');P.ell(16,6,2.5,2.5,'#ff2045')});
// weapon icons (24x16 native)
const WI=(k,fn)=>icon('w_'+k,24,16,fn);
WI('toastgun',P=>{P.box(2,5,16,7,'#5c6570',2);P.rect(17,6,5,5,'#3a3e4a');P.box(5,2,6,4,'#e0a050',1);P.box(11,2,5,4,'#e0a050',1);P.box(4,11,4,4,'#6b4a20',1)});
WI('beam',P=>{P.box(2,5,18,5,'#7a2cff',2);P.rect(19,6,4,3,'#00f0ff');P.rect(5,4,8,1,'#ff2bd6');P.box(5,9,4,6,'#3b1a70',1);P.set(22,7,'#ffffff')});
WI('crumbler',P=>{P.box(2,4,13,9,'#c8502a',3);P.rect(14,5,8,6,'#5c6570');P.ell(6,8,2.4,2.4,'#ffd400');P.box(4,12,4,3,'#6b4a20',1)});
WI('bagel',P=>{P.ell(12,8,9,7,'#d8a050');P.ell(12,8,3,2.4,'#000000',{flat:1});for(const[x,y]of[[7,5],[15,4],[17,9],[8,11]])P.set(x,y,'#f4f1e8')});
// pickups: blank (glitched toast), weapon crate glow handled in render, glitch portal (suspicious link)
icon('pk_blank',16,16,P=>{P.box(2,2,12,12,'#c8862a',4);P.box(4,4,8,8,'#f6d36b',2);P.rect(5,7,6,1,'#ff2bd6');P.rect(6,9,5,1,'#00f0ff');P.tear(6,2,1)});
icon('pk_blank_s',12,12,P=>{P.box(1,1,10,10,'#c8862a',3);P.box(3,3,6,6,'#f6d36b',1);P.rect(3,6,6,1,'#ff2bd6')});
for(let f=0;f<2;f++)icon('portal_'+f,40,40,P=>{P.ell(20,20,18,18,'#1e2a55');P.ell(20,20,15,15,f?'#ff2bd6':'#00f0ff');P.ell(20,20,11,11,'#0b0a0f',{flat:1});P.text('?',18,18,'#ffd400');for(let i=0;i<12;i++){const a=i*TAU/12+f*.26;P.set(20+Math.cos(a)*17,20+Math.sin(a)*17,i%2?'#ffd400':'#ffffff')}});
// ---- per-floor enemies ----
function enemyArt3(){
 // REPLY GUY (F2+): angry speech bubble with legs, holds a quill blaster; 2 walk frames + "talking" frame
 for(let f=0;f<3;f++){const P=new PBX(30,30);const l=f==1?1:0;P.box(9+l,23,3,5,'#3a4f9a',1);P.box(17-l,23,3,5,'#3a4f9a',1);
  P.box(4,3,22,17,'#f4f8ff',6);P.tri(9,18,15,18,7,25,'#f4f8ff');P.rect(8,8,4,3,INK);P.rect(17,8,4,3,INK);P.set(9,8,'#ff2045');P.set(18,8,'#ff2045');P.line(7,6,12,8,INK);P.line(22,6,17,8,INK);
  if(f==2)P.ell(15,15,3,2,'#ff2045');else for(const x of[11,15,19])P.rect(x,14,2,2,'#3a4f9a');P.line(25,14,29,9,'#ffd400',2);P.outline(INK);P.reg('e_replyguy_'+f)}
 // POP-UP AD (F2/F4): a browser window that flickers between ads
 for(let f=0;f<2;f++){const P=new PBX(32,28);P.box(2,3,28,22,'#d8dce6',1);P.rect(2,3,28,5,'#1e2a55');P.rect(24,4,4,3,'#ff2045');P.set(25,5,'#ffffff');P.set(26,5,'#ffffff');
  P.rect(4,10,24,13,f?'#ffd400':'#ff2bd6');P.text(f?'WIN!':'AD!',f?6:9,14,f?'#ff2045':'#ffffff');P.rect(4,8,10,1,'#9aa4b8');P.outline(INK);P.reg('e_popup_'+f)}
 // LINT BUNNY (F3): fluffy grey hopper
 for(let f=0;f<2;f++){const P=new PBX(22,22);const s=f?1:0;P.ell(11,14+s,8,6.5-s,'#a8a2b8');for(const[x,y]of[[6,12],[14,11],[9,16],[16,15]])P.ell(x,y+s,2.2,2,'#c8c2d8');
  P.tri(5,10,8,1+s*2,10,10,'#a8a2b8');P.tri(12,10,15,1+s*2,17,10,'#a8a2b8');P.set(8,5+s,'#ff8ac0');P.set(14,5+s,'#ff8ac0');P.rect(8,12+s,2,2,'#ff2045');P.rect(13,12+s,2,2,'#ff2045');P.outline(INK);P.reg('e_lint_'+f)}
 // SOCK PUPPET (F3/F4): striped sock with button eyes and a lint slingshot
 for(let f=0;f<3;f++){const P=new PBX(28,32);const b=f==1?1:0;
  P.box(8,3+b,12,22,'#f4f1e8',4);for(let y=6;y<24;y+=5)P.rect(8,y+b,12,2,'#ff2045');P.box(8,22+b,17,7,'#f4f1e8',3);P.rect(20,22+b,5,2,'#ff2045');
  P.ell(11,8+b,2.2,2.2,'#1e2a55');P.ell(17,8+b,2.2,2.2,'#00f0ff');P.set(11,8+b,'#ffffff');P.set(17,8+b,'#ffffff');P.rect(10,13+b,8,f==2?3:1,INK);P.line(21,12,26,8,'#8a5a2b',2);P.line(26,8,26,4,'#8a5a2b',1);P.outline(INK);P.reg('e_sock_'+f)}
 // TOAST DRONE (F4): flying toaster with rotor + toast bombs
 for(let f=0;f<2;f++){const P=new PBX(32,26);P.rect(f?4:8,2,f?24:16,2,'#c9ccd6');P.rect(15,3,2,5,'#5c6570');P.box(5,8,22,13,'#b9c2cc',4);P.rect(7,9,18,2,'#eef4fa');
  P.rect(9,7,5,3,'#e0a050');P.rect(18,7,5,3,'#e0a050');P.rect(8,13,5,3,INK);P.rect(19,13,5,3,INK);P.rect(9,14,3,1,'#ff8a00');P.rect(20,14,3,1,'#ff8a00');P.rect(12,19,8,3,'#ff2045');P.outline(INK);P.reg('e_drone_'+f)}
 // FORK KNIGHT (F4): fork-helmeted charger; walk x2, charge
 for(let f=0;f<3;f++){const P=new PBX(30,32);const ch=f==2,o=f==1?1:-1;
  P.box(9+o,24,4,6,'#5c6570',1);P.box(17-o,24,4,6,'#5c6570',1);P.box(7,14,16,12,'#8a90a0',3);P.rect(9,16,12,2,'#c9ccd6');
  P.box(9,6+(ch?2:0),12,10,'#c9ccd6',3);for(const x of[10,14,18])P.rect(x,0+(ch?2:0),2,7,'#e8ecf2');P.rect(11,10+(ch?2:0),8,2,INK);P.rect(12,10+(ch?2:0),2,1,'#ff2045');P.rect(16,10+(ch?2:0),2,1,'#ff2045');
  P.line(23,18,29,ch?16:10,'#e8ecf2',2);P.outline(INK);P.reg('e_fork_'+f)}
}
enemyArt3();
{const _ef=enemyFrame;enemyFrame=function(e){const t=GS.t+((e.x*7+e.y*3)|0);switch(e.t){
 case'replyguy':case'sock':return 'e_'+e.t+'_'+(e.say&&e.say.t<20?2:(Math.abs(e.vx)+Math.abs(e.vy)>.05||e.moving)?(t>>3)%2:0);
 case'popup':return 'e_popup_'+((t>>4)%2);case'lint':return 'e_lint_'+(e.hopT>0?1:0);case'drone':return 'e_drone_'+((t>>1)%2);
 case'fork':return 'e_fork_'+(e.st=='run'?2:(t>>3)%2)}return _ef(e)}}
// ---- props (native 32 wide; logical 16) ----
function propArt(){
 icon('p_crate',32,32,P=>{P.box(3,7,26,22,'#8a5a2b',2);P.rect(5,9,22,1,'#b07a40');P.line(6,10,26,27,'#6b4a20',2);P.line(26,10,6,27,'#6b4a20',2);P.rect(3,17,26,2,'#5a3a18')});
 icon('p_vend',32,44,P=>{P.box(3,2,26,40,'#c81020',3);P.rect(6,5,15,26,'#141c34');for(let r=0;r<4;r++)for(let c=0;c<3;c++)P.rect(7+c*5,7+r*6,3,4,['#48e070','#ffd400','#00f0ff','#ff8ac0'][(r+c)%4]);
  P.rect(23,6,4,6,'#ffd400');P.rect(23,14,4,2,INK);P.rect(23,18,4,2,INK);P.rect(7,34,14,4,'#0b0a0f');P.rect(5,3,22,1,'#ff6a70');P.text('SODA',6,0,'#ffffff')});
 icon('p_screen',32,32,P=>{P.box(2,4,28,19,'#3a3e4a',2);P.rect(4,6,24,15,'#06222a');for(let y=7;y<20;y+=2)P.rect(4,y,24,1,'#0b3a44');P.text('NO',6,9,'#00f0ff');P.rect(13,23,6,4,'#5c6570');P.box(8,27,16,3,'#3a3e4a',1)});
 icon('p_table',32,32,P=>{P.box(2,9,28,9,'#a0703a',2);P.rect(3,10,26,1,'#d0a060');P.box(4,17,3,11,'#6b4a20',1);P.box(25,17,3,11,'#6b4a20',1);P.rect(10,12,4,2,'#f4f1e8');P.rect(18,11,3,3,'#ff2045')});
 icon('p_tableF',32,32,P=>{P.box(1,3,30,24,'#8a5a2b',2);for(let x=5;x<30;x+=7)P.rect(x,4,1,22,'#6b4a20');P.box(4,0,4,5,'#6b4a20',1);P.box(24,0,4,5,'#6b4a20',1);P.rect(1,26,30,2,'#4b2e16')});
 icon('p_barrel',32,32,P=>{P.box(7,4,18,25,'#48e070',5);P.rect(7,9,18,2,'#c9ccd6');P.rect(7,22,18,2,'#c9ccd6');P.tri(12,19,20,19,16,12,'#ffd400');P.rect(15,14,2,3,INK);P.set(15,18,INK);P.rect(10,5,4,2,'#a8ffc0')});
 icon('p_terminal',32,32,P=>{P.box(4,3,24,20,'#5c6570',2);P.rect(7,6,18,12,'#06280f');for(let y=8;y<17;y+=3)P.rect(9,y,8+((y*5)%7),1,'#48e070');P.box(3,22,26,7,'#3a3e4a',1);for(let x=5;x<27;x+=3)P.rect(x,24,2,1,'#9aa4b8')})}
propArt();
