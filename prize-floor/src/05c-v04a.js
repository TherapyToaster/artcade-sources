
// ================= v0.4: SIX MORE GAME TYPES (part A) =================
// simon memory (No Signal) · shooting gallery (Crypt) · derby race + rhythm (Kart)
Object.assign(SFX,{
 simon(i,len=.28){const f=[415.3,311.1,252,209][i%4];tone(f,'triangle',.13,len);tone(f*2,'sine',.04,len*.8)},
 shot(){tone(1200,'square',.06,.05,0,.25);noise(.22,.09,2500,.6);tone(90,'sine',.18,.12,0,.5)},
 ping(){tone(2637,'sine',.12,.25);tone(3951,'sine',.05,.18,.02)},
 thunkMiss(){noise(.1,.06,500,1);tone(160,'triangle',.06,.06)},
 beep(){tone(3100,'square',.05,.08);tone(3100,'square',.05,.08,.14)},
 shift(q=1){tone(q>1?988:740,'square',.05,.06);tone(q>1?1480:988,'triangle',.05,.1,.04);noise(.05,.04,3000,2)},
 stall(){tone(70,'sawtooth',.1,.25,0,.6);noise(.12,.2,400,.6)},
 startLight(go){tone(go?880:440,'square',.08,go?.35:.15)},
 crowd(v=.15){if(!A.ctx)return;for(let i=0;i<5;i++)noise(v*rand(.4,1),rand(.4,.9),rand(500,1400),1.5,i*.05)},
});
function v4cabBody(g,W,H,D,col,{metal=.35}={}){const b=painted(col,{rough:.3,clear:1,metal});const m=rbox(W,H,D,b,0,H/2,0,g,.05);m.castShadow=m.receiveShadow=true;return b}
function v4marquee(g,title,sub,{w=1.2,h=.3,y=2.3,z=.3,col='#FFD400',glow='#ff2bd6',subCol='#00f0ff',bg='#06040a',bulbs=[0xffd400,0xff2bd6,0x00f0ff]}={}){const mq=signMesh(makeSign(title,{size:130,col,glow,sub,subCol,bg}),w,h,1.55);mq.material.transparent=false;mq.position.set(0,y,z);g.add(mq);chaseFrame(g,w+.04,h+.04,{z:z+.005,y,size:.012,cols:bulbs});return mq}
function v4btn(parent,col,x,y,z,r=.045){const b=cyl(r,.035,neon(col,2.2),x,y,z,parent,20);cyl(r+.012,.02,M.chrome,x,y-.012,z,parent,20);return b}

// ---------------------------------------------------------------- RERUN RECALL (simon memory · No Signal Hall)
const RR_PAY={4:1,5:2,6:4,7:5,8:6,9:8,10:10,11:12,12:15};
const RR_COL=['#00f0ff','#ff2bd6','#FFD400','#3cff9a'],RR_NAME=['CH 1','CH 2','CH 3','CH 4'];
const RR=newMachine({id:'rerun',name:'RERUN RECALL',cost:3,state:'idle',seq:[],step:0,len:3,inp:0,sel:0,lit:-1,litT:0,showT:0,showList:[],idleT:0,done:0,last:'',best:0,acc:0,
 help:'CLICK / SPACE: 3 Tokens · watch the rerun, then repeat it · 1-4 or A/D + CLICK press a channel · IGNORE THE STATIC · E / Q step back'});
{const g=placeMachine(RR,WING.signal,-3.6,-3.6,Math.PI/2);const W=1.25;
 const body=painted(0x0c0e14,{rough:.25,clear:1,metal:.45});
 const back=rbox(W,2.35,.5,body,0,1.175,-.12,g,.05);back.castShadow=back.receiveShadow=true;
 [-1,1].forEach(s=>rbox(.06,2.4,.56,M.chrome,s*(W/2+.03),1.2,-.12,g,.02));
 RR.tvs=[];const pos=[[-.29,1.86],[.29,1.86],[.29,1.36],[-.29,1.36]];
 const tvBody=painted(0x2a2a30,{rough:.45,clear:.4});
 pos.forEach(([x,y],i)=>{rbox(.54,.44,.36,i%2?painted(0x34303a,{rough:.45,clear:.4}):tvBody,x,y,.08,g,.05);
  const dim=ctex(128,96,(c)=>{c.fillStyle='#05060a';c.fillRect(0,0,128,96);c.fillStyle=RR_COL[i];c.globalAlpha=.22;c.font='bold 30px Impact';c.textAlign='center';c.fillText(RR_NAME[i],64,60);c.globalAlpha=1;scan(c,128,96,.3)});
  const lit=ctex(128,96,(c)=>{const gr=c.createRadialGradient(64,48,4,64,48,80);gr.addColorStop(0,'#ffffff');gr.addColorStop(.35,RR_COL[i]);gr.addColorStop(1,'#000');c.fillStyle=gr;c.fillRect(0,0,128,96);c.fillStyle='#000';c.font='bold 30px Impact';c.textAlign='center';c.fillText(RR_NAME[i],64,60);scan(c,128,96,.18)});
  const sm=new THREE.Mesh(new THREE.PlaneGeometry(.44,.33),new THREE.MeshBasicMaterial({map:dim}));sm.position.set(x,y,.262);sm.userData.noAO=true;g.add(sm);
  [-.08,.08].forEach(k=>{const a=cyl(.004,.2,M.chrome,x+k,y+.3,.06,g,5);a.rotation.z=-k*5});
  RR.tvs.push({sm,dim,lit,x,y})});
 // selector frame
 RR.selF=new THREE.Group();g.add(RR.selF);const fm=neon(0xffffff,3);[[0,.2,.52,.02],[0,-.2,.52,.02],[.26,0,.02,.42],[-.26,0,.02,.42]].forEach(([x,y,w,h])=>box(w,h,.02,fm,x,y,0,RR.selF));RR.selF.position.z=.27;RR.selF.visible=false;
 // console
 const con=rbox(W,.95,.5,body,0,.475,.28,g,.04);con.castShadow=true;box(W+.02,.03,.52,M.chrome,0,.96,.28,g);
 RR.btns=[];[-.42,-.14,.14,.42].forEach((x,i)=>{const b=v4btn(g,new THREE.Color(RR_COL[i]).getHex(),x,1.0,.36,.055);RR.btns.push(b)});
 RR.screen=ledScreen(RR,256,96,.6,.22,g,0,.62,.532);
 v4marquee(g,'RERUN RECALL','WATCH THE RERUN · REPEAT IT · IGNORE THE STATIC · 3 TOKENS',{w:W+.02,h:.3,y:2.52,z:.1,col:'#00f0ff',glow:'#ff0040',subCol:'#FFD400'});
 rbox(W+.06,.36,.4,body,0,2.52,-.12,g,.04);
 shadowy(g);blob(W+.6,1.3,0,.1,g);
 RR.screenPoint=()=>RR.L(0,1.6,.3);RR.worldPos=RR.L(0,1.4,0);
 RR.view={pos:RR.L(0,1.85,2.05),look:RR.L(0,1.62,0)};RR.target.p=RR.L(0,1.2,.95);RR.target.r=2.6;footprint(RR,-W/2-.05,W/2+.05,-.4,.55)}
