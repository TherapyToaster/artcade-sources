
// ================= v0.6 COMPLEX PUSHERS (multi-tier Rapier rigs, one shared ProPusher base) =================
const PRO=[];const sfx=(k,...a)=>{if(!FASTSIM&&SFX[k])SFX[k](...a)};
// ---- extra prize items that ride the shelves
KINDS.push('trophy','figure');
const trophyGeo={cup:new THREE.CylinderGeometry(.34,.17,.46,20,1,true),base:new RoundedBoxGeometry(.62,.14,.62,2,.04),stem:new THREE.CylinderGeometry(.07,.09,.3,10),handle:new THREE.TorusGeometry(.13,.035,6,12,Math.PI)};
PROK.trophy={desc:()=>RAPIER.ColliderDesc.cuboid(.31,.48,.31),dens:.8,mesh(){const g=new THREE.Group();const b=new THREE.Mesh(trophyGeo.base,M.black);b.position.y=-.41;g.add(b);const s=new THREE.Mesh(trophyGeo.stem,M.gold);s.position.y=-.2;g.add(s);
 const c=new THREE.Mesh(trophyGeo.cup,M.gold);c.material.side=THREE.DoubleSide;c.position.y=.2;g.add(c);[-1,1].forEach(k=>{const h=new THREE.Mesh(trophyGeo.handle,M.gold);h.position.set(k*.36,.22,0);h.rotation.z=k*Math.PI/2;g.add(h)});
 const st=box(.22,.06,.02,neon(0xff3020,2),0,-.41,.32,g);g.traverse(o=>o.castShadow=true);return g}};
const FIGC=[0x7ad04a,0x9a5ad0,0xe3a24a];
PROK.figure={desc:()=>RAPIER.ColliderDesc.cuboid(.4,.44,.3),dens:.8,mesh(meta){const g=new THREE.Group();cyl(.42,.1,M.gold,0,-.39,0,g,20);
 const body=new THREE.Mesh(new THREE.SphereGeometry(.36,16,12),painted(FIGC[meta%3],{rough:.35,clear:1}));body.scale.set(1,1.05,.8);body.position.y=.02;g.add(body);
 [-1,1].forEach(k=>{const e=new THREE.Mesh(new THREE.SphereGeometry(.09,10,8),M.plasticW);e.position.set(k*.13,.12,.27);g.add(e);const p=new THREE.Mesh(new THREE.SphereGeometry(.045,8,6),M.black);p.position.set(k*.13,.12,.35);g.add(p);
  const ear=new THREE.Mesh(new THREE.ConeGeometry(.08,.2,6),body.material);ear.position.set(k*.2,.38,0);ear.rotation.z=-k*.4;g.add(ear)});
 box(.16,.03,.02,M.black,0,-.08,.3,g);g.traverse(o=>o.castShadow=true);return g}};

function rulesTex(title,lines,col,glow){return ctex(512,256,(x,W,H)=>{x.fillStyle='#07050c';x.fillRect(0,0,W,H);x.strokeStyle=col;x.lineWidth=6;x.strokeRect(6,6,W-12,H-12);x.textAlign='center';x.font='bold 34px Impact, "Arial Black", sans-serif';x.shadowBlur=12;x.shadowColor=glow;x.fillStyle=col;x.fillText(title,W/2,44);x.shadowBlur=0;
 x.textAlign='left';lines.forEach((l,i)=>{let f=21;x.font=`bold ${f}px monospace`;while(x.measureText('• '+l).width>W-36&&f>11){f--;x.font=`bold ${f}px monospace`}x.fillStyle=i%2?'#ffffff':'#ffe9a0';x.fillText('• '+l,18,84+i*(158/Math.max(lines.length-1,1)))})})}
const fitT=(x,t,px,cx,y,maxW,font='monospace',bold='bold ')=>{let f=px;x.font=`${bold}${f}px ${font}`;while(x.measureText(t).width>maxW&&f>9){f--;x.font=`${bold}${f}px ${font}`}x.fillText(t,cx,y)};

class ProPusher extends Pusher{
 constructor(c){super(Object.assign({dW:768,dH:288,maxB:175,seedLayers:2},c));this.ev=[];this.feverT=-1;PRO.push(this);
  this.help=`MOUSE / A-D aim · CLICK / SPACE drop (1 Token) · T nudge${this.keyHelp?' · '+this.keyHelp:''} · E / Q step back`;
  const r=signMesh(rulesTex('HOW TO WIN · '+this.name,this.rules,this.w.col,this.w.glow),4.4,2.2,1.4);r.material.transparent=false;r.material.depthWrite=true;r.position.set(0,-6.1,4.57);this.group.add(r)}
 fever(){return this.t<this.feverT}
 startFever(sec,label){this.feverT=this.t+sec;this.dispDirty=true;this.lastPay=label;this.payFlash=1.5;sfx('fanfare');if(!FASTSIM){floorJackpot(this.frontPoint(0),'#'+new THREE.Color(this.accent).getHexString(),label);msg(`${this.name}: ${label}! ${sec}s`,this.w.col)}}
 later(dt,fn){this.ev.push({t:this.t+dt,fn})}
 shower(n,x0,x1,y,z,{gap=.12,meta=0}={}){for(let i=0;i<n;i++)this.later(i*gap,()=>{const b=this.addBody('coin',rand(x0,x1),y,z+rand(-.15,.15),this.dropQ?this.dropQ():null,meta);if(b)b.b.setLinvel({x:0,y:-2,z:0},true);sfx('drop')})}
 dropCard(x=0){if(this.coins.some(c=>c.kind==='card'))return false;const cc=this.addBody('card',clamp(x,-3.5,3.5),7.0,-3.2,null,0);if(cc){cc.b.setLinvel({x:0,y:-1,z:0},true);if(!FASTSIM)msg(`A ${this.w.name} card fluttered onto the shelf!`,this.w.col)}return!!cc}
 pay(amt,label,x=0,col='#FFD400'){super.pay(amt,label,x,col);if(FASTSIM||amt<=0)return;
  if(typeof DRESS!=='undefined'){const i=DRESS.idx[this.id];if(i!==undefined)DRESS.flash[i]=Math.min(1.4,DRESS.flash[i]+.25+amt*.06)}
  if(typeof GFX!=='undefined'){const S3=GFX.streak,now=performance.now()/1000;if(S3.id===this.id&&now-S3.t<12)S3.n++;else{S3.id=this.id;S3.n=1}S3.t=now;if(S3.n===12||S3.n%30===0)msg(`🔥 HOT STREAK ×${S3.n} on ${this.name}!`,'#ff9a00');screenFlash(col,Math.min(.03+amt*.01,.2))}
  if(amt>=8&&typeof bigWin==='function')bigWin(amt>=15?'JACKPOT!':'BIG WIN!',`${this.name} · +${amt} STUBS`)}
 coinPay(c){const p=(this.edgePay||2)+(this.fever()?(this.feverAdd||1):0);return[p,this.fever()?`+${p} · ${this.feverName||'FEVER'}`:`+${p} STUBS`,this.fever()?'#ff2bd6':undefined]}
 post(dt,near){if(this.ev.length){const due=this.ev.filter(e=>e.t<=this.t);if(due.length){this.ev=this.ev.filter(e=>e.t>this.t);due.forEach(e=>e.fn())}}
  if(this.proTick&&this.settling<=0)this.proTick(dt);
  for(const c of this.coins){const t=c.b.translation();c.ly=c.cy??t.y;c.cy=t.y;c.lx=t.x}
  super.post(dt,near)}
 update(dt){super.update(dt);if(this.animOn&&this.animOn())this.dispDirty=true;if(this.fever()&&Math.floor(this.t*4)!==this._fs){this._fs=Math.floor(this.t*4);this.dispDirty=true}}
 key(k){super.key(k);if(this.xkey)this.xkey(k)}
 drawDisplay(){const x=this.display.userData.x,W=768,H=288;x.fillStyle='#07040a';x.fillRect(0,0,W,H);x.textAlign='center';x.textBaseline='middle';
  x.font='60px Impact, "Arial Black", sans-serif';x.shadowBlur=18;x.shadowColor=this.w.glow;x.fillStyle=this.w.col;fitT(x,this.name,60,W/2,40,W-30,'Impact, "Arial Black", sans-serif','');x.shadowBlur=0;
  const LW=470,cx=LW/2+10;x.fillStyle=this.payFlash>0?'#ffffff':'#00f0ff';fitT(x,this.lastPay||'1 TOKEN = 1 DROP',30,cx,104,LW);
  x.fillStyle='#FFD400';fitT(x,this.rule1,19,cx,150,LW);x.fillStyle='#ff2bd6';fitT(x,this.rule2?this.rule2():`ON SHELF ${this.coins.length}/${this.maxB}`,18,cx,190,LW);
  if(this.fever()){const k=Math.ceil(this.feverT-this.t);x.fillStyle=Math.floor(this.t*4)%2?'#ffffff':'#ff2bd6';fitT(x,`★ ${this.feverName||'FEVER'} ${k}s ★`,30,cx,240,LW)}else{x.fillStyle='#8a80a0';fitT(x,this.rule3?this.rule3():'',17,cx,240,LW)}
  x.save();x.strokeStyle=this.w.col;x.lineWidth=3;x.strokeRect(492,72,262,204);x.beginPath();x.rect(494,74,258,200);x.clip();if(this.widget)this.widget(x,494,74,258,200);x.restore();
  for(let y=0;y<H;y+=3){x.fillStyle='rgba(0,0,0,.28)';x.fillRect(0,y,W,1)}this.display.needsUpdate=true}
}
const _pq=new THREE.Quaternion(),_pyA=new THREE.Vector3(0,1,0);
function symDraw(x,s,cx,cy,r){x.save();x.translate(cx,cy);
 if(s==='TOAST'){x.fillStyle='#8a4a1a';x.beginPath();x.roundRect(-r*.8,-r*.75,r*1.6,r*1.5,r*.4);x.fill();x.fillStyle='#f2c46a';x.beginPath();x.roundRect(-r*.62,-r*.56,r*1.24,r*1.14,r*.3);x.fill();x.fillStyle='#111';x.fillRect(-r*.3,-r*.15,r*.14,r*.14);x.fillRect(r*.16,-r*.15,r*.14,r*.14)}
 else if(s==='SKULL'){x.imageSmoothingEnabled=false;pix(x,SKULL,-r*.8,-r*.8,r*1.6/12)}
 else if(s==='TV'){x.fillStyle='#3a3a44';x.fillRect(-r*.8,-r*.55,r*1.6,r*1.2);x.fillStyle='#00f0ff';x.fillRect(-r*.62,-r*.4,r*1.24,r*.9);x.strokeStyle='#ddd';x.lineWidth=3;x.beginPath();x.moveTo(-r*.3,-r*.55);x.lineTo(-r*.55,-r*.95);x.moveTo(r*.3,-r*.55);x.lineTo(r*.55,-r*.95);x.stroke();for(let i=0;i<5;i++){x.fillStyle='rgba(255,255,255,.5)';x.fillRect(-r*.62,-r*.4+i*r*.2,r*1.24,2)}}
 else if(s==='BOLT'){x.fillStyle='#FFD400';x.beginPath();x.moveTo(r*.2,-r*.9);x.lineTo(-r*.5,r*.1);x.lineTo(-r*.05,r*.1);x.lineTo(-r*.25,r*.9);x.lineTo(r*.5,-r*.15);x.lineTo(r*.05,-r*.15);x.closePath();x.fill()}
 x.restore()}

