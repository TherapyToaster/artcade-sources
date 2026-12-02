// ---- v0.8 gameplay: Rage Toaster slam, new enemy AI, splits, puddle slide, tints ----
function v8RageSlam(e){if(!e||e.t!='ragetoaster')return;
 const a=Math.atan2(e.cy||0,e.cx||1),sp=2.15;
 ebullet(e.x+(e.cx||0)*8,e.y+(e.cy||0)*6,Math.cos(a)*sp,Math.sin(a)*sp,{col:'#f6d36b',r:3.2,life:90,kind:'toast'});
 burst(e.x,e.y,'#ff8a00',8,1.2);e._toastPop=(e._toastPop||0)+1}

function v8FloorTint(e){const fl=GS.run&&GS.run.floor||1;if(e&&V8_OLD.includes(e.t)&&V8_FLOOR_TINT[fl])e.tint=V8_FLOOR_TINT[fl]}

{const _sp=spawnEnemy;spawnEnemy=function(t,x,y,champ,bossId){
 if(t=='crumbswarm'){const n=4,id=((GS.t||1)*13+((x*9+y)|0))>>>0;let first=null;
  for(let i=0;i<n;i++){const a=i*TAU/n,e=_sp('crumbfly',x+Math.cos(a)*6,y+Math.sin(a)*6,champ);
   if(e){e.flock=id;e.swarm=1;e.hp=ENEMIES.crumbfly.hp*(champ?2:1);v8FloorTint(e);if(!first)first=e}}
  return first}
 const e=_sp(t,x,y,champ,bossId);if(e&&!e.boss)v8FloorTint(e);return e}}

function v8Ai(e,sp,dx,dy,d){const run=GS.run,P=run.P,ai=ENEMIES[e.t]&&ENEMIES[e.t].ai;
 if(ai=='blob'){const[fx2,fy2]=flowDir(e);if(!e._trails||GS.t%8==0){run.puddles=run.puddles||[];run.puddles.push({x:e.x,y:e.y+5,r:10,t:220,butter:1,slide:1});e._trails=(e._trails||0)+1}return[fx2*sp,fy2*sp]}
 if(ai=='static'){e.a=(e.a||0)+.04;let mx=Math.cos(e.a)*sp*.7,my=Math.sin(e.a)*sp*.7;
  if(e.tele>0){e.tele--;return[0,0]}
  if(e.cd<=0){if(d>28&&d<150){const ang=Math.atan2(dy,dx);for(const s of[-.28,0,.28])ebullet(e.x,e.y,Math.cos(ang+s)*1.55,Math.sin(ang+s)*1.55,{col:s<0?'#ff2bd6':s>0?'#00f0ff':'#ffd400',r:2.6,life:160});SFX.shoot(1.2);e._rgbBurst=(e._rgbBurst||0)+1}
   e.tele=10;blink(e);e.cd=110+FX.int(40)}
  return[mx,my]}
 if(ai=='spam'){e.a=(e.a||0)+.02;
  if(e.cd<=0){const live=run.ents.filter(o=>!o.dead&&o._fromSpam===e).length;if(live<3){const n=spawnEnemy('nugget',e.x+(FX()-.5)*14,e.y+8);if(n){n._fromSpam=e;n.wake=8;floatText(e.x,e.y-10,'NEW MSG','#ffd400');e._summons=(e._summons||0)+1}}e.cd=130+FX.int(40)}
  return[Math.cos(e.a)*sp,Math.sin(e.a)*sp]}
 if(ai=='laser'){const[fx2,fy2]=flowDir(e);
  if(e.st=='tell'){e.stt--;if(e.stt<=0){e.st='fire';e.stt=16;SFX.shoot(1.3);e._lasers=(e._lasers||0)+1}return[0,0]}
  if(e.st=='fire'){e.stt--;const ang=e._lang||0;
   for(let k=8;k<92;k+=6){const x=e.x+Math.cos(ang)*k,y=e.y+Math.sin(ang)*k;
    if(Math.hypot(P.x-x,P.y-y)<8)hurtPlayer(1,e)}
   if(e.stt<=0){e.st=0;e.cd=110+FX.int(30)}return[0,0]}
  if(e.cd<=0&&d<150&&los(e.x,e.y,P.x,P.y)){e.st='tell';e.stt=28;e._lang=Math.atan2(dy,dx);if(SFX.warn)SFX.warn();return[0,0]}
  return[fx2*sp,fy2*sp]}
 if(ai=='lob'){const[fx2,fy2]=flowDir(e);
  if(e.cd<=0&&d<160){const ang=Math.atan2(dy,dx);const b=ebullet(e.x,e.y,Math.cos(ang)*1.15,Math.sin(ang)*1.15,{col:'#ff2bd6',r:3.4,life:48,lob:1,kind:'jam'});b._jam=1;e.cd=100+FX.int(30);e._lobs=(e._lobs||0)+1;SFX.shoot(.5)}
  return[fx2*sp*.8,fy2*sp*.8]}
 if(ai=='ratio'){e.alpha=.5+.5*Math.max(.2,Math.sin((GS.t+e.x)*0.08));const grow=1+(e._hits||0)*.22;const v=sp*grow;
  const want=d>50?1:d<28?-1:0;e.a=(e.a||0)+.05;return[dx/d*v*want+Math.cos(e.a)*.25,dy/d*v*want+Math.sin(e.a)*.25]}
 if(ai=='swarm'){const mates=run.ents.filter(o=>o!==e&&!o.dead&&o.flock&&o.flock===e.flock);
  let cx=P.x,cy=P.y,sx=0,sy=0,n=1;
  for(const o of mates){cx+=o.x;cy+=o.y;sx+=o.x-e.x;sy+=o.y-e.y;n++}
  cx/=n;cy/=n;const toC=Math.atan2(cy-e.y,cx-e.x),toP=Math.atan2(P.y-e.y,P.x-e.x);
  let mx=Math.cos(toP)*sp*.7+Math.cos(toC)*sp*.35,my=Math.sin(toP)*sp*.7+Math.sin(toC)*sp*.35;
  const sep=Math.hypot(sx,sy)||1;if(mates.length&&sep<16){mx-=sx/sep*sp*.55;my-=sy/sep*sp*.55}
  return[mx,my]}
 return null}

