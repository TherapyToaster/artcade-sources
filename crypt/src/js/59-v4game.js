// ---- v0.4 systems ("BRO-FORCE" pass): destructible terrain, chain-reaction kegs, caged Skullz + bro swap, Fuse Bun + Heavy Loaf AI, panic,
// hero specials on a cooldown, checkpoint flag celebration, hero intro freeze-frame ----
Object.assign(DEBRIS,{bkeg:['#f6d36b','#c8862a','#fff2a8'],batt:['#00f0ff','#3a3e4a','#ff2bd6'],cage:['#9aa4b0','#5c6570','#c9ccd6']});
Object.assign(SFX,{
 fanfare(){const t=now();if(!t)return;[523,659,784,1047,784,1047,1319].forEach((f,i)=>osc('square',f,t+i*.09,.16,.06,AU.sfx));osc('triangle',1568,t+.66,.6,.09,AU.sfx);nz(t+.6,.4,.05,AU.sfx,'highpass',6000)},
 intro(){const t=now();if(!t)return;osc('sawtooth',82,t,.5,.16,AU.sfx,41);nz(t,.35,.14,AU.sfx,'lowpass',800);[330,440,554,659].forEach((f,i)=>osc('square',f,t+.12+i*.07,.14,.06,AU.sfx));osc('square',880,t+.45,.4,.07,AU.sfx,890)},
 fuse(){const t=now();if(!t)return;nz(t,.25,.05,AU.sfx,'highpass',5000,2)},
 rescue(){const t=now();if(!t)return;[392,523,659,784,1047].forEach((f,i)=>osc('triangle',f,t+i*.07,.2,.08,AU.sfx));SFX.shatter()}});
{const _np=newPlayer;newPlayer=function(h){const P=_np(h);P.specCd=0;P.specIF=0;P.lives=0;P.swapTo=null;return P}}
function V4(){const run=GS.run;return run.v4||(run.v4={strikes:[],nades:[],ghosts:[],fx:[],jet:null,flagAt:0,terrBroken:0,chain:0})}
// ===== destructible terrain =====
buildDyn=function(R){R.sgrid=new Uint8Array(R.grid);R.pmap=new Array(91).fill(null);for(const p of R.pl||[])if(!p.dead){R.sgrid[p.y*13+p.x]=1;R.pmap[p.y*13+p.x]=p}
 if(R.th)for(let i=0;i<91;i++)if(R.th[i]>0)R.sgrid[i]=1};
{const _irp=initRoomProps;initRoomProps=function(R){if(!R.th){R.th=new Float32Array(91);R.tk=new Array(91).fill(null);R.tf=new Uint8Array(91);for(const t of R.terrain||[]){const i=t.y*13+t.x;R.th[i]=TERRAIN[t.k].hp;R.tk[i]=t.k}}
 _irp(R);const cur=GS.run&&GS.run.P&&GS.run.P.hero;for(const p of R.pl||[])if(p.k=='cage'&&!p.hero){const opts=SAVE.heroes.filter(h=>HEROES[h]&&h!=cur);p.hero=opts.length?FX.pick(opts):HERO_ORDER.find(h=>h!=cur)}}}
function terrAtPx(x,y){const R=GS.run&&GS.run.room;if(!R||!R.th)return -1;const tx=Math.floor(x/TILE)-1,ty=Math.floor(y/TILE)-1;if(tx<0||ty<0||tx>12||ty>6)return -1;const i=ty*13+tx;return R.th[i]>0?i:-1}
const shotTerrDmg=s=>s.dmg*((s.golden||s.toast||s.bagel||s.r>=4)?1:.4)*(s.ghost?.5:1);
function hitTerr(i,dmg){const run=GS.run,R=run.room;if(!R.th||!(R.th[i]>0))return;R.th[i]-=dmg;R.tf[i]=4;const x=(i%13+1)*TILE+8,y=(((i/13)|0)+1)*TILE+8;
 if(FX()<.5)fxAdd({k:'dust',x:x+(FX()-.5)*10,y:y+4,vx:(FX()-.5)*.5,vy:-.2,life:14});if(R.th[i]<=0)breakTerr(i)}