function rrLight(i,on){const tv=RR.tvs[i];if(!tv)return;tv.sm.material.map=on==='static'?staticTex:on?tv.lit:tv.dim;tv.sm.material.color.setScalar(on?1.9:1.2);RR.btns[i].material.color.set(RR_COL[i]).multiplyScalar(on?5:1.4)}
function rrClear(){for(let i=0;i<4;i++)rrLight(i,false)}
function rrBuildShow(){const L=[];const dur=clamp(.5-RR.len*.025,.26,.5),gap=clamp(.2-RR.len*.008,.1,.2);let t=.55;
 for(let k=0;k<RR.len;k++){if(RR.len>=5&&k>0&&Math.random()<.32){L.push({t,i:randi(0,3),dur:dur*.8,stat:true});t+=dur*.8+gap}L.push({t,i:RR.seq[k],dur});t+=dur+gap}
 RR.showList=L;RR.showEnd=t+.15;RR.showT=0}
RR.action=function(){const g=RR;if(g.state==='idle'||g.state==='over'){if(!charge(3,'Rerun Recall'))return;g.seq=[randi(0,3),randi(0,3),randi(0,3)];g.len=3;g.done=0;g.state='show';rrBuildShow();g.last='WATCH THE RERUN...';SFX.static(.25);glitch(.25);g.dirty=true;return}
 if(g.state==='input')g.press(g.sel)};
RR.press=function(i){const g=RR;if(g.state!=='input')return;g.sel=i;g.lit=i;g.litT=.22;rrClear();rrLight(i,true);
 if(i===g.seq[g.inp]){if(!FASTSIM)SFX.simon(i,.22);g.inp++;g.idleT=0;if(g.inp>=g.len){g.done=g.len;if(g.len>=12){g.finish(true);return}g.state='good';g.goodT=.75;g.last=`RERUN ${g.len} OK!`;if(!FASTSIM)SFX.match(Math.min(6,g.len-2))}}
 else g.finish(false);g.dirty=true};
RR.finish=function(win){const g=RR;g.state='over';rrClear();const pay=RR_PAY[g.done]||0;g.best=Math.max(g.best,g.done);
 g.last=win?`FULL BROADCAST! +${pay}`:g.done>=4?`SIGNAL LOST AT ${g.done+1} · +${pay}`:`SIGNAL LOST · +0`;
 if(!FASTSIM){if(win){SFX.fanfare();glitch(.8)}else{SFX.static(.4);SFX.lose();glitch(.5)}}
 stubs(pay,g,pay>=6?`RERUN RECALL: you remembered ${g.done} channels! +${pay} Stubs`:null,'#00f0ff',g.screenPoint());if(g.done>=9)bonusCard('signal',.5,g.screenPoint());else bonusCard('signal',.04,g.screenPoint());g.dirty=true};
RR.key=function(k){const g=RR;if(k>='1'&&k<='4'){g.press(+k-1);return}if(g.state!=='input')return;if(k==='a'||k==='arrowleft'||k==='w'||k==='arrowup'){g.sel=(g.sel+3)%4;SFX.tick()}if(k==='d'||k==='arrowright'||k==='s'||k==='arrowdown'){g.sel=(g.sel+1)%4;SFX.tick()}g.dirty=true};
RR.aim=function(dx){RR.acc+=dx;if(Math.abs(RR.acc)>1.3){RR.key(RR.acc>0?'d':'a');RR.acc=0}};
RR.update=function(dt){const g=RR;const now=performance.now()/1000;
 if(g.state==='show'){g.showT+=dt;let on=-1,st=false;for(const s of g.showList){if(g.showT>=s.t&&g.showT<s.t+s.dur){on=s.i;st=!!s.stat;if(!s.played){s.played=true;if(!FASTSIM&&nearM(g,8)){if(st)SFX.static(.18);else SFX.simon(s.i,s.dur)}}}}
  const key=on<0?-1:on+(st?10:0);if(key!==g.showKey){g.showKey=key;rrClear();if(on>=0)rrLight(on,st?'static':true)}
  if(g.showT>g.showEnd){g.state='input';g.inp=0;g.idleT=0;rrClear();g.last='YOUR TURN';g.dirty=true}}
 else if(g.state==='input'){g.idleT+=dt;if(g.litT>0){g.litT-=dt;if(g.litT<=0)rrClear()}if(g.idleT>7)g.finish(false)}
 else if(g.state==='good'){g.goodT-=dt;if(g.litT>0){g.litT-=dt;if(g.litT<=0)rrClear()}if(g.goodT<=0){g.len++;g.seq.push(randi(0,3));g.state='show';rrBuildShow();g.last=`RERUN ${g.len}...`;g.dirty=true}}
 else if(!FASTSIM){// attract: slow channel sweep
  const st=Math.floor(now*2.2)%6;if(st!==g.attr){g.attr=st;rrClear();if(st<4&&play.machine!=='rerun')rrLight(st,true)}}
 g.selF.visible=g.state==='input';if(g.selF.visible){const tv=g.tvs[g.sel];g.selF.position.x=tv.x;g.selF.position.y=tv.y;g.selF.children.forEach(c=>c.material.color.set(RR_COL[g.sel]).multiplyScalar(3+Math.sin(now*12)))}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.06||g.ta>.5){g.ta=0;g.dirty=false;g.draw()}};
