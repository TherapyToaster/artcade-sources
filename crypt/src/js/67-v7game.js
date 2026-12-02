
{const _bn=banner;banner=function(title,sub,col,dur,opt){const keep=!!(opt&&opt.keep)||title==='SUPER SECRET';
  if(GS.banner&&GS.banner.keep&&GS.banner.t<=GS.banner.dur&&!keep)return;
  _bn(title,sub,col,dur);if(GS.banner)GS.banner.keep=keep}}
// ---- v0.7 gameplay: camera, sized collision, bombs/keys, crumble pits, deals, crumbs, specials ----
function v7CamWant(R,P){const S=Rsz(R);let z=1;
 const phone=(typeof CW==='number'&&(CW<=900||CH<=500||CW/CH>2.05||CH/CW>2.05));
 if(S.pw>RPW+4||S.ph>RPH+4){if(S.bw>=2&&S.bh>=2)z=phone?.78:.88;else if(S.bw>=2||S.bh>=2)z=phone?.9:.96}
 const vw=RPW/z,vh=RPH/z;const maxX=Math.max(0,S.pw-vw),maxY=Math.max(0,S.ph-vh);
 return{x:clamp((P&&P.x||S.pw/2)-vw/2,0,maxX),y:clamp((P&&P.y||S.ph/2)-vh/2,0,maxY),z}}
function v7TickCam(R,P){const want=v7CamWant(R,P);if(!GS.cam)GS.cam={x:want.x,y:want.y,z:want.z};
 GS.cam.x=lerp(GS.cam.x,want.x,.14);GS.cam.y=lerp(GS.cam.y,want.y,.14);GS.cam.z=lerp(GS.cam.z,want.z,.1);return GS.cam}
