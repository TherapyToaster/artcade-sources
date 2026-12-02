
// ================= v0.3: SIX NEW GAME TYPES =================
// claw crane (lobby/Crypt) · whack-a-mole (No Signal) · roll lane (Kart) · stacker (Crumb) · coin toss w/ Rapier (Diner) · ticket wheel (Pit)
const LOBBYW={id:'lobby',g:lobby,col:'#FFD400',glow:'#ff2bd6',name:"TOASTY'S PRIZE FLOOR"};
const NEWM=[];
function newMachine(m){m.kind='screen';NEWM.push(m);m.key=m.key||(()=>{});m.aim=m.aim||(()=>{});m.enter=m.enter||(()=>{});return m}
function footprint(m,x0,x1,z0,z1){const a=m.L(x0,0,z0),b=m.L(x1,0,z1);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
function tri(t,hz){const p=(t*hz)%1;return p<.5?p*2:2-p*2}
function nearM(m,d=6){return camera.position.distanceTo(m.worldPos)<d}
function bonusCard(wing,chance,at){if(Math.random()<chance)awardCard(wing,FASTSIM?null:at)}
function ledScreen(m,w,h,pw,ph,parent,x,y,z){const t=ctex(w,h,()=>{});const s=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshBasicMaterial({map:t}));s.material.color.setScalar(1.25);s.position.set(x,y,z);s.userData.noAO=true;parent.add(s);return {t,s}}
function meterBar(x,X,Y,W,H,v,{lo='#00f0ff',hi='#ff2bd6',label='POWER'}={}){x.fillStyle='#111';x.fillRect(X,Y,W,H);const g=x.createLinearGradient(X,0,X+W,0);g.addColorStop(0,lo);g.addColorStop(1,hi);x.fillStyle=g;x.fillRect(X+2,Y+2,(W-4)*clamp(v,0,1),H-4);x.strokeStyle='#fff';x.lineWidth=2;x.strokeRect(X,Y,W,H);x.fillStyle='#fff';x.font='bold 12px monospace';x.textAlign='left';x.fillText(label,X,Y-4)}
const _pmCache={};function pmat(c){return _pmCache[c]||(_pmCache[c]=plushMat(c))}
// extra sounds for the new games
Object.assign(SFX,{
 claw(){tone(220,'sawtooth',.03,.12,0,1.2)},
 grab(){tone(140,'square',.06,.08);noise(.06,.05,1500,2)},
 whack(){tone(120,'triangle',.25,.12,0,.5);noise(.18,.06,800,1)},
 zap(){tone(1800,'square',.05,.06,0,.3);noise(.08,.1,6000,1);tone(900,'sawtooth',.04,.12,.04,.5)},
 roll(){if(!rl('roll',90))return;noise(.05,.08,300,.8)},
 thunk(){tone(300,'triangle',.12,.1,0,.6);noise(.06,.05,1200,1)},
 flap(){if(!rl('flap',25))return;tone(rand(1500,1800),'square',.035,.02);noise(.05,.02,4000,3)},
 stack(){tone(440,'square',.06,.06);tone(660,'square',.04,.08,.05)},
 crumble(){noise(.15,.25,700,.6);tone(180,'sawtooth',.05,.2,0,.5)},
 clinkCup(){tone(rand(2400,3000),'sine',.1,.2);tone(rand(3600,4200),'sine',.05,.15,.01)},
});

// ---------------------------------------------------------------- GRAVE GRABBER (claw crane · lobby · Crypt)
const GG_KINDS={ghoul:{v:9,grip:.8,name:'BUTTER GHOUL',w:.34},skull:{v:8,grip:.75,name:'BONE BUDDY',w:.3},bat:{v:8,grip:.7,name:'CRUMB BAT',w:.26},chalice:{v:22,grip:.45,name:'GOLDEN CHALICE',w:.1}};
const GG=newMachine({id:'gravegrabber',name:'GRAVE GRABBER',cost:3,state:'idle',t:0,cx:-.36,cz:.36,cy:1.86,home:[-.36,.36],prizes:[],held:null,last:'',open:1,sway:0,
 help:'CLICK / SPACE: 3 Tokens · CLICK stops the claw across · CLICK again stops it deep · A/D nudge · it drops by itself · E / Q step back'});
{const g=placeMachine(GG,LOBBYW,-7.0,-6.05,0);const W=1.1,D=1.1,FY=.96;GG.FY=FY;
 const body=painted(0x2a0f3a,{rough:.3,clear:1,metal:.35});
 const base=rbox(W,FY,D,body,0,FY/2,0,g,.05);base.castShadow=base.receiveShadow=true;
 box(W+.02,.04,D+.02,M.gold,0,FY+.01,0,g);box(W+.02,.04,D+.02,M.gold,0,.04,0,g);
 const fl=ctex(256,256,(x,w,h)=>{x.fillStyle='#1a0d24';x.fillRect(0,0,w,h);for(let i=0;i<70;i++){x.fillStyle=`rgba(255,212,0,${rand(.05,.2)})`;x.beginPath();x.arc(rand(0,w),rand(0,h),rand(1,3),0,TAU);x.fill()}x.strokeStyle='rgba(255,43,214,.25)';x.lineWidth=3;for(let i=0;i<8;i++){x.beginPath();x.arc(w/2,h/2,i*18,0,TAU);x.stroke()}});
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(W-.04,D-.04),new THREE.MeshStandardMaterial({map:fl,roughness:.9}));floor.rotation.x=-Math.PI/2;floor.position.y=FY+.031;g.add(floor);
 // glass box + chrome posts
 const GH=1.12;[[-1,-1],[1,-1],[-1,1],[1,1]].forEach(([sx,sz])=>rbox(.05,GH,.05,M.chrome,sx*(W/2-.025),FY+GH/2,sz*(D/2-.025),g,.015));
 [[0,D/2-.01,W,0],[0,-D/2+.01,W,0],[W/2-.01,0,D,1],[-W/2+.01,0,D,1]].forEach(([x,z,l,r])=>{const p=box(r?.008:l,GH,r?l:.008,M.glass,x,FY+GH/2,z,g);p.userData.noAO=true});
 // chute (front-left)
 const [hx,hz]=GG.home;const ch=box(.26,.02,.26,M.matteBlack,hx,FY+.04,hz,g);[[0,.13,1],[0,-.13,1],[.13,0,0],[-.13,0,0]].forEach(([x,z,a])=>{const p=box(a?.26:.006,.2,a?.006:.26,M.glass,hx+x,FY+.13,hz+z,g);p.userData.noAO=true});
 box(.26,.012,.012,M.neonY,hx,FY+.235,hz+.13,g);box(.26,.012,.012,M.neonY,hx,FY+.235,hz-.13,g);
 const ct=signMesh(makeSign('PRIZE',{w:256,h:96,size:70,col:'#FFD400',glow:'#ff2bd6'}),.22,.08);ct.position.set(hx,FY-.18,D/2+.006);g.add(ct);
 box(.28,.2,.02,M.matteBlack,hx,FY-.4,D/2+.005,g);
 // header
 const hdr=rbox(W+.06,.36,D+.06,body,0,FY+GH+.18,0,g,.04);hdr.castShadow=true;
 const mq=signMesh(makeSign('GRAVE GRABBER',{size:130,col:'#FFD400',glow:'#ff2bd6',sub:"MR. TOASTY'S CRYPT CLAW · 3 TOKENS",subCol:'#00f0ff',bg:'#07040c'}),W-.04,.3,1.5);mq.material.transparent=false;mq.position.set(0,FY+GH+.18,D/2+.035);g.add(mq);
 chaseFrame(g,W,.34,{z:D/2+.04,y:FY+GH+.18,size:.012,cols:[0xffd400,0xff2bd6,0x00f0ff]});
 // side art: Toast Lord pixel icon (non-mirrored: faces outward on both sides)
 const sideT=ctex(128,128,(x)=>{x.fillStyle='#14081c';x.fillRect(0,0,128,128);pix(x,TOASTLORD,12,10,8);x.fillStyle='#ffd400';x.font='bold 13px Impact';x.textAlign='center';x.fillText('GRAB THE CRUST',64,122)},{nearest:true});
 [-1,1].forEach(s=>{const sp=new THREE.Mesh(new THREE.PlaneGeometry(.7,.7),new THREE.MeshStandardMaterial({map:sideT,emissive:0xffffff,emissiveMap:sideT,emissiveIntensity:.35,roughness:.4}));sp.position.set(s*(W/2+.004),FY/2+.05,0);sp.rotation.y=s*Math.PI/2;g.add(sp)});
 // gantry
 [-1,1].forEach(s=>{const r=cyl(.012,W-.08,M.chrome,0,FY+GH-.04,s*(D/2-.08),g,8);r.rotation.z=Math.PI/2});
 GG.bridge=new THREE.Group();g.add(GG.bridge);{const b=cyl(.012,D-.12,M.chrome,0,FY+GH-.04,0,GG.bridge,8);b.rotation.x=Math.PI/2}
 GG.trolley=rbox(.08,.04,.08,M.darkChrome,0,FY+GH-.07,0,g,.01);
 GG.cable=cyl(.003,1,M.black,0,0,0,g,4);
 GG.claw=new THREE.Group();g.add(GG.claw);cyl(.035,.05,M.chrome,0,0,0,GG.claw,16);cyl(.02,.03,M.gold,0,.04,0,GG.claw,12);
 GG.prongs=[];for(let k=0;k<3;k++){const arm=new THREE.Group();arm.rotation.y=k*TAU/3;GG.claw.add(arm);const hinge=new THREE.Group();hinge.position.set(0,-.02,.03);arm.add(hinge);
  const up=box(.012,.08,.016,M.chrome,0,-.04,0,hinge);const tip=new THREE.Group();tip.position.set(0,-.08,0);hinge.add(tip);const lo=box(.012,.06,.014,M.chrome,0,-.025,-.012,tip);lo.rotation.x=.5;GG.prongs.push(hinge)}
 GG.screen=ledScreen(GG,256,96,.5,.19,g,.18,FY-.22,D/2+.006);
 rbox(.5,.06,.18,M.black,.18,FY-.02,D/2+.06,g,.02);const btn=cyl(.04,.035,neon(0xffd400,2.2),.36,FY+.02,D/2+.06,g,20);cyl(.012,.08,M.chrome,.04,FY+.05,D/2+.06,g,8);const kb=new THREE.Mesh(new THREE.SphereGeometry(.025,12,10),neon(0xff2bd6,1.6));kb.position.set(.04,FY+.1,D/2+.06);g.add(kb);
 shadowy(g);blob(W+.6,D+.6,0,0,g);
 GG.screenPoint=()=>GG.L(hx,FY+.3,hz);GG.worldPos=GG.L(0,1.4,0);
 GG.view={pos:GG.L(0,1.95,1.62),look:GG.L(0,1.3,0)};GG.target.p=GG.L(0,1.2,.85);GG.target.r=2.6;footprint(GG,-W/2-.05,W/2+.05,-D/2-.05,D/2+.05);
 GG.glight=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,D-.1),new THREE.MeshBasicMaterial({color:new THREE.Color(0xff2bd6).multiplyScalar(1.4),transparent:true,opacity:.25,blending:THREE.AdditiveBlending,depthWrite:false}));GG.glight.rotation.x=Math.PI/2;GG.glight.position.y=FY+GH-.005;GG.glight.userData.noAO=true;g.add(GG.glight)}
