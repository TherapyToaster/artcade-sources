// ---- v0.5 art: Hover Crumbs, traps, and Coty's skull-collection mini-bosses (chrome / crystal / neon magenta) ----
II('hover',P=>{P.ell(12,16,9,4.5,'#3a2410',{flat:1,tone:1});for(const[x,y,r,c]of[[7,14,3,'#d88a2a'],[12,15,3.2,'#e0a050'],[17,14,2.8,'#f6d36b'],[10,11,2,'#c8862a']])P.ell(x,y,r,r*.8,c);
 P.ell(12,8,6,3,'#00f0ff',{flat:1,tone:2});P.rect(8,8,8,1,'#9be7ff');P.set(16,7,'#ffffff')});
function v5TrapArt(){
 icon('tr_spike_0',32,20,P=>{P.box(1,10,30,9,'#5c6570',2);P.rect(2,11,28,2,'#8a9098');for(const x of[5,11,17,23])P.box(x,12,4,5,'#3a3e4a',1)});
 icon('tr_spike_1',32,20,P=>{P.box(1,10,30,9,'#6a5040',2);P.rect(2,11,28,2,'#ff8a00');for(const x of[5,11,17,23]){P.box(x,6,4,11,'#c9ccd6',1);P.rect(x+1,6,2,2,'#ffd400')}});
 icon('tr_spike_2',32,24,P=>{P.box(1,14,30,9,'#5c6570',2);for(const x of[5,11,17,23]){P.tri(x,14,x+4,14,x+2,1,'#e8ecf0');P.rect(x+1,1,2,14,'#c9ccd6');P.set(x+2,1,'#ffd400')}});
 icon('tr_turret',28,24,P=>{P.box(0,4,10,16,'#6a7078',2);P.box(8,8,16,10,'#9aa4b0',3);P.rect(22,10,6,6,'#3a3e4a');P.ell(14,12,3,3,'#e0a050');P.rect(2,6,6,2,'#ff8a00')});
 icon('tr_slick',32,16,P=>{P.ell(16,9,14,6,'#f6d36b');P.ell(16,8,10,4,'#fff2a8',{flat:1,tone:3});P.rect(8,7,6,1,'#ffffff')});
 icon('tr_zap_0',32,32,P=>{P.box(2,2,28,28,'#1a1230',2);for(let i=4;i<28;i+=4)P.rect(i,4,2,24,'#2a1a48');P.rect(6,6,20,2,'#5a1f8a')});
 icon('tr_zap_1',32,32,P=>{P.box(2,2,28,28,'#00f0ff',2);P.rect(6,6,20,20,'#7a2cff');for(let i=0;i<8;i++)P.set(6+((i*7)%20),8+((i*5)%16),i%2?'#ffffff':'#ff2bd6');P.rect(14,4,4,24,'#9be7ff')});
 icon('tr_plate_0',32,16,P=>{P.box(2,3,28,11,'#4a4458',2);P.box(6,5,20,7,'#8a8494',2);P.rect(8,6,16,2,'#c9ccd6')});
 icon('tr_plate_1',32,16,P=>{P.box(2,3,28,11,'#3a2430',2);P.box(6,7,20,5,'#6a4050',1);P.rect(8,8,16,1,'#ff2045')});
 for(let f=0;f<3;f++){const P=new PBX(36,36);P.ell(18,18,16,16,'#e0a050');P.ell(18,18,12,12,'#f6d36b');
  const off=f*TAU/3;for(let i=0;i<6;i++){const a=off+i*TAU/6;P.rect(18+Math.cos(a)*8-1,18+Math.sin(a)*8-1,3,3,'#c8862a')}
  P.ell(18,18,4,4,'#8a5a2b');P.outline(INK);P.reg('tr_wheel_'+f)}
 icon('tr_crush_0',48,28,P=>{P.box(2,2,44,10,'#9aa4b0',3);P.rect(4,4,40,2,'#c9ccd6');for(let x=8;x<40;x+=8)P.rect(x,10,4,4,'#5c6570')});
 icon('tr_crush_1',48,28,P=>{P.box(2,8,44,10,'#c8502a',3);P.rect(4,10,40,2,'#ff8a00');for(let x=8;x<40;x+=8)P.rect(x,16,4,4,'#ffd400')});
 icon('tr_crush_2',48,28,P=>{P.box(2,16,44,10,'#9aa4b0',3);P.rect(2,14,44,3,'#ff8a00');P.rect(4,18,40,2,'#c9ccd6')});
 icon('e_bee_0',24,24,P=>{P.ell(12,13,8,6,'#ffd400');P.rect(8,10,8,6,'#0b0a0f');P.ell(12,13,7,5,'#ffd400');P.rect(10,9,2,8,INK);P.rect(14,9,2,8,INK);P.ell(8,8,5,3,'#e8ffff');P.ell(16,8,5,3,'#e8ffff');P.rect(6,12,2,2,INK);P.rect(16,12,2,2,INK)});
 icon('e_bee_1',24,24,P=>{P.ell(12,13,8,6,'#ffd400');P.rect(8,10,8,6,INK);P.ell(12,13,7,5,'#f6d36b');P.rect(10,9,2,8,INK);P.ell(7,7,6,2,'#e8ffff');P.ell(17,7,6,2,'#e8ffff')});
 icon('e_shardling_0',22,22,P=>{P.tri(11,2,20,18,2,18,'#4a2060');P.tri(11,4,16,16,6,16,'#7a2cff');P.set(9,10,'#e0b0ff')});
 icon('e_shardling_1',22,22,P=>{P.tri(11,3,19,17,3,17,'#5a1f8a');P.tri(11,5,15,15,7,15,'#c080ff')});
}
v5TrapArt();
// ---- mini-boss painter: canvas -> alpha threshold -> autoShade -> ink. Magenta/cyan rim light is painted in. ----
function miniHD(name,paint,o,W,H,post){W=W||96;H=H||96;const c=mkc(W,H),g=c.getContext('2d');paint(g,o||{});
 const id=g.getImageData(0,0,W,H),u=new Uint32Array(id.data.buffer),P=new PB(W,H);
 for(let i=0;i<u.length;i++)P.d[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0;autoShade(P);if(post)post(P,o||{});P.outline(INK);return P.reg(name)}
function v5Rim(g,x,y,rx,ry){_E(g,x-3,y,rx+3,ry+2,'#ff2bd6');_E(g,x+3,y,rx+3,ry+2,'#7a9aff')}
function v5Teeth(g,x,y,n,w,h,gap,col){for(let i=0;i<n;i++){_RR(g,x+i*(w+gap),y,w,h,1,col||'#e8e0f0');g.fillStyle='#ffffff';g.fillRect(x+i*(w+gap)+1,y+1,Math.max(1,w-2),2)}}
function v5Sockets(g,x,y,s,glow){_E(g,x-s*10,y,s*7,s*8,'#0a0810');_E(g,x+s*10,y,s*7,s*8,'#0a0810');if(glow){_E(g,x-s*10,y,s*3.5,s*4,glow);_E(g,x-s*11,y-s*2,s*1.4,s*1.2,'#ffffff')}
 else{_E(g,x-s*11,y-s*3,s*1.6,s*1.2,'#c080c0');_E(g,x+s*8,y-s*3,s*1.6,s*1.2,'#80a0e0')}}
function v5Nose(g,x,y,s){_E(g,x,y,s*4,s*5,'#0a0810')}
// -- RED-EYE CHROME: split gold-chrome / black, one burning orange eye --
function paintCyborg(g,o){const f=o.f||0,atk=o.m=='a',swap=o.m=='x',cx=48,cy=50;
 v5Rim(g,cx,cy,30,32);_E(g,cx,cy,28,30,'#1a1018');
 g.save();g.beginPath();g.rect(0,0,cx+1,96);g.clip();_E(g,cx,cy,28,30,swap?'#1a1018':'#c0a878');_E(g,cx-8,cy-10,12,10,swap?'#2a2030':'#f0e0b8');g.restore();
 g.save();g.beginPath();g.rect(cx,0,48,96);g.clip();_E(g,cx,cy,28,30,swap?'#c0a878':'#141018');_E(g,cx+10,cy-8,8,8,swap?'#f0e0b8':'#2a2038');g.restore();
 g.fillStyle='#ff2bd6';g.fillRect(cx-1,cy-22,2,48);
 v5Sockets(g,cx,cy-4,1,null);_E(g,cx-10,cy-4,8,9,'#0a0810');_E(g,cx-10,cy-4,5,6,atk?'#ffd400':'#ff4a1a');_E(g,cx-11,cy-6,2,2,'#ffffff');
 v5Nose(g,cx,cy+10,1);v5Teeth(g,cx-16,cy+20,7,3.5,6,1,swap?'#c0a878':'#d8d0c0');
 _E(g,cx,cy+32,16,8,swap?'#c0a878':'#2a2030')}
// -- RED STOGIE: glossy red skull, forehead bolts, cigar --
function paintStogie(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=50;
 v5Rim(g,cx,cy,30,32);_E(g,cx,cy,28,30,'#9a1020');_E(g,cx-6,cy-8,16,12,'#d83040');_E(g,cx+10,cy,8,8,'#ff6a70');
 v5Sockets(g,cx,cy-2,1.05);_E(g,cx-10,cy-10,8,3,'#4a0810');_E(g,cx+10,cy-10,8,3,'#4a0810'); // brow
 v5Nose(g,cx,cy+12,1);v5Teeth(g,cx-15,cy+22,6,4,6,1,'#f4e8c8');
 for(const s of[-1,1]){_E(g,cx+s*12,cy-28,6,6,'#3a2040');_E(g,cx+s*12,cy-28,3.5,3.5,'#c9ccd6');_E(g,cx+s*12,cy-29,1.5,1.5,'#ffffff')} // bolts
 const cig=atk?4:0;_RR(g,cx+10,cy+18+f,16,4,2,'#c8862a');_RR(g,cx+24,cy+18+f,5,4,1,atk?'#ff8a00':'#5a3a18');
 if(atk||f){for(let i=0;i<3;i++)_E(g,cx+28+i*5,cy+12-i*6-f*2,4+i,4+i,'#c0c0c8')}
 _E(g,cx,cy+34,16,8,'#7a1020')}
// -- HEXCOMB: honeycomb-dimpled skull, pink-purple chrome --
function paintHive(g,o){const atk=o.m=='a',cx=48,cy=50;
 v5Rim(g,cx,cy,30,32);_E(g,cx,cy,28,30,'#6a4068');_E(g,cx-6,cy-8,14,12,'#c090b8');
 v5Sockets(g,cx,cy-2,1);v5Nose(g,cx,cy+12,1);v5Teeth(g,cx-15,cy+22,7,3.5,6,1,'#e8d0e0');_E(g,cx,cy+34,16,8,'#5a3058');
 // dimples
 g.save();g.globalCompositeOperation='multiply';g.fillStyle='#3a1838';
 for(let y=cy-22;y<cy+28;y+=6)for(let x=cx-22+((y/6)&1)*3;x<cx+22;x+=6){const dx=x-cx,dy=y-cy;if(dx*dx/700+dy*dy/900<1)_E(g,x,y,2,1.6,'#3a1838')}
 g.restore();if(atk){_E(g,cx+26,cy-8,7,5,'#ffd400');_E(g,cx+26,cy-8,4,3,'#0b0a0f')}}
// -- BLACK CUT: faceted black crystal --
function paintFacet(g,o){const atk=o.m=='a',cx=48,cy=52;
 _E(g,cx-2,cy,30,32,'#ff2bd6');_E(g,cx+3,cy,28,30,'#4a2080');
 const C=atk?'#c080ff':'#2a1040',H='#e0c0ff';
 _P(g,[cx,cy-34, cx+22,cy-16, cx+16,cy+8, cx,cy-8],C);_P(g,[cx,cy-34, cx-22,cy-16, cx-16,cy+8, cx,cy-8],'#1a0828');
 _P(g,[cx,cy-8, cx+16,cy+8, cx+20,cy+28, cx,cy+36],'#3a1860');_P(g,[cx,cy-8, cx-16,cy+8, cx-20,cy+28, cx,cy+36],'#140820');
 _P(g,[cx-16,cy+8,cx+16,cy+8,cx+8,cy+22,cx-8,cy+22],'#241040');
 _E(g,cx-10,cy-4,6,8,'#000');_E(g,cx+10,cy-4,6,8,'#000');_E(g,cx,cy+10,4,5,'#000');
 _P(g,[cx-8,cy-20,cx-2,cy-28,cx+4,cy-18],H);if(atk)for(const[x,y]of[[cx-24,cy],[cx+26,cy-8],[cx,cy+40]]){g.fillStyle='#c080ff';g.beginPath();g.moveTo(x,y-6);g.lineTo(x+4,y);g.lineTo(x,y+6);g.lineTo(x-4,y);g.fill()}}
// -- PYRITE KING: lumpy gold-crystal encrusted skull, dripping "gold" teeth --
function paintPyrite(g,o){const atk=o.m=='a',cx=48,cy=52,cr=o.crystals!=null?o.crystals:4;
 v5Rim(g,cx,cy,32,34);_E(g,cx,cy,28,30,'#6a5020');_E(g,cx-4,cy-6,16,12,'#c0a040');
 v5Sockets(g,cx,cy-2,1.05,'#1a3050');v5Nose(g,cx,cy+12,1.1);
 for(let i=0;i<6;i++){_RR(g,cx-16+i*5.5,cy+20,4,8+((i+ (atk?1:0))%3)*3,1,'#ffd400');g.fillStyle='#fff6d8';g.fillRect(cx-15+i*5.5,cy+21,2,2)}
 // cubic crystals on the crown
 const cubes=[[cx-18,cy-24,10,'#c0a030'],[cx-4,cy-32,14,'#ffd400'],[cx+12,cy-26,11,'#e0b040'],[cx+20,cy-12,9,'#a08020'],[cx-24,cy-8,8,'#d8a830'],[cx+8,cy-8,8,'#fff2a8']];
 for(let i=0;i<cubes.length;i++){if(i>=cr+2)continue;const[x,y,s,c]=cubes[i];_RR(g,x,y,s,s,1,c);g.fillStyle='#fff6d8';g.fillRect(x+1,y+1,s/3,s/3)}
 _E(g,cx,cy+36,16,8,'#8a6a20')}
// -- SILVER BLAZE: smooth silver skull, chrome flame hair --
function paintFlame(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=54;
 v5Rim(g,cx,cy,28,30);_E(g,cx,cy,26,28,'#8a90a0');_E(g,cx-8,cy-8,14,12,'#e8eef8');_E(g,cx+10,cy,8,8,'#c0d0e8');
 v5Sockets(g,cx,cy-4,1);v5Nose(g,cx,cy+10,1);v5Teeth(g,cx-14,cy+20,7,3.4,6,1,'#f4f1e8');_E(g,cx,cy+32,15,7,'#6a7078');
 const rise=atk?8:f*3;for(const[dx,h,c]of[[-16,36,'#c0c8d8'],[-6,48,'#e8eef8'],[6,44,'#ff8ac0'],[16,32,'#c080e0'],[0,54,'#ffffff']]){
  g.fillStyle=c;g.beginPath();g.moveTo(cx+dx-7,cy-20);g.quadraticCurveTo(cx+dx,cy-20-h-rise,cx+dx+7,cy-20);g.quadraticCurveTo(cx+dx,cy-16,cx+dx-7,cy-20);g.fill()}
 if(atk){g.fillStyle='#ff8a00';for(let i=0;i<5;i++)_E(g,cx-20+i*10,cy+40,4,6,'#ff8a00')}}
// -- LOW-POLY skull (used for all five; color via o.col) --
function paintPoly(g,o){const col=o.col||'#c0f0ff',cx=48,cy=50,lead=o.role=='lead',atk=o.m=='a';
 const dark=mix(col,'#000000',.55),hi=mix(col,'#ffffff',.45),mid=mix(col,'#1a0b2e',.2);
 if(lead){_E(g,cx,cy,30,32,'#ffffff');_E(g,cx,cy,26,28,col)}
 else{_E(g,cx-2,cy,28,30,dark)}
 _P(g,[cx,cy-32,cx+20,cy-14,cx+8,cy-4],hi);_P(g,[cx,cy-32,cx-20,cy-14,cx-8,cy-4],mid);
 _P(g,[cx-20,cy-14,cx-24,cy+8,cx-8,cy+6],dark);_P(g,[cx+20,cy-14,cx+24,cy+8,cx+8,cy+6],hi);
 _P(g,[cx-8,cy-4,cx+8,cy-4,cx+8,cy+8,cx-8,cy+8],mid);
 _P(g,[cx-8,cy+8,cx+8,cy+8,cx,cy+18],dark);
 _P(g,[cx-24,cy+8,cx-8,cy+18,cx-16,cy+32],mid);_P(g,[cx+24,cy+8,cx+8,cy+18,cx+16,cy+32],hi);
 _P(g,[cx-8,cy+18,cx+8,cy+18,cx+12,cy+34,cx-12,cy+34],col);
 _E(g,cx-10,cy,6,7,'#0b0a0f');_E(g,cx+10,cy,6,7,'#0b0a0f');_E(g,cx,cy+10,3.5,4,'#0b0a0f');
 if(lead){_E(g,cx,cy,8,8,'#ffffffaa');if(atk)_E(g,cx,cy,20,20,'#9be7ff')}}
// -- GILDED WINGS: glossy black skull, big gold/magenta metallic wings --
function paintWinged(g,o){const f=o.f||0,atk=o.m=='a',cx=56,cy=58,flap=atk?10:f*6;
 // wings first (behind)
 for(const s of[-1,1]){const x0=cx+s*14,y0=cy-8;
  g.fillStyle=s<0?'#ff8ac0':'#ffd400';g.beginPath();g.moveTo(x0,y0);
  g.lineTo(x0+s*(36+flap),y0-28-flap);g.lineTo(x0+s*(28+flap),y0-4);g.lineTo(x0+s*(40+flap),y0+8);g.lineTo(x0+s*16,y0+16);g.closePath();g.fill();
  g.strokeStyle='#fff6d8';g.lineWidth=1;for(let i=0;i<4;i++){g.beginPath();g.moveTo(x0,y0+2+i*4);g.lineTo(x0+s*(24+flap-i*2),y0-16+i*8-flap*.4);g.stroke()}}
 v5Rim(g,cx,cy,24,26);_E(g,cx,cy,22,24,'#141018');_E(g,cx-6,cy-6,10,8,'#4a3060');_E(g,cx+6,cy-2,7,6,'#2a1848');
 v5Sockets(g,cx,cy-2,.9);v5Nose(g,cx,cy+8,.9);v5Teeth(g,cx-12,cy+16,6,3.2,5,1,'#c0b8c8');_E(g,cx,cy+26,12,6,'#0a0810')}
// -- NO-EVIL TOTEM: 3 stacked lavender skulls (top speak, mid see, bottom hear). o.head = 0..2 current. --
function paintTotemHead(g,cx,cy,s,kind,lit){
 v5Rim(g,cx,cy,s*22,s*22);_E(g,cx,cy,s*20,s*20,'#b090b8');_E(g,cx-s*6,cy-s*6,s*10,s*8,'#e8d0e8');
 if(kind!='see'){v5Sockets(g,cx,cy-s*2,s*.85);_E(g,cx-s*10,cy-s*8,s*6,s*2,'#6a4070')} // brows
 else{_RR(g,cx-s*18,cy-s*6,s*36,s*10,s*3,'#c0a0c8');_RR(g,cx-s*16,cy-s*4,s*32,s*6,s*2,'#8a6088')} // hands over eyes
 v5Nose(g,cx,cy+s*6,s*.85);
 if(kind=='speak'){_RR(g,cx-s*14,cy+s*8,s*28,s*12,s*4,'#c0a0c8');g.fillStyle='#8a6088';for(let i=0;i<4;i++)g.fillRect(cx-s*10+i*s*6,cy+s*10,s*2,s*8)}
 else{v5Teeth(g,cx-s*12,cy+s*10,6,s*3,s*4,s,.8,'#f4e8f8')}
 if(kind=='hear'){for(const s2 of[-1,1]){_E(g,cx+s2*s*20,cy,s*6,s*8,'#c0a0c8');_E(g,cx+s2*s*20,cy,s*3,s*4,'#8a6088')}}
 if(lit){_E(g,cx,cy,s*8,s*8,'#ff2bd6')}}
function paintTotem(g,o){const alive=o.heads!=null?o.heads:3,cur=o.head||0,atk=o.m=='a';
 // draw bottom to top so overlap is right; missing heads are gone
 const kinds=['speak','see','hear']; // index 0 = top
 const slots=[{k:'hear',y:100},{k:'see',y:64},{k:'speak',y:28}];
 const show=slots.slice(3-alive);
 show.forEach((sl,i)=>{const kind=sl.k;const idx=kinds.indexOf(kind);const lit=atk&&(3-alive+i===cur||i===show.length-1);paintTotemHead(g,48,sl.y,1,kind,lit)})}
// -- BLACK MIRROR: glossy black chrome, magenta rim, closed grin, huge specular --
function paintMirror(g,o){const dull=o.m=='d'||o.dull,atk=o.m=='a',cx=48,cy=50;
 if(!dull){v5Rim(g,cx,cy,30,32)}else{_E(g,cx,cy,30,32,'#3a3a48')}
 _E(g,cx,cy,28,30,'#141018');_E(g,cx-8,cy-10,14,11,dull?'#3a3a50':'#5a4078');
 if(!dull){_E(g,cx-10,cy-14,8,6,'#e8d0ff');_E(g,cx-12,cy-16,3,2,'#ffffff');_E(g,cx+12,cy-4,6,8,'#4060a0')}
 v5Sockets(g,cx,cy-2,1);v5Nose(g,cx,cy+12,1);
 g.fillStyle='#c0b8c8';for(let i=0;i<8;i++)g.fillRect(cx-16+i*4,cy+22,3,5); // closed teeth
 _E(g,cx,cy+32,16,8,'#0a0810');if(atk&&!dull){_E(g,cx,cy,20,22,'#c080ff')}}
// -- THE CHROME SCREAMER: polished silver, huge open jaw, magenta/cyan rim, rows of teeth --
function paintScream(g,o){const f=o.f||0,m=o.m||'i',cx=48,cy=40;
 const jaw=m=='a'||m=='scream'?22:m=='x'||m=='chomp'?5:m=='s'?12:14+f*2;const glow=m=='a'||m=='g'||m=='scream';
 v5Rim(g,cx,cy,30,30);_E(g,cx,cy,27,28,'#6a5a78');_E(g,cx-8,cy-8,16,12,'#e8e0f0');_E(g,cx-12,cy-12,6,5,'#ffffff');_E(g,cx+12,cy-2,8,8,'#a0c0e8');
 v5Sockets(g,cx,cy-2,1.1);v5Nose(g,cx,cy+14,1.15);
 v5Teeth(g,cx-18,cy+22,8,3.6,8,1.1,'#e8e0f0'); // upper
 const mid=cy+28+jaw/2;_E(g,cx,mid,20,jaw/2+6,glow?'#4a1030':'#12080e');
 if(glow){_E(g,cx,mid,12,jaw/2,'#ff2bd6');_E(g,cx,mid,5,3,'#ffb0ff')}
 const jy=cy+28+jaw;_E(g,cx-20,jy-2,8,12,'#6a5a78');_E(g,cx+20,jy-2,8,12,'#6a5a78');
 _E(g,cx,jy+10,22,12,'#6a5a78');_E(g,cx-4,jy+12,12,7,'#c8c0d8');_E(g,cx-8,jy+14,6,4,'#ffffff');
 v5Teeth(g,cx-16,jy-4,7,3.6,7,1.2,'#e8e0f0');
 if(m=='g'){/* tears applied in post */}}

// -- THE QUARTZ KING: weathered stone skull, crown of pink/clear quartz points --
function paintQuartz(g,o){const f=o.f||0,atk=o.m=='a',sh=o.m=='x'||o.m=='shatter',cx=48,cy=62,n=o.crown!=null?o.crown:6;
 // stone skull
 v5Rim(g,cx,cy,28,28);_E(g,cx,cy,26,26,'#7a746c');_E(g,cx-6,cy-6,14,11,'#b0a89c');_E(g,cx+10,cy,7,7,'#9a9288');
 v5Sockets(g,cx,cy-4,1);_E(g,cx-10,cy-4,6,7,'#2a2018');_E(g,cx+10,cy-4,6,7,'#2a2018');v5Nose(g,cx,cy+8,1);
 v5Teeth(g,cx-14,cy+18,7,3.4,6,1,'#d8d0c4');_E(g,cx,cy+28,14,7,'#5a544c');
 // grimy streaks
 g.fillStyle='#3a3028';g.fillRect(cx-2,cy+8,2,10);g.fillRect(cx+8,cy+14,2,8);
 if(sh){ // crown exploding: loose shards
  for(const[x,y,w,h,c]of[[cx-28,cy-40,6,16,'#ffb0e0'],[cx-10,cy-50,7,18,'#f4e8ff'],[cx+8,cy-52,6,16,'#ff8ac0'],[cx+24,cy-42,7,18,'#e8d0f0'],[cx,cy-58,5,14,'#ffffff'],[cx-20,cy-28,5,12,'#ffb0e0'],[cx+18,cy-26,5,12,'#c080c0']]){_P(g,[x,y,x+w/2,y-h,x+w,y],c)}
  return}
 // crown of points (fewer as they launch)
 const pts=[[cx-20,cy-26,7,22,'#ffb0e0'],[cx-11,cy-30,8,28,'#f4e8ff'],[cx-2,cy-34,8,32,'#ffffff'],[cx+8,cy-30,8,28,'#ff8ac0'],[cx+18,cy-24,7,22,'#e8d0f0'],[cx+4,cy-22,6,16,'#ffd0f0'],[cx-14,cy-20,6,14,'#c090c8']];
 const show=pts.slice(0,Math.max(0,n));
 for(const[x,y,w,h,c]of show){_P(g,[x,y,x+w/2,y-h-(atk?4:f*2),x+w,y],c);g.fillStyle='#ffffffaa';g.beginPath();g.moveTo(x+w*.3,y-2);g.lineTo(x+w/2,y-h*.7);g.lineTo(x+w*.5,y-2);g.fill()}
}
function screamPost(P,o){if(o.m=='g'||o.m=='scream'&&o.f){P.tear(28,3,o.f?4:-4);P.tear(70,2,o.f?-3:3)}}
function v5MiniArt(){
 const frames=(id,paint,W,H,post)=>{miniHD('mb_'+id+'_0',paint,{m:'i',f:0},W,H,post);miniHD('mb_'+id+'_1',paint,{m:'i',f:1},W,H,post);miniHD('mb_'+id+'_a',paint,{m:'a',f:0},W,H,post)};
 frames('cyborg',paintCyborg);miniHD('mb_cyborg_x',paintCyborg,{m:'x'},96,96);
 frames('stogie',paintStogie);
 frames('hive',paintHive);
 frames('facet',paintFacet);
 frames('pyrite',paintPyrite);miniHD('mb_pyrite_b',paintPyrite,{m:'i',crystals:0},96,96); // bare, crystals shot off
 frames('flame',paintFlame);
 for(const role of POLY_ROLES){const col=POLY_COL[role];miniHD('mb_poly_'+role+'_0',paintPoly,{role,col,m:'i'},80,80);miniHD('mb_poly_'+role+'_1',paintPoly,{role,col,m:'i',f:1},80,80);miniHD('mb_poly_'+role+'_a',paintPoly,{role,col,m:'a'},80,80)}
 miniHD('mb_winged_0',paintWinged,{m:'i',f:0},112,96);miniHD('mb_winged_1',paintWinged,{m:'i',f:1},112,96);miniHD('mb_winged_a',paintWinged,{m:'a'},112,96);
 miniHD('mb_totem_0',paintTotem,{heads:3,head:0},96,128);miniHD('mb_totem_1',paintTotem,{heads:3,head:0,m:'a'},96,128);
 miniHD('mb_totem_2',paintTotem,{heads:2,head:1},96,128);miniHD('mb_totem_3',paintTotem,{heads:1,head:2},96,128);
 frames('mirror',paintMirror);miniHD('mb_mirror_d',paintMirror,{m:'d'},96,96);
 miniHD('mb_scream_0',paintScream,{m:'i',f:0},96,120,screamPost);miniHD('mb_scream_1',paintScream,{m:'i',f:1},96,120,screamPost);
 miniHD('mb_scream_a',paintScream,{m:'scream',f:0},96,120,screamPost);miniHD('mb_scream_x',paintScream,{m:'chomp'},96,120,screamPost);
 miniHD('mb_scream_g',paintScream,{m:'g',f:1},96,120,screamPost);
 frames('quartz',paintQuartz,96,112);miniHD('mb_quartz_x',paintQuartz,{m:'x'},96,112);miniHD('mb_quartz_b',paintQuartz,{m:'i',crown:0},96,112);
}
v5MiniArt();
