
// ================= COIN PUSHERS (shared Rapier code, per-wing variants) =================
await RAPIER.init();
const STEP=1/120,MAXB=150,COIN_R=.5,COIN_HH=.08,FLOOR_FRONT=4,FIELD_HALF=5,PUSH_C=-4.7,PUSH_A=1.3,PUSH_T=3.4,SCRAPER_Z=-4.6,DROP_Z=-3.0,PS=.09;
const KINDS=['coin','skull','letter','wild','burnt','truck','golden','card'];
const PROK={};// v0.6: extra prize-item kinds registered by the complex pushers
const BIG={skull:[.72,.11],letter:[.64,.1],wild:[.74,.12],burnt:[.7,.11],golden:[.7,.11]};
function pusherZ(t){return PUSH_C+PUSH_A*Math.sin(t*TAU/PUSH_T)}
// ---- procedural embossed coin faces (albedo + normal from a blurred height map)
function coinFace(style){const N=256;
 const H=canvasOf(N,N,(x)=>{x.fillStyle='#000';x.fillRect(0,0,N,N);x.fillStyle='#606060';x.beginPath();x.arc(128,128,124,0,TAU);x.fill();x.fillStyle='#ffffff';x.beginPath();x.arc(128,128,124,0,TAU);x.arc(128,128,106,0,TAU,true);x.fill();
  x.fillStyle='#d0d0d0';
  if(style==='gold'||style==='brass'){pix(x,style==='gold'?TOASTSKULL.map(r=>r.replace(/[tT]/g,'w').replace(/[ky]/g,'.')):SKULL.map(r=>r.replace(/[kc]/g,'.')),56,56,12,{w:'#e0e0e0'});for(let i=0;i<24;i++){const a=i/24*TAU;x.beginPath();x.arc(128+Math.cos(a)*115,128+Math.sin(a)*115,4,0,TAU);x.fill()}}
  if(style==='brass'){x.fillStyle='#000';x.font='bold 64px Georgia';x.textAlign='center';x.textBaseline='middle';x.fillText('B',128,134)}
  if(style==='chrome'){pix(x,TOAST.map(r=>r.replace(/[tT]/g,'w')),56,62,11.5,{w:'#d0d0d0'});x.fillStyle='#202020';for(let i=0;i<5;i++)x.fillRect(84,92+i*16,88,6)}
  if(style==='steel'){for(let i=0;i<36;i++){const a=i/36*TAU;x.save();x.translate(128+Math.cos(a)*115,128+Math.sin(a)*115);x.rotate(a);x.fillStyle='#000';x.fillRect(-4,-8,8,16);x.restore()}x.fillStyle='#e0e0e0';x.beginPath();x.arc(128,128,46,0,TAU);x.fill();x.fillStyle='#202020';for(let i=0;i<6;i++){const a=i/6*TAU;x.beginPath();x.arc(128+Math.cos(a)*26,128+Math.sin(a)*26,7,0,TAU);x.fill()}x.font='bold 30px Impact';x.textAlign='center';x.fillStyle='#d0d0d0';x.fillText('MONDAY',128,70);x.fillText('MOTORS',128,206)}
  if(style==='card'){x.fillStyle='#000';x.beginPath();x.arc(128,128,124,0,TAU);x.fill();x.strokeStyle='#d0d0d0';x.lineWidth=10;for(let i=0;i<3;i++){x.beginPath();x.arc(128,128,100-i*26,0,TAU);x.stroke()}pix(x,SKULL.map(r=>r.replace(/[kc]/g,'.')),80,80,8,{w:'#ffffff'})}
  x.filter='blur(3px)';x.drawImage(x.canvas,0,0);x.filter='none'});
 const C={gold:['#fff0a0','#ffc832','#9a6a10'],brass:['#ffe0a0','#d6a64a','#6a4a10'],chrome:['#ffffff','#c8d0d8','#5a6068'],steel:['#e8eef4','#9aa4ae','#3a4048'],card:['#f6d36b','#c88a3a','#6a4a1a']}[style];
 const map=ctex(N,N,(x)=>{const g=x.createRadialGradient(100,90,10,128,128,128);g.addColorStop(0,C[0]);g.addColorStop(.7,C[1]);g.addColorStop(1,C[2]);x.fillStyle=g;x.fillRect(0,0,N,N);x.globalAlpha=.35;x.globalCompositeOperation='multiply';x.drawImage(H,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;
  if(style==='card'){x.strokeStyle='#2a1a08';x.lineWidth=4;wobCircle(x,128,128,110,{lw:5,col:'#2a1a08'});x.fillStyle='rgba(40,25,10,.35)';for(let i=0;i<N;i+=10)x.fillRect(i,0,3,N)}});
 return{map,normalMap:normalFromHeight(H,style==='card'?2:5)}}
function coinMats(style,{metal=1,rough=.28,sideCol=null}={}){const f=coinFace(style);const capM=new THREE.MeshPhysicalMaterial({map:f.map,normalMap:f.normalMap,normalScale:new THREE.Vector2(.9,.9),metalness:metal,roughness:rough,clearcoat:metal>.5?.3:0});
 const side=new THREE.MeshStandardMaterial({color:sideCol??(style==='gold'?0xd9a520:style==='brass'?0xb8862a:style==='card'?0x8a5a2a:0xb8c0c8),metalness:metal,roughness:rough+.1,normalMap:normalFromHeight(canvasOf(64,8,(x)=>{for(let i=0;i<64;i+=4){x.fillStyle='#fff';x.fillRect(i,0,2,8);x.fillStyle='#000';x.fillRect(i+2,0,2,8)}}),3,[8,1])});
 return[side,capM,capM]}
function specialTex(fn){return ctex(128,128,(x)=>{fn(x)},{})}
function bigMats(capTex,sideCol,emis=0){const cap=new THREE.MeshStandardMaterial({map:capTex,emissive:0xffffff,emissiveMap:capTex,emissiveIntensity:emis,metalness:.5,roughness:.3});return[new THREE.MeshStandardMaterial({color:sideCol,metalness:.8,roughness:.3,emissive:sideCol,emissiveIntensity:.35}),cap,cap]}
const LETTERS='SIGNAL';
const letterMats=[...LETTERS].map(L=>bigMats(specialTex((x)=>{x.fillStyle='#0a1418';x.fillRect(0,0,128,128);x.strokeStyle='#00f0ff';x.lineWidth=8;x.beginPath();x.arc(64,64,58,0,TAU);x.stroke();x.font='bold 84px Impact';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#ff0040';x.fillText(L,67,68);x.fillStyle='#FFD400';x.fillText(L,64,66)}),0x00f0ff,1.2));
const skullMats=bigMats(specialTex((x)=>{x.fillStyle='#120a00';x.fillRect(0,0,128,128);x.strokeStyle='#ffd400';x.lineWidth=8;x.beginPath();x.arc(64,64,58,0,TAU);x.stroke();x.imageSmoothingEnabled=false;pix(x,SKULL.map(r=>r.replace(/w/g,'y').replace(/c/g,'m')),16,16,8)}),0xff2bd6,1.1);
const wildMats=bigMats(specialTex((x)=>{x.fillStyle='#c9a26a';x.fillRect(0,0,128,128);wobCircle(x,64,64,56,{lw:7});x.fillStyle='#f4f1e8';x.beginPath();x.ellipse(64,60,34,32,0,0,TAU);x.fill();wobCircle(x,64,60,33,{lw:5});x.fillStyle='#111';x.fillRect(46,52,12,12);x.fillRect(70,52,12,12);x.fillRect(58,70,12,6);x.font='bold 22px "Comic Sans MS",cursive';x.textAlign='center';x.fillStyle='#ff2bd6';x.fillText('WILD',64,112)}),0xd9a25a,.6);
const burntMats=bigMats(specialTex((x)=>{x.fillStyle='#1a0a04';x.fillRect(0,0,128,128);x.fillStyle='#3a1a08';x.fillRect(24,26,80,76);x.fillStyle='#ff5a00';for(let i=0;i<14;i++)x.fillRect(rand(28,98),rand(30,96),rand(3,8),2);x.strokeStyle='#ff5a00';x.lineWidth=6;x.beginPath();x.arc(64,64,58,0,TAU);x.stroke();x.font='bold 22px Impact';x.textAlign='center';x.fillStyle='#ffd400';x.fillText('BURNT',64,72)}),0xff5a00,1.3);
const goldenMats=bigMats(specialTex((x)=>{const g=x.createRadialGradient(54,50,4,64,64,64);g.addColorStop(0,'#fff6c0');g.addColorStop(1,'#d09000');x.fillStyle=g;x.fillRect(0,0,128,128);x.fillStyle='#e3a24a';x.fillRect(30,30,68,68);x.strokeStyle='#8a5a12';x.lineWidth=5;x.strokeRect(30,30,68,68);x.font='bold 18px Impact';x.textAlign='center';x.fillStyle='#5a3000';x.fillText('GOLDEN',64,70)}),0xffd400,1);
const CARD_BACK={};function cardBackMat(w){if(CARD_BACK[w.id])return CARD_BACK[w.id];const t=ctex(128,96,(x)=>{x.fillStyle='#0b0a0f';x.fillRect(0,0,128,96);x.strokeStyle=w.col;x.lineWidth=6;x.strokeRect(5,5,118,86);x.fillStyle=w.glow;x.fillRect(14,14,100,68);x.imageSmoothingEnabled=false;pix(x,SKULL,40,24,4);x.font='bold 14px Impact';x.textAlign='center';x.fillStyle='#fff';x.fillText('COLLECT ME',64,90)});
 const m=new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.6,roughness:.4});const e=new THREE.MeshStandardMaterial({color:0xf2ecd6});return CARD_BACK[w.id]=[e,e,m,m,e,e]}
const cardGeo=new THREE.BoxGeometry(1.1,.06,.8);

class Pusher{
 constructor(c){Object.assign(this,c);this.w=WING[c.wing];this.coins=[];this.aimX=0;this.lastDrop=0;this.t=0;this.acc=0;this.settling=0;this.nudgeAt=-1e9;this.lastPay='';this.payFlash=0;this.queue=[];this.combo=0;this.lastSpread=-1;this.lastWinT=0;this.dirtyTable=false;this.dispDirty=true;
  this.pos=c.pos||new THREE.Vector3(0,1.0,-12.4);this.zone=c.zone||c.wing;this.wing=this.zone;
  // v0.6: every pusher sits in its own frame (position + facing) inside its zone group
  const fr=new THREE.Object3D();fr.position.set(this.pos.x,0,this.pos.z);fr.rotation.y=c.ry||0;(c.parentG||this.w.g).add(fr);fr.updateMatrixWorld(true);this.frame=fr;
  this.L=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(fr.matrixWorld);
  PUSHERS.push(this);MACHINES[this.id]=this;this.kind='pusher';this.buildPhysics();this.buildVisuals();
  this.worldPos=this.L(0,this.pos.y,0);
  this.target={p:this.L(0,1.25,.5),r:2.6,label:`E · Play ${this.name} (1 Token / ${this.unit||'coin'})`};
  this.view={pos:this.L(0,2.2,1.32),look:this.L(0,1.24,-.6)};
  this.help=`MOUSE / A-D aim · CLICK / SPACE drop (1 Token) · T nudge · E / Q step back`;
  {const a=this.L(-.62,0,-1.0),b=this.L(.62,0,.7);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}}
 pz(t){return this.pc==null?pusherZ(t):this.pc+this.pa*Math.sin(t*TAU/this.pt+(this.pph||0))}
 buildPhysics(){const w=new RAPIER.World({x:0,y:-30,z:0});w.timestep=STEP;try{w.integrationParameters.numSolverIterations=6}catch(e){}this.world=w;
  const fixed=w.createRigidBody(RAPIER.RigidBodyDesc.fixed());const col=(d,f=.4,r=.05)=>w.createCollider(d.setFriction(f).setRestitution(r),fixed);
  col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,.5,7).setTranslation(0,-.5,-3),.22);
  col(RAPIER.ColliderDesc.cuboid(.25,4,6.5).setTranslation(-(FIELD_HALF+.25),4,-3.5),.2);col(RAPIER.ColliderDesc.cuboid(.25,4,6.5).setTranslation(FIELD_HALF+.25,4,-3.5),.2);
  col(RAPIER.ColliderDesc.cuboid(FIELD_HALF+.5,4,.25).setTranslation(0,4,-10.25),.2);
  if(!this.noScraperPhys)col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,2.4,.2).setTranslation(0,1.62+2.4,SCRAPER_Z),.12);this.fixed=fixed;this.col=col;
  col(RAPIER.ColliderDesc.cuboid(FIELD_HALF+.5,.25,7).setTranslation(0,8.25,-3),.2);
  const pb=w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0,.76,pusherZ(0)).setCanSleep(false));w.createCollider(RAPIER.ColliderDesc.cuboid(FIELD_HALF-.04,.75,4).setFriction(.55).setRestitution(0),pb);this.pusher=pb;if(this.extraPhysics)this.extraPhysics(w,fixed,col)}
 addBody(kind,x,y,z,q=null,meta=0){if(this.coins.length>=(this.maxB||MAXB))return null;
  if(!q){_qq.setFromEuler(_e.set(rand(-.25,.25),rand(0,TAU),rand(-.25,.25)));q={x:_qq.x,y:_qq.y,z:_qq.z,w:_qq.w}}
  const b=this.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x,y,z).setRotation(q).setCcdEnabled(true).setLinearDamping(.15).setAngularDamping(.6));
  let d,dens=1;
  if(kind==='coin')d=this.slab?RAPIER.ColliderDesc.roundCuboid(.48,.06,.34,.02):RAPIER.ColliderDesc.roundCylinder(COIN_HH-.02,COIN_R-.02,.02);
  else if(kind==='truck'){d=RAPIER.ColliderDesc.cuboid(.85,.3,.42);dens=.7}
  else if(kind==='card'){d=RAPIER.ColliderDesc.cuboid(.55,.03,.4);dens=.9}
  else if(PROK[kind]){d=PROK[kind].desc();dens=PROK[kind].dens||1}
  else{const [r,hh]=BIG[kind];d=RAPIER.ColliderDesc.roundCylinder(hh-.02,r-.02,.02);dens=1.4}
  this.world.createCollider(d.setFriction(.26).setRestitution(.08).setDensity(dens),b);
  const c={b,kind,meta,pv:new THREE.Vector3(),lastClink:0,stuck:0,age:0};this.coins.push(c);
  if(kind!=='coin'){c.mesh=this.makeMesh(kind,meta);c.mesh.castShadow=true;this.group.add(c.mesh)}
  this.dirtyTable=true;return c}
 makeMesh(kind,meta){if(PROK[kind])return PROK[kind].mesh(meta,this);if(kind==='card')return new THREE.Mesh(cardGeo,cardBackMat(this.w));if(kind==='truck'){const t=makeTruck(1.8,{driver:true});const g=new THREE.Group();t.position.y=-.32;g.add(t);return g}
  const [r,hh]=BIG[kind];const geo=new THREE.CylinderGeometry(r,r,hh*2,32);return new THREE.Mesh(geo,kind==='skull'?skullMats:kind==='letter'?letterMats[meta]:kind==='wild'?wildMats:kind==='burnt'?burntMats:goldenMats)}
 removeBody(c){this.world.removeRigidBody(c.b);if(c.mesh)this.group.remove(c.mesh);const i=this.coins.indexOf(c);if(i>=0)this.coins.splice(i,1);this.dirtyTable=true}
 serialize(){return this.coins.map(c=>{const t=c.b.translation(),r=c.b.rotation();return[KINDS.indexOf(c.kind),+t.x.toFixed(3),+t.y.toFixed(3),+t.z.toFixed(3),+r.x.toFixed(4),+r.y.toFixed(4),+r.z.toFixed(4),+r.w.toFixed(4),c.meta|0]})}
 seed(){const saved=Array.isArray(S.tables[this.id])?S.tables[this.id]:null;
  if(saved&&saved.length>10){saved.slice(0,(this.maxB||MAXB)).forEach(a=>{if(!Array.isArray(a)||!a.slice(0,8).every(Number.isFinite))return;const kind=KINDS[a[0]]||'coin';const q=new THREE.Quaternion(a[4],a[5],a[6],a[7]).normalize();this.addBody(kind,a[1],a[2]+.01,a[3],{x:q.x,y:q.y,z:q.z,w:q.w},a[8]|0)});this.settling=60;this.prime=0;return}
  for(let layer=0;layer<(this.seedLayers||3);layer++)for(let x=-4.4;x<=4.41;x+=1.1)for(let z=-.2;z<=3.7;z+=1.05){if(layer===1&&Math.random()<.3)continue;if(layer===2&&Math.random()<.7)continue;this.addBody('coin',x+rand(-.1,.1)+(layer%2)*.5,.12+layer*.3+rand(0,.05),z+rand(-.1,.1)-(layer%2)*.5,null,randi(0,3))}
  for(let x=-4.2;x<=4.21;x+=1.05)for(let z=-3.8;z<=-1.7;z+=1.05)this.addBody('coin',x+rand(-.08,.08),1.7+rand(0,.05),z,null,randi(0,3));
  if(this.seedSpecial)this.seedSpecial();
  this.settling=600;this.prime=26}
 sweep(){for(let i=this.coins.length-1;i>=0;i--){const c=this.coins[i];if(c.b.translation().y<-1.2)this.removeBody(c)}}
 settle(){while(this.settling>0){this.physStep();if(this.settling%30===0)this.sweep()}for(let i=0;i<(this.prime||0);i++){this.addBody('coin',rand(-4,4),6.4,DROP_Z,null,randi(0,3));for(let k=0;k<48;k++)this.physStep();this.sweep()}this.sweep();this.settling=0;this.prime=0}
 physStep(){this.t+=STEP;this.pusher.setNextKinematicTranslation({x:0,y:.76,z:this.pz(this.t)});if(this.kin)this.kin(this.t);this.world.step();if(this.settling>0)this.settling--}
 frontPoint(x=0){return this.group.localToWorld(new THREE.Vector3(x,0,FLOOR_FRONT+.4))}
 step(dt,near){this.acc=Math.min(this.acc+dt,1/15);let n=0;while(this.acc>=STEP&&n<8){this.physStep();this.acc-=STEP;n++}this.post(dt,near)}
 post(dt,near){
  for(let i=this.coins.length-1;i>=0;i--){const c=this.coins[i];const t=c.b.translation();c.age+=dt;
   if(t.y<-1.2||!Number.isFinite(t.y)){const win=Number.isFinite(t.x)&&Math.abs(t.x)<=FIELD_HALF+.05&&t.z>FLOOR_FRONT-.6;const x=t.x;this.removeBody(c);this.dispDirty=true;if(this.settling>0)continue;if(win)this.win(c,x);else this.gutter(c);continue}
   if(Math.abs(t.x)>6.5||t.z<-10.6||t.y>9||t.z>8){c.b.setTranslation({x:rand(-3,3),y:5,z:DROP_Z},true);c.b.setLinvel({x:0,y:0,z:0},true);continue}
   if((Math.abs(t.x)>FIELD_HALF&&t.y>.4)||(t.z<SCRAPER_Z+.2&&t.y>6.2)){c.stuck+=dt;if(c.stuck>1.5){c.b.applyImpulse({x:-Math.sign(t.x)*.4,y:.3,z:.6},true);c.stuck=0}}else c.stuck=0;
   if(near<9&&dt>0){const v=c.b.linvel();_v.set(v.x,v.y,v.z);const dv=_v.distanceTo(c.pv);c.pv.copy(_v);if(dv>3.5&&this.t-c.lastClink>.1){c.lastClink=this.t;const vol=clamp(dv/14,.15,1)*clamp(1-near/9,.05,1);if(this.coinSound==='thud')SFX.thud(vol);else SFX.clink(vol,this.pitch||1)}}}
  this.sync()}
 sync(){let k=0;for(const c of this.coins){const t=c.b.translation(),r=c.b.rotation();_p.set(t.x,t.y,t.z);_q.set(r.x,r.y,r.z,r.w);if(c.kind!=='coin'){c.mesh.position.copy(_p);c.mesh.quaternion.copy(_q)}else{_m.compose(_p,_q,_s);this.inst.setMatrixAt(k,_m);if(this.tints)this.inst.setColorAt(k,this.tints[c.meta%this.tints.length]);k++}}
  this.inst.count=k;this.inst.instanceMatrix.needsUpdate=true;if(this.tints&&this.inst.instanceColor)this.inst.instanceColor.needsUpdate=true;this.pusherMesh.position.set(0,.76,this.pz(this.t));if(this.syncX)this.syncX();if(this.dispDirty){this.dispDirty=false;this.drawDisplay()}}
 pay(amt,label,x=0,col='#FFD400'){S.stubs+=amt;S.stats.paid+=amt;this.lastPay=label||`+${amt} STUBS`;this.payFlash=.6;if(FASTSIM){}else if(amt>0){SFX.pay(amt);const p=this.frontPoint(x);popText(p,`+${amt}`,col);burst(p,new THREE.Color(col).getHex(),Math.min(10+amt*3,60),1.2);if(amt>=5)flashAt(p.clone().add(new THREE.Vector3(0,.3,0)),new THREE.Color(col).getHex(),(amt>=12?26:12)*(this.id==='goldshelf'?.6:1))}else SFX.lose();hud();markSave()}
 coinPay(c){return 2}
 win(c,x){if(c.kind==='card'){awardCard(this.cardWing||this.w.id,this.frontPoint(x));this.lastPay='CARD COLLECTED!';this.payFlash=1;return}
  if(c.kind==='coin'){const r=this.coinPay(c);this.pay(r[0]??r,r[1],x,r[2])}else this.special(c,x)}
 gutter(c){this.lastPay=c.kind==='coin'?`GUTTER! ${this.gutterLine||'THE HOUSE KEEPS IT'}`:`${c.kind==='card'?'CARD':'BONUS'} LOST TO THE GUTTER`;this.payFlash=.5;if(play.machine===this.id)SFX.lose();if(c.kind==='card')msg('A card slipped into the gutter. It will turn up again.','#ff5a00');if(this.onGutter)this.onGutter(c)}
 drop(){if(play.mode!=='machine'||play.machine!==this.id)return;const now=performance.now();if(now-this.lastDrop<260)return;
  if(S.tokens<1){SFX.deny();msg("Out of Tokens. Uncle Crust's change machine is in the lobby.");return}
  if(this.coins.length>=(this.maxB||MAXB)-3){SFX.deny();msg('Shelf is full. Let the pusher clear some room (or nudge with T).');return}
  this.lastDrop=now;S.tokens--;S.stats.drops++;S.stats.plays[this.id]=(S.stats.plays[this.id]||0)+1;
  const sc=S.since[this.id]||(S.since[this.id]={sp:0,card:0});sc.sp++;sc.card++;
  let kind='coin',meta=this.coinMeta?this.coinMeta():randi(0,3);const sp=this.spec;
  if(sp){const on=this.coins.filter(c=>c.kind===sp.kind).length;if(on<(sp.max||2)&&(Math.random()<sp.chance||sc.sp>=sp.every)&&(!sp.ok||sp.ok())){kind=sp.kind;meta=sp.meta?sp.meta():0;sc.sp=0}}
  const c=this.addBody(kind,this.aimX+rand(-.05,.05),this.dropY||6.4,(this.dropZ??DROP_Z)+rand(-1,1)*(this.dropJit??.12),this.dropQ&&kind==='coin'?this.dropQ():null,meta);if(c)c.b.setLinvel({x:0,y:-2,z:0},true);
  if(!this.coins.some(c=>c.kind==='card')&&((sc.card>=6&&Math.random()<1/12)||sc.card>=24)){sc.card=0;const cc=this.addBody('card',clamp(this.aimX+rand(-1,1),-4,4),7.2,DROP_Z-.4,null,0);if(cc){cc.b.setLinvel({x:0,y:-1,z:0},true);msg(`A ${this.w.name} card fluttered onto the shelf!`,this.w.col)}}
  this.dispDirty=true;SFX.drop();if(kind!=='coin'&&sp.onDrop)sp.onDrop(c);hud();markSave()}
 nudge(){const now=performance.now();if(now-this.nudgeAt<15000){msg(`Nudge recharging (${Math.ceil((15000-(now-this.nudgeAt))/1000)}s).`);return}
  this.nudgeAt=now;SFX.nudge();shake=.35;for(const c of this.coins){const t=c.b.translation();if(t.y<1.2&&t.z>-3.6)c.b.applyImpulse({x:rand(-.05,.05),y:.25,z:.45},true);c.b.wakeUp()}msg('NUDGE! The shelf shivers.')}
 action(){this.drop()}
 aim(dx){this.aimX=clamp(this.aimX+dx,-4.35,4.35)}
 key(k){if(k==='a'||k==='arrowleft')this.aim(-.5);if(k==='d'||k==='arrowright')this.aim(.5);if(k==='t')this.nudge()}
 update(dt){this.dropper.position.x=this.aimX;this.laser.position.x=this.aimX;this.laser.visible=play.machine===this.id;if(this.payFlash>0){this.payFlash-=dt;if(this.payFlash<=0)this.dispDirty=true}}
 drawDisplay(){const x=this.display.userData.x,w=512,h=192;x.fillStyle='#07040a';x.fillRect(0,0,w,h);x.textAlign='center';x.textBaseline='middle';
  x.font='56px Impact, "Arial Black", sans-serif';x.shadowBlur=16;x.shadowColor=this.w.glow;x.fillStyle=this.w.col;x.fillText(this.name,w/2,40);x.shadowBlur=0;
  const fit=(t,px,y)=>{let f=px;x.font=`bold ${f}px monospace`;while(x.measureText(t).width>w-24&&f>9){f--;x.font=`bold ${f}px monospace`}x.fillText(t,w/2,y)};
  x.fillStyle=this.payFlash>0?'#ffffff':'#00f0ff';fit(this.lastPay||'1 TOKEN = 1 DROP',28,96);
  x.fillStyle='#FFD400';fit(this.rule1||'FRONT EDGE = 2 STUBS · SIDES = GUTTER',19,138);
  x.fillStyle='#ff2bd6';fit(this.rule2?this.rule2():`ON SHELF ${this.coins.length}/${(this.maxB||MAXB)}`,17,172);
  for(let y=0;y<h;y+=3){x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,y,w,1)}this.display.needsUpdate=true}
 buildVisuals(){const g=new THREE.Group();g.position.set(0,this.pos.y,0);g.scale.setScalar(PS);this.frame.add(g);this.group=g;const acc=neon(this.accent,3);
  this.inst=new THREE.InstancedMesh(this.slab?new RoundedBoxGeometry(1,.16,.72,2,.04):new THREE.CylinderGeometry(COIN_R,COIN_R,COIN_HH*2,28),this.coinMats,(this.maxB||MAXB));this.inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);this.inst.count=0;this.inst.frustumCulled=false;this.inst.castShadow=true;this.inst.receiveShadow=true;
  if(this.tints){for(let i=0;i<(this.maxB||MAXB);i++)this.inst.setColorAt(i,this.tints[0])}g.add(this.inst);
  const field=box(10,1,14,new THREE.MeshPhysicalMaterial({map:this.fieldTex,roughness:.35,metalness:.4,clearcoat:.6}),0,-.5,-3,g);field.receiveShadow=true;
  box(10.2,.14,.16,M.gold,0,-.04,4,g);
  const hz=ctex(256,64,(x,w,h)=>{for(let i=-2;i<24;i++){x.fillStyle=i%2?'#FFD400':'#111';x.beginPath();x.moveTo(i*24,h);x.lineTo(i*24+24,h);x.lineTo(i*24+56,0);x.lineTo(i*24+32,0);x.fill()}},{rep:[4,1]});
  this.pusherMesh=new THREE.Mesh(new RoundedBoxGeometry(9.92,1.5,8,2,.12),[M.brushed]);g.add(this.pusherMesh);const pf=new THREE.Mesh(new THREE.PlaneGeometry(9.7,1.3),new THREE.MeshStandardMaterial({map:hz,emissive:0x332200,roughness:.4}));pf.position.z=4.01;this.pusherMesh.add(pf);this.pusherMesh.castShadow=this.pusherMesh.receiveShadow=true;
  if(!this.noScraper){rbox(10,4.8,.4,M.black,0,1.62+2.4,SCRAPER_Z,g,.1);
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(9.4,4.3),new THREE.MeshStandardMaterial({map:this.backTex,emissive:0xffffff,emissiveMap:this.backTex,emissiveIntensity:.7,roughness:.3}));ap.position.set(0,4.05,SCRAPER_Z+.21);g.add(ap);this.apron=ap}
  [-1,1].forEach(s=>{rbox(.5,2.2,13,M.chrome,s*5.25,1.1,-3.5,g,.2);box(.3,5.8,13,M.glass,s*5.25,5.1,-3.5,g);box(.55,.25,13,acc,s*5.25,8.1,-3.5,g);box(.9,.3,1.2,new THREE.MeshBasicMaterial({color:0}),s*5.45,-.35,3.5,g)});
  [-1,1].forEach(s=>rbox(.7,8.3,.7,M.chrome,s*5.6,4.1,3.2,g,.25));
  rbox(11.8,.7,.7,M.chrome,0,8.4,3.2,g,.25);rbox(11.8,.4,13.5,M.darkChrome,0,8.7,-3.4,g,.15);
  const body=rbox(12,11,15,this.bodyMat||M.black,0,-6.6,-3,g,.5);body.castShadow=body.receiveShadow=true;
  rbox(12.3,.35,15.3,M.chrome,0,-1.05,-3,g,.15);box(10.4,.12,.12,acc,0,-1.3,4.66,g);
  if(this.sideTex)[-1,1].forEach(s=>{const sp=new THREE.Mesh(new THREE.PlaneGeometry(13,9),new THREE.MeshStandardMaterial({map:this.sideTex,roughness:.4,emissive:0xffffff,emissiveMap:this.sideTex,emissiveIntensity:.15}));sp.position.set(s*6.02,-6.4,-3);sp.rotation.y=s*Math.PI/2;g.add(sp)});
  rbox(10.4,.4,3,M.darkChrome,0,-3.5,6,g,.15);rbox(10.4,2,.3,M.chrome,0,-2.6,7.4,g,.12);
  const tt=signMesh(makeSign('STUB CHUTE',{w:512,h:96,size:60,col:'#00f0ff',glow:'#ff2bd6'}),5,1);tt.position.set(0,-1.9,7.57);g.add(tt);
  // coin slot + start button
  rbox(2.2,1.6,.3,M.brushed,-3.4,-4.2,4.6,g,.1);box(.25,.9,.1,M.black,-3.4,-4.1,4.78,g);box(.6,.12,.05,neon(0xff3020,2),-3.4,-4.75,4.78,g);
  const btn=cyl(.6,.3,neon(this.accent,2.2),3.4,-4.1,4.65,g,24);btn.rotation.x=Math.PI/2;const br=cyl(.8,.25,M.chrome,3.4,-4.1,4.55,g,24);br.rotation.x=Math.PI/2;
  this.display=ctex(this.dW||512,this.dH||192,()=>{});const dm=new THREE.Mesh(new THREE.PlaneGeometry(11,4.1),new THREE.MeshBasicMaterial({map:this.display}));dm.position.set(0,11.3,3.37);g.add(dm);rbox(11.8,4.6,.6,M.chrome,0,11.3,3.0,g,.2);
  // marquee topper with lit art + chase bulbs
  const mq=rbox(12.4,3.4,1.6,this.bodyMat||M.black,0,15.4,2.6,g,.4);mq.castShadow=true;
  const mt=makeSign(this.name,{w:1024,h:256,size:150,col:this.w.col,glow:this.w.glow,bg:'#05040a',sub:this.tagline,subCol:'#ffffff'});
  const mp=new THREE.Mesh(new THREE.PlaneGeometry(11.6,2.8),new THREE.MeshBasicMaterial({map:mt}));mp.material.color.setScalar(1.7);mp.position.set(0,15.4,3.42);g.add(mp);
  chaseFrame(g,12,3.1,{z:3.45,y:15.4,size:.22,cols:[this.accent,0xffffff,0xffd400]});
  this.dropper=new THREE.Group();g.add(this.dropper);this.dropper.add(new THREE.Mesh(new RoundedBoxGeometry(1.4,.7,1.2,2,.15),M.brushed));const da=new THREE.Mesh(new THREE.ConeGeometry(.35,.5,4),acc);da.rotation.x=Math.PI;da.position.y=-.6;this.dropper.add(da);this.dropper.position.set(0,this.dropperY||7.3,this.dropZ??DROP_Z);
  this.laser=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,5.6,6),new THREE.MeshBasicMaterial({color:new THREE.Color(this.accent).multiplyScalar(2.5),transparent:true,opacity:.5}));this.laser.position.set(0,4.4,this.dropZ??DROP_Z);g.add(this.laser);
  box(10,.18,.18,M.darkChrome,0,7.75,this.dropZ??DROP_Z,g);
  const bl=blob(1.5,1.9,0,-.15,this.frame);
  if(this.decorate)this.decorate(g)}
}
const _e=new THREE.Euler(),_qq=new THREE.Quaternion(),_m=new THREE.Matrix4(),_p=new THREE.Vector3(),_q=new THREE.Quaternion(),_s=new THREE.Vector3(1,1,1),_v=new THREE.Vector3();
const MACHINES={};
function fieldTexOf(base,line,glyph){return ctex(256,256,(x,w,h)=>{x.fillStyle=base;x.fillRect(0,0,w,h);x.globalAlpha=.35;for(let i=0;i<4;i++)for(let j=0;j<4;j++)pix(x,SKULL,i*64+8,j*64+8,4,{k:line,w:glyph,c:'#ff2bd6'});x.globalAlpha=1},{nearest:true,rep:[2,3]})}
function posterTex(url,w=512,h=256){return imgTex(url,{w,h,draw:(x,im,W,H)=>{const s=Math.max(W/im.width,H/im.height);x.drawImage(im,(W-im.width*s)/2,(H-im.height*s)/2,im.width*s,im.height*s)}})}