function ggKind(){let r=Math.random();for(const k in GG_KINDS){r-=GG_KINDS[k].w;if(r<0)return k}return 'ghoul'}
function ggModel(kind){const g=new THREE.Group();const S_=(r,m)=>new THREE.Mesh(new THREE.SphereGeometry(r,14,10),m);const eyes=(y,z,s=.022,r=.011)=>[-1,1].forEach(k=>{const e=S_(r,inkM);e.position.set(k*s,y,z);g.add(e)});
 if(kind==='ghoul'){const b=S_(.06,pmat(0xf6d36b));b.scale.set(1,1.15,.9);b.position.y=.065;g.add(b);eyes(.08,.05)}
 else if(kind==='skull'){const b=S_(.055,pmat(0xf4f1e8));b.position.y=.06;g.add(b);const j=new THREE.Mesh(new THREE.BoxGeometry(.06,.025,.05),pmat(0xf4f1e8));j.position.set(0,.02,.012);g.add(j);eyes(.065,.045,.022,.014)}
 else if(kind==='bat'){const b=S_(.045,pmat(0x3a2a4a));b.position.y=.05;g.add(b);[-1,1].forEach(s=>{const w=new THREE.Mesh(new THREE.ConeGeometry(.04,.1,3),pmat(0x8a5a1c));w.rotation.z=s*Math.PI/2;w.scale.z=.3;w.position.set(s*.07,.06,0);g.add(w)});[-1,1].forEach(s=>{const e=S_(.009,M.neonY);e.position.set(s*.016,.06,.04);g.add(e)})}
 else {const m=prizeModel('chalice');m.scale.setScalar(.42);g.add(m)}
 g.rotation.y=rand(-.8,.8);shadowy(g,true,false);return g}
function ggSpawn(drop){const [hx,hz]=GG.home;let x,z,tries=0;do{x=rand(-.4,.4);z=rand(-.4,.38);tries++}while(((x<-.18&&z>.18)||GG.prizes.some(p=>Math.hypot(p.x-x,p.z-z)<.1))&&tries<40);
 const kind=ggKind();const p={kind,x,z,y:drop?GG.FY+.7:GG.FY+.03,vy:0,m:ggModel(kind)};p.m.position.set(x,p.y,z);GG.g.add(p.m);GG.prizes.push(p);return p}
for(let i=0;i<11;i++)ggSpawn(false);
GG.setClaw=function(){const g=GG;const top=g.FY+1.08;g.claw.position.set(g.cx+Math.sin(g.sway*7)*g.sway*.02,g.cy,g.cz);g.trolley.position.set(g.cx,top-.03,g.cz);g.bridge.position.x=g.cx;
 const len=Math.max(.01,top-.04-g.cy);g.cable.scale.y=len;g.cable.position.set(g.claw.position.x,g.cy+.045+len/2,g.cz);g.prongs.forEach(h=>h.rotation.x=-g.open*.55+.12)};
GG.draw=function(){const x=GG.screen.t.userData.x;x.fillStyle='#07030c';x.fillRect(0,0,256,96);x.textAlign='center';x.fillStyle='#FFD400';x.font='bold 20px monospace';
 const st={idle:'CLICK: 3 TOKENS',x:'CLICK = STOP ACROSS',z:'CLICK = STOP DEEP',down:'DROPPING...',grab:'GRABBING...',up:'LIFTING...',carry:'HOLD ON...',release:'TO THE CHUTE!'}[GG.state]||'';x.fillText(st,128,34);
 x.fillStyle='#00f0ff';x.font='bold 15px monospace';x.fillText(GG.last||'CHALICE = 22 STUBS',128,70);scan(x,256,96);GG.screen.t.needsUpdate=true};
GG.action=function(){if(GG.state==='idle'){if(!charge(3,'Grave Grabber'))return;GG.state='x';GG.t=0;GG.held=null;GG.last='';SFX.claw();GG.draw();return}
 if(GG.state==='x'){GG.state='z';GG.t=0;SFX.stop();GG.draw();return}
 if(GG.state==='z'){GG.state='down';GG.t=0;GG.sway=1;SFX.stop();GG.draw()}};
GG.key=function(k){if(GG.state!=='x'&&GG.state!=='z')return;const d=(k==='a'||k==='arrowleft')?-1:(k==='d'||k==='arrowright')?1:0;if(!d)return;if(GG.state==='x')GG.nx=(GG.nx||0)+d*.03;else GG.nz=(GG.nz||0)-d*.03};
GG.aim=function(dx){if(GG.state==='x')GG.nx=(GG.nx||0)+dx*.004;else if(GG.state==='z')GG.nz=(GG.nz||0)-dx*.004};
GG.update=function(dt){const g=GG;g.t+=dt;g.sway=Math.max(0,g.sway-dt*.6);const top=g.FY+.9,low=g.FY+.13;let redraw=false;
 if(g.state==='x'){g.nx=g.nx||0;g.cx=clamp(-.42+tri(g.t,.15)*.84+g.nx,-.44,.44);if(g.t>12)g.action()}
 else if(g.state==='z'){g.nz=g.nz||0;g.cz=clamp(.4-tri(g.t,.15)*.84+g.nz,-.44,.42);if(g.t>12)g.action()}
 else if(g.state==='down'){g.open=Math.min(1,g.open+dt*3);g.cy=Math.max(low,g.cy-dt*.55);if(g.cy<=low){g.state='grab';g.t=0;SFX.grab();redraw=true}}
 else if(g.state==='grab'){g.open=Math.max(0,1-g.t/.45);if(g.t>.5){const gx=g.cx+rand(-.025,.025),gz=g.cz+rand(-.025,.025);let best=null,bd=9;for(const p of g.prizes){if(p.vy)continue;const d=Math.hypot(p.x-gx,p.z-gz);if(d<bd){bd=d;best=p}}
   if(best&&bd<.085&&Math.random()<GG_KINDS[best.kind].grip*(1-bd/.085*.7))g.held=best;g.state='up';g.t=0;g.nx=g.nz=0;redraw=true}}
 else if(g.state==='up'){g.cy=Math.min(g.FY+.9,g.cy+dt*.45);if(g.held&&g.cy>g.FY+.5&&!g.slipChecked){g.slipChecked=true;if(Math.random()<.18){const p=g.held;g.held=null;p.vy=-.01;p.x=g.cx;p.z=g.cz;g.last=`${GG_KINDS[p.kind].name} SLIPPED!`;SFX.lose();redraw=true}}
  if(g.cy>=g.FY+.9){g.state='carry';g.t=0;g.slipChecked=false;redraw=true}}
 else if(g.state==='carry'){const [hx,hz]=g.home;const dx=hx-g.cx,dz=hz-g.cz,d=Math.hypot(dx,dz),s=dt*.35;if(d<=s){g.cx=hx;g.cz=hz;g.state='release';g.t=0;redraw=true}else{g.cx+=dx/d*s;g.cz+=dz/d*s}}
 else if(g.state==='release'){g.open=Math.min(1,g.t/.3);if(g.held&&g.t>.25){const p=g.held;g.held=null;p.vy=-.01;p.x=g.cx;p.z=g.cz;p.chute=true}
  if(g.t>1.1){g.state='idle';g.t=0;g.open=1;if(!g.paid){g.last=g.last||'EMPTY CLAW. THE CRYPT KEEPS IT.';stubs(0,g,null)}g.paid=false;redraw=true}}
 else if(g.state==='idle'){g.cy=top;const [hx,hz]=g.home;g.cx=hx;g.cz=hz}
 // held prize follows claw
 if(g.held){g.held.m.position.set(g.claw.position.x,g.cy-.16,g.cz)}
 // falling prizes
 for(let i=g.prizes.length-1;i>=0;i--){const p=g.prizes[i];if(!p.vy)continue;p.vy-=9.8*dt;p.y+=p.vy*dt;const floorY=p.chute?g.FY-.3:g.FY+.03;if(p.y<=floorY){p.y=floorY;p.vy=0;
   if(p.chute){g.prizes.splice(i,1);g.g.remove(p.m);const k=GG_KINDS[p.kind];g.paid=true;g.last=`${k.name}! +${k.v} STUBS`;stubs(k.v,g,`GRAVE GRABBER: you hooked a ${k.name}! +${k.v} Stubs`,'#FFD400');SFX.fanfare();bonusCard('crypt',p.kind==='chalice'?1:.2,g.screenPoint());if(FASTSIM)ggSpawn(true);else setTimeout(()=>ggSpawn(true),700);redraw=true;continue}
   else if(!FASTSIM&&nearM(g))SFX.thud(.4)}p.m.position.set(p.x,p.y,p.z)}
 if(g.state!=='idle'&&g.state!=='x'&&g.state!=='z'&&!FASTSIM&&nearM(g)&&Math.random()<dt*6)SFX.claw();
 g.setClaw();if(redraw||(g.t%.25)<dt)g.draw()};
GG.enter=()=>{GG.draw();msg('GRAVE GRABBER: stop the claw across, then deep. It grabs whatever is under it. The Chalice is slippery.','#FFD400')};
GG.setClaw();

// ---------------------------------------------------------------- WHACK-A-GLITCH (whack-a-mole · No Signal Hall)
const WG=newMachine({id:'whackaglitch',name:'WHACK-A-GLITCH',cost:3,state:'idle',sel:2,tv:[],time:0,score:0,streak:0,best:0,spawnT:0,whackT:0,stun:0,hits:0,last:'',
 help:'CLICK / SPACE: 3 Tokens, then WHACK · MOUSE or A/D move the mallet · 1-5 whack a TV directly · skip the TEST PATTERNS · E / Q step back'});