function breakTerr(i){const run=GS.run,R=run.room;R.th[i]=0;buildDyn(R);run.flowT=0;const V=V4();V.terrBroken++;run.terrBroken=(run.terrBroken||0)+1;
 const x=(i%13+1)*TILE+8,y=(((i/13)|0)+1)*TILE+8,T=THEMES[R.theme||run.floor]||THEMES[1],cols=[T.brick,T.brick2,T.brickHi,'#6a6258'];
 for(let k=0;k<12;k++){const a=FX()*TAU,v=.5+FX()*1.6;fxAdd({k:'shard',x:x+(FX()-.5)*12,y:y+(FX()-.5)*10,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,z:-3-FX()*8,vz:-1-FX()*1.6,life:36+FX.int(26),col:FX.pick(cols)})}
 for(let k=0;k<6;k++)fxAdd({k:'dust',x:x+(FX()-.5)*14,y:y+(FX()-.5)*8,vx:(FX()-.5)*.8,vy:(FX()-.5)*.6,life:26+FX.int(12)});
 stampDecal('rubble',x,y+2,T.brick);stampDecal('rubble',x+3,y-2,T.brickHi);SFX.crunch();shake(2.5);hitstop(1)}
function terrBlast(x,y,r,dmg){const R=GS.run.room;if(!R.th)return;for(let i=0;i<91;i++){if(!(R.th[i]>0))continue;const tx=(i%13+1)*TILE+8,ty=(((i/13)|0)+1)*TILE+8;if(Math.hypot(tx-x,ty-y)<r+8)hitTerr(i,dmg)}}
// ===== explosions: chew terrain, chain kegs with a short stagger =====
{const _ex=explode;explode=function(x,y,r,dmg,src){_ex(x,y,r,dmg,src);terrBlast(x,y,r,8+dmg*.8)}}
{const _sd=stampDecal;stampDecal=function(kind,x,y,col){if(kind!='scorchBig')return _sd(kind,x,y,col);const R=GS.run&&GS.run.room;if(!R||!R.bg)return;const g=R.bg.getContext('2d');g.save();g.setTransform(HD,0,0,HD,0,0);
 g.globalAlpha=.42;g.fillStyle='#000';g.beginPath();g.ellipse(x,y+2,24,13,0,0,TAU);g.fill();g.globalAlpha=.3;g.beginPath();g.ellipse(x,y+2,15,8,0,0,TAU);g.fill();g.globalAlpha=.6;
 for(let i=0;i<16;i++){const a=FX()*TAU,d=10+FX()*16;g.fillStyle=FX()<.2?(col||'#ff8a00'):'#000';g.fillRect(x+Math.cos(a)*d,y+2+Math.sin(a)*d*.55,1,1)}g.restore()}}
{const _hp=hitProp;hitProp=function(p,dmg,src){if(p.dead)return;
 if(p.k=='cage'){if(!src)return;p.hp-=dmg;p.flash=4;p.jit=3;fxSparks(p.px,p.py-6,FX()*TAU,3,'#c9ccd6');SFX.hit();if(p.hp<=0)rescueCage(p);return}
 if(isKeg(p)&&src=='boom'){if(!(p.fuse>0)||p.fuse>12){p.fuse=5+FX.int(7);p.lit=1}p.flash=4;return}
 _hp(p,dmg,src);if(!p.dead&&isKeg(p)&&p.hp<=PROPS[p.k].hp*.5&&!(p.fuse>0)){p.fuse=80;p.lit=1;SFX.fuse();floatText(p.px,p.py-14,'SSSS...','#ff8a00')}}}
{const _bp=breakProp;breakProp=function(p){if(p.dead)return;const K=KEGS[p.k];_bp(p);if(!K)return;const run=GS.run,V=V4();V.chain++;run.kegs=(run.kegs||0)+1;
 if(p.k!='barrel')explode(p.px,p.py,K.r,K.dmg,'barrel');stampDecal('scorchBig',p.px,p.py,K.col);shake(13);hitstop(4);GS.ca=Math.max(GS.ca,12);
 fxAdd({k:'ring',x:p.px,y:p.py,r:K.r*.3,life:22,col:K.col,big:K.r*1.2});for(let i=0;i<8;i++){const a=FX()*TAU;fxAdd({k:'spark',x:p.px,y:p.py,vx:Math.cos(a)*3,vy:Math.sin(a)*3,life:12,col:K.col})}
 if(p.k=='bkeg')run.puddles.push({x:p.px,y:p.py+3,r:20,t:320,butter:1});
 if(p.k=='batt'){let n=3;for(const e of run.ents){if(n<=0)break;if(e.dead||!targetable(e)||Math.hypot(e.x-p.px,e.y-p.py)>78)continue;n--;fxAdd({k:'zap',x:p.px,y:p.py,x2:e.x,y2:e.y,life:10});damageEnemy(e,7,null)}}}}
