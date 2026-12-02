// v0.10.0 — Ancient Dungeon–inspired: breakable walls, knife combo + parry,
// traps, keys, locked doors/chests. Original implementations only.
// Identifiers avoid _fire/_kill/_dw/_upd (reserved by 83).
(function(){
const CRACK_HP=40, SECRET_HP=55, CRATE_HP=28, GLITCH_HP=48;
let wallHP=null, wallKind=null, traps=[], lockedDoors=new Set();

function mkSpr(fn){const c=draw(fn);return toTex(c)}
function cellX(i){return (i%MW)+.5}
function cellY(i){return ((i/MW)|0)+.5}
function idx(x,y){return (y|0)*MW+(x|0)}
function inb(x,y){return x>=0&&y>=0&&x<MW&&y<MH}
function walk(i){return i>=0&&i<MW*MH&&!map[i]}
function protectedCell(i){
  return i===exitAt||i===cursedAt||i===insiderAt||i<0||i>=MW*MH||
    (i%MW===0||i%MW===MW-1||(i/MW|0)===0||(i/MW|0)===MH-1);
}
function openSides(i){
  const x=i%MW,y=(i/MW)|0,o=[];
  for(const[dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
    const nx=x+dx,ny=y+dy;if(inb(nx,ny)&&walk(ny*MW+nx))o.push(ny*MW+nx);
  }return o;
}

// ----- sprites / pickups / enemy -----
SPR.key=mkSpr(g=>{
  g.fillStyle='#5a3820';g.fillRect(28,10,8,36);
  g.fillStyle='#e3b303';g.beginPath();g.arc(32,16,12,0,7);g.fill();
  g.fillStyle='#1a1008';g.beginPath();g.arc(32,16,6,0,7);g.fill();
  g.fillStyle='#FFD400';g.fillRect(28,36,8,6);g.fillRect(28,46,14,6);
  g.fillStyle='#fff8';g.fillRect(30,12,3,8);
});
SPR.plate=mkSpr(g=>{
  g.fillStyle='#2a2e32';g.fillRect(8,8,48,48);
  g.fillStyle='#c4a44a';g.strokeStyle='#FFD400';g.lineWidth=3;g.strokeRect(12,12,40,40);
  g.fillStyle='#FFD400';g.beginPath();g.arc(32,32,8,0,7);g.fill();
  g.fillStyle='#1a1008';g.fillRect(30,30,4,4);
});
SPR.dart=mkSpr(g=>{
  g.fillStyle='#8a5a38';g.fillRect(28,8,8,36);
  g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(32,6);g.lineTo(40,20);g.lineTo(24,20);g.fill();
  g.fillStyle='#5a3820';g.fillRect(26,42,12,8);
});
PICKUPS.key={s:.42,float:1,a:P=>{P.keys=(P.keys||0)+1;msg('KEY GET!  ('+P.keys+')');SFX.key&&SFX.key()}};
ENEMIES.brawler={n:'SKULL BRAWLER',spr:'skull',ai:'lunge',hp:44,spd:2.4,dmg:10,r:.34,s:.66,bob:.2,bones:2,score:16,gib:['#cbbcd9','#FFD400','#ff00c8'],bark:['EN GARDE','TOAST UP','PARRY THIS']};

SFX.parry=()=>{tone(1400,.06,'square',.07,700);tone(900,.1,'triangle',.06,400);noise(.08,.1,4000)};
SFX.crack=()=>{noise(.2,.22,900);tone(90,.12,'square',.07,40)};
SFX.key=()=>{[660,880,1180].forEach((f,i)=>setTimeout(()=>tone(f,.1,'triangle',.06),i*70))};
SFX.lock=()=>{tone(180,.12,'square',.06,90);tone(110,.16,'sawtooth',.05,50)};
SFX.laser=()=>{tone(1800,.08,'square',.04,400);noise(.06,.08,6000)};

AI.lunge=function(e,dt,d,dx,dy,sees,dm){
  if((e.stun||0)>0){e.stun-=dt;return}
  if((e.wind||0)>0){
    e.wind-=dt;e.hit=.05;
    if(e.wind<=0){e.lunge=.32;e.lvx=dx/d;e.lvy=dy/d}
    return;
  }
  if((e.lunge||0)>0){
    e.lunge-=dt;
    const v=e.spd*4.2*dt;
    tryMove(e,e.x+e.lvx*v,e.y+e.lvy*v,.28);
    if(d<.85&&e.cd<=0){
      if((P.parry||0)>0){stagger010(e);return}
      hurt(e.D.dmg*dm*(e.elite?1.3:1),'melee');e.cd=.9;e.lunge=0;
    }
    return;
  }
  if(sees&&d<3.2&&e.cd<=0){
    e.wind=.42;e.cd=1.55;pop(e.x,e.y,'!','#FFD400');tone(160,.12,'sawtooth',.05,80);
    return;
  }
  AI.chase(e,dt,d,dx,dy,sees,dm);
};

const _chase010=AI.chase;
AI.chase=function(e,dt,d,dx,dy,sees,dm){
  if((e.stun||0)>0){e.stun-=dt;return}
  if((P.parry||0)>0&&d<.95&&e.t!='boss'){stagger010(e);return}
  _chase010(e,dt,d,dx,dy,sees,dm);
};
const _brute010=AI.brute;
AI.brute=function(e,dt,d,dx,dy,sees,dm){
  if((e.stun||0)>0){e.stun-=dt;e.chg=0;return}
  if((P.parry||0)>0&&d<1.05&&e.t!='boss'){stagger010(e);e.chg=0;return}
  _brute010(e,dt,d,dx,dy,sees,dm);
};

function stagger010(e){
  if((e.stun||0)>0)return;
  e.stun=1.15;e.lunge=0;e.wind=0;e.cd=1.2;e.hit=.2;
  pop(e.x,e.y,'PARRY!','#00f0ff');SFX.parry();shake(.8);hitStop(.04);
  msg('PARRY! STAGGERED');
}

// ----- parry -----
function startParry(){
  if(state!='play'||P.freedT>0)return;
  if((P.parryCd||0)>0)return;
  P.parry=.28;P.parryCd=.72;P.parryFlash=.22;
  SFX.parry();
}
function tickParry(dt){
  P.parry=(P.parry||0)-dt;
  P.parryCd=(P.parryCd||0)-dt;
  P.parryFlash=(P.parryFlash||0)-dt;
  if(P.parry>0){
    for(const p of projs){
      if(p.reflected)continue;
      const d=Math.hypot(p.x-P.x,p.y-P.y);
      if(d<.72){
        p.vx*=-1.2;p.vy*=-1.2;p.reflected=1;
        p.x+=p.vx*.08;p.y+=p.vy*.08;
        pop(p.x,p.y,'CLANG!','#fff');SFX.parry();shake(.6);
      }
    }
  }
}

// input: RMB (not F — F is already FIRE in tests + desktop) and C
cv.addEventListener('mousedown',e=>{
  if(e.button===2){e.preventDefault();e.stopPropagation();if(state=='play')startParry()}
},true);
document.addEventListener('contextmenu',e=>{if(state=='play')e.preventDefault()},true);
addEventListener('keydown',e=>{
  if(state!='play')return;
  const k=e.key.toLowerCase();
  if(k==='c')startParry();
});
(function bindTouchParry(){
  const b=$('bParry');if(!b)return;
  const down=ev=>{ev.preventDefault();ev.stopPropagation();startParry();b.classList.add('down')};
  const up=()=>b.classList.remove('down');
  b.addEventListener('pointerdown',down);b.addEventListener('pointerup',up);
  b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);
})();

// ----- walls -----
function markWall(i,kind,hp){
  if(protectedCell(i)||!map[i])return false;
  wallHP[i]=hp;wallKind[i]=kind;return true;
}
function hurtWall(i,dmg){
  if(!wallHP||!wallHP[i]||!map[i])return false;
  wallHP[i]=Math.max(0,wallHP[i]-dmg);
  const x=cellX(i),y=cellY(i);
  const cols=wallKind[i]==='glitch'?['#00f0ff','#ff00c8','#fff']:wallKind[i]==='crate'?['#8a5020','#c8b080','#e3b303']:['#c8b080','#888','#FFD400'];
  gib(x,y,cols,fxHigh&&fxHigh()?8:4,.4,2);
  if(typeof chips==='function')chips(x,y,cols,3,1.4);
  if(wallHP[i]<=0){breakWall(i);return true}
  SFX.crack();return true;
}
function breakWall(i){
  if(!map[i])return;
  const x=cellX(i),y=cellY(i),kind=wallKind[i]||'crack';
  map[i]=0;wallHP[i]=0;if(seen)seen[i]=1;
  secretSet.delete(i);
  const cols=kind==='glitch'?['#00f0ff','#ff00c8','#fff','#FFD400']:kind==='crate'?['#8a5020','#6b3a14','#e3b303','#fff']:['#c8b080','#888','#FFD400','#fff'];
  gib(x,y,cols,fxHigh&&fxHigh()?22:12,.25,3);
  if(typeof smoke==='function')smoke(x,y,fxHigh&&fxHigh()?8:3,.35);
  SFX.crack();shake(1.4);pop(x,y,kind==='secret'?'SECRET ROOM':'CRUMBLE','#FFD400');
  if(kind==='secret'||kind==='glitch'){
    stats.secret=1;run.secrets++;
    msg(typeof SECRET_LINES!=='undefined'?SECRET_LINES[run.secrets%SECRET_LINES.length]:'A HIDDEN ROOM!');
    SFX.secret();flash('#FFD400',.12);
    if(rnd()<.7)pickups.push({t:rnd()<.4?'key':(rnd()<.5?'health':'ammo'),x,y});
    else if(typeof giveAtt==='function'&&rnd()<.35)pickups.push({t:['att_scope','att_extmag','att_butter'][(rnd()*3)|0],x:x+.2,y:y});
  }else if(kind==='crate'&&rnd()<.55){
    pickups.push({t:rnd()<.5?'ammo':'skz',v:3,x,y});
  }
}
function slashWalls(){
  const R=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));
  if(R.i>=0&&R.d<2.1)hurtWall(R.i,28);
}

