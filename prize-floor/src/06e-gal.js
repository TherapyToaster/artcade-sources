// ================= v0.7 FRAMED NFT GALLERY — Coty's GIF pack, muted loops, artist credits =================
// Reuses the wall-TV pattern: posters first, VideoTexture after a gesture, distance/zone gated, Low = nearest only, ?notv pauses video.
const GALS=[];let galT=0,galLook=null,galT0=0;
const GAL_DIST=12,GAL_MAX_HI=8,GAL_MAX_LO=2;
function galEsc(s){return String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function galMp4(p){return 'gal/mp4/'+p.f}
function galPoster(p){return 'gal/thumbs/'+p.f.replace(/\.mp4$/,'.jpg')}
function galByLine(p){return p.own||p.a!==p.c?`${p.c} · by ${p.a}`:p.c}

// one atlas of brass plaques (collection / artist) so we do not allocate one canvas per piece
const GAL_PW=128,GAL_PH=40,GAL_PC=16,GAL_PR=Math.ceil(GAL_DATA.length/GAL_PC);
const galPlaqueTex=ctex(GAL_PC*GAL_PW,GAL_PR*GAL_PH,(x,w,h)=>{
 x.fillStyle='#1a140c';x.fillRect(0,0,w,h);
 GAL_DATA.forEach((p,i)=>{
  const col=i%GAL_PC,row=(i/GAL_PC)|0,ox=col*GAL_PW,oy=row*GAL_PH;
  const g=x.createLinearGradient(ox,oy,ox,oy+GAL_PH);
  g.addColorStop(0,'#8a6a32');g.addColorStop(.45,'#d8bc74');g.addColorStop(1,'#5a3e18');
  x.fillStyle=g;x.fillRect(ox+1,oy+1,GAL_PW-2,GAL_PH-2);
  x.strokeStyle='rgba(40,24,8,.65)';x.strokeRect(ox+1.5,oy+1.5,GAL_PW-3,GAL_PH-3);
  x.fillStyle='#1a1208';x.textAlign='center';x.textBaseline='middle';
  x.font='bold 8px system-ui,sans-serif';
  const c=(p.c||'').replace(/\s+/g,' ').trim();
  const a=(p.own||p.a!==p.c)?(p.a||''):'';
  x.fillText(c.length>22?c.slice(0,21)+'…':c,ox+GAL_PW/2,oy+(a?15:20),GAL_PW-10);
  if(a){x.font='7px system-ui,sans-serif';x.fillText(a.length>24?a.slice(0,23)+'…':a,ox+GAL_PW/2,oy+27,GAL_PW-10)}
 });
},{srgb:true});
galPlaqueTex.wrapS=galPlaqueTex.wrapT=THREE.ClampToEdgeWrapping;
function galPlaqueMap(i){
 const t=galPlaqueTex.clone();t.needsUpdate=true;
 const col=i%GAL_PC,row=(i/GAL_PC)|0;
 t.repeat.set(1/GAL_PC,1/GAL_PR);
 t.offset.set(col/GAL_PC,1-(row+1)/GAL_PR);
 return t;
}
const galWood=new THREE.MeshStandardMaterial({color:0x2a1810,roughness:.72,metalness:.12});
const galGlass=ctex(128,128,(x,w,h)=>{x.clearRect(0,0,w,h);const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'rgba(255,255,255,.14)');g.addColorStop(.4,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.05)');x.fillStyle=g;x.fillRect(0,0,w,h)});
const galPosterLoader=new THREE.TextureLoader();

GAL_DATA.forEach((p,i)=>{
 const zg=ZG[p.zone];zg.updateMatrixWorld(true);
 const fw=p.fw,fh=p.fh;
 const g=new THREE.Group();
 const wp=new THREE.Vector3(p.x,p.y,p.z);
 g.position.copy(zg.worldToLocal(wp.clone()));
 const look=zg.worldToLocal(wp.clone().add(new THREE.Vector3(p.nx,0,p.nz)));
 g.lookAt(look);zg.add(g);
 const frameMat=p.own?M.gold:galWood;
 const bez=rbox(fw+.08,fh+.08,.06,frameMat,0,0,-.02,g,.02);bez.castShadow=false;
 if(!p.own)rbox(fw+.1,fh+.1,.03,M.brass,0,0,-.045,g,.015);
 const poster=galPosterLoader.load(galPoster(p));poster.colorSpace=THREE.SRGBColorSpace;
 const scr=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({map:poster,fog:false}));
 scr.position.z=.022;scr.userData.noAO=true;g.add(scr);
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(fw,fh),new THREE.MeshBasicMaterial({map:galGlass,transparent:true,depthWrite:false,fog:false}));
 gl.position.z=.026;gl.userData.noAO=true;g.add(gl);
 // brass credit plaque under the frame
 const pw=Math.min(fw+.06,.72),ph=.075;
 const pl=new THREE.Mesh(new THREE.PlaneGeometry(pw,ph),new THREE.MeshStandardMaterial({map:galPlaqueMap(i),roughness:.45,metalness:.55,emissive:0x3a2a10,emissiveIntensity:.25}));
 pl.position.set(0,-(fh/2)-.055,.03);pl.userData.noAO=true;g.add(pl);
 rbox(pw+.02,ph+.02,.03,M.brass,0,-(fh/2)-.055,.01,g,.008);
 const v=document.createElement('video');
 v.muted=true;v.defaultMuted=true;v.setAttribute('muted','');
 v.playsInline=true;v.setAttribute('playsinline','');v.setAttribute('webkit-playsinline','');
 v.preload='none';v.crossOrigin='anonymous';v.loop=true;v.poster=galPoster(p);
 const gal={p,i,zone:p.zone,g,scr,v,poster,vt:null,wp,on:false,started:false,d:99,want:false};
 v.addEventListener('playing',()=>{if(!gal.vt){gal.vt=new THREE.VideoTexture(v);gal.vt.colorSpace=THREE.SRGBColorSpace}if(gal.scr.material.map!==gal.vt){gal.scr.material.map=gal.vt;gal.scr.material.needsUpdate=true}gal.started=true});
 GALS.push(gal);
 TARGETS.push({id:'gal-'+p.id,p:wp,r:2.15,zone:p.zone,label:(isTouch?'USE · ':'E · ')+p.n,act:()=>openGalCredit(gal)});
});

