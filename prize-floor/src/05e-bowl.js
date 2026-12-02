// ================= v0.5.1 BUTTER LANE — lobby bowling (original Mr. Toasty theme) =================
// Lane-local frame: foul line z=0, pins toward -z, bowler toward +z. Isolated Rapier world, pins instanced.
const BWC=(v,a,b)=>v<a?a:v>b?b:v;
const BW_LY=.16,BW_R=.095,BW_FR=3,BW_COST=3,BW_HW=.45,BW_GW=.19,BW_CAP=.67,BW_DECK=-2.7,BW_PIT=-3.65,BW_END=-4.08,BW_APP=1.05;
const BW_SPOTS=[[0,-2.85],[-.13,-3.075],[.13,-3.075],[-.26,-3.3],[0,-3.3],[.26,-3.3],[-.39,-3.525],[-.13,-3.525],[.13,-3.525],[.39,-3.525]];
const BWL=newMachine({id:'bowl',name:'BUTTER LANE',cost:BW_COST,state:'idle',noNPC:true,
 help:'A/D or MOUSE aim · CLICK/SPACE: lock POWER, then SPIN, then release · 3 frames for 3 Tokens · E / Q / Esc leave'});
{const g=placeMachine(BWL,LOBBYW,6.3,-2.7,0);const B=BWL;
 B.target={p:B.L(0,1.1,1.75),r:2.4,label:`E · Bowl BUTTER LANE (${BW_COST} Tokens · 3 frames)`};
 B.view={pos:B.L(0,1.48,1.62),look:B.L(0,.36,-2.95)};B.worldPos=B.L(0,1,.2);
 B.screenPoint=()=>B.L(0,.6,-2.9);
 footprint(B,-.73,.73,-4.12,1.1);footprint(B,.73,1.1,0,1.0);
 // ---------- lane wood (albedo + glow map) ----------
 const LEN=BW_APP-BW_PIT,TW=256,TH=2048,py=z=>(z-BW_PIT)/LEN*TH;
 const wood=ctex(TW,TH,(x,w,h)=>{const nb=20;for(let i=0;i<nb;i++){const deck=0;const t=(i*37%11)/11;x.fillStyle=`hsl(${32+t*6},${52+t*10}%,${52+t*9}%)`;x.fillRect(i*w/nb,0,w/nb+1,h);
   for(let k=0;k<40;k++){x.strokeStyle=`rgba(90,50,20,${.05+Math.random()*.08})`;x.lineWidth=1;const gx=i*w/nb+Math.random()*w/nb;x.beginPath();x.moveTo(gx,Math.random()*h);x.lineTo(gx+rand(-1.5,1.5),Math.random()*h);x.stroke()}
   x.fillStyle='rgba(60,30,10,.35)';x.fillRect(i*w/nb,0,1,h);for(let s=0;s<6;s++){x.fillRect(i*w/nb,Math.random()*h,w/nb,1)}}
  // pin deck: lighter hard maple
  x.fillStyle='rgba(255,236,200,.28)';x.fillRect(0,0,w,py(BW_DECK));x.fillStyle='rgba(60,30,10,.5)';x.fillRect(0,py(BW_DECK)-1,w,2);
  // approach: darker
  x.fillStyle='rgba(40,20,8,.28)';x.fillRect(0,py(0),w,h-py(0));
  // oil sheen down the middle of the lane
  const og=x.createLinearGradient(0,0,w,0);og.addColorStop(0,'rgba(255,255,255,0)');og.addColorStop(.5,'rgba(255,250,230,.12)');og.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=og;x.fillRect(0,py(-1.9),w,py(0)-py(-1.9));
  x.fillStyle='#2a1406';x.fillRect(0,py(0)-3,w,6)});
 wood.anisotropy=8;
 const BWX=lx=>(lx/BW_HW*.5+.5)*TW;
 const glow=ctex(TW,TH,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);
  const tri=(cx,cy,s,col)=>{x.fillStyle=col;x.beginPath();x.moveTo(cx,cy-s*1.6);x.lineTo(cx-s*.6,cy+s*.6);x.lineTo(cx+s*.6,cy+s*.6);x.closePath();x.fill()};
  // arrows (chevron) and guide dots: neon
  [-4,-3,-2,-1,0,1,2,3,4].forEach(i=>{const lx=i*.09;tri(BWX(lx),py(-.95-Math.abs(i)*.06),9,i===0?'#ffd400':i%2?'#00f0ff':'#ff2bd6')});
  [-3,-2,-1,1,2,3].forEach(i=>{x.fillStyle='#00f0ff';x.beginPath();x.arc(BWX(i*.11),py(-.42),4,0,TAU);x.fill()});
  [.35,.8].forEach(z=>[-3,-2,-1,0,1,2,3].forEach(i=>{x.fillStyle='#ff2bd6';x.beginPath();x.arc(BWX(i*.11),py(z),4,0,TAU);x.fill()}));
  x.fillStyle='#ff2b3a';x.fillRect(0,py(0)-2,w,4);
  BW_SPOTS.forEach(([sx,sz])=>{x.fillStyle='#ffd400';x.beginPath();x.arc(BWX(sx),py(sz),5,0,TAU);x.fill()});
  // neon edge boards
  x.fillStyle='#ffb020';x.fillRect(0,0,3,py(0));x.fillRect(w-3,0,3,py(0))});
 const laneMat=new THREE.MeshPhysicalMaterial({map:wood,roughness:.22,metalness:0,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.35,emissive:0xffffff,emissiveMap:glow,emissiveIntensity:1.3});
 const lane=new THREE.Mesh(new THREE.PlaneGeometry(BW_HW*2,LEN),laneMat);lane.rotation.x=-Math.PI/2;lane.position.set(0,BW_LY,(BW_APP+BW_PIT)/2);lane.receiveShadow=true;g.add(lane);B.laneMat=laneMat;
 // ---------- hardware (merged, vertex colored) + lights (dress shader) ----------
 const Z={hw:[],lit:[]},I=new THREE.Matrix4(),BX=new THREE.BoxGeometry(1,1,1);const mi=DRESS.list.length;
 const hb=(x,y,z,w,h,d,col,r=.5,mt=0)=>addHW(Z,BX,dmat(I,x,y,z,0,0,0,w,h,d),col,r,mt);
 const glen=0-BW_PIT,gz=BW_PIT/2;
 hb(0,.03,(BW_APP+BW_END)/2,BW_CAP*2+.06,.06,BW_APP-BW_END,0x1a1020,.6);          // platform
 hb(0,(.06+BW_LY)/2,(BW_APP+BW_PIT)/2,BW_HW*2,BW_LY-.062,LEN,0x3a2212,.6);         // lane bed
 [-1,1].forEach(s=>{const gx=s*(BW_HW+BW_GW/2);
  const gg=new THREE.CylinderGeometry(BW_GW/2,BW_GW/2,glen,18,1,true,Math.PI/2,Math.PI);
  addHW(Z,gg,dmat(I,gx,BW_LY,gz,-Math.PI/2,0,0),0xb8c2cc,.28,.9);                  // gutter half-pipe
  hb(gx,.09,gz,BW_GW,.06,glen,0x2a2a30,.5,.4);
  hb(s*BW_CAP,(.06+BW_LY+.04)/2,(BW_APP+BW_DECK)/2,.06,BW_LY+.04-.06,BW_APP-BW_DECK,0x24123a,.25,.1); // capping
  hb(s*BW_CAP,.4,(BW_DECK+BW_END)/2,.06,.8,BW_DECK-BW_END,0x2a1640,.35,.1);           // kickback
  hb(s*(BW_HW+BW_GW/2+.01),BW_LY-.05,(BW_APP)/2,BW_GW+.02,.1,BW_APP,0x7a4a24,.35);   // approach side boards
  hb(s*(BW_HW+BW_GW/2+.01),BW_LY+.001,BW_APP/2,BW_GW,.002,BW_APP,0x8a5a2e,.3);
  // chase LEDs on capping + kickback stripe
  const n=22;for(let i=0;i<n;i++){const z=BW_APP-(BW_APP-BW_DECK)*(i+.5)/n;addLit(Z,BX,dmat(I,s*BW_CAP,BW_LY+.045,z,0,0,0,.02,.012,(BW_APP-BW_DECK)/n*.7),s<0?0xff2bd6:0x00f0ff,2.6,1,i/n,mi)}
  for(let i=0;i<6;i++){const z=BW_DECK-(BW_DECK-BW_END)*(i+.5)/6;addLit(Z,BX,dmat(I,s*(BW_CAP-.032),.55,z,0,0,0,.006,.05,.16),0xffd400,2.2,1,.8+i/30,mi)}});
 hb(0,.01,(BW_PIT+BW_END)/2,BW_CAP*2,.02,BW_PIT-BW_END,0x0c0a10,.9);             // pit floor
 hb(0,.38,BW_END-.02,BW_CAP*2+.06,.76,.04,0x120e1a,.95);                        // back cushion
 hb(0,BW_LY/2,BW_PIT-.004,BW_HW*2,BW_LY-.02,.01,0x1a0e08,.6);                     // deck lip
 // masking unit
 hb(0,1.04,(BW_DECK-.06+BW_END-.04)/2,BW_CAP*2+.1,.64,BW_DECK-.06-BW_END+.04,0x1a1026,.4,.1);
 hb(0,.715,BW_DECK-.03,BW_CAP*2+.1,.03,.03,0xc8ccd4,.25,.9);hb(0,1.365,BW_DECK-.03,BW_CAP*2+.1,.03,.03,0xc8ccd4,.25,.9);
 for(let i=0;i<14;i++){const x=-BW_CAP+(BW_CAP*2)*i/13;addLit(Z,G_BULBH,dmat(I,x,1.38,BW_DECK-.03),i%2?0xffd400:0xff2bd6,2.4,3,0,mi,i)}
 addLit(Z,BX,dmat(I,0,.735,BW_DECK-.012,0,0,0,BW_CAP*2,.012,.01),0x00f0ff,2.4,2,0,mi);
 // foul-line light posts
 [-1,1].forEach(s=>{hb(s*BW_CAP,BW_LY+.12,0,.05,.16,.05,0x24123a,.3);addLit(Z,BX,dmat(I,s*BW_CAP,BW_LY+.21,0,0,0,0,.04,.02,.04),0xff2b3a,2.8,2,s*.25,mi)});
 // ball return: a chrome toaster with a ball ring on top
 const RX=.92,RZ=.5;hb(RX,.2,RZ,.3,.4,.86,0xc4ccd6,.18,.95);hb(RX,.42,RZ,.26,.04,.8,0xd8dee6,.15,.95);
 [-1,1].forEach(s=>hb(RX+s*.06,.441,RZ+.2,.05,.006,.3,0x140c06,.8));hb(RX+.16,.28,RZ-.25,.03,.05,.08,0xff5a00,.4);
 addHW(Z,new THREE.TorusGeometry(.07,.012,8,24),dmat(I,RX,.452,RZ-.18,Math.PI/2,0,0),0x2a2a30,.3,.8);
 for(let i=0;i<8;i++)addLit(Z,BX,dmat(I,RX-.155,.06+i*.042,RZ-.43,0,0,0,.006,.02,.006),0xffd400,2.4,1,i/8,mi);
 addLit(Z,BX,dmat(I,RX,.01,RZ,0,0,0,.34,.01,.9),0xff2bd6,1.8,2,.4,mi);
 // overhead score monitor
 const MZ=-.75,MY=2.0;hb(0,MY,MZ,1.62,.74,.1,0x14101c,.35,.3);[-.6,.6].forEach(x=>addHW(Z,new THREE.CylinderGeometry(.012,.012,5-MY-.37,8),dmat(I,x,(5+MY+.37)/2,MZ),0xc8ccd4,.25,.9));
 addLit(Z,BX,dmat(I,0,MY-.375,MZ+.04,0,0,0,1.62,.012,.012),0xffd400,2.4,1,0,mi);
 const hw=new THREE.Mesh(mergeGeometries(Z.hw),dressHW);hw.receiveShadow=true;hw.castShadow=false;g.add(hw);
 const lit=new THREE.Mesh(mergeGeometries(Z.lit),dressLit);lit.userData.noAO=true;g.add(lit);
 DRESS.idx.bowl=mi;DRESS.list.push({m:B,mi});
 // masking-unit art (static) + live overhead screen
 const art=ctex(1024,448,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#2a0f3a');gr.addColorStop(1,'#120818');x.fillStyle=gr;x.fillRect(0,0,w,h);
  x.strokeStyle='#ff2bd6';x.lineWidth=6;x.strokeRect(10,10,w-20,h-20);
  for(let i=0;i<9;i++){x.strokeStyle=`rgba(0,240,255,${.08+i*.02})`;x.lineWidth=2;x.beginPath();x.moveTo(0,h*.62+i*14);x.lineTo(w,h*.62+i*14);x.stroke()}
  const pin=(cx,cy,s,rot)=>{x.save();x.translate(cx,cy);x.rotate(rot);x.scale(s,s);x.fillStyle='#f4e6c6';x.beginPath();x.moveTo(0,-60);x.bezierCurveTo(16,-60,16,-34,9,-26);x.bezierCurveTo(30,-6,30,30,16,52);x.lineTo(-16,52);x.bezierCurveTo(-30,30,-30,-6,-9,-26);x.bezierCurveTo(-16,-34,-16,-60,0,-60);x.fill();
   x.fillStyle='#8e5422';x.beginPath();x.arc(0,-50,11,Math.PI,0);x.fill();x.fillStyle='#c77a2a';x.fillRect(-10,-22,20,5);x.fillRect(-12,-14,24,5);x.fillStyle='#2a1406';x.beginPath();x.arc(-5,-40,2.6,0,TAU);x.arc(5,-40,2.6,0,TAU);x.fill();x.restore()};
  pin(110,250,1.9,-.35);pin(200,270,1.5,.2);pin(w-110,250,1.9,.35);pin(w-200,270,1.5,-.2);
  x.fillStyle='#ffcf1f';x.beginPath();x.arc(w/2,350,52,0,TAU);x.fill();x.fillStyle='#3a2208';[[-16,-14],[12,-18],[0,8]].forEach(([a,b])=>{x.beginPath();x.arc(w/2+a,350+b,8,0,TAU);x.fill()});
  x.textAlign='center';x.textBaseline='middle';x.font='118px Impact, "Arial Black", sans-serif';x.shadowColor='#ff2bd6';x.shadowBlur=26;x.fillStyle='#ff2bd6';x.fillText('BUTTER LANE',w/2+4,140);x.shadowColor='#FFD400';x.fillStyle='#FFD400';x.fillText('BUTTER LANE',w/2,136);
  x.shadowBlur=8;x.shadowColor='#00f0ff';x.font='bold 34px system-ui,sans-serif';x.fillStyle='#00f0ff';x.fillText("MR. TOASTY'S TOAST-PIN BOWL",w/2,222)});
 const artM=new THREE.Mesh(new THREE.PlaneGeometry(BW_CAP*2+.06,.6),new THREE.MeshBasicMaterial({map:art}));artM.material.color.setScalar(1.15);artM.position.set(0,1.04,BW_DECK-.05);artM.userData.noAO=true;g.add(artM);
 B.scr=ledScreen(B,1024,448,1.5,.656,g,0,MY,MZ+.052);
 // ---------- pins + balls (instanced) ----------
 const prof=[[0,0],[.028,0],[.04,.02],[.05,.06],[.052,.09],[.048,.13],[.036,.17],[.024,.2],[.02,.22],[.024,.25],[.03,.272],[.031,.29],[.026,.308],[.014,.32],[0,.323]].map(([r,y])=>new THREE.Vector2(r,y));
 const pg=new THREE.LatheGeometry(prof,20);pg.deleteAttribute('uv');
 const paint=(geo,f)=>{const p=geo.attributes.position,c=new Float32Array(p.count*3),cc=new THREE.Color();for(let i=0;i<p.count;i++){f(cc,p.getX(i),p.getY(i),p.getZ(i));c[i*3]=cc.r;c[i*3+1]=cc.g;c[i*3+2]=cc.b}geo.setAttribute('color',new THREE.BufferAttribute(c,3));return geo};
 paint(pg,(c,x,y)=>{if(y>.298)c.set(0x8e5422);else if((y>.188&&y<.206)||(y>.214&&y<.23))c.set(0xc77a2a);else c.set(0xf4e6c6).lerp(new THREE.Color(0xe2c38c),BWC((.06-y)/.06,0,1)*.6)});
 const pparts=[pg];
 [-1,1].forEach(s=>{const e=new THREE.SphereGeometry(.0055,8,6);e.deleteAttribute('uv');e.translate(s*.011,.276,.028);pparts.push(paint(e,c=>c.set(0x1a0c04)));
  const b=new THREE.SphereGeometry(.006,8,6);b.deleteAttribute('uv');b.scale(1.2,.6,.5);b.translate(s*.02,.262,.024);pparts.push(paint(b,c=>c.set(0xff8a8a)))});
 {const sm=new THREE.TorusGeometry(.007,.0016,5,10,Math.PI);sm.deleteAttribute('uv');sm.rotateZ(Math.PI);sm.translate(0,.266,.03);pparts.push(paint(sm,c=>c.set(0x1a0c04)))}
 const pinMat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.28,metalness:0,clearcoat:1,clearcoatRoughness:.06,emissive:0x2a1c0c});
 B.pins=new THREE.InstancedMesh(mergeGeometries(pparts),pinMat,10);B.pins.castShadow=true;B.pins.receiveShadow=true;B.pins.frustumCulled=false;g.add(B.pins);
 const bg=new THREE.SphereGeometry(BW_R,28,20);bg.deleteAttribute('uv');
 paint(bg,(c,x,y,z)=>{const n=Math.sin(x*60+Math.sin(z*48)*2.2)+Math.sin(y*52+x*30)*.6;c.set(0xffcf1f).lerp(new THREE.Color(0xff8a00),BWC(n*.35+.2,0,.7))});
 const bparts=[bg];[[-.022,.02],[.022,.02],[0,-.03]].forEach(([a,b])=>{const h=new THREE.CircleGeometry(b<0?.013:.011,14);h.deleteAttribute('uv');const n=new THREE.Vector3(a,BW_R*.9,b+.02).normalize();h.lookAt(n);h.translate(n.x*BW_R*1.002,n.y*BW_R*1.002,n.z*BW_R*1.002);bparts.push(paint(h,c=>c.set(0x2a1406)))});
 const ballMat=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:.12,metalness:.05,clearcoat:1,clearcoatRoughness:.02,emissive:0x3a2600,envMapIntensity:1.4});
 B.balls=new THREE.InstancedMesh(mergeGeometries(bparts),ballMat,2);B.balls.castShadow=true;B.balls.frustumCulled=false;g.add(B.balls);
 B.balls.setMatrixAt(1,new THREE.Matrix4().makeTranslation(RX,.452+BW_R*.72,RZ-.18));
 // pinsetter sweep bar (shown during the sweep)
 B.sweep=new THREE.Mesh(new THREE.BoxGeometry(BW_HW*2+.2,.08,.03),painted(0xc8ccd4,{rough:.25,metal:.9}));B.sweep.visible=false;g.add(B.sweep);
}
// ---------- physics ----------
const BWP={w:null,pins:[],ball:null,acc:0,live:false};
{const w=new RAPIER.World({x:0,y:-9.81,z:0});w.timestep=1/120;BWP.w=w;const fx=w.createRigidBody(RAPIER.RigidBodyDesc.fixed());
 const cub=(hx,hy,hz,x,y,z,fr,re=.2)=>w.createCollider(RAPIER.ColliderDesc.cuboid(hx,hy,hz).setTranslation(x,y,z).setFriction(fr).setRestitution(re),fx);
 cub(BW_HW,.08,(BW_APP-BW_DECK)/2,0,BW_LY-.08,(BW_APP+BW_DECK)/2,.02,.05);            // oiled lane
 cub(BW_HW,.08,(BW_DECK-BW_PIT)/2,0,BW_LY-.08,(BW_DECK+BW_PIT)/2,.32,.1);               // pin deck
 [-1,1].forEach(s=>{cub(BW_GW/2,.05,(0-BW_PIT)/2,s*(BW_HW+BW_GW/2),BW_LY-.075-.05,BW_PIT/2,.15,.05); // gutter floor
  cub(BW_GW/2,.05,BW_APP/2,s*(BW_HW+BW_GW/2),BW_LY-.05,BW_APP/2,.3);                   // approach sides
  cub(.03,.45,(BW_APP-BW_END)/2,s*(BW_CAP+.0),.45,(BW_APP+BW_END)/2,.3,.45)});          // caps/kickbacks
 cub(BW_CAP,.05,(BW_PIT-BW_END)/2,0,-.03,(BW_PIT+BW_END)/2,.6,.05);                      // pit floor
 cub(BW_CAP,.5,.03,0,.5,BW_END-.03,.6,.08);                                              // cushion
 cub(BW_CAP,.03,(BW_DECK-BW_END)/2,0,.75,(BW_DECK+BW_END)/2,.3,.1);                      // masking roof
 for(let i=0;i<10;i++){const b=w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(BW_SPOTS[i][0],BW_LY,BW_SPOTS[i][1]).setCcdEnabled(true).setLinearDamping(.05).setAngularDamping(.25));
  const c=(d)=>w.createCollider(d.setDensity(660).setFriction(.35).setRestitution(.45),b);
  c(RAPIER.ColliderDesc.cylinder(.1,.05).setTranslation(0,.1,0));c(RAPIER.ColliderDesc.cylinder(.04,.027).setTranslation(0,.24,0));c(RAPIER.ColliderDesc.ball(.032).setTranslation(0,.29,0));
  BWP.pins.push(b)}}
