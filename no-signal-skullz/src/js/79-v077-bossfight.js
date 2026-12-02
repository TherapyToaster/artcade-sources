// =====================================================================
// v0.7.7 HARDER BOSS FIGHTS — themed minion waves (telegraphed portals, capped), minion drops (pity), Fat Coty's
// telegraphed wheelchair RAM (wall crash = stun), a 3rd phase for the 2-phase bosses, +15% HP, moon blades visible again.
// =====================================================================
const B7={maxAlive:0,cap:6,portals:[],pity:0,waves:0,spawned:0,drops:0,rams:0,crashes:0,log:[]};
// ---- themed minion sprites (64px, code-drawn) ----
const B7SPR={
 nugget:g=>{E2(g,32,38,17,14,'#c98a2e');E2(g,32,36,15,12,'#e0a848');g.fillStyle='#f6d080';for(const[x,y]of[[24,30],[36,28],[40,40],[28,42]])g.fillRect(x,y,3,2);
  E2(g,26,35,4,4,'#fff');E2(g,38,35,4,4,'#fff');E2(g,27,36,2,2,'#111');E2(g,39,36,2,2,'#111');LN(g,[22,30,29,32],'#111',2);LN(g,[42,30,35,32],'#111',2);
  g.fillStyle='#111';g.fillRect(28,43,9,2);LN(g,[26,50,24,60],'#c98a2e',3);LN(g,[38,50,40,60],'#c98a2e',3);E2(g,50,46,5,4,'#f8387f');g.fillStyle='#fff';g.font='bold 5px monospace';g.fillText('DIP',45,48)},
 colacan:g=>{RR(g,22,16,20,36,4,'#c81020');g.fillStyle='#ddd';g.fillRect(22,16,20,4);g.fillRect(22,48,20,4);g.fillStyle='#fff';g.fillRect(24,28,16,6);g.fillStyle='#c81020';g.font='bold 6px monospace';g.fillText('COLA',24,33);
  E2(g,28,40,3,3,'#fff');E2(g,36,40,3,3,'#fff');g.fillStyle='#111';g.fillRect(27,40,2,2);g.fillRect(35,40,2,2);LN(g,[25,36,30,38],'#111',1.5);LN(g,[39,36,34,38],'#111',1.5);
  for(let k=0;k<4;k++)E2(g,26+k*4,12-(k%2)*3,3,3,'#f2eef4')},
 watcher:g=>{E2(g,32,30,18,16,'#FFD400');E2(g,32,30,14,12,'#fff');E2(g,32,30,7,7,'#00f0ff');E2(g,32,30,3,3,'#111');g.fillStyle='#fff';g.fillRect(34,26,2,2);
  g.strokeStyle='#ff0040';g.lineWidth=1;for(const[a,b]of[[20,24],[44,36],[24,38]]){g.beginPath();g.moveTo(a,b);g.lineTo(a+(a<32?5:-5),b+2);g.stroke()}
  for(let k=0;k<4;k++)LN(g,[20+k*8,46,18+k*8+(k%2)*4,56],'#c9a300',2)},
 moonling:g=>{E2(g,32,32,16,16,'#ff00c8');E2(g,30,32,15,15,'#00f0ff');E2(g,28,32,14,14,'#FFD400');E2(g,36,30,13,14,'#000');
  E2(g,24,30,2.5,2.5,'#111');g.fillStyle='#111';g.fillRect(20,38,6,2);for(let k=0;k<4;k++)b7spark(g,46+(k%2)*8,14+k*10,2,'#fff')},
 portalA:g=>{for(let k=0;k<3;k++){g.strokeStyle=['#ff00c8','#00f0ff','#FFD400'][k];g.lineWidth=3;g.beginPath();g.ellipse(32,36,22-k*6,26-k*7,0,0,7);g.stroke()}E2(g,32,36,6,8,'#fff')},
 portalB:g=>{for(let k=0;k<3;k++){g.strokeStyle=['#00f0ff','#FFD400','#ff00c8'][k];g.lineWidth=3;g.beginPath();g.ellipse(32,36,20-k*6,28-k*7,0,0,7);g.stroke()}E2(g,32,36,4,6,'#fff')},
 warn:g=>{E2(g,32,32,10,10,'#ff0040');E2(g,32,32,5,5,'#fff')},
 exhaust:g=>{E2(g,32,32,14,14,'#ff8a00');E2(g,32,32,9,9,'#FFD400');E2(g,32,32,4,4,'#fff')},
};
for(const k in B7SPR){SPRITES[k]=B7SPR[k];SPR[k]=toTex(draw(B7SPR[k]))}
Object.assign(ENEMIES,{
 nugget:{n:'NUGGET',spr:'nugget',ai:'chase',hp:22,spd:2.5,dmg:5,r:.28,s:.42,bob:.1,bones:0,score:5,gib:['#e0a848','#f6d080','#f8387f'],bark:['NUG LIFE','DIP ME']},
 colacan:{n:'SHAKEN COLA',spr:'colacan',ai:'kamikaze',hp:18,spd:2.8,dmg:14,r:.26,s:.42,bob:.08,bones:0,score:5,gib:['#c81020','#fff','#5a2a10'],bark:['FIZZ','SHAKEN NOT STIRRED']},
 watcher:{n:'HATE WATCHER',spr:'watcher',ai:'shooter',hp:30,spd:1.4,dmg:7,r:.3,s:.48,bob:.35,bones:0,score:5,proj:'orb',pspd:5,cd:2,range:12,keep:5,gib:['#FFD400','#fff','#00f0ff'],bark:['WATCHING','YOU ALSO MATTER']},
 moonling:{n:'MOONLING',spr:'moonling',ai:'blink',hp:26,spd:2.4,dmg:6,r:.28,s:.44,bob:.3,bones:0,score:5,blink:3.6,gib:['#ff00c8','#00f0ff','#FFD400']},
});
// ---- themed waves: HP thresholds + every phase change; size grows with phase; never more than B7.cap (6) minions alive ----
const B7WAVES={fat:{t:['nugget','nugget','crumbling'],at:[.85,.65,.35,.15],tr:7},toasty:{t:['moonling','moonling','hallu'],at:[.85,.6,.35,.15],tr:7.5},
 triggered:{t:['colacan','colacan','minion'],at:[.85,.65,.4,.15],tr:6.5},blankey:{t:['watcher','glitchling','watcher'],at:[.9,.7,.5,.3,.1],tr:7.5},
 nit:{t:['fakecrew','minion','fakecrew'],at:[.85,.6,.35,.15],tr:7},glitch:{t:['glitchling','minion','antenna'],at:[.85,.6,.4,.2],tr:7}};
