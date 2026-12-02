
// ================= v0.5: NPC ARCADE-GOERS =================
// Rigged toast folk + skull-hoodie visitors. Each NPC is ONE SkinnedMesh (rigid-skinned parts, 14 bones) => 1 draw call.
// Grid A* navigation over COLL (uses doorways), reserved standing spots in front of every cabinet, local avoidance,
// procedural walk cycle / breathing / blinking / head looks / play gestures / cheer + slump reactions.
const NPC_HI=Q.high;const NPCST={arrivePlay:0,win:0,lose:0,stuckGiveUp:0,repath:0,yield:0,noPath:0};const NPC_N=Q.high?14:9;
const npcMat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,metalness:0});
npcMat.onBeforeCompile=sh=>{sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aRE;varying vec2 vRE;').replace('#include <begin_vertex>','#include <begin_vertex>\nvRE=aRE;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vRE;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor*=vRE.x;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vRE.y;')};
npcMat.customProgramCacheKey=()=>'npcRE5';
const BI={root:0,hips:1,spine:2,head:3,eyes:4,smile:5,frown:6,grin:7,armL:8,foreL:9,armR:10,foreR:11,legL:12,legR:13};
const _m4=new THREE.Matrix4(),_nq=new THREE.Quaternion(),_ne=new THREE.Euler(),_ns=new THREE.Vector3(),_nt=new THREE.Vector3(),_nC=new THREE.Color(),_up=new THREE.Vector3(0,1,0);
const SEG=NPC_HI?1:.6;const nsg=n=>Math.max(4,Math.round(n*SEG));
// add one rigid part to builder B
function npart(B,geo,col,bone,x,y,z,{rx=0,ry=0,rz=0,sx=1,sy=1,sz=1,q=null,r=.6,e=0,colFn=null}={}){
 let g=geo.index?geo.toNonIndexed():geo;for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);g.clearGroups();
 g.applyMatrix4(_m4.compose(_nt.set(x,y,z),q||_nq.setFromEuler(_ne.set(rx,ry,rz)),_ns.set(sx,sy,sz)));
 const n=g.attributes.position.count,c=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),re=new Float32Array(n*2);const bi=BI[bone];
 if(!colFn)_nC.set(col);
 for(let i=0;i<n;i++){if(colFn)colFn(_nC,g,i);c[i*3]=_nC.r;c[i*3+1]=_nC.g;c[i*3+2]=_nC.b;si[i*4]=bi;sw[i*4]=1;re[i*2]=r;re[i*2+1]=e}
 g.setAttribute('color',new THREE.BufferAttribute(c,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.BufferAttribute(sw,4));g.setAttribute('aRE',new THREE.BufferAttribute(re,2));B.push(g)}
// capsule between two points
function nlimb(B,bone,a,b,rad,col,o={}){const A=new THREE.Vector3(...a),Bv=new THREE.Vector3(...b);const d=Bv.clone().sub(A);const L=d.length();const q=new THREE.Quaternion().setFromUnitVectors(_up,d.normalize());const m=A.clone().add(Bv).multiplyScalar(.5);
 npart(B,new THREE.CapsuleGeometry(rad,L,nsg(4),nsg(10)),col,bone,m.x,m.y,m.z,Object.assign({q},o))}
