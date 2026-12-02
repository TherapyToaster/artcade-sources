// ---- v0.3 bosses: bullet-hell pattern machines. Each boss: intro card -> idle (repositions) -> pattern -> idle ... ; phase 2 under 50% HP ----
// TRIGGERED COTY (F2): spirals, tantrum rings with a gap, telegraphed dash, aimed shotgun; P2 adds MELTDOWN (dense rotating rings - roll through or find the gap)
// YELLOW BLANKEY (F3): cape sweep, WRAP (a ring closes in on you), SMOTHER (shadow telegraph -> body slam), nap-time lint + sleepy Zs; P2 adds a double helix
// TOASTY COTY (F4): popped toast lobs that burst where they land, heat spiral, crumb shotgun, LEVER charge (lane telegraph, bonks walls -> stunned); P2 adds GOLDEN HOUR
// INSIDER NO THREAT (hidden): brick walls with gaps, sweeping scan beam, pop-up spam, pings; P2 adds LOCKDOWN (gapped rotating rings)
const BOSS3={trig:{r:16,col:'#ff2045',p1:['spiral','tantrum','dash','shotgun'],p2:['spiral','tantrum','dash','meltdown','shotgun'],adds:'replyguy'},
 blank:{r:18,col:'#ffd400',p1:['sweep','wrap','smother','nap'],p2:['sweep','wrap','smother','helix','nap'],adds:'lint'},
 toasty:{r:19,col:'#ff8a00',p1:['pop','heat','crumbs','lever'],p2:['pop','heat','lever','golden','crumbs'],adds:'drone'},
 insider:{r:20,col:'#48e070',p1:['wall','scan','ping','spam'],p2:['wall','scan','lockdown','ping'],adds:'popup'}};
