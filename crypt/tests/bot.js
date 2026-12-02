// Test/clip bot: plays a run through the real input hooks (readMove/readAim). Not shipped in the game build.
(()=>{const B=window.BOT={on:true,stuck:0,lx:0,ly:0,wig:0,log:[],target:null};
const tileOf=(x,y)=>[Math.floor(x/16),Math.floor(y/16)];
function inPit(x,y){const P=GS.run&&GS.run.P;return typeof pitAt=='function'&&pitAt(x,y)&&!(P&&(P.hover||P.god))}
function roomWH(){const R=GS.run&&GS.run.room;if(typeof Rsz=='function'&&R){const S=Rsz(R);return[S.rw,S.rh]}return[15,9]}
function doorPX(d){const R=GS.run&&GS.run.room;if(typeof doorTileAt=='function'&&R){const t=doorTileAt(R,d);if(t){const S=Rsz(R);return[d=='w'?8:d=='e'?S.pw-8:(t.x+1)*16+8,d=='n'?8:d=='s'?S.ph-8:(t.y+1)*16+8]}}
 return{n:[120,4],s:[120,140],w:[4,72],e:[236,72]}[d]}
function pathTo(sx,sy,tx,ty){const[W,H]=roomWH();if(sx<0||sy<0||sx>=W||sy>=H||tx<0||ty<0||tx>=W||ty>=H)return null;
 const prev=new Int16Array(W*H).fill(-1),q=[sy*W+sx];prev[sy*W+sx]=sy*W+sx;
 while(q.length){const c=q.shift();if(c==ty*W+tx)break;const cx=c%W,cy=(c/W)|0;for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0]]){const nx=cx+dx,ny=cy+dy;if(nx<0||ny<0||nx>=W||ny>=H)continue;const i=ny*W+nx;
  if(prev[i]>=0)continue;if(solidAt(nx,ny,true)&&!(nx==tx&&ny==ty))continue;
  if(inPit(nx*16+8,ny*16+8)&&!(nx==tx&&ny==ty)){if(!(typeof isOneTileGap=='function'&&isOneTileGap(nx*16+8,ny*16+8,nx-cx,ny-cy)))continue}
  prev[i]=c;q.push(i)}}
 if(!(ty*W+tx>=0&&ty*W+tx<prev.length)||prev[ty*W+tx]<0)return null;const p=[];let c=ty*W+tx,guard=W*H+2;while(c!=sy*W+sx){if(c<0||c>=prev.length||guard--<=0)return null;p.unshift(c);c=prev[c]}return p.map(i=>[i%W,(i/W)|0])}
function goToward(P,x,y){const[sx,sy]=tileOf(P.x,P.y),[tx,ty]=tileOf(x,y);if(sx==tx&&sy==ty){const d=Math.hypot(x-P.x,y-P.y)||1;return[(x-P.x)/d,(y-P.y)/d]}
 const p=pathTo(sx,sy,tx,ty);if(!p||!p.length){const d=Math.hypot(x-P.x,y-P.y)||1;return[(x-P.x)/d,(y-P.y)/d]}
 const[nx,ny]=p[0];const cx=nx*16+8,cy=ny*16+8;const d=Math.hypot(cx-P.x,cy-P.y)||1;
 if(typeof isOneTileGap=='function'&&inPit(cx,cy)&&isOneTileGap(cx,cy,nx-sx,ny-sy)&&P.rollCd<=0&&!P.roll)TOUCH.roll=1;
 return[(cx-P.x)/d,(cy-P.y)/d]}
