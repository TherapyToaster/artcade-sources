if(!SFX.slam)SFX.slam=SFX.hit;if(!SFX.shatter)SFX.shatter=SFX.glitch;if(!SFX.dull)SFX.dull=SFX.glitch;if(!SFX.zap)SFX.zap=SFX.hit;if(!SFX.spike)SFX.spike=SFX.hit;if(!SFX.pit)SFX.pit=SFX.hurt;if(!SFX.warn)SFX.warn=SFX.hit;if(!SFX.scream)SFX.scream=SFX.glitch;
// ---- v0.5 systems: pits (fall, 1-tile roll-jump, knock-in), traps (hurt everyone, blanks/specials disable), skull mini-bosses ----
Object.assign(SFX,{
 pit(){const t=now();if(!t)return;osc('sine',180,t,.25,.12,AU.sfx,70);nz(t,.2,.1,AU.sfx,'lowpass',600)},
 spike(){const t=now();if(!t)return;osc('square',320,t,.12,.05,AU.sfx);nz(t,.1,.06,AU.sfx,'highpass',2000)},
 zap(){const t=now();if(!t)return;osc('sawtooth',880,t,.16,.04,AU.sfx,220);nz(t,.12,.05,AU.sfx,'highpass',4000)},
 scream(){const t=now();if(!t)return;osc('sawtooth',220,t,.5,.12,AU.sfx,140);osc('square',110,t,.45,.1,AU.sfx,80);nz(t,.35,.1,AU.sfx,'bandpass',800)},
 dull(){const t=now();if(!t)return;osc('triangle',200,t,.3,.08,AU.sfx,80);nz(t,.2,.08,AU.sfx,'lowpass',900)}
});
{const _np=newPlayer;newPlayer=function(h){const P=_np(h);P.hover=P.hover||0;P.fallT=0;P.safeX=P.x;P.safeY=P.y;P.slideVx=0;P.slideVy=0;P.silenced=0;return P}}
function V5(){const run=GS.run;return run.v5||(run.v5={trapOff:0,falls:0,trapHits:0,miniDown:0,coins:[],spikes:[]})}
// ===== pits =====
function pitCell(tx,ty){const R=GS.run&&GS.run.room;if(!R||!R.pits||tx<0||ty<0||tx>12||ty>6)return false;return !!R.pits[ty*13+tx]}
function pitAt(x,y){return pitCell(Math.floor(x/TILE)-1,Math.floor(y/TILE)-1)}
function nearestFloor(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);let best=null,bd=1e9;
 for(let r=1;r<=12;r++)for(let i=0;i<16;i++){const a=i*TAU/16,nx=Math.round(tx+Math.cos(a)*r),ny=Math.round(ty+Math.sin(a)*r);
  if(nx<1||ny<1||nx>=RW-1||ny>=RH-1)continue;if(solidAt(nx,ny,true)||pitCell(nx-1,ny-1))continue;const d=Math.hypot(nx*TILE+8-x,ny*TILE+8-y);if(d<bd){bd=d;best=[nx*TILE+8,ny*TILE+8]}}
 return best||[clamp(x,TILE+8,RPW-TILE-8),clamp(y,TILE+8,RPH-TILE-8)]}
function isOneTileGap(x,y,dx,dy){const tx=Math.floor(x/TILE)-1,ty=Math.floor(y/TILE)-1;if(!pitCell(tx,ty))return false;
 const ax=Math.abs(dx)>=Math.abs(dy)?Math.sign(dx)||0:0,ay=ax?0:Math.sign(dy)||0;if(!ax&&!ay)return false;
 return !pitCell(tx-ax,ty-ay)&&!pitCell(tx+ax,ty+ay)}
function fallPlayer(P,force){const run=GS.run;if(!run||!P||P.fallT>0)return false;if(!force&&(P.hover||P.god&&!force))return false;
 P.roll=null;P.fallT=36;V5().falls++;const dest=(P.safeX!=null&&!pitAt(P.safeX,P.safeY))?[P.safeX,P.safeY]:nearestFloor(P.x,P.y);
 P._fallFrom=[P.x,P.y];P._fallTo=dest;P.vx=P.vy=0;SFX.pit();shake(6);hitstop(3);
 if(!P.god&&!P.hover){const _r=P.roll;P.inv=0; // fall even mid-roll (already cancelled)
  if(P.shield>0){P.shield--;P.inv=50;floatText(P.x,P.y-10,'BLOCKED','#ffd400')}else{P.hp=Math.max(0,P.hp-1);P.inv=55;SFX.hurt();burst(P.x,P.y,'#ff2045',10);if(P.hp<=0){if(P.revive>0){P.revive--;P.hp=2;P.inv=120;banner('CHALLENGE COIN!','NEVER BET AGAISNT ME,','#ffd400')}else playerDie()}}}
 else P.inv=Math.max(P.inv,20);
 floatText(dest[0],dest[1]-14,'WHOOPS','#ff2bd6');return true}