const WG_TEX={};{
 WG_TEX.glitch=ctex(128,96,(x)=>{x.fillStyle='#05000a';x.fillRect(0,0,128,96);const P1=Object.assign({},PAL,{w:'#ff2bd6',k:'rgba(0,0,0,0)',c:'#ff2bd6'}),P2=Object.assign({},PAL,{w:'#00f0ff',k:'rgba(0,0,0,0)',c:'#00f0ff'});pix(x,SKULL,36,8,6,P1);pix(x,SKULL,30,12,6,P2);pix(x,SKULL,33,10,6);x.fillStyle='rgba(255,255,255,.25)';for(let i=0;i<6;i++)x.fillRect(0,rand(0,96),128,2)},{nearest:true});
 WG_TEX.decoy=ctex(128,96,(x)=>{['#f4f1e8','#ffd400','#00f0ff','#3cff9a','#ff2bd6','#ff5a00','#2a4cff'].forEach((c,i)=>{x.fillStyle=c;x.fillRect(i*128/7,0,128/7+1,64)});x.fillStyle='#111';x.fillRect(0,64,128,32);x.fillStyle='#fff';x.font='bold 13px monospace';x.textAlign='center';x.fillText('TEST PATTERN',64,78);x.fillStyle='#ffd400';x.font='bold 11px monospace';x.fillText("DON'T WHACK",64,92)});
 WG_TEX.hit=ctex(128,96,(x)=>{x.fillStyle='#000';x.fillRect(0,0,128,96);x.fillStyle='#ffd400';x.beginPath();for(let i=0;i<16;i++){const a=i/16*TAU,r=i%2?18:44;x.lineTo(64+Math.cos(a)*r,48+Math.sin(a)*r*.8)}x.fill();x.fillStyle='#111';x.font='bold 22px Impact';x.textAlign='center';x.fillText('ZAP!',64,56)});
 WG_TEX.oops=ctex(128,96,(x)=>{x.fillStyle='#2a0010';x.fillRect(0,0,128,96);x.fillStyle='#fff';x.font='bold 22px Impact';x.textAlign='center';x.fillText('OOPS',64,44);x.font='bold 12px monospace';x.fillStyle='#ffd400';x.fillText('-2 · STUNNED',64,66)});}
{const g=placeMachine(WG,WING.signal,-3.55,-7.0,Math.PI/2);const W=1.5;
 const body=painted(0x0c0e14,{rough:.25,clear:1,metal:.4});
 const base=rbox(W,.82,.72,body,0,.41,.02,g,.05);base.castShadow=base.receiveShadow=true;
 [-1,1].forEach(s=>box(.012,.82,.73,neon(0x00f0ff,2.4),s*(W/2+.006),.41,.02,g));
 const deck=new THREE.Group();deck.position.set(0,.86,.05);deck.rotation.x=.22;g.add(deck);rbox(W,.06,.66,M.black,0,0,0,deck,.02);
 WG.tvM=[];WG.tvG=[];for(let i=0;i<5;i++){const tg=new THREE.Group();tg.position.set((i-2)*.285,.13,-.04);tg.rotation.x=-.6;deck.add(tg);const tb=rbox(.25,.2,.2,painted([0x2a2a30,0x1a2a30,0x302030,0x2a2a30,0x20302a][i],{rough:.4}),0,0,0,tg,.03);tb.castShadow=true;
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(.2,.15),new THREE.MeshBasicMaterial({map:staticTex}));sm.material.color.setScalar(.45);sm.position.set(0,0,.101);sm.userData.noAO=true;tg.add(sm);WG.tvM.push(sm);WG.tvG.push(tg);
  const lab=signMesh(makeSign(`${i+1}`,{w:128,h:96,size:70,col:'#ffd400',glow:'#00f0ff'}),.07,.05);lab.position.set(0,-.14,.12);tg.add(lab);[-1,1].forEach(s=>{const a=cyl(.004,.12,M.chrome,s*.05,.15,0,tg,4);a.rotation.z=s*.5});
  WG.tv.push({s:'off',t:0,life:1})}
 // back tower + score screen + marquee
 const tw=rbox(W,1.2,.22,body,0,1.42,-.3,g,.04);tw.castShadow=true;
 WG.screen=ledScreen(WG,512,192,1.3,.48,g,0,1.42,-.185);
 const mq=signMesh(makeSign('WHACK-A-GLITCH',{size:120,col:'#FFD400',glow:'#ff0040',sub:'BONK THE GLITCH SKULLZ · SPARE THE TEST PATTERN',subCol:'#00f0ff',bg:'#05060a'}),W,.34,1.5);mq.material.transparent=false;mq.position.set(0,2.2,-.185);g.add(mq);rbox(W+.04,.4,.2,body,0,2.2,-.3,g,.04);
 chaseFrame(g,W-.02,.38,{z:-.18,y:2.2,size:.012,cols:[0x00f0ff,0xff0040,0xffffff]});
 // mallet
 WG.mallet=new THREE.Group();g.add(WG.mallet);WG.malletPiv=new THREE.Group();WG.mallet.add(WG.malletPiv);
 const hd=cyl(.055,.15,painted(0xff2bd6,{rough:.6,clear:.3}),0,0,0,WG.malletPiv,18);hd.rotation.z=Math.PI/2;hd.position.set(0,-.02,.24);[-1,1].forEach(s=>{const c=cyl(.057,.012,M.black,s*.07,-.02,.24,WG.malletPiv,18);c.rotation.z=Math.PI/2});
 const hn=cyl(.014,.26,painted(0xffd400),0,-.02,.11,WG.malletPiv,8);hn.rotation.x=Math.PI/2;
 shadowy(g);blob(W+.5,1.1,0,0,g);
 WG.screenPoint=()=>WG.L((WG.sel-2)*.285,1.1,.1);WG.worldPos=WG.L(0,1.2,0);
 WG.view={pos:WG.L(0,1.8,1.42),look:WG.L(0,1.18,-.05)};WG.target.p=WG.L(0,1.2,.75);footprint(WG,-W/2-.05,W/2+.05,-.45,.42)}
function wgSetTV(i,s,life=1){const tv=WG.tv[i];tv.s=s;tv.t=0;tv.life=life;const m=WG.tvM[i];m.material.map=s==='off'?staticTex:WG_TEX[s==='glitch'?'glitch':s==='decoy'?'decoy':s==='hit'?'hit':'oops'];m.material.color.setScalar(s==='off'?.45:1.6);m.material.needsUpdate=true}
WG.whack=function(i){if(WG.state!=='play'||WG.stun>0)return;WG.sel=i;WG.whackT=.16;const tv=WG.tv[i];
 if(tv.s==='glitch'){WG.streak++;const pts=1+(WG.streak>=4?1:0);WG.score+=pts;WG.hits++;wgSetTV(i,'hit',.25);if(!FASTSIM){SFX.whack();SFX.zap();glitch(.18);burst(WG.screenPoint(),0x00f0ff,14,1)}}
 else if(tv.s==='decoy'){WG.score=Math.max(0,WG.score-2);WG.streak=0;WG.stun=.6;wgSetTV(i,'oops',.6);if(!FASTSIM){SFX.whack();SFX.deny()}}
 else{WG.streak=0;if(!FASTSIM)SFX.thud(.5)}WG.dirty=true};
WG.action=function(){if(WG.state!=='play'){if(!charge(3,'Whack-a-Glitch'))return;WG.state='play';WG.time=25;WG.score=0;WG.streak=0;WG.hits=0;WG.spawnT=.6;WG.stun=0;WG.last='';WG.tv.forEach((t,i)=>wgSetTV(i,'off'));SFX.static(.25);SFX.bell();WG.dirty=true;return}WG.whack(WG.sel)};
WG.key=function(k){if(k==='a'||k==='arrowleft'){WG.sel=Math.max(0,WG.sel-1);WG.dirty=true}else if(k==='d'||k==='arrowright'){WG.sel=Math.min(4,WG.sel+1);WG.dirty=true}else if(k>='1'&&k<='5'){if(WG.state==='play')WG.whack(+k-1);else{WG.sel=+k-1;WG.dirty=true}}};
WG.aim=function(dx){WG.ax=(WG.ax||0)+dx;if(Math.abs(WG.ax)>.9){WG.key(WG.ax>0?'d':'a');WG.ax=0}};
const WG_TIERS=[[66,6],[54,4],[42,3],[30,2],[16,1],[0,0]];
WG.update=function(dt){const g=WG;g.whackT=Math.max(0,g.whackT-dt);g.stun=Math.max(0,g.stun-dt);
 if(g.state==='play'){g.time-=dt;const prog=1-clamp(g.time/25,0,1);g.spawnT-=dt;
  if(g.spawnT<=0){const free=g.tv.map((t,i)=>t.s==='off'?i:-1).filter(i=>i>=0);if(free.length){const i=pick(free);wgSetTV(i,Math.random()<.2?'decoy':'glitch',lerp(1.15,.62,prog));if(!FASTSIM&&nearM(g))SFX.static(.08)}g.spawnT=lerp(.75,.45,prog)*rand(.8,1.2)}
  g.tv.forEach((t,i)=>{if(t.s==='off')return;t.t+=dt;if(t.t>t.life){if(t.s==='glitch')g.streak=0;wgSetTV(i,'off')}});
  if(g.time<=0){g.state='over';g.tv.forEach((t,i)=>wgSetTV(i,'off'));const pay=WG_TIERS.find(r=>g.score>=r[0])[1];g.best=Math.max(g.best,g.score);g.last=`SCORE ${g.score} → +${pay} STUBS`;
   stubs(pay,g,`WHACK-A-GLITCH: ${g.score} points, ${g.hits} glitches bonked. +${pay} Stubs`,pay>=3?'#FFD400':'#00f0ff',g.L(0,1.42,0));if(pay>=3&&!FASTSIM)SFX.fanfare();else if(!FASTSIM)SFX.lose();if(g.score>=66)bonusCard('signal',.35,g.L(0,1.42,0))}
  g.dirty=true}
 g.tv.forEach((t,i)=>{const tg=g.tvG[i];const pop=t.s==='glitch'||t.s==='decoy'?Math.min(1,t.t*8):0;tg.position.y=.13+pop*.025;tg.scale.setScalar(1+pop*.06)});
 const tx=(g.sel-2)*.285;g.mallet.position.x=lerp(g.mallet.position.x,tx,Math.min(1,dt*18));g.mallet.position.y=1.24;g.mallet.position.z=-.2;g.malletPiv.rotation.x=g.whackT>0?-.95*Math.sin(g.whackT/.16*Math.PI):-.05;
 g.acc=(g.acc||0)+dt;if(g.dirty&&g.acc>.08||g.acc>.5){g.acc=0;g.dirty=false;g.draw()}};