// ---------- GOLD SHELF (crypt) ----------
const GS=new Pusher({id:'goldshelf',wing:'crypt',name:'GOLD SHELF',tagline:'PUSH GOLD OFF THE EDGE · SKULL COIN = BURNT OR GOLDEN',accent:0xffd400,coinMats:coinMats('gold'),fieldTex:fieldTexOf('#120d18','#2a1f35','#3a2a48'),backTex:posterTex(ART.photo[7]),gutterLine:'THE CRYPT KEEPS IT',
 bodyMat:painted(0x1a0f22,{rough:.3,clear:1,metal:.3}),sideTex:imgTex(ART.photo[1],{w:256,h:256}),
 spec:{kind:'skull',chance:.07,every:18,max:2,onDrop(){msg('A SKULL COIN dropped! Push it off the front for a Burnt-or-Golden deal.','#ff2bd6');glitch(.6)}},
 rule1:'FRONT EDGE = 2 STUBS · SIDES = GUTTER',rule2(){return `ON SHELF ${this.coins.length}/${MAXB} · SKULL COIN = BURNT OR GOLDEN`},
 coinPay(){if(S.crusted>0){S.crusted--;return[0,'+0 STUBS (CRUSTED)']}if(Date.now()<S.fortuneUntil)return[6,'+6 STUBS x3 CHARRED','#ff8a3a'];return[2]},
 special(c,x){SFX.skull();glitch(1);this.queue.push(1);this.lastPay='SKULL COIN! BURNT OR GOLDEN?';this.payFlash=1.2;burst(this.frontPoint(x),0xff2bd6,50,1.6);openNextChoice()},
 onGutter(c){if(c.kind==='skull')msg('The Skull Coin rolled into the gutter. The crypt keeps it.','#ff5a00')}});

