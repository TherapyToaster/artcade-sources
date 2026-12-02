// ---- v0.3 systems: dodge roll, blanks, weapons, destructible props, explosions, floor decals, smart enemies + callouts, perks ----
// ===== dodge roll (Space / Shift / right mouse / touch ROLL): i-frames, flips tables, item hooks =====
function wantRoll(){const t=TOUCH.roll>0;TOUCH.roll=0;return pressed(' ')||pressed('Shift')||pressed('roll')||t}
function startRoll(P,mx,my){const run=GS.run;let dx=mx,dy=my;if(Math.hypot(dx,dy)<.2){dx=P.aim[0]||P.face;dy=P.aim[1]||0}const m=Math.hypot(dx,dy)||1;dx/=m;dy/=m;
 P.roll={t:0,dur:20,dx,dy,iF:15+P.rollIF};P.rollCd=Math.round(40*P.rollCdMul);SAVE.stats.rolls++;SFX.roll();
 for(let i=0;i<6;i++)fxAdd({k:'dust',x:P.x+(FX()-.5)*6,y:P.y+6,vx:-dx*.6+(FX()-.5)*.5,vy:-dy*.6+(FX()-.5)*.5,life:22+FX.int(10)});
 if(P.steam)for(let i=0;i<8*P.steam;i++){const s=mkShot(i*TAU/(8*P.steam),.6,false,'#e8eef8');s.life*=.7}
 for(const p of liveProps())if(p.k=='table'&&!p.flip&&Math.hypot(p.px-P.x,p.py-P.y)<26)flipTable(p);
 if(FX()<.35){const w=run.ents.find(e=>!e.dead&&ENEMIES[e.t]&&ENEMIES[e.t].lines&&los(e.x,e.y,P.x,P.y));if(w)say(w,'roll')}}
function rollTick(P){const run=GS.run,R=P.roll;R.t++;const k=R.t<R.dur*.7?1:lerp(1,.35,(R.t-R.dur*.7)/(R.dur*.3));P.vx=R.dx*3.1*k;P.vy=R.dy*3.1*k;
 if(R.t%3==0&&P.crumbs)run.puddles.push({x:P.x,y:P.y+4,r:7,t:150,crumb:1});
 if(R.t%4==0&&P.ghostRoll)run.puddles.push({x:P.x,y:P.y,r:9,t:36,ghost:1,name:heroPose(P).name});
 if(R.t%5==0)fxAdd({k:'dust',x:P.x,y:P.y+6,vx:0,vy:0,life:16});
 for(const p of liveProps())if(p.k=='table'&&!p.flip&&Math.hypot(p.px-P.x,p.py-P.y)<16)flipTable(p);
 if(R.t>=R.dur)P.roll=null}
const rolling=P=>P.roll&&P.roll.t<P.roll.iF;
// ===== blanks (Q / B / touch BLANK): clear every enemy bullet, shove + sting nearby enemies =====
function useBlank(){const run=GS.run;if(!run||run.over)return;const P=run.P;if(P.blanks<=0){SFX.nope();floatText(P.x,P.y-12,'NO BLANKS','#ff2045');return}
 P.blanks--;for(const b of run.ebul){burst(b.x,b.y,'#f6d36b',2,.8)}run.ebul=[];
 for(const e of run.ents){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<P.blankR){if(!e.boss){const a=Math.atan2(e.y-P.y,e.x-P.x);e.vx+=Math.cos(a)*4;e.vy+=Math.sin(a)*4}damageEnemy(e,e.boss?10:4,null)}}
 fxAdd({k:'ring',x:P.x,y:P.y,r:8,life:20,col:'#f6d36b',big:P.blankR});fxAdd({k:'ring',x:P.x,y:P.y,r:4,life:16,col:'#ff2bd6',big:P.blankR*.7});
 GS.ca=18;GS.glitch=Math.max(GS.glitch,16);GS.clearFlash=10;shake(7);hitstop(4);SFX.blank();floatText(P.x,P.y-14,'BLANK!','#f6d36b')}
