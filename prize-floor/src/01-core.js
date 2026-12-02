import * as THREE from 'three';
import RAPIER from 'rapier';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {GTAOPass} from 'three/addons/postprocessing/GTAOPass.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

const VERSION='0.7.7';
const QS=new URLSearchParams(location.search);let FASTSIM=false;
const $=id=>document.getElementById(id);
const rand=(a,b)=>a+Math.random()*(b-a);
const randi=(a,b)=>Math.floor(rand(a,b+1));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const TAU=Math.PI*2;
let isTouch=!QS.has('desktop')&&(matchMedia('(pointer: coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover: hover)').matches));

// ================= SAVE =================
const SAVE_KEY='tpf_v02',OLD_KEY='tpf_v01';
const START_TOKENS=1000;
const DEFAULT_STATE={v:2,tokens:START_TOKENS,starter1k:1,stubs:0,counted:0,owned:[],cards:{},fortuneUntil:0,crusted:0,changeAt:0,signal:[0,0,0,0,0,0],pitCurseUntil:0,since:{},stats:{drops:0,paid:0,toasts:0,golden:0,plays:{}},tables:{},quality:isTouch?'low':'high'};
let S;
function loadSave(){
 let raw=null;try{raw=JSON.parse(localStorage.getItem(SAVE_KEY)||'null')}catch(e){}
 if(!raw){try{const o=JSON.parse(localStorage.getItem(OLD_KEY)||'null');if(o){raw={tokens:o.tokens,stubs:o.stubs,counted:o.counted,owned:o.owned||[],fortuneUntil:o.fortuneUntil||0,crusted:o.crusted||0,stats:Object.assign({},DEFAULT_STATE.stats,o.stats||{}),tables:{goldshelf:o.table||null}}}}catch(e){}}
 const s=Object.assign(structuredClone(DEFAULT_STATE),raw||{});
 if(raw && !raw.starter1k)s.starter1k=0;
 s.stats=Object.assign(structuredClone(DEFAULT_STATE.stats),s.stats||{});if(!s.stats.plays)s.stats.plays={};
 if(!Array.isArray(s.signal)||s.signal.length!==6)s.signal=[0,0,0,0,0,0];
 if(!s.cards||typeof s.cards!=='object')s.cards={};if(!s.tables)s.tables={};if(!s.since)s.since={};
 return s}
S=loadSave();
if(QS.has('reset')){S=structuredClone(DEFAULT_STATE)}
let needStarterSave=false;
if(!S.starter1k){S.tokens=Math.max(S.tokens,START_TOKENS);S.starter1k=1;needStarterSave=true}
if(QS.has('rich')){S.counted=Math.max(S.counted,3000);S.stubs=Math.max(S.stubs,140);S.tokens=Math.max(S.tokens,400)}
if(QS.get('q')==='low'||QS.get('q')==='high')S.quality=QS.get('q');
let saveDirty=needStarterSave,lastTableSave=0;
function markSave(){saveDirty=true}
const PUSHERS=[];
function writeSave(withTables){
 try{if(withTables)for(const p of PUSHERS)if(p.dirtyTable||!S.tables[p.id]){S.tables[p.id]=p.serialize();p.dirtyTable=false}
  localStorage.setItem(SAVE_KEY,JSON.stringify(S));saveDirty=false}catch(e){}}
addEventListener('pagehide',()=>writeSave(true));
addEventListener('beforeunload',()=>writeSave(true));