// ---------- STATIC SHELF (no signal) ----------
const staticBack=ctex(512,256,(x,W,H)=>{x.fillStyle='#000';x.fillRect(0,0,W,H)});
const SSH=new Pusher({id:'staticshelf',wing:'signal',name:'STATIC SHELF',unit:'chip',tagline:'CHROME TOAST CHIPS · LIGHT S-I-G-N-A-L FOR A BROADCAST BONUS',accent:0x00f0ff,coinMats:coinMats('chrome',{rough:.16}),pitch:1.25,
 fieldTex:fieldTexOf('#05080c','#0b2a34','#123844'),backTex:staticBack,gutterLine:'LOST IN THE STATIC',bodyMat:painted(0x0a0c10,{rough:.25,clear:1,metal:.5}),sideTex:imgTex(ART.skz[4],{w:256,h:256}),
 spec:{kind:'letter',chance:.1,every:10,max:2,meta(){const on=SSH.coins.filter(c=>c.kind==='letter').map(c=>c.meta);const free=[0,1,2,3,4,5].filter(i=>!S.signal[i]&&!on.includes(i));return free.length?pick(free):pick([0,1,2,3,4,5].filter(i=>!S.signal[i]))??0},ok(){return S.signal.some(v=>!v)},onDrop(c){msg(`A letter chip "${LETTERS[c.meta]}" dropped. Push it off to light it up!`,'#00f0ff')}},
 rule1:'FRONT EDGE = 2 STUBS · LETTER CHIP = +3 & LIGHTS A LETTER',rule2(){return 'SIGNAL: '+[...LETTERS].map((L,i)=>S.signal[i]?L:'_').join(' ')+'  ·  ALL SIX = +40 BROADCAST'},
 special(c,x){const i=c.meta;if(!S.signal[i]){S.signal[i]=1;SFX.ding(i)}this.pay(3,`LETTER ${LETTERS[i]} LIT!`,x,'#00f0ff');drawSignalBack();
  if(S.signal.every(v=>v)){S.signal=[0,0,0,0,0,0];setTimeout(()=>{this.pay(40,'BROADCAST RESTORED! +40',0,'#00f0ff');SFX.fanfare();glitch(1.2);burst(this.frontPoint(0),0x00f0ff,80,2.2);msg('BROADCAST RESTORED! S-I-G-N-A-L lit. +40 Stubs!','#00f0ff');drawSignalBack()},400)}markSave()}});
