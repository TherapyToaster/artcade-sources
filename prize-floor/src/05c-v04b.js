
// ================= v0.4: SIX MORE GAME TYPES (part B) =================
// capsule gacha (Crumb) · air hockey vs AI (Diner) · high striker (Pit) · new prizes
Object.assign(SFX,{
 crank(){tone(180,'square',.05,.05);noise(.12,.06,900,2);tone(120,'triangle',.08,.08,.06)},
 capsule(){tone(600,'triangle',.06,.06);tone(420,'triangle',.06,.08,.1);tone(300,'triangle',.05,.1,.22)},
 popOpen(){tone(900,'sine',.08,.08,0,1.6);noise(.08,.05,5000,2)},
 puck(v=1){if(!rl('puck',40))return;tone(rand(700,900),'triangle',.08*clamp(v,.2,1),.05);noise(.1*clamp(v,.2,1),.03,3000,1.5)},
 rail(){if(!rl('rail',50))return;tone(rand(380,450),'square',.035,.04);noise(.05,.03,1800,2)},
 goal(){[523,659,784].forEach((f,i)=>tone(f,'square',.07,.14,i*.07));noise(.15,.3,2500,.7)},
 goalAgainst(){tone(300,'sawtooth',.07,.3,0,.6);tone(220,'sawtooth',.06,.35,.15,.6)},
 mash(){if(!rl('mash',30))return;tone(rand(500,700),'square',.04,.03);noise(.05,.02,2500,3)},
 whomp(){tone(60,'sine',.4,.35,0,.5);noise(.25,.2,500,.8)},
 bellDing(){tone(1568,'sine',.16,1.4);tone(2093,'sine',.08,1.1,.01);tone(3136,'sine',.04,.8,.02);tone(784,'triangle',.06,1.2)},
});

// ---------------------------------------------------------------- CRUMB CAPSULE CRANK (capsule gacha · Crumb Workshop)
function drawSnake(x){x.strokeStyle='#7a2cff';x.lineWidth=34;x.lineCap='round';x.beginPath();x.moveTo(40,200);x.bezierCurveTo(90,120,160,250,200,140);x.bezierCurveTo(220,90,170,60,150,70);x.stroke();x.strokeStyle='#111';x.lineWidth=6;x.stroke();x.fillStyle='#7a2cff';x.beginPath();x.arc(150,70,30,0,TAU);x.fill();wobCircle(x,150,70,30,{lw:6});x.fillStyle='#ffd400';x.fillRect(138,60,8,8);x.fillRect(158,60,8,8);x.fillStyle='#c8862a';x.fillRect(28,190,28,30);x.fillStyle='#ddd';x.fillRect(22,196,8,6);x.fillRect(22,208,8,6)}
function drawHive(x){x.fillStyle='#ffd400';x.beginPath();x.arc(128,120,84,0,TAU);x.fill();x.strokeStyle='#8a5a12';x.lineWidth=5;for(let r=0;r<5;r++)for(let c=0;c<5;c++){const hx=70+c*30+(r%2)*15,hy=60+r*26;x.beginPath();for(let k=0;k<6;k++){const a=k/6*TAU;x[k?'lineTo':'moveTo'](hx+Math.cos(a)*13,hy+Math.sin(a)*13)}x.closePath();x.stroke()}
 wobCircle(x,128,120,84,{lw:8});x.fillStyle='#111';x.beginPath();x.ellipse(98,118,18,22,0,0,TAU);x.ellipse(158,118,18,22,0,0,TAU);x.fill();x.fillRect(110,170,36,10);x.fillStyle='#111';for(let i=0;i<4;i++)x.fillRect(112+i*9,170,4,22)}
