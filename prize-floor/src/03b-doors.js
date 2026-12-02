
// ================= LOBBY DOORWAYS (v0.3.1: themed portals, one per wing) =================
// Static parts are merged per material (bakeDoor) so each doorway costs ~12-16 draw calls.
const DOORFX=[];const VEIL_T={value:0};
const _do=new THREE.Object3D();
function bakeDoor(st){const groups=new Map();
 for(const o of [...st.children]){if(!o.isMesh||o.isInstancedMesh||o.material.transparent)continue;o.updateMatrix();
  let gg=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();gg.applyMatrix4(o.matrix);
  for(const k of Object.keys(gg.attributes))if(k!=='position'&&k!=='normal'&&k!=='uv')gg.deleteAttribute(k);
  if(!gg.attributes.uv)gg.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(gg.attributes.position.count*2),2));
  gg.clearGroups();if(!groups.has(o.material))groups.set(o.material,[]);groups.get(o.material).push(gg);st.remove(o);o.geometry.dispose()}
 for(const [mat,gs] of groups){const m=new THREE.Mesh(mergeGeometries(gs),mat);m.receiveShadow=true;st.add(m)}return st}
function doorBase(w){const g=new THREE.Group();g.position.set(w.x,0,w.side*6.98);g.rotation.y=w.side<0?0:Math.PI;lobby.add(g);g.updateMatrixWorld(true);w.lobbyDoor=g;const st=new THREE.Group();g.add(st);return{g,st}}
function dblock(g,x0,x1,z0,z1){const a=new THREE.Vector3(x0,0,z0).applyMatrix4(g.matrixWorld),b=new THREE.Vector3(x1,0,z1).applyMatrix4(g.matrixWorld);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
function fxMat(o){o.userData.noAO=true;return o}
// bulbs along a polyline, animated by the shared CHASE updater
function chasePath(parent,pts,{step=.16,z=0,cols=[0xffd400,0xff2bd6,0x00f0ff],size=.035}={}){const P=[];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.round(L/step));for(let k=0;k<n;k++)P.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}P.push(pts[pts.length-1]);
 const im=new THREE.InstancedMesh(new THREE.SphereGeometry(size,8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),P.length);const g=new THREE.Group();g.position.z=z;parent.add(g);g.add(im);const m4=new THREE.Matrix4();
 P.forEach((p,i)=>{m4.makeTranslation(p[0],p[1],0);im.setMatrixAt(i,m4);im.setColorAt(i,new THREE.Color(0))});im.userData.noAO=true;CHASE.push({im,per:P.length,cols:cols.map(c=>new THREE.Color(c)),ph:rand(0,10),g});return g}
// shimmering portal veil inside the opening (additive, mostly clear in the middle so you can see the wing)
const VEIL_VS=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const VEIL_FS=`uniform float uT,uStyle,uK;uniform vec3 uC,uC2;uniform vec2 uSize;varying vec2 vUv;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 p=vUv*uSize;float e=min(min(p.x,uSize.x-p.x),uSize.y-p.y);
 float edge=exp(-e*9.);float base=exp(-p.y*6.)*.12;float pat=0.;vec3 col=uC;int s=int(uStyle+.5);
 if(s==0){vec2 q=floor(vec2(p.x*70.,p.y*50.));float n=h(q+floor(uT*24.));float band=smoothstep(.08,0.,abs(fract(p.y*.3-uT*.4)-.5));pat=n*n*.35+band*.3;col=mix(uC,uC2,step(.85,h(vec2(floor(p.y*9.),floor(uT*7.)))));}
 else if(s==1){vec2 r=vec2(1.,1.732);vec2 q=p*4.2;vec2 a=mod(q,r)-r*.5;vec2 b=mod(q-r*.5,r)-r*.5;vec2 g=dot(a,a)<dot(b,b)?a:b;float hd=max(dot(abs(g),vec2(.5,.866)),abs(g.x));vec2 id=q-g;float wave=.5+.5*sin(id.y*.9+id.x*.4-uT*2.2);pat=smoothstep(.40,.48,hd)*(.25+.9*pow(wave,3.));col=mix(uC,uC2,wave*.5);}
 else if(s==2){vec2 q=p*7.;vec2 c=floor(q),f=fract(q)-.5;float tw=pow(.5+.5*sin(uT*3.+h(c)*40.),10.);float st=smoothstep(.05,0.,abs(f.x))*smoothstep(.35,0.,abs(f.y))+smoothstep(.05,0.,abs(f.y))*smoothstep(.35,0.,abs(f.x));float sw=smoothstep(.12,0.,abs(fract((p.x+p.y)*.18-uT*.35)-.5));pat=tw*st*2.5+sw*.35;col=mix(uC,uC2,h(c));}
 else if(s==3){float row=floor(p.y*18.);float n=h(vec2(row,3.));float sk=fract(p.x*.25*(1.+n)-uT*(.5+n*.9)+n*7.);pat=pow(sk,14.)*1.2*step(.45,n);col=mix(uC,uC2,n);}
 else if(s==4){col=mix(uC,uC2,vUv.y);pat=.35*step(.6,fract(p.y*12.-uT*.7));}
 else {vec2 q=vec2(p.x*5.,p.y*5.-uT*.7);vec2 c=floor(q),f=fract(q)-.5;vec2 o=vec2(h(c),h(c+3.1))-.5;float m=smoothstep(.09,0.,length(f-o*.6))*step(.62,h(c+9.7))*(.6+.4*sin(uT*4.+h(c)*20.));float fog=(.5+.5*sin(p.x*2.2+uT*.5+sin(p.y*3.-uT*.4)))*exp(-p.y*1.5)*exp(-e*2.5)*.35;pat=m*2.2;col=uC;edge*=1.;base+=fog;col=mix(uC2,uC,clamp(m*3.,0.,1.));}
 float a=(edge+base+pat*exp(-e*4.5)*.9)*uK;gl_FragColor=vec4(col*a,1.);}`;
function veil(g,style,c1,c2,k=1){const m=new THREE.ShaderMaterial({uniforms:{uT:VEIL_T,uStyle:{value:style},uK:{value:k},uC:{value:new THREE.Color(c1)},uC2:{value:new THREE.Color(c2)},uSize:{value:new THREE.Vector2(3,3.2)}},vertexShader:VEIL_VS,fragmentShader:VEIL_FS,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false});
 const v=new THREE.Mesh(new THREE.PlaneGeometry(3,3.2),m);v.position.set(0,1.6,-.1);fxMat(v);g.add(v);return v}
// floor decals: an alpha "carpet" and an additive glow layer, both leading into the doorway
function floorDecal(g,tex,{w=3.4,d=3.2,add=false,boost=1,y=.009}={}){const m=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,blending:add?THREE.AdditiveBlending:THREE.NormalBlending});m.color.setScalar(boost);
 const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),m);p.rotation.x=-Math.PI/2;p.position.set(0,y,d/2+.05);p.renderOrder=add?1:0;fxMat(p);g.add(p);return p}
