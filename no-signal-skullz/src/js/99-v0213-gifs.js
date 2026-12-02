// v0.21.3 — Coty's NFT GIF pack as muted loop wall tiles, CRT / screen content, and Gallery pieces.
// Credits: Coty Lake for GLITCHED SKULLZ and Mr. Toasty's Skullz; every other piece is credited
// to its collection/artist. All 156 approved 2026-11-29. Reuses the v0.20.7 video system
// (lazy-load, near/visible play, shared cap, first-tap unlock).
// CLOSE stays 1.15. No crosshair. v0.20.5 gun pose and v0.20.6 touch layout are unchanged.
(function(){
  const VER='0.21.3';
  const CLOSE=1.15;
  const GIF_V='230';
  const BASE=(typeof window!=='undefined'&&window.GIF_BASE)||'gif/';
  const N_WALL=3, N_BOSS=2;
  let PIECES=[], BY_ID={}, GIF_ATLAS=null, META_ON=0, credBuilt=0;

  function stampVer(){
    if(typeof TT!=='object')return;
    try{
      Object.defineProperty(TT,'ver',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
      Object.defineProperty(TT,'liveVer',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
    }catch(e){ TT.ver=VER; TT.liveVer=VER; }
    TT.gifVer=VER; TT.wepClose=CLOSE; TT.xh=false;
  }
  stampVer();

  function srcOf(file){return BASE+file+'?v='+GIF_V}
  function clipKey(id){return 'gif:'+id}
  function quiet(){return !!(typeof MUTE!=='undefined'&&MUTE)||document.body.classList.contains('attract')}
  function metaIndex(id){
    if(typeof ART_META==='undefined')return -1;
    for(let i=0;i<ART_META.length;i++)if(ART_META[i]&&ART_META[i].id===id)return i;
    return -1;
  }

  function wallBase(tile){
    try{
      const T=(typeof TEX!=='undefined'&&TEX[tile-1])||(typeof TEX!=='undefined'&&TEX[0]);
      if(!T||typeof mk!=='function')return null;
      const ts=T.ts||64, tmp=mk(ts,ts), tg=tmp.getContext('2d');
      const img=tg.createImageData(ts,ts);
      new Uint32Array(img.data.buffer).set(T.length>=ts*ts?(T.subarray?T.subarray(0,ts*ts):T):T);
      tg.putImageData(img,0,0);
      const c=mk(128,128),g=c.getContext('2d');
      g.imageSmoothingEnabled=false;g.drawImage(tmp,0,0,128,128);
      return g.getImageData(0,0,128,128);
    }catch(e){return null}
  }
  function rawFrom(c){
    const w=c.width,h=c.height,g=c.getContext('2d',{willReadFrequently:true});
    const u=new Uint32Array(g.getImageData(0,0,w,h).data.buffer.slice(0));
    for(let i=0;i<u.length;i++){const a=u[i]>>>24;u[i]=a<8?0:(u[i]|0xff000000)>>>0}
    u.ts=w;u.tw=w;u.th=h;return u;
  }
  function staticFill(g,x,y,w,h,seed,label){
    let r=((seed||1)*131+((typeof performance!=='undefined'?performance.now():0)|0))|1;
    for(let yy=0;yy<h;yy+=2)for(let xx=0;xx<w;xx+=2){
      r=r*16807%2147483647;const v=(r%160)+40;
      g.fillStyle='rgb('+v+','+(v*0.9|0)+','+(v*1.05|0)+')';g.fillRect(x+xx,y+yy,2,2);
    }
    g.fillStyle='#000a';g.fillRect(x,y+h/2-7,w,14);
    g.fillStyle='#00f0ff';g.font='bold 6px monospace';g.textAlign='center';g.textBaseline='middle';
    const s=label||'MOTION';
    g.fillText(s.length>16?s.slice(0,16):s,x+w/2,y+h/2);
  }
  function drawVid(g,site,x,y,w,h,playing){
    g.fillStyle='#050508';g.fillRect(x,y,w,h);
    const slot=TT.tv&&TT.tv.ensure?TT.tv.ensure(site.clip,site.src):null;
    const el=slot&&slot.el;
    if(playing&&el&&slot.ready&&el.videoWidth){
      const k=Math.min(w/el.videoWidth,h/el.videoHeight);
      const aw=Math.max(1,Math.round(el.videoWidth*k)), ah=Math.max(1,Math.round(el.videoHeight*k));
      g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high';
      try{g.drawImage(el,x+((w-aw)>>1),y+((h-ah)>>1),aw,ah)}catch(e){}
    }else if(GIF_ATLAS&&GIF_ATLAS.complete&&site.piece&&ART_META[site.piece]){
      const M=ART_META[site.piece];
      g.imageSmoothingEnabled=true;
      try{g.drawImage(GIF_ATLAS,M.ax,M.ay,M.tw||96,M.th||96,x,y,w,h)}catch(e){staticFill(g,x,y,w,h,(site.slug||'').length,site.plaque)}
    }else{
      staticFill(g,x,y,w,h,(site.slug||'').length,site.plaque);
    }
    g.fillStyle='rgba(0,0,0,.18)';
    for(let yy=0;yy<h;yy+=2)g.fillRect(x,y+yy,w,1);
  }

  function bakeWall(site,playing){
    const c=site.cv||(site.cv=(typeof mk==='function'?mk(128,128):document.createElement('canvas')));
    c.width=128;c.height=128;
    const g=c.getContext('2d',{willReadFrequently:true});
    if(site.base)g.putImageData(site.base,0,0);
    else{g.fillStyle='#161018';g.fillRect(0,0,128,128)}
    const port=!!site.portrait;
    const aw=port?70:96, ah=port?100:88;
    const x=64-aw/2|0, y=port?8:10;
    g.fillStyle='#00000088';g.fillRect(x-5,y-5,aw+10,ah+18);
    g.fillStyle='#1a1020';g.fillRect(x-5,y-5,aw+10,ah+16);
    g.fillStyle='#00f0ff';g.fillRect(x-4,y-4,aw+8,ah+14);
    g.fillStyle='#e3b303';g.fillRect(x-4,y-4,aw+8,2);
    g.fillStyle='#0b0a0f';g.fillRect(x-1,y-1,aw+2,ah+2);
    drawVid(g,site,x,y,aw,ah,playing);
    g.fillStyle='#1a1410';g.fillRect(x-4,y+ah+2,aw+8,12);
    g.fillStyle='#e3b303';g.fillRect(x-4,y+ah+2,aw+8,1);
    g.fillStyle='#00f0ff';g.font='bold 5px monospace';g.textAlign='center';g.textBaseline='middle';
    const label=site.plaque||'MOTION';
    g.fillText(label.length>16?label.slice(0,16):label,64,y+ah+8);
    const u=rawFrom(c);u.ts=128;u.tw=128;u.th=128;
    site.tex=u;
    if(site.spec){site.spec.Ts=[u];site.spec.ms=1e9;site.spec.loaded=!!playing;site.spec.credit=site.credit}
    return u;
  }

  function bakeScreen(site,playing){
    const c=site.cv||(site.cv=(typeof mk==='function'?mk(128,128):document.createElement('canvas')));
    c.width=128;c.height=128;
    const g=c.getContext('2d',{willReadFrequently:true});
    if(site.base)g.putImageData(site.base,0,0);
    else{g.fillStyle='#0a0c10';g.fillRect(0,0,128,128)}
    // CRT / VHS bezel on an existing screen wall
    const x=16,y=18,aw=96,ah=72;
    g.fillStyle='#111318';g.fillRect(x-6,y-8,aw+12,ah+20);
    g.fillStyle='#2a2a36';g.fillRect(x-4,y-6,aw+8,ah+16);
    g.fillStyle='#00f0ff';g.fillRect(x-3,y-5,aw+6,1);
    g.fillStyle='#050508';g.fillRect(x-1,y-1,aw+2,ah+2);
    drawVid(g,site,x,y,aw,ah,playing);
    g.fillStyle='#1a1410';g.fillRect(x-4,y+ah+2,aw+8,10);
    g.fillStyle='#e3b303';g.font='bold 5px monospace';g.textAlign='center';g.textBaseline='middle';
    g.fillText((site.plaque||'MOTION').slice(0,16),64,y+ah+7);
    const u=rawFrom(c);u.ts=128;u.tw=128;u.th=128;
    site.tex=u;
    if(site.spec){site.spec.Ts=[u];site.spec.ms=1e9;site.spec.loaded=!!playing;site.spec.credit=site.credit}
    return u;
  }

  function bakeCrt(site,playing){
    const T0=(typeof SPR==='object'&&(SPR.crt1||SPR.crt0));
    const size=(T0&&(T0.tw||T0.ts||T0.th))||128;
    const c=site.cv||(site.cv=(typeof mk==='function'?mk(size,size):document.createElement('canvas')));
    c.width=size;c.height=size;
    const g=c.getContext('2d',{willReadFrequently:true});
    g.clearRect(0,0,size,size);
    if(T0){
      const tw=T0.tw||T0.ts||size, th=T0.th||T0.ts||tw;
      const tmp=(typeof mk==='function'?mk(tw,th):document.createElement('canvas'));
      tmp.width=tw;tmp.height=th;
      const tg=tmp.getContext('2d');
      const img=tg.createImageData(tw,th);
      new Uint32Array(img.data.buffer).set(T0);
      tg.putImageData(img,0,0);
      g.imageSmoothingEnabled=false;g.drawImage(tmp,0,0,size,size);
    }else{g.fillStyle='#2a2a30';g.fillRect(size*.15,size*.12,size*.7,size*.75)}
    const sx=size>=96?28:14, sy=size>=96?24:26, sw=size>=96?72:36, sh=size>=96?56:24;
    drawVid(g,site,sx,sy,sw,sh,playing);
    const u=rawFrom(c);u.ts=size;u.tw=size;u.th=size;
    site.tex=u;
    if(site.key&&typeof SPR==='object')SPR[site.key]=u;
    return u;
  }

  function pickClips(floor, n){
    if(!PIECES.length)return[];
    let sr=(typeof strHash==='function'?strHash('GIF'+(typeof runSeed!=='undefined'?runSeed:1)):((typeof runSeed!=='undefined'?runSeed:1)^0x9e3779b9))>>>0;
    const R=()=>{sr=sr*16807%2147483647;return sr/2147483647};
    const q=PIECES.slice();
    for(let i=q.length-1;i>0;i--){const j=(R()*(i+1))|0;const t=q[i];q[i]=q[j];q[j]=t}
    const start=((((floor|0)-1)*Math.max(1,n))%q.length+q.length)%q.length;
    const out=[];
    for(let i=0;i<n;i++)out.push(q[(start+i)%q.length]);
    // v0.23.0: the 2026-11-30 add-on gets the lead wall slot on every floor, rotating, so a run shows all of them
    const NEWQ=PIECES.filter(function(p){return p.added});
    if(NEWQ.length&&n>0){const lead=NEWQ[((((floor|0)-1)+(sr%NEWQ.length))%NEWQ.length+NEWQ.length)%NEWQ.length];const at=out.indexOf(lead);if(at>=0)out.splice(at,1);else out.pop();out.unshift(lead)}
    return out;
  }

  function wallCands(){
    if(typeof map==='undefined'||typeof MW==='undefined')return[];
    const w=MW,h=MH,reach=(typeof v07Reach==='function')?v07Reach():null;
    const special=new Set();
    if(typeof exitAt==='number'&&exitAt>=0)special.add(exitAt);
    if(typeof cursedAt==='number'&&cursedAt>=0)special.add(cursedAt);
    if(typeof insiderAt==='number'&&insiderAt>=0)special.add(insiderAt);
    if(typeof secretSet!=='undefined'&&secretSet)for(const i of secretSet)special.add(i);
    if(typeof WSPEC!=='undefined')for(const [c,S] of WSPEC){
      if(S&&(S.video||S.art||S.exitDoor||S.broadcast||S.acid||S.gif||S.screen))special.add(c);
    }
    const cand=[];
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
      const c=y*w+x;if(!map[c]||special.has(c)||map[c]==8||map[c]==9||map[c]==10)continue;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const ox=x+dx,oy=y+dy;if(ox<0||oy<0||ox>=w||oy>=h)continue;
        const o=oy*w+ox;if(map[o]||(reach&&!reach[o]))continue;
        let run2=0,px=ox,py=oy;
        while(px>=0&&py>=0&&px<w&&py<h&&!map[py*w+px]&&run2<12){run2++;px+=dx;py+=dy}
        if(run2>=3)cand.push({c,o,sc:run2});
      }
    }
    cand.sort((a,b)=>b.sc-a.sc);
    return cand;
  }

  function screenCands(){
    if(typeof WSPEC==='undefined')return[];
    const out=[];
    for(const [c,S] of WSPEC){
      if(!S)continue;
      if(S.art||S.exitDoor||S.broadcast||S.acid||S.gif||S.video)continue;
      if(S.screen)out.push({c,S});
    }
    return out;
  }

  function addGifSite(kind, piece, cell, face, prop, bake){
    if(!piece||typeof TT==='undefined'||!TT.tv||!TT.tv.addSite)return null;
    const id=piece.id, tile=(typeof map!=='undefined'&&cell!=null&&map[cell])||1;
    const idx=metaIndex(id);
    const S=(kind==='crt')?null:{Ts:[],ms:1e9,ph:0,face:face!=null?face:(cell!=null?cell:0),screen:1,piece:idx,gif:1,media:'gif-'+id,
      name:piece.name, credit:piece.credit, loaded:false, lit:220};
    if(S&&cell!=null&&typeof WSPEC!=='undefined')WSPEC.set(cell,S);
    const x=prop?prop.x:((cell%MW)+.5);
    const y=prop?prop.y:((((cell/MW)|0)+.5));
    const site={
      kind:kind==='crt'?'crt':(kind==='gif'?'gif':'gif'),
      clip:clipKey(id), slug:id, src:srcOf(piece.file),
      credit:piece.credit, plaque:piece.plaque, portrait:(piece.h||1)>(piece.w||1)*1.15,
      cell:cell, x:x, y:y, spec:S, tile, base:cell!=null?wallBase(tile):null,
      piece:idx, bake:bake, prop:prop, key:prop&&prop.D&&prop.D.spr
    };
    TT.tv.addSite(site);
    bake(site,false);
    return site;
  }

  function placeCrt(piece){
    if(!piece||typeof addProp!=='function'||typeof props==='undefined'||typeof map==='undefined')return null;
    if(!(typeof PROPS==='object'&&PROPS.crt))return null;
    const reach=(typeof v07Reach==='function')?v07Reach():null;
    const taken=new Set((props||[]).map(p=>(p.y|0)*MW+(p.x|0)));
    if(typeof WSPEC!=='undefined')for(const [c] of WSPEC)taken.add(c);
    const sx=P.x,sy=P.y;
    let best=null,bestS=-1e9;
    for(let y=1;y<MH-1;y++)for(let x=1;x<MW-1;x++){
      const c=y*MW+x;if(map[c]||taken.has(c))continue;
      if(reach&&!reach[c])continue;
      if(Math.hypot(x+.5-sx,y+.5-sy)<3.5)continue;
      let walls=0,open=0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH){walls++;continue}
        if(map[ny*MW+nx])walls++;else open++;
      }
      if(walls<1||open<2)continue;
      const sc=walls*3+open+Math.min(8,Math.hypot(x+.5-sx,y+.5-sy));
      if(sc>bestS){best=c;bestS=sc}
    }
    if(best==null)return null;
    const x=best%MW+.5,y=((best/MW)|0)+.5;
    const q=addProp('crt',x,y);
    if(!q)return null;
    const key='__gif_crt_'+piece.id+'_'+best;
    q.D=Object.assign({},q.D,{anim:null,spr:key,gif:piece.id});
    const site=addGifSite('crt',piece,null,null,q,bakeCrt);
    if(site){site.key=key;site.prop=q;site.x=x;site.y=y;bakeCrt(site,false)}
    return site;
  }

  function dressGifs(){
    if(quiet()||typeof run==='undefined'||!run||typeof TT==='undefined'||!TT.tv||!TT.tv.addSite)return;
    if(!PIECES.length)return;
    if(TT.tv._sites){
      // drop previous gif sites (including gif CRTs); keep coty / acid
      const keep=[];
      for(const s of TT.tv._sites){
        if(s.kind==='gif'||(''+s.clip).indexOf('gif:')===0)continue;
        keep.push(s);
      }
      TT.tv._sites.length=0;for(const s of keep)TT.tv._sites.push(s);
    }
    const nWall=(typeof boss!=='undefined'&&boss)?N_BOSS:N_WALL;
    const want=nWall+2; // walls + screen + crt
    const ids=pickClips(run.floor|0, want);
    let k=0;
    const cand=wallCands();
    const picked=[];
    for(const q of cand){
      if(picked.length>=nWall)break;
      if(picked.some(p=>Math.hypot((p.c%MW)-(q.c%MW),(((p.c/MW)|0)-((q.c/MW)|0)))<6))continue;
      if(typeof P!=='undefined'&&Math.hypot(q.c%MW-(P.x|0),((q.c/MW)|0)-(P.y|0))<2)continue;
      picked.push(q);
    }
    picked.forEach((q)=>{
      const piece=ids[k++]; if(!piece)return;
      addGifSite('gif',piece,q.c,q.o,null,bakeWall);
    });
    const screens=screenCands();
    if(screens.length&&ids[k]){
      const sc=screens[0];
      const piece=ids[k++];
      const site=addGifSite('gif',piece,sc.c,sc.S.face,null,bakeScreen);
      if(site)site.kind='gif';
    }
    if(ids[k])placeCrt(ids[k++]);
    if(typeof TT==='object')TT.gifFloor=(TT.tv._sites||[]).filter(s=>(''+s.clip).indexOf('gif:')===0).length;
  }

  function hookArtDraw(){
    if(typeof artDraw!=='function'||artDraw._v0213)return;
    const _ad=artDraw;
    artDraw=function(g,i,f,x,y,w,h){
      const M=typeof ART_META!=='undefined'&&ART_META[i];
      if(M&&M.vid&&GIF_ATLAS&&GIF_ATLAS.complete&&GIF_ATLAS.naturalWidth){
        try{g.drawImage(GIF_ATLAS,M.ax||0,M.ay||0,M.tw||96,M.th||96,x,y,w,h);return true}catch(e){}
      }
      return _ad.apply(this,arguments);
    };
    artDraw._v0213=1;
  }

  function applyManifest(man){
    if(!man||!man.pieces||typeof ART_META==='undefined')return;
    PIECES=man.pieces.filter(function(p){return !p.excluded}).slice();
    BY_ID={};for(const p of PIECES)BY_ID[p.id]=p;
    const have=new Map(ART_META.map((m,i)=>[m.id,i]));
    for(const m of PIECES){
      const rec={
        id:m.id,name:m.name,w:m.w||96,h:m.h||96,n:1,ms:0,row:-1,ox:0,oy:0,
        vid:srcOf(m.file),col:'Motion',collection:m.collection,artist:m.artist,
        credit:m.credit,plaque:m.plaque,by:m.own?'BY COTY LAKE':('BY '+(m.artist||m.collection)),
        ax:m.x,ay:m.y,tw:m.tw||96,th:m.th||96,motion:1,own:!!m.own
      };
      if(have.has(m.id))ART_META[have.get(m.id)]=Object.assign({},ART_META[have.get(m.id)],rec);
      else ART_META.push(rec);
    }
    ART_N=ART_META.length;
    META_ON=1;
    hookArtDraw();
    if(typeof TT!=='undefined'){TT.artN=ART_N;TT.gifN=PIECES.length;TT.gifReady=1}
    const im=new Image();
    im.decoding='async';
    im.onload=()=>{
      GIF_ATLAS=im;
      if(state==='gallery'&&TT.galFilter)try{TT.galFilter()}catch(e){}
      if(typeof titleUI==='function')try{titleUI()}catch(e){}
    };
    im.src=BASE+'thumbs.webp?v='+GIF_V;
    creditsUI();
    if(typeof state!=='undefined'&&state==='play')try{dressGifs()}catch(e){}
    if(typeof titleUI==='function')try{titleUI()}catch(e){}
  }

  function collectList(){
    const own=[], rest=new Set();
    for(const p of PIECES){
      if(p.own){if(!own.includes(p.collection))own.push(p.collection)}
      else rest.add(p.collection);
    }
    return {own, rest:[...rest].sort((a,b)=>a.localeCompare(b))}
  }
  function creditsUI(){
    if(credBuilt||!PIECES.length)return;
    credBuilt=1;
    const {own,rest}=collectList();
    const ownLine=own.length?('Coty Lake — '+own.join(' · ')):'Coty Lake';
    const also=rest.join(' · ');
    const style='color:#00f0ff;font-size:clamp(6px,1.15vw,8px);line-height:1.45;max-width:min(760px,94vw);margin:6px auto 4px;text-align:center;text-shadow:1px 1px 0 #000';
    const html='MOTION WALLS, SCREENS & GALLERY<br><b style="color:#e3b303">'+ownLine+'</b><br>Also credited to each collection / artist:<br><span style="opacity:.92">'+also+'</span>';
    if(!document.getElementById('gifcred')){
      const p=document.createElement('p');
      p.id='gifcred';p.style.cssText=style;p.innerHTML=html;
      const acid=document.getElementById('acidcred');
      const load=document.getElementById('load');
      const lo=document.querySelector('#title .lo');
      const modes=document.querySelector('#title .modes');
      if(acid&&acid.parentNode)acid.parentNode.insertBefore(p, acid.nextSibling);
      else if(load&&load.parentNode)load.parentNode.insertBefore(p, load);
      else if(lo&&lo.parentNode)lo.parentNode.insertBefore(p, lo);
      else if(modes&&modes.parentNode)modes.parentNode.insertBefore(p, modes.nextSibling);
      else {
        const host=document.getElementById('cotys')||document.getElementById('tstats')||document.getElementById('title');
        if(host&&host.parentNode)host.parentNode.insertBefore(p, host.nextSibling);
        else if(host)host.appendChild(p);
      }
    }
    const gal=document.getElementById('gal');
    if(gal&&!document.getElementById('galgif')){
      const g=document.createElement('p');
      g.id='galgif';
      g.style.cssText='color:#00f0ff;font-size:clamp(6px,1.3vw,8px);text-align:center;margin:4px 12px 8px;line-height:1.5';
      g.innerHTML='Motion tiles: <b style="color:#e3b303">'+ownLine+'</b><br>Also: '+also;
      const acid=document.getElementById('galacid');
      if(acid&&acid.parentNode)acid.parentNode.insertBefore(g, acid.nextSibling);
      else{
        const h=gal.querySelector('h1');
        if(h&&h.nextSibling)gal.insertBefore(g,h.nextSibling.nextSibling||h.nextSibling);
        else gal.appendChild(g);
      }
    }
  }

  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      const r=_bf.apply(this,arguments);
      try{dressGifs()}catch(e){console.error('v0213 gif dress',e)}
      return r;
    };
  }
  if(typeof use==='function'){
    const _use=use;
    use=function(){
      try{
        if(typeof ray==='function'&&typeof WSPEC!=='undefined'&&state==='play'){
          const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));
          if(r&&r.d<=1.6&&WSPEC.has(r.i)){
            const S=WSPEC.get(r.i);
            if(S&&S.gif){
              if(typeof galFound==='function'&&S.piece>=0)galFound(S.piece);
              msg(S.credit||'MOTION');
              return;
            }
          }
        }
        // CRT props
        if(typeof props!=='undefined'&&state==='play'){
          for(const q of props){
            if(!q||!q.D||!q.D.gif)continue;
            if(Math.hypot(P.x-q.x,P.y-q.y)>1.4)continue;
            const id=q.D.gif, idx=metaIndex(id);
            if(idx>=0&&typeof galFound==='function')galFound(idx);
            const piece=BY_ID[id];msg((piece&&piece.credit)||'MOTION');
            return;
          }
        }
      }catch(e){}
      return _use.apply(this,arguments);
    };
  }
  if(typeof update==='function'){
    const _upd=update;
    update=function(dt){
      _upd.apply(this,arguments);
      if(state!=='play'||typeof WSPEC==='undefined')return;
      update._gifT=(update._gifT||0)+dt;
      if(update._gifT<0.3)return;
      update._gifT=0;
      try{
        const px=P.x,py=P.y;
        WSPEC.forEach((S,c)=>{
          if(!S||!S.gif||S.piece==null||S.piece<0)return;
          const x=(c%MW)+.5,y=((c/MW)|0)+.5;
          const d=Math.hypot(px-x,py-y);
          if(d<=3.2&&typeof galSeen==='function')galSeen(S.piece);
          if(d<=1.35&&typeof galFound==='function')galFound(S.piece);
        });
      }catch(e){}
    };
  }

  fetch(BASE+'manifest.json?v='+GIF_V).then(r=>r.json()).then(applyManifest).catch(err=>console.error('v0213 gif manifest',err));
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{if(PIECES.length)creditsUI()});

  if(typeof TT==='object'){
    stampVer();
    TT.gif={
      ver:VER, v:GIF_V,
      get pieces(){return PIECES},
      clipForFloor:(f,n)=>pickClips(f,n==null?N_WALL:n),
      dress:dressGifs
    };
  }
})();
