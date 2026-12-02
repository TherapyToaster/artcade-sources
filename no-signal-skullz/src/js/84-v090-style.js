// =====================================================================
// v0.9.0 CRYPT-STYLE ART — crisp pixel art, dark ink outlines, 4-tone
// shading, Bayer dither, glitch accents. Sprites/walls at 128 (bosses
// 192). High internal res 480x300 (Hor+ up to 672); Low stays 320x200.
// Coty atlas paintings are EPX-upscaled only (not redrawn).
// =====================================================================
// early: keep SH in sync even if a resize fires while this file is still stylizing
RES_HOOKS.push(k=>{if(k!='res')return;SH=H/2;if(typeof LAST_H!=='undefined'&&LAST_H!==H){for(const id in SKYC)delete SKYC[id];LAST_H=H}if(CUR){CUR.ro=new Int16Array(SH);if(CUR.L&&CUR.L.sky&&CUR.mode)CUR.sky=buildSky(CUR.L.sky)}});
if(typeof fxHigh==='function'){fitRes();SH=H/2;}
const INK='#0b0a0f',ANIM={};
function hex2rgb(h){h=(''+h).replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);return[n>>16&255,n>>8&255,n&255]}
function rgb2hex(r,g,b){return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function mixHex(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(...A.map((v,i)=>Math.round(v+(B[i]-v)*t)))}
const RAMPC={};function ramp(c){return RAMPC[c]||(RAMPC[c]=[mixHex(c,'#1a0b2e',.6),mixHex(c,'#2a1240',.3),c,mixHex(c,'#fff6d8',.45)])}
const U32C={};function u32(hex){if(typeof hex=='number')return hex;let v=U32C[hex];if(v===undefined){const[r,g,b]=hex2rgb(hex);v=U32C[hex]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}return v}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
class PB{constructor(w,h){this.w=w;this.h=h;this.d=new Uint32Array(w*h)}
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this.d[y*this.w+x]=u32(c)}
 get(x,y){return x<0||y<0||x>=this.w||y>=this.h?0:this.d[y*this.w+x]}
 rect(x,y,w,h,c){const v=u32(c);for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)this.set(i,j,v)}
 ell(cx,cy,rx,ry,col,o={}){const V=(Array.isArray(col)?col:ramp(col)).map(u32),lx=o.lx??-.45,ly=o.ly??-.62;
  for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;
   if(o.clip&&!o.clip(x,y))continue;if(o.flat){this.set(x,y,V[o.tone??2]);continue}
   const nz=Math.sqrt(1-d);const L=lx*nx+ly*ny+.6*nz+BAYER[(y&3)*4+(x&3)]*.18+(o.bias||0);this.set(x,y,V[L>.8?3:L>.36?2:L>.02?1:0])}}
 box(x,y,w,h,col,r=0,o={}){const V=(Array.isArray(col)?col:ramp(col)).map(u32);x=Math.round(x);y=Math.round(y);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(r){const qx=i<r?r-i-.5:i>=w-r?i-(w-r)+.5:0,qy=j<r?r-j-.5:j>=h-r?j-(h-r)+.5:0;if(qx*qx+qy*qy>r*r)continue}
   if(o.flat){this.set(x+i,y+j,V[o.tone??2]);continue}
   const ty=j/Math.max(1,h-1),tx=i/Math.max(1,w-1);let L=.62-ty*.95-(tx-.5)*.4+BAYER[((y+j)&3)*4+((x+i)&3)]*.22+(o.bias||0);if(j==0&&!o.notop)L=1;
   this.set(x+i,y+j,V[L>.82?3:L>.2?2:L>-.28?1:0])}}
 line(x0,y0,x1,y1,c,w=1){const v=u32(c),n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;
  for(let a=0;a<w;a++)for(let b=0;b<w;b++)this.set(Math.floor(x-(w-1)/2+a),Math.floor(y-(w-1)/2+b),v)}}
 outline(c=INK,diag=false){const v=u32(c),W=this.w,H=this.h,d=this.d,o=new Uint32Array(d);const A=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&d[j*W+i]!==0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(d[y*W+x])continue;if(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)||(diag&&(A(x+1,y+1)||A(x-1,y-1)||A(x+1,y-1)||A(x-1,y+1))))o[y*W+x]=v}this.d=o}
 tear(y,h,dx){const W=this.w;for(let j=y;j<y+h&&j<this.h;j++){const row=this.d.slice(j*W,j*W+W);for(let i=0;i<W;i++){const s=i-dx;this.d[j*W+i]=s>=0&&s<W?row[s]:0}}}
 rgbSplit(dx=2){const W=this.w,H=this.h,s=this.d.slice(),o=new Uint32Array(s.length);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,r=s[y*W+Math.min(W-1,x+dx)],b=s[y*W+Math.max(0,x-dx)],c=s[i];
   const A=Math.max(c>>>24,r>>>24,b>>>24);if(!A)continue;o[i]=(A<<24|((b>>>16)&255)<<16|(c>>>8&255)<<8|(r&255))>>>0}this.d=o}
 canvas(){const c=mk(this.w,this.h),g=c.getContext('2d'),id=g.createImageData(this.w,this.h);new Uint32Array(id.data.buffer).set(this.d);g.putImageData(id,0,0);return c}}
