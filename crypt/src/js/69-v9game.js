// ---- v0.9 game: enter/exit THE MIRROR FEED, static form, timer, new mini AI, champion mods, item hooks ----
function v9WorldW(r){return ((r&&r.gw)||13+0)+2?(((r&&r.gw)||13)+2)*TILE:RPW}
function v9RememberFeed(){if(!SAVE.unlocked.includes('mirrorfeed')){SAVE.unlocked.push('mirrorfeed');SAVE.seen=SAVE.seen||{};SAVE.seen.feed=1;save()}}
function v9ApplyStatic(on){const P=GS.run&&GS.run.P;if(!P)return;P.staticForm=on?1:0;if(on){P._mirrorSpd=P.spd;P.spd+=.06}else if(P._mirrorSpd){P.spd=P._mirrorSpd;delete P._mirrorSpd}}
function v9EnterMirror(){const run=GS.run;if(!run||run.mirror||run.over)return false;
 const R=run.room;if(!R||!R.feed||!R.feed.broken)return false;
 if(!run.mirrorF)run.mirrorF=v9BuildMirrorFloor(run.F,run.seed,run.floor);
 run._realF=run.F;run._realRoom=R.id!=null?R.id:run.F.rooms.indexOf(R);run._realXY=[R.feed?v9WorldW(R)-( (R.feed.x+1)*TILE+8 ):Pxy(),run.P.y];
 // store exact entrance at the mirror, flipped
 const W=v9WorldW(R);const mx=(R.feed.x+1)*TILE+8,my=(R.feed.y+1)*TILE+8;
 run._realXY=[mx,my];
 run.F=run.mirrorF;run.mirror=1;run.mirrorT=MIRROR_TIMER;run.mirrorEject=0;
 v9ApplyStatic(1);v9RememberFeed();
 const dest=run.F.rooms[run._realRoom]||run.F.rooms[run.F.feedRoom]||run.F.rooms[run.F.start];
 enterRoom(dest.id!=null?dest.id:run.F.rooms.indexOf(dest),null);GS.slide=null;
 const d=run.room&&run.room.feed;if(d){run.P.x=(d.x+1)*TILE+8;run.P.y=Math.min(((run.room.gh||7)+1)*TILE-16,(d.y+1)*TILE+8+18)}else{run.P.x=W-mx;run.P.y=my+18}
 run.P.inv=Math.max(run.P.inv,40);run._feedCd=40;
 playSong('mirror');GS.glitch=Math.max(GS.glitch,24);GS.ca=Math.max(GS.ca,16);
 banner(MIRROR_NAME,MIRROR_SUB+'  ·  STATIC FORM. TIMER TICKS.','#00f0ff',150);
 SFX.glitch();return true}
function Pxy(){return GS.run.P.x}
function v9ExitMirror(why){const run=GS.run;if(!run||!run.mirror)return false;
 const P=run.P,back=run._realF,rid=run._realRoom,xy=run._realXY||[RPW/2,RPH/2];
 run.mirror=0;run.mirrorT=0;run.F=back||run.F;v9ApplyStatic(0);
 if(why=='eject'){P.hp=Math.max(1,P.hp);P.inv=120}
 enterRoom(rid!=null?rid:run.F.start,null);GS.slide=null;
 if(xy){P.x=xy[0];P.y=xy[1]}
 // stand just south of the entrance mirror so we don't immediately re-enter
 if(run.room&&run.room.feed){P.x=(run.room.feed.x+1)*TILE+8;P.y=Math.min(RPH-20,(run.room.feed.y+1)*TILE+8+18)}
 P.inv=Math.max(P.inv,50);run._feedCd=40;
 playSong('f'+run.floor);GS.glitch=16;GS.ca=10;
 const line=why=='eject'?'THE STATIC SPITS YOU OUT.':why=='timer'?'THE FEED TIMES OUT.':why=='clear'?'SIGNAL RESTORED.':'YOU STEPPED BACK.';
 banner(why=='clear'?'MIRROR CLEARED':'LEFT THE FEED',line,'#00f0ff',110);
 SFX.glitch();run._realF=null;return true}
