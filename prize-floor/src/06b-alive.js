
// ================= v0.4: THE FLOOR FEELS ALIVE =================
// NPC arcade-goers · jackpot siren + beacons · PA ticker · floor events · layered ambience + music beds · dust · easter eggs
const ALIVE={npcs:[],t:0,sirenT:0,evt:null,evtAt:QS.has('noevents')?1e12:rand(150,240),nextWin:rand(8,16),nextClink:1,beacons:[],ceil:[],tickets:[],golden:0,dblCards:0,eggs:{}};

// ---------- audio buses (distant / music / crowd)
function aliveAudio(){if(!A.ctx||A.far)return;const c=A.ctx;
 A.far=c.createGain();A.far.gain.value=.5;const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;A.far.connect(lp);lp.connect(A.master);
 A.mus=c.createGain();A.mus.gain.value=0;const mlp=c.createBiquadFilter();mlp.type='lowpass';mlp.frequency.value=2600;A.mus.connect(mlp);mlp.connect(A.master);
 // crowd murmur: two noise bands with slow random swells
 A.crowd=c.createGain();A.crowd.gain.value=0;A.crowd.connect(A.master);A.crowdBands=[];
 [[480,.9],[1100,1.2],[2200,2]].forEach(([f,q],i)=>{const s=c.createBufferSource();s.buffer=A.noise;s.loop=true;const bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=f;bf.Q.value=q;const g=c.createGain();g.gain.value=[.05,.03,.012][i];s.connect(bf);bf.connect(g);g.connect(A.crowd);s.start(0,Math.random()*1.5);A.crowdBands.push({g,bf,f,b:g.gain.value})});
 A.musNext=c.currentTime+.2;A.musStep=0}
function farTone(f,type,vol,dec,when=0,glide=0){if(!A.far)return;const c=A.ctx,t=c.currentTime+when;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*glide),t+dec);env(g,t,.004,vol,dec);o.connect(g);g.connect(A.far);o.start(t);o.stop(t+dec+.05)}
function farNoise(vol,dec,freq,q=1,when=0){if(!A.far)return;const c=A.ctx,t=c.currentTime+when;const s=c.createBufferSource();s.buffer=A.noise;const f=c.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const g=c.createGain();env(g,t,.003,vol,dec);s.connect(f);f.connect(g);g.connect(A.far);s.start(t,Math.random());s.stop(t+dec+.05)}
function distantWin(vol=.5){const k=randi(0,3);if(k===0)[784,988,1175,1568].forEach((f,i)=>farTone(f,'triangle',.05*vol,.2,i*.08));else if(k===1){for(let i=0;i<8;i++)farNoise(.05*vol,.03,4500,6,i*.05);farTone(1318,'square',.03*vol,.1)}else if(k===2)[523,659,784,1047].forEach((f,i)=>farTone(f,'square',.03*vol,.15,i*.09));else farTone(1568,'sine',.06*vol,.6)}
// per-zone music beds (tiny procedural sequencer)
const MUS={lobby:{bpm:112,root:57,chords:[[0,4,7],[5,9,12],[7,11,14],[3,7,10]],wave:'triangle',hat:1,vol:.5},
 signal:{bpm:96,root:45,chords:[[0,3,7],[0,3,8],[0,5,8],[-2,3,7]],wave:'square',hat:0,vol:.35,glitch:1},
 crypt:{bpm:84,root:45,chords:[[0,3,7],[1,5,8],[0,3,7],[-1,3,6]],wave:'sawtooth',hat:0,vol:.3},
 kart:{bpm:132,root:52,chords:[[0,4,7],[5,9,12],[2,5,9],[7,11,14]],wave:'square',hat:1,vol:.4},
 crumb:{bpm:100,root:55,chords:[[0,4,7],[2,5,9],[4,7,11],[5,9,12]],wave:'triangle',hat:0,vol:.45,pluck:1},
 diner:{bpm:76,root:53,chords:[[0,4,7,11],[2,5,9,12],[4,7,11,14],[5,9,12,16]],wave:'sine',hat:1,vol:.55},
 pit:{bpm:90,root:40,chords:[[0,3,7],[0,3,6],[-2,2,5],[-4,0,3]],wave:'sawtooth',hat:0,vol:.3}};
