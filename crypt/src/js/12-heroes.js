// ---- HD heroes: 4-direction (down / up / side, side mirrored for left), idle x2, walk x4, attack, all procedurally painted ----
// Authored at 32x36 (logical 16x18), painted through PBX at HD (64x72 when HD=4) with extra facial detail. Chibi Skullz proportions: big skull, small hoodie body, stubby legs.
const HERO_LOOK={
 toasty:{skull:'#ece4d0',eye:'#ffd400',body:'#2c2538',leg:'#1c1824',shoe:'#ffd400',hat:'cap',hatC:'#1e2a55',teeth:'#ffd400',chest:'chain'},
 butter:{skull:'#ffcf1f',eye:'#ffffff',body:'#0b9191',leg:'#086f72',shoe:'#f6d36b',hat:'pat',hatC:'#f6e08a',teeth:'#fff6d8',chest:'drip'},
 glitch:{skull:'#f4f1e8',eye:'#ff2045',body:'#7a2cff',leg:'#3b1a70',shoe:'#00f0ff',hat:'none',teeth:'#f4f1e8',chest:'rgb',rgb:1},
 pyrite:{skull:'#e0a82e',eye:'#48e070',body:'#1f8a45',leg:'#145c2e',shoe:'#e0a82e',hat:'shards',hatC:'#48e070',teeth:'#fff2a8',chest:'buttons'},
};
const HERO_POSES=['i0','i1','w0','w1','w2','w3','a'];
function heroFrame(id,dir,pose){const L=HERO_LOOK[id],P=new PBX(32,36);
 const bob=pose=='i1'||pose=='a'?1:pose=='w1'||pose=='w3'?-1:0,atk=pose=='a';
 const side=dir=='s',up=dir=='u';
 // legs + shoes (walk cycle lifts one foot / swings legs in profile)
 const lift=(k)=>(pose=='w1'&&k==0)||(pose=='w3'&&k==1)?2:0;
 const legs=side?[[13+(pose=='w1'?2:pose=='w3'?-2:0),0],[16+(pose=='w1'?-2:pose=='w3'?2:0),1]]:[[11,0],[17,1]];
 for(const[lx,k]of legs){const ly=29-lift(k);P.box(lx,ly,4,5-(lift(k)?1:0),L.leg,1);P.rect(lx,33-lift(k)-(lift(k)?1:0),side?5:4,1,L.shoe)}
 // body (hoodie)
 const by=20+bob;P.box(9,by,14,10,L.body,3);
 if(!up&&!side){if(L.chest=='chain'){P.line(12,by+2,16,by+6,'#ffd400');P.line(20,by+2,16,by+6,'#ffd400');P.rect(15,by+6,2,2,'#fff2a8');P.set(16,by+7,'#c8862a')}
  else if(L.chest=='drip'){for(const[x,l]of[[11,3],[14,5],[18,2],[20,4]])P.rect(x,by,2,l,'#f6d36b')}
  else if(L.chest=='rgb'){P.rect(11,by+4,10,1,'#ff2bd6');P.rect(11,by+6,10,1,'#00f0ff')}
  else if(L.chest=='buttons'){P.rect(15,by+3,2,2,'#ffd400');P.rect(15,by+6,2,2,'#ffd400')}}
 if(up){P.rect(12,by+1,8,1,mix(L.body,'#000',.35));P.rect(15,by+2,2,6,mix(L.body,'#000',.25))} // hood seam
 // arms (attack pose raises the front arm)
 if(side){const sw=pose=='w1'?2:pose=='w3'?-2:0;if(atk){P.box(20,by+2,7,4,L.body,2)}else P.ell(16+sw,by+5,2.5,3.5,L.body)}
 else{const ay=atk?-2:0;P.ell(8,by+4+ay,2.4,3.4,L.body);P.ell(24,by+4+ay,2.4,3.4,L.body)}
 // skull
 const hx=side?15:16,hy=10+bob;
 P.box(side?12:10,hy+5,side?13:12,6,L.skull,2,{bias:.12}); // jaw
 P.ell(hx,hy,11.5,9.6,L.skull,{bias:.2});
 if(!up){ // face
  const eyes=side?[[21,hy+1]]:[[11.5,hy+1],[20.5,hy+1]];
  for(const[ex,ey]of eyes){P.ell(ex,ey,side?2.6:3.2,3.3,[INK,INK,INK,INK],{flat:1});P.rect(ex-1,ey-1,2,2,L.eye);P.set(ex-1,ey-1,'#ffffff');P.set(ex,ey+1,mix(L.eye,'#000',.4))}
  if(side){P.rect(25,hy+5,2,2,INK)}else{P.rect(15,hy+5,2,1,INK);P.set(15,hy+6,INK);P.set(16,hy+6,INK)}
  // teeth (attack: jaw drops, mouth opens)
  const ty=hy+8+(atk?1:0),tx0=side?18:11,tx1=side?24:21;if(atk)P.rect(tx0,ty-1,tx1-tx0,1,INK);
  for(let x=tx0;x<tx1;x+=3){P.rect(x,ty,2,2,L.teeth);P.set(x+2,ty,INK);P.set(x+2,ty+1,INK)}
  P.rect(tx0,ty+2,tx1-tx0,1,mix(L.skull,'#1a0b2e',.5))}
 else{P.line(13,hy-2,15,hy+2,mix(L.skull,'#1a0b2e',.45));P.set(16,hy+3,mix(L.skull,'#1a0b2e',.45))} // back-of-skull crack
 // headwear
 if(L.hat=='cap'){const cy=hy-3;P.ell(hx,cy,11.6,6.4,L.hatC,{clip:(x,y)=>y<=cy+1});
  if(dir=='d'){P.rect(5,cy+1,22,2,mix(L.hatC,'#000',.45));P.rect(6,cy+1,20,1,mix(L.hatC,'#3a4f9a',.5));P.rect(14,cy-5,4,3,'#ffd400');P.set(15,cy-4,'#ff2045');P.set(16,cy-4,'#00f0ff')}
  else if(side){P.rect(16,cy+1,13,2,mix(L.hatC,'#000',.45));P.rect(16,cy+1,12,1,mix(L.hatC,'#3a4f9a',.5));P.rect(17,cy-4,3,3,'#ffd400')}
  else{P.rect(13,cy+1,6,2,INK);P.rect(13,cy+1,6,1,'#ffd400')}}
 else if(L.hat=='pat'){const py=hy-10;P.box(10,py,12,6,L.hatC,1);P.rect(11,py+1,4,1,'#fffbe8');for(const[x,l]of side?[[12,3],[19,4]]:[[11,3],[15,5],[20,2]])P.rect(x,py+5,1,l,L.hatC)}
 else if(L.hat=='shards'){for(const[x,h]of[[10,5],[15,7],[20,4]]){P.tri(x,hy-6,x+3,hy-6-h,x+5,hy-6,'#48e070');P.set(x+2,hy-6-h+2,'#c9ffd8')}}
 // 2x micro-detail: stitches, laces, bone shine, cap seam
 if(!up){P.rect(side?13:12,by+7,side?8:8,1,mix(L.body,'#000',.3));if(!side)P.rect(14,by+3,4,1,mix(L.body,'#fff',.08))}
 for(const[lx,k]of legs){const sy=33-lift(k)-(lift(k)?1:0);P.set(lx+1,sy,mix(L.shoe,'#fff',.4))}
 if(!up){P.set(hx-3,hy-2,mix(L.skull,'#fff',.25));P.set(hx-2,hy-3,mix(L.skull,'#fff',.12))}
 if(P._P&&P._S>=1.5){const Q=P._P,S=P._S,X=v=>v*S;
  if(!up){for(const[ex,ey]of (side?[[21,hy+1]]:[[11.5,hy+1],[20.5,hy+1]])){
    Q.ell(X(ex),X(ey),S*1.15,S*1.25,[INK,INK,INK,INK],{flat:1});
    Q.ell(X(ex)-.3,X(ey)-.4,S*.7,S*.7,L.eye);
    Q.set(X(ex)-S*.55,X(ey)-S*.7,'#ffffff');Q.set(X(ex)+.2,X(ey)+S*.15,mix(L.eye,'#000',.45))}
   const ty=hy+8+(atk?1:0),tx0=side?18:11,tx1=side?24:21;
   for(let x=tx0;x<tx1;x+=3){Q.rect(X(x)+S*.15,X(ty)+S*.15,S*1.5,S*1.4,L.teeth);Q.rect(X(x)+S*1.7,X(ty),Math.max(1,S*.35),S*1.8,INK)}
   Q.rect(X(hx)-S,X(hy)+S*2.2,S*.8,S*.6,mix(L.skull,'#1a0b2e',.35));
   if(!side){Q.rect(X(12),X(by)+S*3,S*1.2,1,mix(L.body,'#000',.2));Q.rect(X(19.5),X(by)+S*3,S*1.2,1,mix(L.body,'#000',.2))} // hoodie cords
   Q.rect(X(side?13:12),X(by)+S*6.5,S*8,1,mix(L.body,'#000',.22))}
  for(const[lx,k]of legs){const sy=33-lift(k)-(lift(k)?1:0);Q.rect(X(lx)+S*.4,X(sy),S*2,1,mix(L.shoe,'#fff',.35));Q.rect(X(lx)+S,X(sy)-1,1,S,mix(L.shoe,'#000',.25))}}
 P.outline(INK);
 if(L.rgb){const W=P.w,d=P.d,o=new Uint32Array(d);const ink=u32(INK);for(let y=0;y<P.h;y++){if((y+(pose.charCodeAt(1)||0))%3==0)continue;for(let x=1;x<W-1;x++){const i=y*W+x;
   if(!d[i]&&d[i+1]===ink)o[i]=u32('#00f0ff');if(!d[i]&&d[i-1]===ink)o[i]=u32('#ff2bd6')}}P.d=o;
  const k=HERO_POSES.indexOf(pose);if(k%3==1)P.tear(6+k*3,2,k&1?1:-1)}
 return P.reg('h_'+id+'_'+dir+'_'+pose)}
for(const id in HERO_LOOK){for(const dir of['d','u','s'])for(const p of HERO_POSES)heroFrame(id,dir,p);SPR[id]=SPR['h_'+id+'_d_i0']}
// which frame to draw for a hero: faces the shooting direction while firing (Isaac-style), otherwise the walking direction
function heroPose(P){const firing=P.fireT!=null&&GS.t-P.fireT<18;let vx=firing?P.aim[0]:P.vx,vy=firing?P.aim[1]:P.vy;
 if(Math.abs(vx)>.05||Math.abs(vy)>.05){P.dir=Math.abs(vy)>Math.abs(vx)*1.05?(vy<0?'u':'d'):'s';if(Math.abs(vx)>.05)P.fx=vx<0}
 const dir=P.dir||'d',moving=Math.abs(P.vx)+Math.abs(P.vy)>.15;let pose;
 if(firing&&GS.t-P.fireT<5)pose='a';else if(moving)pose='w'+((P.walk*.55|0)%4);else pose=(GS.t>>5)%2?'i1':'i0';
 return{name:'h_'+P.hero+'_'+dir+'_'+pose,flip:dir=='s'&&!!P.fx}}
