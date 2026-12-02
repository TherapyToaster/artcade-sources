
// --- prize counter (west)
const PC={x:-13.3,z:0};
{const g=new THREE.Group();g.position.set(PC.x,0,PC.z);lobby.add(g);
 const counterTex=ctex(512,128,(x,w,h)=>{x.fillStyle='#0b0a0f';x.fillRect(0,0,w,h);for(let i=-2;i<24;i++){x.fillStyle=i%2?'#FFD400':'#111';x.beginPath();x.moveTo(i*24,h);x.lineTo(i*24+24,h);x.lineTo(i*24+60,0);x.lineTo(i*24+36,0);x.fill()}},{rep:[3,1]});
 rbox(1.1,.95,7,painted(0xffffff,{map:counterTex,rough:.5,clear:.6}),0,.475,0,g,.04);
 box(1.2,.05,7.1,M.chrome,0,.97,0,g);
 rbox(1.0,.55,6.8,M.glass,0,1.27,0,g,.03);box(1.02,.02,6.82,M.chrome,0,1.56,0,g);
 [-1,1].forEach(s=>box(.04,.55,.04,M.chrome,.5,1.27,s*3.4,g));
 box(.9,.02,6.6,neon(0x00f0ff,1.2),0,1.0,0,g);
 const s=signMesh(makeSign("CRUSTY'S PRIZE COUNTER",{size:96,glow:'#00f0ff',sub:'COUNTED STUBS ONLY · NO CRUMBS ACCEPTED'}),3.4,.64);s.position.set(-1.68,3.85,0);s.rotation.y=Math.PI/2;g.add(s);
 blob(1.6,7.6,0,0,g);shadowy(g)}
block(PC.x-.6,PC.x+.6,-3.6,3.6);
const holoSpots=[];for(let i=0;i<6;i++){holoSpots.push({z:-2.75+i*1.1,g:null,id:null,tag:null})}
function refreshHolos(){holoSpots.forEach((h,i)=>{const w=WINGS[i];const p=PRIZES.filter(p=>p.wing===w.id&&!p.set&&!S.owned.includes(p.id)).sort((a,b)=>a.cost-b.cost)[0];const id=p?p.id:null;if(h.id===id)return;
 if(h.g){lobby.remove(h.g);h.g=null}if(h.tag){lobby.remove(h.tag);h.tag=null}h.id=id;if(!p)return;
 const g=holoify(prizeModel(p.id));g.position.set(PC.x,1.02,h.z);g.scale.setScalar(1.2);lobby.add(g);h.g=g;
 const tag=signMesh(makeSign(`${p.cost}`,{w:256,h:96,size:64,col:'#FFD400',glow:w.glow,sub:'STUBS'}),.36,.14);tag.position.set(PC.x+.56,.8,h.z);tag.rotation.y=Math.PI/2;lobby.add(tag);h.tag=tag})}
// haul shelves on the west wall behind the counter
const HAUL_LEVELS=[.75,1.45,2.15,2.85];
{const g=new THREE.Group();lobby.add(g);HAUL_LEVELS.forEach(y=>{box(.5,.05,12.4,M.brushed,-14.72,y,0,g);box(.02,.02,12.4,neon(0xff2bd6,1.5),-14.47,y-.03,0,g)});
 [-6.2,0,6.2].forEach(z=>box(.5,2.5,.05,M.brushed,-14.72,1.8,z,g));
 const s=signMesh(makeSign('YOUR HAUL',{size:110,col:'#00f0ff',glow:'#ff2bd6'}),2.4,.45);s.position.set(-14.96,3.4,0);s.rotation.y=Math.PI/2;g.add(s)}
const haulModels={};
function haulSpot(id){const shelfOrder=PRIZES.filter(p=>!p.set);const i=shelfOrder.findIndex(p=>p.id===id);if(i>=0){const lvl=Math.floor(i/9),k=i%9;return new THREE.Vector3(-14.7,HAUL_LEVELS[lvl]+.03,-5.2+k*1.3)}const j=Object.values(SETPLUSH).findIndex(p=>p.id===id);return new THREE.Vector3(-14.7,HAUL_LEVELS[3]+.03,-4.9+j*1.95)}
function refreshHaul(){PRIZES.forEach(p=>{const own=S.owned.includes(p.id);if(own&&!haulModels[p.id]){const g=prizeModel(p.id);g.scale.setScalar(p.set?1.6:1.7);g.position.copy(haulSpot(p.id));g.rotation.y=Math.PI/2;lobby.add(g);shadowy(g);haulModels[p.id]=g}
 if(!own&&haulModels[p.id]){lobby.remove(haulModels[p.id]);delete haulModels[p.id]}});refreshHolos()}
{const t=ctex(48,48,(x)=>pix(x,TOASTSKULL,0,0,4),{nearest:true});const p=iconPlane(t,.9,.9,1.75,{emis:.3});p.position.set(-14.3,1.75,2.6);p.rotation.y=Math.PI/2;lobby.add(p);
 const n=signMesh(makeSign('CRUSTY · CLERK',{w:512,h:96,size:58,col:'#f2ecd6',glow:'#ff2bd6'}),.9,.17);n.position.set(-14.28,1.22,2.6);n.rotation.y=Math.PI/2;lobby.add(n)}

