// v0.22.0 — floors joined by a physical lift, rebuilt on v0.21.5 (replaces the v0.21.7 band-stitched map).
// Every floor keeps its own grid and its own coordinates; nothing is ever shifted, remapped or parked.
// The floor exit (and the cursed / insider doors) is a lift door in a real 1-cell cab carved into a wall.
// Walk into the cab -> the door rises shut -> the cab rides (in-world floor counter on the door) ->
// while the door is shut the next floor is generated in place and you are put in the identical cab on
// the new floor, same pose -> ding, the door drops open and you walk out. No card, fade or loading screen.
// The upgrade pick is a gold altar beside the arrival lift; on shop floors TOASTY'S CART waits there too.
// Each arrival writes a checkpoint; the title shows CONTINUE.
// Special modes (errands, salvage, cybertoaster, static) keep their own exits.
(function(){
  const VER='0.24.6',SAVE='skullz_run_v0220';
  const T_CLOSE=.42,T_RIDE=1.05,T_OPEN=.42,T_SWAP=.12;
  const L={on:false,cabs:[],ride:null,arriving:null,altar:null,cards:3,sealed:false,lastSave:0,stats:null};
  window.LIFT=L;
  const N4=[[1,0],[-1,0],[0,1],[0,-1]];
  function $(id){return document.getElementById(id)}
  const cellOf=(x,y)=>(y|0)*MW+(x|0);
  const isWall=(x,y)=>x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0;
  function wallHPAt(i){try{const h=TT.wallHP;return h&&h[i]}catch(e){return 0}}
  function lockedAt(i){try{const s=TT.lockedDoors;return s&&s.indexOf&&s.indexOf(i)>=0}catch(e){return false}}
  function bandX(x){try{const B=TT.levels&&TT.levels.bands;if(!B||!B.length)return 0;for(const b of B)if(x>=b.x0&&x<=b.x1)return b.lv;return -1}catch(e){return 0}}
  function specialMode(){
    try{if(typeof isErrands==='function'&&isErrands())return true}catch(e){}
    try{if(typeof isSalvage==='function'&&isSalvage())return true}catch(e){}
    try{if(typeof isToaster==='function'&&isToaster())return true}catch(e){}
    try{if(typeof isStatic==='function'&&isStatic())return true}catch(e){}
    return !run||!(run.mode==='standard'||run.mode==='daily'||run.mode==='endless');
  }

  // ---------- art: 128px wall panels, 64px floor/ceiling, 64px altar sprite ----------
  function c128(fn){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;fn(g);const d=g.getImageData(0,0,128,128);const u=new Uint32Array(d.data.buffer.slice(0));for(let i=0;i<u.length;i++)u[i]=(u[i]|0xff000000)>>>0;return u}
  function steel(g){const gr=g.createLinearGradient(0,0,128,0);gr.addColorStop(0,'#4a505a');gr.addColorStop(.5,'#7c8490');gr.addColorStop(1,'#4a505a');g.fillStyle=gr;g.fillRect(0,0,128,128);
    for(let x=0;x<128;x+=2){g.fillStyle='rgba(255,255,255,'+(.03+((x*37)%7)/120)+')';g.fillRect(x,0,1,128)}
    g.fillStyle='#2b2f36';g.fillRect(0,0,128,3);g.fillRect(0,125,128,3);g.fillRect(0,0,3,128);g.fillRect(125,0,3,128)}
  function rivets(g){g.fillStyle='#9aa3ae';for(const[x,y]of[[8,8],[120,8],[8,120],[120,120],[64,8],[64,120]]){g.fillRect(x-1,y-1,3,3)}}
  function rail(g){g.fillStyle='#e3b303';g.fillRect(3,74,122,5);g.fillStyle='#8a6a00';g.fillRect(3,79,122,2)}
  const TEXC={};
  function wallTex(kind){if(TEXC[kind])return TEXC[kind];return TEXC[kind]=c128(g=>{steel(g);rivets(g);rail(g);
    if(kind==='plaque'){g.fillStyle='#14161a';g.fillRect(30,30,68,26);g.strokeStyle='#e3b303';g.strokeRect(30.5,30.5,67,25);g.fillStyle='#e3b303';g.font='bold 9px monospace';g.textAlign='center';g.fillText("TOASTY LIFT",64,41);g.fillStyle='#cfd6de';g.font='7px monospace';g.fillText('CAP. 1 TOASTER',64,51)}
    if(kind==='back'){g.fillStyle='#262a31';g.fillRect(22,16,84,50);g.fillStyle='#3a404a';g.fillRect(24,18,80,46);g.fillStyle='rgba(255,255,255,.08)';g.fillRect(28,20,18,42);g.fillStyle='#FFD400';g.font='bold 7px monospace';g.textAlign='center';g.fillText('BE A NICE HUMAN',64,98)}})}
  function doorTex(n,dir,lit){const key='d'+n+'_'+dir+'_'+(lit?1:0);if(TEXC[key])return TEXC[key];return TEXC[key]=c128(g=>{steel(g);
    g.fillStyle='#1b1e23';g.fillRect(63,26,2,102);
    for(const x0 of[6,66]){g.fillStyle='rgba(0,0,0,.18)';g.fillRect(x0,30,56,94);g.fillStyle='rgba(255,255,255,.06)';g.fillRect(x0+4,34,6,86)}
    g.fillStyle='#0b0c0f';g.fillRect(34,4,60,20);g.strokeStyle='#e3b303';g.strokeRect(34.5,4.5,59,19);
    g.fillStyle=lit?'#FFD400':'#7a6200';g.font='bold 14px monospace';g.textAlign='center';g.fillText((dir>0?'▲':'■')+' '+n,64,19)})}
  function outTex(){if(TEXC.out)return TEXC.out;return TEXC.out=c128(g=>{steel(g);g.fillStyle='#1b1e23';g.fillRect(63,26,2,102);g.fillStyle='#0b0c0f';g.fillRect(40,6,48,16);g.fillStyle='#e3b303';g.font='bold 10px monospace';g.textAlign='center';g.fillText('LIFT',64,18)})}
  if(typeof FLOOR_ART==='object'&&!FLOOR_ART.liftfloor)FLOOR_ART.liftfloor={fn:g=>{g.fillStyle='#2a2d33';g.fillRect(0,0,64,64);g.fillStyle='#3b4049';for(let y=0;y<64;y+=8)for(let x=(y/8&1)*4;x<64;x+=8){g.fillRect(x,y,3,1);g.fillRect(x+1,y+1,1,2)}g.fillStyle='#e3b303';g.fillRect(0,0,64,2);g.fillRect(0,62,64,2);g.fillRect(0,0,2,64);g.fillRect(62,0,2,64)}};
  if(typeof CEIL_ART==='object'&&!CEIL_ART.liftceil)CEIL_ART.liftceil={fn:g=>{g.fillStyle='#5a606a';g.fillRect(0,0,64,64);g.fillStyle='#fff4c8';g.fillRect(14,14,36,36);g.fillStyle='#d8c88a';g.fillRect(14,30,36,2);g.fillRect(30,14,2,36);g.fillStyle='#3a3f47';g.fillRect(0,0,64,2);g.fillRect(0,0,2,64)}};
  function altarSpr(used){const c=document.createElement('canvas');c.width=c.height=TS;const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.fillStyle='#6b4e00';g.fillRect(18,40,28,20);g.fillStyle='#e3b303';g.fillRect(16,38,32,4);g.fillRect(20,58,24,4);g.fillStyle='#b88a00';g.fillRect(22,44,20,12);
    g.fillStyle=used?'#5a4a20':'#FFD400';g.fillRect(24,22,16,14);g.fillStyle=used?'#3a3020':'#fff2a8';g.fillRect(27,25,10,8);
    if(!used){g.fillStyle='rgba(255,230,120,.55)';g.fillRect(29,8,6,12);g.fillRect(25,14,14,2)}
    g.fillStyle='#000';g.fillRect(29,28,2,2);g.fillRect(33,28,2,2);return toTex(c)}
  if(typeof SPR==='object'){SPR.liftAltar=altarSpr(false);SPR.liftAltarX=altarSpr(true)}
  if(typeof PROPS==='object'){
    PROPS.liftAltar={spr:'liftAltar',s:.62,solid:0,altar:1,light:[255,200,60,2.4,110]};
    if(PROPS.vendor)PROPS.liftCart=Object.assign({},PROPS.vendor,{solid:0});
  }

  // ---------- cab sites ----------
  function okSite(F,dx,dy,avoid){
    const fx=F%MW,fy=(F/MW)|0,dxx=fx+dx,dyy=fy+dy,cx=fx+2*dx,cy=fy+2*dy;
    if(cx<1||cy<1||cx>=MW-1||cy>=MH-1)return null;
    if(!isWall(dxx,dyy)||!isWall(cx,cy))return null;
    const D=dyy*MW+dxx,C=cy*MW+cx;
    // the door sits in a straight wall; the cab is a sealed pocket (3 walls + the door)
    const walls=[[dxx+dy,dyy+dx],[dxx-dy,dyy-dx],[cx+dy,cy+dx],[cx-dy,cy-dx],[cx+dx,cy+dy]];
    for(const[x,y]of walls)if(!isWall(x,y))return null;
    const cells=[D,C,...walls.slice(2).map(([x,y])=>y*MW+x)];
    for(const i of cells){if(i<0||i>=MW*MH)return null;if(avoid.has(i))return null;
      if(WSPEC.has(i)&&!(i===D&&avoid.door===D))return null;
      if(secretSet.has(i)||wallHPAt(i)||lockedAt(i)||OPENING.has(i))return null;
      if(i===exitAt&&i!==avoid.door||i===cursedAt&&i!==avoid.door||i===insiderAt&&i!==avoid.door)return null}
    if(typeof GAL!=='undefined'&&GAL&&cx>=GAL.x0-2&&cx<=GAL.x1+2&&cy>=GAL.y0-2&&cy<=GAL.y1+2)return null;
    if(bandX(fx)!==bandX(cx))return null;
    return{F,D,C,dir:[dx,dy]};
  }
  function findSite(fromCell,avoid,maxD){
    const dist=new Int16Array(MW*MH).fill(-1),q=[fromCell];dist[fromCell]=0;let best=null;
    for(let h=0;h<q.length;h++){const c=q[h];if(dist[c]>maxD)break;
      if(best&&dist[c]>best.d)break;
      for(const[dx,dy]of N4){const s=okSite(c,dx,dy,avoid);if(s){const pref=(s.D===avoid.door)?-1:0;const sc=dist[c]+pref;if(!best||sc<best.d)best=Object.assign(s,{d:sc})}}
      const x=c%MW,y=(c/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(dist[j]>=0||map[j])continue;dist[j]=dist[c]+1;q.push(j)}}
    return best;
  }
  function faceOf(door){const x=door%MW,y=(door/MW)|0;for(const[dx,dy]of N4){if(!isWall(x+dx,y+dy))return(y+dy)*MW+x+dx}return -1}
  function plainTile(cell){const x=cell%MW,y=(cell/MW)|0;for(const[dx,dy]of N4){const j=(y+dy)*MW+x+dx;const v=map[j];if(v>0&&v!==8&&v!==9&&j!==exitAt)return v}return 1}

  function makeCab(site,kind,tile,outSpec){
    const cab={kind,pocket:!!site.pocket,F:site.F,D:site.D,C:site.C,dir:site.dir,tile,op:0,outSpec,id:Math.random(),cx:site.C%MW+.5,cy:((site.C/MW)|0)+.5};
    map[cab.C]=0;if(seen)seen[cab.C]=1;
    const cx=cab.C%MW,cy=(cab.C/MW)|0,[dx,dy]=cab.dir;
    const back=(cy+dy)*MW+cx+dx,sideA=(cy+dx)*MW+cx+dy,sideB=(cy-dx)*MW+cx-dy;
    WSPEC.set(back,{Ts:[wallTex('back')],ms:1e9,ph:0,face:cab.C,lit:228,lift:1});
    WSPEC.set(sideA,{Ts:[wallTex('plaque')],ms:1e9,ph:0,face:cab.C,lit:228,lift:1});
    WSPEC.set(sideB,{Ts:[wallTex('plain')],ms:1e9,ph:0,face:cab.C,lit:228,lift:1});
    cab.walls=[back,sideA,sideB];
    cab.light={x:cab.cx,y:cab.cy,r:255,g:236,b:190,R:1.6,I:120,ph:0,lift:1};lights.push(cab.light);
    L.cabs.push(cab);return cab;
  }
  function setOutside(cab){if(cab.outSpec)WSPEC.set(cab.D,Object.assign({},cab.outSpec,{face:cab.F}));else WSPEC.set(cab.D,{Ts:[outTex()],ms:1e9,ph:0,face:cab.F,lit:200,lift:1})}
  function setInside(cab){const n=cab.showN!=null?cab.showN:(run?run.floor:1);WSPEC.set(cab.D,{Ts:[doorTex(n,cab.showDir||1,cab.lit)],ms:1e9,ph:0,face:cab.C,lit:236,lift:1})}

  // move an exit / cursed / insider door into a cab-ready wall near where the generator put it
  function relocate(kind){
    const old=kind==='exit'?exitAt:kind==='curse'?cursedAt:insiderAt;
    if(typeof old!=='number'||old<0)return null;
    const F0=faceOf(old);if(F0<0)return null;
    const avoid=new Set(L.cabs.flatMap(c=>[c.D,c.C,...c.walls]));avoid.door=old;
    const site=findSite(F0,avoid,14)||findPocket(F0,avoid,14)||findSite(F0,avoid,60)||findPocket(F0,avoid,60);if(!site)return null;
    const tile=map[old],spec=WSPEC.get(old)||null;
    if(site.D!==old){
      map[old]=plainTile(old);WSPEC.delete(old);
      map[site.D]=tile;
      const ox=old%MW+.5,oy=((old/MW)|0)+.5,nx=site.F%MW+.5,ny=((site.F/MW)|0)+.5,fx0=F0%MW+.5,fy0=((F0/MW)|0)+.5;
      for(const Lt of lights){if(Math.hypot(Lt.x-ox,Lt.y-oy)<1.3||Math.hypot(Lt.x-fx0,Lt.y-fy0)<.9){Lt.x+=nx-fx0;Lt.y+=ny-fy0}}
      if(kind==='exit')exitAt=site.D;else if(kind==='curse')cursedAt=site.D;else insiderAt=site.D;
    }
    const cab=makeCab(site,kind,tile,spec);cab.reloc=site.d|0;setOutside(cab);return cab;
  }
  // a dead-end pocket can be a cab too: C = the dead end, D = the corridor cell in front of it (a door in the corridor)
  function pocketSite(C,avoid){
    const x=C%MW,y=(C/MW)|0;if(x<1||y<1||x>=MW-1||y>=MH-1||map[C])return null;
    let open=[];for(const[dx,dy]of N4)if(!isWall(x+dx,y+dy))open.push([dx,dy]);
    if(open.length!==1)return null;const[dx,dy]=open[0];
    const Dx=x+dx,Dy=y+dy,Fx=x+2*dx,Fy=y+2*dy;if(isWall(Fx,Fy))return null;
    if(!isWall(Dx+dy,Dy+dx)||!isWall(Dx-dy,Dy-dx))return null;
    const D=Dy*MW+Dx,F=Fy*MW+Fx;
    const walls=[[x-dx,y-dy],[x+dy,y+dx],[x-dy,y-dx]].map(([a,b])=>b*MW+a);
    for(const i of [D,C,...walls]){if(avoid.has(i)||WSPEC.has(i)||secretSet.has(i)||wallHPAt(i)||lockedAt(i)||OPENING.has(i)||i===exitAt||i===cursedAt||i===insiderAt)return null}
    if(props.some(q=>!q.gone&&(cellOf(q.x,q.y)===C||cellOf(q.x,q.y)===D))||pickups.some(p=>cellOf(p.x,p.y)===C||cellOf(p.x,p.y)===D))return null;
    if(bandX(x)!==bandX(Fx))return null;
    return{F,D,C,dir:[-dx,-dy],pocket:1};
  }
  function findPocket(from,avoid,maxD){
    const dist=new Int16Array(MW*MH).fill(-1),q=[from];dist[from]=0;
    for(let h=0;h<q.length;h++){const c=q[h];if(dist[c]>maxD)break;const s=pocketSite(c,avoid);if(s)return s;
      const x=c%MW,y=(c/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(dist[j]>=0||map[j])continue;dist[j]=dist[c]+1;q.push(j)}}
    return null;
  }
  function carveArrival(){
    const start=cellOf(P.x,P.y);
    const avoid=new Set(L.cabs.flatMap(c=>[c.D,c.C,...c.walls]));avoid.door=-2;
    const site=findSite(start,avoid,6)||findPocket(start,avoid,8)||findSite(start,avoid,40);if(!site)return null;
    const tile=site.pocket?plainTile(site.C+site.dir[0]+site.dir[1]*MW):plainTile(site.D);map[site.D]=tile;
    const cab=makeCab(site,'arrive',tile,null);cab.op=0;cab.active=true;setInside(cab);return cab;
  }
  function placeNear(cab,k,minD,maxD,taken){
    const dist=new Int16Array(MW*MH).fill(-1),q=[cab.F];dist[cab.F]=0;let best=null,bs=-1;
    for(let h=0;h<q.length;h++){const c=q[h];if(dist[c]>maxD)break;const x=c%MW,y=(c/MW)|0;
      if(dist[c]>=minD&&!taken.has(c)){let open=0;for(let yy=-1;yy<=1;yy++)for(let xx=-1;xx<=1;xx++)if(!isWall(x+xx,y+yy))open++;
        const sc=open*10-dist[c];if(open>=4&&sc>bs){bs=sc;best=c}}
      for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(dist[j]>=0||map[j])continue;dist[j]=dist[c]+1;q.push(j)}}
    if(best==null)return null;taken.add(best);
    const p=addProp(k,best%MW+.5,((best/MW)|0)+.5,{});if(p.D.light){const[r,g2,b,R,I]=p.D.light;lights.push({x:p.x,y:p.y,r,g:g2,b,R,I,ph:p.ph,src:p})}
    return p;
  }

  // ---------- doors ----------
  function syncDoor(cab){
    if(!cab.active)return;
    if(cab.op>=1){map[cab.D]=0;OPENING.delete(cab.D)}
    else if(cab.op<=0){map[cab.D]=cab.tile;OPENING.delete(cab.D)}
    else{map[cab.D]=cab.tile;OPENING.set(cab.D,Math.max(.001,Math.min(.999,cab.op)))}
  }
  function inCab(cab){return P&&cellOf(P.x,P.y)===cab.C}
  function cabHere(){for(const c of L.cabs)if(inCab(c))return c;return null}
  function clampIn(cab){const x0=(cab.C%MW)+.28,y0=((cab.C/MW)|0)+.28;P.x=Math.max(x0,Math.min(x0+.44,P.x));P.y=Math.max(y0,Math.min(y0+.44,P.y))}

  function tone2(f,d,t,v,e){try{if(typeof tone==='function')tone(f,d,t,v,e)}catch(_){}}
  function sClose(){tone2(140,.18,'square',.05,70);try{noise(.12,.09,700)}catch(_){}}
  function sHum(){tone2(70,1.0,'sawtooth',.025,90)}
  function sDing(){tone2(1318,.22,'triangle',.06);setTimeout(()=>tone2(988,.3,'triangle',.05),140)}
  function sOpen(){try{noise(.1,.07,1200)}catch(_){}tone2(220,.12,'square',.03,330)}

  function openCab(cab){
    if(cab.op>0||cab.opening||cab.active){ // already open: undo the flags the door bump just set again
      if(cab.kind==='curse'&&run.nextCurse){run.nextCurse=null;run.cursed=Math.max(0,run.cursed-1)}
      if(cab.kind==='insider')run.specialNext=false;
      return}
    cab.active=true;cab.tile=map[cab.D]||cab.tile;
    if(cab.kind==='curse'){cab.curse=run.nextCurse;run.nextCurse=null;run.cursed=Math.max(0,run.cursed-1)}
    if(cab.kind==='insider'){cab.special=true;run.specialNext=false}
    cab.opening=true;sOpen();
    if(typeof msg==='function')msg(cab.kind==='curse'?'THE CURSED LIFT OPENS. STEP IN IF YOU DARE.':cab.kind==='insider'?'THE INSIDER LIFT OPENS.':'THE LIFT IS HERE. STEP IN.');
  }
  function floorSummary(){try{return 'FLOOR '+(run.special?'SECRET':run.floor)+' CLEAR · KILLS '+(stats.kills||0)+'/'+(stats.total||0)+' · SECRETS '+(stats.found||0)+'/'+(stats.secretsTotal||0)+' · SKULLZ '+P.bones}catch(e){return ''}}
  function startRide(cab){
    if(L.ride)return;
    for(const e of ents){const c=cellOf(e.x,e.y);if(c===cab.C||c===cab.D){e.x=cab.F%MW+.5;e.y=((cab.F/MW)|0)+.5}}
    projs=projs.filter(p=>Math.hypot(p.x-cab.cx,p.y-cab.cy)>1.6);
    cab.opening=false;cab.showN=run.special?'?':run.floor;cab.showDir=1;cab.lit=false;setInside(cab);
    L.ride={cab,phase:'close',t:0,swapped:false};
    try{if(typeof msg==='function')msg(floorSummary())}catch(e){}
  }
  function doSwap(){
    const R=L.ride,cab=R.cab;
    const ang=Math.atan2(cab.dir[1],cab.dir[0]);
    const rx=P.x-cab.cx,ry=P.y-cab.cy,ca=Math.cos(-ang),sa=Math.sin(-ang);
    L.arriving={lx:rx*ca-ry*sa,ly:rx*sa+ry*ca,da:P.a-ang,look:P.look||0,kind:cab.kind};
    L.cards=3+(FL&&FL.curse?1:0)+(P.extraCard?1:0)+(typeof perk==='function'&&perk('original')?1:0);P.extraCard=0;
    L.shopNext=!!(SHOP_FLOORS(run.floor)&&!run.special);
    if(cab.kind==='curse'&&cab.curse){run.nextCurse=cab.curse;run.cursed++}
    if(cab.kind==='insider'&&cab.special){run.specialNext=true}
    R.swapped=true;
    advance(); // run.floor++, meta, buildFloor (our hook re-homes you in the new floor's cab), floor banner
    const nc=L.cabs.find(c=>c.kind==='arrive');
    if(nc){R.cab=nc;nc.showN=run.special?'?':run.floor;nc.showDir=1;nc.lit=false;setInside(nc)}
    else{L.ride=null}
  }
  function tickRide(dt){
    const R=L.ride;if(!R)return;const cab=R.cab;R.t+=dt;
    if(R.phase==='close'){cab.op=Math.max(0,1-R.t/T_CLOSE);if(cab.op<=0){R.phase='travel';R.t=0;sClose();sHum()}}
    else if(R.phase==='travel'){
      if(!R.swapped&&R.t>=T_SWAP)doSwap();
      const c=L.ride&&L.ride.cab;if(!c)return;
      if(R.t>=T_RIDE){c.lit=true;setInside(c);sDing();R.phase='open';R.t=0}
    }else if(R.phase==='open'){cab.op=Math.min(1,R.t/T_OPEN);if(cab.op>=1){L.ride=null;cab.done=true;cab.leaveT=0;saveRun()}}
  }

  // ---------- altar (upgrade pick) ----------
  function openAltar(q){
    if(state!=='play'||q.used)return;
    state='up';L.altar=q;
    const n=Math.max(3,q.cards||3);const pool=upgradePool();offer=[];
    while(offer.length<n&&pool.length)offer.push(pool.splice((rnd2()*pool.length)|0,1)[0]);
    if(!offer.length){state='play';q.used=true;return}
    $('uph').innerHTML='UPGRADE ALTAR<small>PICK ONE · KEYS 1-'+offer.length+'</small>';
    $('ups').innerHTML=offer.map(cardHTML).join('');
    for(const b of $('ups').querySelectorAll('.card'))b.addEventListener('click',()=>pick(+b.dataset.i));
    $('ust').innerHTML=(q.summary||'')+'<br>HP '+Math.ceil(P.hp)+'/'+P.maxhp+' · ARMOR '+Math.ceil(P.ap)+' · SKULLZ '+P.bones+(P.syn.length?'<br>SYNERGIES: '+P.syn.map(s=>SYNERGIES.find(x=>x.id==s).n).join(', '):'');
    try{SFX.vendor()}catch(e){}
    show('up');
    try{if(document.exitPointerLock)document.exitPointerLock()}catch(e){}
  }
  if(typeof pick==='function'){
    const _pick=pick;
    pick=function(i){
      if(L.altar&&state==='up'){const q=L.altar;if(!offer[i])return;giveUp(offer[i]);try{SFX.pick()}catch(e){}
        q.used=true;q.D=Object.assign({},q.D,{spr:'liftAltarX',light:null});for(const Lt of lights)if(Lt.src===q)Lt.I=30;
        L.altar=null;state='play';show(null);lockPtr();if(typeof msg==='function')msg('UPGRADE TAKEN: '+offer[i].n);return}
      return _pick.apply(this,arguments);
    };
  }

  // ---------- build hook ----------
  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      const arriving=L.arriving;
      const r=_bf.apply(this,arguments);
      L.cabs=[];L.altar=null;L.on=false;WARM.t=0;WARM.lut=0;WARM.key=null;
      try{
        if(specialMode()||(typeof BR!=='undefined'&&BR&&BR.on)){L.ride=null;L.arriving=null;return r}
        L.on=true;
        relocate('exit');relocate('curse');relocate('insider');
        if(arriving){
          const cab=carveArrival();
          if(cab){
            const ang=Math.atan2(cab.dir[1],cab.dir[0]),ca=Math.cos(ang),sa=Math.sin(ang);
            P.x=cab.cx+arriving.lx*ca-arriving.ly*sa;P.y=cab.cy+arriving.lx*sa+arriving.ly*ca;P.a=ang+arriving.da;P.look=arriving.look;clampIn(cab);
            const taken=new Set([cab.F]);
            const al=placeNear(cab,'liftAltar',1,7,taken);if(al){al.cards=L.cards;al.summary=floorSummary.last||''}
            if(L.shopNext&&PROPS.liftCart){const v=placeNear(cab,'liftCart',2,8,taken);if(v)v.liftShop=1}
            if(TT.levels&&typeof TT.levels==='object'){try{P.lv=bandX(P.x)}catch(e){}}
          }
        }
      }catch(e){console.error('v0220 lift build',e)}
      L.arriving=null;
      return r;
    };
  }
  const _fs=floorSummary;floorSummary=function(){const s=_fs();floorSummary.last=s;return s};

  // ---------- exits route into the lift ----------
  function nearDoorCab(){let best=null,bd=1.9;for(const c of L.cabs){if(c.kind==='arrive')continue;const d=Math.hypot(P.x-(c.D%MW+.5),P.y-(((c.D/MW)|0)+.5));if(d<bd){bd=d;best=c}}return best}
  if(typeof nextFloor==='function'){
    const _nf=nextFloor;
    nextFloor=function(){
      if(L.on&&(L.ride||state!=='play'&&state!=='freed'&&state!=='victory'))return; // riding: bumps on the shut door do nothing
      if(L.on&&state==='play'){const cab=nearDoorCab();if(cab){openCab(cab);return}
        // a door that has a lift but you're not at it (e.g. bumped from range) does nothing; doors without a lift fall back
        const near=(i)=>i>=0&&Math.hypot(P.x-(i%MW+.5),P.y-(((i/MW)|0)+.5))<2.2;
        const kinds={exit:exitAt,curse:cursedAt,insider:insiderAt};let liftless=false;
        for(const k in kinds){if(near(kinds[k])&&!L.cabs.some(c=>c.kind===k))liftless=true}
        if(!liftless){if(run.nextCurse&&near(cursedAt)){run.nextCurse=null;run.cursed=Math.max(0,run.cursed-1)}return}}
      return _nf.apply(this,arguments);
    };
  }
  if(typeof toUpgrade==='function'){
    const _tu=toUpgrade;
    toUpgrade=function(){
      if(L.on&&state==='freed'&&L.cabs.some(c=>c.kind==='exit')){state='play';show(null);lockPtr();if(typeof msg==='function')msg('THE LIFT IS OPEN. FIND THE EXIT.');return}
      return _tu.apply(this,arguments);
    };
  }
  if(typeof keepGoing==='function'){
    const _kg=keepGoing;
    keepGoing=function(){
      if(L.on&&state==='victory'&&L.cabs.some(c=>c.kind==='exit')){run.mode='endless';run.won=false;run.counted=1;state='play';show(null);lockPtr();if(typeof msg==='function')msg('ENDLESS. THE LIFT KEEPS GOING UP.');return}
      return _kg.apply(this,arguments);
    };
  }

  // the freed / victory buttons were bound to the original functions at load; route them through the lift
  (function(){const fc=$('fcont');if(fc)fc.addEventListener('click',e=>{if(L.on&&state==='freed'&&L.cabs.some(c=>c.kind==='exit')){e.stopImmediatePropagation();toUpgrade()}},true);
    const vc=$('vcont');if(vc)vc.addEventListener('click',e=>{if(L.on&&state==='victory'&&L.cabs.some(c=>c.kind==='exit')){e.stopImmediatePropagation();keepGoing()}},true)})();
  // ---------- pre-warm the next floor's look while you play (keeps the in-cab swap short) ----------
  // tinted textures are memoised per source array, so the per-floor TINTC wipe (0.20.1 door anim) is cheap
  const TMEMO=new WeakMap(),_tint0=tintTex;
  tintTex=function(src,t){
    const key=t[0]+','+t[1]+','+t[2];let m=TMEMO.get(src);
    if(!m){m=new Map();TMEMO.set(src,m)}
    let d=m.get(key);if(d)return d;
    d=_tint0(src,t);m.set(key,d);if(m.size>3)m.delete(m.keys().next().value);return d};
  const WARM={t:0,i:0,j:0,key:null,lut:0};
  function warmTick(dt){
    WARM.t+=dt;if(WARM.t<1.5||typeof lookFor!=='function')return;
    let nf=run.floor+1,B=null;try{B=run.specialNext?null:bossFor(nf)}catch(e){}
    let Lk=null;try{Lk=lookFor(nf,B)}catch(e){return}
    if(!Lk)return;
    if(!WARM.lut){WARM.lut=1;try{lutFor('f',Lk.floor);if(Lk.ceil)lutFor('c',Lk.ceil)}catch(e){}}
    const t=B?null:Lk.tint;if(!t)return;const key=t.join(',');
    if(WARM.key!==key){WARM.key=key;WARM.i=0;WARM.j=0}
    const t0=performance.now();
    while(WARM.i<TEX0.length&&performance.now()-t0<2){const x=TEX0[WARM.i++];if(x)tintTex(x,t)}
    while(WARM.i>=TEX0.length&&WARM.j<ANIMS.length&&performance.now()-t0<2){for(const x of ANIMS[WARM.j].fr0)tintTex(x,t);WARM.j++}
  }
  // ---------- per-frame ----------
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){
      if(L.on&&state==='play'){try{tickRide(dt)}catch(e){console.error('v0220 ride',e);L.ride=null}}
      const r=_up.apply(this,arguments);
      if(!L.on||!P)return r;
      try{
        for(const c of L.cabs){
          if(c.opening){c.op=Math.min(1,c.op+dt/T_OPEN);if(c.op>=1)c.opening=false}
          if(c.kind==='arrive'&&c.done&&!L.ride){if(!inCab(c)&&cellOf(P.x,P.y)!==c.D){c.leaveT+=dt;if(c.leaveT>.9&&c.op>0){c.op=Math.max(0,c.op-dt/T_CLOSE);if(c.op<=0){c.done=false;c.closed=true}}}else c.leaveT=0}
          syncDoor(c);
          const want=inCab(c)?'in':'out';if(c.side!==want){c.side=want;if(want==='in')setInside(c);else setOutside(c)}
        }
        if(L.ride){clampIn(L.ride.cab)}
        else if(state==='play'){const c=cabHere();if(c&&c.kind!=='arrive'&&c.op>=1&&Math.hypot(P.x-c.cx,P.y-c.cy)<.42)startRide(c)}
        L.sealed=!!(L.ride&&L.ride.cab.op<=.02);
        if(!L.ride&&state==='play')try{warmTick(dt)}catch(e){}
        if(state==='play'&&!L.ride)for(const q of props){if(!q.D||!q.D.altar||q.used)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<.95&&!q.cool){q.cool=true;openAltar(q)}else if(d>1.6)q.cool=false}
      }catch(e){console.error('v0220 lift tick',e)}
      return r;
    };
  }
  // sealed cab: only the cab light; no rain indoors; cab floor + ceiling are the lift's own
  if(typeof activeLights==='function'){
    const _al=activeLights;
    activeLights=function(t){_al(t);if(L.on&&L.sealed){const c=L.ride.cab;AL=AL.filter(a=>Math.abs(a.x-c.cx)<.01&&Math.abs(a.y-c.cy)<.01);if(!AL.length)AL.push({x:c.cx,y:c.cy,R:1.6,R2:2.56,k:120/255,r:255,g:236,b:190})}};
  }
  if(typeof skyOverlay==='function'){
    const _so=skyOverlay;skyOverlay=function(t){if(L.on&&cabHere())return;return _so(t)};
  }
  let LF=null,LC=null;
  if(typeof castWorld==='function'){
    const _cw=castWorld;
    castWorld=function(t,rdt,dX,dY,pX,pY,flick){
      _cw(t,rdt,dX,dY,pX,pY,flick);
      if(!L.on||!L.cabs.length||!P)return;
      if(!LF){try{LF=lutFor('f','liftfloor').fr[0];LC=lutFor('c','liftceil').fr[0]}catch(e){return}}
      const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY,h2=H/2,hz=HZ||h2,yF=Math.max(0,Math.ceil(hz));
      for(const c of L.cabs){
        if(Math.hypot(c.cx-P.x,c.cy-P.y)>9)continue;
        const X0=c.C%MW,Y0=(c.C/MW)|0,X1=X0+1,Y1=Y0+1;
        const span=(v0,s,lo,hi,ab)=>{if(Math.abs(s)<1e-9){if(v0<lo||v0>=hi)ab[1]=-1;return}let a=(lo-v0)/s,b=(hi-v0)/s;if(a>b){const q=a;a=b;b=q}ab[0]=Math.max(ab[0],Math.ceil(a));ab[1]=Math.min(ab[1],Math.ceil(b))};
        const ab=[0,W];
        const row=(y,rd,LUT,lvl)=>{if(rd>12||rd<=0)return;const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W,fx0=P.x+rd*r0x,fy0=P.y+rd*r0y;ab[0]=0;ab[1]=W;span(fx0,sx,X0,X1,ab);span(fy0,sy,Y0,Y1,ab);if(ab[1]<=ab[0])return;
          const yi=y*W;let fx=fx0+ab[0]*sx,fy=fy0+ab[0]*sy;for(let x=ab[0];x<ab[1];x++,fx+=sx,fy+=sy){if(fy<Y0||fy>=Y1||fx<X0||fx>=X1)continue;buf[yi+x]=LUT[lvl+((((fy*64)|0)&63)<<6|(((fx*64)|0)&63))]}};
        const lvF=Math.min(FLV-1,(FLV*.78)|0)*4096,lvC=Math.min(FLV-1,(FLV*.86)|0)*4096;
        for(let y=yF;y<H;y++)row(y,h2/(y-hz+.5),LF,lvF);
        for(let y=0;y<Math.min(H,yF);y++)row(y,H*CEILK/(hz-y-.5),LC,lvC);
      }
    };
  }

  // ---------- checkpoint + CONTINUE ----------
  function plain(o,depth){const out={};for(const k in o){const v=o[k];if(v==null||typeof v==='function')continue;
    if(typeof v==='number'||typeof v==='string'||typeof v==='boolean')out[k]=v;
    else if(Array.isArray(v)){if(v.every(x=>x==null||typeof x!=='object'&&typeof x!=='function'))out[k]=v.slice()}
    else if(depth>0&&Object.getPrototypeOf(v)===Object.prototype){const sub=plain(v,depth-1);out[k]=sub}}return out}
  function saveRun(){
    try{if(!L.on||!run||run.mode==='daily'||state!=='play')return;
      const pp=plain(P,1);delete pp.x;delete pp.y;delete pp.a;delete pp.god;
      const rr=plain(run,1);rr.elapsed=(performance.now()-run.t0)/1000;delete rr.bossOrder;
      localStorage.setItem(SAVE,JSON.stringify({v:VER,at:Date.now(),seed:runSeed,P:pp,run:rr}));L.lastSave=Date.now()}catch(e){}
  }
  function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE)||'null');return s&&s.v&&s.run&&s.P?s:null}catch(e){return null}}
  function clearSave(){try{localStorage.removeItem(SAVE)}catch(e){}}
  function continueRun(){
    const s=loadSave();if(!s)return;
    try{ATTRACT.end()}catch(e){}try{au()}catch(e){}
    newRun(s.run.mode||'standard');
    runSeed=s.seed;run.seed=runSeed;{let s3=(runSeed%2147483646)+1;const r3=()=>(s3=s3*16807%2147483647)/2147483647;run.bossOrder=shuffle(BOSS_POOL.slice(),r3)}
    const rr=Object.assign({},s.run);const el=rr.elapsed||0;delete rr.elapsed;Object.assign(run,rr);run.t0=performance.now()-el*1000;
    Object.assign(P,s.P);try{sortOwned()}catch(e){}try{refreshSyn()}catch(e){}
    L.arriving={lx:-.05,ly:0,da:Math.PI,look:0,kind:'continue'};L.cards=0;L.shopNext=false;
    buildFloor();
    const cab=L.cabs.find(c=>c.kind==='arrive');
    for(const q of props)if(q.D&&q.D.altar)q.used=true,q.D=Object.assign({},q.D,{spr:'liftAltarX',light:null});
    state='play';show(null);floorMsg();lockPtr();
    if(cab){cab.showN=run.special?'?':run.floor;cab.lit=true;setInside(cab);L.ride={cab,phase:'open',t:0,swapped:true};sDing()}
  }
  window.continueRun=continueRun;
  if(typeof end==='function'){const _end=end;end=function(){clearSave();return _end.apply(this,arguments)}}
  if(typeof showVictory==='function'){const _sv=showVictory;showVictory=function(){clearSave();return _sv.apply(this,arguments)}}
  if(typeof start==='function'){const _st=start;start=function(m){clearSave();L.ride=null;L.arriving=null;return _st.apply(this,arguments)}}
  function contButton(){
    const host=document.querySelector('#title .modes');if(!host)return;
    {const ph=$('tcontinue0');if(ph)ph.remove()} /* v0.24.6: early-menu placeholder from shell.html */
    let b=$('tcontinue');const s=loadSave();
    if(!s){if(b)b.remove();return}
    if(!b){b=document.createElement('button');b.className='btn';b.id='tcontinue';b.addEventListener('click',e=>{e.stopPropagation();continueRun()});host.insertBefore(b,host.firstChild)}
    b.innerHTML='CONTINUE<small>FLOOR '+(s.run.special?'SECRET':s.run.floor)+' · '+String(s.run.mode||'standard').toUpperCase()+'</small>';
  }
  if(typeof titleUI==='function'){const _tu=titleUI;titleUI=function(){const r=_tu.apply(this,arguments);try{contButton()}catch(e){}return r}}
  setTimeout(()=>{try{contButton()}catch(e){}},400);

  if(typeof TT==='object'){
    TT.lift=L;TT.continueRun=continueRun;TT.liftSave=loadSave;
    TT.liftInfo=function(){return{on:L.on,ride:L.ride&&{phase:L.ride.phase,t:+L.ride.t.toFixed(2),kind:L.ride.cab.kind},cabs:L.cabs.map(c=>({kind:c.kind,D:[c.D%MW,(c.D/MW)|0],C:[c.C%MW,(c.C/MW)|0],op:+c.op.toFixed(2)})),floor:run&&run.floor,exitAt:[exitAt%MW,(exitAt/MW)|0],P:P&&[+P.x.toFixed(2),+P.y.toFixed(2),+P.a.toFixed(2)]}};
    TT.liftGo=function(kind){const c=L.cabs.find(x=>x.kind===(kind||'exit'));if(!c)return false;P.x=c.F%MW+.5;P.y=((c.F/MW)|0)+.5;P.a=Math.atan2(c.dir[1],c.dir[0]);return true};
    try{if(typeof window._v0220stamp==='function')window._v0220stamp()}catch(e){}
    TT.floorsVer=VER;
  }
})();