// ===== caged Skullz: break the cage -> +1 life, and (bro swap) your next death respawns you as the rescued Skull, items kept =====
function rescueCage(p){const run=GS.run,P=run.P,R=run.room;p.dead=true;buildDyn(R);run.flowT=0;
 for(let i=0;i<14;i++){const a=FX()*TAU,v=.6+FX()*1.6;fxAdd({k:'shard',x:p.px+(FX()-.5)*10,y:p.py+(FX()-.5)*8,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.6,z:-6-FX()*8,vz:-1.2-FX()*1.5,life:40+FX.int(30),col:FX.pick(DEBRIS.cage)})}
 P.lives=(P.lives||0)+1;P.swapTo=p.hero;run.rescued=(run.rescued||0)+1;SAVE.stats.rescues=(SAVE.stats.rescues||0)+1;save();
 const H=HEROES[p.hero];banner('SKULL RESCUED!',H.name+' JOINS THE SQUAD · +1 LIFE'+(SAVE.set.broswap?' · BRO SWAP READY':''),'#48e070',140);
 V4().fx.push({k:'freed',x:p.px,y:p.py,hero:p.hero,t:0});SFX.rescue();shake(5);hitstop(3);GS.ca=Math.max(GS.ca,10);GS.glitch=Math.max(GS.glitch,10);
 floatText(p.px,p.py-22,'+1 LIFE','#48e070');fxAdd({k:'ring',x:p.px,y:p.py,r:6,life:20,col:'#48e070',big:30})}
{const _pd=playerDie;playerDie=function(){const run=GS.run;if(run&&!run.over&&run.P.lives>0){run.P.lives--;broRespawn();return}_pd()}}
function broRespawn(){const run=GS.run,old=run.P;const to=SAVE.set.broswap&&old.swapTo&&HEROES[old.swapTo]?old.swapTo:old.hero;const N=newPlayer(to);
 for(const k of old.order){if(!ITEMS[k]||ITEMS[k].sig)continue;N.items[k]=(N.items[k]||0)+1;N.order.push(k);if(ITEMS[k].fx)ITEMS[k].fx(N)}
 for(const k of run.perks)PERKS[k].fx(N);if(run.chal.includes('glass'))N.maxhp=2;
 Object.assign(N,{x:old.x,y:old.y,gold:old.gold,blanks:Math.max(1,old.blanks),wpn:old.wpn,ammo:old.ammo,lives:old.lives,revive:old.revive,swapTo:null,inv:150,specCd:0,face:old.face,aim:old.aim.slice()});
 N.hp=N.maxhp;N.shield=N.shieldMax;run.P=N;const swapped=to!=old.hero;run.hero=to;run.swaps=(run.swaps||0)+(swapped?1:0);run.ebul=[];
 for(const e of run.ents){if(e.dead||e.boss)continue;const d=Math.hypot(e.x-N.x,e.y-N.y);if(d<60){const a=Math.atan2(e.y-N.y,e.x-N.x);e.vx+=Math.cos(a)*4;e.vy+=Math.sin(a)*4}}
 fxAdd({k:'ring',x:N.x,y:N.y,r:6,life:22,col:HEROES[to].col,big:60});burst(N.x,N.y,HEROES[to].col,24,2.4);unstick(N);
 banner(swapped?'BRO SWAP!':'EXTRA LIFE!',swapped?HEROES[to].name+' TAKES OVER. ITEMS KEPT.':'BACK FROM THE DEAD.',HEROES[to].col,110);heroIntro(to,{swap:1,dur:75});GS.glitch=24;GS.ca=14}