const mtof=n=>440*Math.pow(2,(n-69)/12);
function musNote(f,type,vol,t,dec){const c=A.ctx;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dec);o.connect(g);g.connect(A.mus);o.start(t);o.stop(t+dec+.05)}
function musHat(t,vol){const c=A.ctx;const s=c.createBufferSource();s.buffer=A.noise;const f=c.createBiquadFilter();f.type='highpass';f.frequency.value=7000;const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+.05);s.connect(f);f.connect(g);g.connect(A.mus);s.start(t,Math.random());s.stop(t+.08)}
function musTick(){if(!A.mus||!play.started)return;const c=A.ctx;const z=MUS[curZone]||MUS.lobby;const sp=60/z.bpm/2;
 while(A.musNext<c.currentTime+.25){const t=A.musNext,st=A.musStep;const bar=Math.floor(st/8)%4,ch=z.chords[bar],k=st%8;const v=.05*z.vol;
  if(k===0||k===4)musNote(mtof(z.root-12+ch[0]),'triangle',v*1.6,t,sp*3.5);
  const arp=[0,1,2,1,0,2,1,2][k]%ch.length;if(!(z.glitch&&Math.random()<.25))musNote(mtof(z.root+12+ch[arp]),z.wave,v*(z.pluck?.9:.55),t,z.pluck?sp*.9:sp*1.6);
  if(k===0)ch.forEach(n=>musNote(mtof(z.root+n),'sine',v*.35,t,sp*7.5));
  if(z.hat&&k%2===1)musHat(t,v*.5);
  A.musNext+=sp;A.musStep++}}

// ---------- siren beacons (lobby ceiling + every doorway)
const beaconBeam=(()=>{const t=ctex(64,128,(x)=>{const g=x.createLinearGradient(0,0,0,128);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.fillRect(0,0,64,128)});return t})();
function makeBeacon(parent,x,y,z,hang=true){const g=new THREE.Group();g.position.set(x,y,z);parent.add(g);
 const base=cyl(.07,.05,M.darkChrome,0,hang?.02:0,0,g,12);const dome=new THREE.Mesh(new THREE.SphereGeometry(.075,14,10,0,TAU,0,Math.PI/2),new THREE.MeshBasicMaterial({color:new THREE.Color(0xff2010).multiplyScalar(.6)}));dome.rotation.x=hang?Math.PI:0;dome.position.y=hang?-.0:0;g.add(dome);
 const rot=new THREE.Group();g.add(rot);const bm=new THREE.MeshBasicMaterial({map:beaconBeam,color:new THREE.Color(0xff3020).multiplyScalar(1.4),transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false});
 [0,Math.PI].forEach(a=>{const c=new THREE.Mesh(new THREE.ConeGeometry(.45,2.4,16,1,true),bm);c.rotation.z=Math.PI/2;c.position.x=1.2;const h=new THREE.Group();h.rotation.y=a;h.add(c);rot.add(h)});rot.position.y=hang?-.04:.04;rot.rotation.z=hang?-.25:.25;
 dome.userData.noAO=true;const b={g,dome,rot,bm};ALIVE.beacons.push(b);return b}