// ================= AUDIO (procedural WebAudio) =================
const A={ctx:null,master:null,amb:{},last:{}};
function audioUnlock(){audioInit();const c=A.ctx;if(!c)return;if(c.state!=='running'){try{c.resume()}catch(e){}}if(!A.unlocked){try{const b=c.createBuffer(1,1,22050),src=c.createBufferSource();src.buffer=b;src.connect(c.destination);src.start(0);A.unlocked=true}catch(e){}}}
if(QS.has('shot'))window.__audioState=()=>A.ctx?A.ctx.state:'none';
function audioInit(){
 if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return}
 try{A.ctx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){return}
 const c=A.ctx;const comp=c.createDynamicsCompressor();comp.connect(c.destination);
 A.master=c.createGain();A.master.gain.value=.55;A.master.connect(comp);
 const nb=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;A.noise=nb;
 const mk=(id,{drone=[],droneType='sawtooth',droneVol=.04,lp=320,noiseVol=0,noiseF=500,pad=[],padType='triangle',padVol=.012,hum=0})=>{
  const g=c.createGain();g.gain.value=0;g.connect(A.master);A.amb[id]=g;
  const f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=lp;f.connect(g);
  drone.forEach(fr=>{const o=c.createOscillator();o.type=droneType;o.frequency.value=fr;const gg=c.createGain();gg.gain.value=droneVol;o.connect(gg);gg.connect(f);o.start()});
  if(noiseVol){const s=c.createBufferSource();s.buffer=nb;s.loop=true;const bf=c.createBiquadFilter();bf.type='bandpass';bf.frequency.value=noiseF;bf.Q.value=.7;const ng=c.createGain();ng.gain.value=noiseVol;s.connect(bf);bf.connect(ng);ng.connect(g);s.start();const l=c.createOscillator();l.frequency.value=.07;const lg=c.createGain();lg.gain.value=noiseF*.5;l.connect(lg);lg.connect(bf.frequency);l.start()}
  pad.forEach((fr,i)=>{const o=c.createOscillator();o.type=padType;o.frequency.value=fr;const gg=c.createGain();gg.gain.value=padVol;const t=c.createOscillator();t.frequency.value=.13+i*.05;const tg=c.createGain();tg.gain.value=padVol*.8;t.connect(tg);tg.connect(gg.gain);t.start();o.connect(gg);gg.connect(g);o.start()});
  if(hum){const o=c.createOscillator();o.type='square';o.frequency.value=hum;const hf=c.createBiquadFilter();hf.type='lowpass';hf.frequency.value=180;const hg=c.createGain();hg.gain.value=.022;o.connect(hf);hf.connect(hg);hg.connect(g);o.start()}};
 mk('lobby',{hum:60,pad:[220,277.2,329.6],lp:2000});
 mk('crypt',{drone:[55,55.7,82.4],droneVol:.05,noiseVol:.05,noiseF:500});
 mk('signal',{drone:[49,73.4],droneType:'square',droneVol:.02,lp:600,noiseVol:.06,noiseF:3200,hum:50});
 mk('crumb',{pad:[196,246.9,293.7,392],padType:'sine',padVol:.014,lp:1500,noiseVol:.012,noiseF:900});
 mk('pit',{drone:[41.2,61.7,62.3],droneVol:.045,lp:260,noiseVol:.02,noiseF:240,hum:60});
 mk('kart',{pad:[261.6,329.6,392,493.9],padType:'sawtooth',padVol:.006,lp:1400,drone:[65.4],droneVol:.03});
 mk('diner',{pad:[174.6,220,261.6,329.6],padType:'sine',padVol:.016,lp:1200,hum:60,noiseVol:.008,noiseF:2500});
 setAmb(curZone)}
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function tone(f,type,vol,dec,when=0,glide=0){if(!A.ctx)return;const c=A.ctx,t=c.currentTime+when;const o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(glide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f*glide),t+dec);env(g,t,.004,vol,dec);o.connect(g);g.connect(A.master);o.start(t);o.stop(t+dec+.05)}
function noise(vol,dec,freq,q=1,when=0,type='bandpass'){if(!A.ctx)return;const c=A.ctx,t=c.currentTime+when;const s=c.createBufferSource();s.buffer=A.noise;const f=c.createBiquadFilter();f.type=type;f.frequency.value=freq;f.Q.value=q;const g=c.createGain();env(g,t,.003,vol,dec);s.connect(f);f.connect(g);g.connect(A.master);s.start(t,Math.random());s.stop(t+dec+.05)}
function rl(k,ms){const n=performance.now();if(A.last[k]&&n-A.last[k]<ms)return false;A.last[k]=n;return true}
const SFX={
 clink(v=.3,pitch=1){if(!rl('clink',28))return;const f=rand(2600,4200)*pitch;tone(f,'sine',.09*v,.09);tone(f*1.51,'sine',.05*v,.06);noise(.06*v,.03,7000,2)},
 thud(v=.3){if(!rl('thud',40))return;tone(rand(140,220),'triangle',.12*v,.08);noise(.08*v,.05,900,1)},
 drop(){tone(900,'triangle',.08,.08,0,.6);noise(.05,.05,3000,1)},
 pay(n=2){tone(1318,'square',.06,.08);tone(1760,'square',.06,.12,.07);for(let i=0;i<Math.min(n,8);i++)noise(.06,.02,4500,6,.12+i*.045)},
 lose(){tone(330,'sawtooth',.06,.25,0,.5)},
 tick(){if(!rl('tick',35))return;tone(2200,'square',.03,.02);noise(.04,.015,5000,4)},
 pop(){tone(180,'triangle',.25,.25,0,3.2);tone(520,'sine',.1,.3,.05,1.8);noise(.12,.08,2000,1)},
 heat(){tone(110,'sawtooth',.05,.15)},
 burnt(){noise(.25,.6,600,.5,0,'lowpass');tone(98,'sawtooth',.1,.5,0,.6)},
 golden(){[784,988,1175,1568].forEach((f,i)=>tone(f,'triangle',.1,.25,i*.08))},
 fanfare(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,'square',.07,.18,i*.09))},
 deny(){tone(160,'square',.08,.15);tone(120,'square',.08,.2,.12)},
 skull(){[392,330,262,523].forEach((f,i)=>tone(f,'sawtooth',.06,.2,i*.1));noise(.1,.4,1500,.5)},
 nudge(){tone(70,'sine',.4,.3,0,.6);noise(.2,.2,300,.5)},
 static(v=.2){noise(v,.35,4000,.4)},
 ding(i=0){tone(880*Math.pow(1.122,i),'triangle',.1,.3);tone(1760*Math.pow(1.122,i),'sine',.05,.2,.02)},
 reel(){if(!rl('reel',60))return;tone(rand(300,420),'square',.025,.03)},
 stop(){tone(240,'square',.06,.06);noise(.08,.04,1200,2)},
 move(){tone(520,'triangle',.05,.06,0,1.3)},
 match(n=3){for(let i=0;i<Math.min(n,6);i++)tone(660+i*110,'triangle',.07,.12,i*.05)},
 vroom(){tone(90,'sawtooth',.07,.4,0,2.2)},
 crash(){noise(.2,.3,700,.6);tone(80,'square',.08,.25,0,.5)},
 card(){noise(.1,.08,6000,1);tone(1400,'sine',.05,.1,.03,1.5)},
 bell(){tone(1568,'sine',.12,.6);tone(2349,'sine',.05,.4)},
};
let curZone='lobby';
function setAmb(z){if(!A.ctx)return;const t=A.ctx.currentTime;for(const k in A.amb)A.amb[k].gain.setTargetAtTime(k===z?.9:0,t,.6)}