function worldFromMouse(mx,my){const cam=GS.cam||{x:0,y:0,z:1};return{x:cam.x+(mx-ROOMX)/cam.z,y:cam.y+(my-ROOMY)/cam.z}}
function v7SolidAt(tx,ty,forPlayer){const run=GS.run,R=run?run.room:GS.hub&&GS.hub.room;if(!R)return true;
 const S=Rsz(R);if(tx<0||ty<0||tx>=S.rw||ty>=S.rh)return true;
 if(tx==0||ty==0||tx==S.rw-1||ty==S.rh-1){
  for(const t of doorTiles(R)){const wx=t.d=='w'?0:t.d=='e'?S.rw-1:t.x+1,wy=t.d=='n'?0:t.d=='s'?S.rh-1:t.y+1;
   if(tx==wx&&ty==wy){if(t.secret){return!(R.secretOpen&&R.secretOpen[t.d]&&R.cleared&&forPlayer)}
    return!(R.cleared&&forPlayer)}}
  if(R.hubGate&&ty==0&&forPlayer)return false;return true}
 const fx=tx-1,fy=ty-1;if(v7MissingTile(R,fx,fy))return true;
 const g=R.sgrid||R.grid7||R.grid;if(!g)return false;const w=R.grid7?S.gw:13;return!!g[fy*w+fx]}
{const _sa=solidAt;solidAt=function(tx,ty,forPlayer){const R=(GS.run&&GS.run.room)||(GS.hub&&GS.hub.room);if(!v7Sized(R))return _sa(tx,ty,forPlayer);return v7SolidAt(tx,ty,forPlayer)}}
{const _mb=moveBody;moveBody=function(o,dx,dy,forPlayer,fly){if(!fly)return _mb(o,dx,dy,forPlayer,fly);
 const R=(GS.run&&GS.run.room)||(GS.hub&&GS.hub.room);if(!v7Sized(R))return _mb(o,dx,dy,forPlayer,fly);
 const S=Rsz(R);let hitX=false,hitY=false;const chk=(x,y)=>x-o.r<TILE||x+o.r>S.pw-TILE||y-o.r<TILE||y+o.r>S.ph-TILE;
 if(dx){if(!chk(o.x+dx,o.y))o.x+=dx;else hitX=true}if(dy){if(!chk(o.x,o.y+dy))o.y+=dy;else hitY=true}return hitX||hitY}}
{const _ff=flowField;flowField=function(){const run=GS.run,R=run&&run.room;if(!v7Sized(R))return _ff();
 const S=Rsz(R),P=run.P,f=new Int16Array(S.n).fill(999);const px=clamp(Math.floor(P.x/TILE)-1,0,S.gw-1),py=clamp(Math.floor(P.y/TILE)-1,0,S.gh-1);
 const g=v7WalkGrid(R);f[py*S.gw+px]=0;const q=[[px,py]];while(q.length){const[x,y]=q.shift();for(const[dx,dy]of Object.values(DIRS)){const nx=x+dx,ny=y+dy;if(!inFloor(R,nx,ny)||v7MissingTile(R,nx,ny))continue;const i=ny*S.gw+nx;if(g[i]||f[i]<=f[y*S.gw+x]+1)continue;f[i]=f[y*S.gw+x]+1;q.push([nx,ny])}}run.flow=f;run._flowW=S.gw;run._flowH=S.gh}}
{const _fd=flowDir;flowDir=function(e){const run=GS.run,R=run&&run.room;if(!v7Sized(R)||!run.flow||run._flowW==null)return _fd(e);
 const S=Rsz(R),P=run.P,f=run.flow,tx=Math.floor(e.x/TILE)-1,ty=Math.floor(e.y/TILE)-1;
 if(tx<0||ty<0||tx>=S.gw||ty>=S.gh||f[ty*S.gw+tx]<=1||los(e.x,e.y,P.x,P.y)){const a=Math.atan2(P.y-e.y,P.x-e.x);return[Math.cos(a),Math.sin(a)]}
 const g=R.wgrid||v7WalkGrid(R);let best=null,bv=f[ty*S.gw+tx];for(const[dx,dy]of[[0,-1],[0,1],[-1,0],[1,0],[1,1],[1,-1],[-1,1],[-1,-1]]){const nx=tx+dx,ny=ty+dy;if(!inFloor(R,nx,ny)||v7MissingTile(R,nx,ny))continue;
  if(dx&&dy&&(g[ty*S.gw+nx]||g[ny*S.gw+tx]))continue;const v=f[ny*S.gw+nx];if(v<bv){bv=v;best=[dx,dy]}}
 if(!best)return[0,0];const cx2=(tx+best[0]+1)*TILE+8,cy2=(ty+best[1]+1)*TILE+8,a=Math.atan2(cy2-e.y,cx2-e.x);return[Math.cos(a),Math.sin(a)]}}
{const _pc=pitCell;pitCell=function(tx,ty){const R=GS.run&&GS.run.room;if(!R||!R.pits)return false;if(!v7Sized(R)&&!(R.pits.length>91)&&!R.bridges&&!(R.pits&&R.pits.length==91&&Array.prototype.some.call(R.pits,v=>v>1))){
  if(tx<0||ty<0||tx>12||ty>6)return false;return _pc(tx,ty)}
 const S=Rsz(R);if(tx<0||ty<0||tx>=S.gw||ty>=S.gh)return false;return!!v7PitVal(R,tx,ty)}}
{const _nf=nearestFloor;nearestFloor=function(x,y){const R=GS.run&&GS.run.room;if(!v7Sized(R))return _nf(x,y);
 const S=Rsz(R),tx=Math.floor(x/TILE),ty=Math.floor(y/TILE);let best=null,bd=1e9;
 for(let r=1;r<=16;r++)for(let i=0;i<16;i++){const a=i*TAU/16,nx=Math.round(tx+Math.cos(a)*r),ny=Math.round(ty+Math.sin(a)*r);
  if(nx<1||ny<1||nx>=S.rw-1||ny>=S.rh-1)continue;if(solidAt(nx,ny,true)||pitCell(nx-1,ny-1))continue;const d=Math.hypot(nx*TILE+8-x,ny*TILE+8-y);if(d<bd){bd=d;best=[nx*TILE+8,ny*TILE+8]}}
 return best||[clamp(x,TILE+8,S.pw-TILE-8),clamp(y,TILE+8,S.ph-TILE-8)]}}
{const _ra=roomAt;roomAt=function(gx,gy){const F=GS.run&&GS.run.F;if(!F)return _ra(gx,gy);return F.rooms.find(r=>roomHasCell(r,gx,gy))}}
{const _sh=secretHit;secretHit=function(x,y){const R=GS.run&&GS.run.room;if(!v7Sized(R))return _sh(x,y);
 const tx=Math.floor(x/TILE),ty=Math.floor(y/TILE),S=Rsz(R);
 for(const t of doorTiles(R)){if(!t.secret||R.secretOpen[t.d])continue;
  const wx=t.d=='w'?0:t.d=='e'?S.rw-1:t.x+1,wy=t.d=='n'?0:t.d=='s'?S.rh-1:t.y+1;
  if(Math.abs(tx-wx)+Math.abs(ty-wy)>1)continue;
  R.crack[t.d]=(R.crack[t.d]||0)+1;burst(x,y,R.super||(GS.run.F.rooms[t.to]&&GS.run.F.rooms[t.to].super)?'#00f0ff':'#ff2bd6',5);
  const need=(GS.run.F.rooms[t.to]&&GS.run.F.rooms[t.to].super)||R.super?4:3;
  if(R.crack[t.d]>=need){R.secretOpen[t.d]=true;const o=GS.run.F.rooms[t.to];if(o){o.secretOpen[OPP[t.d]]=true;o.seen=true}SFX.secret();shake(6);GS.glitch=12;banner(o&&o.super?'SUPER SECRET':'A WALL CRUMBLES',o&&o.super?'THE HIDDEN SLICE.':'SOMETHING IS BEHIND IT','#ff2bd6',80)}}
 }}
{const _np=newPlayer;newPlayer=function(h){const P=_np(h);P.keys=P.keys||1;P.bombs=P.bombs||1;P.crumbs=P.crumbs||0;P.crumbKnow=P.crumbKnow||{};P.toastLord=P.toastLord||0;P.vuln=P.vuln||0;return P}}
{const _gi=giveItem;giveItem=function(P,id,silent){const r=_gi(P,id,silent);v7CheckToast(P,silent);return r}}
function v7CheckToast(P,silent){if(!P||P.toastLord)return;if(TOAST_SET.every(k=>P.items[k])){P.toastLord=1;P.dmg+=.6;P.spd+=.08;P.maxhp+=1;P.hp=Math.min(P.maxhp,P.hp+1);
  if(!silent){banner('TOAST LORD','THREE TOAST ITEMS. YOU GLOW.','#ffd400',140);SFX.glitch();GS.glitch=20;GS.ca=14}}}