// =============== A · CHANNEL CASCADE (No Signal Hall) — 3 tiers with alternating pushers + moving TUNER CUP -> slot reels ===============
const CC_SYM=['TOAST','SKULL','TV','BOLT'];
const ccBack=ctex(512,512,(x,W,H)=>{x.fillStyle='#020509';x.fillRect(0,0,W,H);const id=x.getImageData(0,0,W,H);for(let i=0;i<id.data.length;i+=8){const v=Math.random()*60;id.data[i]=v;id.data[i+1]=v;id.data[i+2]=v+20}x.putImageData(id,0,0);
 const bars=['#c0c0c0','#c0c000','#00c0c0','#00c000','#c000c0','#c00000','#0000c0'];bars.forEach((c,i)=>{x.fillStyle=c;x.globalAlpha=.55;x.fillRect(i*W/7,60,W/7,250)});x.globalAlpha=1;
 x.textAlign='center';x.font='bold 70px Impact';x.fillStyle='#00f0ff';x.shadowBlur=20;x.shadowColor='#ff0040';x.fillText('CH 3 ▸ 2 ▸ 1',W/2,380);x.font='bold 36px monospace';x.fillStyle='#FFD400';x.fillText('TIER BY TIER',W/2,450);x.shadowBlur=0});
const CAS=new ProPusher({id:'chcascade',wing:'signal',name:'CHANNEL CASCADE',pos:new THREE.Vector3(-3.75,1.0,-12.5),ry:Math.PI/2,unit:'chip',
 tagline:'3-TIER STATIC CASCADE · CATCH THE TUNER CUP · SPIN THE REELS',accent:0x00f0ff,coinMats:coinMats('chrome',{rough:.16}),pitch:1.3,
 fieldTex:fieldTexOf('#05080c','#0b2a34','#123844'),backTex:ccBack,gutterLine:'LOST BETWEEN CHANNELS',bodyMat:painted(0x0a0c10,{rough:.25,clear:1,metal:.5}),sideTex:imgTex(ART.skz[4],{w:256,h:256}),
 pc:-3.5,pa:1.9,pt:3.4, noScraper:true,noScraperPhys:true,dropZ:-5.8,dropY:6.7,edgePay:1,feverName:'STATIC FEVER',feverAdd:1,
 rules:['3 TIERS · TOP & MIDDLE PUSH OFF-BEAT','FRONT EDGE = 1 STUB · SIDES = GUTTER','DROP INTO THE MOVING TUNER CUP = SPIN','3 TOAST = CHIP SHOWER · 3 SKULL = FEVER','3 TV = CARD · 3 BOLT = +10 · PAIR = +3'],
 rule1:'EDGE 1 · TUNER CUP SPINS THE REELS',rule2(){return `ON SHELF ${this.coins.length}/${this.maxB} · SPINS ${this.spins||0}${this.reelQ?' · QUEUED '+this.reelQ:''}`},rule3(){return '3 TOAST SHOWER · 3 SKULL FEVER · 3 TV CARD'},
 extraPhysics(w,fixed,col){col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,.49,2.8).setTranslation(0,2.11,-7.2),.22);
  col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,2.25,.2).setTranslation(0,5.77,-7.2),.12);
  const ub=w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(0,3.01,-7.9).setCanSleep(false));w.createCollider(RAPIER.ColliderDesc.cuboid(FIELD_HALF-.04,.39,2).setFriction(.5).setRestitution(0),ub);this.up=ub},
 upz(t){return -7.9+1.1*Math.sin(t*TAU/3.4+Math.PI)},cupX(t){return 3.7*Math.sin(t*TAU/5.6)},
 kin(t){this.up.setNextKinematicTranslation({x:0,y:3.01,z:this.upz(t)})},
 seedSpecial(){for(let x=-4.2;x<=4.21;x+=1.05){this.addBody('coin',x+rand(-.06,.06),2.8+rand(0,.05),-5.0,null,randi(0,3));this.addBody('coin',x+rand(-.06,.06),3.6,-6.4,null,randi(0,3))}},
 proTick(){const cx=this.cupX(this.t);const hit=[];for(const c of this.coins){if(c.kind!=='coin')continue;const t=c.b.translation();if((c.cy??9)>=5.0&&t.y<5.0&&Math.abs(t.z+5.8)<.75&&Math.abs(t.x-cx)<.62)hit.push(c)}
  for(const c of hit){this.removeBody(c);this.cupFlash=1;sfx('ding',3);this.startReels()}
  const R=this.reel;if(R&&R.on){for(let i=0;i<3;i++)if(!R.stop[i]&&this.t>=R.t0+1.0+i*.45){R.stop[i]=1;sfx('stop')}if(this.t>=R.t0+2.1){R.on=false;this.resolveReels(R)}}
  else if(this.reelQ>0){this.reelQ--;this.startReels()}},
 startReels(){if(this.reel&&this.reel.on){this.reelQ=Math.min((this.reelQ||0)+1,3);return}this.spins=(this.spins||0)+1;const r=Math.random();let res,k;
  if(r<.07)k='TOAST';else if(r<.15)k='SKULL';else if(r<.23)k='TV';else if(r<.28)k='BOLT';
  if(k)res=[k,k,k];else if(r<.62){const a=pick(CC_SYM),b=pick(CC_SYM.filter(s=>s!==a));res=[a,a,b];res.sort(()=>Math.random()-.5)}else{res=CC_SYM.slice().sort(()=>Math.random()-.5).slice(0,3)}
  this.reel={on:true,t0:this.t,res,stop:[0,0,0]};this.lastPay='TUNER CUP! REELS SPINNING...';this.payFlash=1;sfx('static',.2);sfx('reel')},
 resolveReels(R){const [a,b,c]=R.res;this.dispDirty=true;
  if(a===b&&b===c){if(a==='TOAST'){this.pay(4,'3 TOAST! CHIP SHOWER +4',0,'#FFD400');this.shower(8,-4,4,6.8,-5.6);sfx('fanfare');if(!FASTSIM)floorJackpot(this.frontPoint(0),'#FFD400','CHIP SHOWER')}
   else if(a==='SKULL'){this.startFever(12,'STATIC FEVER');glitch(.8)}
   else if(a==='TV'){if(!this.dropCard(rand(-2,2)))this.pay(8,'3 TV! +8',0,'#00f0ff');else this.pay(3,'3 TV! CARD ON THE SHELF +3',0,'#00f0ff')}
   else this.pay(10,'3 BOLTS! +10',0,'#FFD400')}
  else if(a===b||b===c||a===c)this.pay(3,'PAIR ON THE DIAL +3',0,'#00f0ff');else{this.lastPay='NO SIGNAL · TRY AGAIN';this.payFlash=.6;sfx('lose')}},
 animOn(){return (this.reel&&this.reel.on)||this.cupFlash>0},
 widget(x,X,Y,W,H){const R=this.reel;x.fillStyle='#0b0f18';x.fillRect(X,Y,W,H);x.textAlign='center';x.font='bold 18px monospace';x.fillStyle='#00f0ff';x.fillText('TUNE-IN REELS',X+W/2,Y+18);
  for(let i=0;i<3;i++){const rx=X+12+i*80,ry=Y+36;x.fillStyle='#e8e4d8';x.fillRect(rx,ry,74,120);x.strokeStyle='#ff2bd6';x.lineWidth=2;x.strokeRect(rx,ry,74,120);
   const spin=R&&R.on&&!R.stop[i];const s=spin?CC_SYM[Math.floor(this.t*14+i*1.7)%4]:(R?R.res[i]:CC_SYM[i]);if(spin){x.globalAlpha=.6;symDraw(x,CC_SYM[(Math.floor(this.t*14+i*1.7)+1)%4],rx+37,ry+22,20);x.globalAlpha=1}symDraw(x,s,rx+37,ry+64,28)}
  x.fillStyle='#FFD400';x.font='bold 15px monospace';x.fillText(R&&R.on?'TUNING...':'CATCH THE CUP',X+W/2,Y+H-14)},
 decorate(g){const acc=neon(0x00f0ff,2.6);
  const deck=rbox(10,.98,5.6,M.black,0,2.11,-7.2,g,.08);deck.castShadow=deck.receiveShadow=true;const dt=new THREE.Mesh(new THREE.PlaneGeometry(10,4.4),new THREE.MeshStandardMaterial({map:this.fieldTex,roughness:.35,metalness:.4}));dt.rotation.x=-Math.PI/2;dt.position.set(0,2.61,-6.6);g.add(dt);
  box(10.1,.12,.12,acc,0,2.62,-4.42,g);const hz=new THREE.Mesh(new THREE.PlaneGeometry(10,.9),new THREE.MeshStandardMaterial({color:0x111111,emissive:0x00f0ff,emissiveIntensity:.25}));hz.position.set(0,2.11,-4.39);g.add(hz);
  const t2=signMesh(makeSign('TIER 2',{w:256,h:64,size:44,col:'#00f0ff',glow:'#ff0040'}),1.6,.4);t2.position.set(-4,2.1,-4.37);g.add(t2);
  this.upMesh=new THREE.Group();g.add(this.upMesh);const ub=rbox(9.92,.78,4,M.brushed,0,0,0,this.upMesh,.1);ub.castShadow=ub.receiveShadow=true;
  const hz3=ctex(256,64,(x,w,h)=>{for(let i=-2;i<24;i++){x.fillStyle=i%2?'#00f0ff':'#111';x.beginPath();x.moveTo(i*24,h);x.lineTo(i*24+24,h);x.lineTo(i*24+56,0);x.lineTo(i*24+32,0);x.fill()}},{rep:[4,1]});
  const uf=new THREE.Mesh(new THREE.PlaneGeometry(9.7,.66),new THREE.MeshStandardMaterial({map:hz3,emissive:0x003a44,roughness:.4}));uf.position.z=2.01;this.upMesh.add(uf);
  const sc=rbox(10,4.5,.4,M.black,0,5.77,-7.2,g,.08);sc.castShadow=true;const ap=new THREE.Mesh(new THREE.PlaneGeometry(9.4,4.2),new THREE.MeshStandardMaterial({map:ccBack,emissive:0xffffff,emissiveMap:ccBack,emissiveIntensity:.75,roughness:.3}));ap.position.set(0,5.8,-6.99);g.add(ap);
  const t3=signMesh(makeSign('TIER 3',{w:256,h:64,size:44,col:'#00f0ff',glow:'#ff0040'}),1.6,.4);t3.position.set(-4,3.9,-6.97);g.add(t3);
  box(9.6,.12,.2,M.darkChrome,0,5.45,-5.8,g);this.cup=new THREE.Group();g.add(this.cup);
  const ring=new THREE.Mesh(new THREE.TorusGeometry(.62,.08,8,24),neon(0xffd400,2.8));ring.rotation.x=Math.PI/2;this.cup.add(ring);
  const glow=new THREE.Mesh(new THREE.CircleGeometry(.6,24),new THREE.MeshBasicMaterial({color:0x00f0ff,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;this.cup.add(glow);this.cupGlow=glow;
  const hang=box(.08,.45,.08,M.chrome,0,.25,0,this.cup);const lab=signMesh(makeSign('TUNER CUP',{w:256,h:64,size:40,col:'#FFD400',glow:'#00f0ff'}),1.4,.35);lab.position.set(0,.75,0);this.cup.add(lab);this.cup.position.set(0,5.0,-5.8)},
 syncX(){this.upMesh.position.set(0,3.01,this.upz(this.t));this.cup.position.x=this.cupX(this.t);if(this.cupFlash>0){this.cupFlash=Math.max(0,this.cupFlash-.03);this.cupGlow.material.opacity=.35+this.cupFlash*.6}}});

// =============== B · PIT LANE CAROUSEL (Monday Motors Garage) — tilted turntable tier with fins + rotating PIT POCKET, side gates open for the jackpot ===============
const PLC_TILT=.244,PLC_DC=new THREE.Vector3(0,2.61,-7.2),PLC_R=2.6,PLC_W=.9,PLC_PR=1.6;
const _plT=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1,0,0),PLC_TILT),_plS=new THREE.Quaternion(),_plQ=new THREE.Quaternion(),_plV=new THREE.Vector3();
const PLC_C=new THREE.Vector3(0,.24,-.4).applyQuaternion(_plT).add(PLC_DC);// disc centre
const checkerTex=ctex(256,256,(x,W,H)=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)%2?'#111':'#f2ecd6';x.fillRect(i*32,j*32,32,32)}x.fillStyle='rgba(255,212,0,.25)';x.beginPath();x.arc(128,128,124,0,TAU);x.arc(128,128,110,0,TAU,true);x.fill()});
const PLC=new ProPusher({id:'pitcarousel',wing:'kart',name:'PIT LANE CAROUSEL',pos:new THREE.Vector3(3.75,1.0,-9.75),ry:-Math.PI/2,
 tagline:'TILTED TURNTABLE TIER · HIT THE PIT POCKET 3× · GATES OPEN FOR THE CHECKERED FLAG',accent:0xff8a00,coinMats:coinMats('steel',{rough:.3}),
 fieldTex:ctex(256,256,(x)=>{x.fillStyle='#2a2a2c';x.fillRect(0,0,256,256);x.fillStyle='#ffd400';for(let y=0;y<256;y+=48)x.fillRect(124,y,8,26);x.fillStyle='#f2ecd6';x.fillRect(10,0,6,256);x.fillRect(240,0,6,256)}),backTex:posterTex('assets/poster/kart.jpg'),gutterLine:'SPUN INTO THE GRAVEL',bodyMat:painted(0xff8a00,{rough:.35,clear:1}),sideTex:graffitiTex(1),
 noScraper:true,noScraperPhys:true,dropZ:-7.0,dropY:6.6,edgePay:1,
 spec:{kind:'trophy',chance:.05,every:22,max:1,onDrop(){if(!FASTSIM)msg('A TROPHY dropped on the turntable! Push it off the front for +15.','#FFD400')}},
 rules:['COINS LAND ON THE TILTED TURNTABLE','THEY SWIRL & SLIDE DOWN TO THE PUSHER','FRONT EDGE = 1 STUB · SIDES ARE GATED','DROP INTO THE PIT POCKET = 1 FLAG','3 FLAGS: GATES OPEN · SIDE LANES PAY 3'],
 rule1:'EDGE 1 · PIT POCKET LIGHTS A FLAG · TROPHY +15',rule2(){return `FLAGS ${'■'.repeat(this.flags||0)}${'□'.repeat(3-(this.flags||0))} · ON SHELF ${this.coins.length}/${this.maxB}`},
 rule3(){return this.t<(this.gateT||0)?`PIT GATES OPEN ${Math.ceil(this.gateT-this.t)}s · SIDES PAY 3`:'3 FLAGS = CHECKERED FLAG JACKPOT'},
 ang(t){return t*PLC_W},
 discQ(t){_plS.setFromAxisAngle(_pyA,this.ang(t));return _plQ.copy(_plT).multiply(_plS)},
 extraPhysics(w,fixed,col){col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,.3,2.9).setTranslation(PLC_DC.x,PLC_DC.y,PLC_DC.z).setRotation({x:_plT.x,y:_plT.y,z:_plT.z,w:_plT.w}),.12);
  const tb=w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(PLC_C.x,PLC_C.y,PLC_C.z).setCanSleep(false));
  w.createCollider(RAPIER.ColliderDesc.cylinder(.1,PLC_R).setFriction(.2).setRestitution(.02),tb);w.createCollider(RAPIER.ColliderDesc.ball(.55).setTranslation(0,-.1,0).setFriction(.1),tb);
  for(let k=0;k<3;k++){const a=k*TAU/3,th=-(a+Math.PI/2)+.9;w.createCollider(RAPIER.ColliderDesc.cuboid(.85,.2,.07).setTranslation(1.45*Math.cos(a),.28,1.45*Math.sin(a)).setRotation({x:0,y:Math.sin(th/2),z:0,w:Math.cos(th/2)}).setFriction(.2),tb)}
  this.tb=tb;this.gates=[-1,1].map(s=>{const b=w.createRigidBody(RAPIER.RigidBodyDesc.kinematicPositionBased().setTranslation(s*5.25,.6,3.6).setCanSleep(false));w.createCollider(RAPIER.ColliderDesc.cuboid(.25,.6,.62).setFriction(.2),b);return b})},
 kin(t){const q=this.discQ(t);this.tb.setNextKinematicRotation({x:q.x,y:q.y,z:q.z,w:q.w});const open=t<(this.gateT||0);this.gy=clamp((this.gy??.6)+(open?-.02:.02),-1.4,.6);this.gates.forEach((b,i)=>b.setNextKinematicTranslation({x:(i?1:-1)*5.25,y:this.gy,z:3.6}))},
 pocketP(t){const a=Math.PI/3;return _plV.set(PLC_PR*Math.cos(a),.1,PLC_PR*Math.sin(a)).applyQuaternion(this.discQ(t)).add(PLC_C)},
 proTick(){const P=this.pocketP(this.t);const hit=[];const kick=Math.floor(this.t/2.2)!==this._kk;if(kick){this._kk=Math.floor(this.t/2.2);this.kickFlash=1}
  for(const c of this.coins){const t=c.b.translation();if(kick&&t.y>2.0&&t.z<-4.3&&t.z>-10.2)c.b.applyImpulse({x:rand(-.03,.03),y:.06,z:.07},true);if(c.kind!=='coin')continue;
   if(Math.hypot(t.x-P.x,t.y-P.y,t.z-P.z)<.42)hit.push(c)}
  for(const c of hit){this.removeBody(c);this.flags=(this.flags||0)+1;this.pocketFlash=1;this.dispDirty=true;sfx('ding',this.flags);
   if(this.flags>=3){this.flags=0;this.gateT=this.t+15;this.pay(5,'CHECKERED FLAG! GATES OPEN +5',0,'#FFD400');this.shower(6,-2.5,2.5,6.4,-7.0);sfx('vroom');if(!FASTSIM){floorJackpot(this.frontPoint(0),'#FFD400','CHECKERED FLAG');msg('CHECKERED FLAG! The pit gates are open: side lanes pay 3 for 15 seconds.','#FFD400')}}
   else{this.lastPay=`PIT STOP! FLAG ${this.flags}/3`;this.payFlash=1}}},
 gutter(c){if(this.t<(this.gateT||0)&&(c.kind==='coin')){this.pay(3,'PIT LANE +3',Math.sign(c.lx||1)*4.6,'#ff8a00');return}Pusher.prototype.gutter.call(this,c)},
 special(c,x){this.pay(15,'TROPHY OFF THE EDGE! +15',x,'#FFD400');sfx('golden');sfx('vroom');if(!FASTSIM)msg('The trophy crossed the line! +15 Stubs.','#FFD400')},
 animOn(){return this.pocketFlash>0},
 widget(x,X,Y,W,H){x.fillStyle='#111';x.fillRect(X,Y,W,H);for(let i=0;i<10;i++)for(let j=0;j<2;j++){x.fillStyle=(i+j)%2?'#f2ecd6':'#111';x.fillRect(X+i*W/10,Y+j*14,W/10,14)}
  x.textAlign='center';x.font='bold 18px monospace';x.fillStyle='#FFD400';x.fillText('PIT FLAGS',X+W/2,Y+44);
  for(let i=0;i<3;i++){const on=i<(this.flags||0),cx=X+46+i*83,cy=Y+104;x.fillStyle=on?'#FFD400':'#2a2a2c';x.beginPath();x.arc(cx,cy,30,0,TAU);x.fill();if(on){x.shadowBlur=16;x.shadowColor='#ff8a00';x.fill();x.shadowBlur=0}x.fillStyle=on?'#111':'#555';x.font='bold 26px Impact';x.fillText(String(i+1),cx,cy+2)}
  const open=this.t<(this.gateT||0);x.fillStyle=open?(Math.floor(this.t*4)%2?'#ff8a00':'#FFD400'):'#8a80a0';x.font='bold 20px monospace';x.fillText(open?`GATES OPEN ${Math.ceil(this.gateT-this.t)}s`:'GATES CLOSED',X+W/2,Y+166)},
 decorate(g){const tilt=new THREE.Group();tilt.position.copy(PLC_DC);tilt.quaternion.copy(_plT);g.add(tilt);
  const deck=rbox(10,.6,5.8,M.black,0,0,0,tilt,.06);deck.castShadow=deck.receiveShadow=true;const dt=new THREE.Mesh(new THREE.PlaneGeometry(10,5.8),new THREE.MeshStandardMaterial({map:this.fieldTex,roughness:.35,metalness:.3}));dt.rotation.x=-Math.PI/2;dt.position.y=.305;tilt.add(dt);
  box(10.1,.12,.12,neon(0xff8a00,2.4),0,.3,2.9,tilt);
  this.disc=new THREE.Group();this.disc.position.set(0,.24,-.4);tilt.add(this.disc);
  const top=new THREE.MeshStandardMaterial({map:checkerTex,roughness:.35,metalness:.2});const side=painted(0xff8a00,{rough:.3,clear:1});
  const d=new THREE.Mesh(new THREE.CylinderGeometry(PLC_R,PLC_R,.2,40),[side,top,side]);d.castShadow=d.receiveShadow=true;this.disc.add(d);
  const hub=new THREE.Mesh(new THREE.SphereGeometry(.55,20,10,0,TAU,0,Math.PI/2),M.chrome);hub.position.y=0;this.disc.add(hub);
  for(let k=0;k<3;k++){const a=k*TAU/3,th=-(a+Math.PI/2)+.9;const f=rbox(1.7,.4,.14,k%2?M.plasticW:painted(0xc8102e,{rough:.3,clear:1}),1.45*Math.cos(a),.28,1.45*Math.sin(a),this.disc,.05);f.rotation.y=th;f.castShadow=true}
  const pa=Math.PI/3;const pk=new THREE.Group();pk.position.set(PLC_PR*Math.cos(pa),.105,PLC_PR*Math.sin(pa));this.disc.add(pk);const hole=new THREE.Mesh(new THREE.CircleGeometry(.42,24),new THREE.MeshBasicMaterial({color:0x000000}));hole.rotation.x=-Math.PI/2;hole.position.y=.003;pk.add(hole);
  const pr=new THREE.Mesh(new THREE.TorusGeometry(.44,.05,6,24),neon(0xffd400,2.2));pr.rotation.x=Math.PI/2;pk.add(pr);this.pocketRing=pr;
  const rl=new THREE.Mesh(new THREE.TorusGeometry(PLC_R+.02,.05,6,48),neon(0xff8a00,1.8));rl.rotation.x=Math.PI/2;rl.position.y=.1;this.disc.add(rl);
  const ap=new THREE.Mesh(new THREE.PlaneGeometry(9.4,4.3),new THREE.MeshStandardMaterial({map:this.backTex,emissive:0xffffff,emissiveMap:this.backTex,emissiveIntensity:.6,roughness:.3}));ap.position.set(0,5.4,-9.98);g.add(ap);
  const gm=ctex(64,64,(x)=>{for(let i=0;i<4;i++){x.fillStyle=i%2?'#f2ecd6':'#c8102e';x.fillRect(0,i*16,64,16)}});this.gateM=[];
  [-1,1].forEach(s=>{const m=rbox(.5,1.2,1.24,new THREE.MeshStandardMaterial({map:gm,roughness:.4}),s*5.25,.6,3.6,g,.05);this.gateM.push(m)});
  this.flagL=[0,1,2].map(i=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.28,12,8),new THREE.MeshBasicMaterial({color:0x2a2a2c}));m.position.set(-1.1+i*1.1,9.05,3.25);g.add(m);return m})},
 syncX(){_plS.setFromAxisAngle(_pyA,this.ang(this.t));this.disc.quaternion.copy(_plS);const gy=this.gy??.6;this.gateM.forEach(m=>m.position.y=gy);
  this.flagL.forEach((m,i)=>m.material.color.setHex(i<(this.flags||0)?0xffd400:(this.t<(this.gateT||0)&&Math.floor(this.t*6+i)%2?0xff8a00:0x2a2a2c)));
  if(this.pocketFlash>0){this.pocketFlash=Math.max(0,this.pocketFlash-.03);this.pocketRing.scale.setScalar(1+this.pocketFlash*.6)}}});