// --- Stub Toaster (east)
const ST={x:14,z:-2.6,feeding:false,acc:0,screen:null,strip:null};
{const g=new THREE.Group();g.position.set(ST.x,0,ST.z);g.rotation.y=-Math.PI/2;lobby.add(g);
 rbox(1.4,.4,.9,M.black,0,.2,0,g,.05);
 const body=rbox(1.3,1.25,.8,M.chrome,0,.95,0,g,.12);
 const dome=new THREE.Mesh(new THREE.CylinderGeometry(.4,.4,1.3,32,1,false,0,Math.PI),M.chrome);dome.rotation.z=Math.PI/2;dome.rotation.y=Math.PI/2;dome.position.y=1.575;g.add(dome);
 [-.2,.2].forEach(x=>box(.6,.05,.1,M.black,0,1.98,x,g));
 ST.screen=ctex(256,128,()=>{});const sc=new THREE.Mesh(new THREE.PlaneGeometry(.8,.4),new THREE.MeshBasicMaterial({map:ST.screen}));sc.position.set(0,1.05,.405);g.add(sc);
 const lever=rbox(.12,.08,.22,M.plasticY,.72,1.3,0,g,.03);
 [-1,1].forEach(s=>cyl(.05,.02,M.neonM,s*.5,.55,.405,g).rotation.x=Math.PI/2);
 const stripT=ctex(64,256,(x,w,h)=>{x.fillStyle='#ff4fd8';x.fillRect(0,0,w,h);x.fillStyle='#000';x.font='bold 18px monospace';for(let i=0;i<8;i++){x.fillRect(0,i*32,w,2);x.save();x.translate(40,i*32+16);x.rotate(-Math.PI/2);x.fillText('STUB',-20,0);x.restore()}});
 ST.strip=new THREE.Mesh(new THREE.PlaneGeometry(.16,.7),new THREE.MeshBasicMaterial({map:stripT,side:THREE.DoubleSide}));ST.strip.position.set(0,2.3,0);ST.strip.visible=false;g.add(ST.strip);
 const s=signMesh(makeSign('STUB TOASTER',{size:96,col:'#FFD400',glow:'#ff2bd6',sub:'FEED UNCOUNTED STUBS · IT COUNTS · IT JUDGES'}),1.9,.4);s.position.set(0,2.75,0);g.add(s);
 blob(1.8,1.3,0,0,g);shadowy(g)}
block(13.4,15,-3.4,-1.8);
function drawToasterScreen(){const x=ST.screen.userData.x;x.fillStyle='#03110f';x.fillRect(0,0,256,128);x.fillStyle='#00f0ff';x.font='bold 22px monospace';x.textAlign='center';x.fillText(ST.feeding?'TOASTING...':'FEED ME STUBS',128,30);x.font='bold 54px monospace';x.fillStyle='#FFD400';x.fillText(String(S.counted).padStart(5,'0'),128,90);x.font='bold 16px monospace';x.fillStyle='#ff2bd6';x.fillText(`LOOSE: ${Math.floor(S.stubs)}`,128,118);for(let y=0;y<128;y+=3){x.fillStyle='rgba(0,0,0,.25)';x.fillRect(0,y,256,1)}ST.screen.needsUpdate=true}

// --- Uncle Crust's change machine (anti-softlock)
{const g=new THREE.Group();g.position.set(14.45,0,1.2);g.rotation.y=-Math.PI/2;lobby.add(g);rbox(.95,1.9,.6,M.brushed,0,.95,0,g,.06);
 const sc=new THREE.Mesh(new THREE.PlaneGeometry(.7,.36),new THREE.MeshBasicMaterial({map:makeSign('FREE TOKENS',{w:256,h:128,size:44,bg:'#02141a',col:'#00f0ff',glow:'#00f0ff',sub:'WHEN YOU ARE BROKE'})}));sc.position.set(0,1.45,.305);g.add(sc);
 rbox(.36,.14,.1,M.black,0,.7,.32,g,.03);cyl(.05,.03,M.neonY,.25,1.05,.31,g).rotation.x=Math.PI/2;
 const s=signMesh(makeSign("UNCLE CRUST'S CHANGE",{size:78,col:'#00f0ff',glow:'#FFD400',sub:'BROKE? FREE TOKENS. HE INSISTS.'}),1.6,.34);s.position.set(0,2.2,.05);g.add(s);blob(1.3,.9,0,0,g);shadowy(g)}
