// ---- v0.6 atmosphere + combat weight: smoke, hit-stop, casings, decals, lights, beefier SFX ----
function v6Smoke(x,y,opt){opt=opt||{};if(!v6Can(opt.k||'smoke'))return;const k=opt.k||'smoke';
 const n=opt.n==null?1:opt.n,life=opt.life||50+FX.int(30),col=opt.col||'#b9b2a2',sp=opt.sp||.35;
 for(let i=0;i<n;i++){if(!v6Can(k))break;fxAdd({k,x:x+(FX()-.5)*(opt.spread||6),y:y+(FX()-.5)*(opt.spread||3),
  vx:(opt.vx||0)+(FX()-.5)*sp,vy:(opt.vy==null?-.25:opt.vy)+(FX()-.5)*sp*.5,life:life+FX.int(16),col,s:(opt.s||2)+FX()*1.5,z:opt.z||0})}}
function v6Ember(x,y,n=4){for(let i=0;i<n;i++){if(!v6Can('ember'))break;fxAdd({k:'ember',x:x+(FX()-.5)*8,y:y+(FX()-.5)*4,vx:(FX()-.5)*.6,vy:-.4-FX()*.8,life:28+FX.int(24),col:FX()<.5?'#ff8a00':'#ffd400',s:1+FX()})} }
function v6FogTick(R){if(!R||!fxHi()&&v6Count(['fog'])>=v6Cap('fog'))return;const want=v6Cap('fog'),have=v6Count(['fog']);
 if(have>=want)return;if(GS.t%3)return;const col=FOG_COL[R.theme|| (GS.run&&GS.run.floor)||'hub']||'#6a5a40';
 v6Smoke(TILE+8+FX()*(RPW-32),RPH-18-FX()*8,{k:'fog',n:1,life:90+FX.int(50),col,sp:.15,vy:-.08,s:3+FX()*3,spread:20})}
function v6VentTick(R){if(!R||!R.vents)return;for(const v of R.vents){if(GS.t% (fxHi()?4:10))continue;
  v6Smoke(v.x,v.y,{k:'smoke',n:fxHi()?2:1,life:v.k=='chimney'?70:40,col:v.k=='chimney'?'#8a8494':'#c8c0b0',vy:v.k=='chimney'?-.45:-.3,s:v.k=='chimney'?2.4:1.6,sp:.2})}}
function v6BurnTick(){const run=GS.run;if(!run)return;
 for(const e of run.ents){if(e.dead)continue;if(e.burn&&fxHi()&&GS.t%5==0)v6Smoke(e.x,e.y-4,{n:1,life:30,col:'#8a8494',vy:-.35,s:1.8});
  if((e.boss||e.mini)&&e.st=='intro'&&GS.t%4==0)v6Smoke(e.x,e.y+8,{n:fxHi()?3:1,life:50,col:'#5a5048',vy:-.2,spread:18,s:3})}
 for(const p of liveProps()){if(p.dead)continue;if((p.k=='barrel'||p.k=='bkeg'||p.k=='batt')&&p.fuse&&GS.t%4==0){v6Smoke(p.px,p.py-4,{n:1,life:28,col:'#6a6058',vy:-.4});if(fxHi())v6Ember(p.px,p.py-2,1)}}}
function v6ShotTrails(){const run=GS.run;if(!run||!fxHi())return;
 for(const s of run.shots){if(!(s.bomb||s.toast||s.bagel||s.rocket||s.special))continue;if(GS.t%2)continue;v6Smoke(s.x,s.y,{n:1,life:18,col:'#9a9488',vy:-.05,sp:.15,s:1.4,spread:2})}}
function v6Motes(R){if(!R||!fxHi()||GS.t%6)return;const lights=R.lights||[];if(!lights.length)return;
 const L=lights[GS.t%lights.length];v6Smoke(L.x+(FX()-.5)*10,L.y+6+FX()*16,{k:'mote',n:1,life:70,col:'#e8dcc0',vy:-.12,sp:.08,s:.8,spread:4})}