RR.draw=function(){const g=RR,x=g.screen.t.userData.x;x.fillStyle='#000814';x.fillRect(0,0,256,96);x.textAlign='center';
 x.font='bold 20px monospace';x.fillStyle='#00f0ff';x.fillText(g.state==='idle'?'CLICK: 3 TOKENS':g.last,128,32);
 x.font='bold 13px monospace';x.fillStyle='#FFD400';
 if(g.state==='input'||g.state==='show'||g.state==='good')x.fillText(`LENGTH ${g.len} · ${g.state==='input'?`${g.inp}/${g.len}`:'WATCH'} · PAY NOW ${RR_PAY[g.done]||0}`,128,62);
 else x.fillText('4:1 · 6:4 · 8:6 · 10:10 · 12 = 15 STUBS',128,62);
 x.fillStyle='#f2ecd6';x.font='bold 11px monospace';x.fillText(`BEST ${g.best} · STATIC FLASHES ARE NOT PART OF IT`,128,84);scan(x,256,96);g.screen.t.needsUpdate=true};
RR.enter=()=>{RR.dirty=true;msg('RERUN RECALL: the four channels replay a rerun. Repeat it back. Static flashes are fake, so skip them.','#00f0ff')};

// ---------------------------------------------------------------- CRYPT CRITTER GALLERY (shooting gallery · Mr. Toasty's Crypt)
const CG_TYPES={bat:{pts:10,w:.3,draw:'bat',sp:1},ghoul:{pts:10,w:.29,draw:'ghoul',sp:.9},skull:{pts:25,w:.21,draw:'skull',sp:1.35},golden:{pts:60,w:.21,draw:'golden',sp:1.9},decoy:{pts:-30,w:.27,draw:'decoy',sp:.8}};
const CG_ROWS=[{y:1.32,v:.32},{y:1.66,v:-.46},{y:2.0,v:.62}];
const CG=newMachine({id:'critter',name:'CRYPT CRITTER GALLERY',cost:3,state:'idle',cu:0,cv:1.66,shots:0,time:0,score:0,streak:0,cool:0,targets:[],last:'',best:0,recoil:0,hits:0,
 help:'CLICK / SPACE: 3 Tokens · MOUSE or WASD aim the Toast Zapper · CLICK fire (12 shots, 30 s) · skip the smoke detectors · E / Q step back'});