// ---- tougher, still-fair phases ----
(function tune(){const by=id=>BOSSES.find(b=>b.id==id);
 for(const id of['fat','toasty','triggered','blankey','nit'])by(id).hp=Math.round(by(id).hp*1.1);
 const fat=by('fat');fat.phases[0].attacks.push({p:'ram',spd:8.5,cd:7,first:5,dmg:18,wind:.9});
 fat.phases[1].attacks=fat.phases[1].attacks.filter(a=>a.p!='charge');fat.phases[1].attacks.push({p:'ram',spd:9.5,cd:4.6,first:1.5,dmg:20,wind:.8});
 fat.phases.push({hp:.25,spr:'fatR',rage:2,card:'MOTOR MODE: 850 WHEELCHAIR HP',move:{want:2.5,spd:2.3},attacks:[{p:'ram',spd:10.5,cd:4.2,first:1.5,dmg:20,wind:.75},{p:'slam',n:24,spd:5.5,cd:3.6,dmg:12},{p:'spread',n:7,arc:1.1,spd:6,cd:1.7,dmg:9,T:'pizzaP'},{p:'foodrain',n:2,cd:9}]});
 fat.taunts.ram=['BEEP BEEP!','OUTTA MY WAY, I\'M HUNGRY','FULL THROTTLE','ZERO TO PIZZA IN 3 SECONDS'];fat.taunts.crash='OOF. WHO PUT THAT WALL THERE';
 const ty=by('toasty');ty.phases.push({hp:.25,spr:'toastyR',rage:2,card:'3•30•2026 — TOTALITY',dark:5.5,orbit:{n:4,r:2.2,spd:2.6,dmg:14},move:{want:3.5,spd:1.8},attacks:[{p:'hearts',n:7,arc:1.3,spd:5,cd:1.4,dmg:10,turn:.5},{p:'ring',n:14,spd:3.6,cd:3,dmg:8,T:'moonb'},{p:'teleport',cd:7,first:4}]});
 const tr=by('triggered');tr.phases.push({hp:.25,spr:'trigR',rage:2,card:'FULL MELTDOWN',move:{want:3.5,spd:2},attacks:[{p:'candles',n:4,cd:3.2,dmg:15,warn:1},{p:'spread',n:5,arc:.9,spd:6,cd:1.5,dmg:9,T:'balloon'},{p:'bomb',spd:4.5,cd:4.5,dmg:8,n:10,fuse:1},{p:'clone',n:1,cd:12,first:2}]});
 const nt=by('nit');nt.phases.push({hp:.25,spr:'nitT',rage:2,card:'TRUST NO ONE.',mask:3,move:{want:3.5,spd:1.9},attacks:[{p:'sweep',spd:6,cd:.09,dmg:6,rate:1.3},{p:'spread',n:7,arc:1.2,spd:5.5,cd:1.8,dmg:9,T:'shard'},{p:'teleport',cd:7,first:3}]});
 // old summons now come from the wave system (same cap) — keep the clone trick, drop the plain summons
 for(const id of['toasty','nit'])for(const ph of by(id).phases)ph.attacks=ph.attacks.filter(a=>a.p!='summon')})();