const CC_MINIS=[{id:'gremlin',n:'CRUST GREMLIN',d:drawGremlin,w:1},{id:'slime',n:'BUTTER SLIME',d:drawSlime,w:1},{id:'fork',n:'FORK GHOUL',d:drawFork,w:1},{id:'bat',n:'BURNT BAGEL BAT',d:drawBat,w:1},{id:'snake',n:'CORD SNAKE',d:drawSnake,w:.8},{id:'hive',n:'HIVE SKULL',d:drawHive,w:.3}];
const CC_TEX=Object.fromEntries(CC_MINIS.map(m=>[m.id,ctex(256,256,(x)=>{x.clearRect(0,0,256,256);m.d(x)})]));
const CC_SIL=Object.fromEntries(CC_MINIS.map(m=>[m.id,ctex(256,256,(x)=>{x.clearRect(0,0,256,256);m.d(x);x.globalCompositeOperation='source-in';x.fillStyle='#1a120a';x.fillRect(0,0,256,256)})]));
const CC=newMachine({id:'capsule',name:'CRUMB CAPSULE CRANK',cost:2,state:'idle',n:0,anim:0,t:0,last:'',cap:null,reward:null,
 help:'CLICK / SPACE: 2 Tokens · CLICK 3 times to crank · a capsule drops and pops · collect all 6 Crumb minis for a bonus · E / Q step back'});
{const g=placeMachine(CC,WING.crumb,4.0,-4.6,-Math.PI/2);if(!S.minis)S.minis={};
 const cb=new THREE.MeshStandardMaterial({map:cardboardTex(256,256,{seed:4}),roughness:.95});
 const base=rbox(.66,1.0,.56,cb,0,.5,0,g,.03);base.castShadow=base.receiveShadow=true;
 box(.68,.04,.58,M.brass,0,1.0,0,g);
 cyl(.28,.06,M.chrome,0,1.05,0,g,32);cyl(.2,.08,painted(0xb54e8c,{rough:.3,clear:1}),0,1.1,0,g,32);
 const glob=new THREE.Mesh(new THREE.SphereGeometry(.32,32,24),M.glass);glob.position.y=1.42;glob.userData.noAO=true;g.add(glob);CC.gy=1.42;
 cyl(.1,.06,M.chrome,0,1.75,0,g,24);const cap=new THREE.Mesh(new THREE.SphereGeometry(.1,20,12,0,TAU,0,Math.PI/2),painted(0xffd400,{rough:.3,clear:1}));cap.position.y=1.77;g.add(cap);
 // capsules (instanced)
 const N=26;CC.N=N;CC.caps=new THREE.InstancedMesh(new THREE.SphereGeometry(.052,14,10),new THREE.MeshPhysicalMaterial({roughness:.25,clearcoat:1,clearcoatRoughness:.1}),N);CC.capPos=[];
 const pal=[0xffd400,0xff2bd6,0x00f0ff,0xf2ecd6,0xff5a00,0x3cff9a,0x7a2cff];
 for(let i=0;i<N;i++){let p;do{p=new THREE.Vector3(rand(-.24,.24),rand(-.27,.04),rand(-.24,.24))}while(p.length()>.25||CC.capPos.some(q=>q.distanceTo(p)<.085)&&Math.random()<.9);CC.capPos.push(p);CC.caps.setColorAt(i,new THREE.Color(pal[i%pal.length]))}
 CC.caps.castShadow=true;g.add(CC.caps);ccJiggle(0);
 // crank
 CC.crank=new THREE.Group();CC.crank.position.set(0,.74,.29);g.add(CC.crank);{const d=cyl(.09,.03,M.chrome,0,0,0,CC.crank,24);d.rotation.x=Math.PI/2;const arm=box(.03,.15,.02,M.chrome,0,.07,.025,CC.crank);const kn=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),painted(0xffd400,{rough:.3,clear:1}));kn.position.set(0,.14,.05);CC.crank.add(kn)}
 rbox(.16,.07,.02,M.brushed,0,.9,.285,g,.01);box(.06,.012,.02,M.black,0,.9,.296,g);
 // chute + tray
 box(.2,.16,.04,M.matteBlack,0,.42,.27,g);CC.flap=box(.18,.14,.01,painted(0xb54e8c,{rough:.4,clear:.6}),0,.42,.295,g);
 const tray=box(.24,.03,.16,M.chrome,0,.2,.36,g);[-1,1].forEach(s=>box(.01,.06,.16,M.chrome,s*.12,.22,.36,g));box(.24,.06,.01,M.chrome,0,.22,.44,g);
 // label
 const lab=signMesh(makeSign('2 TOKENS · 3 CRANKS',{w:512,h:96,size:58,col:'#111',glow:'#ffd400',bg:'#f2ecd6'}),.5,.09,1.1);lab.material.transparent=false;lab.position.set(0,.62,.282);g.add(lab);
 // back sign board + marquee
 rbox(1.5,.5,.05,cb,.3,2.15,-.3,g,.02);v4marquee(g,'CRUMB CAPSULE CRANK','CRANK · POP · COLLECT ALL 6 CRUMB MINIS',{w:1.4,h:.36,y:2.15,z:-.27,col:'#f6d36b',glow:'#8a5a1c',subCol:'#ffffff',bulbs:[0xffd400,0xf6d36b,0xff2bd6]});
 // collection shelf (right side)
 const sh=new THREE.Group();sh.position.set(.72,1.18,-.18);g.add(sh);rbox(.5,.04,.2,cb,0,0,0,sh,.01);rbox(.5,.04,.2,cb,0,.36,0,sh,.01);rbox(.5,.4,.02,cb,0,.18,-.09,sh,.005);
 CC.mini3D={};CC_MINIS.forEach((m,i)=>{const pl=new THREE.Mesh(new THREE.PlaneGeometry(.14,.14),new THREE.MeshStandardMaterial({map:CC_SIL[m.id],transparent:true,alphaTest:.5,roughness:.9}));pl.position.set(-.17+(i%3)*.17,.1+(i>2?.36:0),0);pl.position.y=(i>2?.43:.09);sh.add(pl);CC.mini3D[m.id]=pl});
 const sl=signMesh(makeSign('MY MINIS',{w:256,h:64,size:44,col:'#ffd400',glow:'#8a5a1c'}),.3,.075);sl.position.set(0,.6,-.07);sh.add(sl);
 footprint(CC,-.38,.98,-.34,.46);
 // the capsule that drops
 CC.capG=new THREE.Group();CC.capG.visible=false;g.add(CC.capG);
 CC.capTop=new THREE.Mesh(new THREE.SphereGeometry(.06,16,10,0,TAU,0,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xf2ecd6,roughness:.2,clearcoat:1,transparent:true,opacity:.75}));CC.capG.add(CC.capTop);
 CC.capBot=new THREE.Mesh(new THREE.SphereGeometry(.06,16,10,0,TAU,Math.PI/2,Math.PI/2),new THREE.MeshPhysicalMaterial({color:0xff2bd6,roughness:.25,clearcoat:1}));CC.capG.add(CC.capBot);
 CC.prize=new THREE.Mesh(new THREE.PlaneGeometry(.16,.16),new THREE.MeshStandardMaterial({map:CC_TEX.gremlin,transparent:true,alphaTest:.5,side:THREE.DoubleSide,emissive:0xffffff,emissiveMap:CC_TEX.gremlin,emissiveIntensity:.35}));CC.prize.visible=false;g.add(CC.prize);
 CC.screen=ledScreen(CC,256,96,.44,.165,g,.72,1.8,-.25);
 shadowy(g);blob(1.2,1.0,.2,0,g);
 CC.screenPoint=()=>CC.L(0,.5,.4);CC.worldPos=CC.L(0,1.2,0);
 CC.view={pos:CC.L(.12,1.45,1.25),look:CC.L(.12,1.05,0)};CC.target.p=CC.L(0,1.2,.85);CC.target.r=2.4}
function ccRefreshMinis(){CC_MINIS.forEach(m=>{const pl=CC.mini3D[m.id];const own=S.minis&&S.minis[m.id]>0;pl.material.map=own?CC_TEX[m.id]:CC_SIL[m.id];pl.material.emissive=new THREE.Color(own?0x444444:0);pl.material.emissiveMap=own?CC_TEX[m.id]:null;pl.material.needsUpdate=true})}
function ccJiggle(a){const m4=new THREE.Matrix4(),q=new THREE.Quaternion();for(let i=0;i<CC.N;i++){const p=CC.capPos[i];const v=new THREE.Vector3(p.x+rand(-a,a),p.y+rand(-a,a*1.6),p.z+rand(-a,a));if(v.length()>.26)v.setLength(.26);q.setFromEuler(new THREE.Euler(rand(0,3),rand(0,3),0));m4.compose(v.add(new THREE.Vector3(0,CC.gy,0)),q,new THREE.Vector3(1,1,1));CC.caps.setMatrixAt(i,m4)}CC.caps.instanceMatrix.needsUpdate=true}
function ccRoll(){const r=Math.random();if(r<.02)return{k:'gold',pay:15};if(r<.10)return{k:'stub',pay:5};if(r<.30)return{k:'stub',pay:2};if(r<.75)return{k:'stub',pay:1};
 let tot=CC_MINIS.reduce((a,m)=>a+m.w,0),q=Math.random()*tot;for(const m of CC_MINIS){q-=m.w;if(q<0)return{k:'mini',m}}return{k:'mini',m:CC_MINIS[0]}}