// ===== hit-stop + camera kick (NT-style punch) =====
function hitstop(n){GS.hitstop=Math.max(GS.hitstop,n)}
function kick(dx,dy,k){GS.kick=[-dx*k,-dy*k]}
// ===== weapons =====
function fireWeapon(dx,dy){const run=GS.run,P=run.P,W=WEAPONS[P.wpn],base=Math.atan2(dy,dx);P.cd=Math.round(P.rate*W.rate);P.aim=[dx,dy];P.shotN++;
 if(P.wpn=='toastgun'){for(let i=0;i<5;i++){const s=mkShot(base+(i-2)*.13+(FX()-.5)*.05,.72,false,W.col);s.life*=.7;const v=.85+FX()*.3;s.vx*=v;s.vy*=v;s.toast=1}shake(2.5);kick(dx,dy,2.2);SFX.boom(.5)}
 else if(P.wpn=='beam'){const s=mkShot(base+(FX()-.5)*.06,.5,false,W.col);s.vx*=1.6;s.vy*=1.6;s.pierce+=2;s.r*=.6;s.life*=.8;kick(dx,dy,.5);SFX.shoot(1.8)}
 else if(P.wpn=='crumbler'){const s=mkShot(base,1,false,W.col);s.vx*=.8;s.vy*=.8;s.bomb=1;s.r=3.5;s.pierce=0;s.bounce=0;s.life=Math.min(s.life*1.2,60);kick(dx,dy,1.8);shake(2);SFX.shoot(.4)}
 else if(P.wpn=='bagel'){const s=mkShot(base,1.3,false,W.col);s.bagel=1;s.pierce=99;s.r=4.5;s.life=P.range*2;s.bounce=0;kick(dx,dy,1);SFX.shoot(.7)}
 casing(P,dx,dy,P.wpn=='toastgun'?2:1);
 if(--P.ammo<=0){floatText(P.x,P.y-12,'OUT OF AMMO','#ff2045');P.wpn=null;SFX.nope()}}
function casing(P,dx,dy,n=1){for(let i=0;i<n;i++)fxAdd({k:'casing',x:P.x,y:P.y-2,vx:-dy*(FX()<.5?1:-1)*.8+(FX()-.5)*.6,vy:-.6-FX()*.6,z:0,vz:-1.4-FX(),life:34+FX.int(10),col:P.wpn?WEAPONS[P.wpn].col:'#c8862a'})}
function pickWeapon(p){const run=GS.run,P=run.P;if(P.wpn)run.picks.push({t:'wpn',id:P.wpn,ammo:P.ammo,x:p.x+(P.x<p.x?10:-10),y:p.y,cool:120});
 P.wpn=p.id;P.ammo=p.ammo!=null?p.ammo:WEAPONS[p.id].ammo;const W=WEAPONS[p.id];banner(W.name,W.d.toUpperCase()+' · '+P.ammo+' AMMO',W.col,90);SFX.item();GS.ca=Math.max(GS.ca,6)}
// ===== destructible / interactive props =====
function liveProps(){const R=GS.run&&GS.run.room;return R&&R.pl?R.pl.filter(p=>!p.dead):[]}
function buildDyn(R){R.sgrid=new Uint8Array(R.grid);R.pmap=new Array(91).fill(null);for(const p of R.pl||[])if(!p.dead){R.sgrid[p.y*13+p.x]=1;R.pmap[p.y*13+p.x]=p}}
function initRoomProps(R){if(!R.pl)R.pl=(R.props||[]).map(p=>({...p,hp:PROPS[p.k].hp,px:(p.x+1)*TILE+8,py:(p.y+1)*TILE+8,flash:0,flip:false}));buildDyn(R)}
function propAtPx(x,y){const R=GS.run&&GS.run.room;if(!R||!R.pmap)return null;const tx=Math.floor(x/TILE)-1,ty=Math.floor(y/TILE)-1;if(tx<0||ty<0||tx>12||ty>6)return null;return R.pmap[ty*13+tx]}
function bulletSolid(x,y){const p=propAtPx(x,y);if(p)return !(p.k=='table'&&!p.flip);return solidPx(x,y,false)}
function flipTable(p){p.flip=true;p.hp=Math.max(p.hp,26);SFX.slam();shake(3);fxAdd({k:'ring',x:p.px,y:p.py,r:6,life:12,col:'#d0a060'});for(let i=0;i<6;i++)fxAdd({k:'dust',x:p.px+(FX()-.5)*14,y:p.py+5,vx:(FX()-.5),vy:(FX()-.5)*.5,life:22})}
function hitProp(p,dmg,src){if(p.dead)return;const run=GS.run;p.flash=4;p.jit=3;if(p.k=='terminal'){fxSparks(p.px,p.py-4,FX()*TAU,3,'#48e070');return}
 p.hp-=dmg;fxSparks(p.px,p.py-3,FX()*TAU,3,p.k=='screen'||p.k=='vend'?'#9be7ff':'#f6d36b');SFX.hit();
 if(p.k=='vend'&&FX()<.12){dropCoin(p.px,p.py+10,1);floatText(p.px,p.py-14,'CLUNK','#ffd400')}
 if(p.hp<=0)breakProp(p)}
