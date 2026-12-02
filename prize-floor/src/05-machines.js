
// ================= NON-PUSHER MACHINES =================
function charge(n,what){if(S.tokens<n){SFX.deny();msg(`${what} wants ${n} Tokens. Uncle Crust can help (lobby).`);return false}S.tokens-=n;hud();markSave();return true}
function stubs(n,m,label,col='#FFD400',at=null){S.stubs+=n;S.stats.paid+=n;S.stats.plays[m.id]=(S.stats.plays[m.id]||0)+1;hud();markSave();if(n>0&&!FASTSIM){const p=at||m.screenPoint();popText(p,`+${n}`,col);burst(p,new THREE.Color(col).getHex(),Math.min(12+n*3,60),1.1);SFX.pay(n);if(n>=8)flashAt(p,new THREE.Color(col).getHex(),30)}if(label)msg(label,col)}
function placeMachine(m,w,x,z,ry){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=ry;w.g.add(g);g.updateMatrixWorld(true);m.g=g;m.w=w;m.wing=w.id;
 const L=(a,b,c)=>new THREE.Vector3(a,b,c).applyMatrix4(g.matrixWorld);m.L=L;m.worldPos=L(0,1,0);MACHINES[m.id]=m;
 m.target={p:L(0,1.2,.7),r:2.6,label:`E · Play ${m.name} (${m.cost} Token${m.cost>1?'s':''})`};return g}
// generic upright cabinet with lit marquee, bezel screen, control panel, coin door, side art
function cabinet(m,{w=.9,h=1.95,d=.8,body,accent,sideTex=null,screenW=512,screenH=384,marquee,sub='',slant=.18}){const g=m.g;const acc=neon(accent,2.6);
 const b=rbox(w,h-.35,d,body,0,(h-.35)/2,0,g,.05);b.castShadow=b.receiveShadow=true;
 rbox(w+.04,.36,d*.7,body,0,h-.17,-.1,g,.05).castShadow=true;
 [-1,1].forEach(s=>box(.012,h-.35,d+.01,acc,s*(w/2+.006),(h-.35)/2,0,g));
 const mt=makeSign(marquee,{w:1024,h:256,size:150,col:m.w.col,glow:m.w.glow,bg:'#05040a',sub,subCol:'#ffffff'});const mp=new THREE.Mesh(new THREE.PlaneGeometry(w-.06,.3),new THREE.MeshBasicMaterial({map:mt}));mp.material.color.setScalar(1.7);mp.position.set(0,h-.17,d*.25+.005);g.add(mp);
 chaseFrame(g,w-.02,.34,{z:d*.25+.01,y:h-.17,size:.012,cols:[accent,0xffffff,0xffd400]});
 const scr=ctex(screenW,screenH,()=>{});const sm=new THREE.Mesh(new THREE.PlaneGeometry(w-.16,(w-.16)*screenH/screenW),new THREE.MeshBasicMaterial({map:scr}));sm.material.color.setScalar(1.25);
 const sg=new THREE.Group();sg.position.set(0,h-.75,d/2+.085);sg.rotation.x=-.12;g.add(sg);rbox(w-.06,(w-.16)*screenH/screenW+.1,.06,M.black,0,0,-.03,sg,.02);sm.position.z=.005;sg.add(sm);
 const cp=new THREE.Group();cp.position.set(0,h-1.18,d/2+.08);cp.rotation.x=-slant-.5;g.add(cp);rbox(w,.06,.32,M.black,0,0,0,cp,.02);
 [[.15,0xff2bd6],[.27,0x00f0ff],[-.15,0xffd400]].forEach(([bx,c])=>{const bt=cyl(.03,.03,neon(c,2),bx,.04,0,cp,16);cyl(.04,.02,M.chrome,bx,.025,0,cp,16)});
 cyl(.012,.09,M.chrome,-.28,.07,0,cp,8);const ball=new THREE.Mesh(new THREE.SphereGeometry(.03,12,10),neon(accent,1.4));ball.position.set(-.28,.12,0);cp.add(ball);
 rbox(w*.5,.38,.04,M.brushed,0,.42,d/2+.01,g,.02);box(.03,.1,.02,M.black,-.06,.5,d/2+.035,g);box(.08,.025,.02,neon(0xff3020,2),-.06,.38,d/2+.035,g);box(.03,.1,.02,M.black,.06,.5,d/2+.035,g);
 if(sideTex)[-1,1].forEach(s=>{const sp=new THREE.Mesh(new THREE.PlaneGeometry(d*.9,h*.55),new THREE.MeshStandardMaterial({map:sideTex,roughness:.4,emissive:0xffffff,emissiveMap:sideTex,emissiveIntensity:.15}));sp.position.set(s*(w/2+.013),h*.5,0);sp.rotation.y=s*Math.PI/2;g.add(sp)});
 blob(w+.7,d+.7,0,0,g);m.screen=scr;m.scrMesh=sm;m.screenPoint=()=>sm.localToWorld(new THREE.Vector3(0,0,.05));
 m.view={pos:m.L(0,h-.62,d/2+.85),look:m.L(0,h-.8,0)};
 const a=m.L(-w/2-.05,0,-d/2-.05),bb=m.L(w/2+.05,0,d/2+.05);block(Math.min(a.x,bb.x),Math.max(a.x,bb.x),Math.min(a.z,bb.z),Math.max(a.z,bb.z));return g}
function scan(x,W,H,a=.22){x.fillStyle=`rgba(0,0,0,${a})`;for(let y=0;y<H;y+=3)x.fillRect(0,y,W,1)}