// ================= UI =================
function msg(t,col){const m=document.createElement('div');m.className='msg';m.textContent=t;if(col)m.style.borderLeftColor=col;$('msgs').appendChild(m);setTimeout(()=>m.remove(),2800);while($('msgs').children.length>4)$('msgs').firstChild.remove()}
let lastBuff='',lastHud={};
function bump(id){const e=$(id);e.classList.add('bump');setTimeout(()=>e.classList.remove('bump'),160)}
function cardCount(){return Object.keys(S.cards).filter(k=>S.cards[k]>0).length}
function hud(){const v={hTok:S.tokens,hUn:Math.floor(S.stubs),hCo:S.counted,hCd:`${cardCount()}/30`};for(const k in v){if(lastHud[k]!==v[k]){if(lastHud[k]!==undefined)bump(k);$(k).textContent=v[k];lastHud[k]=v[k]}}
 let b='';const fl=S.fortuneUntil-Date.now();if(fl>0)b+=`🔥 CHARRED FORTUNE x3 · ${Math.ceil(fl/1000)}s `;if(S.crusted>0)b+=`🍞 CRUSTED · next ${S.crusted} Gold Shelf coins pay 0 `;const pc=S.pitCurseUntil-Date.now();if(pc>0)b+=`☠ DEBT DOZER CURSED · ${Math.ceil(pc/1000)}s`;if(b!==lastBuff){$('buff').textContent=b;lastBuff=b}}
