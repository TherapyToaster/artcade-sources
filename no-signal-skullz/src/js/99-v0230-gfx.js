// v0.23.0 GRAPHICS OVERHAUL — screen-space pass over the software raycaster, adaptive so phones hold 60:
//  * contact shadows (AO) where walls meet floor/ceiling, a faint wet-floor reflection of the walls (High), floor/ceiling
//    macro tone variation so 64px tiles stop reading as a grid, relief-embossed wall tiles
//  * light from projectiles (toast bolts glow warm, enemy shots glow their color) + additive halos around them
//  * glowing particle sparks, a crumb-and-spark death burst (never red, never blood-like)
//  * post: soft bloom (quarter-res blur), color grade (gentle S-curve, warm highlights / cool shadows), vignette, fine grain
//  * quality governor: frame time decides tier 2 (full) → 1 (no reflection/grain, cheaper bloom) → 0 (grade+vignette only)
(function(){
  'use strict';
  const G={fc:[40,30,64],hb:1,lum:60,haze:d=>{const F=Math.max(11,(typeof FL!=='undefined'&&FL.fog)||16);let k=(d-3)/F;if(k<=0)return 0;if(k>1)k=1;return k*(2-k)*.34*G.hb},on:true,tier:2,auto:true,ms:0,avg:16.7,bloom:1,grade:1,ao:1,refl:1,grain:1,VER:'0.23.0'};
  try{if(localStorage.getItem('skullz_gfx')==='0')G.on=false}catch(e){}
  const mob=()=>document.body&&document.body.classList.contains('touch')||/Android|iPhone|iPad|Mobi/i.test(navigator.userAgent);
  let startTier=null;
  // ---------- governor ----------
  // counts slow frames (>19ms) per 60-frame window; one-off hitches (floor builds, video decode) are ignored
  let lastF=0,acc=0,nF=0,slow=0,cool=0;
  function govern(t){if(lastF){const d=t-lastF;if(d>0&&d<120){acc+=d;nF++;if(d>19.5)slow++}}lastF=t;if(startTier==null){startTier=mob()?1:2;G.tier=startTier}
    if(nF>=60){G.avg=acc/nF;const sr=slow/nF;acc=0;nF=0;slow=0;if(!G.auto||document.hidden)return;
      if(sr>.3&&G.tier>0&&cool<=0){G.tier--;cool=2}else if(sr<.05&&G.tier<startTier&&cool<=0){G.tier++;cool=4}else cool--;
      if(window.TT&&TT.vox){const v=TT.vox.CFG;v.tier=Math.max(0,Math.min(2,G.tier+(mob()?0:0)))}}}
  // ---------- floor macro noise (64x64 smooth value noise, world-space, 1 cell = 1 tile) ----------
  const NS=64,NOI=new Uint16Array(NS*NS);{const r=new Float32Array(16*16);let s=1234567;const rn=()=>((s=Math.imul(s^(s>>>15),2246822519)+1013904223>>>0)/4294967296);
    for(let i=0;i<256;i++)r[i]=rn();for(let y=0;y<NS;y++)for(let x=0;x<NS;x++){const fx=x/4,fy=y/4,x0=fx|0,y0=fy|0,ax=fx-x0,ay=fy-y0,sx=ax*ax*(3-2*ax),sy=ay*ay*(3-2*ay);
      const g=(a,b)=>r[(b&15)*16+(a&15)];const v=(g(x0,y0)*(1-sx)+g(x0+1,y0)*sx)*(1-sy)+(g(x0,y0+1)*(1-sx)+g(x0+1,y0+1)*sx)*sy;
      const fine=rn()*.12;NOI[y*NS+x]=Math.round(262+(v+fine-.56)*72)}}
  // ---------- after walls, before sprites ----------
  let BOT=new Int16Array(0),TOP=new Int16Array(0);
  function postWalls(dX,dY,pX,pY,t){if(!G.on||typeof zbuf==='undefined')return;if(BOT.length!==W){BOT=new Int16Array(W);TOP=new Int16Array(W)}
    const tier=G.tier,refl=tier>=2&&G.refl,hz=HZ;
    for(let x=0;x<W;x++){const d=zbuf[x],lh=H/d,b=Math.min(H,(hz+lh/2)|0),tp=(hz-lh/2-(WALLH-1)*lh)|0;BOT[x]=b;TOP[x]=tp<0?0:tp}
    // floor & ceiling: world-space macro tone (breaks 64px tiling) + colored depth haze; walls get the same haze per column
    {const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY,FC=G.fc,doN=tier>=1;
      for(let y=0;y<H;y++){const below=y>hz+1,above=y<hz-1;if(!below&&!above)continue;const rd=below?(H/2)/(y-hz):H*CEILK/(hz-y);const hk=G.haze(rd),q=1-hk*.45,ar=FC[0]*hk,ag=FC[1]*hk,ab=FC[2]*hk;
        const sx=rd*(r1x-r0x)/W*4,sy=rd*(r1y-r0y)/W*4;let fx=(P.x+rd*r0x)*4,fy=(P.y+rd*r0y)*4;const row=y*W,nOn=doN&&rd<16;if(!nOn&&hk<=0)continue;
        for(let x=0;x<W;x++,fx+=sx,fy+=sy){if(below?y<BOT[x]:y>=TOP[x])continue;const m=(nOn?NOI[((fy|0)&63)*NS+((fx|0)&63)]:256)*q;const i=row+x,c=buf[i];
          const R=(((c&255)*m)>>8)+ar,Gg=((((c>>>8)&255)*m)>>8)+ag,B=((((c>>>16)&255)*m)>>8)+ab;buf[i]=(0xff000000|((B>255?255:B|0)<<16)|((Gg>255?255:Gg|0)<<8)|(R>255?255:R|0))>>>0}}
      for(let x=0;x<W;x++){const hk=G.haze(zbuf[x]);if(hk<=0)continue;const q=1-hk*.45,ar=FC[0]*hk,ag=FC[1]*hk,ab=FC[2]*hk;for(let y=Math.max(0,TOP[x]);y<BOT[x];y++){const i=y*W+x,c=buf[i];
          const R=(c&255)*q+ar,Gg=((c>>>8)&255)*q+ag,B=((c>>>16)&255)*q+ab;buf[i]=(0xff000000|((B>255?255:B|0)<<16)|((Gg>255?255:Gg|0)<<8)|(R>255?255:R|0))>>>0}}}
    for(let x=0;x<W;x++){const d=zbuf[x];if(!(d<40))continue;const lh=H/d,b=BOT[x];
      // wet floor reflection of the wall's lower part (mirrored at the base line), fading out
      if(refl&&b<H&&b>0){const n=Math.min(H-b,(lh*.6)|0);for(let k=0;k<n;k++){const ys=b-1-k;if(ys<0)break;const a=(((1-k/n)*(1-k/n))*74)|0;if(a<=1)break;const i=(b+k)*W+x,c=buf[i],s=buf[ys*W+x];
          const r=(c&255)+(((s&255)*a)>>8),g=((c>>>8)&255)+((((s>>>8)&255)*a)>>8),bb=((c>>>16)&255)+((((s>>>16)&255)*a)>>8);buf[i]=(0xff000000|((bb>255?255:bb)<<16)|((g>255?255:g)<<8)|(r>255?255:r))>>>0}}
      if(!G.ao)continue;
      // contact shadow below the wall base (on the floor) and a darker base band on the wall itself
      const fl=Math.min(26,Math.max(2,(lh*.16)|0));for(let k=0;k<fl;k++){const y=b+k;if(y>=H)break;const m=150+((106*k/fl)|0);const i=y*W+x,c=buf[i];
        buf[i]=(0xff000000|(((((c>>>16)&255)*m)>>8)<<16)|(((((c>>>8)&255)*m)>>8)<<8)|(((c&255)*m)>>8))>>>0}
      const wl=Math.min(18,Math.max(1,(lh*.09)|0));for(let k=1;k<=wl;k++){const y=b-k;if(y<0)break;const m=170+((86*(k-1)/wl)|0);const i=y*W+x,c=buf[i];
        buf[i]=(0xff000000|(((((c>>>16)&255)*m)>>8)<<16)|(((((c>>>8)&255)*m)>>8)<<8)|(((c&255)*m)>>8))>>>0}
      // ceiling seam
      const tp=TOP[x];if(tp>0){const cl=Math.min(16,Math.max(1,(lh*.1)|0));for(let k=1;k<=cl;k++){const y=tp-k;if(y<0)break;const m=160+((96*(k-1)/cl)|0);const i=y*W+x,c=buf[i];
        buf[i]=(0xff000000|(((((c>>>16)&255)*m)>>8)<<16)|(((((c>>>8)&255)*m)>>8)<<8)|(((c&255)*m)>>8))>>>0}}
      // vertical corner AO: a depth step to a farther neighbour shades this column's edge slightly
    }
    if(G.ao)for(let x=1;x<W-1;x++){const d=zbuf[x],a=zbuf[x-1],c2=zbuf[x+1];const far=Math.max(a,c2);if(far<d*1.18)continue;const lh=H/d,y0=Math.max(0,TOP[x]),y1=BOT[x];
      for(let y=y0;y<y1;y++){const i=y*W+x,c=buf[i];buf[i]=(0xff000000|(((((c>>>16)&255)*200)>>8)<<16)|(((((c>>>8)&255)*200)>>8)<<8)|(((c&255)*200)>>8))>>>0}}
  }
  // ---------- projectile halos + glowing sparks (after particles) ----------
  function addGlow(cx,cy,rad,r,g,b,ty){const x0=Math.max(0,(cx-rad)|0),x1=Math.min(W-1,(cx+rad)|0),y0=Math.max(0,(cy-rad)|0),y1=Math.min(H-1,(cy+rad)|0),ir=1/(rad*rad);
    for(let y=y0;y<=y1;y++){const dy=y-cy;for(let x=x0;x<=x1;x++){if(ty>=zbuf[x]+.3)continue;const dx=x-cx,q=1-(dx*dx+dy*dy)*ir;if(q<=0)continue;const k=q*q,i=y*W+x,c=buf[i];
      const R=(c&255)+r*k,Gg=((c>>>8)&255)+g*k,B=((c>>>16)&255)+b*k;buf[i]=(0xff000000|((B>255?255:B|0)<<16)|((Gg>255?255:Gg|0)<<8)|(R>255?255:R|0))>>>0}}}
  const colOf=T=>{if(!T)return[255,120,40];if(T._gc)return T._gc;let r=0,g=0,b=0,n=0;for(let i=0;i<T.length;i+=3){const c=T[i];if(!c)continue;r+=c&255;g+=(c>>>8)&255;b+=(c>>>16)&255;n++}
    if(!n)return T._gc=[255,140,60];r/=n;g/=n;b/=n;const m=Math.max(r,g,b,1);return T._gc=[r/m*255,g/m*255,b/m*255]};
  function postParts(dX,dY,pX,pY,inv){if(!G.on)return;const PJ=[];for(const p of pprojs)PJ.push([p,[255,170,70],.22]);for(const p of projs)PJ.push([p,colOf(p.T),p.s||.25]);
    for(const[p,c,s]of PJ){const[tx,ty]=proj3(p.x,p.y,dX,dY,pX,pY,inv);if(ty<.25||ty>18)continue;const sx=(W/2)*(1+tx/ty),lh=H/ty,z=p.z!=null?p.z:.33,sy=HZ+lh/2-z*lh-s*lh*.5,rad=Math.min(70,Math.max(3,lh*s*1.15));
      addGlow(sx,sy,rad,c[0]*.55,c[1]*.55,c[2]*.55,ty)}
    if(G.tier>=1)for(const q of parts){if(!q.fl&&!q.sp)continue;if(q.dim)continue;const[tx,ty]=proj3(q.x,q.y,dX,dY,pX,pY,inv);if(ty<.3||ty>12)continue;const sx=(W/2)*(1+tx/ty),lh=H/ty,sy=HZ+lh/2-q.z*lh,c=q.c,rad=Math.min(9,Math.max(1.6,lh*.035*(q.sz||1)));
      addGlow(sx,sy,rad,(c&255)*.35,((c>>>8)&255)*.35,((c>>>16)&255)*.35,ty)}}
  // ---------- light from projectiles ----------
  if(typeof activeLights==='function'){const _al=activeLights;activeLights=function(t){_al(t);if(!G.on)return;let n=0;
      const add=(x,y,r,g,b,R,k)=>{const dx=x-P.x,dy=y-P.y;if(dx*dx+dy*dy>110||n>=4)return;n++;AL.push({x,y,R,R2:R*R,k,r,g,b})};
      for(const p of pprojs)add(p.x,p.y,255,150,60,1.8,.55);for(const p of projs){const c=colOf(p.T);add(p.x,p.y,c[0],c[1],c[2],1.6,.45)}}}
  // ---------- death burst: toast crumbs, sparks, a warm pop of light ----------
  if(typeof kill==='function'){const _k=kill;kill=function(e,o){const r=_k.apply(this,arguments);try{if(G.on&&e&&typeof parts!=='undefined'){const big=e.t==='boss'?3:1,n=(G.tier>=1?18:9)*big,cr=['#c8873a','#e8b86a','#8a5a2b','#f4d9a0','#5a3a1e'];
        for(let i=0;i<n;i++){const a=Math.random()*6.283,v=.8+Math.random()*2.6;parts.push({x:e.x,y:e.y,z:.25+Math.random()*.45,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1.4+Math.random()*3,c:hexABGR(cr[i%5]),l:.7+Math.random()*.9,sz:1+((Math.random()*2.5)|0)})}
        for(let i=0;i<8*big;i++){const a=Math.random()*6.283,v=2+Math.random()*3;parts.push({x:e.x,y:e.y,z:.4+Math.random()*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:.5+Math.random()*2,c:hexABGR(i&1?'#FFD400':'#fff7e0'),l:.25+Math.random()*.3,sz:1,fl:1})}
        if(parts.length>520)parts.splice(0,parts.length-520);lightPulse(e.x,e.y,255,200,110,2.6*big,190,.3)}}catch(err){}return r}}
  // ---------- hit sparks: every hit chips a few glowing sparks ----------
  if(typeof damage==='function'){const _d=damage;damage=function(e,amt,o){const alive=e&&e.hp>0;const r=_d.apply(this,arguments);try{if(G.on&&alive&&e&&!e.prop&&typeof parts!=='undefined'&&parts.length<480){
        const a0=Math.atan2(P.y-e.y,P.x-e.x);for(let i=0;i<4;i++){const a=a0+(Math.random()-.5)*1.8,v=1.5+Math.random()*2.5;parts.push({x:e.x+Math.cos(a0)*.15,y:e.y+Math.sin(a0)*.15,z:.35+Math.random()*.3,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:.6+Math.random()*1.8,c:hexABGR(i&1?'#FFD400':'#fff2c0'),l:.16+Math.random()*.16,sz:1,fl:1})}}}catch(err){}return r}}
  // ---------- relief-embossed wall tiles (top-left light): reads as carved/beveled instead of printed ----------
  function emboss(T){if(!T||T._emb)return T;const ts=T.ts||Math.round(Math.sqrt(T.length));if(!ts||ts*ts!==T.length)return T;const L=new Float32Array(ts*ts);
    for(let i=0;i<ts*ts;i++){const c=T[i];L[i]=((c&255)*.3+((c>>>8)&255)*.59+((c>>>16)&255)*.11)}
    const O=new Uint32Array(ts*ts);for(let y=0;y<ts;y++)for(let x=0;x<ts;x++){const i=y*ts+x,c=T[i];if(!c){O[i]=c;continue}
      const g=(L[y*ts+((x-1+ts)%ts)]+L[((y-1+ts)%ts)*ts+x])-(L[y*ts+((x+1)%ts)]+L[((y+1)%ts)*ts+x]);let m=256-g*.55;if(m<170)m=170;else if(m>330)m=330;
      O[i]=(0xff000000|(Math.min(255,(((c>>>16)&255)*m)>>8)<<16)|(Math.min(255,(((c>>>8)&255)*m)>>8)<<8)|Math.min(255,((c&255)*m)>>8))>>>0}
    O.ts=T.ts;for(const k in T)if(!(k in O)&&isNaN(+k))try{O[k]=T[k]}catch(e){}O._emb=1;return O}
  function embossAll(){if(!G.on||typeof TEX==='undefined')return;for(let i=0;i<TEX.length;i++)if(TEX[i]&&TEX[i].ts>=64)TEX[i]=emboss(TEX[i])}
  if(typeof stylizeWalls==='function'){const _s=stylizeWalls;stylizeWalls=function(){_s.apply(this,arguments);embossAll()}}
  // ---------- post-process ----------
  let BW=0,BH=0,BA=null,BB=null,VIG=null,VW=0,VH=0,GR=null;const LR=new Uint8Array(512),LG=new Uint8Array(512),LB=new Uint8Array(512);
  (function luts(){for(let v=0;v<512;v++){let x=Math.min(1,v/255);const s=x*x*(3-2*x);let y=Math.min(1,x*1.07)*.6+s*.4;// soft S
      const sh=1-y,hi=y;LR[v]=Math.max(0,Math.min(255,Math.round((y+hi*hi*.035-sh*sh*.02)*255)));LG[v]=Math.max(0,Math.min(255,Math.round((y+hi*hi*.01-sh*sh*.005)*255)));LB[v]=Math.max(0,Math.min(255,Math.round((y-hi*hi*.03+sh*sh*.035)*255)))}})();
  function ensure(){if(VW===W&&VH===H)return;VW=W;VH=H;BW=(W>>2)+1;BH=(H>>2)+1;BA=new Float32Array(BW*BH*3);BB=new Float32Array(BW*BH*3);VIG=new Uint16Array(W*H);
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=(x/W-.5)*2,v=(y/H-.5)*2,d=u*u*.75+v*v*.9;VIG[y*W+x]=Math.min(256,Math.round(256*Math.max(.7,1.02-d*d*.16-d*.07)))}
    GR=new Int8Array(4096+W);for(let i=0;i<GR.length;i++)GR[i]=Math.round((Math.random()+Math.random()-1)*5)}
  function blurH(S,D){for(let y=0;y<BH;y++){const r=y*BW*3;for(let x=0;x<BW;x++){let a=0,b=0,c=0,n=0;for(let k=-2;k<=2;k++){const xx=x+k;if(xx<0||xx>=BW)continue;const w=k===0?2:k===1||k===-1?1.5:1,j=r+xx*3;a+=S[j]*w;b+=S[j+1]*w;c+=S[j+2]*w;n+=w}const j=r+x*3;D[j]=a/n;D[j+1]=b/n;D[j+2]=c/n}}}
  function blurV(S,D){for(let y=0;y<BH;y++)for(let x=0;x<BW;x++){let a=0,b=0,c=0,n=0;for(let k=-2;k<=2;k++){const yy=y+k;if(yy<0||yy>=BH)continue;const w=k===0?2:k===1||k===-1?1.5:1,j=(yy*BW+x)*3;a+=S[j]*w;b+=S[j+1]*w;c+=S[j+2]*w;n+=w}const j=(y*BW+x)*3;D[j]=a/n;D[j+1]=b/n;D[j+2]=c/n}}
  let gfr=0,QR=null,QG=null,QB=null,QF=null;
  function post(t,rdt){if(typeof state!=='undefined'&&state!=='play'&&state!=='title'&&state!=='dead'&&state!=='win'&&state!=='floor'){}
    const t0=performance.now();govern(t);if(!G.on)return;ensure();if((gfr&31)===0){let r=0,g=0,b=0,n=0;for(let i=W*8;i<buf.length;i+=97){const c=buf[i],R=c&255,Gg=(c>>>8)&255,B=(c>>>16)&255;if(R+Gg+B<60)continue;r+=R;g+=Gg;b+=B;n++}
      if(n>20){r/=n;g/=n;b/=n;G.lum=r*.3+g*.59+b*.11;G.hb=Math.max(.35,Math.min(1,(170-G.lum)/90));const m=Math.max(r,g,b,1),tgt=[r/m*48*.5+40*.5,g/m*48*.5+26*.5,b/m*48*.5+64*.5];for(let k=0;k<3;k++)G.fc[k]+=(tgt[k]-G.fc[k])*.35}}
const lowFx=typeof fxHigh==='function'&&!fxHigh(),tier=lowFx?0:G.tier,bloom=G.bloom&&tier>=1;
    if(bloom){BA.fill(0);// bright-pass into quarter res (sample every 4th pixel in a 2x2 subgrid)
      for(let by=0;by<BH-1;by++)for(let bx=0;bx<BW-1;bx++){let a=0,b=0,c=0;for(let sy=0;sy<4;sy+=2)for(let sx=0;sx<4;sx+=2){const p=buf[((by<<2)+sy)*W+(bx<<2)+sx],r=p&255,g=(p>>>8)&255,bl=(p>>>16)&255,mx=r>g?(r>bl?r:bl):(g>bl?g:bl);
          const mn=r<g?(r<bl?r:bl):(g<bl?g:bl);if(mx>150){const k=(mx-150)/105*(mx-mn>70?1.3:.55);a+=r*k;b+=g*k;c+=bl*k}}const j=(by*BW+bx)*3;BA[j]=a*.25;BA[j+1]=b*.25;BA[j+2]=c*.25}
      blurH(BA,BB);blurV(BB,BA)}
    const bk=(tier>=2?.95:.75)*Math.max(.3,Math.min(1,(160-G.lum)/80)),grain=tier>=2&&G.grain,go=((gfr++)*977)&4095,grade=G.grade,nC=BW*BH;
    if(!QR||QR.length!==nC){QR=new Int32Array(nC);QG=new Int32Array(nC);QB=new Int32Array(nC);QF=new Uint8Array(nC)}
    if(bloom){const sc=bk*16;for(let c=0;c<nC;c++){const r=(BA[c*3]*sc)|0,g=(BA[c*3+1]*sc)|0,b=(BA[c*3+2]*sc)|0;QR[c]=r;QG[c]=g;QB[c]=b;QF[c]=(r|g|b)>40?1:0}
      for(let by=0;by<BH;by++)for(let bx=0;bx<BW;bx++){const c=by*BW+bx;if(QF[c]&1)continue;const r=bx+1<BW,d=by+1<BH;if((r&&QF[c+1]&1)||(d&&QF[c+BW]&1)||(r&&d&&QF[c+BW+1]&1))QF[c]|=2}}
    for(let y=0;y<H;y++){const by=y>>2,fy=y&3,row=y*W,c0=by*BW,c1=(by+1<BH?by+1:by)*BW,vy=fy;
      for(let x=0;x<W;x++){const i=row+x,p=buf[i];let r=p&255,g=(p>>>8)&255,b=(p>>>16)&255;
        if(bloom){const bx=x>>2,c=c0+bx;if(QF[c]){const fx=x&3,bx1=bx+1<BW?bx+1:bx,w00=(4-fx)*(4-vy),w01=fx*(4-vy),w10=(4-fx)*vy,w11=fx*vy,a=c,bb=c0+bx1,cc=c1+bx,dd=c1+bx1;
          r+=(QR[a]*w00+QR[bb]*w01+QR[cc]*w10+QR[dd]*w11)>>8;g+=(QG[a]*w00+QG[bb]*w01+QG[cc]*w10+QG[dd]*w11)>>8;b+=(QB[a]*w00+QB[bb]*w01+QB[cc]*w10+QB[dd]*w11)>>8}}
        const v=VIG[i];if(v<256){r=(r*v)>>8;g=(g*v)>>8;b=(b*v)>>8}if(grain){const n=GR[(go+x+(y&63)*61)&4095];r+=n;g+=n;b+=n;if(r<0)r=0;if(g<0)g=0;if(b<0)b=0}
        if(r>511)r=511;if(g>511)g=511;if(b>511)b=511;
        buf[i]=grade?(0xff000000|(LB[b]<<16)|(LG[g]<<8)|LR[r])>>>0:(0xff000000|((b>255?255:b)<<16)|((g>255?255:g)<<8)|(r>255?255:r))>>>0}}
    G.ms=G.ms*.9+(performance.now()-t0)*.1}
  if(typeof gfxWorldPass==='function'){const _old=gfxWorldPass;gfxWorldPass=function(t,rdt){if(!G.on)return _old(t,rdt);post(t,rdt)}}else window.gfxWorldPass=post;
  window.postWalls=postWalls;window.postParts=postParts;
  if(window.TT){TT.gfx=G;TT.v0230=G.VER}
  // ---------- HUD + door polish (CSS only; HUD stays at the top) ----------
  try{const st=document.createElement('style');st.textContent=`
body.playing #hud{background:linear-gradient(180deg,rgba(8,6,14,.86),rgba(8,6,14,.55) 70%,rgba(8,6,14,0))!important;text-shadow:0 1px 0 #000,0 0 6px rgba(255,212,0,.35);border-bottom:1px solid rgba(255,212,0,.22)}
body.playing #hud b{text-shadow:0 0 8px rgba(255,212,0,.55),0 1px 0 #000}
body.playing #hud #face{box-shadow:0 0 10px rgba(255,212,0,.35),inset 0 0 6px rgba(0,0,0,.6)}
#c,canvas#c{image-rendering:pixelated}
`;document.head.appendChild(st)}catch(e){}
})();