// ---------- TOAST-O-MATIC (crypt) ----------
const TM={id:'toastomatic',name:'TOAST-O-MATIC',cost:2,state:'idle',heat:0,speed:1,tokens:[],result:'',slices:[],gaugeDirty:true,help:'CLICK / SPACE: insert 2 Tokens, then POP at GOLDEN · E / Q step back'};
{const g=placeMachine(TM,WING.crypt,4.0,-5.6,-Math.PI/2);
 rbox(1.2,.9,.9,painted(0x1a0f22,{rough:.3,clear:1,metal:.3}),0,.45,0,g,.06);box(1.22,.06,.92,M.gold,0,.92,0,g);
 const body=rbox(1.1,.85,.75,M.chrome,0,1.38,0,g,.14);rbox(1.06,.3,.71,M.chrome,0,1.93,0,g,.12);box(1.1,.04,.75,M.gold,0,1.8,0,g);
 [-.2,.2].forEach(x=>box(.09,.02,.5,M.black,x,2.085,0,g));
 TM.slices=[-.2,.2].map(x=>{const s=new THREE.Mesh(new RoundedBoxGeometry(.05,.36,.42,2,.02),new THREE.MeshStandardMaterial({color:0xe8c080,roughness:.8}));s.position.set(x,1.98,0);g.add(s);return s});
 TM.gauge=ctex(256,160,()=>{});const gm=new THREE.Mesh(new THREE.PlaneGeometry(.8,.5),new THREE.MeshBasicMaterial({map:TM.gauge}));gm.position.set(0,1.4,.402);g.add(gm);rbox(.88,.58,.03,M.gold,0,1.4,.38,g,.012);
 TM.lever=rbox(.16,.1,.24,M.plasticY,.62,1.55,0,g,.03);
 box(.9,.08,.4,M.darkChrome,0,.98,.55,g);box(.9,.18,.04,M.chrome,0,1.05,.75,g);
 [-1,1].forEach(s=>{const c=cyl(.03,.02,neon(0xff5a00,3),s*.3,1.82,.38,g,12);c.rotation.x=Math.PI/2});
 const s=signMesh(makeSign('TOAST-O-MATIC',{size:100,col:'#FFD400',glow:'#ff5a00',sub:'GOLD ONLY · 2 TOKENS · POP IT AT GOLDEN'}),1.7,.38);s.position.set(0,2.6,0);g.add(s);
 shadowy(g);blob(1.8,1.5,0,0,g);TM.screenPoint=()=>gm.localToWorld(new THREE.Vector3(0,.3,.1));
 TM.view={pos:TM.L(0,2.05,1.65),look:TM.L(0,1.55,0)};const a=TM.L(-.65,0,-.5),b=TM.L(.65,0,.5);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
const TM_ZONES=[{to:.5,name:'RAW',pay:1,col:'#cbbcd9'},{to:.7,name:'WARM',pay:4,col:'#f6d36b'},{to:.8,name:'GOLDEN',pay:12,col:'#FFD400'},{to:.88,name:'CRISPY',pay:5,col:'#ff9a40'},{to:1.01,name:'BURNT',pay:0,col:'#ff5a00'}];
function tmZone(h){return TM_ZONES.find(z=>h<z.to)}
TM.draw=function(){const x=TM.gauge.userData.x,w=256,h=160;x.fillStyle='#0b0a0f';x.fillRect(0,0,w,h);const cx=128,cy=140,R=110;
 let prev=0;TM_ZONES.forEach(z=>{const a1=Math.PI+Math.min(z.to,1)*Math.PI;x.strokeStyle=z.col;x.lineWidth=22;x.beginPath();x.arc(cx,cy,R-12,Math.PI+prev*Math.PI,a1);x.stroke();prev=Math.min(z.to,1)});
 const a=Math.PI+TM.heat*Math.PI;x.strokeStyle='#fff';x.lineWidth=5;x.beginPath();x.moveTo(cx,cy);x.lineTo(cx+Math.cos(a)*(R-4),cy+Math.sin(a)*(R-4));x.stroke();
 x.fillStyle='#ff2bd6';x.beginPath();x.arc(cx,cy,9,0,TAU);x.fill();
 x.textAlign='center';x.font='bold 22px monospace';x.fillStyle='#fff';x.fillText(TM.state==='heating'?'CLICK TO POP!':TM.state==='idle'?(TM.result||'CLICK: 2 TOKENS'):TM.result,cx,cy-46);scan(x,w,h,.25);TM.gauge.needsUpdate=true};
const tokenGeo=new THREE.CylinderGeometry(.05,.05,.012,20);
TM.action=function(){if(TM.state==='idle'||TM.state==='done'){if(!charge(2,'The Toast-O-Matic'))return;TM.state='heating';TM.heat=0;TM.speed=rand(.85,1.2);TM.slices.forEach(s=>{s.position.y=1.98;s.material.color.set(0xe8c080)});TM.lever.position.y=1.25;SFX.heat();return}if(TM.state==='heating')tmPop()};
function tmPop(){const z=tmZone(TM.heat);TM.state='done';TM.result=`${z.name}! +${z.pay}`;SFX.pop();TM.lever.position.y=1.55;
 let pay=z.pay;if(z.name==='BURNT'){SFX.burnt();msg('BURNT! The Toast-O-Matic sheds a single crumb of pity.','#ff5a00');pay=1;TM.result='BURNT! +1 PITY'}
 if(z.name==='GOLDEN'){SFX.golden();glitch(.5);S.stats.golden++;if(Math.random()<.25){S.tokens+=1;msg('...and a Token rattled out of the crust slot. +1 Token')}}
 S.stats.toasts++;stubs(pay,TM,z.name==='GOLDEN'?'GOLDEN TOAST! The crypt nods approvingly. +12 Stubs':null,z.col);
 const n=z.name==='GOLDEN'?9:Math.max(1,Math.round(pay/2));for(let i=0;i<n;i++){const m=new THREE.Mesh(tokenGeo,M.gold);m.position.set(rand(-.25,.25),2.1,0);TM.g.add(m);TM.tokens.push({m,v:new THREE.Vector3(rand(-.4,.4),rand(1.8,2.6),rand(.6,1.1)),life:2.5,spin:rand(5,12)})}
 setTimeout(()=>{if(TM.state==='done'){TM.state='idle';TM.gaugeDirty=true}},1400);TM.gaugeDirty=true}
TM.update=function(dt){if(TM.state==='heating'){const prev=TM.heat;TM.heat+=dt*(.22+TM.heat*.55)*TM.speed;TM.gaugeDirty=true;
  const c=new THREE.Color(0xe8c080).lerp(new THREE.Color(0x3a1d08),clamp((TM.heat-.55)/.45,0,1));TM.slices.forEach(s=>{s.position.y=1.98-Math.min(.16,TM.heat*.3);s.material.color.copy(c)});
  if(Math.floor(prev*10)!==Math.floor(TM.heat*10)&&camera.position.distanceTo(TM.worldPos)<6)SFX.tick();if(TM.heat>=1){TM.heat=1;tmPop()}}
 else if(TM.state==='done'){TM.slices.forEach(s=>{s.position.y=Math.min(2.2,s.position.y+dt*3)})}
 for(let i=TM.tokens.length-1;i>=0;i--){const t=TM.tokens[i];t.v.y-=9.8*dt;t.m.position.addScaledVector(t.v,dt);t.m.rotation.x+=t.spin*dt;if(t.m.position.y<1.02&&t.v.y<0){t.m.position.y=1.02;t.v.y*=-.35;t.v.x*=.6;t.v.z*=.3;if(Math.abs(t.v.y)>.3)SFX.clink(.3)}if(t.m.position.z>.7){t.m.position.z=.7;t.v.z*=-.3}t.life-=dt;if(t.life<0){TM.g.remove(t.m);TM.tokens.splice(i,1)}}
 if(TM.gaugeDirty){TM.gaugeDirty=false;TM.draw()}};
TM.enter=()=>{TM.gaugeDirty=true;msg('TOAST-O-MATIC: pop the toast when the needle hits GOLDEN.')};

// ---------- EXIT DROP (no signal) ----------
const ED={id:'exitdrop',name:'EXIT DROP',cost:2,ball:null,t:0,carX:0,help:'CLICK / SPACE: drop the ball (2 Tokens) — time it into the static TV · E / Q step back',pegs:[],bins:[1,1,3,8,3,1,1],last:''};
{const g=placeMachine(ED,WING.signal,3.95,-7.1,-Math.PI/2);const W=.9,H=2.45,D=.6;
 const body=painted(0x0c0e14,{rough:.25,clear:1,metal:.4});rbox(W+.2,H,.25,body,0,H/2,-.175,g,.06).castShadow=true;rbox(W+.2,.62,D,body,0,.31,0,g,.05).castShadow=true;[-1,1].forEach(s=>{const sg=box(.01,1.7,D-.05,M.glass,s*(W/2+.06),1.45,0,g);sg.userData.noAO=true});
 [-1,1].forEach(s=>rbox(.06,H,D+.04,M.chrome,s*(W/2+.1),H/2,0,g,.02));
 const back=ctex(256,512,(x,w,h)=>{const gr=x.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#02060c');gr.addColorStop(1,'#0a1420');x.fillStyle=gr;x.fillRect(0,0,w,h);x.strokeStyle='rgba(0,240,255,.12)';for(let i=0;i<w;i+=16){x.beginPath();x.moveTo(i,0);x.lineTo(i,h);x.stroke()}for(let j=0;j<h;j+=16){x.beginPath();x.moveTo(0,j);x.lineTo(w,j);x.stroke()}
  x.textAlign='center';x.font='bold 26px Impact';ED.bins.forEach((v,i)=>{const cx=(i+.5)*w/7;x.fillStyle=v>=8?'#FFD400':v>=3?'#00f0ff':'#ff2bd6';x.fillText(v,cx,h-14)})});
 const bp=new THREE.Mesh(new THREE.PlaneGeometry(W,1.6),new THREE.MeshStandardMaterial({map:back,emissive:0xffffff,emissiveMap:back,emissiveIntensity:.5,roughness:.4}));bp.position.set(0,1.45,-.045);g.add(bp);
 ED.board={x0:-W/2,x1:W/2,y0:.65,y1:2.25,z:0};
 const pegGeo=new THREE.CylinderGeometry(.012,.012,.05,10);const pegs=[];for(let r=0;r<9;r++){const n=r%2?7:8;for(let i=0;i<n;i++){const px=-W/2+(i+(r%2?1:.5))*W/8,py=2.0-r*.13;pegs.push([px,py])}}
 const pi=new THREE.InstancedMesh(pegGeo,M.chrome,pegs.length);const m4=new THREE.Matrix4(),q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI/2,0,0)),one=new THREE.Vector3(1,1,1);pegs.forEach((p,i)=>{m4.compose(new THREE.Vector3(p[0],p[1],ED.board.z),q,one);pi.setMatrixAt(i,m4)});g.add(pi);ED.pegs=pegs;
 for(let i=0;i<=7;i++)box(.012,.16,.05,M.chrome,-W/2+i*W/7,.73,ED.board.z,g);
 // the giant static TV (center bin) + side bins
 const tvx=0;rbox(W/7+.05,.2,.07,painted(0x1a1a20),tvx,.74,ED.board.z-.03,g,.02);const tv=new THREE.Mesh(new THREE.PlaneGeometry(W/7-.01,.15),new THREE.MeshBasicMaterial({map:staticTex}));tv.material.color.setScalar(1.6);tv.position.set(tvx,.74,ED.board.z+.008);g.add(tv);ED.tv=tv;
 box(W,.04,.08,M.chrome,0,.64,ED.board.z,g);
 const glass=box(W,1.62,.01,M.glass,0,1.45,.07,g);glass.userData.noAO=true;
 ED.ballM=new THREE.Mesh(new THREE.SphereGeometry(.028,20,14),M.chrome);ED.ballM.visible=false;g.add(ED.ballM);
 ED.car=new THREE.Group();g.add(ED.car);rbox(.1,.05,.06,M.chrome,0,0,0,ED.car,.015);const ca=new THREE.Mesh(new THREE.ConeGeometry(.02,.04,4),neon(0x00f0ff,3));ca.rotation.x=Math.PI;ca.position.y=-.04;ED.car.add(ca);ED.car.position.set(0,2.2,ED.board.z);
 // giant static TV topper
 rbox(W+.1,.6,.5,painted(0x1a1a20,{rough:.4}),0,H+.3,-.02,g,.08);const big=new THREE.Mesh(new THREE.PlaneGeometry(W-.1,.46),new THREE.MeshBasicMaterial({map:staticTex}));big.material.color.setScalar(1.5);big.position.set(0,H+.3,.235);g.add(big);
 const ex=signMesh(makeSign('EXIT DROP',{size:120,col:'#FFD400',glow:'#ff0040',sub:'TIME THE BALL INTO THE STATIC',subCol:'#00f0ff'}),1.1,.22);ex.position.set(0,H+.3,.24);g.add(ex);
 [-.2,.2].forEach(x=>{const a=cyl(.006,.3,M.chrome,x,H+.72,-.02,g,6);a.rotation.z=x*2});
 ED.screen=ctex(256,96,()=>{});const sm=new THREE.Mesh(new THREE.PlaneGeometry(.6,.22),new THREE.MeshBasicMaterial({map:ED.screen}));sm.position.set(0,.4,D/2+.005);g.add(sm);
 rbox(W+.2,.08,.2,M.black,0,.58,D/2+.08,g,.02);const bt=cyl(.05,.04,neon(0xffd400,2),.3,.63,D/2+.08,g,20);
 shadowy(g);blob(1.6,1.2,0,0,g);ED.screenPoint=()=>ED.L(0,.8,.35);
 ED.view={pos:ED.L(0,1.5,1.45),look:ED.L(0,1.42,0)};const a=ED.L(-.6,0,-.35),b=ED.L(.6,0,.4);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