const CG_TEX={};
{const mk=(fn)=>ctex(256,256,(x)=>{x.clearRect(0,0,256,256);fn(x)});
 CG_TEX.bat=mk(drawBat);
 CG_TEX.ghoul=mk((x)=>{x.fillStyle='#f6d36b';x.beginPath();x.moveTo(50,230);x.quadraticCurveTo(40,40,128,36);x.quadraticCurveTo(216,40,206,230);for(let i=0;i<5;i++){x.lineTo(206-i*39-19,205);x.lineTo(206-(i+1)*39,230)}x.fill();wob(x,[[50,230],[46,120],[80,52],[128,36],[176,52],[210,120],[206,230]],{lw:8});x.fillStyle='#111';x.beginPath();x.ellipse(98,118,16,24,0,0,TAU);x.ellipse(158,118,16,24,0,0,TAU);x.fill();x.beginPath();x.ellipse(128,176,22,14,0,0,TAU);x.fill()});
 CG_TEX.skull=mk((x)=>{x.fillStyle='#14081c';x.beginPath();x.arc(128,128,110,0,TAU);x.fill();x.strokeStyle='#ffd400';x.lineWidth=10;x.stroke();x.imageSmoothingEnabled=false;pix(x,SKULL,44,44,14)});
 CG_TEX.golden=mk((x)=>{x.fillStyle='#ffd400';x.beginPath();x.arc(128,128,112,0,TAU);x.fill();x.strokeStyle='#fff';x.lineWidth=8;x.stroke();pix(x,TOAST,44,50,14,Object.assign({},PAL,{T:'#c8862a',t:'#fff1a0'}));x.fillStyle='#8a5a12';x.font='bold 34px Impact';x.textAlign='center';x.fillText('60',128,232)});
 CG_TEX.decoy=mk((x)=>{x.fillStyle='#f4f1e8';x.beginPath();x.arc(128,128,108,0,TAU);x.fill();x.strokeStyle='#888';x.lineWidth=8;x.stroke();x.fillStyle='#ccc';for(let i=0;i<10;i++){x.beginPath();x.arc(128+Math.cos(i/10*TAU)*50,128+Math.sin(i/10*TAU)*50,8,0,TAU);x.fill()}x.fillStyle='#ff3020';x.beginPath();x.arc(128,128,14,0,TAU);x.fill();x.fillStyle='#c8142a';x.font='bold 30px Impact';x.textAlign='center';x.fillText("DON'T",128,226)})}
{const g=placeMachine(CG,WING.crypt,3.7,-9.3,-Math.PI/2);const W=1.9,BZ=-.42;CG.BZ=BZ;
 const stone=new THREE.MeshStandardMaterial({map:stoneTex([44,38,48]),roughness:.9,normalMap:normalFromHeight(stoneHeight(),2)});stone.map.repeat.set(3,2);stone.normalMap.repeat.set(3,2);stone.map.wrapS=stone.map.wrapT=stone.normalMap.wrapS=stone.normalMap.wrapT=THREE.RepeatWrapping;
 const bk=box(W,1.5,.1,stone,0,1.6,BZ-.06,g);bk.receiveShadow=true;
 const sky=ctex(512,384,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#1a0630');gr.addColorStop(.6,'#3a1050');gr.addColorStop(1,'#120818');x.fillStyle=gr;x.fillRect(0,0,w,h);x.fillStyle='#fff6c8';x.shadowColor='#ffd400';x.shadowBlur=40;x.beginPath();x.arc(400,80,42,0,TAU);x.fill();x.shadowBlur=0;
  for(let i=0;i<60;i++){x.fillStyle=`rgba(255,255,255,${rand(.2,.8)})`;x.fillRect(rand(0,w),rand(0,h*.5),2,2)}
  x.fillStyle='#0c0414';for(let i=0;i<9;i++){const tx=i*60+rand(-10,10),th=rand(40,80);x.beginPath();x.roundRect(tx,h-th,40,th+10,[18,18,0,0]);x.fill()}x.fillRect(0,h-24,w,24);
  x.strokeStyle='rgba(255,43,214,.35)';x.lineWidth=3;for(let i=0;i<5;i++){x.beginPath();x.moveTo(0,h*.55+i*28);x.bezierCurveTo(w*.3,h*.5+i*30,w*.6,h*.62+i*24,w,h*.54+i*28);x.stroke()}});
 const skyM=new THREE.Mesh(new THREE.PlaneGeometry(W-.3,1.3),new THREE.MeshBasicMaterial({map:sky}));skyM.material.color.setScalar(.9);skyM.position.set(0,1.62,BZ-.005);skyM.userData.noAO=true;g.add(skyM);
 [-1,1].forEach(s=>{const sw=box(.16,1.5,.75,stone,s*(W/2-.0),1.6,BZ+.3,g);sw.castShadow=true});
 const roof=rbox(W+.2,.42,.95,painted(0x1a0b22,{rough:.35,clear:.8,metal:.3}),0,2.56,BZ+.32,g,.05);roof.castShadow=true;
 v4marquee(g,'CRYPT CRITTER GALLERY',"MR. TOASTY'S TOAST ZAPPER RANGE · 12 SHOTS · 3 TOKENS",{w:W+.1,h:.34,y:2.56,z:BZ+.8,col:'#FFD400',glow:'#ff2bd6'});
 CG_ROWS.forEach(r=>{const rod=cyl(.012,W-.2,M.brass,0,r.y-.02,BZ+.03,g,8);rod.rotation.z=Math.PI/2;box(W-.2,.05,.06,painted(0x2a1a10,{rough:.6}),0,r.y-.06,BZ+.02,g)});
 // candles along the bottom lip
 const cm=painted(0xf2ecd6,{rough:.7,clear:0});CG.flames=[];for(let i=0;i<7;i++){const x=-.78+i*.26;const h=rand(.06,.13);cyl(.018,h,cm,x,1.0+h/2,BZ+.08,g,8);const f=new THREE.Mesh(new THREE.ConeGeometry(.012,.04,6),neon(0xffa030,3));f.position.set(x,1.0+h+.02,BZ+.08);g.add(f);CG.flames.push(f)}
 box(W-.2,.12,.18,stone,0,.94,BZ+.06,g);
 // counter
 const ct=rbox(W,.95,.42,painted(0x2a0f3a,{rough:.3,clear:1,metal:.35}),0,.475,.42,g,.04);ct.castShadow=true;box(W+.02,.04,.44,M.gold,0,.96,.42,g);
 const felt=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,.36),M.felt);felt.rotation.x=-Math.PI/2;felt.position.set(0,.985,.42);g.add(felt);
 // toast zapper on a swivel
 CG.gun=new THREE.Group();CG.gun.position.set(0,1.12,.5);g.add(CG.gun);cyl(.025,.14,M.darkChrome,0,-.08,0,CG.gun,10);
 CG.gunBody=new THREE.Group();CG.gunBody.rotation.order='YXZ';CG.gun.add(CG.gunBody);
 rbox(.14,.11,.24,M.chrome,0,0,0,CG.gunBody,.03);[-.03,.03].forEach(x=>box(.018,.012,.16,M.black,x,.056,0,CG.gunBody));
 const bar=cyl(.022,.2,M.brass,0,.01,-.2,CG.gunBody,12);bar.rotation.x=Math.PI/2;const tip=cyl(.03,.03,neon(0xff2bd6,2.5),0,.01,-.3,CG.gunBody,12);tip.rotation.x=Math.PI/2;
 rbox(.05,.12,.06,M.black,0,-.09,.07,CG.gunBody,.015);box(.02,.03,.2,neon(0xffd400,2),0,.07,-.05,CG.gunBody);
 CG.flash=new THREE.Mesh(new THREE.SphereGeometry(.06,10,8),new THREE.MeshBasicMaterial({color:new THREE.Color(0xffe080).multiplyScalar(4),transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}));CG.flash.position.set(0,.01,-.34);CG.flash.userData.noAO=true;CG.gunBody.add(CG.flash);
 // crosshair
 CG.reticle=new THREE.Group();g.add(CG.reticle);const rm=neon(0x3cff9a,3);const ring=new THREE.Mesh(new THREE.TorusGeometry(.05,.005,6,28),rm);CG.reticle.add(ring);[[.07,0,.04,.006],[-.07,0,.04,.006],[0,.07,.006,.04],[0,-.07,.006,.04]].forEach(([x,y,w,h])=>box(w,h,.004,rm,x,y,0,CG.reticle));CG.reticle.position.z=BZ+.2;CG.reticle.userData.noAO=true;CG.rm=rm;
 // targets
 const geo=new THREE.PlaneGeometry(1,1);geo.translate(0,.5,0);
 for(let r=0;r<3;r++)for(let k=0;k<3;k++){const grp=new THREE.Group();grp.position.set(-.8+k*.6+r*.2,CG_ROWS[r].y,BZ+.06);g.add(grp);const mat=new THREE.MeshStandardMaterial({map:CG_TEX.bat,transparent:true,alphaTest:.5,side:THREE.DoubleSide,roughness:.6,emissive:0xffffff,emissiveMap:CG_TEX.bat,emissiveIntensity:.55});const pl=new THREE.Mesh(geo,mat);grp.add(pl);const peg=box(.02,.06,.02,M.brass,0,-.02,0,grp);
  const t={g:grp,pl,mat,row:r,type:'bat',up:1,down:false,downT:0};CG.targets.push(t);cgRetype(t,true)}
 // side lamps
 [-1,1].forEach(s=>{const l=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),neon(0xffa030,2.4));l.position.set(s*(W/2-.12),2.25,BZ+.6);g.add(l)});
 CG.screen=ledScreen(CG,256,96,.56,.21,g,-.5,.62,.635);
 shadowy(g);blob(W+.5,1.6,0,.1,g);
 CG.screenPoint=()=>CG.L(CG.cu,CG.cv,BZ+.3);CG.worldPos=CG.L(0,1.4,0);
 CG.view={pos:CG.L(0,1.72,2.15),look:CG.L(0,1.68,BZ)};CG.target.p=CG.L(0,1.2,1.05);CG.target.r=2.6;footprint(CG,-W/2-.05,W/2+.05,BZ-.12,.66)}