function pathOk(blocked){
  // BFS from spawn; exit must stay reachable and not adjacent-visible from spawn
  const start=idx(P.x,P.y),ex=exitAt;
  if(ex<0)return true;
  const N=[1,-1,MW,-MW],seenA=new Int16Array(MW*MH);seenA.fill(-1);
  const q=[start];seenA[start]=0;let qh=0,far=0;
  while(qh<q.length){
    const i=q[qh++],d=seenA[i];if(d>far)far=d;
    for(const o of N){
      const j=i+o;if(j<0||j>=MW*MH)continue;
      if(o===1&&(i%MW)===MW-1)continue;if(o===-1&&(i%MW)===0)continue;
      if(seenA[j]>=0)continue;
      if(j===ex){seenA[j]=d+1;q.push(j);continue}
      if(!walk(j)||j===blocked)continue;
      seenA[j]=d+1;q.push(j);
    }
  }
  // v0.22.4: a crate must never plug the way to the secret gallery (the ARTcade)
  return seenA[ex]>=0&&(typeof GAL==='undefined'||!GAL||!(GAL.out>=0)||seenA[GAL.out]>=0);
}

function placeBreakables(){
  wallHP=new Uint8Array(MW*MH);wallKind=new Array(MW*MH);
  // existing secret / hollow walls are now also shootable
  for(const i of secretSet){if(map[i]&&!protectedCell(i))markWall(i,'secret',SECRET_HP)}
  if(boss)return; // keep boss arenas clean besides existing secrets
  // new secret/glitch pockets behind 1-face walls
  const faces=[];
  for(let i=0;i<MW*MH;i++){
    if(!map[i]||protectedCell(i)||wallHP[i])continue;
    const os=openSides(i);if(os.length!==1)continue;
    const j=i-(os[0]-i); // opposite cell
    if(!inb(j%MW,(j/MW)|0)||!map[j]||protectedCell(j))continue;
    const jos=openSides(j);
    if(jos.length)continue; // would open a shortcut
    faces.push([i,j]);
  }
  shuffle(faces,rnd);
  let pockets=0;
  for(const[i,j] of faces){
    if(pockets>=2)break;
    if(Math.hypot((i%MW)-P.x,((i/MW)|0)-P.y)<3)continue;
    map[j]=0;
    const kind=pockets===0?'secret':'glitch';
    if(!markWall(i,kind,kind==='glitch'?GLITCH_HP:SECRET_HP)){map[j]=1;continue}
    secretSet.add(i);
    const loot=kind==='glitch'?{t:'cells',x:cellX(j),y:cellY(j)}:{t:'health',x:cellX(j),y:cellY(j)};
    pickups.push(loot);
    if(rnd()<.4)pickups.push({t:'skz',v:5,x:cellX(j)+.15,y:cellY(j)});
    pockets++;
  }
  // crate-stack nubs: wall off a non-critical walkable cell beside a wall
  const cands=[];
  for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++){
    const i=y*MW+x;if(!walk(i))continue;
    if(Math.hypot(x+.5-P.x,y+.5-P.y)<3.2)continue;
    if(Math.hypot(x+.5-cellX(exitAt),y+.5-cellY(exitAt))<2.5)continue;
    const walls=openSides(i).length;
    if(walls>=3)continue; // too open, would plug a hallway
    // must already have at least one wall neighbor
    if(openSides(i).length>=4)continue;
    let hasW=false;for(const[dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])if(map[(y+dy)*MW+(x+dx)])hasW=true;
    if(hasW)cands.push(i);
  }
  shuffle(cands,rnd);
  let crates=0;
  for(const i of cands){
    if(crates>=3)break;
    const old=map[i];map[i]=TILE.caution||7;
    if(!pathOk(-1)){map[i]=old;continue}
    if(!markWall(i,'crate',CRATE_HP)){map[i]=old;continue}
    crates++;
  }
}