const sph=(r,w=12,h=9,...a)=>new THREE.SphereGeometry(r,nsg(w),nsg(h),...a);
function npcBones(defs){const bones=[],by={};for(const [nm,par,x,y,z] of defs){const b=new THREE.Bone();b.name=nm;const P=par?by[par]:null;const pw=P?P.userData.w:new THREE.Vector3();b.position.set(x-pw.x,y-pw.y,z-pw.z);b.userData.w=new THREE.Vector3(x,y,z);b.userData.bp=b.position.clone();if(P)P.add(b);by[nm]=b;bones.push(b)}return{bones,by}}
const SHOES=[0xffd400,0xff2bd6,0x00f0ff,0xf2ecd6,0x3cff9a,0xff5a00,0x7a5cff];
function sneaker(B,bone,x,col,z0=.035,w=.11){npart(B,new RoundedBoxGeometry(w,.085,.21,2,.035),col,bone,x,.062,z0,{r:.45});npart(B,new RoundedBoxGeometry(w+.008,.026,.215,1,.01),0xf4f1ea,bone,x,.014,z0,{r:.7});npart(B,new RoundedBoxGeometry(w*.7,.02,.05,1,.008),0xf4f1ea,bone,x,.1,z0+.06,{r:.6,rx:-.35})}
// ---------- toast folk
function toastShape(){const s=new THREE.Shape();s.moveTo(-.22,0);s.lineTo(.22,0);s.quadraticCurveTo(.27,0,.27,.05);s.lineTo(.27,.46);s.bezierCurveTo(.37,.5,.37,.73,.15,.72);s.quadraticCurveTo(0,.755,-.15,.72);s.bezierCurveTo(-.37,.73,-.37,.5,-.27,.46);s.lineTo(-.27,.05);s.quadraticCurveTo(-.27,0,-.22,0);return s}
const TOAST_SHAPE=toastShape();
function npcToast(){const B=[];const shade=rand(-.08,.08);const inner=new THREE.Color(0xf6cf86).offsetHSL(0,0,shade*.5),edge=new THREE.Color(pick([0xdc9d48,0xd28f3a,0xe6ad5a])).offsetHSL(0,0,shade),crust=new THREE.Color(pick([0x8f5420,0x7d4618,0xa0622a])).offsetHSL(0,0,shade*.6);
 const limb=pick([0x2a1c18,0x3a2418,0x1e1a22]),shoe=pick(SHOES),glove=0xf6f2ea;
 const sl=new THREE.ExtrudeGeometry(TOAST_SHAPE,{depth:.07,bevelEnabled:true,bevelThickness:.028,bevelSize:.026,bevelSegments:NPC_HI?3:2,curveSegments:NPC_HI?10:5});sl.translate(0,0,-.035);
 const _p=new THREE.Vector3(),_n=new THREE.Vector3();
 npart(B,sl,0,'head',0,.66,0,{r:.78,colFn:(C,g,i)=>{_n.fromBufferAttribute(g.attributes.normal,i);_p.fromBufferAttribute(g.attributes.position,i);if(Math.abs(_n.z)>.82&&Math.abs(_p.z)>.05){const d=Math.min(1,Math.hypot(_p.x/.3,(_p.y-1.03)/.38));C.copy(inner).lerp(edge,d*d);}else{C.copy(crust).offsetHSL(0,0,(_p.y-1.0)*-.06)}}});
 // face
 [-1,1].forEach(s=>{npart(B,sph(.05,14,10),0xfbfaf6,'eyes',s*.085,1.1,.064,{sx:1,sy:1.2,sz:.38,r:.3});npart(B,sph(.03,10,8),0x24160e,'eyes',s*.08,1.094,.078,{sy:1.15,sz:.5,r:.15});npart(B,sph(.011,6,5),0xffffff,'eyes',s*.08+.012,1.114,.09,{r:.2,e:.9});
  npart(B,new THREE.CapsuleGeometry(.009,.05,2,nsg(6)),0x5a3010,'head',s*.088,1.19,.068,{rz:Math.PI/2+s*.12,r:.7});
  npart(B,sph(.03,10,6),0xff9a8c,'head',s*.165,1.0,.06,{sx:1.3,sy:.75,sz:.3,r:.8})});
 npart(B,new THREE.TorusGeometry(.04,.0105,nsg(6),nsg(14),Math.PI),0x4a2008,'smile',0,.99,.066,{rz:Math.PI,r:.5});
 npart(B,new THREE.TorusGeometry(.035,.0105,nsg(6),nsg(14),Math.PI),0x4a2008,'frown',0,.955,.066,{r:.5});
 npart(B,sph(.052,14,8,0,TAU,Math.PI/2,Math.PI/2),0x3a1206,'grin',0,.99,.062,{sx:1,sy:1,sz:.32,r:.4});npart(B,sph(.026,10,6),0xff8fa8,'grin',0,.958,.072,{sx:1.1,sy:.55,sz:.35,r:.5});
 // arms (rubber hose + cartoon gloves), legs, sneakers
 [-1,1].forEach(s=>{const a=s<0?'armL':'armR',f=s<0?'foreL':'foreR',l=s<0?'legL':'legR';
  nlimb(B,a,[s*.29,.96,0],[s*.31,.765,0],.024,limb,{r:.5});nlimb(B,f,[s*.31,.765,0],[s*.322,.6,0],.022,limb,{r:.5});
  npart(B,sph(.05,12,9),glove,f,s*.326,.56,0,{sy:.95,sz:.85,r:.55});npart(B,sph(.022,8,6),glove,f,s*.3,.585,.035,{r:.55});npart(B,new THREE.TorusGeometry(.036,.014,nsg(5),nsg(12)),glove,f,s*.323,.607,0,{rx:Math.PI/2,r:.55});
  nlimb(B,l,[s*.1,.66,0],[s*.1,.11,0],.028,limb,{r:.5});sneaker(B,l,s*.1,shoe)});
 // accessory
 const acc=Math.random();
 if(acc<.22){npart(B,new RoundedBoxGeometry(.15,.036,.1,2,.012),0xffe27a,'head',.03,1.42,0,{rz:.14,r:.25})}
 else if(acc<.4){const c=pick([0xff2bd6,0x00c8e0,0x3cff9a,0x7a5cff,0xffd400]);npart(B,sph(.115,14,8,0,TAU,0,Math.PI/2),c,'head',-.13,1.38,0,{sy:.7,rz:.12,r:.6});npart(B,new RoundedBoxGeometry(.13,.014,.09,1,.006),c,'head',-.12,1.385,.085,{rz:.1,r:.6})}
 else if(acc<.55){const c=pick([0xff2bd6,0x00f0ff,0xffd400]);npart(B,new THREE.TorusGeometry(.305,.014,nsg(6),nsg(22),Math.PI),0x1a1a22,'head',0,1.1,0,{r:.4});[-1,1].forEach(s=>npart(B,new THREE.CylinderGeometry(.055,.055,.05,nsg(14)),c,'head',s*.31,1.1,0,{rz:Math.PI/2,r:.35,e:.25}))}
 else if(acc<.68){const c=pick([0xff2bd6,0x00f0ff,0xffd400,0x3cff9a]);[-1,1].forEach(s=>npart(B,new THREE.ConeGeometry(.04,.07,nsg(8)),c,'head',s*.035,.72,.07,{rz:s*Math.PI/2,r:.5}));npart(B,sph(.016,8,6),c,'head',0,.72,.075,{r:.5})}
 const {bones,by}=npcBones([['root',null,0,0,0],['hips','root',0,.64,0],['spine','hips',0,.66,0],['head','spine',0,1.0,0],['eyes','head',0,1.1,.07],['smile','head',0,.99,.07],['frown','head',0,.955,.07],['grin','head',0,.99,.07],
  ['armL','head',-.29,.96,0],['foreL','armL',-.31,.765,0],['armR','head',.29,.96,0],['foreR','armR',.31,.765,0],['legL','hips',-.1,.64,0],['legR','hips',.1,.64,0]]);
 return {geo:mergeGeometries(B),bones,by,h:1.42,crownY:1.48,emoteY:1.72,stride:.62,armRest:.1}}