const _bwM=new THREE.Matrix4(),_bwQ=new THREE.Quaternion(),_bwP=new THREE.Vector3(),_bwS=new THREE.Vector3(1,1,1),_bw0=new THREE.Vector3(0,0,0);
function bwSync(){const B=BWL;for(let i=0;i<10;i++){const b=BWP.pins[i];if(B.gone[i]&&!B.fade[i]){_bwM.makeScale(0,0,0)}else{const t=b.translation(),r=b.rotation();_bwP.set(t.x,t.y,t.z);_bwQ.set(r.x,r.y,r.z,r.w);const s=B.fade[i]?Math.max(.001,B.fade[i]):1;_bwS.setScalar(s);_bwM.compose(_bwP,_bwQ,_bwS)}B.pins.setMatrixAt(i,_bwM)}B.pins.instanceMatrix.needsUpdate=true;
 if(BWP.ball){const t=BWP.ball.translation(),r=BWP.ball.rotation();_bwM.compose(_bwP.set(t.x,t.y,t.z),_bwQ.set(r.x,r.y,r.z,r.w),_bwS.setScalar(1))}else if(B.state==='aim'||B.state==='power'||B.state==='spin'||B.state==='idle'||B.state==='over'){_bwM.compose(_bwP.set(B.aimX,BW_LY+BW_R,.28),_bwQ.identity(),_bwS.setScalar(1))}else _bwM.makeScale(0,0,0);
 B.balls.setMatrixAt(0,_bwM);B.balls.instanceMatrix.needsUpdate=true}