function useBomb(){const run=GS.run,P=run&&run.P;if(!run||!P||P.bombs<=0||GS.mode!='play')return false;
 if(P._bombCd>0)return false;P.bombs--;P._bombCd=20;const b={x:P.x,y:P.y,t:90,r:28};(run.v7bombs=run.v7bombs||[]).push(b);SFX.item?SFX.item():0;floatText(P.x,P.y-12,'BOMB','#ff8a00');return true}
function useCrumb(){const run=GS.run,P=run&&run.P;if(!run||!P||!(P.crumbs>0))return false;P.crumbs--;
 const known=SAVE.crumbKnow||(SAVE.crumbKnow={});
 let id=P._nextCrumb;if(!id){id=CRUMB_FX[Math.floor(FX()*CRUMB_FX.length)].id;P._nextCrumb=null}
 const fx=CRUMB_FX.find(c=>c.id==id)||CRUMB_FX[0];const first=!known[id];known[id]=1;try{save()}catch(e){}
 fx.fx(P);banner(first?('???  '+fx.name):fx.name,fx.d,first?'#00f0ff':'#f6d36b',90);SFX.item();return true}
function v7TickBombs(){const run=GS.run;if(!run||!run.v7bombs)return;const P=run.P;
 for(const b of run.v7bombs){b.t--;if(b.t==0){explode(b.x,b.y,b.r,P.dmg*2.6,'bomb');v7BombSecrets(b.x,b.y);v7BombRocks(b.x,b.y,b.r)}}
 run.v7bombs=run.v7bombs.filter(b=>b.t>0)}