// ---------- skull-hoodie visitors (generic cute skull, not any specific token)
function npcSkull(){const B=[];const hood=new THREE.Color(pick([0x3a2a5a,0x0e4a5c,0x5a1a3e,0x26262e,0x5a4a14,0x14553a,0x6a2a1a]));const hoodD=hood.clone().multiplyScalar(.7);const acc=pick([0xffd400,0xff2bd6,0x00f0ff,0x3cff9a]);const bone=0xf3efe4,dark=0x17131c,pants=pick([0x23283a,0x2a2a2e,0x3a3328]);
 const prof=[[0,.76],[.19,.76],[.215,.82],[.226,1.0],[.216,1.16],[.18,1.28],[.11,1.35],[0,1.37]].map(([r,y])=>new THREE.Vector2(r,y));
 npart(B,new THREE.LatheGeometry(prof,nsg(18)),hood,'spine',0,0,0,{sz:.78,r:.85});
 npart(B,new THREE.CylinderGeometry(.196,.2,.05,nsg(18)),hoodD,'spine',0,.785,0,{sz:.8,r:.9});
 npart(B,new RoundedBoxGeometry(.24,.11,.03,2,.012),hoodD,'spine',0,.93,.165,{rx:-.05,r:.9});
 [-1,1].forEach(s=>npart(B,new THREE.CapsuleGeometry(.006,.1,2,nsg(5)),0xf4f1ea,'spine',s*.04,1.19,.168,{r:.6}));
 npart(B,new THREE.CylinderGeometry(.038,.038,.01,nsg(14)),acc,'spine',.095,1.13,.17,{rx:Math.PI/2-.2,r:.4,e:.9});
 // hood: open-front shell around the back of the head, with a dark lining
 npart(B,sph(.2,18,12,Math.PI-.55,Math.PI+1.1,0,Math.PI*.8),hood,'spine',0,1.47,-.03,{rx:-.15,r:.85});
 npart(B,sph(.188,16,10,Math.PI-.55,Math.PI+1.1,0,Math.PI*.8),hoodD.clone().multiplyScalar(.45),'spine',0,1.47,-.03,{rx:-.15,sx:-1,r:.95});
 npart(B,new THREE.TorusGeometry(.17,.03,nsg(6),nsg(20)),hoodD,'spine',0,1.47,.08,{rx:-.15,sy:1.12,r:.9});
 // head
 npart(B,sph(.15,18,14),bone,'head',0,1.525,.01,{sz:.95,r:.42});
 npart(B,new RoundedBoxGeometry(.15,.09,.11,2,.035),bone,'head',0,1.43,.05,{r:.45});
 [-1,1].forEach(s=>{npart(B,sph(.048,12,9),dark,'head',s*.058,1.52,.128,{sy:1.1,sz:.45,r:.9});npart(B,sph(.018,8,6),acc,'eyes',s*.058,1.518,.146,{r:.3,e:1.8});npart(B,sph(.007,5,4),0xffffff,'eyes',s*.058+.008,1.528,.153,{r:.3,e:1.5})});
 npart(B,sph(.018,8,6),dark,'head',0,1.466,.148,{sx:1.2,sy:.8,sz:.5,r:.9});
 [-1,0,1].forEach(i=>npart(B,new THREE.BoxGeometry(.005,.026,.01),0xb8b0a0,'head',i*.024,1.415,.104,{r:.8}));
 npart(B,new THREE.TorusGeometry(.04,.007,nsg(5),nsg(12),Math.PI),dark,'smile',0,1.43,.104,{rz:Math.PI,r:.6});
 npart(B,new THREE.TorusGeometry(.035,.007,nsg(5),nsg(12),Math.PI),dark,'frown',0,1.405,.104,{r:.6});
 npart(B,sph(.04,12,8,0,TAU,Math.PI/2,Math.PI/2),dark,'grin',0,1.43,.1,{sy:.9,sz:.3,r:.6});
 const hat=Math.random();if(hat<.3){npart(B,sph(.158,16,8,0,TAU,0,Math.PI/2),acc,'head',0,1.55,.0,{sy:.8,r:.95});npart(B,new THREE.CylinderGeometry(.16,.16,.04,nsg(16)),hoodD,'head',0,1.555,0,{r:.95});npart(B,sph(.035,8,6),0xf4f1ea,'head',0,1.68,0,{r:.95})}
 else if(hat<.45){[-1,1].forEach(s=>npart(B,new THREE.CylinderGeometry(.05,.05,.045,nsg(14)),acc,'head',s*.155,1.52,0,{rz:Math.PI/2,r:.35,e:.25}));npart(B,new THREE.TorusGeometry(.16,.012,nsg(5),nsg(18),Math.PI),0x1a1a22,'head',0,1.52,0,{r:.4})}
 [-1,1].forEach(s=>{const a=s<0?'armL':'armR',f=s<0?'foreL':'foreR',l=s<0?'legL':'legR';
  nlimb(B,a,[s*.215,1.24,0],[s*.245,1.0,0],.048,hood,{r:.85});nlimb(B,f,[s*.245,1.0,0],[s*.258,.81,0],.044,hood,{r:.85});
  npart(B,new THREE.CylinderGeometry(.046,.046,.035,nsg(12)),hoodD,f,s*.258,.8,0,{r:.9});npart(B,sph(.042,10,8),bone,f,s*.26,.755,0,{sy:1.05,r:.45});
  nlimb(B,l,[s*.09,.8,0],[s*.09,.12,0],.05,pants,{r:.8});sneaker(B,l,s*.09,pick([acc,0xf4f1ea,0x1a1a1a]),.04,.12)});
 const {bones,by}=npcBones([['root',null,0,0,0],['hips','root',0,.8,0],['spine','hips',0,.82,0],['head','spine',0,1.36,0],['eyes','head',0,1.52,.13],['smile','head',0,1.43,.105],['frown','head',0,1.405,.105],['grin','head',0,1.43,.105],
  ['armL','spine',-.215,1.24,0],['foreL','armL',-.245,1.0,0],['armR','spine',.215,1.24,0],['foreR','armR',.245,1.0,0],['legL','hips',-.09,.8,0],['legR','hips',.09,.8,0]]);
 return {geo:mergeGeometries(B),bones,by,h:1.68,crownY:1.7,emoteY:1.95,stride:.72,armRest:.12}}