let zoneTimer=0;
function zoneBanner(name,sub){$('zn').textContent=name;$('zs').textContent=sub||'';$('zone').style.opacity=1;clearTimeout(zoneTimer);zoneTimer=setTimeout(()=>$('zone').style.opacity=0,2200)}
const _pp=new THREE.Vector3();
function popText(worldPos,text,col){_pp.copy(worldPos).project(camera);if(_pp.z>1)return;const e=document.createElement('div');e.className='pop';e.textContent=text;if(col)e.style.color=col;e.style.left=((_pp.x*.5+.5)*innerWidth)+'px';e.style.top=((-_pp.y*.5+.5)*innerHeight)+'px';document.body.appendChild(e);setTimeout(()=>e.remove(),1150)}

// ================= RENDERER / POST =================
const canvas=$('c');
const renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:QS.has('shot')});
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x000000);
scene.fog=new THREE.FogExp2(0x050308,.025);
const camera=new THREE.PerspectiveCamera(70,1,.03,90);
const CRT={uniforms:{tDiffuse:{value:null},uT:{value:0},uG:{value:0},uR:{value:new THREE.Vector2(1,1)},uS:{value:1},uTint:{value:new THREE.Vector3(1,1,1)},uLift:{value:new THREE.Vector3(0,0,0)},uSat:{value:1.08},uCon:{value:1.05},uVig:{value:.85},uGr:{value:.03},uFl:{value:new THREE.Vector3(0,0,0)}},
 vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float uT,uG,uS,uSat,uCon,uVig,uGr;uniform vec2 uR;uniform vec3 uTint,uLift,uFl;varying vec2 vUv;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 c=vUv-.5;vec2 uv=.5+c*(1.+.022*dot(c,c));
  if(uG>0.){float row=floor(uv.y*36.);float r=h(vec2(row,floor(uT*24.)));if(r<.3*uG)uv.x+=(r-.15)*.12*uG;}
  float ca=.0005+.0022*dot(c,c)+.007*uG;
  vec3 col=vec3(texture2D(tDiffuse,uv+vec2(ca,0.)).r,texture2D(tDiffuse,uv).g,texture2D(tDiffuse,uv-vec2(ca,0.)).b);
  float s=.5+.5*sin(vUv.y*uR.y*3.14159*.5);col*=1.-uS*.06*(1.-s);
  col=col*uTint+uLift*(1.-col);
  float L=dot(col,vec3(.299,.587,.114));col=mix(vec3(L),col,uSat);col=(col-.5)*uCon+.5;
  col=max(col,0.);col+=uFl*(.35+.65*dot(c,c)*2.);
  col*=1.-uVig*dot(c,c)*(1.+.25*dot(c,c));
  float g=h(vUv*uR*.5+fract(uT*7.))-.5;col+=g*uGr*(1.-L*.6);
  if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.)col=vec3(0.);
  gl_FragColor=vec4(col,1.);}`};
const Q={high:S.quality!=='low'};
let composer=null,bloomPass=null,gtaoPass=null,crtPass=null;
function buildComposer(){
 if(composer){composer.renderTarget1.dispose();composer.renderTarget2.dispose();composer.passes.forEach(p=>p.dispose&&p.dispose())}
 const hi=Q.high,w=innerWidth,h=innerHeight;
 const pr=hi?Math.min(devicePixelRatio,1.5):Math.min(devicePixelRatio,1);
 renderer.setPixelRatio(pr);renderer.setSize(w,h,false);
 const rt=new THREE.WebGLRenderTarget(w*pr,h*pr,{type:THREE.HalfFloatType,samples:hi?4:0});
 composer=new EffectComposer(renderer,rt);composer.setPixelRatio(pr);composer.setSize(w,h);
 composer.addPass(new RenderPass(scene,camera));
 gtaoPass=null;
 if(hi&&!QS.has('noao')){gtaoPass=new GTAOPass(scene,camera,w,h);
  gtaoPass.overrideVisibility=function(){const cache=this._visibilityCache;this.scene.traverse(o=>{cache.set(o,o.visible);if(o.isPoints||o.isLine||o.isSprite||o.userData.noAO||(o.material&&!Array.isArray(o.material)&&(o.material.transparent||o.material.isMeshBasicMaterial)))o.visible=false})};
  const os=gtaoPass.setSize.bind(gtaoPass);gtaoPass.setSize=(a,b)=>os(Math.max(2,Math.floor(a*.6)),Math.max(2,Math.floor(b*.6)));gtaoPass.setSize(w*pr,h*pr);
  gtaoPass.blendIntensity=.9;gtaoPass.updateGtaoMaterial({radius:.45,distanceExponent:1.4,thickness:1.2,scale:1.1,samples:hi?12:8});gtaoPass.updatePdMaterial({lumaPhi:10,depthPhi:2,normalPhi:3,radius:6,rings:2,samples:10});
  composer.addPass(gtaoPass)}
 bloomPass=new UnrealBloomPass(new THREE.Vector2(w,h),+(QS.get("bs")||(hi?.38:.32)),+(QS.get("br")||.35),+(QS.get("bt")||1.0));composer.addPass(bloomPass);
 composer.addPass(new OutputPass());
 crtPass=new ShaderPass(CRT);crtPass.uniforms.uR.value.set(w*pr,h*pr);composer.addPass(crtPass);
 camera.aspect=w/h;{const a=w/h;const f=a<1.2?Math.min(100,2*Math.atan(Math.tan(35*Math.PI/180)*1.2/a)*180/Math.PI):70;camera.fov=f;camera.userData.baseFov=f}camera.updateProjectionMatrix();
 $('qv').textContent=`GRAPHICS: ${hi?'HIGH':'LOW'} (O to switch)`;
 $('qLow').classList.toggle('on',!hi);$('qHigh').classList.toggle('on',hi)}
function applyShadows(){const on=Q.high;if(renderer.shadowMap.enabled!==on){renderer.shadowMap.enabled=on;scene.traverse(o=>{if(o.material){(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.needsUpdate=true)}})}}
function setQuality(q){Q.high=q==='high';S.quality=q;markSave();applyShadows();buildComposer();if(typeof LP!=='undefined')LP.spot.castShadow=Q.high}
addEventListener('resize',()=>buildComposer());

// ================= TEXTURES =================
const loadedTex=[];
function ctex(w,h,draw,{nearest=false,rep=null,srgb=true}={}){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const x=cv.getContext('2d');draw(x,w,h);const t=new THREE.CanvasTexture(cv);if(srgb)t.colorSpace=THREE.SRGBColorSpace;if(nearest){t.magFilter=THREE.NearestFilter;t.minFilter=THREE.NearestMipmapLinearFilter}t.anisotropy=8;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1])}t.userData={cv,x};return t}
// height canvas -> tangent-space normal map
function normalFromHeight(hcv,strength=2,rep=null){const w=hcv.width,h=hcv.height;const src=hcv.getContext('2d').getImageData(0,0,w,h).data;
 return ctex(w,h,(x)=>{const out=x.createImageData(w,h);const H=(i,j)=>src[(((j+h)%h)*w+((i+w)%w))*4]/255;
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const dx=(H(i+1,j)-H(i-1,j))*strength,dy=(H(i,j+1)-H(i,j-1))*strength;const l=Math.hypot(dx,dy,1);const k=(j*w+i)*4;out.data[k]=(-dx/l*.5+.5)*255;out.data[k+1]=(dy/l*.5+.5)*255;out.data[k+2]=(1/l*.5+.5)*255;out.data[k+3]=255}
  x.putImageData(out,0,0)},{srgb:false,rep})}
function canvasOf(w,h,draw){const cv=document.createElement('canvas');cv.width=w;cv.height=h;draw(cv.getContext('2d'),w,h);return cv}
const imgCache={};
function loadImg(url){if(!imgCache[url]){const im=new Image();imgCache[url]={im,ready:new Promise(r=>{im.onload=()=>r(true);im.onerror=()=>r(false)})};im.src=url}return imgCache[url]}
function imgTex(url,{fallback='#111',w=256,h=256,draw=null}={}){const t=ctex(w,h,(x)=>{x.fillStyle=fallback;x.fillRect(0,0,w,h)});const L=loadImg(url);
 const p=L.ready.then(ok=>{if(!ok)return;const x=t.userData.x;if(draw)draw(x,L.im,w,h);else x.drawImage(L.im,0,0,w,h);t.needsUpdate=true});loadedTex.push(p);return t}
const PAL={k:'#0b0a0f',w:'#f4f1e8',b:'#b9b2a2',y:'#ffd400',o:'#c8862a',g:'#8a5a12',m:'#ff2bd6',c:'#00f0ff',t:'#e3a24a',T:'#9a5a1c',u:'#f6d36b',p:'#7a2cff',s:'#a9b3bd',S:'#5c6570',r:'#b54e8c',e:'#ffffff',R:'#ff0040',n:'#ff5a00'};
function pix(x,map,ox,oy,sc,pal=PAL){map.forEach((row,j)=>{for(let i=0;i<row.length;i++){const ch=row[i];if(ch==='.')continue;x.fillStyle=pal[ch]||ch;x.fillRect(ox+i*sc,oy+j*sc,sc,sc)}})}
const SKULL=["...kkkkkk...","..kwwwwwwk..",".kwwwwwwwwk.","kwwwwwwwwwwk","kwkkkwwkkkwk","kwkckwwkckwk","kwkkkwwkkkwk","kwwwwkkwwwwk",".kwwwkkwwwk.","..kwwwwwwk..","..kwkwkwkk..","...kkkkkk..."];
const TOASTSKULL=["..kkkkkkkk..",".kTTTTTTTTk.","kTttttttttTk","kTttttttttTk","kTtkkttkktTk","kTtkyttkytTk","kTtkkttkktTk","kTttttkttttk","kTtttkkktttk","kTttkwkwkttk","kTTTTTTTTTTk",".kkkkkkkkkk."];
const TOASTLORD=["....y.y.y....","....yyyyy....","..sssssssss..",".sSSSSSSSSSs.",".sSkkSSSkkSs.",".sSkySSSkySs.",".sSSSSkSSSSs.",".sSSSkkkSSSs.",".ssssssssss..","..ttttttttt..",".ttTttttTttt.","..tt.....tt..","..kk.....kk.."];
const TOAST=["..TTTTTTTT..",".TttttttttT.","TttttttttttT","TttttttttttT",".TttttttttT.",".TttttttttT.",".TttttttttT.",".TttttttttT.",".TttttttttT.",".TTTTTTTTTT."];
function noiseTex(w,h,base,amt,rep,{nearest=false,spots=0,spotCol='rgba(0,0,0,.2)'}={}){return ctex(w,h,(x)=>{x.fillStyle=base;x.fillRect(0,0,w,h);const id=x.getImageData(0,0,w,h);for(let i=0;i<id.data.length;i+=4){const n=(Math.random()-.5)*amt;id.data[i]+=n;id.data[i+1]+=n;id.data[i+2]+=n}x.putImageData(id,0,0);for(let i=0;i<spots;i++){x.fillStyle=spotCol;x.beginPath();x.ellipse(rand(0,w),rand(0,h),rand(4,w/8),rand(3,h/10),rand(0,3),0,TAU);x.fill()}},{rep,nearest})}
function stoneTex(base=[38,36,44]){return ctex(128,128,(x,w,h)=>{x.fillStyle=`rgb(${base})`;x.fillRect(0,0,w,h);
 for(let r=0;r<4;r++){const off=(r%2)*32;for(let cI=-1;cI<3;cI++){const bx=cI*64+off,by=r*32;const v=rand(-10,12);x.fillStyle=`rgb(${base[0]+v},${base[1]+v},${base[2]+v+rand(-3,6)})`;x.fillRect(bx+2,by+2,60,28);
  for(let i=0;i<40;i++){x.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,255,255'},${rand(.04,.12)})`;x.fillRect(bx+2+Math.floor(rand(0,58)),by+2+Math.floor(rand(0,26)),2,2)}}}
 x.fillStyle='rgba(0,0,0,.7)';for(let r=0;r<=4;r++)x.fillRect(0,r*32,w,2)},{rep:[1,1]})}