function pitKillEnemy(e){if(!e||e.dead||e.fly||e.mini&&MINIS[e.mini]&&MINIS[e.mini].fly)return;floatText(e.x,e.y-12,'YEET','#ff2bd6');burst(e.x,e.y,'#7a2cff',14,2);SFX.pit();killEnemy(e)}
function v5BuildWalk(R){if(!R)return;const g=new Uint8Array(R.sgrid||R.grid||new Uint8Array(91));if(R.pits)for(let i=0;i<91;i++)if(R.pits[i])g[i]=1;R.wgrid=g}
{const _bd=buildDyn;buildDyn=function(R){_bd(R);v5BuildWalk(R)}}
{const _ff=flowField;flowField=function(){const run=GS.run,R=run&&run.room,old=R&&R.sgrid;if(R&&R.wgrid)R.sgrid=R.wgrid;_ff();if(R)R.sgrid=old}}
{const _fd=flowDir;flowDir=function(e){const run=GS.run,R=run&&run.room,old=R&&R.sgrid;if(R&&R.wgrid)R.sgrid=R.wgrid;const v=_fd(e);if(R)R.sgrid=old;return v}}
{const _ps=pathStepTo;pathStepTo=function(e,gx,gy){const run=GS.run,R=run&&run.room,old=R&&R.sgrid;if(R&&R.wgrid)R.sgrid=R.wgrid;const v=_ps(e,gx,gy);if(R)R.sgrid=old;return v}}
{const _mb=moveBody;moveBody=function(o,dx,dy,forPlayer,fly){if(!fly&&!forPlayer&&o&&o.hp!=null&&!o.player){const kbx=o.vx||0,kby=o.vy||0;
  if(pitAt(o.x+dx,o.y+dy)&&!pitAt(o.x,o.y)&&!pitAt(o.x+kbx,o.y+kby)){dx=kbx;dy=kby}}
 return _mb(o,dx,dy,forPlayer,fly)}}
{const _bl=blink;blink=function(e){const _at=solidAt;solidAt=function(tx,ty,fp){return _at(tx,ty,fp)||pitCell(tx-1,ty-1)};_bl(e);solidAt=_at}}
{const _fp=freePx;freePx=function(x,y){const _at=solidAt;solidAt=function(tx,ty,fp){return _at(tx,ty,fp)||pitCell(tx-1,ty-1)};const v=_fp(x,y);solidAt=_at;return v}}
// ===== traps =====
function initTraps(R){if(!R||R.tl)return;R.tl=(R.traps||[]).map((t,i)=>{const o={...t,px:(t.x+1)*TILE+8,py:(t.y+1)*TILE+8,st:'idle',stt:20+(i*17)%80,on:0,cd:0,pos:0,dirV:1};
  if(t.k=='wheel'){o.span=(t.len||4)*TILE;o.axis=t.axis||'h';o.crush=!!t.crush;o.pos=0}return o})}
function trapsOff(){return (GS.run&&V5().trapOff>0)}
function trapDisabled(P){return trapsOff()||(P&&P.hover)}
function trapHurt(x,y,r,dmg,who){const run=GS.run;if(!run||trapsOff())return;const P=run.P;
 if((!who||who=='p')&&!P.hover&&!P.god&&Math.hypot(P.x-x,P.y-y)<r+P.r){hurtPlayer(dmg,null);V5().trapHits++}
 if(!who||who=='e')for(const e of run.ents){if(e.dead||(e.mini&&e.st=='intro'))continue;if(Math.hypot(e.x-x,e.y-y)<r+e.r){damageEnemy(e,e.mini||e.boss?dmg*.6:dmg,null);V5().trapHits++}}}
function fireTurret(t){const dir=t.dir||'e',[dx,dy]=DIRS[dir]||[1,0],n=2+Math.min(2,(GS.run.floor||1)-1);
 for(let i=0;i<n;i++){const sp=1.4+i*.05,b=ebullet(t.px+dx*8,t.py+dy*6,dx*sp+(dy? (i-n/2)*.15:0),dy*sp+(dx?(i-n/2)*.15:0),{col:'#e0a050',r:2.5,life:180});if(b)b.trap=1;b&&(b.tdmg=2)}SFX.shoot(.5)}
{const _ueb=updateEbul;updateEbul=function(){_ueb();const run=GS.run;if(!run)return;
 for(const b of run.ebul){if(b.home&&!b.dead&&b.delay<=0){const a=Math.atan2(b.vy,b.vx),t=Math.atan2(run.P.y-b.y,run.P.x-b.x),sp=Math.hypot(b.vx,b.vy);const na=a+clamp(angDiff(a,t),-b.home*.06,b.home*.06);b.vx=Math.cos(na)*sp;b.vy=Math.sin(na)*sp}
  if(!b.trap||b.delay>0||b.dead)continue;for(const e of run.ents){if(e.dead||e.st=='intro')continue;if(Math.hypot(e.x-b.x,e.y-b.y)<e.r+b.r){damageEnemy(e,b.tdmg||2,null);b.dead=true;V5().trapHits++;break}}}
 run.ebul=run.ebul.filter(b=>!b.dead)}}
function triggerPlate(t){const run=GS.run;if(t.cd>0)return;t.cd=90;t.on=18;SFX.spike();
 const lx=t.linkX,ly=t.linkY;if(lx!=null){const sp=(run.room.tl||[]).find(s=>s.k=='spike'&&s.x==lx&&s.y==ly);if(sp){sp.st='up';sp.stt=28;sp.on=1}}
 else{for(let i=0;i<8;i++){const a=i*TAU/8;const b=ebullet(t.px,t.py,Math.cos(a)*1.6,Math.sin(a)*1.6,{col:'#e0a050',r:2.5});if(b)b.trap=1,b.tdmg=2}}}
