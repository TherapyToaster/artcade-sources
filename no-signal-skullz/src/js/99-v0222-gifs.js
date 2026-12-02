// v0.22.2 — every GIF piece hung on a wall (paintings, gallery frames, NO SIGNAL screens) animates in-world.
// Art textures remember where each piece was drawn (artDraw -> canvas -> rawU32 -> onWall), so a GIF piece's
// rectangle can be refreshed from its muted loop video. Playback is shared with the v0.20.7 TV system:
// on-screen sites first, then nearest; cap 4 mobile / 5 desktop. Bakes ~20 fps per playing clip.
(function(){
  const VER='0.22.2';
  // ---- remember art rectangles through the texture pipeline ----
  if(typeof artDraw==='function'&&!artDraw._v0222){
    const _ad=artDraw;
    artDraw=function(g,i,f,x,y,w,h){const r=_ad.apply(this,arguments);try{const c=g&&g.canvas;if(c&&c.width<=512&&ART_META[i]&&ART_META[i].vid){const L=(c._art=c._art||[]);if(L.length>=9)L.shift();L.push({i,x:x|0,y:y|0,w:Math.round(w),h:Math.round(h)})}}catch(e){}return r};
    artDraw._v0222=1;
  }
  if(typeof rawU32==='function'){
    const _r=rawU32;
    rawU32=function(c){const u=_r.apply(this,arguments);try{if(c&&c._art)u._art=c._art.slice()}catch(e){}return u};
  }
  if(typeof onWall==='function'){
    const _ow=onWall;
    onWall=function(tile,blk,key){const out=_ow.apply(this,arguments);try{out.forEach((u,k)=>{const F=blk[k]||blk[0];if(F&&F._art&&!u._art)u._art=F._art})}catch(e){}return out};
  }
  const isGif=i=>{const M=typeof ART_META!=='undefined'&&ART_META[i];return !!(M&&M.vid)};
  function gifRect(T){if(!T||!T._art)return null;const g=T._art.filter(r=>isGif(r.i)&&r.x>=0&&r.y>=0&&r.x+r.w<=(T.ts||T.tw||128)&&r.y+r.h<=(T.th||T.ts||128));return g.length===1?g[0]:null}

  // ---- sites ----
  const cv=document.createElement('canvas');const cg=cv.getContext('2d',{willReadFrequently:true});
  function bakeArt(site,playing){
    const S=site.spec,T0=site.base0;if(!S||!T0)return;
    const r=site.rect,tw=T0.tw||T0.ts||128;
    if(!playing){if(S.Ts!==site.orig){S.Ts=site.orig;S.ms=site.ms0}return}
    const slot=TT.tv.ensure(site.clip,site.src),el=slot&&slot.el;
    if(!el||!slot.ready||!el.videoWidth)return;
    if(cv.width!==r.w||cv.height!==r.h){cv.width=r.w;cv.height=r.h}
    cg.fillStyle='#050508';cg.fillRect(0,0,r.w,r.h);
    const k=Math.min(r.w/el.videoWidth,r.h/el.videoHeight),aw=Math.max(1,Math.round(el.videoWidth*k)),ah=Math.max(1,Math.round(el.videoHeight*k));
    cg.imageSmoothingEnabled=true;cg.imageSmoothingQuality='high';
    try{cg.drawImage(el,(r.w-aw)>>1,(r.h-ah)>>1,aw,ah)}catch(e){return}
    let px;try{px=new Uint32Array(cg.getImageData(0,0,r.w,r.h).data.buffer)}catch(e){return}
    const u=site.buf||(site.buf=new Uint32Array(T0.length));u.set(T0);u.ts=T0.ts;if(T0.tw)u.tw=T0.tw;if(T0.th)u.th=T0.th;
    for(let y=0;y<r.h;y++){const o=(r.y+y)*tw+r.x,p=y*r.w;for(let x=0;x<r.w;x++)u[o+x]=(px[p+x]|0xff000000)>>>0}
    // swap the array identity so wall caches notice the new frame
    const out=new Uint32Array(u);out.ts=u.ts;if(u.tw)out.tw=u.tw;if(u.th)out.th=u.th;out._art=T0._art;
    S.Ts=[out];S.ms=1e9;
  }
  function dress(){
    if(typeof WSPEC==='undefined'||!TT.tv||!TT.tv.addSite||!TT.tv._sites)return 0;
    const have=new Set(TT.tv._sites.map(s=>s.spec).filter(Boolean));
    let n=0;
    for(const[c,S]of WSPEC){
      if(!S||S.gif||S.video||S.lift||have.has(S)||!S.Ts||!S.Ts.length)continue;
      const T=S.Ts[0],r=gifRect(T);if(!r)continue;
      const M=ART_META[r.i];
      const site={kind:'gif',clip:'gif:'+M.id,src:M.vid,cell:c,x:c%MW+.5,y:((c/MW)|0)+.5,spec:S,piece:r.i,rect:r,base0:T,orig:S.Ts,ms0:S.ms,bake:bakeArt,artGif:1};
      // nudge the site point to the face so FOV tests use the visible side
      if(S.face!=null&&S.face>=0){site.x=(site.x+(S.face%MW+.5))/2;site.y=(site.y+(((S.face/MW)|0)+.5))/2}
      TT.tv.addSite(site);n++;
    }
    TT.gifArtSites=(TT.gifArtSites||0)+n;return n;
  }
  TT.gifArt={dress,ver:VER,get sites(){return (TT.tv&&TT.tv._sites||[]).filter(s=>s.artGif).map(s=>({clip:s.clip,cell:s.cell,visible:s.visible,near:s.near,wantPlay:s.wantPlay}))}};
  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){TT.gifArtSites=0;const r=_bf.apply(this,arguments);try{dress()}catch(e){console.error('v0222 gif',e)}later=[.4,1.4,3.2];acc=0;return r};
  }
  let later=[],acc=0;
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){const r=_up.apply(this,arguments);try{if(later.length){acc+=dt;if(acc>=later[0]){later.shift();dress()}}}catch(e){}return r};
  }
})();