// =============== C · CRUMB DUNGEON DROP (Crumb Workshop) — pachinko pin board into the pusher, TREASURE slot spins the bonus wheel, figures on the shelf ===============
const CD_WHEEL=[['+3',.2,'#f6d36b'],['FIGURE',.12,'#7ad04a'],['+5',.14,'#ff8a3a'],['FEVER',.05,'#ff2bd6'],['+2',.2,'#d9a25a'],['SHOWER',.1,'#00f0ff'],['+10',.05,'#FFD400'],['CARD',.09,'#9a5ad0']];
const CD_PINS=[];[7.0,6.0,5.0,4.0].forEach((y,r)=>{(r%2?[-2,0,2]:[-3,-1,1,3]).forEach(x=>CD_PINS.push([x,y]))});const CD_DIV=[-2.7,-.9,.9,2.7];
const cdBack=ctex(512,512,(x,W,H)=>{x.drawImage(cardboardTex(512,512,{scribble:false}).image,0,0);x.globalAlpha=.85;x.save();x.translate(60,170);x.scale(.9,.9);drawGremlin(x);x.restore();x.save();x.translate(270,180);x.scale(.85,.85);drawSlime(x);x.restore();x.globalAlpha=1;
 x.font='bold 46px "Comic Sans MS",cursive';x.fillStyle='#111';x.textAlign='center';x.fillText('DUNGEON DROP',W/2,70);x.font='bold 26px "Comic Sans MS",cursive';x.fillText('bounce down · find the treasure',W/2,112)});