CC.action=function(){const g=CC;if(g.state==='idle'||g.state==='over'){if(!charge(2,'The Capsule Crank'))return;g.state='crank';g.n=0;g.anim=0;g.capG.visible=false;g.prize.visible=false;g.last='CRANK IT! (0/3)';SFX.thunk();g.dirty=true;return}
 if(g.state==='crank'&&g.anim<=0){g.anim=.3;g.n++;g.last=`CRANK IT! (${g.n}/3)`;if(!FASTSIM){SFX.crank();ccJiggle(.03)}g.dirty=true;if(g.n>=3){g.reward=ccRoll();g.state='drop';g.t=0;g.vy=0;g.cy=.42;g.capBot.material.color.set(g.reward.k==='gold'?0xffd400:pick([0xff2bd6,0x00f0ff,0x3cff9a,0xff5a00,0x7a2cff]));g.capTop.position.set(0,0,0);g.capBot.position.set(0,0,0);g.capG.visible=true;g.capG.position.set(0,.42,.3);if(!FASTSIM)SFX.capsule()}}};
CC.open=function(){const g=CC,R=g.reward;let pay=0,label=null,col='#f6d36b';
 if(R.k==='gold'){pay=15;label='GOLDEN CAPSULE! +15 Stubs';col='#FFD400';g.last='GOLDEN CAPSULE! +15';if(!FASTSIM){SFX.golden();shake=Math.max(shake,.3);floorJackpot(g.L(0,1.2,.3),'#FFD400','GOLDEN CAPSULE')}}
 else if(R.k==='stub'){pay=R.pay;g.last=`${pay} STUB${pay>1?'S':''}`;if(pay>=5)label=`CAPSULE CRANK: ${pay} Stubs inside!`}
 else{const m=R.m;const had=S.minis[m.id]>0;S.minis[m.id]=(S.minis[m.id]||0)+1;pay=had?2:1;g.last=had?`DUPE ${m.n} +2`:`NEW MINI: ${m.n}!`;label=had?null:`CAPSULE CRANK: NEW MINI! ${m.n} joins your shelf. +1 Stub`;
  if(!FASTSIM){g.prize.material.map=g.prize.material.emissiveMap=CC_TEX[m.id];g.prize.material.needsUpdate=true}
  if(!had&&CC_MINIS.every(q=>S.minis[q.id]>0)&&!S.minisDone){S.minisDone=1;pay+=25;label='CAPSULE CRANK: ALL 6 MINIS! Collection bonus +25 Stubs';col='#FFD400';awardCard('crumb',FASTSIM?null:g.screenPoint());if(!FASTSIM){SFX.fanfare();floorJackpot(g.L(0,1.2,.3),'#f6d36b','FULL MINI SET')}}
  ccRefreshMinis();markSave()}
 if(!FASTSIM){SFX.popOpen();if(R.k!=='mini'){g.prize.material.map=g.prize.material.emissiveMap=TICKET_TEX;g.prize.material.needsUpdate=true}g.prize.visible=true}
 stubs(pay,g,label,col,g.L(0,.45,.42));bonusCard('crumb',.04,g.L(0,.45,.42));g.dirty=true};
const TICKET_TEX=ctex(256,256,(x)=>{x.clearRect(0,0,256,256);x.fillStyle='#ffd400';x.beginPath();x.roundRect(30,80,196,96,10);x.fill();x.fillStyle='#111';x.font='bold 40px Impact';x.textAlign='center';x.fillText('STUB',128,142);x.fillStyle='#ff2bd6';for(let i=0;i<6;i++){x.beginPath();x.arc(30,90+i*16,5,0,TAU);x.arc(226,90+i*16,5,0,TAU);x.fill()}});
CC.update=function(dt){const g=CC;const now=performance.now()/1000;
 if(g.anim>0){g.anim-=dt;g.crank.rotation.z=-(g.n-1+(1-Math.max(0,g.anim)/.3))*TAU/3}
 if(g.state==='drop'){g.t+=dt;g.vy-=6*dt;g.cy+=g.vy*dt;if(g.cy<.26){g.cy=.26;g.vy=Math.abs(g.vy)*.45;if(g.vy>.2&&!FASTSIM)SFX.thunk()}const z=lerp(.3,.38,Math.min(1,g.t*2));if(!FASTSIM){g.capG.position.set(0,g.cy,z);g.capG.rotation.z+=dt*6*(g.t<.8?1:0);g.flap.rotation.x=g.t<.4?-.8:0}
  if(g.t>1.0){g.state='open';g.t=0;g.capG.rotation.set(0,0,0);g.open()}}
 else if(g.state==='open'){g.t+=dt;const k=Math.min(1,g.t/.4);if(!FASTSIM){g.capTop.position.y=k*.08;g.capTop.rotation.x=-k*.9;g.capBot.position.y=-k*.01;g.prize.position.set(0,.3+k*.22+Math.sin(now*3)*.01,.42);g.prize.rotation.y=now*2;g.prize.scale.setScalar(.3+k*.9)}if(g.t>2.2){g.state='over';g.dirty=true}}
 else if(!FASTSIM&&g.state!=='crank'){g.idleT=(g.idleT||0)+dt;if(g.idleT>2.5){g.idleT=0;ccJiggle(.008)}}
 g.flap.rotation.x=lerp(g.flap.rotation.x,0,Math.min(1,dt*4));
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.1||g.ta>.6){g.ta=0;g.dirty=false;g.draw()}};
CC.draw=function(){const g=CC,x=g.screen.t.userData.x;x.fillStyle='#14110a';x.fillRect(0,0,256,96);x.textAlign='center';x.font='bold 20px monospace';x.fillStyle='#f6d36b';x.fillText(g.state==='idle'?'CLICK: 2 TOKENS':g.last,128,40);
 const have=CC_MINIS.filter(m=>S.minis&&S.minis[m.id]>0).length;x.font='bold 14px monospace';x.fillStyle='#fff';x.fillText(`MINIS ${have}/6${S.minisDone?' · SET DONE':''}`,128,72);scan(x,256,96);g.screen.t.needsUpdate=true;
 if(play.machine==='capsule'&&$('mhelp').style.display==='block'&&!isTouch)$('mhelp').textContent=`${g.last||'CLICK: 2 Tokens'}  ·  MINIS ${have}/6  ·  CLICK 3x to crank · E / Q step back`};
CC.enter=()=>{CC.dirty=true;ccRefreshMinis();msg('CRUMB CAPSULE CRANK: three cranks, one capsule. Collect all six Crumb Dungeon minis for a +25 bonus.','#f6d36b')};


