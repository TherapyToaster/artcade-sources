// v0.21.0 — Direction B illustrated enemy cutouts.
// Sidecar webp atlas (enemies_v0211.webp), never base64'd into index.html.
// Falls back to the existing code-drawn sprites if the atlas fails to load.
// 5 key poses per regular/figurine/minion; walk-bob + side flips are engine-side.
// Boss overhaul (Fat/Toasty/Triggered/Blankey/NIT/Glitch/Cybertoaster) is slated for v0.21.1.
// THE PALE SIGNAL fodder + boss share ANIM.wspale, so Pale gets new art in this build.
(function(){
  const VER='0.21.0';
  if(typeof TT==='object'){
    TT.ver=VER; TT.liveVer=VER; TT.enemyVer=VER;
  }

  function baseDir(){
    const u=(typeof location!=='undefined'&&location.href||'').replace(/[#?].*/,'').replace(/[^/]+$/,'');
    return u;
  }
  const ATLAS_URL=(typeof window!=='undefined'&&window.ENEMYATLAS_URL)||(baseDir()+'enemies_v0211.webp');
  const META_URL=(typeof window!=='undefined'&&window.ENEMYMETA_URL)||(baseDir()+'enemies_v0211.json');

  function texFromCanvas(c){
    const w=c.width,h=c.height,g=c.getContext('2d');
    const d=g.getImageData(0,0,w,h);
    const u=new Uint32Array(d.data.buffer.slice(0));
    for(let i=0;i<u.length;i++) u[i]=(u[i]>>>24)<128?0:(u[i]|0xff000000)>>>0;
    u.ts=Math.max(w,h); u.tw=w; u.th=h;
    return u;
  }
  function downTex(T){
    if(!T) return T;
    const tw=T.tw||T.ts||64, th=T.th||T.ts||tw;
    const nw=Math.max(8, tw>>1), nh=Math.max(8, th>>1);
    const c=document.createElement('canvas'); c.width=nw; c.height=nh;
    const g=c.getContext('2d');
    const src=document.createElement('canvas'); src.width=tw; src.height=th;
    const sg=src.getContext('2d');
    const id=sg.createImageData(tw,th);
    new Uint32Array(id.data.buffer).set(T);
    sg.putImageData(id,0,0);
    g.imageSmoothingEnabled=false;
    g.drawImage(src,0,0,tw,th,0,0,nw,nh);
    return texFromCanvas(c);
  }
  function sliceToTex(img, fr){
    const c=document.createElement('canvas');
    c.width=fr.w; c.height=fr.h;
    const g=c.getContext('2d');
    g.imageSmoothingEnabled=false;
    g.drawImage(img, fr.x, fr.y, fr.w, fr.h, 0, 0, fr.w, fr.h);
    return texFromCanvas(c);
  }
  function rep(tex, n){
    const a=new Array(Math.max(1,n||1));
    for(let i=0;i<a.length;i++) a[i]=tex;
    return a;
  }
  function applyKey(key, frs, img){
    if(!frs||!frs.idle) return;
    const tex={};
    for(const p in frs) tex[p]=sliceToTex(img, frs[p]);
    const old=(typeof ANIM!=='undefined'&&ANIM[key])||{};
    const pack={
      idle: rep(tex.idle, (old.idle&&old.idle.length)||4),
      walk: rep(tex.walk||tex.idle, (old.walk&&old.walk.length)||4),
      atk:  rep(tex.atk||tex.idle, (old.atk&&old.atk.length)||3),
      hurt: (tex.hurt&&tex.idle)?[tex.hurt, tex.idle]:rep(tex.hurt||tex.idle, 2),
      dead: rep(tex.dead||tex.hurt||tex.idle, (old.dead&&old.dead.length)||3)
    };
    if(tex.idle) pack.side=tex.idle;
    const extras=['howl','peek','crouch','sprint','s0','s1','s2','s3'];
    for(let i=0;i<extras.length;i++){
      const ex=extras[i];
      if(tex[ex]) pack[ex]=[tex[ex]];
    }
    if(typeof ANIM!=='undefined') ANIM[key]=pack;
    if(typeof SPR!=='undefined') SPR[key]=pack.idle[0];
    const lo={};
    const pk=Object.keys(pack);
    for(let i=0;i<pk.length;i++){
      const p=pk[i];
      if(Array.isArray(pack[p])) lo[p]=pack[p].map(downTex);
      else lo[p]=pack[p];
    }
    if(typeof TT==='object'){
      TT.enCache=TT.enCache||{hi:{},lo:{}};
      TT.enCache.hi[key]=pack;
      TT.enCache.lo[key]=lo;
    }
    if(typeof fxHigh==='function'&&!fxHigh()){
      if(typeof ANIM!=='undefined') ANIM[key]=lo;
      if(typeof SPR!=='undefined') SPR[key]=lo.idle[0];
    }
  }

  function retintGibs(){
    if(typeof ENEMIES==='undefined') return;
    for(const k in ENEMIES){
      const e=ENEMIES[k];
      if(!e||!e.gib) continue;
      e.gib=e.gib.map(function(c){
        const s=String(c).toLowerCase();
        if(s==='#ff0040'||s==='#ff3050'||s==='#ff0000'||s==='#8b0000'||s==='#cc0033'||s==='#aa0000') return '#ff00c8';
        return c;
      });
    }
  }

  function hookPose(){
    if(typeof sprFrame!=='function'||hookPose._on) return;
    hookPose._on=1;
    const _sf=sprFrame;
    sprFrame=function(e,t){
      if(e) e._atlasOn=e._atlasOn||(e.D&&e.D._atlasOn)||0;
      const key=e&&e.D&&e.D.spr, set=(typeof ANIM!=='undefined'&&key&&ANIM[key]);
      if(set&&e&&e.pose&&set[e.pose]&&set[e.pose].length){
        if((e.hit||0)>0) return (set.hurt&&set.hurt[0])||set[e.pose][0];
        const fr=set[e.pose];
        return fr[(((t/140)|0)%fr.length)];
      }
      return _sf(e,t);
    };
  }

  function hookFxSwap(){
    if(hookFxSwap._on) return;
    hookFxSwap._on=1;
    function applyQuality(){
      if(typeof TT!=='object'||!TT.enCache) return;
      const lo=typeof fxHigh==='function'&&!fxHigh();
      const src=lo?TT.enCache.lo:TT.enCache.hi;
      if(!src) return;
      for(const k in src){
        if(!src[k]||!src[k].idle) continue;
        if(typeof ANIM!=='undefined') ANIM[k]=src[k];
        if(typeof SPR!=='undefined') SPR[k]=src[k].idle[0];
      }
    }
    if(typeof TT==='object'&&typeof TT.setFx==='function'){
      const _set=TT.setFx;
      TT.setFx=function(v){const r=_set.apply(this,arguments);applyQuality();return r;};
    }
    const prev=typeof drawSettings==='function'?drawSettings:null;
    if(prev){
      drawSettings=function(){
        const r=prev.apply(this,arguments);
        const b=typeof $==='function'&&$('fxbtn');
        if(b&&!b._v0210){
          b._v0210=1;
          const old=b.onclick;
          b.onclick=function(ev){ if(old) old.call(this,ev); setTimeout(applyQuality,0); };
        }
        return r;
      };
    }
  }

  function markAtlas(keys){
    if(typeof ENEMIES!=='undefined'){
      for(let i=0;i<keys.length;i++){
        const k=keys[i];
        if(ENEMIES[k]) ENEMIES[k]._atlasOn=1;
      }
      // clone: stop using the 128px Triggered leftover
      if(ENEMIES.clone&&ANIM.clone&&ANIM.clone.idle){
        ENEMIES.clone.spr='clone';
        ENEMIES.clone._atlasOn=1;
      }
      // any ENEMIES whose .spr points at an atlas key
      for(const k in ENEMIES){
        const d=ENEMIES[k];
        if(d&&d.spr&&ANIM[d.spr]&&ANIM[d.spr]._atlas) d._atlasOn=1;
      }
    }
    // Pale Signal boss shares wspale frames
    if(typeof B7TEX!=='undefined'&&typeof ANIM!=='undefined'&&ANIM.wspale&&!(typeof TT==='object'&&TT.bossPale)){
      const pack=ANIM.wspale;
      const set={idle:pack.idle,move:pack.walk,atk:pack.atk,hurt:pack.hurt,death:pack.dead};
      B7TEX.pale={base:set,rage:set};
    }
    if(typeof SPR!=='undefined'&&typeof ANIM!=='undefined'&&ANIM.wspale){
      SPR.wspale=ANIM.wspale.idle[0];
    }
  }

  function applyAll(meta, img){
    if(!meta||!meta.frames||!img||!img.width) return false;
    if(applyAll._on) return true;
    const keys=Object.keys(meta.frames);
    for(let i=0;i<keys.length;i++) applyKey(keys[i], meta.frames[keys[i]], img);
    for(let i=0;i<keys.length;i++) if(ANIM[keys[i]]) ANIM[keys[i]]._atlas=1;
    markAtlas(keys);
    retintGibs();
    hookPose();
    hookFxSwap();
    hookBakes();
    applyAll._on=1;
    if(typeof TT==='object'){
      TT.enemyAtlas=meta.ver||VER;
      TT.ver=VER; TT.liveVer=VER; TT.enemyVer=VER;
    }
    console.log('v0.21.0 enemy atlas on', keys.length, 'kinds', (meta.W||'?')+'x'+(meta.H||'?'));
    return true;
  }


  function restoreFromCache(){
    if(typeof TT!=='object'||!TT.enCache||!TT.enCache.hi) return;
    const lo=typeof fxHigh==='function'&&!fxHigh();
    const src=lo?TT.enCache.lo:TT.enCache.hi;
    if(!src) return;
    const keys=Object.keys(src);
    for(let i=0;i<keys.length;i++){
      const k=keys[i], pack=src[k];
      if(!pack||!pack.idle) continue;
      if(typeof ANIM!=='undefined'){ ANIM[k]=pack; ANIM[k]._atlas=1; }
      if(typeof SPR!=='undefined') SPR[k]=pack.idle[0];
    }
    if(typeof ENEMIES!=='undefined'){
      if(ENEMIES.clone&&src.clone){ ENEMIES.clone.spr='clone'; ENEMIES.clone._atlasOn=1; }
      for(const k in ENEMIES){
        const d=ENEMIES[k];
        if(d&&d.spr&&src[d.spr]) d._atlasOn=1;
      }
    }
    if(typeof B7TEX!=='undefined'&&typeof ANIM!=='undefined'&&ANIM.wspale&&!(typeof TT==='object'&&TT.bossPale)){
      const pack=ANIM.wspale;
      const set={idle:pack.idle,move:pack.walk,atk:pack.atk,hurt:pack.hurt,death:pack.dead};
      B7TEX.pale={base:set,rage:set};
    }
  }

  function hookBakes(){
    if(hookBakes._on) return;
    hookBakes._on=1;
    const names=['boot160','installActors','installBoss','bakeAll','bootArt','boot151','boot161'];
    for(let i=0;i<names.length;i++){
      const n=names[i];
      const fn=typeof window!=='undefined'?window[n]:(typeof globalThis!=='undefined'?globalThis[n]:null);
      // these are global function decls, also available as bare names
      let orig=null;
      try{ orig=eval('typeof '+n+'==="function"?'+n+':null'); }catch(e){ orig=null; }
      if(typeof orig!=='function') continue;
      if(orig._v0210) continue;
      const wrapped=function(){ const r=orig.apply(this,arguments); try{ restoreFromCache(); }catch(e){} return r; };
      wrapped._v0210=1;
      try{ eval(n+'=wrapped'); }catch(e){}
    }
  }

  let tried=0;
  function go(){
    if(applyAll._on) return;
    if(SKZ_LAZY.on&&!SKZ_LAZY.ready()){if(!go._w){go._w=1;SKZ_LAZY.whenReady(go)}return}
    if(tried>6) return;
    tried++;
    const readyImg=typeof window!=='undefined'&&window._enAtlasImg;
    const readyMeta=typeof window!=='undefined'&&window._enAtlasMeta;
    function withImg(img, meta){
      try{ applyAll(meta, img); }catch(err){ console.error('v0210 apply', err); }
    }
    function start(meta){
      if(!meta){ console.warn('v0.21.0: enemy atlas meta missing, keeping code-drawn sprites'); return; }
      const img=(readyImg&&(readyImg.complete||readyImg.naturalWidth))?readyImg:new Image();
      if(img.complete&&img.naturalWidth) withImg(img, meta);
      else{
        img.onload=function(){ withImg(img, meta); };
        img.onerror=function(){ console.warn('v0.21.0: enemy atlas failed, keeping code-drawn sprites'); };
        if(!img.src) img.src=ATLAS_URL;
      }
    }
    try{
      if(readyMeta) start(readyMeta);
      else fetch(META_URL).then(function(r){return r.ok?r.json():null}).then(start).catch(function(){
        console.warn('v0.21.0: enemy atlas meta failed, keeping code-drawn sprites');
      });
    }catch(err){ console.error('v0210 load', err); }
  }

  hookBakes();
  go();
  setTimeout(go, 0);
  setTimeout(go, 250);
  // If wall/gun atlases are still in flight, re-apply after they finish (in case bake overwrote ANIM)
  if(typeof loadAtlas==='function'&&!loadAtlas._v0210){
    const _la=loadAtlas;
    loadAtlas=function(){
      const cb=arguments[0];
      arguments[0]=function(){ if(typeof cb==='function') cb.apply(this,arguments); setTimeout(go,0); };
      return _la.apply(this, arguments);
    };
    loadAtlas._v0210=1;
  }
})();