function v7BombSecrets(x,y){const R=GS.run&&GS.run.room;if(!R)return;const S=Rsz(R);
 for(const t of doorTiles(R)){if(!t.secret||R.secretOpen[t.d])continue;
  const px=t.d=='w'?8:t.d=='e'?S.pw-8:(t.x+1)*TILE+8,py=t.d=='n'?8:t.d=='s'?S.ph-8:(t.y+1)*TILE+8;
  if(Math.hypot(x-px,y-py)<40){R.crack[t.d]=99;secretHit(px,py)}}}
function v7BombRocks(x,y,r){for(const p of liveProps()){if((p.k=='rock'||p.k=='tinted')&&!p.dead&&Math.hypot(p.px-x,p.py-y)<r+6)breakProp(p)}}
{const _bp=breakProp;breakProp=function(p){_bp(p);if(p&&(p.k=='tinted'||p.k=='rock')&&GS.run){const drop=p.k=='tinted'?(FX()<.45?'key':FX()<.7?'bomb':'heart'):(FX()<.3?'coin':null);
  if(drop=='key')GS.run.picks.push({t:'key',v:1,x:p.px,y:p.py,cool:20});
  else if(drop=='bomb')GS.run.picks.push({t:'bomb',v:1,x:p.px,y:p.py,cool:20});
  else if(drop=='heart')GS.run.picks.push({t:'heart',v:1,x:p.px,y:p.py,cool:20});
  else if(drop=='coin')GS.run.picks.push({t:'coin',v:1+FX.int(2),x:p.px,y:p.py,cool:20})}}}
{const _er=enterRoom;enterRoom=function(id,fromDir){_er(id,fromDir);const run=GS.run;if(!run)return;const R=run.room,P=run.P,S=Rsz(R);
  if(!R.bg||(v7Sized(R)&& (R.bg.width!=S.pw*HD||R.bg.height!=S.ph*HD))){R.bg=bakeRoom(R,R.theme||run.floor);GS.roomBg=R.bg}
  if(fromDir&&v7Sized(R)){const d=OPP[fromDir],t=doorTileAt(R,d,P.x);if(t){P.x=(t.x+1)*TILE+8;P.y=(t.y+1)*TILE+8;const[dx,dy]=DIRS[d];P.x-=dx*4;P.y-=dy*4}}
  {const S=Rsz(R);if(P.x<TILE+8||P.y<TILE+8||P.x>S.pw-TILE-8||P.y>S.ph-TILE-8){P.x=(R.center[0]+1)*TILE+8;P.y=(R.center[1]+1)*TILE+8}}
  const want=v7CamWant(R,P);GS.cam={x:want.x,y:want.y,z:want.z};
  if(R.kind=='curse'&&!R._taxed){R._taxed=1;if(!P.god&&P.hp>1){P.hp=Math.max(1,P.hp-2);P.inv=50;banner('CURSE ROOM','IT BITES. THE LOOT IS BETTER.','#ff2bd6',90);SFX.hurt()}}
  if(R.kind=='shrine'&&!R._hello){R._hello=1;banner('CRUMB SHRINE','PAY A HEART, TAKE A GIFT.','#ff8a00',80)}
  if(R.kind=='arcade'&&!R._hello){R._hello=1;banner('TOAST-O-MATIC','GOLD ONLY. NO REAL MONEY.','#ffd400',80)}
  if(R.kind=='challenge'&&!R.cleared){R.wave=R.wave||0;if(!R._hello){R._hello=1;banner('CHALLENGE ROOM','SURVIVE THE WAVES.','#ff2045',80);R.alarmed=1}}
  if(R.kind=='secret'&&R.super&&R.found){banner('SUPER SECRET','THE HIDDEN SLICE.','#00f0ff',80,{keep:1})}
 }}
{const _aim=readAim;readAim=function(){const a=_aim();if(!a||a.src!='mouse'||!GS.run)return a;const P=GS.run.P,w=worldFromMouse(MOUSE.x,MOUSE.y);const mx=w.x-P.x,my=w.y-P.y,m=Math.hypot(mx,my)||1;return{x:mx/m,y:my/m,src:'mouse'}}}
{const _up=updatePlayer;updatePlayer=function(){const run=GS.run;if(run&&run.P){if(run.P._bombCd>0)run.P._bombCd--;if(pressed('c')||TOUCH.bomb>0){TOUCH.bomb=0;useBomb()}if(pressed('x')||pressed('g')||TOUCH.crumb>0){TOUCH.crumb=0;useCrumb()}}
  const R0=run&&run.room;let stash=null;if(R0&&v7Sized(R0)){stash=[R0.doors,R0.secretDoors];R0._v7doors=R0.doors;R0._v7secret=R0.secretDoors;R0.doors={};R0.secretDoors={}}
  _up();if(stash&&R0){R0.doors=stash[0];R0.secretDoors=stash[1];delete R0._v7doors;delete R0._v7secret}
  if(!run||run!==GS.run)return;const R=run.room,P=run.P,S=Rsz(R);
  if(v7Sized(R)){ // door magnet + exit using real door tiles
   for(const t of doorTiles(R)){const open=(!t.secret||R.secretOpen[t.d])&&R.cleared;if(!open)continue;const[dx,dy]=DIRS[t.d];
    const dxp=(t.x+1)*TILE+8,dyp=(t.y+1)*TILE+8;
    if(dx==0&&Math.sign((P.vy||0)||0)==dy&&Math.abs(P.x-dxp)<14&&Math.abs(P.y-(dy<0?TILE:S.ph-TILE))<20)P.x=lerp(P.x,dxp,.15);
    if(dy==0&&Math.sign((P.vx||0)||0)==dx&&Math.abs(P.y-dyp)<14&&Math.abs(P.x-(dx<0?TILE:S.pw-TILE))<20)P.y=lerp(P.y,dyp,.15)}
   const out=P.y<TILE-2?'n':P.y>S.ph-TILE+2?'s':P.x<TILE-2?'w':P.x>S.pw-TILE+2?'e':null;
   if(out){const t=doorTileAt(R,out,P.x);const to=t&&t.to!=null?t.to:doorTo(R,out);if(to!=null){SFX.door();enterRoom(to,out)}}}
  v7TickCam(R,P);v7TickCrumble(R,P);v7TickBridges(R);v7TickShrine(R,P);v7TickSlot(R,P);v7TickChallenge(R)}}