function glowPool(x,col,{arrows=0}={}){const W=512,H=512;const g=x.createRadialGradient(W/2,0,10,W/2,0,H*.95);const c=new THREE.Color(col);const rgb=`${c.r*255|0},${c.g*255|0},${c.b*255|0}`;g.addColorStop(0,`rgba(${rgb},.42)`);g.addColorStop(.45,`rgba(${rgb},.1)`);g.addColorStop(1,`rgba(${rgb},0)`);x.fillStyle=g;x.fillRect(0,0,W,H);
 x.fillStyle=`rgba(${rgb},.9)`;x.fillRect(16,0,W-32,10)}
function fadeFar(x,W,H){x.globalCompositeOperation='destination-in';const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(.7,'rgba(0,0,0,.9)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,W,H);const s=x.createLinearGradient(0,0,W,0);s.addColorStop(0,'rgba(0,0,0,0)');s.addColorStop(.06,'rgba(0,0,0,1)');s.addColorStop(.94,'rgba(0,0,0,1)');s.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=s;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over'}
function fitFont(x,text,maxW,size,face){let fs=size;x.font=`${fs}px ${face}`;while(x.measureText(text).width>maxW&&fs>14){fs-=2;x.font=`${fs}px ${face}`}return fs}
const IMPACT='Impact,"Arial Black",sans-serif';
function glowText(x,t,cx,cy,col,glow,blur=24){x.save();x.shadowColor=glow;x.shadowBlur=blur;x.fillStyle=glow;x.fillText(t,cx+3,cy+2);x.shadowBlur=blur*.5;x.fillStyle=col;x.fillText(t,cx,cy);x.restore()}
function flick(mat,base,{rate=.02,dim=.25}={}){return ()=>{mat.color.copy(base).multiplyScalar(Math.random()<rate?dim:1)}}

// ---------- NO SIGNAL HALL: a wall of stacked static TVs ----------
{const w=WING.signal,{g,st}=doorBase(w);
 [-1,1].forEach(s=>{box(.2,3.32,.34,M.matteBlack,s*1.6,1.66,.13,st);box(.04,3.22,.04,M.neonC,s*1.53,1.61,.31,st);box(.03,3.22,.03,M.neonM,s*1.67,1.61,.31,st)});
 box(3.4,.2,.34,M.matteBlack,0,3.3,.13,st);box(3.06,.04,.04,M.neonC,0,3.22,.31,st);box(3.34,.03,.03,M.neonM,0,3.38,.31,st);
 const tvs=[];[-1,1].forEach(s=>{let y=0;for(let i=0;i<6;i++){const h=rand(.46,.56);tvs.push({x:s*(2.04+rand(-.05,.05)),y:y+h/2,z:.16+rand(-.04,.04),h,ry:rand(-.14,.14)-s*.06,rz:rand(-.035,.035)});y+=h+.01}});
 for(let i=0;i<7;i++){const h=rand(.48,.56);tvs.push({x:-2.04+i*.68,y:3.42+h/2,z:.16+rand(-.04,.04),h,ry:rand(-.12,.12),rz:rand(-.03,.03)})}
 const body=new THREE.InstancedMesh(new RoundedBoxGeometry(.66,1,.5,2,.04),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.45,metalness:.25}),tvs.length);
 const pal=[0x26262c,0x3a3530,0xb8ae96,0x1c2228,0x4a3a36,0x2c3440];
 const kinds=tvs.map((t,i)=>[2,5,9,14,17].includes(i)?1:[3,11,16].includes(i)?2:0);
 const scrG=new THREE.PlaneGeometry(.54,.36);
 const barsT=ctex(64,48,(x)=>{['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*64/7,0,64/7+1,34)});x.fillStyle='#101010';x.fillRect(0,34,64,14);x.fillStyle='#fff';x.fillRect(40,36,12,10)});
 const blueT=ctex(128,96,(x)=>{x.fillStyle='#0a1fd0';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='bold 20px monospace';x.textAlign='center';x.fillText('NO SIGNAL',64,52);x.font='12px monospace';x.fillText('INPUT 3',64,72)});
 const scr=[staticTex,barsT,blueT].map((t,k)=>{const m=new THREE.InstancedMesh(scrG,new THREE.MeshBasicMaterial({map:t,color:0xffffff,fog:false}),kinds.filter(v=>v===k).length);m.userData.noAO=true;m.userData.n=0;g.add(m);return m});
 tvs.forEach((t,i)=>{_do.position.set(t.x,t.y,t.z);_do.rotation.set(0,t.ry,t.rz);_do.scale.set(1,t.h,1);_do.updateMatrix();body.setMatrixAt(i,_do.matrix);body.setColorAt(i,new THREE.Color(pal[i%pal.length]));
  _do.scale.set(1,t.h/.5,1);_do.translateZ(.252);_do.updateMatrix();const m=scr[kinds[i]];const k=m.userData.n++;m.setMatrixAt(k,_do.matrix);m.setColorAt(k,new THREE.Color(kinds[i]?1.5:1.3,kinds[i]?1.5:1.3,kinds[i]?1.5:1.45))});
 g.add(body);
 // rabbit ears on the middle top TV
 const top=tvs[12+3];[-1,1].forEach(s=>{const a=cyl(.008,.7,M.chrome,top.x+s*.16,top.y+top.h/2+.3,top.z,st,6);a.rotation.z=-s*.45});cyl(.06,.05,M.matteBlack,top.x,top.y+top.h/2+.025,top.z,st,12);
 // glitch marquee
 const signT=ctex(1024,256,(x,W,H)=>{x.fillStyle='rgba(4,6,12,.92)';x.beginPath();x.roundRect(8,8,W-16,H-16,26);x.fill();x.strokeStyle='#00f0ff';x.lineWidth=6;x.stroke();
  x.textAlign='center';x.textBaseline='middle';fitFont(x,'NO SIGNAL HALL',W-120,150,IMPACT);glowText(x,'NO SIGNAL HALL',W/2,H*.42,'#e9fdff','#00f0ff',30);
  fitFont(x,"MR. TOASTY'S NO SIGNAL SKULLZ  ·  STATIC SHELF  ·  EXIT DROP",W-90,30,'monospace');x.font='bold '+x.font;x.fillStyle='#ff6b8b';x.fillText("MR. TOASTY'S NO SIGNAL SKULLZ  ·  STATIC SHELF  ·  EXIT DROP",W/2,H*.8);
  for(let y=0;y<H;y+=4){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,y,W,1.5)}});
 rbox(3.95,1.02,.12,M.matteBlack,0,4.36,.22,st,.04);
 const sign=signMesh(signT,3.85,.96,1.5);sign.position.set(0,4.36,.29);g.add(sign);
 const gh=[0xff0040,0x00f0ff].map(c=>{const m=new THREE.Mesh(sign.geometry,new THREE.MeshBasicMaterial({map:signT,color:new THREE.Color(c).multiplyScalar(1.6),transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.position.set(0,4.36,.295);fxMat(m);g.add(m);return m});
 let gt=1,gon=0,ft=0;const sb=sign.material.color.clone();
 DOORFX.push((dt,now)=>{gt-=dt;if(gt<0){gt=rand(1.2,4);gon=rand(.12,.3)}if(gon>0){gon-=dt;gh.forEach((m,i)=>{m.material.opacity=.65;m.position.x=(i?-1:1)*rand(.02,.07);m.position.y=4.36+rand(-.02,.02)});sign.position.x=rand(-.02,.02);sign.material.color.copy(sb).multiplyScalar(Math.random()<.3?.3:1)}else{gh.forEach(m=>m.material.opacity=0);sign.position.x=0;sign.material.color.copy(sb)}
  ft-=dt;if(ft<0){ft=.09;const m=scr[1];m.setColorAt(randi(0,m.count-1),new THREE.Color().setScalar(Math.random()<.25?.15:1.5));m.instanceColor.needsUpdate=true}});
 veil(g,0,0x00f0ff,0xff0040,.7);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.fillStyle='#07080d';x.fillRect(0,0,W,H);const bars=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];bars.forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*W/7,0,W/7+1,60)});x.fillStyle='#1a1a1a';x.fillRect(0,60,W,16);
  x.strokeStyle='#0b3a44';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*64,76);x.lineTo(i*64,H);x.stroke()}for(let j=76;j<H;j+=64){x.beginPath();x.moveTo(0,j);x.lineTo(W,j);x.stroke()}
  x.font='bold 34px monospace';x.textAlign='center';x.fillStyle='#e9fdff';x.fillText('PLEASE STAND BY',W/2,140);fadeFar(x,W,H)}),{d:3});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0x00f0ff);x.strokeStyle='rgba(0,240,255,.95)';x.lineWidth=10;x.lineCap='round';for(let k=0;k<3;k++){const y=200+k*90;x.beginPath();x.moveTo(W/2-60,y+40);x.lineTo(W/2,y);x.lineTo(W/2+60,y+40);x.stroke()}fadeFar(x,W,H)}),{d:3,add:true,boost:1.4,y:.011});
 bakeDoor(st);dblock(g,1.5,2.42,-.2,.45);dblock(g,-2.42,-1.5,-.2,.45)}