function bwPinStanding(i){const b=BWP.pins[i];if(BWL.gone[i])return false;const t=b.translation(),r=b.rotation();const up=1-2*(r.x*r.x+r.z*r.z);return up>.9&&t.y>BW_LY-.03&&t.z>BW_PIT-.02&&Math.abs(t.x)<BW_HW+.01}
function bwPlace(i,x,z){const b=BWP.pins[i];b.setTranslation({x,y:BW_LY+.0005,z},true);b.setRotation({x:0,y:0,z:0,w:1},true);b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);b.setGravityScale(1,true);b.sleep()}
function bwHide(i){const b=BWP.pins[i];b.setTranslation({x:-3+i*.6,y:-5,z:2},true);b.setLinvel({x:0,y:0,z:0},true);b.setAngvel({x:0,y:0,z:0},true);b.setGravityScale(0,true);b.sleep();BWL.gone[i]=true}
function bwRack(){for(let i=0;i<10;i++){BWL.gone[i]=false;BWL.sw[i]=false;BWL.fade[i]=0;bwPlace(i,BW_SPOTS[i][0],BW_SPOTS[i][1])}bwSync()}
// ---------- scoring ----------
function bwScores(fr){const N=fr.length,rolls=[].concat(...fr),out=[];let i=0,tot=0;
 for(let f=0;f<N;f++){const a=fr[f];if(!a.length){out.push(null);continue}
  if(f<N-1){if(a[0]===10){if(rolls[i+2]===undefined){out.push(null);i+=1;continue}tot+=10+rolls[i+1]+rolls[i+2];i+=1}
   else if(a.length<2){out.push(null);i+=1;continue}
   else if(a[0]+a[1]===10){if(rolls[i+2]===undefined){out.push(null);i+=2;continue}tot+=10+rolls[i+2];i+=2}
   else{tot+=a[0]+a[1];i+=2}}
  else{const need=(a[0]===10||a[0]+(a[1]||0)===10)?3:2;if(a.length<need){out.push(null);continue}tot+=a.reduce((s,v)=>s+v,0)}
  out.push(tot)}return out}