function autoShade(P,skip){const W=P.w,H=P.h,d=P.d,o=new Uint32Array(d),ink=u32(INK);const hexOf=v=>rgb2hex(v&255,v>>8&255,v>>16&255);const cache={};
 const R=v=>cache[v]||(cache[v]=ramp(hexOf(v)).map(u32));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=d[y*W+x];if(!v||v===ink||(skip&&skip(v)))continue;const up=P.get(x,y-1),lf=P.get(x-1,y),dn=P.get(x,y+1),rt=P.get(x+1,y),dn2=P.get(x,y+2);
  if(up!==v&&(up===0||up===ink||lf!==v))o[y*W+x]=R(v)[3];else if(dn!==v||(rt!==v&&(rt===0||rt===ink)))o[y*W+x]=R(v)[1];else if(dn2!==v&&(dn2===0||dn2===ink))o[y*W+x]=R(v)[1]}P.d=o}
function epx2(P){const W=P.w,H=P.h,Q=new PB(W*2,H*2),at=(x,y)=>P.get(x,y);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const p=at(x,y),A=at(x,y-1),B=at(x+1,y),C=at(x-1,y),D=at(x,y+1);let a=p,b=p,c=p,d=p;
  if(C===A&&C!==D&&A!==B)a=A;if(A===B&&A!==C&&B!==D)b=B;if(D===C&&D!==B&&C!==A)c=C;if(B===D&&B!==A&&D!==C)d=D;
  if(!p){a=b=c=d=0}Q.set(x*2,y*2,a);Q.set(x*2+1,y*2,b);Q.set(x*2,y*2+1,c);Q.set(x*2+1,y*2+1,d)}return Q}