// directory plaque on the near face of the NW lobby pillar (visible from spawn, looking north)
{const g=new THREE.Group();g.position.set(-5,1.62,-3.32);lobby.add(g);
 rbox(.62,.42,.05,M.brass,0,0,0,g,.02);
 const t=ctex(512,320,(x,w,h)=>{x.fillStyle='#1a140c';x.fillRect(0,0,w,h);const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c9a85a');g.addColorStop(.5,'#efe0a8');g.addColorStop(1,'#7a5a28');x.fillStyle=g;x.fillRect(8,8,w-16,h-16);
  x.fillStyle='#1a1208';x.textAlign='center';x.textBaseline='middle';
  x.font='bold 36px Impact,"Arial Black",sans-serif';x.fillText('WALL GALLERY',w/2,78);
  x.font='bold 22px system-ui,sans-serif';x.fillText(GAL_DATA.length+' WORKS  ·  ARTISTS CREDITED',w/2,140);
  x.font='20px system-ui,sans-serif';x.fillText('E  ·  OPEN THE CREDIT LIST',w/2,210);
  x.font='16px system-ui,sans-serif';x.fillText("Coty Lake  ·  guests with the artists' blessing",w/2,258);
 });
 const s=new THREE.Mesh(new THREE.PlaneGeometry(.56,.36),new THREE.MeshStandardMaterial({map:t,roughness:.4,metalness:.35,emissive:0x3a2a10,emissiveIntensity:.3}));s.position.z=.03;g.add(s);
 TARGETS.push({id:'gal-dir',p:new THREE.Vector3(-5,1.62,-3.32),r:2.2,zone:'lobby',label:isTouch?'USE · Wall credits':'E · Wall credits',act:()=>openGalCredits()});
}