// ---- Fat Coty's wheelchair RAM: wind-up (rev + exhaust + red lane telegraph), dash, wall crash = stun + x1.5 damage ----
PATTERNS.ram=function(b,A,base){if(b.windup>0||b.charge||b.stun>0)return;b.windup=A.wind||.8;b.windT=b.windup;b.ramA=base;b.ramS=A.spd;b.ramD=A.dmg;B7.rams++;
 const L=b.B.taunts.ram;if(L){const s=L[(rnd()*L.length)|0];pop(b.x,b.y,s,b.B.col);if(rnd()<.5)msg('FAT COTY: '+s)}tone(70,b.windup,'sawtooth',.07,160)};
for(const k in PATTERNS){const o=PATTERNS[k];PATTERNS[k]=function(b,A,base){b.atkT=.45;return o.call(this,b,A,base)}}
// ---- frame-state + waves wrapper around updateBoss ----
const _b7updateBoss=updateBoss;
updateBoss=function(b,dt,d,dx,dy,sees){const x0=b.x,y0=b.y;b.atkT=(b.atkT||0)-dt;b.hurtT=(b.hurtT||0)-dt;
 if(b.stun>0){b.stun-=dt;b.spdNow=0;if(((b.stun*8)|0)%2)gib(b.x,b.y,['#888','#ff8a00'],1,.9,.4);return}
 if(b.windup>0){b.windup-=dt;const k=1-b.windup/b.windT;if(k<.45)b.ramA=Math.atan2(dy,dx); // tracks you for the first 45%, then locks (side-step to dodge)
  if(rnd()<.5)gib(b.x-Math.cos(b.ramA)*.6,b.y-Math.sin(b.ramA)*.6,['#ff8a00','#FFD400','#fff'],1,.25,1.2);
  if(b.windup<=0){b.charge={vx:Math.cos(b.ramA)*b.ramS,vy:Math.sin(b.ramA)*b.ramS,t:1.1,dmg:b.ramD,ram:1,age:0,hit:1,rhit:0};shake(3);SFX.rage();flash('#ff8a00',.1)}
  b.spdNow=0;return}
 const ch=b.charge;_b7updateBoss(b,dt,d,dx,dy,sees);
 if(ch&&ch.ram){ch.age+=dt;if(!ch.rhit&&Math.hypot(P.x-b.x,P.y-b.y)<1){ch.rhit=1;hurt(ch.dmg*b.dm,'melee');shake(5);pop(P.x,P.y,'RAMMED','#f8387f')}const mv=Math.hypot(b.x-x0,b.y-y0),want=Math.hypot(ch.vx,ch.vy)*dt;fx.push({x:b.x-ch.vx*.06,y:b.y-ch.vy*.06,s:.5,z:.2,T:SPR.exhaust,glow:1});
  if(ch.age>.08&&mv<want*.3){b.charge=null;b.stun=1.4;B7.crashes++;shake(7);hitStop(.12);SFX.boom();gib(b.x,b.y,['#c9ccd6','#e3b303','#ff8a00','#fff'],26,.3,3);pop(b.x,b.y,'CRASH! STUNNED','#00f0ff');msg(b.B.taunts.crash||'CRASH!')}}
 b.spdNow=(b.spdNow||0)*.8+(Math.hypot(b.x-x0,b.y-y0)/Math.max(dt,1e-4))*.2;
 b7waves(b,dt)};
