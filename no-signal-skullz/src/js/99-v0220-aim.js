// v0.22.0 — vertical aim, rebuilt on v0.21.5.
// Pitch is a y-shear: the renderer moves the horizon row HZ (50-render) and every world pass projects
// against it (walls, floor/ceiling, sky, sprites, particles, decals, markers). Camera height stays H/2,
// so depth and placement never change with pitch. The HUD, gun and overlays are not sheared.
// Rules kept: CLOSE=1.15, F fires, no crosshair, v0.20.5 gun pose (no tilt), v0.20.6 touch layout,
// no camera drift: the game never moves your pitch for you on desktop. Touch has an optional
// AUTO-LEVEL (settings, on by default) that eases back to level only while you walk and aren't aiming.
(function(){
  const VER='0.24.6';
  const CLOSE=1.15;
  const LOOK_MAX=Math.atan(LOOK_CAP/LOOK_SHEAR); // pitch where the shear hits its cap (~0.48 rad)
  const LOOK_RATE=1.5;
  function stampVer(){
    if(typeof TT!=='object')return;
    try{
      Object.defineProperty(TT,'ver',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
      Object.defineProperty(TT,'liveVer',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
    }catch(e){TT.ver=VER;TT.liveVer=VER}
    TT.wepClose=CLOSE;TT.xh=false;TT.aimVer=VER;
  }
  stampVer();
  window._v0220stamp=stampVer;

  const S=()=>typeof sets==='function'?sets():{};
  function clampLook(v){return Math.max(-LOOK_MAX,Math.min(LOOK_MAX,v))}
  function applyLook(d){if(!P)return;P.look=clampLook((P.look||0)+d);P._lookT=1.1}
  window.applyLook=applyLook;
  window.shotPitch=function(){return (P&&P.look)||0};

  function entZ(e){
    if(!e)return 0;
    if(e.hoverZ!=null)return e.hoverZ+(e._gz||0);
    return (e.D&&e.D.bob?e.D.bob:0)+(e._gz||0);
  }
  window.entAimZ=entZ;
  // Hit test in screen space, using exactly the renderer's sprite rectangle (50-render):
  //   lh=H/d, bot=HZ+lh/2-z*lh, top=bot-lh*s. The aim point is the view centre (H/2), which is
  //   where the gun points. A small pad keeps short or close targets from feeling fussy.
  function pitchMiss(e,dist){
    if(!e||!P)return false;
    const d=Math.max(.2,dist||Math.hypot(e.x-P.x,e.y-P.y));
    const hz=H/2+lookShear(),lh=H/d,z=entZ(e)+(e.t==='boss'?0:0);
    const s=e.s||(e.D&&e.D.s)||.6;
    const bot=hz+lh/2-z*lh,top=bot-s*lh;
    const touch=(typeof isTouch!=='undefined'&&isTouch);
    let pad=(touch?14:8)+(S().assist?(touch?8:4):0);
    if(d<1.6)pad+=18; // point-blank: grounded and hovering both connect
    const aim=H/2;
    return aim<top-pad||aim>bot+pad;
  }
  window.pitchMiss=pitchMiss;

  function keyLook(dt){
    if(!P||state!=='play'||typeof K!=='object')return;
    let v=0;if(K.i||K.pageup)v+=1;if(K.k||K.pagedown)v-=1;
    if(!v)return;
    applyLook(v*LOOK_RATE*dt*(S().invertY?-1:1));
  }
  // Touch-only auto-level: walking with no pitch input for ~1s eases you back to level.
  function autoLevel(dt){
    if(!P||state!=='play')return;
    const touch=(typeof isTouch!=='undefined'&&isTouch);
    if(!touch||!S().level)return;
    if((P._lookT||0)>0||!P.moving||!P.look)return;
    const k=Math.min(1,dt*1.6);
    P.look+=(0-P.look)*k;if(Math.abs(P.look)<.004)P.look=0;
  }
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){
      try{if(P){P._lookT=Math.max(0,(P._lookT||0)-dt);keyLook(dt);autoLevel(dt)}}catch(e){}
      return _up.apply(this,arguments);
    };
  }
  // Mouse wheel never pitches; Home/End re-level.
  addEventListener('keydown',e=>{if(e.code==='End'&&P){P.look=0}},true);

  // ---- hover / perch enemies so looking up matters ----
  if(typeof ENEMIES==='object'){
    if(!ENEMIES.hover)ENEMIES.hover={n:'LOOSE SIGNAL',spr:'glitchling',ai:'hover',hp:36,spd:1.4,dmg:8,r:.3,s:.5,bob:0,bones:2,score:16,proj:'shard',pspd:6,cd:1.8,range:11,keep:4.2,z0:.72,gib:['#00f0ff','#ff00c8','#fff'],bark:['UP HERE','LOOSE SIGNAL','OVER YOU']};
    if(!ENEMIES.perch)ENEMIES.perch={n:'PERCHED SKULL',spr:'antenna',ai:'perch',hp:42,spd:0,dmg:10,r:.3,s:.46,bob:0,bones:3,score:18,proj:'shard',pspd:7.5,cd:2.1,range:13,keep:8,z0:.82,gib:['#00f0ff','#cbbcd9','#fff'],bark:['SIGNAL ABOVE','PERCHED','LOOK UP']};
  }
  function hoverTick(e){const D=e.D||{};const z0=e.z0!=null?e.z0:(D.z0||.72);e.z0=z0;e.hoverZ=D.ai==='perch'?z0:z0+Math.sin((e.ph||0)*.65)*.08}
  function shoot(e,dx,dy,d,dm,z){const D=e.D||{};const spd=D.pspd||6;
    projs.push({x:e.x,y:e.y,vx:dx/d*spd,vy:dy/d*spd,dmg:(D.dmg||9)*dm*(e.elite?1.3:1),T:SPR[D.proj||'shard'],z:z});
    e.cd=Math.max(.8,(D.cd||1.8)-(run?run.floor*.03:0))+Math.random();if(SFX&&SFX.toast)SFX.toast()}
  if(typeof AI==='object'){
    AI.hover=function(e,dt,d,dx,dy,sees,dm){hoverTick(e);const D=e.D||{},keep=D.keep||4.2;
      if(d>keep){const v=e.spd*dt*.9;tryMove(e,e.x+(dx/d)*v,e.y+(dy/d)*v,.25)}
      else{const a=(e.ph||0)*.45;tryMove(e,e.x+Math.cos(a)*e.spd*dt*.5,e.y+Math.sin(a)*e.spd*dt*.5,.25)}
      if(sees&&e.cd<=0&&d<(D.range||11))shoot(e,dx,dy,d,dm,Math.max(.3,e.hoverZ*.8))};
    AI.perch=function(e,dt,d,dx,dy,sees,dm){hoverTick(e);
      if(sees&&e.cd<=0&&d<(e.D&&e.D.range||13))shoot(e,dx,dy,d,dm,Math.max(.35,e.hoverZ*.8))};
  }
  // Place 1-2 hover + 1 perch per normal floor in open room cells away from the start and exit.
  function placeVertical(){
    if(typeof spawnEnemy!=='function'||!map||(run&&run.mode&&run.mode!=='standard'&&run.mode!=='daily'&&run.mode!=='endless'))return;
    const cells=[];
    for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){const i=y*MW+x;if(map[i])continue;
      let open=0;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(!map[i+dy*MW+dx])open++;
      if(open<9)continue; // room interiors only: never in a corridor, never against a wall
      if(Math.hypot(x+.5-P.x,y+.5-P.y)<7)continue;
      if(exitAt>=0&&Math.hypot(x+.5-(exitAt%MW+.5),y+.5-(((exitAt/MW)|0)+.5))<4)continue;
      cells.push([x+.5,y+.5])}
    if(cells.length<6)return;
    let s=((typeof seed==='number'?seed:1)*7+((run&&run.floor)||1)*9973)|0;
    const r=()=>{s=(Math.imul(s,1103515245)+12345)|0;return ((s>>>16)&0x7fff)/0x7fff};
    const take=()=>cells.splice((r()*cells.length)|0,1)[0];
    const nH=0; // v0.22.2: no free-floating hover enemies
    for(let i=0;i<nH;i++){const c=take();if(!c)break;const e=spawnEnemy('hover',c[0],c[1]);if(e){e.z0=ENEMIES.hover.z0;e.hoverZ=e.z0}}
    if(!boss){const c=take();if(c&&typeof addProp==='function'&&PROPS.perchPost){const q=addProp('perchPost',c[0],c[1],{});const e=spawnEnemy('perch',c[0],c[1]);if(e){e.z0=PROPS.perchPost.top-.06;e.hoverZ=e.z0;e.post=q}}}
  }
  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){const r=_bf.apply(this,arguments);try{if(P)P.look=0;placeVertical()}catch(e){console.error('v0220 aim place',e)}return r};
  }
  if(typeof TT==='object'){
    TT.setPitch=function(v){if(P)P.look=clampLook(+v||0);return P&&P.look};
    TT.aimInfo=function(){return P?{look:P.look||0,hz:H/2+lookShear(),H:H,max:LOOK_MAX,invertY:!!S().invertY}:null};
    TT.pitchMiss=pitchMiss;
  }
})();