function trapTick(){const run=GS.run;if(!run||run.over||GS.slide)return;const R=run.room,P=run.P,V=V5();if(V.trapOff>0)V.trapOff--;
 if(!R.tl)initTraps(R);if(!R.tl)return;const off=trapsOff()||(P&&P.hover);
 for(const t of R.tl){t.stt--;if(t.cd>0)t.cd--;
  if(t.k=='spike'){if(t.fromPlate&&t.st!='up'){t.on=0;continue}
   if(t.st=='idle'&&t.stt<=0){t.st='tell';t.stt=28}else if(t.st=='tell'&&t.stt<=0){t.st='up';t.stt=22;t.on=1;if(!off)SFX.spike()}
   else if(t.st=='up'&&t.stt<=0){t.st='idle';t.stt=70+((t.x*13+t.y*7)%40);t.on=0}
   if(t.st=='up'&&!off)trapHurt(t.px,t.py,9,1)}
  else if(t.k=='zap'){const per=90,onT=40,ph=(GS.t+t.x*11+t.y*19)%per;t.st=(!off&&ph<onT)?'on':(ph<onT+12||ph>per-14)?'tell':'off';t.on=t.st=='on';
   if(t.on&&GS.t%20==0)SFX.zap();if(t.on&&!off)trapHurt(t.px,t.py,8,1)}
  else if(t.k=='slick'){t.on=1;if(off)continue;if(Math.hypot(P.x-t.px,P.y-t.py)<12&&!P.roll){P.slideVx=lerp(P.slideVx||0, (P.vx||P.face)*2.4,.2);P.slideVy=lerp(P.slideVy||0,(P.vy||.4)*2.2,.2)}
   for(const e of run.ents){if(e.dead||e.fly||e.boss)continue;if(Math.hypot(e.x-t.px,e.y-t.py)<12){e.vx+=Math.sign(e.vx||e.face)*0.15;e.vy+=Math.sign(e.vy||1)*0.08}}}
  else if(t.k=='turret'){if(t.st=='idle'&&t.stt<=0){t.st='tell';t.stt=20}else if(t.st=='tell'&&t.stt<=0){t.st='idle';t.stt=70+(t.y*9)%40;if(!off)fireTurret(t)}}
  else if(t.k=='plate'){const press=Math.hypot(P.x-t.px,P.y-t.py)<9||run.ents.some(e=>!e.dead&&Math.hypot(e.x-t.px,e.y-t.py)<9);
   if(press&&t.st!='in'){t.st='in';if(!off)triggerPlate(t)}if(!press&&t.st=='in'&&t.cd<=40)t.st='idle';t.on=t.st=='in'}
  else if(t.k=='wheel'){const spd=t.crush?1.15:.9;t.pos+=t.dirV*spd;if(t.pos<0||t.pos>t.span-8)t.dirV*=-1,t.pos=clamp(t.pos,0,t.span-8);
   if(t.axis=='h'){t.wx=t.px+t.pos;t.wy=t.py}else{t.wx=t.px;t.wy=t.py+t.pos}
   if(t.crush){t.ph=(t.ph||0)+1;if(t.ph%110==80)t.slam=24;if(t.slam>0){t.slam--;if(t.slam==12&&!off){trapHurt(t.wx||t.px,t.wy||t.py,16,2);SFX.slam();shake(4)}}}
   else if(!off)trapHurt(t.wx||t.px,t.wy||t.py,10,1)}
 }
 for(const c of V.coins){c.t--;c.spin+=.2;if(c.t<=0){explode(c.x,c.y,18,8,'hot');c.dead=1}}V.coins=V.coins.filter(c=>!c.dead);
 for(const s of V.spikes){s.t--;if(s.t==s.up){trapHurt(s.x,s.y,10,2,'e');if(!P.hover&&Math.hypot(P.x-s.x,P.y-s.y)<12)hurtPlayer(1,null);SFX.spike()}if(s.t<=0)s.dead=1}V.spikes=V.spikes.filter(s=>!s.dead)}
{const _ub=useBlank;useBlank=function(){const n=GS.run&&GS.run.P&&GS.run.P.blanks;_ub();if(GS.run&&n>0&&GS.run.P.blanks<n){V5().trapOff=Math.max(V5().trapOff,180);for(const e of GS.run.ents)if(e.mini=='mirror')e.dullT=180,e.shiny=0;SFX.dull&&SFX.dull()}}}
{const _us=useSpecial;useSpecial=function(){const ok=_us();if(ok&&GS.run){V5().trapOff=Math.max(V5().trapOff,90);for(const e of GS.run.ents)if(e.mini=='mirror')e.dullT=160,e.shiny=0}return ok}}
// ===== player pit / slick / silence after-move =====
function v5PlayerAfter(P){if(!P||!GS.run)return;
 if(P.silenced>0)P.silenced--;if(P.fallT>0){P.fallT--;const k=1-P.fallT/36;if(P._fallTo){P.x=lerp(P._fallFrom[0],P._fallTo[0],Math.min(1,k*1.6));P.y=lerp(P._fallFrom[1],P._fallTo[1],Math.min(1,k*1.6))}P.vx=P.vy=0;if(P.fallT==0){P.x=P._fallTo[0];P.y=P._fallTo[1];P._fallTo=null}return}
 if(!pitAt(P.x,P.y)&&!boxHit(P.x,P.y,P.r,true)){P.safeX=P.x;P.safeY=P.y}
 if(pitAt(P.x,P.y)&&!P.hover){if(P.roll&&isOneTileGap(P.x,P.y,P.roll.dx,P.roll.dy)){const tx=Math.floor(P.x/TILE)-1,ty=Math.floor(P.y/TILE)-1;const ax=Math.abs(P.roll.dx)>=Math.abs(P.roll.dy)?Math.sign(P.roll.dx||0):0,ay=ax?0:Math.sign(P.roll.dy||0);P.x=(tx+1+ax)*TILE+8;P.y=(ty+1+ay)*TILE+8}else fallPlayer(P)}
 if((P.slideVx||P.slideVy)&&!P.roll){moveBody(P,P.slideVx||0,P.slideVy||0,true);P.slideVx*=.92;P.slideVy*=.92;if(Math.abs(P.slideVx)<.04)P.slideVx=0;if(Math.abs(P.slideVy)<.04)P.slideVy=0}
 if(pitAt(P.x,P.y)&&!P.hover&&!P.fallT&&!(P.roll&&isOneTileGap(P.x,P.y,P.roll.dx,P.roll.dy)))fallPlayer(P)}
{const _up=updatePlayer;updatePlayer=function(){const P=GS.run&&GS.run.P;if(P&&P.silenced>0){const _ra=readAim;readAim=function(){return null};_up();readAim=_ra}else _up();if(GS.run&&GS.run.P)v5PlayerAfter(GS.run.P)}}
// ===== mini-bosses =====
function spawnMini(id,x,y,role){const run=GS.run,M=MINIS[id];if(!M)return null;
 if(id=='poly'&&!role){const pack=[];const roles=POLY_ROLES.slice();for(let i=0;i<roles.length;i++){const a=i*TAU/5,e=spawnMini('poly',x+Math.cos(a)*28,y+Math.sin(a)*20,roles[i]);if(e){e.pair='p'+run.time;e.ang=a;pack.push(e)}}return pack[0]}
 const fl=Math.min(run.floor||1,MAX_FLOOR),mul=1+.2*(fl-1);let hp=(role&&POLY_HP[role])||M.hp;if(id=='totem')hp=M.hp;hp=Math.round(hp*mul);
 const e={t:'mini',mini:id,x,y,vx:0,vy:0,r:M.r,hp,max:hp,spd:.45,flash:0,st:'intro',stt:id=='scream'?130:100,cd:50,face:1,anim:0,ph:1,k:0,lane:null,mark:null,role,fly:!!M.fly||id=='winged',pair:0,shiny:id=='mirror'?1:0,dullT:0,crystals:id=='pyrite'?4:0,crown:id=='quartz'?6:0,heads:id=='totem'?3:0,head:0,headHp:id=='totem'?[hp,hp,hp]:null};
 if(id=='jam'||id=='stogie')e.wake=0;run.ents.push(e);return e}
{const _se=spawnEnemy;spawnEnemy=function(t,x,y,champ,bossId){if(t=='mini')return spawnMini(champ||bossId,x,y);return _se(t,x,y,champ,bossId)}}
function miniIntro(e){GS.miniIntro={e,t:0};GS.banner=null;SFX.glitch();if(e.mini=='scream')SFX.scream();shake(5)}
function miniFrame(e){const t=e.anim,id=e.mini;if(id=='scream')return e.st=='scream'||e.st=='a'?'a':e.st=='chomp'||e.st=='ram'?'x':e.ph>1?'g':(t>>4)%2?'1':'0';
 if(id=='quartz')return e.st=='shatter'||e.shattered&&e.crown<=0&&e.st=='idle'?'x':e.crown<=0?'b':(e.st=='shards'||e.st=='pillars'||e.st=='a'?'a':(t>>4)%2?'1':'0');
 if(id=='totem')return String(Math.max(0,3-e.heads)*0+ (e.heads==3?((t>>4)%2):e.heads==2?2:3)); // 0/1 full, 2 two-heads, 3 one-head — fixed below
 if(id=='poly')return (e.role||'lead')+'_'+((e.st=='prism'||e.st=='a')?'a':(t>>4)%2?'1':'0');
 if(id=='mirror')return e.shiny&&e.dullT<=0?(e.st=='volley'||e.st=='a'?'a':'0'):'d';
 if(id=='cyborg'&&e.st=='swap')return 'x';if(id=='pyrite'&&e.crystals<=0)return 'b';
 if(id=='winged')return e.st=='dive'||e.st=='a'?'a':(t>>4)%2?'1':'0';
 return (e.st=='intro'||e.st=='idle')?((t>>4)%2?'1':'0'):'a'}