function hdCanvas(c,opt={}){const w=c.width,h=c.height,g=c.getContext('2d'),id=g.getImageData(0,0,w,h),P=new PB(w,h),u=new Uint32Array(id.data.buffer);
 for(let i=0;i<u.length;i++)P.d[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0;
 let Q=opt.epx===false?P:epx2(P);if(opt.shade!==false)autoShade(Q);if(opt.ink)Q.outline(INK,!!opt.diag);
 if(opt.glitch)for(let i=0;i<opt.glitch;i++)Q.tear((i*37+13)%Math.max(1,Q.h-3),1+i%2,(i&1?4:-5));
 if(opt.split)Q.rgbSplit(opt.split);return Q}
function texFromPB(Q){const u=new Uint32Array(Q.d);u.ts=Q.w;return u}
function texFromCanvas(c,opt){return texFromPB(hdCanvas(c,opt))}
function poseCan(fn,pose){const c=mk(64,64),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;g.save();
 if(pose==='w0'){g.translate(32,64);g.transform(1,0,.1,1,0,0);g.translate(-32,-62)}
 else if(pose==='w1'){g.translate(32,64);g.transform(1,0,-.1,1,0,0);g.translate(-32,-63)}
 else if(pose==='atk'){g.translate(32,32);g.scale(1.08,.94);g.translate(-32,-36)}
 else if(pose==='hurt'){g.translate(3,1)}
 else if(pose==='idle1'){g.translate(0,2)}
 else if(pose==='side'){g.translate(32,0);g.scale(.7,1);g.translate(-32,0)}
 else if(pose==='back'){g.translate(32,0);g.scale(-1,1);g.translate(-32,0)}
 else if(pose==='dead'){g.translate(32,58);g.rotate(1.15);g.scale(1,.55);g.translate(-32,-40)}
 fn(g);g.restore();
 if(pose==='hurt'){const d=g.getImageData(0,0,64,64);for(let i=0;i<d.data.length;i+=4)if(d.data[i+3]>110){d.data[i]=Math.min(255,d.data[i]+70);d.data[i+1]=(d.data[i+1]*.55)|0;d.data[i+2]=(d.data[i+2]*.55)|0}g.putImageData(d,0,0)}
 if(pose==='back'){g.fillStyle='rgba(10,8,16,.45)';g.fillRect(18,14,28,28)}
 return c}
function makeAnim(key,fn,opt={}){const hd=p=>texFromCanvas(poseCan(fn,p),{shade:true,ink:opt.ink!==false,diag:true,glitch:opt.glitch||0,split:opt.split||0});
 const idle=[hd(0),hd('idle1')],walk=[hd('w0'),hd('w1')],atk=[hd('atk')],hurt=[hd('hurt')],dead=[hd('dead')],side=hd('side'),back=hd('back');
 ANIM[key]={idle,walk,atk,hurt,dead,side,back};SPR[key]=idle[0];return ANIM[key]}

// ---------- hand-painted 128 signature sprites ----------
function paintToaster(pose){const P=new PB(128,128),ox=pose==='w0'?-5:pose==='w1'?5:pose==='hurt'?4:0,oy=pose==='idle1'?3:pose==='atk'?-8:pose==='dead'?18:0;
 const body='#c8c0c8',slot='#1a1018',toast='#c8862a',band='#FFD400';
 if(pose!=='dead'){P.ell(64+ox,22+oy,22,8,'#fff7a0',{bias:.2});P.ell(64+ox,22+oy,14,5,'#FFD400')}
 P.box(18+ox,40+oy,92,68,body,10);P.box(28+ox,32+oy,24,16,slot,3);P.box(76+ox,32+oy,24,16,slot,3);
 const pop=pose==='atk'?14:4;P.box(30+ox,20+oy-pop,20,18,toast,4);P.box(78+ox,20+oy-pop,20,18,toast,4);
 P.box(20+ox,62+oy,88,16,band,0);P.rect(22+ox,78+oy,84,3,u32('#e3b303'));
 P.box(22+ox,48+oy,10,8,'#ff0040',1);P.box(96+ox,48+oy,10,8,'#ff0040',1);
 P.box(14+ox,70+oy,10,16,'#55505a',2);P.box(24+ox,104+oy,18,10,'#333',2);P.box(86+ox,104+oy,18,10,'#333',2);
 if(pose==='hurt'||pose==='atk'){P.rect(8,50+oy,6,4,u32('#00f0ff'));P.rect(114,80+oy,8,3,u32('#ff00c8'))}
 P.outline(INK,true);if(pose==='hurt')P.rgbSplit(3);if(pose==='dead'||pose==='atk')P.tear(60,3,6);return texFromPB(P)}
function paintSkull(pose,kind){const P=new PB(128,128),ox=pose==='w0'?-4:pose==='w1'?4:pose==='hurt'?3:0,oy=pose==='idle1'?2:pose==='atk'?-6:pose==='dead'?16:0;
 const base=kind==='gold'?'#FFD400':kind==='crystal'?'#cbbcd9':kind==='minion'?'#e070c8':'#cbbcd9';
 if(kind==='king'||kind==='gold'){P.tri=P.tri;P.line(28+ox,28+oy,32+ox,4+oy,base,3);P.line(32+ox,4+oy,46+ox,20+oy,base,3);P.line(64+ox,2+oy,80+ox,20+oy,base,3);P.line(96+ox,4+oy,100+ox,28+oy,base,3)}
 P.ell(64+ox,58+oy,36,32,base);P.ell(64+ox,86+oy,22,18,base,{bias:-.1});
 P.ell(48+ox,54+oy,8,10,kind==='minion'?'#ff00c8':'#1a0a18',{flat:1});P.ell(80+ox,54+oy,8,10,kind==='minion'?'#ff00c8':'#1a0a18',{flat:1});
 P.ell(50+ox,52+oy,3,3,'#fff',{flat:1});P.ell(82+ox,52+oy,3,3,'#fff',{flat:1});
 P.rect(56+ox,78+oy,16,4,u32('#1a0a18'));P.rect(44+ox,86+oy,4,10,u32('#1a0a18'));P.rect(60+ox,86+oy,4,10,u32('#1a0a18'));P.rect(80+ox,86+oy,4,10,u32('#1a0a18'));
 if(kind==='crystal'){P.rect(36+ox,40+oy,6,6,u32('#00f0ff'));P.rect(90+ox,70+oy,5,5,u32('#ff00c8'))}
 if(pose==='atk'){P.rect(20,30,8,3,u32('#00f0ff'));P.rect(100,40,8,3,u32('#ff00c8'))}
 P.outline(INK,true);if(pose==='hurt')P.rgbSplit(3);if(kind==='hallu'||kind==='glitchling'){P.rgbSplit(4);P.tear(50,2,8)}
 return texFromPB(P)}
// PB has no tri helper used above as lines — fine for crown.

function handSet(kind){const poses=['idle','idle1','w0','w1','atk','hurt','dead','side','back'];
 const map={};for(const p of poses)map[p]=kind==='toaster'?paintToaster(p):paintSkull(p,kind);
 const A={idle:[map.idle,map.idle1],walk:[map.w0,map.w1],atk:[map.atk],hurt:[map.hurt],dead:[map.dead],side:map.side,back:map.back};
 return A}

// ---------- apply sprite pass ----------
const SPR_KEYS=Object.keys(SPR);
const HAND={toaster:'toaster',skull:'bad',minion:'minion',glitchling:'glitchling',hallu:'hallu',fakecrew:'gold',antenna:'crystal',crumbling:'bad'};
SKZ_LAZY.defer('styleSprites',(()=>{const SPRK0=Object.keys(SPR),SPRITES0=Object.assign({},SPRITES);return function styleSprites(){const SPRITES=SPRITES0;
  // signature hand sets
  const toasterA=handSet('toaster');ANIM.toaster=toasterA;SPR.toaster=toasterA.idle[0];
  const skullA=handSet('bad');ANIM.skull=skullA;SPR.skull=skullA.idle[0];
  const minA=handSet('minion');ANIM.minion=minA;SPR.minion=minA.idle[0];
  const gliA=handSet('glitchling');ANIM.glitchling=gliA;SPR.glitchling=gliA.idle[0];
  const halA=handSet('hallu');ANIM.hallu=halA;SPR.hallu=halA.idle[0];
  // remaining enemy / prop / pickup painters via pose+hdify
  const skip=new Set(['toaster','skull','minion','glitchling','hallu']);
  for(const k of Object.keys(SPRITES)){
    if(skip.has(k))continue;
    const gl=/glitch|nit|hallu|fakecrew/.test(k)?2:0;
    const isChar=/burnt|antenna|bomber|crumbling|mimic|clone|fakecrew|fat|toasty|trig|blankey|nit|glitch|king|gold|hero/.test(k);
    if(isChar)makeAnim(k,SPRITES[k],{glitch:gl});
    else{SPR[k]=texFromCanvas(draw(SPRITES[k]),{shade:true,ink:true,diag:true,glitch:gl});
      if(/health|ammo|shells|cells|halo|armor|crumbs|rockets/.test(k))ANIM[k]={idle:[SPR[k],texFromCanvas(poseCan(SPRITES[k],'idle1'),{shade:true,ink:true})]}}
  }
  // any sprites added later (tbox/monitor from v0.8.0)
  for(const k of (SKZ_LAZY.on?SPRK0.filter(k=>k in SPR):Object.keys(SPR))){if(SPR[k]&&!SPR[k].ts)SPR[k]=texFromPB(hdCanvas(texCanvas(SPR[k]),{shade:true,ink:true,diag:true}))}
  // coin spin frames
  for(const v of[1,5,25]){for(let i=0;i<8;i++){const c=mk(64,64),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;
    g.translate(32,32);g.scale(Math.max(.18,Math.abs(Math.cos(i*Math.PI/8))),1);g.translate(-32,-32);skullCoin(g,v,i&1);
    SPR['skz'+v+'f'+i]=texFromCanvas(c,{shade:true,ink:true,diag:true})}}
}})());
function texCanvas(T){const ts=T.ts||64,c=mk(ts,ts),g=c.getContext('2d'),id=g.createImageData(ts,ts);new Uint32Array(id.data.buffer).set(T);g.putImageData(id,0,0);return c}

// bosses 96 -> 192
SKZ_LAZY.defer('styleBosses',function styleBosses(){
  const up=c=>texFromCanvas(c,{shade:true,ink:false,diag:false}); // already inked
  for(const id in B7CAN)for(const k in B7CAN[id])for(const m in B7CAN[id][k])B7TEX[id][k][m]=B7CAN[id][k][m].map(up);
  if(typeof COTY_ART!=='undefined')for(const k in COTY_ART)COTY_ART[k]=hdCanvas(COTY_ART[k],{shade:true,ink:true,diag:true}).canvas();
});

// hero face + gold/king
(function styleHero(){
  const h=hdCanvas(HERO,{shade:true,ink:true,diag:true}).canvas();
  // replace contents of HERO if it's a canvas we can resize
  try{HERO.width=h.width;HERO.height=h.height;const g=HERO.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,h.width,h.height);g.drawImage(h,0,0)}catch(e){}
})();

