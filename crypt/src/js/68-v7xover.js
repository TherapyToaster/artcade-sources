// ---- v0.7 Toaster Pit crossover gameplay (ricochet, detector, fork zap, Breadlord familiar) ----
if(!SFX.beep)SFX.beep=function(){const t=now();if(!t)return;osc('square',1320,t,.05,.045,AU.sfx);osc('square',1760,t+.07,.07,.04,AU.sfx)};

function v7SmokeReveal(P){const run=GS.run;if(!run||!run.F||!P||!P.smokeDet)return;
 for(const r of run.F.rooms){if(r.kind=='secret'||r.super)r.seen=true}}

function v7SmokeWarn(R,P){if(!P||!P.smokeDet||!R)return;
 const n=(R.traps||R.tl||[]).length;if(!n||R._smokeWarned)return;R._smokeWarned=1;
 if(GS.banner&&GS.banner.keep)return;
 banner('TRAPS DETECTED',n+(n==1?' TRAP':' TRAPS')+' IN THIS ROOM.  · '+XOVER_TAG,'#ff8a00',80)}

function v7SmokeTick(){const run=GS.run,P=run&&run.P;if(!run||!P||!P.smokeDet)return;
 P._smokeBeep=(P._smokeBeep||0)-1;let near=false;
 for(const p of (typeof liveProps==='function'?liveProps():[])){if(p&&(p.k=='tinted')&&!p.dead&&Math.hypot((p.px||0)-P.x,(p.py||0)-P.y)<42){near=true;break}}
 if(near){P._smokeNear=1;if(P._smokeBeep<=0){P._smokeBeep=55;P._smokeBeeped=(P._smokeBeeped||0)+1;SFX.beep();floatText(P.x,P.y-14,'BEEP','#ffd400')}}else P._smokeNear=0}

function v7Rico(e,s){const run=GS.run,P=run&&run.P;if(!run||!P||!P.rubber||!s||s.ghost||s.arc||s.bomb||s.bagel||s.rico)return;
 if((s.pierce||0)>0)return;
 let best=null,bd=88;for(const o of run.ents){if(o===e||!targetable(o)||s.hit.has(o))continue;const d=Math.hypot(o.x-s.x,o.y-s.y);if(d<bd){bd=d;best=o}}
 if(!best)return;s.rico=1;s.pierce=(s.pierce||0)+1;const sp=Math.hypot(s.vx,s.vy)||P.shotSpd;
 const a=Math.atan2(best.y-s.y,best.x-s.x);s.vx=Math.cos(a)*sp;s.vy=Math.sin(a)*sp;
 s.life=Math.max(s.life,22);s.dmg*=.75;s.col=s.col||'#cbbcd9';
 if(typeof fxAdd==='function')fxAdd({k:'zap',x:s.x,y:s.y,x2:best.x,y2:best.y,life:7});P._ricoHits=(P._ricoHits||0)+1}

function v7ForkTryZap(force){const run=GS.run,P=run&&run.P;if(!run||!P||!P.forkout)return false;
 if(!force){if((P._forkZapCd||0)>0)return false;if(FX()>.06*P.forkout)return false}
 P._forkZapCd=120;P._forkZapped=(P._forkZapped||0)+1;
 if(typeof fxAdd==='function')fxAdd({k:'zap',x:P.x-6,y:P.y-8,x2:P.x+6,y2:P.y+6,life:8});
 floatText(P.x,P.y-12,'ZAP','#00f0ff');burst(P.x,P.y,'#00f0ff',8,1.2);SFX.glitch&&SFX.glitch();
 hurtPlayer(1,'fork');return true}

function v7TickFamiliar(){const run=GS.run,P=run&&run.P;if(!run||!P||!P.breadlord)return;
 const f=P.fam||(P.fam={x:P.x-10,y:P.y-6,cd:0});
 const tx=P.x-10+Math.cos(GS.t*.05)*3,ty=P.y-8+Math.sin(GS.t*.07)*2;
 f.x+=(tx-f.x)*.16;f.y+=(ty-f.y)*.16;if(f.cd>0)f.cd--;
 if(f.cd<=0&&run.ents.some(e=>targetable(e))){const t=nearestTarget(140);if(t){const a=Math.atan2(t.y-f.y,t.x-f.x);const mul=P.breadlordUp?.8:.55;
  const s=mkShot(a,mul,false,'#f6d36b');s.x=f.x;s.y=f.y;s.r=Math.max(2,s.r*.8);s.fam=1;s.bounce=0;
  f.cd=P.breadlordUp?42:58;P._famShots=(P._famShots||0)+1}}}

{const _ct=v7CheckToast;v7CheckToast=function(P,silent){
 if(!P)return;
 const n=TOAST_SET.filter(k=>P.items[k]).length+(P.items&&P.items.breadlord?1:0);
 if(!P.toastLord&&n>=3){P.toastLord=1;P.dmg+=.6;P.spd+=.08;P.maxhp+=1;P.hp=Math.min(P.maxhp,P.hp+1);
  if(!silent){banner('TOAST LORD',P.items.breadlord?'THE BREADLORD WALKS WITH YOU.':'THREE TOAST ITEMS. YOU GLOW.','#ffd400',140);SFX.glitch();GS.glitch=20;GS.ca=14}}
 if(P.toastLord&&P.items&&P.items.breadlord&&!P.breadlordUp){P.breadlordUp=1;P.dmg+=.35;P.spd+=.04;
  if(!silent){setTimeout(()=>{if(!GS.run||GS.run.P!==P)return;banner('THE BREADLORD CROWNED','TOAST LORD UPGRADED.','#f6d36b',130);SFX.ding&&SFX.ding();GS.ca=10},silent?0:1500)}}
}}

{const _de=damageEnemy;damageEnemy=function(e,dm,s){_de(e,dm,s);if(s)v7Rico(e,s)}}
{const _fr=fire;fire=function(dx,dy){_fr(dx,dy);if(GS.run&&GS.run.P&&GS.run.P.forkout)v7ForkTryZap(!!GS.run.P._forkZapForce)}}
{const _er=enterRoom;enterRoom=function(id,from){_er(id,from);const run=GS.run;if(!run||!run.P)return;v7SmokeReveal(run.P);v7SmokeWarn(run.room,run.P)}}
{const _lf=loadFloor;loadFloor=function(n){_lf(n);const run=GS.run;if(run&&run.P)v7SmokeReveal(run.P)}}
{const _ur=updateRun;updateRun=function(){_ur();const P=GS.run&&GS.run.P;if(!P)return;if(P._forkZapCd>0)P._forkZapCd--;v7SmokeTick();v7TickFamiliar()}}
