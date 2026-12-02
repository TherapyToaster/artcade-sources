// ---- main loop + test hooks ----
function step(){GS.t++;touchTick();if(GS.banner&&!GS.paused)GS.banner.t++;
 if(pressed('Escape')||pressed('p')){if(GS.mode=='pause')setMode(PREV_MODE);else if(GS.mode=='panel')$('bClose').click();else if(GS.map)GS.map=false;else pause()}
 if((pressed('m')||pressed('Tab'))&&GS.mode=='play')GS.map=!GS.map;
 if(GS.mode=='perk'){for(const k of['1','2','3'])if(pressed(k)&&performance.now()-PERK_T>400)pickPerk(+k-1)}
 const frozen=GS.hitstop>0&&GS.mode=='play';if(frozen)GS.hitstop--;
 if(frozen){}else if(GS.mode=='play'&&GS.run&&!GS.map){if(GS.slide){GS.slide.t+=1/13;if(GS.slide.t>=1)GS.slide=null}else updateRun()}
 else if(GS.mode=='hub'&&GS.hub)updateHub();
 if(!frozen&&((GS.mode=='play'&&!GS.map)||GS.mode=='hub'))fxStep();
 if(GS.shake>0)GS.shake*=.85,GS.shake<.3&&(GS.shake=0);if(GS.glitch>0)GS.glitch--;if(GS.ca>0)GS.ca--;if(!frozen)PRESS.clear()}
// hold-to-fire on touch: aim at the nearest enemy (or keep the last aim)
const _readAim=readAim;readAim=function(){const a=_readAim();if(a)return a;const r=TOUCH.r;if(r.on&&r.hold){const P=GS.run.P,t=nearestTarget(999);if(t){const an=Math.atan2(t.y-P.y,t.x-P.x);return{x:Math.cos(an),y:Math.sin(an),src:'hold'}}return{x:P.aim[0],y:P.aim[1],src:'hold'}}return null};
let ACC=0,LAST=performance.now();
// perf ring buffers (CPU ms per frame for update+render, and rAF interval) -> CR.perfStats()
const PERF={cpu:new Float32Array(600),iv:new Float32Array(600),i:0,n:0};
function frame(t){const iv=t-LAST;ACC+=Math.min(100,iv);LAST=t;const t0=performance.now();let n=0;while(ACC>=1000/60&&n<6){step();ACC-=1000/60;n++}try{render()}catch(e){if(!frame.err){frame.err=String(e&&e.stack||e);console.warn('render',e)}}
 PERF.cpu[PERF.i]=performance.now()-t0;PERF.iv[PERF.i]=iv;PERF.i=(PERF.i+1)%600;PERF.n=Math.min(600,PERF.n+1);requestAnimationFrame(frame)}
function perfStats(reset){const n=PERF.n,c=Array.from(PERF.cpu.slice(0,n)).sort((a,b)=>a-b),v=Array.from(PERF.iv.slice(0,n)).sort((a,b)=>a-b);const avg=a=>a.reduce((x,y)=>x+y,0)/Math.max(1,a.length);
 const r={frames:n,cpuAvg:+avg(c).toFixed(2),cpuP95:+(c[Math.floor(n*.95)]||0).toFixed(2),cpuMax:+(c[n-1]||0).toFixed(2),intervalAvg:+avg(v).toFixed(2),fps:+(1000/Math.max(1,avg(v))).toFixed(1)};if(reset){PERF.n=0;PERF.i=0}return r}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&GS.mode=='play')pause()});
resize();layoutSticks();playSong('title');requestAnimationFrame(frame);
if(QS.get('mode')=='hub')enterHub();
// test / debug hooks (used by the headless test suite; no effect on normal play)
window.CR={VERSION,HD,ART,GS,SPR,get SAVE(){return SAVE},genFloor,validateFloor,itemPool,startRun,enterHub,openSelect,loadSave,save,hudLayout,toCss,AU,ITEMS,HEROES,
 step:(n=1)=>{for(let i=0;i<n;i++)step();const r=GS.run;if(r&&r.over&&!r.ended&&GS.mode=='play'){let g=120;while(r.endT>0&&GS.mode=='play'&&!r.ended&&g--)step();if(!r.ended)endRun(false,r._bank|0)}},killAll(){const r=GS.run;if(!r)return;for(const e of r.ents)if(!e.boss&&!e.dead)killEnemy(e)},
 goto(id){const r=GS.run;r.room.cleared=true;enterRoom(id,null);GS.slide=null},layout:()=>({LW,ROOMX,ROOMY,SC,OX,OY,DPR}),TOUCH,giveItem:(id)=>giveItem(GS.run.P,id),setMode,perfStats,render,get renderErr(){return frame.err||null},
 pickPerk,openPerks,useBlank,startRoll,loadFloor,usePortal,explode,hurtPlayer:(n)=>hurtPlayer(n,null),PERKS,WEAPONS,BOSSES,ENEMIES,SKINS,CHALLENGES,NPCS,THEMES,FLOOR_BOSS,MAX_FLOOR,RELIC_SHOP,BASE_POOL,SYNERGIES,LORE,liveProps,propGrid,
 spawnBoss(id){const r=GS.run;r.ents=r.ents.filter(e=>!e.boss);const e=makeBoss(id,120,62);r.ents.push(e);return e},hasSyn:k=>hasSyn(k),
 wpn(id){const P=GS.run.P;P.wpn=id;P.ammo=WEAPONS[id].ammo},hitProp,flipTable,breakProp,bulletSolid,initRoomProps,buildDyn,ebullet:(...a)=>ebullet(...a),alarmOn:R=>alarmOn(R),damageEnemy:(e,n)=>damageEnemy(e,n,null),killEnemy:e=>killEnemy(e),spawnEnemy:(t,x,y)=>spawnEnemy(t,x,y,false)};
