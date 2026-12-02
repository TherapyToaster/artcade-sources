
// ================= v0.4 GRAPHICS LAYER =================
// zone color grading + bloom per zone · glossy reflective lobby floor (High) · volumetric beams · arcade carpet + floor grime
// mirror balls with sweeping spots · baked-style light pools under every machine (double as attract lights) · win juice
const GFX={grade:{},refl:null,flash:new THREE.Vector3(),fov:0,streak:{id:null,n:0,t:0},balls:[],spots:null,pools:[],beams:[]};
const GRADE={
 lobby:{t:[1.02,1.0,1.05],l:[.012,0,.02],s:1.14,c:1.06,b:.42},
 signal:{t:[.94,1.03,1.1],l:[0,.012,.022],s:.96,c:1.1,b:.5},
 crypt:{t:[1.07,.97,.9],l:[.02,0,.03],s:1.06,c:1.1,b:.44},
 kart:{t:[1.08,1.0,.9],l:[.01,.006,0],s:1.16,c:1.06,b:.4},
 crumb:{t:[1.07,1.0,.86],l:[.016,.01,0],s:1.02,c:1.04,b:.36},
 diner:{t:[1.0,.98,1.05],l:[0,.012,.012],s:1.12,c:1.05,b:.44},
 pit:{t:[1.1,.95,.84],l:[.02,.004,0],s:1.06,c:1.12,b:.42}};
const _gt=new THREE.Vector3(),_gl=new THREE.Vector3();
function gfxGrade(dt){const u=crtPass.uniforms,g=GRADE[curZone]||GRADE.lobby,k=1-Math.exp(-dt*2.5);
 u.uTint.value.lerp(_gt.fromArray(g.t),k);u.uLift.value.lerp(_gl.fromArray(g.l),k);u.uSat.value+=(g.s-u.uSat.value)*k;u.uCon.value+=(g.c-u.uCon.value)*k;
 u.uVig.value=Q.high?.9:.8;u.uGr.value=QS.has('nograin')?0:(Q.high?.03:.02);
 if(!QS.has('bs')&&bloomPass)bloomPass.strength+=((g.b*(Q.high?1:.85))+(ALIVE.sirenT>0?.15:0)-bloomPass.strength)*k;
 // screen flash: siren pulses red, golden hour warms, wins pop
 GFX.flash.multiplyScalar(Math.exp(-dt*5));const f=_gt.copy(GFX.flash);
 if(ALIVE.sirenT>0&&Math.sin(performance.now()/1000*14)>0)f.add(_gl.set(.07,.0,.0));
 if(evtActive('golden'))f.add(_gl.set(.025,.016,0));
 u.uFl.value.copy(f)}
function screenFlash(col,amt){const c=new THREE.Color(col);GFX.flash.add(new THREE.Vector3(c.r,c.g,c.b).multiplyScalar(amt))}

// ---------- shared soft radial texture
const radTex=ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.35,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)},{srgb:false});

