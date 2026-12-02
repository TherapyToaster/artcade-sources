// v0.16.1 — all 338 of Coty's NFT pieces in the Gallery, on the walls, and as cosmetic skull skins.
// Atlases are lazy-loaded. Stable ids live in tools/art_pieces.json. No wallet logic.
(function(){
const VER='0.16.1';
const MEDIA=(typeof window!=='undefined'&&window.MEDIA_BASE)||'media/';
const BASE=MEDIA+(MEDIA.slice(-1)==='/'?'':'/')+'static/nft/';
const ATLAS_IM=[];
let ATLAS_N=0, ATLAS_READY=0, META_ON=0;
const COLS=[
  {k:'all',n:'ALL'},
  {k:'original',n:'COTY'},
  {k:'SkulRz PFP',n:'SKULRZ PFP'},
  {k:'Messed and Mixed',n:'MESSED + MIXED'},
  {k:"Mr.Toasty's skullz",n:"MR. TOASTY'S"},
  {k:'Motion',n:'MOTION'}
];
let galFilter='all', galPage=0;

function nftIdx(){
  const o=[];
  if(typeof ART_META==='undefined')return o;
  for(let i=0;i<ART_META.length;i++)if(ART_META[i]&&ART_META[i].atlas!=null&&!ART_META[i].vid)o.push(i);
  return o;
}
function colOf(M){return (M&&M.col)||(M&&M.collection)||(M&&M.atlas==null?'original':'');}

function applyManifest(man){
  if(!man||!man.pieces||typeof ART_META==='undefined')return;
  ATLAS_N=(man.atlases&&man.atlases.length)||0;
  const have=new Map(ART_META.map((m,i)=>[m.id,i]));
  for(const m of man.pieces){
    const rec={id:m.id,name:m.name,w:m.w||96,h:m.h||96,n:1,ms:0,row:-1,ox:0,oy:0,
      atlas:m.atlas,ax:m.x,ay:m.y,col:m.collection};
    if(have.has(m.id)){
      const i=have.get(m.id);
      const old=ART_META[i];
      ART_META[i]=Object.assign({},old,rec);
      delete ART_META[i].ext;
    }else{
      ART_META.push(rec);
    }
  }
  ART_N=ART_META.length;
  META_ON=1;
  if(typeof TT!=='undefined'){TT.artReady=1;TT.galleryVer=VER;TT.artN=ART_N}
  hookArtDraw();
  loadAtlases();
  if(typeof titleUI==='function')try{titleUI()}catch(e){}
}

function loadAtlases(){
  if(!ATLAS_N)return;
  for(let i=0;i<ATLAS_N;i++){
    if(ATLAS_IM[i])continue;
    const im=new Image();
    im.decoding='async';
    im.onload=()=>{
      ATLAS_IM[i]=im;ATLAS_READY++;
      if(ATLAS_READY>=ATLAS_N){
        if(typeof TT!=='undefined')TT.nftAtlas=ATLAS_N;
        refreshNftWalls();
        installSkullSkins161();
        if(state==='gallery')renderGallery();
        if(typeof titleUI==='function')try{titleUI()}catch(e){}
      }
    };
    im.onerror=()=>{ATLAS_READY++;};
    im.src=BASE+'atlas-'+i+'.webp';
  }
}

function hookArtDraw(){
  if(typeof artDraw!=='function'||artDraw._v161)return;
  const _ad=artDraw;
  artDraw=function(g,i,f,x,y,w,h){
    const M=ART_META[i];
    if(M&&M.atlas!=null){
      const im=ATLAS_IM[M.atlas];
      if(!im||!im.complete||!im.naturalWidth){
        g.fillStyle='#111118';g.fillRect(x,y,w,h);
        g.strokeStyle='#e3b303';g.strokeRect(x+.5,y+.5,w-1,h-1);
        return false;
      }
      g.imageSmoothingEnabled=false;
      g.drawImage(im,M.ax,M.ay,M.w,M.h,x,y,w,h);
      return true;
    }
    return _ad(g,i,f,x,y,w,h);
  };
  artDraw._v161=1;
}

function galSeen(i){
  if(i==null||i<0||!ART_META[i])return;
  const g=galLoad(),id=ART_META[i].id;
  if(g.seen.includes(id))return;
  g.seen.push(id);
  save('skullz_gallery',g);
}

function pageSize(){return (typeof window!=='undefined'&&window.innerWidth&&window.innerWidth<700)?24:36}

function filteredIdx(){
  const out=[];
  for(let i=0;i<ART_N;i++){
    const M=ART_META[i]; if(!M)continue;
    const c=colOf(M);
    if(galFilter==='all'||c===galFilter)out.push(i);
  }
  return out;
}

function thumbCanvas161(i,found,seen){
  const M=ART_META[i],c=document.createElement('canvas');
  c.width=c.height=96;c.className='gth'+(found?'':' lock');
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#0a0010';g.fillRect(0,0,96,96);
  if(found||seen){
    if(!artDraw(g,i,0,5,4,86,82)){g.fillStyle='#120018';g.fillRect(5,4,86,82)}
    g.strokeStyle=found?'#e3b303':'#5a7a80';g.lineWidth=2;g.strokeRect(4,3,88,84);
    if(!found&&seen){
      g.fillStyle='#000a';g.fillRect(5,4,86,82);
      g.fillStyle='#00f0ff';g.font='bold 8px monospace';g.textAlign='center';
      g.fillText('SEEN',48,48);
    }
  }else{
    g.fillStyle='#160820';g.fillRect(8,8,80,72);
    g.fillStyle='#5a3a80';g.font='bold 22px monospace';g.textAlign='center';
    g.fillText('?',48,52);
  }
  g.fillStyle=found?'#FFD400':(seen?'#00f0ff':'#5a3a80');
  g.font='bold 7px monospace';g.textAlign='center';
  const label=found?String(M.name||'').slice(0,16):(seen?'SEEN':'#'+(i+1)+' LOCKED');
  g.fillText(label,48,93);
  return c;
}

function renderPager(el, list, pages, pg){
  if(!el)return;
  el.innerHTML='';
  if(pages<=1)return;
  const prev=document.createElement('button');prev.textContent='◀ PREV';prev.disabled=pg<=0;
  prev.onclick=()=>{galPage=Math.max(0,galPage-1);renderGallery();const G=$('gal');if(G)G.scrollTop=0};
  const next=document.createElement('button');next.textContent='NEXT ▶';next.disabled=pg>=pages-1;
  next.onclick=()=>{galPage=Math.min(pages-1,galPage+1);renderGallery();const G=$('gal');if(G)G.scrollTop=0};
  const sp=document.createElement('span');sp.textContent='PAGE '+(pg+1)+' / '+pages+' · '+list.length+' PIECES';
  el.append(prev,sp,next);
}

function renderGallery(){
  const G=galLoad(),el=$('galg'),filt=$('galf');
  if(!el)return;
  const foundN=G.ids.length, seenN=(G.seen||[]).length;
  if($('galn'))$('galn').textContent=foundN+'/'+ART_N+' FOUND  ·  '+seenN+' SEEN  ·  WALK UP TO A FRAME OR SECRET TO COLLECT';
  if(filt&&!filt._on){
    filt.innerHTML='';
    COLS.forEach(C=>{
      const b=document.createElement('button');
      b.type='button';b.dataset.k=C.k;b.textContent=C.n;
      b.setAttribute('role','tab');
      b.onclick=()=>{galFilter=C.k;galPage=0;renderGallery()};
      filt.appendChild(b);
    });
    filt._on=1;
  }
  if(filt)[...filt.querySelectorAll('button')].forEach(b=>b.classList.toggle('on',b.dataset.k===galFilter));
  const list=filteredIdx();
  const ps=pageSize();
  const pages=Math.max(1,Math.ceil(list.length/ps));
  if(galPage>=pages)galPage=pages-1;
  renderPager($('galpg'),list,pages,galPage);
  renderPager($('galpg2'),list,pages,galPage);
  el.innerHTML='';
  const slice=list.slice(galPage*ps,galPage*ps+ps);
  slice.forEach(i=>{
    const f=G.ids.includes(ART_META[i].id), se=(G.seen||[]).includes(ART_META[i].id);
    const c=thumbCanvas161(i,f,se);
    if(f||se)c.addEventListener('click',()=>galView161(i));
    el.appendChild(c);
  });
  if(galFilter==='all'&&galPage===pages-1&&G.egg&&typeof eggThumb==='function'){
    const c=eggThumb();c.addEventListener('click',()=>{if(typeof playEgg==='function')playEgg()});el.appendChild(c);
  }
}

function galView161(i){
  const v=$('galv'),M=ART_META[i]; if(!v||!M)return;
  v.innerHTML='';
  const cap=document.createElement('p');
  const col=colOf(M);
  const colShow=(M.collection&&M.vid)?M.collection:(col&&col!=='original'&&col!=='Motion'?col:'');
  let by=M.by||(M.vid?(M.artist||M.collection||''):'BY COTY LAKE');
  if(by&&!/^BY /i.test(by))by='BY '+by;
  cap.textContent=M.name+(colShow?' · '+String(colShow).toUpperCase():'')+'  ·  ART #'+(i+1)+' / '+ART_N+'  ·  '+by+'  ·  TAP TO CLOSE';
  if(M.vid){
    const vid=document.createElement('video');
    vid.src=M.vid;vid.muted=true;vid.defaultMuted=true;vid.loop=true;vid.playsInline=true;vid.autoplay=true;
    vid.setAttribute('muted','');vid.setAttribute('playsinline','');vid.setAttribute('loop','');vid.setAttribute('webkit-playsinline','');
    vid.style.maxWidth='92vw';vid.style.maxHeight='80vh';vid.style.border='4px solid #e3b303';
    vid.style.boxShadow='6px 6px 0 #ff00c8';vid.style.background='#0a0010';vid.style.display='block';
    v.append(vid,cap);v.style.display='flex';
    v.onclick=()=>{try{vid.pause()}catch(e){}v.style.display='none'};
    const p=vid.play();if(p&&p.catch)p.catch(()=>{});
    return;
  }
  const c=document.createElement('canvas');c.width=c.height=384;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#0a0010';g.fillRect(0,0,384,384);
  artDraw(g,i,0,16,16,352,352);
  c.style.maxWidth='92vw';c.style.maxHeight='80vh';c.style.border='4px solid #e3b303';
  c.style.boxShadow='6px 6px 0 #ff00c8';c.style.imageRendering='pixelated';
  v.append(c,cap);v.style.display='flex';v.onclick=()=>{v.style.display='none'};
}

function hookGallery(){
  if(typeof openGallery==='function'){
    const _og=openGallery;
    openGallery=function(from){
      galBack=from;state='gallery';
      renderGallery();
      show('gal');
    };
  }
  if(typeof titleUI==='function'){
    const _t=titleUI;
    titleUI=function(){
      _t();
      const b=$('lgal');const G=typeof galLoad==='function'?galLoad():{ids:[],seen:[]};
      if(b)b.textContent='🖼 GALLERY '+(G.ids||[]).length+'/'+(ART_N||0);
    };
  }
}

function lcg(s){s=(s>>>0)||1;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}

function floorBag(){
  const idx=nftIdx();
  const seed=((run&&run.seed)||1)*131+(run&&run.floor||1)*977+((run&&run.mode||'x').length*19)+13;
  const R=lcg(seed);
  const a=idx.slice();
  for(let i=a.length-1;i>0;i--){const j=(R()*(i+1))|0;const t=a[i];a[i]=a[j];a[j]=t}
  return a;
}

function openFaces(){
  const out=[];
  if(typeof map==='undefined'||!map)return out;
  const blocked=new Set();
  if(typeof exitAt==='number'&&exitAt>=0)blocked.add(exitAt);
  if(typeof cursedAt==='number'&&cursedAt>=0)blocked.add(cursedAt);
  if(typeof secretSet!=='undefined'&&secretSet)secretSet.forEach(i=>blocked.add(i));
  if(typeof WSPEC!=='undefined'&&WSPEC)WSPEC.forEach((_,i)=>blocked.add(i));
  for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){
    const i=y*MW+x; if(!map[i]||blocked.has(i))continue;
    for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
      const n=x+dx,m=y+dy,j=m*MW+n;
      if(n<1||m<1||n>=MW-1||m>=MH-1)continue;
      if(!map[j]){out.push({c:i,face:j,x,y});break}
    }
  }
  return out;
}

