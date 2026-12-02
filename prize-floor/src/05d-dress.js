
// ================= v0.5: MACHINE GRAPHICS PASS =================
// Every machine gets the same hardware kit, fitted to its own cabinet body (auto-detected from its geometry):
// beveled kick plinth + underglow, chrome T-mold front trims with chase LEDs, bulb rows (attract mode), a side-mounted
// token acceptor, original side art, bolts, and glass (with reflections) over every screen/marquee.
// All of it is merged per zone into 4 meshes (hardware / lights / side art / glass) to keep draw calls flat.
const DRESS_CFG={
 toastomatic:{a:0xff5a00,b:0xffd400},goldshelf:{a:0xffd400,b:0xff2bd6},critter:{a:0x7cff4a,b:0xffd400},gravegrabber:{a:0xff2bd6,b:0x00f0ff},
 staticshelf:{a:0x00f0ff,b:0xff0040},exitdrop:{a:0x00f0ff,b:0xffffff},whackaglitch:{a:0xff2bd6,b:0x00f0ff},rerun:{a:0x00f0ff,b:0xffd400},
 driftdozer:{a:0xffd400,b:0xff5a00},rally:{a:0xff8a00,b:0x00f0ff},lakejump:{a:0xffd400,b:0x00b0ff},derby:{a:0xff5a00,b:0xffd400},
 hivedozer:{a:0xffd400,b:0xd9a25a},laneslide:{a:0xf6d36b,b:0xff2bd6},crumbstacker:{a:0x3cff9a,b:0xf6d36b},capsule:{a:0xff2bd6,b:0x3cff9a},
 sliceshelf:{a:0xff37cf,b:0x00edff},repairman:{a:0x00edff,b:0xff37cf},tipjar:{a:0xff37cf,b:0xffd400},hockey:{a:0x00edff,b:0xff37cf},
 debtdozer:{a:0xff5a00,b:0xffd400},toasterslot:{a:0xffd400,b:0xff5a00},breadwheel:{a:0xff5a00,b:0xffd400},bell:{a:0xffd400,b:0xff3020}};
const DRESS={zones:{},idx:{},list:[],uS:[],flash:[]};for(let i=0;i<32;i++){DRESS.uS.push(new THREE.Vector2());DRESS.flash.push(0)}
// --- materials
const dressHW=new THREE.MeshPhysicalMaterial({vertexColors:true,roughness:1,metalness:1,clearcoat:.55,clearcoatRoughness:.14,envMapIntensity:1.25});
dressHW.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aRM;varying vec2 vRM;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRM=aRM;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRM;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=vRM.x;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor*=vRM.y;')};
dressHW.customProgramCacheKey=()=>'dressHW5';
const DRESS_T={value:0};
const dressLit=new THREE.ShaderMaterial({uniforms:{uT:DRESS_T,uS:{value:DRESS.uS}},
 vertexShader:`attribute vec3 aCol;attribute vec4 aL;uniform float uT;uniform vec2 uS[32];varying vec3 vC;varying vec3 vN;varying vec3 vV;
 void main(){int mi=int(aL.z+.5);vec2 st=uS[mi];float m=aL.y;float k;float sp=st.x>.5?1.8:1.;
  if(m<.5){k=.9+.1*sin(uT*3.+aL.x*6.2832);}
  else if(m<1.5){float f=fract(aL.x-uT*.85*sp);k=.18+1.5*smoothstep(.62,1.,f)+.6*smoothstep(.95,1.,f);}
  else if(m<2.5){float s=.5+.5*sin(uT*1.7*sp+aL.x*6.2832);k=.3+.9*s*s;}
  else{float f=floor(fract(uT*.55*sp+aL.x)*3.);k=abs(f-mod(aL.w,3.))<.5?1.7:.22;}
  if(st.x>1.5)k=max(k,.95)+.25*sin(uT*9.+aL.x*20.);
  float fl=st.y;k+=fl*2.2*(.6+.4*sin(uT*30.+aL.x*40.));
  vC=mix(aCol,vec3(1.,.92,.7)*length(aCol)*.7,clamp(fl,0.,1.)*.5)*k;
  vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vC;varying vec3 vN;varying vec3 vV;void main(){float r=.55+.45*abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(vC*r,1.);}`});
const streakTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#000';x.fillRect(0,0,w,h);x.globalCompositeOperation='lighter';
 [[.18,60,.55],[.42,22,.35],[.62,90,.22],[.8,14,.4]].forEach(([p,wd,a])=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(Math.max(0,p-.08),'rgba(255,255,255,0)');g.addColorStop(p,`rgba(255,255,255,${a})`);g.addColorStop(Math.min(1,p+.08*(wd/60)),'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
 const v=x.createRadialGradient(w*.3,h*.2,0,w*.3,h*.2,w*.9);v.addColorStop(0,'rgba(255,255,255,.12)');v.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=v;x.fillRect(0,0,w,h)});
const dressGlass=new THREE.MeshPhysicalMaterial({color:0xdff6ff,metalness:0,roughness:.04,transparent:true,opacity:.1,depthWrite:false,envMapIntensity:2.2,clearcoat:1,clearcoatRoughness:0,specularIntensity:1,
 emissive:0xffffff,emissiveMap:streakTex,emissiveIntensity:.32});
// --- geometry accumulation helpers (per zone)
const _dm=new THREE.Matrix4(),_dq=new THREE.Quaternion(),_de=new THREE.Euler(),_dv=new THREE.Vector3(),_ds=new THREE.Vector3(),_dc=new THREE.Color();
function dzone(id){return DRESS.zones[id]||(DRESS.zones[id]={hw:[],lit:[],side:[],glass:[],art:[]})}
function dgeo(geo,M4,keepUV){let g=geo.index?geo.toNonIndexed():geo;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&!(keepUV&&k==='uv'))g.deleteAttribute(k);g.clearGroups();g.applyMatrix4(M4);return g}
function dmat(base,x,y,z,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1){return new THREE.Matrix4().multiplyMatrices(base,_dm.compose(_dv.set(x,y,z),_dq.setFromEuler(_de.set(rx,ry,rz)),_ds.set(sx,sy,sz)))}
function addHW(Z,geo,M4,col,rough,metal){const g=dgeo(geo,M4);const n=g.attributes.position.count;const c=new Float32Array(n*3),rm=new Float32Array(n*2);_dc.set(col);for(let i=0;i<n;i++){c[i*3]=_dc.r;c[i*3+1]=_dc.g;c[i*3+2]=_dc.b;rm[i*2]=rough;rm[i*2+1]=metal}g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('aRM',new THREE.BufferAttribute(rm,2));Z.hw.push(g)}
function addLit(Z,geo,M4,col,k,mode,ph,mi,w=0){const g=dgeo(geo,M4);const n=g.attributes.position.count;const c=new Float32Array(n*3),l=new Float32Array(n*4);_dc.set(col).multiplyScalar(k);for(let i=0;i<n;i++){c[i*3]=_dc.r;c[i*3+1]=_dc.g;c[i*3+2]=_dc.b;l[i*4]=ph;l[i*4+1]=mode;l[i*4+2]=mi;l[i*4+3]=w}g.setAttribute('aCol',new THREE.BufferAttribute(c,3));g.setAttribute('aL',new THREE.BufferAttribute(l,4));Z.lit.push(g)}
const G_BULB=new THREE.SphereGeometry(.017,8,6),G_BULBH=new THREE.SphereGeometry(.026,10,4,0,TAU,0,Math.PI/2),G_LED=new THREE.BoxGeometry(1,1,1),G_BOLT=new THREE.SphereGeometry(.011,6,4,0,TAU,0,Math.PI/2);
// original side art: wing motif + machine name, drawn into a per-zone atlas
function drawSideArt(x,X,Y,W,H,m,cfg){const a='#'+new THREE.Color(cfg.a).getHexString(),b='#'+new THREE.Color(cfg.b).getHexString();const z=m.wing;
 x.save();x.beginPath();x.rect(X,Y,W,H);x.clip();
 const g=x.createLinearGradient(X,Y,X,Y+H);g.addColorStop(0,'#07060c');g.addColorStop(.55,'#0d0a16');g.addColorStop(1,a+'55');x.fillStyle=g;x.fillRect(X,Y,W,H);
 // diagonal racing stripes
 x.globalAlpha=.9;[[0,a,26],[34,b,12],[52,'#ffffff',4]].forEach(([o,c,t])=>{x.fillStyle=c;x.beginPath();x.moveTo(X-20,Y+H*.78+o);x.lineTo(X+W+20,Y+H*.42+o);x.lineTo(X+W+20,Y+H*.42+o+t);x.lineTo(X-20,Y+H*.78+o+t);x.closePath();x.fill()});x.globalAlpha=1;
 // motif sprinkle
 x.globalAlpha=.32;for(let i=0;i<9;i++){const px=X+20+((i*53)%(W-40)),py=Y+30+((i*97)%(H*.42));x.save();x.translate(px,py);x.rotate((i*.7)%1.2-.6);x.strokeStyle=i%2?a:b;x.fillStyle=i%2?a:b;x.lineWidth=4;
  if(z==='signal'||z==='crumb'){pix(x,SKULL,-18,-18,3)}else if(z==='kart'){x.beginPath();x.moveTo(-6,-22);x.lineTo(10,-4);x.lineTo(0,-2);x.lineTo(8,20);x.lineTo(-10,0);x.lineTo(0,-2);x.closePath();x.fill()}
  else if(z==='pit'){x.beginPath();x.moveTo(0,-22);x.quadraticCurveTo(16,-2,8,16);x.quadraticCurveTo(0,24,-8,16);x.quadraticCurveTo(-16,-2,0,-22);x.fill()}
  else{x.beginPath();x.moveTo(-14,18);x.lineTo(-14,-6);x.bezierCurveTo(-22,-10,-20,-22,-6,-20);x.quadraticCurveTo(0,-23,6,-20);x.bezierCurveTo(20,-22,22,-10,14,-6);x.lineTo(14,18);x.closePath();x.stroke()}
  x.restore()}x.globalAlpha=1;
 // vertical machine name
 x.save();x.translate(X+W*.5,Y+H*.47);x.rotate(-Math.PI/2);x.textAlign='center';x.textBaseline='middle';const name=(m.name||m.id).toUpperCase();const fs=fitFont(x,name,H*.82,Math.min(W*.42,96),IMPACT);glowText(x,name,0,0,'#ffffff',a,22);x.restore();
 // chrome frame + scanlines
 x.strokeStyle=b;x.lineWidth=6;x.strokeRect(X+5,Y+5,W-10,H-10);x.strokeStyle='rgba(255,255,255,.35)';x.lineWidth=2;x.strokeRect(X+13,Y+13,W-26,H-26);
 x.fillStyle='rgba(0,0,0,.18)';for(let yy=Y;yy<Y+H;yy+=4)x.fillRect(X,yy,W,1);x.restore()}