function v6BossSmoke(x,y){v6Smoke(x,y+10,{n:fxHi()?18:6,life:70,col:'#6a6460',vy:-.3,spread:22,s:3.5,sp:.5});v6Ember(x,y,fxHi()?10:3)}
function v6CullCasings(){const cap=v6Cap('casing'),cs=[];for(const f of GS.fx)if(f.k=='casing')cs.push(f);
 if(cs.length<=cap)return;cs.sort((a,b)=>a.life-b.life);for(let i=0;i<cs.length-cap;i++){const f=cs[i];if(GS.run&&GS.mode=='play')stampDecal('casing',f.x,f.y,f.col);f.life=0}}
function v6WatchFps(){if(CR&&CR._noAutoFx)return;if(!SAVE.set||SAVE.set.fxq===0)return;if(GS.mode!='play'&&GS.mode!='hub')return;
 if(PERF.n<60)return;const n=Math.min(PERF.n,90);let s=0,c=0;for(let i=0;i<n;i++){const iv=PERF.iv[(PERF.i-1-i+600)%600];if(iv>0){s+=iv;c++}}
 const fps=1000/(s/Math.max(1,c));if(fps<52){GS.v6slow=(GS.v6slow||0)+1}else GS.v6slow=0;
 if(GS.v6slow>90&&SAVE.set.fxq){SAVE.set.fxq=0;save();GS.v6autoLow=1;if(typeof banner==='function')banner('EFFECTS: LOW','AUTO — PERFORMANCE', '#ff8a00',90)}}
function v6ForceLow(){SAVE.set.fxq=0;GS.v6autoLow=1}
function v6ForceHigh(){SAVE.set.fxq=1;GS.v6autoLow=0;GS.v6slow=0}

// wrap fire / weapons: muzzle smoke, shake per weapon, longer casings
const V6_SHAKE={toastgun:4.2,beam:1.4,crumbler:3.6,bagel:2.6};
{const _fire=fire;fire=function(dx,dy){_fire(dx,dy);if(!GS.run)return;const P=GS.run.P;const w=P.wpn,n=fxHi()?(w?4:3):1;
 v6Smoke(P.x+dx*7,P.y-2+dy*7,{n,life:w?26:22,col:'#c8c0b4',vy:-.18,sp:.28,s:w?1.8:1.6,spread:w?4:3});shake(V6_SHAKE[w]||1.6)}}
{const _cas=casing;casing=function(P,dx,dy,n=1){_cas(P,dx,dy,n);for(const f of GS.fx)if(f.k=='casing'&&f.life0<80){f.life=140+FX.int(80);f.life0=f.life}v6CullCasings()}}

// explode: lingering smoke, embers, bigger debris, scorch
{const _ex=explode;explode=function(x,y,r,dmg,src){_ex(x,y,r,dmg,src);v6Smoke(x,y,{n:fxHi()?14:4,life:80,col:'#7a746c',vy:-.25,spread:r*.5||12,s:3,sp:.45});v6Ember(x,y,fxHi()?12:3);
  stampDecal('scorch',x+(FX()-.5)*6,y+(FX()-.5)*4,'#000');if(fxHi())stampDecal('scorch',x+3,y+2,'#000');
  const bits=fxHi()?10:3;for(let i=0;i<bits;i++){if(GS.fx.length>=v6Cap('fx'))break;fxAdd({k:'debris',x:x+(FX()-.5)*8,y:y+(FX()-.5)*4,vx:(FX()-.5)*2.4,vy:-1-FX()*1.6,vz:-1.2-FX(),z:-1,life:50+FX.int(30),col:FX()<.5?'#5c6570':'#3a2a14',s:1.5+FX()*2})}
  shake(src=='barrel'?11:7);hitstop(src=='barrel'?5:4)}}