function drawSignalBack(){const x=staticBack.userData.x,W=512,H=256;x.fillStyle='#02060a';x.fillRect(0,0,W,H);const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=16){const v=Math.random()*40;id.data[i]=v;id.data[i+1]=v;id.data[i+2]=v+10}x.putImageData(id,0,0);
 x.textAlign='center';x.textBaseline='middle';x.font='110px Impact';[...LETTERS].forEach((L,i)=>{const on=S.signal[i];const px=48+i*83;x.shadowBlur=on?30:0;x.shadowColor='#00f0ff';x.fillStyle=on?'#FFD400':'#1a2a30';x.fillText(L,px,110);if(on){x.fillStyle='rgba(255,0,64,.6)';x.fillText(L,px+4,112)}});x.shadowBlur=0;x.font='bold 30px monospace';x.fillStyle='#00f0ff';x.fillText(S.signal.every(v=>!v)?'PLEASE STAND BY':'SIGNAL ACQUIRING...',W/2,210);staticBack.needsUpdate=true}
drawSignalBack();

// ---------- HIVE DOZER (crumb) ----------
const hiveBack=ctex(512,256,(x,W,H)=>{x.drawImage(cardboardTex(512,256,{scribble:false}).image,0,0);x.save();x.translate(150,0);x.scale(.95,.95);drawGremlin(x);x.restore();x.save();x.translate(290,20);x.scale(.85,.85);drawSlime(x);x.restore();x.font='bold 40px "Comic Sans MS",cursive';x.fillStyle='#111';x.fillText('HIVE DOZER',30,60);x.font='bold 24px "Comic Sans MS",cursive';x.fillText('WILD SKULLZ = BONUS!',30,236)});
const kraftMat=new THREE.MeshStandardMaterial({map:cardboardTex(512,512),roughness:.95});
const HD=new Pusher({id:'hivedozer',wing:'crumb',name:'HIVE DOZER',unit:'token',tagline:'CARDBOARD TOKENS · WILD SKULL = 8 FREE TOKENS ON THE SHELF',accent:0xffd400,coinMats:coinMats('card',{metal:0,rough:.85}),coinSound:'thud',
 fieldTex:ctex(256,256,(x)=>{x.drawImage(cardboardTex(256,256,{scribble:true}).image,0,0)},{rep:[2,3]}),backTex:hiveBack,gutterLine:'THE TAPE ATE IT',bodyMat:kraftMat,sideTex:ctex(256,256,(x)=>{x.drawImage(cardboardTex(256,256).image,0,0);drawBat(x)}),
 spec:{kind:'wild',chance:.08,every:14,max:2,onDrop(){msg('A WILD SKULL token dropped! Push it off for free tokens on the shelf.','#f6d36b')}},
 rule1:'FRONT EDGE = 2 STUBS · WILD SKULL = +6 & 8 FREE TOKENS',
 special(c,x){this.pay(6,'WILD SKULL! +6 & FREE TOKENS',x,'#f6d36b');SFX.match(5);for(let i=0;i<8;i++)setTimeout(()=>{const b=this.addBody('coin',rand(-4,4),6.6,DROP_Z+rand(-.3,.3),null,0);if(b)b.b.setLinvel({x:0,y:-2,z:0},true);SFX.drop()},i*140)}});