// ---------------------------------------------------------------- SPATULA HOCKEY (air hockey vs Cal the Repairman · Burnt Offerings Diner)
const SH_X=.5,SH_Z=.92,SH_GOAL=.17,SH_PR=.04,SH_MR=.056,SH_TY=.83,SH_WIN=5;
const SH=newMachine({id:'hockey',name:'SPATULA HOCKEY',cost:2,state:'idle',puck:{x:0,z:.3,vx:0,vz:0},me:{x:0,z:.7,vx:0,vz:0,tx:0,tz:.7},ai:{x:0,z:-.7,vx:0,vz:0,tx:0,tz:-.7},aiT:0,score:[0,0],time:0,smash:0,last:'',slowT:0,serveT:0,aiSp:1.1,
 help:'CLICK / SPACE: 2 Tokens · MOUSE or WASD move your spatula mallet · CLICK smash · first to 5 beats Cal · E / Q step back'});
{const g=placeMachine(SH,WING.diner,-1.7,-8.6,0);
 const vinyl=painted(0x0a8a9a,{rough:.35,clear:.9});
 const tb=rbox(1.14,.8,2.0,vinyl,0,.42,0,g,.05);tb.castShadow=tb.receiveShadow=true;
 [[-.42,-.85],[.42,-.85],[-.42,.85],[.42,.85]].forEach(([x,z])=>cyl(.04,.1,M.chrome,x,.05,z,g,12));
 const top=ctex(512,1024,(x,w,h)=>{x.fillStyle='#f2ecd6';x.fillRect(0,0,w,h);for(let j=0;j<16;j++)for(let i=0;i<8;i++)if((i+j)%2){x.fillStyle='rgba(10,138,154,.10)';x.fillRect(i*64,j*64,64,64)}
  x.fillStyle='rgba(20,17,10,.25)';for(let j=12;j<h;j+=24)for(let i=12;i<w;i+=24){x.beginPath();x.arc(i,j,2,0,TAU);x.fill()}
  x.strokeStyle='#ff37cf';x.lineWidth=8;x.beginPath();x.moveTo(0,h/2);x.lineTo(w,h/2);x.stroke();x.beginPath();x.arc(w/2,h/2,90,0,TAU);x.stroke();
  x.strokeStyle='#00b8cc';x.lineWidth=6;[0,h].forEach(y=>{x.beginPath();x.arc(w/2,y,110,0,TAU);x.stroke()});
  x.save();x.translate(w/2,h/2);x.fillStyle='#14110a';x.font='bold 40px Impact';x.textAlign='center';x.fillText('SPATULA',0,-8);x.fillText('HOCKEY',0,34);x.restore();
  x.globalAlpha=.6;x.fillStyle='#c8142a';x.font='bold 22px Impact';x.textAlign='center';x.fillText('CAL',w/2,60);x.fillStyle='#14110a';x.fillText('YOU',w/2,h-44);x.globalAlpha=1});
 const tp=new THREE.Mesh(new THREE.PlaneGeometry(SH_X*2,SH_Z*2),new THREE.MeshPhysicalMaterial({map:top,roughness:.15,clearcoat:1,clearcoatRoughness:.05}));tp.rotation.x=-Math.PI/2;tp.position.y=SH_TY-.001;tp.receiveShadow=true;g.add(tp);
 // rails (with goal gaps)
 [-1,1].forEach(s=>{box(.05,.07,SH_Z*2+.1,M.chrome,s*(SH_X+.025),SH_TY+.02,0,g);[-1,1].forEach(e=>{const l=SH_X-SH_GOAL;box(l,.07,.05,M.chrome,s*(SH_GOAL+l/2),SH_TY+.02,e*(SH_Z+.025),g)});
  const gl=box(SH_GOAL*2,.012,.03,neon(s<0?0x00edff:0xff37cf,2.6),0,SH_TY+.06,s*(SH_Z+.03),g)});
 SH.puckM=cyl(SH_PR,.014,new THREE.MeshStandardMaterial({color:0xff37cf,emissive:0xff37cf,emissiveIntensity:.8,roughness:.3}),0,SH_TY+.008,0,g,24);
 const mallet=(col)=>{const m=new THREE.Group();g.add(m);cyl(SH_MR,.03,painted(col,{rough:.3,clear:1}),0,SH_TY+.016,0,m,24);cyl(.022,.05,painted(col,{rough:.3,clear:1}),0,SH_TY+.055,0,m,14);const k=new THREE.Mesh(new THREE.SphereGeometry(.028,12,10),M.chrome);k.position.y=SH_TY+.085;m.add(k);return m};
 SH.meM=mallet(0xffd400);SH.aiM=mallet(0x00edff);
 // hanging scoreboard
 SH.screen=ledScreen(SH,256,96,.9,.34,g,0,2.15,-.2);rbox(.98,.42,.08,M.black,0,2.15,-.25,g,.03);[-.38,.38].forEach(x=>cyl(.005,.6,M.chrome,x,2.66,-.25,g,4));
 chaseFrame(g,.98,.42,{y:2.15,z:-.2,size:.01,cols:[0xff37cf,0x00edff,0xffd400]});
 const mq=signMesh(makeSign('SPATULA HOCKEY',{size:120,col:'#ff37cf',glow:'#00edff',sub:'BEAT CAL TO 5 · 2 TOKENS',subCol:'#FFD400'}),.98,.24);mq.position.set(0,2.5,-.2);g.add(mq);
 // Cal, the Repairman: a cardboard standee behind his end
 const cal=ctex(256,512,(x)=>{x.clearRect(0,0,256,512);x.fillStyle='#3a4a6a';x.fillRect(58,200,140,200);x.fillRect(70,400,46,100);x.fillRect(140,400,46,100);x.fillStyle='#1a2236';x.fillRect(58,200,140,24);x.fillStyle='#f2ecd6';x.fillRect(104,236,48,22);x.fillStyle='#c8142a';x.font='bold 16px monospace';x.textAlign='center';x.fillText('CAL',128,253);
  x.fillStyle='#3a4a6a';x.fillRect(20,210,40,120);x.fillRect(196,210,40,120);x.fillStyle='#6a5a40';x.fillRect(58,330,140,16);
  x.fillStyle='#6a6a70';x.beginPath();x.roundRect(48,40,160,150,14);x.fill();x.fillStyle='#062a20';x.fillRect(64,56,128,104);x.fillStyle='#3cff9a';x.fillRect(88,84,18,18);x.fillRect(150,84,18,18);x.fillRect(96,130,64,6);
  x.strokeStyle='#999';x.lineWidth=4;x.beginPath();x.moveTo(100,40);x.lineTo(70,4);x.moveTo(156,40);x.lineTo(186,4);x.stroke();
  x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(48,40,160,150)});
 SH.cal=new THREE.Mesh(new THREE.PlaneGeometry(.7,1.4),new THREE.MeshStandardMaterial({map:cal,transparent:true,alphaTest:.5,roughness:.9,emissive:0xffffff,emissiveMap:cal,emissiveIntensity:.12}));SH.cal.position.set(0,.95,-1.35);g.add(SH.cal);
 shadowy(g);blob(1.6,2.6,0,0,g);
 SH.screenPoint=()=>SH.L(0,SH_TY+.1,0);SH.worldPos=SH.L(0,1.2,0);
 SH.view={pos:SH.L(0,1.62,1.5),look:SH.L(0,SH_TY,-.2)};SH.target.p=SH.L(0,1.2,1.45);SH.target.r=2.4;footprint(SH,-.62,.62,-1.45,1.02)}