// ----- traps / keys / locks -----
function placeTrapsAndLocks(){
  traps=[];lockedDoors=new Set();
  if(boss)return;
  const floors=[];
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){
    const i=y*MW+x;if(!walk(i))continue;
    if(Math.hypot(x+.5-P.x,y+.5-P.y)<3)continue;
    floors.push(i);
  }
  shuffle(floors,rnd);
  // spike props in side spots (existing spike cycle already telegraphs)
  let spikes=0;
  for(const i of floors){
    if(spikes>=2)break;
    if(openSides(i).length!==1)continue; // alcove only, never the main path
    addProp('spike',cellX(i),cellY(i),{t0:rnd()*2,v010:1});
    spikes++;
  }
  // pressure plate + a locked side door it can also open? plate disables a laser
  // laser across an optional side pocket
  const side=[];
  for(const i of floors){if(openSides(i).length===1)side.push(i)}
  if(side.length){
    const i=side[0],os=openSides(i)[0];
    const dx=Math.sign((os%MW)-(i%MW)||0),dy=Math.sign(((os/MW)|0)-((i/MW)|0)||0);
    // fire out of the alcove wall toward the opening, short range
    const wall=i-(os-i);
    if(map[wall]){
      traps.push({kind:'laser',x:cellX(wall)+dx*.45,y:cellY(wall)+dy*.45,dx,dy,cd:1.2+rnd(),period:2.6,warn:.55,dmg:8,len:3.5,id:'L1'});
    }
  }
  // dart trap on a longer wall face
  for(const i of floors){
    const os=openSides(i);
    if(os.length!==1)continue;
    // skip if already used
    if(traps.some(t=>Math.hypot(t.x-cellX(i),t.y-cellY(i))<1.2))continue;
    const from=i-(os[0]-i);
    if(!map[from])continue;
    const dx=Math.sign((os[0]%MW)-(from%MW)||0),dy=Math.sign(((os[0]/MW)|0)-((from/MW)|0)||0);
    traps.push({kind:'dart',x:cellX(from)+dx*.45,y:cellY(from)+dy*.45,dx,dy,cd:.8+rnd()*1.2,period:2.2,warn:.4,dmg:9,id:'D1'});
    break;
  }
  // pressure plate in a roomy cell; stepping on it silences traps briefly
  for(const i of floors){
    if(openSides(i).length>=3&&Math.hypot((i%MW)+.5-P.x,((i/MW)|0)+.5-P.y)>4){
      traps.push({kind:'plate',x:cellX(i),y:cellY(i),armed:1,once:0,cd:0});
      pickups.push({t:'skz',v:1,x:cellX(i)+.2,y:cellY(i)+.2}); // breadcrumb
      break;
    }
  }
  // locked door on an optional alcove (the face of a dead-end)
  let locked=0;
  for(const i of floors){
    if(locked)break;
    if(openSides(i).length!==1)continue;
    const face=openSides(i)[0]; // the cell just outside
    // turn the alcove entrance into a locked door by walling a cell between? 
    // Better: lock the alcove cell's entrance by converting a neighbor? 
    // Use the dead-end cell itself as behind the door: wall the only opening? That traps nothing if we put loot in the alcove and the door is the opening cell...
    // Place door ON the opening cell only if that cell isn't needed for the exit path.
    if(Math.hypot((face%MW)+.5-P.x,((face/MW)|0)+.5-P.y)<3)continue;
    if(face===idx(P.x,P.y))continue;
    const old=map[face];
    map[face]=TILE[CUR&&CUR.ws&&CUR.ws.trim&&CUR.ws.trim[0]]||TILE.of_panel||TILE.art1||1;
    if(!pathOk(-1)){map[face]=old;continue}
    lockedDoors.add(face);
    locked=1;
    // loot behind
    if(rnd()<.5)addProp('chest',cellX(i),cellY(i),{locked:1,better:1,mimic:false});
    else pickups.push({t:rnd()<.4?'att_butter':'health',x:cellX(i),y:cellY(i)});
  }
  // locked chest in a dead end (in addition), keep mimics on unlocked chests
  const chests=props.filter(q=>q.D&&q.D.chest&&!q.opened);
  if(chests.length){
    const q=chests[(rnd()*chests.length)|0];
    if(!q.locked&&rnd()<.55){q.locked=true;q.better=true}
  }
  // keys: one on the floor (reachable), elites may drop more
  const keySpots=floors.filter(i=>openSides(i).length>=2&&!lockedDoors.has(i)&&pathReach(i));
  if(keySpots.length && (locked||props.some(q=>q.locked))){
    const i=keySpots[0];
    pickups.push({t:'key',x:cellX(i),y:cellY(i)});
  }else if(locked||props.some(q=>q.locked)){
    // fallback: drop at spawn-adjacent
    pickups.push({t:'key',x:P.x+Math.cos(P.a)*1.2,y:P.y+Math.sin(P.a)*1.2});
  }
  // brawlers worth parrying
  let br=0;
  const spots=floors.filter(i=>openSides(i).length>=2);
  for(const i of spots){
    if(br>=2)break;
    if(Math.hypot(cellX(i)-P.x,cellY(i)-P.y)<5)continue;
    const e=spawnEnemy('brawler',cellX(i),cellY(i),{awake:false});
    stats.total++;br++;
  }
}