const CD=new ProPusher({id:'dungeondrop',wing:'crumb',name:'CRUMB DUNGEON DROP',pos:new THREE.Vector3(3.75,1.0,-9.0),ry:-Math.PI/2,unit:'token',
 tagline:'PACHINKO PIN BOARD · TREASURE SLOT SPINS THE WHEEL · FIGURES ON THE SHELF',accent:0xf6d36b,coinMats:coinMats('card',{metal:0,rough:.85}),coinSound:'thud',
 fieldTex:ctex(256,256,(x)=>{x.drawImage(cardboardTex(256,256,{scribble:true}).image,0,0)},{rep:[2,3]}),backTex:cdBack,gutterLine:'LOST DOWN A CRACK',bodyMat:new THREE.MeshStandardMaterial({map:cardboardTex(512,512),roughness:.95}),sideTex:ctex(256,256,(x)=>{x.drawImage(cardboardTex(256,256).image,0,0);drawBat(x)}),
 dropZ:-4.2,dropJit:.03,dropY:7.55,dropperY:8.35,dropQ(){return{x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}},edgePay:1,feverName:'CRUMB FEVER',feverAdd:1,
 rules:['TOKENS BOUNCE DOWN THE PIN BOARD','LAND IN THE MIDDLE TREASURE SLOT = SPIN','FRONT EDGE = 1 STUB · SIDES = GUTTER','WHEEL: STUBS · FIGURE · SHOWER · FEVER · CARD','CRUMB FIGURE OFF THE EDGE = +12'],
 rule1:'EDGE 1 · TREASURE SLOT SPINS THE WHEEL · FIGURE +12',rule2(){return `ON SHELF ${this.coins.length}/${this.maxB} · FIGURES ${this.coins.filter(c=>c.kind==='figure').length} · SPINS ${this.spins||0}`},rule3(){return 'AIM FOR THE MIDDLE · PINS DECIDE THE REST'},
 extraPhysics(w,fixed,col){col(RAPIER.ColliderDesc.cuboid(FIELD_HALF,2.65,.05).setTranslation(0,5.35,-3.95),.1);
  const q={x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2};CD_PINS.forEach(([x,y])=>w.createCollider(RAPIER.ColliderDesc.cylinder(.2,.12).setTranslation(x,y,-4.2).setRotation(q).setFriction(.1).setRestitution(.35),fixed));
  CD_DIV.forEach(x=>col(RAPIER.ColliderDesc.cuboid(.06,.25,.2).setTranslation(x,2.95,-4.2),.1))},
 seedSpecial(){[-2.2,2.2].forEach((x,i)=>this.addBody('figure',x,1.4,1.6,{x:0,y:0,z:0,w:1},i))},
 proTick(dt){for(const c of this.coins){if(c.kind!=='coin')continue;const t=c.b.translation();if(t.z>-3.88)continue;
   if((c.cy??9)>=3.0&&t.y<3.0&&Math.abs(t.x)<.9&&!c.tr){c.tr=1;this.treasure()}
   if(t.y>2.7){const v=c.b.linvel();if(Math.abs(v.x)+Math.abs(v.y)<.4){c.slow=(c.slow||0)+dt;if(c.slow>.8){c.slow=0;c.b.applyImpulse({x:rand(-1,1)*.25,y:.15,z:0},true)}}else c.slow=0}}
  const R=this.wheel;if(R&&R.on&&this.t>=R.t0+R.dur){R.on=false;this.resolveWheel(R)}else if(!(R&&R.on)&&this.wq>0){this.wq--;this.spinWheel()}},
 treasure(){this.tFlash=1;sfx('ding',4);if(this.wheel&&this.wheel.on){this.wq=Math.min((this.wq||0)+1,3);return}this.spinWheel()},
 spinWheel(){this.spins=(this.spins||0)+1;let r=Math.random(),i=0;for(;i<CD_WHEEL.length-1;i++){r-=CD_WHEEL[i][1];if(r<0)break}
  const seg=TAU/CD_WHEEL.length,from=(this.wheel?this.wheel.end:0)%TAU,end=from+TAU*3+((TAU-(i+.5)*seg)-from%TAU+TAU)%TAU;this.wheel={on:true,t0:this.t,dur:2.6,i,from,end};this.lastPay='TREASURE SLOT! WHEEL SPINNING...';this.payFlash=1;sfx('crank')},
 wheelA(){const R=this.wheel;if(!R)return 0;const k=clamp((this.t-R.t0)/R.dur,0,1);return R.from+(R.end-R.from)*(1-Math.pow(1-k,3))},
 resolveWheel(R){const s=CD_WHEEL[R.i][0];this.dispDirty=true;
  if(s[0]==='+'){const n=+s.slice(1);this.pay(n,`WHEEL ${s} STUBS`,0,'#f6d36b')}
  else if(s==='FIGURE'){const f=this.addBody('figure',rand(-3,3),3.4,-2.8,null,randi(0,2));this.lastPay='A CRUMB FIGURE JOINS THE SHELF!';this.payFlash=1.2;sfx('pop')}
  else if(s==='FEVER')this.startFever(10,'CRUMB FEVER');
  else if(s==='SHOWER'){this.shower(6,-3.5,3.5,3.4,-2.8,{gap:.1,meta:3});this.lastPay='TOKEN SHOWER!';this.payFlash=1;sfx('fanfare')}
  else if(s==='CARD'){if(!this.dropCard(rand(-2,2)))this.pay(5,'WHEEL CARD (DUPE) +5',0,'#9a5ad0');else{this.lastPay='WHEEL CARD ON THE SHELF!';this.payFlash=1}}},
 special(c,x){if(c.kind==='figure'){this.pay(12,'CRUMB FIGURE RESCUED! +12',x,'#7ad04a');sfx('golden');if(!FASTSIM)msg('A crumb figure tumbled off the edge! +12 Stubs.','#7ad04a')}},
 onGutter(c){if(c.kind==='figure'&&!FASTSIM)msg('A crumb figure slipped into the side crack.','#ff5a00')},
 animOn(){return (this.wheel&&this.wheel.on)||this.tFlash>0},
 widget(x,X,Y,W,H){x.fillStyle='#1a120a';x.fillRect(X,Y,W,H);const cx=X+W/2,cy=Y+H/2+6,r=86,a0=this.wheelA(),seg=TAU/CD_WHEEL.length;
  CD_WHEEL.forEach(([l,,c],i)=>{x.fillStyle=c;x.beginPath();x.moveTo(cx,cy);x.arc(cx,cy,r,a0+i*seg-Math.PI/2,a0+(i+1)*seg-Math.PI/2);x.closePath();x.fill();x.strokeStyle='#111';x.lineWidth=2;x.stroke();
   x.save();x.translate(cx,cy);x.rotate(a0+(i+.5)*seg);x.fillStyle='#111';x.font='bold 15px monospace';x.textAlign='center';x.fillText(l,0,-r+22);x.restore()});
  x.fillStyle='#111';x.beginPath();x.arc(cx,cy,16,0,TAU);x.fill();x.fillStyle='#ffffff';x.beginPath();x.moveTo(cx-10,Y+4);x.lineTo(cx+10,Y+4);x.lineTo(cx,Y+24);x.closePath();x.fill()},
 decorate(g){const pinG=new THREE.CylinderGeometry(.12,.12,.46,10);pinG.rotateX(Math.PI/2);const pins=new THREE.InstancedMesh(pinG,M.chrome,CD_PINS.length);const m4=new THREE.Matrix4();CD_PINS.forEach(([x,y],i)=>{m4.makeTranslation(x,y,-4.2);pins.setMatrixAt(i,m4)});g.add(pins);this.pins=pins;
  const caps=new THREE.InstancedMesh(new THREE.CircleGeometry(.16,12),neon(0xf6d36b,1.6),CD_PINS.length);CD_PINS.forEach(([x,y],i)=>{m4.makeTranslation(x,y,-3.97);caps.setMatrixAt(i,m4)});g.add(caps);this.pinCaps=caps;
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(10,5.3),M.glass);gl.position.set(0,5.35,-3.9);g.add(gl);box(10.2,.12,.14,M.chrome,0,2.7,-3.9,g);box(10.2,.12,.14,M.chrome,0,8.0,-3.9,g);
  CD_DIV.forEach(x=>box(.12,.5,.4,neon(0xff8a3a,2),x,2.95,-4.2,g));
  const bk=new THREE.Mesh(new THREE.PlaneGeometry(9.6,2.0),new THREE.MeshStandardMaterial({color:0x2a1a0a,emissive:0xf6d36b,emissiveIntensity:.08,roughness:.9}));bk.position.set(0,7.2,-4.39);g.add(bk);
  const ts=signMesh(makeSign('TREASURE',{w:256,h:64,size:46,col:'#FFD400',glow:'#ff8a3a'}),1.7,.42);ts.position.set(0,2.45,-3.86);g.add(ts);this.tSign=ts;
  [-1,1].forEach(s=>{const n=signMesh(makeSign('NOTHING',{w:256,h:64,size:40,col:'#8a6a4a',glow:'rgba(0,0,0,0)'}),1.3,.32);n.position.set(s*1.8,2.45,-3.86);g.add(n)})},
 syncX(){if(this.tFlash>0){this.tFlash=Math.max(0,this.tFlash-.02);this.tSign.scale.setScalar(1+this.tFlash*.5)}const f=this.fever();if(f!==this._pf){this._pf=f;this.pinCaps.material.color.setHex(f?0xff2bd6:0xf6d36b).multiplyScalar(f?2.6:1.6)}}});