[[-9,-2],[9,-2],[-9,2],[9,2],[0,0]].forEach(([x,z])=>makeBeacon(lobby,x,LOBBY_H-.02,z));
WINGS.forEach(w=>{makeBeacon(w.g,0,WING_H-.05,-1.2)});
lobby.traverse(o=>{if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===1.8&&Math.abs(o.geometry.parameters.height-.3)<.001)ALIVE.ceil.push({m:o,base:o.material.color.clone(),mat:o.material})});
ALIVE.ceil.forEach(c=>{c.m.material=c.mat=c.mat.clone();c.base=c.mat.color.clone()});
SFX.siren=function(){if(!A.ctx)return;const c=A.ctx,t=c.currentTime;const o=c.createOscillator(),g=c.createGain(),l=c.createOscillator(),lg=c.createGain();o.type='sawtooth';o.frequency.value=700;l.frequency.value=1.6;lg.gain.value=260;l.connect(lg);lg.connect(o.frequency);const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=1800;
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.06,t+.15);g.gain.setValueAtTime(.06,t+2.6);g.gain.exponentialRampToValueAtTime(.0001,t+3.2);o.connect(f);f.connect(g);g.connect(A.master);o.start(t);l.start(t);o.stop(t+3.3);l.stop(t+3.3)};
let _lastJack=0;
function floorJackpot(at,col='#FFD400',label='JACKPOT'){if(FASTSIM)return;const now=performance.now()/1000;if(now-_lastJack<1.2)return;_lastJack=now;
 ALIVE.sirenT=6;SFX.siren();if(typeof screenFlash==='function')screenFlash(col,.3);SFX.crowd(.22);shake=Math.max(shake,.2);glitch(.35);if(at){flashAt(at,new THREE.Color(col).getHex(),30);burst(at,new THREE.Color(col).getHex(),70,2)}
 msg(`🚨 ${label}! 🚨`,col);ALIVE.flashCol=new THREE.Color(col);
 for(const n of ALIVE.npcs){if(!n.mesh.visible&&Math.random()<.6)continue;n.cheer=rand(1.6,2.6);n.look=at?at.clone():null;if(Math.random()<.5)npcEmote(n,pick(['!','★','♪']))}}

// ---------- NPC arcade-goers: v0.5 rigged crowd lives in 06b2-npc.js

// ---------- PA ticker (Mr. Toasty on the mic)
const PA_LINES=["Mr. Toasty here. Please do not feed the Stub Toaster your homework.","Reminder: jam is grape. It is always grape. Thank you.","Lost and found: one (1) sense of direction, last seen in the No Signal Hall.","The Breadlord would like a word. Several words. All of them about crumbs.","Today's special in the diner: toast. Yesterday's special: also toast.","If you hear a siren, someone won big. If you smell smoke, that's just the Crypt.","Cal the Repairman is not available for repairs. He is available for hockey.","Please keep your crusts inside the ride at all times.","The Rerun Recall machine remembers everything. Including what you did last summer. It was nice.","Monday Motors reminds you: every day is Monday if you believe.","Fun fact: a toaster has never once lost an argument.","Butter Slime has been located. Please stop petting Butter Slime.","Attention Prize Floor: the Golden Capsule is real and it is spectacular.","Do not zap the smoke detectors. They have feelings. Loud ones.","Uncle Crust is counting lint again. Please be patient. It is a lot of lint.","Our Swap Fridge is not a real fridge. Please remove your sandwich.","Mr. Toasty's tip of the hour: crumbs are just toast that believed in itself.","Will the owner of a stainless toy truck please move it out of Lane Slide.","Security reminds you that the Hive Skull is a mini, not a hat.","Breaking: the Static Shelf has spelled SIGNAL. Nobody knows what it means.","This has been a public service announcement from your local toaster. Pop!"];
{const bar=document.createElement('div');bar.id='pa';bar.innerHTML='<span class="lab">📢 PA</span><div class="win"><span id="paT"></span></div><span id="evtB"></span>';document.body.appendChild(bar);
 const st=document.createElement('style');st.textContent=`#pa{position:fixed;left:0;right:0;top:0;height:22px;z-index:13;display:flex;align-items:center;gap:8px;background:linear-gradient(90deg,rgba(0,0,0,.82),rgba(20,8,30,.7),rgba(0,0,0,.82));border-bottom:1px solid rgba(255,212,0,.35);font-family:"Courier New",monospace;font-weight:900;font-size:12px;color:#ffd400;pointer-events:none;letter-spacing:1px;text-shadow:0 0 6px rgba(255,212,0,.6)}#pa .lab{padding:0 8px;color:#000;background:#ffd400;height:100%;display:flex;align-items:center;text-shadow:none}#pa .win{flex:1;overflow:hidden;white-space:nowrap;position:relative;height:100%}#paT{position:absolute;left:100%;top:4px;white-space:nowrap}#evtB{padding:0 10px;color:#00f0ff;white-space:nowrap}#evtB.on{color:#000;background:#ffd400;height:100%;display:flex;align-items:center;animation:pulse 1s infinite}#msgs{top:30px!important}#ver{top:26px!important}`;document.head.appendChild(st)}