SH.serve=function(toMe){const p=SH.puck;p.x=rand(-.1,.1);p.z=toMe?.32:-.32;p.vx=0;p.vz=0;SH.serveT=.6;SH.slowT=0};
SH.action=function(){const g=SH;if(g.state==='idle'||g.state==='over'){if(!charge(2,'Spatula Hockey'))return;g.state='play';g.score=[0,0];g.time=75;g.me.tx=0;g.me.tz=.7;g.me.x=0;g.me.z=.7;g.ai.x=0;g.ai.z=-.7;g.serve(true);g.last='FACE-OFF!';SFX.bell();g.dirty=true;return}
 if(g.state==='play'&&g.smash<=0)g.smash=.16};
SH.aim=function(dx,dy=0){const m=SH.me;m.tx=clamp(m.tx+dx*.05,-SH_X+SH_MR,SH_X-SH_MR);m.tz=clamp(m.tz+dy*.05,.08,SH_Z-SH_MR)};
SH.key=function(){};
function shMove(m,dt,sp){const dx=m.tx-m.x,dz=m.tz-m.z,d=Math.hypot(dx,dz);const mv=Math.min(d,sp*dt);const ox=m.x,oz=m.z;if(d>1e-6){m.x+=dx/d*mv;m.z+=dz/d*mv}m.vx=(m.x-ox)/Math.max(dt,1e-4);m.vz=(m.z-oz)/Math.max(dt,1e-4)}
function shHit(p,m){const dx=p.x-m.x,dz=p.z-m.z,d=Math.hypot(dx,dz),R=SH_PR+SH_MR;if(d<R&&d>1e-6){const nx=dx/d,nz=dz/d;p.x=m.x+nx*R;p.z=m.z+nz*R;const rvx=p.vx-m.vx,rvz=p.vz-m.vz,vn=rvx*nx+rvz*nz;if(vn<0){p.vx-=1.85*vn*nx;p.vz-=1.85*vn*nz;const s=Math.hypot(p.vx,p.vz);if(s>3.6){p.vx*=3.6/s;p.vz*=3.6/s}if(!FASTSIM&&nearM(SH,5))SFX.puck(-vn/2)}return true}return false}
SH.update=function(dt){const g=SH;const now=performance.now()/1000;const p=g.puck;
 if(g.state==='play'){g.time-=dt;
  if(play.machine==='hockey'&&!play.tween){const K=play.keys,v=1.3*dt;if(K['a']||K['arrowleft'])g.me.tx-=v;if(K['d']||K['arrowright'])g.me.tx+=v;if(K['w']||K['arrowup'])g.me.tz-=v;if(K['s']||K['arrowdown'])g.me.tz+=v;g.me.tx=clamp(g.me.tx,-SH_X+SH_MR,SH_X-SH_MR);g.me.tz=clamp(g.me.tz,.08,SH_Z-SH_MR)}
  const sub=6,h=dt/sub;
  for(let k=0;k<sub;k++){
   // player mallet (+smash lunge)
   const me=g.me;const sm=g.smash>0;const save=me.tz;if(sm)me.tz=Math.max(.08,me.tz-.16);shMove(me,h,sm?5.5:2.8);me.tz=save;
   // AI
   const ai=g.ai;g.aiT-=h;if(g.aiT<=0){g.aiT=.05;
    if(p.z<.02&&(Math.hypot(p.vx,p.vz)<1.3||p.vz>0)){const gx=g.aimX??0,gz=SH_Z;let dx=gx-p.x,dz=gz-p.z;const l=Math.hypot(dx,dz);if(p.z<ai.z+.04&&p.z>-SH_Z+.12){ai.tx=p.x+(ai.x<p.x?-1:1)*.14;ai.tz=p.z-.1}else{ai.tx=p.x-dx/l*.03;ai.tz=p.z-dz/l*.03;ai.att=1}}
    else if(p.vz<-.05){const tt=clamp((p.z-(-.72))/(-p.vz),0,1.2);let px=p.x+p.vx*tt;for(let b=0;b<3;b++){if(px>SH_X-SH_PR)px=2*(SH_X-SH_PR)-px;if(px<-SH_X+SH_PR)px=-2*(SH_X-SH_PR)-px}ai.tx=px+rand(-.04,.04);ai.tz=-.72}
    else{ai.tx=p.x*.4;ai.tz=-.74;g.aimX=rand(-.12,.12)}
    ai.tx=clamp(ai.tx,-SH_X+SH_MR,SH_X-SH_MR);ai.tz=clamp(ai.tz,-SH_Z+SH_MR,-.06)}
   const rb=clamp(1+.12*(g.score[0]-g.score[1]),.8,1.6);shMove(ai,h,(ai.att?1.25:1)*g.aiSp*rb);ai.att=0;
   p.x+=p.vx*h;p.z+=p.vz*h;const fr=1-.22*h;p.vx*=fr;p.vz*=fr;
   if(p.x>SH_X-SH_PR){p.x=SH_X-SH_PR;p.vx=-Math.abs(p.vx)*.9;if(!FASTSIM&&nearM(g,5))SFX.rail()}if(p.x<-SH_X+SH_PR){p.x=-SH_X+SH_PR;p.vx=Math.abs(p.vx)*.9;if(!FASTSIM&&nearM(g,5))SFX.rail()}
   if(p.z>SH_Z-SH_PR){if(Math.abs(p.x)<SH_GOAL){g.goal(0);break}p.z=SH_Z-SH_PR;p.vz=-Math.abs(p.vz)*.9;if(!FASTSIM&&nearM(g,5))SFX.rail()}
   if(p.z<-SH_Z+SH_PR){if(Math.abs(p.x)<SH_GOAL){g.goal(1);break}p.z=-SH_Z+SH_PR;p.vz=Math.abs(p.vz)*.9;if(!FASTSIM&&nearM(g,5))SFX.rail()}
   if(shHit(p,me))g.lastTouch='me';if(shHit(p,ai))g.lastTouch='ai'}
  g.smash=Math.max(0,g.smash-dt);
  if(Math.hypot(p.vx,p.vz)<.12){g.slowT+=dt;if(g.slowT>2.5){p.vz=p.z>0?-.7:.7;p.vx=-Math.sign(p.x)*rand(.1,.3);g.slowT=0;if(!FASTSIM)SFX.puck(.4)}}else g.slowT=0;
  if(g.state==='play'&&(g.score[0]>=SH_WIN||g.score[1]>=SH_WIN||g.time<=0))g.finish();
  g.dirty=true}
 else if(!FASTSIM){// attract: Cal practices alone
  g.ai.tx=Math.sin(now*1.3)*.3;g.ai.tz=-.7;shMove(g.ai,dt,.8);p.x=Math.sin(now*.9)*.38;p.z=Math.sin(now*.6)*.5}
 if(!FASTSIM){g.puckM.position.set(p.x,SH_TY+.008,p.z);g.meM.position.set(g.me.x,0,g.me.z);g.aiM.position.set(g.ai.x,0,g.ai.z);g.cal.position.x=g.ai.x*.5;g.cal.rotation.z=Math.sin(now*3)*.03}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.1||g.ta>.5){g.ta=0;g.dirty=false;g.draw()}};
