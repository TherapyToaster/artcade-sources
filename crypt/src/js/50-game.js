// ---- run state, player, combat, rooms ----
function newPlayer(heroId){const H=HEROES[heroId],U=SAVE.up;const P={hero:heroId,x:RPW/2,y:RPH/2+20,vx:0,vy:0,r:5,face:1,aim:[0,1],
 maxhp:H.hp+U.hp*2,hp:0,dmg:H.dmg+U.dmg*.5,rate:H.rate,spd:H.spd,shotSpd:H.shotSpd,range:H.range,size:H.size,pierce:0,bounce:0,homing:0,poison:0,shots:1,
 luck:U.luck*.05,goat:0,insider:0,revive:0,shieldMax:0,shield:0,items:{},order:[],
 jam:0,crumbs:0,magnet:0,blanks:2,blanksMax:2,blankR:72,chain:0,crit:0,rollCdMul:1,rollIF:0,orbs:0,sour:0,kernel:0,burn:0,steam:0,capeRegen:0,capeT:0,goldChance:0,roll:null,rollCd:0,wpn:null,ammo:0,timerT:0,lag:0,ghosts:0,skin:SAVE.skins[heroId]||'classic',gold:U.purse*5+(heroId=='pyrite'?10:0),cd:0,inv:0,shotN:0,god:false,walk:0};
 P.hp=P.maxhp;giveItem(P,H.start,true);return P}
function giveItem(P,id,silent){const it=ITEMS[id];P.items[id]=(P.items[id]||0)+1;P.order.push(id);if(it.fx)it.fx(P);
 if(!silent){banner(it.name,it.d,'#ffd400');SFX.item();GS.ca=Math.max(GS.ca,8)}
 const run=GS.run;if(run)for(const s of SYNERGIES)if(!run.syn.has(s.id)&&s.need.every(k=>P.items[k])){run.syn.add(s.id);setTimeout(()=>{banner('SYNERGY: '+s.name,s.d,'#ff2bd6');SFX.glitch();GS.glitch=14},silent?0:1600)}}
const hasSyn=id=>GS.run&&GS.run.syn.has(id);
function startRun(heroId,seed){seed=seed>>>0||((Math.random()*1e9)>>>0);const used=new Set();const pool=itemPool();
 const run={seed,hero:heroId,floor:1,F:null,room:null,P:newPlayer(heroId),ents:[],shots:[],ebul:[],picks:[],parts:[],puddles:[],texts:[],kills:0,goldGot:0,time:0,used,pool,syn:new Set(),flow:null,flowT:0,over:false,perks:[],chal:SAVE.chal.filter(c=>CHALLENGES[c]),chatT:0,unlocks:[]};
 if(run.chal.includes('glass')){run.P.maxhp=2;run.P.hp=2}
 GS.run=run;SAVE.stats.runs++;SAVE.last=heroId;save();for(const k in run.P.items)if(run.P.items[k]&&ITEMS[k].sig){} // signature item already applied
 if(run.P.items.toaster&&run.P.items.butter)run.syn.add('toastrain');
 loadFloor(1);GS.mode='play';setMode('play');}
function loadFloor(n){const run=GS.run;run.floor=n;run.F=genFloor(run.seed,n,run.pool,run.used);run.F.rooms.forEach(r=>{r.visited=false;r.seen=false;r.secretOpen={};r.crack={};r.live=null});
 SAVE.stats.best=Math.max(SAVE.stats.best,n);save();enterRoom(run.F.start,null);playSong('f'+n);
 const P=run.P;P.blanks=Math.max(P.blanks,P.blanksMax);if(P.breakfast&&n>1)P.hp=Math.min(P.maxhp,P.hp+P.breakfast);
 banner(THEMES[n].sub+' — '+THEMES[n].name,FLOOR_LINES[n]||'IT GETS GLITCHIER.',THEMES[n].accent,150);GS.glitch=20;GS.ca=12}
const FLOOR_LINES={1:'FIND FAT COTY. CLEAR ROOMS TO OPEN DOORS.',2:'SOMEONE IS ABOUT TO GET TRIGGERED.',3:'IT GETS COZY. TOO COZY.',4:'THE TOASTER IS ON. LAST FLOOR.'};
function roomAt(gx,gy){return GS.run.F.rooms.find(r=>r.gx==gx&&r.gy==gy)}
function enterRoom(id,fromDir){const run=GS.run,R=run.F.rooms[id],P=run.P;const prev=run.room;
 if(prev&&GS.roomBg&&fromDir){GS.slide={from:GS.roomBg,dir:fromDir,t:0}}
 run.room=R;R.visited=true;for(const d in R.doors)run.F.rooms[R.doors[d]].seen=true;if(P.insider)for(const r of run.F.rooms)r.seen=true;
 if(!R.bg)R.bg=bakeRoom(R,R.theme||run.floor);GS.roomBg=R.bg;initRoomProps(R);
 run.ents=[];run.shots=[];run.ebul=[];run.parts=[];run.puddles=[];run.flow=null;
 if(!R.live)R.live=R.pickups.map(p=>({...p,x:(p.x+1)*TILE+8+(p.jx||0),y:(p.y+1)*TILE+8+(p.jy||0)}));run.picks=R.live;
 if(!R.cleared)for(const s of R.spawns)spawnEnemy(s.t,(s.x+1)*TILE+8,(s.y+1)*TILE+8,s.champ,s.boss);
 if(fromDir){const d=OPP[fromDir];const[tx,ty]=DOOR_TILE[d];P.x=(tx+1)*TILE+8;P.y=(ty+1)*TILE+8;const[dx,dy]=DIRS[d];P.x-=dx*4;P.y-=dy*4}
 P.vx=P.vy=0;P.shield=P.shieldMax;P.cd=Math.max(P.cd,10);
 if(R.kind=='boss'&&!R.cleared){playSong(R.secretBoss?'boss5':'boss'+run.floor);}else if(prev&&prev.kind=='boss')playSong('f'+run.floor);
 if(R.kind=='secret'&&!R.found){R.found=true;banner('SECRET ROOM','EVERYONE HAS SECRETS.','#ff2bd6');SFX.secret()}
 if(R.kind=='treasure'&&!R.found){R.found=true;banner('TREASURE ROOM','','#ffd400',70)}
 if(R.kind=='shop'&&!R.found){R.found=true;if(run.chal.includes('broke')){R.live.length=0;banner('TOASTY MART: CLOSED','NO SHOPPING CHALLENGE','#ff2045',90)}else banner('TOASTY MART','WALK INTO AN ITEM TO BUY IT','#48e070',90)}
 if(R.arena&&!R.cleared&&!R.alarmed){R.alarmed=1;banner('ARENA LOCKDOWN','ALARM! CLEAR THE ROOM.','#ff2045',90);SFX.alarm()}}