const PA={x:0,w:0,cur:'',idx:randi(0,PA_LINES.length-1),wait:2};
function paSay(t){PA.cur=t;$('paT').textContent=t;PA.w=$('paT').offsetWidth;PA.x=$('pa').querySelector('.win').offsetWidth;$('paT').style.left=PA.x+'px';if(play.started&&A.ctx){tone(988,'sine',.05,.15);tone(784,'sine',.05,.2,.15)}}
function paUpdate(dt){if(!PA.cur){PA.wait-=dt;if(PA.wait<=0){PA.idx=(PA.idx+1)%PA_LINES.length;paSay(PA_LINES[PA.idx])}return}PA.x-=dt*70;$('paT').style.left=PA.x+'px';if(PA.x<-PA.w-20){PA.cur='';PA.wait=rand(6,14)}}

// ---------- floor events
const EVT_SRC={id:'floor',screenPoint:()=>camera.position.clone().add(new THREE.Vector3(0,-.2,-.8).applyQuaternion(camera.quaternion))};
function startEvent(kind){const now=performance.now()/1000;ALIVE.evt={kind,until:now+(kind==='golden'?90:kind==='cards'?75:45)};
 if(kind==='golden'){paSay("⭐ GOLDEN HOUR! Every win on the floor pays 50% more for 90 seconds. Mr. Toasty is feeling generous. It won't last.");SFX.golden();floorJackpot(null,'#FFD400','GOLDEN HOUR')}
 else if(kind==='cards'){paSay("🃏 DOUBLE CARD MINUTE! Card drops are twice as likely for 75 seconds. Check your binder after.");SFX.card();msg('DOUBLE CARD MINUTE · card drops x2','#00f0ff')}
 else if(kind==='rain'){paSay("🎟 TICKET RAIN in the "+(curZone==='lobby'?'lobby':WING[curZone].name)+"! Walk into the falling Stubs to grab them.");SFX.fanfare();ticketRain()}}
