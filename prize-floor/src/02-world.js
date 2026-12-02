
// ================= WORLD LAYOUT =================
// Lobby: x[-15,15] z[-7,7]. Six wings 10 wide x 14 deep: north (z<-7) signal/crypt/kart at x=-10/0/10, south (z>7) crumb/diner/pit.
const COLL=[];
function block(x0,x1,z0,z1){COLL.push({x0,x1,z0,z1})}
const LOBBY_H=5,WING_H=4.6;
const ZG={};
const lobby=new THREE.Group();scene.add(lobby);ZG.lobby=lobby;
const WINGS=[
 {id:'signal',x:-10,side:-1,name:'NO SIGNAL HALL',sub:"MR. TOASTY'S NO SIGNAL SKULLZ",machines:'STATIC SHELF · EXIT DROP · RERUN RECALL',col:'#00f0ff',glow:'#ff0040',hex:0x00f0ff},
 {id:'crypt',x:0,side:-1,name:"MR. TOASTY'S CRYPT",sub:'THE CRYPT',machines:'GOLD SHELF · TOAST-O-MATIC · CRITTER GALLERY',col:'#FFD400',glow:'#ff2bd6',hex:0xffd400},
 {id:'kart',x:10,side:-1,name:'MONDAY MOTORS GARAGE',sub:'CYBERTOASTER KART',machines:'DRIFT DOZER · RALLY · MONDAY MORNING DERBY',col:'#FFD400',glow:'#ff5a00',hex:0xff8a00},
 {id:'crumb',x:-10,side:1,name:'CRUMB WORKSHOP',sub:'SKULLZ: CRUMB DUNGEON',machines:'HIVE DOZER · LANE SLIDE · CAPSULE CRANK',col:'#f6d36b',glow:'#8a5a1c',hex:0xd9a25a},
 {id:'diner',x:0,side:1,name:'BURNT OFFERINGS DINER',sub:'OPEN 24 HRS · TOAST',machines:'SLICE SHELF · REPAIRMAN CRT · SPATULA HOCKEY',col:'#ff37cf',glow:'#00edff',hex:0xff37cf},
 {id:'pit',x:10,side:1,name:'THE TOASTER PIT',sub:"THE BREADLORD'S BASEMENT",machines:'DEBT DOZER · TOASTER SLOT · BREADLORD’S BELL',col:'#ff5a00',glow:'#FFD400',hex:0xff5a00},
];
const WING={};
WINGS.forEach(w=>{const g=new THREE.Group();g.position.set(w.x,0,w.side*7);g.rotation.y=w.side<0?0:Math.PI;scene.add(g);g.updateMatrixWorld(true);w.g=g;ZG[w.id]=g;WING[w.id]=w;w.door=new THREE.Vector3(w.x,0,w.side*7)});
function L2W(w,x,y,z){return new THREE.Vector3(x,y,z).applyMatrix4(w.g.matrixWorld)}
function wblock(w,x0,x1,z0,z1){const a=L2W(w,x0,0,z0),b=L2W(w,x1,0,z1);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
function zoneAt(p){if(Math.abs(p.z)<=7)return 'lobby';const n=p.z<0;if(p.x<-5)return n?'signal':'crumb';if(p.x>5)return n?'kart':'pit';return n?'crypt':'diner'}

// ---- light pool (constant light count => no shader recompiles when you change rooms)
const LP={pts:[],spot:null,hemi:null,flash:null,cur:null,next:null,fade:1,flick:[]};
for(let i=0;i<6;i++){const l=new THREE.PointLight(0xffffff,0,12,2);scene.add(l);LP.pts.push(l)}
LP.spot=new THREE.SpotLight(0xffffff,0,16,.6,.55,1.6);LP.spot.shadow.mapSize.set(1024,1024);LP.spot.shadow.bias=-.0004;LP.spot.shadow.normalBias=.03;LP.spot.shadow.camera.near=.3;LP.spot.shadow.camera.far=12;scene.add(LP.spot);scene.add(LP.spot.target);
LP.hemi=new THREE.HemisphereLight(0x8070a0,0x100818,.5);scene.add(LP.hemi);
LP.flash=new THREE.PointLight(0xffd400,0,7,2);scene.add(LP.flash);
const ZSPEC={};
function applySpec(spec,k){LP.pts.forEach((l,i)=>{const p=spec.pts[i];if(p){l.color.set(p.c);l.position.copy(p.p);l.distance=p.d||12;l.intensity=p.i*k;l.userData.base=p.i;l.userData.fl=p.f||0}else{l.intensity=0;l.userData.base=0}});
 const s=spec.spot;LP.spot.color.set(s.c);LP.spot.position.copy(s.p);LP.spot.target.position.copy(s.t);LP.spot.angle=s.a||.6;LP.spot.intensity=s.i*k;LP.spot.userData.base=s.i;
 LP.hemi.color.set(spec.hemi[0]);LP.hemi.groundColor.set(spec.hemi[1]);LP.hemi.intensity=spec.hemi[2]}
function useSpec(id,instant){const spec=ZSPEC[id];if(!spec||LP.cur===id&&!instant)return;if(instant){LP.cur=id;LP.next=null;LP.fade=1;applySpec(spec,1);return}LP.next=id}
function updateLights(dt,now){
 if(LP.next){LP.fade=Math.max(0,LP.fade-dt*7);if(LP.fade<=0){LP.cur=LP.next;LP.next=null;applySpec(ZSPEC[LP.cur],0)}}else LP.fade=Math.min(1,LP.fade+dt*4);
 const k=LP.fade;LP.pts.forEach((l,i)=>{const b=l.userData.base||0;const f=l.userData.fl?(1+Math.sin(now*13+i*3)*.12*l.userData.fl+Math.sin(now*29+i)*.08*l.userData.fl):1;l.intensity=b*k*f});
 LP.spot.intensity=(LP.spot.userData.base||0)*k;
 if(LP.flash.intensity>0)LP.flash.intensity=Math.max(0,LP.flash.intensity-dt*60)}
function flashAt(p,col=0xffd400,i=25){LP.flash.position.copy(p);LP.flash.color.set(col);LP.flash.intensity=i}
function P(c,i,x,y,z,d=12,f=0){return{c,i,p:new THREE.Vector3(x,y,z),d,f}}
function WP(w,c,i,x,y,z,d=12,f=0){return{c,i,p:L2W(w,x,y,z),d,f}}

// ---- shared particles (payout sparks)
const PART={n:600,geo:new THREE.BufferGeometry(),items:[],cursor:0};
{const n=PART.n;PART.pos=new Float32Array(n*3).fill(-999);PART.col=new Float32Array(n*3);PART.geo.setAttribute('position',new THREE.BufferAttribute(PART.pos,3));PART.geo.setAttribute('color',new THREE.BufferAttribute(PART.col,3));
 for(let i=0;i<n;i++)PART.items.push({life:0,v:new THREE.Vector3(),c:new THREE.Color(),g:1});
 const spr=ctex(64,64,(x)=>{const g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64)});
 PART.pts=new THREE.Points(PART.geo,new THREE.PointsMaterial({size:.05,map:spr,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true}));PART.pts.frustumCulled=false;scene.add(PART.pts)}