const EMOTE_TEX={};['!','★','♪','$','?','♥','💤','…','✋'].forEach(e=>{EMOTE_TEX[e]=ctex(64,64,(x)=>{x.fillStyle='#fff';x.beginPath();x.roundRect(4,4,56,46,12);x.fill();x.beginPath();x.moveTo(24,48);x.lineTo(32,60);x.lineTo(38,48);x.fill();x.fillStyle=e==='♥'?'#ff2bd6':e==='$'?'#2a9a2a':e==='★'?'#e0a000':'#111';x.font='bold 34px Arial';x.textAlign='center';x.textBaseline='middle';x.fillText(e,32,e==='…'?22:28)})});
function npcEmote(n,e){n.emote.material.map=EMOTE_TEX[e]||EMOTE_TEX['!'];n.emote.material.needsUpdate=true;n.emoteT=1.8}
function lerpAngle(a,b,t){let d=((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI;return a+d*Math.min(1,t)}

// ---------- navigation grid (COLL boxes inflated by body radius) + A*
const NAV={cs:.2,R:.34,x0:0,z0:0,nx:0,nz:0,blk:null,cost:null};
function navBuild(){let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(const b of COLL){x0=Math.min(x0,b.x0);x1=Math.max(x1,b.x1);z0=Math.min(z0,b.z0);z1=Math.max(z1,b.z1)}
 const cs=NAV.cs;NAV.x0=x0-.5;NAV.z0=z0-.5;NAV.nx=Math.ceil((x1-x0+1)/cs);NAV.nz=Math.ceil((z1-z0+1)/cs);const N=NAV.nx*NAV.nz;NAV.blk=new Uint8Array(N);NAV.cost=new Float32Array(N).fill(1);
 const R=NAV.R,SOFT=.75;
 for(const b of COLL){const i0=Math.max(0,Math.floor((b.x0-SOFT-NAV.x0)/cs)),i1=Math.min(NAV.nx-1,Math.ceil((b.x1+SOFT-NAV.x0)/cs)),j0=Math.max(0,Math.floor((b.z0-SOFT-NAV.z0)/cs)),j1=Math.min(NAV.nz-1,Math.ceil((b.z1+SOFT-NAV.z0)/cs));
  for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const cx=NAV.x0+(i+.5)*cs,cz=NAV.z0+(j+.5)*cs;const dx=Math.max(b.x0-cx,0,cx-b.x1),dz=Math.max(b.z0-cz,0,cz-b.z1);const d=Math.hypot(dx,dz);const k=j*NAV.nx+i;
   if(d<R)NAV.blk[k]=1;else if(d<SOFT)NAV.cost[k]=Math.max(NAV.cost[k],1+(1-(d-R)/(SOFT-R))*2.5)}}}
const navCell=(x,z)=>{const i=Math.floor((x-NAV.x0)/NAV.cs),j=Math.floor((z-NAV.z0)/NAV.cs);return(i<0||j<0||i>=NAV.nx||j>=NAV.nz)?-1:j*NAV.nx+i};
const navFree=(x,z)=>{const k=navCell(x,z);return k>=0&&!NAV.blk[k]};
const cellX=k=>NAV.x0+(k%NAV.nx+.5)*NAV.cs,cellZ=k=>NAV.z0+(Math.floor(k/NAV.nx)+.5)*NAV.cs;
function navNearest(x,z,maxR=10){const k=navCell(x,z);if(k>=0&&!NAV.blk[k])return k;const i0=k%NAV.nx,j0=Math.floor(k/NAV.nx);let best=-1,bd=1e9;
 for(let r=1;r<=maxR&&best<0;r++)for(let j=j0-r;j<=j0+r;j++)for(let i=i0-r;i<=i0+r;i++){if(Math.max(Math.abs(i-i0),Math.abs(j-j0))!==r||i<0||j<0||i>=NAV.nx||j>=NAV.nz)continue;const kk=j*NAV.nx+i;if(NAV.blk[kk])continue;const d=Math.hypot(cellX(kk)-x,cellZ(kk)-z);if(d<bd){bd=d;best=kk}}return best}
function navLOS(ax,az,bx,bz){const d=Math.hypot(bx-ax,bz-az);const n=Math.ceil(d/(NAV.cs*.4));for(let s=1;s<n;s++){const t=s/n;if(!navFree(ax+(bx-ax)*t,az+(bz-az)*t))return false}return true}
let _G=null,_F=null,_P=null,_S=null,_stamp=0,_H=null;
function navPath(from,to){const N=NAV.nx*NAV.nz;if(!_G){_G=new Float32Array(N);_P=new Int32Array(N);_S=new Int32Array(N);_F=new Uint8Array(N);_H=[]}
 const s=navNearest(from.x,from.z),g=navNearest(to.x,to.z);if(s<0||g<0)return null;_stamp++;const nx=NAV.nx,gx=g%nx,gz=Math.floor(g/nx);
 const h=k=>{const dx=Math.abs(k%nx-gx),dz=Math.abs(Math.floor(k/nx)-gz);return (dx+dz+(1.4142-2)*Math.min(dx,dz))};
 const heap=_H;heap.length=0;const push=(k,f)=>{heap.push([f,k]);let i=heap.length-1;while(i>0){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p}};
 const pop=()=>{const top=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;for(;;){const l=i*2+1,r=l+1;let m=i;if(l<heap.length&&heap[l][0]<heap[m][0])m=l;if(r<heap.length&&heap[r][0]<heap[m][0])m=r;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m}}return top};
 _S[s]=_stamp;_G[s]=0;_P[s]=-1;_F[s]=0;push(s,h(s));let found=false,it=0;
 const D=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.4142],[1,-1,1.4142],[-1,1,1.4142],[-1,-1,1.4142]];
 while(heap.length&&it++<60000){const [,k]=pop();if(_F[k]===1&&_S[k]===_stamp)continue;_F[k]=1;if(k===g){found=true;break}const i=k%nx,j=Math.floor(k/nx);
  for(const [di,dj,c] of D){const ii=i+di,jj=j+dj;if(ii<0||jj<0||ii>=nx||jj>=NAV.nz)continue;const kk=jj*nx+ii;if(NAV.blk[kk])continue;if(di&&dj&&(NAV.blk[j*nx+ii]||NAV.blk[jj*nx+i]))continue;
   const ng=_G[k]+c*NAV.cost[kk];if(_S[kk]!==_stamp){_S[kk]=_stamp;_F[kk]=0;_G[kk]=1e9}if(_F[kk]===1)continue;if(ng<_G[kk]){_G[kk]=ng;_P[kk]=k;push(kk,ng+h(kk))}}}
 if(!found)return null;const cells=[];for(let k=g;k>=0;k=_P[k])cells.push(k);cells.reverse();
 // string-pull: keep the furthest visible cell each time
 const pts=cells.map(k=>new THREE.Vector3(cellX(k),0,cellZ(k)));const out=[];let a=new THREE.Vector3(from.x,0,from.z);let i=0;
 while(i<pts.length-1){let j=i+1;while(j+1<pts.length&&navLOS(a.x,a.z,pts[j+1].x,pts[j+1].z)&&NAV.cost[cells[j+1]]<2.4)j++;out.push(pts[j]);a=pts[j];i=j}
 if(!out.length)out.push(pts[pts.length-1]);return out}