function cgRetype(t,initial){const r=Math.random();t.type=r<.07?'golden':r<.2?'decoy':r<.38?'skull':r<.7?'bat':'ghoul';if(initial&&t.type==='golden')t.type='bat';const T=CG_TYPES[t.type];t.mat.map=t.mat.emissiveMap=CG_TEX[T.draw];t.mat.needsUpdate=true;t.pl.scale.set(T.w,T.w,1);t.down=false;t.up=1;t.g.rotation.x=0}
CG.action=function(){const g=CG;if(g.state==='idle'||g.state==='over'){if(!charge(3,'The Critter Gallery'))return;g.state='play';g.shots=12;g.time=30;g.score=0;g.streak=0;g.hits=0;g.last='';g.targets.forEach(t=>cgRetype(t));SFX.bell();g.dirty=true;return}
 if(g.state!=='play'||g.cool>0||g.shots<=0)return;g.fire()};
CG.fire=function(){const g=CG;g.cool=.22;g.shots--;g.recoil=1;
 const rad=isTouch?.15:.11;let hit=null,bd=1e9;for(const t of g.targets){if(t.down)continue;const T=CG_TYPES[t.type];const cx=t.g.position.x,cy=t.g.position.y+T.w/2;const d=Math.hypot(g.cu-cx,g.cv-cy);if(d<Math.max(rad,T.w*.55)&&d<bd){bd=d;hit=t}}
 if(!FASTSIM){SFX.shot();g.flash.material.opacity=1;flashAt(g.L(0,1.2,.1),0xffe080,6)}
 if(hit){const T=CG_TYPES[hit.type];hit.down=true;hit.downT=1.1;let p=T.pts;
  if(p>0){g.streak++;g.hits++;if(g.streak>=6)p+=10;else if(g.streak>=3)p+=5;if(!FASTSIM){SFX.ping();const at=g.L(hit.g.position.x,hit.g.position.y+.1,g.BZ+.1);burst(at,hit.type==='golden'?0xffd400:0xff2bd6,hit.type==='golden'?50:22,1.2);popText(at,`+${p}`,hit.type==='golden'?'#FFD400':'#ff2bd6');if(hit.type==='golden'){SFX.golden();shake=Math.max(shake,.25)}}}
  else{g.streak=0;if(!FASTSIM){SFX.beep();msg("CRITTER GALLERY: you zapped the smoke detector. It's very upset. -30",'#ff3020');glitch(.4)}}
  g.score=Math.max(0,g.score+p);g.last=hit.type==='decoy'?'SMOKE DETECTOR! -30':`${T.draw.toUpperCase()} +${p}`}
 else{g.streak=0;if(!FASTSIM)SFX.thunkMiss();g.last='MISS'}
 g.dirty=true};
function cgPay(s){return s>=420?8:s>=340?6:s>=280?4:s>=220?3:s>=170?2:s>=120?1:0}
CG.finish=function(){const g=CG;g.state='over';const pay=cgPay(g.score);g.best=Math.max(g.best,g.score);g.last=`SCORE ${g.score} · +${pay}`;
 if(!FASTSIM){if(pay>=5){SFX.fanfare()}else if(pay===0)SFX.lose()}
 stubs(pay,g,pay>=5?`CRITTER GALLERY: ${g.score} points! +${pay} Stubs`:`CRITTER GALLERY: ${g.score} points. +${pay}`,'#FFD400',g.L(0,1.6,.2));if(g.score>=300)bonusCard('crypt',.4,g.L(0,1.6,.2));else bonusCard('crypt',.04,g.L(0,1.6,.2));g.dirty=true};