// ---------- floor grime / scuffs (multiply decal over the lobby tile)
{const t=ctex(1024,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);const X=v=>(v+15)/30*w,Z=v=>(v+7)/14*h;
  // worn walking lanes: centre lane + every doorway
  const lane=(x0,z0,x1,z1,r,a)=>{for(let i=0;i<60;i++){const t=i/59,px=X(x0+(x1-x0)*t),pz=Z(z0+(z1-z0)*t);const g=x.createRadialGradient(px,pz,0,px,pz,r);g.addColorStop(0,`rgba(120,110,130,${a})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(px-r,pz-r,r*2,r*2)}};
  lane(-14,0,14,0,46,.05);[-10,0,10].forEach(dx=>{lane(dx,-7,dx*.6,0,40,.07);lane(dx,7,dx*.6,0,40,.07)});
  // scuffs, gum, sneaker streaks
  for(let i=0;i<260;i++){const px=rand(0,w),pz=rand(0,h);x.save();x.translate(px,pz);x.rotate(rand(0,TAU));x.strokeStyle=`rgba(60,50,70,${rand(.08,.28)})`;x.lineWidth=rand(1,3);x.beginPath();x.moveTo(-rand(4,18),0);x.quadraticCurveTo(0,rand(-4,4),rand(4,18),0);x.stroke();x.restore()}
  for(let i=0;i<40;i++){x.fillStyle=`rgba(70,60,80,${rand(.15,.35)})`;x.beginPath();x.arc(rand(0,w),rand(0,h),rand(1.5,3.5),0,TAU);x.fill()}
  // grime collects at the wall edges
  const eg=(x0,y0,x1,y1)=>{const g=x.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(80,70,90,.4)');g.addColorStop(1,'rgba(255,255,255,0)');return g};
  x.fillStyle=eg(0,0,0,26);x.fillRect(0,0,w,26);x.fillStyle=eg(0,h,0,h-26);x.fillRect(0,h-26,w,26);x.fillStyle=eg(0,0,22,0);x.fillRect(0,0,22,h);x.fillStyle=eg(w,0,w-22,0);x.fillRect(w-22,0,22,h)});
 const m=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.MeshBasicMaterial({map:t,blending:THREE.MultiplyBlending,premultipliedAlpha:true,transparent:true,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 m.rotation.x=-Math.PI/2;m.position.y=.001;m.renderOrder=1;m.userData.noAO=true;lobby.add(m)}

// ---------- arcade carpet runner down the centre lane (blacklight glow)
{const t=ctex(512,512,(x,w,h)=>{x.fillStyle='#0a0618';x.fillRect(0,0,w,h);
  const C=['#00f0ff','#ff2bd6','#FFD400','#7cff4a','#ff5a00'];
  for(let i=0;i<70;i++){const px=rand(0,w),py=rand(0,h),c=pick(C),s=rand(8,22),k=randi(0,5);x.save();x.translate(px,py);x.rotate(rand(0,TAU));x.strokeStyle=c;x.fillStyle=c;x.lineWidth=3;x.globalAlpha=rand(.55,.95);
   if(k===0){x.beginPath();for(let j=0;j<=12;j++){const a=j/12;x.lineTo(-s*1.5+a*s*3,Math.sin(a*TAU*1.5)*s*.35)}x.stroke()}
   else if(k===1){x.beginPath();x.moveTo(0,-s);x.lineTo(s*.9,s*.6);x.lineTo(-s*.9,s*.6);x.closePath();x.stroke()}
   else if(k===2){x.beginPath();x.arc(0,0,s*.6,0,TAU);x.stroke()}
   else if(k===3){x.beginPath();x.arc(0,0,s*.22,0,TAU);x.fill()}
   else if(k===4){x.fillRect(-s*.55,-s*.45,s*1.1,s*.95);x.fillStyle='#0a0618';x.fillRect(-s*.35,-s*.25,s*.7,s*.6)} // toast slice outline
   else{x.beginPath();for(let j=0;j<10;j++){const a=j/10*TAU,r=j%2?s*.3:s*.7;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.closePath();x.fill()}
   x.restore()}
  // fibre noise
  const id=x.getImageData(0,0,w,h),d=id.data;for(let i=0;i<d.length;i+=4){const n=(Math.random()-.5)*26;d[i]=Math.max(0,d[i]+n);d[i+1]=Math.max(0,d[i+1]+n);d[i+2]=Math.max(0,d[i+2]+n)}x.putImageData(id,0,0)},{rep:[9,1.4]});
 const mat=new THREE.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.55,roughness:1,metalness:0,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
 const c=new THREE.Mesh(new THREE.PlaneGeometry(22,3.2),mat);c.rotation.x=-Math.PI/2;c.position.set(0,.004,0);c.receiveShadow=true;lobby.add(c);
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.BoxGeometry(22,.012,.05),M.chrome);e.position.set(0,.006,s*1.62);lobby.add(e)});
 [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.BoxGeometry(.05,.012,3.28),M.chrome);e.position.set(s*11.02,.006,0);lobby.add(e)})}

// ---------- volumetric light beams (soft additive cones, brightest at the lamp)
const beamMat=c=>new THREE.ShaderMaterial({uniforms:{uC:{value:new THREE.Color(c)},uI:{value:1}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,
 vertexShader:`varying float vY;varying vec3 vN,vV;void main(){vY=uv.y;vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 uC;uniform float uI;varying float vY;varying vec3 vN,vV;void main(){float e=pow(abs(dot(vN,vV)),1.6);float a=pow(vY,1.7)*e*uI*.16;gl_FragColor=vec4(uC*a,1.);}`});
function beam(parent,x,y,z,len,r,col,i=1){const m=new THREE.Mesh(new THREE.ConeGeometry(r,len,28,1,true),beamMat(col));m.material.uniforms.uI.value=i;m.position.set(x,y-len/2,z);m.userData.noAO=true;m.renderOrder=3;parent.add(m);GFX.beams.push(m);return m}
for(let i=-3;i<=3;i++){if(i===0)continue;beam(lobby,i*4.2,LOBBY_H-.02,0,LOBBY_H-.05,1.25,0xffd27a,.9)}
WINGS.forEach(w=>{beam(w.g,0,WING_H-.05,-12.2,WING_H-.1,1.5,w.hex,1.1);beam(w.g,0,WING_H-.05,-2.2,WING_H-.1,1.0,0xfff0e0,.55)});

// ---------- mirror balls + sweeping floor spots
{const bm=new THREE.MeshStandardMaterial({color:0xe8e8f0,metalness:1,roughness:.12,flatShading:true,envMapIntensity:1.8});
 const SP=36,cols=[0xffffff,0xff2bd6,0x00f0ff,0xffd400];
 [-7.6,7.6].forEach((x,bi)=>{const g=new THREE.Group();g.position.set(x,4.3,0);lobby.add(g);const b=new THREE.Mesh(new THREE.IcosahedronGeometry(.3,2),bm);g.add(b);
  const ch=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.7,5),M.chrome);ch.position.y=.65;g.add(ch);GFX.balls.push({g,b,x,ph:bi*1.7})});
 const im=new THREE.InstancedMesh(new THREE.CircleGeometry(.09,14),new THREE.MeshBasicMaterial({map:radTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}),SP*2);
 im.userData.noAO=true;im.renderOrder=2;im.frustumCulled=false;const c=new THREE.Color();GFX.spots={im,n:SP*2,d:[]};
 for(let i=0;i<SP*2;i++){GFX.spots.d.push({b:i<SP?0:1,a:rand(0,TAU),r:rand(1.4,7.5),s:rand(.7,1.5)});c.set(pick(cols)).multiplyScalar(1.6);im.setColorAt(i,c)}
 lobby.add(im)}
const _gm4=new THREE.Matrix4(),_gq=new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2,0,0)),_gv=new THREE.Vector3(),_gsc=new THREE.Vector3();
function ballsUpdate(now){if(!lobby.visible)return;for(const b of GFX.balls)b.b.rotation.y=now*.45+b.ph;
 const S2=GFX.spots,sOn=ALIVE.sirenT>0;for(let i=0;i<S2.n;i++){const d=S2.d[i],bx=GFX.balls[d.b].x,a=d.a+now*.45*(d.b?-1:1);let x=bx+Math.cos(a)*d.r,z=Math.sin(a)*d.r*.85;
  const ok=Math.abs(z)<6.8&&Math.abs(x)<14.8;_gv.set(x,.009,z);const s=ok?d.s*(sOn?1.6:1):0;_gsc.set(s,s,s);_gm4.compose(_gv,_gq,_gsc);S2.im.setMatrixAt(i,_gm4)}S2.im.instanceMatrix.needsUpdate=true}

// ---------- light pools under machines/pushers/door marquees (baked-light look) · they pulse as attract lights
{const byZ={};const add=(z,p,col,r,m)=>{(byZ[z]=byZ[z]||[]).push({p,col:new THREE.Color(col),r,m})};
 for(const id in MACHINES){const m=MACHINES[id];if(!m.g||!m.w)continue;m.g.updateMatrixWorld(true);add(m.w.id,new THREE.Vector3(0,.012,.95).applyMatrix4(m.g.matrixWorld),m.w.hex,1.15,m)}
 for(const p of PUSHERS)add(p.zone,p.L(0,.012,2.0),p.w.hex,1.8,null);
 WINGS.forEach(w=>add('lobby',new THREE.Vector3(w.x,.012,w.side*5.9),w.hex,1.7,null));
 for(const z in byZ){const L=byZ[z],g=ZG[z];g.updateMatrixWorld(true);const im=new THREE.InstancedMesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({map:radTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),L.length);
  im.userData.noAO=true;im.renderOrder=2;im.frustumCulled=false;const inv=new THREE.Matrix4().copy(g.matrixWorld).invert();
  L.forEach((o,i)=>{const lp=o.p.clone().applyMatrix4(inv);o.lp=lp;_gm4.compose(lp,_gq,_gsc.set(o.r,o.r,o.r));im.setMatrixAt(i,_gm4);im.setColorAt(i,_gt.set(0,0,0))});
  g.add(im);GFX.pools.push({z,im,L})}}
const _gpc=new THREE.Color();
function poolsUpdate(now){for(const P2 of GFX.pools){if(!isVisibleChain(P2.im))continue;P2.L.forEach((o,i)=>{let k=.17;
  if(o.m){const playing=play.machine===o.m.id,tgt=play.target&&play.target.id===o.m.id;if(playing)k=.24+.05*Math.sin(now*6);else if(tgt)k=.3+.08*Math.sin(now*9);else{const ph=(now*.7+i*.37)%4;k=.12+(ph<.5?.12*Math.sin(ph/.5*Math.PI):0)}}
  else k=.2+.03*Math.sin(now*1.3+i);if(ALIVE.sirenT>0)k*=1.5;_gpc.copy(o.col).multiplyScalar(k);P2.im.setColorAt(i,_gpc)});P2.im.instanceColor.needsUpdate=true}}

// ---------- glossy reflective lobby floor (High only): real planar reflection added over the clearcoat tile
const GLOSSY={uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},uK:{value:.32}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 vUv;varying vec3 vW;void main(){vUv=textureMatrix*vec4(position,1.);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform vec3 color;uniform float uK;varying vec4 vUv;varying vec3 vW;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 uv=vUv.xy/vUv.w;vec2 cell=floor(vW.xz*vec2(2.,2.));vec2 j=(vec2(h(cell),h(cell+3.1))-.5)*.004;
  vec3 c=texture2D(tDiffuse,uv+j).rgb*.36;c+=texture2D(tDiffuse,uv+j+vec2(.0035,.002)).rgb*.16;c+=texture2D(tDiffuse,uv+j-vec2(.0035,.002)).rgb*.16;c+=texture2D(tDiffuse,uv+j+vec2(-.002,.006)).rgb*.16;c+=texture2D(tDiffuse,uv+j-vec2(-.002,.006)).rgb*.16;
  vec2 f2=fract(vW.xz*2.);float grout=step(.03,f2.x)*step(.03,f2.y);
  float fr=pow(1.-clamp(normalize(cameraPosition-vW).y,0.,1.),2.)*.65+.35;
  float wear=.75+.25*h(floor(vW.xz*7.));
  gl_FragColor=vec4(min(c,vec3(6.))*uK*fr*grout*wear*color,1.);}`};
function reflInit(){if(GFX.refl||QS.has('norefl'))return;const pr=renderer.getPixelRatio();
 const r=new Reflector(new THREE.PlaneGeometry(30,14),{shader:GLOSSY,textureWidth:Math.round(innerWidth*pr*.5),textureHeight:Math.round(innerHeight*pr*.5),clipBias:.003,multisample:0,color:0xffffff});
 r.rotation.x=-Math.PI/2;r.position.y=.002;r.material.transparent=true;r.material.depthWrite=false;r.material.blending=THREE.AdditiveBlending;r.material.polygonOffset=true;r.material.polygonOffsetFactor=-2;r.material.polygonOffsetUnits=-2;r.renderOrder=1;r.userData.noAO=true;
 const ob=r.onBeforeRender;r.onBeforeRender=function(rd,sc,cam,...a){const vis=WINGS.map(w=>w.g.visible);WINGS.forEach(w=>w.g.visible=false);const dv=[];for(const n of ALIVE.npcs){dv.push(n.mesh.visible);if(n.mesh.position.distanceTo(cam.position)>12)n.mesh.visible=false}
  ob.call(this,rd,sc,cam,...a);WINGS.forEach((w,i)=>w.g.visible=vis[i]);ALIVE.npcs.forEach((n,i)=>n.mesh.visible=dv[i])};
 lobby.add(r);GFX.refl=r;r.visible=Q.high}
function reflSize(){if(!GFX.refl)return;const pr=renderer.getPixelRatio();GFX.refl.getRenderTarget().setSize(Math.round(innerWidth*pr*.5),Math.round(innerHeight*pr*.5))}
addEventListener('resize',()=>setTimeout(reflSize,0));

// ---------- win juice: hot streaks, screen pop, FOV punch, BIG WIN slam
{const st=document.createElement('style');st.textContent=`#bigwin{position:fixed;left:50%;top:38%;transform:translate(-50%,-50%) scale(.2);font:900 64px Impact,"Arial Black",sans-serif;color:#FFD400;letter-spacing:3px;text-shadow:0 0 18px #ff2bd6,0 0 40px #ff9a00,4px 4px 0 #000;pointer-events:none;opacity:0;z-index:30;white-space:nowrap;transition:transform .25s cubic-bezier(.2,1.6,.4,1),opacity .25s}#bigwin.on{opacity:1;transform:translate(-50%,-50%) scale(1)}#bigwin small{display:block;font-size:22px;color:#fff;text-align:center;letter-spacing:5px}@media (max-width:900px){#bigwin{font-size:40px}#bigwin small{font-size:15px}}`;document.head.appendChild(st);
 const d=document.createElement('div');d.id='bigwin';document.body.appendChild(d)}
let bwT=0;function bigWin(t,sub){const e=$('bigwin');e.innerHTML=`${t}<small>${sub||''}</small>`;e.classList.add('on');clearTimeout(bwT);bwT=setTimeout(()=>e.classList.remove('on'),1700)}
{const _s1=stubs;stubs=function(n,m,label,col='#FFD400',at=null){_s1(n,m,label,col,at);if(FASTSIM||!m||m.id==='floor'||n<=0)return;
 const S3=GFX.streak,now=performance.now()/1000;if(S3.id===m.id&&now-S3.t<30)S3.n++;else{S3.id=m.id;S3.n=1}S3.t=now;
 screenFlash(col,Math.min(.05+n*.012,.22));GFX.fov=Math.min(4,1+n*.35);
 if(S3.n>=3){const p=at||(m.screenPoint?m.screenPoint():m.worldPos);for(let i=0;i<3;i++)setTimeout(()=>burst(_gt.copy(p).add(_gl.set(rand(-.4,.4),.7,rand(-.2,.2))),0xffd400,26,.6,2.2),i*120);if(S3.n===3||S3.n%5===0)msg(`🔥 HOT STREAK ×${S3.n} on ${m.name}!`,'#ff9a00')}
 if(n>=8)bigWin(n>=15?'JACKPOT!':'BIG WIN!',`+${n} STUBS`)}}
// the stub-wrapper chain ends here; streaks reset if you wander off
function juiceUpdate(dt){if(GFX.fov>0){GFX.fov=Math.max(0,GFX.fov-dt*9);}const base=camera.userData.baseFov||(camera.userData.baseFov=camera.fov);const want=base+GFX.fov*.6;if(Math.abs(camera.fov-want)>.01){camera.fov=want;camera.updateProjectionMatrix()}}

function gfxUpdate(dt,now){if(!GFX.refl&&play&&renderer.info.render.frame>2)reflInit();if(GFX.refl)GFX.refl.visible=Q.high&&!QS.has('norefl');
 gfxGrade(dt);ballsUpdate(now);poolsUpdate(now);juiceUpdate(dt);
 const sOn=ALIVE.sirenT>0;for(const b of GFX.beams){b.material.uniforms.uI.value=(b.userData.i0??(b.userData.i0=b.material.uniforms.uI.value))*(sOn?1.4+.4*Math.sin(now*14):1)*(evtActive('golden')?1.3:1)}}