function stoneHeight(){return canvasOf(128,128,(x,w,h)=>{x.fillStyle='#fff';x.fillRect(0,0,w,h);x.fillStyle='#000';for(let r=0;r<=4;r++)x.fillRect(0,r*32-1,w,4);for(let r=0;r<4;r++){const off=(r%2)*32;for(let c=-1;c<3;c++)x.fillRect(c*64+off-1,r*32,4,32)}x.filter='blur(1.5px)';x.drawImage(x.canvas,0,0);x.filter='none'})}
function makeSign(text,{w=1024,h=192,col='#FFD400',glow='#ff2bd6',font='Impact, "Arial Black", sans-serif',size=120,bg=null,sub=null,subCol='#00f0ff',border=null}={}){
 return ctex(w,h,(x)=>{if(bg){x.fillStyle=bg;x.fillRect(0,0,w,h)}if(border){x.strokeStyle=border;x.lineWidth=8;x.strokeRect(6,6,w-12,h-12)}x.textAlign='center';x.textBaseline='middle';const y=sub?h*.4:h/2;x.font=`${size}px ${font}`;
  const mw=x.measureText(text).width;if(mw>w*.92){x.font=`${Math.floor(size*w*.92/mw)}px ${font}`}
  x.shadowColor=glow;x.shadowBlur=24;x.fillStyle=glow;x.fillText(text,w/2+4,y);x.fillStyle='#00f0ff';x.globalAlpha=.55;x.fillText(text,w/2-4,y);x.globalAlpha=1;x.fillStyle=col;x.shadowBlur=30;x.shadowColor=col;x.fillText(text,w/2,y);
  if(sub){x.shadowBlur=10;x.shadowColor=subCol;let fs=Math.round(size*.36);x.font=`bold ${fs}px system-ui, sans-serif`;const m2=x.measureText(sub).width;if(m2>w*.95)x.font=`bold ${Math.floor(fs*w*.95/m2)}px system-ui, sans-serif`;x.fillStyle=subCol;x.fillText(sub,w/2,h*.8)}})}