function spawnEnemy(t,x,y,champ,bossId){const run=GS.run;if(t=='boss'){run.ents.push(makeBoss(bossId,x,y+8));return}
 const E=ENEMIES[t],fl=Math.min(run.floor,MAX_FLOOR),mul=(1+.45*(fl-1))*(champ?2:1);const e={t,x,y,vx:0,vy:0,r:E.r,hp:E.hp*mul,max:E.hp*mul,spd:E.spd*(1+.1*(fl-1))*(run.chal.includes('turbo')?1.3:1),champ,fly:E.fly,cd:60+FX.int(60),wake:36,flash:0,st:0,a:FX()*TAU,alpha:1,slow:0,poison:null,face:1};
 if(t=='lurker'){e.dormant=true;e.wake=0}run.ents.push(e);return e}
// ---- tile collision ----
function solidAt(tx,ty,forPlayer){const run=GS.run,R=run?run.room:GS.hub&&GS.hub.room;if(tx<0||ty<0||tx>=RW||ty>=RH)return true;
 if(tx==0||ty==0||tx==RW-1||ty==RH-1){const d=ty==0&&tx==7?'n':ty==RH-1&&tx==7?'s':tx==0&&ty==4?'w':tx==RW-1&&ty==4?'e':null;if(!d||!R)return true;
  if(R.doors&&R.doors[d]!=null&&R.cleared&&forPlayer)return false;if(R.secretDoors&&R.secretDoors[d]!=null&&R.secretOpen&&R.secretOpen[d]&&R.cleared&&forPlayer)return false;
  if(R.hubGate&&d=='n'&&forPlayer)return false;return true}
 if(!R||!R.grid)return false;return !!(R.sgrid||R.grid)[(ty-1)*13+tx-1]}
function solidPx(x,y,forPlayer){return solidAt(Math.floor(x/TILE),Math.floor(y/TILE),forPlayer)}
function boxHit(x,y,r,forPlayer){if(r<=8)return solidPx(x-r,y-r,forPlayer)||solidPx(x+r,y-r,forPlayer)||solidPx(x-r,y+r,forPlayer)||solidPx(x+r,y+r,forPlayer);
 const n=Math.ceil(2*r/12);for(let i=0;i<=n;i++){const k=-r+2*r*i/n;if(solidPx(x+k,y-r,forPlayer)||solidPx(x+k,y+r,forPlayer)||solidPx(x-r,y+k,forPlayer)||solidPx(x+r,y+k,forPlayer))return true}return false}
function moveBody(o,dx,dy,forPlayer,fly){let hitX=false,hitY=false;const chk=(x,y)=>fly?(x-o.r<TILE||x+o.r>RPW-TILE||y-o.r<TILE||y+o.r>RPH-TILE):boxHit(x,y,o.r,forPlayer);
 if(dx){if(!chk(o.x+dx,o.y))o.x+=dx;else hitX=true}if(dy){if(!chk(o.x,o.y+dy))o.y+=dy;else hitY=true}return hitX||hitY}
function los(ax,ay,bx,by){const n=Math.ceil(Math.hypot(bx-ax,by-ay)/6);for(let i=1;i<n;i++){const x=ax+(bx-ax)*i/n,y=ay+(by-ay)*i/n;if(solidPx(x,y,false))return false}return true}
// flow field toward player for ground enemies (BFS over the 13x7 floor)
function flowField(){const run=GS.run,P=run.P;const f=new Int16Array(91).fill(999);const px=clamp(Math.floor(P.x/TILE)-1,0,12),py=clamp(Math.floor(P.y/TILE)-1,0,6);
 const g=run.room.sgrid||run.room.grid;f[py*13+px]=0;const q=[[px,py]];while(q.length){const[x,y]=q.shift();for(const[dx,dy]of Object.values(DIRS)){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>12||ny>6)continue;const i=ny*13+nx;if(g[i]||f[i]<=f[y*13+x]+1)continue;f[i]=f[y*13+x]+1;q.push([nx,ny])}}run.flow=f}
function flowDir(e){const run=GS.run,P=run.P,f=run.flow;const tx=Math.floor(e.x/TILE)-1,ty=Math.floor(e.y/TILE)-1;
 if(!f||tx<0||ty<0||tx>12||ty>6||f[ty*13+tx]<=1||los(e.x,e.y,P.x,P.y)){const a=Math.atan2(P.y-e.y,P.x-e.x);return[Math.cos(a),Math.sin(a)]}
 let best=null,bv=f[ty*13+tx];for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=tx+dx,ny=ty+dy;if(nx<0||ny<0||nx>12||ny>6)continue;
  const gg=run.room.sgrid||run.room.grid;if(dx&&dy&&(gg[ty*13+nx]||gg[ny*13+tx]))continue;const v=f[ny*13+nx];if(v<bv){bv=v;best=[dx,dy]}}
 if(!best)return[0,0];const cx2=(tx+best[0]+1)*TILE+8,cy2=(ty+best[1]+1)*TILE+8,a=Math.atan2(cy2-e.y,cx2-e.x);return[Math.cos(a),Math.sin(a)]}