CG.aim=function(dx,dy=0){CG.cu=clamp(CG.cu+dx*.045,-.85,.85);CG.cv=clamp(CG.cv-dy*.045,1.2,2.2)};
CG.key=function(k){};
CG.update=function(dt){const g=CG;const now=performance.now()/1000;
 if(play.machine==='critter'&&!play.tween){const K=play.keys;const v=1.1*dt;if(K['a']||K['arrowleft'])g.cu-=v;if(K['d']||K['arrowright'])g.cu+=v;if(K['w']||K['arrowup'])g.cv+=v;if(K['s']||K['arrowdown'])g.cv-=v;g.cu=clamp(g.cu,-.85,.85);g.cv=clamp(g.cv,1.2,2.2)}
 const active=g.state==='play'||!FASTSIM;
 if(active)for(const t of g.targets){const R=CG_ROWS[t.row];const T=CG_TYPES[t.type];t.g.position.x+=R.v*T.sp*(g.state==='play'?1:.5)*dt;if(t.g.position.x>.95){t.g.position.x-=1.9;if(!t.down)cgRetype(t)}if(t.g.position.x<-.95){t.g.position.x+=1.9;if(!t.down)cgRetype(t)}
  if(t.down){t.g.rotation.x=Math.max(-1.45,t.g.rotation.x-dt*9);t.downT-=dt;if(t.downT<=0)cgRetype(t)}
  t.g.visible=Math.abs(t.g.position.x)<.86}
 if(g.state==='play'){g.time-=dt;g.cool=Math.max(0,g.cool-dt);if(g.time<=0||(g.shots<=0&&g.cool<=0)){g.finish()}g.dirty=true}
 g.recoil=Math.max(0,g.recoil-dt*7);
 if(!FASTSIM){g.reticle.position.x=g.cu;g.reticle.position.y=g.cv;g.reticle.visible=g.state==='play'||play.machine==='critter';g.reticle.rotation.z=now*.8;
  const d=new THREE.Vector3(g.cu,g.cv,g.BZ).sub(g.gun.position);g.gunBody.rotation.y=Math.atan2(-d.x,-d.z);g.gunBody.rotation.x=Math.atan2(d.y,Math.hypot(d.x,d.z))+g.recoil*.25;g.gunBody.position.z=g.recoil*.04;
  g.flash.material.opacity=Math.max(0,g.flash.material.opacity-dt*12);g.flames.forEach((f,i)=>f.scale.y=1+Math.sin(now*15+i*2.1)*.25)}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.08||g.ta>.5){g.ta=0;g.dirty=false;g.draw()}};
CG.draw=function(){const g=CG,x=g.screen.t.userData.x;x.fillStyle='#0c0612';x.fillRect(0,0,256,96);x.textAlign='center';
 if(g.state==='play'){x.font='bold 22px monospace';x.fillStyle='#FFD400';x.fillText(`SCORE ${g.score}`,128,30);x.font='bold 14px monospace';x.fillStyle='#ff2bd6';x.fillText(`SHOTS ${g.shots} · TIME ${Math.ceil(g.time)} · STREAK ${g.streak}`,128,56);x.fillStyle='#3cff9a';x.fillText(g.last,128,80)}
 else{x.font='bold 20px monospace';x.fillStyle='#FFD400';x.fillText(g.state==='over'?g.last:'CLICK: 3 TOKENS',128,34);x.font='bold 12px monospace';x.fillStyle='#f2ecd6';x.fillText('BAT/GHOUL 10 · SKULL 25 · GOLD 60',128,60);x.fillStyle='#ff3020';x.fillText("SMOKE DETECTOR -30 · DON'T",128,80)}
 scan(x,256,96);g.screen.t.needsUpdate=true};
CG.enter=()=>{CG.dirty=true;msg("CRITTER GALLERY: zap bats, ghouls and skulls with Mr. Toasty's zapper. Streaks add bonus points. Leave the smoke detectors alone.",'#FFD400')};