// =============== D · TOASTY TOWER TOPPLE (lobby, Mr. Toasty's crypt colours) — coin tower on a jackpot pedestal + side lift that carries gutter coins back up ===============
const TT_PZ=2.3,TT_N=10,TT_H=.165;
const TT=new ProPusher({id:'towertopple',wing:'crypt',zone:'lobby',parentG:lobby,name:'TOASTY TOWER TOPPLE',pos:new THREE.Vector3(-5.2,1.0,5.75),ry:Math.PI,
 tagline:'KNOCK THE COIN TOWER DOWN · THE LIFT HAULS RIGHT-GUTTER COINS BACK UP',accent:0xffd400,coinMats:coinMats('gold'),
 fieldTex:fieldTexOf('#120d18','#2a1f35','#3a2a48'),backTex:posterTex(ART.photo[2]),gutterLine:'THE CRYPT KEEPS IT',bodyMat:painted(0x1a0f22,{rough:.3,clear:1,metal:.3}),sideTex:imgTex(ART.photo[0],{w:256,h:256}),
 edgePay:1,keyHelp:'L send the lift',
 rules:['A COIN TOWER STANDS ON THE JACKPOT TIER','TOPPLE IT = +6 · CROWN COIN OFF THE EDGE = +12','FRONT EDGE = 1 STUB · LEFT SIDE = GUTTER','RIGHT-SIDE COINS RIDE THE LIFT BACK UP','LIFT RESTACKS THE TOWER (L / LIFT SENDS IT)'],
 rule1:'EDGE 1 · TOPPLE +6 · CROWN COIN +12',rule2(){return `TOWER ${this.towerUp?'STANDING':'DOWN'} · LIFT ${this.lift.n}/8 · ON SHELF ${this.coins.length}/${this.maxB}`},rule3(){return this.lift.st==='down'?'RIGHT GUTTER FEEDS THE LIFT':'LIFT RISING TO THE JACKPOT TIER'},
 extraPhysics(w,fixed,col){col(RAPIER.ColliderDesc.cylinder(.2,.78).setTranslation(0,.2,TT_PZ),.3);this.lift={n:0,st:'down',t0:0,y:0}},
 seed(){Pusher.prototype.seed.call(this);const pedClear=()=>{for(let i=this.coins.length-1;i>=0;i--){const c=this.coins[i];const t=c.b.translation();if(c.kind==='coin'&&Math.hypot(t.x,t.z-TT_PZ)<1.35&&!c.tower)this.removeBody(c)}};
  const crown=this.coins.find(c=>c.kind==='golden');if(crown&&Math.hypot(crown.b.translation().x,crown.b.translation().z-TT_PZ)<.8){this.towerUp=true;this.crown=crown;return}
  pedClear();this.stack(TT_N,true)},
 stack(n,crown){const q={x:0,y:0,z:0,w:1};for(let i=0;i<n;i++){const c=this.addBody('coin',rand(-.03,.03),.4+COIN_HH+i*TT_H+.004,TT_PZ+rand(-.03,.03),q,randi(0,3));if(c)c.tower=1}
  if(crown&&!this.coins.some(c=>c.kind==='golden')){this.crown=this.addBody('golden',0,.4+n*TT_H+.13,TT_PZ,q,0)}else this.crown=this.coins.find(c=>c.kind==='golden')||null;this.towerUp=!!this.crown;this.dispDirty=true},
 proTick(){if(this.towerUp){const c=this.crown;let down=!c||!this.coins.includes(c);if(!down){const t=c.b.translation();down=t.y<.45||Math.hypot(t.x,t.z-TT_PZ)>.85}
   if(down&&this.t<16.5){this.towerUp=false;this.downT=this.t}else if(down){this.towerUp=false;this.pay(6,'TOWER TOPPLE! +6',0,'#FFD400');sfx('crumble');sfx('crowd',.2);if(!FASTSIM){shake=Math.max(shake,.2);msg('TOWER TOPPLE! Push the Crown Coin off the edge for +12.','#FFD400')}this.downT=this.t}}
  const L=this.lift;if(L.st==='down'&&(L.n>=5||(L.n>=1&&L.go))){L.st='up';L.t0=this.t;L.go=false;sfx('crank')}
  if(L.st==='up'){L.y=clamp((this.t-L.t0)/2.4,0,1);if(L.y>=1){const n=L.n;L.n=0;L.st='back';L.t0=this.t;
    if(!this.towerUp&&this.clearPed()){this.stack(Math.max(n,3),true);this.lastPay=`LIFT RESTACKED THE TOWER (${Math.max(n,3)})`;this.payFlash=1;sfx('stack')}else{this.shower(n,2.2,4.2,5.6,-2.6);this.lastPay=`LIFT DUMPED ${n} COINS ON TIER 2`;this.payFlash=1}}}
  else if(L.st==='back'){L.y=1-clamp((this.t-L.t0)/1.6,0,1);if(L.y<=0)L.st='down'}
  if(!this.towerUp&&L.st==='down'&&L.n===0&&this.t-(this.downT||0)>25&&this.clearPed()){this.stack(4,true);this.lastPay="MR. TOASTY RESTACKED A SMALL TOWER";this.payFlash=1}},
 clearPed(){for(const c of this.coins){const t=c.b.translation();if(Math.hypot(t.x,t.z-TT_PZ)<.95&&t.y>.3)return false}return true},
 gutter(c){if(c.kind==='coin'&&(c.lx||0)>0&&this.lift.n<8&&this.lift.st==='down'){this.lift.n++;this.lastPay=`COIN TO THE LIFT (${this.lift.n}/8)`;this.payFlash=.4;this.dispDirty=true;return}Pusher.prototype.gutter.call(this,c)},
 special(c,x){if(c.kind==='golden'){this.pay(12,'CROWN COIN OFF THE EDGE! +12',x,'#FFD400');sfx('golden');sfx('bell');if(!FASTSIM)floorJackpot(this.frontPoint(x),'#FFD400','CROWN COIN')}},
 xkey(k){if(k==='l'){if(this.lift.n>0&&this.lift.st==='down'){this.lift.go=true;if(!FASTSIM)msg('Lift going up!','#FFD400')}else if(!FASTSIM)msg(this.lift.st==='down'?'The lift is empty: right-side coins fill it.':'The lift is already moving.')}},
 animOn(){return this.lift.st!=='down'},
 widget(x,X,Y,W,H){x.fillStyle='#120d18';x.fillRect(X,Y,W,H);x.textAlign='center';x.font='bold 18px monospace';x.fillStyle='#FFD400';x.fillText('JACKPOT TIER',X+W/2,Y+18);
  const n=this.towerUp?this.coins.filter(c=>{if(c.kind!=='coin')return false;const t=c.b.translation();return t.y>.4&&Math.hypot(t.x,t.z-TT_PZ)<.8}).length:0;for(let i=0;i<Math.min(n,12);i++){x.fillStyle=i%2?'#ffc832':'#d9a520';x.fillRect(X+60,Y+H-34-i*11,70,9)}
  if(this.towerUp){x.fillStyle='#fff0a0';x.beginPath();x.arc(X+95,Y+H-44-Math.min(n,12)*11,12,0,TAU);x.fill()}else{x.fillStyle='#ff2bd6';x.font='bold 20px Impact';x.fillText('TOPPLED!',X+95,Y+100)}
  x.fillStyle='#2a1f35';x.fillRect(X+W-70,Y+30,44,H-46);const ly=Y+H-26-(this.lift.y||0)*(H-70);x.fillStyle='#00f0ff';x.fillRect(X+W-74,ly,52,8);for(let i=0;i<this.lift.n;i++){x.fillStyle='#ffc832';x.fillRect(X+W-66,ly-8-i*7,36,6)}x.fillStyle='#cbbcd9';x.font='bold 13px monospace';x.fillText('LIFT',X+W-48,Y+H-6)},
 decorate(g){const ped=cyl(.78,.4,M.chrome,0,.2,TT_PZ,g,28);ped.castShadow=true;const rg=new THREE.Mesh(new THREE.TorusGeometry(.8,.05,6,28),neon(0xffd400,3));rg.rotation.x=Math.PI/2;rg.position.set(0,.41,TT_PZ);g.add(rg);
  const sh=rbox(.9,10,1.2,M.black,6.25,3.8,.8,g,.1);sh.castShadow=true;box(.06,9.6,.06,neon(0xffd400,2.4),5.78,3.8,1.42,g);box(.06,9.6,.06,neon(0xff2bd6,2.4),6.72,3.8,1.42,g);
  const gl=new THREE.Mesh(new THREE.PlaneGeometry(.8,9.4),M.glass);gl.position.set(6.25,3.8,1.42);g.add(gl);
  this.liftP=new THREE.Group();g.add(this.liftP);box(.8,.12,1.0,neon(0x00f0ff,2),0,0,0,this.liftP);this.liftC=[];const cg=new THREE.CylinderGeometry(.3,.3,.12,16);for(let i=0;i<8;i++){const m=new THREE.Mesh(cg,M.gold);m.position.y=.14+i*.13;m.visible=false;this.liftP.add(m);this.liftC.push(m)}
  box(6.2,.12,.3,M.darkChrome,3.1,8.1,.8,g);const lab=signMesh(makeSign('LIFT',{w:256,h:96,size:60,col:'#FFD400',glow:'#ff2bd6'}),1.1,.42);lab.position.set(6.25,9.0,1.45);g.add(lab)},
 syncX(){const L=this.lift;this.liftP.position.set(6.25,-.4+(L.y||0)*8.1,.8);this.liftC.forEach((m,i)=>m.visible=i<L.n)}});