WG.draw=function(){const x=WG.screen.t.userData.x,W=512,H=192;x.fillStyle='#02060c';x.fillRect(0,0,W,H);x.strokeStyle='rgba(0,240,255,.15)';for(let i=0;i<W;i+=24){x.beginPath();x.moveTo(i,0);x.lineTo(i,H);x.stroke()}
 x.textAlign='center';if(WG.state==='play'){x.font='bold 34px monospace';x.fillStyle='#00f0ff';x.fillText(`TIME ${Math.max(0,WG.time).toFixed(1)}`,130,58);x.fillStyle='#FFD400';x.fillText(`SCORE ${WG.score}`,380,58);
  x.font='bold 22px monospace';x.fillStyle=WG.streak>=4?'#ff2bd6':'#cbbcd9';x.fillText(WG.streak>=4?`STREAK x${WG.streak} · DOUBLE POINTS`:`STREAK ${WG.streak}`,W/2,104);if(WG.stun>0){x.fillStyle='#ff0040';x.fillText('STUNNED: THAT WAS A TEST PATTERN',W/2,140)}
  const next=WG_TIERS.slice().reverse().find(r=>r[0]>WG.score);x.font='bold 18px monospace';x.fillStyle='#3cff9a';x.fillText(next?`NEXT: ${next[0]} PTS = ${next[1]} STUBS`:'MAX TIER: 6 STUBS',W/2,174)}
 else{x.font='44px Impact';x.fillStyle='#FFD400';x.fillText(WG.state==='over'?WG.last:'25 SECONDS · BONK THE GLITCH',W/2,74);x.font='bold 20px monospace';x.fillStyle='#00f0ff';x.fillText('CLICK: 3 TOKENS · 16/30/42/54/66 PTS = 1/2/3/4/6 STUBS',W/2,122);x.fillStyle='#cbbcd9';x.fillText(`BEST ${WG.best}`,W/2,160)}
 scan(x,W,H,.2);WG.screen.t.needsUpdate=true};
WG.enter=()=>{WG.dirty=true;msg('WHACK-A-GLITCH: bonk glitch skullz as they pop. Leave the TEST PATTERNS alone or you get stunned.','#00f0ff')};

// ---------------------------------------------------------------- LAKE JUMP LANES (skee-ball roll lane · Monday Motors Garage)
const LJ_PHI=46*Math.PI/180,LJ_SIN=Math.sin(LJ_PHI),LJ_COS=Math.cos(LJ_PHI),LJ_BL=.86;
const LJ_HOLES=[{u:-.3,v:.74,r:.045,pts:100},{u:.3,v:.74,r:.045,pts:100},{u:0,v:.64,r:.055,pts:50},{u:0,v:.5,r:.07,pts:40},{u:0,v:.36,r:.085,pts:30},{u:0,v:.2,r:.11,pts:20}];
const LJ=newMachine({id:'lakejump',name:'LAKE JUMP LANES',cost:3,state:'idle',balls:0,score:0,aimX:0,mt:0,pow:0,ball:null,last:'',best:0,
 help:'CLICK / SPACE: 3 Tokens for 9 balls · MOUSE or A/D aim · CLICK rolls at the power shown · land it in the rings · E / Q step back'});
function ljBoard(u,v,lift=.045){return new THREE.Vector3(u,.98+v*LJ_SIN+LJ_COS*lift,-.62-v*LJ_COS+LJ_SIN*lift)}
function ljLaneY(z){return .8+(1.1-z)/1.55*.16}
{const g=placeMachine(LJ,WING.kart,-3.65,-6.4,0);const W=.86;
 const body=painted(0xffd400,{rough:.35,clear:1});const dark=painted(0x14110a,{rough:.5,clear:.4});
 // lane bed (incline) from z=1.1 to z=-.45
 const lane=ctex(128,512,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#3a2a18');gr.addColorStop(1,'#6a4a28');x.fillStyle=gr;x.fillRect(0,0,w,h);for(let i=0;i<40;i++){x.fillStyle=`rgba(0,0,0,${rand(.05,.15)})`;x.fillRect(rand(0,w),0,rand(1,3),h)}x.fillStyle='#ffd400';for(let y=0;y<h;y+=40)x.fillRect(w/2-2,y,4,20);x.fillStyle='#f2ecd6';x.fillRect(4,0,4,h);x.fillRect(w-8,0,4,h)});
 const lm=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,1.6),new THREE.MeshStandardMaterial({map:lane,roughness:.35,metalness:.1}));lm.rotation.x=-Math.PI/2+Math.atan2(.16,1.55);lm.position.set(0,.88,.325);lm.receiveShadow=true;g.add(lm);
 // under-body + side walls
 const sideT=makeSign('LAKE JUMP',{w:1024,h:192,size:120,col:'#FFD400',glow:'#ff5a00',sub:'MONDAY MOTORS · SKEE THE TOAST',subCol:'#00f0ff',bg:'#14110a'});
 [-1,1].forEach(s=>{const sw=rbox(.06,.8,2.5,body,s*(W/2),.62,-.05,g,.02);sw.castShadow=true;const p=new THREE.Mesh(new THREE.PlaneGeometry(2.3,.3),new THREE.MeshStandardMaterial({map:sideT,emissive:0xffffff,emissiveMap:sideT,emissiveIntensity:.4}));p.position.set(s*(W/2+.031),.6,-.05);p.rotation.y=s*Math.PI/2;g.add(p);
  const rail=cyl(.012,2.5,M.chrome,s*(W/2-.02),.92,-.05,g,8);rail.rotation.x=Math.PI/2+.06});
 rbox(W,.45,2.5,dark,0,.225,-.05,g,.03).castShadow=true;
 // jump ramp
 const ramp=new THREE.Mesh(new THREE.CylinderGeometry(.12,.12,W-.12,24,1,false,0,Math.PI/2),painted(0xff5a00,{rough:.4,clear:.6}));ramp.rotation.z=Math.PI/2;ramp.rotation.y=Math.PI;ramp.position.set(0,.84,-.33);g.add(ramp);
 box(W-.12,.012,.01,M.neonY,0,.96,-.45,g);
 // target board
 const bt=ctex(512,560,(x,w,h)=>{x.fillStyle='#0b1a2a';x.fillRect(0,0,w,h);const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'rgba(0,240,255,.25)');gr.addColorStop(1,'rgba(0,60,120,.1)');x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<9;i++){x.strokeStyle=`rgba(255,255,255,${.05+i*.01})`;x.lineWidth=2;x.beginPath();x.moveTo(0,h-i*60);for(let k=0;k<=16;k++)x.lineTo(k*32,h-i*60+Math.sin(k*.8+i)*6);x.stroke()}
  const toC=(u,v)=>[(u/.8+.5)*w,(1-v/LJ_BL)*h];
  LJ_HOLES.slice().reverse().forEach(o=>{const [cx,cy]=toC(o.u,o.v);const R=o.r/.8*w;x.fillStyle=o.pts>=100?'#ff2bd6':o.pts>=50?'#FFD400':'#f2ecd6';x.beginPath();x.arc(cx,cy,R+12,0,TAU);x.fill();x.fillStyle='#05040a';x.beginPath();x.arc(cx,cy,R,0,TAU);x.fill();
   x.fillStyle=o.pts>=100?'#ff2bd6':'#FFD400';x.font=`bold ${o.pts>=100?26:30}px Impact`;x.textAlign='center';x.fillText(o.pts,cx,cy+R+40>h?cy-R-18:cy+R+38)});
  x.fillStyle='#FFD400';x.font='bold 30px Impact';x.textAlign='center';x.fillText('10 · SPLASH ZONE',w/2,h-16)});
 const bm=new THREE.Mesh(new THREE.PlaneGeometry(.8,LJ_BL),new THREE.MeshStandardMaterial({map:bt,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.45,roughness:.3}));bm.rotation.x=-(Math.PI/2-LJ_PHI);const bc=ljBoard(0,LJ_BL/2,0);bm.position.copy(bc);g.add(bm);
 // board frame + cage
 [-1,1].forEach(s=>{const f=rbox(.05,LJ_BL+.08,.06,body,s*(W/2),0,0,g,.015);f.rotation.x=-(Math.PI/2-LJ_PHI);f.position.set(s*(W/2),bc.y,bc.z);});
 const back=rbox(W+.06,1.5,.12,dark,0,1.45,-1.32,g,.03);back.castShadow=true;
 LJ.screen=ledScreen(LJ,512,192,.82,.31,g,0,1.97,-1.255);
 const mq=signMesh(makeSign('LAKE JUMP LANES',{size:120,col:'#FFD400',glow:'#ff5a00',sub:'ROLL IT · JUMP IT · RING IT',subCol:'#00f0ff',bg:'#14110a'}),W+.04,.3,1.5);mq.material.transparent=false;mq.position.set(0,2.36,-1.25);g.add(mq);
 chaseFrame(g,W+.02,.34,{z:-1.245,y:2.36,size:.012,cols:[0xffd400,0xff5a00,0xffffff]});
 const net=box(W-.04,.5,.005,new THREE.MeshBasicMaterial({color:0x222222,wireframe:true,transparent:true,opacity:.35}),0,1.62,-1.2,g);net.userData.noAO=true;
 // ball tray (player end) + aim arrow + power bar
 rbox(W,.1,.28,dark,0,.82,1.18,g,.02);
 LJ.trayBalls=[];for(let i=0;i<9;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.04,16,12),M.plasticY);b.position.set(-.34+i*.085,.9,1.22);b.castShadow=true;g.add(b);LJ.trayBalls.push(b)}
 LJ.arrow=new THREE.Mesh(new THREE.ConeGeometry(.03,.09,3),neon(0x00f0ff,2.5));LJ.arrow.rotation.x=-Math.PI/2;g.add(LJ.arrow);
 LJ.pbar=box(.02,.02,.4,neon(0xff5a00,2.5),W/2-.05,.95,.8,g);LJ.pbarBg=box(.024,.012,.42,M.matteBlack,W/2-.05,.935,.8,g);
 LJ.ballM=new THREE.Mesh(new THREE.SphereGeometry(.045,20,14),M.plasticY);LJ.ballM.visible=false;LJ.ballM.castShadow=true;g.add(LJ.ballM);
 shadowy(g);blob(W+.5,2.9,0,-.05,g);
 LJ.screenPoint=()=>LJ.L(0,1.6,-.9);LJ.worldPos=LJ.L(0,1.2,0);
 LJ.view={pos:LJ.L(0,1.78,1.85),look:LJ.L(0,1.22,-.75)};LJ.target.p=LJ.L(0,1.2,1.7);LJ.target.r=2.4;footprint(LJ,-W/2-.05,W/2+.05,-1.4,1.35)}
LJ.action=function(){if(LJ.state==='idle'||LJ.state==='over'){if(!charge(3,'Lake Jump Lanes'))return;LJ.state='play';LJ.balls=9;LJ.score=0;LJ.last='';SFX.vroom();LJ.dirty=true;return}
 if(LJ.state!=='play'||LJ.ball||LJ.balls<=0)return;LJ.roll(LJ.pow)};