function b7alive(){let n=0;for(const e of ents)if(e.minion&&e.hp>0)n++;return n+B7.portals.length}
function b7spot(b){for(let k=0;k<40;k++){const a=rnd()*6.283,r=2+rnd()*6,x=b.x+Math.cos(a)*r,y=b.y+Math.sin(a)*r;if(x<1.5||y<1.5||x>MW-1.5||y>MH-1.5||solid(x,y))continue;
  if(Math.hypot(x-P.x,y-P.y)<4)continue;if(solid(x+.3,y)||solid(x-.3,y)||solid(x,y+.3)||solid(x,y-.3))continue;return[x,y]}return null}
function b7wave(b,n,why){const W=B7WAVES[b.B.id];if(!W)return 0;let s=0;for(let i=0;i<n&&b7alive()<B7.cap;i++){const p=b7spot(b);if(!p)break;B7.portals.push({x:p[0],y:p[1],t:.9,type:W.t[(B7.spawned+i)%W.t.length],b});B7.minPD=Math.min(B7.minPD??99,Math.hypot(p[0]-P.x,p[1]-P.y));s++}
 if(s){B7.waves++;B7.log.push({boss:b.B.id,why,n:s,phase:b.phase,hp:+(b.hp/b.max).toFixed(2)});SFX.summon();if(why!='trickle')pop(b.x,b.y,'MINIONS INCOMING','#ff00c8')}return s}
function b7waves(b,dt){const W=B7WAVES[b.B.id];if(!W||b.freed)return;if(!b.w7){b.w7={done:new Set(),ph:b.phase,tr:W.tr,q:[]}}
 const f=b.hp/b.max,ph=b.phase||0,rg=b.B.phases[ph].rage?1:0;
 W.at.forEach((t,i)=>{if(f<=t&&!b.w7.done.has(i)){b.w7.done.add(i);b.w7.q.push({n:2+ph,why:'hp'+t})}});
 if(ph!=b.w7.ph){b.w7.ph=ph;b.w7.q.push({n:2+ph,why:'phase'+ph})}
 // queued waves wait for room under the cap (never dropped); partial waves keep the remainder queued
 while(b.w7.q.length&&b7alive()<B7.cap){const w=b.w7.q[0],s=b7wave(b,w.n,w.why);if(!s)break;w.n-=s;if(w.n<=0)b.w7.q.shift();else{w.why+='+';break}}
 if((b.w7.tr-=dt)<=0){b.w7.tr=Math.max(6,W.tr-ph);if(!b.w7.q.length&&b7alive()==0&&(b.w7.trk=(b.w7.trk||0)+1)<=4)b7wave(b,1+(ph>1?1:0),'trickle')}}
