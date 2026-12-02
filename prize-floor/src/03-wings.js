
// ================= WING SHELLS + DECOR =================
function wingShell(w,{floor,wall,ceil,front=null}){const g=w.g;
 const f=new THREE.Mesh(new THREE.PlaneGeometry(10,14.2),floor);f.rotation.x=-Math.PI/2;f.position.set(0,0,-7.1);f.receiveShadow=true;g.add(f);
 const c=new THREE.Mesh(new THREE.PlaneGeometry(10,14.2),ceil);c.rotation.x=Math.PI/2;c.position.set(0,WING_H,-7.1);g.add(c);
 [-1,1].forEach(s=>{const m=box(.4,WING_H,14.4,wall,s*5.0,WING_H/2,-7.2,g);m.receiveShadow=true});
 box(10.4,WING_H,.4,wall,0,WING_H/2,-14.2,g).receiveShadow=true;
 const fm=front||wall;[[-5,-1.5],[1.5,5]].forEach(([a,b])=>box(b-a,WING_H,.06,fm,(a+b)/2,WING_H/2,-.25,g));box(3,WING_H-3.2,.06,fm,0,3.2+(WING_H-3.2)/2,-.25,g);
 wblock(w,-5.6,-4.8,-14.4,0);wblock(w,4.8,5.6,-14.4,0);wblock(w,-5.6,5.6,-14.8,-14.0);
 const back=signMesh(makeSign('BACK TO THE PRIZE FLOOR',{size:80,col:'#00f0ff',glow:'#ff2bd6'}),2.6,.46);back.position.set(0,3.6,-.3);back.rotation.y=Math.PI;g.add(back)}
function artFrame(w,url,x,y,z,ry,sz=1.1,{mat=M.gold,aspect=1,glitch=true,parent=null}={}){const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;(parent||w.g).add(g);
 const W=sz*aspect,H=sz;PAINTINGS.push({g,wing:w.id,url,W,H});rbox(W+.14,H+.14,.07,mat,0,0,0,g,.025);
 const t=typeof url==='number'?artTex(url):imgTex(url,{w:aspect>1?512:256,h:aspect>1?Math.round(512/aspect):256,draw:(x,im,cw,ch)=>{const s=Math.max(cw/im.width,ch/im.height);x.drawImage(im,(cw-im.width*s)/2,(ch-im.height*s)/2,im.width*s,im.height*s)}});
 const p=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.55,roughness:.35}));p.position.z=.04;g.add(p);
 if(glitch){const ghost=(col)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:t,color:col,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}));m.position.z=.045;g.add(m);return m};GLITCH.push({r:ghost(0xff0040),c:ghost(0x00f0ff),t:rand(0,6),on:0,g})}
 return g}
const GLITCH=[];const PAINTINGS=[];
// tiny marker-style drawing helper (wobbly ink)
function wob(x,pts,{close=false,j=2.2,lw=5,col='#111'}={}){x.strokeStyle=col;x.lineWidth=lw;x.lineJoin=x.lineCap='round';x.beginPath();pts.forEach((p,i)=>{const px=p[0]+rand(-j,j),py=p[1]+rand(-j,j);i?x.lineTo(px,py):x.moveTo(px,py)});if(close)x.closePath();x.stroke()}
function wobCircle(x,cx,cy,r,o={}){const pts=[];for(let i=0;i<=24;i++){const a=i/24*TAU;pts.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r])}wob(x,pts,o)}