// ===== enemies: FUSE BUN (lights on sight, sprints, explodes; killing a lit one still pops it) + HEAVY LOAF (spin-up, sweeping crumb stream) =====
const _killE=killEnemy;
killEnemy=function(e){if(e.t=='bomber'&&e.fuse>0&&!e.dead&&!e.boomed){bomberBoom(e);return}_killE(e)};
function bomberBoom(e){if(e.boomed)return;e.boomed=1;e.fuse=0;if(!e.dead)_killE(e);explode(e.x,e.y,30,12,'barrel');stampDecal('scorchBig',e.x,e.y,'#ff8a00');shake(10);floatText(e.x,e.y-12,'KA-BUN!','#ff8a00');V4().bomberBooms=(V4().bomberBooms||0)+1}
function aiBomb(e,sp){const run=GS.run,P=run.P;const d=Math.hypot(P.x-e.x,P.y-e.y);
 if(!(e.fuse>0)){if(e.burn||(d<135&&los(e.x,e.y,P.x,P.y))){e.fuse=e.burn?45:110;e.fuse0=e.fuse;say(e,'spot');SFX.fuse()}else{const[fx2,fy2]=flowDir(e);e.a+=(FX()-.5)*.3;return[fx2*sp*.4+Math.cos(e.a)*.2,fy2*sp*.4+Math.sin(e.a)*.2]}}
 e.fuse--;if(GS.t%3==0)fxSparks(e.x+1,e.y-9,-Math.PI/2,1,'#ffd400',1);if(e.fuse<=0||d<e.r+P.r+5){bomberBoom(e);return[0,0]}
 const[fx2,fy2]=flowDir(e);return[fx2*sp*2.4,fy2*sp*2.4]}
function aiHeavy(e,sp){const run=GS.run,P=run.P;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;
 if(e.spin>0){e.spin--;e.ga+=clamp(angDiff(e.ga,Math.atan2(dy,dx)),-.05,.05);if(e.spin==0){e.fireN=14;e.sweep=(FX()<.5?-1:1)*.025}return[0,0]}
 if(e.fireN>0){if(GS.t%4==0){const a=e.ga+(FX()-.5)*.12,mx=e.x+Math.cos(a)*10,my=e.y+Math.sin(a)*10-1;const b=ebullet(mx,my,Math.cos(a)*2.1,Math.sin(a)*2.1,{col:'#ffb040',r:3.2});if(b)b.heavy=1;
   e.fireN--;e.ga+=e.sweep;SFX.shoot(.45);fxAdd({k:'muzzle',x:mx,y:my,life:4,col:'#ffb040'});if(e.fireN==0){e.cd=130+FX.int(50);if(FX()<.5)say(e,'reload')}}return[-Math.cos(e.ga)*.08,-Math.sin(e.ga)*.08]}
 if(e.cd<=0&&d<190&&los(e.x,e.y,P.x,P.y)){e.spin=36;e.ga=Math.atan2(dy,dx);say(e,'spot');SFX.warn();return[0,0]}
 const[fx2,fy2]=flowDir(e);const k=d<70?-.6:1;return[fx2*sp*k,fy2*sp*k]}
// panic: burning enemies run around screaming; anyone near a lit keg or a lit Fuse Bun bolts away from it
function v4Panic(e,mx,my,sp){if(e.t=='bomber'&&e.fuse>0)return[mx,my];const run=GS.run;
 if(!(e.fearT>0)){e.fearT=6;e.fear=null;for(const p of liveProps())if(p.fuse>0&&Math.hypot(p.px-e.x,p.py-e.y)<54){e.fear={x:p.px,y:p.py};break}
  if(!e.fear)for(const o of run.ents)if(o!==e&&o.t=='bomber'&&o.fuse>0&&!o.dead&&Math.hypot(o.x-e.x,o.y-e.y)<42){e.fear={x:o.x,y:o.y};break}}else e.fearT--;
 if(!e.burn&&!e.fear)return[mx,my];e.panicked=(e.panicked||0)+1;e.cd=Math.max(e.cd,20);if(!e.say&&run.chatT<=0&&FX()<.05){e.say={s:FX.pick(PANIC_LINES),t:0};run.chatT=45}
 const v=Math.max(sp,.55)*1.9;if(e.fear){const a=Math.atan2(e.y-e.fear.y,e.x-e.fear.x)+(FX()-.5)*.4;return[Math.cos(a)*v,Math.sin(a)*v]}
 e.pa=(e.pa??FX()*TAU)+(FX()-.5)*.6;return[Math.cos(e.pa)*v,Math.sin(e.pa)*v]}