function v7TickCrumble(R,P){if(!R||!R.pits||!P||P.hover)return;const S=Rsz(R),tx=Math.floor(P.x/TILE)-1,ty=Math.floor(P.y/TILE)-1;
 if(!inFloor(R,tx,ty))return;const i=ty*S.gw+tx;if(R.pits[i]==2){R._crumbleT=R._crumbleT||{};R._crumbleT[i]=(R._crumbleT[i]||0)+1;
  if(R._crumbleT[i]>28){R.pits[i]=1;burst((tx+1)*TILE+8,(ty+1)*TILE+8,'#8a8494',10);SFX.pit&&SFX.pit();if(typeof v5BuildWalk=='function')v5BuildWalk(R);runFlow(R)}}
 else if(R._crumbleT){for(const k in R._crumbleT)if(+k!==i)R._crumbleT[k]=Math.max(0,R._crumbleT[k]-2)}}
function runFlow(R){if(GS.run)GS.run.flowT=0}
function v7TickBridges(R){if(!R||!R.bridges)return;for(const b of R.bridges){b.t++;if(b.t>=b.period){b.t=0;b.on=b.on?0:1;if(typeof v5BuildWalk=='function')v5BuildWalk(R);runFlow(R)}}}
function v7TickShrine(R,P){if(!R||R.kind!='shrine'||!P||(R.shrineUses||0)<=0)return;
 if(Math.hypot(P.x-(R.center[0]+1)*TILE-8,P.y-(R.center[1]+1)*TILE-8)<14&&!R._shrineCool){
  if(P.hp<=2&&!P.god){if(!R._shrineNope){floatText(P.x,P.y-12,'TOO TOASTY','#ff2045');R._shrineNope=1}return}
  if(!P.god){P.hp=Math.max(1,P.hp-2);P.inv=40}R.shrineUses--;R._shrineCool=80;
  const id=FX.pick(BASE_POOL.filter(k=>!P.items[k]).concat(['crust','butter']));
  GS.run.picks.push({t:'item',id,x:P.x+16,y:P.y,ped:1,cool:20});banner('THE SHRINE ACCEPTS','A HEART FOR A GIFT.','#ff8a00',80);SFX.item()}
 if(R._shrineCool>0)R._shrineCool--;if(R._shrineCool==0)R._shrineNope=0}