const DEBRIS={crate:['#8a5a2b','#b07a40','#5a3a18'],vend:['#c81020','#9be7ff','#ffd400','#48e070'],screen:['#9be7ff','#e8ffff','#3a3e4a'],table:['#a0703a','#d0a060','#6b4a20'],barrel:['#48e070','#c9ccd6','#ffd400']};
function breakProp(p){const run=GS.run,R=run.room;p.dead=true;buildDyn(R);run.flowT=0;const cols=DEBRIS[p.k]||DEBRIS.crate;
 for(let i=0;i<(p.k=='vend'?22:14);i++){const a=FX()*TAU,v=.6+FX()*1.8;fxAdd({k:'shard',x:p.px+(FX()-.5)*8,y:p.py+(FX()-.5)*6,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,z:-4-FX()*6,vz:-1-FX()*1.5,life:40+FX.int(30),col:FX.pick(cols),glass:p.k=='screen'||p.k=='vend'&&i%2})}
 if(p.k=='screen'||p.k=='vend'){fxSparks(p.px,p.py-4,FX()*TAU,10,'#ffffff',2.6);SFX.shatter()}else SFX.crunch();
 stampDecal('rubble',p.px,p.py+4,cols[0]);shake(3);hitstop(2);
 if(p.k=='barrel')explode(p.px,p.py,32,14,'barrel');
 if(p.k=='crate'&&FX()<.3)dropCoin(p.px,p.py,1+FX.int(2));
 if(p.k=='vend'){dropCoin(p.px,p.py+6,3+FX.int(3));if(FX()<.4)run.picks.push({t:'heart',v:FX()<.5?1:2,x:p.px,y:p.py+12});floatText(p.px,p.py-16,'OUT OF ORDER','#9be7ff')}
 if(p.k=='screen'&&FX()<.3)dropCoin(p.px,p.py,1)}
// ===== explosions (barrels, crumb bombs, kernel panic) =====
function explode(x,y,r,dmg,src){const run=GS.run,P=run.P;fxAdd({k:'boom',x,y,life:18});fxAdd({k:'ring',x,y,r:r*.4,life:16,col:'#ff8a00',big:r});fxSparks(x,y,FX()*TAU,10,'#ffd400',2.8);SFX.boom(1);shake(src=='barrel'?8:5);hitstop(3);GS.ca=Math.max(GS.ca,8);
 stampDecal('scorch',x,y,'#000000');
 for(const e of run.ents){if(e.dead)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<r+e.r){damageEnemy(e,e.boss?dmg*.5:dmg,null);if(hasSyn('meltdown')||src=='hot')e.burn={t:160,dps:1.5};if(!e.boss){const a=Math.atan2(e.y-y,e.x-x);e.vx+=Math.cos(a)*3;e.vy+=Math.sin(a)*3}}}
 for(const p of liveProps())if(Math.hypot(p.px-x,p.py-y)<r+6)hitProp(p,10,'boom');
 if(src=='barrel'&&Math.hypot(P.x-x,P.y-y)<r*.8)hurtPlayer(1,null)}
// ===== permanent floor decals: stamped straight into the room's baked background (zero per-frame cost) =====
function stampDecal(kind,x,y,col){const R=GS.run&&GS.run.room;if(!R||!R.bg)return;const g=R.bg.getContext('2d');g.save();g.setTransform(HD,0,0,HD,0,0);
 if(kind=='scorch'){g.globalAlpha=.35;g.fillStyle='#000';g.beginPath();g.ellipse(x,y+2,14,8,0,0,TAU);g.fill();g.globalAlpha=.5;for(let i=0;i<10;i++){const a=FX()*TAU,d=6+FX()*10;g.fillRect(x+Math.cos(a)*d,y+Math.sin(a)*d*.6,1,1)}}
 else if(kind=='splat'){g.globalAlpha=.4;g.fillStyle=col;for(let i=0;i<7;i++){const a=FX()*TAU,d=FX()*6;g.beginPath();g.ellipse(x+Math.cos(a)*d,y+4+Math.sin(a)*d*.5,1.5+FX()*2,1+FX(),0,0,TAU);g.fill()}}
 else if(kind=='rubble'){g.globalAlpha=.8;for(let i=0;i<9;i++){g.fillStyle=i%3?col:'#000';g.fillRect(x+(FX()-.5)*14,y+(FX()-.5)*6,1+FX.int(2)*.5,.5+FX.int(2)*.5)}}
 else if(kind=='casing'){g.globalAlpha=.9;g.fillStyle=col;g.fillRect(x,y,1,.5)}
 else if(kind=='shard'){g.globalAlpha=.7;g.fillStyle=col;g.fillRect(x,y,.5+FX.int(2)*.5,.5)}
 g.restore()}