ED.draw=function(){const x=ED.screen.userData.x;x.fillStyle='#000814';x.fillRect(0,0,256,96);x.textAlign='center';x.font='bold 22px monospace';x.fillStyle='#00f0ff';x.fillText(ED.ball?'FALLING...':'CLICK: 2 TOKENS',128,34);x.fillStyle='#FFD400';x.font='bold 20px monospace';x.fillText(ED.last||'CENTER TV = 8 STUBS',128,70);scan(x,256,96);ED.screen.needsUpdate=true};
ED.action=function(){if(ED.ball){return}if(!charge(2,'Exit Drop'))return;ED.ball={x:ED.carX,y:2.15,vx:rand(-.02,.02),vy:0,age:0};ED.ballM.visible=true;SFX.drop();ED.draw()};
ED.update=function(dt){ED.t+=dt;ED.carX=Math.sin(ED.t*1.6)*.38;ED.car.position.x=ED.carX;const b=ED.ball;if(!b)return;const sub=4;for(let k=0;k<sub;k++){const h=dt/sub;b.age+=h;b.vy-=2.6*h;b.x+=b.vx*h;b.y+=b.vy*h;
  for(const p of ED.pegs){const dx=b.x-p[0],dy=b.y-p[1],d=Math.hypot(dx,dy),R=.04;if(d<R&&d>1e-6){const nx=dx/d,ny=dy/d;b.x=p[0]+nx*R;b.y=p[1]+ny*R;const vn=b.vx*nx+b.vy*ny;if(vn<0){b.vx-=1.45*vn*nx;b.vy-=1.45*vn*ny;b.vx+=rand(-.05,.05);if(camera.position.distanceTo(ED.worldPos)<5)SFX.clink(.25,1.4)}}}
  if(b.x<-.43){b.x=-.43;b.vx=Math.abs(b.vx)*.5}if(b.x>.43){b.x=.43;b.vx=-Math.abs(b.vx)*.5}
  if(b.age>6&&Math.hypot(b.vx,b.vy)<.05){b.vy=-.3;b.vx=rand(-.2,.2)}
  if(b.y<.8||b.age>9){const i=clamp(Math.floor((b.x+.45)/(.9/7)),0,6);const pay=ED.bins[i];ED.ball=null;ED.ballM.visible=false;ED.last=i===3?'INTO THE STATIC! +8':`BIN ${i+1}: +${pay}`;
   if(i===3){SFX.static(.35);glitch(.8);SFX.golden()}stubs(pay,ED,i===3?'EXIT DROP: straight into the static! +8 Stubs':null,i===3?'#FFD400':'#00f0ff',ED.L(b.x,.8,.35));ED.draw();return}}
 ED.ballM.position.set(b.x,b.y,ED.board.z)};
ED.enter=()=>{ED.draw();msg('EXIT DROP: the ball drops from the moving carriage. Aim for the static TV in the middle.')};

// ---------- LANE SLIDE (crumb) ----------
const TILES=[{n:'BONE',c:'#f4f1e8',v:1},{n:'EMBER',c:'#ff5a00',v:2},{n:'CRUMB',c:'#c88a3a',v:1},{n:'BUTTER',c:'#f6d36b',v:1},{n:'JAM',c:'#b54e8c',v:1},{n:'SPARK',c:'#00f0ff',v:1},{n:'WILD',c:'#ff2bd6',v:2}];
const LS={id:'laneslide',name:'LANE SLIDE',cost:3,R:4,C:5,board:[],sel:0,moves:0,state:'idle',anim:0,marked:null,total:0,chain:0,acc:0,help:'A/D or MOUSE pick a lane · CLICK/SPACE slide it · W/S slide back · 8 moves for 3 Tokens · E / Q step back'};
placeMachine(LS,WING.crumb,3.95,-7,-Math.PI/2);
cabinet(LS,{body:kraftMat,accent:0xffd400,sideTex:ctex(256,256,(x)=>{x.drawImage(cardboardTex(256,256).image,0,0);drawSlime(x)}),marquee:'LANE SLIDE',sub:'SLIDE A ROW · MATCH 3 · CRUMB DUNGEON'});
function lsRand(){const r=Math.random();return r<.06?6:r<.16?5:randi(0,4)}
function lsNew(){do{LS.board=Array.from({length:LS.R},()=>Array.from({length:LS.C},lsRand))}while(lsFind().some(r=>r.some(v=>v)))}
function lsFind(){const B=LS.board,R=LS.R,C=LS.C;const mk=Array.from({length:R},()=>Array(C).fill(false));
 const run=(cells)=>{const n=cells.length;for(let i=0;i<n;i++){let base=-1,j=i;while(j<n){const v=B[cells[j][0]][cells[j][1]];if(v===6||base===-1||v===base){if(v!==6&&base===-1)base=v;j++}else break}if(j-i>=3)for(let k=i;k<j;k++)mk[cells[k][0]][cells[k][1]]=true}};
 for(let r=0;r<R;r++)run(Array.from({length:C},(_,c)=>[r,c]));for(let c=0;c<C;c++)run(Array.from({length:R},(_,r)=>[r,c]));return mk}