function pathReach(i){
  // can the player walk to i from spawn given current map
  const start=idx(P.x,P.y),N=[1,-1,MW,-MW],seenA=new Uint8Array(MW*MH);
  const q=[start];seenA[start]=1;let qh=0;
  while(qh<q.length){
    const c=q[qh++];if(c===i)return true;
    for(const o of N){
      const j=c+o;if(j<0||j>=MW*MH||seenA[j]||!walk(j))continue;
      if(o===1&&(c%MW)===MW-1)continue;if(o===-1&&(c%MW)===0)continue;
      seenA[j]=1;q.push(j);
    }
  }
  return false;
}

function tickTraps(dt){
  for(const t of traps){
    if(t.kind==='plate'){
      const d=Math.hypot(t.x-P.x,t.y-P.y);
      t.down=d<.42;
      if(t.down&&t.armed){
        t.armed=0;t.cd=4;
        for(const u of traps)if(u.kind==='laser'||u.kind==='dart'){u.cd=Math.max(u.cd,3.2);u.silenced=3.2}
        msg('PRESSURE PLATE — TRAPS SPUTTER');SFX.key();pop(t.x,t.y,'CLICK','#FFD400');
      }
      if(!t.down&&(t.cd=(t.cd||0)-dt)<=0)t.armed=1;
      continue;
    }
    if((t.silenced||0)>0){t.silenced-=dt;continue}
    t.cd-=dt;
    const warning=t.cd>0&&t.cd<t.warn;
    if(warning&&rnd()<dt*14){
      parts.push({x:t.x+t.dx*(.3+rnd()*t.len*.6||.8),y:t.y+t.dy*(.3+rnd()*((t.len||2)*.6)),z:.4,vx:0,vy:0,vz:.2,c:hexABGR(t.kind==='laser'?'#ff3050':'#FFD400'),l:.25,sz:2,fl:1});
    }
    if(t.cd<=0){
      t.cd=t.period;
      if(t.kind==='laser'){
        // a short-lived beam hazard along the line
        SFX.laser();
        for(let s=.3;s<t.len;s+=.25){
          const x=t.x+t.dx*s,y=t.y+t.dy*s;
          if(solid(x,y))break;
          parts.push({x,y,z:.5,vx:0,vy:0,vz:0,c:hexABGR('#ff3050'),l:.18,sz:3,fl:1});
          if(Math.hypot(x-P.x,y-P.y)<.38)hurt(t.dmg,'proj');
        }
      }else if(t.kind==='dart'){
        SFX.laser();
        projs.push({x:t.x,y:t.y,vx:t.dx*9,vy:t.dy*9,dmg:t.dmg,T:SPR.dart||SPR.shard});
      }
    }
  }
}