function miniSpr(e){const fr=miniFrame(e);if(e.mini=='totem'){const n=e.heads;return n>=3?((e.anim>>4)%2?'mb_totem_1':'mb_totem_0'):n==2?'mb_totem_2':'mb_totem_3'}
 return 'mb_'+e.mini+'_'+fr}
function miniDefeated(e){const run=GS.run,M=MINIS[e.mini];if(!M)return;if(e._paid)return;e._paid=1;
 SAVE.stats.mini=(SAVE.stats.mini||0)+1;SAVE.miniKills[e.mini]=(SAVE.miniKills[e.mini]||0)+1;V5().miniDown++;
 banner(M.name+' DEFEATED',M.die,M.col,140);SFX.kill();shake(8);GS.glitch=16;GS.ca=12;GS.miniIntro=null;
 dropCoin(e.x,e.y,5+FX.int(4));const avail=run.pool.filter(k=>!run.used.has(k));const it=avail.length?FX.pick(avail):'crust';run.used.add(it);
 run.picks.push({t:'item',id:it,x:e.x-16,y:e.y+12,ped:1},{t:'coin',v:3,x:e.x+16,y:e.y+10});
 for(const o of run.ents)if(!o.dead&&(o.t=='bee'||o.t=='shardling')){o.dead=true;burst(o.x,o.y,'#ffd400',6)}
 if(run.room&&!run.room.cleared)roomClear();
 if(!SAVE.relics.includes('hover')){SAVE.relics.push('hover');run.unlocks.push('HOVER CRUMBS');setTimeout(()=>{if(GS.run!==run)return;banner('RELIC UNLOCKED','HOVER CRUMBS JOINS THE ITEM POOL','#00f0ff',140);SFX.secret()},2000)}
 const all=MINI_IDS.every(k=>SAVE.miniKills[k]);if(all&&!SAVE.skinOwn.includes('void')){SAVE.skinOwn.push('void');run.unlocks.push('VOID CRUMB SKIN');setTimeout(()=>{if(GS.run!==run)return;banner('SKIN UNLOCKED','VOID CRUMB — COSMETIC ONLY','#ff2bd6',140);SFX.secret()},3600)}
 save()}