function burst(p,col=0xffd400,n=24,speed=1.6,grav=1){const c=new THREE.Color(col).multiplyScalar(2.2);for(let k=0;k<n;k++){const it=PART.items[PART.cursor];const i=PART.cursor;PART.cursor=(PART.cursor+1)%PART.n;it.life=rand(.5,1.1);it.max=it.life;it.g=grav;it.v.set(rand(-1,1),rand(.4,1.4),rand(-1,1)).normalize().multiplyScalar(speed*rand(.4,1));it.c.copy(c);PART.pos[i*3]=p.x+rand(-.03,.03);PART.pos[i*3+1]=p.y;PART.pos[i*3+2]=p.z+rand(-.03,.03)}}
function updateParticles(dt){let any=false;for(let i=0;i<PART.n;i++){const it=PART.items[i];if(it.life<=0)continue;any=true;it.life-=dt;if(it.life<=0){PART.pos[i*3+1]=-999;PART.col[i*3]=PART.col[i*3+1]=PART.col[i*3+2]=0;continue}it.v.y-=4*it.g*dt;PART.pos[i*3]+=it.v.x*dt;PART.pos[i*3+1]+=it.v.y*dt;PART.pos[i*3+2]+=it.v.z*dt;const a=it.life/it.max;PART.col[i*3]=it.c.r*a;PART.col[i*3+1]=it.c.g*a;PART.col[i*3+2]=it.c.b*a}
 if(any||PART.wasAny){PART.geo.attributes.position.needsUpdate=true;PART.geo.attributes.color.needsUpdate=true}PART.wasAny=any}

// ================= LOBBY =================
const floorH=canvasOf(512,512,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#000';for(let i=0;i<=4;i++){x.fillRect(i*128-2,0,4,h);x.fillRect(0,i*128-2,w,4)}x.filter='blur(1px)';x.drawImage(x.canvas,0,0);x.filter='none'});
const lobbyFloorTex=ctex(512,512,(x,w,h)=>{x.fillStyle='#0a0810';x.fillRect(0,0,w,h);for(let i=0;i<4;i++)for(let j=0;j<4;j++){x.fillStyle=(i+j)%2?'#16111f':'#0d0a13';x.fillRect(i*128,j*128,128,128)}
 const id=x.getImageData(0,0,w,h);for(let i=0;i<id.data.length;i+=4){if(Math.random()<.02){const v=rand(30,90);id.data[i]+=v;id.data[i+1]+=v*.8;id.data[i+2]+=v}}x.putImageData(id,0,0);
 x.strokeStyle='#ffd400';x.lineWidth=3;x.globalAlpha=.75;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*128,0);x.lineTo(i*128,h);x.stroke();x.beginPath();x.moveTo(0,i*128);x.lineTo(w,i*128);x.stroke()}
 x.globalAlpha=1;x.fillStyle='#ff2bd6';x.fillRect(128*2+56,128+56,16,16);x.fillStyle='#00f0ff';x.fillRect(56,128*3+56,16,16)},{rep:[7.5,3.5]});