function bakeCollage(ids){
  const c=document.createElement('canvas');c.width=c.height=128;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#030304';g.fillRect(0,0,128,128);
  const cols=3,rows=3,pad=2,x0=8,y0=8,bw=112,bh=112;
  const cw=((bw-pad*(cols+1))/cols)|0, ch=((bh-pad*(rows+1))/rows)|0;
  for(let r=0;r<rows;r++)for(let c0=0;c0<cols;c0++){
    const i=ids[(r*cols+c0)%ids.length];
    const x=x0+pad+c0*(cw+pad), y=y0+pad+r*(ch+pad);
    g.fillStyle='#e3b303';g.fillRect(x-1,y-1,cw+2,ch+2);
    if(i!=null)artDraw(g,i,0,x,y,cw,ch);
  }
  const id=g.getImageData(0,0,128,128);
  const t=new Uint32Array(id.data.buffer.slice(0));t.ts=128;return t;
}

function placeNftAround(){
  if(typeof map==='undefined'||!map||typeof WSPEC==='undefined')return;
  const bag=floorBag(); if(!bag.length)return;
  const want=Math.min(16,Math.max(8,bag.length?12:0));
  const faces=openFaces();
  const R=lcg((((run&&run.seed)||1)^((run&&run.floor||1)*4099))>>>0);
  const picks=[];
  const used=new Set();
  const n=Math.min(want,faces.length,bag.length);
  let guard=0;
  while(picks.length<n&&guard++<faces.length*3){
    const f=faces[(R()*faces.length)|0];
    if(used.has(f.c)||(WSPEC&&WSPEC.has(f.c)))continue;
    used.add(f.c);picks.push(f);
  }
  const floorPieces=[];
  picks.forEach((f,k)=>{
    const piece=bag[k];
    floorPieces.push(piece);
    try{
      const Ts=typeof paintingTexs==='function'?paintingTexs(map[f.c],piece):null;
      if(Ts)WSPEC.set(f.c,{Ts,ms:1e9,face:f.face,art:1,piece,nft:1});
    }catch(e){}
  });
  // secret-room / hollow collages: up to two hollow walls get a 3x3 batch
  const hollows=[];
  const names=['fo_hollow','ba_hollow','se_hollow','of_hollow','ga_hollow','th_hollow','fa_hollow','ac_hollow','gen_hollow'];
  const H=new Set(names.map(n=>typeof TILE!=='undefined'&&TILE[n]).filter(Boolean));
  if(typeof hollowTile==='function'){const h=hollowTile();if(h)H.add(h)}
  for(let i=0;i<map.length;i++)if(H.has(map[i]))hollows.push(i);
  const batch=bag.slice(want,want+18);
  hollows.slice(0,2).forEach((c,n)=>{
    const ids=batch.slice(n*9,n*9+9);
    if(!ids.length)return;
    const t=bakeCollage(ids);
    const Ts=[t];
    const face=openFaces().find(f=>f.c===c);
    WSPEC.set(c,{Ts,ms:1e9,face:face?face.face:c,art:1,collage:1,pieces:ids,nft:1});
  });
  if(typeof TT!=='undefined')TT.nftFloor=floorPieces.length;
  // bake a modest WALL_VAR set for ws_frame on this floor (static biomes)
  bakeFloorFrames(floorPieces);
}

