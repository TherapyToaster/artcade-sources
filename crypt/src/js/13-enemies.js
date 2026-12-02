// ---- HD enemies + pickups (procedural, shaded, multi-frame) ----
// naming: e_<type>_<frame>. Facing right; mirrored copies are used when facing left.
function _eye4(P,ex,ey,r,iris,pupil){if(!P._P||P._S<1.5)return;const Q=P._P,S=P._S;
 Q.ell(ex*S,ey*S,r*S,r*S*1.08,[INK,INK,INK,INK],{flat:1});
 Q.ell(ex*S-S*.15,ey*S-S*.2,r*S*.62,r*S*.62,iris||'#203058');
 Q.set(ex*S-r*S*.55,ey*S-r*S*.6,'#ffffff');if(pupil)Q.set(ex*S+S*.1,ey*S+S*.15,mix(iris||'#203058','#000',.4))}
function enemyArt(){
 // GLITCHLING: corrupted floating mini-skull with a torn data tail (2 frames + tele frame)
 for(let f=0;f<3;f++){const P=new PBX(26,24);const b='#c9c2b2';
  for(let x=6;x<20;x++){const l=3+((x*7+f*5)%5);P.rect(x,15,1,l,(x+f)%4==0?'#ff2bd6':(x+f)%4==2?'#00f0ff':'#7d7688')}
  P.box(7,11,12,6,b,2);P.ell(13,9,9.5,8,b);
  for(const ex of[9.5,16.5]){P.ell(ex,10,2.6,2.8,[INK,INK,INK,INK],{flat:1});P.rect(ex-1,9,2,2,f==2?'#ffffff':'#ff2045');P.set(ex-1,9,'#ffe0e0');_eye4(P,ex,9.6,1.15,f==2?'#c8f0ff':'#6a1020')}
  P.rect(12,13,2,1,INK);for(let x=8;x<18;x+=3){P.rect(x,15,2,2,'#f4f1e8');P.set(x+2,15,INK)}
  P.outline(INK);if(f==1){P.tear(4,2,2);P.tear(13,1,-2)}if(f==2){P.tear(2,3,-3);P.tear(9,2,3);P.tear(16,2,-2)}P.reg('e_glitchling_'+f)}
 // SLOP BOT: green slime robot, antenna bulb, one big eye; squash/stretch cycle (3 frames)
 for(let f=0;f<3;f++){const P=new PBX(32,28);const sq=[[13.5,9.5,0],[15,8.3,1],[12.2,10.6,-1]][f];
  P.line(16,3+sq[2],16,10,'#5c6570');P.ell(16,3+sq[2],2.4,2.4,'#ff2bd6');P.set(15,2+sq[2],'#ffd0f5');
  P.ell(16,17+sq[2]*.5,sq[0],sq[1],'#48e070',{clip:(x,y)=>y<=25});P.rect(16-sq[0]+2,24,sq[0]*2-4,2,'#1f8a45');
  for(const[x,l]of[[7,3],[12,2],[20,3],[25,2]])P.rect(x,25,2,l,'#2fbf5b');
  P.ell(16,14+sq[2]*.5,5.2,4.6,'#f4f1e8');P.rect(15,13+sq[2]*.5,3,3,INK);P.set(15,13+sq[2]*.5,'#ffffff');
  _eye4(P,16.2,14+sq[2]*.5,2.1,'#163848');
  P.rect(12,20+sq[2]*.5,8,1,'#14582c');P.rect(5,17,2,2,'#a9b3bd');P.rect(25,17,2,2,'#a9b3bd');
  P.outline(INK);P.reg('e_slop_'+f)}
 // HATE WATCHER: bat-winged eyeball; iris is drawn live (looks at you); wings flap (2) x lid (open/half/closed)
 for(let w=0;w<2;w++)for(let l=0;l<3;l++){const P=new PBX(42,28);
  const wy=w?4:-2;for(const s of[-1,1]){const cx=21+s*13;P.tri(21+s*7,10,cx+s*8,6+wy,cx-s*2,18,'#7a2cff');P.tri(21+s*7,12,cx+s*6,16+wy*.5,cx-s*1,20,'#5a1ec0');P.set(cx+s*8,6+wy,'#ff2bd6')}
  P.ell(21,14,11,11,'#f4f1e8',{bias:.05});
  for(const[a,len]of[[.3,5],[1.2,4],[2.4,5],[3.6,4],[4.5,5],[5.5,4]]){const x0=21+Math.cos(a)*10.5,y0=14+Math.sin(a)*10.5;P.line(x0,y0,x0-Math.cos(a)*len,y0-Math.sin(a)*len,'#ff6080')}
  if(l>0){const lid=l==1?6:11;P.ell(21,14,11,11,'#b10ac4',{clip:(x,y)=>y<3+lid});if(l==1)P.rect(12,9,18,1,INK);else P.rect(11,14,20,1,INK)}
  P.outline(INK);P.reg('e_watcher_'+w+l)}
 {const P=new PBX(12,12);P.ell(6,6,5.2,5.2,'#00c8e0');P.ell(6,6,2.3,2.3,[INK,INK,INK,INK],{flat:1});P.set(4,4,'#ffffff');P.set(5,4,'#e8ffff');P.outline(INK);P.reg('e_iris')}
 // RAGE TOASTER: angry walking toaster; walk x2, head-down charge, stunned with sparks
 for(let f=0;f<4;f++){const P=new PBX(34,30),ch=f==2,st=f==3,hd=ch?3:st?1:0;
  const legs=[[8,0],[13,1],[19,0],[24,1]];for(const[x,k]of legs){const o=f<2||ch?((k+f)%2?1:-1):0;P.box(x+o,21,3,6,'#5c6570',1);P.rect(x+o,26,3,1,'#24202e')}
  P.box(7,10+hd,20,13,'#8a9098',3);P.rect(8,11+hd,18,11,'#c9ccd6');P.rect(9,12+hd,16,8,'#5c6570');
  P.box(10,13+hd,5,7,'#1a1410',1);P.box(19,13+hd,5,7,'#1a1410',1);
  P.rect(11,14+hd,3,5,'#e0a050');P.rect(20,14+hd,3,5,'#e0a050');
  if(!st){P.rect(12,8+hd,3,5,'#f6d36b');P.rect(19,8+hd,3,5,'#f6d36b');P.rect(12,8+hd,3,1,'#fff7a0')}
  P.ell(12,9+hd,1.6,1.6,[INK,INK,INK,INK],{flat:1});P.ell(22,9+hd,1.6,1.6,[INK,INK,INK,INK],{flat:1});
  P.set(12,9+hd,ch||st?'#ffd400':'#ff2045');P.set(22,9+hd,ch||st?'#ffd400':'#ff2045');
  _eye4(P,12,9+hd,1.05,ch?'#fff0e0':'#6a1020');_eye4(P,22,9+hd,1.05,ch?'#fff0e0':'#6a1020');
  P.rect(15,18+hd,4,2,'#ff8a00');P.rect(25,12+hd,2,2,'#00f0ff');
  if(st){for(const[x,y,c]of[[8,7,'#00f0ff'],[16,5,'#ffd400'],[26,7,'#00f0ff'],[6,12,'#9be7ff']])P.set(x,y+hd,c)}
  P.outline(INK);P.reg('e_ragetoaster_'+f)}
 // UNFOLLOWER: "user icon" ghost with a red minus badge; tail waves (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(28,30);
  P.ell(14,20,10,9,'#e8eef8',{clip:(x,y)=>y<=24});for(let x=4;x<24;x++){const l=2+((((x+f*3)/3)|0)%2)*2;P.rect(x,24,1,l,'#c8d0e0')}
  P.ell(14,9,6,6,'#f4f8ff');P.rect(11,8,1,3,INK);P.rect(16,8,1,3,INK);P.rect(12,13,4,1,'#9aa4b8');
  _eye4(P,11.5,9,1.2,'#203048');_eye4(P,16.5,9,1.2,'#203048');
  P.ell(22,4,3.6,3.6,'#ff2045');P.rect(20,4,5,1,'#ffffff');
  P.outline(INK);P.reg('e_unfollow_'+f)}
 // LURKER: a gold coin that grows teeth (closed / open bite)
 for(let f=0;f<2;f++){const P=new PBX(22,22);P.ell(11,11,10,10,'#ffd400');P.ell(11,11,7,7,'#e0a82e',{bias:-.2});
  const my=f?4:2;P.rect(4,11-my/2,14,my,INK);for(let x=4;x<18;x+=3){P.tri(x,11-my/2,x+3,11-my/2,x+1.5,11-my/2+2.5,'#f4f1e8');P.tri(x,11+my/2,x+3,11+my/2,x+1.5,11+my/2-2.5,'#f4f1e8')}
  P.rect(6,6,3,2,'#ff2045');P.rect(13,6,3,2,'#ff2045');P.set(6,6,'#ffffff');P.set(13,6,'#ffffff');P.outline(INK);P.reg('e_lurker_'+f)}
 // NUGGET: crispy chicken nugget minion (2-frame wobble)
 for(let f=0;f<2;f++){const P=new PBX(18,16);P.ell(9,8.5,7.5+(f?.6:0),6-(f?.5:0),'#d88a2a');for(const[x,y]of[[5,6],[9,4],[12,8],[7,10],[11,11],[4,9]])P.set(x,y+f*0,'#f0b850');
  P.rect(6,7,2,2,INK);P.rect(11,7,2,2,INK);P.set(6,7,'#ffffff');P.set(11,7,'#ffffff');
  _eye4(P,6.5,7.5,1.05,'#3a1a08');_eye4(P,11.5,7.5,1.05,'#3a1a08');P.rect(8,11,3,1,'#5a2e0a');P.outline(INK);P.reg('e_nugget_'+f)}
 SPR.nugget=SPR.e_nugget_0;
 // ---- pickups ----
 // coin: 4-frame spin (face, 3/4, edge, 3/4) with skull emblem
 const cw=[7,5,1.6,5];for(let f=0;f<4;f++){const P=new PBX(16,16);P.ell(8,8,cw[f],7,'#ffd400');if(f!=2)P.ell(8,8,cw[f]-1.8,5.2,'#e0a82e',{bias:-.15});
  if(f==0){P.rect(6,6,4,3,'#fff2a8');P.set(6,7,'#8a5a12');P.set(9,7,'#8a5a12');P.rect(7,9,2,1,'#fff2a8')}if(f==2)P.rect(7,2,2,12,'#c8862a');P.outline(INK);P.reg('coin_'+f)}
 SPR.coin=SPR.coin_0;
 // hearts
 const heart=(name,fill)=>{const P=new PBX(16,15);const shape=(x,y)=>{const X=(x+.5-8)/7,Y=-(y+.5-6.5)/6.5;const q=X*X+Y*Y-1;return q*q*q-X*X*Y*Y*Y<0};
  const R=ramp(fill=='empty'?'#4a4458':'#ff2045');for(let y=0;y<15;y++)for(let x=0;x<16;x++){if(!shape(x,y))continue;let c=R[2];
   if(fill=='half'&&x>=8)c=ramp('#4a4458')[x>12?1:2];else{const L=-(x-8)*.08-(y-5)*.18+BAYER[(y&3)*4+(x&3)]*.3;c=R[L>.8?3:L>-.2?2:L>-.9?1:0]}P.set(x,y,c)}
  if(fill!='empty'){P.rect(3,3,2,2,'#ffe0e8');P.set(5,3,'#ffb0c0')}P.outline(INK);P.reg(name)};
 heart('heart','full');heart('hearthalf','half');heart('heartempty','empty');
 {const P=new PBX(14,15);P.box(1,1,12,9,'#ffd400',2);P.tri(1,9,13,9,7,14,'#e0a82e');P.rect(6,3,2,8,'#fff2a8');P.rect(3,5,8,2,'#fff2a8');P.outline(INK);P.reg('shield')}
}
enemyArt();
// frame picker used by the renderer
function enemyFrame(e){const t=GS.t+((e.x*7+e.y*3)|0);switch(e.t){
 case'glitchling':return 'e_glitchling_'+(e.tele>0?2:(t>>3)%2);
 case'slop':return 'e_slop_'+[0,1,0,2][(t>>3)%4];
 case'watcher':{const bl=(t%200);return 'e_watcher_'+((t>>3)%2)+(bl<6?(bl<2||bl>3?1:2):0)}
 case'ragetoaster':return 'e_ragetoaster_'+(e.st=='run'?2:e.st=='stun'?3:(Math.abs(e.vx)+Math.abs(e.vy)>.05||1)?(t>>3)%2:0);
 case'unfollow':return 'e_unfollow_'+((t>>4)%2);
 case'lurker':return 'e_lurker_'+((e.hop%40)<22?1:0);
 case'nugget':return 'e_nugget_'+((t>>3)%2);}
 return ENEMIES[e.t].spr}