function tryUnlockDoor(i){
  if(!lockedDoors.has(i))return false;
  if(!(P.keys>0)){msg('LOCKED DOOR — NEED A KEY');SFX.lock();return true}
  P.keys--;lockedDoors.delete(i);map[i]=0;if(seen)seen[i]=1;
  msg('DOOR UNLOCKED  ('+P.keys+' KEYS)');SFX.key();flash('#FFD400',.12);
  gib(cellX(i),cellY(i),['#e3b303','#fff','#8a5020'],12,.4,2);
  return true;
}

// ----- hooks -----
const _bf010=buildFloor;
buildFloor=function(){
  traps=[];lockedDoors=new Set();wallHP=null;wallKind=null;
  _bf010();
  if(typeof P!=='undefined'&&P)P.keys=P.keys||0;
  placeBreakables();
  placeTrapsAndLocks();
};

const _nr010=newRun;
newRun=function(mode){_nr010(mode);if(P)P.keys=0};

const _wi010=typeof wallImpact==='function'?wallImpact:function(){};
wallImpact=function(R,a){
  _wi010(R,a);
  if(R&&R.i>=0&&R.d<20){
    const w=WEAPONS[P.w];
    const dmg=w?(w.kind==='rocket'?80:w.id==='rail'?70:w.id==='shotgun'?22:18):18;
    hurtWall(R.i,dmg);
  }
};