// ---------- MR. TOASTY'S CRYPT: stone arch, gold keystone, candles ----------
{const w=WING.crypt,{g,st}=doorBase(w);
 const stoneT=noiseTex(256,256,'#8a8496',34,[1,1],{spots:40,spotCol:'rgba(20,10,30,.18)'});
 const stoneA=new THREE.MeshStandardMaterial({map:stoneT,color:0xb8b2c6,roughness:.92}),stoneB=new THREE.MeshStandardMaterial({map:stoneT,color:0x8a8298,roughness:.95});
 [-1,1].forEach(s=>{box(.86,.24,.72,stoneB,s*1.9,.12,.18,st);for(let i=0;i<5;i++){const h=.47;rbox(.64+rand(-.05,.05),h-.02,.56,i%2?stoneA:stoneB,s*1.9+rand(-.02,.02),.25+h/2+i*h,.18,st,.035)}
  box(.84,.16,.68,stoneA,s*1.9,2.66,.18,st);box(.86,.04,.7,M.gold,s*1.9,2.56,.18,st);box(.04,2.3,.04,M.gold,s*1.56,1.4,.47,st)});
 const R0=1.58,R1=2.12,CY=2.74,N=13;for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI,rm=(R0+R1)/2,key=i===6;const v=rbox(key?.5:.42,key?.68:(R1-R0)-.02,key?.66:.56,key?M.gold:(i%2?stoneA:stoneB),Math.cos(a)*rm,CY+Math.sin(a)*rm+(key?.04:0),key?.22:.18,st,.03);v.rotation.z=a-Math.PI/2}
 const arc=new THREE.Mesh(new THREE.TorusGeometry(R0+.01,.028,8,64,Math.PI),M.gold);arc.position.set(0,CY,.47);st.add(arc);
 const arc2=new THREE.Mesh(new THREE.TorusGeometry(R1-.01,.022,8,64,Math.PI),M.gold);arc2.position.set(0,CY,.47);st.add(arc2);
 // tympanum (dark carved slab above the opening, inside the arch)
 {const a0=Math.asin((3.2-CY)/R0);const sh=new THREE.Shape();sh.moveTo(Math.cos(a0)*R0,3.2);for(let k=0;k<=32;k++){const a=a0+(Math.PI-2*a0)*k/32;sh.lineTo(Math.cos(a)*R0,CY+Math.sin(a)*R0)}sh.lineTo(Math.cos(a0)*R0,3.2);
  const ty=new THREE.Mesh(new THREE.ShapeGeometry(sh,1),new THREE.MeshStandardMaterial({color:0x1a1222,roughness:.8}));ty.position.z=.05;st.add(ty)}
 const signT=ctex(1024,320,(x,W,H)=>{x.textAlign='center';x.textBaseline='middle';x.font=`bold 56px Georgia,serif`;glowText(x,"MR. TOASTY'S",W/2,62,'#ffe9a0','#ff2bd6',18);
  fitFont(x,'CRYPT',W-200,170,'Georgia,"Times New Roman",serif');x.font='bold '+x.font;const gr=x.createLinearGradient(0,100,0,240);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.5,'#ffc832');gr.addColorStop(1,'#a8740a');x.save();x.shadowColor='#ff2bd6';x.shadowBlur=26;x.fillStyle=gr;x.fillText('CRYPT',W/2,172);x.restore();x.strokeStyle='#5a3a00';x.lineWidth=3;x.strokeText('CRYPT',W/2,172);
  x.font='bold 30px Georgia,serif';x.fillStyle='#ffd400';x.fillText('✦  GOLD SHELF  ·  TOAST-O-MATIC  ✦',W/2,282)});
 const sign=signMesh(signT,2.3,.72,1.35);sign.position.set(0,3.7,.08);g.add(sign);
 const skT=ctex(48,48,(x)=>pix(x,TOASTSKULL,0,0,4),{nearest:true});const sk=new THREE.Mesh(new THREE.PlaneGeometry(.34,.34),new THREE.MeshBasicMaterial({map:skT,transparent:true,alphaTest:.5,fog:false}));sk.material.color.setScalar(1.4);sk.position.set(0,CY+(R0+R1)/2+.04,.56);fxMat(sk);g.add(sk);
 // candles: ledges + floor clusters
 const C=[];[-1,1].forEach(s=>{box(.34,.06,.32,stoneB,s*2.38,1.28,.2,st);box(.34,.06,.32,stoneB,s*2.38,2.1,.2,st);
  [[s*2.32,1.31,.18,.22],[s*2.44,1.31,.26,.14],[s*2.36,2.13,.2,.18],[s*1.72,.24,.5,.2],[s*2.06,.24,.48,.13],[s*2.62,0,.62,.62],[s*2.8,0,.4,.44],[s*2.5,0,.82,.32],[s*2.86,0,.8,.24]].forEach(([x,y,z,h])=>C.push({x,y,z,h,ph:rand(0,10)}))});
 const wax=new THREE.InstancedMesh(new THREE.CylinderGeometry(.034,.04,1,10),new THREE.MeshStandardMaterial({color:0xf2e8d0,emissive:0x4a3010,emissiveIntensity:.6,roughness:.6}),C.length);
 const flame=new THREE.InstancedMesh(new THREE.SphereGeometry(.026,8,6),neon(0xffb040,4.5),C.length);flame.userData.noAO=true;
 C.forEach((c,i)=>{_do.position.set(c.x,c.y+c.h/2,c.z);_do.rotation.set(0,0,0);_do.scale.set(c.h>.4?1.5:1,c.h,c.h>.4?1.5:1);_do.updateMatrix();wax.setMatrixAt(i,_do.matrix)});g.add(wax);g.add(flame);
 const setFlames=(now)=>{C.forEach((c,i)=>{const f=1+Math.sin(now*17+c.ph)*.18+Math.sin(now*31+c.ph*2)*.1;_do.position.set(c.x+Math.sin(now*9+c.ph)*.004,c.y+c.h+.04,c.z);_do.rotation.set(0,0,0);_do.scale.set(1,2.3*f,1);_do.updateMatrix();flame.setMatrixAt(i,_do.matrix)});flame.instanceMatrix.needsUpdate=true};setFlames(0);
 DOORFX.push((dt,now)=>setFlames(now));
 veil(g,5,0xffd400,0x7a2cff,.8);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.fillStyle='#120c18';x.fillRect(0,0,W,H);for(let j=0;j<7;j++)for(let i=0;i<5;i++){const cx=60+i*100+(j%2)*50+rand(-10,10),cy=40+j*72+rand(-8,8);x.fillStyle=`rgb(${randi(70,100)},${randi(64,90)},${randi(84,110)})`;x.beginPath();x.roundRect(cx-44+rand(-4,4),cy-30,88+rand(-8,8),58+rand(-6,6),10);x.fill()}
  x.strokeStyle='#ffc832';x.lineWidth=8;x.strokeRect(10,-10,W-20,H+20);x.fillStyle='#ffc832';for(let k=0;k<14;k++){x.beginPath();x.arc(rand(40,W-40),rand(20,H-40),rand(5,9),0,TAU);x.fill()}fadeFar(x,W,H)}),{d:3.2});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0xffd480);const gg=x.createRadialGradient(W/2,0,0,W/2,0,300);gg.addColorStop(0,'rgba(255,43,214,.12)');gg.addColorStop(1,'rgba(255,43,214,0)');x.fillStyle=gg;x.fillRect(0,0,W,H);fadeFar(x,W,H)}),{d:3.2,add:true,boost:1,y:.011});
 bakeDoor(st);dblock(g,1.5,3.0,-.2,.95);dblock(g,-3.0,-1.5,-.2,.95)}