// ---------- NO SIGNAL HALL ----------
const staticTex=ctex(128,96,()=>{},{nearest:true});
function drawStatic(){const x=staticTex.userData.x;const id=x.createImageData(128,96);const d=id.data;for(let i=0;i<d.length;i+=4){const v=Math.random()*230;d[i]=v;d[i+1]=v;d[i+2]=v+15;d[i+3]=255}x.putImageData(id,0,0);const band=Math.random()*96;x.fillStyle='rgba(255,255,255,.18)';x.fillRect(0,band,128,6);staticTex.needsUpdate=true}
drawStatic();
{const w=WING.signal,g=w.g;
 const fl=ctex(256,256,(x,W,H)=>{x.fillStyle='#05060a';x.fillRect(0,0,W,H);x.strokeStyle='#0b3a44';x.lineWidth=2;for(let i=0;i<=8;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32,H);x.stroke();x.beginPath();x.moveTo(0,i*32);x.lineTo(W,i*32);x.stroke()}x.fillStyle='#00f0ff';for(let i=0;i<12;i++)x.fillRect(randi(0,7)*32+14,randi(0,7)*32+14,4,4)},{rep:[3,4],nearest:true});
 const wl=ctex(128,128,(x,W,H)=>{x.fillStyle='#0a0a0f';x.fillRect(0,0,W,H);for(let i=0;i<14;i++){x.fillStyle=['rgba(255,0,64,.10)','rgba(0,240,255,.10)','rgba(255,255,255,.04)'][i%3];x.fillRect(0,rand(0,H),W,rand(1,4))}},{rep:[6,2]});
 wingShell(w,{floor:new THREE.MeshPhysicalMaterial({map:fl,roughness:.25,metalness:.3,clearcoat:.8,clearcoatRoughness:.2,envMapIntensity:.5}),wall:new THREE.MeshStandardMaterial({map:wl,roughness:.6}),ceil:new THREE.MeshStandardMaterial({color:0x050508,roughness:1})});
 // CRT walls (instanced)
 const tvBody=new RoundedBoxGeometry(.62,.48,.45,2,.05),tvScr=new THREE.PlaneGeometry(.5,.36);
 const spots=[];[-1,1].forEach(s=>{for(let z=-2.2;z>-10.6;z-=.7){if(s>0&&z<-5.2&&z>-9.0)continue;for(let lv=0;lv<4;lv++){if(lv===3&&Math.random()<.4)continue;spots.push([s*4.5,.3+lv*.5,z+rand(-.04,.04),-s*Math.PI/2+rand(-.08,.08)])}}});
 const bodies=new THREE.InstancedMesh(tvBody,painted(0x1a1a20,{rough:.5,clear:.3}),spots.length);
 const scrMats=[new THREE.MeshBasicMaterial({map:staticTex}),new THREE.MeshBasicMaterial({map:ctex(64,48,(x)=>{['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*64/7,0,64/7+1,36)});x.fillStyle='#111';x.fillRect(0,36,64,12)})}),new THREE.MeshBasicMaterial({map:makeSign('NO SIGNAL',{w:256,h:192,size:60,bg:'#000814',col:'#FFD400',glow:'#00f0ff'})})];
 const scr=scrMats.map(m=>new THREE.InstancedMesh(tvScr,m,spots.length));const cnt=[0,0,0];const m4=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1),v=new THREE.Vector3(),off=new THREE.Vector3();
 spots.forEach((s,i)=>{q.setFromEuler(e.set(0,s[3],0));v.set(s[0],s[1]+.24,s[2]);m4.compose(v,q,one);bodies.setMatrixAt(i,m4);const k=Math.random()<.6?0:Math.random()<.5?1:2;off.set(0,0,.228).applyQuaternion(q).add(v);m4.compose(off,q,one);scr[k].setMatrixAt(cnt[k]++,m4)});
 scr.forEach((s,k)=>{s.count=cnt[k];g.add(s);s.material.color.setScalar(1.4)});bodies.castShadow=bodies.receiveShadow=true;g.add(bodies);
 wblock(w,-4.9,-4.1,-10.9,-1.9);wblock(w,4.1,4.9,-5.1,-1.9);wblock(w,4.1,4.9,-10.9,-9.1);
 // EXIT sign + broadcast banner
 const ex=signMesh(makeSign('EXIT',{w:512,h:192,size:150,col:'#FFD400',glow:'#ff5a00',bg:'#0a0800',border:'#FFD400'}),1.4,.52);ex.position.set(0,4.05,-13.98);g.add(ex);
 const nb=signMesh(makeSign('NO SIGNAL',{size:140,col:'#00f0ff',glow:'#ff0040',sub:"MR. TOASTY'S NO SIGNAL SKULLZ · PLEASE STAND BY"}),4,.76);nb.position.set(0,3.35,-13.98);g.add(nb);w.neon=nb;
 artFrame(w,'assets/poster/signal.jpg',-3.0,2.0,-13.97,0,1.05,{aspect:1.6,mat:M.chrome});
 ART.skz.forEach((u,i)=>{const s=i<3?-1:1;artFrame(w,u,s*4.77,3.7,-3.2-(i%3)*3.2,-s*Math.PI/2,.62,{mat:M.chrome})});
 // ceiling tubes
 [-8,-4.5,-11.5].forEach(z=>{const t=cyl(.03,2.2,neon(0xe8fbff,2.4),0,WING_H-.15,z,g,8);t.rotation.z=Math.PI/2;w.tubes=(w.tubes||[]).concat(t)});
 ZSPEC.signal={pts:[WP(w,0x00f0ff,14,-3.2,2.2,-6),WP(w,0xff0040,12,3.2,2.2,-6),WP(w,0xe8fbff,14,0,4.1,-8),WP(w,0xe8fbff,10,0,4.1,-4.5,10,.6),WP(w,0x00f0ff,8,0,2.6,-12.5),WP(w,0xffd400,6,0,3.8,-13.2,6)],
  spot:{c:0xeaf8ff,i:36,p:L2W(w,0,4.4,-10.6),t:L2W(w,0,1,-12.6),a:.55},hemi:[0x40a0c0,0x080410,.35],fog:[0x020407,.04]}}

// ---------- THE CRYPT ----------
{const w=WING.crypt,g=w.g;
 const st=stoneTex();st.repeat.set(5,2.3);const sh=normalFromHeight(stoneHeight(),3,[5,2.3]);
 const cf=noiseTex(128,128,'#1c1a22',22,[5,7],{spots:20});const cfh=normalFromHeight(canvasOf(128,128,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,128,128);x.fillStyle='#000';x.fillRect(0,0,128,3);x.fillRect(0,0,3,128);x.fillRect(0,63,128,3);x.fillRect(63,0,3,128);x.filter='blur(1px)';x.drawImage(x.canvas,0,0)}),2.5,[5,7]);
 wingShell(w,{floor:new THREE.MeshStandardMaterial({map:cf,normalMap:cfh,roughness:.8,metalness:.05}),wall:new THREE.MeshStandardMaterial({map:st,normalMap:sh,roughness:.92}),ceil:new THREE.MeshStandardMaterial({color:0x0d0c10,roughness:1})});
 const pillarT=stoneTex([46,42,52]);pillarT.repeat.set(1,3);const pillarMat=new THREE.MeshStandardMaterial({map:pillarT,normalMap:normalFromHeight(stoneHeight(),3,[1,3]),roughness:.9});
 [-3.6,-7.6,-11].forEach(z=>{[-1,1].forEach(s=>{const x=s*4.3;const p=rbox(.7,WING_H,.7,pillarMat,x,WING_H/2,z,g,.05);p.castShadow=p.receiveShadow=true;blob(1.3,1.3,x,z,g);wblock(w,x-.4,x+.4,z-.4,z+.4)});box(9.2,.35,.6,pillarMat,0,WING_H-.18,z,g)});
 // Coty's skull photos + atlas art
 [[ART.photo[0],-4.77,2.2,-2,1.1],[ART.photo[2],-4.77,2.2,-5.6,1.1],[ART.photo[4],-4.77,2.2,-9.3,1.1],[ART.photo[1],4.77,2.2,-2,-1],[ART.photo[3],4.77,2.4,-9.3,-1],[ART.photo[5],4.77,2.4,-12.4,-1]].forEach(a=>artFrame(w,a[0],a[1],a[2],a[3],-Math.sign(a[1])*Math.PI/2,1.05));
 [[16,-4.77,3.7,-2],[24,-4.77,3.7,-5.6],[30,-4.77,3.7,-9.3],[17,4.77,3.7,-2],[38,4.77,3.7,-5.6],[25,4.77,3.7,-9.3]].forEach(a=>artFrame(w,a[0],a[1],a[2],a[3],-Math.sign(a[1])*Math.PI/2,.6));
 artFrame(w,ART.photo[6],-3.0,2.6,-13.97,0,1.1,{aspect:1});artFrame(w,'assets/poster/crypt.jpg',3.0,2.6,-13.97,0,.95,{aspect:1.88,mat:M.chrome,glitch:false});
 function tombstone(x,z,ry,l1,l2){const t=new THREE.Group();t.position.set(x,0,z);t.rotation.y=ry;g.add(t);
  const shape=new THREE.Shape();shape.moveTo(-.35,0);shape.lineTo(-.35,.6);shape.absarc(0,.6,.35,Math.PI,0,true);shape.lineTo(.35,0);shape.lineTo(-.35,0);
  const sm=new THREE.MeshStandardMaterial({color:0xb8915a,roughness:.95,map:noiseTex(64,64,'#ffffff',50,[1,1])});t.add(new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2}),sm));
  const cr=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.12,bevelEnabled:false}),new THREE.MeshStandardMaterial({color:0x7a4a18,roughness:1}));cr.scale.set(1.12,1.07,1);cr.position.z=-.01;t.add(cr);
  const tx=makeSign(l1,{w:256,h:192,size:40,col:'#2a1606',glow:'rgba(0,0,0,0)',sub:l2,subCol:'#3a2008',font:'bold "Courier New", monospace'});const p=new THREE.Mesh(new THREE.PlaneGeometry(.6,.45),new THREE.MeshStandardMaterial({map:tx,transparent:true,roughness:1}));p.position.set(0,.55,.2);t.add(p);shadowy(t);blob(1,.6,0,.08,t);wblock(w,x-.45,x+.45,z-.35,z+.35)}
 tombstone(-3.4,-5.6,Math.PI/2,'R.I.P. CRUST','he was toast');tombstone(-3.4,-8.6,Math.PI/2,'HERE LIES BAGEL','a hole-y man');tombstone(-3.0,-2.2,Math.PI/2,'BURNT TOO SOON','setting: 9');
 // candles + mist
 w.flames=[];function candles(x,z){for(let i=0;i<3;i++){const h=rand(.15,.35);const cx=x+rand(-.18,.18),cz=z+rand(-.18,.18);cyl(.04,h,painted(0xf2ecd6,{rough:.7,clear:0}),cx,h/2,cz,g,10);const f=new THREE.Mesh(new THREE.SphereGeometry(.025,8,6),M.bulb);f.scale.y=1.8;f.position.set(cx,h+.04,cz);g.add(f);w.flames.push(f)}}
 candles(-4.2,-1.2);candles(4.2,-4.6);candles(-4.2,-12.8);candles(4.3,-12.8);candles(-3.4,-6.9);
 const mistT=ctex(128,64,(x)=>{x.scale(1,.5);const gr=x.createRadialGradient(64,64,4,64,64,64);gr.addColorStop(0,'rgba(200,180,255,.5)');gr.addColorStop(1,'rgba(200,180,255,0)');x.fillStyle=gr;x.fillRect(0,0,128,128)});
 w.mist=[];for(let i=0;i<10;i++){const m=new THREE.Mesh(new THREE.PlaneGeometry(rand(2,3.5),.8),new THREE.MeshBasicMaterial({map:mistT,transparent:true,opacity:.18,depthWrite:false,blending:THREE.AdditiveBlending}));m.position.set(rand(-3.5,3.5),.3,rand(-13,-1.5));m.rotation.y=rand(-.5,.5);m.userData.noAO=true;g.add(m);w.mist.push(m)}
 const n=signMesh(makeSign('THE CRYPT',{size:130,col:'#ff2bd6',glow:'#00f0ff',sub:'WING 2 OF 6 · NOW HAUNTED'}),3.2,.66);n.position.set(0,4.05,-13.97);g.add(n);w.neon=n;
 ZSPEC.crypt={pts:[WP(w,0xff9a40,8,-4.1,.9,-1.2,7,1),WP(w,0xff9a40,8,4.1,.9,-4.6,7,1),WP(w,0x7a2cff,16,0,3.1,-8,14),WP(w,0xffb070,16,0,3.2,-2.5,10),WP(w,0xffd400,2.5,0,2.5,-10.4,4),WP(w,0xffe0a0,8,2.2,2.8,-5.6,7)],
  spot:{c:0xfff0c0,i:32,p:L2W(w,0,4.3,-10.4),t:L2W(w,0,1,-12.6),a:.55},hemi:[0x7060b0,0x140a20,.5],fog:[0x050308,.032]}}