const _blast010=blast;
blast=function(x,y,r,dmg,depth){
  _blast010(x,y,r,dmg,depth);
  if(!wallHP)return;
  const r2=r+0.35;
  for(let i=0;i<MW*MH;i++){
    if(!wallHP[i]||!map[i])continue;
    if(Math.hypot(cellX(i)-x,cellY(i)-y)<r2)hurtWall(i,dmg||50);
  }
};

const _fire010=fire;
fire=function(){
  const w=WEAPONS[P.w];
  if(w&&w.kind==='melee'){
    if((P.comboT||0)>0)P.combo=Math.min(2,(P.combo||0)+1);else P.combo=0;
    P.comboT=.5;
    const mul=[1,1.15,1.35][P.combo],reach0=w.reach,arc0=w.arc,cd0=w.cd,dmg0=w.dmg;
    w.reach=reach0+(P.combo===2?.28:P.combo===1?.08:0);
    w.arc=arc0+(P.combo===2?.14:.05);
    w.dmg=dmg0*mul;w.cd=P.combo===2?.5:cd0;
    _fire010();
    w.reach=reach0;w.arc=arc0;w.dmg=dmg0;w.cd=cd0;
    P.swing=P.combo===2?.28:.2;
    P.swingArc=P.swing;
    slashWalls();
    if(P.combo===2)pop(P.x+Math.cos(P.a),P.y+Math.sin(P.a),'COMBO 3!','#FFD400');
    return;
  }
  _fire010();
};

const _upd010=update;
update=function(dt){
  tickParry(dt);
  P.comboT=(P.comboT||0)-dt;
  if(P.comboT<=0)P.combo=0;
  P.swingArc=(P.swingArc||0)-dt;
  _upd010(dt);
  if(state==='play')tickTraps(dt);
};

const _use010=use;
use=function(){
  // locked door in front
  const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));
  if(r.d<=1.5&&r.i>=0&&tryUnlockDoor(r.i))return;
  _use010();
};

const _oc010=openChest;
openChest=function(q){
  if(q.locked&&!q.opened){
    if(!(P.keys>0)){msg('LOCKED CHEST — NEED A KEY');SFX.lock();return}
    P.keys--;q.locked=false;msg('CHEST UNLOCKED');SFX.key();
  }
  const before=pickups.length;
  _oc010(q);
  if(q.better&&q.opened&&!q.mimic){
    const x=q.x,y=q.y;
    if(!FL.noHealth)pickups.push({t:'health',x:x+.25,y:y});
    pickups.push({t:rnd()<.5?'ammo':'shells',x:x,y:y+.25});
    if(typeof giveAtt==='function')pickups.push({t:['att_scope','att_extmag','att_butter'][(rnd()*3)|0],x:x-.2,y:y-.15});
    pop(x,y,'FANCY LOOT','#e3b303');
  }
};