function endEvent(){const e=ALIVE.evt;ALIVE.evt=null;if(!e)return;paSay(e.kind==='golden'?'Golden Hour is over. Mr. Toasty has returned to his usual stinginess.':e.kind==='cards'?'Double Card Minute is over. Back to regular card luck.':'The ticket rain has stopped. Somebody grab a mop.')}
function evtActive(k){return ALIVE.evt&&ALIVE.evt.kind===k}
// ticket rain: instanced paper stubs fall around you; walk through them to collect
const TK_N=26;const tkMesh=new THREE.InstancedMesh(new THREE.PlaneGeometry(.16,.08),new THREE.MeshBasicMaterial({map:ctex(64,32,(x)=>{x.fillStyle='#ffd400';x.fillRect(0,0,64,32);x.fillStyle='#111';x.font='bold 16px Impact';x.textAlign='center';x.fillText('STUB',32,22);x.fillStyle='#ff2bd6';x.fillRect(0,0,4,32);x.fillRect(60,0,4,32)}),side:THREE.DoubleSide}),TK_N);tkMesh.frustumCulled=false;tkMesh.count=0;tkMesh.userData.noAO=true;scene.add(tkMesh);
function ticketRain(){ALIVE.tickets=[];const c=play.pos;for(let i=0;i<TK_N;i++){let x,z,tries=0;do{x=c.x+rand(-4.5,4.5);z=c.z+rand(-4.5,4.5);tries++}while((zoneAt(new THREE.Vector3(x,0,z))!==curZone||COLL.some(b=>x>b.x0-.2&&x<b.x1+.2&&z>b.z0-.2&&z<b.z1+.2))&&tries<30);ALIVE.tickets.push({x,z,y:rand(3.5,6),vy:0,spin:rand(0,TAU),sp:rand(2,5),live:true,landed:0})}tkMesh.count=TK_N}
const _tm=new THREE.Matrix4(),_tq=new THREE.Quaternion(),_te=new THREE.Euler(),_ts=new THREE.Vector3(1,1,1),_tp=new THREE.Vector3();
function ticketsUpdate(dt){if(!ALIVE.tickets.length)return;let live=0;ALIVE.tickets.forEach((t,i)=>{if(!t.live){_tm.makeScale(0,0,0);tkMesh.setMatrixAt(i,_tm);return}live++;
 if(t.y>.02){t.y=Math.max(.02,t.y-dt*.9);t.spin+=dt*t.sp}else t.landed+=dt;
 const pd=Math.hypot(play.pos.x-t.x,play.pos.z-t.z);if(pd<.6&&t.y<2.2){t.live=false;stubs(1,EVT_SRC,null,'#FFD400',new THREE.Vector3(t.x,1,t.z));SFX.ding(randi(0,5))}
 if(t.landed>40)t.live=false;
 _te.set(t.y>.02?Math.sin(t.spin)*1.2:-Math.PI/2,t.spin,t.y>.02?Math.cos(t.spin*.7)*.6:0);_tq.setFromEuler(_te);_tp.set(t.x+Math.sin(t.spin*.5)*.1*(t.y>.02?1:0),t.y,t.z);_tm.compose(_tp,_tq,_ts);tkMesh.setMatrixAt(i,_tm)});
 tkMesh.instanceMatrix.needsUpdate=true;if(!live){ALIVE.tickets=[];tkMesh.count=0}}

// ---------- wrap payouts: golden hour bonus + floor-wide jackpots
{const _stubs0=stubs;stubs=function(n,m,label,col='#FFD400',at=null){let k=n;if(n>0&&evtActive('golden')&&m.id!=='floor'){k=Math.ceil(n*1.5)}_stubs0(k,m,label,col,at);
 if(!FASTSIM&&k>=12&&m.id!=='floor'){const p=at||(m.screenPoint&&m.screenPoint());floorJackpot(p,col,`${m.name||'JACKPOT'} · +${k}`)}else if(!FASTSIM&&k>=5&&m.screenPoint){shake=Math.max(shake,.08+k*.01);if(Math.random()<.5)for(const nn of ALIVE.npcs)if(nn.mesh.visible&&nn.pos.distanceTo(camera.position)<7&&Math.random()<.5){nn.cheer=1.2;nn.look=(at||m.worldPos).clone()}}}}
{const _bc0=bonusCard;bonusCard=function(w,ch,at){return _bc0(w,evtActive('cards')?Math.min(1,ch*2):ch,at)}}

// ---------- dust motes (drift through the light around you)
const DUST_N=Q.high?420:160;const dustGeo=new THREE.BufferGeometry();const dustPos=new Float32Array(DUST_N*3);for(let i=0;i<DUST_N;i++){dustPos[i*3]=rand(-5,5);dustPos[i*3+1]=rand(0,4);dustPos[i*3+2]=rand(-5,5)}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));
const dustTex=ctex(32,32,(x)=>{const g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,32,32)});
const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({size:.022,map:dustTex,color:new THREE.Color(1,.9,.7).multiplyScalar(.9),transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending}));dust.frustumCulled=false;dust.userData.noAO=true;scene.add(dust);
function dustUpdate(dt,now){const c=camera.position;for(let i=0;i<DUST_N;i++){let x=dustPos[i*3],y=dustPos[i*3+1],z=dustPos[i*3+2];x+=Math.sin(now*.3+i)*dt*.05;y+=Math.sin(now*.21+i*1.7)*dt*.03-dt*.01;z+=Math.cos(now*.27+i*.6)*dt*.05;
 if(x-c.x>5)x-=10;if(x-c.x<-5)x+=10;if(z-c.z>5)z-=10;if(z-c.z<-5)z+=10;if(y<0)y+=4;if(y>4)y-=4;dustPos[i*3]=x;dustPos[i*3+1]=y;dustPos[i*3+2]=z}dustGeo.attributes.position.needsUpdate=true}