navBuild();

// ---------- standing spots: in front of every machine (clear of its cabinet + any COLL), reserved per NPC
const _bx=new THREE.Box3(),_inv=new THREE.Matrix4();
function circleClear(x,z,r){for(const b of COLL){const dx=Math.max(b.x0-x,0,x-b.x1),dz=Math.max(b.z0-z,0,z-b.z1);if(dx*dx+dz*dz<r*r)return false}return true}
function machineFront(m){// local +z front extent of low geometry (things an NPC body could hit)
 if(!m.g)return null;m.g.updateMatrixWorld(true);_inv.copy(m.g.matrixWorld).invert();let zf=-1e9;
 m.g.traverse(o=>{if(!o.isMesh||!o.geometry||o.userData.noAO||o.material&&o.material.transparent&&o.material.depthWrite===false)return;if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();_bx.copy(o.geometry.boundingBox).applyMatrix4(_m4.multiplyMatrices(_inv,o.matrixWorld));
  if(_bx.min.y<1.55&&_bx.max.y>.05&&_bx.max.z-_bx.min.z<3)zf=Math.max(zf,_bx.max.z)});return zf>-1e8?zf:null}
const NPC_SPOTS=[];
for(const m of Object.values(MACHINES)){if(!m.target||m.noNPC)continue;const dir=m.target.p.clone().sub(m.worldPos).setY(0);if(dir.lengthSq()<1e-4)continue;dir.normalize();
 const zf=machineFront(m);let d0=.3;if(zf!=null)d0=zf+.24;let p=null;
 const base=m.g?m.L(0,0,0):m.worldPos.clone().setY(0);
 for(let d=d0;d<d0+1.6;d+=.04){const q=base.clone().addScaledVector(dir,d).setY(0);if(circleClear(q.x,q.z,.26)){p=q;break}}
 if(!p)continue;const face=p.clone().addScaledVector(dir,-1);const path=navPath(new THREE.Vector3(0,0,0),p);if(!path)continue;
 m.npcSpot={p,dir,face};NPC_SPOTS.push({id:m.id,m,p,dir,face,kind:'play'})}
// lobby spots (look at things / chat in pairs), snapped to free cells
const LOBBY_LOOK=[[-12.4,1.5,-1,0],[-12.4,-1.5,-1,0],[12.4,-2.2,1,0],[12.6,4.2,1,0],[12.6,-5.2,1,0],[-13.6,4.5,-1,0],[-5,-5.6,0,-1],[5,5.6,0,1],[4.4,-2.1,1,-.35]];
const LOBBY_CHAT=[[-3,2.5],[3,-2.5],[7,2],[-7,-1.5],[0,-4.5],[2.6,3.2],[-7.6,3.4]];
function freeSpot(x,z){const k=navNearest(x,z,6);return k<0?null:new THREE.Vector3(cellX(k),0,cellZ(k))}
LOBBY_LOOK.forEach(([x,z,fx,fz],i)=>{const p=freeSpot(x,z);if(p)NPC_SPOTS.push({id:'look'+i,p,face:p.clone().add(new THREE.Vector3(fx*2,0,fz*2)),kind:'look'})});
LOBBY_CHAT.forEach(([x,z],i)=>{[-1,1].forEach(s=>{const p=freeSpot(x+s*.42,z);if(p)NPC_SPOTS.push({id:'chat'+i+(s>0?'b':'a'),pair:'chat'+i+(s>0?'a':'b'),p,face:new THREE.Vector3(x-s*2,0,z),kind:'chat'})})});
// wing browse spots: free cells in each wing, facing the nearest machine
WINGS.forEach(w=>{[[-1.4,-3],[1.4,-5],[0,-7],[-1.2,-9.5],[1.2,-11]].forEach(([lx,lz],i)=>{const q=L2W(w,lx,0,lz);const p=freeSpot(q.x,q.z);if(!p||zoneAt(p)!==w.id)return;if(NPC_SPOTS.some(s=>s.p.distanceTo(p)<.8))return;
 let best=null,bd=1e9;for(const m of Object.values(MACHINES))if(m.wing===w.id){const d=m.worldPos.distanceTo(p);if(d<bd){bd=d;best=m}}NPC_SPOTS.push({id:w.id+'browse'+i,p,face:best?best.worldPos.clone().setY(0):L2W(w,0,0,-12),kind:'look'})})});

