// v0.24.0 TRUE 3D — WebGL renderer (three.js r170, vendored as the three-sk.js sidecar, lazy-loaded).
var GRNDB=(()=>{let g=0x9e3779b9;return()=>{g^=g<<13;g^=g>>>17;g^=g<<5;return((g>>>0)%1e6)/1e6}})(); // own PRNG: never touch Math.random (keeps level gen identical to v0.23)
// Replaces only the world drawing inside render(): game logic, maps, collision, hit detection, progression, gallery,
// cabinets, audio, DOM HUD and touch controls are untouched, and every 2D overlay (boss bar, pops, cards, map, rail beam)
// still draws on the transparent 2D canvas on top. Camera = the raycaster's exact projection (vertical half-tan .5,
// horizontal half-tan PL, y-shear look), so aim and hits line up 1:1. If WebGL or the sidecar fails, the v0.23 software
// renderer keeps running. Kill switch: localStorage skullz_gl=0 or ?gl=0. CLOSE stays 1.15, no crosshair, no shake.
(function(){
  'use strict';
  const GLR={VER:'0.24.6',optin:false,active:false,ready:false,failed:null,tier:2,auto:true,stats:{fps:0,ms:0,calls:0,tris:0},CLOSE:1.15,GP:[.06,-.25,-.74,.1,-.6,.12,.74]};window.GLR=GLR;
  const MOBDEV=(()=>{try{return /Android|iPhone|iPad|iPod|Mobi/i.test(navigator.userAgent)||(navigator.maxTouchPoints>0&&matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches)}catch(e){return false}})();GLR.mobdev=MOBDEV;
  let want=!MOBDEV;try{const ls=localStorage.getItem('skullz_gl');if(MOBDEV?ls==='1':ls!=='0')want=true;else if(ls==='0')want=false;if(/[?&]gl=0/.test(location.search))want=false;if(/[?&]gl=1/.test(location.search)){want=true;GLR.forced=true}if(!GLR.forced&&sessionStorage.getItem('skullz_gl_off'))want=false}catch(e){} // v0.24.4: phones/tablets default to the software renderer (3D opt-in: ?gl=1 or MORE OPTIONS toggle); desktop unchanged (3D default)
  const isMob=()=>document.body&&document.body.classList.contains('touch')||/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
  let floorSlow=0,S,T3,R,scene,cam,gunScene,gunCam,composer,bloom,rpGun,glc,hemi,lantern,LP=[],gunRig,gunLight,gunKey,gunFill,levelG,skyM,floorM,ceilM,partsN,partsG,sunShadow;
  function load(){const s=document.createElement('script');s.src='three-sk.js?v=240';s.async=true;s.onload=()=>{try{init()}catch(e){console.error('GL init',e);GLR.kill('init: '+e)}};s.onerror=()=>{GLR.failed='three-sk.js load failed'};document.head.appendChild(s)}
  function teardown(){GLR.active=false;try{if(glc)glc.style.display='none'}catch(e){}}
  GLR.kill=function(why){if(!GLR.failed)GLR.failed=String(why).slice(0,160);GLR.fellBack=GLR.fellBack||'error';teardown();try{if(!GLR.forced)sessionStorage.setItem('skullz_gl_off',GLR.failed)}catch(e){}try{console.warn('skullz GL off ->',GLR.failed)}catch(e){}};
  // v0.24.3: the world is drawn in GL only in gameplay; title/attract and menus-from-title stay on the proven 2D path
  GLR.on=function(){if(!GLR.active)return false;try{const bc=document.body.classList;return state!=='title'&&state!=='gallery'&&state!=='bestiary'&&!bc.contains('attract')&&!bc.contains('titlescr')}catch(e){return false}};
  // ---------- init ----------
  function init(){S=window.THREE_SK;if(!S)throw new Error('no THREE_SK');T3=S.THREE;GLM.setup(S);
    glc=document.createElement('canvas');glc.id='glc';glc.setAttribute('aria-hidden','true');glc.style.pointerEvents='none';glc.style.touchAction='none';glc.style.display='none';cv.parentNode.insertBefore(glc,cv);glc.addEventListener('webglcontextlost',ev=>{try{ev.preventDefault()}catch(e){}GLR.kill('webgl context lost')},false);
    R=new T3.WebGLRenderer({canvas:glc,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
    if(!R.getContext())throw new Error('no webgl');
    R.outputColorSpace=T3.SRGBColorSpace;R.toneMapping=T3.ACESFilmicToneMapping;R.toneMappingExposure=1.08;R.shadowMap.enabled=!isMob();R.shadowMap.type=T3.PCFSoftShadowMap;
    GLR.tier=isMob()?1:2;GLR.startTier=GLR.tier;GLR.vidOK=true;
    scene=new T3.Scene();scene.fog=new T3.Fog(0x000000,2,16);
    cam=new T3.PerspectiveCamera(53.13,2,.04,80);cam.rotation.order='YXZ';scene.add(cam);
    hemi=new T3.HemisphereLight(0xbfc8ff,0x40302a,.55);scene.add(hemi);
    lantern=new T3.PointLight(0xfff1dc,3.2,10,1.25);cam.add(lantern);lantern.position.set(0,.1,.85);
    for(let i=0,n=isMob()?4:8;i<n;i++){const L=new T3.PointLight(0xffffff,0,4,1.4);L.position.set(-99,-99,-99);scene.add(L);LP.push(L)} // fixed light count: toggling visibility would recompile every shader
    sunShadow=LP[0];sunShadow.castShadow=!isMob();sunShadow.shadow.mapSize.set(512,512);sunShadow.shadow.bias=-.004;sunShadow.shadow.radius=3;sunShadow.shadow.camera.near=.1;sunShadow.shadow.camera.far=8;
    levelG=new T3.Group();scene.add(levelG);
    // particles
    const N=900;partsG={n:N};for(const k of['a','g']){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.BufferAttribute(new Float32Array(N*3),3));g.setAttribute('color',new T3.BufferAttribute(new Float32Array(N*3),3));g.setDrawRange(0,0);
      const m=new T3.PointsMaterial({size:k==='g'?.085:.055,vertexColors:true,sizeAttenuation:true,transparent:k==='g',blending:k==='g'?T3.AdditiveBlending:T3.NormalBlending,depthWrite:k!=='g',toneMapped:k!=='g'});
      if(k==='g')m.color=new T3.Color(2.2,2.2,2.2);const p=new T3.Points(g,m);p.frustumCulled=false;scene.add(p);partsG[k]=p}
    // gun scene
    gunScene=new T3.Scene();gunCam=new T3.PerspectiveCamera(48,2,.01,10);gunScene.add(gunCam);
    gunScene.add(new T3.HemisphereLight(0xd8e0ff,0x302020,.9));gunKey=new T3.DirectionalLight(0xfff0e0,2.6);gunKey.position.set(.6,1,.8);gunScene.add(gunKey);
    gunFill=new T3.PointLight(0xffffff,0,3,1.2);gunScene.add(gunFill);gunLight=new T3.PointLight(0xffaa44,0,3,1.5);gunLight.position.set(0,.1,-1.3);gunScene.add(gunLight);
    gunRig=GLM.gun();gunScene.add(gunRig.root);
    // post
    try{const pm=new T3.PMREMGenerator(R),es=new T3.Scene(),sg=new T3.SphereGeometry(10,24,12),col=[],pos=sg.attributes.position;for(let i=0;i<pos.count;i++){const y=pos.getY(i)/10,k=y>0?.55+y*.6:.18+(y+1)*.25;col.push(k*.95,k*.9,k)}sg.setAttribute('color',new T3.Float32BufferAttribute(col,3));es.add(new T3.Mesh(sg,new T3.MeshBasicMaterial({side:T3.BackSide,vertexColors:true})));
      const pan=(x,y,z,w,h,c)=>{const m=new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({color:c,side:T3.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);es.add(m)};pan(0,8,0,6,6,new T3.Color(5,4.8,4.4));pan(7,3,-3,3,5,new T3.Color(3.2,2.2,1.2));pan(-7,2,2,3,5,new T3.Color(.8,2.4,3.6));pan(0,2,8,5,3,new T3.Color(2.4,1,3));
      const envT=pm.fromScene(es,.03).texture;gunScene.environment=envT;gunScene.environmentIntensity=.5;scene.environment=envT;scene.environmentIntensity=.32;GLR.env=envT;pm.dispose()}catch(e){console.warn('env',e)}
    composer=new S.EffectComposer(R);composer.addPass(new S.RenderPass(scene,cam));rpGun=new S.RenderPass(gunScene,gunCam);rpGun.clear=false;rpGun.clearDepth=true;composer.addPass(rpGun);
    bloom=new S.UnrealBloomPass(new T3.Vector2(256,128),.5,.45,.92);composer.addPass(bloom);composer.addPass(new S.OutputPass());
    try{const gl=R.getContext();let ok=true;if(!R.capabilities.isWebGL2&&!gl.getExtension('EXT_color_buffer_half_float'))ok=false;
      if(ok){const rt=new T3.WebGLRenderTarget(4,4,{type:T3.HalfFloatType});R.setRenderTarget(rt);ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;R.setRenderTarget(null);rt.dispose()}
      if(/[?&]gldirect=1/.test(location.search))ok=false;GLR.floatRT=ok;GLR.direct=!ok}catch(e){GLR.floatRT=false;GLR.direct=true}
    GLR.ready=true;GLR.active=true;GLR.dirty=true;
    if(typeof TT==='object')TT.gl=GLR;
    window.addEventListener('resize',()=>{GLR.resized=1});
  }
  // ---------- textures ----------
  const TXC=new WeakMap();
  function dataTex(A,w,h,o){o=o||{};const d=new Uint8Array(w*h*4);const src=new Uint8Array(A.buffer,A.byteOffset,Math.min(A.byteLength,w*h*4));if(o.flip){for(let y=0;y<h;y++)d.set(src.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4)}else d.set(src);if(o.opaque)for(let i=3;i<d.length;i+=4)d[i]=255;
    const t=new T3.DataTexture(d,w,h,T3.RGBAFormat);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;if(o.repeat){t.wrapS=t.wrapT=T3.RepeatWrapping}t.needsUpdate=true;return t}
  function normalFrom(A,w,h,str){const L=new Float32Array(w*h);for(let i=0;i<w*h;i++){const c=A[i];L[i]=((c&255)*.3+((c>>>8)&255)*.59+((c>>>16)&255)*.11)/255}
    const d=new Uint8Array(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const l=L[y*w+((x-1+w)%w)],r=L[y*w+((x+1)%w)],u=L[((y-1+h)%h)*w+x],dn=L[((y+1)%h)*w+x];let nx=(l-r)*str,ny=(dn-u)*str,nz=1;const k=1/Math.hypot(nx,ny,nz);const i=(y*w+x)*4;d[i]=(nx*k*.5+.5)*255;d[i+1]=(ny*k*.5+.5)*255;d[i+2]=(nz*k*.5+.5)*255;d[i+3]=255}
    const t=new T3.DataTexture(d,w,h,T3.RGBAFormat);t.wrapS=t.wrapT=T3.RepeatWrapping;t.magFilter=T3.LinearFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
  const dims=T=>{const w=T.tw||T.ts||Math.round(Math.sqrt(T.length)),h=T.th||T.ts||w;return[w,h]};
  function wallMat(T){let m=TXC.get(T);if(m)return m;const[w,h]=dims(T);const map=dataTex(T,w,h,{opaque:1,repeat:1});m=new T3.MeshStandardMaterial({map,normalMap:normalFrom(T,w,h,3.2),normalScale:new T3.Vector2(.9,.9),roughness:.82,metalness:.02});TXC.set(T,m);return m}
  function spriteTex(T){let t=TXC.get(T);if(t)return t;const[w,h]=dims(T);t=dataTex(T,w,h,{flip:1});t.magFilter=T3.NearestFilter;TXC.set(T,t);return t}
  // floor/ceiling: brightest LUT level, 2x2 mirrored so the tiling repeats every 2 cells like floorTi's flips
  function lutTex(F,fi){const FT=F.fr[fi],base=(FLV-1)*4096,O=new Uint32Array(128*128);for(let y=0;y<64;y++)for(let x=0;x<64;x++){const c=FT[base+y*64+x];O[y*128+x]=c;O[y*128+127-x]=c;O[(127-y)*128+x]=c;O[(127-y)*128+127-x]=c}return O}
  // ---------- level ----------
  let LV=null,mapHash=0,hashT=0;
  function hashMap(){let h=MW*131+MH;for(let i=0;i<map.length;i++)if(map[i])h=(Math.imul(h,31)+i*7+map[i])|0;return h}
  function clearLevel(){if(!LV)return;levelG.traverse(o=>{if(o.geometry&&o.userData.own)o.geometry.dispose()});levelG.clear();LV=null}
  function buildLevel(){clearLevel();const C=CUR;LV={specs:[],doors:[],floorF:-1,ceilF:-1,mw:MW,mh:MH};const solid=i=>map[i]>0&&!(OPENING&&OPENING.has(i));
    const groups=new Map();const push=(tile,a)=>{let g=groups.get(tile);if(!g){g={p:[],n:[],u:[]};groups.set(tile,g)}g.p.push(...a.p);g.n.push(...a.n);g.u.push(...a.u)};
    const WH=WALLH;
    function face(x,y,nx,ny){// quad on the face of cell (x,y) toward (nx,ny), u left→right as seen from outside, v from top
      const cx=x+.5,cy=y+.5,ox=cx+nx*.5,oy=cy+ny*.5,rx=ny,ry=-nx;// right vector seen from outside: (nz,-nx) in three = (-ny?..) derive: outside viewer looks along -n
      const ax=ox-rx*.5,ay=oy-ry*.5,bx=ox+rx*.5,by=oy+ry*.5;// a = left, b = right (as seen from outside)
      const p=[ax,0,ay, bx,0,by, bx,WH,by, ax,0,ay, bx,WH,by, ax,WH,ay],n=[];for(let i=0;i<6;i++)n.push(nx,0,ny);
      const u=[0,1, 1,1, 1,1-WH, 0,1, 1,1-WH, 0,1-WH];return{p,n,u}}
    for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x,t=map[i];if(!t)continue;if(OPENING&&OPENING.has(i)){LV.doors.push(i);continue}
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=MW||Y>=MH)continue;const j=Y*MW+X;if(solid(j))continue;
        // right-vector check: viewer outside at +n looking -n; right = (-n.y, n.x) in game xy? (three: right=(nz,-nx) with z=y)
        push(t,face(x,y,dx,dy))}}
    for(const[t,g]of groups){const T=TEX[t-1];if(!T)continue;const geo=new T3.BufferGeometry();geo.setAttribute('position',new T3.Float32BufferAttribute(g.p,3));geo.setAttribute('normal',new T3.Float32BufferAttribute(g.n,3));geo.setAttribute('uv',new T3.Float32BufferAttribute(g.u,2));
      const m=new T3.Mesh(geo,wallMat(T));m.receiveShadow=true;m.castShadow=false;m.userData.own=1;levelG.add(m)}
    // doors / sinking secret walls: own boxes, moved down by their open fraction each frame
    for(const i of LV.doors){const T=TEX[map[i]-1];if(!T)continue;const b=new T3.Mesh(new T3.BoxGeometry(1,WH,1),wallMat(T));b.userData.own=1;b.position.set(i%MW+.5,WH/2,((i/MW)|0)+.5);b.userData.cell=i;b.castShadow=b.receiveShadow=true;levelG.add(b);LV.doors[LV.doors.indexOf(i)]={i,m:b}}
    // wall art / GIF / TV faces (WSPEC): planes 1 tall on the face, animated by swapping texture data when the frame changes
    if(typeof WSPEC!=='undefined')for(const[c,Sp]of WSPEC){if(!Sp||Sp.face==null||Sp.face<0||!Sp.Ts||!Sp.Ts.length)continue;const x=c%MW,y=(c/MW)|0,fx=Sp.face%MW,fy=(Sp.face/MW)|0,nx=fx-x,ny=fy-y;if(Math.abs(nx)+Math.abs(ny)!==1)continue;
      const g=new T3.PlaneGeometry(1,1);const m=new T3.Mesh(g,null);m.userData.own=1;m.position.set(x+.5+nx*.503,.5,y+.5+ny*.503);m.rotation.y=Math.atan2(nx,ny);m.receiveShadow=true;
      const rec={c,S:Sp,m,last:null,tex:null};LV.specs.push(rec);levelG.add(m);m.visible=false}
    // floor + ceiling
    const F=C&&C.floor;if(F){const tx=dataTex(lutTex(F,0),128,128,{opaque:1,repeat:1});tx.repeat.set(MW/2,MH/2);floorM=new T3.MeshStandardMaterial({map:tx,normalMap:normalFrom(lutTex(F,0),128,128,2.4),roughness:.42,metalness:.12});floorM.normalMap.repeat.set(MW/2,MH/2);
      const fm=new T3.Mesh(new T3.PlaneGeometry(MW,MH),floorM);fm.rotation.x=-Math.PI/2;fm.position.set(MW/2,0,MH/2);fm.receiveShadow=true;fm.userData.own=1;levelG.add(fm);LV.floor=fm}
    const CL=C&&C.ceil;if(CL&&C.mode!==2){const base=lutTex(CL,0);const tx=dataTex(base,128,128,{opaque:1,repeat:1});tx.repeat.set(1,1);ceilM=new T3.MeshStandardMaterial({map:tx,roughness:.85,side:T3.DoubleSide});
      // per open cell quads (mode 1 skips sky cells)
      const p=[],u=[],n=[];for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(map[i]>0&&!(OPENING&&OPENING.has(i)))continue;if(C.mode===1&&C.SM&&C.SM[i])continue;
        p.push(x,WH,y, x,WH,y+1, x+1,WH,y+1, x,WH,y, x+1,WH,y+1, x+1,WH,y);const a=(x&1)*.5,b=(y&1)*.5;u.push(a,b, a,b+.5, a+.5,b+.5, a,b, a+.5,b+.5, a+.5,b);for(let k=0;k<6;k++)n.push(0,-1,0)}
      const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(u,2));const cm=new T3.Mesh(g,ceilM);cm.receiveShadow=true;cm.userData.own=1;levelG.add(cm)}
    // sky: the theme's own panorama on a cylinder (360° = SW px, horizon→top = upper half of the screen, like the raycaster)
    if(C&&C.mode&&C.sky){const sk=C.sky,src=sk.frames?sk.frames[0]:sk.base;if(src){const sw=src.length/(SH|0)|0;const tx=dataTex(src,sw,SH|0,{opaque:1,flip:1});tx.wrapS=T3.RepeatWrapping;tx.magFilter=T3.LinearFilter;
      const R0=40,g=new T3.CylinderGeometry(R0,R0,R0*.5*1.04,48,1,true);g.translate(0,R0*.25,0);skyM=new T3.Mesh(g,new T3.MeshBasicMaterial({map:tx,side:T3.BackSide,fog:false,depthWrite:false}));skyM.renderOrder=-10;skyM.userData.own=1;skyM.userData.sky=sk;levelG.add(skyM);
      const bot=src[(SH|0)*sw-sw/2|0]||0;scene.background=new T3.Color(((bot&255)/255)*.6,(((bot>>>8)&255)/255)*.6,(((bot>>>16)&255)/255)*.6)}}else{scene.background=new T3.Color(0,0,0);skyM=null}
    // fog colour/distance from the theme (dark, tinted by the floor art) — far fog keeps depth readable
    let fr=0,fg=0,fb=0;if(F){const B=lutTex(F,0);for(let i=0;i<B.length;i+=37){const c=B[i];fr+=c&255;fg+=(c>>>8)&255;fb+=(c>>>16)&255}const n=B.length/37;fr/=n;fg/=n;fb/=n}
    const fk=C&&C.mode===2?.0:.1;const fc=C&&C.mode===2&&scene.background?scene.background.clone():new T3.Color(fr/255*fk,fg/255*fk,fb/255*fk);scene.fog.color.copy(fc);scene.fog.near=1.5;scene.fog.far=FL&&FL.fog?Math.max(7,FL.fog*1.1):18;if(!(C&&C.mode))scene.background=fc.clone();
    hemi.intensity=C&&C.mode===2?1.0:.45;hemi.color.setRGB(.75,.78,1);hemi.groundColor.setRGB(fr/255*.5+.1,fg/255*.5+.08,fb/255*.5+.08);
    mapHash=hashMap();GLR.dirty=false;GLR.stats.walls=groups.size;
  }
  // ---------- cast-lite (keeps seen[] / zbuf / ZN for automap, pops, TVs) ----------
  let VIS=null;function visOK(x,y){if(!VIS)return true;const dx=x-P.x,dy=y-P.y,d2=dx*dx+dy*dy;if(d2<2.2)return true;const fd=(FL&&FL.fog?FL.fog:14)+1.5;if(d2>fd*fd)return false;const cx=x|0,cy=y|0;for(let j=-1;j<=1;j++)for(let i=-1;i<=1;i++){const X=cx+i,Y=cy+j;if(X>=0&&Y>=0&&X<MW&&Y<MH&&VIS[Y*MW+X])return true}return false}
  function castLite(dX,dY,pX,pY){if(ZN.length!==W){ZN=new Float32Array(W);ZNY=new Int16Array(W)}if(!VIS||VIS.length!==MW*MH)VIS=new Uint8Array(MW*MH);else VIS.fill(0);
    for(let x=0;x<W;x++){const cx=2*x/W-1,rx=dX+pX*cx,ry=dY+pY*cx;let mx=P.x|0,my=P.y|0;const ddx=Math.abs(1/rx),ddy=Math.abs(1/ry);let sx,sy,sdx,sdy,side=0,n=0;
      if(rx<0){sx=-1;sdx=(P.x-mx)*ddx}else{sx=1;sdx=(mx+1-P.x)*ddx}if(ry<0){sy=-1;sdy=(P.y-my)*ddy}else{sy=1;sdy=(my+1-P.y)*ddy}
      while(n++<200){seen[my*MW+mx]=1;VIS[my*MW+mx]=1;if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}if(mx<0||my<0||mx>=MW||my>=MH)break;const tl=map[my*MW+mx];if(tl>0){seen[my*MW+mx]=1;VIS[my*MW+mx]=1;if(OPENING.size&&OPENING.has(my*MW+mx))continue;break}}
      zbuf[x]=side?sdy-ddy:sdx-ddx;ZN[x]=1e9}}
  // ---------- entities ----------
  const RIG=new Map(),PK=new Map(),PR=new Map(),PJ=new Map(),FXS=[];let lastT=0;
  const liveSet=new Set();const VTX=new WeakMap();GLR.dbg={RIG,PK,PR};
  function texOfEnemy(e,t){if(e.t=='boss'){const ph=e.B.phases[e.phase||0];return(typeof bossTex==='function'&&bossTex(e,t))||SPR[ph.spr]}const set=typeof ANIM!=='undefined'&&ANIM[e.D.spr];return set&&set.idle?set.idle[0]:SPR[e.D.spr]}
  function syncEnemies(t,dt){liveSet.clear();
    for(const e of ents){if(e.t=='boss'&&e.freed&&e.B.finale&&P.freedT<=1.2)continue;liveSet.add(e);let r=RIG.get(e);
      if(e._lx!=null){const dx=e.x-e._lx,dy=e.y-e._ly;if(dx*dx+dy*dy>1e-6)e.fa=Math.atan2(dy,dx);e._spd=Math.hypot(dx,dy)/Math.max(dt,1e-3)}e._lx=e.x;e._ly=e.y;
      const bk=e.t=='boss'?(e.phase||0)+(e.mask||'')+(e.freed?'f':''):'';
      if(!r||r.bk!==bk){if(r){scene.remove(r.root)}if(e.hp<=0&&!r){continue}const T=texOfEnemy(e,t);r=e.t=='boss'?GLM.boss(e,T):GLM.enemy(e,T);if(!r){RIG.set(e,{none:1,bk});continue}r.bk=bk;r.ph=GRNDB()*6;r.yaw=null;r.atk=0;r.hit=0;r.dead=0;r.root.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(r.root);RIG.set(e,r)}
      if(r.none)continue;
      const moving=(e._spd||0)>.15,atkOn=(e.atkT||0)>0||e.windup>0||!!e.charge||!!e.shooting;
      let hx,hy;if(e.hp<=0){hx=null}else if(moving&&e.fa!=null&&!atkOn){hx=Math.cos(e.fa);hy=Math.sin(e.fa)}else{hx=P.x-e.x;hy=P.y-e.y}
      if(hx!=null){const want=Math.atan2(hx,hy);if(r.yaw==null)r.yaw=want;else{let d=want-r.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));const st=(e.t==='boss'?3.4:5)*dt;r.yaw+=Math.max(-st,Math.min(st,d))}}
      r.root.rotation.y=r.yaw||0;
      r.atk+=((atkOn?1:0)-r.atk)*Math.min(1,dt*10);r.hit=Math.max(e.hit>0?1:0,r.hit-dt*5);if(e.hp<=0)r.dead+=dt;else r.dead=0;
      r.ph+=dt*(2+(e._spd||0)*5)*(moving?1:.15);
      const z=(e.hoverZ||0)+(e.D&&e.D.ai==='hover'?.25+Math.sin(t*.003+(e.ph||0))*.06:0);r.root.position.set(e.x,z,e.y);
      const st={t,mv:moving?1:0,ph:r.ph,atk:r.atk,hit:r.hit,dead:r.dead,dt};try{r.anim&&r.anim(st)}catch(err){}
      GLM.deathAnim(r,st);r.root.visible=r.dead<1.6;
      // hit react: warm gold flash; elites carry a faint aura of their colour
      const hk=r.hit;if(hk>0||r._hk>0||e.elite){r._hk=hk;const ec=e.elite?e.elite.col:null;r.root.traverse(o=>{const m=o.material;if(!m||!m.isMeshStandardMaterial||!o.userData.m0)return;m.emissive.copy(o.userData.m0);if(ec){if(!o.userData.ec){o.userData.ec=new T3.Color();o.userData.ec.setStyle(ec,T3.SRGBColorSpace)}m.emissive.lerp(o.userData.ec,.1)}if(hk>0)m.emissive.lerp(GOLDC(),hk*.75)})}
    }
    for(const[e,r]of RIG)if(!liveSet.has(e)){if(r.root)scene.remove(r.root);RIG.delete(e)}}
  function cullPass(){let nr=0;for(const[e,r]of RIG){if(!r.root)continue;const v=visOK(e.x,e.y);r.root.visible=r.root.visible&&v;const near=v&&Math.hypot(e.x-P.x,e.y-P.y)<6;if(r._sh!==near){r._sh=near;r.root.traverse(o=>{if(o.isMesh)o.castShadow=near})}}
    for(const[q,r]of PR)if(r.obj)r.obj.visible=visOK(q.x,q.y);for(const[p,r]of PK)if(r.obj)r.obj.visible=visOK(p.x,p.y)&&(Math.abs(p.x-P.x)+Math.abs(p.y-P.y))<(isMob()?9:12)}
  let _gold=null;function GOLDC(){return _gold||(_gold=new T3.Color(1,.78,.4))}
  function wallNormal(q){const fx=q.x-(q.x|0),fy=q.y-(q.y|0),sAt=(x,y)=>{x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0};
    const c=[[fx,-1,0],[1-fx,1,0],[fy,0,-1],[1-fy,0,1]].filter(([d,dx,dy])=>d<.62&&sAt(q.x+dx*.7,q.y+dy*.7)).sort((a,b)=>a[0]-b[0]);if(c.length)return[-c[0][1],-c[0][2]];return null}
  function syncProps(t){const seenP=new Set();for(const q of props){if(q.gone)continue;seenP.add(q);let r=PR.get(q);const D=q.D;const key=(q.opened?'o':'c');
      if(!r||r.key!==key){if(r&&r.obj)scene.remove(r.obj);let T=D.anim?SPR[D.anim[0]]:D.spike?SPR[q.up?'spikeU':'spikeD']:SPR[q.opened&&D.open?D.open:D.spr];let obj=GLM.prop(q,T);try{obj=GLM.bake(obj)}catch(e){console.warn('bake',e)}r={obj,key};PR.set(q,r);if(!obj)continue;
        const nrm=wallNormal(q);obj.rotation.y=nrm?Math.atan2(nrm[0],nrm[1]):(((q.x*7+q.y*3)|0)%4)*Math.PI/2;obj.position.set(q.x,0,q.y);obj.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});scene.add(obj)}
      if(!r.obj)continue;if(D.spike)r.obj.scale.y=q.up?1:.35;if(r.obj.userData.flame){const f=r.obj.userData.flame;f.scale.set(1,.8+Math.sin(t*.02+q.x)*.25+GRNDB()*.1,1)}
      if(q.hit>0)r.obj.position.x=q.x+Math.sin(t*.08)*.01;else r.obj.position.x=q.x}
    for(const[q,r]of PR)if(!seenP.has(q)){if(r.obj)scene.remove(r.obj);PR.delete(q)}}
  function syncPickups(t){const seenK=new Set();for(const p of pickups){const K2=PICKUPS[p.t];if(!K2)continue;seenK.add(p);let r=PK.get(p);const key=p.t+(p.v||'')+(p.w!=null?p.w:'');
      if(!r||r.key!==key){if(r&&r.obj)scene.remove(r.obj);let T=SPR[p.t];if(p.t=='wpn')T=SPR['w_'+WEAPONS[p.w].id];else if(typeof ANIM!=='undefined'&&ANIM[p.t]&&ANIM[p.t].idle)T=ANIM[p.t].idle[0];if(p.t=='skz'||p.t=='bone'){const v=p.v>=25?25:p.v>=5?5:1;T=SPR['skz'+v+'f0']||SPR['skz'+v]}
        let obj=GLM.pickup(p,T);try{obj=GLM.bake(obj)}catch(e){console.warn('bake',e)}r={obj,key,ph:GRNDB()*6};PK.set(p,r);if(obj){obj.traverse(o=>{if(o.isMesh)o.castShadow=true});scene.add(obj)}}
      if(!r.obj)continue;const coin=p.t=='skz'||p.t=='bone';const base=coin?.16:(K2.float?.18:(r.obj.userData.vox?0:.12));r.obj.position.set(p.x,base+(coin||K2.float?Math.sin(t*.004+p.x*3)*.04:0)+(p.pop||0),p.y);r.obj.rotation.y=t*(coin?.003:.0012)+r.ph}
    for(const[p,r]of PK)if(!seenK.has(p)){if(r.obj)scene.remove(r.obj);PK.delete(p)}}
  // projectiles: glowing cores + halo sprites, they also borrow pool lights
  const PJC=[];let haloTex=null;
  function halo(){if(haloTex)return haloTex;const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');const gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.25,'rgba(255,255,255,.55)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);haloTex=new T3.CanvasTexture(c);return haloTex}
  const colOfT=T=>{if(!T)return[1,.5,.2];if(T._glc)return T._glc;let r=0,g=0,b=0,n=0;for(let i=0;i<T.length;i+=3){const c=T[i];if(!(c>>>24))continue;r+=c&255;g+=(c>>>8)&255;b+=(c>>>16)&255;n++}if(!n)return T._glc=[1,.5,.2];const m=Math.max(r,g,b,1);return T._glc=[r/m,g/m,b/m]};
  let pjLights=[];
  function syncProj(t){let k=0;pjLights=[];const all=[];for(const p of pprojs)all.push([p,[1,.62,.25],.2,1]);for(const p of projs)all.push([p,colOfT(p.T),(p.s||.25)*.8,0]);
    for(const[p,c,s,mine]of all){let o=PJC[k];if(!o){const core=new T3.Mesh(mine?new T3.BoxGeometry(.16,.16,.04):new T3.IcosahedronGeometry(.5,1),new T3.MeshBasicMaterial({color:0xffffff}));const sp=new T3.Sprite(new T3.SpriteMaterial({map:halo(),blending:T3.AdditiveBlending,depthWrite:false,transparent:true}));core.add(sp);o={core,sp,mine};scene.add(core);PJC[k]=o}
      if(o.mine!==mine){scene.remove(o.core);PJC[k]=null;continue}
      o.core.visible=true;const z=p.z!=null?p.z:.35;o.core.position.set(p.x,z+.08,p.y);const cc=o.core.material.color;cc.setRGB(c[0]*2.6,c[1]*2.6,c[2]*2.6);if(!mine)o.core.scale.setScalar(s*.35);else{o.core.rotation.set(t*.01,t*.013,0)}
      o.sp.material.color.setRGB(c[0]*1.5,c[1]*1.5,c[2]*1.5);o.sp.scale.setScalar(mine?2.6:3.2);k++;if(pjLights.length<4&&Math.hypot(p.x-P.x,p.y-P.y)<10)pjLights.push({x:p.x,y:p.y,z:z+.1,c})}
    for(let i=k;i<PJC.length;i++)if(PJC[i])PJC[i].core.visible=false}
  // fx billboards (studio sprites, exit signs, figurine extras pushed by other modules)
  const FXP=[];function syncFx(){let k=0;for(const q of fx){if(!q||!q.T)continue;let s=FXP[k];if(!s){s=new T3.Sprite(new T3.SpriteMaterial({transparent:true,alphaTest:.3}));scene.add(s);FXP[k]=s}
      s.visible=true;s.material.map=spriteTex(q.T);s.material.color.setScalar(q.glow?1.6:1);s.scale.set(q.s*(q.sw?q.sw/q.s:1),q.s,1);s.position.set(q.x,(q.z||0)+q.s/2,q.y);k++}for(let i=k;i<FXP.length;i++)FXP[i].visible=false}
  function syncParts(){const a=partsG.a,g=partsG.g,pa=a.geometry.attributes.position.array,ca=a.geometry.attributes.color.array,pg=g.geometry.attributes.position.array,cg=g.geometry.attributes.color.array;let na=0,ng=0;const N=partsG.n;
    for(const q of parts){const gl=q.fl&&!q.dim;if(gl?ng>=N:na>=N)continue;const c=q.c;const P3=gl?pg:pa,C3=gl?cg:ca,j=(gl?ng++:na++)*3;P3[j]=q.x;P3[j+1]=Math.max(.01,q.z);P3[j+2]=q.y;const l=q.dim?.5:1;C3[j]=((c&255)/255)**2.2*l;C3[j+1]=(((c>>>8)&255)/255)**2.2*l;C3[j+2]=(((c>>>16)&255)/255)**2.2*l}
    a.geometry.setDrawRange(0,na);g.geometry.setDrawRange(0,ng);a.geometry.attributes.position.needsUpdate=a.geometry.attributes.color.needsUpdate=true;g.geometry.attributes.position.needsUpdate=g.geometry.attributes.color.needsUpdate=true}
  // ---------- lights ----------
  function unwall(x,y){const so=(a,b)=>{const i=(b|0)*MW+(a|0);return a<0||b<0||a>=MW||b>=MH||map[i]>0},m=.42;let X=x,Y=y;if(so(X+m,Y))X=Math.floor(X+m)-m;if(so(X-m,Y))X=Math.floor(X-m)+1+m;if(so(X,Y+m))Y=Math.floor(Y+m)-m;if(so(X,Y-m))Y=Math.floor(Y-m)+1+m;return[X,Y]}
  function syncLights(t){const list=[];for(const L of AL){const u=unwall(L.x,L.y);list.push({x:u[0],y:u[1],z:.95,R:L.R,k:L.k,c:[L.r/255,L.g/255,L.b/255]})}for(const q of pjLights)list.push({x:q.x,y:q.y,z:q.z,R:1.8,k:.55,c:q.c});
    list.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));const n=Math.min(LP.length,GLR.tier>=2?8:GLR.tier>=1?5:3);
    for(let i=0;i<LP.length;i++){const L=LP[i];if(i>=n||i>=list.length){L.intensity=0;continue}const q=list[i];L.position.set(q.x,q.z,q.y);L.color.setRGB(q.c[0],q.c[1],q.c[2]);L.distance=q.R*1.8;L.intensity=q.k*4.2;L.decay=1.5}
    if(sunShadow)sunShadow.castShadow=GLR.tier>=2&&!isMob()&&sunShadow.visible;
    // lantern = the raycaster's distance shading: bright near, falls off; dims on dark themes
    lantern.intensity=(CUR&&CUR.L&&CUR.L.fb?CUR.L.fb:.9)*3.0;lantern.distance=FL&&FL.fog?Math.max(6,FL.fog):11}
  // ---------- animated wall art / GIF frames / floors ----------
  const SPT=new WeakMap();
  function syncSpecs(t){for(const r of LV.specs){const Sp=r.S;const d=Math.abs(r.m.position.x-P.x)+Math.abs(r.m.position.z-P.y);const vis=d<16&&WSPEC.get(r.c)===Sp;r.m.visible=vis;if(!vis)continue;
      const B=Sp.Ts.length>1?Sp.Ts[(((t/Sp.ms)|0)+(Sp.ph||0))%Sp.Ts.length]:Sp.Ts[0];if(B===r.last)continue;r.last=B;const[w,h]=dims(B);
      if(!r.tex||r.tex.image.width!==w||r.tex.image.height!==h){if(r.tex)r.tex.dispose();r.tex=dataTex(B,w,h,{opaque:1,flip:1});r.tex.generateMipmaps=false;r.tex.minFilter=T3.LinearFilter;
        r.m.material=new T3.MeshStandardMaterial({map:r.tex,emissiveMap:r.tex,emissive:new T3.Color(1,1,1),emissiveIntensity:Sp.lit?.45:.26,roughness:.82,metalness:0,envMapIntensity:.25,polygonOffset:true,polygonOffsetFactor:-1})}
      else{const d8=r.tex.image.data,src=new Uint8Array(B.buffer,B.byteOffset,w*h*4);for(let y=0;y<h;y++)d8.set(src.subarray((h-1-y)*w*4,(h-y)*w*4),y*w*4);for(let i=3;i<d8.length;i+=4)d8[i]=255;r.tex.needsUpdate=true}}
    for(const r of LV.specs){const V=r.S._vid;const want=V&&r.m.visible&&V.el&&V.el.readyState>=2&&!V.el.paused;
      if(!want){if(r.vm)r.vm.visible=false;continue}
      const[tw,th]=dims(r.S.Ts[0]);const key=V.el.src+'|'+V.x+','+V.y+','+V.w+','+V.h+'|'+tw+'x'+th;
      if(!r.vm||r.vkey!==key){if(r.vm){r.m.remove(r.vm);r.vm.geometry.dispose();r.vm.material.dispose()}
        let vt=VTX.get(V.el);if(!vt){vt=new T3.VideoTexture(V.el);vt.colorSpace=T3.SRGBColorSpace;vt.minFilter=T3.LinearFilter;vt.generateMipmaps=false;VTX.set(V.el,vt)}
        const pw=V.w/tw,ph=V.h/th;r.vm=new T3.Mesh(new T3.PlaneGeometry(pw,ph),new T3.MeshBasicMaterial({map:vt,color:new T3.Color(.82,.82,.82),polygonOffset:true,polygonOffsetFactor:-2}));
        r.vm.position.set((V.x+V.w/2)/tw-.5,.5-(V.y+V.h/2)/th,.004);r.m.add(r.vm);r.vkey=key;GLR.stats.vtex=(GLR.stats.vtex||0)+1}
      r.vm.visible=true}
    if(LV.floor&&CUR.floor.fr.length>1){const F=CUR.floor,fq=(t/F.ms)|0,fi=F.seq?F.seq[fq%F.seq.length]:fq%F.fr.length;if(fi!==LV.floorF){LV.floorF=fi;const tx=floorM.map;tx.image.data.set(new Uint8Array(lutTex(F,fi).buffer));tx.needsUpdate=true}}
    for(const d of LV.doors){if(!d.m)continue;const op=OPENING.get(d.i)||0;d.m.position.y=WALLH/2-op;d.m.visible=map[d.i]>0}}
  // ---------- gun ----------
  let gunT=0,gunW=-1;
  function syncGun(t,rdt){const w=WEAPONS[P.w]||{};gunT+=rdt;const g=gunRig;g.root.visible=!GLR.noGun&&!!GLR.gun3d;rpGun.enabled=!!GLR.gun3d;if(!GLR.gun3d)return;if(gunW!==P.w){gunW=P.w;const fc=new T3.Color();fc.setStyle((w.flash&&w.flash.c)||'#ff8a00',T3.SRGBColorSpace);g.flashCol=fc;
      // per-weapon proportions
      const id=w.id||'';g.body.scale.set(1,1,id==='shotgun'?1.08:id==='smg'?.82:id==='rail'?1.18:id==='chain'?1.12:1);g.glowA.color.copy(fc).multiplyScalar(2.2);gunLight.color.copy(fc);
      g.body.visible=w.kind!=='melee'}
    const kick=Math.min(14,Math.abs(P.kick||0)),bob=P.moving?Math.sin(t*.008):0,bob2=P.moving?Math.abs(Math.cos(t*.008)):0,C=GLR.CLOSE;
    const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;
    const GP=GLR.GP;g.root.position.set(GP[0]/C+bob*.012-sw*.2,GP[1]/C-bob2*.01+kick*.0012-sw*.05,GP[2]/C+kick*.012);g.root.rotation.set(GP[3]+kick*.012+sw*.6,GP[4]+sw*.8,GP[5]+bob*.01-sw*.3);g.root.scale.setScalar(GP[6]);
    const fl=P.flash>0&&w.flash&&w.flash.r?Math.min(1,P.flash/(w.flash.t||.07)):0;g.fm.opacity=fl;g.fm.color.copy(g.flashCol||new T3.Color(1,.6,.2)).multiplyScalar(3.2);g.flash.visible=fl>0;if(fl>0){g.flash.rotation.z=GRNDB()*6.28;g.flash.scale.setScalar(.7+GRNDB()*.6)}
    gunLight.intensity=fl*2.4;
    // gun picks up the room's light (colored by nearby lights), like a real viewmodel
    const lit=AL.length&&lightAt(P.x,P.y);gunFill.position.set(.3,.4,0);gunFill.color.setRGB(Math.min(1,.4+LT[0]/300),Math.min(1,.4+LT[1]/300),Math.min(1,.4+LT[2]/300));gunFill.intensity=lit?1.4:.3;
    gunCam.aspect=glc.width/glc.height;gunCam.updateProjectionMatrix()}
  // ---------- per frame ----------
  let fpsT=0,fpsN=0,slow=0,slowN=0,cool=0,lastFrame=0,upT=0,grace=0;
  function sizeTo(){const k=GLR.tier>=2?(isMob()?1.5:1.75):GLR.tier>=1?1.2:.8,dpr=Math.min(2,window.devicePixelRatio||1);const bw=Math.round(W*k*Math.min(dpr,1.5)),bh=Math.round(H*k*Math.min(dpr,1.5));
    if(glc.width!==bw||glc.height!==bh||GLR.resized){R.setPixelRatio(1);R.setSize(bw,bh,false);composer.setSize(bw,bh);bloom.resolution.set(bw/2,bh/2);GLR.resized=0}
    const cs=getComputedStyle(cv);const st=glc.style;for(const k2 of['position','left','top','right','bottom','width','height','objectFit','objectPosition','transform'])if(st[k2]!==cs[k2])st[k2]=cs[k2];st.zIndex=cs.zIndex;st.imageRendering='auto';st.display='block'}
  // v0.24.3 watchdog: a GPU that silently draws nothing (incomplete float FBOs, driver bugs) must never leave a black world.
  // For the first seconds after each level build, sample the frame right after drawing; all-black -> no-post path -> 2D.
  const BPX=new Uint8Array(4);let bcN=0,bcBad=0,bcNext=0;
  function blackCheck(t0){if(bcN>=6||t0<bcNext)return;bcNext=t0+350;bcN++;const gl=R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight;let mx=0;
    for(let i=1;i<6;i++)for(let j=1;j<5;j++){gl.readPixels((w*i/6)|0,(h*j/7)|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,BPX);mx=Math.max(mx,BPX[0],BPX[1],BPX[2])}
    GLR.stats.bmax=mx;if(mx<4){if(++bcBad>=2){if(!GLR.direct){GLR.direct=true;GLR.fellBack='black->direct';bcBad=0;bcN=0}else GLR.kill('black frames')}}else bcBad=0}
  GLR.frame=function(t,rdt,dX,dY,pX,pY){const t0=performance.now();const dt=Math.min(.1,Math.max(0,rdt||.016));
    if(GLR.dirty||!LV||LV.mw!==MW||LV.mh!==MH){GLR.builds=(GLR.builds||0)+1;buildLevel();grace=performance.now()+3000;bcN=0;bcBad=0;bcNext=performance.now()+400;try{R.compile(scene,cam);R.compile(gunScene,gunCam)}catch(e){}}else if((hashT+=dt)>.35){hashT=0;const h=hashMap();if(h!==mapHash)buildLevel()}
    castLite(dX,dY,pX,pY);sizeTo();
    // camera: exact raycaster projection
    const eye=.5;cam.position.set(P.x,eye,P.y);cam.rotation.set(0,Math.atan2(-dX,-dY),0);// look along (dX,dY)
    cam.fov=53.13;cam.aspect=2*PL;cam.near=.04;cam.far=60;cam.updateProjectionMatrix();const sh=(HZ-H/2)/H*2;cam.projectionMatrix.elements[9]=sh;cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    const PF=GLR.prof||(GLR.prof={});let _pt=performance.now();const pf=k=>{const n=performance.now(),d=n-_pt;_pt=n;const e=PF[k]||(PF[k]={max:0,sum:0,n:0});if(d>e.max)e.max=d;e.sum+=d;e.n++};
    syncEnemies(t,dt);pf('ene');syncProps(t);pf('prop');syncPickups(t);pf('pick');cullPass();syncProj(t);syncFx();syncParts();pf('fx');syncLights(t);syncSpecs(t);pf('spec');syncGun(t,dt);pf('gun');
    if(skyM){skyM.position.set(P.x,eye,P.y)}
    bloom.enabled=GLR.tier>=1;bloom.strength=GLR.tier>=2?.5:.42;
    R.info.autoReset=false;R.info.reset();
    if(GLR.direct){R.setRenderTarget(null);R.autoClear=true;R.render(scene,cam);if(GLR.gun3d){R.autoClear=false;R.clearDepth();R.render(gunScene,gunCam);R.autoClear=true}}else composer.render(dt);
    blackCheck(t0);pf('draw');
    const info=R.info.render;GLR.stats.calls=info.calls;GLR.stats.tris=info.triangles;GLR.stats.ms=GLR.stats.ms*.9+(performance.now()-t0)*.1;
    // governor (slow-frame ratio)
    if(t0<grace||document.hidden){lastFrame=0}else if(lastFrame){const d=t0-lastFrame;if(d>0&&d<1500){slowN++;if(d>19.5)slow++;if(d>=150)slow+=2,slowN+=2}}lastFrame=t0;
    if(slowN>=60){const r=slow/slowN;slow=0;slowN=0;GLR.stats.slow=r;if(GLR.auto&&!document.hidden){if(GLR.tier===0&&r>.5){if(++floorSlow>=2&&!GLR.forced){GLR.fellBack='slow';GLR.kill('tier 0 too slow')}}else floorSlow=0;if(r>.3&&GLR.tier>0&&(cool<=0||upT||r>.5)){GLR.capT=GLR.tier;GLR.capN=40;GLR.tier--;cool=2;upT=0;GLR.resized=1}else if(r<.04&&GLR.tier<GLR.startTier&&cool<=0&&!(GLR.capN>0&&GLR.tier+1>=GLR.capT)){GLR.tier++;cool=5;upT=1;GLR.resized=1}else{cool--;if(upT&&cool<3)upT=0}if(GLR.capN>0)GLR.capN--}}
    glc.style.visibility='visible';GLR.lastDraw=performance.now()};
  // hide the GL canvas when the world is not being drawn (title, menus)
  (function watch(){if(glc&&GLR.lastDraw&&performance.now()-GLR.lastDraw>250)glc.style.visibility='hidden';requestAnimationFrame(watch)})();
  // floor rebuilt → level rebuilt
  if(typeof buildFloor==='function'){const _bf=buildFloor;buildFloor=function(){const r=_bf.apply(this,arguments);GLR.dirty=true;for(const[e,rr]of RIG)if(rr.root)scene&&scene.remove(rr.root);RIG.clear();for(const m of[PR,PK])for(const[k,v]of m){if(v.obj&&scene)scene.remove(v.obj)}PR.clear();PK.clear();return r}}
  if(typeof stylizeWalls==='function'){const _s=stylizeWalls;stylizeWalls=function(){const r=_s.apply(this,arguments);GLR.dirty=true;return r}}
  // 2D gun is replaced by the 3D one while GL is active
  if(typeof drawWeapon==='function'){const _dw=drawWeapon;drawWeapon=function(rdt){if(GLR.active&&GLR.noGun){P.kick=0;return}if(GLR.active&&GLR.gun3d){P.kick=Math.max(0,(P.kick||0)-rdt*52);return}return _dw.apply(this,arguments)}}
  if(want){let asked=false;const pre=()=>{try{const l=document.createElement('link');l.rel='prefetch';l.href='three-sk.js?v=240';document.head.appendChild(l)}catch(e){}};
    setTimeout(pre,4000);(function wait(){let go=false;try{go=GLR.forced&&/[?&]glnow=1/.test(location.search)||state==='play'||state==='tut'}catch(e){}if(go&&!asked){asked=true;load()}else if(!asked)setTimeout(wait,200)})()}
})();
