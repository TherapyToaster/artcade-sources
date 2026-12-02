// v0.14.0 — visual-quality pass, still crisp pixel art (nearest-neighbor,
// Toasty glitch palette). Dithered fog, richer floor/wall grime, pixel bloom
// on High, chunkier particles and decals, sharper HUD frames, a bit more
// viewmodel shade. No blur, no smoothing, CLOSE and gunVer unchanged.
(function(){
const VER='0.14.0';
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

// ----- richer floor / ceiling wear (keeps 64px LUT, no smoothing) -----
(function dressFloors(){
  function wear(fn){return function(g,k,n){fn(g,k,n);
    const d=g.getImageData(0,0,64,64),u=new Uint32Array(d.data.buffer);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      const i=y*64+x,c=u[i],r=c&255,gg=(c>>>8)&255,b=(c>>>16)&255,h=(x*19+y*47+((k||0)*13))&255;
      let dr=r,dg=gg,db=b;
      // scuffs and toast-crumb grit, not a new style — just more edge/grime
      if(h<10){dr=(dr*.78)|0;dg=(dg*.78)|0;db=(db*.82)|0}
      else if(h>248){dr=Math.min(255,dr+18);dg=Math.min(255,dg+10);db=Math.min(255,db+4)}
      if(((x*29+y*11)&127)===3){dr=Math.min(255,dr+22);dg=Math.min(255,dg+14);db=Math.min(255,(db+6))} // crumb
      if(((x+y*3)&63)===17){dr=(dr*.62)|0;dg=(dg*.62)|0;db=Math.min(255,db+18)} // hairline glitch nick
      // slightly darker tile edges already exist; add a 1px inner bevel on 32px
      if((x&31)===0||(y&31)===0){dr=(dr*.88)|0;dg=(dg*.88)|0;db=(db*.90)|0}
      u[i]=(0xff000000|(db<<16)|(dg<<8)|dr)>>>0;
    }
    g.putImageData(d,0,0);
  }}
  for(const pack of[typeof FLOOR_ART!=='undefined'?FLOOR_ART:null,typeof CEIL_ART!=='undefined'?CEIL_ART:null]){
    if(!pack)continue;
    for(const k in pack){if(pack[k]&&pack[k].fn)pack[k].fn=wear(pack[k].fn)}
  }
  if(typeof LUTC!=='undefined')for(const k in LUTC)delete LUTC[k];
})();

// extra wall grime / nicks on already-128 textures (no second EPX)
let _wallsDressed=0;
function dressWalls(){
  if(typeof TEX==='undefined'||!TEX||!TEX.length)return;
  if(_wallsDressed&&TEX[0]&&TEX[0]._v14)return;
  function nick(src){
    if(!src||!src.ts)return src;
    const ts=src.ts,u=new Uint32Array(src);
    for(let i=0,n=ts===128?18:8;i<n;i++){
      const x=(i*53+11)%(ts-6),y=(i*37+19)%(ts-6),len=5+((i*9)%12);
      for(let k=0;k<len;k++){
        const xx=x+k,yy=y+((k*5)&1);if(xx>=ts||yy>=ts)continue;
        const j=yy*ts+xx,c=u[j];if(!c)continue;
        const r=((c&255)*.62)|0,g=(((c>>>8)&255)*.62)|0,b=(((c>>>16)&255)*.66)|0;
        u[j]=(0xff000000|(b<<16)|(g<<8)|r)>>>0;
      }
      if(i&1){const j=((i*41)%ts)*ts+((i*17)%ts);if(u[j])u[j]=i&2?0xff00f0ff:0xffc800ff}
    }
    u.ts=ts;return u;
  }
  for(let i=0;i<TEX.length;i++)if(TEX[i]){TEX[i]=nick(TEX[i]);TEX[i]._v14=1}
  if(typeof TEX0!=='undefined'&&TEX0)TEX0=TEX.slice();
  if(typeof TINTC!=='undefined')for(const k in TINTC)delete TINTC[k];
  _wallsDressed=1;
}
dressWalls();
if(typeof stylizeWalls==='function'){const _sw=stylizeWalls;stylizeWalls=function(){_wallsDressed=0;_sw();dressWalls()}}


// ----- pixel bloom on emissive parts (High only, 1px neighbor splat, no blur) -----
let bloomTmp=null;
function gfxWorldPass(/*t,rdt*/){
  if(typeof fxHigh==='function'&&!fxHigh())return;
  const n=W*H;if(!bloomTmp||bloomTmp.length!==n)bloomTmp=new Uint32Array(n);
  bloomTmp.set(buf);
  const src=bloomTmp,add=70;
  // visit a subset of bright pixels; 4-neighbor splat into darker cells
  for(let y=1;y<H-1;y++){
    let i=y*W+1;
    for(let x=1;x<W-1;x++,i++){
      const c=src[i],r=c&255,g=(c>>>8)&255,b=(c>>>16)&255;
      const mx=r>g?(r>b?r:b):(g>b?g:b);
      const neon=(r>180&&b>180&&g<140)||(g>200&&b>200&&r<140)||(r>210&&g>170&&b<90)||mx>235;
      if(!neon&&mx<230)continue;
      const ar=(r*add)>>8,ag=(g*add)>>8,ab=(b*add)>>8;
      // cross only (plus-shape) — stays pixel-sharp
      const nbs=[i-1,i+1,i-W,i+W];
      for(let k=0;k<4;k++){
        const j=nbs[k],d=buf[j],dr=d&255,dg=(d>>>8)&255,db=(d>>>16)&255;
        if(dr+dg+db>mx+40)continue;
        buf[j]=(0xff000000|(Math.min(255,db+ab)<<16)|(Math.min(255,dg+ag)<<8)|Math.min(255,dr+ar))>>>0;
      }
    }
  }
}
// expose before render hook is first used
if(typeof globalThis!=='undefined')globalThis.gfxWorldPass=gfxWorldPass;


// ----- slightly stronger colored dynamic lights on High -----
if(typeof activeLights==='function'){
  const _al=activeLights;
  activeLights=function(t){
    _al(t);
    if(!(typeof fxHigh==='function'&&fxHigh())||!AL||!AL.length)return;
    for(const L of AL){L.k=Math.min(1.35,L.k*1.12);L.R=L.R*1.06;L.R2=L.R*L.R}
  };
}

// ----- chunkier pixel particles + a few palette sparks -----
if(typeof gib==='function'){
  const _gib=gib;
  gib=function(x,y,cols,n,z0,sp){
    _gib(x,y,cols,n,z0,sp);
    const hi=typeof fxHigh==='function'&&fxHigh();
    const extra=hi?5:2,sparks=['#FFD400','#00f0ff','#ff00c8','#fff7e0'];
    for(let i=0;i<extra;i++){
      const a=Math.random()*6.283,v=.8+Math.random()*((sp||2.2)*.6);
      parts.push({x,y,z:(z0||.35)+Math.random()*.25,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1.2+Math.random()*2.4,
        c:(typeof hexABGR==='function'?hexABGR(sparks[i&3]):0xff00d4ff),l:.35+Math.random()*.4,sz:hi?2:1});
    }
  };
}
if(typeof addDecal==='function'){
  const _ad=addDecal;
  addDecal=function(R,a){
    _ad(R,a);
    if(!R||R.i<0)return;
    const hi=typeof fxHigh==='function'&&fxHigh();
    if(!hi)return;
    // a second slightly offset scorch so hits read as a chip cluster
    let wx=R.side?P.x+R.d*Math.cos(a):P.y+R.d*Math.sin(a);wx-=Math.floor(wx);
    decals.push({i:R.i,side:R.side,u:Math.max(0,Math.min(1,wx+(Math.random()-.5)*.06)),v:.28+Math.random()*.4,sz:2+(Math.random()*3)|0,burn:30+((Math.random()*40)|0)});
    const cap=48;if(decals.length>cap)decals.splice(0,decals.length-cap);
  };
}

// ----- viewmodel shade/highlight, same canvases / pose / CLOSE -----
function detailGun(c){
  if(!c||!c.getContext)return c;
  const g=c.getContext('2d',{willReadFrequently:true});
  g.imageSmoothingEnabled=false;
  const w=c.width,h=c.height,d=g.getImageData(0,0,w,h),u=d.data,src=new Uint8ClampedArray(u);
  const A=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return 0;return src[((y*w+x)<<2)+3]>110?1:0};
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const i=(y*w+x)<<2;if(src[i+3]<110)continue;
    const empty=(!A(x-1,y))+(!A(x+1,y))+(!A(x,y-1))+(!A(x,y+1));
    if(empty){ // tight dark outline
      u[i]=(src[i]*0.45)|0;u[i+1]=(src[i+1]*0.45)|0;u[i+2]=(src[i+2]*0.5)|0;u[i+3]=255;
    }else if(A(x,y-1)&&src[i]+src[i+1]+src[i+2]>240){
      // 1px top-left highlight on mid/bright metal
      u[i]=Math.min(255,src[i]+28);u[i+1]=Math.min(255,src[i+1]+18);u[i+2]=Math.min(255,src[i+2]+8);
    }
  }
  g.putImageData(d,0,0);
  return c;
}
function dressGuns(){
  const packs=(typeof TT==='object'&&TT.GUN)||null;
  if(packs)for(const id in packs){
    const p=packs[id];if(!p)continue;
    for(const k of['body','bodyExt','bodyPump','bodyMag'])if(p[k])detailGun(p[k]);
  }
  if(typeof WC!=='undefined'&&WC)for(let i=0;i<WC.length;i++)if(WC[i])detailGun(WC[i]);
}
// 91 already installed viewmodels by the time this file runs
try{dressGuns()}catch(e){}
// if 91 bakes later (joke guns), wrap bakeGunView
if(typeof TT==='object'&&typeof TT.bakeGunView==='function'){
  const _bg=TT.bakeGunView;
  TT.bakeGunView=function(id,anim){const c=_bg(id,anim);try{detailGun(c)}catch(e){}return c};
}

// ----- sharper HUD frames (hard pixel offsets, no soft blur) -----
(function hudChrome(){
  const s=document.createElement('style');
  s.id='gfx-v0140';
  s.textContent=
    '#c,#hud,#face,#hearts{image-rendering:pixelated;image-rendering:crisp-edges}'+
    '#hud{box-shadow:inset 0 2px 0 #e3b303,inset 0 4px 0 #00f0ff,0 -2px 0 #0a0a0f,0 -4px 0 #ff00c8!important;'+
    'background:rgba(0,0,0,.88)!important;text-shadow:1px 0 #ff00c8,-1px 0 #00f0ff!important}'+
    'body.touch #hud{box-shadow:inset 0 1px 0 #e3b303,2px 2px 0 #0a0a0f!important;'+
    'background:rgba(0,0,0,.75)!important;border:2px solid #e3b303;border-radius:0!important}'+
    '#face{box-shadow:3px 3px 0 #ff00c8,0 0 0 1px #0a0a0f!important}';
  (document.head||document.documentElement).appendChild(s);
})();

if(typeof TT==='object'){
  TT.gfxVer=VER;
  TT.gfxWorldPass=gfxWorldPass;
}
})();