LJ.roll=function(p){const ax=LJ.aimX*.28,v0=1.6+2.2*p,a=1.4,L=1.55,vr2=v0*v0-2*a*L;LJ.balls--;const b={t:0,ax,v0,a,p};
 if(vr2<=0){b.kind='soft';b.T=2*v0/a;b.pts=0}
 else{const vr=Math.sqrt(vr2);b.kind='fly';b.T1=2*L/(v0+vr);let vl=.072*vr2+rand(-.025,.025)*(1+p);let u=ax+rand(-.022,.022)*(1+p*.6);if(vl>LJ_BL-.04)vl=.76;vl=Math.max(0,vl);b.top=vl>=.76;
  let hole=null;for(const h of LJ_HOLES.slice().sort((q,r)=>r.v-q.v))if(h.v<=vl+h.r&&Math.abs(u-h.u)<h.r*.9){hole=h;break}
  b.u=u;b.vl=vl;b.hole=hole;b.pts=hole?hole.pts:10;b.T2=.3+.25*p;b.T3=Math.max(.15,(vl-(hole?hole.v:0))/.7)+.25;b.T=b.T1+b.T2+b.T3;b.apex=.12+.18*p}
 LJ.ball=b;LJ.ballM.visible=true;if(!FASTSIM)SFX.drop();LJ.dirty=true};
LJ.key=function(k){if(k==='a'||k==='arrowleft')LJ.aimX=clamp(LJ.aimX-.1,-1,1);if(k==='d'||k==='arrowright')LJ.aimX=clamp(LJ.aimX+.1,-1,1)};
LJ.aim=function(dx){LJ.aimX=clamp(LJ.aimX+dx*.012,-1,1)};
LJ.update=function(dt){const g=LJ;g.mt+=dt;g.pow=tri(g.mt,.8);const ax=g.aimX*.28;
 g.arrow.position.set(ax,.95,1.0);g.arrow.visible=g.state==='play'&&!g.ball;g.pbar.scale.z=Math.max(.02,g.pow);g.pbar.position.z=.6+.2*g.pow;g.pbar.material.color.setRGB(2.5,lerp(.3,2,1-g.pow),0);g.pbar.visible=g.state==='play';
 g.trayBalls.forEach((b,i)=>b.visible=g.state==='play'?i<g.balls:true);
 const b=g.ball;if(b){b.t+=dt;const P=g.ballM.position;let done=false;
  if(b.kind==='soft'){const t=Math.min(b.t,b.T);const s=Math.max(0,b.v0*t-b.a*t*t/2);const z=1.1-s;P.set(b.ax,ljLaneY(z)+.045,z);g.ballM.rotation.x-=dt*8;if(!FASTSIM&&nearM(g))SFX.roll();if(b.t>=b.T)done=true}
  else{if(b.t<b.T1){const t=b.t,s=b.v0*t-b.a*t*t/2;const z=1.1-s;P.set(b.ax,ljLaneY(z)+.045,z);g.ballM.rotation.x-=dt*14;if(!FASTSIM&&nearM(g))SFX.roll()}
   else if(b.t<b.T1+b.T2){const tau=(b.t-b.T1)/b.T2;const A=new THREE.Vector3(b.ax,1.0,-.45),B=ljBoard(b.u,b.vl);P.lerpVectors(A,B,tau);P.y+=4*b.apex*tau*(1-tau);if(!b.landed&&tau>.97){b.landed=true;if(!FASTSIM&&nearM(g))SFX.thunk()}}
   else{const tau=Math.min(1,(b.t-b.T1-b.T2)/b.T3);const hv=b.hole?b.hole.v:0,hu=b.hole?b.hole.u:b.u;const sink=Math.max(0,(tau-.8)/.2);const v=lerp(b.vl,hv,Math.min(1,tau/.8));P.copy(ljBoard(lerp(b.u,hu,Math.min(1,tau/.8)),v,.045-sink*.09));if(tau>=1)done=true}}
  if(done){g.ball=null;g.ballM.visible=false;g.score+=b.pts;g.last=b.kind==='soft'?'TOO SOFT · 0':b.pts>=100?'LAKE JUMP! 100':`+${b.pts}`;if(!FASTSIM){if(b.pts>=50){SFX.golden();burst(g.L(b.u,1.5,-.9),0xffd400,30,1.2)}else if(b.pts>0)SFX.ding(b.pts/20);else SFX.lose()}
   if(g.balls<=0){g.state='over';g.best=Math.max(g.best,g.score);const pay=ljPay(g.score);stubs(pay,g,`LAKE JUMP LANES: ${g.score} points. +${pay} Stubs`,pay>=4?'#FFD400':'#00f0ff');if(g.score>=450)bonusCard('kart',.3,g.screenPoint());if(!FASTSIM&&pay>=4)SFX.fanfare()}
   g.dirty=true}}
 g.acc=(g.acc||0)+dt;if(g.dirty&&g.acc>.08||(g.state==='play'&&g.acc>.1)){g.acc=0;g.dirty=false;g.draw()}};
function ljPay(s){return s>=600?8:s>=450?6:s>=350?4:s>=260?3:s>=180?2:s>=110?1:0}
LJ.draw=function(){const x=LJ.screen.t.userData.x,W=512,H=192;x.fillStyle='#14110a';x.fillRect(0,0,W,H);x.textAlign='center';
 if(LJ.state==='play'){x.font='bold 40px Impact';x.fillStyle='#FFD400';x.fillText(`SCORE ${LJ.score}`,150,60);x.fillStyle='#00f0ff';x.fillText(`BALLS ${LJ.balls}`,380,60);meterBar(x,56,100,400,26,LJ.pow,{lo:'#00f0ff',hi:'#ff5a00',label:'POWER (CLICK TO ROLL)'});x.font='bold 22px monospace';x.fillStyle='#f2ecd6';x.fillText(LJ.last,W/2,170)}
 else{x.font='40px Impact';x.fillStyle='#FFD400';x.fillText(LJ.state==='over'?`FINAL ${LJ.score} → +${ljPay(LJ.score)} STUBS`:'9 BALLS · 3 TOKENS',W/2,68);x.font='bold 18px monospace';x.fillStyle='#00f0ff';x.fillText('110/180/260/350/450/600 PTS = 1/2/3/4/6/8 STUBS',W/2,118);x.fillStyle='#cbbcd9';x.fillText(`BEST ${LJ.best} · CLICK TO PLAY`,W/2,160)}
 scan(x,W,H,.18);LJ.screen.t.needsUpdate=true};
LJ.enter=()=>{LJ.dirty=true;msg('LAKE JUMP LANES: aim with the mouse, roll when the power bar is where you want it. Top corners pay 100.','#FFD400')};

// ---------------------------------------------------------------- CRUMB STACKER (timing stacker · Crumb Workshop)
const CS_C=7,CS_R=12,CS_MINOR=7,CS_MAJOR=11;
const CS=newMachine({id:'crumbstacker',name:'CRUMB STACKER',cost:2,state:'idle',row:0,w:3,pos:0,dir:1,acc:0,rows:[],flash:[],last:'',
 help:'CLICK / SPACE: 2 Tokens, then CLICK to drop each row · stack 8 for MINOR (take it with S or A) · 12 for MAJOR · E / Q step back'});
{const g=placeMachine(CS,WING.crumb,-3.6,-8.1,Math.PI/2);const W=1.0;
 const card=painted(0xb08a5a,{rough:.95,clear:0});const ink=painted(0x1a120a,{rough:.6,clear:.2});
 const b=rbox(W,2.15,.7,card,0,1.075,0,g,.03);b.castShadow=b.receiveShadow=true;
 const scrib=ctex(256,512,(x,w,h)=>{x.fillStyle='#b08a5a';x.fillRect(0,0,w,h);for(let i=0;i<14;i++)wob(x,[[rand(0,w),rand(0,h)],[rand(0,w),rand(0,h)],[rand(0,w),rand(0,h)]],{lw:3,col:'rgba(20,10,0,.35)'});x.fillStyle='#1a120a';x.font='bold 30px "Comic Sans MS","Marker Felt",cursive';x.textAlign='center';x.fillText('STACK',w/2,h*.45);x.fillText('THE',w/2,h*.52);x.fillText('CRUMBS',w/2,h*.59);wobCircle(x,w/2,h*.8,40,{lw:5})});
 [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.66,1.6),new THREE.MeshStandardMaterial({map:scrib,roughness:.9}));p.position.set(s*(W/2+.004),1.1,0);p.rotation.y=s*Math.PI/2;g.add(p)});
 rbox(W-.08,1.38,.04,ink,0,1.18,.35,g,.02);
 const cell=new THREE.BoxGeometry(.088,.088,.025);CS.im=new THREE.InstancedMesh(cell,new THREE.MeshBasicMaterial({color:0xffffff}),CS_C*CS_R);const m4=new THREE.Matrix4();
 for(let r=0;r<CS_R;r++)for(let c=0;c<CS_C;c++){m4.makeTranslation((c-3)*.105,.57+r*.105,.375);CS.im.setMatrixAt(r*CS_C+c,m4);CS.im.setColorAt(r*CS_C+c,new THREE.Color(0x221810))}CS.im.userData.noAO=true;g.add(CS.im);
 [[CS_MINOR,'MINOR · 5 STUBS',0x00f0ff],[CS_MAJOR,'MAJOR · 24 STUBS',0xffd400]].forEach(([r,t,c])=>{box(.76,.008,.01,neon(c,2.6),0,.57+r*.105+.056,.39,g);const s=signMesh(makeSign(t,{w:512,h:96,size:56,col:'#'+new THREE.Color(c).getHexString(),glow:'#8a5a1c'}),.42,.08);s.position.set(.0,.57+r*.105+.09,.395);g.add(s)});
 CS.screen=ledScreen(CS,256,96,.6,.22,g,0,.3,.355);
 const mq=signMesh(makeSign('CRUMB STACKER',{size:130,col:'#f6d36b',glow:'#8a5a1c',sub:'SKULLZ: CRUMB DUNGEON · TAPE IS LOAD-BEARING',subCol:'#ffffff',bg:'#2a1a0a'}),W,.3,1.4);mq.material.transparent=false;mq.position.set(0,2.0,.355);g.add(mq);
 rbox(.14,.06,.06,M.brass,-.36,2.2,.36,g,.02);rbox(.14,.06,.06,M.brass,.36,2.2,.36,g,.02);
 const tape=painted(0xd8c890,{rough:.7,clear:0});[[-.4,1.85,.6],[.42,.9,-.5]].forEach(([x,y,r])=>{const t=box(.2,.05,.005,tape,x,y,.374,g);t.rotation.z=r});
 shadowy(g);blob(W+.5,1.2,0,0,g);
 CS.screenPoint=()=>CS.L(0,1.4,.45);CS.worldPos=CS.L(0,1.3,0);
 CS.view={pos:CS.L(0,1.45,2.35),look:CS.L(0,1.3,0)};CS.target.p=CS.L(0,1.2,.8);footprint(CS,-W/2-.05,W/2+.05,-.4,.45)}