// weapons at 2x + ink/shade, plus chunkier hands already in source
(function styleWeps(){
  for(let i=0;i<WC.length;i++){const src=WC[i],c=mk(220,140),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(src,0,0,220,140);
    const Q=hdCanvas(c,{epx:false,shade:true,ink:true,diag:true});WC[i]=Q.canvas()}
})();

// ---------- floors: grout / depth / dither, keep 64 LUT ----------
(function styleFloors(){
  function dress(fn){return function(g,k,n){fn(g,k,n);const d=g.getImageData(0,0,64,64),u=new Uint32Array(d.data.buffer);
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){const i=y*64+x,c=u[i],r=c&255,gg=(c>>>8)&255,b=(c>>>16)&255,bay=BAYER[(y&3)*4+(x&3)];
     // light top-left, dark grout on 16px grid, 1px hairline cracks
     let dr=r,dg=gg,db=b;
     if((x&15)===0||(y&15)===0){dr=(dr*.72)|0;dg=(dg*.72)|0;db=(db*.78)|0}
     else if((x&15)===1||(y&15)===1){dr=Math.min(255,dr+18);dg=Math.min(255,dg+14);db=Math.min(255,db+8)}
     dr=Math.max(0,Math.min(255,dr+bay*28));dg=Math.max(0,Math.min(255,dg+bay*22));db=Math.max(0,Math.min(255,db+bay*22));
     if(((x*13+y*7)&63)===0){dr=(dr*.55)|0;dg=(dg*.55)|0;db=Math.min(255,db+20)} // faint glitch speck
     u[i]=(0xff000000|(db<<16)|(dg<<8)|dr)>>>0}
    g.putImageData(d,0,0)}}
  for(const pack of[FLOOR_ART,CEIL_ART])for(const k in pack){const A=pack[k];A.fn=dress(A.fn)}
  for(const k in LUTC)delete LUTC[k];
})();