// ---- effects ----
function banner(title,sub,col='#ffd400',dur=110){GS.banner={title,sub,col,t:0,dur}}
function floatText(x,y,s,col='#ffd400'){GS.run&&GS.run.texts.push({x,y,s,col,t:0})}
function burst(x,y,col,n=8,sp=1.5){const run=GS.run||GS.hub;if(!run)return;for(let i=0;i<n;i++){const a=FX()*TAU,v=FX()*sp+.3;run.parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:18+FX.int(16),col,s:1+FX.int(2)})}}
function shake(n){if(SAVE.set.shake)GS.shake=Math.max(GS.shake,n)}
// ---- player ----
function readMove(){let mx=0,my=0;if(KEYS.has('a')||KEYS.has('q')&&false)mx-=1;if(KEYS.has('d'))mx+=1;if(KEYS.has('w'))my-=1;if(KEYS.has('s'))my+=1;
 if(TOUCH.l.on){mx=TOUCH.l.vx;my=TOUCH.l.vy}const m=Math.hypot(mx,my);if(m>1){mx/=m;my/=m}return[mx,my]}
function readAim(){let ax=0,ay=0;if(KEYS.has('ArrowLeft'))ax-=1;if(KEYS.has('ArrowRight'))ax+=1;if(KEYS.has('ArrowUp'))ay-=1;if(KEYS.has('ArrowDown'))ay+=1;
 if(ax||ay){if(ax&&ay){ax*=.7071;ay*=.7071}return{x:ax,y:ay,src:'key'}}
 const P=GS.run.P;if(MOUSE.down){const mx=MOUSE.x-ROOMX-P.x,my=MOUSE.y-ROOMY-P.y,m=Math.hypot(mx,my)||1;return{x:mx/m,y:my/m,src:'mouse'}}
 if(TOUCH.r.on&&TOUCH.r.mag>.28){return assist({x:TOUCH.r.vx/TOUCH.r.mag,y:TOUCH.r.vy/TOUCH.r.mag,src:'stick'})}
 if(TOUCH.tapFire>0){TOUCH.tapFire--;const t=nearestTarget(999);if(t){const a=Math.atan2(t.y-P.y,t.x-P.x);return{x:Math.cos(a),y:Math.sin(a),src:'tap'}}return{x:P.aim[0],y:P.aim[1],src:'tap'}}
 if(SAVE.set.autofire&&!(TOUCH.r.on)){const t=nearestTarget(150);if(t){const a=Math.atan2(t.y-P.y,t.x-P.x);return{x:Math.cos(a),y:Math.sin(a),src:'auto'}}}
 return null}
function targetable(e){return !e.dead&&!e.dormant&&!(e.wake>0)&&!(e.t=='unfollow'&&e.alpha<.45)}
function nearestTarget(maxD){const run=GS.run,P=run.P;let best=null,bd=maxD;for(const e of run.ents){if(!targetable(e))continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<bd&&(e.boss||los(P.x,P.y,e.x,e.y))){bd=d;best=e}}return best}
function assist(a){if(!SAVE.set.assist)return a;const run=GS.run,P=run.P;const aa=Math.atan2(a.y,a.x);let best=null,bd=.42;
 for(const e of run.ents){if(!targetable(e))continue;const d=Math.abs(angDiff(aa,Math.atan2(e.y-P.y,e.x-P.x)));if(d<bd&&Math.hypot(e.x-P.x,e.y-P.y)<200){bd=d;best=e}}
 if(best){const ang=Math.atan2(best.y-P.y,best.x-P.x);GS.lock=best;return{x:Math.cos(ang),y:Math.sin(ang),src:a.src}}GS.lock=null;return a}
function fire(dx,dy){const run=GS.run,P=run.P;if(P.wpn&&P.ammo>0){fireWeapon(dx,dy);return}P.cd=P.rate;P.aim=[dx,dy];P.shotN++;const base=Math.atan2(dy,dx);const n=P.shots;const spread=n>1?.16:0;
 const every=hasSyn('toastrain')?4:8;const golden=(P.items.toaster&&P.shotN%every==0)||(P.goldChance>0&&FX()<P.goldChance);
 for(let i=0;i<n;i++){const a=base+(i-(n-1)/2)*spread;mkShot(a,golden?3:1,golden)}
 const gp=(P.items.rgb?1:0)+(P.ghosts||0);for(let k=1;k<=gp;k++)for(const s of[-1,1])mkShot(base+s*.17*k,.4,false,s<0?'#ff2bd6':'#00f0ff');casing(P,dx,dy);kick(dx,dy,.6);
 SFX.shoot(P.hero=='butter'?.6:P.hero=='glitch'?1.4:1);if(golden)SFX.ding()}
function mkShot(a,mul,golden,col){const run=GS.run,P=run.P;const sp=P.shotSpd;run.shots.push({x:P.x+Math.cos(a)*5,y:P.y+Math.sin(a)*5-2,vx:Math.cos(a)*sp+P.vx*.3,vy:Math.sin(a)*sp+P.vy*.3,
 r:(golden?P.size*1.6:P.size)*(mul<1?.7:1),dmg:P.dmg*mul,life:P.range,pierce:P.pierce,bounce:P.bounce,bounced:false,hit:new Set(),golden,col:col||(golden?'#ffd400':HEROES[P.hero].col),ghost:mul<1});return run.shots[run.shots.length-1]}
