// ---- v0.2 juice layer (cosmetic only: uses the FX rng, never touches gameplay state) ----
// muzzle flashes, projectile trails, hit sparks, squash on knockback, death pops, coin sparkles, damage numbers,
// door slam / rise animation, room-clear flash, glitch room transitions, hurt vignette.
GS.fx=[];GS.door={t:1,target:1};GS.clearFlash=0;GS.hurtFlash=0;
function fxAdd(o){o.life0=o.life;if(GS.fx.length<220)GS.fx.push(o);return o}
function fxSparks(x,y,ang,n,col='#fff7c0',sp=2.2){for(let i=0;i<n;i++){const a=ang+(FX()-.5)*1.6,v=sp*(.5+FX());fxAdd({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:7+FX.int(5),col})}}
function fxCoin(x,y){fxAdd({k:'twinkle',x,y,life:14});for(let i=0;i<5;i++){const a=FX()*TAU;fxAdd({k:'spark',x,y,vx:Math.cos(a)*1.2,vy:Math.sin(a)*1.2-.4,life:10,col:'#ffd400'})}}
{const _fire=fire;fire=function(dx,dy){_fire(dx,dy);const P=GS.run.P;P.fireT=GS.t;fxAdd({k:'muzzle',x:P.x+dx*7,y:P.y-2+dy*7,life:4,col:HEROES[P.hero].col})}}
{const _dmg=damageEnemy;damageEnemy=function(e,dm,s){const hp0=e.hp;_dmg(e,dm,s);if(e.hp<hp0){e.sq=7;const a=s?Math.atan2(s.vy,s.vx)+Math.PI:FX()*TAU;
  fxSparks(s?s.x:e.x,s?s.y:e.y,a,s?4:2,s&&s.golden?'#ffd400':'#fff7c0');if(SAVE.set.nums)fxAdd({k:'num',x:e.x+(FX()-.5)*6,y:e.y-(e.boss?30:e.r+4),v:Math.max(1,Math.round(hp0-Math.max(0,e.hp))),life:28,col:e.boss&&e.st=='stun'?'#ffd400':'#ffffff'})}}}
{const _kill=killEnemy;killEnemy=function(e){const was=e.dead;_kill(e);if(!was&&e.dead&&!e.boss){fxAdd({k:'pop',x:e.x,y:e.y,name:enemyFrame(e),flip:e.face<0,life:12});
  fxAdd({k:'ring',x:e.x,y:e.y,r:e.r,life:12,col:e.champ?'#ffd400':'#ff2bd6'});const S=SPR[enemyFrame(e)];shake(1.5)}}}
{const _clear=roomClear;roomClear=function(){_clear();GS.clearFlash=16;GS.door={t:0,target:1,pop:8};const R=GS.run.room;for(const d in R.doors){const p=doorPos(d);fxSparks(p[0],p[1],FX()*TAU,6,'#ffd400',1.4)}}}
{const _enter=enterRoom;enterRoom=function(id,fromDir){_enter(id,fromDir);GS.fx=[];const R=GS.run.room;GS.door=R.cleared?{t:1,target:1}:{t:1,target:0,slam:1};
  if(fromDir&&SAVE.set.fx){GS.glitch=Math.max(GS.glitch,9);GS.ca=Math.max(GS.ca,6);GS.trans=14}}}
{const _hurt=hurtPlayer;hurtPlayer=function(n,src){const P=GS.run.P,h0=P.hp;_hurt(n,src);if(P.hp<h0)GS.hurtFlash=14}}
{const _die=playerDie;playerDie=function(){_die();const P=GS.run.P;const h=heroPose(P);fxAdd({k:'pop',x:P.x,y:P.y-3,name:h.name,flip:h.flip,life:20,big:1});fxAdd({k:'ring',x:P.x,y:P.y,r:6,life:20,col:'#ff2045'});
  burst(P.x,P.y,HERO_LOOK[P.hero].skull,24,2.4);burst(P.x,P.y,'#ff2045',14,1.8)}}
{const _bd=bossDefeated;bossDefeated=function(e){_bd(e);for(let i=0;i<6;i++)fxAdd({k:'boom',x:e.x+(FX()-.5)*40,y:e.y+(FX()-.5)*30,life:18+i*5,d:i*5});fxAdd({k:'ring',x:e.x,y:e.y,r:20,life:24,col:'#ffd400'});GS.clearFlash=22}}
const doorPos=d=>({n:[RPW/2,10],s:[RPW/2,RPH-10],w:[10,RPH/2],e:[RPW-10,RPH/2]})[d];
function fxStep(){if(GS.clearFlash>0)GS.clearFlash--;if(GS.hurtFlash>0)GS.hurtFlash--;if(GS.trans>0)GS.trans--;
 const D=GS.door;if(D&&!GS.slide){if(D.pop>0)D.pop--;else if(D.t<D.target){D.t=Math.min(D.target,D.t+.07)}else if(D.t>D.target){D.t=Math.max(D.target,D.t-.22);if(D.t==0&&D.slam&&GS.run){D.slam=0;shake(2.5);SFX.hit();
  const R=GS.run.room;for(const d in R.doors){const p=doorPos(d);for(let i=0;i<5;i++)fxAdd({k:'dust',x:p[0]+(FX()-.5)*16,y:p[1]+(FX()-.5)*6,vx:(FX()-.5)*.6,vy:(FX()-.5)*.6,life:22+FX.int(10)})}}}}
 for(const f of GS.fx){if(f.d>0){f.d--;continue}f.life--;if(f.vx!=null){f.x+=f.vx;f.y+=f.vy;f.vx*=.86;f.vy*=.86}if(f.k=='num')f.y-=.35;if(f.vz!=null){f.vz+=.16;f.z+=f.vz;if(f.z>0){f.z=0;f.vz*=-.4;f.vx*=.55;f.vy*=.55;if(Math.abs(f.vz)<.3)f.vz=0}if(f.life==1&&GS.run&&GS.mode=='play')stampDecal(f.k=='casing'?'casing':'shard',f.x,f.y,f.col)}}
 GS.kick[0]*=.6;GS.kick[1]*=.6;
 GS.fx=GS.fx.filter(f=>f.life>0);
 const run=GS.run;if(run&&GS.mode=='play'){for(const s of run.shots){(s.tr||(s.tr=[])).push(s.x,s.y);if(s.tr.length>8)s.tr.splice(0,2)}for(const e of run.ents)if(e.sq>0)e.sq--}
 if(GS.hub&&GS.mode=='hub')hubAmbient()}