SH.goal=function(mine){const g=SH;g.score[mine?0:1]++;if(mine){g.last='GOAL! YOU SCORE';if(!FASTSIM){SFX.goal();burst(g.L(0,SH_TY+.1,-SH_Z),0xff37cf,40,1.2);flashAt(g.L(0,1.2,-SH_Z),0xff37cf,10)}}else{g.last='CAL SCORES. HE NODS.';if(!FASTSIM){SFX.goalAgainst();glitch(.25)}}g.serve(!mine);g.dirty=true};
SH.finish=function(){const g=SH;g.state='over';const [a,b]=g.score;let pay;if(a>b){pay=3+(b===0?1:0);g.last=`YOU WIN ${a}-${b}! +${pay}`}else if(a===b){pay=1;g.last=`DRAW ${a}-${b} · +1`}else{pay=a>=3?1:0;g.last=`CAL WINS ${b}-${a} · +${pay}`}
 if(!FASTSIM){if(a>b)SFX.fanfare();else SFX.lose()}stubs(pay,g,a>b?`SPATULA HOCKEY: you beat Cal ${a}-${b}! +${pay} Stubs`:`SPATULA HOCKEY: ${g.last}`,'#ff37cf',g.L(0,1.2,0));if(a>b&&b===0)bonusCard('diner',.35,g.L(0,1.2,0));else bonusCard('diner',.04,g.L(0,1.2,0));g.dirty=true};
SH.draw=function(){const g=SH,x=g.screen.t.userData.x;x.fillStyle='#05070d';x.fillRect(0,0,256,96);x.textAlign='center';
 if(g.state==='play'){x.font='bold 40px Impact';x.fillStyle='#ffd400';x.fillText(g.score[0],60,52);x.fillStyle='#00edff';x.fillText(g.score[1],196,52);x.font='bold 14px monospace';x.fillStyle='#fff';x.fillText('YOU',60,80);x.fillText('CAL',196,80);x.fillStyle='#ff37cf';x.font='bold 22px monospace';x.fillText(`${Math.max(0,Math.ceil(g.time))}`,128,44);x.font='bold 11px monospace';x.fillText(g.last,128,80)}
 else{x.font='bold 20px monospace';x.fillStyle='#ff37cf';x.fillText(g.state==='over'?g.last:'CLICK: 2 TOKENS',128,38);x.font='bold 12px monospace';x.fillStyle='#f2ecd6';x.fillText('WIN 3 · SHUTOUT 4 · FIRST TO 5',128,70)}
 scan(x,256,96);g.screen.t.needsUpdate=true};
SH.enter=()=>{SH.dirty=true;msg('SPATULA HOCKEY: steer your mallet, smash the puck into Cal\'s goal. First to 5. He repairs while you wait.','#ff37cf')};