function bwMarks(fr,f,last){const a=fr[f],m=v=>v===0?'-':String(v),o=[];if(!last){if(a[0]===10)return['','X'];if(a.length>0)o.push(m(a[0]));if(a.length>1)o.push(a[0]+a[1]===10?'/':m(a[1]));return o}
 if(a.length>0)o.push(a[0]===10?'X':m(a[0]));if(a.length>1)o.push(a[0]===10?(a[1]===10?'X':m(a[1])):(a[0]+a[1]===10?'/':m(a[1])));
 if(a.length>2){const fresh=a[0]===10&&a[1]===10||a[0]<10&&a[0]+a[1]===10;o.push(fresh?(a[2]===10?'X':m(a[2])):(a[1]+a[2]===10?'/':m(a[2])))}return o}
// payout: base on score, bonus for strikes/spares (calibrated by qa/bowlsim: see V051-PROGRESS.md)
function bwPay(score,strikes,spares){return Math.round(score/11)+strikes+Math.floor((spares+1)/2)}
// ---------- game flow ----------
Object.assign(BWL,{aimX:0,power:0,spin:0,t:0,fr:[[],[],[]],f:0,gone:Array(10).fill(false),sw:Array(10).fill(false),fade:Array(10).fill(0),rollT:0,last:'',lastCol:'#FFD400',dirty:true,best:0,gutter:false,hit:false,strikes:0,spares:0,streak:0,camK:0,paid:0,upBefore:10});
BWL.reset=function(){const B=BWL;B.fr=[];for(let i=0;i<BW_FR;i++)B.fr.push([]);B.f=0;B.strikes=0;B.spares=0;B.streak=0;bwRack();B.upBefore=10};
BWL.action=function(){const B=BWL;
 if(B.state==='idle'||B.state==='over'){if(!charge(BW_COST,'BUTTER LANE'))return;B.reset();B.state='aim';B.last=isTouch?'AIM · TAP TO SET POWER':'AIM · CLICK TO SET POWER';B.lastCol='#00f0ff';SFX.ding(0);B.dirty=true;return}
 if(B.state==='aim'){B.state='power';B.t=0;SFX.tick();B.dirty=true;return}
 if(B.state==='power'){B.power=tri(B.t,.85);B.state='spin';B.t=0;SFX.tick();B.dirty=true;return}
 if(B.state==='spin'){B.spin=tri(B.t,.7)*2-1;B.launch();return}};