// heavier hits + kill juice
{const _de=damageEnemy;damageEnemy=function(e,dm,s){_de(e,dm,s);if(!e)return;e.flash=Math.max(e.flash||0,8);e.sq=Math.max(e.sq||0,9);
  if(s&&!e.boss){const m=Math.hypot(s.vx||0,s.vy||0)||1;e.vx=(e.vx||0)+s.vx/m*0.45;e.vy=(e.vy||0)+s.vy/m*0.45;e._kb=1}
  if(dm>=5|| (s&&(s.bomb||s.toast))){hitstop(Math.max(GS.hitstop||0,4));shake(3)} }}
{const _ke=killEnemy;killEnemy=function(e){const was=e&&e.dead;_ke(e);if(!e||was||!e.dead)return;
  hitstop(e.boss?8:e.mini?6:4);shake(e.boss?10:e.mini?6:2.5);
  const col=e.mini?'#e8dcc0':(e.champ?'#ffd400':'#ddd4bc');
  burst(e.x,e.y,col,e.boss?28:14,e.boss?3:2);
  burst(e.x,e.y,'#e0a050',e.boss?16:8,1.8);
  if(fxHi()){v6Smoke(e.x,e.y,{n:6,life:40,col:'#8a8494',vy:-.2,s:2});for(let i=0;i<6;i++)fxAdd({k:'debris',x:e.x,y:e.y,vx:(FX()-.5)*2,vy:-.8-FX(),vz:-1,z:-1,life:40,col:'#ddd4bc',s:1.2,bone:1})}}}
{const _pd=playerDie;playerDie=function(){_pd();const P=GS.run&&GS.run.P;if(!P)return;burst(P.x,P.y,'#e8dcc0',18,2.2);burst(P.x,P.y,'#e0a050',12,1.8);v6Smoke(P.x,P.y,{n:8,life:50,col:'#8a8494'})}}

// intro smoke for minis / bosses
{if(typeof spawnMini==='function'){const _sm=spawnMini;spawnMini=function(){const e=_sm.apply(this,arguments);if(e)v6BossSmoke(e.x,e.y);return e}}}
{if(typeof makeBoss==='function'){const _mb=makeBoss;makeBoss=function(){const e=_mb.apply(this,arguments);if(e){e._v6smoke=1;v6BossSmoke(e.x,e.y)}return e}}}

// step hook: fog, vents, trails, motes, burns, fps (fps watched from frame)
{const _fx=fxStep;fxStep=function(){_fx();const R=(GS.run&&GS.run.room)||(GS.hub&&GS.hub.room);if(!R)return;if(GS.mode=='play'||GS.mode=='hub'){v6FogTick(R);v6VentTick(R);v6Motes(R)}if(GS.mode=='play'){v6BurnTick();v6ShotTrails();v6CullCasings()}
 // debris gravity (reuse casing physics already in fxStep for vz)
}}

// beefier low-end on shots + explosions (synth)
{const _sh=SFX.shoot;SFX.shoot=function(p=1){_sh(p);const t=now();if(!t)return;osc('sine',62*p,t,.16,.07,AU.sfx,28*p);osc('triangle',90*p,t,.1,.03,AU.sfx,40*p)}}
{const _bm=SFX.boom;SFX.boom=function(v=1){_bm(v);const t=now();if(!t)return;osc('sine',42,t,.7,.26*v,AU.sfx,16);osc('sine',64,t,.4,.12*v,AU.sfx,20);nz(t,.35,.12*v,AU.sfx,'lowpass',280)}}

// settings: EFFECTS HIGH/LOW
{const _bs=buildSettings;buildSettings=function(box){_bs(box);const S=SAVE.set;if(S.fxq==null)S.fxq=1;
  const d=document.createElement('div');d.className='set';d.innerHTML='<span>EFFECTS</span>';
  const b=document.createElement('button');const upd=()=>b.textContent=S.fxq?'HIGH':'LOW';upd();
  b.onclick=()=>{S.fxq=S.fxq?0:1;upd();save()};d.appendChild(b);box.appendChild(d)}}