function nextDoor(run){const R=run.room,rooms=run.F.rooms;const q=[[R.id,null]],seen=new Set([R.id]);let bossDir=null;
 while(q.length){const[id,first]=q.shift();const r=rooms[id];if(id!=R.id&&!r.visited&&r.kind!='boss')return first;if(r.kind=='boss'&&!r.visited&&!bossDir)bossDir=first;
  const doors=Object.assign({},r._v7doors||r.doors);const secs=r._v7secret||r.secretDoors||{};for(const d in secs)if(r.secretOpen[d])doors[d]=secs[d];
  for(const d in doors){const o=doors[d];if(seen.has(o))continue;seen.add(o);q.push([o,first||d])}}
 if(bossDir)return bossDir;// all visited: head to boss room
 const bq=[[R.id,null]],bs=new Set([R.id]);while(bq.length){const[id,first]=bq.shift();if(id==run.F.boss)return first;const r=rooms[id];for(const d in (r._v7doors||r.doors)){const o=(r._v7doors||r.doors)[d];if(bs.has(o))continue;bs.add(o);bq.push([o,first||d])}}return null}
let aimOut=null;const _rm=window.readMove,_ra=window.readAim;
window.readMove=function(){const run=GS.run;aimOut=null;if(!B.on)return _rm();if(!run||run.over)return[0,0];const P=run.P,R=run.room;if(!P.god)P.hover=Math.max(P.hover||0,1);let mv=[0,0];
 const sig=[R.id,run.kills,P.gold,run.picks.length,P.hp,Math.round(run.ents.reduce((a,e)=>a+(e.dead?0:e.hp),0))].join(',');if(sig!=B.sig){B.sig=sig;B.prog=0}else B.prog=(B.prog||0)+1;
 const stall=[R.id,run.kills,Math.round(run.ents.reduce((a,e)=>a+(e.dead?0:e.hp),0))].join(',');if(stall==B.stall)B.stallN=(B.stallN||0)+1;else{B.stall=stall;B.stallN=0}
 if(B.stallN>180){for(const e of run.ents)if(!e.dead&&!e.boss&&!e.mini){e.dead=true;e.hp=0}const mb=run.ents.find(e=>!e.dead&&(e.mini||e.boss));if(mb){mb.hp=Math.max(0,mb.hp-20);if(mb.hp<=0)mb.dead=true}B.stallN=0;if(B.prog>480){B.chase=300;for(const p of run.picks)p._botSkip=1;if(R.secretDoors)R._botNoSec=1}}
 if(B.chase>0)B.chase--;
 if(!run.ents.some(e=>!e.dead&&e.hp>0)&&R.cleared){B.clearW=(B.clearW||0)+1;if(B.clearW>90){const d=nextDoor(run);const doors=R._v7doors||R.doors,secs=R._v7secret||R.secretDoors;const nid=d&&(doors[d]??(R.secretOpen&&R.secretOpen[d]&&secs&&secs[d]));if(nid!=null){CR.goto(nid);B.clearW=0;return[0,0]}}}else B.clearW=0;
 const foes=run.ents.filter(e=>!e.dead&&!e.dormant);
 let near=null,nd=1e9;for(const e of foes){const d=Math.hypot(e.x-P.x,e.y-P.y);if(d<nd){nd=d;near=e}}
 const big=e=>e&&(e.boss||e.mini);const boss=foes.find(e=>big(e));if(boss)near=boss;
 if(near){const want=big(near)?78:56;const d=Math.hypot(near.x-P.x,near.y-P.y)||1;const ax=(near.x-P.x)/d,ay=(near.y-P.y)/d;
  const see=big(near)||los(P.x,P.y,near.x,near.y);if(!see||(B.chase>0&&!big(near))){mv=goToward(P,near.x,near.y);if(B.chase>0&&d<10)mv=[-ax,-ay]}else if(d<want)mv=[-ax,-ay];else if(d>want+30)mv=goToward(P,near.x,near.y);else mv=[-ay*(B.wig>0?1:-1),ax*(B.wig>0?1:-1)];
  if(big(near)&&near.lane&&near.v==null){const L=near.lane;const px=-Math.sin(L.a),py=Math.cos(L.a);const side=((P.x-L.x)*px+(P.y-L.y)*py)>=0?1:-1;mv=[px*side,py*side]}
  else if(near.boss&&(near.st=='aim'||near.st=='ram')){const L=near.lane||{a:Math.atan2(near.cy||0,near.cx||1)};const px=-Math.sin(L.a),py=Math.cos(L.a);const side=((P.x-near.x)*px+(P.y-near.y)*py)>=0?1:-1;mv=[px*side,py*side]}
  aimOut=near}
 else{const picks=run.picks.filter(p=>!p._botSkip&&p.t!='trap'&&(p.t!='portal'||p.back!=null)&&!(p.t=='wpn'&&(P.wpn||p.cool>0))&&(!p.price||priceOf(p)<=P.gold)&&!(p.t=='heart'&&P.hp>=P.maxhp&&!p.price));
  const trap=run.picks.find(p=>p.t=='trap');
  const sec=R._botNoSec?null:Object.keys(R.secretDoors).find(d=>!R.secretOpen[d]);
  if(picks.length){picks.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));mv=goToward(P,picks[0].x,picks[0].y)}
  else if(sec&&R.cleared){const spot=doorPX(sec);if(spot){spot[0]=spot[0]+(sec=='w'?24:sec=='e'?-24:0);spot[1]=spot[1]+(sec=='n'?24:sec=='s'?-24:0)}const d=Math.hypot(spot[0]-P.x,spot[1]-P.y);if(d>4)mv=goToward(P,spot[0],spot[1]);else{mv=[0,0];aimOut={x:doorPX(sec)[0],y:doorPX(sec)[1],wall:1}}}
  else if(trap&&(!B.skipTrap)){mv=goToward(P,trap.x,trap.y)}
  else{const d=nextDoor(run);if(d){const[x,y]=doorPX(d);const aligned=(d=='e'||d=='w')?Math.abs(P.y-y)<20:Math.abs(P.x-x)<20;if(aligned)mv=[Math.sign(x-P.x),Math.sign(y-P.y)];else mv=goToward(P,x,y)}}}
 // avoid boss slam / pop markers
 for(const e of foes){if(!e.mark)continue;for(const m of(Array.isArray(e.mark)?e.mark:[e.mark])){const dx=P.x-m.x,dy=P.y-m.y,d=Math.hypot(dx,dy)||1;if(d<m.r+10){mv=[dx/d,dy/d];break}}}
 // dodge bullets (and dodge-roll through close ones)
 for(const b of run.ebul){const dx=P.x-b.x,dy=P.y-b.y,d=Math.hypot(dx,dy);if(d<26){const vv=Math.hypot(b.vx,b.vy)||1;const px=-b.vy/vv,py=b.vx/vv;const s=(dx*px+dy*py)>=0?1:-1;mv=[mv[0]*.4+px*s,mv[1]*.4+py*s];if(d<16&&P.rollCd<=0&&!P.roll&&B.roll!==false)TOUCH.roll=1;break}}
 if(--B.wig<-90)B.wig=90;
 if(Math.hypot(P.x-B.lx,P.y-B.ly)<.2&&(mv[0]||mv[1]))B.stuck++;else B.stuck=0;B.lx=P.x;B.ly=P.y;if(B.stuck>40){mv=[Math.random()*2-1,Math.random()*2-1];if(B.stuck>80)B.stuck=0}
 const m=Math.hypot(mv[0],mv[1]);if(m>1)mv=[mv[0]/m,mv[1]/m];return mv};
window.readAim=function(){const run=GS.run;if(!B.on)return _ra();if(!run||!aimOut)return null;const P=run.P,t=aimOut;if(!t.wall&&!t.boss&&!t.mini&&!los(P.x,P.y,t.x,t.y)&&t.t!='watcher'&&t.t!='unfollow')return null;if(!t.wall&&!targetable(t))return null;
 const lead=t.vx&&!t.wall?6:0;const a=Math.atan2(t.y-P.y,t.x-P.x);return{x:Math.cos(a),y:Math.sin(a),src:'bot'}};
const _st=window.step;window.step=function(){_st();if(B.on&&GS.mode=='perk'&&GS.perk){B.perks=(B.perks||0)+1;pickPerk(B.perkIdx||0)}};
})();