function makeBoss3(id,x,y){const B=BOSSES[id],D=BOSS3[id];return{boss:id,t:'boss',x,y:id=='insider'?y-10:y,r:D.r,hp:B.hp,max:B.hp,st:'intro',stt:130,cd:70,flash:0,face:1,vx:0,vy:0,waves:[.66,.33],ph:1,anim:0,lane:null,k:0,mark:null,last:null}}
function bossIntro(e){GS.bossIntro={e,t:0};GS.banner=null;SFX.glitch();shake(6)}
const ring=(x,y,n,sp,off,o={})=>{for(let i=0;i<n;i++){if(o.gap&&Math.abs(angDiff(i*TAU/n+off,o.gapA))<o.gap)continue;const a=i*TAU/n+off;ebullet(x,y,Math.cos(a)*sp,Math.sin(a)*sp,o)}};
const fan=(x,y,a,n,spr,sp,o={})=>{for(let i=0;i<n;i++){const aa=a+(n>1?(i-(n-1)/2)*spr/(n-1):0);ebullet(x,y,Math.cos(aa)*sp,Math.sin(aa)*sp,o)}};
function bossAdds(e,t,n){const run=GS.run;let alive=run.ents.filter(o=>o.t==t&&!o.dead).length;for(let i=0;i<n&&alive<4;i++,alive++){const a=i*TAU/n+FX()*.5;const x=clamp(e.x+Math.cos(a)*34,28,RPW-28),y=clamp(e.y+Math.sin(a)*26,28,RPH-28);const m=spawnEnemy(t,x,y);if(m)m.wake=24}}
function updateBoss3(e){const run=GS.run,P=run.P,D=BOSS3[e.boss];e.anim++;if(e.flash>0)e.flash--;if(e.splitT>0)e.splitT--;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,aim=Math.atan2(dy,dx);e.face=dx>0?1:-1;
 const hpf=e.hp/e.max,p2=e.ph>1;if(hpf<.5&&!p2){e.ph=2;banner('PHASE 2',{trig:'FULL MELTDOWN',blank:'NO MORE NAPS',toasty:'GOLDEN HOUR',insider:'LOCKDOWN MODE'}[e.boss],'#ff2045',90);SFX.roar();shake(10);GS.ca=16;GS.glitch=20;run.ebul.length=0}
 if(e.waves.length&&hpf<e.waves[0]){e.waves.shift();bossAdds(e,D.adds,e.boss=='blank'?4:2);floatText(e.x,e.y-36,e.boss=='insider'?'ACCESS DENIED':'GET EM!','#ff2bd6');SFX.warn()}
 const mv=(tx,ty,sp)=>{const ddx=tx-e.x,ddy=ty-e.y,dd=Math.hypot(ddx,ddy);if(dd>1)moveBody(e,ddx/dd*Math.min(sp,dd),ddy/dd*Math.min(sp,dd),false,true)};
 const done=(cd)=>{e.st='idle';e.cd=cd*(p2?.7:1);e.stt=0;e.k=0;e.lane=null;e.mark=null};
 const S=e.st;if(S!='intro'&&S!='idle')e.stt++;
 switch(S){
 case'intro':if(e.stt==130)bossIntro(e);if(--e.stt<=0){e.st='idle';e.cd=40}break;
 case'stun':if(e.stt>(p2?55:75))done(30);break;
 case'idle':{const want=e.boss=='insider'?[clamp(P.x,60,RPW-60),46]:[RPW/2+Math.cos(e.anim*.012)*50,RPH/2-12+Math.sin(e.anim*.02)*14];mv(want[0],want[1],e.boss=='blank'?.7:.5);
  if(--e.cd<=0){const L=p2?D.p2:D.p1;let pk=FX.pick(L);if(pk==e.last)pk=FX.pick(L);e.last=pk;e.st=pk;e.stt=0;e.k=0;if(['dash','lever','smother'].includes(pk))SFX.warn()}break}
 // ---- TRIGGERED COTY ----
 case'spiral':{if(e.stt%5==0){const arms=p2?3:2;for(let i=0;i<arms;i++){const a=e.stt*.12+i*TAU/arms;ebullet(e.x,e.y,Math.cos(a)*1.35,Math.sin(a)*1.35,{col:'#ff2045'});if(p2)ebullet(e.x,e.y,Math.cos(-a)*1.1,Math.sin(-a)*1.1,{col:'#ff8ac0',r:2.5})}if(e.stt%20==0)SFX.shoot(.5)}if(e.stt>120)done(60);break}
 case'tantrum':{if(e.stt%26==1){ring(e.x,e.y,18,1.2,e.k*.17,{col:'#ff2045',gap:.38,gapA:aim+(e.k%2?.6:-.6)});e.k++;SFX.shoot(.4);shake(2)}if(e.k>=3)done(60);break}
 case'dash':{if(e.stt==1){e.lane={a:aim,x:e.x,y:e.y}}if(e.stt<34){e.lane.a+=clamp(angDiff(e.lane.a,aim),-.03,.03);e.lane.x=e.x;e.lane.y=e.y}
  else{if(e.stt==34){e.cx=Math.cos(e.lane.a);e.cy=Math.sin(e.lane.a);e.lane=null;SFX.slam()}const hit=moveBody(e,e.cx*4.4,e.cy*4.4,false,true);if(e.anim%2==0)fxAdd({k:'pop',x:e.x,y:e.y-4,name:'trig_x',flip:e.face<0,life:10,boss:1});
   if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r)hurtPlayer(1,e);if(hit||e.stt>80){ring(e.x,e.y,12,1.3,0,{col:'#ff8ac0'});shake(8);e.st='stun';e.stt=0;floatText(e.x,e.y-36,'BONK','#ffd400')}}break}
 case'shotgun':{if(e.stt%22==1){fan(e.x,e.y,aim,p2?9:7,.95,2,{col:'#ff2045',r:2.5});e.k++;SFX.shoot(.6)}if(e.k>=3)done(55);break}
 case'meltdown':{mv(RPW/2,RPH/2-6,1);if(e.stt%34==20){ring(e.x,e.y,30,1.05,e.k*.21,{col:FX()<.5?'#ff2bd6':'#ff2045',gap:.3,gapA:e.k*1.3});e.k++;GS.glitch=Math.max(GS.glitch,6);shake(3);SFX.glitch()}if(e.k>=5)done(70);break}
 // ---- YELLOW BLANKEY ----
 case'sweep':{if(e.stt%3==0&&e.stt<=48){const a=aim-1.2+e.stt/48*2.4;ebullet(e.x,e.y+6,Math.cos(a)*1.7,Math.sin(a)*1.7,{col:'#ffd400'});if(p2)ebullet(e.x,e.y+6,Math.cos(a+Math.PI)*1.3,Math.sin(a+Math.PI)*1.3,{col:'#f6d36b',r:2.5})}if(e.stt==49&&e.k<1){e.stt=0;e.k=1}if(e.stt>60)done(50);break}
 case'wrap':{if(e.stt==1){const n=p2?26:22,R0=78,gapA=FX()*TAU;e.mark={x:P.x,y:P.y,r:R0};for(let i=0;i<n;i++){const a=i*TAU/n;if(Math.abs(angDiff(a,gapA))<.32||(p2&&Math.abs(angDiff(a,gapA+Math.PI))<.3))continue;const bx=P.x+Math.cos(a)*R0,by=P.y+Math.sin(a)*R0*.8;
   ebullet(clamp(bx,TILE+2,RPW-TILE-2),clamp(by,TILE+2,RPH-TILE-2),0,0,{col:'#ffd400',r:3.5,delay:40,dv:[-Math.cos(a)*.95,-Math.sin(a)*.8*.95],life:260})}SFX.warn()}if(e.stt>60){e.mark=null;done(70)}break}
 case'smother':{if(e.stt==1){e.mark={x:clamp(P.x,40,RPW-40),y:clamp(P.y,40,RPH-40),r:22}}if(e.stt<46){e.alpha=1-e.stt/46*.85;if(e.stt>20)e.mark.x+=clamp(P.x-e.mark.x,-.6,.6),e.mark.y+=clamp(P.y-e.mark.y,-.6,.6)}
  if(e.stt==46){e.x=e.mark.x;e.y=e.mark.y-8;e.alpha=1;shake(12);SFX.slam();hitstop(4);ring(e.x,e.y,p2?18:14,1.25,FX(),{col:'#f6d36b'});fxAdd({k:'ring',x:e.x,y:e.y+8,r:10,life:18,col:'#ffd400',big:40});if(Math.hypot(P.x-e.x,P.y-e.y)<30)hurtPlayer(2,e);stampDecal('scorch',e.x,e.y+10)}
  if(e.stt>80){e.mark=null;e.alpha=1;e.st='stun';e.stt=30}break}
 case'nap':{if(e.stt==1){bossAdds(e,'lint',3);floatText(e.x,e.y-36,'ZZZ...','#9be7ff')}if(e.stt%14==0&&e.stt<84){const a=aim+(FX()-.5)*1.4;ebullet(e.x,e.y-10,Math.cos(a)*.75,Math.sin(a)*.75,{col:'#9be7ff',r:3.5,life:300,kind:'z'})}if(e.stt>100)done(50);break}
 case'helix':{if(e.stt%4==0){for(const s of[1,-1]){const a=s*e.stt*.09;ebullet(e.x,e.y,Math.cos(a)*1.2,Math.sin(a)*1.2,{col:s>0?'#ffd400':'#f8387f',r:2.5});ebullet(e.x,e.y,Math.cos(a+Math.PI)*1.2,Math.sin(a+Math.PI)*1.2,{col:s>0?'#ffd400':'#f8387f',r:2.5})}}if(e.stt>140)done(70);break}
 // ---- TOASTY COTY ----
 case'pop':{if(e.stt%16==1&&e.k<(p2?5:4)){const tx=clamp(P.x+(FX()-.5)*60,30,RPW-30),ty=clamp(P.y+(FX()-.5)*40,30,RPH-30),T=44;e.mark=(e.mark||[]);e.mark.push({x:tx,y:ty,r:10,t:T});
   const b=ebullet(e.x,e.y-26,(tx-e.x)/T,(ty-e.y+26)/T,{col:'#e0a050',r:4,lob:1,pop:p2?10:8,kind:'toast'});if(b){b.life=T;b.T=T}e.k++;SFX.shoot(.3)}if(e.mark)for(const m of e.mark)m.t--;if(e.stt>90){e.mark=null;done(50)}break}
 case'heat':{if(e.stt%6==0){for(let i=0;i<4;i++){const a=e.stt*.07+i*TAU/4;ebullet(e.x,e.y+10,Math.cos(a)*1.3,Math.sin(a)*1.3,{col:'#ff6a00',r:2.5})}}if(e.stt>100)done(55);break}
 case'crumbs':{if(e.stt%18==1){fan(e.x,e.y,aim,5,.7,2.2,{col:'#d88a2a',r:2});fan(e.x,e.y,aim,3,.3,1.5,{col:'#ffd400',r:3});e.k++;SFX.shoot(.8)}if(e.k>=4)done(50);break}
 case'lever':{if(e.stt==1)e.lane={a:aim,x:e.x,y:e.y};if(e.stt<44){e.lane.a+=clamp(angDiff(e.lane.a,aim),-.025,.025);e.lane.x=e.x;e.lane.y=e.y}
  else{if(e.stt==44){e.cx=Math.cos(e.lane.a);e.cy=Math.sin(e.lane.a);e.lane=null;SFX.slam()}const hit=moveBody(e,e.cx*4,e.cy*4,false,true);if(e.anim%2==0)run.parts.push({x:e.x-e.cx*18,y:e.y+12,vx:-e.cx,vy:-e.cy,life:16,col:FX()<.5?'#ffd400':'#ff8a00',s:2});
   if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r)hurtPlayer(2,e);if(hit||e.stt>110){shake(12);SFX.slam();ring(e.x,e.y,14,1.3,0,{col:'#e0a050'});floatText(e.x,e.y-38,'DING!','#ffd400');e.st='stun';e.stt=0}}break}
 case'golden':{mv(RPW/2,RPH/2-8,1);if(e.stt%30==10){ring(e.x,e.y,24,1.15,e.k*.13,{col:'#ffd400'});fan(e.x,e.y,aim,3,.4,2,{col:'#fff7a0',r:3.5});e.k++;GS.ca=Math.max(GS.ca,5)}if(e.k>=5)done(70);break}
 // ---- INSIDER NO THREAT ----
 case'wall':{if(e.stt%46==1&&e.k<(p2?4:3)){const gaps=p2?[16+FX()*(RPW-80),0]:[16+FX()*(RPW-60)];gaps[1]=p2?(gaps[0]+90)%(RPW-60)+16:-999;for(let x=TILE+5;x<RPW-TILE;x+=10){if(gaps.some(g=>x>g&&x<g+38))continue;ebullet(x,TILE+6,0,p2?.95:.8,{col:'#d8703a',r:4,kind:'brick',life:300})}e.k++;SFX.slam();shake(2)}if(e.stt>(p2?200:150))done(40);break}
 case'scan':{if(e.stt<90&&e.stt%2==0){const a=Math.PI*.15+Math.PI*.7*(e.k%2?1-e.stt/90:e.stt/90);ebullet(e.x,e.y+12,Math.cos(a)*2.1,Math.sin(a)*2.1,{col:'#48e070',r:2.5})}if(e.stt==95){e.k++;e.stt=p2&&e.k<2?0:95}if(e.stt>100)done(50);break}
 case'ping':{if(e.stt%14==1){fan(e.x,e.y+10,aim,3,.32,2.4,{col:'#00f0ff',r:2.5});e.k++;SFX.chirp()}if(e.k>=(p2?6:5))done(45);break}
 case'spam':{if(e.stt==1){bossAdds(e,'popup',2);floatText(e.x,e.y-36,'ALLOW NOTIFICATIONS?','#ff2bd6')}if(e.stt%20==5)ring(e.x,e.y,10,1,e.stt*.05,{col:'#ff2bd6',r:2.5});if(e.stt>70)done(50);break}
 case'lockdown':{if(e.stt%30==5){ring(e.x,e.y+10,28,1.1,e.k*.11,{col:'#48e070',gap:.34,gapA:aim+(e.k%2?.8:-.8)});e.k++;SFX.warn()}if(e.k>=5)done(60);break}}
 if(e.st!='intro'&&e.st!='smother'&&e.st!='dash'&&e.st!='lever'&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-3)hurtPlayer(1,e)}
function bossFrame3(e){const t=e.anim,f=(t>>3)%2;if(e.st=='intro'||e.st=='idle')return t%30<15?'i0':'i1';if(e.st=='stun')return 's';
 if(['meltdown','dash','helix','smother','golden','lever','lockdown'].includes(e.st))return f?'x1':'x';return f?'a1':'a'}