function miniGroupAlive(e){return GS.run.ents.filter(o=>!o.dead&&o.mini==e.mini&&(e.pair?o.pair==e.pair:true))}
{const _ke=killEnemy;killEnemy=function(e){if(e&&e.mini){if(e.dead)return;e.dead=true;GS.run.kills++;SAVE.bestiary[e.mini]=(SAVE.bestiary[e.mini]||0)+1;hitstop(6);SFX.kill();burst(e.x,e.y,MINIS[e.mini].col,24,2.4);
  const left=miniGroupAlive(e);if(!left.length)miniDefeated(e);return}_ke(e)}}
{const _de=damageEnemy;damageEnemy=function(e,dm,s){if(e&&e.mini&&e.st=='intro')return;
 if(e&&e.mini=='mirror'&&e.shiny&&!(e.dullT>0)&&s&&typeof s=='object'&&s.vx!=null){const behind=Math.sign(s.vx||0)===e.face;if(!behind){const sp=Math.hypot(s.vx,s.vy)||1;const b=ebullet(e.x,e.y,-s.vx/sp*2.2,-s.vy/sp*2.2,{col:'#c080ff',r:3,life:140});if(b)b.trap=0;burst(e.x,e.y,'#c080ff',6);SFX.hit();if(s.hit)s.hit.add(e);return}}
 if(e&&e.mini=='pyrite'&&e.crystals>0&&s){e.crystals=Math.max(0,e.crystals-1);dm*=.35;burst(e.x,e.y-16,'#ffd400',6);if(e.crystals==0)floatText(e.x,e.y-20,'CRACKED','#ffd400')}
 if(e&&e.mini=='totem'&&e.headHp){e.headHp[e.head]-=dm;e.flash=5;SFX.hit();if(e.headHp[e.head]<=0){e.heads--;burst(e.x,e.y-e.heads*14,MINIS.totem.col,16,2);floatText(e.x,e.y-20,['SPEAK NO','SEE NO','HEAR NO'][e.head]+' DOWN','#ffd400');e.head=Math.min(2,e.head+1);if(e.heads<=0){e.hp=0;killEnemy(e);return}e.cd=40;e.st='idle'}else e.hp=e.headHp.reduce((a,b)=>a+Math.max(0,b),0);e.max=MINIS.totem.hp*3*(1+.2*((GS.run.floor||1)-1));return}
 if(e&&e.mini=='poly'&&e.role=='lead'&&s&&typeof s=='object'&&s.vx!=null&&!s.ghost){const a=Math.atan2(s.vy,s.vx);for(const o of[-.4,0,.4])ebullet(e.x,e.y,Math.cos(a+o+Math.PI)*1.6,Math.sin(a+o+Math.PI)*1.6,{col:'#9be7ff',r:2.5})}
 _de(e,dm,s)}}