function bakeFloorFrames(pieces){
  if(!pieces||!pieces.length||typeof TILE==='undefined'||!TILE.ws_frame)return;
  const framed=[];
  pieces.slice(0,16).forEach(i=>{
    const c=document.createElement('canvas');c.width=c.height=128;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.fillStyle='#0b0a0f';g.fillRect(0,0,128,128);
    g.fillStyle='#8a7a40';g.fillRect(4,4,120,120);
    g.fillStyle='#e3b303';g.fillRect(6,6,116,4);g.fillRect(6,118,116,4);g.fillRect(6,6,4,116);g.fillRect(118,6,4,116);
    g.fillStyle='#111118';g.fillRect(14,14,100,100);
    artDraw(g,i,0,16,16,96,96);
    const id=g.getImageData(0,0,128,128);
    const t=new Uint32Array(id.data.buffer.slice(0));t.ts=128;framed.push(t);
  });
  if(!framed.length)return;
  const idx=TILE.ws_frame-1;
  TEX[idx]=framed[0];
  if(typeof TEX0!=='undefined')TEX0[idx]=framed[0];
  const WV=(typeof WALL_VAR!=='undefined'&&WALL_VAR)||(typeof TT!=='undefined'&&TT.wallVar);
  if(WV)WV[idx]=framed;
  if(typeof TT!=='undefined')TT.wsNft=framed.length;
}