// portals: .9s telegraph, then the minion steps out (awake, not elite)
function b7portals(dt){B7.portals=B7.portals.filter(p=>{p.t-=dt;if(p.t>0){fx.push({x:p.x,y:p.y,s:.7+(.9-p.t)*.3,z:0,T:((p.t*10)|0)%2?SPR.portalA:SPR.portalB,glow:1});return true}
  if(!p.b||p.b.freed||p.b.hp<=0)return false;const m=spawnEnemy(p.type,p.x,p.y,{minion:true,awake:true,elite:false});stats.total++;B7.spawned++;gib(p.x,p.y,['#ff00c8','#00f0ff','#fff'],14,.5,2);SFX.tele();return false})}
// ---- update wrapper: portals, ram lane telegraph, visible moon blades (they were cleared before drawing) ----
// existing summon/clone patterns share the same cap
for(const k of['summon','clone']){const o=PATTERNS[k];PATTERNS[k]=function(b,A,base){const room=B7.cap-b7alive();if(room<=0){if(k=='clone')PATTERNS.teleport(b);return}return o(b,Object.assign({},A,{n:Math.min(A.n||1,room)}),base)}}
const _b7update=update;
update=function(dt){_b7update(dt);if(state!='play'||!boss)return;if(boss.freed){B7.portals=[];return}
 b7portals(dt);const b=boss;B7.maxAlive=Math.max(B7.maxAlive,b7alive());
 if(b.windup>0){const k=1-b.windup/b.windT,blink=((b.windup*12)|0)%2;for(let i=1;i<=9;i++){const x=b.x+Math.cos(b.ramA)*i*.8,y=b.y+Math.sin(b.ramA)*i*.8;if(solid(x,y))break;if(i<=2+k*8)fx.push({x,y,s:.18+(blink?.06:0),z:0,T:SPR.warn,glow:1})}
  fx.push({x:b.x-Math.cos(b.ramA)*.7,y:b.y-Math.sin(b.ramA)*.7,s:.35+k*.4,z:.15,T:SPR.exhaust,glow:1})}
 const ph=b.B.phases[b.phase||0];if(ph.orbit&&b.orb!=null&&!b.freed){const O=ph.orbit;for(let k=0;k<O.n;k++){const a=b.orb+k*6.283/O.n;fx.push({x:b.x+Math.cos(a)*O.r,y:b.y+Math.sin(a)*O.r,s:.4,z:.25,T:SPR.moonb,glow:1})}}};
// ---- minion drops while the boss is up: 30% health/ammo (what you need most), guaranteed every 4th minion ----
const _b7kill=kill;
kill=function(e,o){_b7kill(e,o);if(!e.minion||!boss||boss.freed)return;B7.pity++;if(rnd()<.3||B7.pity>=4){B7.pity=0;B7.drops++;
 const w=WEAPONS[P.w],am={bul:'ammo',sh:'shells',cell:'cells',rk:'rockets'}[w.amm];const low=P.hp<P.maxhp*.6;
 pickups.push({t:(low||!am)&&!FL.noHealth?'health':(am||'ammo'),x:e.x,y:e.y});if(rnd()<.35)pickups.push({t:'ammo',x:e.x+.2,y:e.y+.1})}};
// ---- hurt frame + stunned bonus damage ----
const _b7damage=damage;
damage=function(e,amt,o){if(e&&e.t=='boss'&&!e.freed&&e.hp>0){if(!e.shielded&&!(e.mask=='comedy'))e.hurtT=.28;if(e.stun>0){amt*=1.5;if(rnd()<.2)pop(e.x,e.y,'x1.5 STUNNED','#00f0ff')}}return _b7damage(e,amt,o)};
// reset per floor
const _b7build=buildFloor;buildFloor=function(){B7.portals=[];B7.pity=0;return _b7build.apply(this,arguments)};
