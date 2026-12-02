
// ================= INPUT =================
function start(){if(play.started)return;play.started=true;audioUnlock();if(isTouch){let seen=false;try{seen=!!localStorage.getItem('tpf_howto')}catch(e){}if(!seen)showHowto(true);rotHint()}$('overlay').style.display='none';relock();setAmb(curZone);msg('Welcome to the Prize Floor. v0.7.7: 183 framed works on the walls — look at one and press E for its credit.','#FFD400')}
let pausedAt=-1e9;
$('overlay').addEventListener('click',()=>{if(performance.now()-pausedAt<700)return;if(!play.started)start();else{audioUnlock();$('overlay').style.display='none';relock()}});
$('qLow').onclick=e=>{e.stopPropagation();S.qualityManual=true;setQuality('low')};$('qHigh').onclick=e=>{e.stopPropagation();S.qualityManual=true;setQuality('high')};
document.addEventListener('pointerlockchange',()=>{play.locked=document.pointerLockElement===canvas;if(!play.locked&&play.started&&!modal.open&&!isTouch){if(play.mode==='machine')exitMachine();$('overlay').style.display='flex';$('go').textContent='PAUSED · CLICK TO RESUME'}});
canvas.addEventListener('mousedown',e=>{if(!play.started||isTouch)return;if(!play.locked){relock();return}if(e.button===0){if(play.mode==='machine')machineAction();else interact()}});
document.addEventListener('mousemove',e=>{if(!play.locked)return;if(play.mode==='walk'){play.yaw-=e.movementX*.0022;play.pitch=clamp(play.pitch-e.movementY*.0022,-1.35,1.35)}else if(play.mode==='machine'&&!play.tween){const m=MACHINES[play.machine];if(m)m.aim(e.movementX*.014,e.movementY*.014)}});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();play.keys[k]=true;if(!play.started)return;
 if(modal.open){if(modal.kind==='choice'){if(k==='g')choose('golden');if(k==='b')choose('burnt')}else if(k==='e'||k==='escape'||(k==='c'&&modal.kind==='binder')){closeModal()}return}
 if(e.repeat)return;
 if(k==='o'){S.qualityManual=true;setQuality(Q.high?'low':'high');msg(`Graphics: ${Q.high?'HIGH':'LOW'}`);return}
 if(k==='c'&&play.mode==='walk'){openBinder();return}
 if(k==='escape'&&play.mode==='machine'){exitMachine();return}
 if(k==='e'){if(play.mode==='machine')exitMachine();else interact();return}
 if(k==='q'&&play.mode==='machine'){exitMachine();return}
 if(k===' '&&play.mode==='machine'){e.preventDefault();machineAction();return}
 if(play.mode==='machine'){const m=MACHINES[play.machine];if(m&&!play.tween)m.key(k)}});