{const _ke=killEnemy;killEnemy=function(e){if(!e||e.dead)return _ke(e);
 if(e.t=='burntend'&&GS.run){const n=2+((e.x|0)%2);for(let i=0;i<n;i++){const a=i*TAU/n+FX()*.2,c=spawnEnemy('crumbmini',e.x+Math.cos(a)*8,e.y+Math.sin(a)*8);
   if(c){c.wake=6;c.vx=Math.cos(a)*1.4;c.vy=Math.sin(a)*1.4;c._fromBurnt=e}}e._split=n}
 if(e.t=='spambot'&&GS.run){floatText(e.x,e.y-12,'JUNK MAIL','#ffd400');for(let i=0;i<3;i++)dropCoin(e.x+(FX()-.5)*10,e.y+(FX()-.5)*8,1);burst(e.x,e.y,'#f4f1e8',14,1.6)}
 return _ke(e)}}

{const _de=damageEnemy;damageEnemy=function(e,dm,s){const before=e&&e.hp;_de(e,dm,s);
 if(!e||e.dead||e.t!='ratiowraith'||(s&&(s.ghost||s.arc)))return;
 e._hits=(e._hits||0)+1;e.r=Math.min(11,5+e._hits*1.1);e.spd=Math.min(1.5,(.55+e._hits*.12));
 if(e._hits>=5){burst(e.x,e.y,'#ff2bd6',16,2);for(let i=0;i<6;i++)ebullet(e.x,e.y,Math.cos(i*TAU/6)*1.3,Math.sin(i*TAU/6)*1.3,{col:'#ff2bd6',r:2.4,life:80});e._popped=1;killEnemy(e)}}}

{const _bp=typeof bulletPop==='function'?bulletPop:null;
 if(_bp)bulletPop=function(b){if(b&&b._jam&&GS.run){GS.run.puddles.push({x:b.x,y:b.y,r:14,t:260,jam:1});burst(b.x,b.y,'#ff2bd6',8,.8);return}
  _bp(b)}}

{const _ur=updateRun;updateRun=function(){_ur();const run=GS.run,P=run&&run.P;if(!run||!P||run.over)return;
 for(const p of run.puddles){
  if(!(p.slide||p.butter||p.jam))continue;
  if(Math.hypot(P.x-p.x,P.y-p.y)<p.r+P.r){
   if(p.jam)P.slow=Math.max(P.slow||0,24);
   if((p.slide||p.butter)&&!P.roll){P.slideVx=lerp(P.slideVx||0,(P.vx||P.face)*2.2,.18);P.slideVy=lerp(P.slideVy||0,(P.vy||.3)*2.0,.18)}}}}}