function hurtPlayer(n=1,src){const run=GS.run,P=run.P;if(P.inv>0||P.god||run.over||rolling(P))return;if(P.shield>0){P.shield--;P.inv=45;SFX.hit();floatText(P.x,P.y-10,'BLOCKED','#ffd400');burst(P.x,P.y,'#ffd400',10);return}
 P.hp-=n;P.inv=75;SFX.hurt();shake(8);hitstop(5);GS.ca=10;GS.glitch=Math.max(GS.glitch,8);burst(P.x,P.y,'#ff2045',12);
 if(P.goat)for(let i=0;i<P.goat;i++)mkShot(i*TAU/P.goat,.8,false,'#c8862a');
 if(P.hp<=0){if(P.revive>0){P.revive--;P.hp=2;P.inv=120;banner('CHALLENGE COIN!','NEVER BET AGAISNT ME,','#ffd400');SFX.item();return}playerDie()}}
function playerDie(){const run=GS.run;run.over=true;SFX.tapestop();stopSong();GS.glitch=40;GS.ca=20;SAVE.stats.deaths++;
 const bank=Math.floor(run.P.gold*.75*chalMul(run));run._bank=bank;run.endT=78}
const chalMul=run=>1+run.chal.reduce((a,c)=>a+CHALLENGES[c].bonus,0);
function endRun(won,bank){const run=GS.run;if(!run||run.ended)return;run.ended=true;try{window.__ttHS&&window.__ttHS(bank|0)}catch(e){}SAVE.gold+=bank;SAVE.stats.goldEarned+=bank;SAVE.stats.kills+=run.kills;if(won)SAVE.stats.clears++;save();
 if(won)for(const c of run.chal)SAVE.chalWins[c]=(SAVE.chalWins[c]||0)+1;save();
 GS.mode='over';setMode('over');$('over').classList.toggle('won',!!won);$('oTitle').textContent=won?'YOU BEAT THE CRYPT':'YOU DIED';$('oLine').textContent=won?'THIS IS ART! TOASTY COTY HAS BEEN TOASTED.':FX.pick(DEATH_LINES);
 $('oUnl').innerHTML=run.unlocks.length?'UNLOCKED: '+run.unlocks.join(' · '):'';if(won)winArt();
 const H=HEROES[run.hero];const st=[['SKULL',H.name],['FLOOR',run.floor],['KILLS',run.kills],['ITEMS',run.P.order.filter(k=>!ITEMS[k].sig).length],['GOLD LEFT',run.P.gold],['PERKS',run.perks.length],[won?'BANKED (100%'+(run.chal.length?' +BONUS':'')+')':'BANKED (75%'+(run.chal.length?' +BONUS':'')+')',bank],['TOTAL GOLD',SAVE.gold],['TIME',fmtTime(run.time)]];
 $('oStats').innerHTML=st.map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('');GS.lastRun={won,bank,floor:run.floor,kills:run.kills,hero:run.hero};playSong('hub')}
const fmtTime=f=>{const s=(f/60)|0;return (s/60|0)+':'+String(s%60).padStart(2,'0')};
function updatePlayer(){const run=GS.run,P=run.P;const[mx,my]=readMove();const sp=P.spd*(P.slow>0?.6:1)*(P.lastByte&&P.hp<=2?1.25:1);
 if(wantRoll()&&!P.roll&&P.rollCd<=0)startRoll(P,mx,my);if(P.rollCd>0)P.rollCd--;if(pressed('q')||pressed('b')||TOUCH.blank>0){TOUCH.blank=0;useBlank()}
 if((pressed('e')||pressed('f'))){for(const p of liveProps())if(p.k=='table'&&!p.flip&&Math.hypot(p.px-P.x,p.py-P.y)<24){flipTable(p);break}}
 if(P.roll)rollTick(P);else{P.vx=lerp(P.vx,mx*sp,.28);P.vy=lerp(P.vy,my*sp,.28)}if(Math.abs(P.vx)<.01)P.vx=0;if(Math.abs(P.vy)<.01)P.vy=0;
 v3PlayerTick(P);
 // door magnet: steer into open doorways
 const R=run.room;for(const d in DIRS){const open=(R.doors[d]!=null||(R.secretDoors[d]!=null&&R.secretOpen[d]))&&R.cleared;if(!open)continue;const[dx,dy]=DIRS[d];
  if(dx==0&&Math.sign(my)==dy&&Math.abs(P.x-RPW/2)<14&&Math.abs(P.y-(dy<0?TILE:RPH-TILE))<20)P.vx+=(RPW/2-P.x)*.15;
  if(dy==0&&Math.sign(mx)==dx&&Math.abs(P.y-RPH/2)<14&&Math.abs(P.x-(dx<0?TILE:RPW-TILE))<20)P.vy+=(RPH/2-P.y)*.15}
 moveBody(P,P.vx,P.vy,true);if(mx||my)P.walk+=Math.hypot(P.vx,P.vy)*.25;if(mx)P.face=mx>0?1:-1;
 if(P.slow>0)P.slow--;if(P.inv>0)P.inv--;if(P.cd>0)P.cd--;
 const a=readAim();if(a){if(Math.abs(a.x)>.2)P.face=a.x>0?1:-1;if(P.cd<=0&&!P.roll)fire(a.x,a.y)}
 // walk through a door?
 const out=P.y<TILE-2?'n':P.y>RPH-TILE+2?'s':P.x<TILE-2?'w':P.x>RPW-TILE+2?'e':null;
 if(out){const to=R.doors[out]!=null?R.doors[out]:R.secretDoors[out];if(to!=null){SFX.door();enterRoom(to,out)}}}