addEventListener('keyup',e=>{play.keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{play.keys={}});
// ================= TOUCH (v0.5.2 rewrite: never depends on pointer lock) =================
const touch={move:null,look:null,mx:0,mz:0};
const TAP_MS=1500,TAP_PX=14;// movement decides a tap; the time cap is loose because slow phones timestamp late
function machineDragGain(){const m=MACHINES[play.machine];return m?(tcfg(m).g||1):1}
function stickAt(x,y){const st=$('stick');if(x==null){st.style.left='';st.style.top='';st.style.bottom='';st.classList.remove('live');return}st.style.left=(x-60)+'px';st.style.top=(y-60)+'px';st.style.bottom='auto';st.classList.add('live')}
function enableTouch(){if(document.body.classList.contains('touch'))return;isTouch=true;document.body.classList.add('touch');$('touch').style.display='block';
 $('ctl').innerHTML='<b>LEFT THUMB</b> walk · <b>RIGHT THUMB</b> look · <b>TAP</b> a machine or <b>USE</b> to play · at a machine <b>TAP</b> plays, <b>DRAG</b> aims · <b>BACK</b> steps away · <b>?</b> help';
 if(!play.started)$('go').textContent='TAP TO ENTER';if(document.pointerLockElement)try{document.exitPointerLock()}catch(e){}
 if(play.mode==='machine')touchMachineUI(MACHINES[play.machine]);rotHint()}
function showHowto(on=true){$('howto').style.display=on?'flex':'none';if(!on)try{localStorage.setItem('tpf_howto','1')}catch(e){}}
let rotDismissed=false;
function rotHint(){const r=$('rot');if(!r)return;r.style.display=isTouch&&play.started&&!rotDismissed&&innerHeight>innerWidth?'block':'none'}
function onTap(x){if(modal.open)return;if(play.mode==='machine'){machineAction();return}if(play.mode==='walk')interact()}
canvas.addEventListener('touchstart',e=>{e.preventDefault();if(!isTouch&&!QS.has('desktop'))enableTouch();audioUnlock();
 for(const t of e.changedTouches){if(play.mode==='walk'&&t.clientX<innerWidth*.45&&!touch.move){touch.move={id:t.identifier,x:t.clientX,y:t.clientY};stickAt(t.clientX,t.clientY)}
  else if(!touch.look)touch.look={id:t.identifier,x:t.clientX,y:t.clientY,t0:e.timeStamp,moved:0}}},{passive:false});
canvas.addEventListener('touchmove',e=>{e.preventDefault();for(const t of e.changedTouches){
  if(touch.move&&t.identifier===touch.move.id){const dx=clamp((t.clientX-touch.move.x)/50,-1,1),dy=clamp((t.clientY-touch.move.y)/50,-1,1);touch.mx=dx;touch.mz=dy;$('knob').style.transform=`translate(${dx*40}px,${dy*40}px)`}
  if(touch.look&&t.identifier===touch.look.id){const dx=t.clientX-touch.look.x,dy=t.clientY-touch.look.y;touch.look.x=t.clientX;touch.look.y=t.clientY;touch.look.moved+=Math.abs(dx)+Math.abs(dy);
   if(play.mode==='walk'&&!play.tween){play.yaw-=dx*.005;play.pitch=clamp(play.pitch-dy*.005,-1.35,1.35)}
   else if(play.mode==='machine'&&!play.tween){const m=MACHINES[play.machine];const g=.03*machineDragGain();if(m)m.aim(dx*g,dy*g)}}}},{passive:false});
const tEnd=e=>{e.preventDefault();audioUnlock();for(const t of e.changedTouches){if(touch.move&&t.identifier===touch.move.id){touch.move=null;touch.mx=touch.mz=0;$('knob').style.transform='';stickAt(null)}
  if(touch.look&&t.identifier===touch.look.id){const L=touch.look;touch.look=null;if(QS.has('shot'))window.__lastTap={type:e.type,moved:L.moved,dt:e.timeStamp-L.t0,tween:!!play.tween,mode:play.mode};if(e.type==='touchend'&&L.moved<TAP_PX&&e.timeStamp-L.t0<TAP_MS&&!play.tween)onTap(t.clientX)}}};
canvas.addEventListener('touchend',tEnd,{passive:false});canvas.addEventListener('touchcancel',tEnd,{passive:false});
// buttons: pointerdown for instant, multi-touch-safe presses; ◀ ▶ auto-repeat while held
function tbtn(id,fn,rep=false){const b=$(id);if(!b)return;let iv=null,to=null;const stop=()=>{clearTimeout(to);clearInterval(iv);to=iv=null;b.classList.remove('dn')};
 b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioUnlock();b.classList.add('dn');fn(e);if(rep){stop();b.classList.add('dn');to=setTimeout(()=>{iv=setInterval(()=>fn(e),95)},300)}});
 ['pointerup','pointercancel','pointerleave'].forEach(k=>b.addEventListener(k,stop));b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation()});b.addEventListener('contextmenu',e=>e.preventDefault())}