// ---------- MONDAY MOTORS GARAGE ----------
function graffitiTex(seed){return ctex(1024,256,(x,W,H)=>{x.fillStyle='#8b8a86';x.fillRect(0,0,W,H);const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=4){const n=(Math.random()-.5)*26;id.data[i]+=n;id.data[i+1]+=n;id.data[i+2]+=n}x.putImageData(id,0,0);
 x.fillStyle='rgba(0,0,0,.25)';for(let i=0;i<=16;i++)x.fillRect(i*64,0,2,H);for(let j=0;j<=4;j++)x.fillRect(0,j*64,W,2);
 const tags=seed?['MONDAY MOTORS','TOAST','850HP']:["WE'RE GOING CYBER",'SKULLZ','ZOOM'];const cols=['#ffd400','#ff2bd6','#00f0ff','#ff5a00','#7a2cff'];
 tags.forEach((t,i)=>{const fs=i===0?110:72;x.font=`${fs}px Impact,"Arial Black"`;const px=i===0?40+seed*30:rand(80,W-300),py=i===0?120:rand(140,230);x.save();x.translate(px,py);x.rotate(rand(-.06,.06));x.lineJoin='round';x.lineWidth=16;x.strokeStyle='#111';x.strokeText(t,0,0);const gr=x.createLinearGradient(0,-fs,0,0);gr.addColorStop(0,pick(cols));gr.addColorStop(1,pick(cols));x.fillStyle=gr;x.fillText(t,0,0);x.lineWidth=3;x.strokeStyle='#fff';x.strokeText(t,-3,-3);
  for(let d=0;d<8;d++){x.fillStyle=pick(['#ffd400','#00f0ff','#7a2cff','#f4f1e8']);x.fillRect(rand(0,x.measureText(t).width),0,4,rand(10,50))}x.restore()});
 for(let i=0;i<10;i++){x.save();x.translate(rand(0,W),rand(0,H));x.rotate(rand(0,TAU));x.fillStyle=pick(cols);x.beginPath();for(let k=0;k<10;k++){const r=k%2?8:20,a=k/10*TAU;x.lineTo(Math.cos(a)*r,Math.sin(a)*r)}x.fill();x.lineWidth=3;x.strokeStyle='#111';x.stroke();x.restore()}
 x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=1;for(let i=0;i<300;i++){const px=rand(0,W),py=rand(0,H);x.beginPath();x.moveTo(px,py);x.lineTo(px+6,py+6);x.stroke()}})}
{const w=WING.kart,g=w.g;
 const fl=ctex(512,512,(x,W,H)=>{x.fillStyle='#4a4a4c';x.fillRect(0,0,W,H);const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=4){const n=(Math.random()-.5)*30;id.data[i]+=n;id.data[i+1]+=n;id.data[i+2]+=n}x.putImageData(id,0,0);for(let i=0;i<7;i++){x.fillStyle='rgba(10,8,6,.35)';x.beginPath();x.ellipse(rand(0,W),rand(0,H),rand(20,70),rand(10,40),rand(0,3),0,TAU);x.fill()}x.fillStyle='#ffd400';for(let y=0;y<H;y+=64)x.fillRect(W/2-6,y,12,36);x.fillStyle='rgba(255,255,255,.8)';x.fillRect(40,0,8,H);x.fillRect(W-48,0,8,H)},{rep:[1,1.4]});
 const flR=ctex(256,256,(x,W,H)=>{x.fillStyle='#bbb';x.fillRect(0,0,W,H);for(let i=0;i<7;i++){x.fillStyle='#333';x.beginPath();x.ellipse(rand(0,W),rand(0,H),rand(10,35),rand(5,20),0,0,TAU);x.fill()}},{srgb:false,rep:[1,1.4]});
 const gw=new THREE.MeshStandardMaterial({map:graffitiTex(0),roughness:.85});gw.map.repeat.set(1.4,1);gw.map.wrapS=THREE.RepeatWrapping;
 wingShell(w,{floor:new THREE.MeshStandardMaterial({map:fl,roughness:.7,roughnessMap:flR,metalness:.1}),wall:gw,ceil:new THREE.MeshStandardMaterial({color:0x1a1a1c,roughness:.9})});
 const bw=new THREE.Mesh(new THREE.PlaneGeometry(10,WING_H),new THREE.MeshStandardMaterial({map:graffitiTex(1),roughness:.85}));bw.position.set(0,WING_H/2,-13.99);g.add(bw);
 // comic ink sunset mural panel
 const mural=ctex(1024,384,(x,W,H)=>{const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#ff5a00');gr.addColorStop(.6,'#ff2bd6');gr.addColorStop(1,'#2a0a3a');x.fillStyle=gr;x.fillRect(0,0,W,H);x.fillStyle='#ffd400';x.beginPath();x.arc(W/2,H*.72,110,Math.PI,0);x.fill();x.fillStyle='#111';for(let i=0;i<9;i++)x.fillRect(W/2-120,H*.72-100+i*12,240,4);
  x.fillStyle='#111';[[90,1],[880,-1],[200,1]].forEach(([px,s])=>{x.fillRect(px,H*.35,10,H*.4);for(let k=0;k<6;k++){x.save();x.translate(px+5,H*.35);x.rotate(-1.4+k*.55);x.fillRect(0,-4,70,8);x.restore()}});x.fillStyle='#0b0a0f';x.fillRect(0,H*.78,W,H*.22);x.strokeStyle='#111';x.lineWidth=10;x.strokeRect(5,5,W-10,H-10)});
 const mu=new THREE.Mesh(new THREE.PlaneGeometry(2.7,1.0),new THREE.MeshStandardMaterial({map:mural,emissive:0xffffff,emissiveMap:mural,emissiveIntensity:.35,roughness:.8}));mu.position.set(-4.79,3.72,-9.4);mu.rotation.y=Math.PI/2;g.add(mu);
 artFrame(w,'assets/poster/kart.jpg',-4.77,2.4,-4.8,Math.PI/2,1.0,{aspect:1.78,mat:M.chrome,glitch:false});
 // tire stacks
 const tg=new THREE.TorusGeometry(.26,.11,10,20);const tires=new THREE.InstancedMesh(tg,M.rubber,26);let ti=0;const m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),one=new THREE.Vector3(1,1,1);
 [[-4.2,-1.4,4],[-4.2,-2.2,3],[4.2,-1.4,5],[-3.6,-13.2,4],[3.8,-13.2,5],[4.3,-11.6,3]].forEach(([x,z,n])=>{for(let k=0;k<n;k++){m4.compose(new THREE.Vector3(x+rand(-.03,.03),.11+k*.22,z),q,one);tires.setMatrixAt(ti++,m4)}blob(.9,.9,x,z,g);wblock(w,x-.4,x+.4,z-.4,z+.4)});tires.count=ti;tires.castShadow=true;g.add(tires);
 // cones
 [[-1.8,-4],[1.8,-4.4],[-2.4,-10.2]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.14,.42,16),painted(0xff5a00,{rough:.5}));c.position.set(x,.23,z);g.add(c);c.castShadow=true;box(.32,.03,.32,painted(0xff5a00),x,.015,z,g);const b=new THREE.Mesh(new THREE.CylinderGeometry(.075,.095,.07,16,1,true),painted(0xffffff));b.position.set(x,.26,z);g.add(b)});
 // tool chest
 {const tc=new THREE.Group();tc.position.set(4.35,0,-3.6);tc.rotation.y=-Math.PI/2;g.add(tc);rbox(1.3,1.1,.6,painted(0xc8102e,{metal:.4,rough:.35}),0,.55,0,tc,.04);for(let i=0;i<5;i++){box(1.2,.015,.02,M.black,0,.25+i*.18,.305,tc);box(.5,.03,.03,M.chrome,0,.33+i*.18,.32,tc)}shadowy(tc);blob(1.6,.9,0,0,tc);wblock(w,4,4.8,-4.3,-2.9)}
 // checkered banner
 const ck=ctex(256,32,(x)=>{for(let i=0;i<32;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#111':'#f2ecd6';x.fillRect(i*8,j*8,8,8)}});const bn=new THREE.Mesh(new THREE.PlaneGeometry(9.6,.35),new THREE.MeshStandardMaterial({map:ck,side:THREE.DoubleSide,roughness:.9}));bn.position.set(0,4.2,-1.2);g.add(bn);
 const mq=signMesh(makeSign("WE'RE GOING CYBER",{size:140,col:'#111111',glow:'#FFD400',bg:'#FFD400',border:'#111'}),3.6,.68,1.25);mq.position.set(0,4.0,-13.95);g.add(mq);w.neon=mq;
 [-3,0,3].forEach(x=>{const l=cyl(.05,.3,M.matteBlack,x,WING_H-.15,-7,g,8);const sh=new THREE.Mesh(new THREE.ConeGeometry(.3,.2,16,1,true),painted(0x2a2a2a,{metal:.6}));sh.position.set(x,WING_H-.35,-7);g.add(sh);const b=new THREE.Mesh(new THREE.SphereGeometry(.07,10,8),M.bulb);b.position.set(x,WING_H-.42,-7);g.add(b)});
 ZSPEC.kart={pts:[WP(w,0xffe0b0,16,-3,4,-7,10),WP(w,0xffe0b0,16,3,4,-7,10),WP(w,0xff5a00,12,-3.5,2,-9.4,9),WP(w,0xff2bd6,8,3.8,2.2,-10,8),WP(w,0xffd400,12,0,3.6,-12.8,8),WP(w,0xffffff,10,0,4,-2.5,9)],
  spot:{c:0xfff4e0,i:36,p:L2W(w,0,4.4,-10.4),t:L2W(w,0,1,-12.6),a:.6},hemi:[0xb0a090,0x302010,.5],fog:[0x0a0806,.02]}}

// ---------- CRUMB WORKSHOP (cardboard) ----------
function cardboardTex(W=512,H=256,{scribble=true,seed=0}={}){return ctex(W,H,(x)=>{x.fillStyle='#b88a52';x.fillRect(0,0,W,H);const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=4){const n=(Math.random()-.5)*22;id.data[i]+=n;id.data[i+1]+=n*.9;id.data[i+2]+=n*.7}x.putImageData(id,0,0);
 x.fillStyle='rgba(90,55,20,.12)';for(let i=0;i<W;i+=8)x.fillRect(i,0,3,H);
 if(scribble){for(let i=0;i<6;i++){const cx=rand(30,W-30),cy=rand(30,H-30);x.globalAlpha=.55;wob(x,Array.from({length:8},(_,k)=>[cx+Math.cos(k)*rand(10,30),cy+Math.sin(k*1.7)*rand(8,24)]),{lw:3});x.globalAlpha=1}
  x.fillStyle='rgba(230,220,190,.55)';for(let i=0;i<4;i++){x.save();x.translate(rand(0,W),rand(0,H));x.rotate(rand(-.6,.6));x.fillRect(-40,-10,80,20);x.restore()}
  for(let i=0;i<5;i++){const px=rand(10,W-10),py=rand(10,H-10);const gr=x.createRadialGradient(px-2,py-2,1,px,py,7);gr.addColorStop(0,'#fff3b0');gr.addColorStop(1,'#a07020');x.fillStyle=gr;x.beginPath();x.arc(px,py,6,0,TAU);x.fill()}}},{rep:[1,1]})}
function corrugH(){return canvasOf(256,64,(x,W,H)=>{for(let i=0;i<W;i++){const v=128+Math.sin(i/8*TAU/2)*90;x.fillStyle=`rgb(${v},${v},${v})`;x.fillRect(i,0,1,H)}})}
function cutout(drawFn,w,h){const t=ctex(256,256,(x)=>drawFn(x),{});return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:t,transparent:true,alphaTest:.5,side:THREE.DoubleSide,roughness:.95}))}
function drawGremlin(x){x.fillStyle='#d9a25a';x.beginPath();x.ellipse(128,150,80,72,0,0,TAU);x.fill();wobCircle(x,128,150,76,{lw:8});x.fillStyle='#8a5a1c';[[60,90,80,20,100,80],[196,90,176,20,156,80]].forEach(t=>{x.beginPath();x.moveTo(t[0],t[1]);x.lineTo(t[2],t[3]);x.lineTo(t[4],t[5]);x.fill();wob(x,[[t[0],t[1]],[t[2],t[3]],[t[4],t[5]]],{lw:6})});x.fillStyle='#fff';[[100,140],[156,140]].forEach(e=>{x.beginPath();x.arc(e[0],e[1],18,0,TAU);x.fill();wobCircle(x,e[0],e[1],18,{lw:5});x.fillStyle='#111';x.beginPath();x.arc(e[0]+4,e[1]+3,7,0,TAU);x.fill();x.fillStyle='#fff'});wob(x,[[90,190],[110,200],[128,192],[146,200],[166,190]],{lw:7})}
function drawSlime(x){x.fillStyle='#f6d36b';x.beginPath();x.moveTo(40,220);x.quadraticCurveTo(50,70,128,60);x.quadraticCurveTo(206,70,216,220);x.closePath();x.fill();wob(x,[[40,220],[50,140],[80,80],[128,60],[176,80],[206,140],[216,220],[40,220]],{lw:8});x.fillStyle='#111';x.fillRect(96,130,14,20);x.fillRect(146,130,14,20);wob(x,[[100,180],[128,172],[156,180]],{lw:6});x.fillStyle='rgba(255,255,255,.6)';x.fillRect(80,90,20,10)}
function drawBat(x){x.fillStyle='#8a5a1c';x.beginPath();x.arc(128,128,46,0,TAU);x.fill();x.fillStyle='#e3a24a';x.beginPath();x.arc(128,128,22,0,TAU);x.fill();wobCircle(x,128,128,46,{lw:7});wobCircle(x,128,128,22,{lw:5});x.fillStyle='#5a3a12';[[1],[-1]].forEach(([s])=>{x.beginPath();x.moveTo(128+s*40,110);x.lineTo(128+s*120,80);x.lineTo(128+s*100,140);x.lineTo(128+s*80,120);x.lineTo(128+s*60,150);x.closePath();x.fill();wob(x,[[128+s*40,110],[128+s*120,80],[128+s*100,140],[128+s*80,120],[128+s*60,150]],{lw:6})});x.fillStyle='#ffd400';x.fillRect(108,96,10,10);x.fillRect(138,96,10,10)}
function drawFork(x){x.fillStyle='#cfd6dc';x.fillRect(116,90,24,150);[86,110,134,158].forEach(px=>x.fillRect(px,20,12,80));x.fillRect(86,90,84,16);wob(x,[[86,20],[86,106],[116,110],[116,240],[140,240],[140,110],[170,106],[170,20]],{lw:6});x.fillStyle='#7a2cff';x.beginPath();x.arc(128,160,12,0,TAU);x.fill()}
{const w=WING.crumb,g=w.g;
 const cb=cardboardTex();cb.repeat.set(3,1);cb.wrapS=cb.wrapT=THREE.RepeatWrapping;const cn=normalFromHeight(corrugH(),1.2,[24,1]);
 const fl=ctex(256,256,(x,W,H)=>{x.fillStyle='#a87848';x.fillRect(0,0,W,H);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const v=rand(-14,14);x.fillStyle=`rgb(${168+v},${120+v},${72+v})`;x.fillRect(i*64+1,j*64+1,62,62)}x.strokeStyle='rgba(40,25,10,.5)';x.lineWidth=2;for(let i=0;i<20;i++){x.beginPath();x.moveTo(rand(0,W),rand(0,H));x.lineTo(rand(0,W),rand(0,H));x.stroke()}},{rep:[4,6]});
 wingShell(w,{floor:new THREE.MeshStandardMaterial({map:fl,roughness:.9}),wall:new THREE.MeshStandardMaterial({map:cb,normalMap:cn,normalScale:new THREE.Vector2(.6,.6),roughness:.95}),ceil:new THREE.MeshStandardMaterial({map:cardboardTex(256,256,{scribble:false}),roughness:1})});
 artFrame(w,'assets/poster/crumb.jpg',0,3.7,-13.96,0,.9,{aspect:1.9,mat:painted(0x5a3a1a,{rough:.9,clear:0}),glitch:false});
 const cuts=[[drawGremlin,'CRUST GREMLIN',-3.6,-3,1.3],[drawSlime,'BUTTER SLIME',3.7,-11.2,1.2],[drawBat,'BURNT BAGEL BAT',-3.7,-9.8,1.15],[drawFork,'FORK GHOUL',-3.8,-6.4,1.3]];
 cuts.forEach(([fn,name,x,z,s])=>{const c=cutout(fn,s,s);c.position.set(x,s/2+.08,z);c.rotation.y=Math.sign(-x)*.6;c.castShadow=true;g.add(c);const base=rbox(.6,.08,.3,painted(0x8a6a3a,{rough:.95,clear:0}),x,.04,z,g,.02);base.rotation.y=c.rotation.y;
  const lab=signMesh(makeSign(name,{w:512,h:96,size:54,col:'#111',glow:'rgba(0,0,0,0)',font:'bold "Comic Sans MS","Marker Felt",cursive',bg:'#f2ecd6'}),.8,.15,1);lab.material.transparent=false;lab.position.set(x,.2,z+.16);lab.rotation.y=c.rotation.y;g.add(lab);blob(1,.7,x,z,g);wblock(w,x-.4,x+.4,z-.3,z+.3)});
 // tape strips + fasteners on walls, cardboard boxes
 const boxM=new THREE.MeshStandardMaterial({map:cardboardTex(256,256,{scribble:true}),roughness:.95});
 [[-4.2,-12.6,.8],[-3.5,-12.9,.55],[-4.1,-12.5,.5,.8],[4.1,-2.2,.7],[4.3,-3.0,.5]].forEach(([x,z,s,y=0])=>{const b=box(s,s,s,boxM,x,s/2+y,z,g);b.rotation.y=rand(-.3,.3);b.castShadow=b.receiveShadow=true;if(!y)wblock(w,x-s/2,x+s/2,z-s/2,z+s/2)});
 for(let i=0;i<10;i++){const s=pick([-1,1]);const t=box(.04,.08,rand(.4,.9),painted(0xe8e0c0,{rough:.6,clear:.6}),s*4.79,rand(1,4),rand(-13,-1.5),g);t.rotation.x=rand(-.5,.5)}
 // string lights
 const sl=chaseFrame(g,9.4,.01,{y:4.2,z:-7,n:40,cols:[0xffd400,0xff9a40,0xfff4e0],size:.04});sl.rotation.x=Math.PI/2;
 const n=signMesh(makeSign('CRUMB WORKSHOP',{size:120,col:'#f6d36b',glow:'#8a5a1c',sub:'MIND THE MARKER · TAPE IS LOAD-BEARING',subCol:'#111'}),3.6,.68,1.1);n.position.set(0,3.0,-13.95);g.add(n);w.neon=n;
 ZSPEC.crumb={pts:[WP(w,0xffc070,11,-3,3.6,-4,10),WP(w,0xffc070,11,3,3.6,-9,10),WP(w,0xffe0b0,8,0,3.8,-2,10),WP(w,0xff9a40,8,-3.6,1.6,-9.8,6),WP(w,0xffd400,10,0,3.5,-12.6,8),WP(w,0xfff4e0,8,3.6,2.2,-6,8)],
  spot:{c:0xffe8c8,i:32,p:L2W(w,0,4.4,-10.4),t:L2W(w,0,1,-12.6),a:.6},hemi:[0xd8b080,0x402810,.38],fog:[0x100a04,.022]}}