// ---------- NPC objects
const ALIVE_NPC_TMP=new THREE.Vector3();
function makeNPC(i){const skull=i%3===2;const R=skull?npcSkull():npcToast();
 const mesh=new THREE.SkinnedMesh(R.geo,npcMat);mesh.add(R.bones[0]);mesh.updateMatrixWorld(true);mesh.bind(new THREE.Skeleton(R.bones));mesh.castShadow=true;mesh.receiveShadow=false;
 mesh.boundingSphere=new THREE.Sphere(new THREE.Vector3(0,.9,0),1.25);scene.add(mesh);
 const sh=new THREE.Mesh(new THREE.PlaneGeometry(.75,.6),blobMat);sh.rotation.x=-Math.PI/2;sh.position.y=.006;sh.userData.noAO=true;mesh.add(sh);
 const emote=new THREE.Sprite(new THREE.SpriteMaterial({map:EMOTE_TEX['!'],depthWrite:false,transparent:true}));emote.scale.set(.3,.3,1);emote.position.y=R.emoteY;emote.visible=false;mesh.add(emote);
 const crown=new THREE.Group();const cb=new THREE.Mesh(new THREE.CylinderGeometry(.1,.11,.06,10,1,true),M.gold);crown.add(cb);for(let k=0;k<5;k++){const c=new THREE.Mesh(new THREE.ConeGeometry(.024,.06,4),M.gold);c.position.set(Math.cos(k/5*TAU)*.1,.055,Math.sin(k/5*TAU)*.1);crown.add(c)}
 const hb=R.by.head;crown.position.set(0,R.crownY-hb.userData.w.y,0);crown.visible=!!(ALIVE.eggs&&ALIVE.eggs.konami);hb.add(crown);
 const n={i,mesh,emote,crown,skull,R,by:R.by,pos:new THREE.Vector3(),zone:'lobby',path:[],goal:null,state:'idle',t:rand(.2,2.5),yaw:rand(0,TAU),speed:rand(.85,1.2)*(skull?1.08:1),cheer:0,emoteT:0,ph:rand(0,10),look:null,
  pose:{},walkPh:rand(0,TAU),blinkT:rand(1,4),blink:0,lookYaw:0,lookPitch:0,lookT:0,react:null,reactT:0,roundT:0,rounds:0,stuckT:0,waitT:0,lastP:new THREE.Vector3(),repath:0,vel:new THREE.Vector3(),speedNow:0};
 // start on a free cell somewhere sensible
 for(let tries=0;tries<40;tries++){const z=i<6||Math.random()<.4?'lobby':pick(WINGS).id;let p;if(z==='lobby')p=new THREE.Vector3(rand(-11,11),0,rand(-2.5,2.5));else p=L2W(WING[z],rand(-1.2,1.2),0,rand(-3,-9));
  if(navFree(p.x,p.z)&&ALIVE.npcs.every(o=>o.pos.distanceTo(p)>1)){n.pos.copy(p);break}}
 n.zone=zoneAt(n.pos);n.lastP.copy(n.pos);ALIVE.npcs.push(n);return n}
for(let i=0;i<NPC_N;i++)makeNPC(i);

function spotTaken(id,self){return ALIVE.npcs.some(o=>o!==self&&o.goal&&o.goal.id===id)}
function npcPickGoal(n){const r=Math.random();const pp=play.pos;
 const free=s=>!spotTaken(s.id,n)&&Math.hypot(s.p.x-pp.x,s.p.z-pp.z)>1.6&&!ALIVE.npcs.some(o=>o!==n&&o.pos.distanceTo(s.p)<.6);
 if(r<.6){const ms=NPC_SPOTS.filter(s=>s.kind==='play'&&s.id!==play.machine&&free(s));if(ms.length){// prefer near-ish machines (same zone or a hop away)
   ms.sort((a,b)=>a.p.distanceTo(n.pos)-b.p.distanceTo(n.pos));const s=ms[Math.min(ms.length-1,Math.floor(Math.pow(Math.random(),2.6)*ms.length))];return Object.assign({},s,{zone:zoneAt(s.p),m:s.m})}}
 if(r<.8){const cs=NPC_SPOTS.filter(s=>s.kind==='chat'&&free(s));if(cs.length){// join someone already chatting if possible
   const withMate=cs.filter(s=>spotTaken(s.pair,n));const s=withMate.length&&Math.random()<.8?pick(withMate):pick(cs);return Object.assign({},s,{zone:zoneAt(s.p)})}}
 const ls=NPC_SPOTS.filter(s=>s.kind==='look'&&free(s));if(ls.length){const s=pick(ls);return Object.assign({},s,{zone:zoneAt(s.p)})}
 return null}
function npcGo(n,goal){n.goal=goal;if(!goal){n.state='idle';n.t=rand(1,2.5);return}const path=navPath(n.pos,goal.p);if(!path){NPCST.noPath++;n.goal=null;n.state='idle';n.t=rand(1,2);return}
 path.push(goal.p.clone());n.path=path;n.state='walk';n.stuckT=0;n.repath=0}
function npcLeave(n,em){if(em)npcEmote(n,em);n.react=null;n.state='idle';n.t=rand(.3,1.2);n.goal=null}
const _st=new THREE.Vector3(),_av=new THREE.Vector3();
function npcResolve(p,r){for(const b of COLL){const cx=clamp(p.x,b.x0,b.x1),cz=clamp(p.z,b.z0,b.z1);const dx=p.x-cx,dz=p.z-cz;const d2=dx*dx+dz*dz;if(d2<r*r){if(d2>1e-8){const d=Math.sqrt(d2);p.x=cx+dx/d*r;p.z=cz+dz/d*r}else{const e=[p.x-b.x0,b.x1-p.x,p.z-b.z0,b.z1-p.z];const m=Math.min(...e);if(m===e[0])p.x=b.x0-r;else if(m===e[1])p.x=b.x1+r;else if(m===e[2])p.z=b.z0-r;else p.z=b.z1+r}}}}