tbtn('tUse',()=>{if(modal.open)return;if(play.mode==='machine')machineAction();else interact()});
tbtn('tBack',()=>{if(modal.open){if(modal.kind!=='choice')closeModal()}else exitMachine()});
tbtn('tNudge',()=>{const m=MACHINES[play.machine];if(m&&m.kind==='pusher')m.nudge()});
tbtn('tL',()=>{const m=MACHINES[play.machine];if(m&&!play.tween)m.key('a')},true);tbtn('tR',()=>{const m=MACHINES[play.machine];if(m&&!play.tween)m.key('d')},true);
$('tX').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;e.preventDefault();e.stopPropagation();audioUnlock();const m=MACHINES[play.machine];if(m&&!play.tween)m.key(b.dataset.k);b.classList.add('dn');setTimeout(()=>b.classList.remove('dn'),140)});
tbtn('tHelp',()=>showHowto(true));
tbtn('tCards',()=>{if(modal.open&&modal.kind==='binder'){closeModal();return}if(!modal.open&&play.mode==='walk')openBinder();else if(play.mode==='machine')msg('Step back from the machine to open the Card Binder.')});
tbtn('tPause',()=>{if(modal.open)return;if(play.mode==='machine')exitMachine();pausedAt=performance.now();$('overlay').style.display='flex';$('go').textContent='PAUSED · TAP TO RESUME'});
$('howtoOk').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();audioUnlock();showHowto(false)});
$('howto').addEventListener('click',e=>{e.stopPropagation()});
$('howto').addEventListener('pointerdown',e=>{if(e.target===$('howto')){e.preventDefault();showHowto(false)}});
$('rot').addEventListener('pointerdown',e=>{e.preventDefault();rotDismissed=true;rotHint()});
// no page scroll / zoom / long-press / context menu anywhere (modal and how-to boxes may still scroll)
const scrollable=t=>t&&t.closest&&t.closest('#modal .box,#howto .hbox');
let _sy=null,_se=null;
document.addEventListener('touchstart',e=>{const el=scrollable(e.target);if(el){_se=el;_sy=e.touches[0].clientY}},{passive:true});
document.addEventListener('touchmove',e=>{e.preventDefault();if(_se&&_sy!=null&&e.touches.length===1){const y=e.touches[0].clientY;_se.scrollTop+=_sy-y;_sy=y}},{passive:false});
document.addEventListener('touchend',()=>{_sy=null;_se=null},{passive:true});

document.addEventListener('touchstart',e=>{if(e.touches.length>1&&!scrollable(e.target))e.preventDefault()},{passive:false});
['gesturestart','gesturechange','gestureend','dblclick','selectstart'].forEach(k=>document.addEventListener(k,e=>e.preventDefault(),{passive:false}));
document.addEventListener('contextmenu',e=>e.preventDefault());
['pointerdown','touchend','click','keydown'].forEach(k=>document.addEventListener(k,()=>audioUnlock(),{passive:true,capture:true}));
// resize / rotation / mobile URL-bar changes
let _rzT=0;const reflow=()=>{clearTimeout(_rzT);_rzT=setTimeout(()=>{dispatchEvent(new Event('resize'));rotHint()},180)};
addEventListener('orientationchange',reflow);if(window.visualViewport)visualViewport.addEventListener('resize',reflow);addEventListener('resize',()=>rotHint());
if(isTouch)enableTouch();

// ================= FX / LOOP =================
let glitchAmt=0,shake=0,nextGlitch=6;
function glitch(a){glitchAmt=Math.max(glitchAmt,a)}
function collide(p){const r=.32;for(const b of COLL){const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);const dx=p.x-cx,dz=p.z-cz;const d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-8){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{
 const l=p.x-b.x0,rr=b.x1-p.x,f=p.z-b.z0,bk=b.z1-p.z;const m=Math.min(l,rr,f,bk);if(m===l)p.x=b.x0-r;else if(m===rr)p.x=b.x1+r;else if(m===f)p.z=b.z0-r;else p.z=b.z1+r}}}
 p.x=clamp(p.x,-14.65,14.65);p.z=clamp(p.z,-20.75,20.75)}
const ENV={};let roomEnv=null;
function setZone(z,instant){curZone=z;useSpec(z,instant);setAmb(z);const sp=ZSPEC[z];scene.fog.color.set(sp.fog[0]);scene.fog.density=sp.fog[1];scene.environment=ENV[z]||roomEnv;
 if(!instant){if(z==='lobby')zoneBanner("TOASTY'S PRIZE FLOOR",'LOBBY · PRIZES · STUB TOASTER · SWAP FRIDGE');else{const w=WING[z];zoneBanner(w.name,w.machines)}}}
function updateVisibility(){const p=play.pos;for(const w of WINGS){const inW=curZone===w.id;w.g.visible=inW||(curZone==='lobby'&&Math.hypot(p.x-w.door.x,p.z-w.door.z)<9.5)}
 let nearDoor=true;if(curZone!=='lobby'){const w=WING[curZone];nearDoor=Math.abs(p.z)-7<6}lobby.visible=curZone==='lobby'||nearDoor}