// ===== hero specials (R / C / middle-click / touch SPECIAL) =====
function specDir(P){const m=Math.hypot(P.vx,P.vy);if(m>.3)return[P.vx/m,P.vy/m];const a=Math.hypot(P.aim[0],P.aim[1])||1;return[P.aim[0]/a,P.aim[1]/a]}
function useSpecial(){const run=GS.run;if(!run||run.over)return false;const P=run.P;if(P.specCd>0){if(!P._cdMsg||GS.t-P._cdMsg>40){P._cdMsg=GS.t;SFX.nope()}return false}if(P.roll)return false;
 const S=SPECIALS[P.hero];if(!S)return false;let ok=true;
 if(P.hero=='toasty')specStrike(P);else if(P.hero=='butter')specSlide(P);else if(P.hero=='glitch')ok=specGlitch(P);else if(P.hero=='pyrite')specNade(P);else ok=false;
 if(!ok){SFX.nope();return false}P.specCd=Math.round(S.cd*(P.specMul||1));run.specUsed=(run.specUsed||0)+1;floatText(P.x,P.y-16,S.name+'!',HEROES[P.hero].col);return true}
function specStrike(P){const run=GS.run,V=V4();const t=nearestTarget(999);let cx=t?t.x:P.x+P.aim[0]*70,cy=t?t.y:P.y+P.aim[1]*70;cx=clamp(cx,TILE+10,RPW-TILE-10);cy=clamp(cy,TILE+10,RPH-TILE-10);
 const foes=run.ents.filter(e=>targetable(e)).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)).slice(0,3);
 for(let i=0;i<6;i++){const f=foes[i%Math.max(1,foes.length)];let x=f&&i<foes.length?f.x:cx+(FX()-.5)*56,y=f&&i<foes.length?f.y:cy+(FX()-.5)*36;x=clamp(x,TILE+6,RPW-TILE-6);y=clamp(y,TILE+6,RPH-TILE-6);V.strikes.push({x,y,t:0,at:32+i*7})}
 V.jet={x:-30,y:20};SFX.warn();GS.ca=Math.max(GS.ca,6)}
function specSlide(P){const[dx,dy]=specDir(P);P.roll={t:0,dur:18,dx,dy,iF:26,slide:1,hit:new Set()};SFX.roll();shake(2)}
{const _rt=rollTick;rollTick=function(P){const R=P.roll;if(!R.slide)return _rt(P);const run=GS.run;R.t++;const k=R.t<R.dur*.75?1:.55;P.vx=R.dx*4.2*k;P.vy=R.dy*4.2*k;
 if(R.t%2==0)run.puddles.push({x:P.x,y:P.y+4,r:8,t:240,butter:1});if(R.t%2==1)fxAdd({k:'dust',x:P.x,y:P.y+6,vx:-R.dx*.5,vy:-R.dy*.5,life:16});
 for(const e of run.ents){if(e.dead||R.hit.has(e)||!targetable(e))continue;if(Math.hypot(e.x-P.x,e.y-P.y)<e.r+P.r+3){R.hit.add(e);damageEnemy(e,4+P.dmg*.5,{vx:R.dx*3,vy:R.dy*3,ghost:true})}}
 for(const p of liveProps())if(Math.hypot(p.px-P.x,p.py-P.y)<14)hitProp(p,4,'slide');if(R.t>=R.dur){P.roll=null;groundPound(P)}}}
function groundPound(P){const run=GS.run,r=48,dmg=12+P.dmg*1.5;for(const e of run.ents){if(e.dead)continue;const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<r+e.r){const a=Math.atan2(e.y-P.y,e.x-P.x);damageEnemy(e,e.boss?dmg*.5:dmg,{vx:Math.cos(a),vy:Math.sin(a),ghost:true});if(!e.boss){e.vx+=Math.cos(a)*5;e.vy+=Math.sin(a)*5}}}
 for(const p of liveProps())if(Math.hypot(p.px-P.x,p.py-P.y)<r+6)hitProp(p,12,'boom');terrBlast(P.x,P.y,40,20);
 fxAdd({k:'ring',x:P.x,y:P.y+4,r:6,life:20,col:'#f6d36b',big:r});fxAdd({k:'ring',x:P.x,y:P.y+4,r:3,life:16,col:'#ffffff',big:r*.7});for(let i=0;i<12;i++){const a=i*TAU/12;fxAdd({k:'dust',x:P.x+Math.cos(a)*10,y:P.y+5+Math.sin(a)*5,vx:Math.cos(a)*1.6,vy:Math.sin(a)*.8,life:26})}
 run.puddles.push({x:P.x,y:P.y+4,r:22,t:300,butter:1});shake(10);hitstop(5);GS.ca=Math.max(GS.ca,10);SFX.slam();SFX.boom(.6);floatText(P.x,P.y-22,'GROUND POUND!','#f6d36b');V4().pounds=(V4().pounds||0)+1}