function v9HitFeed(n){const run=GS.run,R=run&&run.room;if(!R||!R.feed||R.feed.broken)return false;
 R.feed.hp-=n||1;burst((R.feed.x+1)*TILE+8,(R.feed.y+1)*TILE+8,'#00f0ff',6,1.2);SFX.hit();
 if(R.feed.hp<=0){R.feed.broken=1;R.feed.hp=0;banner('THE FEED CRACKS','WALK IN.','#00f0ff',90);SFX.shatter&&SFX.shatter()||SFX.glitch();GS.ca=8;GS.glitch=10}return true}
function v9FeedPx(R){if(!R||!R.feed)return null;return{x:(R.feed.x+1)*TILE+8,y:(R.feed.y+1)*TILE+8}}
function v9TickFeed(){const run=GS.run;if(!run||GS.mode!='play'||GS.heroIntro||GS.slide)return;
 if(run._feedCd>0){run._feedCd--;return}
 const R=run.room,P=run.P,pt=v9FeedPx(R);if(!pt)return;
 // player shots crack the glass
 if(!R.feed.broken){for(const s of run.shots){if(s.dead)continue;if(Math.hypot(s.x-pt.x,s.y-pt.y)<12){s.dead=true;v9HitFeed(s.dmg||1)}}}
 const d=Math.hypot(P.x-pt.x,P.y-pt.y);
 if(R.feed.broken&&d<14){if(run.mirror){if(R.feed.exit)v9ExitMirror(R.reflect?'clear':'leave')}
  else if(R.cleared&&!(typeof BOT!=='undefined'&&BOT.on)){run._feedStay=(run._feedStay||0)+1;if(run._feedStay>22)v9EnterMirror()}
 }else run._feedStay=0}
function v9TickMirror(){const run=GS.run;if(!run||!run.mirror||GS.mode!='play'||GS.paused||GS.heroIntro)return;
 if(run.P&&run.P.god)return; // tests / god mode shouldn't get yeeted mid-check
 run.mirrorT=(run.mirrorT||0)-1;if(run.mirrorT<=0){run.mirrorT=0;v9ExitMirror('timer')}}
// shots against the feed + enter/exit + timer
{const _ur=updateRun;updateRun=function(){_ur();if(!GS.run||GS.mode!='play')return;v9TickFeed();v9TickMirror();v9TickEchoes();v9TickMute()}}
// double damage + shard ward + eject instead of dying
{const _hurt=hurtPlayer;hurtPlayer=function(n,src){const run=GS.run,P=run&&run.P;if(!run||!P)return _hurt(n,src);
 if(P.mirrorShard&&P.mirrorWard&&!(P.inv>0||rolling(P)||P.god||run.over)){P.mirrorWard=0;P.inv=45;floatText(P.x,P.y-12,'REFLECTED','#00f0ff');burst(P.x,P.y,'#00f0ff',10,1.4);SFX.ding&&SFX.ding()||SFX.hit();return}
 if(run.mirror&&!P.god){n=(n||1)*2;if(!(P.inv>0||rolling(P)||run.over)){const blocked=P.shield>0;if(!blocked){const dead=P.hp-n<=0;if(dead){if(P.revive>0)return _hurt(n,src);P.inv=90;v9ExitMirror('eject');return}}}}
 return _hurt(n,src)}}
// no hearts in the static
{const _up=updatePicks;updatePicks=function(){const run=GS.run,P=run&&run.P;if(run&&run.mirror&&P){for(const p of run.picks){if(p.t=='heart'&&Math.hypot(P.x-p.x,P.y-p.y)<(p.ped?10:8)+4){if(!p._denied){floatText(p.x,p.y-12,'NO HEARTS IN THE STATIC','#00f0ff');p._denied=1}p.near=true}}
  run.picks=run.picks.map(p=>p);const hearts=run.picks.filter(p=>p.t=='heart');
  // temporarily mark hearts as far by bumping their y? simpler: skip via a flag
  const hide=new WeakSet();for(const p of run.picks)if(p.t=='heart'){p._hx=p.x;p.x=9999;hide.add(p)}
  _up();for(const p of run.picks){if(p._hx!=null){p.x=p._hx;delete p._hx}}}else _up()}}