// ---- shots ----
function updateShots(){const run=GS.run,P=run.P;
 for(const s of run.shots){if(P.homing||(s.bounced&&hasSyn('smart'))){const t=nearestShotTarget(s);if(t){const k=(P.homing+(s.bounced&&hasSyn('smart')?.15:0));const a=Math.atan2(s.vy,s.vx),b=Math.atan2(t.y-s.y,t.x-s.x),sp=Math.hypot(s.vx,s.vy);const na=a+clamp(angDiff(a,b),-k,k);s.vx=Math.cos(na)*sp;s.vy=Math.sin(na)*sp}}
  if(s.bagel&&s.life<P.range){const a=Math.atan2(P.y-s.y,P.x-s.x),sp=Math.hypot(s.vx,s.vy);s.vx=lerp(s.vx,Math.cos(a)*sp,.12);s.vy=lerp(s.vy,Math.sin(a)*sp,.12);if(Math.hypot(P.x-s.x,P.y-s.y)<8){s.dead=true;continue}}
  const nx=s.x+s.vx,ny=s.y+s.vy;const bx=bulletSolid(nx,s.y),by=bulletSolid(s.x,ny);
  if(bx||by){const pr=propAtPx(nx,ny)||propAtPx(nx,s.y)||propAtPx(s.x,ny);if(pr&&!(pr.k=='table'&&!pr.flip)){hitProp(pr,s.dmg,s);if(s.bomb)explode(s.x,s.y,26,P.dmg*2.4,'bomb');s.dead=true;burst(s.x,s.y,s.col,4,.8);continue}
   {let t2=terrAtPx(nx,ny);if(t2<0)t2=terrAtPx(nx,s.y);if(t2<0)t2=terrAtPx(s.x,ny);if(t2>=0){hitTerr(t2,shotTerrDmg(s));if(s.bomb){explode(s.x,s.y,26,P.dmg*2.4,'bomb');s.dead=true;continue}}}
   if(s.bagel){if(bx)s.vx*=-1;if(by)s.vy*=-1;continue}secretHit(nx,ny);if(s.bounce>0){s.bounce--;s.bounced=true;if(bx)s.vx*=-1;if(by)s.vy*=-1;SFX.hit()}else{s.dead=true;burst(s.x,s.y,s.col,4,.8);continue}}else{s.x=nx;s.y=ny}
  if(--s.life<=0){s.dead=true;if(s.bomb)explode(s.x,s.y,26,P.dmg*2.4,'bomb');burst(s.x,s.y,s.col,3,.6);continue}
  for(const e of run.ents){if(e.dead||s.hit.has(e)||e.dormant)continue;if(e.t=='unfollow'&&e.alpha<.45)continue;if(Math.hypot(e.x-s.x,e.y-s.y)<e.r+s.r){
    let dm=s.dmg;if(hasSyn('beams')&&s.hit.size){dm*=1+.25*s.hit.size;s.r*=1.1}if(s.bomb){explode(s.x,s.y,26,P.dmg*2.4,'bomb');s.dead=true;break}damageEnemy(e,dm,s);s.hit.add(e);if(s.pierce>0){s.pierce--}else{s.dead=true;break}}}}
 run.shots=run.shots.filter(s=>!s.dead)}
function nearestShotTarget(s){let best=null,bd=90;for(const e of GS.run.ents){if(!targetable(e)||s.hit.has(e))continue;const d=Math.hypot(e.x-s.x,e.y-s.y);if(d<bd){bd=d;best=e}}return best}
function secretHit(x,y){const run=GS.run,R=run.room;const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);const d=ty==0&&tx==7?'n':ty==RH-1&&tx==7?'s':tx==0&&ty==4?'w':tx==RW-1&&ty==4?'e':null;
 if(!d||R.secretDoors[d]==null||R.secretOpen[d])return;R.crack[d]=(R.crack[d]||0)+1;burst(x,y,'#ff2bd6',5);
 if(R.crack[d]>=3){R.secretOpen[d]=true;const o=run.F.rooms[R.secretDoors[d]];o.secretOpen[OPP[d]]=true;o.seen=true;SFX.secret();shake(6);GS.glitch=12;banner('A WALL CRUMBLES','SOMETHING IS BEHIND IT','#ff2bd6',80)}}
function damageEnemy(e,dm,s){if(e.boss&&e.st=='intro')return;if(e.boss&&e.st=='stun')dm*=2;const P0=GS.run.P;if(s){if(P0.crit&&!s.ghost&&FX()<P0.crit){dm*=2.5;floatText(e.x,e.y-e.r-8,'CRIT!','#ff2bd6')}if(P0.lastByte&&P0.hp<=2)dm*=1.5;if(e.slow>0&&hasSyn('pbj'))dm*=1.3}
 e.hp-=dm;e.flash=5;e.splitT=6;SFX.hit();if(e.boss)GS.ca=Math.max(GS.ca,3);
 const P=GS.run.P;if(s){const kb=(P.items.pat?2.2:.9)*(e.boss?.05:1);const m=Math.hypot(s.vx,s.vy)||1;if(!e.boss){e.vx+=s.vx/m*kb;e.vy+=s.vy/m*kb}if(P.items.pat)e.slow=60;if(P.jam)e.slow=Math.max(e.slow||0,50+40*P.jam);if(P.poison&&!s.ghost)e.poison={dps:P.poison,t:180};if(P.burn&&!s.ghost)e.burn={t:150,dps:.8+P.burn*.7};if(P.chain&&!s.ghost&&!s.arc)arcFrom(e,dm)}
 if(e.hp<=0)killEnemy(e)}
