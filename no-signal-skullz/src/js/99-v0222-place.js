// v0.22.2 — placement rules: nothing floats, nothing sits in a wall, wall art only on real wall faces.
//  * Sprites stand on the floor: each texture's lowest opaque row is anchored to the floor (props, walkers, corpses, bosses).
//  * Hanging lamps hang from a real ceiling (top of the cord touches it); no ceiling -> no lamp.
//  * Wall art (WSPEC) must sit on a solid cell and face an open N4 neighbour; never on breakable/secret/locked walls.
//  * No billboard art, freestanding panels, loose pipes; desks get a monitor ON the desk; the perched skull sits on a post.
//  * Props / pickups / enemies inside walls are moved to the nearest open cell (or dropped).
(function(){
  const VER='0.22.2';
  const N4=[[1,0],[-1,0],[0,1],[0,-1]];
  const BAN=new Set(['tvboard','glassp','sign','elevdoor','stair','pipe','monitor']);
  const BB=new WeakMap();
  function bounds(T){
    if(!T||!T.length)return null;let b=BB.get(T);if(b)return b;
    const tw=T.tw||T.ts||Math.round(Math.sqrt(T.length)),th=T.th||T.ts||tw;let top=-1,bot=-1;
    for(let y=0;y<th&&top<0;y++)for(let x=0;x<tw;x++)if(T[y*tw+x]>>>24){top=y;break}
    for(let y=th-1;y>=0&&bot<0;y--)for(let x=0;x<tw;x++)if(T[y*tw+x]>>>24){bot=y;break}
    b={tw,th,top,bot};BB.set(T,b);return b;
  }
  function cellAt(x,y){return (y|0)*MW+(x|0)}
  function solidXY(x,y){x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0}
  function ceilAt(c){
    if(typeof CUR!=='object'||!CUR||!CUR.ceil)return false;
    if(CUR.mode===2)return false;
    if(CUR.mode===1&&CUR.SM&&CUR.SM[c])return false;
    if(typeof boss==='object'&&boss&&boss.B)return false; // arenas: keep the sky/ceiling art clean of fixtures
    return true;
  }
  function flyer(o){const D=o.D||{};return !!(D.bob||D.fly||D.ai==='hover')}
  // z offset for a sprite so its feet touch the floor (or its top touches the ceiling for hanging lamps)
  function spriteZ(o,T,s){
    const b=bounds(T);if(!b||b.bot<0)return 0;
    const D=o.D||{};
    if(o.prop||o.k){
      if(D.lamp&&!o.fallen&&!o.gone)return (typeof WALLH!=="undefined"?WALLH:1)-s*(b.th-b.top)/b.th; // cord top flush with the ceiling
    }else if(flyer(o)&&o.t!=='boss')return 0;
    if(o.hp<=0&&!o.prop)return -(b.th-1-b.bot)/b.th*s; // corpse
    return -(b.th-1-b.bot)/b.th*s;
  }
  SPRZ=spriteZ;
  TT.spriteZ=spriteZ;TT.spriteBounds=bounds;

  // ---------- art ----------
  function T64(){const t=new Uint32Array(64*64);t.ts=64;return t}
  const rgb=(r,g,b)=>(0xff000000|(b<<16)|(g<<8)|r)>>>0;
  function mkPost(){
    const t=T64(),c1=rgb(92,96,108),c2=rgb(70,73,84),c3=rgb(120,126,138),Y=rgb(255,212,0),K=rgb(20,20,24);
    for(let y=6;y<64;y++)for(let x=23;x<41;x++)t[y*64+x]=x<26?c3:x>37?c2:c1;
    for(let y=58;y<64;y++)for(let x=19;x<45;x++)t[y*64+x]=c2;           // foot
    for(let y=0;y<6;y++)for(let x=18;x<46;x++)t[y*64+x]=(((x+y)>>2)&1)?Y:K; // hazard cap the skull sits on
    for(let y=14;y<56;y+=10)for(let x=24;x<40;x++)t[y*64+x]=c2;          // seams
    return t;
  }
  function mkDeskMon(){
    const D=SPR.desk,M=SPR.monitor;if(!D||!M)return null;
    const bd=bounds(D),bm=bounds(M);const t=new Uint32Array(D.length);t.set(D);t.ts=D.ts||64;
    const tw=t.ts,mw=M.ts||64;
    // monitor scaled to ~55%, its stand foot on the desk top
    const sc=.55,mH=(bm.bot-bm.top+1),dstH=Math.round(mH*sc),y1=bd.top+2,y0=y1-dstH;
    let ml=mw,mr=0;for(let y=bm.top;y<=bm.bot;y++)for(let x=0;x<mw;x++)if(M[y*mw+x]>>>24){if(x<ml)ml=x;if(x>mr)mr=x}
    const srcW=mr-ml+1,dstW=Math.round(srcW*sc),x0=Math.round(tw/2-dstW/2)+3;
    for(let y=0;y<dstH;y++)for(let x=0;x<dstW;x++){const sx=ml+((x/sc)|0),sy=bm.top+((y/sc)|0);const c=M[sy*mw+sx];if(c>>>24){const yy=y0+y;if(yy>=0&&yy<tw)t[yy*tw+x0+x]=c}}
    return t;
  }
  function installArt(){
    if(typeof SPR!=='object'||typeof PROPS!=='object')return;
    if(!SPR.perchPost)SPR.perchPost=mkPost();
    PROPS.perchPost={spr:'perchPost',s:.44,solid:1,r:.24,perchPost:1,top:.44};
    if(!SPR.deskmon){const t=mkDeskMon();if(t)SPR.deskmon=t}
    if(SPR.deskmon&&PROPS.desk)PROPS.deskmon=Object.assign({},PROPS.desk,{spr:'deskmon'});
    if(PROPS.lamp)PROPS.lamp.hang=1;
  }
  installArt();

  // ---------- validation ----------
  const STATS={wspecDropped:0,propsDropped:0,propsMoved:0,entsMoved:0,pickMoved:0,lampsDropped:0};
  function nearestOpen(x,y,maxR){
    const cx=x|0,cy=y|0;let best=null,bd=1e9;
    for(let r=1;r<=maxR;r++){for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;
      const nx=cx+dx,ny=cy+dy;if(nx<1||ny<1||nx>=MW-1||ny>=MH-1||map[ny*MW+nx])continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[nx+.5,ny+.5]}}
      if(best)return best}
    return null;
  }
  function dropProp(q){q.gone=1;if(typeof lights!=='undefined'){for(let i=lights.length-1;i>=0;i--)if(lights[i].src===q)lights.splice(i,1)}STATS.propsDropped++}
  function breakable(c){
    return (typeof secretSet!=='undefined'&&secretSet&&secretSet.has&&secretSet.has(c))||(typeof wallHPAt==='function'&&wallHPAt(c))||(typeof lockedAt==='function'&&lockedAt(c))||!!(TT.wallKind&&TT.wallKind[c]);
  }
  const ARTK=['art','gal','video','gif','screen','acid','tv','piece','nft','pieces','collage'];
  const isArt=S=>S&&ARTK.some(k=>S[k]!=null&&S[k]!==false&&S[k]!==0);
  function liftCell(c){const L=window.LIFT;return !!(L&&L.cabs&&L.cabs.some(k=>k.D===c||k.C===c||(k.walls||[]).includes(c)))}
  function validWSPEC(){
    if(typeof WSPEC==='undefined'||!WSPEC)return;
    for(const[c,S]of [...WSPEC]){
      if(!S||S.lift||liftCell(c))continue;
      const isDoor=(c===exitAt||c===cursedAt||c===insiderAt);
      if(isDoor)continue;
      if(S.exitDoor){WSPEC.delete(c);STATS.wspecDropped++;continue} // stale exit spec (door moved)
      const x=c%MW,y=(c/MW)|0;
      if(!map[c]){if(typeof OPENING!=='undefined'&&OPENING.has(c))continue;WSPEC.delete(c);STATS.wspecDropped++;continue}
      let ok=false;for(const[dx,dy]of N4){const j=(y+dy)*MW+x+dx;if(j===S.face&&!solidXY(x+dx,y+dy)){ok=true;break}}
      if(!ok||(isArt(S)&&breakable(c))){WSPEC.delete(c);STATS.wspecDropped++}
    }
  }
  function validProps(){
    if(typeof props==='undefined')return;
    for(const q of props){
      if(!q||q.gone)continue;const D=q.D||{};const k=q.k||D.spr;
      if(BAN.has(k)||D.billboard){dropProp(q);continue}
      if(D.lamp&&!ceilAt(cellAt(q.x,q.y))){dropProp(q);STATS.lampsDropped++;continue}
      if(solidXY(q.x,q.y)){const n=nearestOpen(q.x,q.y,2);if(n&&!D.solid){q.x=n[0];q.y=n[1];STATS.propsMoved++}else dropProp(q)}
    }
    if(typeof pickups!=='undefined')for(const p of pickups){if(solidXY(p.x,p.y)){const n=nearestOpen(p.x,p.y,3);if(n){p.x=n[0];p.y=n[1];STATS.pickMoved++}}}
    if(typeof ents!=='undefined')for(const e of ents){if(e.hp>0&&solidXY(e.x,e.y)){const n=nearestOpen(e.x,e.y,3);if(n){e.x=n[0];e.y=n[1];if(e.hx!=null){e.hx=n[0];e.hy=n[1]}STATS.entsMoved++}}
      if(e.D&&e.D.ai==='hover'&&e.hp>0){e.hp=0;e.gone=1}}
    if(typeof ents!=='undefined'){for(let i=ents.length-1;i>=0;i--)if(ents[i]&&ents[i].gone&&ents[i].D&&ents[i].D.ai==='hover')ents.splice(i,1)}
  }
  function reachFix(){
    if(typeof ents==='undefined'||!P)return;
    const n=MW*MH,d=new Int32Array(n).fill(-1),s0=cellAt(P.x,P.y);if(s0<0||s0>=n)return;
    const open=i=>!map[i]||(typeof secretSet!=='undefined'&&secretSet&&secretSet.has&&secretSet.has(i));
    const q=[s0];d[s0]=0;
    for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(const[dx,dy]of N4){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;const j=ny*MW+nx;if(d[j]>=0||!open(j))continue;d[j]=0;q.push(j)}}
    const fix=o=>{const c=cellAt(o.x,o.y);if(d[c]>=0)return;let best=null,bd=1e9;for(const j of q){if(map[j])continue;const dd=Math.hypot(j%MW+.5-o.x,((j/MW)|0)+.5-o.y);if(dd<bd&&dd>1.5){bd=dd;best=j}}
      if(best!=null){o.x=best%MW+.5;o.y=((best/MW)|0)+.5;if(o.hx!=null){o.hx=o.x;o.hy=o.y}STATS.entsMoved++}};
    for(const e of ents)if(e.hp>0&&e.t!=='boss'&&!e.post)fix(e);
  }
  function validate(){try{validProps();validWSPEC();reachFix()}catch(e){console.error('v0222 validate',e)}}
  TT.placeValidate=validate;TT.placeStats=STATS;

  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){installArt();const r=_bf.apply(this,arguments);validate();pend=[.3,1.2,3];tAcc=0;return r};
  }
  let pend=[],tAcc=0;
  // critters keep a body-width off the walls; late passes catch art that other modules mount after the build
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){
      const r=_up.apply(this,arguments);
      try{
        if(pend.length){tAcc+=dt;if(tAcc>=pend[0]){pend.shift();validate()}}
        if(typeof props!=='undefined'&&typeof map!=='undefined')for(const q of props){
          if(q.gone||!q.wander)continue;const m=.2;
          if(solidXY(q.x-m,q.y)){q.x=(q.x|0)+m+.001;q.vx=Math.abs(q.vx||0)}
          if(solidXY(q.x+m,q.y)){q.x=(q.x|0)+1-m-.001;q.vx=-Math.abs(q.vx||0)}
          if(solidXY(q.x,q.y-m)){q.y=(q.y|0)+m+.001;q.vy=Math.abs(q.vy||0)}
          if(solidXY(q.x,q.y+m)){q.y=(q.y|0)+1-m-.001;q.vy=-Math.abs(q.vy||0)}
        }
      }catch(e){}
      return r;
    };
  }
  // ---- desktop 360-row tier governor: if frames run slow at 360 rows, drop to 300 for this floor ----
  const GOV={acc:0,n:0,slow:0};
  if(typeof update==='function'){
    const _u2=update;
    update=function(dt){const r=_u2.apply(this,arguments);
      try{if(state==='play'&&H===UHI_H&&!TT.lowRes){GOV.acc+=dt;GOV.n++;if(GOV.n>=90){const avg=GOV.acc/GOV.n;GOV.acc=0;GOV.n=0;GOV.slow=avg>1/52?GOV.slow+1:0;if(GOV.slow>=2){TT.lowRes=true;TT.govDropped=(TT.govDropped||0)+1;fitRes()}}}}catch(e){}
      return r};
  }
  if(typeof buildFloor==='function'){
    const _b2=buildFloor;
    buildFloor=function(){const r=_b2.apply(this,arguments);try{if(TT.lowRes&&TT.govDropped){TT.lowRes=false;GOV.acc=0;GOV.n=0;GOV.slow=0;fitRes()}}catch(e){}return r};
  }
  window._v0222place=VER;
})();