const _kill010=kill;
kill=function(e,o){
  const wasElite=!!(e&&e.elite);
  _kill010(e,o);
  if(wasElite&&rnd()<.55)pickups.push({t:'key',x:e.x,y:e.y});
};

// visuals
const _wc010=wallCol;
wallCol=function(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick){
  _wc010(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick);
  if(lockedDoors&&lockedDoors.has(ci)&&map[ci]){
    let wx=side?P.x+pd*rx:P.y+pd*ry;wx-=Math.floor(wx);if((!side&&rx<0)||(side&&ry>0))wx=1-wx;
    const lh=H/pd,st=HZ-lh/2+op*lh,y0=Math.max(0,st|0),y1=Math.min(H,(HZ+lh/2)|0);
    const u=(wx*64)|0;
    for(let y=y0;y<y1;y++){
      const v=(y-st)/lh;
      const edge=v<.08||v>.92||u<3||u>60||((u+((y*3)|0))%9===0);
      const lock=v>.36&&v<.66&&u>20&&u<44;
      if(edge)buf[y*W+x]=0xff20b0e3;
      else if(lock)buf[y*W+x]=((y-y0)&2)?0xff1a0a00:0xff00d4ff;
    }
    return;
  }
  if(!wallHP||!wallHP[ci]||!map[ci])return;
  const kind=wallKind[ci],hp=wallHP[ci],max=kind==='crate'?CRATE_HP:kind==='glitch'?GLITCH_HP:kind==='secret'?SECRET_HP:CRACK_HP;
  const cracked=1-hp/max;
  const lh=H/pd,st=HZ-lh/2+op*lh,y0=Math.max(0,st|0),y1=Math.min(H,(HZ+lh/2)|0);
  const col=kind==='glitch'?0xff00c8ff:kind==='crate'?0xff20508a:0xff80b0ff;
  // hash cracks down the column
  const seed=(ci*17+((side?1:0)*13))|0;
  for(let y=y0;y<y1;y++){
    const v=((y-y0)/(y1-y0+1));
    const h=(seed*1103515245+y*997)&255;
    if(h<20+cracked*80||(h&7)===0&&cracked>.15){
      const i=y*W+x,c=buf[i];
      const a=kind==='glitch'&&((t/80)|0)%2?0xffc800ff:col;
      // blend dark crack
      buf[i]=((c&0xfefefe)>>>1)|0xff000000;
      if(h<12+cracked*40)buf[i]=a;
    }
  }
};

const _dw010=drawWeapon;
drawWeapon=function(rdt){
  _dw010(rdt);
  // visible swing arc
  if((P.swingArc||0)>0||((P.swing||0)>0&&WEAPONS[P.w]&&WEAPONS[P.w].kind==='melee')){
    const u=P.swingArc>0?1-P.swingArc/(P.combo===2?.28:.2):1-P.swing/.2;
    const k=Math.sin(Math.max(0,Math.min(1,u))*Math.PI);
    ctx.save();
    ctx.globalAlpha=.35+.45*k;
    ctx.strokeStyle=P.combo===2?'#fff':'#FFD400';
    ctx.lineWidth=2+3*k;
    ctx.beginPath();
    const cx=W*.62,cy=H*.72;
    ctx.arc(cx,cy,28+20*k,Math.PI*1.05,Math.PI*1.05+1.4*k,false);
    ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.globalAlpha=.5*k;
    ctx.beginPath();ctx.arc(cx,cy,22+24*k,Math.PI*1.0,Math.PI*1.0+1.5*k,false);ctx.stroke();
    ctx.restore();
  }
  if((P.parryFlash||0)>0||(P.parry||0)>0){
    const k=Math.max(P.parryFlash||0,P.parry||0)/.28;
    ctx.save();
    ctx.globalAlpha=.25+.4*k;
    ctx.strokeStyle='#00f0ff';ctx.lineWidth=3;
    ctx.beginPath();ctx.arc(W/2,H*.55,26+8*k,-2.2,-.95);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.beginPath();ctx.arc(W/2,H*.55,22+8*k,-2.2,-.95);ctx.stroke();
    ctx.restore();
  }
};