function refreshNftWalls(){
  if(typeof state!=='undefined'&&state==='play'&&typeof map!=='undefined'&&map){
    // re-paint WSPEC nft entries now that atlases are in
    if(typeof WSPEC!=='undefined'){
      WSPEC.forEach((S,c)=>{
        if(!S||!S.nft)return;
        try{
          if(S.collage&&S.pieces){S.Ts=[bakeCollage(S.pieces)];return}
          if(S.piece!=null&&typeof paintingTexs==='function'&&map[c])S.Ts=paintingTexs(map[c],S.piece);
        }catch(e){}
      });
    }
  }
}

function hookWorld161(){
  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      _bf.apply(this,arguments);
      placeNftAround();
    };
  }
  if(typeof update==='function'){
    const _upd161=update;
    update=function(dt){
      _upd161(dt);
      if(state!=='play'||typeof WSPEC==='undefined'||!WSPEC.size)return;
      hookWorld161._seenT=(hookWorld161._seenT||0)+dt;
      if(hookWorld161._seenT<0.35)return;
      hookWorld161._seenT=0;
      const px=P.x,py=P.y;
      WSPEC.forEach((S,c)=>{
        if(!S||S.piece==null&&!(S.pieces&&S.pieces.length))return;
        const x=(c%MW)+.5,y=((c/MW)|0)+.5;
        if(Math.hypot(px-x,py-y)>3.2)return;
        if(S.piece!=null)galSeen(S.piece);
        if(S.pieces)S.pieces.forEach(galSeen);
      });
    };
  }
}