function specGlitch(P){const run=GS.run,V=V4();const[dx,dy]=specDir(P);let best=null;for(let d=12;d<=88;d+=4){const x=P.x+dx*d,y=P.y+dy*d;if(x<TILE+P.r||x>RPW-TILE-P.r||y<TILE+P.r||y>RPH-TILE-P.r)break;if(!boxHit(x,y,P.r,true))best=[x,y]}
 if(!best)return false;const ox=P.x,oy=P.y,L=Math.hypot(best[0]-ox,best[1]-oy)||1;
 for(const e of run.ents){if(e.dead||!targetable(e))continue;const t=clamp(((e.x-ox)*(best[0]-ox)+(e.y-oy)*(best[1]-oy))/(L*L),0,1),qx=ox+(best[0]-ox)*t,qy=oy+(best[1]-oy)*t;if(Math.hypot(e.x-qx,e.y-qy)<e.r+8)damageEnemy(e,6+P.dmg,{vx:dx,vy:dy,ghost:true})}
 V.ghosts.push({x:ox,y:oy,t:16,name:heroPose(P).name});fxAdd({k:'zap',x:ox,y:oy,x2:best[0],y2:best[1],life:10});burst(ox,oy,'#00f0ff',12,1.8);
 P.x=best[0];P.y=best[1];P.specIF=30;burst(P.x,P.y,'#ff2bd6',12,1.8);GS.glitch=Math.max(GS.glitch,18);GS.ca=Math.max(GS.ca,12);SFX.glitch();return true}
function specNade(P){const V=V4();const t=nearestTarget(160);const tx=t?t.x:P.x+P.aim[0]*80,ty=t?t.y:P.y+P.aim[1]*80,T=34;V.nades.push({x:P.x,y:P.y-2,vx:(tx-P.x)/T,vy:(ty-P.y)/T,z:0,vz:-3.2,t:52,spin:0,age:0,tg:t||null});SFX.shoot(.5);kick(P.aim[0],P.aim[1],1)}
{const _hurt=hurtPlayer;hurtPlayer=function(n,src){const run=GS.run;if(run&&run.P.specIF>0)return;if(GS.heroIntro)return;_hurt(n,src)}}
// ===== checkpoint flag: beating the floor boss raises the flag in the start room (celebration card + small reward) =====
{const _bd=bossDefeated;bossDefeated=function(e){_bd(e);const run=GS.run;if(run&&!run.room.secretBoss)V4().flagAt=100}}
function raiseFlag(){const run=GS.run,P=run.P,R0=run.F.rooms[run.F.start];if(R0.flagUp)return;R0.flagUp=GS.t;run.flags=(run.flags||0)+1;
 const fw=[];for(let i=0;i<7;i++)fw.push({x:.15+FX()*.7,y:.15+FX()*.4,t0:24+i*16,col:FX.pick(['#ffd400','#ff2bd6','#00f0ff','#48e070'])});GS.flagCel={t:0,floor:run.floor,fw};
 P.blanks=Math.min(9,P.blanks+1);P.hp=Math.min(P.maxhp,P.hp+1);SFX.fanfare();floatText(P.x,P.y-16,'+1 BLANK +1 HP','#ffd400')}
