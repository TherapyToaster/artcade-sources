// v0.24.0 TRUE 3D — procedural low-poly models for the WebGL renderer (99-v0240b-gl.js).
var GRNDA=(()=>{let g=0x9e3779b9;return()=>{g^=g<<13;g^=g>>>17;g^=g<<5;return((g>>>0)%1e6)/1e6}})(); // own PRNG: never touch Math.random (keeps level gen identical to v0.23)
// Every enemy archetype is built from primitives in code and rigged with simple part animation (walk, attack lunge, hit
// react, death). Colors come from the existing pixel art. Anything without a hand-built model (and the bosses' faces)
// becomes a real voxel-extruded mesh of its own sprite, so it still reads as Coty's character. No blood: deaths crumble.
(function(){
  'use strict';
  const GLM={VER:'0.24.6'};window.GLM=GLM;
  let T3=null,MAT=null,GEO=null;
  function setup(S){T3=S.THREE;GLM.S=S;GLM.mob=typeof isMob==='function'&&isMob();MAT=new Map();GEO=new Map()}
  GLM.setup=setup;
  // ---------- helpers ----------
  const col=(hex)=>{const c=new T3.Color();c.setStyle(hex,T3.SRGBColorSpace);return c};
  function mat(hex,o){o=o||{};const k=hex+'|'+JSON.stringify(o);let m=MAT.get(k);if(m)return m;
    if(o.glow){m=new T3.MeshBasicMaterial({color:col(hex).multiplyScalar(o.glow),toneMapped:true})}
    else m=new T3.MeshStandardMaterial({color:col(hex),roughness:o.r!=null?o.r:.7,metalness:o.m||0,flatShading:o.flat!==false,emissive:o.e?col(o.e):undefined,emissiveIntensity:o.ei||1});
    MAT.set(k,m);return m}
  function geo(kind,a,b,c,d){const k=kind+a+','+b+','+c+','+d;let g=GEO.get(k);if(g)return g;
    switch(kind){case'box':g=new T3.BoxGeometry(a,b,c);break;case'rbox':g=new GLM.S.RoundedBoxGeometry(a,b,c,2,Math.min(a,b,c)*(d||.18));break;
      case'sph':g=new T3.IcosahedronGeometry(a,b||1);break;case'cyl':g=new T3.CylinderGeometry(a,b,c,d||8);break;case'cap':g=new T3.CapsuleGeometry(a,b,2,c||6);break;
      case'cone':g=new T3.ConeGeometry(a,b,c||6);break;case'tor':g=new T3.TorusGeometry(a,b,6,c||16);break}
    GEO.set(k,g);return g}
  function M(g,m,x,y,z,par){const o=new T3.Mesh(g,m);o.position.set(x||0,y||0,z||0);o.castShadow=true;o.receiveShadow=true;if(par)par.add(o);return o}
  function G(x,y,z,par){const o=new T3.Group();o.position.set(x||0,y||0,z||0);if(par)par.add(o);return o}
  // skull: cranium + jaw + sockets + glowing eyes + teeth. Faces +Z.
  function skull(par,o){o=o||{};const bone=o.bone||'#e8dcc8',eye=o.eye||'#ff3fd0',sk=G(0,0,0,par);
    const cr=M(geo('sph',.5,1),mat(bone,{r:.55}),0,.12,0,sk);cr.scale.set(1,.92,1.02);
    const jaw=G(0,-.22,.05,sk);M(geo('rbox',.62,.24,.55,.25),mat(bone,{r:.6}),0,-.06,.02,jaw);
    for(let i=-2;i<=2;i++)M(geo('box',.085,.09,.06),mat(o.teeth||'#fff6e0',{r:.4}),i*.105,.06,.3,jaw);
    const sock=mat('#120812',{r:1});for(const s of[-1,1]){const so=M(geo('sph',.15,1),sock,s*.19,.12,.4,sk);so.scale.set(1,1.1,.55);
      M(geo('sph',.065,1),mat(eye,{glow:2.2}),s*.19,.12,.46,sk)}
    const nose=M(geo('cone',.07,.14,3),sock,0,-.05,.47,sk);nose.rotation.x=Math.PI;
    return{root:sk,jaw}}
  // humanoid limbs
  function limb(par,len,rad,m,x,y,z,mj){const g=G(x,y,z,par);M(geo('cap',rad,len*.5,5),m,0,-len*.45,0,g);const low=G(0,-len*.9,0,g);M(geo('cap',rad*.9,len*.5,5),m,0,-len*.45,0,low);if(mj)M(geo('sph',rad*1.35,0),mj,0,0,0,low);return{g,low}}
  // ---------- rigs. Each returns {root, h(eight), parts, anim(st)} ----------
  // st: {t, mv(0..1), ph(walk phase), atk(0..1), hit(0..1), dead(0..1), dt}
  function walker(rig,o){const P=rig.parts;return function(st){const s=Math.sin(st.ph),c=Math.cos(st.ph),mv=st.mv;
    if(P.legL){P.legL.g.rotation.x=s*.7*mv;P.legR.g.rotation.x=-s*.7*mv;P.legL.low.rotation.x=Math.max(0,-c)*.6*mv;P.legR.low.rotation.x=Math.max(0,c)*.6*mv}
    if(P.armL){P.armL.g.rotation.x=-s*.5*mv-st.atk*1.6;P.armR.g.rotation.x=s*.5*mv-st.atk*1.9;P.armL.low.rotation.x=-.3-st.atk*.5;P.armR.low.rotation.x=-.3-st.atk*.5}
    if(P.body){P.body.position.y=(o.by||0)+Math.abs(s)*.04*mv;P.body.rotation.x=st.atk*.35-st.hit*.35;P.body.rotation.z=Math.sin(st.t*.002)*.02}
    if(P.jaw)P.jaw.rotation.x=.08+st.atk*.5+Math.max(0,Math.sin(st.t*.009))*.08;
    if(P.head)P.head.rotation.y=Math.sin(st.t*.0013)*.25*(1-st.atk)}}
  function deathAnim(rig,st){const d=st.dead;if(d<=0){rig.root.rotation.x=0;return}
    const f=Math.min(1,d*2.4);rig.root.rotation.x=-f*f*1.45;rig.root.position.y=-Math.max(0,d-.55)*rig.h*.9}
  // SKELETON (skull, antenna, crumbling, brawler, perch...): bones + skull head
  function skeleton(o){const r=G(),bone=mat(o.bone||'#d8ccb8',{r:.6}),jt=mat(o.joint||'#bfb29c',{r:.6});const H=1;const body=G(0,.52,0,r);
    // pelvis + spine + ribs
    M(geo('rbox',.3,.1,.16),bone,0,0,0,body);M(geo('cyl',.035,.035,.36,5),jt,0,.2,-.02,body);
    for(let i=0;i<4;i++){const rib=M(geo('tor',.13-i*.012,.022,10),bone,0,.16+i*.065,.0,body);rib.rotation.x=Math.PI/2;rib.scale.set(1,.8,1)}
    M(geo('rbox',.34,.05,.12),bone,0,.42,0,body); // shoulders
    const head=G(0,.6,0,body);const sk=skull(head,{bone:o.skull||'#e8d0dc',eye:o.eye||'#ff3fd0'});head.scale.setScalar(.36);
    if(o.antenna){const a=M(geo('cyl',.02,.02,.6,4),mat('#9aa',{m:.8,r:.3}),0,.85,0,head);M(geo('sph',.09,1),mat('#00f0ff',{glow:2.5}),0,1.15,0,head);const dish=M(geo('cone',.3,.18,8),mat('#bcc',{m:.7,r:.35}),.15,.55,0,head);dish.rotation.z=-.6}
    if(o.horns){for(const s of[-1,1]){const h=M(geo('cone',.12,.5,5),mat(o.horns,{r:.5}),s*.35,.6,0,head);h.rotation.z=-s*.5}}
    const armL=limb(body,.36,.032,bone,-.2,.42,0,jt),armR=limb(body,.36,.032,bone,.2,.42,0,jt);
    for(const a of[armL,armR]){M(geo('sph',.05,0),bone,0,-.36,.0,a.low)}
    const legL=limb(r,.5,.04,bone,-.09,.52,0,jt),legR=limb(r,.5,.04,bone,.09,.52,0,jt);
    for(const l of[legL,legR])M(geo('rbox',.09,.04,.16),bone,0,-.47,.04,l.low);
    const rig={root:r,h:1.25,parts:{body,head,jaw:sk.jaw,armL,armR,legL,legR}};rig.anim=walker(rig,{by:.52});return rig}
  // LIL SKULL: big skull, tiny feet, hops
  function lilskull(){const r=G(),body=G(0,.36,0,r);const sk=skull(body,{bone:'#d9cfe2',eye:'#ff3fd0'});body.scale.setScalar(.62);
    const ft=mat('#c4b8d0',{r:.6});const fl=M(geo('sph',.09,1),ft,-.12,.06,.03,r),fr=M(geo('sph',.09,1),ft,.12,.06,.03,r);fl.scale.set(1,.6,1.4);fr.scale.set(1,.6,1.4);
    const rig={root:r,h:.7,parts:{body,jaw:sk.jaw}};rig.anim=st=>{const hop=Math.abs(Math.sin(st.ph*1.2))*.12*st.mv;body.position.y=.36+hop+st.atk*.1;body.rotation.x=st.atk*.5-st.hit*.4;sk.jaw.rotation.x=.1+st.atk*.6;
      fl.position.z=.03+Math.sin(st.ph)*.06*st.mv;fr.position.z=.03-Math.sin(st.ph)*.06*st.mv;body.rotation.z=Math.sin(st.ph)*.12*st.mv};return rig}
  // CRUMB RAT: bread loaf body, ears, tail, 4 legs, cyan eye
  function crumbrat(){const r=G(),br=mat('#c98a3e',{r:.85}),cr=mat('#8a5426',{r:.9}),body=G(0,.17,0,r);
    const loaf=M(geo('rbox',.3,.2,.5,.4),br,0,0,0,body);M(geo('rbox',.32,.07,.5,.4),cr,0,.09,0,body);
    for(let i=0;i<5;i++)M(geo('box',.03,.02,.02),mat('#f0d9a0',{r:1}),(GRNDA()-.5)*.2,.13,(GRNDA()-.5)*.4,body);
    const head=G(0,.03,.28,body);const hd=M(geo('cone',.12,.26,6),br,0,0,.08,head);hd.rotation.x=Math.PI/2;
    M(geo('sph',.03,0),mat('#3a2010',{r:.5}),0,0,.22,head);for(const s of[-1,1]){M(geo('sph',.035,1),mat('#38e8ff',{glow:2.4}),s*.07,.06,.06,head);const e=M(geo('cyl',.06,.06,.02,8),mat('#d99a8a',{r:.8}),s*.08,.12,-.02,head);e.rotation.x=Math.PI/2}
    const tail=G(0,0,-.25,body);const tl=M(geo('cyl',.015,.03,.4,4),mat('#b07a5a',{r:.7}),0,0,-.2,tail);tl.rotation.x=Math.PI/2;
    const legs=[];for(const[x,z]of[[-.11,.16],[.11,.16],[-.11,-.16],[.11,-.16]]){const g=G(x,-.06,z,body);M(geo('cyl',.025,.02,.14,4),cr,0,-.06,0,g);legs.push(g)}
    const rig={root:r,h:.4,parts:{body,head}};rig.anim=st=>{const s=Math.sin(st.ph*1.6);legs.forEach((g,i)=>g.rotation.x=(i===0||i===3?s:-s)*.8*st.mv);tail.rotation.y=Math.sin(st.t*.008)*.5;
      body.position.y=.17+Math.abs(s)*.02*st.mv;head.rotation.x=-st.atk*.4;body.position.z=st.atk*.12;body.rotation.z=st.hit*.4};return rig}
  // BUTTER MITE: butter stick on 6 legs, antennae
  function buttermite(){const r=G(),bu=mat('#ffd83a',{r:.35}),tp=mat('#fff2a0',{r:.3}),body=G(0,.12,0,r);
    M(geo('rbox',.2,.13,.44,.2),bu,0,0,0,body);M(geo('rbox',.2,.03,.44,.2),tp,0,.07,0,body);M(geo('box',.205,.025,.06),mat('#e0b020',{r:.4}),0,0,.12,body);
    const head=G(0,.02,.24,body);M(geo('rbox',.16,.11,.08,.3),bu,0,0,0,head);for(const s of[-1,1]){M(geo('sph',.022,1),mat('#111',{r:.3}),s*.04,.02,.045,head);
      const an=G(s*.05,.05,0,head);const a=M(geo('cyl',.008,.008,.16,3),mat('#222',{r:.5}),0,.08,0,an);M(geo('sph',.025,1),mat('#38e8ff',{glow:2.6}),0,.17,0,an);an.rotation.z=-s*.35;an.rotation.x=.3}
    const legs=[];for(let i=0;i<3;i++)for(const s of[-1,1]){const g=G(s*.1,-.04,.13-i*.13,body);const l=M(geo('cyl',.01,.01,.13,3),mat('#1a1a1a',{r:.5}),s*.05,-.03,0,g);l.rotation.z=s*1.1;legs.push([g,i,s])}
    const rig={root:r,h:.3,parts:{body,head}};rig.anim=st=>{legs.forEach(([g,i,s])=>{g.rotation.x=Math.sin(st.ph*2+i*2.1+(s>0?Math.PI:0))*.6*st.mv});body.position.y=.12+Math.abs(Math.sin(st.ph*2))*.01;body.position.z=st.atk*.1;body.rotation.x=st.atk*-.25+st.hit*.3};return rig}
  // TOASTER: chrome body, toast slice, skull face on front, robot arms/legs
  function toaster(o){o=o||{};const r=G(),ch=mat('#c0c4cc',{m:.85,r:.28}),dk=mat('#3a3d44',{m:.6,r:.4}),body=G(0,.62,0,r);
    M(geo('rbox',.5,.42,.36,.22),ch,0,0,0,body);M(geo('box',.36,.04,.06),dk,0,.215,.06,body);M(geo('box',.36,.04,.06),dk,0,.215,-.06,body);
    const toast=G(0,.28,.06,body);M(geo('rbox',.3,.22,.05,.3),mat('#e0a050',{r:.9}),0,0,0,toast);M(geo('rbox',.32,.24,.035,.3),mat('#a8642a',{r:.9}),0,0,0,toast);
    const face=G(0,-.01,.185,body);const sk=skull(face,{bone:'#efe6cf',eye:o.eye||'#ffb000'});face.scale.set(.32,.32,.12);
    M(geo('cyl',.04,.04,.05,8),mat('#e0a020',{m:.6,r:.3}),.2,-.12,.18,body).rotation.x=Math.PI/2;M(geo('box',.05,.12,.03),dk,-.27,.02,0,body);
    const jt=mat('#e8e8e8',{r:.5}),lm=mat('#8a8e96',{m:.7,r:.35});
    const armL=limb(body,.3,.035,lm,-.29,.05,0,jt),armR=limb(body,.3,.035,lm,.29,.05,0,jt);for(const a of[armL,armR])M(geo('sph',.055,1),jt,0,-.3,0,a.low);
    const legL=limb(r,.42,.04,lm,-.13,.42,0,jt),legR=limb(r,.42,.04,lm,.13,.42,0,jt);for(const l of[legL,legR])M(geo('rbox',.12,.06,.18),dk,0,-.39,.04,l.low);
    const rig={root:r,h:1.05,parts:{body,armL,armR,legL,legR,jaw:sk.jaw}};const w=walker(rig,{by:.62});rig.anim=st=>{w(st);toast.position.y=.28+Math.max(0,Math.sin(st.t*.004))*.05+st.atk*.15};return rig}
  // BURNT TOAST: charred slab with glowing eyes, jagged mouth, arms/legs
  function burnt(){const r=G(),ch=mat('#5a3418',{r:.95}),cr=mat('#2a1408',{r:1}),body=G(0,.62,0,r);
    const slab=M(geo('rbox',.66,.7,.24,.2),ch,0,.05,0,body);M(geo('rbox',.72,.76,.18,.2),cr,0,.05,-.01,body);
    for(const s of[-1,1]){const t=M(geo('sph',.16,1),cr,s*.24,.42,0,body);t.scale.set(1,.7,.9)}
    for(let i=0;i<9;i++)M(geo('box',.05+GRNDA()*.05,.02,.02),mat('#ff5a00',{glow:1.2}),(GRNDA()-.5)*.5,(GRNDA()-.5)*.55,.125,body);
    const brow=mat('#1a0a04',{r:1});for(const s of[-1,1]){M(geo('sph',.075,1),mat('#ffd400',{glow:2.8}),s*.14,.16,.12,body);const b=M(geo('box',.16,.04,.05),brow,s*.14,.25,.13,body);b.rotation.z=s*.35}
    const jaw=G(0,-.1,.12,body);M(geo('box',.36,.12,.04),mat('#120604',{r:1}),0,0,0,jaw);for(let i=-3;i<=3;i++)M(geo('cone',.025,.07,3),mat('#e8d8a0',{r:.5}),i*.05,.03,.02,jaw).rotation.x=Math.PI;
    const bm=mat('#c8b48a',{r:.6}),jt=mat('#a89468',{r:.6});const armL=limb(body,.38,.04,bm,-.38,.12,0,jt),armR=limb(body,.38,.04,bm,.38,.12,0,jt);
    for(const a of[armL,armR])for(let k=-1;k<=1;k++){const f=M(geo('cone',.02,.1,3),bm,k*.03,-.4,.02,a.low);f.rotation.x=Math.PI}
    const legL=limb(r,.4,.06,ch,-.17,.32,0,cr),legR=limb(r,.4,.06,ch,.17,.32,0,cr);
    const rig={root:r,h:1.2,parts:{body,armL,armR,legL,legR,jaw}};rig.anim=walker(rig,{by:.62});return rig}
  // BUTTER BOMBER: hazard butter cube, skull face, fuse
  function bomber(){const r=G(),body=G(0,.45,0,r);M(geo('rbox',.5,.46,.44,.12),mat('#f2c01a',{r:.4}),0,0,0,body);
    for(let i=0;i<4;i++){const s=M(geo('box',.52,.06,.46),mat('#151515',{r:.6}),0,-.16+i*.11,0,body);s.rotation.z=.5}
    const face=G(0,0,.23,body);skull(face,{bone:'#fff3c0',eye:'#ff3000'});face.scale.set(.28,.28,.1);
    const fz=M(geo('cyl',.015,.015,.22,4),mat('#333',{r:.6}),.1,.32,0,body);fz.rotation.z=-.4;const spark=M(geo('sph',.05,1),mat('#ffb000',{glow:3}),.15,.43,0,body);
    const bm=mat('#e8dcc0',{r:.6});const armL=limb(body,.28,.03,bm,-.28,.05,0,bm),armR=limb(body,.28,.03,bm,.28,.05,0,bm),legL=limb(r,.3,.035,bm,-.12,.24,0,bm),legR=limb(r,.3,.035,bm,.12,.24,0,bm);
    const rig={root:r,h:.75,parts:{body,armL,armR,legL,legR}};const w=walker(rig,{by:.45});rig.anim=st=>{w(st);spark.scale.setScalar(.7+GRNDA()*.7)};return rig}
  // MIMIC: wooden chest with chomping lid and bone legs
  function mimic(){const r=G(),wd=mat('#7a4410',{r:.8}),gd=mat('#e3b303',{m:.8,r:.3}),body=G(0,.36,0,r);
    M(geo('rbox',.6,.3,.42,.08),wd,0,0,0,body);for(const x of[-.27,.27])M(geo('box',.04,.31,.43),gd,x,0,0,body);
    const lid=G(0,.15,-.21,body);M(geo('rbox',.6,.16,.42,.2),wd,0,.08,.21,lid);M(geo('box',.62,.03,.44),gd,0,.02,.21,lid);
    for(let i=-3;i<=3;i++){M(geo('cone',.025,.07,3),mat('#f4ecd8',{r:.5}),i*.075,-.02,.41,lid).rotation.x=Math.PI}
    for(const s of[-1,1])M(geo('sph',.045,1),mat('#ffd400',{glow:2.6}),s*.12,.06,.2,body);
    const bm=mat('#d8c8a0',{r:.6});const legs=[];for(const[x,z]of[[-.22,.12],[.22,.12],[-.22,-.12],[.22,-.12]]){const l=limb(r,.22,.03,bm,x,.22,z,bm);legs.push(l)}
    const rig={root:r,h:.7,parts:{body}};rig.anim=st=>{const s=Math.sin(st.ph*1.4);legs.forEach((l,i)=>l.g.rotation.x=(i%3?s:-s)*.6*st.mv);lid.rotation.x=-(.12+Math.max(0,Math.sin(st.t*.01))*.25*(st.mv*.5+.5)+st.atk*.7);body.rotation.x=-st.hit*.3};return rig}
  // BOSS / ART body: voxel art head on a procedural body
  function artBody(T,o){const r=G(),body=G(0,o.legH,0,r);const vm=GLM.voxMesh(T,{maxDim:64,depth:o.depth||.5});if(!vm)return null;
    const head=G(0,0,0,body);const s=o.headH/vm.h;vm.obj.scale.setScalar(s);vm.obj.position.y=-vm.y0*s;head.add(vm.obj);const hw=vm.w*s;
    if(o.torso){M(geo('rbox',hw*.62,o.legH*.55,hw*.4,.3),mat(o.torso,{r:.7}),0,-o.legH*.18,0,body);}
    const lm=mat(o.legs||'#222',{r:.7}),am=mat(o.arms||o.torso||'#333',{r:.7});
    const legL=limb(r,o.legH,.07*o.headH,lm,-hw*.16,o.legH*.98,0,lm),legR=limb(r,o.legH,.07*o.headH,lm,hw*.16,o.legH*.98,0,lm);
    const armL=limb(body,o.legH*.9,.06*o.headH,am,-hw*.38,o.legH*.05,0,am),armR=limb(body,o.legH*.9,.06*o.headH,am,hw*.38,o.legH*.05,0,am);
    const rig={root:r,h:o.legH+o.headH,parts:{body,head,armL,armR,legL,legR}};rig.anim=walker(rig,{by:o.legH});return rig}
  // ---------- voxel extrusion of any sprite (cached geometry per texture) ----------
  const VC=new WeakMap();
  GLM.voxGeo=function(T,o){const key=(o&&o.maxDim||48)+'/'+(o&&o.depth||.5);let m=VC.get(T);if(!m){m=new Map();VC.set(T,m)}let r=m.get(key);if(r)return r;r=buildVox(T,o||{});m.set(key,r);return r};
  function buildVox(T,o){const tw0=T.tw||T.ts||Math.round(Math.sqrt(T.length)),th0=T.th||T.ts||tw0;
    // crop to content bbox
    let x0=tw0,x1=-1,y0=th0,y1=-1,nOn=0,nE=0;const isE=c=>{const r=c&255,g=(c>>>8)&255,b=(c>>>16)&255,mx=Math.max(r,g,b),mn=Math.min(r,g,b);return mx>=225&&mx-mn>=90};
    for(let y=0;y<th0;y++)for(let x=0;x<tw0;x++){const c=T[y*tw0+x];if(c>>>24>8){nOn++;if(isE(c))nE++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}
    if(x1<0)return null;const cw=x1-x0+1,chh=y1-y0+1,md=o.maxDim||48,f=Math.max(1,Math.max(cw,chh)/md),w=Math.max(1,Math.round(cw/f)),h=Math.max(1,Math.round(chh/f));
    // coverage grid (shape) + the opaque source texel each cell found (side faces sample it)
    const C=new Uint32Array(w*h),SX=new Float32Array(w*h),SY=new Float32Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){let c=0;for(let k=0;k<9&&!c;k++){const fx=[.5,.2,.8,.2,.8,.5,.5,.2,.8][k],fy=[.5,.2,.2,.8,.8,.2,.8,.5,.5][k];const sx=Math.min(x1,x0+Math.floor((x+fx)*cw/w)),sy=Math.min(y1,y0+Math.floor((y+fy)*chh/h));const v=T[sy*tw0+sx];if(v>>>24>8){c=v;SX[y*w+x]=sx+.5;SY[y*w+x]=sy+.5}}C[y*w+x]=c}
    const D=new Float32Array(w*h),k=o.depth||.5;
    for(let y=0;y<h;y++){let x=0;while(x<w){while(x<w&&!C[y*w+x])x++;if(x>=w)break;const a=x;while(x<w&&C[y*w+x])x++;const b=x,mid=(a+b)/2,hw=(b-a)/2;
      for(let i=a;i<b;i++){const q=(i+.5-mid)/hw;D[y*w+i]=Math.max(.6,Math.round(k*hw*Math.sqrt(Math.max(0,1-q*q))*2+1)/2)}}}
    const D2=new Float32Array(D);for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!C[y*w+x])continue;let s=0,n=0;for(let d=-1;d<=1;d++){const yy=y+d;if(yy<0||yy>=h||!C[yy*w+x])continue;s+=D[yy*w+x];n++}D2[y*w+x]=Math.round(s/n*2)/2}
    // v0.24.4: every face is textured from the FULL-RES sprite (front/back = exact texel rect, sides = the cell's texel); vertex colour = shading only
    const P=[],N=[],Cc=[],U=[];const su=v=>v/tw0,sv=v=>1-v/th0;
    function quad(A,B,Cq,Dq,n,kk,uv){const vs=[A,B,Cq,A,Cq,Dq],us=[uv[0],uv[1],uv[2],uv[0],uv[2],uv[3]];for(let i=0;i<6;i++){P.push(vs[i][0],vs[i][1],vs[i][2]);N.push(n[0],n[1],n[2]);Cc.push(kk,kk,kk);U.push(us[i][0],us[i][1])}}
    const dep=(x,y)=>x<0||y<0||x>=w||y>=h?0:(C[y*w+x]?D2[y*w+x]:0);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){if(!C[y*w+x])continue;const d=D2[y*w+x],X=x-w/2,Y=h-1-y;
      const uL=su(x0+x*cw/w),uR=su(x0+(x+1)*cw/w),vT=sv(y0+y*chh/h),vB=sv(y0+(y+1)*chh/h),cu=su(SX[y*w+x]),cv=sv(SY[y*w+x]),cc=[[cu,cv],[cu,cv],[cu,cv],[cu,cv]];
      quad([X,Y,d],[X+1,Y,d],[X+1,Y+1,d],[X,Y+1,d],[0,0,1],1,[[uL,vB],[uR,vB],[uR,vT],[uL,vT]]);
      quad([X+1,Y,-d],[X,Y,-d],[X,Y+1,-d],[X+1,Y+1,-d],[0,0,-1],.72,[[uR,vB],[uL,vB],[uL,vT],[uR,vT]]);
      const l=dep(x-1,y),r2=dep(x+1,y),u=dep(x,y-1),dn=dep(x,y+1);
      if(l<d)quad([X,Y,-d],[X,Y,d],[X,Y+1,d],[X,Y+1,-d],[-1,0,0],.8,cc);
      if(r2<d)quad([X+1,Y,d],[X+1,Y,-d],[X+1,Y+1,-d],[X+1,Y+1,d],[1,0,0],.8,cc);
      if(u<d)quad([X,Y+1,d],[X+1,Y+1,d],[X+1,Y+1,-d],[X,Y+1,-d],[0,1,0],1.02,cc);
      if(dn<d)quad([X,Y,-d],[X+1,Y,-d],[X+1,Y,d],[X,Y,d],[0,-1,0],.62,cc);
    }
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(P,3));g.setAttribute('normal',new T3.Float32BufferAttribute(N,3));g.setAttribute('color',new T3.Float32BufferAttribute(Cc,3));g.setAttribute('uv',new T3.Float32BufferAttribute(U,2));g.computeBoundingSphere();
    return{g,ge:null,w,h,f:cw/w,tw0,th0,cw,chh,y1b:th0-1-y1,efrac:nOn?nE/nOn:0}}
  // sprite colours carry a share of self-light (the 2D sprites were near-fullbright) so art reads in dark rooms
  GLM.vemis=function(m,k){k=k==null?.38:k;m.userData.vemis=k;m.userData.reshader=c=>GLM.vemis(c,k);m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n#ifdef USE_COLOR\n totalEmissiveRadiance += vColor.rgb * '+k.toFixed(3)+';\n#endif')};m.customProgramCacheKey=()=>'vemis'+k;return m};
  // textured-extrusion shading: base self-light + clamped glow only on small saturated accents (eyes, LEDs) -> no bloom blobs
  GLM.voxShade=function(m,VE,AE){m.userData.reshader=c=>GLM.voxShade(c,VE,AE);m.onBeforeCompile=sh=>{sh.fragmentShader=sh.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec3 cc=diffuseColor.rgb;float mx=max(cc.r,max(cc.g,cc.b)),mn=min(cc.r,min(cc.g,cc.b));float acc=smoothstep(.62,.8,mx)*smoothstep(.3,.5,mx-mn);totalEmissiveRadiance+=min(cc*('+VE.toFixed(3)+'+acc*'+AE.toFixed(3)+'),vec3(.85));}')};m.customProgramCacheKey=()=>'vx'+VE+'/'+AE;return m};
  const STX=new WeakMap(),SMAT=new WeakMap();
  function spriteTex(T,tw,th){let t=STX.get(T);if(t)return t;const n=tw*th,d=new Uint8Array(n*4),src=new Uint32Array(n);src.set(T.subarray?T.subarray(0,n):T);
    // bleed colour into transparent texels (no dark fringes in mips), then flip rows for GL
    const A=new Uint32Array(src);for(let pass=0;pass<3;pass++){const B=new Uint32Array(A);for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const i=y*tw+x;if(A[i]>>>24>8||(A[i]&0xffffff))continue;const nb=[x>0?A[i-1]:0,x<tw-1?A[i+1]:0,y>0?A[i-tw]:0,y<th-1?A[i+tw]:0];for(const v of nb)if(v&0xffffff){B[i]=(v&0xffffff)>>>0;break}}A.set(B)}
    for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const v=A[y*tw+x],a=src[y*tw+x]>>>24,o=((th-1-y)*tw+x)*4;d[o]=v&255;d[o+1]=(v>>>8)&255;d[o+2]=(v>>>16)&255;d[o+3]=a>8?255:0}
    t=new T3.DataTexture(d,tw,th,T3.RGBAFormat);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;STX.set(T,t);return t}
  GLM.voxMesh=function(T,o){const r=GLM.voxGeo(T,o);if(!r||!r.g)return null;let m=(o&&o.mat)||SMAT.get(T);
    if(!m){m=new T3.MeshStandardMaterial({map:spriteTex(T,r.tw0,r.th0),vertexColors:true,alphaTest:.5,roughness:.62,metalness:.04});GLM.voxShade(m,.34,r.efrac>.18?0:.55);SMAT.set(T,m)}
    const obj=new T3.Group();const me=new T3.Mesh(r.g,m);me.castShadow=true;me.receiveShadow=true;obj.add(me);return{obj,w:r.w,h:r.h,y0:0,info:r}};
  // generic voxel rig: art split into 3 bands (head / body / legs) that bob & sway independently
  function voxRig(T,s,o){o=o||{};const vm=GLM.voxMesh(T,{maxDim:o.maxDim||48,depth:o.depth||.5});if(!vm)return null;const info=vm.info;
    // world size: sprite drawn into an s x s square; content occupies cw/tw0 of it
    const px=Math.min(s/info.tw0,1.9*s/info.th0)*info.f,r=G(),pivot=G(0,0,0,r);vm.obj.scale.setScalar(px);pivot.add(vm.obj);
    const rig={root:r,h:info.h*px,w:info.w*px,parts:{body:pivot}};rig.anim=st=>{const s1=Math.sin(st.ph);pivot.position.y=Math.abs(s1)*.03*st.mv;pivot.rotation.z=s1*.06*st.mv;pivot.rotation.x=st.atk*.3-st.hit*.25;pivot.position.z=st.atk*.12};
    return rig}
  GLM.voxRig=voxRig;

  // ---------- bake: collapse a static model's parts into <=1 mesh per (roughness,metal) group + 1 glow mesh (draw calls) ----------
  const BAKEM=new Map();let BAKEG=null;
  GLM.bake=function(obj){if(!obj||obj.userData.flame||obj.userData.nobake)return obj;obj.updateMatrixWorld(true);const inv=new T3.Matrix4().copy(obj.matrixWorld).invert();
    const groups=new Map(),glow=[],keep=[],tmp=new T3.Matrix4();let n=0;
    obj.traverse(o=>{if(!o.isMesh)return;n++;const m=o.material;if(!m||Array.isArray(m)||m.map||m.transparent||m.vertexColors&&!m.isMeshStandardMaterial&&!m.isMeshBasicMaterial){keep.push(o);return}
      let g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal'&&k!=='color')g.deleteAttribute(k);if(!g.attributes.normal)g.computeVertexNormals();
      tmp.multiplyMatrices(inv,o.matrixWorld);g.applyMatrix4(tmp);const cnt=g.attributes.position.count;
      if(!g.attributes.color){const c=m.color||new T3.Color(1,1,1);const a=new Float32Array(cnt*3);for(let i=0;i<cnt;i++){a[i*3]=c.r;a[i*3+1]=c.g;a[i*3+2]=c.b}g.setAttribute('color',new T3.BufferAttribute(a,3))}
      const em=m.isMeshStandardMaterial&&m.emissive?(m.emissive.r+m.emissive.g+m.emissive.b)*(m.emissiveIntensity||0):0;
      if(m.isMeshBasicMaterial||em>.15){if(em>.15&&!m.isMeshBasicMaterial){const a=g.attributes.color.array,e=m.emissive,k=m.emissiveIntensity;for(let i=0;i<cnt;i++){a[i*3]=e.r*k;a[i*3+1]=e.g*k;a[i*3+2]=e.b*k}}else if(m.isMeshBasicMaterial&&m.color&&!o.geometry.attributes.color){} glow.push(g);return}
      const key=(Math.round((m.roughness??.6)*5)/5)+'/'+(Math.round((m.metalness??0)*5)/5)+(m.userData&&m.userData.vemis!=null?'v'+m.userData.vemis:'')+(m.flatShading?'f':'');let L=groups.get(key);if(!L){L={list:[],m};groups.set(key,L)}L.list.push(g)});
    if(n<3)return obj;const BU=GLM.S.BufferGeometryUtils;const out=new T3.Group();out.userData=obj.userData;
    for(const[key,L]of groups){const g=BU.mergeGeometries(L.list,false);if(!g)continue;let mm=BAKEM.get(key);if(!mm){mm=new T3.MeshStandardMaterial({vertexColors:true,roughness:L.m.roughness??.6,metalness:L.m.metalness??0,flatShading:!!L.m.flatShading});if(L.m.userData&&L.m.userData.vemis!=null)GLM.vemis(mm,L.m.userData.vemis);BAKEM.set(key,mm)}
      const me=new T3.Mesh(g,mm);me.castShadow=me.receiveShadow=true;out.add(me)}
    if(glow.length){const g=BU.mergeGeometries(glow,false);if(g){if(!BAKEG)BAKEG=new T3.MeshBasicMaterial({vertexColors:true});out.add(new T3.Mesh(g,BAKEG))}}
    for(const o of keep){tmp.multiplyMatrices(inv,o.matrixWorld);const c=o.clone();c.matrixAutoUpdate=true;tmp.decompose(c.position,c.quaternion,c.scale);out.add(c)}
    return out};

  // ---------- merge a rig's static parts: run its animation through a few poses, find meshes that never move relative to
  // their parent, and fold them into one vertex-coloured mesh per (parent, material group). Animated parts stay separate.
  GLM.mergeRig=function(rig){if(!rig||!rig.root||!rig.anim||rig.kind==='vox')return rig;const nodes=[];rig.root.traverse(o=>nodes.push(o));
    const snap=nodes.map(o=>[o.position.clone(),o.quaternion.clone(),o.scale.clone(),o.visible]),moved=new Set();
    const sts=[{t:0,mv:1,ph:.7,atk:0,hit:0,dead:0,dt:.016},{t:420,mv:1,ph:2.1,atk:1,hit:0,dead:0,dt:.016},{t:910,mv:0,ph:3.9,atk:.5,hit:1,dead:0,dt:.016},{t:1333,mv:1,ph:5.3,atk:.2,hit:.5,dead:0,dt:.016},{t:2000,mv:.5,ph:1.4,atk:0,hit:0,dead:0,dt:.05}];
    for(const st of sts){try{rig.anim(st)}catch(e){}nodes.forEach((o,i)=>{const q=snap[i];if(o.position.distanceToSquared(q[0])>1e-10||Math.abs(o.quaternion.dot(q[1]))<1-1e-7||o.scale.distanceToSquared(q[2])>1e-10||o.visible!==q[3])moved.add(o)})}
    nodes.forEach((o,i)=>{const q=snap[i];o.position.copy(q[0]);o.quaternion.copy(q[1]);o.scale.copy(q[2]);o.visible=q[3]});
    const BU=GLM.S.BufferGeometryUtils;let before=0,after=0;
    for(const Nd of nodes){if(Nd.isMesh)continue;const kids=Nd.children.filter(c=>c.isMesh&&!c.children.length&&!moved.has(c)&&c.material&&!Array.isArray(c.material)&&!c.material.map&&!c.material.transparent&&!c.geometry.attributes.color&&(c.material.isMeshStandardMaterial||c.material.isMeshBasicMaterial));
      if(kids.length<2)continue;const groups=new Map();
      for(const c of kids){c.updateMatrix();let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.applyMatrix4(c.matrix);
        const m=c.material,n=g.attributes.position.count,a=new Float32Array(n*3);let glow=m.isMeshBasicMaterial,col=m.color;
        if(!glow&&m.emissive&&(m.emissive.r+m.emissive.g+m.emissive.b)*(m.emissiveIntensity||0)>.15){glow=true;col=m.emissive.clone().multiplyScalar(m.emissiveIntensity||1)}
        for(let i=0;i<n;i++){a[i*3]=col.r;a[i*3+1]=col.g;a[i*3+2]=col.b}g.setAttribute('color',new T3.BufferAttribute(a,3));
        const key=glow?'glow':(Math.round((m.roughness??.6)*10)/10)+'/'+(Math.round((m.metalness??0)*10)/10);let L=groups.get(key);if(!L){L={list:[],m,glow};groups.set(key,L)}L.list.push(g)}
      for(const c of kids)Nd.remove(c);before+=kids.length;
      for(const[key,L]of groups){const g=BU.mergeGeometries(L.list,false);if(!g)continue;const mm=L.glow?new T3.MeshBasicMaterial({vertexColors:true}):new T3.MeshStandardMaterial({vertexColors:true,roughness:L.m.roughness??.6,metalness:L.m.metalness??0});
        const me=new T3.Mesh(g,mm);me.castShadow=me.receiveShadow=true;Nd.add(me);after++}}
    rig.merged=[before,after];return rig};
  // v0.24.4: textured full-res extrusion beats the primitive builds for these (side-by-side vs v0.23 + procedural); keep hand-built rigs for the 3 small critters
  GLM.VOXTYPES=new Set(['burnt','bomber','mimic','skull','antenna','perch','toaster']);
  // ---------- enemy factory ----------
  const SKEL={skull:{skull:'#b490a3',bone:'#aca393',eye:'#ff3fd0'},antenna:{skull:'#a0a3a9',bone:'#93969c',eye:'#00f0ff',antenna:1},perch:{skull:'#a0a3a9',bone:'#93969c',eye:'#00f0ff',antenna:1},
    crumbling:{skull:'#ad864c',bone:'#a06b21',joint:'#865419',eye:'#ffb000'},brawler:{skull:'#b9b0a0',bone:'#a69c8c',eye:'#ff2a60'},ember:{skull:'#2e1c19',bone:'#3b2620',eye:'#ff7a00',horns:'#21140c'},
    hallu:{skull:'#cc7cb9',bone:'#a086b9',eye:'#00f0ff'},fakecrew:{skull:'#b5a666',bone:'#a09359',eye:'#ff0040'},minion:{skull:'#c093b9',bone:'#ac93ac',eye:'#ff00c8'}};
  GLM.enemy=function(e,T){const k=e.type||(e.D&&e.D.spr)||'';const tk=e.D&&Object.keys(ENEMIES).find(n=>ENEMIES[n]===e.D)||k;let rig=null;
    const FV=GLM.forceVox||GLM.VOXTYPES;try{if(FV&&FV.has(tk))throw 'vox';
      if(tk==='lilskull')rig=lilskull();else if(tk==='crumbrat')rig=crumbrat();else if(tk==='buttermite')rig=buttermite();
      else if(tk==='toaster')rig=toaster();else if(tk==='burnt')rig=burnt();else if(tk==='bomber')rig=bomber();else if(tk==='mimic')rig=mimic();
      else if(SKEL[tk]&&(tk==='skull'||tk==='antenna'||tk==='perch'))rig=skeleton(SKEL[tk]);
    }catch(err){if(err!=='vox')console.error('glm enemy',tk,err);rig=null}
    let scaleTo=null;
    if(rig){const s=(e.s||e.D&&e.D.s||.6);scaleTo=s*1.25/rig.h;if(tk==='lilskull'||tk==='crumbrat'||tk==='buttermite')scaleTo=s*.55/rig.h*(tk==='crumbrat'?1.4:1.1);rig.root.scale.setScalar(scaleTo);rig.kind='model'}
    else if(T){rig=voxRig(T,e.s||.6,{maxDim:(e.t==='boss'?112:96)*(GLM.mob?.67:1)|0,depth:.55});if(rig)rig.kind='vox'}
    if(rig){rig.tk=tk;try{GLM.mergeRig(rig)}catch(err){console.warn('mergeRig',err)}rig.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial){o.material=(m0=>{const c=m0.clone();if(m0.userData.reshader)m0.userData.reshader(c);return c})(o.material);o.userData.m0=o.material.emissive.clone()}})}
    return rig};
  const BOSSB={fat:{torso:'#ff4fa0',legs:'#2a2a3a',arms:'#f2e0d0'},toasty:{torso:'#1a1a1a',legs:'#1a1a1a',arms:'#d4a017'},triggered:{torso:'#111',legs:'#111',arms:'#f0d8c0'},
    blankey:{torso:'#5a2a8a',legs:'#2a2050',arms:'#ffd400'},nit:{torso:'#1a1408',legs:'#1a1408',arms:'#d4a017'},glitch:{torso:'#202028',legs:'#101018',arms:'#00f0ff'}};
  GLM.boss=function(e,T){const id=e.B&&e.B.id;let rig=null;
    try{if(id==='pale'&&GLM.paleRig)rig=skeleton({skull:'#f4f8ff',bone:'#e8eef8',joint:'#d8e0f0',eye:'#00f0ff'});
      }catch(err){console.error('glm boss',id,err)}
    if(!rig&&T)rig=voxRig(T,e.s||1.2,{maxDim:(GLM.mob?80:112),depth:.62});
    if(rig){const s=(e.s||1.2);rig.root.scale.multiplyScalar(Math.min(s*1.5,1.95)/rig.h);rig.kind='boss';rig.tk=id;if(id==='pale')try{GLM.mergeRig(rig)}catch(err){}rig.root.traverse(o=>{if(o.isMesh&&o.material&&o.material.isMeshStandardMaterial){o.material=(m0=>{const c=m0.clone();if(m0.userData.reshader)m0.userData.reshader(c);return c})(o.material);o.userData.m0=o.material.emissive.clone()}})}
    return rig};
  GLM.deathAnim=deathAnim;
  // ---------- gun: detailed low-poly rifle + MR. TOASTY gloves (built facing -Z, for the gun camera) ----------
  GLM.gun=function(){const g=G(),body=G(0,0,0,g);const dk=mat('#202228',{m:.7,r:.34}),mid=mat('#353a44',{m:.7,r:.3}),lt=mat('#6c7482',{m:.85,r:.22}),brass=mat('#d8a630',{m:.9,r:.25});
    const cy=mat('#00e8ff',{glow:2.4}),pur=mat('#b040ff',{glow:2.2});
    // receiver
    M(geo('rbox',.16,.15,.62,.15),dk,0,0,0,body);M(geo('rbox',.17,.05,.66,.3),mid,0,.095,-.02,body);
    for(let i=0;i<8;i++)M(geo('box',.12,.01,.022),lt,0,.124,-.28+i*.075,body); // picatinny
    // handguard with vents + cyan strips
    const hg=M(geo('rbox',.14,.12,.46,.2),mid,0,-.01,-.5,body);for(let i=0;i<5;i++)M(geo('box',.145,.02,.04),dk,0,.02,-.34-i*.08,body);
    for(const s of[-1,1])M(geo('box',.006,.018,.3),cy,s*.072,-.03,-.5,body);
    // barrel + muzzle brake
    const br=M(geo('cyl',.026,.026,.5,10),lt,0,.01,-.86,body);br.rotation.x=Math.PI/2;const mz=M(geo('cyl',.04,.04,.1,8),dk,0,.01,-1.1,body);mz.rotation.x=Math.PI/2;
    for(let i=0;i<3;i++){const sl=M(geo('box',.085,.012,.018),lt,0,.01,-1.07-i*.025,body)}
    // holo sight (glowing screen like the 2D gun)
    const sg=G(0,.19,-.08,body);M(geo('rbox',.16,.04,.2,.15),dk,0,-.045,0,sg);for(const sx of[-1,1])M(geo('rbox',.025,.14,.18,.3),mid,sx*.07,.03,0,sg);M(geo('rbox',.165,.03,.19,.3),mid,0,.1,0,sg);
    for(const sx of[-1,1]){M(geo('box',.004,.1,.006),cy,sx*.083,.03,-.088,sg);M(geo('box',.004,.1,.006),cy,sx*.083,.03,.088,sg)}M(geo('box',.12,.004,.006),cy,0,.083,.098,sg);
    const glass=new T3.Mesh(new T3.PlaneGeometry(.115,.1),new T3.MeshBasicMaterial({color:new T3.Color(.55,.12,1.1),transparent:true,opacity:.42,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide}));glass.position.set(0,.03,.06);sg.add(glass);
    const glass2=glass.clone();glass2.position.z=-.07;sg.add(glass2);M(geo('box',.012,.012,.004),mat('#ff2fd0',{glow:3.2}),0,.03,-.065,sg);
    // receiver side panel: toast-slot vents + cyan power cell
    for(let i=0;i<4;i++)M(geo('box',.004,.022,.06),mat('#ff9a2a',{glow:1.6}),.088,-.01,-.2+i*.075,body);M(geo('rbox',.02,.05,.16,.3),mat('#101216',{r:.3,m:.6}),.085,.04,.14,body);M(geo('box',.004,.03,.12),cy,.097,.04,.14,body);
    const ret=M(geo('box',.02,.004,.006),mat('#ff4fd8',{glow:3}),0,.005,.085,sg);
    // magazine with brass rounds visible
    const mg=G(0,-.14,-.12,body);M(geo('rbox',.1,.24,.14,.2),mid,0,-.06,0,mg);mg.rotation.x=.12;for(let i=0;i<6;i++){const b=M(geo('cyl',.012,.012,.05,6),brass,.052,.03-i*.032,0,mg);b.rotation.z=Math.PI/2}
    // grip + stock
    const gp=M(geo('rbox',.09,.2,.1,.25),dk,0,-.15,.16,body);gp.rotation.x=-.3;M(geo('rbox',.12,.13,.3,.2),mid,0,-.02,.42,body);M(geo('box',.13,.16,.04),dk,0,-.03,.58,body);
    // ejection port / toast slot detail + brass
    M(geo('box',.005,.04,.12),brass,.081,.02,-.05,body);
    // gloves: yellow MR. TOASTY gloves (padded, chunky fingers)
    const gl=mat('#ffd400',{r:.75}),gls=mat('#e0a800',{r:.8}),cuff=mat('#1a1a1a',{r:.8});
    function hand(px,py,pz,ry){const h=G(px,py,pz,g);h.rotation.y=ry||0;M(geo('rbox',.13,.1,.15,.35),gl,0,0,0,h);for(let i=0;i<4;i++){const f=M(geo('cap',.022,.07,4),gl,-.045+i*.03,.02,-.09,h);f.rotation.x=Math.PI/2}
      const th=M(geo('cap',.024,.06,4),gl,.07,.03,-.04,h);th.rotation.z=.8;M(geo('rbox',.14,.11,.08,.3),gls,0,-.005,.09,h);M(geo('cyl',.07,.075,.12,10),cuff,0,0,.17,h).rotation.x=Math.PI/2;return h}
    const rh=hand(.03,-.17,.22,0);rh.rotation.x=-.3;const lh=hand(-.02,-.09,-.52,.15);
    // MR. TOASTY patch on the right cuff (canvas texture)
    try{const c=document.createElement('canvas');c.width=128;c.height=32;const x=c.getContext('2d');x.fillStyle='#1a1a1a';x.fillRect(0,0,128,32);x.fillStyle='#ffd400';x.font='bold 18px monospace';x.textAlign='center';x.fillText('MR. TOASTY',64,23);
      const tx=new T3.CanvasTexture(c);tx.colorSpace=T3.SRGBColorSpace;const pl=new T3.Mesh(new T3.CylinderGeometry(.077,.077,.06,16,1,true,-.9,1.8),new T3.MeshStandardMaterial({map:tx,roughness:.8,transparent:false}));pl.rotation.x=Math.PI/2;pl.rotation.y=Math.PI;pl.position.set(0,0,.17);rh.add(pl)}catch(e){}
    // muzzle flash (additive star) + light
    const fm=new T3.MeshBasicMaterial({color:new T3.Color(3,2,.8),transparent:true,opacity:0,blending:T3.AdditiveBlending,depthWrite:false,side:T3.DoubleSide});
    const flash=G(0,.01,-1.2,body);for(let i=0;i<3;i++){const p=new T3.Mesh(new T3.PlaneGeometry(.35,.35),fm);p.rotation.z=i*1.05;flash.add(p)}const cone=new T3.Mesh(new T3.ConeGeometry(.09,.35,8,1,true),fm);cone.rotation.x=-Math.PI/2;cone.position.z=-.15;flash.add(cone);
    return{root:g,body,flash,fm,sightRet:ret,glowA:cy,glowB:pur}};
  // ---------- props & pickups ----------
  function texFromArt(T,crop){const tw=T.tw||T.ts||Math.round(Math.sqrt(T.length)),th=T.th||T.ts||tw;const c=document.createElement('canvas');c.width=tw;c.height=th;const x=c.getContext('2d');const im=x.createImageData(tw,th);new Uint32Array(im.data.buffer).set(T.subarray?T.subarray(0,tw*th):T);x.putImageData(im,0,0);
    const t=new T3.CanvasTexture(c);t.colorSpace=T3.SRGBColorSpace;t.magFilter=T3.NearestFilter;t.minFilter=T3.LinearMipmapLinearFilter;return t}
  GLM.texFromArt=texFromArt;
  GLM.prop=function(q,T){const k=q.k||(q.D&&q.D.spr)||'',D=q.D||{},s=D.s||.6;let r=null;
    try{
      if(/^crate$/.test(k)&&T){r=G();const t=texFromArt(T);const m=new T3.MeshStandardMaterial({map:t,roughness:.85});M(new T3.BoxGeometry(s*.9,s*.9,s*.9),m,0,s*.45,0,r)}
      else if(/^barrel$/.test(k)){r=G();const m=mat('#7a3a1a',{r:.6,m:.3});M(geo('cyl',s*.32,s*.32,s*.85,14),m,0,s*.425,0,r);for(const y of[.15,.5,.85])M(geo('cyl',s*.335,s*.335,s*.05,14),mat('#2a2a2a',{m:.8,r:.35}),0,s*y,0,r);
        M(geo('cyl',s*.3,s*.3,.01,14),mat('#ffd400',{glow:1.4}),0,s*.86,0,r)}
      else if(/chest/.test(k)){r=G();const gold=k==='gchest'||D.chest==2;const wd=mat(gold?'#d4a017':'#7a4410',{r:gold?.3:.8,m:gold?.8:0}),tr=mat(gold?'#fff0a0':'#e3b303',{m:.8,r:.3});
        M(geo('rbox',s*.9,s*.5,s*.6,.1),wd,0,s*.25,0,r);const lid=G(0,s*.5,-s*.3,r);M(geo('rbox',s*.9,s*.22,s*.6,.3),wd,0,s*.1,s*.3,lid);M(geo('box',s*.92,s*.04,s*.62),tr,0,s*.02,s*.3,lid);M(geo('box',s*.1,s*.14,s*.04),tr,0,s*.42,s*.31,r);
        if(q.opened)lid.rotation.x=-1.2;r.userData.lid=lid}
      else if(/^arcade\d/.test(k)&&T){r=G();const t=texFromArt(T);const body=mat('#15121e',{r:.5,m:.2});const H=1.25,Wd=.62,Dp=.55;
        M(geo('box',Wd,H*.55,Dp),body,0,H*.275,0,r);const top=M(geo('box',Wd,H*.45,Dp*.6),body,0,H*.775,-Dp*.2,r);
        const scr=new T3.Mesh(new T3.PlaneGeometry(Wd*.8,H*.34),new T3.MeshBasicMaterial({map:t,color:new T3.Color(1.5,1.5,1.5)}));scr.position.set(0,H*.74,Dp*.1+.002);scr.rotation.x=-.15;r.add(scr);
        M(geo('box',Wd*.96,.12,.32),mat('#2a2438',{r:.5}),0,H*.56,Dp*.4,r).rotation.x=-.3;for(const x of[-.12,0,.12])M(geo('sph',.03,1),mat(x?'#ff00c8':'#ffd400',{glow:2}),x,H*.6,Dp*.42,r);
        for(const s2 of[-1,1])M(geo('box',.015,H,.015),mat('#00f0ff',{glow:2.2}),s2*Wd/2,H*.5,Dp/2,r);M(geo('box',Wd,.1,.05),mat('#ff00c8',{glow:2}),0,H*.98,Dp*.1,r)}
      else if(/^(crt|monitor|deskmon)$/.test(k)){r=G();const cs=k==='crt'?s:.45;M(geo('rbox',cs*.9,cs*.7,cs*.7,.12),mat('#2a2830',{r:.5}),0,cs*.35,0,r);M(geo('box',cs*.7,cs*.5,.01),mat('#30f0ff',{glow:1.6}),0,cs*.37,cs*.355,r);r.userData.screen=1}
      else if(/^brazier$/.test(k)){r=G();M(geo('cyl',s*.3,s*.18,s*.25,10),mat('#3a3a40',{m:.8,r:.35}),0,s*.55,0,r);M(geo('cyl',.03,.05,s*.45,6),mat('#2a2a2a',{m:.8,r:.4}),0,s*.22,0,r);
        const fl=G(0,s*.7,0,r);for(let i=0;i<4;i++){const f=M(geo('cone',s*.12,s*.4,5),mat(i%2?'#ffb000':'#ff5a00',{glow:2.6}),(GRNDA()-.5)*.08,s*.15,(GRNDA()-.5)*.08,fl);f.castShadow=false}r.userData.flame=fl}
    }catch(err){console.error('glm prop',k,err);r=null}
    if(!r&&T){const vr=voxRig(T,s,{maxDim:40,depth:.45});if(vr){r=vr.root;r.userData.vox=1}}
    return r};
  GLM.pickup=function(p,T){const t=p.t;let r=null;
    try{if(t==='skz'||t==='bone'){r=G();const v=p.v>=25?25:p.v>=5?5:1,c=v===25?'#ff4fd8':v===5?'#00f0ff':'#ffd400';const s=v===25?.3:v===5?.25:.2;const cn=M(geo('cyl',s*.5,s*.5,s*.12,18),mat(c,{m:.9,r:.22,e:c,ei:.35}),0,0,0,r);cn.rotation.x=Math.PI/2;
        const sk=G(0,0,s*.065,r);skull(sk,{bone:'#fff',eye:'#000'});sk.scale.set(s*.5,s*.5,s*.08);const sk2=G(0,0,-s*.065,r);skull(sk2,{bone:'#fff',eye:'#000'});sk2.scale.set(s*.5,s*.5,s*.08);sk2.rotation.y=Math.PI}
      else if(t==='health'){r=G();M(geo('rbox',.26,.18,.18,.15),mat('#f4f4f4',{r:.4}),0,0,0,r);M(geo('box',.16,.05,.185),mat('#00f0ff',{glow:2}),0,0,0,r);M(geo('box',.05,.14,.185),mat('#00f0ff',{glow:2}),0,0,0,r)}
      else if(t==='ammo'||t==='shells'||t==='cells'||t==='rockets'){r=G();const c=t==='cells'?'#00f0ff':t==='shells'?'#ff5a00':t==='rockets'?'#ff00c8':'#ffd400';M(geo('rbox',.28,.16,.18,.12),mat('#3a4030',{r:.6,m:.2}),0,0,0,r);M(geo('box',.285,.04,.185),mat(c,{glow:1.8}),0,.02,0,r);
        for(let i=0;i<3;i++){const b=M(geo('cyl',.02,.02,.08,6),mat('#d8a630',{m:.9,r:.25}),-.06+i*.06,.12,0,r)}}
    }catch(err){console.error('glm pickup',t,err);r=null}
    if(!r&&T){const K=(typeof PICKUPS!=='undefined'&&PICKUPS[t])||{};const vr=voxRig(T,K.s||.4,{maxDim:32,depth:.5});if(vr){r=vr.root;r.userData.vox=1;r.userData.vh=vr.h}}
    return r};
})();