const _csc=new THREE.Color();
function csPaint(){const now=performance.now()/1000;for(let r=0;r<CS_R;r++)for(let c=0;c<CS_C;c++){let col=0x221810;const k=r*CS_C+c;
 if(CS.rows[r]&&CS.rows[r].includes(c))col=r>=CS_MAJOR?0xffd400:r>=CS_MINOR?0x00f0ff:0xf6d36b;
 if(CS.state==='play'&&r===CS.row&&c>=CS.pos&&c<CS.pos+CS.w)col=0xff5a00;
 if(CS.state==='choice'&&r===CS.row&&Math.floor(now*4)%2)col=0x3cff9a;
 if(CS.state==='idle'&&((r+c+Math.floor(now*3))%6===0))col=r>=CS_MAJOR?0xffd400:r>=CS_MINOR?0x00f0ff:0x8a5a1c;
 const fl=CS.flash.find(f=>f.r===r&&f.c===c);if(fl)col=Math.floor(fl.t*12)%2?0xff8a00:0x221810;
 _csc.set(col);if(col!==0x221810)_csc.multiplyScalar(2.2);CS.im.setColorAt(k,_csc)}CS.im.instanceColor.needsUpdate=true}
function csSpeed(r){return 4.6+r*.72}
function csCap(r){return r>=9?1:r>=4?2:3}
CS.action=function(){if(CS.state==='idle'||CS.state==='over'){if(!charge(2,'Crumb Stacker'))return;CS.state='play';CS.row=0;CS.w=3;CS.pos=0;CS.dir=1;CS.acc=0;CS.rows=[];CS.flash=[];CS.last='';SFX.stack();CS.dirty=true;return}
 if(CS.state==='choice'){CS.state='play';CS.row++;CS.w=Math.min(CS.w,csCap(CS.row));CS.pos=0;CS.dir=1;CS.acc=0;CS.last='GOING FOR MAJOR...';SFX.vroom();CS.dirty=true;return}
 if(CS.state!=='play')return;const cur=[];for(let c=CS.pos;c<CS.pos+CS.w;c++)cur.push(c);const below=CS.row?CS.rows[CS.row-1]:cur;const keep=cur.filter(c=>below.includes(c));
 cur.filter(c=>!keep.includes(c)).forEach(c=>CS.flash.push({r:CS.row,c,t:.6}));
 if(!keep.length){CS.state='over';const pay=CS.row>=4?Math.floor(CS.row/4):0;CS.last=`CRUMBLED AT ROW ${CS.row+1} · +${pay}`;stubs(pay,CS,`CRUMB STACKER: the tower crumbled at row ${CS.row+1}. +${pay} Stubs`,'#f6d36b');if(!FASTSIM)SFX.crumble();CS.dirty=true;return}
 CS.rows[CS.row]=keep;if(!FASTSIM){if(keep.length<cur.length)SFX.crumble();SFX.stack()}
 if(CS.row===CS_MAJOR){CS.state='over';CS.last='MAJOR! +24 STUBS';stubs(24,CS,'CRUMB STACKER: MAJOR PRIZE! The whole tower stands. +24 Stubs','#FFD400');if(!FASTSIM){SFX.fanfare();glitch(.6)}awardCard('crumb',FASTSIM?null:CS.screenPoint());CS.dirty=true;return}
 if(CS.row===CS_MINOR){CS.state='choice';CS.w=keep.length;CS.ct=0;CS.last='MINOR! CLICK = CLIMB · S/A = TAKE 5';if(!FASTSIM)SFX.golden();CS.dirty=true;return}
 CS.row++;CS.w=Math.min(keep.length,csCap(CS.row));CS.pos=CS.dir>0?0:CS_C-CS.w;CS.acc=0;CS.dirty=true};
CS.take=function(){if(CS.state!=='choice')return;CS.state='over';CS.last='TOOK MINOR · +5 STUBS';stubs(5,CS,'CRUMB STACKER: you took the MINOR. +5 Stubs','#00f0ff');if(!FASTSIM)SFX.pay(5);CS.dirty=true};
CS.key=function(k){if(k==='s'||k==='a'||k==='arrowdown'||k==='arrowleft')CS.take()};
CS.update=function(dt){const g=CS;g.flash.forEach(f=>f.t-=dt);g.flash=g.flash.filter(f=>f.t>0);
 if(g.state==='play'){g.acc+=dt;const step=1/csSpeed(g.row);while(g.acc>=step){g.acc-=step;g.pos+=g.dir;if(g.pos<0){g.pos=1;g.dir=1}if(g.pos>CS_C-g.w){g.pos=CS_C-g.w-1;g.dir=-1}if(!FASTSIM&&nearM(g,4))SFX.tick()}}
 if(g.state==='choice'){g.ct+=dt;if(g.ct>8)g.take()}
 if(!FASTSIM||g.dirty)csPaint();g.ta=(g.ta||0)+dt;if(g.dirty||g.ta>.3){g.ta=0;g.dirty=false;g.draw()}};
CS.draw=function(){const x=CS.screen.t.userData.x;x.fillStyle='#1a120a';x.fillRect(0,0,256,96);x.textAlign='center';x.font='bold 18px monospace';x.fillStyle='#f6d36b';
 x.fillText(CS.state==='play'?`ROW ${CS.row+1}/12 · WIDTH ${CS.w}`:CS.state==='choice'?'CLICK: CLIMB  ·  S: TAKE 5':CS.state==='over'?'CLICK TO STACK AGAIN':'CLICK: 2 TOKENS',128,34);x.fillStyle='#00f0ff';x.font='bold 15px monospace';x.fillText(CS.last||'8 ROWS = MINOR · 12 = MAJOR',128,70);scan(x,256,96);CS.screen.t.needsUpdate=true};
CS.enter=()=>{CS.dirty=true;msg('CRUMB STACKER: click to drop each sliding row on the one below. Overhang crumbles off.','#f6d36b')};
CS.aligned=function(){if(CS.state!=='play')return false;if(!CS.row)return true;const b=CS.rows[CS.row-1];let n=0;for(let c=CS.pos;c<CS.pos+CS.w;c++)if(b.includes(c))n++;return n===Math.min(CS.w,b.length)};

// ---------------------------------------------------------------- TIP JAR TOSS (coin toss · real Rapier physics · Burnt Offerings Diner)
const TJ_K=10,TJ_TOP=.88;
const TJ_CUPS=[{id:'tip',name:'TIP JAR',x:0,z:-.18,r:.085,h:.16,pay:1,mat:'glass'},{id:'mugL',name:'DINER MUG',x:-.28,z:-.44,r:.055,h:.1,pay:3,mat:'mug'},{id:'mugR',name:'DINER MUG',x:.28,z:-.44,r:.055,h:.1,pay:3,mat:'mug'},
 {id:'jam',name:'GRAPE JAM JAR',x:0,z:-.52,r:.05,h:.09,pay:5,mat:'jam'},{id:'sugar',name:'SUGAR BOWL',x:-.26,z:-.78,r:.045,h:.06,pay:8,mat:'sugar'},{id:'gold',name:'GOLDEN TOAST CUP',x:.26,z:-.8,r:.038,h:.07,pay:15,mat:'gold'}];