function killEnemy(e){if(e.dead)return;const run=GS.run,P=run.P;e.dead=true;run.kills++;SAVE.bestiary[e.t=='boss'?e.boss:e.t]=(SAVE.bestiary[e.t=='boss'?e.boss:e.t]||0)+1;hitstop(e.boss?8:2);SFX.kill();burst(e.x,e.y,e.boss?'#ffd400':e.champ?'#ffd400':'#ff2bd6',e.boss?60:12,e.boss?3:1.6);
 if(e.boss){bossDefeated(e);return}
 if(e.poison&&hasSyn('acidtrip'))run.puddles.push({x:e.x,y:e.y,r:12,t:200});stampDecal('splat',e.x,e.y,e.t=='slop'?'#48e070':e.t=='watcher'||e.t=='replyguy'?'#7a2cff':'#ff2bd6');
 if(P.kernel&&FX()<P.kernel)explode(e.x,e.y,22,P.dmg*1.5,'hot');if(e.champ&&FX()<.2)run.picks.push({t:'wpn',id:FX.pick(WEAPON_IDS),x:e.x,y:e.y});
 {const al=run.ents.find(o=>!o.dead&&ENEMIES[o.t]&&ENEMIES[o.t].lines&&Math.hypot(o.x-e.x,o.y-e.y)<130);if(al&&FX()<.6)say(al,'down')}
 let ch=.2+P.luck+(P.items.fools?.08:0)+(e.champ?1:0);if(e.t=='nugget')ch*=.4;if(e.t=='lurker')ch+=.5;
 if(FX()<ch)dropCoin(e.x,e.y,e.champ?3:1);if(e.t=='nugget'&&FX()<.08)run.picks.push({t:'heart',v:1,x:e.x,y:e.y})}
function dropCoin(x,y,n=1){for(let i=0;i<n;i++)GS.run.picks.push({t:'coin',v:1,x:x+(FX()-.5)*10,y:y+(FX()-.5)*10,vx:(FX()-.5)*2,vy:(FX()-.5)*2})}
// ---- enemies ----
function updateEnemies(){const run=GS.run,P=run.P;run.flowT--;if(run.flowT<=0){flowField();run.flowT=12}
 for(const e of run.ents){if(e.dead)continue;if(e.boss){updateBoss(e);continue}
  if(e.flash>0)e.flash--;if(e.wake>0){e.wake--;continue}
  if(e.say&&++e.say.t>80)e.say=null;if(run.chal.includes('hell')&&FX()<.4)e.cd--;
  if(e.burn){e.burn.t--;if(e.burn.t%15==0){e.hp-=e.burn.dps;e.flash=2;if(FX()<.5)run.parts.push({x:e.x+(FX()-.5)*6,y:e.y-4,vx:0,vy:-.5,life:14,col:FX()<.5?'#ff8a00':'#ffd400',s:1});if(e.hp<=0){killEnemy(e);continue}
   if(FX()<.1){const o=run.ents.find(o=>o!==e&&!o.dead&&!o.boss&&!o.burn&&Math.hypot(o.x-e.x,o.y-e.y)<20);if(o)o.burn={t:120,dps:e.burn.dps*.7}}}if(e.burn.t<=0)e.burn=null}
  if(e.poison){e.poison.t--;if(e.poison.t%20==0){e.hp-=e.poison.dps;e.flash=2;if(e.hp<=0){killEnemy(e);continue}}if(e.poison.t<=0)e.poison=null}
  const sl=e.slow>0?(e.slow--,.55):1,sp=e.spd*sl;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;e.face=dx>0?1:-1;e.cd--;
  let mvx=0,mvy=0;
  switch(ENEMIES[e.t].ai){
   case'blink':{const[fx2,fy2]=flowDir(e);e.a+=(FX()-.5)*.3;mvx=fx2*sp+Math.cos(e.a)*.25;mvy=fy2*sp+Math.sin(e.a)*.25;
    if(e.cd==20)e.tele=20;if(e.tele>0){e.tele--;mvx=mvy=0}if(e.cd<=0){blink(e);e.cd=140+FX.int(80)}break}
   case'turret':{e.a+=.02;mvx=Math.cos(e.a)*sp;mvy=Math.sin(e.a)*sp;if(e.cd<=0){e.cd=run.floor>1?110:140;const diag=e.st++%2&&run.floor>1;for(let i=0;i<4;i++){const a=i*TAU/4+(diag?TAU/8:0);ebullet(e.x,e.y,Math.cos(a)*1.3,Math.sin(a)*1.3)}SFX.shoot(.5)}break}
   case'float':{const want=d>60?1:d<40?-1:0;mvx=dx/d*sp*want+Math.cos(e.a+=.03)*.3;mvy=dy/d*sp*want+Math.sin(e.a)*.3;if(e.cd<=0&&d<170){e.cd=150;ebullet(e.x,e.y,dx/d*1.6,dy/d*1.6);if(run.floor>1){ebullet(e.x,e.y,(dx/d*Math.cos(.3)-dy/d*Math.sin(.3))*1.6,(dx/d*Math.sin(.3)+dy/d*Math.cos(.3))*1.6)}SFX.shoot(.7)}break}
   case'charge':{if(e.st=='run'){const cs=ENEMIES[e.t].fast?3.4:2.7;mvx=e.cx*cs;mvy=e.cy*cs;if(FX()<.5)run.parts.push({x:e.x,y:e.y+5,vx:0,vy:0,life:10,col:'#b9b2a2',s:1})}
    else if(e.st=='stun'){if(--e.stt<=0)e.st=0}
    else{e.a+=(FX()-.5)*.2;mvx=Math.cos(e.a)*sp*.6;mvy=Math.sin(e.a)*sp*.6;if(e.cd<=0&&(Math.abs(dx)<8||Math.abs(dy)<8)&&los(e.x,e.y,P.x,P.y)){e.st='run';if(Math.abs(dx)<8){e.cx=0;e.cy=Math.sign(dy)}else{e.cx=Math.sign(dx);e.cy=0}SFX.warn()}}break}
   case'fade':{e.ph=(e.ph||FX()*TAU)+.025;e.alpha=.15+.85*Math.max(0,Math.sin(e.ph));const[fx2,fy2]=flowDir(e);const v=e.alpha>.45?sp:sp*.35;mvx=fx2*v;mvy=fy2*v;break}
   case'mimic':{if(e.dormant){if(d<34){e.dormant=false;e.wake=18;floatText(e.x,e.y-10,"DON'T CLICK THAT LINK",'#ff2045');SFX.warn()}break}
    e.hop=(e.hop||0)+1;const[fx2,fy2]=flowDir(e);const k=(e.hop%40)<22?sp*1.4:0;mvx=fx2*k;mvy=fy2*k;break}
   case'chase':{const[fx2,fy2]=flowDir(e);mvx=fx2*sp;mvy=fy2*sp;break}
   case'smart':[mvx,mvy]=aiSmart(e,sp);break;case'popup':[mvx,mvy]=aiPopup(e,sp);break;case'hop':[mvx,mvy]=aiHop(e,sp);break;case'drone':[mvx,mvy]=aiDrone(e,sp);break;case'bomb':[mvx,mvy]=aiBomb(e,sp);break;case'heavy':[mvx,mvy]=aiHeavy(e,sp);break;default:{const mv=typeof v8Ai==='function'?v8Ai(e,sp,dx,dy,d):null;if(mv)[mvx,mvy]=mv;break}}
  if(e.dead)continue;[mvx,mvy]=v4Panic(e,mvx,mvy,sp);
  if(!e.fly&&boxHit(e.x,e.y,e.r-1,false)){const c=GS.run.room.center;let bd=1e9,bx2=e.x,by2=e.y;for(let ty=1;ty<8;ty++)for(let tx=1;tx<14;tx++){if(solidAt(tx,ty))continue;const x=tx*TILE+8,y=ty*TILE+8,dd=Math.hypot(x-e.x,y-e.y);if(dd<bd){bd=dd;bx2=x;by2=y}}e.x=bx2;e.y=by2}
  e.vx*=.82;e.vy*=.82;const hit=moveBody(e,mvx+e.vx,mvy+e.vy,false,e.fly);if(e.splitT>0)e.splitT--;
  if(hit&&e.st=='run'){e.st='stun';e.stt=40;e.cd=ENEMIES[e.t].fast?55:90;{const pr=propAtPx(e.x+e.cx*10,e.y+e.cy*10);if(pr)hitProp(pr,8)}shake(3);SFX.slam();burst(e.x+e.cx*6,e.y+e.cy*6,'#b9b2a2',8);if(typeof v8RageSlam==='function')v8RageSlam(e)}
  // separation
  for(const o of run.ents){if(o===e||o.dead||o.boss)continue;const ox=e.x-o.x,oy=e.y-o.y,od=Math.hypot(ox,oy);if(od>0&&od<e.r+o.r){const p=(e.r+o.r-od)*.25;moveBody(e,ox/od*p,oy/od*p,false,e.fly)}}
  if(e.t!='bomber'&&!e.dormant&&!(e.t=='unfollow'&&e.alpha<.45)&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-1)hurtPlayer(1,e)}
 run.ents=run.ents.filter(e=>!e.dead)}