// ---------- DEBT DOZER (toaster pit) ----------
const DD=new Pusher({id:'debtdozer',wing:'pit',name:'DEBT DOZER',tagline:'BRASS CRUMB COINS · A BURNT TOAST CURSES THE TABLE',accent:0xff5a00,coinMats:coinMats('brass'),
 fieldTex:fieldTexOf('#1a0e08','#3a1a0a','#4a2a14'),backTex:posterTex(ART.pit[1]),gutterLine:'THE BREADLORD TAKES HIS CUT',bodyMat:painted(0x3a1a0a,{rough:.4,clear:.6,metal:.3}),sideTex:imgTex(ART.pit[4],{w:256,h:256}),
 spec:{kind:'burnt',chance:.07,every:16,max:1,onDrop(){S.pitCurseUntil=Date.now()+60000;SFX.burnt();glitch(.8);msg('BURNT TOAST! The table is CURSED: coins pay 1 until you push it off.','#ff5a00');DD.dispDirty=true}},
 rule1:'FRONT EDGE = 2 STUBS (1 WHILE CURSED) · BURNT OFF = +12',rule2(){return Date.now()<S.pitCurseUntil?'☠ TABLE CURSED ☠ PUSH THE BURNT TOAST OFF':`ON SHELF ${this.coins.length}/${MAXB} · DEBT DUE: NEVER`},
 coinPay(){return Date.now()<S.pitCurseUntil?[1,'+1 STUB (CURSED)','#ff8a3a']:[2]},
 special(c,x){S.pitCurseUntil=0;this.pay(12,'DEBT PAID! CURSE LIFTED +12',x,'#ff8a3a');SFX.golden();msg('The Burnt Toast fell! Curse lifted. The Breadlord grumbles. +12','#ff8a3a');this.dispDirty=true},
 onGutter(c){if(c.kind==='burnt'){S.pitCurseUntil=0;msg('The Burnt Toast slid into the gutter. Curse lifted, no reward.','#ff5a00');this.dispDirty=true}}});