function v7TickSlot(R,P){if(!R||R.kind!='arcade'||!P)return;const slot=(GS.run.picks||[]).find(p=>p.t=='slot'&&!p.dead);if(!slot)return;
 if(Math.hypot(P.x-slot.x,P.y-slot.y)<12&&!slot.cool){if(P.gold<5){if(!slot.near){floatText(slot.x,slot.y-16,'5 GOLD','#ff2045');slot.near=true}return}
  P.gold-=5;slot.cool=50;const r=FX();if(r<.28){const id=FX.pick(['crust','butter','rock','blankey']);GS.run.picks.push({t:'item',id,x:slot.x+18,y:slot.y,cool:20});banner('TOAST-O-MATIC','A PRIZE!','#ffd400',70)}
  else if(r<.5){P.gold+=10;floatText(slot.x,slot.y-12,'JACKPOT +10','#ffd400')}
  else if(r<.7){P.bombs=(P.bombs||0)+1;P.keys=(P.keys||0)+1;floatText(slot.x,slot.y-12,'KEYS & BOMBS','#48e070')}
  else if(r<.85){floatText(slot.x,slot.y-12,'STALE','#8a8494')}
  else{if(!P.god&&P.hp>1){P.hp--;P.inv=40;floatText(slot.x,slot.y-12,'BURNT!','#ff2045');SFX.hurt()}}
  SFX.coin&&SFX.coin()}if(slot.cool>0)slot.cool--;if(Math.hypot(P.x-slot.x,P.y-slot.y)>16)slot.near=false}
function v7TickChallenge(R){const run=GS.run;if(!R||R.kind!='challenge'||R.cleared||!run)return;
 if(!R.wave){R.wave=1;v7SpawnWave(R,1)}
 if(!run.ents.some(e=>!e.dead)&&R.wave>0&&R.wave< (R.waves||3)&&!R._waveCool){R._waveCool=50}
 if(R._waveCool>0){R._waveCool--;if(R._waveCool==0){R.wave++;v7SpawnWave(R,R.wave)}}
 if(R.wave>=(R.waves||3)&&!run.ents.some(e=>!e.dead)&&!R._rew){R._rew=1;const id=FX.pick(BASE_POOL);run.picks.push({t:'item',id,x:(R.center[0]+1)*TILE+8,y:(R.center[1]+1)*TILE+8,ped:1});run.picks.push({t:'chest',lock:0,x:(R.center[0]+1)*TILE+24,y:(R.center[1]+1)*TILE+8})}}
function v7SpawnWave(R,n){const pack=['glitchling','nugget','slop','watcher','ragetoaster','burntend','staticskull'];const c=2+n;const S=Rsz(R);
 for(let i=0;i<c;i++){const x=2+(((i*5+3)%Math.max(2,S.gw-4))),y=2+(((i*3+1)%Math.max(2,S.gh-4)));
  if(v7MissingTile(R,x,y)||v7PitVal(R,x,y))continue;spawnEnemy(pack[i%pack.length],(x+1)*TILE+8,(y+1)*TILE+8,n>=3&&i==0)}}
{const _upk=updatePicks;updatePicks=function(){const run=GS.run,P=run&&run.P;if(P&&run){for(const p of run.picks){if(p.dead||p.cool>0)continue;const d=Math.hypot(P.x-p.x,P.y-p.y);if(d>(p.ped?10:8))continue;
  if(p.t=='key'){P.keys=(P.keys||0)+(p.v||1);SFX.coin();p.dead=true;floatText(p.x,p.y-8,'+KEY','#ffd400')}
  else if(p.t=='bomb'&&p.t){P.bombs=(P.bombs||0)+(p.v||1);SFX.coin();p.dead=true;floatText(p.x,p.y-8,'+BOMB','#ff8a00')}
  else if(p.t=='crumb'){P.crumbs=(P.crumbs||0)+1;SFX.item();p.dead=true;floatText(p.x,p.y-8,'+CRUMB','#f6d36b')}
  else if(p.t=='chest'){if(p.lock){if((P.keys||0)<=0){if(!p.near){floatText(p.x,p.y-16,'LOCKED','#ffd400');p.near=true}continue}P.keys--;p.lock=0;SFX.door()}
    p.dead=true;burst(p.x,p.y,'#ffd400',16,2);const roll=FX();if(roll<.35)run.picks.push({t:'item',id:FX.pick(BASE_POOL),x:p.x,y:p.y-8,ped:1,cool:10});
    else if(roll<.6)run.picks.push({t:'bomb',v:2,x:p.x-8,y:p.y,cool:10}, {t:'key',v:1,x:p.x+8,y:p.y,cool:10});
    else{run.picks.push({t:'heart',v:2,x:p.x,y:p.y,cool:10});run.picks.push({t:'coin',v:5,x:p.x+10,y:p.y,cool:10})}}
  else if(p.t=='deal'){v7TakeDeal(P,p);p.dead=true}
  else if(p.t=='slot'){/* handled in tick */}}}
 _upk()}}