// first-hit ward resets each room
{const _er=enterRoom;enterRoom=function(id,from){_er(id,from);const run=GS.run,P=run&&run.P;if(P&&P.mirrorShard)P.mirrorWard=1;
 if(run&&run.mirror){GS.ca=Math.max(GS.ca,8);if(run.room&&run.room.reflect&&!run.room._bannered){run.room._bannered=1;banner('REFLECTION ROOM','A SHARD OF THE FEED. THE EXIT IS OPEN.','#00f0ff',110)}
  if(run.room&&run.room.kind!='boss'&&run.room.kind!='reflect')playSong('mirror')}
 // tint freshly spawned pack
 if(run&&run.mirror)for(const e of run.ents){e.mirrorTint=1;e.col=e.col||'#ff2bd6'}}}
// split preview: delayed cyan echo of player shots
const V9_ECHOES=[];
function v9TickEchoes(){const run=GS.run;if(!run||!V9_ECHOES.length)return;for(const q of V9_ECHOES){q.t--;if(q.t<=0&&!q.fired&&run.P&&run.P.splitPreview){q.fired=1;const s=mkShot(q.a,.55,false,'#00f0ff');if(s){s.x=q.x;s.y=q.y;s.echo=1;s.ghost=1}}}
 for(let i=V9_ECHOES.length-1;i>=0;i--)if(V9_ECHOES[i].t<=-2)V9_ECHOES.splice(i,1)}
{const _fire=fire;fire=function(dx,dy){_fire(dx,dy);const run=GS.run,P=run&&run.P;if(P&&P.splitPreview){const a=Math.atan2(dy,dx);V9_ECHOES.push({t:10,a,x:P.x,y:P.y-2,fired:0})}}}
// muted story: nearby enemy bullets crawl
function v9TickMute(){const run=GS.run,P=run&&run.P;if(!P||!P.mutedStory||!run.ebul)return;
 for(const b of run.ebul){if(b.dead)continue;if(Math.hypot(b.x-P.x,b.y-P.y)<86){if(!b._ms){b._ms=1;b.vx*=.45;b.vy*=.45}}}}