function lsSlide(dir){if(LS.state!=='play'||LS.anim>0)return;const B=LS.board;if(LS.sel<LS.R){const row=B[LS.sel];if(dir>0)row.unshift(row.pop());else row.push(row.shift())}else{const c=LS.sel-LS.R;const col=B.map(r=>r[c]);if(dir>0)col.unshift(col.pop());else col.push(col.shift());col.forEach((v,r)=>B[r][c]=v)}
 LS.moves--;SFX.move();LS.chain=0;lsResolve()}
function lsResolve(){const mk=lsFind();const n=mk.flat().filter(v=>v).length;if(!n){LS.marked=null;if(LS.moves<=0)lsEnd();LS.dirty=true;return}
 LS.chain++;let pay=0,spark=0;mk.forEach((row,r)=>row.forEach((m,c)=>{if(m){pay+=TILES[LS.board[r][c]].v;if(LS.board[r][c]===5)spark++}}));pay=Math.max(1,Math.round(pay*LS.chain*.35));if(spark)LS.moves+=1;LS.total+=pay;LS.marked=mk;LS.anim=.38;SFX.match(n);
 stubs(pay,LS,null,LS.chain>1?'#ff2bd6':'#f6d36b');if(LS.chain>1)msg(`CASCADE x${LS.chain}!`,'#ff2bd6');if(spark)msg('SPARK! +1 move','#00f0ff');LS.dirty=true}
function lsCollapse(){const B=LS.board,mk=LS.marked;for(let c=0;c<LS.C;c++){const keep=[];for(let r=LS.R-1;r>=0;r--)if(!mk[r][c])keep.push(B[r][c]);for(let r=LS.R-1;r>=0;r--){B[r][c]=keep.length?keep.shift():lsRand()}}LS.marked=null;lsResolve()}
function lsEnd(){LS.state='over';LS.dirty=true;msg(`LANE SLIDE round over: +${LS.total} Stubs total.`,'#f6d36b');SFX.fanfare()}
LS.action=function(){if(LS.state!=='play'){if(!charge(3,'Lane Slide'))return;lsNew();LS.state='play';LS.moves=8;LS.total=0;LS.sel=0;LS.dirty=true;SFX.vroom();return}lsSlide(1)};
LS.key=function(k){if(k==='a'||k==='arrowleft'){LS.sel=(LS.sel+LS.R+LS.C-1)%(LS.R+LS.C);LS.dirty=true;SFX.tick()}if(k==='d'||k==='arrowright'){LS.sel=(LS.sel+1)%(LS.R+LS.C);LS.dirty=true;SFX.tick()}if(k==='w'||k==='arrowup')lsSlide(-1);if(k==='s'||k==='arrowdown')lsSlide(1)};
LS.aim=function(dx){LS.acc+=dx;if(Math.abs(LS.acc)>1.2){LS.key(LS.acc>0?'d':'a');LS.acc=0}};
LS.update=function(dt){if(LS.anim>0){LS.anim-=dt;LS.dirty=true;if(LS.anim<=0)lsCollapse()}if(LS.dirty){LS.dirty=false;LS.draw()}};
function tileIcon(x,t,cx,cy,s){x.save();x.translate(cx,cy);const k=s/48;x.scale(k,k);x.fillStyle=TILES[t].c;x.strokeStyle='#111';x.lineWidth=4;
 if(t===0){x.beginPath();x.roundRect(-16,-5,32,10,5);x.fill();x.stroke();[[-16,-6],[-16,6],[16,-6],[16,6]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,6,0,TAU);x.fill();x.stroke()})}
 if(t===1){x.beginPath();x.moveTo(0,-20);x.quadraticCurveTo(18,0,10,16);x.quadraticCurveTo(0,22,-10,16);x.quadraticCurveTo(-18,0,0,-20);x.fill();x.stroke();x.fillStyle='#ffd400';x.beginPath();x.arc(0,8,6,0,TAU);x.fill()}
 if(t===2){[[-8,-6,8],[8,-4,7],[0,8,9]].forEach(([a,b,r])=>{x.beginPath();x.arc(a,b,r,0,TAU);x.fill();x.stroke()})}
 if(t===3){x.beginPath();x.roundRect(-18,-10,36,20,4);x.fill();x.stroke();x.fillStyle='rgba(255,255,255,.6)';x.fillRect(-12,-6,10,4)}
 if(t===4){[[-7,-6],[7,-6],[0,6],[-9,8],[9,8]].forEach(([a,b])=>{x.beginPath();x.arc(a,b,7,0,TAU);x.fill();x.stroke()})}
 if(t===5){x.beginPath();x.moveTo(4,-20);x.lineTo(-10,2);x.lineTo(0,2);x.lineTo(-4,20);x.lineTo(10,-2);x.lineTo(0,-2);x.closePath();x.fill();x.stroke()}
 if(t===6){x.fillStyle='#f4f1e8';x.beginPath();x.ellipse(0,-2,16,15,0,0,TAU);x.fill();x.stroke();x.fillStyle='#111';x.fillRect(-9,-6,6,6);x.fillRect(3,-6,6,6);x.fillRect(-4,6,8,4);x.strokeStyle='#ff2bd6';x.lineWidth=3;x.strokeRect(-22,-22,44,44)}
 x.restore()}
LS.draw=function(){const x=LS.screen.userData.x,W=512,H=384;x.fillStyle='#b88a52';x.fillRect(0,0,W,H);x.fillStyle='rgba(90,55,20,.12)';for(let i=0;i<W;i+=8)x.fillRect(i,0,3,H);
 x.font='bold 30px "Comic Sans MS","Marker Felt",cursive';x.fillStyle='#111';x.textAlign='left';x.fillText('LANE SLIDE',18,38);x.textAlign='right';x.font='bold 22px "Comic Sans MS",cursive';x.fillText(LS.state==='play'?`MOVES ${LS.moves}  ·  +${LS.total}`:`3 TOKENS = 8 MOVES`,W-16,36);
 const ts=64,ox=(W-LS.C*ts)/2,oy=62;
 for(let r=0;r<LS.R;r++)for(let c=0;c<LS.C;c++){const px=ox+c*ts,py=oy+r*ts;const v=LS.state==='idle'?((r*3+c*2)%7):LS.board[r][c];const fl=LS.marked&&LS.marked[r][c];x.fillStyle=fl?'#fff4b0':'#e8d4a8';x.fillRect(px+3,py+3,ts-6,ts-6);wob(x,[[px+4,py+4],[px+ts-4,py+4],[px+ts-4,py+ts-4],[px+4,py+ts-4]],{close:true,lw:3,j:1.2});if(!(fl&&LS.anim<.15))tileIcon(x,v,px+ts/2,py+ts/2,fl?54:44)}
 if(LS.state==='play'){x.strokeStyle='#ff2bd6';x.lineWidth=5;if(LS.sel<LS.R){x.strokeRect(ox-4,oy+LS.sel*ts-2,LS.C*ts+8,ts+4);x.fillStyle='#ff2bd6';x.beginPath();x.moveTo(ox+LS.C*ts+10,oy+LS.sel*ts+ts/2-12);x.lineTo(ox+LS.C*ts+26,oy+LS.sel*ts+ts/2);x.lineTo(ox+LS.C*ts+10,oy+LS.sel*ts+ts/2+12);x.fill()}else{const c=LS.sel-LS.R;x.strokeRect(ox+c*ts-2,oy-4,ts+4,LS.R*ts+8);x.fillStyle='#ff2bd6';x.beginPath();x.moveTo(ox+c*ts+ts/2-12,oy+LS.R*ts+10);x.lineTo(ox+c*ts+ts/2,oy+LS.R*ts+26);x.lineTo(ox+c*ts+ts/2+12,oy+LS.R*ts+10);x.fill()}}
 x.textAlign='center';x.font='bold 18px "Comic Sans MS",cursive';x.fillStyle='#111';x.font='bold 15px "Comic Sans MS",cursive';x.fillText(LS.state==='play'?'A/D PICK LANE · CLICK SLIDE · MATCH 3+ (WILD = ANY)':LS.state==='over'?`ROUND OVER! +${LS.total} STUBS · CLICK TO PLAY AGAIN`:'CLICK TO PLAY · BONE 1 · EMBER 2 · SPARK = +1 MOVE',W/2,H-20);
 LS.screen.needsUpdate=true};