const _eu=new THREE.Euler(0,0,0,'YXZ');let staticT=0,fpsLow=0,playT=0;
function update(dt){
 if(play.mode==='walk'&&!play.tween&&!play.freeCam){let fx=0,fz=0;const K=play.keys;if(K['w']||K['arrowup'])fz-=1;if(K['s']||K['arrowdown'])fz+=1;if(K['a']||K['arrowleft'])fx-=1;if(K['d']||K['arrowright'])fx+=1;fx+=touch.mx;fz+=touch.mz;
  const len=Math.hypot(fx,fz);if(len>0){fx/=Math.max(1,len);fz/=Math.max(1,len);const sp=(K['shift']?5.4:3.2)*dt;const sy=Math.sin(play.yaw),cy=Math.cos(play.yaw);const steps=Math.ceil(sp/.15);for(let i=0;i<steps;i++){play.pos.x+=(fx*cy+fz*sy)*sp/steps;play.pos.z+=(-fx*sy+fz*cy)*sp/steps;collide(play.pos)}}
  camera.position.copy(play.pos);camera.position.y=1.6+(len>0?Math.sin(performance.now()*.011)*.025:0);camera.quaternion.setFromEuler(_eu.set(play.pitch,play.yaw,0))}
 if(play.tween){const tw=play.tween;tw.t=Math.min(1,tw.t+dt/.45);const e=tw.t<.5?2*tw.t*tw.t:1-Math.pow(-2*tw.t+2,2)/2;camera.position.lerpVectors(tw.from.p,tw.to.p,e);camera.quaternion.slerpQuaternions(tw.from.q,tw.to.q,e);if(tw.t>=1)play.tween=null}
 if(shake>0){shake=Math.max(0,shake-dt);camera.position.x+=(Math.random()-.5)*shake*.05;camera.position.y+=(Math.random()-.5)*shake*.05}
 const z=zoneAt(play.pos);if(z!==curZone)setZone(z);updateVisibility();
 if(play.mode==='walk'&&play.started&&!play.tween&&!play.freeCam){const t=findTarget();if(t!==play.target){play.target=t;$('prompt').style.display=t?'block':'none';if(t)$('prompt').textContent=isTouch?t.label.replace('E ·','USE ·'):t.label}}
 const now=performance.now()/1000;
 for(const p of PUSHERS){if(p.zone===curZone){const near=camera.position.distanceTo(p.worldPos);if(near<(Q.high?15:10)||play.machine===p.id){p.step(dt,near);p.update(dt)}}}
 for(const id in MACHINES){const m=MACHINES[id];if(m.kind==='screen'&&(m.w.id===curZone||play.machine===id))m.update(dt)}
 if(GS.queue.length&&!modal.open)openNextChoice();
 updateToaster(dt);updateLights(dt,now);updateParticles(dt);updateChase(now);if(lobby.visible)updateDoors(dt,now);
 GLITCH.forEach(g=>{if(!isVisibleChain(g.g))return;g.t-=dt;if(g.t<0){g.t=rand(2,7);g.on=.18}if(g.on>0){g.on-=dt;g.r.material.opacity=.5;g.c.material.opacity=.5;g.r.position.x=rand(-.04,.04);g.c.position.x=-g.r.position.x}else{g.r.material.opacity=0;g.c.material.opacity=0}});
 if(curZone==='signal'||curZone==='lobby'){staticT-=dt;if(staticT<0){staticT=1/14;drawStatic()}}
 const W_=WING[curZone];if(W_){if(W_.neon)W_.neon.material.opacity=Math.random()<.03?.35:1;
  if(W_.flames)W_.flames.forEach((f,i)=>{f.scale.y=1.6+Math.sin(now*17+i*1.7)*.3});
  if(W_.mist)W_.mist.forEach((m,i)=>{m.position.x+=Math.sin(now*.2+i)*dt*.08;m.material.opacity=.12+Math.sin(now*.5+i)*.05});
  if(W_.bulbs)W_.bulbs.forEach((b,i)=>{b.position.x+=Math.sin(now*1.3+i)*dt*.02});
  if(W_.tubes)W_.tubes.forEach((t,i)=>{t.visible=!(i===1&&Math.random()<.06)});
  if(W_.hands){const d=new Date();W_.hands[0].rotation.z=-(d.getHours()%12+d.getMinutes()/60)/12*TAU;W_.hands[1].rotation.z=-d.getMinutes()/60*TAU}
  if(W_.boilerGlow)W_.boilerGlow.material.color.setRGB(3+Math.sin(now*3)*.6,.9+Math.sin(now*3)*.2,0)}
 nextGlitch-=dt;if(nextGlitch<0){nextGlitch=rand(7,14);glitch(.3)}
 glitchAmt=Math.max(0,glitchAmt-dt*2.2);
 aliveUpdate(dt,now);gfxUpdate(dt,now);dressUpdate(dt,now);tvUpdate(dt,now);galUpdate(dt,now);
 if(saveDirty)writeSave(false);
 if(now-lastTableSave>5){lastTableSave=now;writeSave(true)}
 if(S.fortuneUntil>0||S.crusted>0||S.pitCurseUntil>0||lastBuff)hud();
 // auto quality: drop to LOW if HIGH can't hold ~35fps
 if(play.started){playT+=dt;if(Q.high&&!S.qualityManual&&!QS.has('noauto')&&playT>8){if(fps<35)fpsLow+=dt;else fpsLow=Math.max(0,fpsLow-dt);if(fpsLow>4){fpsLow=0;setQuality('low');msg('Switched graphics to LOW to keep it smooth. Press O for HIGH.','#00f0ff')}}}
}
let last=performance.now(),fps=60;
function render(){crtPass.uniforms.uT.value=performance.now()/1000;crtPass.uniforms.uG.value=glitchAmt;composer.render()}
function frame(){const n=performance.now();const dt=Math.min(.05,(n-last)/1000);last=n;fps=fps*.95+(1/Math.max(dt,1e-3))*.05;update(dt);render();requestAnimationFrame(frame)}