const lobbyFloorRough=ctex(256,256,(x,w,h)=>{x.fillStyle='#333';x.fillRect(0,0,w,h);for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${rand(.03,.12)})`;x.beginPath();x.ellipse(rand(0,w),rand(0,h),rand(10,50),rand(5,20),rand(0,3),0,TAU);x.fill()}},{srgb:false,rep:[6,3]});
const lfMat=new THREE.MeshPhysicalMaterial({map:lobbyFloorTex,roughness:.22,roughnessMap:lobbyFloorRough,metalness:.15,clearcoat:1,clearcoatRoughness:.2,envMapIntensity:.45,normalMap:normalFromHeight(floorH,3,[7.5,3.5]),normalScale:new THREE.Vector2(.4,.4)});
const lf=new THREE.Mesh(new THREE.PlaneGeometry(30,14),lfMat);lf.rotation.x=-Math.PI/2;lf.receiveShadow=true;lobby.add(lf);
const ceilTex=ctex(256,256,(x,w,h)=>{x.fillStyle='#0a0910';x.fillRect(0,0,w,h);x.strokeStyle='#1c1826';x.lineWidth=4;for(let i=0;i<=4;i++){x.beginPath();x.moveTo(i*64,0);x.lineTo(i*64,h);x.stroke();x.beginPath();x.moveTo(0,i*64);x.lineTo(w,i*64);x.stroke()}},{rep:[8,4]});
const lc=new THREE.Mesh(new THREE.PlaneGeometry(30,14),new THREE.MeshStandardMaterial({map:ceilTex,roughness:.9}));lc.rotation.x=Math.PI/2;lc.position.y=LOBBY_H;lobby.add(lc);
const wallH=canvasOf(256,256,(x,w,h)=>{x.fillStyle='#808080';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){const g=x.createLinearGradient(i*64,0,i*64+64,0);g.addColorStop(0,'#404040');g.addColorStop(.08,'#c0c0c0');g.addColorStop(.92,'#a0a0a0');g.addColorStop(1,'#303030');x.fillStyle=g;x.fillRect(i*64,0,64,h)}});
const lobbyWallTex=ctex(256,256,(x,w,h)=>{const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#150c22');g.addColorStop(1,'#241238');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=0;i<4;i++){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(i*64,0,3,h);x.fillStyle='rgba(255,43,214,.10)';x.fillRect(i*64+30,0,3,h)}},{rep:[8,1]});
const lwMat=new THREE.MeshStandardMaterial({map:lobbyWallTex,roughness:.55,metalness:.2,normalMap:normalFromHeight(wallH,2,[8,1])});
function lwall(w,h,d,x,y,z){const m=box(w,h,d,lwMat,x,y,z,lobby);m.receiveShadow=true;return m}
lwall(.4,LOBBY_H,14,-15.2,LOBBY_H/2,0);block(-15.6,-15,-7,7);
lwall(.4,LOBBY_H,14,15.2,LOBBY_H/2,0);block(15,15.6,-7,7);
[-1,1].forEach(sd=>{const z=sd*7.2;[[-15.4,-11.5],[-8.5,-1.5],[1.5,8.5],[11.5,15.4]].forEach(([a,b])=>{lwall(b-a,LOBBY_H,.4,(a+b)/2,LOBBY_H/2,z);block(a,b,Math.min(z-.2*sd,z+.2*sd)-.2,Math.max(z-.2*sd,z+.2*sd)+.2)});
 [-10,0,10].forEach(dx=>lwall(3,LOBBY_H-3.2,.4,dx,3.2+(LOBBY_H-3.2)/2,z))});
// chrome wainscot + neon trims
// rails/trims stop at each doorway (v0.3.1: they used to run straight across the openings)
const WALL_RUNS=[[-15,-11.5],[-8.5,-1.5],[1.5,8.5],[11.5,15]];
[-1,1].forEach(sd=>{box(30,.05,.05,sd<0?M.neonM:M.neonC,0,LOBBY_H-.1,sd*6.97,lobby);WALL_RUNS.forEach(([a,b])=>{box(b-a,.12,.06,M.chrome,(a+b)/2,.95,sd*6.98,lobby);box(b-a,.05,.05,sd<0?M.neonC:M.neonM,(a+b)/2,.05,sd*6.97,lobby)})});
[-1,1].forEach(sd=>{box(.06,.12,14,M.chrome,sd*14.98,.95,0,lobby);box(.05,.05,14,sd<0?M.neonC:M.neonM,sd*14.97,LOBBY_H-.1,0,lobby)});
// ceiling light panels + truss
{const pm=neon(0xfff4e0,1.8);for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++){const p=new THREE.Mesh(new THREE.PlaneGeometry(1.8,.3),j===0?neon(0xffd400,1.6):pm);p.rotation.x=Math.PI/2;p.position.set(i*4.2,LOBBY_H-.01,j*3.8);lobby.add(p)}
 [-2,2].forEach(z=>{const t=new THREE.Mesh(new THREE.CylinderGeometry(.05,.05,30,10),M.brushed);t.rotation.z=Math.PI/2;t.position.set(0,4.55,z);lobby.add(t);const t2=t.clone();t2.position.y=4.25;lobby.add(t2);for(let x=-14;x<=14;x+=1){const d=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,.42,6),M.brushed);d.position.set(x,4.4,z);d.rotation.z=(x%2?1:-1)*.7;lobby.add(d)}})}
// pillars
[[-5,-3.6],[5,-3.6],[-5,3.6],[5,3.6]].forEach(([x,z])=>{const p=cyl(.24,LOBBY_H,M.chrome,x,LOBBY_H/2,z,lobby,32);p.castShadow=true;[.9,2.7,4.4].forEach((y,i)=>{const r=new THREE.Mesh(new THREE.TorusGeometry(.27,.025,8,32),i===1?M.neonM:M.neonC);r.rotation.x=Math.PI/2;r.position.set(x,y,z);lobby.add(r)});cyl(.36,.12,M.black,x,.06,z,lobby,32);blob(1.1,1.1,x,z,lobby);block(x-.32,x+.32,z-.32,z+.32)});

// chase-light bulbs (instanced; one draw per sign)
const CHASE=[];
function chaseFrame(parent,w,h,{n=null,x=0,y=0,z=0,ry=0,cols=[0xffd400,0xff2bd6,0x00f0ff],size=.035}={}){const per=n||Math.round((w+h)*2/.22);const pts=[];for(let i=0;i<per;i++){const t=i/per*(2*w+2*h);let px,py;if(t<w){px=-w/2+t;py=h/2}else if(t<w+h){px=w/2;py=h/2-(t-w)}else if(t<2*w+h){px=w/2-(t-w-h);py=-h/2}else{px=-w/2;py=-h/2+(t-2*w-h)}pts.push([px,py])}
 const im=new THREE.InstancedMesh(new THREE.SphereGeometry(size,8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),per);const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);g.add(im);const m4=new THREE.Matrix4();pts.forEach((p,i)=>{m4.makeTranslation(p[0],p[1],0);im.setMatrixAt(i,m4);im.setColorAt(i,new THREE.Color(0))});im.userData.noAO=true;CHASE.push({im,per,cols:cols.map(c=>new THREE.Color(c)),ph:rand(0,10),g});return g}
const _cc=new THREE.Color();
function updateChase(now){for(const c of CHASE){if(!c.g.parent||!isVisibleChain(c.g))continue;const step=Math.floor(now*8+c.ph);for(let i=0;i<c.per;i++){const on=(i+step)%3===0;_cc.copy(c.cols[Math.floor(i/3)%c.cols.length]).multiplyScalar(on?4:.35);c.im.setColorAt(i,_cc)}c.im.instanceColor.needsUpdate=true}}
function isVisibleChain(o){while(o){if(!o.visible)return false;o=o.parent}return true}

// main hanging marquee
{const g=new THREE.Group();g.position.set(0,3.75,0);lobby.add(g);
 const t=makeSign("TOASTY'S PRIZE FLOOR",{w:1024,h:256,size:130,sub:'WIN STUBS · TOAST THEM · BRAG ABOUT A PLUSH',bg:'#07040c'});
 rbox(6.6,1.25,.32,M.black,0,0,0,g,.08);[-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(6.2,1.05),new THREE.MeshBasicMaterial({map:t,fog:false}));p.material.color.setScalar(1.8);p.position.z=s*.165;if(s<0)p.rotation.y=Math.PI;g.add(p);chaseFrame(g,6.4,1.2,{z:s*.17,ry:s<0?Math.PI:0})});
 [-2.6,2.6].forEach(x=>{const c=new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.6,6),M.chrome);c.position.set(x,.92,0);g.add(c)})}

// doorways + marquees
const POSTER={signal:'assets/poster/signal.jpg',crypt:'assets/poster/crypt.jpg',kart:'assets/poster/kart.jpg',crumb:'assets/poster/crumb.jpg',diner:'assets/poster/diner.jpg',pit:'assets/poster/pit.jpg'};
function marqueeTex(w){return imgTex(POSTER[w.id],{w:1024,h:256,fallback:'#000',draw:(x,im,W,H)=>{x.fillStyle='#05040a';x.fillRect(0,0,W,H);const ih=H-24,iw=im.width*ih/im.height;const pw=Math.min(iw,360);x.save();x.beginPath();x.rect(12,12,pw,ih);x.clip();x.drawImage(im,12+(pw-iw)/2,12,iw,ih);x.restore();x.strokeStyle=w.col;x.lineWidth=4;x.strokeRect(12,12,pw,ih);
 x.textAlign='center';x.textBaseline='middle';const cx=12+pw+(W-pw-24)/2,mw=W-pw-48;let fs=78;x.font=`${fs}px Impact,"Arial Black"`;while(x.measureText(w.name).width>mw&&fs>30){fs-=2;x.font=`${fs}px Impact,"Arial Black"`}
 x.shadowColor=w.glow;x.shadowBlur=20;x.fillStyle=w.glow;x.fillText(w.name,cx+3,H*.38);x.fillStyle=w.col;x.fillText(w.name,cx,H*.38);x.shadowBlur=8;x.font='bold 26px system-ui';x.fillStyle='#fff';x.fillText(w.sub,cx,H*.66);x.fillStyle='#00f0ff';x.font='bold 22px system-ui';x.fillText(w.machines,cx,H*.85)}})}
// themed doorways are built in 03b-doors.js

// ================= PRIZES =================
const PRIZES=[
 {id:'bat',wing:'crypt',name:'Crumb Bat Keychain',cost:25,ic:'🦇',desc:'Flaps if you shake it. Sheds crumbs. Not a pet.'},
 {id:'magnet',wing:'crypt',name:'Glow-Crust Skull Magnet',cost:50,ic:'💀',desc:'Holds one (1) takeout menu to any crypt fridge.'},
 {id:'standee',wing:'crypt',name:'Toast Lord Mini Standee',cost:90,ic:'👑',desc:'Cardboard royalty. Bow to the crust.'},
 {id:'plush',wing:'crypt',name:'Butter Ghoul Plush',cost:150,ic:'👻',desc:'Soft, spooky, faintly salted. Do not microwave.'},
 {id:'chalice',wing:'crypt',name:'Golden Crust Chalice',cost:240,ic:'🏆',desc:'Drink from it and feel 4% more toasted.'},
 {id:'antenna',wing:'signal',name:'Rabbit-Ear Antenna Headband',cost:30,ic:'📡',desc:'Picks up two channels: static and more static.'},
 {id:'snowglobe',wing:'signal',name:'Static Snow Globe',cost:55,ic:'🔮',desc:'Shake it. It snows NO SIGNAL.'},
 {id:'exitlight',wing:'signal',name:'EXIT Sign Night-Light',cost:85,ic:'🚪',desc:'Always shows the way out. Never says where to.'},
 {id:'crtbank',wing:'signal',name:'Tiny CRT Piggy Bank',cost:170,ic:'📺',desc:'Feed it Tokens. It hums a test tone of gratitude.'},
 {id:'stickers',wing:'crumb',name:'Marker Scribble Sticker Sheet',cost:20,ic:'✏️',desc:'Wobbly outlines included. Hands may smell like marker.'},
 {id:'gremlin',wing:'crumb',name:'Crust Gremlin Cardboard Standee',cost:45,ic:'👹',desc:'Taped together with love and one brass fastener.'},
 {id:'fastener',wing:'crumb',name:'Giant Brass Fastener Pin',cost:70,ic:'📌',desc:'Holds your whole life together. Probably.'},
 {id:'dice',wing:'crumb',name:'Wild Skull Dice',cost:130,ic:'🎲',desc:'Every face is a skull. Every roll is wild.'},
 {id:'iou',wing:'pit',name:'Breadlord IOU Note',cost:25,ic:'📜',desc:'Legally binding in exactly one basement.'},
 {id:'knife',wing:'pit',name:'Lucky Butter Knife Charm',cost:55,ic:'🔪',desc:'Dull on purpose. Spreads luck evenly.'},
 {id:'minislot',wing:'pit',name:'Pull-Lever Mini Slot',cost:135,ic:'🎰',desc:'Pays out in pretend crumbs. Like a real slot, but honest.'},
 {id:'ingot',wing:'pit',name:'Golden Crumb Ingot',cost:220,ic:'🥇',desc:'One ingot = 4,000 compressed crumbs. Do not eat.'},
 {id:'freshener',wing:'kart',name:'Monday Motors Air Freshener',cost:25,ic:'🌲',desc:'Scent: New Toast. Lasts until Tuesday.'},
 {id:'flag',wing:'kart',name:'Checkered Butter Flag',cost:45,ic:'🏁',desc:'Wave it at the finish line. Or at breakfast.'},
 {id:'rocket',wing:'kart',name:'Toast Rocket Toy',cost:80,ic:'🚀',desc:'Leaves a crumb trail on the carpet. Vroom.'},
 {id:'toytruck',wing:'kart',name:'Stainless Toy Truck',cost:155,ic:'🛻',desc:'Angular. Shiny. Comes with a tiny skeleton driver.'},
 {id:'neonmag',wing:'diner',name:'OPEN 24 HRS Neon Magnet',cost:30,ic:'🧲',desc:'Glows faintly. Holds one receipt forever.'},
 {id:'bell',wing:'diner',name:'Diner Order Bell',cost:60,ic:'🛎️',desc:'DING. Order up. Nobody comes.'},
 {id:'mug',wing:'diner',name:'Bottomless Jam Mug',cost:90,ic:'☕',desc:'Grape jam only. It is never blood. It is grape.'},
 {id:'bobble',wing:'diner',name:'Repairman Bobblehead',cost:145,ic:'🔧',desc:'His CRT head nods at everything you say.'},
];
const SETPLUSH={crypt:{id:'p_crypt',name:'Toast Lord Plush',ic:'👑'},signal:{id:'p_signal',name:'Static Skull Plush',ic:'📺'},crumb:{id:'p_crumb',name:'Crust Gremlin Plush',ic:'👹'},pit:{id:'p_pit',name:'Plush Breadlord',ic:'🥖'},kart:{id:'p_kart',name:'Drifty Truck Plush',ic:'🛻'},diner:{id:'p_diner',name:'Repairman Plush',ic:'🔧'}};
Object.entries(SETPLUSH).forEach(([w,p])=>PRIZES.push({id:p.id,wing:w,name:p.name,cost:0,ic:p.ic,set:true,desc:'Card-set reward. Cannot be bought. Can be hugged.'}));
const PRIZE=Object.fromEntries(PRIZES.map(p=>[p.id,p]));
const CARDS={
 crypt:[['Skull Coin','💀'],['Toast Lord','👑'],['Candle Ghost','🕯️'],['Golden Chalice','🏆'],['R.I.P. Crust','🪦']],
 signal:[['Static Skull','📺'],['EXIT Sign','🚪'],['Rabbit Ears','📡'],['Test Pattern','🌈'],['Broadcast Toast','🍞']],
 crumb:[['Bone Tile','🦴'],['Ember Tile','🔥'],['Butter Slime','🧈'],['Crust Gremlin','👹'],['Wild Skull','🎲']],
 pit:[['The Breadlord','🥖'],['Burnt Toast','♨️'],['Avocado Toast','🥑'],['Fork in the Outlet','🍴'],['Golden Crumbs','✨']],
 kart:[['Toast Rocket','🚀'],['850HP Lightbar','💡'],['Drift Boost','💨'],['Monday Motors','🏁'],['Lake Jump','🌊']],
 diner:[['The Repairman','🔧'],['Butter Spread','🧈'],['Jam Spread','🍇'],['Diner Bell','🛎️'],['Toast Meter','🌡️']],
};
const toastM=painted(0xe3a24a,{rough:.85,clear:0}),crustM=painted(0x8a5a1c,{rough:.9,clear:0}),boneM=painted(0xf4f1e8,{rough:.6,clear:.2}),inkM=painted(0x0b0a0f,{rough:.4,clear:.6}),butterM=painted(0xf6d36b,{rough:.75,clear:0});
const plushMat=c=>new THREE.MeshStandardMaterial({color:c,roughness:1,map:noiseTex(64,64,'#ffffff',60,[2,2])});
function iconPlane(map,w,h,y,{emis=0,double=true}={}){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.5,side:double?THREE.DoubleSide:THREE.FrontSide,emissive:0xffffff,emissiveMap:emis?map:null,emissiveIntensity:emis}));m.position.y=y;return m}
function prizeModel(id){const g=new THREE.Group();const add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);g.add(m);return m};const S_=(r,mat,ws=16)=>new THREE.Mesh(new THREE.SphereGeometry(r,ws,Math.max(8,ws*.75)),mat);
 const eyes=(y,z,s=.045,r=.022)=>[-1,1].forEach(k=>add(S_(r,inkM,8),k*s,y,z));
 switch(id){
 case 'bat':{const b=add(S_(.07,toastM,12),0,.08,0);b.scale.set(1,.85,.8);[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.ConeGeometry(.07,.16,3),crustM);w.rotation.z=s*Math.PI/2;w.scale.z=.25;add(w,s*.12,.1,0)});const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.008,6,16),M.chrome);add(ring,0,.19,0);[-1,1].forEach(s=>add(S_(.012,M.neonY,6),s*.025,.095,.055));break}
 case 'magnet':case 'neonmag':case 'stickers':{const t=ctex(64,64,(x)=>{if(id==='magnet')pix(x,SKULL,8,8,4);else if(id==='neonmag'){x.fillStyle='#14110a';x.fillRect(0,0,64,64);x.font='bold 15px Impact';x.textAlign='center';x.fillStyle='#ff37cf';x.fillText('OPEN',32,24);x.fillStyle='#00edff';x.fillText('24 HRS',32,44)}else{x.fillStyle='#c9a26a';x.fillRect(0,0,64,64);x.strokeStyle='#111';x.lineWidth=3;for(let i=0;i<4;i++){x.beginPath();x.arc(16+(i%2)*32,16+Math.floor(i/2)*32,11,0,TAU);x.stroke()}x.fillStyle='#ffd400';x.fillRect(10,10,10,10)}},{nearest:id==='magnet'});
  const fm=new THREE.MeshStandardMaterial({map:t,transparent:id==='magnet',emissive:0xffffff,emissiveMap:t,emissiveIntensity:id==='neonmag'?1.2:.25});add(new THREE.Mesh(new THREE.BoxGeometry(.22,.22,.03),[boneM,boneM,boneM,boneM,fm,boneM]),0,.13,0);break}
 case 'standee':case 'gremlin':{const t=ctex(64,64,(x)=>{if(id==='standee')pix(x,TOASTLORD,6,6,4);else{x.fillStyle='#c9a26a';x.beginPath();x.ellipse(32,36,22,20,0,0,TAU);x.fill();x.strokeStyle='#111';x.lineWidth=3;x.stroke();x.fillStyle='#111';x.fillRect(22,30,6,6);x.fillRect(36,30,6,6);x.beginPath();x.moveTo(20,46);x.lineTo(44,46);x.stroke();x.fillStyle='#8a5a1c';x.beginPath();x.moveTo(14,22);x.lineTo(22,6);x.lineTo(28,20);x.fill();x.beginPath();x.moveTo(50,22);x.lineTo(42,6);x.lineTo(36,20);x.fill()}},{nearest:id==='standee'});add(iconPlane(t,.32,.32,.19));add(new THREE.Mesh(new THREE.BoxGeometry(.22,.025,.1),painted(0xa07a4a,{rough:.9,clear:0})),0,.012,0);break}
 case 'plush':{const b=add(S_(.12,plushMat(0xf6d36b)),0,.14,0);b.scale.set(1,1.15,.9);const tail=new THREE.Mesh(new THREE.ConeGeometry(.12,.12,16),plushMat(0xf6d36b));tail.rotation.x=Math.PI;add(tail,0,.03,0);eyes(.18,.1);break}
 case 'chalice':{const pts=[[0,0],[.08,0],[.08,.015],[.025,.03],[.02,.12],[.07,.16],[.1,.26],[.095,.27],[.06,.18],[0,.17]].map(p=>new THREE.Vector2(p[0],p[1]));add(new THREE.Mesh(new THREE.LatheGeometry(pts,32),M.gold));const sl=add(new THREE.Mesh(new THREE.BoxGeometry(.12,.13,.02),toastM),0,.3,0);sl.rotation.z=.2;break}
 case 'antenna':{const h=new THREE.Mesh(new THREE.TorusGeometry(.1,.012,8,24,Math.PI),M.black);add(h,0,.06,0);[-1,1].forEach(s=>{const r=new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.26,6),M.chrome);r.rotation.z=s*.45;add(r,s*.1,.24,0);add(S_(.018,M.neonC,8),s*.155,.36,0)});break}
 case 'snowglobe':{add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.11,.06,24),M.black),0,.03,0);const gl=add(S_(.1,new THREE.MeshPhysicalMaterial({color:0xcff4ff,roughness:0,transmission:0,transparent:true,opacity:.25,clearcoat:1}),24),0,.15,0);const st=ctex(64,64,(x)=>{const id=x.createImageData(64,64);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*255;id.data[i]=id.data[i+1]=id.data[i+2]=v;id.data[i+3]=255}x.putImageData(id,0,0)});add(new THREE.Mesh(new THREE.BoxGeometry(.08,.06,.05),[M.black,M.black,M.black,M.black,new THREE.MeshBasicMaterial({map:st}),M.black]),0,.13,0);break}
 case 'exitlight':{const t=makeSign('EXIT',{w:256,h:96,size:80,col:'#FFD400',glow:'#ff5a00',bg:'#111'});add(new THREE.Mesh(new THREE.BoxGeometry(.26,.11,.05),[M.black,M.black,M.black,M.black,new THREE.MeshBasicMaterial({map:t}),M.black]),0,.1,0);add(new THREE.Mesh(new THREE.BoxGeometry(.04,.05,.03),M.chrome),0,.025,0);break}
 case 'crtbank':{const t=ctex(64,48,(x)=>{const id=x.createImageData(64,48);for(let i=0;i<id.data.length;i+=4){const v=Math.random()*200;id.data[i]=v;id.data[i+1]=v;id.data[i+2]=v+40;id.data[i+3]=255}x.putImageData(id,0,0);x.fillStyle='#ffd400';x.font='bold 10px monospace';x.textAlign='center';x.fillText('NO SIGNAL',32,28)});add(new THREE.Mesh(new RoundedBoxGeometry(.24,.2,.2,2,.03),[painted(0x2a2a30),painted(0x2a2a30),painted(0x2a2a30),painted(0x2a2a30),new THREE.MeshBasicMaterial({map:t}),painted(0x2a2a30)]),0,.12,0);add(new THREE.Mesh(new THREE.BoxGeometry(.06,.01,.02),M.black),0,.225,0);break}
 case 'fastener':{add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,.02,32),M.brass),0,.2,0).rotation.x=Math.PI/2;[-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.BoxGeometry(.03,.18,.006),M.brass);l.rotation.z=s*.25;add(l,s*.02,.1,-.012)});break}
 case 'dice':{const d=add(new THREE.Mesh(new RoundedBoxGeometry(.16,.16,.16,3,.03),new THREE.MeshPhysicalMaterial({color:0xf4f1e8,roughness:.3,clearcoat:1,map:ctex(64,64,(x)=>{x.fillStyle='#f4f1e8';x.fillRect(0,0,64,64);pix(x,SKULL,8,8,4)},{nearest:true})})),0,.08,0);d.rotation.set(.3,.6,0);break}
 case 'iou':{const t=ctex(128,96,(x)=>{x.fillStyle='#efe3c0';x.fillRect(0,0,128,96);x.fillStyle='#4a2a10';x.font='bold 22px serif';x.textAlign='center';x.fillText('I.O.U.',64,30);x.font='12px serif';x.fillText('ONE (1) CRUMB',64,52);x.fillText('— THE BREADLORD',64,74)});const p=add(new THREE.Mesh(new THREE.PlaneGeometry(.26,.19),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.9})),0,.12,0);p.rotation.x=-.25;break}
 case 'knife':{const k=add(new THREE.Mesh(new THREE.BoxGeometry(.03,.2,.01),M.chrome),0,.16,0);k.rotation.z=.4;add(new THREE.Mesh(new THREE.BoxGeometry(.04,.1,.03),painted(0xffd400)),.045,.06,0).rotation.z=.4;add(new THREE.Mesh(new THREE.TorusGeometry(.03,.006,6,16),M.brass),.07,.01,0);break}
 case 'minislot':{add(new THREE.Mesh(new RoundedBoxGeometry(.2,.22,.12,2,.02),painted(0xff5a00,{metal:.3})),0,.11,0);const t=ctex(96,32,(x)=>{x.fillStyle='#fff';x.fillRect(0,0,96,32);['#ffd400','#ff0040','#ffd400'].forEach((c,i)=>{x.fillStyle=c;x.beginPath();x.arc(16+i*32,16,10,0,TAU);x.fill()})});add(new THREE.Mesh(new THREE.PlaneGeometry(.16,.055),new THREE.MeshBasicMaterial({map:t})),0,.14,.061);add(new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.12,6),M.chrome),.12,.17,0);add(S_(.02,neon(0xff0040,1.5),8),.12,.235,0);break}
 case 'ingot':{const s=new THREE.Shape();s.moveTo(-.12,0);s.lineTo(.12,0);s.lineTo(.09,.07);s.lineTo(-.09,.07);s.lineTo(-.12,0);const m=add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:2}),M.gold),0,0,-.05);break}
 case 'freshener':{const s=new THREE.Shape();s.moveTo(0,.2);s.lineTo(.07,.12);s.lineTo(.04,.12);s.lineTo(.09,.04);s.lineTo(.01,.04);s.lineTo(.01,0);s.lineTo(-.01,0);s.lineTo(-.01,.04);s.lineTo(-.09,.04);s.lineTo(-.04,.12);s.lineTo(-.07,.12);s.lineTo(0,.2);add(new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:.006,bevelEnabled:false}),painted(0xffd400,{rough:.8,clear:0})),0,.02,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.1,4),M.black),0,.27,0);break}
 case 'flag':{add(new THREE.Mesh(new THREE.CylinderGeometry(.006,.006,.34,6),M.chrome),-.08,.17,0);const t=ctex(64,48,(x)=>{for(let i=0;i<8;i++)for(let j=0;j<6;j++){x.fillStyle=(i+j)%2?'#111':'#f6d36b';x.fillRect(i*8,j*8,8,8)}});const f=add(new THREE.Mesh(new THREE.PlaneGeometry(.18,.12,6,1),new THREE.MeshStandardMaterial({map:t,side:THREE.DoubleSide,roughness:.9})),.01,.27,0);const pa=f.geometry.attributes.position;for(let i=0;i<pa.count;i++)pa.setZ(i,Math.sin(pa.getX(i)*30)*.012);break}
 case 'rocket':{const b=add(new THREE.Mesh(new RoundedBoxGeometry(.1,.2,.04,2,.015),toastM),0,.14,0);const n=add(new THREE.Mesh(new THREE.ConeGeometry(.05,.08,4),M.chrome),0,.28,0);n.rotation.y=Math.PI/4;[-1,1].forEach(s=>{const f=add(new THREE.Mesh(new THREE.BoxGeometry(.04,.06,.01),painted(0xff0040)),s*.065,.06,0);f.rotation.z=s*.4});add(S_(.03,neon(0xff8a00,2),8),0,.03,0);break}
 case 'toytruck':{const t=makeTruck(.3,{driver:true});t.position.y=.04;g.add(t);break}
 case 'bell':{add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.02,24),M.black),0,.01,0);add(new THREE.Mesh(new THREE.SphereGeometry(.08,24,12,0,TAU,0,Math.PI/2),M.chrome),0,.02,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.04,8),M.chrome),0,.11,0);add(S_(.015,M.chrome,8),0,.13,0);break}
 case 'mug':{add(new THREE.Mesh(new THREE.CylinderGeometry(.07,.065,.15,24),painted(0xf2ecd6)),0,.075,0);const h=add(new THREE.Mesh(new THREE.TorusGeometry(.04,.012,8,16),painted(0xf2ecd6)),.075,.08,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.062,.062,.01,24),painted(0xb54e8c,{rough:.2,clear:1})),0,.145,0);break}
 case 'bobble':{add(new THREE.Mesh(new THREE.CylinderGeometry(.05,.06,.12,12),painted(0x3a4a6a,{rough:.7})),0,.06,0);const t=ctex(64,48,(x)=>{x.fillStyle='#062a20';x.fillRect(0,0,64,48);x.fillStyle='#3cff9a';x.fillRect(16,14,8,8);x.fillRect(40,14,8,8);x.fillRect(18,32,28,4)});add(new THREE.Mesh(new RoundedBoxGeometry(.17,.13,.13,2,.02),[painted(0x6a6a70),painted(0x6a6a70),painted(0x6a6a70),painted(0x6a6a70),new THREE.MeshBasicMaterial({map:t}),painted(0x6a6a70)]),0,.2,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.004,.004,.05,4),M.black),.04,.29,0);break}
 default:{// set plushes
  const cfg={p_crypt:[0xe3a24a,'crown'],p_signal:[0xd0d8e8,'tv'],p_crumb:[0xc9a26a,'horns'],p_pit:[0xd9a25a,'crown'],p_kart:[0xc8ced6,'wheels'],p_diner:[0x6a6a70,'tv']}[id]||[0xffffff,''];
  const pm=plushMat(cfg[0]);const b=add(S_(.14,pm),0,.15,0);b.scale.set(1.1,1,1);const hd=add(S_(.11,pm),0,.33,0);eyes(.35,.095,.04,.02);
  if(cfg[1]==='crown'){const c=new THREE.Mesh(new THREE.CylinderGeometry(.07,.08,.05,5,1,true),M.gold);add(c,0,.45,0)}
  if(cfg[1]==='tv'){hd.scale.set(1.2,.9,1);add(new THREE.Mesh(new THREE.PlaneGeometry(.12,.08),new THREE.MeshBasicMaterial({color:0x40ffa0})),0,.33,.11)}
  if(cfg[1]==='horns')[-1,1].forEach(s=>{const h=new THREE.Mesh(new THREE.ConeGeometry(.03,.08,8),plushMat(0x8a5a1c));h.rotation.z=-s*.4;add(h,s*.07,.45,0)});
  if(cfg[1]==='wheels')[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.05,.025,8,16),plushMat(0x222222));w.rotation.y=Math.PI/2;add(w,s*.15,.06,0)});
  [-1,1].forEach(s=>add(S_(.05,pm,10),s*.15,.17,.04))}}
 return g}
// generic stainless angular toy truck (no brand marks)
function makeTruck(len=1,{driver=false,mat=null}={}){const g=new THREE.Group();const s=new THREE.Shape();const L=len,H=len*.32;
 s.moveTo(-L/2,H*.25);s.lineTo(-L/2,H*.62);s.lineTo(-L*.05,H);s.lineTo(L/2,H*.62);s.lineTo(L/2,H*.25);s.lineTo(-L/2,H*.25);
 const body=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:len*.42,bevelEnabled:true,bevelSize:len*.01,bevelThickness:len*.01,bevelSegments:1}),mat||M.brushed);body.position.z=-len*.21;g.add(body);
 const win=new THREE.Mesh(new THREE.PlaneGeometry(L*.36,H*.26),new THREE.MeshPhysicalMaterial({color:0x101820,roughness:.05,metalness:.3,clearcoat:1}));win.position.set(L*.15,H*.82,0);win.rotation.y=Math.PI/2;win.rotation.x=0;win.rotation.order='YXZ';win.rotation.x=-.65;g.add(win);
 const lb=new THREE.Mesh(new THREE.BoxGeometry(len*.012,len*.012,len*.36),neon(0xfff4e0,3));lb.position.set(L/2+len*.012,H*.52,0);g.add(lb);
 const tl=new THREE.Mesh(new THREE.BoxGeometry(len*.012,len*.012,len*.38),neon(0xff2020,3));tl.position.set(-L/2-len*.012,H*.55,0);g.add(tl);
 const wg=new THREE.CylinderGeometry(len*.1,len*.1,len*.07,16);[[-.3,1],[.3,1],[-.3,-1],[.3,-1]].forEach(([x,z])=>{const w=new THREE.Mesh(wg,M.rubber);w.rotation.x=Math.PI/2;w.position.set(x*L,len*.1,z*len*.22);g.add(w)});
 if(driver){const sk=new THREE.Mesh(new THREE.SphereGeometry(len*.06,10,8),boneM);sk.position.set(L*.02,H*.95,len*.08);g.add(sk)}
 return g}
function holoify(g){g.traverse(o=>{if(o.isMesh){o.material=new THREE.MeshBasicMaterial({color:new THREE.Color(0x00f0ff).multiplyScalar(1.6),transparent:true,opacity:.32,blending:THREE.AdditiveBlending,depthWrite:false,wireframe:false})}});return g}