// ---------- walls 128 (atlas: EPX + light grime only) ----------
function addMarks(Q,n,glitch){const w=Q.w,h=Q.h;for(let i=0;i<n;i++){const x=(i*47+11)%(w-8),y=(i*31+19)%(h-8),len=6+((i*13)%14);
  for(let k=0;k<len;k++){const xx=x+k,yy=y+((k*3)&1);const c=Q.get(xx,yy);if(!c)continue;const r=(c&255)*.55,g=((c>>>8)&255)*.55,b=((c>>>16)&255)*.6;Q.set(xx,yy,(0xff000000|(b<<16)|(g<<8)|r)>>>0)}}
 if(glitch)for(let i=0;i<glitch;i++){Q.set((i*53+7)%w,(i*29+3)%h,u32(i&1?'#00f0ff':'#ff00c8'));if(i&1)Q.tear((i*41)%(h-2),1,i&2?5:-4)}}
function styleWallTex(src,atlas){if(!src)return src;if(src.ts&&src.ts>=128)return src;
 const P=new PB(src.ts||64,src.ts||64);P.d.set(src);const Q=epx2(P);
 if(!atlas){autoShade(Q);addMarks(Q,6,2)}else addMarks(Q,2,0);
 const u=new Uint32Array(Q.d);u.ts=Q.w;return u}