// ---------- THE TOASTER PIT (PS1 basement) ----------
{const w=WING.pit,g=w.g;
 const wood=ctex(64,64,(x,W,H)=>{for(let i=0;i<8;i++){const v=randi(-14,14);x.fillStyle=`rgb(${78+v},${48+v},${30+v})`;x.fillRect(i*8,0,8,H);x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*8,0,1,H);for(let k=0;k<6;k++){x.fillStyle='rgba(30,15,5,.4)';x.fillRect(i*8+randi(1,6),randi(0,63),1,randi(3,10))}}},{nearest:true,rep:[10,3]});
 const conc=ctex(64,64,(x,W,H)=>{x.fillStyle='#3a3836';x.fillRect(0,0,W,H);for(let i=0;i<300;i++){const v=randi(30,80);x.fillStyle=`rgb(${v},${v-2},${v-4})`;x.fillRect(randi(0,63),randi(0,63),1,1)}x.fillStyle='rgba(0,0,0,.3)';x.fillRect(0,0,64,1);x.fillRect(0,0,1,64)},{nearest:true,rep:[6,8]});
 wingShell(w,{floor:new THREE.MeshStandardMaterial({map:conc,roughness:.95,flatShading:true}),wall:new THREE.MeshStandardMaterial({map:wood,roughness:.8}),ceil:new THREE.MeshStandardMaterial({map:ctex(32,32,(x)=>{x.fillStyle='#2a1a10';x.fillRect(0,0,32,32);x.fillStyle='#1a0e06';x.fillRect(0,0,32,4)},{nearest:true,rep:[2,10]}),roughness:1})});
 // ceiling joists + pipes
 for(let z=-1;z>-14;z-=1.6)box(10,.22,.18,new THREE.MeshStandardMaterial({color:0x3a2414,roughness:1,flatShading:true}),0,WING_H-.11,z,g);
 [[-4.5,4.3],[4.4,4.1]].forEach(([x,y])=>{const p=new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,14,6),new THREE.MeshStandardMaterial({color:0x7a6a5a,metalness:.7,roughness:.5,flatShading:true}));p.rotation.x=Math.PI/2;p.position.set(x,y,-7);g.add(p)});
 // boiler (low-poly)
 {const b=new THREE.Mesh(new THREE.CylinderGeometry(.6,.6,2.2,8),new THREE.MeshStandardMaterial({color:0x6a4a3a,metalness:.6,roughness:.5,flatShading:true}));b.position.set(-3.9,1.1,-12.8);b.castShadow=true;g.add(b);const gl=new THREE.Mesh(new THREE.CircleGeometry(.18,6),neon(0xff5a00,2.5));gl.position.set(-3.9,.6,-12.2);g.add(gl);blob(1.6,1.6,-3.9,-12.8,g);wblock(w,-4.6,-3.2,-13.5,-12.1);w.boilerGlow=gl}
 // Breadlord on his throne
 {const bl=new THREE.Group();bl.position.set(3.7,0,-12.6);bl.rotation.y=-.6;g.add(bl);const fm=c=>new THREE.MeshStandardMaterial({color:c,roughness:.8,flatShading:true});
  rbox(1.2,.5,.9,fm(0x5a1a2a),0,.25,0,bl,.05);box(1.2,1.6,.2,fm(0x5a1a2a),0,1.1,-.4,bl);
  const loaf=new THREE.Mesh(new THREE.DodecahedronGeometry(.48,0),fm(0xc8862a));loaf.scale.set(1,1.2,.8);loaf.position.set(0,1.05,0);bl.add(loaf);
  const crust=new THREE.Mesh(new THREE.DodecahedronGeometry(.5,0),fm(0x8a4a12));crust.scale.set(1.02,.5,.82);crust.position.set(0,1.45,0);bl.add(crust);
  const crown=new THREE.Mesh(new THREE.CylinderGeometry(.2,.26,.22,5,1,true),M.gold);crown.position.set(0,1.82,0);bl.add(crown);
  [-1,1].forEach(s=>{const e=new THREE.Mesh(new THREE.OctahedronGeometry(.06,0),neon(0xffd400,4));e.position.set(s*.15,1.25,.36);bl.add(e)});
  const book=box(.36,.06,.26,fm(0x2a1a40),0,.85,.45,bl);book.rotation.x=-.4;shadowy(bl);blob(1.8,1.4,0,0,bl);wblock(w,3,4.4,-13.4,-11.8);
  const t=signMesh(makeSign('THE BREADLORD',{w:512,h:128,size:70,col:'#FFD400',glow:'#ff5a00',sub:'COLLECTS DEBTS · ACCEPTS CRUMBS'}),1.3,.32);t.position.set(3.7,2.45,-12.6);t.rotation.y=-.6;g.add(t)}
 // framed NFTs with glitch (Coty's own, from Toaster Pit)
 ART.pit.forEach((u,i)=>{const s=i<4?-1:1;artFrame(w,u,s*4.77,2.3,[-2.0,-4.4,-9.6,-11.4][i%4],-s*Math.PI/2,.95,{mat:new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:.7,flatShading:true})})});
 artFrame(w,'assets/poster/pit.jpg',-1.0,3.65,-13.96,0,.62,{aspect:1.9,mat:M.brass,glitch:false});
 // hanging bulbs
 w.bulbs=[];[[-1.5,-4],[1.5,-8],[0,-11]].forEach(([x,z])=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.005,.005,.8,4),M.black);c.position.set(x,WING_H-.4,z);g.add(c);const b=new THREE.Mesh(new THREE.SphereGeometry(.07,6,4),M.bulb);b.position.set(x,WING_H-.85,z);g.add(b);w.bulbs.push(b)});
 const n=signMesh(makeSign('THE TOASTER PIT',{size:120,col:'#ff5a00',glow:'#FFD400',sub:'DEBTS DUE: 75 · 200 · 500 · ...',subCol:'#ff00c8'}),3.2,.6);n.position.set(1.6,3.65,-13.95);g.add(n);w.neon=n;
 ZSPEC.pit={pts:[WP(w,0xffb060,14,-1.5,3.6,-4,9,.5),WP(w,0xffb060,14,1.5,3.6,-8,9,.5),WP(w,0xffa050,12,0,3.6,-11,8,.5),WP(w,0xff00c8,8,-4,2,-7,8),WP(w,0xff5a00,10,-3.9,.8,-11.9,6,1),WP(w,0x00f0ff,6,4,2.6,-6,8)],
  spot:{c:0xffd8a0,i:32,p:L2W(w,0,4.3,-10.4),t:L2W(w,0,1,-12.6),a:.6},hemi:[0x806040,0x200a04,.35],fog:[0x0a0503,.04]}}

