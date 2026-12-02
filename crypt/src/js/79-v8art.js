// ---- v0.8 art: Rage-adjacent items + new enemy sprites, lasers, toast shots ----
II('goathorn',P=>{
 P.ell(12,18,7,3.2,'#c8862a');P.rect(11,6,2,13,'#c9ccd6');
 for(let y=8;y<20;y+=3){P.rect(8,y,8,2,'#8a9098');P.rect(9,y+1,6,1,'#e8ecf2')}
 P.box(8,3,8,6,'#e0a050',2);P.rect(9,4,6,4,'#f6d36b');P.rect(10,4,3,1,'#fff7a0');
 P.set(16,8,'#00f0ff');P.set(7,10,'#00f0ff');
});
function v8EnemyArt(){
 // BURNT END: charred toast slice, ember cracks (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(24,24);
  P.box(3,4,18,16,'#8a4a18',3);P.rect(4,5,16,14,'#5a2a10');P.rect(5,6,14,12,'#3a1c0c');P.rect(6,7,12,10,'#24140a');
  P.rect(5,6,14,1,'#c8862a');P.rect(5,17,14,1,'#2a1408');P.rect(4,6,1,12,'#c8862a');
  for(const[x,y]of[[7,9],[11,12],[14,8],[9,15],[16,14],[8,13],[13,16]])P.rect(x,y+f,2,1,'#ff8a00');
  P.set(11,11+f,'#ffd400');P.set(15,9+f,'#ffd400');
  P.rect(8,10,3,3,INK);P.rect(14,10,3,3,INK);P.set(8,10,'#ffd400');P.set(14,10,'#ffd400');
  _eye4(P,9,11,1.2,'#ff8a00');_eye4(P,15,11,1.2,'#ff8a00');
  P.rect(10,16,5,2,'#1a0c08');if(f){P.rect(7,3,3,3,'#ff8a00');P.rect(16,4,2,2,'#ffd400')}
  P.outline(INK);P.reg('e_burntend_'+f)}
 // BUTTER BLOB: glossy butter pat that jiggles (3 frames)
 for(let f=0;f<3;f++){const P=new PBX(28,22);const sq=[[11,7,0],[12.2,6.2,1],[10.2,7.6,-1]][f];
  P.ell(14,13+sq[2]*.3,sq[0],sq[1],'#f6d36b');P.ell(14,11+sq[2]*.3,sq[0]*.7,sq[1]*.55,'#fff2a8',{flat:1,tone:3});
  P.rect(10,12,2,2,INK);P.rect(16,12,2,2,INK);P.set(10,12,'#ffffff');P.set(16,12,'#ffffff');
  _eye4(P,10.6,12.4,1.1,'#6a4010');_eye4(P,16.6,12.4,1.1,'#6a4010');P.rect(12,16,4,1,'#c8862a');
  P.outline(INK);P.reg('e_butterblob_'+f)}
 // STATIC SKULL: floating skull with TV-static fill (2 frames + blink)
 for(let f=0;f<3;f++){const P=new PBX(26,24);
  P.ell(13,11,10,9,'#d9d2c0');P.box(7,13,12,7,'#cbbcd9',2);
  if(f==2){P.rect(6,9,14,6,'#0b0a0f');P.rect(8,10,10,1,'#00f0ff');P.rect(9,12,8,1,'#ff2bd6')}
  else{for(let y=8;y<16;y++)for(let x=6;x<20;x++)if(((x+y+f*3)%3)==0)P.set(x,y,(x+f)%2?'#00f0ff':'#ff2bd6');
   P.ell(9,11,2.4,2.6,[INK,INK,INK,INK],{flat:1});P.ell(17,11,2.4,2.6,[INK,INK,INK,INK],{flat:1});
   P.rect(8,10,2,2,f?'#00f0ff':'#ff2045');P.rect(16,10,2,2,f?'#ff2bd6':'#ff2045');
   _eye4(P,9,11.2,1.15,f?'#c8f0ff':'#6a1020');_eye4(P,17,11.2,1.15,f?'#c8f0ff':'#6a1020');
   P.rect(11,15,4,1,INK);for(let x=9;x<17;x+=3)P.rect(x,17,2,2,'#f4f1e8')}
  P.outline(INK);P.reg('e_staticskull_'+f)}
 // SPAM BOT: boxy junk-mail robot (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(28,26);
  P.box(4,6,20,16,'#f4f1e8',2);P.rect(5,7,18,14,'#e8e0d0');P.rect(6,9,16,1,'#ff2045');
  P.box(8,11,12,6,'#ff2045',1);P.rect(9,12,10,4,'#fff7f0');
  // A D stamp
  P.rect(10,13,1,3,'#8a0f25');P.rect(10,13,3,1,'#8a0f25');P.rect(12,13,1,3,'#8a0f25');P.rect(10,14,3,1,'#8a0f25');
  P.rect(14,13,1,3,'#8a0f25');P.rect(14,13,3,1,'#8a0f25');P.rect(16,13,1,2,'#8a0f25');P.rect(14,15,3,1,'#8a0f25');
  P.rect(7,18,14,1,'#9aa4b8');P.rect(7,20,10,1,'#9aa4b8');
  P.ell(9,8,1.4,1.4,f?'#ff2045':'#48e070');P.box(2,10,3,6,'#5c6570',1);P.box(23,10,3,6,'#5c6570',1);
  if(f)P.rect(10,4,8,3,'#ffd400');P.outline(INK);P.reg('e_spambot_'+f)}
 // DOOMSCROLLER: phone body with a staring feed (2 frames + laser tell)
 for(let f=0;f<3;f++){const P=new PBX(22,32);
  P.box(5,2,12,28,'#24202e',3);P.rect(6,4,10,22,f==2?'#ff2045':'#1e2a55');
  if(f<2){for(let y=6;y<24;y+=4)P.rect(7,y+(f%2),8,2,y%8?'#3a4f9a':'#ff2bd6');P.ell(11,10,2,2,'#f4f1e8');P.rect(10,9,2,2,INK);_eye4(P,11,10,1.1,'#203048')}
  else{P.rect(10,4,2,22,'#ffd400');P.rect(8,8,6,2,'#ffffff')}
  P.ell(11,28,1.6,1.6,'#5c6570');P.outline(INK);P.reg('e_doomscroll_'+f)}
 // JAM JAR: glass jar of strawberry jam, wobble (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(24,28);
  P.box(6,4,12,4,'#c9ccd6',1);P.rect(7,3,10,2,'#e8ecf2');
  P.box(5,8,14,16,'#9be7ff',2);P.rect(6,14+f,12,9,'#c81040');P.rect(7,15+f,10,6,'#ff2045');
  P.ell(10,17+f,1.6,1.2,'#ff6a90');P.rect(9,11,2,2,INK);P.rect(14,11,2,2,INK);P.set(9,11,'#ffffff');P.set(14,11,'#ffffff');
  _eye4(P,9.6,11.4,1.05,'#3a1020');_eye4(P,14.6,11.4,1.05,'#3a1020');P.rect(10,21,4,1,'#8a0f25');
  P.rect(8,9,2,8,'#e8ffff');P.outline(INK);P.reg('e_jamjar_'+f)}
 // RATIO WRAITH: stacked reply-bubble wisp, red/black/purple, down-arrow (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(28,36);const dy=f?1:0;
  P.rect(12,1+dy,4,6,'#1a0a10');P.rect(13,1+dy,2,6,'#ff2045');
  P.tri(6,6+dy,22,6+dy,14,16+dy,'#ff2045');P.tri(10,7+dy,18,7+dy,14,14+dy,'#8a0f25');
  P.box(4,14+dy,18,11,'#3a1050',2);P.rect(5,15+dy,16,9,'#7a2cff');P.tri(8,25+dy,14,25+dy,6,30+dy,'#3a1050');
  P.box(10,22,16,10,'#1a0a10',2);P.rect(11,23,14,8,'#c81040');P.tri(20,32,26,32,27,36,'#1a0a10');
  P.box(1,24+dy,13,8,'#2a0818',2);P.rect(2,25+dy,11,6,'#ff2bd6');P.tri(3,32+dy,8,32+dy,2,36+dy,'#2a0818');
  P.rect(9,17+dy,2,3,INK);P.rect(15,17+dy,2,3,INK);P.set(9,17+dy,'#00f0ff');P.set(15,17+dy,'#ffd400');
  _eye4(P,9.6,18+dy,1.1,'#ff2045');_eye4(P,15.6,18+dy,1.1,'#ff2045');P.rect(10,21+dy,6,1,'#1a0a10');
  P.rect(2,16+f,2,1,'#00f0ff');P.rect(24,13-dy,2,1,'#ff2bd6');P.rect(22,28,1,2,'#ffd400');
  if(f){P.rect(0,20,2,2,'#ff2045');P.rect(25,21,2,1,'#00f0ff')}
  P.outline(INK);P.reg('e_ratiowraith_'+f)}
 // CRUMB SWARM: cluster of tiny crumbs + motion specks (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(28,22);
  const bits=[[8,12,4,3,'#c8862a'],[17,8,3.6,2.8,'#d88a2a'],[21,14,3.2,2.4,'#e0a050'],[12,17,3.4,2.6,'#a86a20'],[6,7,2.8,2.2,'#f0b850']];
  for(const[x,y,rx,ry,c]of bits){const xx=x+(f?1:0),yy=y-(f?1:0);
   P.ell(xx,yy,rx,ry,c);P.ell(xx-1,yy-1,rx*.45,ry*.4,'#f6d36b')}
  for(const[x,y]of[[3,5],[25,6],[14,3],[26,17],[2,16],[19,19]])P.set(x+f,y-f,'#fff2a8');
  P.rect(7,11,1,1,INK);P.rect(16,7,1,1,INK);
  P.outline(INK);P.reg('e_crumbswarm_'+f)}
 // CRUMB FLY: small crumb with wings and buzz lines (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(22,16);
  P.ell(5,6-f,4.2,2.5,'#e8ffff');P.ell(17,6-f,4.2,2.5,'#e8ffff');
  P.ell(5,6-f,2.4,1.2,'#ffffff');P.ell(17,6-f,2.4,1.2,'#ffffff');
  P.ell(11,10,5,4,'#c8862a');P.ell(11,9,3.2,2.4,'#f0b850');
  P.rect(8,9,2,2,INK);P.rect(13,9,2,2,INK);P.set(8,9,'#ffffff');P.set(13,9,'#ffffff');
  _eye4(P,8.6,9.4,0.9,'#3a1a08');_eye4(P,13.6,9.4,0.9,'#3a1a08');
  if(f){P.rect(1,5,3,1,'#fff7a0');P.rect(18,5,3,1,'#fff7a0');P.rect(1,8,2,1,'#fff7a0');P.rect(19,8,2,1,'#fff7a0')}
  P.outline(INK);P.reg('e_crumbfly_'+f)}
 // CRUMB BIT: jagged tiny burnt shard (2 frames)
 for(let f=0;f<2;f++){const P=new PBX(16,14);
  P.tri(8,1,15,7,2,8,'#3a1c0c');P.tri(3,6,14,8,6,13,'#5a2a10');P.tri(8,5,13,10,4,11,'#24140a');
  P.rect(9,7,2,1,'#ff8a00');if(f)P.set(11,6,'#ffd400');P.rect(6,7,3,1,INK);
  P.outline(INK);P.reg('e_crumbmini_'+f)}
 // toast slice projectile
 {const P=new PBX(14,12);P.box(1,2,12,8,'#c8862a',2);P.rect(2,3,10,6,'#f6d36b');P.rect(3,4,3,1,'#fff7a0');P.outline(INK);P.reg('e_toastshot')}
}
v8EnemyArt();
{const _ef=enemyFrame;enemyFrame=function(e){
 switch(e.t){
  case'ragetoaster':return 'e_ragetoaster_'+(e.st=='run'?2:e.st=='stun'?3:(Math.abs(e.vx)+Math.abs(e.vy)>.05||1)?((GS.t+((e.x*7)|0))>>3)%2:0);
  case'burntend':return 'e_burntend_'+(((GS.t+((e.x*3)|0))>>3)%2);
  case'butterblob':return 'e_butterblob_'+[0,1,0,2][(((GS.t+((e.x*5)|0))>>3)%4)];
  case'staticskull':return 'e_staticskull_'+(e.tele>0?2:((GS.t>>2)%2));
  case'spambot':return 'e_spambot_'+((GS.t>>4)%2);
  case'doomscroll':return 'e_doomscroll_'+(e.st=='tell'||e.st=='fire'?2:((GS.t>>3)%2));
  case'jamjar':return 'e_jamjar_'+((GS.t>>3)%2);
  case'ratiowraith':return 'e_ratiowraith_'+((GS.t>>4)%2);
  case'crumbswarm':return 'e_crumbswarm_'+((GS.t>>3)%2);
  case'crumbfly':return 'e_crumbfly_'+((GS.t>>3)%2);
  case'crumbmini':return 'e_crumbmini_'+((GS.t>>3)%2);
 }
 return _ef(e)}}
{const _deb=typeof drawEbul3==='function'?drawEbul3:()=>false;
 drawEbul3=function(b){if(b&&b.kind=='toast'){const s=SPR.e_toastshot;if(s){bx.save();bx.translate(hd(b.x),hd(b.y));bx.rotate(b.spin||0);bx.drawImage(s.c,-s.w/2,-s.h/2,s.w,s.h);bx.restore();return true}}
  if(b&&b.kind=='jam'){bx.fillStyle=INK;bx.beginPath();bx.arc(b.x,b.y,b.r+.7,0,TAU);bx.fill();bx.fillStyle='#ff2bd6';bx.beginPath();bx.arc(b.x,b.y,b.r,0,TAU);bx.fill();bx.fillStyle='#ffd0e0';bx.fillRect(hd(b.x-1),hd(b.y-1),1,1);return true}
  return _deb(b)}}
function v8DrawExtras(run){if(!run)return;
 for(const e of run.ents){if(e.dead||e.t!='doomscroll')continue;
  if(e.st=='tell'||e.st=='fire'){const ang=e._lang||0,fire=e.st=='fire';
   bx.save();bx.globalAlpha=fire?.85:.35+.15*Math.sin(GS.t*.4);bx.strokeStyle=fire?'#ff2045':'#ffd400';bx.lineWidth=fire?2:1;
   bx.beginPath();bx.moveTo(e.x,e.y);bx.lineTo(e.x+Math.cos(ang)*92,e.y+Math.sin(ang)*92);bx.stroke();bx.restore()}}
 for(const p of run.puddles||[]){if(!p.jam)continue;bx.globalAlpha=.5*Math.min(1,p.t/40);bx.fillStyle='#c81040';bx.beginPath();bx.ellipse(p.x,p.y,p.r,p.r*.62,0,0,TAU);bx.fill();bx.fillStyle='#ff6a90';bx.fillRect(hd(p.x-2),hd(p.y-1),3,1);bx.globalAlpha=1}}