// ---------- MONDAY MOTORS GARAGE: hazard posts, roll-up door, checker flags, beacons ----------
{const w=WING.kart,{g,st}=doorBase(w);
 const hazT=ctex(128,512,(x,W,H)=>{x.fillStyle='#111';x.fillRect(0,0,W,H);x.fillStyle='#FFD400';for(let i=-4;i<20;i++){x.beginPath();x.moveTo(0,i*48);x.lineTo(W,i*48-64);x.lineTo(W,i*48-40);x.lineTo(0,i*48+24);x.fill()}});
 const hazM=new THREE.MeshStandardMaterial({map:hazT,roughness:.5,metalness:.2});
 [-1,1].forEach(s=>{rbox(.42,3.2,.44,hazM,s*1.76,1.6,.2,st,.03);box(.5,.08,.5,M.darkChrome,s*1.76,.04,.2,st)});
 rbox(4.0,.46,.48,M.darkChrome,0,3.43,.2,st,.04);
 const stenT=ctex(1024,96,(x,W,H)=>{x.fillStyle='#16181c';x.fillRect(0,0,W,H);x.fillStyle='#FFD400';fitFont(x,'BAY 01  ·  CLEARANCE 3.2 M  ·  DRIFT SAFELY',W-60,56,IMPACT);x.textAlign='center';x.textBaseline='middle';x.fillText('BAY 01  ·  CLEARANCE 3.2 M  ·  DRIFT SAFELY',W/2,H/2+2)});
 const sten=new THREE.Mesh(new THREE.PlaneGeometry(3.7,.3),new THREE.MeshStandardMaterial({map:stenT,roughness:.6,emissive:0xffffff,emissiveMap:stenT,emissiveIntensity:.25}));sten.position.set(0,3.43,.445);st.add(sten);
 // roll-up door, rolled most of the way up (above head height)
 const corrT=ctex(64,128,(x,W,H)=>{for(let y=0;y<H;y++){const v=128+Math.sin(y/H*TAU*4)*70;x.fillStyle=`rgb(${v},${v},${v+6})`;x.fillRect(0,y,W,1)}});
 box(3.0,.4,.05,new THREE.MeshStandardMaterial({map:corrT,color:0xc8ccd4,metalness:.65,roughness:.4}),0,3.0,-.02,st);box(3.0,.06,.09,M.darkChrome,0,2.8,-.02,st);box(.36,.05,.06,M.plasticY,0,2.77,.04,st);
 // checker-flag marquee with an original MM shield
 const signT=ctex(1024,256,(x,W,H)=>{for(let j=0;j<8;j++)for(let i=0;i<32;i++){x.fillStyle=(i+j)%2?'#f2f2f2':'#0b0b0e';x.fillRect(i*32,j*32,32,32)}
  x.fillStyle='rgba(10,10,14,.94)';x.beginPath();x.roundRect(150,36,W-300,H-72,22);x.fill();x.strokeStyle='#ff8a00';x.lineWidth=6;x.stroke();
  x.save();x.translate(96,H/2);x.fillStyle='#ff5a00';x.strokeStyle='#FFD400';x.lineWidth=6;x.beginPath();x.moveTo(-58,-70);x.lineTo(58,-70);x.lineTo(58,10);x.quadraticCurveTo(58,60,0,82);x.quadraticCurveTo(-58,60,-58,10);x.closePath();x.fill();x.stroke();x.fillStyle='#111';x.font=`64px ${IMPACT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('MM',0,2);x.restore();
  x.save();x.translate(W-96,H/2);x.fillStyle='#ff5a00';x.strokeStyle='#FFD400';x.lineWidth=6;x.beginPath();x.moveTo(-58,-70);x.lineTo(58,-70);x.lineTo(58,10);x.quadraticCurveTo(58,60,0,82);x.quadraticCurveTo(-58,60,-58,10);x.closePath();x.fill();x.stroke();x.fillStyle='#111';x.font=`64px ${IMPACT}`;x.textAlign='center';x.textBaseline='middle';x.fillText('MM',0,2);x.restore();
  x.textAlign='center';x.textBaseline='middle';fitFont(x,'MONDAY MOTORS GARAGE',W-360,104,IMPACT);glowText(x,'MONDAY MOTORS GARAGE',W/2,H*.43,'#FFD400','#ff5a00',22);
  x.font='bold 26px system-ui,sans-serif';x.fillStyle='#e8f6ff';x.fillText('CYBERTOASTER KART  ·  DRIFT DOZER  ·  RALLY',W/2,H*.75)});
 rbox(4.12,1.08,.1,M.darkChrome,0,4.3,.24,st,.03);const sign=signMesh(signT,4.0,1.0,1.35);sign.position.set(0,4.3,.3);g.add(sign);
 const flagT=ctex(128,96,(x)=>{for(let j=0;j<6;j++)for(let i=0;i<8;i++){x.fillStyle=(i+j)%2?'#f4f4f4':'#0c0c0c';x.fillRect(i*16,j*16,16,16)}});
 const flagM=new THREE.MeshStandardMaterial({map:flagT,side:THREE.DoubleSide,roughness:.7,emissive:0xffffff,emissiveMap:flagT,emissiveIntensity:.15});const flags=[];
 [-1,1].forEach(s=>{const pole=cyl(.014,.9,M.chrome,s*2.42,4.15,.32,st,8);pole.rotation.z=s*.5;const fg=new THREE.Group();fg.position.set(s*2.42+s*Math.sin(.5)*-.42,4.15+Math.cos(.5)*.42,.32);fg.rotation.z=s*.5;g.add(fg);const f=new THREE.Mesh(new THREE.PlaneGeometry(.5,.34,6,1),flagM);f.position.set(s*.26,-.17,0);fg.add(f);flags.push({fg,s,f})});
 // amber beacons on the header + amber/white chase down the posts
 const beaconM=neon(0xff8a00,3);const bc=beaconM.color.clone();[-1,1].forEach(s=>{cyl(.08,.06,M.matteBlack,s*1.76,3.69,.2,st,16);const d=new THREE.Mesh(new THREE.SphereGeometry(.085,16,10,0,TAU,0,Math.PI/2),beaconM);d.position.set(s*1.76,3.72,.2);g.add(d)});
 [-1,1].forEach(s=>chasePath(g,[[s*1.76,.25],[s*1.76,3.0]],{z:.43,step:.14,cols:[0xff8a00,0xfff4e0],size:.03}));
 // props: tire stack + traffic cone
 [0,1,2].forEach(i=>{const t=new THREE.Mesh(new THREE.TorusGeometry(.26,.11,10,22),M.rubber);t.rotation.x=Math.PI/2;t.position.set(2.72+rand(-.02,.02),.11+i*.22,.62);st.add(t)});
 {const c=new THREE.Mesh(new THREE.ConeGeometry(.15,.52,18),painted(0xff5a00,{rough:.5}));c.position.set(-2.7,.3,.62);st.add(c);const b=new THREE.Mesh(new THREE.CylinderGeometry(.088,.11,.08,18),M.plasticW);b.position.set(-2.7,.3,.62);st.add(b);box(.36,.04,.36,painted(0xff5a00,{rough:.5}),-2.7,.02,.62,st)}
 DOORFX.push((dt,now)=>{const k=Math.max(0,Math.sin(now*6));beaconM.color.copy(bc).multiplyScalar(.25+k*1.4);flags.forEach((f,i)=>{f.f.rotation.y=Math.sin(now*3.2+i*2)*.35;f.fg.rotation.x=Math.sin(now*2.1+i)*.08})});
 veil(g,3,0xff8a00,0xFFD400,.7);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.fillStyle='#17171b';x.fillRect(0,0,W,H);for(let i=0;i<400;i++){x.fillStyle=`rgba(255,255,255,${rand(.01,.05)})`;x.fillRect(rand(0,W),rand(0,H),rand(1,4),rand(1,4))}
  for(let j=0;j<2;j++)for(let i=0;i<16;i++){x.fillStyle=(i+j)%2?'#eee':'#111';x.fillRect(i*32,8+j*32,32,32)}
  x.strokeStyle='rgba(0,0,0,.6)';x.lineWidth=34;[[150,-80],[362,80]].forEach(([x0,b])=>{x.beginPath();x.moveTo(x0,90);x.bezierCurveTo(x0+b,250,x0-b,380,x0+b*.4,H);x.stroke()});
  x.setLineDash([22,14]);x.strokeStyle='rgba(20,20,20,.9)';x.lineWidth=4;[[150,-80],[362,80]].forEach(([x0,b])=>{x.beginPath();x.moveTo(x0,90);x.bezierCurveTo(x0+b,250,x0-b,380,x0+b*.4,H);x.stroke()});x.setLineDash([]);fadeFar(x,W,H)}),{d:3.1});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0xffc850);x.fillStyle='rgba(255,212,0,.9)';[24,W-34].forEach(px=>{for(let y=90;y<H;y+=46)x.fillRect(px,y,10,26)});fadeFar(x,W,H)}),{d:3.1,add:true,boost:1,y:.011});
 bakeDoor(st);dblock(g,1.5,3.05,-.2,.95);dblock(g,-3.0,-1.5,-.2,.9)}

// ---------- CRUMB WORKSHOP: a giant cardboard box with honeycomb and bees ----------
{const w=WING.crumb,{g,st}=doorBase(w);
 const cardT=ctex(256,256,(x,W,H)=>{x.fillStyle='#b98a52';x.fillRect(0,0,W,H);for(let i=0;i<W;i+=6){x.fillStyle='rgba(90,55,20,.10)';x.fillRect(i,0,2,H)}for(let i=0;i<10;i++){x.fillStyle=`rgba(80,45,10,${rand(.04,.1)})`;x.beginPath();x.ellipse(rand(0,W),rand(0,H),rand(10,40),rand(6,22),rand(0,3),0,TAU);x.fill()}
  x.fillStyle='rgba(40,20,5,.75)';x.font='bold 22px sans-serif';x.textAlign='center';x.save();x.translate(W/2,H/2);x.rotate(-Math.PI/2);x.fillText('↑ THIS SIDE UP ↑',0,-60);x.fillText('FRAGILE · CRUMBS',0,10);x.fillText('KEEP DRY',0,70);x.restore()});
 const cardM=new THREE.MeshStandardMaterial({map:cardT,roughness:.95}),tapeM=painted(0xd8b47a,{rough:.25,clear:.9});
 [-1,1].forEach(s=>{box(.5,3.3,.36,cardM,s*1.76,1.65,.16,st);box(.53,.16,.38,tapeM,s*1.76,2.4,.16,st);
  const a=.62,fl=box(.86,3.1,.03,cardM,0,1.58,0,st);fl.position.set(s*2.0+s*Math.cos(a)*.43,1.6,.33+Math.sin(a)*.43);fl.rotation.y=-s*a});
 box(4.02,.52,.36,cardM,0,3.46,.16,st);box(.24,.54,.38,tapeM,0,3.46,.16,st);
 {const a=.5,h=.42,f=box(4.0,h,.03,cardM,0,0,0,st);f.position.set(0,3.72+Math.cos(a)*h/2,.33+Math.sin(a)*h/2);f.rotation.x=a}
 // honeycomb clusters
 const R=.15,cells=[];const hexAt=(cx,cy,rad)=>{for(let r=-rad;r<=rad;r++)for(let q=-rad;q<=rad;q++){if(Math.abs(q+r)>rad)continue;cells.push([cx+Math.sqrt(3)*R*(q+r/2),cy+1.5*R*r])}};
 hexAt(2.05,3.55,2);hexAt(-2.25,.55,1);hexAt(-2.0,3.75,1);
 const honey=cells.filter((c,i)=>i%4!==1),full=cells.filter((c,i)=>i%4===1);
 const hexG=new THREE.CylinderGeometry(R*.97,R*.97,.16,6);hexG.rotateX(Math.PI/2);hexG.rotateZ(Math.PI/6);
 const hm=new THREE.InstancedMesh(hexG,new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.1,emissive:0x5a3000,emissiveIntensity:.6}),honey.length);
 honey.forEach((c,i)=>{_do.position.set(c[0],c[1],.38+rand(-.02,.03));_do.rotation.set(0,0,0);_do.scale.setScalar(1);_do.updateMatrix();hm.setMatrixAt(i,_do.matrix);hm.setColorAt(i,new THREE.Color(pick([0xd9a25a,0xe8b45a,0xc88a30,0xf6d36b])))});g.add(hm);
 const hf=new THREE.InstancedMesh(hexG,neon(0xffb020,2.2),full.length);hf.userData.noAO=true;full.forEach((c,i)=>{_do.position.set(c[0],c[1],.4);_do.updateMatrix();hf.setMatrixAt(i,_do.matrix)});g.add(hf);
 // bees
 const NB=6,beeT=ctex(64,32,(x)=>{x.fillStyle='#ffd400';x.fillRect(0,0,64,32);x.fillStyle='#111';[14,30,46].forEach(px=>x.fillRect(px,0,8,32))});
 const bees=new THREE.InstancedMesh(new THREE.SphereGeometry(.05,12,8),new THREE.MeshStandardMaterial({map:beeT,roughness:.5}),NB);const wingsI=new THREE.InstancedMesh(new THREE.PlaneGeometry(.07,.045),new THREE.MeshBasicMaterial({color:0xeafcff,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false}),NB*2);wingsI.userData.noAO=true;g.add(bees);g.add(wingsI);
 const BP=[...Array(NB)].map((_,i)=>({cx:rand(-1.6,1.6),cy:rand(2.4,3.9),ax:rand(.5,1.2),ay:rand(.2,.45),w:rand(.6,1.1),ph:rand(0,TAU)}));
 const setBees=(now)=>{BP.forEach((b,i)=>{const t=now*b.w+b.ph;const x=b.cx+Math.sin(t)*b.ax,y=b.cy+Math.sin(t*2.1)*b.ay,z=.75+Math.sin(t*1.3)*.25;const dx=Math.cos(t)*b.ax;_do.position.set(x,y,z);_do.rotation.set(0,dx>0?0:Math.PI,Math.sin(t*2.1)*.3);_do.scale.set(1.45,1,1);_do.updateMatrix();bees.setMatrixAt(i,_do.matrix);
  const fl=Math.sin(now*60+i)*.6;[-1,1].forEach((s,k)=>{_do.position.set(x,y+.045,z+s*.025);_do.rotation.set(Math.PI/2+s*(.4+fl),0,0);_do.scale.setScalar(1);_do.updateMatrix();wingsI.setMatrixAt(i*2+k,_do.matrix)})});bees.instanceMatrix.needsUpdate=true;wingsI.instanceMatrix.needsUpdate=true};setBees(0);
 // hand-lettered cardboard sign + warm string lights
 const signT=ctex(1024,300,(x,W,H)=>{x.fillStyle='#c79a5e';x.beginPath();x.moveTo(20,30);x.lineTo(W-30,14);x.lineTo(W-14,H-40);x.lineTo(40,H-18);x.closePath();x.fill();for(let i=0;i<W;i+=7){x.fillStyle='rgba(90,55,20,.08)';x.fillRect(i,0,2,H)}x.strokeStyle='#7a4f20';x.lineWidth=5;x.stroke();
  x.fillStyle='rgba(216,180,122,.85)';x.fillRect(60,6,120,40);x.fillRect(W-190,0,120,40);
  x.textAlign='center';x.textBaseline='middle';fitFont(x,'CRUMB WORKSHOP',W-140,130,'"Comic Sans MS","Marker Felt",'+IMPACT);x.lineJoin='round';x.strokeStyle='#ffcf5a';x.lineWidth=12;x.strokeText('CRUMB WORKSHOP',W/2,H*.43);x.fillStyle='#1a1008';x.fillText('CRUMB WORKSHOP',W/2,H*.43);
  x.font='bold 30px "Comic Sans MS",sans-serif';x.fillStyle='#3a2208';x.fillText('SKULLZ: CRUMB DUNGEON  ·  HIVE DOZER  ·  LANE SLIDE',W/2,H*.78);
  x.save();x.translate(W-120,H*.4);x.fillStyle='#ffd400';x.beginPath();x.ellipse(0,0,26,18,0,0,TAU);x.fill();x.fillStyle='#111';x.fillRect(-8,-18,7,36);x.fillRect(6,-17,7,34);x.fillStyle='rgba(230,250,255,.8)';x.beginPath();x.ellipse(-4,-24,12,8,-.4,0,TAU);x.fill();x.restore()});
 const sign=new THREE.Mesh(new THREE.PlaneGeometry(3.3,.97),new THREE.MeshStandardMaterial({map:signT,transparent:true,alphaTest:.3,roughness:.9,emissive:0xffffff,emissiveMap:signT,emissiveIntensity:.35}));sign.position.set(0,4.4,.92);sign.rotation.z=-.03;fxMat(sign);g.add(sign);
 [-1.4,1.4].forEach(x=>cyl(.006,.2,M.black,x,4.98,.92,st,4));
 const sag=[];for(let i=0;i<=16;i++){const t=i/16;sag.push([-2.1+4.2*t,3.78-Math.sin(t*Math.PI)*.22])}chasePath(g,sag,{z:.36,step:.15,cols:[0xffb040,0xfff0c0,0xff8a00],size:.03});
 DOORFX.push((dt,now)=>setBees(now));
 veil(g,1,0xffb020,0xff7a00,.7);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='rgba(185,138,82,.95)';x.beginPath();x.moveTo(W/2-120,40);x.lineTo(W/2+120,40);x.lineTo(W/2+120,300);x.lineTo(W/2+200,300);x.lineTo(W/2,470);x.lineTo(W/2-200,300);x.lineTo(W/2-120,300);x.closePath();x.fill();x.fillStyle='rgba(216,180,122,.9)';x.fillRect(W/2-150,120,300,34);x.fillRect(W/2-150,240,300,34);
  x.fillStyle='#1a1008';x.font='bold 40px "Comic Sans MS",sans-serif';x.textAlign='center';x.fillText('WORKSHOP',W/2,210);for(let i=0;i<70;i++){x.fillStyle=pick(['#8a5a1c','#c88a30','#6a4010']);x.beginPath();x.arc(rand(20,W-20),rand(10,H-10),rand(3,8),0,TAU);x.fill()}fadeFar(x,W,H)}),{d:3});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0xffd060);fadeFar(x,W,H)}),{d:3,add:true,boost:1.2,y:.011});
 bakeDoor(st);dblock(g,1.5,2.75,-.2,.85);dblock(g,-2.75,-1.5,-.2,.85)}

// ---------- THE TOASTER PIT: casino neon, chase bulbs, the Breadlord's crowned toaster ----------
{const w=WING.pit,{g,st}=doorBase(w);
 [-1,1].forEach(s=>{rbox(.72,3.3,.3,M.black,s*1.87,1.65,.12,st,.04);box(.04,3.24,.05,M.gold,s*1.53,1.62,.28,st);box(.04,3.3,.05,M.gold,s*2.21,1.65,.28,st)});
 rbox(4.5,.94,.3,M.black,0,3.66,.12,st,.05);box(3.1,.04,.05,M.gold,0,3.22,.28,st);box(4.46,.04,.05,M.gold,0,4.11,.28,st);
 chasePath(g,[[-1.66,.12],[-1.66,3.34],[1.66,3.34],[1.66,.12]],{z:.29,step:.155,cols:[0xffd400,0xff5a00,0xfff4e0]});
 chasePath(g,[[-2.1,.12],[-2.1,4.04],[2.1,4.04],[2.1,.12]],{z:.29,step:.155,cols:[0xff5a00,0xffd400,0xff2bd6]});
 const tubeM=[0xff2bd6,0xff5a00,0xffd400].map(c=>neon(c,2.6)),tubeB=tubeM.map(m=>m.color.clone());
 [-1,1].forEach(s=>[0,1,2].forEach(k=>{cyl(.026,2.5,tubeM[k],s*(1.75+k*.12),1.6,.3,st,8)}));
 const signT=ctex(1024,200,(x,W,H)=>{x.textAlign='center';x.textBaseline='middle';fitFont(x,'THE TOASTER PIT',W-60,130,IMPACT);const gr=x.createLinearGradient(0,20,0,140);gr.addColorStop(0,'#fff3b0');gr.addColorStop(.55,'#ffb000');gr.addColorStop(1,'#ff5a00');x.save();x.shadowColor='#ff5a00';x.shadowBlur=30;x.fillStyle=gr;x.fillText('THE TOASTER PIT',W/2,H*.4);x.restore();
  x.font='bold 34px system-ui,sans-serif';x.fillStyle='#ff9be8';x.fillText("★  THE BREADLORD'S BASEMENT  ★",W/2,H*.84)});
 const sign=signMesh(signT,4.1,.8,1.5);sign.position.set(0,3.67,.285);g.add(sign);
 // the Breadlord's crowned toaster (slowly turning)
 const em=new THREE.Group();em.position.set(0,4.12,.12);g.add(em);
 rbox(.62,.4,.34,M.chrome,0,.2,0,em,.09);[-.08,.08].forEach(z=>box(.4,.02,.05,M.black,0,.405,z,em));box(.06,.12,.05,M.black,.33,.25,0,em);
 const crown=new THREE.Group();crown.position.set(0,.46,0);crown.rotation.z=-.12;em.add(crown);
 const band=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,.08,20,1,true),M.gold);crown.add(band);
 for(let i=0;i<5;i++){const a=i/5*TAU;const c=new THREE.Mesh(new THREE.ConeGeometry(.045,.13,8),M.gold);c.position.set(Math.cos(a)*.16,.1,Math.sin(a)*.16);crown.add(c);const gem=new THREE.Mesh(new THREE.SphereGeometry(.02,8,6),i%2?M.neonM:M.neonC);gem.position.set(Math.cos(a)*.17,.17,Math.sin(a)*.17);crown.add(gem)}
 // giant token stacks
 const CH=[];[[2.6,.55,9],[2.95,.95,5],[-2.62,.55,7],[-2.95,.95,11]].forEach(([x,z,n])=>{for(let i=0;i<n;i++)CH.push([x+rand(-.015,.015),.03+i*.062,z,i])});
 const chips=new THREE.InstancedMesh(new THREE.CylinderGeometry(.2,.2,.055,28),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.2}),CH.length);
 CH.forEach((c,i)=>{_do.position.set(c[0],c[1],c[2]);_do.rotation.set(0,rand(0,TAU),0);_do.scale.setScalar(1);_do.updateMatrix();chips.setMatrixAt(i,_do.matrix);chips.setColorAt(i,new THREE.Color([0xffc832,0xff5a00,0x7a2cff,0xffc832][c[3]%4]))});g.add(chips);
 DOORFX.push((dt,now)=>{em.rotation.y=Math.sin(now*.7)*.55;const k=Math.floor(now*5)%3;tubeM.forEach((m,i)=>m.color.copy(tubeB[i]).multiplyScalar(i===k?1.5:.45))});
 veil(g,2,0xffb000,0xff5a00,.75);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.clearRect(0,0,W,H);x.fillStyle='#3a1866';x.fillRect(60,0,W-120,H);x.strokeStyle='#ffc832';x.lineWidth=10;x.strokeRect(76,-10,W-152,H+20);x.lineWidth=3;x.strokeRect(92,-10,W-184,H+20);
  x.fillStyle='rgba(255,200,50,.6)';for(let j=0;j<6;j++){const cx=W/2,cy=60+j*80;x.beginPath();x.moveTo(cx,cy-24);x.lineTo(cx+18,cy);x.lineTo(cx,cy+24);x.lineTo(cx-18,cy);x.closePath();x.fill()}fadeFar(x,W,H)}),{d:3.2});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0xffd870);fadeFar(x,W,H)}),{d:3.2,add:true,boost:1,y:.011});
 bakeDoor(st);bakeDoor(em);dblock(g,1.5,3.2,-.2,1.2);dblock(g,-3.2,-1.5,-.2,1.2)}

// ---------- BURNT OFFERINGS DINER: chrome stadium frame, checker tile, neon script ----------
{const w=WING.diner,{g,st}=doorBase(w);
 const chk=ctex(64,64,(x)=>{x.fillStyle='#f2ecd6';x.fillRect(0,0,64,64);x.fillStyle='#111';x.fillRect(0,0,32,32);x.fillRect(32,32,32,32)},{rep:[1,1]});chk.repeat.set(2,2);
 {const sh=new THREE.Shape();sh.moveTo(-2.7,0);sh.lineTo(-2.7,4.55);sh.lineTo(2.7,4.55);sh.lineTo(2.7,0);sh.lineTo(1.5,0);sh.lineTo(1.5,3.2);sh.lineTo(-1.5,3.2);sh.lineTo(-1.5,0);sh.closePath();
  const p=new THREE.Mesh(new THREE.ShapeGeometry(sh),new THREE.MeshPhysicalMaterial({map:chk,roughness:.25,clearcoat:.8}));p.position.z=.005;st.add(p)}
 const OW=2.08,OH=4.05,RR=.75,IW=1.56,IH=3.28;
 {const sh=new THREE.Shape();sh.moveTo(-OW,0);sh.lineTo(-OW,OH-RR);sh.absarc(-OW+RR,OH-RR,RR,Math.PI,Math.PI/2,true);sh.lineTo(OW-RR,OH);sh.absarc(OW-RR,OH-RR,RR,Math.PI/2,0,true);sh.lineTo(OW,0);sh.lineTo(IW,0);sh.lineTo(IW,IH);sh.lineTo(-IW,IH);sh.lineTo(-IW,0);sh.closePath();
  const fr=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.16,bevelEnabled:true,bevelThickness:.04,bevelSize:.04,bevelSegments:3,curveSegments:16}),M.chrome);fr.position.z=.02;st.add(fr)}
 const tube=(pts,r,mat)=>{const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(p[0],p[1],.27)),false,'centripetal');const m=new THREE.Mesh(new THREE.TubeGeometry(c,160,r,8,false),mat);g.add(m);return m};
 const inner=[];[[-IW-.06,.08],[-IW-.06,IH+.06],[IW+.06,IH+.06],[IW+.06,.08]].forEach((p,i,a)=>{if(i===0){inner.push(p);return}const q=a[i-1];for(let k=1;k<=12;k++)inner.push([q[0]+(p[0]-q[0])*k/12,q[1]+(p[1]-q[1])*k/12])});
 const outer=[];const RO=RR+.07,OX=OW+.07,OY=OH+.07;outer.push([-OX,.08]);outer.push([-OX,OY-RO]);for(let k=1;k<=10;k++){const a=Math.PI-k/10*Math.PI/2;outer.push([-OX+RO+Math.cos(a)*RO,OY-RO+Math.sin(a)*RO])}for(let k=1;k<=10;k++){const a=Math.PI/2-k/10*Math.PI/2;outer.push([OX-RO+Math.cos(a)*RO,OY-RO+Math.sin(a)*RO])}outer.push([OX,.08]);
 const tealM=neon(0x00edff,2.6),pinkM=neon(0xff37cf,2.6);tube(inner,.025,tealM);tube(outer,.028,pinkM);
 const signT=ctex(1024,256,(x,W,H)=>{x.fillStyle='#0b0a12';x.beginPath();x.roundRect(6,6,W-12,H-12,40);x.fill();x.strokeStyle='#e8edf2';x.lineWidth=8;x.stroke();
  x.textAlign='center';x.textBaseline='middle';fitFont(x,'Burnt Offerings',W-120,120,'"Brush Script MT","Segoe Script",cursive,'+IMPACT);x.font='italic bold '+x.font;glowText(x,'Burnt Offerings',W/2,H*.4,'#ffd2f4','#ff37cf',28);
  x.font=`64px ${IMPACT}`;x.letterSpacing='18px';glowText(x,'D I N E R',W/2,H*.78,'#c8fbff','#00edff',22)});
 const sign=signMesh(signT,2.9,.72,1.45);sign.position.set(0,3.66,.24);g.add(sign);
 const openT=ctex(512,128,(x,W,H)=>{x.textAlign='center';x.textBaseline='middle';fitFont(x,'OPEN 24 HRS',W-70,84,IMPACT);glowText(x,'OPEN 24 HRS',W/2,H/2+4,'#fff1c0','#ff5a00',26)});
 const open=signMesh(openT,1.5,.38,1.6);open.position.set(0,4.62,.12);g.add(open);const ob=open.material.color.clone();
 // A-frame chalkboard + chrome stool
 {const bT=ctex(256,320,(x,W,H)=>{x.fillStyle='#1d2420';x.fillRect(0,0,W,H);x.strokeStyle='#b07a3a';x.lineWidth=16;x.strokeRect(0,0,W,H);x.fillStyle='#f4f0e0';x.textAlign='center';x.font='bold 30px "Comic Sans MS",sans-serif';x.fillText("TODAY'S",W/2,62);x.fillText('SPECIAL',W/2,98);x.font='bold 48px "Comic Sans MS",sans-serif';x.fillStyle='#ffd400';x.fillText('TOAST',W/2,170);x.font='bold 24px "Comic Sans MS",sans-serif';x.fillStyle='#ff9be8';x.fillText('(also toast)',W/2,214);x.fillStyle='#9ff6ff';x.fillText('SLICE SHELF ·',W/2,256);x.fillText('REPAIRMAN CRT',W/2,286)});
  const bm=new THREE.MeshStandardMaterial({map:bT,roughness:.9});[-1,1].forEach(s=>{const b=box(.62,.82,.03,bm,2.75,.42,.72+s*.12,st);b.rotation.x=s*.26;if(s<0)b.rotation.y=Math.PI})}
 {cyl(.2,.08,painted(0xff37cf,{rough:.35,clear:.9}),-2.72,.74,.72,st,24);cyl(.21,.02,M.chrome,-2.72,.69,.72,st,24);cyl(.03,.68,M.chrome,-2.72,.35,.72,st,10);cyl(.18,.03,M.chrome,-2.72,.015,.72,st,24);const r=new THREE.Mesh(new THREE.TorusGeometry(.13,.012,6,24),M.chrome);r.rotation.x=Math.PI/2;r.position.set(-2.72,.28,.72);st.add(r)}
 DOORFX.push((dt,now)=>{const on=(now%2.4)<1.9||((now*10|0)%2===0);open.material.color.copy(ob).multiplyScalar(on?1:.2);tealM.color.setRGB(0,2.37*(Math.random()<.015?.3:1),2.6*(Math.random()<.015?.3:1))});
 veil(g,4,0xff37cf,0x00edff,.6);
 floorDecal(g,ctex(512,512,(x,W,H)=>{x.clearRect(0,0,W,H);for(let j=0;j<8;j++)for(let i=0;i<6;i++){x.fillStyle=(i+j)%2?'#efe8d2':'#121014';x.fillRect(76+i*60,j*64,60,64)}x.strokeStyle='#ff37cf';x.lineWidth=10;x.strokeRect(70,-10,372,H+20);fadeFar(x,W,H)}),{d:3});
 floorDecal(g,ctex(512,512,(x,W,H)=>{glowPool(x,0xff9ae8);const gg=x.createRadialGradient(W/2,40,0,W/2,40,240);gg.addColorStop(0,'rgba(0,237,255,.18)');gg.addColorStop(1,'rgba(0,237,255,0)');x.fillStyle=gg;x.fillRect(0,0,W,H);fadeFar(x,W,H)}),{d:3,add:true,boost:1.2,y:.011});
 bakeDoor(st);dblock(g,1.5,3.1,-.2,1.0);dblock(g,-3.0,-1.5,-.2,1.0)}

function updateDoors(dt,now){VEIL_T.value=now;for(const f of DOORFX)f(dt,now)}