// ================= BOOT =================
for(const p of PUSHERS){p.seed();p.settle();p.sync()}
refreshHaul();hud();drawToasterScreen();[TM,ED,LS,SL,RY,RP].forEach(m=>{m.draw();m.dirty=false});NEWM.forEach(m=>{m.draw&&m.draw()});
await Promise.race([Promise.all(loadedTex),new Promise(r=>setTimeout(r,4000))]);
{const pm=new THREE.PMREMGenerator(renderer);roomEnv=pm.fromScene(new RoomEnvironment(),.04).texture;scene.environment=roomEnv;scene.environmentIntensity=.9;
 const crt=new THREE.WebGLCubeRenderTarget(QS.has('lowenv')?64:192,{type:THREE.HalfFloatType});const cc=new THREE.CubeCamera(.1,40,crt);scene.add(cc);
 const centers={lobby:new THREE.Vector3(0,1.7,0)};WINGS.forEach(w=>centers[w.id]=L2W(w,0,1.7,-7));PART.pts.visible=false;
 for(const id of Object.keys(centers)){for(const k in ZG)ZG[k].visible=(k===id);applySpec(ZSPEC[id],1);scene.fog.color.set(ZSPEC[id].fog[0]);scene.fog.density=ZSPEC[id].fog[1]*.5;cc.position.copy(centers[id]);cc.update(renderer,scene);ENV[id]=pm.fromCubemap(crt.texture).texture}
 PART.pts.visible=true;scene.remove(cc);crt.dispose();pm.dispose()}