// ---------- BURNT OFFERINGS DINER ----------
{const w=WING.diner,g=w.g;
 const ch=ctex(256,256,(x,W,H)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#14110a':'#f2ecd6';x.fillRect(i*32,j*32,32,32)}const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=4){const n=(Math.random()-.5)*18;id.data[i]+=n;id.data[i+1]+=n;id.data[i+2]+=n}x.putImageData(id,0,0)},{rep:[5,7]});
 const tile=ctex(256,256,(x,W,H)=>{x.fillStyle='#05070d';x.fillRect(0,0,W,H*.5);for(let i=0;i<8;i++)for(let j=0;j<4;j++){x.fillStyle=j===0?'#00a0b0':'#e8e0c8';x.fillRect(i*32+1,H*.5+j*32+1,30,30)}x.fillStyle='#ffd400';x.fillRect(0,H*.5-6,W,6);x.fillStyle='rgba(255,55,207,.15)';for(let i=0;i<W;i+=64)x.fillRect(i,0,2,H*.5)},{rep:[5,1]});
 wingShell(w,{floor:new THREE.MeshPhysicalMaterial({map:ch,roughness:.3,clearcoat:.9,clearcoatRoughness:.2,envMapIntensity:.5}),wall:new THREE.MeshStandardMaterial({map:tile,roughness:.45}),ceil:new THREE.MeshStandardMaterial({color:0x14110a,roughness:.9})});
 // booths on the left wall
 const vinyl=painted(0x0a8a9a,{rough:.35,clear:.9}),tableTop=painted(0xf2ecd6,{rough:.25,clear:1});
 [-2.6,-6.2].forEach(z=>{const b=new THREE.Group();b.position.set(-3.9,0,z);g.add(b);[-1,1].forEach(s=>{rbox(1.0,.45,.6,vinyl,0,.32,s*.85,b,.08);rbox(1.0,.8,.18,vinyl,0,.85,s*1.1,b,.07);box(1.02,.04,.62,M.chrome,0,.11,s*.85,b)});rbox(1.0,.06,.9,tableTop,0,.76,0,b,.02);cyl(.05,.72,M.chrome,0,.38,0,b,12);box(1.02,.03,.92,M.chrome,0,.73,0,b);
  const nap=rbox(.08,.14,.12,M.chrome,-.3,.85,0,b,.02);const mug=cyl(.04,.09,painted(0xf2ecd6),.2,.83,.2,b,12);shadowy(b);blob(1.6,2.6,0,0,b);wblock(w,-4.6,-3.3,z-1.3,z+1.3)});
 // jukebox
 {const j=new THREE.Group();j.position.set(-3.8,0,-10.6);j.rotation.y=Math.PI/2;g.add(j);rbox(1.1,1.4,.6,painted(0x6a2a10,{rough:.3,clear:1,metal:.2}),0,.7,0,j,.08);const arch=new THREE.Mesh(new THREE.CylinderGeometry(.55,.55,.6,24,1,false,-Math.PI/2,Math.PI),painted(0x6a2a10,{rough:.3,clear:1}));arch.rotation.x=Math.PI/2;arch.rotation.y=Math.PI/2;arch.rotation.order='YXZ';arch.position.set(0,1.4,0);arch.rotation.set(Math.PI/2,0,0);arch.rotation.z=Math.PI/2;j.add(arch);
  const tube=new THREE.Mesh(new THREE.TorusGeometry(.5,.035,8,32,Math.PI),neon(0xff37cf,2.4));tube.position.set(0,1.4,.31);j.add(tube);const tube2=new THREE.Mesh(new THREE.TorusGeometry(.4,.03,8,32,Math.PI),neon(0x00edff,2.4));tube2.position.set(0,1.4,.31);j.add(tube2);
  const gr=new THREE.Mesh(new THREE.PlaneGeometry(.8,.5),new THREE.MeshBasicMaterial({map:ctex(128,80,(x)=>{const g2=x.createLinearGradient(0,0,128,0);g2.addColorStop(0,'#ff8a00');g2.addColorStop(.5,'#ffd400');g2.addColorStop(1,'#ff37cf');x.fillStyle=g2;x.fillRect(0,0,128,80);x.fillStyle='rgba(0,0,0,.5)';for(let i=0;i<128;i+=8)x.fillRect(i,0,3,80)})}));gr.position.set(0,.9,.305);j.add(gr);gr.material.color.setScalar(1.5);w.juke=gr;
  shadowy(j);blob(1.4,1,0,0,j);wblock(w,-4.6,-3.4,-11.3,-9.9)}
 // CRUMB-O-MAT vending (decor)
 {const v=new THREE.Group();v.position.set(3.9,0,-12.4);v.rotation.y=-Math.PI/2;g.add(v);rbox(1.1,2.1,.8,painted(0xffd400,{rough:.35,clear:.8}),0,1.05,0,v,.06);const wi=new THREE.Mesh(new THREE.PlaneGeometry(.75,1.2),new THREE.MeshBasicMaterial({map:ctex(128,200,(x)=>{x.fillStyle='#101418';x.fillRect(0,0,128,200);for(let r=0;r<5;r++)for(let c=0;c<3;c++){x.fillStyle=pick(['#ff37cf','#00edff','#e3a24a','#ffd400','#b54e8c']);x.fillRect(12+c*38,12+r*38,26,26)}})}));wi.position.set(-.1,1.25,.405);v.add(wi);
  const t=signMesh(makeSign('CRUMB-O-MAT',{w:512,h:96,size:70,col:'#111',glow:'#ffd400'}),.9,.17,1);t.position.set(0,1.95,.41);v.add(t);shadowy(v);blob(1.4,1.1,0,0,v);wblock(w,3.4,4.6,-13,-11.8)}
 // neon signs
 const o24=signMesh(makeSign('OPEN 24 HRS',{size:150,col:'#ff37cf',glow:'#ff37cf',font:'italic bold "Brush Script MT","Segoe Script",cursive'}),3.2,.6);o24.position.set(-4.78,3.6,-6.5);o24.rotation.y=Math.PI/2;g.add(o24);
 const ts=signMesh(makeSign('TOAST',{size:160,col:'#00edff',glow:'#00edff'}),2.2,.5);ts.position.set(0,4.0,-13.95);g.add(ts);w.neon=ts;
 const bo=signMesh(makeSign('BURNT OFFERINGS',{size:110,col:'#ffd400',glow:'#ff37cf',sub:'BOOTHS · SLICES · REPAIRS WHILE U WAIT'}),3.4,.64);bo.position.set(0,3.4,-13.95);g.add(bo);
 // wall clock + health certificate + poster
 {const c=new THREE.Group();c.position.set(4.77,3.4,-8.6);c.rotation.y=-Math.PI/2;g.add(c);cyl(.32,.06,M.chrome,0,0,0,c,32).rotation.x=Math.PI/2;const face=new THREE.Mesh(new THREE.CircleGeometry(.29,32),new THREE.MeshStandardMaterial({map:ctex(128,128,(x)=>{x.fillStyle='#f2ecd6';x.fillRect(0,0,128,128);x.fillStyle='#111';for(let i=0;i<12;i++){const a=i/12*TAU;x.fillRect(64+Math.cos(a)*52-2,64+Math.sin(a)*52-2,4,4)}x.font='bold 12px system-ui';x.textAlign='center';x.fillText('TOAST TIME',64,90)}),emissive:0xffffff,emissiveIntensity:.2}));face.position.z=.035;c.add(face);w.hands=[0,1].map(k=>{const h=new THREE.Mesh(new THREE.BoxGeometry(.015,k?.24:.17,.01),M.black);h.geometry.translate(0,k?.12:.085,0);h.position.z=.045;c.add(h);return h})}
 {const t=ctex(128,160,(x)=>{x.fillStyle='#f6f0dc';x.fillRect(0,0,128,160);x.strokeStyle='#8a5a12';x.lineWidth=4;x.strokeRect(6,6,116,148);x.fillStyle='#111';x.font='bold 12px serif';x.textAlign='center';x.fillText('HEALTH DEPT.',64,30);x.font='bold 80px serif';x.fillStyle='#c8142a';x.fillText('D+',64,110);x.fillStyle='#111';x.font='10px serif';x.fillText('"mostly crumbs"',64,140)});const p=new THREE.Mesh(new THREE.PlaneGeometry(.4,.5),new THREE.MeshStandardMaterial({map:t,roughness:.8}));p.position.set(4.78,2.2,-10.3);p.rotation.y=-Math.PI/2;g.add(p)}
 artFrame(w,'assets/poster/diner.jpg',4.77,2.2,-2.6,-Math.PI/2,.85,{aspect:1.78,mat:M.chrome,glitch:false});
 // pendant lamps
 [-2.6,-6.2].forEach(z=>{const c=cyl(.006,.9,M.black,-3.9,WING_H-.45,z,g,4);const sh=new THREE.Mesh(new THREE.ConeGeometry(.22,.2,20,1,true),painted(0xff37cf,{metal:.5,rough:.3}));sh.position.set(-3.9,WING_H-.95,z);g.add(sh);const b=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),M.bulb);b.position.set(-3.9,WING_H-1.02,z);g.add(b)});
 ZSPEC.diner={pts:[WP(w,0xffe0b0,12,-3.9,3.4,-2.6,7),WP(w,0xffe0b0,12,-3.9,3.4,-6.2,7),WP(w,0xff37cf,14,-4,3.4,-8.5,9),WP(w,0x00edff,14,1,3.8,-12.8,10),WP(w,0xffd8a0,14,1.5,4.1,-5,10),WP(w,0xff8a00,6,-3.4,1.2,-10.6,5)],
  spot:{c:0xfff0d8,i:32,p:L2W(w,0,4.3,-10.4),t:L2W(w,0,1,-12.6),a:.6},hemi:[0x80607a,0x14100a,.4],fog:[0x07050a,.025]}}