LS.enter=()=>{LS.dirty=true;msg('LANE SLIDE: slide a row or column, match 3+ tiles. Cascades multiply!')};

// ---------- TOASTER SLOT (pit) ----------
const SYM=[{id:'plain',n:'PLAIN TOAST',w:30,p:1},{id:'butter',n:'BUTTER SKULL',w:18,p:2},{id:'jam',n:'JAM SKULL',w:18,p:2},{id:'avocado',n:'AVOCADO TOAST',w:13,p:3},{id:'golden',n:'GOLDEN SKULL',w:7,p:5},{id:'skull',n:'TOASTY SKULL',w:3,p:10},{id:'burnt',n:'BURNT TOAST',w:11,p:0}];
SYM.forEach(s=>s.img=loadImg(`assets/sym/${s.id}.webp`));
const SL={id:'toasterslot',name:'TOASTER SLOT',cost:1,grid:null,spin:0,stopAt:[],offs:[0,0,0,0,0],state:'idle',lines:[],last:'',help:'CLICK / SPACE: pull (1 Token) · lines of 3+ pay on rows, columns & diagonals · 3 BURNT = BURN · E / Q step back'};
placeMachine(SL,WING.pit,3.95,-7,-Math.PI/2);
cabinet(SL,{body:painted(0x3a1a0a,{rough:.35,clear:1,metal:.4}),accent:0xff5a00,sideTex:imgTex(ART.pit[0],{w:256,h:256}),marquee:'TOASTER SLOT',sub:"3x5 · THE BREADLORD'S MINI CABINET"});
{const lv=new THREE.Group();lv.position.set(.52,1.25,0);SL.g.add(lv);cyl(.05,.12,M.chrome,0,0,0,lv,16).rotation.z=Math.PI/2;const arm=cyl(.015,.5,M.chrome,.03,.25,0,lv,8);const knob=new THREE.Mesh(new THREE.SphereGeometry(.05,16,12),neon(0xff0040,1.6));knob.position.set(.03,.52,0);lv.add(knob);SL.lever=lv}
function slRoll(){const tot=SYM.reduce((a,s)=>a+s.w,0);let r=Math.random()*tot;for(let i=0;i<SYM.length;i++){r-=SYM[i].w;if(r<0)return i}return 0}
function slEval(g){const lines=[];const R=3,C=5;const cell=(r,c)=>g[c][r];
 for(let r=0;r<R;r++){let c=0;while(c<C){let j=c;while(j+1<C&&cell(r,j+1)===cell(r,c))j++;if(j-c+1>=3)lines.push({cells:Array.from({length:j-c+1},(_,k)=>[r,c+k]),s:cell(r,c)});c=j+1}}
 for(let c=0;c<C;c++)if(cell(0,c)===cell(1,c)&&cell(1,c)===cell(2,c))lines.push({cells:[[0,c],[1,c],[2,c]],s:cell(0,c)});
 for(let c=0;c<3;c++){if(cell(0,c)===cell(1,c+1)&&cell(1,c+1)===cell(2,c+2))lines.push({cells:[[0,c],[1,c+1],[2,c+2]],s:cell(0,c)});if(cell(2,c)===cell(1,c+1)&&cell(1,c+1)===cell(0,c+2))lines.push({cells:[[2,c],[1,c+1],[0,c+2]],s:cell(2,c)})}
 const burn=lines.some(l=>l.s===6);let pay=0;if(!burn)lines.forEach(l=>pay+=SYM[l.s].p*(l.cells.length-2));return{lines,burn,pay}}
SL.action=function(){if(SL.state==='spin')return;if(!charge(1,'The Toaster Slot'))return;SL.grid=Array.from({length:5},()=>Array.from({length:3},slRoll));SL.state='spin';SL.spin=0;SL.stopAt=[.6,.85,1.1,1.35,1.6];SL.lines=[];SFX.vroom();SL.lever.rotation.x=.9;SL.dirty=true};
SL.update=function(dt){if(SL.lever.rotation.x>0)SL.lever.rotation.x=Math.max(0,SL.lever.rotation.x-dt*3);if(SL.state==='spin'){const prev=SL.spin;SL.spin+=dt;for(let i=0;i<5;i++){if(SL.spin<SL.stopAt[i]){SL.offs[i]=(SL.offs[i]+dt*14)%7;SL.rt=(SL.rt||0)+dt;if(SL.rt>.09&&!FASTSIM){SL.rt=0;SFX.reel()}}else if(prev<SL.stopAt[i]){SL.offs[i]=0;SFX.stop()}}
  if(SL.spin>=SL.stopAt[4]){SL.state='idle';const r=slEval(SL.grid);SL.lines=r.lines;if(r.burn){SL.last='BURN! TOASTED. NO PAYOUT';SFX.burnt();glitch(1);shake=.3;msg('BURN! Three Burnt Toasts in a line. You got toasted.','#ff5a00');S.stats.plays[SL.id]=(S.stats.plays[SL.id]||0)+1}
   else if(r.pay>0){SL.last=`${r.lines.length} LINE${r.lines.length>1?'S':''} · +${r.pay} STUBS`;stubs(r.pay,SL,r.pay>=10?`TOASTER SLOT BIG WIN! +${r.pay} Stubs`:null,r.pay>=10?'#FFD400':'#ff8a3a');if(r.pay>=10)SFX.golden()}else{SL.last='NO LINES · PULL AGAIN';SFX.lose();S.stats.plays[SL.id]=(S.stats.plays[SL.id]||0)+1}}SL.dirty=true}
 if(SL.dirty||SL.state==='spin'){SL.dirty=false;SL.draw()}};