// ---------- easter eggs
const KONAMI=['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];let eggBuf=[];
addEventListener('keydown',e=>{if(!play.started)return;const k=e.key.toLowerCase();eggBuf.push(k);if(eggBuf.length>12)eggBuf.shift();const s=eggBuf.join(',');
 if(s.endsWith(KONAMI.join(','))){eggBuf=[];ALIVE.eggs.konami=!ALIVE.eggs.konami;ALIVE.npcs.forEach(n=>n.crown.visible=ALIVE.eggs.konami);if(ALIVE.eggs.konami){if(!S.eggKonami){S.eggKonami=1;S.tokens+=50;hud();markSave();msg('TOASTY MODE: every arcade-goer is royalty now. +50 Tokens (once).','#FFD400')}else msg('TOASTY MODE: crowns on.','#FFD400');SFX.fanfare();ALIVE.npcs.forEach(n=>{n.cheer=2;n.look=camera.position.clone()})}else msg('Toasty mode off. Crowns returned to the Breadlord.')}
 const word=eggBuf.filter(x=>x.length===1).join('');if(word.endsWith('crumb')&&play.mode==='walk'){eggBuf=[];burst(camera.position.clone().add(new THREE.Vector3(0,-.3,-1).applyQuaternion(camera.quaternion)),0xd9a25a,80,2.2);SFX.crumble();msg('Crumbs everywhere. You did this.','#d9a25a')}
 if(word.endsWith('toasty')){eggBuf=[];paSay("Mr. Toasty here. Yes, I heard you. No, I will not pop up early. I have standards.")}});
// the Lost Sock under a diner booth
{const w=WING.diner;const sock=new THREE.Group();const sm=painted(0xf2ecd6,{rough:.9,clear:0});const a=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.18,10),sm);a.rotation.z=Math.PI/2;a.position.set(0,.04,0);sock.add(a);const b=new THREE.Mesh(new THREE.SphereGeometry(.05,10,8),sm);b.position.set(.1,.05,.02);sock.add(b);const st=new THREE.Mesh(new THREE.TorusGeometry(.041,.01,6,14),painted(0xff37cf,{rough:.6}));st.rotation.y=Math.PI/2;st.position.set(-.06,.04,0);sock.add(st);
 sock.position.copy(L2W(w,-2.85,0,-4.1));sock.rotation.y=.7;w.g.attach(sock);
 TARGETS.push({id:'sock',p:L2W(w,-2.85,.4,-4.1),r:1.6,zone:'diner',label:'E · Pick up the Lost Sock?',act:()=>{if(S.eggSock){msg('The sock is grateful but has nothing left to give.');return}S.eggSock=1;markSave();SFX.golden();stubs(10,EVT_SRC,'You found the Lost Sock! It was holding 10 Stubs the whole time. +10','#ff37cf');paSay('Attention: the Lost Sock has been found. We are all very relieved. Its partner remains at large.')}})}
// stand still in the Crypt and the candles talk
let stillT=0,lastP=new THREE.Vector3();