const TJ=newMachine({id:'tipjar',name:'TIP JAR TOSS',cost:1,state:'idle',aimX:0,mt:0,pow:0,coins:[],cur:null,last:'',acc:0,tosses:0,
 help:'CLICK / SPACE: toss 1 Token at the power shown · MOUSE or A/D aim · land it in a cup · E / Q step back'});
{const g=placeMachine(TJ,WING.diner,3.75,-9.55,-Math.PI/2);const W=1.04;
 const top=ctex(256,512,(x,w,h)=>{for(let i=0;i<8;i++)for(let j=0;j<16;j++){x.fillStyle=(i+j)%2?'#14110a':'#f2ecd6';x.fillRect(i*32,j*32,32,32)}x.fillStyle='rgba(10,138,154,.25)';x.fillRect(0,0,w,h)});
 const tm=new THREE.Mesh(new THREE.PlaneGeometry(W-.04,1.9),new THREE.MeshPhysicalMaterial({map:top,roughness:.25,clearcoat:1,clearcoatRoughness:.15}));tm.rotation.x=-Math.PI/2;tm.position.set(0,TJ_TOP+.001,-.05);tm.receiveShadow=true;g.add(tm);
 const teal=painted(0x0a8a9a,{rough:.3,clear:1});const b=rbox(W,TJ_TOP,1.94,teal,0,TJ_TOP/2-.001,-.05,g,.03);b.castShadow=b.receiveShadow=true;box(W+.02,.03,1.96,M.chrome,0,TJ_TOP-.015,-.05,g);
 [-1,1].forEach(s=>{const rl=box(.012,.12,1.9,M.glass,s*(W/2-.006),TJ_TOP+.06,-.05,g);rl.userData.noAO=true;box(.016,.012,1.9,M.chrome,s*(W/2-.006),TJ_TOP+.12,-.05,g)});
 const bs=rbox(W,1.25,.08,painted(0x14110a,{rough:.4}),0,TJ_TOP+.62,-1.04,g,.02);bs.castShadow=true;
 TJ.screen=ledScreen(TJ,512,192,.9,.34,g,0,TJ_TOP+.62,-.995);
 const mq=signMesh(makeSign('TIP JAR TOSS',{size:130,col:'#ff37cf',glow:'#00edff',sub:'FLIP A TOKEN · LAND IT IN A CUP · 1 TOKEN',subCol:'#ffd400',bg:'#05070d'}),W,.3,1.5);mq.material.transparent=false;mq.position.set(0,TJ_TOP+1.38,-.995);g.add(mq);
 chaseFrame(g,W-.02,.34,{z:-.99,y:TJ_TOP+1.38,size:.012,cols:[0xff37cf,0x00edff,0xffffff]});
 // cups (lathe shells) + value tags
 const cupMats={glass:new THREE.MeshPhysicalMaterial({color:0xcff4ff,roughness:.05,transparent:true,opacity:.3,clearcoat:1,side:THREE.DoubleSide,depthWrite:false}),mug:painted(0xf2ecd6,{rough:.3,clear:1}),jam:new THREE.MeshPhysicalMaterial({color:0xd8c8ff,roughness:.05,transparent:true,opacity:.35,clearcoat:1,side:THREE.DoubleSide,depthWrite:false}),sugar:painted(0xffffff,{rough:.25,clear:1}),gold:M.gold};
 TJ_CUPS.forEach(c=>{const t=.008;const prof=[[0,0],[c.r+t,0],[c.r+t,c.h],[c.r,c.h],[c.r,.008],[0,.008]].map(p=>new THREE.Vector2(p[0],p[1]));const cm=new THREE.Mesh(new THREE.LatheGeometry(prof,28),cupMats[c.mat]);cm.position.set(c.x,TJ_TOP,c.z);if(cupMats[c.mat].transparent)cm.userData.noAO=true;else cm.castShadow=true;g.add(cm);
  if(c.mat==='mug'){const hd=new THREE.Mesh(new THREE.TorusGeometry(.03,.007,8,16,Math.PI),cupMats.mug);hd.rotation.z=-Math.PI/2;hd.position.set(c.x+(c.x<0?-1:1)*(c.r+.005),TJ_TOP+c.h*.55,c.z);if(c.x<0)hd.rotation.y=Math.PI;g.add(hd)}
  if(c.mat==='jam'){const j=cyl(c.r-.004,.03,painted(0x5a2a8a,{rough:.3,clear:.8}),c.x,TJ_TOP+.023,c.z,g,20);const lb=signMesh(makeSign('GRAPE',{w:256,h:96,size:60,col:'#d8b8ff',glow:'#5a2a8a',bg:'#f2ecd6'}),.08,.03,1);lb.material.transparent=false;lb.position.set(c.x,TJ_TOP+.05,c.z+c.r+.009);g.add(lb)}
  if(c.mat==='glass'){const lb=signMesh(makeSign('TIPS',{w:256,h:96,size:70,col:'#111',glow:'rgba(0,0,0,0)',bg:'#f2ecd6'}),.09,.035,1);lb.material.transparent=false;lb.position.set(c.x,TJ_TOP+.07,c.z+c.r+.009);g.add(lb)}
  const tag=signMesh(makeSign(`${c.pay}`,{w:192,h:128,size:96,col:c.pay>=8?'#FFD400':'#00edff',glow:'#ff37cf'}),.08,.055);tag.position.set(c.x,TJ_TOP+c.h+.09,c.z);g.add(tag);c.tag=tag});
 TJ.arrow=new THREE.Mesh(new THREE.ConeGeometry(.025,.08,3),neon(0xff37cf,2.5));TJ.arrow.rotation.x=-Math.PI/2;g.add(TJ.arrow);
 TJ.pbar=box(.012,.012,.3,neon(0xffd400,2.5),W/2-.06,TJ_TOP+.01,.6,g);
 TJ.coinGeo=new THREE.CylinderGeometry(.022,.022,.007,24);TJ.coinMat=coinMats('gold');
 shadowy(g);blob(W+.5,2.3,0,-.05,g);
 TJ.screenPoint=()=>TJ.L(0,TJ_TOP+.4,-.6);TJ.worldPos=TJ.L(0,1.2,-.2);
 TJ.view={pos:TJ.L(0,1.32,1.1),look:TJ.L(0,.96,-.5)};TJ.target.p=TJ.L(0,1.2,1.25);TJ.target.r=2.4;footprint(TJ,-W/2-.05,W/2+.05,-1.1,.95);
 // physics (units: decimetres -> TJ_K)
 const K=TJ_K;const w=new RAPIER.World({x:0,y:-9.81*K,z:0});w.timestep=1/120;TJ.world=w;const fixed=w.createRigidBody(RAPIER.RigidBodyDesc.fixed());const col=(d,f=.35,r=.25)=>w.createCollider(d.setFriction(f).setRestitution(r),fixed);
 col(RAPIER.ColliderDesc.cuboid(W/2*K,.02*K,.97*K).setTranslation(0,(TJ_TOP-.02)*K,-.05*K));
 [-1,1].forEach(s=>col(RAPIER.ColliderDesc.cuboid(.01*K,.1*K,.97*K).setTranslation(s*(W/2-.006)*K,(TJ_TOP+.1)*K,-.05*K),.2,.3));
 col(RAPIER.ColliderDesc.cuboid(W/2*K,.4*K,.02*K).setTranslation(0,(TJ_TOP+.4)*K,-1.02*K),.2,.3);
 TJ_CUPS.forEach(c=>{const n=14,seg=Math.PI*c.r/n*1.25;for(let i=0;i<n;i++){const a=i/n*TAU;const q={x:0,y:Math.sin(-a/2),z:0,w:Math.cos(-a/2)};col(RAPIER.ColliderDesc.cuboid(.005*K,c.h/2*K,seg*K).setTranslation((c.x+Math.cos(a)*(c.r+.004))*K,(TJ_TOP+c.h/2)*K,(c.z+Math.sin(a)*(c.r+.004))*K).setRotation(q),.3,.15)}})}
TJ.spawnCoin=function(p){const K=TJ_K;const ax=TJ.aimX;const sp=2.25+p*1.75;const el=.62;const ang=ax*.22;
 const rb=TJ.world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(ax*.08*K,(TJ_TOP+.2)*K,.82*K).setRotation(new THREE.Quaternion().setFromEuler(new THREE.Euler(rand(-.4,.4),0,rand(-.2,.2)))).setCcdEnabled(true).setLinearDamping(.05).setAngularDamping(.3).setCanSleep(true));
 TJ.world.createCollider(RAPIER.ColliderDesc.roundCylinder(.0015*K,.02*K,.0018*K).setDensity(4).setFriction(.45).setRestitution(.3),rb);
 rb.setLinvel({x:Math.sin(ang)*sp*Math.cos(el)*K,y:Math.sin(el)*sp*K,z:-Math.cos(ang)*sp*Math.cos(el)*K},true);rb.setAngvel({x:rand(-28,-14),y:rand(-3,3),z:rand(-2,2)},true);
 const m=new THREE.Mesh(TJ.coinGeo,TJ.coinMat);m.castShadow=true;TJ.g.add(m);const c={b:rb,m,age:0,still:0,done:false};TJ.coins.push(c);TJ.cur=c;return c};
TJ.action=function(){if(TJ.cur)return;if(!charge(1,'Tip Jar Toss'))return;TJ.tosses++;TJ.spawnCoin(TJ.pow);TJ.state='fly';TJ.last='';if(!FASTSIM){SFX.drop();tone(1200,'sine',.05,.3,0,2)}TJ.dirty=true};
TJ.key=function(k){if(k==='a'||k==='arrowleft')TJ.aimX=clamp(TJ.aimX-.1,-1,1);if(k==='d'||k==='arrowright')TJ.aimX=clamp(TJ.aimX+.1,-1,1)};
TJ.aim=function(dx){TJ.aimX=clamp(TJ.aimX+dx*.012,-1,1)};
TJ.clearCoins=function(all){TJ.coins=TJ.coins.filter(c=>{if(all||c.gone){TJ.world.removeRigidBody(c.b);TJ.g.remove(c.m);return false}return true})};
TJ.judge=function(c){const K=TJ_K;const t=c.b.translation();const x=t.x/K,y=t.y/K,z=t.z/K;let cup=null;for(const q of TJ_CUPS){if(Math.hypot(x-q.x,z-q.z)<q.r-.002&&y<TJ_TOP+q.h)cup=q}
 c.done=true;TJ.cur=null;TJ.state='idle';
 if(cup){c.cup=cup.id;TJ.last=`${cup.name}! +${cup.pay}`;stubs(cup.pay,TJ,cup.pay>=8?`TIP JAR TOSS: right in the ${cup.name}! +${cup.pay} Stubs`:null,cup.pay>=8?'#FFD400':'#ff37cf',TJ.L(cup.x,TJ_TOP+.15,cup.z));if(!FASTSIM){SFX.clinkCup();if(cup.pay>=8)SFX.golden()}if(cup.pay>=15)bonusCard('diner',.5,TJ.L(cup.x,TJ_TOP+.2,cup.z));c.b.setBodyType(RAPIER.RigidBodyType.Fixed,true)}
 else{TJ.last=y<TJ_TOP-.1?'OFF THE COUNTER':'ON THE HOUSE · 0';stubs(0,TJ,null);c.gone=true;if(!FASTSIM)SFX.lose()}
 if(TJ.coins.filter(q=>q.cup).length>=8){TJ.coins.forEach(q=>q.gone=true);msg('The night-shift waiter empties the cups. Tips appreciated.','#ff37cf')}
 TJ.dirty=true};
TJ.update=function(dt){const g=TJ,K=TJ_K;g.mt+=dt;g.pow=tri(g.mt,.7);
 g.arrow.position.set(g.aimX*.08,TJ_TOP+.012,.72);g.arrow.rotation.z=-g.aimX*.22;g.arrow.visible=!g.cur;g.pbar.scale.z=Math.max(.03,g.pow);g.pbar.position.z=.45+.15*g.pow;
 if(g.cur||g.coins.some(c=>!c.done&&!c.gone)){g.acc+=dt;let n=0;while(g.acc>=1/120&&n<10){g.world.step();g.acc-=1/120;n++}if(n>=10)g.acc=0;
  for(const c of g.coins){const t=c.b.translation(),r=c.b.rotation();c.m.position.set(t.x/K,t.y/K,t.z/K);c.m.quaternion.set(r.x,r.y,r.z,r.w);
   if(c.done)continue;c.age+=dt;const v=c.b.linvel();const sp=Math.hypot(v.x,v.y,v.z)/K;if(sp<.03)c.still+=dt;else c.still=0;
   if(!c.bounced&&t.y/K<TJ_TOP+.03&&c.age>.15){c.bounced=true;if(!FASTSIM&&nearM(g))SFX.clink(.5,1.2)}
   if(c.still>.3||c.age>5||t.y/K<TJ_TOP-.3)g.judge(c)}}
 g.clearCoins(false);
 g.ta=(g.ta||0)+dt;if(g.dirty||g.ta>.1){g.ta=0;g.dirty=false;g.draw()}};
TJ.draw=function(){const x=TJ.screen.t.userData.x,W=512,H=192;x.fillStyle='#05070d';x.fillRect(0,0,W,H);x.textAlign='center';x.font='bold 34px Impact';x.fillStyle='#ff37cf';x.fillText(TJ.cur?'IN THE AIR...':(TJ.last||'1 TOKEN PER TOSS'),W/2,52);
 meterBar(x,56,92,400,24,TJ.pow,{lo:'#00edff',hi:'#ffd400',label:'TOSS POWER (CLICK)'});x.font='bold 17px monospace';x.fillStyle='#f2ecd6';x.fillText('TIPS 1 · MUGS 3 · GRAPE JAM 5 · SUGAR 8 · GOLD CUP 15',W/2,156);scan(x,W,H,.18);TJ.screen.t.needsUpdate=true};
TJ.enter=()=>{TJ.dirty=true;msg('TIP JAR TOSS: flip a Token down the counter into a cup. Real bounces. The gold cup is tiny.','#ff37cf')};