function v7TakeDeal(P,p){const run=GS.run;const list=p.side=='burnt'?BURNT_DEALS:GOLDEN_DEALS;const d=list.find(x=>x.id==p.id)||list[0];
 d.fx(P);banner((p.side=='burnt'?'BURNT: ':'GOLDEN: ')+d.name,d.d,p.side=='burnt'?'#ff8a00':'#ffd400',120);SFX.item();GS.ca=10;
 if(run)for(const q of run.picks)if(q.t=='deal'&&q!==p)q.dead=true;if(run&&run.room)run.room.dealTaken=p.side}
{const _rc=roomClear;roomClear=function(){_rc();const run=GS.run,R=run&&run.room;if(!R||R.kind!='boss'||R.secretBoss||R.dealPlaced)return;
  R.dealPlaced=1;const S=Rsz(R),cx=(R.center[0]+1)*TILE+8,cy=(R.center[1]+1)*TILE+8;
  const b=BURNT_DEALS[(R.seed||1)%BURNT_DEALS.length],g=GOLDEN_DEALS[((R.seed||1)*7)%GOLDEN_DEALS.length];
  run.picks.push({t:'deal',side:'burnt',id:b.id,x:cx-28,y:cy,ped:1,cool:20},{t:'deal',side:'golden',id:g.id,x:cx+28,y:cy,ped:1,cool:20});
  banner('BURNT  OR  GOLDEN','PICK ONE DEAL. THE OTHER WALKS.','#ffd400',110)}}
{const _lf=loadFloor;loadFloor=function(n){_lf(n);const run=GS.run;if(!run)return;if(run.P&&run.P.v7zip&&n>1){run.P.spd=Math.max(.8,run.P.spd-.2);run.P.v7zip=0}
  const RR=RNG(hash(run.seed+':curse:'+n));if(n>1&&RR()<.28){const k=RR.pick(Object.keys(V7_CURSES));run.curse=k;const C=V7_CURSES[k];banner(C.name,C.d,'#ff2bd6',130);GS.glitch=16}
  if(run.P){run.P.keys=run.P.keys||0;run.P.bombs=Math.max(run.P.bombs||0,n==1?1:run.P.bombs||0)}}}
{const _hp=hurtPlayer;hurtPlayer=function(n,src){const P=GS.run&&GS.run.P;if(P&&P.vuln)n=(n||1)+P.vuln;return _hp(n,src)}}
{const _ur=updateRun;updateRun=function(){_ur();if(GS.run&&GS.mode=='play')v7TickBombs()}}
{const _vb=v5BuildWalk;if(typeof v5BuildWalk=='function')v5BuildWalk=function(R){if(!v7Sized(R))return _vb(R);R.wgrid=v7WalkGrid(R)}}
if(typeof PROPS!=='undefined'){PROPS.rock={hp:8,name:'ROCK'};PROPS.tinted={hp:8,name:'TINTED ROCK'}}