function stylizeWalls(){for(let i=0;i<(TEX.length||0);i++)if(TEX[i])TEX[i]=styleWallTex(TEX[i],i<6);
 for(const a of ANIMS){a.fr0=a.fr0.map(t=>styleWallTex(t,false));a.fr=a.fr0.slice()}
 TEX0=TEX.slice();for(const k in TINTC)delete TINTC[k]}
const _loadAtlas=loadAtlas;
loadAtlas=function(cb){_loadAtlas(function(){stylizeWalls();if(cb)cb()})}; // ASI guard before hookAtlas IIFE
// 70-main already calls loadAtlas before this file parses; hook the in-flight (or completed) image.
(function hookAtlas(){try{if(TEX[0]&&!(TEX[0].ts>=128))stylizeWalls();
  if(typeof atlas!=='undefined'&&atlas){const prev=atlas.onload;atlas.onload=function(){try{if(typeof prev==='function')prev.call(this);{const need=!(TEX[0]&&TEX[0].ts>=128);SKZ_LAZY.defer('walls',()=>{if(need)stylizeWalls()})}}catch(err){console.error('v090 atlas',err)}}}}catch(err){console.error('v090 hookAtlas',err)}})();

// ---------- sprite frame picker ----------
function sprFrame(e,t){
  const key=e.D&&e.D.spr,set=ANIM[key];e._flip=0;
  if(!set)return e.tex?e.tex[(t/120|0)&1]:SPR[key];
  if((e.hit||0)>0)return set.hurt[0]||set.idle[0];
  if((e.atkT||0)>0||e.windup>0||e.charge||e.shooting)return(set.atk[(((t/90)|0)%set.atk.length)])||set.idle[0];
  let frames=((e.spdNow||0)>.2||e.moving)?(set.walk||set.idle):set.idle;
  let T=frames[(((t/140)|0)%frames.length)];
  if(e.fa!=null&&(set.side||set.back)){let rel=e.fa-Math.atan2(P.y-e.y,P.x-e.x);while(rel>Math.PI)rel-=Math.PI*2;while(rel<-Math.PI)rel+=Math.PI*2;
   const ad=Math.abs(rel);if(ad>2.45&&set.back)T=set.back;else if(ad>.85&&set.side){T=set.side;e._flip=rel<0?1:0}}
  return T}