// unlock relic into the pool when first picked in the reflection room
{const _gi=giveItem;giveItem=function(P,id,silent){_gi(P,id,silent);const it=ITEMS[id];if(it&&it.mirror&&SAVE.relics&&!SAVE.relics.includes(id)){SAVE.relics.push(id);if(GS.run)GS.run.unlocks.push(it.name);save()}}}
// ---- champion / arena mods on spawn ----
{const _sm=spawnMini;spawnMini=function(id,x,y,role){const e=_sm(id,x,y,role);if(!e)return e;const run=GS.run,mod=run&&run.room&&run.room.kind=='miniboss'&&run.room.miniMod;
 if(mod=='enraged'&&e){e.spd=(e.spd||.45)*1.3;e.enraged=1;e.max=Math.round(e.max*1.1);e.hp=e.max}
 if(mod=='shielded'&&e&&!role){e.crystals=Math.max(e.crystals||0,3);e.shielded=1}
 if(mod=='twin'&&e&&!role&&!e._twin&&id!='poly'&&id!='totem'){const o=_sm(id,x+22,y-8,role);if(o){o._twin=1;o.hp=Math.round(o.hp*.55);o.max=o.hp;e.hp=Math.round(e.hp*.55);e.max=e.hp;e._twin=1}}
 return e}}
{const _se=spawnEnemy;spawnEnemy=function(t,x,y,champ,bossId){const e=_se(t,x,y,champ,bossId);if(e&&GS.run&&GS.run.mirror)e.mirrorTint=1;return e}}
// ---- new mini-boss patterns ----
function v9MiniMove(e,tx,ty,sp){if(typeof miniMove==='function')return miniMove(e,tx,ty,sp);const dx=tx-e.x,dy=ty-e.y,d=Math.hypot(dx,dy)||1;e.x+=dx/d*(sp||.5);e.y+=dy/d*(sp||.5)}
{const _um=updateMini;updateMini=function(e){const M=MINIS[e.mini];if(!M||MINI_IDS_CORE.indexOf(e.mini)>=0)return _um(e);
 const run=GS.run,P=run.P,dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,aim=Math.atan2(dy,dx);e.anim++;if(e.flash>0)e.flash--;e.face=dx>0?1:-1;
 const done=(cd)=>{e.st='idle';e.cd=cd;e.stt=0;e.k=0;e.lane=null;e.mark=null};
 const p2=e.hp/e.max<.4;const en=e.enraged?0.8:1;
 switch(e.st){
 case'intro':if(e.stt==(e.stt||100)){if(e.stt==100||e.stt==undefined){e.stt=e.stt||100}}if(e.stt==null)e.stt=100;if(e.stt==100)miniIntro(e);if(--e.stt<=0){e.st='idle';e.cd=30}break;
 case'idle':v9MiniMove(e,RPW/2+Math.cos(e.anim*.02)*36,RPH/2-6+Math.sin(e.anim*.025)*14,.4*(e.enraged?1.25:1));
  if(--e.cd<=0){let pk=FX.pick(M.pats);if(pk==e.last)pk=FX.pick(M.pats);e.last=pk;e.st=pk;e.stt=0;e.k=0;if(['cone','dial','banners','error'].includes(pk))SFX.warn()}break;
 // WHISTLING KETTLE: steam puddles, then a telegraph cone of scalding spray
 case'steam':{if(e.stt==0){for(let i=0;i<4;i++){const a=FX()*TAU,rr=18+FX()*28;run.puddles.push({x:e.x+Math.cos(a)*rr,y:e.y+Math.sin(a)*rr,r:10,t:140,steam:1,col:'#e8e0d0'})}SFX.warn()}
  e.stt++;if(e.stt%8==0)burst(e.x,e.y-12,'#e8e0d0',3,.6);if(e.stt>44)done(50*en);break}
 case'cone':{if(!e.lane)e.lane={a:aim};e.stt++;e.lane.a+=clamp(angDiff(e.lane.a,aim),-.05,.05);
  if(e.stt>18&&e.stt%3==0){const a=e.lane.a+(FX()-.5)*.15;ebullet(e.x+Math.cos(a)*10,e.y+Math.sin(a)*8,Math.cos(a)*2.4,Math.sin(a)*2.4,{col:'#ffd400',r:3,life:50});if(e.stt%6==0)SFX.shoot(.5)}
  if(e.stt>55){e.lane=null;done(55*en)}break}
 // PUSH NOTIF: vertical banners slam, then a burst of like-shots
 case'banners':{if(e.stt==0){e.marks=[];for(let i=0;i<(p2?4:3);i++){const x=clamp(P.x+(i-1)*36+(FX()-.5)*10,TILE+16,RPW-TILE-16);e.marks.push({x,y:TILE+8,t:22,w:22,h:RPH-2*TILE})}SFX.warn()}
  e.stt++;if(e.stt==22){for(const m of e.marks){if(P.x>m.x-m.w/2&&P.x<m.x+m.w/2&&P.y>TILE&&P.y<RPH-TILE)hurtPlayer(1,e);fxAdd({k:'ring',x:m.x,y:RPH/2,r:8,life:12,col:'#ffd400',big:20});shake(4)}e.marks=null}
  if(e.stt>40)done(55*en);break}
 case'likes':{if(e.stt++%10==1){fan(e.x,e.y,aim,p2?6:4,.55,2.0,{col:'#ffd400',r:2.6});e.k++;SFX.shoot(.7)}if(e.k>=3)done(50*en);break}
 // THE HANDSHAKE: dial-up telegraph then a thick packet beam + bouncing packets
 case'dial':{if(e.stt==0){e.lane={a:aim,x:e.x,y:e.y};GS.glitch=Math.max(GS.glitch,8);SFX.tapestop&&SFX.tapestop()||SFX.warn()}
  e.stt++;e.lane.a+=clamp(angDiff(e.lane.a,aim),-.02,.02);
  if(e.stt>28&&e.stt<=70&&e.stt%2==0){const a=e.lane.a;ebullet(e.x,e.y,Math.cos(a)*3.4,Math.sin(a)*3.4,{col:'#c0a878',r:3.2,life:70});if(e.stt%8==0)SFX.shoot(1.2)}
  if(e.stt>80){e.lane=null;done(60*en)}break}
 case'packets':{if(e.stt++%16==1){const a=aim+(FX()-.5)*.4;const b=ebullet(e.x,e.y,Math.cos(a)*1.5,Math.sin(a)*1.5,{col:'#48e070',r:3.4,life:200});if(b)b.bounce=2;e.k++;SFX.shoot(.5)}if(e.k>=4)done(55*en);break}
 // DEAD AIR: snow blinds, then needles from the edges
 case'blizzard':{if(e.stt==0){GS.blind=Math.max(GS.blind||0,70);GS.glitch=Math.max(GS.glitch,14);SFX.glitch()}
  e.stt++;if(e.stt%10==0)burst(TILE+FX()*(RPW-2*TILE),TILE+FX()*(RPH-2*TILE),'#9be7ff',2,.4);if(e.stt>50)done(50*en);break}
 case'needles':{if(e.stt++%8==1){const side=e.k%4,x=side==0?TILE+4:side==1?RPW-TILE-4:TILE+FX()*(RPW-2*TILE),y=side==2?TILE+4:side==3?RPH-TILE-4:TILE+FX()*(RPH-2*TILE);
   const a=Math.atan2(P.y-y,P.x-x);ebullet(x,y,Math.cos(a)*2.1,Math.sin(a)*2.1,{col:'#00f0ff',r:2.2,life:160});e.k++;SFX.shoot(.4)}if(e.k>=(p2?8:6))done(50*en);break}
 // YOUR OWN STATIC: delayed mimic + fires your last aim back
 case'mime':{if(!e.trail)e.trail=[];e.trail.push({x:P.x,y:P.y});if(e.trail.length>28)e.trail.shift();
  const t=e.trail[0];if(t)v9MiniMove(e,t.x,t.y,.9);e.stt++;if(e.stt>70)done(20*en);break}
 case'echo':{if(e.stt==0){e.aimBack=Math.atan2(P.aim?P.y-e.y:dy,P.aim?P.x-e.x:dx)}
  e.stt++;if(e.stt%8==1){const a=Math.atan2(P.y-e.y,P.x-e.x);fan(e.x,e.y,a,3,.3,2.2,{col:'#ff2bd6',r:2.5});e.k++;SFX.shoot(.8)}if(e.k>=4)done(50*en);break}
 // BUFFERING WHEEL: rotating safe-gap ring, then a 404 burst
 case'spin':{if(e.stt==0){e.gap=FX()*TAU;e.rad=28}e.stt++;e.gap+=.07*(e.enraged?1.3:1);e.rad=28+6*Math.sin(e.stt*.1);
  const ang=Math.atan2(P.y-e.y,P.x-e.x),ad=Math.abs(angDiff(ang,e.gap)),dist=Math.hypot(P.x-e.x,P.y-e.y);
  if(dist<e.rad+8&&dist>e.rad-8&&ad>.45)hurtPlayer(1,e);
  if(e.stt>90)done(40*en);break}
 case'error':{if(e.stt==0){ring(e.x,e.y,16,1.5,FX(),{col:'#00f0ff',r:3,life:200});floatText(e.x,e.y-20,'404','#00f0ff');SFX.glitch();GS.ca=8}
  e.stt++;if(e.stt==8){for(let i=0;i<12;i++){const a=i*TAU/12;ebullet(e.x,e.y,Math.cos(a)*1.8,Math.sin(a)*1.8,{col:'#ff2bd6',r:2.6,life:180})}}
  if(e.stt>40)done(60*en);break}
 default:if(e.st!='idle'&&e.st!='intro'){e.stt=(e.stt||0)+1;if(e.stt>90)done(40)}}
 if(e.st!='intro'&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-2)hurtPlayer(1,e)}}
// puddles: steam tick already uses generic damage in updateRun; mark steam as butter-slow + light damage via crumb? existing loop: p.crumb / p.ghost / p.butter / else damage. steam can be else (damage).
// VOID CRUMB stays on the original 12; CYAN STATIC for beating every mini including new
{const _md=miniDefeated;miniDefeated=function(e){const run=GS.run;_md(e);
 const allNew=MINI_IDS_ALL.every(k=>SAVE.miniKills[k]);
 if(allNew&&!SAVE.skinOwn.includes('cyan')){SAVE.skinOwn.push('cyan');if(run)run.unlocks.push('CYAN STATIC SKIN');setTimeout(()=>{if(GS.run!==run)return;banner('SKIN UNLOCKED','CYAN STATIC — COSMETIC ONLY','#00f0ff',140);SFX.secret()},3800);save()}}}
{const _de=damageEnemy;damageEnemy=function(e,dm,s){if(e&&e.shielded&&e.crystals>0&&e.mini!='pyrite'){e.crystals--;dm*=.3;e.flash=5;burst(e.x,e.y-12,'#00f0ff',6);if(e.crystals==0)floatText(e.x,e.y-16,'SHIELD OUT','#00f0ff')}return _de(e,dm,s)}}