BWL.key=function(k){const B=BWL;if(B.state!=='aim'&&B.state!=='power'&&B.state!=='spin')return;if(k==='a'||k==='arrowleft')B.aimX=BWC(B.aimX-.04,-.36,.36);if(k==='d'||k==='arrowright')B.aimX=BWC(B.aimX+.04,-.36,.36);B.dirty=true};
BWL.aim=function(dx){const B=BWL;if(B.state!=='aim')return;B.aimX=BWC(B.aimX+dx*.035,-.36,.36);B.dirty=true};
BWL.launch=function(){const B=BWL,w=BWP.w;const v=2.6+3.4*B.power;
 const b=w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(B.aimX,BW_LY+BW_R+.002,-.02).setCcdEnabled(true).setLinvel(0,0,-v).setAngvel({x:-v/BW_R,y:0,z:0}));
 w.createCollider(RAPIER.ColliderDesc.ball(BW_R).setDensity(1390).setFriction(.05).setRestitution(.1),b);BWP.ball=b;
 for(const p of BWP.pins)p.wakeUp();B.state='roll';B.rollT=0;B.gutter=false;B.hit=false;B.upBefore=B.gone.filter(x=>!x).length;B.last='';SFX.thud(.8);B.dirty=true};
BWL.step=function(dt){const B=BWL;BWP.acc+=dt;let n=0;while(BWP.acc>=1/120&&n<10){BWP.acc-=1/120;n++;
  const b=BWP.ball;if(b){const t=b.translation();if(Math.abs(t.x)>BW_HW+.02&&t.z>BW_DECK&&!B.hit)B.gutter=true;
   if(!B.gutter&&t.z<-.9&&t.z>BW_DECK-.15&&t.y>BW_LY){const lv=b.linvel();b.setLinvel({x:lv.x+B.spin*2.4/120,y:lv.y,z:lv.z},true)}
   if(!B.hit&&t.z<BW_SPOTS[0][1]+.16){B.hit=true;if(!FASTSIM&&!B.gutter){noise(.22,.35,1600,.6);noise(.12,.25,3200,1,.04);tone(140,'triangle',.12,.2);for(let k=0;k<4;k++)tone(rand(700,1400),'triangle',.05,.06,.03+k*.05)}}}
  BWP.w.step()}
 BWP.acc=Math.min(BWP.acc,1/30)};
