// ---- v0.3 per-frame item effects, orbit shields, arcs, lobbed boss bullets, the hidden portal, win art ----
// pickups never spawn inside props/rocks: nudge each new pickup to the nearest open tile (one-time check)
function freePx(x,y){const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);if(!solidAt(tx,ty,true))return null;const q=[[tx,ty]],seen=new Set([ty*RW+tx]);
 while(q.length){const[cx,cy]=q.shift();for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy;if(nx<1||ny<1||nx>=RW-1||ny>=RH-1||seen.has(ny*RW+nx))continue;seen.add(ny*RW+nx);if(!solidAt(nx,ny,true))return[nx*TILE+8,ny*TILE+8];q.push([nx,ny])}}return null}
// never leave the player embedded in a rock/prop (e.g. arriving on a new floor where a prop sits under the spawn point)
function unstick(P){for(let k=1;k<=12;k++)for(let i=0;i<8;i++){const a=i*TAU/8,x=P.x+Math.cos(a)*k,y=P.y+Math.sin(a)*k;if(!boxHit(x,y,P.r,true)){P.x=x;P.y=y;return}}const f=freePx(P.x,P.y);if(f){P.x=f[0];P.y=f[1]}}
function v3PlayerTick(P){{const run=GS.run;if(!P.roll&&boxHit(P.x,P.y,P.r,true))unstick(P);for(const e of run.ents){if(e.dead||e.boss||!e.fly||e.dormant)continue;if(solidPx(e.x,e.y,false)){if(!e._to||GS.t%30==0)e._to=freePx(e.x,e.y);if(e._to){e.x+=(e._to[0]-e.x)*.12;e.y+=(e._to[1]-e.y)*.12}}else e._to=null}const recheck=GS.t%30==0;for(const p of run.picks){if(p._ok&&!recheck)continue;p._ok=1;if(p.ped)continue;const f=freePx(p.x,p.y);if(f){p.x=f[0];p.y=f[1]}}}const run=GS.run;if(run.chatT>0)run.chatT--;
 if(P.timer&&run.ents.some(e=>!e.dead&&!e.dormant)){P.timerT++;const per=(hasSyn('caffeine')?180:360)/Math.max(1,P.timer*.75+.25);if(P.timerT>=per){P.timerT=0;for(let i=0;i<8;i++)mkShot(i*TAU/8+GS.t*.1,.6,false,'#e0a050');SFX.ding()}}
 if(P.capeRegen&&P.shield<P.shieldMax){P.capeT++;if(P.capeT>(hasSyn('cozy')?240:480)/P.capeRegen){P.capeT=0;P.shield++;floatText(P.x,P.y-12,'+SHIELD','#ffd400')}}}
function orbPos(P){if(!P.orbs)return[];const out=[];for(let i=0;i<P.orbs;i++){const a=GS.t*.07+i*TAU/P.orbs;out.push([P.x+Math.cos(a)*15,P.y-2+Math.sin(a)*12])}return out}
function arcFrom(e,dm){const run=GS.run,P=run.P;let n=P.chain+(hasSyn('mesh')?2:0);let from=e;const hit=new Set([e]);
 while(n-->0){let best=null,bd=56;for(const o of run.ents){if(o.dead||hit.has(o)||!targetable(o))continue;const d=Math.hypot(o.x-from.x,o.y-from.y);if(d<bd){bd=d;best=o}}if(!best)break;hit.add(best);
  fxAdd({k:'zap',x:from.x,y:from.y,x2:best.x,y2:best.y,life:8});damageEnemy(best,dm*.5,{vx:0,vy:0,ghost:true,arc:1});from=best}}
// lobbed boss bullets burst into a ring where they land
function bulletPop(b){const n=b.pop||8;for(let i=0;i<n;i++){const a=i*TAU/n+FX()*.3;ebullet(b.x,b.y,Math.cos(a)*1.2,Math.sin(a)*1.2,{col:b.col,r:2.5})}fxAdd({k:'ring',x:b.x,y:b.y,r:4,life:12,col:b.col});SFX.hit()}
// the floor-4 secret room hides a "suspicious link" into a hidden arena with INSIDER NO THREAT
function usePortal(p){const run=GS.run,P=run.P;SFX.glitch();GS.glitch=40;GS.ca=20;
 if(p.back!=null){enterRoom(p.back,null);P.x=RPW/2;P.y=RPH/2+24;return}
 const F=run.F,src=run.room;let R=F.rooms.find(r=>r.secretBoss);
 if(!R){R={id:F.rooms.length,gx:-99,gy:-99,dist:99,kind:'boss',secretBoss:1,hidden:1,theme:5,doors:{},secretDoors:{},seed:hash(run.seed+':insider'),visited:false,seen:false,secretOpen:{},crack:{},live:null,back:src.id,props:[],pickups:[],cleared:false};
  R.grid=makeLayout(RNG(R.seed),'boss');R.center=[6,3];R.spawns=[{t:'boss',x:6,y:2,boss:'insider'}];F.rooms.push(R)}
 enterRoom(R.id,null);P.x=RPW/2;P.y=RPH-30;banner('THE MAINFRAME','YOU CLICKED THE LINK. OF COURSE YOU DID.','#48e070',120)}
// win screen: the champion Skull dancing on a pile of gold toast
function winArt(){const c=$('oArt');if(!c)return;const g=c.getContext('2d');g.imageSmoothingEnabled=false;let f=0;clearInterval(winArt.t);winArt.t=setInterval(()=>{if(GS.mode!='over'){clearInterval(winArt.t);return}f++;
 g.clearRect(0,0,c.width,c.height);const h=GS.lastRun&&GS.lastRun.hero||SAVE.last||'toasty';for(let i=0;i<9;i++){const s=SPR['i_goldtoast'];g.drawImage(s.c,8+i*20,c.height-26+((i+f)%2)*2,24,24)}
 const s=SPR['h_'+h+'_d_w'+(f%4)]||SPR.toasty;g.drawImage(s.c,c.width/2-36,c.height-100+(f%2?-4:0),72,81);
 for(let i=0;i<14;i++){g.fillStyle=['#ffd400','#ff2bd6','#00f0ff'][i%3];g.fillRect((i*37+f*7)%c.width,(i*23+f*9)%(c.height-30),3,3)}},120)}
