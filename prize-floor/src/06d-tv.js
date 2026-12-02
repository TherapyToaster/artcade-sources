
// ================= v0.6 WALL TVs — Coty's own animated loops (tv/coty-N.mp4, muted, playsinline) =================
// Each TV is sized to its clip's aspect (no stretching). Only TVs in the current zone or within ~15 m play; Low tier plays the nearest one only.
const TV_AR={1:1,2:354/480,3:270/480,4:386/480};for(let i=5;i<=15;i++)TV_AR[i]=342/480;
const TV_SPOTS=[// [id, zone, world x,y,z, normal x,z, screen height (m), playlist]
 ['lobbyN1','lobby',-4.8,3.3,-6.74,0,1,1.1,[1]],
 ['lobbyN2','lobby',3.2,3.3,-6.74,0,1,1.1,[5,9,13]],
 ['lobbyS1','lobby',-5.2,3.75,6.74,0,-1,1.0,[6,10,14]],
 ['lobbyS2','lobby',4.9,3.75,6.74,0,-1,1.0,[7,11,15]],
 ['signal','signal',-5.14,3.0,-11.8,-1,0,.9,[2]],
 ['crypt','crypt',-4.74,2.9,-19.7,1,0,.9,[4]],
 ['kart','kart',14.74,3.1,-13.5,-1,0,1.0,[3]],
 ['crumb','crumb',-14.74,3.6,16,1,0,.95,[8,12,5]],
 ['diner','diner',4.74,3.0,15.5,-1,0,.95,[11,13,6]],
 ['pit','pit',14.74,3.1,14.0,-1,0,.95,[10,15,7]]];
const TVS=[];let tvT=0;
const tvScan=ctex(64,64,(x,w,h)=>{x.clearRect(0,0,w,h);for(let y=0;y<h;y+=4){x.fillStyle='rgba(0,0,0,.35)';x.fillRect(0,y,w,2)}x.fillStyle='rgba(255,255,255,.05)';x.fillRect(0,0,w,h)},{rep:[1,40]});
const tvGlass=ctex(256,256,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.16)');g.addColorStop(.35,'rgba(255,255,255,0)');g.addColorStop(.6,'rgba(255,255,255,.05)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,h);const r=x.createRadialGradient(w/2,h/2,w*.3,w/2,h/2,w*.75);r.addColorStop(0,'rgba(0,0,0,0)');r.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=r;x.fillRect(0,0,w,h)});
const tvPosterLoader=new THREE.TextureLoader();
function tvClipUrl(n){return `tv/coty-${n}.mp4`}
TV_SPOTS.forEach(([id,zone,x,y,z,nx,nz,h,list])=>{const ar=TV_AR[list[0]],w=h*ar;const zg=ZG[zone];zg.updateMatrixWorld(true);
 const g=new THREE.Group();const wp=new THREE.Vector3(x,y,z);g.position.copy(zg.worldToLocal(wp.clone()));const look=zg.worldToLocal(wp.clone().add(new THREE.Vector3(nx,0,nz)));g.lookAt(look);zg.add(g);
 // bezel: chunky CRT-style flat cabinet with chrome trim
 const bez=rbox(w+.14,h+.14,.12,M.black,0,0,-.04,g,.035);bez.castShadow=false;const trim=rbox(w+.17,h+.17,.05,M.darkChrome,0,0,-.08,g,.03);
 box(.12,.025,.01,neon(0xff2bd6,2.2),w/2-.06,-h/2-.045,.025,g);// ON AIR led strip
 const glow=new THREE.Mesh(new THREE.PlaneGeometry(w*1.9,h*1.6),new THREE.MeshBasicMaterial({map:radTex,color:0x6a3a8a,transparent:true,opacity:.55,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));glow.position.z=-.11;glow.userData.noAO=true;g.add(glow);
 const poster=tvPosterLoader.load(`tv/coty-${list[0]}.jpg`);poster.colorSpace=THREE.SRGBColorSpace;
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:poster,fog:false}));scr.material.color.setScalar(1.08);scr.position.z=.025;scr.userData.noAO=true;g.add(scr);
 const sl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tvScan,transparent:true,depthWrite:false,fog:false}));sl.position.z=.028;sl.userData.noAO=true;g.add(sl);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:tvGlass,transparent:true,depthWrite:false,fog:false}));gl.position.z=.031;gl.userData.noAO=true;g.add(gl);
 const v=document.createElement('video');v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');v.preload='none';v.crossOrigin='anonymous';v.loop=list.length===1;v.poster=`tv/coty-${list[0]}.jpg`;
 const tv={id,zone,g,scr,glow,v,list,idx:0,loops:0,poster,vt:null,wp,on:false,started:false};
 v.addEventListener('playing',()=>{if(!tv.vt){tv.vt=new THREE.VideoTexture(v);tv.vt.colorSpace=THREE.SRGBColorSpace}if(tv.scr.material.map!==tv.vt){tv.scr.material.map=tv.vt;tv.scr.material.needsUpdate=true}tv.started=true});
 v.addEventListener('ended',()=>{tv.loops++;if(tv.loops>=2&&tv.list.length>1){tv.loops=0;tv.idx=(tv.idx+1)%tv.list.length;v.src=tvClipUrl(tv.list[tv.idx]);v.poster=`tv/coty-${tv.list[tv.idx]}.jpg`}if(tv.on)v.play().catch(()=>{})});
 TVS.push(tv)});
function tvKick(){for(const tv of TVS)if(tv.on&&tv.v.paused)tvPlay(tv)}
function tvPlay(tv){if(!tv.v.src||tv.v.src==='')tv.v.src=tvClipUrl(tv.list[tv.idx]);const p=tv.v.play();if(p&&p.catch)p.catch(()=>{})}
function tvUpdate(dt,now){const r=performance.now();if(r-tvT<500)return;tvT=r;if(QS.has('notv'))return;
 const cp=camera.position;let near=null,nd=1e9;
 for(const tv of TVS){const d=tv.wp.distanceTo(cp);tv.d=d;tv.want=play.started&&(tv.zone===curZone||d<15)&&isVisibleChain(tv.g);if(tv.want&&d<nd){nd=d;near=tv}}
 for(const tv of TVS){const on=tv.want&&(Q.high||tv===near);if(on&&!tv.on){tv.on=true;tvPlay(tv)}else if(!on&&tv.on){tv.on=false;tv.v.pause()}
  tv.glow.material.opacity=.4+(tv.on?.25+.08*Math.sin(now*5+tv.d):0)}}
['pointerdown','touchend','click','keydown'].forEach(k=>document.addEventListener(k,()=>tvKick(),{passive:true,capture:true}));