// ---------------------------------------------------------------- BREADLORD'S WHEEL (ticket wheel · The Toaster Pit)
const BW_SEG=[1,1,2,1,3,1,2,5,1,'BURNT',1,2,1,8,1,2,'CARD',1,2,12];const BW_N=BW_SEG.length;
const BW=newMachine({id:'breadwheel',name:"BREADLORD'S WHEEL",cost:2,state:'idle',ang:0,w:0,alpha:2.2,mt:0,pow:0,flap:0,lastPeg:0,last:'',spins:0,
 help:"CLICK / SPACE: 2 Tokens to grab the wheel · CLICK again to let it rip at the power shown · E / Q step back"});
{const g=placeMachine(BW,WING.pit,-3.95,-7.0,Math.PI/2);const R=.8,CY=1.78;BW.R=R;BW.CY=CY;
 const wood=painted(0x3a1a0a,{rough:.4,clear:.6,metal:.3});
 const panel=rbox(2.0,2.65,.14,wood,0,1.55,-.3,g,.04);panel.castShadow=panel.receiveShadow=true;
 BW.wheel=new THREE.Group();BW.wheel.position.set(0,CY,-.12);g.add(BW.wheel);
 const face=ctex(1024,1024,(x,w,h)=>{const cx=w/2,cy=h/2,r=w/2-6;const cols=['#ff5a00','#8a4a1a','#e3a24a','#3a1a0a'];
  for(let i=0;i<BW_N;i++){const a0=i/BW_N*TAU,a1=(i+1)/BW_N*TAU;const v=BW_SEG[i];x.fillStyle=v==='BURNT'?'#141010':v==='CARD'?'#0a6a7a':v===12?'#ffd400':cols[i%4];x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r,-a1,-a0);x.closePath();x.fill();x.strokeStyle='#ffd400';x.lineWidth=4;x.stroke();
   const am=-(a0+a1)/2;x.save();x.translate(cx,cy);x.rotate(am);x.textAlign='right';x.textBaseline='middle';x.fillStyle=v===12?'#3a1a0a':'#fff';x.shadowColor='#000';x.shadowBlur=6;
   x.font=typeof v==='number'?'bold 86px Impact':'bold 52px Impact';x.fillText(typeof v==='number'?String(v):v,r-26,0);x.restore()}
  const hg=x.createRadialGradient(cx,cy,10,cx,cy,150);hg.addColorStop(0,'#c8962a');hg.addColorStop(1,'#5a3a0a');x.fillStyle=hg;x.beginPath();x.arc(cx,cy,140,0,TAU);x.fill();pix(x,TOASTSKULL,cx-72,cy-72,12)},{});
 const fm=new THREE.Mesh(new THREE.CircleGeometry(R,72),new THREE.MeshStandardMaterial({map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.18,roughness:.5}));fm.position.z=.032;BW.wheel.add(fm);
 const disc=cyl(R+.02,.06,wood,0,0,0,BW.wheel,72);disc.rotation.x=Math.PI/2;
 const rim=new THREE.Mesh(new THREE.TorusGeometry(R+.02,.025,10,96),M.gold);rim.position.z=.03;BW.wheel.add(rim);
 const pegG=new THREE.CylinderGeometry(.012,.012,.07,8);const pegs=new THREE.InstancedMesh(pegG,M.chrome,BW_N);const m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),one=new THREE.Vector3(1,1,1);
 for(let i=0;i<BW_N;i++){const a=i/BW_N*TAU;m4.compose(new THREE.Vector3(Math.cos(a)*(R-.03),Math.sin(a)*(R-.03),.07),q,one);pegs.setMatrixAt(i,m4)}BW.wheel.add(pegs);
 cyl(.06,.1,M.brass,0,0,.07,BW.wheel,24).rotation.x=Math.PI/2;
 // flapper at the top (points down at the wheel)
 BW.flapper=new THREE.Group();BW.flapper.position.set(0,CY+R+.08,.0);g.add(BW.flapper);const fl=new THREE.Mesh(new THREE.ConeGeometry(.045,.16,3),painted(0xf4f1e8,{rough:.3,clear:1}));fl.rotation.z=Math.PI;fl.position.y=-.06;BW.flapper.add(fl);cyl(.02,.05,M.chrome,0,0,0,BW.flapper,12).rotation.x=Math.PI/2;
 // bulb ring
 const bn=32;BW.bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.022,8,6),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),bn);for(let i=0;i<bn;i++){const a=i/bn*TAU;m4.makeTranslation(Math.cos(a)*(R+.13),CY+Math.sin(a)*(R+.13),-.21);BW.bulbs.setMatrixAt(i,m4);BW.bulbs.setColorAt(i,new THREE.Color(0))}BW.bulbs.userData.noAO=true;g.add(BW.bulbs);BW.bn=bn;
 // console
 const con=rbox(1.2,.92,.55,wood,0,.46,.12,g,.04);con.castShadow=true;box(1.22,.04,.57,M.brass,0,.93,.12,g);
 BW.screen=ledScreen(BW,256,96,.55,.2,g,-.2,.62,.396);
 BW.btn=cyl(.07,.05,neon(0xff5a00,2.2),.33,.96,.18,g,24);cyl(.085,.03,M.chrome,.33,.94,.18,g,24);
 BW.lever=new THREE.Group();BW.lever.position.set(.48,.6,.4);g.add(BW.lever);{const s=cyl(.012,.32,M.chrome,0,.16,0,BW.lever,8);const k=new THREE.Mesh(new THREE.SphereGeometry(.04,14,10),neon(0xffd400,1.6));k.position.y=.33;BW.lever.add(k)}
 const mq=signMesh(makeSign("BREADLORD'S WHEEL",{size:120,col:'#FFD400',glow:'#ff5a00',sub:'SPIN FOR STUBS · BURNT PAYS NOTHING · 2 TOKENS',subCol:'#ffffff',bg:'#1a0e08'}),1.9,.34,1.5);mq.material.transparent=false;mq.position.set(0,2.95,-.225);g.add(mq);
 shadowy(g);blob(2.2,1.2,0,0,g);
 BW.screenPoint=()=>BW.L(0,CY,.1);BW.worldPos=BW.L(0,1.4,0);
 BW.view={pos:BW.L(0,1.85,2.3),look:BW.L(0,1.78,-.1)};BW.target.p=BW.L(0,1.2,.95);BW.target.r=2.6;footprint(BW,-1.0,1.0,-.4,.42)}
function bwIndex(ang){const rel=((Math.PI/2-ang)%TAU+TAU)%TAU;return Math.floor(rel/(TAU/BW_N))%BW_N}
BW.action=function(){if(BW.state==='idle'||BW.state==='over'){if(!charge(2,"The Breadlord's Wheel"))return;BW.state='power';BW.mt=0;BW.last='';SFX.claw();BW.dirty=true;return}
 if(BW.state==='power'){BW.spin(BW.pow)}};
BW.spin=function(p){BW.state='spin';BW.w=5+p*7;BW.alpha=2.2*rand(.92,1.08);BW.lastPeg=Math.floor((((Math.PI/2-BW.ang)%TAU+TAU)%TAU)/(TAU/BW_N));BW.spins++;if(!FASTSIM)SFX.vroom();BW.dirty=true};
BW.update=function(dt){const g=BW;const now=performance.now()/1000;
 if(g.state==='power'){g.mt+=dt;g.pow=tri(g.mt,.75);g.lever.rotation.x=-g.pow*.9;if(g.mt>8)g.spin(g.pow);g.dirty=true}
 else g.lever.rotation.x=lerp(g.lever.rotation.x,0,Math.min(1,dt*6));
 if(g.state==='spin'){g.ang+=g.w*dt;g.w=Math.max(0,g.w-g.alpha*dt-(g.w<1.2?.25*dt:0));const pegIdx=Math.floor((((Math.PI/2-g.ang)%TAU+TAU)%TAU)/(TAU/BW_N));if(pegIdx!==g.lastPeg){g.lastPeg=pegIdx;g.flap=1;if(!FASTSIM&&nearM(g,7))SFX.flap()}
  if(g.w<=0){g.state='over';const i=bwIndex(g.ang),v=BW_SEG[i];
   if(v==='BURNT'){g.last='BURNT! +0';stubs(0,g,"BREADLORD'S WHEEL: BURNT. The Breadlord sniffs and keeps your crumbs.",'#ff5a00');if(!FASTSIM)SFX.burnt()}
   else if(v==='CARD'){g.last='CARD + 1 STUB';stubs(1,g,"BREADLORD'S WHEEL: CARD! Plus a Stub for your trouble.",'#00f0ff');awardCard('pit',FASTSIM?null:g.screenPoint())}
   else{g.last=`+${v} STUBS`;stubs(v,g,v>=8?`BREADLORD'S WHEEL: ${v}! The Breadlord grumbles. +${v} Stubs`:null,v>=8?'#FFD400':'#ff5a00',g.screenPoint());if(!FASTSIM&&v>=8){SFX.fanfare();flashAt(g.L(0,g.CY,.6),0xffd400,18)}}
   g.dirty=true}}
 g.flap=Math.max(0,g.flap-dt*8);g.flapper.rotation.z=g.flap*.45;g.wheel.rotation.z=g.ang;
 if(!FASTSIM){const fast=g.state==='spin'?16:g.state==='power'?10:3;const st=Math.floor(now*fast);if(st!==g.bst){g.bst=st;for(let i=0;i<g.bn;i++){const on=(i+st)%4===0;_csc.set(i%2?0xffd400:0xff5a00).multiplyScalar(on?4:.3);g.bulbs.setColorAt(i,_csc)}g.bulbs.instanceColor.needsUpdate=true}}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.06||g.ta>.4){g.ta=0;g.dirty=false;g.draw()}};
BW.draw=function(){const x=BW.screen.t.userData.x;x.fillStyle='#1a0e08';x.fillRect(0,0,256,96);x.textAlign='center';
 if(BW.state==='power'){meterBar(x,20,40,216,22,BW.pow,{lo:'#ffd400',hi:'#ff5a00',label:'CLICK TO LET IT RIP'});}
 else{x.font='bold 22px monospace';x.fillStyle='#FFD400';x.fillText(BW.state==='spin'?'SPINNING...':BW.state==='over'?BW.last:'CLICK: 2 TOKENS',128,40)}
 x.font='bold 13px monospace';x.fillStyle='#f2ecd6';x.fillText('TOP: 12 · BURNT: 0 · CARD: 1+CARD',128,82);scan(x,256,96);BW.screen.t.needsUpdate=true};
BW.enter=()=>{BW.dirty=true;msg("BREADLORD'S WHEEL: grab the wheel, then let it rip. The flapper decides. BURNT pays nothing.",'#ff5a00')};

NEWM.forEach(m=>{m.draw&&m.draw()});