function npcUpdate(n,dt,now){
 const visible=ZG[n.zone]&&ZG[n.zone].visible;let moving=false;
 if(n.cheer>0){n.cheer-=dt}
 else if(n.state==='idle'){n.t-=dt;if(n.t<=0)npcGo(n,npcPickGoal(n))}
 else if(n.state==='walk'){
  if(n.goal&&n.goal.kind==='play'&&play.machine===n.goal.id){npcLeave(n,'!')}
  else{let tg=n.path[0];if(!tg){n.state='arrive'}else{
   _st.set(tg.x-n.pos.x,0,tg.z-n.pos.z);let d=_st.length();const last=n.path.length===1;
   if(d<(last?.05:.22)){n.path.shift();if(!n.path.length)n.state='arrive'}
   else{_st.multiplyScalar(1/d);
    // local avoidance: other NPCs + the player
    _av.set(0,0,0);let wait=false;
    const avoid=(ox,oz,rad,str,isPlayer)=>{const dx=ox-n.pos.x,dz=oz-n.pos.z;const dd=Math.hypot(dx,dz);if(dd>rad||dd<1e-4)return;const ahead=(dx*_st.x+dz*_st.z)/dd;
     if(dd<.48){_av.x-=dx/dd*str*2;_av.z-=dz/dd*str*2}
     if(ahead>.3){const cr=(dx*_st.z-dz*_st.x)/dd;const side=Math.abs(cr)<.25?-1:(cr>0?1:-1);_av.x+=_st.z*side*str*(1-dd/rad)*1.4;_av.z+=-_st.x*side*str*(1-dd/rad)*1.4;if(isPlayer&&dd<.62&&ahead>.75&&n.waitT<1.2)wait=true}};
    for(const o of ALIVE.npcs)if(o!==n)avoid(o.pos.x,o.pos.z,1.0,o.state==='walk'?.7:1,false);
    if(play.mode==='walk')avoid(play.pos.x,play.pos.z,1.2,1.2,true);
    n.waitT=wait?n.waitT+dt:Math.max(0,n.waitT-dt*.5);const slow=last?clamp(d/.5,.35,1):1;
    let dirx=_st.x+_av.x,dirz=_st.z+_av.z;const dl=Math.hypot(dirx,dirz)||1;dirx/=dl;dirz/=dl;
    const want=Math.atan2(dirx,dirz);const turn=Math.abs(((want-n.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI);
    const sp=wait?0:n.speed*slow*(turn>1.4?.25:turn>.7?.6:1);n.speedNow=lerp(n.speedNow,sp,Math.min(1,dt*5));
    n.pos.x+=dirx*n.speedNow*dt;n.pos.z+=dirz*n.speedNow*dt;npcResolve(n.pos,.24);n.yaw=lerpAngle(n.yaw,want,Math.min(1,dt*7));moving=n.speedNow>.05;
    n.stuckT=n.pos.distanceTo(n.lastP)<n.speed*dt*.3&&!wait?n.stuckT+dt:Math.max(0,n.stuckT-dt*2);n.lastP.copy(n.pos);
    if(n.stuckT>1.6){n.stuckT=0;n.repath++;NPCST.repath++;if(n.repath>2||!n.goal){NPCST.stuckGiveUp++;npcLeave(n)}else{const p=navPath(n.pos,n.goal.p);if(p){p.push(n.goal.p.clone());n.path=p}}}}}}
  n.zone=zoneAt(n.pos)}
 if(n.state==='arrive'){n.speedNow=0;const k=n.goal?n.goal.kind:'look';n.state=k;n.t=k==='play'?0:rand(6,13);
  if(k==='play'){NPCST.arrivePlay++;n.rounds=randi(2,4);n.roundT=rand(3,6)}if(k==='chat'&&Math.random()<.5)npcEmote(n,pick(['♪','?','♥']))}
 if(n.state==='play'||n.state==='look'||n.state==='chat'){
  if(n.goal&&n.goal.face){const a=Math.atan2(n.goal.face.x-n.pos.x,n.goal.face.z-n.pos.z);n.yaw=lerpAngle(n.yaw,a,Math.min(1,dt*5))}
  // settle exactly onto the spot (no stacking, no drifting into cabinets)
  if(n.goal){n.pos.x=lerp(n.pos.x,n.goal.p.x,Math.min(1,dt*4));n.pos.z=lerp(n.pos.z,n.goal.p.z,Math.min(1,dt*4))}
  if(n.state==='play'){
   if(play.machine===n.goal.id){NPCST.yield++;npcLeave(n,'!')}
   else if(n.react){n.reactT-=dt;if(n.reactT<=0){n.react=null;if(n.rounds<=0)npcLeave(n);else n.roundT=rand(3.5,7)}}
   else{n.roundT-=dt;if(n.roundT<=0){n.rounds--;const win=Math.random()<.34;NPCST[win?'win':'lose']++;n.react=win?'win':'lose';n.reactT=win?rand(1.8,2.4):rand(1.6,2.1);
     if(win){if(visible&&n.goal.m&&n.goal.m.screenPoint){const p=n.goal.m.screenPoint();const d=p.distanceTo(camera.position);if(d<12){burst(p,0xffd400,14,1);if(d<6)SFX.pay(2);else distantWin(.6)}}npcEmote(n,Math.random()<.6?'$':'★')}
     else if(Math.random()<.6)npcEmote(n,pick(['…','?']))}}}
  else{n.t-=dt;if(n.t<=0)npcLeave(n)}}
 // hard separation (never stack): push apart from any NPC closer than 0.5
 for(const o of ALIVE.npcs){if(o===n)continue;const dx=n.pos.x-o.pos.x,dz=n.pos.z-o.pos.z;const d=Math.hypot(dx,dz);if(d<.5&&d>1e-4){const pushN=(n.state==='walk'||o.state!=='walk')?.5:.15;const k=(.5-d)*pushN;n.pos.x+=dx/d*k;n.pos.z+=dz/d*k;npcResolve(n.pos,.24)}}
 const cd=camera.position.distanceTo(n.pos.clone().setY(1.2));n.mesh.visible=visible&&cd>.75&&!(play.mode==='machine'&&cd<1.4);
 n.mesh.castShadow=cd<9;if(n.mesh.visible&&(cd<18||((n.i+Math.floor(now*30))&1)))npcAnimate(n,dt,now,moving);else{n.mesh.position.set(n.pos.x,0,n.pos.z);n.mesh.rotation.set(0,n.yaw,0)}
 if(n.emoteT>0){n.emoteT-=dt;n.emote.visible=n.mesh.visible;n.emote.position.y=n.R.emoteY+Math.sin(now*6)*.03}else n.emote.visible=false}

// ---------- procedural animation
const POSE_KEYS=['hy','hrx','hrz','srx','sry','srz','hx','hyw','aLx','aLz','fL','aRx','aRz','fR','lL','lR','sm','fr','gr','br'];
const _npcTP={};
function npcAnimate(n,dt,now,moving){const T=_npcTP;for(const k of POSE_KEYS)T[k]=0;T.sm=1;const t=now+n.ph;const s=n.skull;const ar=n.R.armRest;
 T.aLz=-ar;T.aRz=ar;T.fL=T.fR=-.12;
 // look target (head)
 n.lookT-=dt;if(n.lookT<=0){n.lookT=rand(1.5,4.5);n.lookYaw=Math.random()<.4?0:rand(-.7,.7);n.lookPitch=rand(-.15,.12);
  const pd=Math.hypot(play.pos.x-n.pos.x,play.pos.z-n.pos.z);if(pd<4&&Math.random()<.55){const a=Math.atan2(play.pos.x-n.pos.x,play.pos.z-n.pos.z);n.lookYaw=clamp(((a-n.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI,-.9,.9);n.lookPitch=-.12}}
 const headLim=s?1:.35;
 if(n.cheer>0||n.react==='win'){const tt=t*9;const hop=Math.abs(Math.sin(tt));T.hy=hop*.14;T.aLx=-2.75+Math.sin(tt*1.3)*.2;T.aRx=-2.75+Math.sin(tt*1.3+1)*.2;T.aLz=-.45;T.aRz=.45;T.fL=T.fR=-.25;T.lL=-hop*.25;T.lR=-hop*.25;T.hx=-.22;T.sm=0;T.gr=1;T.srx=-.06;
  if(n.cheer>0&&n.look){const a=Math.atan2(n.look.x-n.pos.x,n.look.z-n.pos.z);n.yaw=lerpAngle(n.yaw,a,dt*5)}}
 else if(n.react==='lose'){const k=clamp((2.1-n.reactT)/.4,0,1);T.srx=.32*k;T.hx=.38*k;T.hy=-.035*k;T.aLx=-.25;T.aRx=-.25;T.aLz=.05;T.aRz=-.05;T.fL=T.fR=-.15;T.sm=0;T.fr=1;T.hyw=n.reactT>1.2?Math.sin(t*8)*.28:0;T.lL=.05;T.lR=-.05}
 else if(moving){const L=n.R.stride;n.walkPh+=n.speedNow*dt/L*TAU;const p=n.walkPh;const sw=Math.min(1,n.speedNow/.9);
  T.lL=Math.sin(p)*.55*sw;T.lR=-Math.sin(p)*.55*sw;T.aLx=-T.lL*.85;T.aRx=-T.lR*.85;T.fL=T.fR=-.3;T.hy=(Math.abs(Math.cos(p))-.6)*.045*sw;T.hrz=Math.sin(p)*.045*sw;T.sry=Math.sin(p)*.08*sw;T.srx=.07*sw;T.hx=-.04;T.hyw=n.lookYaw*.35}
 else if(n.state==='play'){const sx=n.goal&&n.goal.m&&n.goal.m.screenPoint?n.goal.m.screenPoint():null;
  T.aLx=-1.0;T.aRx=-1.0;T.aLz=.22;T.aRz=-.22;T.fL=-.55+Math.max(0,Math.sin(t*8.5))*.28;T.fR=-.55+Math.max(0,Math.sin(t*8.5+Math.PI))*.28;T.aLz+=Math.sin(t*4.2)*.07;T.srx=.12;T.hrz=Math.sin(t*.9)*.02;
  if(Math.sin(t*1.7)>.75){T.fR=-.9;T.aRx=-1.25}// big button slap
  if(sx){const hy=n.skull?1.5:1.1;const dist=Math.max(.3,Math.hypot(sx.x-n.pos.x,sx.z-n.pos.z));T.hx=clamp(-Math.atan2(sx.y-hy,dist),-.5,.45)-.12}else T.hx=.1;
  T.hyw=Math.sin(t*.7)*.12;T.br=1}
 else{// idle / look / chat: breathing, weight shift, look around
  T.br=1;T.hrz=Math.sin(t*.6)*.025;T.lL=Math.sin(t*.6)*.03;T.lR=-T.lL;T.aLx=Math.sin(t*1.1)*.04;T.aRx=Math.sin(t*1.1+1)*.04;T.hyw=n.lookYaw;T.hx=n.lookPitch;
  if(n.state==='chat'){const g=Math.sin(t*1.3);if(g>.2){T.aRx=-.75-Math.sin(t*5)*.18;T.fR=-1.0;T.aRz=.1}T.hx=Math.sin(t*2.6)*.06;T.hyw=Math.sin(t*.5)*.2;if(Math.sin(t*.37)>.85){T.sm=0;T.gr=1}}
  if(n.state==='look'&&Math.sin(t*.45)>.6){T.aLx=-.9;T.fL=-1.9;T.aLz=.35;T.hx=-.08}}// chin scratch
 T.hyw=clamp(T.hyw,-headLim,headLim);
 const P=n.pose;const k=1-Math.exp(-dt*(n.cheer>0||n.react?14:9));for(const key of POSE_KEYS){P[key]=P[key]===undefined?T[key]:P[key]+(T[key]-P[key])*k}
 const B=n.by;const br=Math.sin(t*2.1)*.5+.5;
 B.hips.position.set(0,B.hips.userData.bp.y+P.hy,0);B.hips.rotation.set(P.hrx,0,P.hrz);
 B.spine.rotation.set(P.srx,P.sry,P.srz);B.spine.scale.set(1,1+P.br*br*.018,1+P.br*br*.012);
 B.head.rotation.set(s?P.hx:P.hx*.5,s?P.hyw:P.hyw*.6,0);
 B.armL.rotation.set(P.aLx,0,P.aLz+(s?0:-P.br*br*.03));B.armR.rotation.set(P.aRx,0,P.aRz+(s?0:P.br*br*.03));B.foreL.rotation.set(P.fL,0,0);B.foreR.rotation.set(P.fR,0,0);
 B.legL.rotation.set(P.lL,0,0);B.legR.rotation.set(P.lR,0,0);
 B.smile.scale.setScalar(Math.max(.001,P.sm));B.frown.scale.setScalar(Math.max(.001,P.fr));B.grin.scale.setScalar(Math.max(.001,P.gr));
 // blink
 n.blinkT-=dt;if(n.blinkT<=0){n.blink=.13;n.blinkT=Math.random()<.15?.25:rand(2,5.5)}let ey=1;if(n.blink>0){n.blink-=dt;ey=.08}if(n.react==='lose')ey=Math.min(ey,.55);if(n.react==='win'||n.cheer>0)ey=Math.min(ey,Math.sin(t*3)>.7?.3:1);
 B.eyes.scale.set(1,ey,1);
 n.mesh.position.set(n.pos.x,0,n.pos.z);n.mesh.rotation.set(0,n.yaw,0)}