SL.draw=function(){const x=SL.screen.userData.x,W=512,H=384;const gr=x.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1a0a04');gr.addColorStop(1,'#050200');x.fillStyle=gr;x.fillRect(0,0,W,H);
 x.textAlign='center';x.font='34px Impact';x.fillStyle='#FFD400';x.shadowBlur=12;x.shadowColor='#ff5a00';x.fillText('TOASTER SLOT',W/2,36);x.shadowBlur=0;
 const cw=90,ch=90,ox=(W-cw*5)/2,oy=56;
 for(let c=0;c<5;c++){x.save();x.beginPath();x.rect(ox+c*cw+3,oy,cw-6,ch*3);x.clip();x.fillStyle='#f2ecd6';x.fillRect(ox+c*cw+3,oy,cw-6,ch*3);const spinning=SL.state==='spin'&&SL.spin<SL.stopAt[c];
  for(let r=-1;r<3;r++){let s;if(spinning)s=((r+Math.floor(SL.offs[c]))%7+7)%7;else s=SL.grid?SL.grid[c][Math.max(0,r)]:((c+r*2)%7+7)%7;if(r<0&&!spinning)continue;const py=oy+r*ch+(spinning?(SL.offs[c]%1)*ch:0);const im=SYM[s].img;if(im&&im.im.complete&&im.im.naturalWidth)x.drawImage(im.im,ox+c*cw+8,py+5,cw-16,ch-10);else{x.fillStyle='#e3a24a';x.fillRect(ox+c*cw+10,py+10,cw-20,ch-20)}}
  if(spinning){x.fillStyle='rgba(255,255,255,.35)';x.fillRect(ox+c*cw+3,oy,cw-6,ch*3)}x.restore();x.strokeStyle='#e3b303';x.lineWidth=3;x.strokeRect(ox+c*cw+3,oy,cw-6,ch*3)}
 SL.lines.forEach((l,i)=>{x.strokeStyle=l.s===6?'#ff0040':['#ff00c8','#00f0ff','#FFD400'][i%3];x.lineWidth=6;x.beginPath();l.cells.forEach(([r,c],k)=>{const px=ox+c*cw+cw/2,py=oy+r*ch+ch/2;k?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()});
 x.font='bold 22px monospace';x.fillStyle=SL.last.startsWith('BURN')?'#ff0040':'#FFD400';x.fillText(SL.state==='spin'?'SPINNING...':(SL.last||'CLICK: 1 TOKEN · LINES OF 3+ PAY'),W/2,H-14);scan(x,W,H,.18);SL.screen.needsUpdate=true};
SL.enter=()=>{SL.dirty=true;msg('TOASTER SLOT: lines of 3+ pay on rows, columns and diagonals. Three Burnt Toasts = BURN.')};

// ---------- MONDAY MOTORS RALLY (kart) ----------
const RY={id:'rally',name:'MONDAY MOTORS RALLY',cost:3,state:'idle',pos:0,x:0,spd:0,time:0,boost:0,charges:3,spin:0,score:0,pick:0,objs:[],steer:0,help:'A/D or MOUSE steer · CLICK/SPACE start, then boost (3 charges) · dodge cones & butter puddles · E / Q step back'};
placeMachine(RY,WING.kart,3.4,-7.6,-Math.PI/2);
cabinet(RY,{w:1.15,h:2.05,d:1.0,body:painted(0xffd400,{rough:.35,clear:1}),accent:0xff5a00,sideTex:graffitiTex(1),marquee:"WE'RE GOING CYBER",sub:'MONDAY MOTORS RALLY · 30 SECOND DASH'});
{const g=RY.g;const seat=new THREE.Group();seat.position.set(0,0,1.25);g.add(seat);rbox(.7,.45,.6,painted(0x111111,{rough:.5}),0,.22,0,seat,.06);rbox(.7,.8,.16,painted(0xff2bd6,{rough:.35,clear:.8}),0,.75,.32,seat,.06);rbox(.72,.1,.62,painted(0xff2bd6,{rough:.35,clear:.8}),0,.5,0,seat,.04);
 const wh=new THREE.Mesh(new THREE.TorusGeometry(.17,.025,10,28),M.rubber);wh.position.set(0,1.0,.62);wh.rotation.x=-.9;g.add(wh);RY.wheel=wh;cyl(.02,.2,M.chrome,0,.95,.55,g,8).rotation.x=-.9;
 const ped=box(.25,.05,.15,M.chrome,.12,.1,.75,g);shadowy(seat);blob(1.2,1.2,0,1.2,g);const a=RY.L(-.6,0,.6),b=RY.L(.6,0,1.6);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z));
 RY.view={pos:RY.L(0,1.55,1.35),look:RY.L(0,1.25,0)};RY.target.p=RY.L(0,1.2,1.6);RY.target.r=2.8;
 const lb=box(.9,.05,.05,neon(0xfff4e0,3),0,2.08,.4,g)}
const RYSEG=200;function ryCurve(s){return Math.sin(s*.021)*1.1+Math.sin(s*.0067+1)*.9}
function ryReset(){RY.pos=0;RY.x=0;RY.spd=0;RY.time=30;RY.boost=0;RY.charges=3;RY.spin=0;RY.score=0;RY.pick=0;RY.objs=[];for(let s=30;s<3000;s+=rand(9,18)){const r=Math.random();RY.objs.push({s,x:pick([-.6,0,.6])+rand(-.1,.1),t:r<.4?'cone':r<.6?'puddle':r<.92?'toast':'light',hit:false})}}
RY.action=function(){if(RY.state!=='race'){if(!charge(3,'Monday Motors Rally'))return;ryReset();RY.state='race';SFX.vroom();msg('GO! Steer with A/D or the mouse. Click to boost.','#FFD400');return}if(RY.charges>0&&RY.boost<=0){RY.charges--;RY.boost=1.6;SFX.vroom();glitch(.25)}};
RY.aim=function(dx){RY.steer=clamp(RY.steer+dx*.25,-1,1)};
RY.update=function(dt){const K=play.keys;let st=RY.steer;if(K['a']||K['arrowleft'])st=-1;if(K['d']||K['arrowright'])st=1;RY.steer*=Math.pow(.02,dt);if(RY.wheel)RY.wheel.rotation.z=-st*.8;
 if(RY.state==='race'){RY.time-=dt;const max=RY.boost>0?3.2:2.0;RY.spd=lerp(RY.spd,RY.spin>0?.6:max,dt*1.5);if(RY.boost>0)RY.boost-=dt;
  const seg=RY.pos;if(RY.spin>0){RY.spin-=dt;RY.x+=Math.sin(RY.spin*20)*dt*.6}else RY.x+=st*dt*1.6*RY.spd/2;RY.x-=ryCurve(seg)*dt*.55*RY.spd/2;RY.x=clamp(RY.x,-1.25,1.25);if(Math.abs(RY.x)>1)RY.spd*=Math.pow(.4,dt);
  RY.pos+=RY.spd*dt*14;RY.score=Math.floor(RY.pos/120);
  for(const o of RY.objs){if(o.hit||o.s<RY.pos-1)continue;if(o.s>RY.pos+1.5)break;if(Math.abs(o.s-RY.pos-.8)<.9&&Math.abs(o.x-RY.x)<.28){o.hit=true;if(o.t==='cone'){RY.spd*=.35;SFX.crash();shake=.25}else if(o.t==='puddle'){RY.spin=.8;SFX.lose();msg('BUTTER PUDDLE! Spinning...','#f6d36b')}else if(o.t==='toast'){RY.pick++;SFX.ding(2)}else{RY.charges=Math.min(5,RY.charges+1);SFX.ding(5);msg('850HP LIGHTBAR! +1 boost','#fff4e0')}}}
  if(RY.time<=0){RY.state='over';const dist=Math.floor(RY.score*.3),tp=Math.ceil(RY.pick/2);const pay=dist+tp;RY.last=pay;stubs(pay,RY,`RALLY DONE: ${dist} distance + ${tp} toast = +${pay} Stubs`,'#FFD400');SFX.fanfare()}}
 RY.dt=(RY.dt||0)+dt;if(!FASTSIM&&(RY.state==='race'||play.machine===RY.id||RY.dt>.5)){RY.dt=0;RY.draw()}};
function ryTruck(x,cx,cy,s,lean){x.save();x.translate(cx,cy);x.scale(s,s);x.rotate(lean*.08);
 x.fillStyle='rgba(0,0,0,.4)';x.beginPath();x.ellipse(0,6,70,10,0,0,TAU);x.fill();
 x.fillStyle='#111';x.fillRect(-62,-10,22,18);x.fillRect(40,-10,22,18);
 const g=x.createLinearGradient(0,-60,0,0);g.addColorStop(0,'#f4f8fb');g.addColorStop(.5,'#9aa4ae');g.addColorStop(1,'#cfd6dc');x.fillStyle=g;x.beginPath();x.moveTo(-64,-4);x.lineTo(-60,-36);x.lineTo(-28,-58);x.lineTo(28,-58);x.lineTo(60,-36);x.lineTo(64,-4);x.closePath();x.fill();x.strokeStyle='#111';x.lineWidth=3;x.stroke();
 x.fillStyle='#14202a';x.beginPath();x.moveTo(-26,-54);x.lineTo(26,-54);x.lineTo(46,-38);x.lineTo(-46,-38);x.closePath();x.fill();
 x.fillStyle='#ff2020';x.fillRect(-58,-30,116,5);x.shadowBlur=12;x.shadowColor='#ff2020';x.fillRect(-58,-30,116,5);x.shadowBlur=0;
 x.fillStyle='#ffd400';x.fillRect(-18,-20,36,11);x.fillStyle='#111';x.font='bold 8px monospace';x.textAlign='center';x.fillText('TOASTY',0,-12);
 x.fillStyle='#f4f1e8';x.beginPath();x.arc(10,-48,5,0,TAU);x.fill();x.restore()}