function signMesh(tex,wid,hei,boost=1.6){const m=new THREE.Mesh(new THREE.PlaneGeometry(wid,hei),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false}));m.material.color.setScalar(boost);m.userData.noAO=true;return m}
const atlasImg=loadImg('assets/nft-atlas.webp');
function artTex(i){const t=ctex(96,96,(x)=>{x.fillStyle='#111';x.fillRect(0,0,96,96)});atlasImg.ready.then(ok=>{if(!ok)return;const x=t.userData.x;x.imageSmoothingEnabled=false;x.drawImage(atlasImg.im,(i%8)*48,Math.floor(i/8)*48,48,48,0,0,96,96);t.needsUpdate=true});return t}
const ART={pit:['skulrz4211','messed58','messed74','skulrz4289','messed186','skulrz4076','skulrz4173','skulrz4493'].map(n=>`assets/art/pit-${n}.jpg`),
 skz:['neon-skull','pop-skullz','thermal-skull','aesthetic-overload','glitch-portrait','red-skullz'].map(n=>`assets/art/skz-${n}.jpg`),
 photo:['chrome-skull','winged-skull','crystal-crown-skull','black-chrome-skull','pyrite-flame-shelf','no-evil-totem','desk-four-skulls','lowpoly-row'].map(n=>`assets/photo/${n}.jpg`)};