BWL.update=function(dt){const B=BWL;B.t+=dt;
 if(B.state==='power'||B.state==='spin')B.dirty=true;
 if(B.state==='roll'||B.state==='settle'){B.step(dt);B.rollT+=dt;bwSync();
  if(B.state==='roll'){const b=BWP.ball,t=b.translation(),lv=b.linvel();const sp=Math.hypot(lv.x,lv.z);
   if(!FASTSIM&&Math.random()<.25)tone(rand(55,75),'sine',.04,.06);
   if(t.z<BW_PIT-.05||t.y<-.5||B.rollT>7||(sp<.05&&B.rollT>1)){B.state='settle';B.t=0}}
  else if(B.t>1.6){B.score()}}
 else if(B.state==='sweep'){B.t+=0;const k=B.t/.9;B.sweep.visible=true;B.sweep.position.set(0,.85-.6*Math.sin(Math.min(1,k)*Math.PI),BW_DECK-.12-Math.min(1,k)*.9);
  for(let i=0;i<10;i++)if(B.sw[i])B.fade[i]=Math.max(.001,1-k*1.4);bwSync();
  if(k>=1){B.sweep.visible=false;for(let i=0;i<10;i++)if(B.sw[i]){B.sw[i]=false;B.fade[i]=0;bwHide(i)}if(B.after==='rack')bwRack();bwSync();B.state=B.after==='over'?'over':'aim';if(B.after==='over')B.finish();else{B.last=isTouch?'AIM · TAP TO SET POWER':'AIM · CLICK TO SET POWER';B.lastCol='#00f0ff'}B.dirty=true}}
 // camera rides a little toward the pins during the roll
 if(play.machine==='bowl'&&!play.tween){const tk=(B.state==='roll'||B.state==='settle')?1:0;B.camK+=(tk-B.camK)*Math.min(1,dt*2.5);if(B.camK>.001||tk){const z=1.62-1.15*B.camK,y=1.48-.18*B.camK;camera.position.copy(B.L(0,y,z));camera.lookAt(B.view.look)}}
 laneGlow(dt);if(B.dirty){bwSync();if(!FASTSIM){B.draw();B.dirty=false}}};