RY.draw=function(){const x=RY.screen.userData.x,W=512,H=384,hz=H*.42;
 const sky=x.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#3a0a4a');sky.addColorStop(.6,'#ff2bd6');sky.addColorStop(1,'#ff8a00');x.fillStyle=sky;x.fillRect(0,0,W,hz);
 const sun=W/2-ryCurve(RY.pos)*60;x.fillStyle='#ffd400';x.beginPath();x.arc(sun,hz,60,Math.PI,0);x.fill();x.fillStyle='#ff2bd6';for(let i=0;i<5;i++)x.fillRect(sun-62,hz-50+i*10,124,3);
 x.fillStyle='#1a0820';x.beginPath();x.moveTo(0,hz);for(let i=0;i<=16;i++)x.lineTo(i*32,hz-18-Math.abs(Math.sin(i*1.7+RY.pos*.002))*22);x.lineTo(W,hz);x.fill();
 x.fillStyle='#2a1a10';x.fillRect(0,hz,W,H-hz);
 // road (projected segments far->near)
 const N=80,camH=1,D=1.6;const base=Math.floor(RY.pos),frac=RY.pos-base;let dx=0,xo=0;const seg=[];for(let n=0;n<N;n++){const z=n+1-frac;const s=base+n;dx+=ryCurve(s)*.012;xo+=dx;seg.push({z,s,xo})}
 const proj=(wx,z,xo)=>{const k=D/z;return[W/2+(wx-RY.x*1.1+xo-seg[0].xo)*k*W*.5,hz+camH*k*H*.6,k*W*.5]};
 for(let n=N-1;n>0;n--){const a=seg[n],b=seg[n-1];const[ax,ay,aw]=proj(0,a.z,a.xo),[bx,by,bw]=proj(0,b.z,b.xo);const alt=(a.s>>1)%2;
  x.fillStyle=alt?'#3a2614':'#2e1e10';x.fillRect(0,ay,W,by-ay+1);
  const quad=(c,w1,w2)=>{x.fillStyle=c;x.beginPath();x.moveTo(ax-aw*w1,ay);x.lineTo(ax+aw*w1,ay);x.lineTo(bx+bw*w2,by);x.lineTo(bx-bw*w2,by);x.fill()};
  quad(alt?'#ff2bd6':'#f2ecd6',1.15,1.15);quad(alt?'#4a4a50':'#44444a',1,1);if(alt)quad('#ffd400',.03,.03)}
 // objects
 for(let i=RY.objs.length-1;i>=0;i--){const o=RY.objs[i];const n=o.s-RY.pos;if(n<.3||n>N-2||o.hit)continue;const sg=seg[Math.floor(n)];if(!sg)continue;const[ox,oy,ow]=proj(o.x,n,sg.xo);const sc=ow/100;
  if(o.t==='cone'){x.fillStyle='#ff5a00';x.beginPath();x.moveTo(ox,oy-40*sc);x.lineTo(ox+14*sc,oy);x.lineTo(ox-14*sc,oy);x.fill();x.fillStyle='#fff';x.fillRect(ox-8*sc,oy-20*sc,16*sc,5*sc)}
  else if(o.t==='puddle'){x.fillStyle='#f6d36b';x.beginPath();x.ellipse(ox,oy-3*sc,26*sc,7*sc,0,0,TAU);x.fill()}
  else if(o.t==='toast'){x.fillStyle='#e3a24a';x.fillRect(ox-12*sc,oy-34*sc,24*sc,22*sc);x.strokeStyle='#8a5a1c';x.lineWidth=3*sc;x.strokeRect(ox-12*sc,oy-34*sc,24*sc,22*sc)}
  else{x.fillStyle='#fff4e0';x.shadowBlur=10;x.shadowColor='#fff';x.fillRect(ox-20*sc,oy-30*sc,40*sc,6*sc);x.shadowBlur=0}}
 // palms at roadside
 for(let n=N-2;n>1;n-=6){const sg=seg[n];if((sg.s%12)!==0&&(sg.s%12)!==6)continue;[-1.8,1.8].forEach(px=>{const[ox,oy,ow]=proj(px,sg.z,sg.xo);const sc=ow/100;x.fillStyle='#111';x.fillRect(ox-2*sc,oy-90*sc,4*sc,90*sc);for(let k=0;k<5;k++){x.save();x.translate(ox,oy-90*sc);x.rotate(-1.2+k*.6);x.fillRect(0,-3*sc,40*sc,6*sc);x.restore()}})}
 ryTruck(x,W/2,H-34,1.1,RY.steer+(RY.spin>0?Math.sin(RY.spin*30)*3:0));
 if(RY.boost>0){x.fillStyle='rgba(255,140,0,.8)';for(let i=0;i<6;i++)x.fillRect(W/2-40+rand(-20,20),H-28+rand(0,20),rand(6,14),rand(3,6))}
 x.textAlign='left';x.font='bold 22px monospace';x.fillStyle='#fff';x.fillText(`TIME ${Math.max(0,RY.time).toFixed(1)}`,12,28);x.fillText(`DIST ${RY.score}  TOAST ${RY.pick}`,12,54);x.textAlign='right';x.fillText(`BOOST ${'▮'.repeat(RY.charges)}`,W-12,28);
 if(RY.state!=='race'){x.fillStyle='rgba(255,212,0,.92)';x.fillRect(40,120,W-80,120);x.fillStyle='#111';x.textAlign='center';x.font='44px Impact';x.fillText(RY.state==='over'?`+${RY.last} STUBS!`:"WE'RE GOING CYBER",W/2,175);x.font='bold 20px monospace';x.fillText(RY.state==='over'?'CLICK TO RACE AGAIN · 3 TOKENS':'CLICK TO START · 3 TOKENS · 30 SECONDS',W/2,215)}
 scan(x,W,H,.15);RY.screen.needsUpdate=true};
RY.enter=()=>{RY.draw();msg('MONDAY MOTORS RALLY: 30 seconds. Distance and toast pickups pay Stubs.')};

// ---------- REPAIRMAN CRT (diner) ----------
const RP={id:'repairman',name:'REPAIRMAN CRT',cost:2,state:'idle',meter:0,round:0,hand:[],sel:0,his:null,reveal:0,peek:1,peeked:false,last:'',help:'A/D or MOUSE pick a slice · CLICK/SPACE play it · W peek (Butter Knife, once) · push the Toast Meter to CHARCOAL · E / Q step back'};
placeMachine(RP,WING.diner,3.75,-6.5,-Math.PI/2);
{const g=RP.g;const vinyl=painted(0x0a8a9a,{rough:.35,clear:.9});
 rbox(1.3,.06,.8,painted(0xf2ecd6,{rough:.25,clear:1}),0,.76,0,g,.02);box(1.32,.03,.82,M.chrome,0,.73,0,g);cyl(.06,.72,M.chrome,0,.38,0,g,12);
 rbox(1.3,.45,.55,vinyl,0,.3,.85,g,.08);rbox(1.3,.7,.16,vinyl,0,.8,1.1,g,.06);
 const tv=new THREE.Group();tv.position.set(0,.79,-.12);g.add(tv);rbox(.78,.62,.6,painted(0x5a5a60,{rough:.4,clear:.5}),0,.33,0,tv,.08);
 RP.screen=ctex(512,384,()=>{});const sm=new THREE.Mesh(new THREE.PlaneGeometry(.64,.48),new THREE.MeshBasicMaterial({map:RP.screen}));sm.material.color.setScalar(1.25);sm.position.set(0,.34,.305);tv.add(sm);RP.scrMesh=sm;
 [-.2,.2].forEach(x=>{const a=cyl(.006,.35,M.chrome,x,.78,0,tv,6);a.rotation.z=x*2.2});box(.2,.05,.1,M.black,0,.04,.25,tv);
 const s=signMesh(makeSign('REPAIRMAN CRT',{size:110,col:'#ff37cf',glow:'#00edff',sub:'TOAST METER DUEL · 2 TOKENS · REPAIRS WHILE U WAIT'}),1.3,.26);s.position.set(0,1.75,-.1);g.add(s);
 shadowy(g);blob(1.8,2.2,0,.4,g);RP.screenPoint=()=>sm.localToWorld(new THREE.Vector3(0,0,.05));
 RP.view={pos:RP.L(0,1.3,.95),look:RP.L(0,1.12,-.1)};RP.target.p=RP.L(0,1.0,1.1);RP.target.r=2.6;const a=RP.L(-.7,0,-.45),b=RP.L(.7,0,1.2);block(Math.min(a.x,b.x),Math.max(a.x,b.x),Math.min(a.z,b.z),Math.max(a.z,b.z))}