// ---------- DRIFT DOZER (kart) ----------
const DZ=new Pusher({id:'driftdozer',wing:'kart',name:'DRIFT DOZER',tagline:'MONDAY MOTORS TOKENS · PUSH THE TOY TRUCK OFF FOR +20',accent:0xffd400,coinMats:coinMats('steel',{rough:.3}),
 fieldTex:ctex(256,256,(x)=>{x.fillStyle='#2a2a2c';x.fillRect(0,0,256,256);x.fillStyle='#ffd400';for(let y=0;y<256;y+=48)x.fillRect(124,y,8,26);x.fillStyle='#f2ecd6';x.fillRect(10,0,6,256);x.fillRect(240,0,6,256)},{rep:[1,1]}),backTex:posterTex('assets/poster/kart.jpg'),gutterLine:'SPUN OUT',bodyMat:painted(0xffd400,{rough:.35,clear:1}),sideTex:graffitiTex(0),
 spec:{kind:'truck',chance:.06,every:16,max:1,onDrop(){msg('A TOY TRUCK dropped on the shelf! Drift it off the edge for +20.','#FFD400')}},
 rule1:'FRONT EDGE = 2 STUBS · TOY TRUCK OFF THE EDGE = +20',
 special(c,x){this.pay(20,'TOY TRUCK DRIFTED OFF! +20',x,'#FFD400');SFX.vroom();glitch(.4);msg('The toy truck drifted off the edge! +20 Stubs.','#FFD400')}});