function blink(e){const run=GS.run,P=run.P;for(let k=0;k<20;k++){const tx=1+FX.int(13),ty=1+FX.int(7);const x=tx*TILE+8,y=ty*TILE+8;const d=Math.hypot(x-P.x,y-P.y);
 if(!solidAt(tx,ty)&&d>36&&d<110){burst(e.x,e.y,'#00f0ff',8);e.x=x;e.y=y;burst(x,y,'#ff2bd6',8);SFX.glitch();e.wake=14;return}}}
function ebullet(x,y,vx,vy,o={}){const run=GS.run;if(run.ebul.length>360)return;const k=(1+.05*(Math.min(run.floor,MAX_FLOOR)-1))*(1-(run.P.lag||0));const b={x,y,vx:vx*k,vy:vy*k,r:o.r||3,life:o.life||220,col:o.col||'#ff2045',kind:o.kind||'b',spin:FX()*TAU,delay:o.delay||0,dv:o.dv,lob:o.lob,noHit:o.noHit,pop:o.pop,grav:o.grav};run.ebul.push(b);return b}
function updateEbul(){const run=GS.run,P=run.P;const orbs=orbPos(P);for(const b of run.ebul){if(b.delay>0){b.delay--;if(b.delay==0&&b.dv){b.vx=b.dv[0];b.vy=b.dv[1]}b.spin+=.2;continue}
  b.x+=b.vx;b.y+=b.vy;b.spin+=.2;if(b.grav){b.vy+=b.grav}
  if(b.lob){if(--b.life<=0){b.dead=true;bulletPop(b);continue}continue}
  if(--b.life<=0||bulletSolid(b.x,b.y)){b.dead=true;if(b.heavy&&b.life>0){const ti=terrAtPx(b.x,b.y);if(ti>=0)hitTerr(ti,4)}const pr=propAtPx(b.x,b.y);if(pr&&b.life>0)hitProp(pr,3);burst(b.x,b.y,b.col,3,.6);if(b.pop)bulletPop(b);continue}
  let eaten=false;for(const o of orbs)if(Math.hypot(o[0]-b.x,o[1]-b.y)<b.r+3.5){eaten=true;break}if(eaten){b.dead=true;fxSparks(b.x,b.y,FX()*TAU,3,'#9be7ff');continue}
  if(Math.hypot(P.x-b.x,P.y-b.y)<P.r+b.r-1){if(rolling(P)){if(P.rollEat){b.dead=true;burst(b.x,b.y,'#f6d36b',3,.8)}continue}b.dead=true;hurtPlayer(1,b)}}run.ebul=run.ebul.filter(b=>!b.dead)}