// ===== callouts: speech bubbles from smart enemies =====
function say(e,kind){const run=GS.run;if(!run)return;const L=ENEMIES[e.t]&&CALLOUTS[ENEMIES[e.t].lines];if(!L||!L[kind])return;if(run.chatT>0&&kind!='down')return;e.say={s:FX.pick(L[kind]),t:0};run.chatT=kind=='down'?40:80;SFX.chirp()}
// ===== smart AI (Reply Guy / Sock Puppet): seek cover, flank in pairs, burst-fire, reload, call out =====
function pathStepTo(e,gx,gy){const g=GS.run.room.sgrid||GS.run.room.grid;const sx=clamp(Math.floor(e.x/TILE)-1,0,12),sy=clamp(Math.floor(e.y/TILE)-1,0,6);if(sx==gx&&sy==gy){const tx=(gx+1)*TILE+8,ty=(gy+1)*TILE+8,a=Math.atan2(ty-e.y,tx-e.x),d=Math.hypot(tx-e.x,ty-e.y);return d<2?[0,0]:[Math.cos(a),Math.sin(a)]}
 const prev=new Int16Array(91).fill(-1),q=[sy*13+sx];prev[sy*13+sx]=sy*13+sx;while(q.length){const c=q.shift();if(c==gy*13+gx)break;const cx=c%13,cy=(c/13)|0;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>12||ny>6)continue;const i=ny*13+nx;if(prev[i]>=0||g[i])continue;prev[i]=c;q.push(i)}}
 if(prev[gy*13+gx]<0)return flowDir(e);let c=gy*13+gx;while(prev[c]!=sy*13+sx&&prev[c]!=c)c=prev[c];const tx=(c%13+1)*TILE+8,ty=(((c/13)|0)+1)*TILE+8,a=Math.atan2(ty-e.y,tx-e.x);return[Math.cos(a),Math.sin(a)]}
function aiSmart(e,sp){const run=GS.run,P=run.P,g=run.room.sgrid||run.room.grid;const see=los(e.x,e.y,P.x,P.y);if(see&&!e.spotted){e.spotted=1;say(e,'spot')}
 if(e.reload>0){e.reload--;if(e.reload==0)e.burst=0}
 e.think=(e.think||0)-1;if(e.think<=0||!e.goal){e.think=45+FX.int(40);const allies=run.ents.filter(o=>!o.dead&&ENEMIES[o.t]&&ENEMIES[o.t].ai=='smart');const idx=allies.indexOf(e);const role=e.reload>0?'cover':(idx%2?'flank':'cover');
  let cxA=0,cyA=0;for(const o of allies){cxA+=o.x;cyA+=o.y}cxA/=allies.length||1;cyA/=allies.length||1;const aAll=Math.atan2(cyA-P.y,cxA-P.x);
  const etx=Math.floor(e.x/TILE)-1,ety=Math.floor(e.y/TILE)-1;let best=null,bs=-1e9;
  for(let y=0;y<7;y++)for(let x=0;x<13;x++){if(g[y*13+x])continue;const md=Math.abs(x-etx)+Math.abs(y-ety);if(md>6)continue;const px=(x+1)*TILE+8,py=(y+1)*TILE+8,d=Math.hypot(px-P.x,py-P.y);let s=-Math.abs(d-(role=='flank'?60:85))*.4-md*2;
   let adj=false;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>12||ny>6||g[ny*13+nx])adj=true}
   const hidden=!los(px,py,P.x,P.y);if(role=='cover'&&hidden&&adj)s+=40;if(role=='cover'&&!hidden)s+=e.reload>0?-30:8;
   if(role=='flank'){const a=Math.atan2(py-P.y,px-P.x);s+=Math.abs(Math.sin(angDiff(a,aAll)))*45;if(!hidden)s+=10}
   if(d<34)s-=60;if(s>bs){bs=s;best=[x,y]}}
  const changed=!e.goal||!best||e.goal[0]!=best[0]||e.goal[1]!=best[1];e.goal=best;if(changed&&best&&FX()<.5)say(e,role)}
 let[mx,my]=e.goal?pathStepTo(e,e.goal[0],e.goal[1]):flowDir(e);e.moving=Math.abs(mx)+Math.abs(my)>.1;
 if(see&&!e.reload&&e.cd<=0){e.fireT=(e.fireT||0)+1;mx*=.25;my*=.25;if(e.fireT%9==1){const lead=10,ax=P.x+P.vx*lead,ay=P.y+P.vy*lead,a=Math.atan2(ay-e.y,ax-e.x);ebullet(e.x,e.y,Math.cos(a)*1.9,Math.sin(a)*1.9,{col:e.t=='sock'?'#f4f1e8':'#3a4f9a',r:2.5});SFX.shoot(.8);e.burst=(e.burst||0)+1;
   if(e.burst%3==0){e.cd=70+FX.int(40);e.fireT=0;if(e.burst>=6){e.reload=110;say(e,'reload');e.think=0}}}}
 return[mx*sp,my*sp]}