// ================= MATERIALS (PBR) =================
const brushedRough=ctex(256,256,(x,w,h)=>{x.fillStyle='#777';x.fillRect(0,0,w,h);for(let i=0;i<900;i++){const g=randi(90,170);x.fillStyle=`rgb(${g},${g},${g})`;x.fillRect(0,rand(0,h),w,rand(.5,1.5))}},{srgb:false,rep:[2,2]});
const plasticNoise=noiseTex(128,128,'#808080',18,[3,3]);plasticNoise.colorSpace=THREE.NoColorSpace;
const feltTex=noiseTex(256,256,'#7a1a3a',40,[4,4]);
const M={
 chrome:new THREE.MeshPhysicalMaterial({color:0xe8edf2,metalness:1,roughness:.18,clearcoat:.3,clearcoatRoughness:.08}),
 brushed:new THREE.MeshStandardMaterial({color:0xc8ced6,metalness:1,roughness:.38,roughnessMap:brushedRough}),
 darkChrome:new THREE.MeshStandardMaterial({color:0x4a5058,metalness:1,roughness:.28}),
 brass:new THREE.MeshStandardMaterial({color:0xd6a64a,metalness:1,roughness:.3}),
 gold:new THREE.MeshPhysicalMaterial({color:0xffc832,metalness:1,roughness:.2,clearcoat:.3,emissive:0x3a2600,emissiveIntensity:.25}),
 black:new THREE.MeshPhysicalMaterial({color:0x0b0a0f,metalness:.1,roughness:.35,clearcoat:.6,clearcoatRoughness:.2}),
 matteBlack:new THREE.MeshStandardMaterial({color:0x101014,metalness:.1,roughness:.85}),
 plasticY:new THREE.MeshPhysicalMaterial({color:0xffd400,roughness:.35,roughnessMap:plasticNoise,clearcoat:.5,clearcoatRoughness:.25}),
 plasticW:new THREE.MeshPhysicalMaterial({color:0xf2ecd6,roughness:.4,clearcoat:.4}),
 rubber:new THREE.MeshStandardMaterial({color:0x151515,roughness:.95}),
 glass:new THREE.MeshPhysicalMaterial({color:0xcff4ff,metalness:0,roughness:.03,transparent:true,opacity:.12,depthWrite:false,envMapIntensity:1.6,clearcoat:1,clearcoatRoughness:0,specularIntensity:1}),
 felt:new THREE.MeshStandardMaterial({map:feltTex,roughness:1}),
 neonM:new THREE.MeshBasicMaterial({color:new THREE.Color(0xff2bd6).multiplyScalar(3),fog:false}),
 neonC:new THREE.MeshBasicMaterial({color:new THREE.Color(0x00f0ff).multiplyScalar(3),fog:false}),
 neonY:new THREE.MeshBasicMaterial({color:new THREE.Color(0xffd400).multiplyScalar(3),fog:false}),
 neonR:new THREE.MeshBasicMaterial({color:new THREE.Color(0xff3020).multiplyScalar(3),fog:false}),
 neonW:new THREE.MeshBasicMaterial({color:new THREE.Color(0xfff4e0).multiplyScalar(3),fog:false}),
 bulb:new THREE.MeshBasicMaterial({color:new THREE.Color(0xffe0a0).multiplyScalar(4),fog:false}),
};
M.glass.userData.noAO=true;
function neon(col,k=3){return new THREE.MeshBasicMaterial({color:new THREE.Color(col).multiplyScalar(k),fog:false})}
function painted(col,{rough=.45,metal=0,clear=.5,map=null}={}){return new THREE.MeshPhysicalMaterial({color:col,roughness:rough,metalness:metal,clearcoat:clear,clearcoatRoughness:.2,map})}
const _boxGeoCache={};
function box(w,h,d,mat,x=0,y=0,z=0,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);parent.add(m);return m}
function rbox(w,h,d,mat,x=0,y=0,z=0,parent=scene,r=null){const rad=r??Math.min(w,h,d)*.12;const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,rad),mat);m.position.set(x,y,z);parent.add(m);return m}
function cyl(r,h,mat,x=0,y=0,z=0,parent=scene,seg=24){const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,seg),mat);m.position.set(x,y,z);parent.add(m);return m}
// soft contact shadow (baked AO blob)
const blobTex=ctex(128,128,(x,w,h)=>{const g=x.createRadialGradient(64,64,4,64,64,64);g.addColorStop(0,'rgba(0,0,0,.85)');g.addColorStop(.6,'rgba(0,0,0,.35)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const blobMat=new THREE.MeshBasicMaterial({map:blobTex,transparent:true,depthWrite:false,opacity:.9});
function blob(w,d,x,z,parent=scene,y=.005){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),blobMat);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.renderOrder=-1;m.userData.noAO=true;parent.add(m);return m}
function shadowy(g,cast=true,receive=true){g.traverse(o=>{if(o.isMesh&&!(o.material&&o.material.transparent)){o.castShadow=cast;o.receiveShadow=receive}});return g}