// ---- pickups ----
function updatePicks(){const run=GS.run,P=run.P;for(const p of run.picks){if(p.vx){p.x+=p.vx;p.y+=p.vy;p.vx*=.85;p.vy*=.85;if(boxHit(p.x,p.y,3,false)){p.x-=p.vx*2;p.y-=p.vy*2;p.vx=p.vy=0}if(Math.abs(p.vx)<.05)p.vx=p.vy=0}
  if(p.cool>0)p.cool--;const d=Math.hypot(P.x-p.x,P.y-p.y);if(p.t=='coin'&&d<30+45*P.magnet&&!p.price){const k=P.magnet?.12:.08;p.x+=(P.x-p.x)*k;p.y+=(P.y-p.y)*k}
  if(d>(p.ped?10:8)){if(!(TOUCH.interact&&d<22)){p.near=false;continue}TOUCH.interact=0}
  if(p.price){const price=priceOf(p);if(P.gold<price){if(!p.near){floatText(p.x,p.y-16,'NEED '+price+' GOLD','#ff2045');SFX.nope()}p.near=true;continue}P.gold-=price;SFX.buy();p.price=0}
  if(p.t=='coin'){P.gold+=p.v;run.goldGot+=p.v;SFX.coin();fxCoin(p.x,p.y);p.dead=true;floatText(p.x,p.y-8,'+'+p.v,'#ffd400')}
  else if(p.t=='heart'){if(P.hp>=P.maxhp&&!p.ped){continue}P.hp=Math.min(P.maxhp,P.hp+(p.v||2));SFX.coin();p.dead=true;floatText(p.x,p.y-8,'+HP','#ff2045')}
  else if(p.t=='item'){giveItem(P,p.id);p.dead=true;burst(p.x,p.y,'#ffd400',20,2)}
  else if(p.t=='wpn'){if(p.cool>0)continue;pickWeapon(p);p.dead=true;burst(p.x,p.y,WEAPONS[p.id].col,14,1.6)}
  else if(p.t=='blank'){P.blanks=Math.min(9,P.blanks+1);SFX.coin();p.dead=true;floatText(p.x,p.y-8,'+BLANK','#f6d36b')}
  else if(p.t=='portal'){p.dead=true;run.picks=run.room.live=run.picks.filter(q=>!q.dead);usePortal(p);return}
  else if(p.t=='trap'){p.near=true;nextFloor();return}}
 run.picks=run.room.live=run.picks.filter(p=>!p.dead)}
const priceOf=p=>p.price?Math.max(1,Math.round(p.price*(GS.run.P.items.fools?.75:1))):0;
function nextFloor(){const run=GS.run;if(run.floor>=MAX_FLOOR){endRun(true,Math.floor(run.P.gold*chalMul(run)));return}SFX.glitch();GS.glitch=40;GS.ca=20;openPerks()}
function roomClear(){const run=GS.run,R=run.room,P=run.P;R.cleared=true;SFX.door();if(R.kind=='normal'){const r=FX();const cx=(R.center[0]+1)*TILE+8,cy=(R.center[1]+1)*TILE+8;
 if(r<.38)dropCoin(cx,cy,1+(FX()<.3?2:0));else if(r<.52)run.picks.push({t:'heart',v:FX()<.5?1:2,x:cx,y:cy});if(hasSyn('comfort')&&FX()<.25)P.hp=Math.min(P.maxhp,P.hp+1);
 if(FX()<.2)floatText(P.x,P.y-12,FX.pick(CLEAR_LINES),'#ffd400');const r2=FX();if(r2<.06)run.picks.push({t:'blank',x:cx+12,y:cy});else if(r2<.1)run.picks.push({t:'wpn',id:FX.pick(WEAPON_IDS),x:cx-12,y:cy})}
 if(P.sour)P.dmg+=P.sour;if(P.blankRefill&&P.blanks<P.blanksMax&&FX()<.3){P.blanks++;floatText(P.x,P.y-20,'+BLANK','#f6d36b')}}
function updateRun(){const run=GS.run;if(run.over){updateParts();if(run.endT!=null&&--run.endT<=0)endRun(false,run._bank|0);return}run.time++;updatePlayer();if(GS.run!==run||GS.slide)return;updateShots();updateEnemies();updateEbul();updatePicks();if(GS.run!==run)return;
 for(const p of run.puddles){p.t--;for(const e of run.ents){if(e.dead||Math.hypot(e.x-p.x,e.y-p.y)>=p.r+e.r)continue;if(p.crumb){if(hasSyn('crumbstorm')){p.t=0;explode(p.x,p.y,16,3+run.P.crumbs,'hot');break}if(run.time%15==0)damageEnemy(e,1.2+run.P.crumbs*.8)}else if(p.ghost){if(run.time%10==0)damageEnemy(e,2)}else if(p.butter){if(!e.boss)e.slow=Math.max(e.slow||0,40)}else if(!e.boss&&run.time%20==0)damageEnemy(e,1)}}run.puddles=run.puddles.filter(p=>p.t>0);
 if(!run.room.cleared){const alive=run.ents.filter(e=>!e.dead);if(!alive.length)roomClear();else if(alive.every(e=>e.dormant)){run.lurkT=(run.lurkT||0)+1;if(run.lurkT>150){for(const e of alive){e.dormant=false;e.wake=18;floatText(e.x,e.y-10,"DON'T CLICK THAT LINK",'#ff2045')}SFX.warn();run.lurkT=0}}}updateParts()}
function updateParts(){const run=GS.run||GS.hub;if(!run)return;for(const p of run.parts){p.x+=p.vx;p.y+=p.vy;p.vx*=.92;p.vy*=.92;p.life--}run.parts=run.parts.filter(p=>p.life>0);
 if(run.texts){for(const t of run.texts){t.t++;t.y-=.3}run.texts=run.texts.filter(t=>t.t<70)}}