function aiPopup(e,sp){const run=GS.run,P=run.P;e.a+=.02;if(e.cd<=0){e.st=(e.st|0)+1;if(e.st%4==0){blink(e);e.cd=60}else{const n=run.floor>3?10:8;for(let i=0;i<n;i++){const a=i*TAU/n+e.st*TAU/(n*2);ebullet(e.x,e.y,Math.cos(a)*1.25,Math.sin(a)*1.25,{col:'#ff2bd6',r:2.5})}SFX.shoot(.6);e.cd=95}}
 return[Math.cos(e.a)*sp,Math.sin(e.a*1.3)*sp]}
function aiHop(e,sp){const P=GS.run.P;if(e.hopT>0){e.hopT--;return[e.hx*2.7,e.hy*2.7]}if(e.cd<=0){const a=Math.atan2(P.y-e.y,P.x-e.x)+(FX()-.5)*.5;e.hx=Math.cos(a);e.hy=Math.sin(a);e.hopT=14;e.cd=34+FX.int(30)}const[fx2,fy2]=flowDir(e);return[fx2*sp*.25,fy2*sp*.25]}
function aiDrone(e,sp){const run=GS.run,P=run.P;e.a+=.018*(e.dirn||(e.dirn=FX()<.5?-1:1));const tx=P.x+Math.cos(e.a)*72,ty=P.y+Math.sin(e.a)*52,d=Math.hypot(tx-e.x,ty-e.y)||1;
 if(e.cd<=0&&Math.hypot(P.x-e.x,P.y-e.y)<190){e.cd=105+FX.int(30);for(const o of[-.12,.12]){const lead=14,a=Math.atan2(P.y+P.vy*lead-e.y,P.x+P.vx*lead-e.x)+o;ebullet(e.x,e.y+4,Math.cos(a)*1.8,Math.sin(a)*1.8,{col:'#ff8a00',r:2.5})}SFX.shoot(.9)}
 return[(tx-e.x)/d*sp*1.2,(ty-e.y)/d*sp*1.2]}
// ===== perks: pick 1 of 3 between floors =====
function openPerks(){const run=GS.run;const keys=Object.keys(PERKS).filter(k=>!run.perks.includes(k));const opts=[];while(opts.length<3&&keys.length){opts.push(keys.splice(FX.int(keys.length),1)[0])}
 GS.perk={opts};setMode('perk');stopSong();SFX.glitch();const C=$('perkCards');C.innerHTML='';$('perkSub').textContent='FLOOR '+run.floor+' CLEARED. THE CRYPT REWRITES YOU. PICK ONE.';
 opts.forEach((k,i)=>{const p=PERKS[k];const b=document.createElement('button');b.className='card perkc';b.dataset.i=i;const cv2=iconCanvas(SPR[p.icon]?p.icon:'i_crust',6);b.appendChild(cv2);
  b.insertAdjacentHTML('beforeend',`<b>${p.name}</b><small>${p.d}</small><i>[${i+1}]</i>`);b.onclick=()=>pickPerk(i);C.appendChild(b)});PERK_T=performance.now()}
let PERK_T=0;
function pickPerk(i){const run=GS.run;if(!run||!GS.perk)return;const k=GS.perk.opts[i];if(!k)return;GS.perk=null;run.perks.push(k);PERKS[k].fx(run.P);SAVE.stats.perks++;save();
 banner('GLITCH: '+PERKS[k].name,PERKS[k].d,'#ff2bd6',120);SFX.item();setMode('play');GS.glitch=30;GS.ca=16;loadFloor(Math.min(MAX_FLOOR,run.floor+1))}