function sprDead(e){const set=ANIM[e.D&&e.D.spr];return set&&set.dead&&set.dead[0]}

// ---------- HUD hearts + segmented boss bar ----------
function hudHearts(){if(document.body.classList.contains('touch'))return;
 let c=$('hearts');if(!c){c=document.createElement('canvas');c.id='hearts';c.width=90;c.height=14;const hp=$('hp');if(!hp||!hp.parentNode)return;hp.parentNode.insertBefore(c,hp)}
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,90,14);
 const max=P.maxhp||100,n=5,fill=Math.max(0,Math.min(n,P.hp/max*n)),pulse=P.hp<max*.3?.55+.45*Math.sin(performance.now()*.01):1;
 for(let i=0;i<n;i++){const x=2+i*18,on=fill-i;g.globalAlpha=on>0?pulse:1;heartPip(g,x,1,on>=1?1:on>0?on:0)}g.globalAlpha=1}
function heartPip(g,x,y,a){g.fillStyle='#0b0a0f';g.fillRect(x+2,y,6,1);g.fillRect(x+1,y+1,10,8);g.fillRect(x+3,y+9,6,2);
 g.fillStyle=a<=0?'#2a1020':a<1?'#7a2038':'#ff3050';g.fillRect(x+3,y+1,3,3);g.fillRect(x+8,y+1,3,3);g.fillRect(x+2,y+3,10,4);g.fillRect(x+4,y+7,6,3);
 if(a>=1){g.fillStyle='#fff6d8';g.fillRect(x+4,y+2,2,1)}if(a>0&&a<1){g.fillStyle='#2a1020';g.fillRect(x+2+Math.ceil(10*a),y+3,Math.floor(10*(1-a)),5)}}

const _dfx=typeof drawFX==='function'?drawFX:function(){};
drawFX=function(t,rdt,ox,oy){_dfx(t,rdt,ox,oy);
 if(!(boss&&boss.awake&&!boss.freed))return;
 const sc=H/200,bw=Math.round(200*sc),bx=(W-bw)/2,by=Math.round(22*sc),fr=Math.max(0,boss.hp/boss.max),h=Math.max(6,Math.round(8*sc));
 // cover the old thin bar
 ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(bx-5,by-14,bw+10,h+22);
 ctx.fillStyle='#0b0a0f';ctx.fillRect(bx-2,by-2,bw+4,h+4);ctx.fillStyle='#e3b303';ctx.fillRect(bx-2,by-2,bw+4,1);ctx.fillRect(bx-2,by+h+1,bw+4,1);
 ctx.fillStyle='#2a0018';ctx.fillRect(bx,by,bw,h);
 const segs=10,sw=(bw/segs)|0;for(let i=0;i<segs;i++){const a=i/segs,b=(i+1)/segs;if(fr<=a)continue;const w=Math.round(sw*(Math.min(1,(fr-a)/(b-a))));
  ctx.fillStyle=boss.rage?(t%300<150?'#ff0040':'#ff00c8'):(i&1?boss.B.col:'#fff0c0');ctx.fillRect(bx+i*sw,by,w,h)}
 ctx.fillStyle='#0b0a0f';for(let i=1;i<segs;i++)ctx.fillRect(bx+i*sw,by,1,h);
 for(const ph of boss.B.phases)if(ph.hp<1){ctx.fillStyle='#fff';ctx.fillRect(bx+bw*ph.hp-1,by-2,2,h+4)}
 ctx.fillStyle='#00f0ff';ctx.fillRect(bx+bw*fr-2,by-1,2,h+2);
 const name=(boss.B.id=='toasty'&&!boss.phase?'TOASTY COTY ████ THE ORIGINAL':boss.name)+(boss.rage?' // ENRAGED':'')+(boss.shielded?' // SHIELDED':'')+(boss.mask?' // '+boss.mask.toUpperCase():'');
 ctx.fillStyle='#0b0a0f';ctx.font=Math.max(7,Math.round(7*sc))+'px monospace';ctx.fillText(name,bx+1,by-4);ctx.fillStyle=boss.rage?'#ff3050':'#FFD400';ctx.fillText(name,bx,by-5);
 if(boss.B.trig){const m=(boss.trigM||0)/boss.B.trig;ctx.fillStyle='#3b1537';ctx.fillRect(bx,by+h+3,bw,3);ctx.fillStyle=m>.75&&t%200<100?'#fff':'#ff4fd8';ctx.fillRect(bx,by+h+3,bw*m,3)}};