function laneGlow(dt){const B=BWL;B.glowK=Math.max(0,(B.glowK||0)-dt*1.2);B.laneMat.emissiveIntensity=1.1+.25*Math.sin(performance.now()*.002)+B.glowK*2.5}
BWL.score=function(){const B=BWL,w=BWP.w;if(BWP.ball){w.removeRigidBody(BWP.ball);BWP.ball=null}
 const up=[];for(let i=0;i<10;i++)if(!B.gone[i]&&bwPinStanding(i))up.push(i);
 const k=B.upBefore-up.length;const fr=B.fr[B.f];fr.push(k);const last=B.f===BW_FR-1;const fresh=B.upBefore===10;
 const strike=fresh&&k===10,spare=!fresh&&up.length===0&&k>0;
 // pins that fell get swept; standing ones are re-spotted upright where they stand
 for(let i=0;i<10;i++)if(!B.gone[i]&&!up.includes(i)){B.fade[i]=1;B.sw[i]=true}
 for(const i of up){const t=BWP.pins[i].translation();bwPlace(i,t.x,t.z)}
 let after='next';
 if(!last){if(strike||fr.length===2){after='rack';B.f++}}
 else{const n=fr.length;if(n===1)after=strike?'rack':'next';else if(n===2){if(fr[0]===10)after=strike?'rack':'next';else after=spare?'rack':'over'}else after='over'}
 if(after==='rack'&&B.f>=BW_FR)after='over';if(after==='over')B.f=BW_FR-1;
 if(strike){B.strikes++;B.streak++;B.last=B.streak>=3?'TURKEY TOAST!':B.streak===2?'DOUBLE!':'STRIKE!';B.lastCol='#FFD400';B.glowK=1.4;
  if(!FASTSIM){bigWin(B.last,'BUTTER LANE · all 10 toast pins');SFX.fanfare();burst(B.L(0,.4,-3.1),0xffd400,46,1.6);flashAt(B.L(0,1,-3),0xffd400,30);DRESS.flash[DRESS.idx.bowl]=1.4;if(B.streak>=3)floorJackpot(B.L(0,.6,-3),'#FFD400','TURKEY TOAST')}}
 else if(spare){B.spares++;B.streak=0;B.last='SPARE!';B.lastCol='#00f0ff';B.glowK=.8;if(!FASTSIM){SFX.golden();burst(B.L(0,.4,-3.1),0x00f0ff,26,1.2);DRESS.flash[DRESS.idx.bowl]=.9}}
 else{B.streak=0;if(B.gutter)B.gutters=(B.gutters||0)+1;if(k===0){B.last=B.gutter?'GUTTER TOAST…':'MISS!';B.lastCol='#ff5a7a';if(!FASTSIM)SFX.lose()}else{B.last=`${k} PIN${k>1?'S':''}`;B.lastCol='#FFD400';if(!FASTSIM)SFX.ding(Math.min(6,k))}}
 if(!FASTSIM&&!strike)msg(`BUTTER LANE: ${B.last}`,B.lastCol);
 B.after=after;B.state='sweep';B.t=0;B.dirty=true;bwSync()};
BWL.finish=function(){const B=BWL;const sc=bwScores(B.fr);const total=sc[sc.length-1]||0;const pay=bwPay(total,B.strikes,B.spares);B.paid=pay;B.lastTotal=total;
 if(!S.bowl)S.bowl={best:0,games:0};S.bowl.games++;if(total>S.bowl.best)S.bowl.best=total;
 stubs(pay,B,`BUTTER LANE final: ${total} pts · +${pay} Stubs`,'#FFD400',B.L(0,1.9,-.75));
 if(!FASTSIM&&total>=60)bigWin('BUTTER BOWLER!',`${total} points`);B.last=`FINAL ${total} · +${pay} STUBS · ${isTouch?'TAP':'CLICK'} FOR A NEW GAME`;B.lastCol='#FFD400';B.state='over';B.dirty=true};