function zoneOfObj(o){while(o){for(const k in ZG)if(ZG[k]===o)return k;o=o.parent}return null}
const _bb=new THREE.Box3(),_bi=new THREE.Matrix4(),_bm=new THREE.Matrix4();
function bodyOf(m){// cabinet envelope from the machine's own box-like parts (machine frame)
 m.g.updateMatrixWorld(true);_bi.copy(m.g.matrixWorld).invert();const boxes=[],planes=[];
 m.g.traverse(o=>{if(!o.isMesh||o.isInstancedMesh||!o.geometry||o.userData.noAO)return;const t=o.geometry.type;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();_bb.copy(o.geometry.boundingBox).applyMatrix4(_bm.multiplyMatrices(_bi,o.matrixWorld));
  if(t==='PlaneGeometry'){planes.push(_bb.clone());return}
  if(t!=='BoxGeometry'&&t!=='RoundedBoxGeometry')return;const sz=_bb.getSize(_dv);const v=sz.x*sz.y*sz.z;if(_bb.min.y>.7||v<.015||sz.x<.2||sz.y<.12)return;boxes.push({b:_bb.clone(),v})});
 if(!boxes.length)return{body:null,planes};const U=new THREE.Box3();boxes.forEach(o=>U.union(o.b));
 const F=boxes.filter(o=>o.b.max.z>U.max.z-.04).sort((a,b)=>b.v-a.v)[0];
 const S=[-1,1].map(s=>boxes.filter(o=>s>0?o.b.max.x>U.max.x-.04:o.b.min.x<U.min.x+.04).sort((a,b)=>b.v-a.v)[0]);
 return {body:U,front:F&&F.b,sides:S.map(o=>o&&o.b),planes}}