// =============== E · BREADLORD'S RIVAL RUSH (lobby, Toaster Pit colours) — the Breadlord drops on the far side, claw crane scoops tier 2, combo FEVER ===============
const RIV=new ProPusher({id:'rivalrush',wing:'pit',zone:'lobby',parentG:lobby,name:"BREADLORD'S RIVAL RUSH",pos:new THREE.Vector3(4.9,1.0,5.75),ry:Math.PI,
 tagline:'THE BREADLORD DROPS ON THE FAR SIDE · CALL THE CLAW · CHAIN WINS FOR FEVER',accent:0xff5a00,coinMats:coinMats('brass'),
 tints:[new THREE.Color(0xffffff),new THREE.Color(0xff9a5a)],coinMeta(){return 0},
 fieldTex:fieldTexOf('#1a0e08','#3a1a0a','#4a2a14'),backTex:posterTex(ART.photo[4]),gutterLine:'THE BREADLORD SNICKERS',bodyMat:painted(0x3a1a0a,{rough:.4,clear:.6,metal:.3}),sideTex:imgTex(ART.photo[5],{w:256,h:256}),
 edgePay:1,feverName:'RUSH FEVER',feverAdd:1,keyHelp:'C call the claw',
 rules:['THE BREADLORD DROPS ON THE FAR SIDE','HIS ORANGE COINS PAY YOU TOO','FRONT EDGE = 1 STUB · SIDES = GUTTER','10 DROPS CHARGE THE CLAW (C / CLAW)','10 QUICK WINS IN A ROW = RUSH FEVER'],
 rule1:'EDGE 1 · CLAW SCOOPS TIER 2 · CHAIN 10 FOR FEVER',rule2(){return `CLAW ${this.charge>=10?'READY!':this.charge+'/10'} · COMBO ${this.combo} · ON SHELF ${this.coins.length}/${this.maxB}`},rule3(){return this.fever()?'':'THE BREADLORD IS WATCHING YOU'},
 extraPhysics(){this.charge=0;this.combo=0;this.lastWin=-9;this.rivalN=0;this.claw={st:'home',t0:0,x:0,z:-2.6,y:7.2,tx:0,n:0,meta:[]}},
 drop(){const t0=S.tokens;Pusher.prototype.drop.call(this);if(S.tokens<t0){this.charge=Math.min(10,this.charge+1);this.rivalN++;if(!this.fever()&&this.rivalN>=3){this.rivalN=0;this.later(.6,()=>this.rivalDrop())}this.dispDirty=true}},
 rivalDrop(){if(this.coins.length>=this.maxB-3)return;const x=clamp(-Math.sign(this.aimX||rand(-1,1))*rand(1.8,4.1),-4.3,4.3);this.rivalX=x;const c=this.addBody('coin',x,6.4,DROP_Z+rand(-.1,.1),null,1);if(c){c.b.setLinvel({x:0,y:-2,z:0},true);this.rivalT=1;sfx('drop')}},
 coinPay(c){const now=this.t;this.combo=now-this.lastWin<1.2?this.combo+1:1;this.lastWin=now;if(this.combo>=10&&!this.fever()&&now>(this.rushCool||0)){this.combo=0;this.rushCool=now+30;this.startFever(10,'RUSH FEVER');this.later(.5,()=>this.callClaw(true))}
  const r=ProPusher.prototype.coinPay.call(this,c);if(c.meta===1)r[1]=`+${r[0]} · SNAGGED A RIVAL COIN`;return r},
 callClaw(free){const C=this.claw;if(C.st!=='home')return false;if(!free){if(this.charge<10){if(!FASTSIM)msg(`Claw charging: ${this.charge}/10 drops.`);return false}this.charge=0}
  let best=0,bx=0;for(let x=-3.5;x<=3.51;x+=.5){let n=0;for(const c of this.coins){const t=c.b.translation();if(c.kind==='coin'&&t.y>1.45&&t.y<2.6&&Math.hypot(t.x-x,t.z+2.6)<1.3)n++}if(n>best){best=n;bx=x}}
  C.tx=bx;C.st='go';C.t0=this.t;sfx('claw');this.lastPay='THE CLAW IS COMING';this.payFlash=1;this.dispDirty=true;return true},
 proTick(){const C=this.claw,T=this.t-C.t0;const ease=k=>k*k*(3-2*k);
  if(C.st==='go'){const k=clamp(T/.8,0,1);C.x=C.tx*ease(k);C.z=-2.6;if(k>=1){C.st='down';C.t0=this.t}}
  else if(C.st==='down'){C.y=7.2-ease(clamp(T/.7,0,1))*5.0;if(T>=.7){const grab=[];for(const c of this.coins){const t=c.b.translation();if(c.kind==='coin'&&t.y>1.45&&t.y<2.8&&Math.hypot(t.x-C.x,t.z-C.z)<1.3)grab.push(c)}grab.sort((a,b)=>b.b.translation().y-a.b.translation().y);C.meta=grab.slice(0,6).map(c=>c.meta);grab.slice(0,6).forEach(c=>this.removeBody(c));C.n=C.meta.length;sfx('grab');C.st='up';C.t0=this.t}}
  else if(C.st==='up'){C.y=2.2+ease(clamp(T/.7,0,1))*5.0;if(T>=.7){C.st='over';C.t0=this.t}}
  else if(C.st==='over'){C.z=-2.6+ease(clamp(T/.9,0,1))*5.0;if(T>=.9){C.st='drop';C.t0=this.t}}
  else if(C.st==='drop'){C.y=7.2-ease(clamp(T/.5,0,1))*5.4;if(T>=.5){C.meta.forEach((m,i)=>{const b=this.addBody('coin',C.x+rand(-.45,.45),1.4+i*.18,C.z+rand(-.3,.3),null,m)});this.lastPay=C.n?`CLAW DROPPED ${C.n} AT THE EDGE`:'THE CLAW CAME UP EMPTY';this.payFlash=1;C.n=0;C.meta=[];sfx('drop');C.st='home2';C.t0=this.t}}
  else if(C.st==='home2'){const k=ease(clamp(T/1.0,0,1));C.y=1.8+k*5.4;C.z=2.4-k*5.0;C.x=C.x*(1-k*.08);if(T>=1.0){C.st='home';C.x=0;C.y=7.2;C.z=-2.6}}},
 xkey(k){if(k==='c')this.callClaw(false)},
 animOn(){return this.claw.st!=='home'||this.rivalT>0},
 widget(x,X,Y,W,H){x.fillStyle='#1a0a04';x.fillRect(X,Y,W,H);x.textAlign='center';x.font='bold 18px monospace';x.fillStyle='#ff5a00';x.fillText('YOU vs THE BREADLORD',X+W/2,Y+18);
  x.fillStyle='#2a1408';x.fillRect(X+14,Y+40,W-28,26);x.fillStyle=this.charge>=10?(Math.floor(this.t*4)%2?'#FFD400':'#ff5a00'):'#ff8a3a';x.fillRect(X+16,Y+42,(W-32)*this.charge/10,22);x.fillStyle='#fff';x.font='bold 14px monospace';x.fillText(this.charge>=10?'CLAW READY · PRESS C':'CLAW CHARGE',X+W/2,Y+58);
  x.fillStyle='#2a1408';x.fillRect(X+14,Y+84,W-28,26);x.fillStyle='#ff2bd6';x.fillRect(X+16,Y+86,(W-32)*Math.min(this.combo,10)/10,22);x.fillStyle='#fff';x.fillText(`COMBO ${this.combo}/10`,X+W/2,Y+102);
  x.save();x.translate(X+W/2,Y+156);x.fillStyle='#5a2a10';x.beginPath();x.roundRect(-44,-30,88,58,12);x.fill();x.fillStyle='#c8ced6';x.fillRect(-30,-38,22,10);x.fillRect(8,-38,22,10);x.fillStyle=this.fever()?'#00f0ff':'#ffd400';x.fillRect(-26,-12,14,10);x.fillRect(12,-12,14,10);x.strokeStyle='#111';x.lineWidth=4;x.beginPath();x.moveTo(-30,-20);x.lineTo(-10,-14);x.moveTo(30,-20);x.lineTo(10,-14);x.stroke();x.fillStyle='#111';x.fillRect(-14,10,28,5);x.restore();
  if(this.fever()){x.fillStyle='#00f0ff';x.font='bold 14px monospace';x.fillText('DIZZY!',X+W/2,Y+H-6)}},
 decorate(g){[-1,1].forEach(s=>box(.2,.2,12,M.darkChrome,s*4.8,7.95,-3.5,g));this.bridge=box(9.8,.3,.4,M.brushed,0,7.95,-2.6,g);
  this.clawG=new THREE.Group();g.add(this.clawG);rbox(.9,.5,.9,M.chrome,0,0,0,this.clawG,.1);this.cable=cyl(.04,1,M.darkChrome,0,0,0,this.clawG,6);
  this.clawH=new THREE.Group();this.clawG.add(this.clawH);cyl(.32,.3,M.brushed,0,0,0,this.clawH,12);this.prongs=[0,1,2].map(i=>{const p=new THREE.Group();p.rotation.y=i*TAU/3;this.clawH.add(p);const a=box(.08,.7,.08,M.chrome,.3,-.35,0,p);return p});
  this.clawCoins=[];const cg=new THREE.CylinderGeometry(.42,.42,.14,16);for(let i=0;i<6;i++){const m=new THREE.Mesh(cg,M.brass);m.position.set(rand(-.15,.15),-.5-i*.1,rand(-.15,.15));m.visible=false;this.clawH.add(m);this.clawCoins.push(m)}
  // the Breadlord: a grumpy chrome toaster on the back ledge with his own coin chute
  const bl=new THREE.Group();bl.position.set(-3.4,7.0,-7.6);g.add(bl);this.lord=bl;rbox(2.4,1.8,1.4,painted(0x5a2a10,{rough:.35,clear:1,metal:.3}),0,0,0,bl,.3);[-1,1].forEach(s=>{box(.7,.12,.9,M.black,s*.55,.92,0,bl);const e=box(.42,.26,.05,neon(0xffd400,2.6),s*.5,.15,.72,bl);this['lordEye'+(s>0?'R':'L')]=e;const br=box(.55,.1,.06,M.black,s*.48,.48,.73,bl);br.rotation.z=s*.35});
  box(.8,.12,.05,M.black,0,-.4,.72,bl);box(.12,.12,1.2,M.chrome,1.3,0,0,bl);const crown=new THREE.Mesh(new THREE.ConeGeometry(.5,.6,5),M.gold);crown.position.y=1.3;bl.add(crown);
  this.rivalChute=rbox(1.2,.5,1,M.brushed,0,7.3,DROP_Z,g,.1);const rs=signMesh(makeSign('THE BREADLORD',{w:512,h:96,size:54,col:'#ff5a00',glow:'#FFD400'}),2.4,.45);rs.position.set(-3.4,8.35,-6.85);g.add(rs)},
 syncX(){const C=this.claw;this.clawG.position.set(C.x,7.6,C.z);this.bridge.position.z=C.z;const drop=7.6-C.y;this.clawH.position.y=-drop;this.cable.scale.y=Math.max(.01,drop);this.cable.position.y=-drop/2;
  const open=(C.st==='down'||C.st==='drop'||C.st==='home2')?.5:.05;this.prongs.forEach(p=>p.children[0].rotation.z=open);this.clawCoins.forEach((m,i)=>m.visible=i<C.n);
  if(this.rivalT>0){this.rivalT=Math.max(0,this.rivalT-.03);this.rivalChute.position.x=this.rivalX||0}
  this.lord.rotation.z=this.fever()?Math.sin(this.t*9)*.25:Math.sin(this.t*1.3)*.04;this.lord.position.y=7.0+(this.rivalT||0)*.3}});