function miniMove(e,tx,ty,sp){const ddx=tx-e.x,ddy=ty-e.y,dd=Math.hypot(ddx,ddy)||1;moveBody(e,ddx/dd*Math.min(sp,dd),ddy/dd*Math.min(sp,dd),false,e.fly)}
function updateMini(e){const run=GS.run,P=run.P,M=MINIS[e.mini];if(!M)return;e.anim++;if(e.flash>0)e.flash--;if(e.dullT>0){e.dullT--;if(e.dullT==0)e.shiny=1}const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,aim=Math.atan2(dy,dx);e.face=dx>0?1:-1;
 const done=(cd)=>{e.st='idle';e.cd=cd;e.stt=0;e.k=0;e.lane=null;e.mark=null};const p2=e.ph>1||(e.hp/e.max)<.4;
 if(e.mini=='quartz'&&e.crown<6&&e.anim%36==0&&e.st!='shards'&&e.st!='shatter')e.crown++;
 if(e.mini=='scream'&&e.hp/e.max<.4&&e.ph<2){e.ph=2;banner('PHASE 2','STATIC SCREAM','#ff2bd6',80);SFX.scream();GS.glitch=20;run.ebul.length=0}
 if(e.mini=='quartz'&&e.hp/e.max<.4&&!e.shattered){e.shattered=1;e.ph=2;e.st='shatter';e.stt=0;banner('PHASE 2','THE CROWN SHATTERS','#ffb0e0',80);SFX.shatter&&SFX.shatter()||SFX.glitch();shake(8)}
 switch(e.st){
 case'intro':if(e.stt==(e.mini=='scream'?130:100))miniIntro(e);if(--e.stt<=0){e.st='idle';e.cd=30}break;
 case'idle':{if(e.mini=='winged')miniMove(e,clamp(P.x+Math.cos(e.anim*.03)*40,40,RPW-40),clamp(40+Math.sin(e.anim*.04)*16,30,70),.7);
  else if(e.mini=='poly'&&e.role!='lead'){const lead=run.ents.find(o=>o.mini=='poly'&&o.role=='lead'&&!o.dead);const c=lead||{x:RPW/2,y:RPH/2};e.ang=(e.ang||0)+.03;miniMove(e,c.x+Math.cos(e.ang)*34,c.y+Math.sin(e.ang)*24,.8)}
  else miniMove(e,RPW/2+Math.cos(e.anim*.015)*40,RPH/2-8+Math.sin(e.anim*.02)*12,.4);
  if(--e.cd<=0){let pk=FX.pick(M.pats);if(pk==e.last)pk=FX.pick(M.pats);e.last=pk;e.st=pk;e.stt=0;e.k=0;if(['chomp','dive','stomp','scream','laser'].includes(pk))SFX.warn()}break}
 // Chrome Screamer
 case'scream':{if(e.stt==0)SFX.scream();e.stt++;if(e.stt==18||e.stt==36){ring(e.x,e.y+(p2?8:16),p2?20:16,1.35,e.stt*.1,{col:'#ff2bd6',r:3,gap:p2?0:.4,gapA:aim});shake(5);GS.ca=8;fxAdd({k:'ring',x:e.x,y:e.y+12,r:8,life:20,col:'#ff2bd6',big:50})}if(e.stt>70)done(60);break}
 case'spit':{if(e.stt++%12==1){fan(e.x,e.y+18,aim,p2?7:5,.7,2.1,{col:'#c0b0d0',r:2.8});e.k++;SFX.shoot(.6)}if(e.k>=(p2?5:3))done(50);break}
 case'chomp':{if(!e.lane)e.lane={a:aim,x:e.x,y:e.y};e.stt++;if(e.stt<28){e.lane.a+=clamp(angDiff(e.lane.a,aim),-.04,.04);e.lane.x=e.x;e.lane.y=e.y}
  else{if(e.stt==28){e.cx=Math.cos(e.lane.a);e.cy=Math.sin(e.lane.a);e.lane=null;SFX.slam()}const hit=moveBody(e,e.cx*4.2,e.cy*4.2,false,false);
   if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+2)hurtPlayer(2,e);if(hit||e.stt>70){shake(8);ring(e.x,e.y,10,1.2,0,{col:'#e8e0f0'});done(55)}}break}
 // Red-Eye Chrome
 case'laser':{if(!e.lane)e.lane={a:aim,x:e.x-e.face*6,y:e.y-6};e.stt++;e.lane.a+=clamp(angDiff(e.lane.a,aim),-.03,.03);e.lane.x=e.x-e.face*8;e.lane.y=e.y-6;
  if(e.stt>24&&e.stt%2==0){const a=e.lane.a;ebullet(e.lane.x,e.lane.y,Math.cos(a)*3.2,Math.sin(a)*3.2,{col:'#ff4a1a',r:2.5,life:80});if(e.stt%8==0)SFX.shoot(1.4)}if(e.stt>70){e.lane=null;done(55)}break}
 case'swap':{if(e.stt==0){e.chrome=!e.chrome;GS.glitch=10;burst(e.x,e.y,e.chrome?'#c0a878':'#141018',12)}e.stt++;if(e.stt%10==1){fan(e.x,e.y,aim,3,.3,2,{col:e.chrome?'#ffd400':'#ff2bd6',r:2.5});e.k++}if(e.k>=3)done(50);break}
 // Red Stogie
 case'rings':{if(e.stt++%18==1){const a=aim+(FX()-.5)*.2,sp=1.3;for(let i=0;i<10;i++){const aa=a+i*TAU/10;if(Math.abs(angDiff(i*TAU/10,0))<.7)continue;ebullet(e.x+e.face*10,e.y+4,Math.cos(a)*sp+Math.cos(aa)*.15,Math.sin(a)*sp+Math.sin(aa)*.15,{col:'#c0c0c8',r:2.2,life:200})}e.k++;SFX.shoot(.4)}if(e.k>=3)done(55);break}
 case'stomp':{if(e.stt==0)e.mark={x:e.x,y:e.y+16,r:18,t:28};e.stt++;if(e.stt==28){explode(e.x,e.y+10,28,8,'hot');for(let i=0;i<8;i++){const a=i*TAU/8;ebullet(e.x,e.y,Math.cos(a)*1.4,Math.sin(a)*1.4,{col:'#ff8a00',r:3})}stampDecal('scorch',e.x,e.y+8);if(Math.hypot(P.x-e.x,P.y-e.y)<32)hurtPlayer(1,e);e.mark=null}if(e.stt>50)done(60);break}
 // Hexcomb
 case'bees':{if(e.stt==0){let n=0;for(const o of run.ents)if(o.t=='bee'&&!o.dead)n++;for(let i=0;i<3&&n<5;i++,n++){const a=FX()*TAU,m=spawnEnemy('bee',e.x+Math.cos(a)*20,e.y+Math.sin(a)*16);if(m)m.wake=8}}e.stt++;if(e.stt>40)done(70);break}
 case'grid':{if(e.stt++%22==1){const off=e.k%2?8:0;for(let x=TILE+6+off;x<RPW-TILE;x+=16)ebullet(x,TILE+6,0,1.05,{col:'#ffd400',r:2.5,life:220});e.k++;SFX.shoot(.4)}if(e.k>=3)done(55);break}
 // Black Cut
 case'burst':{if(e.stt==1){ring(e.x,e.y,p2?16:12,1.5,FX(),{col:'#7a2cff',r:3,life:260});SFX.shatter&&SFX.shatter()||SFX.hit()}e.stt++;if(e.stt>36)done(50);break}
 case'volley':{if(e.stt++%14==1){fan(e.x,e.y,aim,5,.55,2.2,{col:e.mini=='mirror'?'#c080ff':'#7a2cff',r:2.8});e.k++;SFX.shoot(.7)}if(e.k>=3)done(50);break}
 // Pyrite King
 case'coins':{if(e.stt++%14==1){const tx=P.x+(FX()-.5)*40,ty=P.y+(FX()-.5)*30;V5().coins.push({x:e.x,y:e.y,t:50,spin:0,tx,ty});e.k++;SFX.coin&&SFX.coin()}if(e.k>=4)done(60);break}
 case'spikes':{if(e.stt==1){for(let i=0;i<6;i++){const tx=clamp(P.x+(FX()-.5)*70,TILE+16,RPW-TILE-16),ty=clamp(P.y+(FX()-.5)*40,TILE+16,RPH-TILE-16);V5().spikes.push({x:tx,y:ty,t:50,up:22})}SFX.warn()}e.stt++;if(e.stt>55)done(60);break}
 // Silver Blaze
 case'trail':{if(e.stt==0){e.cx=Math.cos(aim);e.cy=Math.sin(aim)}e.stt++;moveBody(e,e.cx*3.2,e.cy*3.2,false,false);if(e.stt%4==0)run.puddles.push({x:e.x,y:e.y+4,r:8,t:160,crumb:1});if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r)hurtPlayer(1,e);if(e.stt>28)done(50);break}
 case'wave':{if(e.stt++%8==1){const a=aim+(e.k-1)*.35;fan(e.x,e.y,a,5,.8,1.7,{col:'#ff8a00',r:3});e.k++;SFX.shoot(.5)}if(e.k>=4)done(55);break}
 // Low-Poly Five
 case'orbit':{e.stt++;if(e.role=='lead'&&e.stt%20==1){ring(e.x,e.y,8,1.2,e.stt*.1,{col:'#9be7ff',r:2.5});e.k++}if(e.stt>80)done(40);break}
 case'prism':{if(e.role=='lead'&&e.stt++%16==1){fan(e.x,e.y,aim,6,.9,1.8,{col:'#c0f0ff',r:2.5});e.k++;SFX.glitch()}else e.stt++;if(e.stt>70)done(50);break}
 // Gilded Wings
 case'feathers':{if(e.stt++%10==1){fan(e.x,e.y,aim,p2?7:5,.7,2.3,{col:'#ffd400',r:2.5,life:200});e.k++;SFX.shoot(.8)}if(e.k>=4)done(50);break}
 case'dive':{if(e.stt==0)e.mark={x:P.x,y:P.y,r:14,t:24};e.stt++;if(e.stt<24){e.mark.x+=clamp(P.x-e.mark.x,-1.2,1.2);e.mark.y+=clamp(P.y-e.mark.y,-1.2,1.2)}
  if(e.stt==24){e.cx=(e.mark.x-e.x)/14;e.cy=(e.mark.y-e.y)/14;SFX.slam()}if(e.stt>=24){moveBody(e,e.cx*5,e.cy*5,false,true);if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r+2)hurtPlayer(2,e)}if(e.stt>50){e.mark=null;done(60)}break}
 // No-Evil Totem
 case'curse':{if(e.stt==0){const kind=['speak','see','hear'][e.head]||'speak';if(kind=='speak'){P.silenced=90;floatText(P.x,P.y-16,'NO FIRE','#ff2bd6')}
   if(kind=='see'){GS.blind=90;floatText(P.x,P.y-16,'NO SEE','#7a2cff')}if(kind=='hear'){GS.muteTell=90;floatText(P.x,P.y-16,'NO HEAR','#c080ff')}SFX.warn()}e.stt++;if(e.stt>40)done(50);break}
 case'shots':{if(e.stt++%16==1){fan(e.x,e.y-e.heads*8,aim,4,.4,1.8,{col:'#e0b0e0',r:2.5});e.k++;SFX.shoot(.5)}if(e.k>=3)done(50);break}
 // Black Mirror
 case'reflect':{e.shiny=1;e.stt++;if(e.stt%16==1){fan(e.x,e.y,aim,3,.25,2,{col:'#c080ff',r:2.5});e.k++}if(e.k>=3)done(50);break}
 case'shards':{if(e.stt++%14==1){if(e.crown>0){const b=ebullet(e.x,e.y-18,Math.cos(aim)*1.4,Math.sin(aim)*1.4,{col:'#ffb0e0',r:3.2,life:240});if(b)b.home=1.15;e.crown--;e.k++;SFX.shoot(.7)}else e.k=99}if(e.k>=4||e.stt>60)done(50);break}
 case'pillars':{if(e.stt==1){for(let i=1;i<=6;i++){const x=clamp(e.x+Math.cos(aim)*i*20,TILE+16,RPW-TILE-16),y=clamp(e.y+Math.sin(aim)*i*16,TILE+16,RPH-TILE-16);V5().spikes.push({x,y,t:36+i*5,up:18,crystal:1})}SFX.warn()}e.stt++;if(e.stt>70)done(60);break}
 case'shatter':{if(e.stt==0){ring(e.x,e.y-12,18,1.6,FX(),{col:'#ffb0e0',r:3.5,life:260});for(let i=0;i<10;i++){const a=i*TAU/10,b=ebullet(e.x,e.y-16,Math.cos(a)*1.7,Math.sin(a)*1.7,{col:'#f4e8ff',r:3,life:220});if(b)b.home=.8}e.crown=0;GS.ca=10}e.stt++;if(e.stt>50)done(70);break}
 default:if(e.st!='idle'&&e.st!='intro'){e.stt=(e.stt||0)+1;if(e.stt>80)done(40)}}
 if(e.st!='intro'&&e.st!='dive'&&e.st!='chomp'&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-2)hurtPlayer(1,e)}