function freeAt(x,z,own){for(const b of COLL){if(own&&b===own)continue;if(x>b.x0-.02&&x<b.x1+.02&&z>b.z0-.02&&z<b.z1+.02)return false}return true}
function dressMachine(m,mi){const cfg=DRESS_CFG[m.id]||{a:m.w&&m.w.hex||0xffd400,b:0xffffff};let frame,body,planes=[],front=null,sides=[null,null];
 if(m.g){const r=bodyOf(m);body=r.body;planes=r.planes;front=r.front;sides=r.sides||sides;frame=m.g}
 else{// pushers: synthetic frame at the cabinet in the wing
  frame=m.frame;frame.updateMatrixWorld(true);body=new THREE.Box3(new THREE.Vector3(-.6,0,-1.0),new THREE.Vector3(.6,.94,.7))}
 if(body){front=front||body;sides=sides.map(x=>x||body)}
 if(!body)return null;
 const zid=zoneOfObj(frame)||m.wing;const zg=ZG[zid];zg.updateMatrixWorld(true);const Z=dzone(zid);
 const base=new THREE.Matrix4().copy(zg.matrixWorld).invert().multiply(frame.matrixWorld);
 const toW=(x,y,z)=>new THREE.Vector3(x,y,z).applyMatrix4(frame.matrixWorld);
 const bw=body.max.x-body.min.x,bd=body.max.z-body.min.z,cx=(body.max.x+body.min.x)/2,cz=(body.max.z+body.min.z)/2,top=body.max.y,y0=Math.max(0,body.min.y),fz=body.max.z;
 const A=cfg.a,Bc=cfg.b;const n={m,mi,zid};
 // 1. kick plinth (dark chrome, beveled) + underglow strip
 if(y0<.12){addHW(Z,new RoundedBoxGeometry(bw+.06,.08,bd+.06,2,.018),dmat(base,cx,.04,cz),0x1c1f26,.28,.9);
  addHW(Z,new RoundedBoxGeometry(bw+.075,.018,bd+.075,1,.008),dmat(base,cx,.088,cz),0xd8dee6,.16,1);
  addLit(Z,G_LED,dmat(base,cx,.045,fz+.032,0,0,0,bw+.02,.016,.006),A,2.6,2,0,mi);
  [-1,1].forEach(s=>addLit(Z,G_LED,dmat(base,cx+s*(bw/2+.032),.045,cz,0,0,0,.006,.016,bd-.02),A,2.2,2,.5,mi));
  // attract bulbs along the kick
  const nb=Math.max(4,Math.round(bw/.085));for(let i=0;i<nb;i++){const x=cx-bw/2+.04+(bw-.08)*i/(nb-1);addLit(Z,G_BULBH,dmat(base,x,.098,fz+.012),i%2?Bc:A,2.4,3,0,mi,i)}}
 // 2. chrome T-mold front trims + chase LED strips running up them
 const fb=front,fy0=Math.max(0,fb.min.y),fcx=(fb.max.x+fb.min.x)/2,fbw=fb.max.x-fb.min.x,ffz=fb.max.z;const th=Math.min(fb.max.y,2.25)-fy0-.1;if(th>.3){[-1,1].forEach(s=>{const x=fcx+s*(fbw/2+.004);addHW(Z,new THREE.CapsuleGeometry(.013,th,3,8),dmat(base,x,fy0+.05+th/2,ffz-.004),0xe6ebf0,.14,1);
  const ns=Math.max(6,Math.round(th/.07));for(let i=0;i<ns;i++){const y=fy0+.08+(th-.06)*i/(ns-1);addLit(Z,G_LED,dmat(base,x+s*.012,y,ffz-.02,0,0,0,.006,.034,.018),i%2?Bc:A,2.4,1,i/ns,mi)}})}
 // 3. top-edge bulb row (only where nothing sits on the cabinet's front lip)
 {const ft=front.max.y;if(ft<2.3&&ft>.5&&!planes.some(p=>p.min.y<ft+.12&&p.max.y>ft+.01&&p.max.z>ffz-.12)){const nb=Math.max(5,Math.round(fbw/.075));for(let i=0;i<nb;i++){const x=fcx-fbw/2+.03+(fbw-.06)*i/(nb-1);addLit(Z,G_BULB,dmat(base,x,ft+.012,ffz-.025),i%3===0?0xffffff:(i%2?A:Bc),2.6,3,0,mi,i)}
  addHW(Z,new RoundedBoxGeometry(fbw+.02,.022,.05,1,.008),dmat(base,fcx,ft+.002,ffz-.025),0xd8dee6,.16,1)}}
 // 4. side-mounted token acceptor (on whichever side is clear)
 const own=COLL.find(b=>{const c=toW(cx,0,cz);return c.x>b.x0&&c.x<b.x1&&c.z>b.z0&&c.z<b.z1});
 const ay=clamp(Math.min(1.02,top-.22),.55,1.3);let side=0;for(const s of [1,-1]){const p=toW(cx+s*(bw/2+.25),0,fz-.15);if(freeAt(p.x,p.z,own)){side=s;break}}
 if(side&&top>.75){const sx=cx+side*(bw/2+.03),az=fz-.12;const R=side>0?0:Math.PI;
  addHW(Z,new RoundedBoxGeometry(.06,.24,.15,2,.014),dmat(base,sx,ay,az),0xe6ebf0,.12,1);
  addHW(Z,new RoundedBoxGeometry(.012,.07,.045,1,.004),dmat(base,sx+side*.031,ay+.05,az),0x111116,.5,.3);
  addLit(Z,G_LED,dmat(base,sx+side*.034,ay+.05,az,0,0,0,.004,.05,.006),0xff3a20,3,0,0,mi);
  addLit(Z,new THREE.CylinderGeometry(.014,.014,.01,12),dmat(base,sx+side*.033,ay-.05,az,0,0,Math.PI/2),0xffb020,2.4,2,.3,mi);
  addHW(Z,new RoundedBoxGeometry(.02,.04,.07,1,.006),dmat(base,sx+side*.03,ay-.1,az),0x22252c,.35,.8);n.acc=toW(sx,ay,az)}
 // 5. side art + bolts (skip sides that already have art planes)
 [-1,1].forEach(s=>{const SB=sides[s>0?1:0];const sy0=Math.max(0,SB.min.y),Hs=Math.min(SB.max.y-sy0,1.75)-.2,Ws=SB.max.z-SB.min.z-.1;if(Hs<.3||Ws<.25)return;const yc=sy0+.11+Hs/2,szc=(SB.max.z+SB.min.z)/2;{const sxp=s>0?SB.max.x:SB.min.x;if(planes.some(p=>Math.abs((s>0?p.max.x:p.min.x)-sxp)<.05&&(p.max.x-p.min.x)<.05&&(p.max.y-p.min.y)>.3))return;
   const cell=Z.art.length;Z.art.push({m,cfg,ar:Ws/Hs});const g=new THREE.PlaneGeometry(Ws,Hs);g.userData={cell};const M4=dmat(base,sxp+s*.0035,yc,szc,0,s*Math.PI/2,0);Z.side.push({g,M4,cell});
   [[-1,-1],[-1,1],[1,-1],[1,1]].forEach(([u,v])=>addHW(Z,G_BOLT,dmat(base,sxp+s*.004,yc+v*(Hs/2-.035),szc+u*(Ws/2-.035),0,0,-s*Math.PI/2),0xdfe4ea,.2,1))}})
 // 6. glass over screens/marquees (opaque canvas planes)
 if(m.g)m.g.traverse(o=>{if(!o.isMesh||o.geometry.type!=='PlaneGeometry'||!o.material||!o.material.isMeshBasicMaterial||o.material.transparent||!o.material.map||!o.material.map.isCanvasTexture&&!(o.material.map.image instanceof HTMLCanvasElement))return;const p=o.geometry.parameters;if(p.width*p.height<.03||p.width*p.height>1.6)return;
  o.updateMatrixWorld(true);const M4=new THREE.Matrix4().copy(zg.matrixWorld).invert().multiply(o.matrixWorld).multiply(new THREE.Matrix4().makeTranslation(0,0,.012));const g=dgeo(new THREE.PlaneGeometry(p.width*1.03,p.height*1.03),M4,true);Z.glass.push(g);});
 // 7. material polish on this machine's own painted bodies (shared library mats untouched)
 if(m.g){const lib=new Set(Object.values(M));m.g.traverse(o=>{if(!o.isMesh||!o.material||lib.has(o.material))return;const mt=o.material;if(mt.isMeshPhysicalMaterial){mt.clearcoat=Math.max(mt.clearcoat,.65);mt.clearcoatRoughness=Math.min(mt.clearcoatRoughness,.14);mt.envMapIntensity=1.2}else if(mt.isMeshStandardMaterial){mt.envMapIntensity=1.15;if(mt.roughness>.9)mt.roughness=.8}})}
 return n}
{let mi=0;for(const id in MACHINES){const m=MACHINES[id];if(mi>=32)break;const r=dressMachine(m,mi);if(r){DRESS.idx[id]=mi;DRESS.list.push(r);mi++}}
 for(const zid in DRESS.zones){const Z=DRESS.zones[zid],zg=ZG[zid];
  if(Z.hw.length){const mesh=new THREE.Mesh(mergeGeometries(Z.hw),dressHW);mesh.castShadow=false;mesh.receiveShadow=true;zg.add(mesh);Z.hwMesh=mesh}
  if(Z.lit.length){const mesh=new THREE.Mesh(mergeGeometries(Z.lit),dressLit);mesh.userData.noAO=true;zg.add(mesh);Z.litMesh=mesh}
  if(Z.glass.length){const mesh=new THREE.Mesh(mergeGeometries(Z.glass),dressGlass);mesh.userData.noAO=true;mesh.renderOrder=3;zg.add(mesh)}
  if(Z.side.length){// atlas: 4 columns of 256x512 cells
   const cols=4,rows=Math.ceil(Z.art.length/cols),CW=256,CH=512;const tex=ctex(CW*cols,CH*rows,(x)=>{Z.art.forEach((a,i)=>drawSideArt(x,(i%cols)*CW,Math.floor(i/cols)*CH,CW,CH,a.m,a.cfg))});tex.anisotropy=4;
   const gs=Z.side.map(({g,M4,cell})=>{const uv=g.attributes.uv;for(let i=0;i<uv.count;i++){uv.setXY(i,((cell%cols)+uv.getX(i))/cols,1-(Math.floor(cell/cols)+1-uv.getY(i))/rows)}return dgeo(g,M4,true)});
   const mat=new THREE.MeshPhysicalMaterial({map:tex,roughness:.42,metalness:.05,clearcoat:.8,clearcoatRoughness:.1,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.28});
   const mesh=new THREE.Mesh(mergeGeometries(gs),mat);mesh.receiveShadow=true;zg.add(mesh)}}}
// attract-mode state + win flashes
{const _s0=stubs;stubs=function(n,m,...a){_s0(n,m,...a);if(n>0&&m&&DRESS.idx[m.id]!==undefined){const i=DRESS.idx[m.id];DRESS.flash[i]=Math.min(1.4,DRESS.flash[i]+.35+n*.06)}}}
function dressUpdate(dt,now){DRESS_T.value=now;const busy={};if(typeof ALIVE!=='undefined')for(const n of ALIVE.npcs)if(n.state==='play'&&n.goal){busy[n.goal.id]=1;if(n.react==='win'&&n.reactT>1.6){const i=DRESS.idx[n.goal.id];if(i!==undefined)DRESS.flash[i]=Math.max(DRESS.flash[i],.6)}}
 for(const r of DRESS.list){const i=r.mi;DRESS.flash[i]=Math.max(0,DRESS.flash[i]-dt*1.4);const st=play.machine===r.m.id?2:(busy[r.m.id]||(play.target&&play.target.id===r.m.id))?1:0;DRESS.uS[i].set(st,DRESS.flash[i])}}
if(QS.has("shot"))window.__DRESS=DRESS;