// ---------------------------------------------------------------- MONDAY MORNING DERBY (derby race + rhythm shifting · Monday Motors Garage)
const MD_RIV=[{n:'YOU',c:0xffd400},{n:'MR. TOASTY',c:0x1a1a1a},{n:'FAT COTY',c:0xff5a00},{n:'YELLOW BLANKEY',c:0x6ad8ff}];
const MD_BPM=126,MD_BEAT=60/MD_BPM;
const MD=newMachine({id:'derby',name:'MONDAY MORNING DERBY',cost:3,state:'idle',t:0,prog:[0,0,0,0],vel:[0,0,0,0],imp:0,ai:[],order:[],nextBeat:0,beats:[],combo:0,best:0,stallT:0,last:'',turbo:0,perf:0,good:0,miss:0,
 help:'CLICK / SPACE: 3 Tokens · then CLICK on the beat as each note hits the line to shift up · PERFECT shifts boost more · E / Q step back'});
{const g=placeMachine(MD,WING.kart,-3.7,-10.6,Math.PI/2);const W=2.0;
 const body=painted(0x1a1a1e,{rough:.35,clear:.8,metal:.5});
 const back=rbox(W,1.9,.3,body,0,1.75,-.32,g,.05);back.castShadow=back.receiveShadow=true;
 // track board (tilted)
 MD.board=new THREE.Group();MD.board.position.set(0,1.62,-.04);MD.board.rotation.x=-.22;g.add(MD.board);
 const tt=ctex(1024,512,(x,w,h)=>{x.fillStyle='#2a2a2e';x.fillRect(0,0,w,h);for(let i=0;i<4;i++){const y=60+i*110;x.fillStyle=i%2?'#3a3a40':'#34343a';x.fillRect(0,y,w,100);x.strokeStyle='#ffd400';x.setLineDash([30,24]);x.lineWidth=4;x.beginPath();x.moveTo(0,y+100);x.lineTo(w,y+100);x.stroke();x.setLineDash([]);
   x.fillStyle='#fff';x.font='bold 30px Impact';x.textAlign='left';x.fillText(MD_RIV[3-i].n,16,y+62)}
  for(let j=0;j<10;j++)for(let k=0;k<2;k++){x.fillStyle=(j+k)%2?'#fff':'#111';x.fillRect(w-70+k*24,60+j*44,24,44)}
  x.fillStyle='#ffd400';x.font='bold 40px Impact';x.textAlign='center';x.fillText('MONDAY MORNING DERBY · LAP OF ERRANDS',w/2,40);
  x.fillStyle='rgba(255,90,0,.6)';x.font='bold 26px Impact';x.fillText('START',120,h-12);x.fillText('FINISH',w-58,h-12)});
 const tp=new THREE.Mesh(new THREE.PlaneGeometry(1.9,.95),new THREE.MeshStandardMaterial({map:tt,roughness:.6,emissive:0xffffff,emissiveMap:tt,emissiveIntensity:.2}));MD.board.add(tp);
 MD.trucks=MD_RIV.map((r,i)=>{const tr=makeTruck(.17,{driver:true,mat:painted(r.c,{rough:.3,clear:1,metal:.4})});tr.position.set(-.68,.475-(110+(3-i)*110)/512*.95,.012);tr.rotation.set(Math.PI/2,0,0);tr.scale.setScalar(.95);MD.board.add(tr);return tr});
 // start lights tree
 MD.lights=[];for(let i=0;i<4;i++){const l=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),new THREE.MeshBasicMaterial({color:0x220000}));l.position.set(-.18+i*.12,2.55,-.15);g.add(l);MD.lights.push(l)}
 rbox(.56,.12,.08,M.black,0,2.55,-.2,g,.02);
 v4marquee(g,'MONDAY MORNING DERBY','SHIFT ON THE BEAT · BEAT THE ERRAND RUSH · 3 TOKENS',{w:W,h:.32,y:2.86,z:-.16,col:'#FFD400',glow:'#ff5a00',subCol:'#ffffff',bulbs:[0xffd400,0xff5a00,0xffffff]});
 rbox(W+.04,.38,.24,body,0,2.86,-.3,g,.04);
 // console
 const con=rbox(W,.92,.5,painted(0xffd400,{rough:.35,clear:.9}),0,.46,.3,g,.04);con.castShadow=true;box(W+.02,.03,.52,M.black,0,.935,.3,g);
 const haz=ctex(256,32,(x,w,h)=>{for(let i=-2;i<20;i++){x.fillStyle=i%2?'#111':'#ffd400';x.beginPath();x.moveTo(i*16,h);x.lineTo(i*16+16,0);x.lineTo(i*16+32,0);x.lineTo(i*16+16,h);x.fill()}});const hz=new THREE.Mesh(new THREE.PlaneGeometry(W,.08),new THREE.MeshStandardMaterial({map:haz,roughness:.5}));hz.position.set(0,.06,.552);g.add(hz);
 MD.screen=ledScreen(MD,512,128,1.0,.25,g,-.25,.66,.552);
 MD.btn=v4btn(g,0x3cff9a,.62,.96,.36,.07);
 const sh=new THREE.Group();sh.position.set(.82,.95,.3);g.add(sh);cyl(.012,.22,M.chrome,0,.11,0,sh,8);const kn=new THREE.Mesh(new THREE.SphereGeometry(.035,12,10),M.black);kn.position.y=.23;sh.add(kn);MD.stick=sh;
 shadowy(g);blob(W+.5,1.4,0,0,g);
 MD.screenPoint=()=>MD.L(0,1.6,0);MD.worldPos=MD.L(0,1.4,0);
 MD.view={pos:MD.L(0,1.72,2.05),look:MD.L(0,1.5,-.1)};MD.target.p=MD.L(0,1.2,1.0);MD.target.r=2.7;footprint(MD,-W/2-.05,W/2+.05,-.5,.58)}
MD.action=function(){const g=MD;if(g.state==='idle'||g.state==='over'){if(!charge(3,'The Monday Morning Derby'))return;g.state='count';g.t=0;g.prog=[0,0,0,0];g.vel=[0,0,0,0];g.imp=0;g.combo=0;g.order=[];g.perf=g.good=g.miss=0;g.turbo=0;g.stallT=0;
  g.ai=[0,1,2,3].map(i=>({base:rand(.062,.074),wob:rand(0,9),surge:0}));g.beats=[];g.nextBeat=1.8;g.last='READY...';g.dirty=true;return}
 if(g.state!=='race')return;g.shift()};
MD.shift=function(){const g=MD;let best=null,bd=9;for(const b of g.beats){if(b.hit)continue;const d=Math.abs(b.t-g.t);if(d<bd){bd=d;best=b}}
 g.stick.rotation.x=-.6;
 if(best&&bd<.06){best.hit=1;g.imp+=.036;g.combo++;g.perf++;g.last='PERFECT SHIFT!';if(!FASTSIM)SFX.shift(2)}
 else if(best&&bd<.13){best.hit=1;g.imp+=.022;g.combo++;g.good++;g.last='GOOD SHIFT';if(!FASTSIM)SFX.shift(1)}
 else{g.combo=0;g.miss++;g.stallT=.45;g.last='STALLED!';if(!FASTSIM)SFX.stall()}
 if(g.combo>0&&g.combo%8===0){g.turbo=1.2;g.imp+=.03;g.last='TURBO TOAST!';if(!FASTSIM){SFX.vroom();burst(g.L(0,1.6,0),0xff5a00,30,1)}}
 g.dirty=true};