// ===== hero intro freeze-frame =====
function heroIntro(h,o={}){GS.heroIntro={t:0,hero:h,dur:o.dur||120,swap:!!o.swap};GS.introTap=0;SFX.intro();GS.glitch=Math.max(GS.glitch,10);GS.ca=Math.max(GS.ca,8)}
addEventListener('pointerdown',()=>{if(GS.heroIntro)GS.introTap=1},{capture:true,passive:true});
{const _sr=startRun;startRun=function(h,s){GS.heroIntro=null;GS.flagCel=null;_sr(h,s);if(GS.mode=='play'&&(!navigator.webdriver||QS.get('intro')))heroIntro(h)}}
{const _er=enterRoom;enterRoom=function(id,from){_er(id,from);const run=GS.run;if(run&&run.v4){const V=run.v4;V.strikes=[];V.nades=[];V.ghosts=[];V.fx=[];V.jet=null}}}
// ===== per-frame v0.4 tick (runs after the v0.3 update) =====
{const _ur=updateRun;updateRun=function(){const I=GS.heroIntro;if(I&&GS.mode=='play'){I.t++;if(GS.banner)GS.banner.t=Math.min(GS.banner.t,2);if(I.t>=I.dur||(I.t>30&&(PRESS.size||GS.introTap))){GS.heroIntro=null;GS.introTap=0}return}_ur();v4Tick()}}
function v4Tick(){const run=GS.run;if(!run||run.over||GS.slide||GS.mode!='play')return;const P=run.P,V=V4();
 if(P.specCd>0)P.specCd--;if(P.specIF>0)P.specIF--;const want=pressed('r')||pressed('c')||pressed('spec')||TOUCH.spec>0;TOUCH.spec=0;if(want)useSpecial();
 for(const p of liveProps())if(p.fuse>0){p.fuse--;if(GS.t%3==0)fxSparks(p.px,p.py-9,-Math.PI/2,1,'#ffd400',1.2);if(p.fuse<=0)breakProp(p)}
 const R=run.room;if(R.tf)for(let i=0;i<91;i++)if(R.tf[i])R.tf[i]--;
 for(const s of V.strikes){s.t++;if(s.t==s.at){explode(s.x,s.y,22,10+P.dmg*.8,'spec');for(let i=0;i<5;i++){const a=FX()*TAU;fxAdd({k:'shard',x:s.x,y:s.y,vx:Math.cos(a)*1.4,vy:Math.sin(a)*.8,z:-4,vz:-1.5,life:30,col:FX()<.5?'#e0a050':'#f6d36b'})}}}
 V.strikes=V.strikes.filter(s=>s.t<s.at);if(V.jet){V.jet.x+=4.5;if(V.jet.x>RPW+40)V.jet=null}
 for(const n of V.nades){n.t--;n.age++;n.spin+=.3;if(n.tg&&!n.bounced&&!n.tg.dead&&n.age<34){const k=Math.max(3,34-n.age);n.vx=lerp(n.vx,(n.tg.x-n.x)/k,.2);n.vy=lerp(n.vy,(n.tg.y-n.y)/k,.2)}const nx=n.x+n.vx,ny=n.y+n.vy;if(boxHit(nx,n.y,2,false))n.vx*=-.6;else n.x=nx;if(boxHit(n.x,ny,2,false))n.vy*=-.6;else n.y=ny;n.vz+=.19;n.z+=n.vz;
  if(n.z>0){n.z=0;n.vz*=-.45;n.vx*=.7;n.vy*=.7;if(Math.abs(n.vz)>.6)SFX.hit();if(!n.bounced){n.bounced=1;if(run.ents.some(e=>!e.dead&&targetable(e)&&Math.hypot(e.x-n.x,e.y-n.y)<e.r+16))n.t=Math.min(n.t,3)}}
  if(n.t<=0){const alive=run.ents.filter(e=>!e.dead&&!e.boss);explode(n.x,n.y,36,14+P.dmg*1.2,'spec');for(const e of alive)if(e.dead){dropCoin(e.x,e.y,1+FX.int(2));V.goldKills=(V.goldKills||0)+1}fxCoin(n.x,n.y);burst(n.x,n.y,'#ffd400',16,2.2)}}
 V.nades=V.nades.filter(n=>n.t>0);
 for(const g of V.ghosts){g.t--;if(g.t<=0)explode(g.x,g.y,26,8+P.dmg,'spec')}V.ghosts=V.ghosts.filter(g=>g.t>0);
 for(const f of V.fx)f.t++;V.fx=V.fx.filter(f=>f.t<70);
 if(V.flagAt>0&&--V.flagAt==0)raiseFlag();
 if(IS_TOUCH&&GS.t%6==0)specButtonTick(P)}