// ---------------------------------------------------------------- BREADLORD'S BELL (high striker · The Toaster Pit)
const BB_Y0=.6,BB_Y1=3.42,BB_CLICKS=34,BB_LAB=[[0,'SOGGY'],[.2,'UNTOASTED'],[.4,'WARM'],[.6,'GOLDEN'],[.8,'CRISPY'],[1,'DEBT PAID']];
const BB=newMachine({id:'bell',name:"BREADLORD'S BELL",cost:2,state:'idle',clicks:0,power:0,t:0,n:0,mult:1,h:0,y:BB_Y0,vy:0,lastK:'',last:'',best:0,swing:0,
 help:"CLICK / SPACE: 2 Tokens · then MASH CLICK (or A/D) for 3 s to build power · CLICK again when the needle hits the middle · ring the bell · E / Q step back"});
{const g=placeMachine(BB,WING.pit,-3.9,-3.6,Math.PI/2);
 const wood=painted(0x3a1a0a,{rough:.4,clear:.6,metal:.3});
 const bk=rbox(.66,3.6,.14,wood,0,1.9,-.25,g,.03);bk.castShadow=bk.receiveShadow=true;
 const sc=ctex(128,1024,(x,w,h)=>{const gr=x.createLinearGradient(0,h,0,0);gr.addColorStop(0,'#f2ecd6');gr.addColorStop(.4,'#e3a24a');gr.addColorStop(.7,'#ff5a00');gr.addColorStop(.92,'#2a1408');gr.addColorStop(1,'#ffd400');x.fillStyle=gr;x.fillRect(0,0,w,h);
  for(let i=0;i<=20;i++){const y=h-i/20*h;x.fillStyle='rgba(0,0,0,.55)';x.fillRect(0,y-1,i%5?24:48,3);x.fillRect(w-(i%5?24:48),y-1,i%5?24:48,3)}
  BB_LAB.forEach(([f,t])=>{const y=h-f*(h-40)-14;x.save();x.translate(w/2,y);x.fillStyle=f>=.8?'#ffd400':'#14110a';x.shadowColor=f>=.8?'#000':'#fff';x.shadowBlur=6;x.font='bold 19px Impact';x.textAlign='center';x.fillText(t,0,0);x.restore()})});
 const sp=new THREE.Mesh(new THREE.PlaneGeometry(.5,BB_Y1-BB_Y0+.1),new THREE.MeshStandardMaterial({map:sc,roughness:.5,emissive:0xffffff,emissiveMap:sc,emissiveIntensity:.3}));sp.position.set(0,(BB_Y0+BB_Y1)/2,-.178);g.add(sp);
 cyl(.012,BB_Y1-BB_Y0+.1,M.chrome,0,(BB_Y0+BB_Y1)/2,-.15,g,8);
 BB.slider=new THREE.Group();g.add(BB.slider);rbox(.15,.08,.07,M.brass,0,0,0,BB.slider,.02);box(.16,.012,.072,neon(0xff5a00,3),0,0,0,BB.slider);BB.slider.position.set(0,BB_Y0,-.13);
 // bell + Breadlord crest
 const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push(new THREE.Vector2(.03+.13*Math.pow(t,1.6),.2-t*.2))}const bell=new THREE.Mesh(new THREE.LatheGeometry(pts,28),M.gold);bell.position.set(0,BB_Y1+.05,-.13);g.add(bell);BB.bellM=bell;
 const crest=ctex(128,128,(x)=>{x.clearRect(0,0,128,128);x.imageSmoothingEnabled=false;pix(x,TOASTLORD,12,8,8)},{nearest:true});const cp=new THREE.Mesh(new THREE.PlaneGeometry(.36,.36),new THREE.MeshStandardMaterial({map:crest,transparent:true,alphaTest:.5,emissive:0xffffff,emissiveMap:crest,emissiveIntensity:.4}));cp.position.set(0,BB_Y1+.48,-.17);g.add(cp);
 chaseFrame(g,.62,BB_Y1-BB_Y0+.2,{y:(BB_Y0+BB_Y1)/2,z:-.17,size:.014,cols:[0xff5a00,0xffd400,0xffffff]});
 const mq=signMesh(makeSign("BREADLORD'S BELL",{size:120,col:'#FFD400',glow:'#ff5a00',sub:'RING IT · PAY YOUR DEBT · 2 TOKENS',subCol:'#ffffff',bg:'#1a0e08'}),1.1,.3,1.5);mq.material.transparent=false;mq.position.set(0,4.18,-.16);g.add(mq);rbox(1.16,.36,.1,wood,0,4.18,-.23,g,.03);
 // base + strike pad
 const base=rbox(1.1,.18,.9,wood,0,.09,.12,g,.04);base.castShadow=base.receiveShadow=true;box(1.12,.02,.92,M.brass,0,.18,.12,g);
 BB.pad=new THREE.Group();BB.pad.position.set(0,.2,.2);g.add(BB.pad);rbox(.32,.05,.22,painted(0xff5a00,{rough:.3,clear:1}),0,.025,0,BB.pad,.02);const pl=signMesh(makeSign('HIT',{w:256,h:96,size:80,col:'#111',glow:'#ffd400'}),.2,.07,1);pl.rotation.x=-Math.PI/2;pl.position.y=.052;BB.pad.add(pl);
 // the toaster mallet (pivot near the player's hands)
 BB.mallet=new THREE.Group();BB.mallet.position.set(.08,.62,.88);g.add(BB.mallet);
 {const L=.7;const hd=cyl(.022,L,painted(0x8a5a1c,{rough:.6}),0,0,-L/2,BB.mallet,10);hd.rotation.x=Math.PI/2;const head=new THREE.Group();head.position.set(0,0,-L);BB.mallet.add(head);rbox(.3,.2,.2,M.chrome,0,0,0,head,.05);[-.05,.05].forEach(x=>box(.018,.01,.15,M.black,x,.1,0,head));box(.02,.06,.04,M.black,.16,.03,0,head)}
 BB.mallet.rotation.x=-.5;
 // score post
 const post=cyl(.025,1.1,M.chrome,.58,.55,.5,g,10);BB.screen=ledScreen(BB,256,96,.46,.17,g,.58,1.2,.53);rbox(.5,.21,.04,M.black,.58,1.2,.5,g,.02);
 shadowy(g);blob(1.4,1.3,0,.15,g);
 BB.screenPoint=()=>BB.L(0,BB.y,-.05);BB.worldPos=BB.L(0,1.4,0);
 BB.view={pos:BB.L(0,1.75,3.35),look:BB.L(0,1.95,0)};BB.target.p=BB.L(0,1.2,1.2);BB.target.r=2.6;footprint(BB,-.6,.82,-.35,.6)}
function bbLabel(h){let l='SOGGY';for(const [f,t] of BB_LAB)if(h>=f)l=t;return l}
function bbPay(h){return h>=1?6:h>=.8?3:h>=.6?2:h>=.4?1:0}
BB.action=function(){const g=BB;if(g.state==='idle'||g.state==='over'){if(!charge(2,"The Breadlord's Bell"))return;g.state='mash';g.t=0;g.clicks=0;g.power=0;g.y=BB_Y0;g.last='MASH!';SFX.thunk();g.dirty=true;return}
 if(g.state==='mash'){g.clicks++;g.power=Math.min(1,g.clicks/BB_CLICKS);if(!FASTSIM)SFX.mash();g.dirty=true}
 else if(g.state==='aim')g.strike()};
BB.key=function(k){const g=BB;if(g.state==='mash'&&(k==='a'||k==='d'||k==='arrowleft'||k==='arrowright')&&k!==g.lastK){g.lastK=k;g.action()}};
BB.strike=function(){const g=BB;g.mult=clamp(1.12-Math.abs(g.n-.5)*1.6,.45,1.12);g.h=g.power*g.mult;g.state='swing';g.t=0;g.dirty=true};
BB.update=function(dt){const g=BB;const now=performance.now()/1000;
 if(g.state==='mash'){g.t+=dt;if(g.t>=3){g.state='aim';g.t=0;g.last='NOW AIM!'}g.dirty=true}
 else if(g.state==='aim'){g.t+=dt;g.n=tri(g.t,.9);if(g.t>2.6)g.strike();g.dirty=true}
 else if(g.state==='swing'){g.t+=dt;if(g.t>=.18){g.state='fly';g.pk=BB_Y0+Math.min(g.h,1.02)*(BB_Y1-BB_Y0);g.vy=Math.sqrt(2*5.5*Math.max(.001,g.pk-BB_Y0));g.y=BB_Y0;g.rang=false;if(!FASTSIM){SFX.whomp();shake=Math.max(shake,.12+g.h*.25);burst(g.L(0,.3,.2),0xffd400,20,1)}}}
 else if(g.state==='fly'){g.y+=g.vy*dt;g.vy-=5.5*dt;
  if(g.h>=1&&g.y>=BB_Y1-.04&&!g.rang){g.rang=true;g.y=BB_Y1-.04;g.vy=-Math.abs(g.vy)*.3;if(!FASTSIM){SFX.bellDing();floorJackpot(g.L(0,BB_Y1,0),'#FFD400','THE BELL RANG');glitch(.4)}}
  if(g.vy<0&&!g.paid){g.paid=true;const pay=bbPay(g.h);g.best=Math.max(g.best,g.h);g.last=`${bbLabel(g.h)}! +${pay}`;stubs(pay,g,g.h>=1?`BREADLORD'S BELL: DING! Debt paid. +${pay} Stubs`:null,g.h>=1?'#FFD400':'#ff5a00',g.L(0,g.y,0));if(g.h>=1)bonusCard('pit',.25,g.L(0,g.y,0));else bonusCard('pit',.03,g.L(0,g.y,0));if(!FASTSIM&&g.h<.4)SFX.lose()}
  if(g.y<=BB_Y0){g.y=BB_Y0;g.state='over';g.paid=false;if(!FASTSIM)SFX.thunk();g.dirty=true}g.dirty=true}
 if(!FASTSIM){g.slider.position.y=g.state==='idle'||g.state==='over'&&g.y===BB_Y0?BB_Y0+(g.state==='idle'?Math.abs(Math.sin(now*.8))*.05:0):g.y;
  const rest=-.5,up=1.25;let target=rest;if(g.state==='mash')target=rest+g.power*(up-rest)+Math.sin(now*30)*.03*g.power;else if(g.state==='aim')target=up;else if(g.state==='swing')target=rest-.05;
  g.mallet.rotation.x=lerp(g.mallet.rotation.x,target,Math.min(1,dt*(g.state==='swing'?30:10)));g.pad.rotation.x=g.state==='swing'||g.state==='fly'&&g.vy>2?-.08:0;
  if(g.rang){g.ringT=1.2;g.rang=false}g.ringT=Math.max(0,(g.ringT||0)-dt);g.bellM.rotation.z=Math.sin(now*40)*.1*g.ringT}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.05||g.ta>.5){g.ta=0;g.dirty=false;g.draw()}};