const _ren010=render;
render=function(t,rdt){
  _ren010(t,rdt);
  // trap telegraphs + plates as world sprites already via parts; draw plate markers if in view
  if(state!=='play'||!traps.length)return;
  const dX=Math.cos(P.a),dY=Math.sin(P.a),pX=-dY*PL,pY=dX*PL,inv=1/(pX*dY-dX*pY);
  for(const tr of traps){
    if(tr.kind!=='plate')continue;
    const[tx,ty]=proj3(tr.x,tr.y,dX,dY,pX,pY,inv);
    if(ty<.35)continue;
    const sx=(W/2)*(1+tx/ty),sy=HZ+( .15)/ty*(H/2);
    if(sx<0||sx>=W)continue;
    const s=18/ty;
    ctx.globalAlpha=tr.down?.9:(.4+.3*Math.sin(t*.008));
    ctx.strokeStyle='#FFD400';ctx.lineWidth=2;
    ctx.strokeRect(sx-s/2,sy-s/2,s,s);
    ctx.globalAlpha=1;
  }
  // warning tint when a laser is about to fire and you're close
  for(const tr of traps){
    if((tr.kind!=='laser'&&tr.kind!=='dart')||tr.cd>tr.warn||(tr.silenced||0)>0)continue;
    const d=Math.hypot(tr.x-P.x,tr.y-P.y);
    if(d<6){
      ctx.globalAlpha=.08;ctx.fillStyle='#ff3050';ctx.fillRect(0,0,W,4);ctx.globalAlpha=1;
    }
  }
};

const _map010=drawMap;
drawMap=function(){
  _map010();
  const s=Math.max(3,Math.min(8,Math.floor(300/MW),Math.floor(170/MH))),ox=(W-MW*s)/2,oy=(H-MH*s)/2-6;
  if(wallHP){
    for(let i=0;i<MW*MH;i++){
      if(!wallHP[i]||!map[i]||!seen[i])continue;
      ctx.fillStyle=wallKind[i]==='glitch'?'#f0f':wallKind[i]==='crate'?'#c86':'#fa4';
      ctx.fillRect(ox+(i%MW)*s,oy+((i/MW)|0)*s,s,s);
    }
  }
  for(const i of lockedDoors){
    if(!seen[i])continue;
    ctx.fillStyle='#e3b303';ctx.fillRect(ox+(i%MW)*s,oy+((i/MW)|0)*s,s,s);
    ctx.fillStyle='#000';ctx.fillRect(ox+(i%MW)*s+1,oy+((i/MW)|0)*s+1,s-2,s-2);
  }
  for(const p of pickups){
    if(p.t!=='key'||!seen[(p.y|0)*MW+(p.x|0)])continue;
    ctx.fillStyle='#FFD400';ctx.fillRect(ox+p.x*s-1,oy+p.y*s-1,3,3);
  }
};

const _hud010=hud;
hud=function(){
  _hud010();
  if(P&&P.keys>0){
    const el=$('wn');
    // canvas overlay already; stamp key count near top
  }
};

// key count + combo on canvas after render already; add a small HUD line in render wrap? do it here via a flag
const _renHud=render;
render=function(t,rdt){
  _renHud(t,rdt);
  if(state!=='play')return;
  if((P.keys||0)>0){
    ctx.fillStyle='#FFD400';ctx.font='7px monospace';
    ctx.fillText('🔑 '+P.keys,4,H-10);
  }
  if((P.combo||0)>0&&(P.comboT||0)>0){
    ctx.fillStyle='#FFD400';ctx.font='8px monospace';ctx.textAlign='center';
    ctx.fillText('COMBO '+(P.combo+1),W/2,H-18);ctx.textAlign='left';
  }
};

TT.dungeonVer='0.10.0';
TT.startParry=startParry;TT.parry=startParry;TT.breakWall=breakWall;TT.hurtWall=hurtWall;
TT.openChest=openChest;TT.use=use;
Object.defineProperties(TT,{
  wallHP:{get(){return wallHP},configurable:true},
  wallKind:{get(){return wallKind},configurable:true},
  traps:{get(){return traps},configurable:true},
  lockedDoors:{get(){return [...lockedDoors]},configurable:true},
  keys:{get(){return P&&P.keys||0},set(v){if(P)P.keys=v},configurable:true}
});
TT.breakables=function(){const out=[];if(!wallHP)return out;for(let i=0;i<wallHP.length;i++)if(wallHP[i]>0&&map[i])out.push({i,k:wallKind[i],hp:wallHP[i],x:i%MW,y:(i/MW)|0});return out};
})();