// wrap updateEnemies: run minis first (spd 0 dummy not needed), then pit-kill grounded foes
{const _ue=updateEnemies;updateEnemies=function(){const run=GS.run;if(run)for(const e of run.ents){if(e.dead)continue;if(e.mini){if(e.wake>0){e.wake--;continue}if(e.flash>0)e.flash--;updateMini(e)}}
 _ue();if(!GS.run)return;for(const e of GS.run.ents){if(e.dead||e.fly||(e.mini&&MINIS[e.mini]&&MINIS[e.mini].fly))continue;if(pitAt(e.x,e.y)&&(Math.hypot(e.vx||0,e.vy||0)>.25||e._kb))pitKillEnemy(e)} }}
{const _de2=damageEnemy;damageEnemy=function(e,dm,s){_de2(e,dm,s);if(e&&!e.dead&&(e.vx||e.vy))e._kb=1}}
// after movement, clear _kb next tick
// ===== room enter / hub / tick =====
{const _er=enterRoom;enterRoom=function(id,from){_er(id,from);const run=GS.run;if(!run)return;initTraps(run.room);if(run.v5){run.v5.coins=[];run.v5.spikes=[]}
 if(run.room.kind=='miniboss'&&!run.room.cleared&&run.room.mini){const M=MINIS[run.room.mini];if(M){banner(M.name,M.sub,M.col,110);GS.glitch=Math.max(GS.glitch,12)}}}}
{const _ur=updateRun;updateRun=function(){if(GS.blind>0)GS.blind--;if(GS.muteTell>0)GS.muteTell--;_ur();if(GS.run&&GS.mode=='play'&&!GS.heroIntro){trapTick();const r=GS.run;if(r&&r.ents){for(const e of r.ents)if(!e.dead&&e.hp<=0)e.dead=true;if(r.room&&!r.room.cleared&&r.ents.every(e=>e.dead||e.hp<=0))roomClear()}}}}
// curator + stats hooks
{const _rp=renderPanel;renderPanel=function(id){_rp(id);if(id=='curator'){const L=$('pList');const hdr=document.createElement('p');const n=Object.keys(SAVE.miniKills||{}).length;hdr.textContent='MINI-BOSSES: '+n+' / '+MINI_IDS.length+'  ·  KILLS: '+(SAVE.stats.mini||0);L.appendChild(hdr);
  for(const k of MINI_IDS){const kn=(SAVE.miniKills||{})[k],M=MINIS[k];const row=document.createElement('div');row.className='row info';const ic=document.createElement('canvas');const spr=k=='poly'?'mb_poly_lead_0':k=='totem'?'mb_totem_0':'mb_'+k+'_0';
   /* reuse existing row builder if present */ }
  // append using the same row() in scope? it's inside renderPanel. Fall back to simple lines:
  for(const k of MINI_IDS){const kn=(SAVE.miniKills||{})[k]||0,M=MINIS[k];const p=document.createElement('div');p.className='row info';p.innerHTML='<span>'+(kn?M.name:'??? (MINI)')+'</span><small>'+(kn?M.sub+' · BEATEN '+kn+'X':'NOT YET DEFEATED')+'</small><em>'+(kn?'★':'-')+'</em>';L.appendChild(p)}}
 if(id=='cat'){const box=$('pList').querySelector('.stats');if(box){const s=document.createElement('span');s.textContent='MINI-BOSSES';const v=document.createElement('span');v.textContent=String(SAVE.stats.mini||0);box.appendChild(s);box.appendChild(v)}}}}