BB.draw=function(){const g=BB,x=g.screen.t.userData.x;x.fillStyle='#1a0e08';x.fillRect(0,0,256,96);x.textAlign='center';
 if(g.state==='mash'){meterBar(x,20,40,216,22,g.power,{lo:'#ffd400',hi:'#ff5a00',label:`MASH! ${Math.max(0,3-g.t).toFixed(1)}s`});}
 else if(g.state==='aim'){x.fillStyle='#111';x.fillRect(20,40,216,22);x.fillStyle='rgba(60,255,154,.6)';x.fillRect(20+216*.42,40,216*.16,22);x.fillStyle='#fff';x.fillRect(20+216*g.n-2,36,4,30);x.font='bold 12px monospace';x.textAlign='left';x.fillText('CLICK IN THE GREEN',20,34);x.textAlign='center'}
 else{x.font='bold 22px monospace';x.fillStyle='#FFD400';x.fillText(g.state==='over'?g.last:g.state==='idle'?'CLICK: 2 TOKENS':'...',128,44)}
 x.font='bold 12px monospace';x.fillStyle='#f2ecd6';x.fillText('BELL 6 · CRISPY 3 · GOLDEN 2 · WARM 1',128,84);scan(x,256,96);g.screen.t.needsUpdate=true};
BB.enter=()=>{BB.dirty=true;msg("BREADLORD'S BELL: mash to build power, then click when the needle is in the green. Ring the bell to pay off the Breadlord.",'#ff5a00')};

// ---------------------------------------------------------------- new prizes (one per new machine)
[{id:'remote',wing:'signal',name:'Rerun Remote Control',cost:65,ic:'📼',desc:'Every button replays the same episode. Comforting.'},
 {id:'zapper',wing:'crypt',name:'Toast Zapper Toy Blaster',cost:115,ic:'🔫',desc:'Shoots a harmless crumb puff. Smoke detectors flinch.'},
 {id:'trophy',wing:'kart',name:'Errand Rush Trophy',cost:120,ic:'🏆',desc:'For finishing Monday. Engraved: "MOSTLY ON TIME".'},
 {id:'minishelf',wing:'crumb',name:'Capsule Mini Display Shelf',cost:95,ic:'🥚',desc:'Six cardboard cubbies for six cardboard troublemakers.'},
 {id:'puck',wing:'diner',name:'Signed Spatula Hockey Puck',cost:50,ic:'🥏',desc:'Signed "CAL". He repaired the signature twice.'},
 {id:'deskbell',wing:'pit',name:"Breadlord's Desk Bell",cost:75,ic:'🔔',desc:'Ring it and somebody, somewhere, owes you a crumb.'}].forEach(p=>{PRIZES.push(p);PRIZE[p.id]=p});
{const _pm0=prizeModel;prizeModel=function(id){const g=new THREE.Group();const add=(m,x=0,y=0,z=0)=>{m.position.set(x,y,z);g.add(m);return m};
 switch(id){
 case 'remote':{add(new THREE.Mesh(new RoundedBoxGeometry(.09,.04,.26,2,.015),M.black),0,.03,0);[0x00f0ff,0xff2bd6,0xffd400,0x3cff9a].forEach((c,i)=>add(new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,.01,10),neon(c,1.6)),(i%2-.5)*.04,.055,-.06+Math.floor(i/2)*.05));return g}
 case 'zapper':{add(new THREE.Mesh(new RoundedBoxGeometry(.14,.1,.2,2,.03),M.chrome),0,.12,0);const b=add(new THREE.Mesh(new THREE.CylinderGeometry(.02,.02,.16,10),M.brass),0,.13,-.16);b.rotation.x=Math.PI/2;add(new THREE.Mesh(new THREE.BoxGeometry(.04,.1,.05),M.black),0,.04,.06);return g}
 case 'trophy':{add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,.06,16),M.black),0,.03,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.015,.015,.12,8),M.gold),0,.12,0);const t=makeTruck(.2,{mat:M.gold});t.position.y=.18;g.add(t);return g}
 case 'minishelf':{add(new THREE.Mesh(new THREE.BoxGeometry(.3,.22,.08),new THREE.MeshStandardMaterial({color:0xb88a52,roughness:.95})),0,.11,0);CC_MINIS.slice(0,3).forEach((m,i)=>{const p=new THREE.Mesh(new THREE.PlaneGeometry(.08,.08),new THREE.MeshStandardMaterial({map:CC_TEX[m.id],transparent:true,alphaTest:.5}));add(p,-.09+i*.09,.16,.045)});return g}
 case 'puck':{add(new THREE.Mesh(new THREE.CylinderGeometry(.08,.08,.03,24),new THREE.MeshStandardMaterial({color:0xff37cf,emissive:0xff37cf,emissiveIntensity:.3,roughness:.3})),0,.03,0);return g}
 case 'deskbell':{add(new THREE.Mesh(new THREE.CylinderGeometry(.09,.1,.02,20),M.black),0,.01,0);add(new THREE.Mesh(new THREE.SphereGeometry(.08,20,12,0,TAU,0,Math.PI/2),M.gold),0,.02,0);add(new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.04,8),M.chrome),0,.11,0);return g}
 }return _pm0(id)}}