function galPlay(gal){if(!gal.v.src||gal.v.src==='')gal.v.src=galMp4(gal.p);const p=gal.v.play();if(p&&p.catch)p.catch(()=>{})}
function galStop(gal,drop){gal.v.pause();if(drop){try{gal.v.removeAttribute('src');gal.v.load()}catch(e){}if(gal.scr.material.map!==gal.poster){gal.scr.material.map=gal.poster;gal.scr.material.needsUpdate=true}gal.vt=null;gal.started=false}}
function galKick(){for(const gal of GALS)if(gal.on&&gal.v.paused)galPlay(gal)}
function galUpdate(dt,now){const r=performance.now();if(r-galT<400)return;galT=r;
 const off=QS.has('notv')||!play.started;
 const cp=camera.position;const cap=Q.high?GAL_MAX_HI:GAL_MAX_LO;
 const cand=[];
 for(const gal of GALS){const d=gal.wp.distanceTo(cp);gal.d=d;gal.want=!off&&(gal.zone===curZone||d<GAL_DIST)&&isVisibleChain(gal.g);if(gal.want)cand.push(gal)}
 cand.sort((a,b)=>a.d-b.d);
 const keep=new Set(cand.slice(0,cap));
 for(const gal of GALS){const on=keep.has(gal);if(on&&!gal.on){gal.on=true;galPlay(gal)}else if(!on&&gal.on){gal.on=false;galStop(gal,true)}}
}
['pointerdown','touchend','click','keydown'].forEach(k=>document.addEventListener(k,()=>galKick(),{passive:true,capture:true}));

function galCreditBody(p){
 const by=p.own||p.a!==p.c;
 return `<h3 style="margin-bottom:4px">${galEsc(p.n)}</h3>
  <p style="margin:0 0 10px">${galEsc(p.c)}${by?'<br>by <b style="color:#FFD400">'+galEsc(p.a)+'</b>':''}</p>
  <p style="font-size:13px;color:#9a90a8">Shown with the artist's blessing. In-game display only.</p>`;
}
function openGalCredit(gal){
 const p=gal.p;
 openModal('gal',`${galCreditBody(p)}<div style="text-align:right;margin-top:12px"><button id="mAllCredits">ALL WALL CREDITS</button> <button id="mClose">BACK TO THE FLOOR (E)</button></div>`);
 $('mClose').onclick=closeModal;$('mAllCredits').onclick=()=>openGalCredits();
}
function openGalCredits(){
 const own=GAL_DATA.filter(p=>p.own);
 const groups={};
 GAL_DATA.filter(p=>!p.own).forEach(p=>{const k=p.a||p.c;(groups[k]=groups[k]||[]).push(p)});
 const keys=Object.keys(groups).sort((a,b)=>a.localeCompare(b));
 const row=(p)=>`<div style="display:flex;justify-content:space-between;gap:12px;padding:3px 0;border-bottom:1px solid #2a2236;font-family:system-ui,sans-serif;font-size:13px"><span>${galEsc(p.n)}</span><span style="color:#9a90a8;white-space:nowrap">${galEsc(p.c)}${p.own||p.a!==p.c?' · '+galEsc(p.a):''}</span></div>`;
 const block=(title,arr)=>`<h4 style="margin:14px 0 6px;color:#FFD400;font-family:Impact,'Arial Black',sans-serif;letter-spacing:1px">${galEsc(title)}</h4>${arr.map(row).join('')}`;
 openModal('galcredits',`<h3>WALL GALLERY CREDITS</h3>
  <p>${GAL_DATA.length} works on the Prize Floor walls. Coty's own art is credited to Coty Lake. Every other piece is credited to its collection and artist. Coty has permission from each artist.</p>
  ${block('Coty Lake — own art',own)}
  ${keys.map(k=>block(k,groups[k])).join('')}
  <p style="margin-top:14px;font-size:12px;color:#9a90a8">${galEsc(GAL_NOTE||'')}</p>
  <div style="text-align:right;margin-top:12px"><button id="mClose">BACK TO THE FLOOR (E)</button></div>`);
 $('modal').style.zIndex='40';$('mClose').onclick=()=>{closeModal();$('modal').style.zIndex=''};
}