// ---------- per-frame
function aliveUpdate(dt,now){ALIVE.t+=dt;if(A.ctx&&!A.far)aliveAudio();
 for(const n of ALIVE.npcs)npcUpdate(n,dt,now);
 // siren
 const sOn=ALIVE.sirenT>0;if(sOn)ALIVE.sirenT-=dt;const k=sOn?Math.min(1,ALIVE.sirenT):0;
 for(const b of ALIVE.beacons){if(!isVisibleChain(b.g)&&!sOn)continue;b.rot.rotation.y=now*7;b.bm.opacity=k*.55;b.dome.material.color.set(0xff2010).multiplyScalar(sOn?(Math.sin(now*14)>0?5:1.5):.5)}
 for(const c of ALIVE.ceil){if(sOn)c.mat.color.set(Math.sin(now*12+c.m.position.x)>0?0xff2010:0xffd400).multiplyScalar(2.2);else if(evtActive('golden'))c.mat.color.copy(c.base).lerp(new THREE.Color(0xffc030).multiplyScalar(2),.5+.5*Math.sin(now*2+c.m.position.x*.5));else c.mat.color.copy(c.base).multiplyScalar(.8+.2*Math.sin(now*1.4-c.m.position.x*.32+c.m.position.z*.5))}
 if(sOn&&LP.flash.intensity<4&&Math.sin(now*7)>.6){LP.flash.position.copy(camera.position).add(new THREE.Vector3(0,2.5,0));LP.flash.color.set(0xff2010);LP.flash.intensity=6}
 // events
 const tn=now;if(play.started){ALIVE.evtAt-=dt;if(!ALIVE.evt&&ALIVE.evtAt<=0){ALIVE.evtAt=rand(180,300);startEvent(pick(['golden','rain','cards']))}if(ALIVE.evt&&tn>ALIVE.evt.until)endEvent()}
 const eb=$('evtB');const et=ALIVE.evt?`${ALIVE.evt.kind==='golden'?'⭐ GOLDEN HOUR +50%':ALIVE.evt.kind==='cards'?'🃏 CARDS x2':'🎟 TICKET RAIN'} · ${Math.max(0,Math.ceil(ALIVE.evt.until-tn))}s`:'';if(eb.textContent!==et){eb.textContent=et;eb.className=et?'on':''}
 ticketsUpdate(dt);paUpdate(dt);dustUpdate(dt,now);
 // ambience
 if(A.crowd&&play.started){const vis=ALIVE.npcs.filter(n=>n.mesh.visible).length;const base=curZone==='lobby'?.75:.4;A.crowd.gain.setTargetAtTime(base*(.6+vis*.06)*(sOn?1.8:1),A.ctx.currentTime,.8);
  if(Math.random()<dt*2)for(const b of A.crowdBands){b.g.gain.setTargetAtTime(b.b*rand(.4,1.5),A.ctx.currentTime,.25);b.bf.frequency.setTargetAtTime(b.f*rand(.8,1.25),A.ctx.currentTime,.3)}
  A.mus.gain.setTargetAtTime(modal.open?.4:1,A.ctx.currentTime,.5);musTick();
  ALIVE.nextWin-=dt;if(ALIVE.nextWin<0){ALIVE.nextWin=rand(7,18);distantWin(rand(.4,.9))}
  ALIVE.nextClink-=dt;if(ALIVE.nextClink<0){ALIVE.nextClink=rand(.25,1.1);const n=randi(1,3);for(let i=0;i<n;i++){farTone(rand(2600,4200),'sine',.02,.08,i*rand(.03,.09));farNoise(.015,.03,6000,2,i*.05)}if(Math.random()<.15)farNoise(.05,.4,300,.6)}}
 // light flicker: occasionally a lamp in your wing stutters
 if(Math.random()<dt*.12){const l=pick(LP.pts);if(l.userData.base>0){l.userData.dipT=rand(.15,.5)}}
 for(const l of LP.pts){if(l.userData.dipT>0){l.userData.dipT-=dt;l.intensity*=Math.random()<.5?.25:1}}
 // still in the crypt
 if(curZone==='crypt'&&play.mode==='walk'){if(play.pos.distanceTo(lastP)<.01)stillT+=dt;else stillT=0;if(stillT>30&&!ALIVE.eggs.whisper){ALIVE.eggs.whisper=1;msg('The candles whisper: "psst... the Gold Shelf likes a nudge."','#ffa030');SFX.static(.1)}}lastP.copy(play.pos)}