// ---------- resolution hooks + weapon scale ----------
let LAST_H=H;
RES_HOOKS.push(k=>{if(k!='res')return;SH=H/2;if(LAST_H!==H){for(const id in SKYC)delete SKYC[id];LAST_H=H}
 if(CUR){CUR.ro=new Int16Array(SH);if(CUR.L&&CUR.L.sky&&CUR.mode)CUR.sky=buildSky(CUR.L.sky)}});
const _as=applySet;applySet=function(){_as();fitRes()};
const _dw2=drawWeapon;
drawWeapon=function(rdt){const w=WEAPONS[P.w];P.kick=Math.max(0,(P.kick||0)-rdt*52);const r=P.kick|0,bob=Math.sin(performance.now()*.008)*(P.moving?2:0);
 const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0,k=H/200;
 ctx.save();ctx.translate(W/2,H);ctx.rotate(-Math.min(.16,(P.kick||0)*.012+(P.vk||0)*.006));
 ctx.imageSmoothingEnabled=false;ctx.drawImage(WC[P.w],-55*k-sw*30*k,-70*k+r+bob-sw*26*k,110*k,70*k);ctx.restore();
 if(P.flash>0){const F=w.flash;if(!F.r)return;const y=((w.fy?w.fy*k:H-74*k))+r-((P.vk||0)*.3),q=P.flash/F.t;
  ctx.globalAlpha=.16*q;ctx.fillStyle=F.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1;
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,y,F.r*k*q+4,0,7);ctx.fill();ctx.fillStyle=F.c;
  for(let i=0;i<10;i++){const a=i*.628+Math.random()*.4,l=F.r*k*(1.3+Math.random());ctx.fillRect(W/2+Math.cos(a)*l-2,y+Math.sin(a)*l*.7-2,4,4)}
  ctx.globalAlpha=.7;ctx.beginPath();ctx.arc(W/2,y,F.r*k*1.85*q,0,7);ctx.fill();ctx.globalAlpha=1}};

const _setupLook=setupLook;setupLook=function(f,B,rk,w){SH=H/2;return _setupLook(f,B,rk,w)};
fitRes();SH=H/2;if(CUR&&CUR.ro&&CUR.ro.length!==SH){CUR.ro=new Int16Array(SH);if(CUR.L&&CUR.L.sky&&CUR.mode)CUR.sky=buildSky(CUR.L.sky)}

// test hooks
if(typeof TT==='object'){TT.ANIM=ANIM;TT.HI_H=HI_H;TT.BASE_H=BASE_H;TT.sprFrame=sprFrame;TT.styleVer='0.9.0'}