// ---------- SLICE SHELF (diner) ----------
const SPREADS=['BUTTER','JAM','ASH','STATIC'];
const sliceFace=ctex(128,96,(x)=>{x.fillStyle='#8a4a1a';x.fillRect(0,0,128,96);x.fillStyle='#f2d8a0';x.beginPath();x.roundRect(8,8,112,80,18);x.fill();for(let i=0;i<60;i++){x.fillStyle=`rgba(180,120,60,${rand(.2,.5)})`;x.fillRect(rand(12,116),rand(12,84),2,2)}x.fillStyle='rgba(255,255,255,.7)';x.beginPath();x.roundRect(24,22,80,52,14);x.fill()});
const sliceMats=(()=>{const crust=new THREE.MeshStandardMaterial({color:0x8a4a1a,roughness:.85});const face=new THREE.MeshStandardMaterial({map:sliceFace,roughness:.6});return[crust,crust,face,face,crust,crust]})();
const SLS=new Pusher({id:'sliceshelf',wing:'diner',name:'SLICE SHELF',unit:'slice',slab:true,tagline:'CARD-CHIP SLICES · SAME SPREAD IN A ROW = COMBO',accent:0xff37cf,coinMats:sliceMats,coinSound:'thud',
 tints:[new THREE.Color(0xfff0a0),new THREE.Color(0xd070c0),new THREE.Color(0x8a8a8a),new THREE.Color(0x90f0ff)],
 fieldTex:ctex(256,256,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#14110a':'#f2ecd6';x.fillRect(i*32,j*32,32,32)}},{rep:[2,3]}),backTex:posterTex('assets/poster/diner.jpg'),gutterLine:'DROPPED ON THE DINER FLOOR',bodyMat:painted(0x0a8a9a,{rough:.3,clear:1}),sideTex:makeSign('OPEN 24 HRS',{w:512,h:512,size:110,bg:'#05070d',col:'#ff37cf',glow:'#00edff',sub:'SLICES · COMBOS · TOAST',subCol:'#ffd400'}),
 spec:{kind:'golden',chance:.06,every:18,max:1,onDrop(){msg('A GOLDEN SLICE dropped! Push it off for a Golden Run (+10).','#FFD400')}},
 rule1:'FRONT EDGE = 2 STUBS · SAME SPREAD IN A ROW = +1 EACH',rule2(){return this.combo>1?`COMBO x${this.combo} · ${SPREADS[this.lastSpread]} · STATIC IS WILD`:`ON SHELF ${this.coins.length}/${MAXB} · STATIC SLICES ARE WILD`},
 coinPay(c){const now=this.t;const sp=c.meta%4;const same=this.lastSpread>=0&&(sp===this.lastSpread||sp===3||this.lastSpread===3)&&now-this.lastWinT<5;this.combo=same?this.combo+1:1;if(sp!==3)this.lastSpread=sp;else if(this.lastSpread<0)this.lastSpread=3;this.lastWinT=now;const bonus=Math.min(this.combo-1,4);
  if(this.combo>=2){this.dispDirty=true;return[2+bonus,`${SPREADS[sp]} x${this.combo} COMBO +${2+bonus}`,'#ff37cf']}return[2,`+2 · ${SPREADS[sp]}`]},
 special(c,x){this.pay(10,'GOLDEN RUN! +10',x,'#FFD400');SFX.golden();SFX.bell()}});