BWL.enter=()=>{BWL.dirty=true;BWL.camK=0;msg(isTouch?'BUTTER LANE: ◀ ▶ or drag to aim, USE locks POWER, USE again locks SPIN and rolls. Strikes and spares pay extra Stubs.':'BUTTER LANE: aim with A/D or the mouse, click to lock POWER, click again to lock SPIN and roll. Strikes and spares pay extra Stubs.','#FFD400')};
BWL.draw=function(){const B=BWL,t=B.scr.t,x=t.image.getContext('2d'),W=1024,H=448;
 const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#160a24');gr.addColorStop(1,'#07040c');x.fillStyle=gr;x.fillRect(0,0,W,H);
 x.textBaseline='middle';x.textAlign='left';x.font='bold 46px Impact,"Arial Black",sans-serif';x.fillStyle='#FFD400';x.shadowColor='#ff2bd6';x.shadowBlur=14;x.fillText('BUTTER LANE',24,40);x.shadowBlur=0;
 x.textAlign='right';x.font='bold 26px system-ui,sans-serif';x.fillStyle='#00f0ff';x.fillText(`BEST ${(S.bowl&&S.bowl.best)||0}  ·  ${BW_COST} TOKENS / GAME`,W-24,40);
 // frames
 const sc=bwScores(B.fr),fx0=24,fy=80,fw=230,fh=150;
 for(let f=0;f<BW_FR;f++){const X=fx0+f*(fw+10),last=f===BW_FR-1,cur=f===B.f&&B.state!=='idle'&&B.state!=='over';
  x.fillStyle=cur?'#2a1640':'#140c1e';x.fillRect(X,fy,fw,fh);x.strokeStyle=cur?'#ff2bd6':'#5a3a7a';x.lineWidth=cur?5:3;x.strokeRect(X,fy,fw,fh);
  x.font='bold 20px system-ui,sans-serif';x.textAlign='left';x.fillStyle='#9a7ac0';x.fillText(`FRAME ${f+1}`,X+10,fy+18);
  const mk=bwMarks(B.fr,f,last),nb=last?3:2,bw=54;for(let j=0;j<nb;j++){const bx=X+fw-bw*(nb-j),by=fy+30;x.strokeStyle='#5a3a7a';x.lineWidth=2;x.strokeRect(bx,by,bw,46);
   const s=mk[j];
   if(s){x.textAlign='center';x.font='bold 34px system-ui,sans-serif';x.fillStyle=s==='X'?'#FFD400':s==='/'?'#00f0ff':'#fff';x.fillText(s,bx+bw/2,by+24)}}
  if(sc[f]!=null){x.textAlign='center';x.font='bold 52px Impact,"Arial Black",sans-serif';x.fillStyle='#fff';x.fillText(String(sc[f]),X+fw/2,fy+112)}}
 {const X=fx0+BW_FR*(fw+10),w2=W-24-X;x.fillStyle='#1c1206';x.fillRect(X,fy,w2,fh);x.strokeStyle='#FFD400';x.lineWidth=4;x.strokeRect(X,fy,w2,fh);x.textAlign='center';x.font='bold 20px system-ui,sans-serif';x.fillStyle='#ffcf6a';x.fillText('TOTAL',X+w2/2,fy+20);
  let tot=0;for(const v of sc)if(v!=null)tot=v;x.font='bold 74px Impact,"Arial Black",sans-serif';x.fillStyle='#FFD400';x.fillText(String(tot),X+w2/2,fy+92)}
 // pins diagram
 const PX=W-130,PY=330;for(let i=0;i<10;i++){const [sx,sz]=BW_SPOTS[i];const cx=PX+sx*190,cy=PY+(sz+3.2)*190;const upNow=!B.gone[i]&&(B.state==='idle'||!B.fade[i]);x.fillStyle=upNow?'#f4e6c6':'#3a2a4a';x.beginPath();x.arc(cx,cy,13,0,TAU);x.fill();if(upNow){x.fillStyle='#8e5422';x.beginPath();x.arc(cx,cy,5,0,TAU);x.fill()}}
 // state / meters
 const my=262;x.textAlign='left';
 if(B.state==='power'||B.state==='spin'||B.state==='aim'){
  {x.fillStyle='#111';x.fillRect(24,my,330,34);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(24,my,330,34);x.fillStyle='#3a2a4a';x.fillRect(24+165-3,my+2,6,30);const ax=24+165+B.aimX/.36*160;x.fillStyle='#FFD400';x.beginPath();x.arc(ax,my+17,13,0,TAU);x.fill();x.fillStyle='#fff';x.font='bold 12px monospace';x.fillText('AIM',24,my-8)}
  meterBar(x,374,my,250,34,B.state==='power'?tri(B.t,.85):(B.state==='spin'?B.power:0),{lo:'#00f0ff',hi:'#ff5a00',label:'POWER'});
  meterBar(x,644,my,200,34,B.state==='spin'?tri(B.t,.7):(.5),{lo:'#ff2bd6',hi:'#00f0ff',label:'SPIN  ◀ hook · straight · hook ▶'})}
 x.font='bold 30px system-ui,sans-serif';x.fillStyle=B.lastCol||'#fff';x.shadowColor=B.lastCol||'#fff';x.shadowBlur=10;
 const C=isTouch?'TAP':'CLICK';const msgT=B.state==='idle'?`${C} TO BOWL · ${BW_COST} TOKENS · 3 FRAMES`:B.state==='aim'?(isTouch?'DRAG OR ◀ ▶ TO AIM · TAP = POWER':'AIM WITH A/D OR MOUSE · CLICK = POWER'):B.state==='power'?`${C} TO LOCK POWER`:B.state==='spin'?`${C} TO LOCK SPIN & ROLL`:B.last;
 x.fillText(msgT,24,my+80,W-200);x.shadowBlur=0;
 x.font='bold 20px system-ui,sans-serif';x.fillStyle='#9a7ac0';x.fillText('STRIKE = 10 + next 2 balls · SPARE = 10 + next ball · Stubs = score ÷ 11 + 1 per strike + spare bonus',24,H-22,W-200);
 t.needsUpdate=true};
bwRack();BWL.draw();
if(QS.has('shot'))window.__BOWL={B:BWL,P:BWP,scores:bwScores,pay:bwPay,marks:bwMarks,
 standing:()=>{const o=[];for(let i=0;i<10;i++)if(bwPinStanding(i))o.push(i);return o},
 auto(aim,power,spin){const B=BWL;if(B.state!=='aim'&&B.state!=='power'&&B.state!=='spin')return false;B.aimX=BWC(aim,-.36,.36);B.power=power;B.spin=spin;B.launch();return true}};