const SPR=['#f6d36b','#b54e8c','#8a8a8a','#00edff'];
function rpCard(){return{h:randi(1,5),sp:randi(0,3)}}
RP.action=function(){if(RP.state==='idle'||RP.state==='over'){if(!charge(2,'The Repairman'))return;RP.state='play';RP.meter=0;RP.round=1;RP.hand=[rpCard(),rpCard(),rpCard()];RP.sel=1;RP.his=rpCard();RP.peek=1;RP.peeked=false;RP.last='HE SLIDES A CARD FACE-DOWN...';SFX.bell();RP.dirty=true;return}
 if(RP.state!=='play'||RP.reveal>0)return;const me=RP.hand[RP.sel],his=RP.his;const lean=RP.meter>=3;const hh=his.h+(lean?1:0);let d=me.h-hh;if(me.sp===his.sp)d+=1;RP.meter=clamp(RP.meter+d,-6,6);
 RP.last=`YOU ${me.h} vs HIM ${hh}${lean?' (THE LEAN)':''}${me.sp===his.sp?' · SAME SPREAD +1':''} → ${d>=0?'+':''}${d}`;RP.played={me,his,hh};RP.reveal=1.3;SFX.card();if(d>0)SFX.ding(Math.min(d,6));else if(d<0)SFX.lose();RP.dirty=true};
RP.key=function(k){if(RP.state!=='play')return;if(k==='a'||k==='arrowleft'){RP.sel=(RP.sel+2)%3;SFX.tick()}if(k==='d'||k==='arrowright'){RP.sel=(RP.sel+1)%3;SFX.tick()}if((k==='w'||k==='arrowup')&&RP.peek>0&&!RP.peeked){RP.peek--;RP.peeked=true;SFX.card();msg('BUTTER KNIFE: you peek under his card.','#f6d36b')}RP.dirty=true};
RP.aim=function(dx){RP.acc=(RP.acc||0)+dx;if(Math.abs(RP.acc)>1.4){RP.key(RP.acc>0?'d':'a');RP.acc=0}};
RP.update=function(dt){if(RP.reveal>0){RP.reveal-=dt;RP.dirty=true;if(RP.reveal<=0){RP.hand[RP.sel]=rpCard();RP.his=rpCard();RP.peeked=false;RP.round++;
  if(RP.meter>=6||RP.meter<=-6||RP.round>5){RP.state='over';const m=RP.meter;const pay=m>=6?5:m>=4?3:m>0?2:m===0?1:0;RP.result=m>=6?'CHARCOAL! YOU WIN':m>0?'TOASTY WIN':m===0?'DRAW. HE SHRUGS.':'RAW. HE WINS.';stubs(pay,RP,`REPAIRMAN DUEL: ${RP.result} +${pay} Stubs`,m>0?'#FFD400':'#00edff');if(m>0)SFX.fanfare();else SFX.lose()}}}
 RP.t=(RP.t||0)+dt;if(RP.dirty||(RP.t%0.2)<dt){RP.dirty=false;RP.draw()}};
function rpCardDraw(x,cx,cy,c,faceDown,sel){x.save();x.translate(cx,cy);const w=74,h=100;x.fillStyle=faceDown?'#2a1a30':'#f2ecd6';x.strokeStyle=sel?'#ffd400':'#111';x.lineWidth=sel?6:3;x.beginPath();x.roundRect(-w/2,-h/2,w,h,8);x.fill();x.stroke();
 if(faceDown){x.fillStyle='#ff37cf';x.font='bold 40px Impact';x.textAlign='center';x.fillText('?',0,14)}else{x.fillStyle=SPR[c.sp];x.fillRect(-w/2+8,-h/2+8,w-16,40);x.fillStyle='#8a4a1a';x.fillRect(-w/2+8,-h/2+8,w-16,6);x.fillStyle='#111';x.font='bold 36px Impact';x.textAlign='center';x.fillText(c.h,0,30);x.font='bold 10px monospace';x.fillText('HEAT',0,44)}x.restore()}
RP.draw=function(){const x=RP.screen.userData.x,W=512,H=384;x.fillStyle='#05070d';x.fillRect(0,0,W,H);
 // the Repairman: CRT head, overalls
 const bob=Math.sin((RP.t||0)*2)*3;x.fillStyle='#3a4a6a';x.fillRect(176,110+bob,160,90);x.fillStyle='#f2ecd6';x.fillRect(236,118+bob,40,18);x.fillStyle='#c8142a';x.font='bold 12px monospace';x.textAlign='center';x.fillText('CAL',256,131+bob);
 x.fillStyle='#6a6a70';x.beginPath();x.roundRect(196,20+bob,120,92,10);x.fill();x.fillStyle='#062a20';x.fillRect(208,30+bob,96,70);x.fillStyle='#3cff9a';const lean=RP.meter>=3;
 if(lean){x.fillRect(226,48+bob,16,6);x.fillRect(270,48+bob,16,6);x.fillRect(236,78+bob,40,5)}else{x.fillRect(228,46+bob,12,12);x.fillRect(272,46+bob,12,12);x.fillRect(236,80+bob,40,4)}
 if(RP.state==='play'){const showHis=RP.reveal>0||RP.peeked;rpCardDraw(x,400,90,RP.reveal>0?RP.played.his:RP.his,!showHis,false);x.fillStyle='#cbbcd9';x.font='bold 12px monospace';x.fillText(lean?'THE LEAN (+1)':'HIS CARD',400,155)}
 // toast meter
 const mx=56,my=210,mw=400;const gr=x.createLinearGradient(mx,0,mx+mw,0);gr.addColorStop(0,'#f2ecd6');gr.addColorStop(.5,'#e3a24a');gr.addColorStop(1,'#1a0a04');x.fillStyle=gr;x.fillRect(mx,my,mw,18);x.strokeStyle='#ffd400';x.lineWidth=2;x.strokeRect(mx,my,mw,18);
 const nx=mx+mw/2+RP.meter/6*mw/2;x.fillStyle='#ff37cf';x.beginPath();x.moveTo(nx,my-2);x.lineTo(nx-8,my-14);x.lineTo(nx+8,my-14);x.fill();x.font='bold 11px monospace';x.fillStyle='#cbbcd9';x.textAlign='left';x.fillText('RAW',mx,my+32);x.textAlign='right';x.fillText('CHARCOAL',mx+mw,my+32);x.textAlign='center';x.fillText(RP.state==='play'?`ROUND ${Math.min(RP.round,5)}/5`:'TOAST METER',W/2,my+32);
 if(RP.state==='play'){RP.hand.forEach((c,i)=>rpCardDraw(x,W/2+(i-1)*96,H-62,RP.reveal>0&&i===RP.sel?RP.played.me:c,false,i===RP.sel));x.fillStyle='#ffd400';x.font='bold 14px monospace';x.fillText(RP.last,W/2,my+52)}
 else{x.fillStyle='#ffd400';x.font='30px Impact';x.fillText(RP.state==='over'?RP.result:'THE REPAIRMAN WILL SEE YOU NOW',W/2,H-80);x.font='bold 15px monospace';x.fillStyle='#00edff';x.fillText(RP.state==='over'?'CLICK TO DUEL AGAIN · 2 TOKENS':'CLICK TO DUEL · 2 TOKENS · BEAT HIS HEAT',W/2,H-46)}
 if(RP.peek>0&&RP.state==='play'){x.textAlign='left';x.fillStyle='#f6d36b';x.font='bold 12px monospace';x.fillText('W: BUTTER KNIFE PEEK',12,H-8)}
 scan(x,W,H,.2);RP.screen.needsUpdate=true};
RP.enter=()=>{RP.dirty=true;msg('REPAIRMAN CRT: play hotter slices than his face-down card. Push the meter to CHARCOAL.')};
RP.screenPoint=RP.screenPoint||(()=>RP.worldPos);
[TM,ED,LS,SL,RY,RP].forEach(m=>{m.kind='screen';if(!m.key)m.key=()=>{};if(!m.aim)m.aim=()=>{};if(!m.enter)m.enter=()=>{}});