// more SkulRz PFP cosmetic skins, all modes, no wallet
const SKIN_N=24;
function installSkullSkins161(){
  const ids=[];
  if(typeof ART_META!=='undefined')ART_META.forEach(M=>{if(M&&M.col==='SkulRz PFP')ids.push(M.id)});
  if(!ids.length)return;
  const pick=[];
  const prefer=['skulrz-2237','skulrz-4214','skulrz-4348','skulrz-4555','skulrz-4051','skulrz-4103','skulrz-4176','skulrz-4292'];
  prefer.forEach(id=>{if(ids.includes(id)&&!pick.includes(id))pick.push(id)});
  const step=Math.max(1,(ids.length/SKIN_N)|0);
  for(let i=0;i<ids.length&&pick.length<SKIN_N;i+=step)if(!pick.includes(ids[i]))pick.push(ids[i]);
  pick.forEach((id,n)=>{
    const M=ART_META.find(m=>m.id===id); if(!M)return;
    const im=ATLAS_IM[M.atlas]; if(!im)return;
    const c=document.createElement('canvas');c.width=c.height=256;
    const g=c.getContext('2d');g.imageSmoothingEnabled=false;
    g.clearRect(0,0,256,256);
    g.drawImage(im,M.ax,M.ay,M.w,M.h,48,36,160,160);
    const idat=g.getImageData(0,0,256,256);
    const t=new Uint32Array(idat.data.buffer.slice(0));t.ts=256;
    const key='wsskin'+n;
    SPR[key]=t;
    if(typeof ANIM!=='undefined')ANIM[key]={idle:[t,t,t,t],walk:[t,t,t,t],atk:[t,t],hurt:[t,t],dead:[t,t,t]};
    if(typeof TT!=='undefined'&&TT.enCache){
      const pack=ANIM[key];
      TT.enCache.hi[key]=pack;
      const dn=T=>{
        if(!T)return T;const to=128,fr=T.ts||256,Q=new Uint32Array(to*to);Q.ts=to;const sc=fr/to;
        for(let y=0;y<to;y++)for(let x=0;x<to;x++)Q[y*to+x]=T[((y*sc)|0)*fr+((x*sc)|0)];
        return Q;
      };
      TT.enCache.lo[key]={idle:pack.idle.map(dn),walk:pack.walk.map(dn),atk:pack.atk.map(dn),hurt:pack.hurt.map(dn),dead:pack.dead.map(dn)};
    }
  });
  if(typeof TT!=='undefined')TT.wsSkins=pick.length;
  if(typeof spawnEnemy==='function'&&!spawnEnemy._v161){
    const _sp=spawnEnemy;
    spawnEnemy=function(type,x,y,o){
      const e=_sp(type,x,y,o);
      const kinds={skull:1,clone:1,minion:1,fakecrew:1};
      if(e&&kinds[type]&&SPR.wsskin0){
        const h=(((Math.imul(((x*64)|0)^((y*64)|0)^((run&&run.seed)||1),2654435761))>>>0)%100);
        if(h<38&&!(window.TT&&TT.vox&&TT.vox.CFG.on&&TT.vox.CFG.enemies)){ // v0.23.0: 3D foes keep their own body (an art square would be a walking card)
          const k='wsskin'+(h%pick.length);
          if(SPR[k]){e.spr=k;e.D=Object.assign({},e.D,{spr:k})}
        }
      }
      return e;
    };
    spawnEnemy._v161=1;
  }
}

function boot161(){
  try{
    hookArtDraw();
    hookGallery();
    hookWorld161();
    if(typeof TT!=='undefined'){TT.galleryVer=VER;TT.galFilter=(k,p)=>{if(k!=null)galFilter=k;if(p!=null)galPage=p;renderGallery()};TT.galState=()=>({filter:galFilter,page:galPage})}
    fetch(BASE+'manifest.json').then(r=>r.json()).then(applyManifest).catch(err=>console.error('v0161 nft manifest',err));
  }catch(err){console.error('v0161 gallery',err)}
}
boot161();
})();