block(14,15,.6,1.8);

// --- Swap Fridge
const FR={x:14.2,z:4.4};
{const g=new THREE.Group();g.position.set(FR.x,0,FR.z);g.rotation.y=-Math.PI/2;lobby.add(g);
 const fm=painted(0xf2ecd6,{rough:.3,clear:.8});rbox(1.15,2.15,.8,fm,0,1.075,0,g,.14);
 box(1.0,.02,.02,M.chrome,0,1.32,.41,g);
 [1.7,.8].forEach(y=>rbox(.06,y>1?.42:.6,.06,M.chrome,.42,y,.44,g,.02));
 const win=new THREE.Mesh(new THREE.PlaneGeometry(.75,.5),new THREE.MeshBasicMaterial({map:ctex(128,96,(x)=>{const gr=x.createLinearGradient(0,0,0,96);gr.addColorStop(0,'#bff6ff');gr.addColorStop(1,'#4ab0d0');x.fillStyle=gr;x.fillRect(0,0,128,96);x.fillStyle='#ffd400';x.fillRect(10,60,22,22);x.fillStyle='#ff37cf';x.beginPath();x.arc(60,70,12,0,TAU);x.fill();x.fillStyle='#e3a24a';x.fillRect(84,56,30,26);x.fillStyle='rgba(255,255,255,.7)';x.fillRect(0,40,128,3)})}));win.material.color.setScalar(1.5);win.position.set(-.05,.75,.405);g.add(win);
 const s=signMesh(makeSign('SWAP FRIDGE',{size:96,col:'#ff2bd6',glow:'#00f0ff',sub:'TRADE PRIZES BACK FOR TOKENS · STAYS COOL'}),1.5,.34);s.position.set(0,2.5,.1);g.add(s);
 const l=new THREE.Mesh(new THREE.PlaneGeometry(1,.6),neon(0x9fe8ff,.6));l.rotation.x=-Math.PI/2;l.position.set(0,.01,.8);l.material.transparent=true;l.material.opacity=.4;g.add(l);blob(1.5,1.1,0,0,g);shadowy(g)}
block(13.6,15,3.7,5.1);

// --- Card Binder kiosk
const CB={x:14.2,z:-5.6};
{const g=new THREE.Group();g.position.set(CB.x,0,CB.z);g.rotation.y=-Math.PI/2;lobby.add(g);
 cyl(.08,1.0,M.chrome,0,.5,0,g);cyl(.3,.04,M.black,0,.02,0,g,32);
 const top=rbox(.7,.06,.5,M.black,0,1.05,0,g,.02);top.rotation.x=-.35;
 const pg=ctex(256,128,(x)=>{x.fillStyle='#f2ecd6';x.fillRect(0,0,256,128);x.fillStyle='#ddd';x.fillRect(127,0,2,128);for(let i=0;i<6;i++){const cx=14+(i%3)*38+(i>2?0:0),cy=14+Math.floor(i/3)*56;x.fillStyle=['#ffd400','#ff2bd6','#00f0ff','#ff5a00','#c9a26a','#7a2cff'][i];x.fillRect(cx,cy,30,44);x.fillRect(cx+128,cy,30,44)}});
 const book=new THREE.Mesh(new THREE.PlaneGeometry(.62,.31),new THREE.MeshStandardMaterial({map:pg,roughness:.8}));book.rotation.x=-Math.PI/2-.35+Math.PI;book.rotation.x=-Math.PI/2+(-.35);book.position.set(0,1.09,.01);g.add(book);
 const s=signMesh(makeSign('CARD BINDER',{size:96,col:'#FFD400',glow:'#00f0ff',sub:'5 CARDS PER WING · FULL SET = PLUSH · (C)'}),1.4,.32);s.position.set(0,2.1,0);g.add(s);blob(.9,.9,0,0,g);shadowy(g)}
block(13.8,14.6,-6,-5.2);
ZSPEC.lobby={pts:[P(0xff2bd6,18,-8,3.6,-2.5,14),P(0x00f0ff,18,8,3.6,2.5,14),P(0xffe9c0,22,0,4.2,0,16),P(0xffe0b0,14,-12.4,3.2,0,9),P(0xff6ad8,10,12.4,3,-2.6,8),P(0x9fe8ff,10,12.4,3,3.4,8)],
 spot:{c:0xfff0d8,i:60,p:new THREE.Vector3(0,4.9,3),t:new THREE.Vector3(0,0,-1),a:.95},hemi:[0x8070a0,0x150a20,.55],fog:[0x050308,.018]};