MD.update=function(dt){const g=MD;const now=performance.now()/1000;
 if(g.state==='count'||g.state==='race'){g.t+=dt;
  // beats: notes spawn a fixed time ahead
  while(g.nextBeat<g.t+2.0){g.beats.push({t:g.nextBeat,hit:0});g.nextBeat+=MD_BEAT}
  g.beats=g.beats.filter(b=>b.t>g.t-.4);
  if(g.state==='count'){const n=Math.floor(g.t/.6);g.lights.forEach((l,i)=>l.material.color.set(i<3?(i<n?0xff2010:0x220000):(n>=3?0x20ff40:0x002200)).multiplyScalar(i<n||n>=3&&i===3?3:1));if(n!==g.cn){g.cn=n;if(!FASTSIM&&n>0&&n<=3)SFX.startLight(n===3)}if(g.t>=1.8){g.state='race';g.last='GO!';g.dirty=true}}
  if(g.state==='race'){
   const pv=(g.stallT>0?.004:.022)+(g.turbo>0?.05:0);g.stallT=Math.max(0,g.stallT-dt);g.turbo=Math.max(0,g.turbo-dt);
   const take=Math.min(g.imp,dt*.22);g.imp-=take;
   g.prog[0]+=pv*dt+take;
   for(let i=1;i<4;i++){const a=g.ai[i];if(Math.random()<dt*.25)a.surge=rand(.6,1.6);a.surge=Math.max(0,a.surge-dt);g.prog[i]+=(a.base*(1+.25*Math.sin(g.t*1.3+a.wob))+(a.surge>0?.03:0))*dt}
   for(let i=0;i<4;i++)if(g.prog[i]>=1&&!g.order.includes(i)){g.order.push(i);if(i===0&&!FASTSIM)SFX.bell()}
   if(g.order.includes(0)||g.t>40){for(const i of [0,1,2,3].sort((a,b)=>g.prog[b]-g.prog[a]))if(!g.order.includes(i))g.order.push(i);g.finish()}
   g.dirty=true}}
 else if(!FASTSIM){// attract: trucks idle-roll
  for(let i=0;i<4;i++){g.prog[i]=g.state==='over'?g.prog[i]:(.5+.45*Math.sin(now*.4+i*1.7))*.15}}
 if(!FASTSIM){g.trucks.forEach((tr,i)=>{tr.position.x=-.68+clamp(g.prog[i],0,1.05)*1.4;tr.position.z=.012+Math.abs(Math.sin(now*14+i))*.004*(g.state==='race'?1:0)});g.stick.rotation.x=lerp(g.stick.rotation.x,0,Math.min(1,dt*8));
  if(g.state!=='count'&&g.state!=='race'){const st=Math.floor(now*3)%5;g.lights.forEach((l,i)=>l.material.color.set(i===st?0xffd400:0x111100).multiplyScalar(i===st?2.5:1))}}
 g.ta=(g.ta||0)+dt;if(g.dirty&&g.ta>.033||g.ta>.5){g.ta=0;g.dirty=false;g.draw()}};
function mdPay(place){return [4,2,1,0][place]}
MD.finish=function(){const g=MD;g.state='over';const place=g.order.indexOf(0);const pay=mdPay(place);g.best=Math.max(g.best,4-place);
 g.last=['1ST PLACE!','2ND PLACE','3RD PLACE','4TH · STUCK IN TRAFFIC'][place]+` +${pay}`;
 if(!FASTSIM){if(place===0){SFX.fanfare();burst(g.L(.7,1.6,0),0xffd400,50,1.3)}else if(place===3)SFX.lose()}
 stubs(pay,g,place===0?`MONDAY MORNING DERBY: you won the errand rush! +${pay} Stubs`:`MONDAY MORNING DERBY: ${['1st','2nd','3rd','4th'][place]} place. +${pay}`,'#FFD400',g.L(0,1.6,.1));if(place===0)bonusCard('kart',.15,g.L(0,1.6,.1));g.dirty=true};
MD.draw=function(){const g=MD,x=g.screen.t.userData.x,W=512,H=128;x.fillStyle='#0b0a0f';x.fillRect(0,0,W,H);
 if(g.state==='count'||g.state==='race'){// rhythm lane: notes scroll right->left to the hit line at x=70
  x.fillStyle='#1a1a20';x.fillRect(0,40,W,48);const hx=70,pps=200;x.fillStyle='rgba(60,255,154,.25)';x.fillRect(hx-.13*pps,40,.26*pps,48);x.fillStyle='rgba(60,255,154,.55)';x.fillRect(hx-.06*pps,40,.12*pps,48);x.fillStyle='#fff';x.fillRect(hx-2,36,4,56);
  for(const b of g.beats){const bx=hx+(b.t-g.t)*pps;if(bx<-20||bx>W+20)continue;x.fillStyle=b.hit?'#3cff9a':'#FFD400';x.beginPath();x.arc(bx,64,b.hit?8:14,0,TAU);x.fill();if(!b.hit){x.fillStyle='#000';x.font='bold 12px Impact';x.textAlign='center';x.fillText('▲',bx,69)}}
  x.textAlign='left';x.font='bold 20px monospace';x.fillStyle='#FFD400';x.fillText(g.state==='count'?'GET READY...':g.last,10,26);
  x.textAlign='right';x.fillStyle='#ff5a00';x.fillText(`COMBO ${g.combo}`,W-10,26);
  const place=[0,1,2,3].sort((a,b)=>g.prog[b]-g.prog[a]).indexOf(0);x.font='bold 16px monospace';x.fillStyle='#fff';x.fillText(`POSITION ${place+1}/4 · ${Math.round(clamp(g.prog[0],0,1)*100)}%`,W-10,114);
  x.textAlign='left';x.fillStyle='#3cff9a';x.fillText(`PERFECT ${g.perf} · GOOD ${g.good}`,10,114)}
 else{x.textAlign='center';x.font='bold 30px Impact';x.fillStyle='#FFD400';x.fillText(g.state==='over'?g.last:'CLICK: 3 TOKENS TO RACE',W/2,52);x.font='bold 16px monospace';x.fillStyle='#fff';x.fillText('1ST 4 · 2ND 2 · 3RD 1 · CLICK ON THE BEAT TO SHIFT',W/2,92)}
 scan(x,W,H);g.screen.t.needsUpdate=true};
MD.enter=()=>{MD.dirty=true;msg('MONDAY MORNING DERBY: race the errand rush. Click as each beat crosses the line. Miss and you stall.','#ff5a00')};
