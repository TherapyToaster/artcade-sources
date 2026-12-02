// v0.22.5 SOLID → v0.23.0 SOLID+: every camera-facing billboard (props, pickups, cabinets, enemies, bosses) is a real
// voxel volume built from its pixel art, with a fixed world orientation, depth, side and top faces.
// v0.23.0: finer voxels (adaptive tier: 128/96/72 texels), half-texel depth steps, a per-texel surface normal from the
// depth field (smooth rounded shading instead of flat chunky faces), camera key light + sky fill + rim light, emissive
// pixels (eyes, neon, LEDs) stay lit, real back colors (the art's own BACK frame when it has one, otherwise a
// feature-free body-color back), dark baked backgrounds keyed out, warm hit flash instead of a white silhouette.
(function(){
  'use strict';
  const VER='0.23.0';
  const CFG={on:true,enemies:true,lodPx:9,near:.42,maxObj:48,msBudget:4,turn:3.2,tier:2};
  try{const v=localStorage.getItem('skullz_vox');if(v==='0')CFG.on=false}catch(e){}
  const NEAR=.12;
  const MC=new WeakMap();
  const dims=T=>{const tw=T.tw||T.ts||Math.round(Math.sqrt(T.length)),th=T.th||T.ts||tw;return[tw,th]};
  const MAXTS=[72,96,128];
  // ---------- model build (cached per texture + mode) ----------
  function build(T,tw,th,box,hdT,k,BK){
    const runs=[],cs=new Int32Array(tw+1);let hmax=0,n=0;
    const Hh=new Float32Array(tw*th);
    if(box){for(let i=0;i<tw*th;i++)if(T[i])Hh[i]=hdT}
    else for(let y=0;y<th;y++){let x=0;while(x<tw){while(x<tw&&!T[y*tw+x])x++;if(x>=tw)break;let a=x;while(x<tw&&T[y*tw+x])x++;const b=x,m=(a+b)/2,w=(b-a)/2;
        for(let i=a;i<b;i++){const q=(i+.5-m)/w,p=Math.sqrt(Math.max(0,1-q*q));Hh[y*tw+i]=Math.max(1.25,Math.min(hdT,Math.round((k*w*p+.35)*2)/2))}}}
    for(let i=0;i<tw;i++){cs[i]=runs.length/3;let y=0;while(y<th){const h=Hh[y*tw+i];if(!h){y++;continue}let y1=y+1;while(y1<th&&Hh[y1*tw+i]===h)y1++;runs.push(y,y1,h);if(h>hmax)hmax=h;n++;y=y1}}
    cs[tw]=runs.length/3;
    // per-texel unit normal of the surface |v| = h(u,y): (-h_u, 1, +h_y)/len  (u, depth, up). Smoothed 3-tap so it reads round, not stepped.
    const NU=new Float32Array(tw*th),NV=new Float32Array(tw*th),NZ=new Float32Array(tw*th);
    const hA=(x,y)=>x<0||y<0||x>=tw||y>=th?0:Hh[y*tw+x];
    for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const i=y*tw+x;if(!Hh[i])continue;let gu,gy;
      if(box){gu=0;gy=0}else{gu=((hA(x+1,y)-hA(x-1,y))*2+(hA(x+1,y-1)-hA(x-1,y-1))+(hA(x+1,y+1)-hA(x-1,y+1)))/8;gy=((hA(x,y+1)-hA(x,y-1))*2+(hA(x-1,y+1)-hA(x-1,y-1))+(hA(x+1,y+1)-hA(x+1,y-1)))/8;
        gu=Math.max(-2.5,Math.min(2.5,gu*1.4));gy=Math.max(-2.5,Math.min(2.5,gy*1.4))}
      const l=1/Math.sqrt(gu*gu+1+gy*gy);NU[i]=-gu*l;NV[i]=l;NZ[i]=gy*l}
    // back colors: the art's own back frame if it has one, else each row's body color with features (eyes, mouths) blurred away
    let B=null;
    if(BK){B=new Uint32Array(tw*th);for(let y=0;y<th;y++)for(let x=0;x<tw;x++){const c=BK[y*tw+(tw-1-x)];B[y*tw+x]=c||T[y*tw+x]}}
    else if(!box){B=new Uint32Array(tw*th);const pr=new Float64Array(tw+1),pg=new Float64Array(tw+1),pb=new Float64Array(tw+1),pn=new Float64Array(tw+1);
      for(let y=0;y<th;y++){for(let x=0;x<tw;x++){const c=T[y*tw+x];let r=0,g=0,b=0,c1=0;if(c){r=c&255;g=(c>>>8)&255;b=(c>>>16)&255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b);if(mx>28&&!(mx>225&&mx-mn>90))c1=1}
          pr[x+1]=pr[x]+r*c1;pg[x+1]=pg[x]+g*c1;pb[x+1]=pb[x]+b*c1;pn[x+1]=pn[x]+c1}
        let x=0;while(x<tw){while(x<tw&&!T[y*tw+x])x++;if(x>=tw)break;let a=x;while(x<tw&&T[y*tw+x])x++;const bb=x,rad=Math.max(2,((bb-a)*.35)|0);
          for(let i=a;i<bb;i++){const l=Math.max(a,i-rad),r=Math.min(bb,i+rad+1),nn=pn[r]-pn[l];if(nn<1){B[y*tw+i]=T[y*tw+i];continue}
            const R=(pr[r]-pr[l])/nn*.86,G=(pg[r]-pg[l])/nn*.86,Bl=(pb[r]-pb[l])/nn*.9;B[y*tw+i]=(0xff000000|((Bl|0)<<16)|((G|0)<<8)|(R|0))>>>0}}}}
    if(B&&!BK){const rad=Math.max(1,(th*.04)|0),O=new Uint32Array(B);for(let x=0;x<tw;x++)for(let y=0;y<th;y++){if(!T[y*tw+x])continue;let r=0,g=0,b=0,n=0;
        for(let k=-rad;k<=rad;k++){const yy=y+k;if(yy<0||yy>=th)continue;const c=B[yy*tw+x];if(!c||!T[yy*tw+x])continue;r+=c&255;g+=(c>>>8)&255;b+=(c>>>16)&255;n++}
        if(n)O[y*tw+x]=(0xff000000|(((b/n)|0)<<16)|(((g/n)|0)<<8)|((r/n)|0))>>>0}B=O}
    return{R:new Float32Array(runs),cs,hmax,n,tw,th,NU,NV,NZ,B,box}}
  // big art is resampled to the tier's texel budget; enemy art also gets its baked dark background keyed out
  const RS=[new WeakMap(),new WeakMap(),new WeakMap()],RSE=[new WeakMap(),new WeakMap(),new WeakMap()];
  function keyBG(D,w,h){let bo=0,dk=0;const dark=c=>{const r=c&255,g=(c>>>8)&255,b=(c>>>16)&255;return Math.max(r,g,b)<30};
    for(let x=0;x<w;x++)for(const y of[0,h-1]){const c=D[y*w+x];if(c){bo++;if(dark(c))dk++}}for(let y=0;y<h;y++)for(const x of[0,w-1]){const c=D[y*w+x];if(c){bo++;if(dark(c))dk++}}
    if(bo<(w+h)*.8||dk<bo*.6)return;const q=[];const seen=new Uint8Array(w*h);
    const push=(x,y)=>{if(x<0||y<0||x>=w||y>=h)return;const i=y*w+x;if(seen[i])return;seen[i]=1;const c=D[i];if(c&&dark(c)){D[i]=0;q.push(i)}};
    for(let x=0;x<w;x++){push(x,0);push(x,h-1)}for(let y=0;y<h;y++){push(0,y);push(w-1,y)}
    while(q.length){const i=q.pop(),x=i%w,y=(i/w)|0;push(x+1,y);push(x-1,y);push(x,y+1);push(x,y-1)}}
  function small(T,en){const tier=CFG.tier,C=(en?RSE:RS)[tier];let r=C.get(T);if(r)return r;const[tw,th]=dims(T),f=Math.max(tw,th)/MAXTS[tier];let D,nw=tw,nh=th;
    if(f<=1){D=en?Uint32Array.from(T):T}else{nw=Math.max(1,Math.round(tw/f));nh=Math.max(1,Math.round(th/f));D=new Uint32Array(nw*nh);
      for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const sx=Math.min(tw-1,((x+.5)*tw/nw)|0),sy=Math.min(th-1,((y+.5)*th/nh)|0);let c=T[sy*tw+sx];
        if(!c){const sx2=Math.min(tw-1,(x*tw/nw)|0),sy2=Math.min(th-1,(y*th/nh)|0),sx3=Math.min(tw-1,((x+1)*tw/nw-1)|0),sy3=Math.min(th-1,((y+1)*th/nh-1)|0);c=T[sy2*tw+sx2]||T[sy3*tw+sx3]||T[sy2*tw+sx3]||T[sy3*tw+sx2]}D[y*nw+x]=c>>>0}}
    if(en)keyBG(D,nw,nh);
    if(tier>=1&&Math.max(nw,nh)*2<=MAXTS[tier]*1.05&&Math.max(nw,nh)>=12){const w2=nw*2,h2=nh*2,O=new Uint32Array(w2*h2),g=(x,y)=>D[Math.max(0,Math.min(nh-1,y))*nw+Math.max(0,Math.min(nw-1,x))];
      for(let y=0;y<nh;y++)for(let x=0;x<nw;x++){const P0=g(x,y),A=g(x,y-1),B=g(x+1,y),C=g(x-1,y),Dd=g(x,y+1);let e0=P0,e1=P0,e2=P0,e3=P0;
        if(C!==B&&A!==Dd){if(C===A)e0=A;if(A===B)e1=B;if(Dd===C)e2=C;if(B===Dd)e3=Dd}
        O[(2*y)*w2+2*x]=e0;O[(2*y)*w2+2*x+1]=e1;O[(2*y+1)*w2+2*x]=e2;O[(2*y+1)*w2+2*x+1]=e3}
      D=O;nw=w2;nh=h2}
    r={T:D,tw:nw,th:nh};C.set(T,r);return r}
  function model(T0,box,hdW,k,sw,en,BK0){const Q=small(T0,en),T=Q.T;let m=MC.get(T);if(!m){m=new Map();MC.set(T,m)}const hdT=Math.max(.6,hdW*Q.tw/sw),key=(box?'b':'l')+hdT.toFixed(2)+'/'+k+(BK0?'k':'');let M=m.get(key);
    if(!M){let BK=null;if(BK0){const QB=small(BK0,en);if(QB.tw===Q.tw&&QB.th===Q.th)BK=QB.T}M=build(T,Q.tw,Q.th,box,hdT,k,BK);M.T=T;m.set(key,M)}return M}
  // ---------- per-object look ----------
  const BOXP=/crate|chest|crt|monitor|vend|desk|tbox|tvboard|sign|elevdoor|stair|arcade|cart|ped|perch|obelisk|altar/i;
  const FLATP=/sign|tvboard|elevdoor|stair/i;
  const BOXI=/^(ammo|shells|cells|rockets|goldbar|fakebar|armor\d|truck|wpn)$/;
  const h32=(x,y)=>{let h=((x*73856093)^(y*19349663))>>>0;h=Math.imul(h^(h>>>13),1274126177)>>>0;return(h&1023)/1024};
  const solidAt=(x,y)=>{x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0};
  function propLook(q,w){
    if(q._vk===q.x*977+q.y)return;q._vk=q.x*977+q.y;
    const fx=q.x-(q.x|0),fy=q.y-(q.y|0),c=[[fx,-1,0],[1-fx,1,0],[fy,0,-1],[1-fy,0,1]].filter(([d,dx,dy])=>d<.62&&solidAt(q.x+dx*.7,q.y+dy*.7)).sort((a,b)=>a[0]-b[0]);
    let nx,ny;if(c.length){nx=-c[0][1];ny=-c[0][2]}else{const r=(h32(q.x*16|0,q.y*16|0)*4)|0;nx=[1,-1,0,0][r];ny=[0,0,1,-1][r]}
    q._vy=Math.atan2(-nx,ny);
    let back=.5;for(let d=.02;d<.5;d+=.02)if(solidAt(q.x-nx*d,q.y-ny*d)){back=d;break}
    q._vb=Math.max(.03,back-.03)}
  const RQ=new WeakMap();
  function rectish(T){let r=RQ.get(T);if(r!=null)return r;const Q=small(T,true),Tt=Q.T,tw=Q.tw,th=Q.th;let x0=tw,x1=-1,y0=th,y1=-1,n=0;for(let y=0;y<th;y++)for(let x=0;x<tw;x++)if(Tt[y*tw+x]){n++;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    r=n>40&&n/((x1-x0+1)*(y1-y0+1))>.9;RQ.set(T,r);return r}
  function backOf(e,T){const set=typeof ANIM!=='undefined'&&ANIM[e.D&&e.D.spr];if(!set||!set.back)return null;const B=Array.isArray(set.back)?set.back[0]:set.back;if(!B||B===T)return null;const[a,b]=dims(B),[c,d]=dims(T);return a===c&&b===d?B:null}
  function look(s,t,dt){const o=s.o,D=o.D||{},K=s.k,sw=(s.sw||s.s);
    if(K==='q'){const k=o.k||D.spr||'';propLook(o,sw);const box=BOXP.test(k)||D.chest||D.vendor||D.solid&&!D.boom&&!/barrel|butter|brazier|bone/.test(k);
      let hd=FLATP.test(k)?.04:box?(D.arcade?.25:sw*.42):sw*.5;hd=Math.min(hd,o._vb||.5);return{box,hd,k:.85,yaw:o._vy}}
    if(K==='p'){const box=BOXI.test(o.t||'');if(o._vp==null)o._vp=h32(o.x*31|0,o.y*29|0)*6.283;const yaw=o._vp+t*.0009;
      return{box,hd:box?sw*.36:sw*.42,k:.9,yaw,emis:1}}
    if(K==='e'){if(!CFG.enemies)return null;const e=o;let want;
      if(e.hp<=0)want=e._vyaw!=null?e._vyaw:Math.atan2(-(P.x-e.x),P.y-e.y);
      else{const mv=(e.spdNow||0)>.2||e.moving,atk=(e.atkT||0)>0||e.windup>0||e.charge||e.shooting,dx=P.x-e.x,dy=P.y-e.y;let hx,hy;if(mv&&e.fa!=null&&!atk){hx=Math.cos(e.fa);hy=Math.sin(e.fa)}else{hx=dx;hy=dy}want=Math.atan2(-hx,hy)}
      if(e._vyaw==null)e._vyaw=want;else{let d=want-e._vyaw;d=Math.atan2(Math.sin(d),Math.cos(d));const st=CFG.turn*(e.t==='boss'?.7:1)*dt;e._vyaw+=Math.max(-st,Math.min(st,d))}
      // anything still a solid rectangle after keying (a framed screen/sign foe) is a deep block, never a flat card
      if(rectish(s.T))return{box:true,hd:Math.min(e.t==='boss'?.5:.3,sw*.3),k:.8,yaw:e._vyaw,en:1};
      const hd=Math.min(e.t==='boss'?.55:.3,sw*.36);let yaw=e._vyaw,ox=0,oy=0;
      if(e.hp>0){const mv=(e.spdNow||0)>.2||e.moving,atk=(e.atkT||0)>0||e.windup>0||e.charge||e.shooting;
        if(mv&&!atk)yaw+=Math.sin(t*.012+(e.ph||0))*.12;
        if(atk){const l=Math.abs(Math.sin(t*.018+(e.ph||0)))*Math.min(.12,sw*.12);ox=-Math.sin(yaw)*l;oy=Math.cos(yaw)*l}}
      return{box:false,hd,k:.8,yaw,ox,oy,en:1,bk:backOf(e,s.T)}}
    return null}
  // ---------- raster ----------
  let MK=new Int32Array(1),stamp=1;
  const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  let lastT=0,frameN=0,budget=0;const ST={drawn:0,bill:0,ms:0};
  function draw(s,dX,dY,pX,pY,fog,t){
    if(!CFG.on||!s.o||!s.T)return false;
    if(t!==lastT){const dt=Math.min(.1,Math.max(0,(t-lastT)/1000));lastT=t;frameN++;budget=CFG.maxObj;ST.drawn=0;ST.bill=0;ST.ms=0;draw.dt=dt}
    const T0=s.T,lh=H/s.ty,S=s.s;if(lh*S<CFG.lodPx||s.ty<CFG.near||budget<=0||ST.ms>CFG.msBudget){ST.bill++;return false}
    const L=look(s,t,draw.dt||.016);if(!L)return false;
    const sw=s.sw||s.s,M=model(T0,L.box,L.hd,L.k,sw,!!L.en,L.bk);if(!M.n)return false;const T=M.T,tw=M.tw,th=M.th,kx=tw/sw,NU=M.NU,NV=M.NV,NZ=M.NZ,BT=M.B,isBox=M.box;
    budget--;ST.drawn++;if(MK.length!==H)MK=new Int32Array(H);
    const Rx=Math.cos(L.yaw),Ry=Math.sin(L.yaw),Fx=-Ry,Fy=Rx,cxw=s.x+(L.ox||0),cyw=s.y+(L.oy||0),ox=P.x-cxw,oy=P.y-cyw,ou=(ox*Rx+oy*Ry)*kx+tw/2,ov=(ox*Fx+oy*Fy)*kx,hm=M.hmax;
    const inv=1/(pX*dY-dX*pY),hu=sw/2,hv=hm/kx;let xa=W,xb=-1,behind=false;
    for(const cu of[-hu,hu])for(const cv of[-hv,hv]){const wx=cxw+Rx*cu+Fx*cv-P.x,wy=cyw+Ry*cu+Fy*cv-P.y,tx=inv*(dY*wx-dX*wy),ty=inv*(-pY*wx+pX*wy);if(ty<NEAR){behind=true;continue}const sx=(W/2)*(1+tx/ty);if(sx<xa)xa=sx;if(sx>xb)xb=sx}
    if(behind){xa=0;xb=W-1}xa=Math.max(0,Math.floor(xa));xb=Math.min(W-1,Math.ceil(xb));if(xb<xa)return true;
    const f0=s.glow?256:fog(s.ty);if(f0<=0)return true;
    const sl=AL.length&&lightAt(s.x,s.y),lr=sl?LT[0]:0,lg=sl?LT[1]:0,lb=sl?LT[2]:0,z=s.z,hit=s.hit,R=M.R,cs=M.cs,glow=s.glow;
    const dR=(dX*Rx+dY*Ry)*kx,pR=(pX*Rx+pY*Ry)*kx,dF=(dX*Fx+dY*Fy)*kx,pF=(pX*Fx+pY*Fy)*kx;
    // per-pixel shade: unit normal (wx,wy,wz) vs camera key light (lx,ly) and sky fill; rim light on grazing angles
    let lx=0,ly=0;const RIM=L.en?44:26;const GX=window.TT&&TT.gfx,hzk=GX&&GX.on&&!glow?GX.haze(s.ty)*.6:0,FC=GX?GX.fc:null;
    const put=(x,y,c,nx,ny,nz)=>{let r=c&255,g=(c>>>8)&255,b=(c>>>16)&255;const mx=r>g?(r>b?r:b):(g>b?g:b),mn=r<g?(r<b?r:b):(g<b?g:b);
      const kd=nx*lx+ny*ly,dif=(kd>0?kd:0)+nz*.32,sky=nz>0?nz*.22:nz*.08;let m=.34+.74*(dif>0?dif:0)+sky;if(m<.22)m=.22;
      const emis=(mx>222&&mx-mn>80)||(L.emis&&mx>200);if(emis&&m<1.05)m=1.05;
      const rim=kd<.35?(.35-kd)*(.35-kd)*RIM*(nz>-.3?1:.4):0;
      let ff=glow?256:f0+((BAY[(y&3)*4+(x&3)]-8)<<1);if(ff<0)ff=0;else if(ff>256)ff=256;const fm=ff*m,fq=ff/256;
      r=((r*(fm+lr*m))>>8)+rim*fq;g=((g*(fm+lg*m))>>8)+rim*fq;b=((b*(fm+lb*m))>>8)+rim*1.15*fq;
      if(hzk>0){const q=1-hzk*.45;r=r*q+FC[0]*hzk;g=g*q+FC[1]*hzk;b=b*q+FC[2]*hzk}
      if(hit){r=r*.45+150;g=g*.45+128;b=b*.45+72} // warm crumb-gold flash, keeps the form readable
      buf[y*W+x]=(0xff000000|((b>255?255:b|0)<<16)|((g>255?255:g|0)<<8)|(r>255?255:r|0))>>>0};
    for(let x=xa;x<=xb;x++){
      const zb=zbuf[x];const cx=2*x/W-1,du=dR+pR*cx,dv=dF+pF*cx;
      {const rx=dX+pX*cx,ry=dY+pY*cx,il=1/Math.sqrt(rx*rx+ry*ry);lx=-rx*il*.94;ly=-ry*il*.94}
      let ta,tb;if(Math.abs(dv)<1e-9){if(Math.abs(ov)>hm)continue;ta=-1e9;tb=1e9}else{ta=(-hm-ov)/dv;tb=(hm-ov)/dv;if(ta>tb){const q=ta;ta=tb;tb=q}}
      if(Math.abs(du)<1e-9){if(ou<0||ou>=tw)continue}else{let u0=(0-ou)/du,u1=(tw-ou)/du;if(u0>u1){const q=u0;u0=u1;u1=q}if(u0>ta)ta=u0;if(u1<tb)tb=u1}
      if(ta<NEAR)ta=NEAR;if(ta>=tb||ta>=zb)continue;
      const ua=ou+du*ta,ub=ou+du*tb;let i0=Math.floor(Math.min(ua,ub)),i1=Math.floor(Math.max(ua,ub));if(i0<0)i0=0;if(i1>tw-1)i1=tw-1;
      const st=++stamp,znx=ZN[x],zny=ZNY[x],stepI=du>=0?1:-1;let iS=stepI>0?i0:i1,iE=stepI>0?i1+1:i0-1,cov=0,cA=0,cB=0;
      for(let i=iS;i!==iE;i+=stepI){let tu0,tu1;if(Math.abs(du)<1e-9){tu0=-1e9;tu1=1e9}else{tu0=(i-ou)/du;tu1=(i+1-ou)/du;if(tu0>tu1){const q=tu0;tu0=tu1;tu1=q}}
        if(tu0>=zb)break;
        for(let r=cs[i];r<cs[i+1];r++){const h=R[r*3+2];let tv0,tv1;if(Math.abs(dv)<1e-9){tv0=-1e9;tv1=1e9}else{tv0=(-h-ov)/dv;tv1=(h-ov)/dv;if(tv0>tv1){const q=tv0;tv0=tv1;tv1=q}}
          let te=tu0>tv0?tu0:tv0;const tx=tu1<tv1?tu1:tv1;if(te>=tx||tx<=NEAR)continue;const side=tu0>tv0;if(te<NEAR)te=NEAR;if(te>=zb)continue;
          const y0=R[r*3],y1=R[r*3+1];
          const yl=te>znx?zny:H;const lE=H/te,bE=HZ+lE*(.5-z),sE=lE*S/th,tE=bE-(th-y0)*sE,oE=bE-(th-y1)*sE;
          let ya=Math.max(0,Math.ceil(tE-.5)),yb2=Math.min(yl,Math.ceil(oE-.5));
          if(tx<1e8){const lX=H/tx,bX=HZ+lX*(.5-z),sX=lX*S/th;const ta2=Math.max(0,Math.ceil(bX-(th-y0)*sX-.5)),tb2=Math.min(yl,Math.ceil(bX-(th-y1)*sX-.5));if(cB>cA&&Math.min(ya,ta2)>=cA&&Math.max(yb2,tb2)<=cB)continue}else if(cB>cA&&ya>=cA&&yb2<=cB)continue;
          const vh=ov+dv*te,sv=vh>=0?1:-1,TX=(sv<0&&BT)?BT:T;
          // box faces: exact flat normals; lathe: the smooth per-texel normal (side entries use it too, so curves never band)
          let bnx=0,bny=0;if(isBox){if(side){const su=du>0?-1:1;bnx=Rx*su;bny=Ry*su}else{bnx=Fx*sv;bny=Fy*sv}}
          const si=isBox&&side?Math.max(0,Math.min(tw-1,i+(du>0?2:-2))):i;
          for(let y=ya;y<yb2;y++){if(MK[y]===st)continue;MK[y]=st;cov++;let rr=(th-(bE-y-.5)/sE)|0;if(rr<y0)rr=y0;else if(rr>=y1)rr=y1-1;const ti=rr*tw+i;const c=(si!==i&&TX[rr*tw+si])||TX[ti];if(!c)continue;
            if(isBox)put(x,y,c,bnx,bny,0);else{const nu=NU[ti],nv=NV[ti]*sv;put(x,y,c,Rx*nu+Fx*nv,Ry*nu+Fy*nv,NZ[ti])}}
          if(tx<1e8){const lX=H/tx,bX=HZ+lX*(.5-z),sX=lX*S/th,tX=bX-(th-y0)*sX,oX=bX-(th-y1)*sX;
            if(tX<tE){const yy0=Math.max(0,Math.ceil(tX-.5)),yy1=Math.min(yl,ya);const c=(y0+2<y1&&TX[(y0+2)*tw+i])||TX[y0*tw+i];for(let y=yy0;y<yy1;y++){if(MK[y]===st)continue;MK[y]=st;cov++;put(x,y,c,0,0,1)}}
            if(oX>oE){const yy0=Math.max(0,yb2),yy1=Math.min(yl,Math.ceil(oX-.5));const c=(y1-3>=y0&&TX[(y1-3)*tw+i])||TX[(y1-1)*tw+i];for(let y=yy0;y<yy1;y++){if(MK[y]===st)continue;MK[y]=st;cov++;put(x,y,c,0,0,-.8)}}}
          if(ya<yb2){if(cB<=cA){cA=ya;cB=yb2}else if(ya<=cB&&yb2>=cA){if(ya<cA)cA=ya;if(yb2>cB)cB=yb2}}}
        if(cov>=H)break}
    }
    return true}
  if(typeof sprFrame==='function'){const _sf=sprFrame;sprFrame=function(e,t){const T=_sf(e,t);if(!CFG.on||!CFG.enemies)return T;const set=typeof ANIM!=='undefined'&&ANIM[e.D&&e.D.spr];
    if(set&&((set.side&&T===set.side)||(set.back&&T===set.back))){e._flip=0;const fr=((e.spdNow||0)>.2||e.moving)?(set.walk||set.idle):set.idle;return fr[(((t/140)|0)%fr.length)]}return T}}
  const timed=function(s,a,b,c,d,f,t){const t0=performance.now();const r=draw(s,a,b,c,d,f,t);ST.ms+=performance.now()-t0;return r};
  window.VOXDRAW=timed;
  if(window.TT){TT.vox={CFG,ST,model,VER};TT.v0225=VER}
})();