applyShadows();LP.spot.castShadow=Q.high;buildComposer();
setZone(zoneAt(play.pos),true);updateVisibility();
camera.position.copy(play.pos);camera.quaternion.setFromEuler(_eu.set(play.pitch,play.yaw,0));
requestAnimationFrame(frame);
// ---- test hooks (headless QA)
window.TPF={S,PUSHERS,MACHINES,play,version:VERSION,WINGS,PRIZES,CARDS,Q,COLL,PAINTINGS,
 cam(px,py,pz,tx,ty,tz){play.freeCam=true;$('prompt').style.display='none';play.target=null;play.tween=null;play.mode='walk';play.machine=null;camera.position.set(px,py,pz);camera.lookAt(tx,ty,tz);const zz=zoneAt(camera.position);play.pos.set(px,1.6,pz);if(zz!==curZone)setZone(zz,true);updateVisibility();LP.fade=1;if(LP.next){LP.cur=LP.next;LP.next=null;applySpec(ZSPEC[LP.cur],1)}},
 paintings(){return PAINTINGS.map((p,i)=>{p.g.updateMatrixWorld(true);const c=new THREE.Vector3();p.g.getWorldPosition(c);const n=new THREE.Vector3(0,0,1).transformDirection(p.g.matrixWorld);return{i,wing:p.wing,url:p.url,c:[c.x,c.y,c.z],n:[n.x,n.y,n.z],W:p.W,H:p.H}})},
 start(){start()},event(k){startEvent(k)},jackpot(){floorJackpot(camera.position.clone().add(new THREE.Vector3(0,0,-2)),'#FFD400','TEST JACKPOT')},ALIVE,
 teleport(x,z,yaw=0,pitch=0){play.pos.set(x,1.6,z);play.yaw=yaw;play.pitch=pitch;play.tween=null;camera.position.copy(play.pos);camera.quaternion.setFromEuler(_eu.set(pitch,yaw,0));const zz=zoneAt(play.pos);if(zz!==curZone)setZone(zz,true);updateVisibility();LP.fade=1;if(LP.next){LP.cur=LP.next;LP.next=null;applySpec(ZSPEC[LP.cur],1)}},
 goto(id){const m=MACHINES[id];const p=m.target.p;this.teleport(p.x,p.z);this.enter(id)},
 enter(id){enterMachine(id);play.tween.t=.999},exit(){exitMachine();if(play.tween)play.tween.t=.999},
 act(){const m=MACHINES[play.machine];if(m)m.action()},key(k){const m=MACHINES[play.machine];if(m)m.key(k)},aim(dx,dy=0){const m=MACHINES[play.machine];if(m)m.aim(dx,dy)},
 drop(x){const m=MACHINES[play.machine];if(m&&m.kind==='pusher'){if(x!=null)m.aimX=x;m.lastDrop=0;m.drop()}},
 sim(id,seconds){const p=MACHINES[id];const n=Math.round(seconds/STEP);for(let i=0;i<n;i++){p.physStep();if(i%4===3)p.post(STEP*4,99)}p.post(0,99)},
 tick(id,seconds,dt=1/30){const m=MACHINES[id];FASTSIM=true;try{for(let t=0;t<seconds;t+=dt)m.update(dt)}finally{FASTSIM=false}if(m.draw)m.draw()},
 forceSpecial(id){S.since[id]=Object.assign(S.since[id]||{},{sp:999})},forceCard(id){S.since[id]=Object.assign(S.since[id]||{},{card:999})},
 prizes(){openPrizes()},fridge(){openFridge()},binder(){openBinder()},close(){closeModal()},feed(){feedToaster()},buy(id){return buy(id)},swap(id){return swapPrize(id)},choose(c){choose(c)},award(w){awardCard(w,null)},
 skullPay(){GS.special({kind:'skull'},0)},quality(q){S.qualityManual=true;setQuality(q)},zone(){return curZone},tab(t){modal.tab=t},
 stats(){return{tokens:S.tokens,stubs:Math.floor(S.stubs),counted:S.counted,owned:S.owned.slice(),cards:cardCount(),mode:play.mode,machine:play.machine,modal:modal.kind,zone:curZone,fps:Math.round(fps),paid:S.stats.paid,quality:Q.high?"high":"low",fpsLow:+fpsLow.toFixed(2),playT:Math.round(playT),coins:Object.fromEntries(PUSHERS.map(p=>[p.id,p.coins.length])),signal:S.signal.join('')}},
 pstate(id){const p=MACHINES[id];let maxV=0,esc=0;for(const c of p.coins){const v=c.b.linvel(),t=c.b.translation();maxV=Math.max(maxV,Math.hypot(v.x,v.y,v.z));if(Math.abs(t.x)>6.5||t.z>8||t.z<-10.6||t.y>9||!Number.isFinite(t.x))esc++}return{n:p.coins.length,maxV:+maxV.toFixed(2),esc,kinds:p.coins.reduce((a,c)=>(a[c.kind]=(a[c.kind]||0)+1,a),{})}},
 info(){return renderer.info.render},
 drawCalls(){renderer.info.autoReset=false;renderer.info.reset();render();const r={calls:renderer.info.render.calls,tris:renderer.info.render.triangles};renderer.info.autoReset=true;return r},
 npcSim(sec,step=1/30){const t0=performance.now()/1000;for(let t=0;t<sec;t+=step){for(const n of ALIVE.npcs)npcUpdate(n,step,t0+t)}},
 npcStats(){return NPCST},targets(){return TARGETS.map(t=>({id:t.id,label:t.label,p:[t.p.x,t.p.y,t.p.z],zone:t.zone||null}))},modalKind(){return modal.open?modal.kind:null},
 npcSpots(){return NPC_SPOTS.map(s=>({id:s.id,kind:s.kind,p:[+s.p.x.toFixed(2),+s.p.z.toFixed(2)]}))},
 npcCheck(){const out=[];for(const n of ALIVE.npcs){let pen=0;for(const b of COLL){const dx=Math.max(b.x0-n.pos.x,0,n.pos.x-b.x1),dz=Math.max(b.z0-n.pos.z,0,n.pos.z-b.z1);const d=Math.hypot(dx,dz);pen=Math.max(pen,.2-d)}let near=9;for(const o of ALIVE.npcs)if(o!==n)near=Math.min(near,o.pos.distanceTo(n.pos));out.push({i:n.i,s:n.state,skull:n.skull,z:n.zone,g:n.goal&&n.goal.id,react:n.react,p:[+n.pos.x.toFixed(2),+n.pos.z.toFixed(2)],pen:+pen.toFixed(3),near:+near.toFixed(2),gd:n.goal?+n.pos.distanceTo(n.goal.p).toFixed(2):null})}return out},
 tvs(){return TVS.map(t=>({id:t.id,zone:t.zone,on:t.on,started:t.started,paused:t.v.paused,t:+t.v.currentTime.toFixed(2),src:t.v.src.split('/').pop(),rs:t.v.readyState,err:t.v.error&&t.v.error.code,d:+(t.d||0).toFixed(1)}))},gals(){return GALS.map(t=>({id:t.p.id,zone:t.zone,on:t.on,started:t.started,paused:t.v.paused,src:(t.v.src||'').split('/').pop(),d:+(t.d||0).toFixed(1),name:t.p.n,artist:t.p.a,collection:t.p.c}))},openCredits:openGalCredits,openCredit:openGalCredit,GALS,render(){render()},fast(v){FASTSIM=!!v},pdist(id){const m=MACHINES[id];const h={};for(const c of m.coins){const t=c.b.translation();const k=`y${Math.floor(t.y)}z${Math.floor(t.z/2)*2}`;h[k]=(h[k]||0)+1}return h},
 psim(id,warm,n,dt=.45,aim=null){const m=MACHINES[id];this.goto(id);FASTSIM=true;S.tokens=1e7;const run=k=>{let s0=S.stubs,t0=S.tokens;for(let i=0;i<k;i++){m.lastDrop=0;m.aimX=aim==null?rand(-4,4):aim;m.drop();this.sim(id,dt)}return{tok:t0-S.tokens,stubs:S.stubs-s0}};try{run(warm);const r=run(n);const ex=m.pstate?null:null;return{id,tok:r.tok,stubs:Math.round(r.stubs),rtp:+(r.stubs/r.tok).toFixed(3),coins:m.coins.length,kinds:this.pstate(id).kinds,spins:m.spins||0,flags:m.flags,feverT:m.feverT,t:+m.t.toFixed(1)}}finally{FASTSIM=false}},
};
if(QS.has("shot"))window.__dbg={scene,camera,THREE,pick(nx,ny){const r=new THREE.Raycaster();r.setFromCamera(new THREE.Vector2(nx,ny),camera);return r.intersectObjects(scene.children,true).filter(h=>isVisibleChain(h.object)).slice(0,4).map(h=>{const o=h.object;const wp=new THREE.Vector3();o.getWorldPosition(wp);return {d:+h.distance.toFixed(2),type:o.type,geo:o.geometry&&o.geometry.type,mat:o.material&&(o.material.type||"multi"),wp:[wp.x,wp.y,wp.z].map(v=>+v.toFixed(2)),par:o.parent&&o.parent.type,ud:JSON.stringify(o.userData).slice(0,60)}})}};
if($('qCredits'))$('qCredits').addEventListener('click',e=>{e.preventDefault();e.stopPropagation();openGalCredits()});
window.__ready=true;
