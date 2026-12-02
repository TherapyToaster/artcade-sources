// ---------- render ----------
const BAY4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function fogDither(f,x,y){return Math.max(0,Math.min(256,f+((BAY4[(y&3)*4+(x&3)]-8)<<1)))}
function shade(c,f){return(0xff000000|((((c>>>16)&255)*f>>8)<<16)|((((c>>>8)&255)*f>>8)<<8)|(((c&255)*f)>>8))>>>0}
// v0.22.0 pitch: HZ is the horizon row for THIS frame (H/2 + a whole-pixel y-shear from P.look).
// Every world pass (walls, floor/ceiling, sky, sprites, particles, pops, decals, markers) projects against HZ;
// the camera height term stays H/2, so depth never changes with pitch. HUD/gun/overlays keep using H.
let HZ=0,SPRZ=null; // SPRZ: v0.22.2 sprite grounding (set by 99-v0222-place.js)
const LOOK_SHEAR=.58,LOOK_CAP=.30;
function lookShear(){if(!P)return 0;const m=H*LOOK_CAP;return Math.round(Math.max(-m,Math.min(m,Math.tan(P.look||0)*H*LOOK_SHEAR)))}
function horizon(){return HZ||H/2}
function proj3(x,y,dX,dY,pX,pY,inv){const ox=x-P.x,oy=y-P.y;return[inv*(dY*ox-dX*oy),inv*(-pY*ox+pX*oy)]}
// v0.4 lighting: braziers, CRTs, vendor lamps, muzzle flashes and explosions light walls, floor and sprites (colored, flickering)
let AL=[];
function activeLights(t){AL=[];for(const L of lights){const dx=L.x-P.x,dy=L.y-P.y;if(dx*dx+dy*dy>196)continue;let I=L.I;
  if(L.ttl!=null)I*=Math.max(0,L.ttl/L.t0);else I*=.82+.12*Math.sin(t*.011+L.ph*7)+.06*Math.sin(t*.037+L.ph)+(Math.random()<.03?-.25:0);
  AL.push({x:L.x,y:L.y,R:L.R,R2:L.R*L.R,k:I/255,r:L.r,g:L.g,b:L.b})}if(AL.length>10){AL.sort((a,b)=>Math.hypot(a.x-P.x,a.y-P.y)-Math.hypot(b.x-P.x,b.y-P.y));AL.length=10}}
const LT=[0,0,0];function lightAt(x,y){let r=0,g=0,b=0;for(const L of AL){const dx=x-L.x,dy=y-L.y,d2=dx*dx+dy*dy;if(d2>=L.R2)continue;const k=(1-Math.sqrt(d2)/L.R)*L.k;r+=k*L.r;g+=k*L.g;b+=k*L.b}LT[0]=r;LT[1]=g;LT[2]=b;return r+g+b>3}
function lit(c,f,lr,lg,lb){const r=Math.min(255,((c&255)*(f+lr))>>8),g=Math.min(255,(((c>>>8)&255)*(f+lg))>>8),b=Math.min(255,(((c>>>16)&255)*(f+lb))>>8);return(0xff000000|(b<<16)|(g<<8)|r)>>>0}
function floorLights(dX,dY,pX,pY){if(!AL.length)return;const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY;
  for(let y=Math.max(0,(HZ+8)|0);y<H;y++){const rd=(H/2)/(y-HZ);if(rd>13)continue;const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W;let fx=P.x+rd*r0x,fy=P.y+rd*r0y;const near=AL.filter(L=>Math.abs(L.x-(P.x+rd*dX))<L.R+rd*1.4&&Math.abs(L.y-(P.y+rd*dY))<L.R+rd*1.4);if(!near.length)continue;
   for(let x=0;x<W;x++,fx+=sx,fy+=sy){let r=0,g=0,b=0;for(const L of near){const dx=fx-L.x,dy=fy-L.y,d2=dx*dx+dy*dy;if(d2>=L.R2)continue;const q=1-Math.sqrt(d2)/L.R,k=q*q*L.k*.55;r+=k*L.r;g+=k*L.g;b+=k*L.b}
    if(r+g+b<2)continue;const i=y*W+x,c=buf[i];buf[i]=(0xff000000|(Math.min(255,((c>>>16)&255)+b)<<16)|(Math.min(255,((c>>>8)&255)+g)<<8)|Math.min(255,(c&255)+r))>>>0}}}
let ZN=new Float32Array(0),ZNY=new Int16Array(0);
function wallCol(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick){let wx=side?P.x+pd*rx:P.y+pd*ry;wx-=Math.floor(wx);
  let S=WSPEC.size?WSPEC.get(ci):null;if(S&&S.face!==(side?ci-sy*MW:ci-sx))S=null;
  const T=TEX[tile-1],ts=(T&&T.ts)||TS;let tx=(wx*ts)|0;if((!side&&rx<0)||(side&&ry>0))tx=ts-1-tx;
  const lh=H/pd,st=HZ-lh/2+op*lh,y0=Math.max(0,st|0),y1=Math.min(H,(HZ+lh/2)|0),stp=ts/lh;let f=FL.fog?Math.max(0,Math.min(256,256*(1-pd/FL.fog))):Math.max(50,Math.min(256,280-pd*20));if(side)f=(f*.78)|0;f=(f*flick)|0;const hasL=AL.length&&lightAt(P.x+pd*rx,P.y+pd*ry),lr=LT[0],lg=LT[1],lb=LT[2];
  {const ub=st-(WALLH-1)*lh,u0=Math.max(0,ub|0),u1=Math.min(H,y0);if(u1>u0&&T){let tp=(u0-st)*stp;const fu=(f*.92)|0,fl2=(f*.5)|0,sy0=u1-Math.max(1,(lh*.035)|0);for(let y=u0;y<u1;y++){buf[y*W+x]=shade(T[(((tp|0)%ts+ts)%ts)*ts+tx],fogDither(y>=sy0?fl2:fu,x,y));tp+=stp}}} // v0.22.3 upper wall band + trim ledge
  if((tile==8||tile==10)&&Math.random()<.03)tx=(tx+((Math.random()*20)|0))&(ts-1);
  if(secretSet.has(ci))f=(f*(.93+.07*Math.sin(t*.0047+ci)+(Math.sin(t*.0131+ci*3)>.985?.12:0)))|0; // v0.7 secret tell: faint warm flicker
  if(S){let u=(wx*128)|0;if((!side&&rx<0)||(side&&ry>0))u=127-u;const B=S.Ts.length>1?S.Ts[(((t/S.ms)|0)+(S.ph||0))%S.Ts.length]:S.Ts[0],stp2=128/lh;let v=(y0-st)*stp2;
   if(S.lit){const fe=Math.max(f,S.lit);if(hasL)for(let y=y0;y<y1;y++){buf[y*W+x]=lit(B[((v|0)&127)*128+u],fogDither(fe,x,y),lr,lg,lb);v+=stp2}else for(let y=y0;y<y1;y++){buf[y*W+x]=shade(B[((v|0)&127)*128+u],fogDither(fe,x,y));v+=stp2}return}
   const fe=Math.max(f,S.art?200:215);for(let y=y0;y<y1;y++){buf[y*W+x]=shade(B[((v|0)&127)*128+u],fogDither(fe,x,y));v+=stp2}return}
  let tp=(y0-st)*stp;if(hasL)for(let y=y0;y<y1;y++){buf[y*W+x]=lit(T[((tp|0)&(ts-1))*ts+tx],fogDither(f,x,y),lr,lg,lb);tp+=stp}else for(let y=y0;y<y1;y++){buf[y*W+x]=shade(T[((tp|0)&(ts-1))*ts+tx],fogDither(f,x,y));tp+=stp}}
function render(t,rdt){
 HZ=H/2+lookShear();activeLights(t);animTick(t);
 const dX=Math.cos(P.a),dY=Math.sin(P.a),pX=-dY*PL,pY=dX*PL;
 let inv,ox=0,oy=0,fog;let GLON=typeof GLR==='object'&&GLR.active&&GLR.on(); // v0.24.0: WebGL draws the world; 2D canvas keeps only overlays
 if(GLON){try{GLR.frame(t,rdt,dX,dY,pX,pY)}catch(e){GLON=false;try{GLR.kill('frame: '+(e&&e.message||e))}catch(_){}}} // v0.24.3: a GL throw falls back to 2D, never kills the loop
 if(GLON){inv=1/(pX*dY-dX*pY);fog=d=>256;ctx.clearRect(0,0,W,H);P.shake=Math.max(0,P.shake-rdt*14)}else{
 const flick=theme.flick&&(Math.sin(t*.0137)+Math.sin(t*.031+1))>1.75?.72:1;
 castWorld(t,rdt||.016,dX,dY,pX,pY,flick);floorLights(dX,dY,pX,pY);
 // v0.7.2: a sinking secret wall is a partial column — the ray continues through it, the room behind is drawn first (full
 // walls, painting, sprites), then the remaining lower part of the sinking wall on top. ZN/ZNY clip sprites behind it.
 if(ZN.length!==W){ZN=new Float32Array(W);ZNY=new Int16Array(W)}
 for(let x=0;x<W;x++){const cx=2*x/W-1,rx=dX+pX*cx,ry=dY+pY*cx;let mx=P.x|0,my=P.y|0;const ddx=Math.abs(1/rx),ddy=Math.abs(1/ry);let sx,sy,sdx,sdy,side=0,tile=0,nI=-1,nS=0,nP=0,nT=0;
  if(rx<0){sx=-1;sdx=(P.x-mx)*ddx}else{sx=1;sdx=(mx+1-P.x)*ddx}if(ry<0){sy=-1;sdy=(P.y-my)*ddy}else{sy=1;sdy=(my+1-P.y)*ddy}
  while(true){seen[my*MW+mx]=1;if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}tile=map[my*MW+mx];if(tile>0){const c=my*MW+mx;seen[c]=1;if(nI<0&&OPENING.size&&OPENING.has(c)){nI=c;nS=side;nP=side?sdy-ddy:sdx-ddx;nT=tile;continue}break}}
  const pd=side?sdy-ddy:sdx-ddx;zbuf[x]=pd;wallCol(x,tile,my*MW+mx,pd,side,rx,ry,sx,sy,0,t,flick);
  if(nI>=0){const op=OPENING.get(nI)||0,lh=H/nP;ZN[x]=nP;ZNY[x]=Math.max(0,Math.min(H,(HZ-lh/2+op*lh-(WALLH-1)*lh)|0));wallCol(x,nT,nI,nP,nS,rx,ry,sx,sy,op,t,flick)}else ZN[x]=1e9}
 if(typeof postWalls==='function')postWalls(dX,dY,pX,pY,t); // v0.23.0 AO / reflection / floor tone
 fog=FL.fog?(d=>Math.max(0,256*(1-d/FL.fog))):(d=>Math.max(60,Math.min(256,290-d*20)));
 // sprites
 const sp=[],pulse=(t/120|0)&1;for(const e of ents){let T,s=e.s,z=(e.hoverZ||0);
  if(e.t=='boss'){const ph=e.B.phases[e.phase||0];T=bossTex(e,t)||(e.freed?(e.B.finale?SPR.glitch2:SPR.gold):e.shielded?SPR.blankeyS:e.mask?SPR[e.mask=='comedy'?'nitC':'nitT']:SPR[ph.spr]);z+=e.freed?.1+Math.sin(t*.004)*.05:Math.sin(e.ph*.5)*.04}
  else if(e.hp<=0){T=(typeof sprDead==='function'&&sprDead(e))||SPR.corpse;s=.6}else{if(typeof sprFrame==='function')T=sprFrame(e,t);else T=e.tex?e.tex[pulse]:SPR[e.D.spr];z+=e.D.bob?e.D.bob+Math.sin(e.ph)*.06:0;if(e._atlasOn&&((e.spdNow||0)>.2||e.moving))z+=Math.abs(Math.sin(t*.012))*.07;s*=1+Math.sin(e.ph*.7)*.035} // idle 'breathing' + atlas walk-bob
  if(e.t=='boss'&&e.freed&&e.B.finale&&P.freedT<=1.2)continue;
  if(e._lx!=null){const dx=e.x-e._lx,dy=e.y-e._ly;if(dx*dx+dy*dy>1e-6)e.fa=Math.atan2(dy,dx)}e._lx=e.x;e._ly=e.y;
  e._gz=(SPRZ&&!(e.t=='boss'&&e.freed))?SPRZ(e,T,s):0;z+=e._gz;
  sp.push({x:e.x,y:e.y,s,z,T,hit:e.hit>0&&!e.freed,flip:e._flip,o:e,k:'e'});}
 for(const p of pickups){const K2=PICKUPS[p.t];if(!K2)continue;let T=SPR[p.t],s=K2.s,z=(K2.float?.15+Math.sin(t*.004+p.x)*.05:0)+(p.pop||0),glow=p.glow||0;
  if(p.t=='skz'||p.t=='bone'){const v=p.v>=25?25:p.v>=5?5:1,fr=(window.TT&&TT.vox&&TT.vox.CFG.on)?0:(((t/90)+p.x*7+p.y*3)|0)&7;T=SPR['skz'+v+'f'+fr]||SPR['skz'+v+((fr%6==0)?'s':'')];s=v==25?.4:v==5?.34:.3;z=.04+Math.abs(Math.sin(t*.006+p.x*3))*.07;glow=1}
  else if(typeof ANIM!=='undefined'&&ANIM[p.t]&&ANIM[p.t].idle){T=ANIM[p.t].idle[(((t/160)+p.x)|0)%ANIM[p.t].idle.length]}
  else if(p.t=='wpn'){T=SPR['w_'+WEAPONS[p.w].id];glow=((t/200)|0)%2}
  sp.push({x:p.x,y:p.y,s,z,T,glow,o:p,k:'p'})}
 for(const q of props){if(q.gone)continue;const D=q.D;let T=D.anim?SPR[D.anim[(((t/170)+q.ph*3)|0)%2]]:D.spike?SPR[q.up?'spikeU':'spikeD']:SPR[q.opened&&D.open?D.open:D.spr];sp.push({x:q.x,y:q.y,s:D.s,z:SPRZ?SPRZ(q,T,D.s):0,T,hit:q.hit>0,glow:D.anim&&D.ember?1:0,o:q,k:'q'})}
 for(const p of pprojs)sp.push({x:p.x,y:p.y,s:.22,z:p.z!=null?p.z:.35,T:SPR.ptoast,glow:1});
 for(const p of projs)sp.push({x:p.x,y:p.y,s:p.s||.25,z:p.z!=null?p.z:.3,T:p.T,glow:1});
 for(const q of fx)sp.push(Object.assign({},q));
 inv=1/(pX*dY-dX*pY);for(const s of sp){[s.tx,s.ty]=proj3(s.x,s.y,dX,dY,pX,pY,inv)}sp.sort((a,b)=>b.ty-a.ty);
 for(const s of sp){if(s.ty<.15)continue;if(s.k&&typeof VOXDRAW==='function'&&VOXDRAW(s,dX,dY,pX,pY,fog,t))continue;const scx=(W/2)*(1+s.tx/s.ty),lh=H/s.ty,sh=lh*s.s,sw=lh*(s.sw||s.s),bot=HZ+lh/2-s.z*lh,top=bot-sh,x0=scx-sw/2;const f=s.glow?256:fog(s.ty),tw=s.T.tw||s.T.ts||0,th=s.T.th||s.T.ts||tw;if(f<=0)continue;const sl=!s.glow&&AL.length&&lightAt(s.x,s.y),slr=LT[0],slg=LT[1],slb=LT[2];
  for(let x=Math.max(0,x0|0);x<Math.min(W,(x0+sw)|0);x++){if(s.ty>=zbuf[x])continue;let tx=tw?Math.min(tw-1,((x-x0)*tw/sw)|0):(((x-x0)*TS/sw)|0)&63;if(s.flip)tx=(tw||TS)-1-tx;const yb=s.ty>ZN[x]?Math.min(bot,ZNY[x]):bot;for(let y=Math.max(0,top|0);y<Math.min(H,yb|0);y++){const c=tw?s.T[Math.min(th-1,((y-top)*th/sh)|0)*tw+tx]:s.T[(((y-top)*TS/sh)|0&63)*TS+tx];if(c){const ff=s.glow?256:fogDither(f,x,y);buf[y*W+x]=s.hit?0xffffffff:sl?lit(c,ff,slr,slg,slb):shade(c,ff)}}}}
 // particles (gibs, bone shards, sparks) — z-buffered pixel squares
 for(const q of parts){const[tx,ty]=proj3(q.x,q.y,dX,dY,pX,pY,inv);if(ty<.2)continue;const sx=((W/2)*(1+tx/ty))|0;if(sx<0||sx>=W||ty>=zbuf[sx])continue;const lh=H/ty,sy=(HZ+lh/2-q.z*lh)|0,sz=Math.max(1,Math.min(4,(q.sz*2.2/ty)|0)),c=q.dim?shade(q.c,Math.min(150,q.l*90)|0):q.l<.25?shade(q.c,180):q.c;
  for(let y=sy;y<sy+sz;y++)if(y>=0&&y<H)for(let x=sx;x<sx+sz&&x<W;x++)if(ty<zbuf[x]&&!(ty>ZN[x]&&y>=ZNY[x]))buf[y*W+x]=c}
 if(typeof postParts==='function')postParts(dX,dY,pX,pY,inv); // v0.23.0 projectile halos + glowing sparks
 skyOverlay(t);
 // datamosh bands
 const g=stats.glitch*(shadesOn?.25:1);if(itia)itiaFilter(t);if(Math.random()<(shadesOn?.01:.05)+g*.5){const n=1+((Math.random()*3*(1+g))|0);for(let i=0;i<n;i++){const y0=(Math.random()*H)|0,hh=1+((Math.random()*6)|0),dx=((Math.random()-.5)*30*(.3+g))|0;for(let y=y0;y<Math.min(H,y0+hh);y++){const r=buf.slice(y*W,y*W+W);for(let x=0;x<W;x++){let c=r[(x-dx+W)%W];if(i&1)c=(c&0xff00ff00)|((c&0xff)<<16)|((c>>>16)&0xff);buf[y*W+x]=c}}}}
 if(bsod)for(let i=0;i<buf.length;i++){const c=buf[i],l=((c&255)+((c>>>8)&255)+((c>>>16)&255))/3;buf[i]=(0xff000000|(Math.min(255,90+l)<<16)|((l*.6)<<8)|(l*.5))>>>0}
 // screen shake: offset the whole frame
 P.shake=Math.max(0,P.shake-rdt*14);ox=P.shake>.2?Math.round((Math.random()-.5)*2*P.shake):0;oy=P.shake>.2?Math.round((Math.random()-.5)*2*P.shake):0;
 if(typeof gfxWorldPass==='function')gfxWorldPass(t,rdt);if(ox||oy){ctx.fillStyle='#000';ctx.fillRect(0,0,W,H)}ctx.putImageData(img,ox,oy);
 }
 // world text pops
 ctx.font='7px monospace';ctx.textAlign='center';for(const q of pops){const[tx,ty]=proj3(q.x,q.y,dX,dY,pX,pY,inv);if(ty<.3)continue;const sx=(W/2)*(1+tx/ty);if(sx<0||sx>=W||ty>=zbuf[sx|0]+.3)continue;const lh=H/ty;
  ctx.globalAlpha=Math.min(1,q.l*2);ctx.fillStyle='#000';ctx.fillText(q.s,sx+1+ox,HZ+lh/2-q.z*lh+1+oy);ctx.fillStyle=q.c;ctx.fillText(q.s,sx+ox,HZ+lh/2-q.z*lh+oy)}ctx.globalAlpha=1;ctx.textAlign='left';
 // rail beam
 if(P.beam>0){ctx.globalAlpha=P.beam/.14;ctx.strokeStyle=WEAPONS[P.w].beam||'#00f0ff';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(W/2+6,H-40);ctx.lineTo(W/2,H/2);ctx.stroke();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();ctx.globalAlpha=1}
 drawWeapon(rdt);
 if(fl.t>0){ctx.globalAlpha=Math.max(0,fl.t/fl.d)*(shadesOn?.15:.35);ctx.fillStyle=fl.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
 // damage vignette + low-HP pulse
 const vg=Math.max(P.hurtT>0?P.hurtT/.3:0,P.hp<P.maxhp*.3?.35+Math.sin(t*.008)*.2:0);if(vg>0){const gr=ctx.createRadialGradient(W/2,H/2,60,W/2,H/2,190);gr.addColorStop(0,'rgba(255,0,48,0)');gr.addColorStop(1,'rgba(255,0,48,'+(.7*vg).toFixed(2)+')');ctx.fillStyle=gr;ctx.fillRect(0,0,W,H)}
 if(bsod){ctx.fillStyle='rgba(0,0,170,.55)';ctx.fillRect(40,60,240,52);ctx.fillStyle='#fff';ctx.font='8px monospace';ctx.fillText('A fatal exception 0x1776 has occurred at',48,76);ctx.fillText('SKULLZ:404. The universe is watching you.',48,88);ctx.fillText('Press B to continue being a nice human _',48,100)}
 if(boss&&boss.awake&&!boss.freed){const bw=Math.min(220,W-24),bx=(W-bw)/2,by=H>=260?48:28,fr=Math.max(0,boss.hp/boss.max);ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(bx-3,by-14,bw+6,H>=260?36:28);
  ctx.fillStyle='#2a0018';ctx.fillRect(bx,by,bw,6);ctx.fillStyle=boss.rage?(t%300<150?'#ff0040':'#ff00c8'):boss.B.col;ctx.fillRect(bx,by,bw*fr,6);
  for(const ph of boss.B.phases)if(ph.hp<1){ctx.fillStyle='#fff';ctx.fillRect(bx+bw*ph.hp,by-1,1,8)}ctx.fillStyle='#00f0ff';ctx.fillRect(bx+bw*fr-1,by,2,6);
  ctx.fillStyle=boss.rage?'#ff3050':'#FFD400';ctx.font=(H>=260?8:7)+'px monospace';const bn=(boss.B.id=='toasty'&&!boss.phase?'TOASTY COTY ████ THE ORIGINAL':(boss.B.freed||boss.name||boss.B.n));ctx.fillText(bn,bx,by-5);const st=(boss.rage?'ENRAGED':'')+(boss.shielded?(boss.rage?' · ':'')+'SHIELDED':'')+(boss.mask?(boss.rage||boss.shielded?' · ':'')+boss.mask.toUpperCase():'');if(st){ctx.fillStyle='#00f0ff';ctx.font='6px monospace';ctx.fillText(st,bx,by+16)}
  if(boss.B.trig){const m=(boss.trigM||0)/boss.B.trig,ty=by+(st?20:8);ctx.fillStyle='#3b1537';ctx.fillRect(bx,ty,bw,3);ctx.fillStyle=m>.75&&t%200<100?'#fff':'#ff4fd8';ctx.fillRect(bx,ty,bw*m,3);ctx.fillStyle='#ff4fd8';ctx.fillText('TRIGGER METER',bx,ty+11)}}
 if(P.card&&P.card.t>0){const a=Math.min(1,P.card.t*2,(2.6-P.card.t)*4);ctx.globalAlpha=a;ctx.fillStyle='rgba(0,0,0,.8)';ctx.fillRect(30,60,W-60,34);ctx.strokeStyle=P.card.c;ctx.lineWidth=2;ctx.strokeRect(30,60,W-60,34);ctx.fillStyle=P.card.c;ctx.font='bold 11px monospace';ctx.textAlign='center';ctx.fillText(P.card.s,W/2,82);ctx.textAlign='left';ctx.globalAlpha=1}
 if(P.shield>0){ctx.fillStyle='#FFD400';ctx.font='7px monospace';ctx.fillText('🟨 BLANKEY SHIELD '+Math.ceil(P.shield),4,boss&&boss.awake&&!boss.freed?(H>=260?82:58):30)}
 if(P.slowT>0){ctx.fillStyle='rgba(255,212,0,.18)';for(let y=0;y<H;y+=12)ctx.fillRect(0,y,W,2);for(let x=0;x<W;x+=12)ctx.fillRect(x,0,2,H)}
 if(P.lockT>0){ctx.fillStyle='#FFD400';ctx.font='bold 10px monospace';ctx.textAlign='center';ctx.fillText('🔒 LOCKED OUT',W/2,H-80);ctx.textAlign='left'}
 if(run.shards&&!run.insiderDone){ctx.fillStyle='#e3b303';ctx.font='7px monospace';ctx.fillText('▲ INSIDER SHARDS '+run.shards+'/'+SHARDS_NEEDED,4,FL.curse?20:10)}
 if(FL.curse){ctx.fillStyle='#ff0040';ctx.font='7px monospace';ctx.fillText('CURSED: '+FL.curse.n,4,10)}
 if(run.streak>=3&&run.streakT>0){ctx.fillStyle='#00f0ff';ctx.font='8px monospace';ctx.textAlign='right';ctx.fillText(run.streak+'X STREAK',W-4,10);ctx.textAlign='left'}
 if(showMap)drawMap();
 // v0.20.1: no center reticle / plus. Shots still originate at screen center.
 if(typeof drawFX==='function')drawFX(t,rdt,ox,oy);
}
function drawWeapon(rdt){const w=WEAPONS[P.w];P.kick=Math.max(0,(P.kick||0)-rdt*60);const r=P.kick|0,bob=Math.sin(performance.now()*.008)*(P.moving?2:0);
 const sw=w.kind=='melee'&&P.swing>0?Math.sin((1-P.swing/.18)*Math.PI):0;ctx.drawImage(WC[P.w],W/2-55-sw*30,H-70+r+bob-sw*26);
 if(P.flash>0){const F=w.flash;if(!F.r)return;const y=(w.fy||H-74)+r,k=P.flash/F.t;ctx.globalAlpha=.12*k;ctx.fillStyle=F.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1; // light the room
  ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,y,F.r*k+3,0,7);ctx.fill();ctx.fillStyle=F.c;for(let i=0;i<8;i++){const a=i*.785+Math.random()*.5,l=F.r*(1.2+Math.random());ctx.fillRect(W/2+Math.cos(a)*l-2,y+Math.sin(a)*l*.7-2,4,4)}
  ctx.globalAlpha=.6;ctx.beginPath();ctx.arc(W/2,y,F.r*1.7*k,0,7);ctx.fill();ctx.globalAlpha=1}}
function drawMap(){const s=Math.max(3,Math.min(8,Math.floor(300/MW),Math.floor(170/MH))),ox=(W-MW*s)/2,oy=(H-MH*s)/2-6;ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(ox-6,oy-14,MW*s+12,MH*s+20);ctx.fillStyle='#FFD400';ctx.font='8px monospace';ctx.fillText('AUTOMAP // '+theme.n+' // FLOOR '+run.floor+(isBoss(run.floor)?' // BOSS':''),ox,oy-5);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if((!seen[i]&&!(secretSet.has(i)&&perk('insider')))||(HIDDEN&&HIDDEN[i]))continue;const t=map[i];ctx.fillStyle=t==9?'#0f0':t==10?'#ff0040':t==TILE.insiderdoor?'#e3b303':secretSet.has(i)&&t&&perk('insider')?'#00f0ff':t==8?'#f0f':t?'#FFD400':'#2a2400';ctx.fillRect(ox+x*s,oy+y*s,s-(t?0:1),s-(t?0:1))}
 for(const p of pickups)if(seen[(p.y|0)*MW+(p.x|0)]){ctx.fillStyle=p.t=='skz'||p.t=='bone'?'#fff':p.t=='wpn'?'#ff00c8':p.t.startsWith('armor')?'#ff5a00':'#0ff';const z=p.t=='wpn'?3:2;ctx.fillRect(ox+p.x*s-z/2,oy+p.y*s-z/2,z,z)}
 for(const q of props)if(!q.gone&&seen[(q.y|0)*MW+(q.x|0)]&&(q.D.chest||q.D.vendor||q.D.hp)){ctx.fillStyle=q.D.vendor?'#00ff66':q.D.chest?(q.opened?'#5a4a10':'#FFD400'):'#8a5020';ctx.fillRect(ox+q.x*s-2,oy+q.y*s-2,4,4)}
 for(const e of ents)if(e.hp>0&&(e.elite||e.t=='boss'&&e.awake)&&seen[(e.y|0)*MW+(e.x|0)]){ctx.fillStyle=e.elite?e.elite.col:'#ff0040';ctx.fillRect(ox+e.x*s-2,oy+e.y*s-2,4,4)}
 const px=ox+P.x*s,py=oy+P.y*s;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px+Math.cos(P.a)*6,py+Math.sin(P.a)*6);ctx.lineTo(px+Math.cos(P.a+2.5)*4,py+Math.sin(P.a+2.5)*4);ctx.lineTo(px+Math.cos(P.a-2.5)*4,py+Math.sin(P.a-2.5)*4);ctx.closePath();ctx.stroke()}
function face(){const c=$('face'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,c.width,c.height);const low=P.hp<P.maxhp*.3,dx=low&&Math.random()<.3?((Math.random()-.5)*6)|0:0;g.drawImage(HERO,dx,0,c.width,c.height);
 if(low){g.fillStyle='#ff0040';g.fillRect(22,23,5,4);g.fillRect(38,23,5,4)}if(P.hurtT>0){g.globalAlpha=.4;g.fillStyle='#ff0030';g.fillRect(0,0,64,64);g.globalAlpha=1}}
function hud(){const w=WEAPONS[P.w];$('hp').textContent=Math.ceil(P.hp);$('am').textContent=w.amm?P[w.amm]:'∞';$('ap').textContent=Math.ceil(P.ap||0);$('ap').style.color=P.at?ARMOR[P.at].col:'#666';$('wn').textContent=(P.owned.indexOf(P.w)+1)+' '+w.n;$('kl').textContent=stats.kills+'/'+stats.total;$('bn').textContent=P.bones;
 $('fl').textContent=run.floor+(isBoss(run.floor)?' ☠':'')+(FL.curse?' ✖':'');$('hp').style.color=P.hp<30?'#ff3050':'#00f0ff';face();if(typeof hudHearts==='function')hudHearts()}

// #ITIA art filter (cheat 'itia'): gold/magenta/cyan posterize, like the ITIA collection
let itia=false;
function itiaFilter(t){const pal=[0xff000000,0xff23aadb,0xffc40ab1,0xffc0c47d,0xff03b3e3,0xffffffff];for(let i=0;i<buf.length;i++){const c=buf[i],l=((c&255)+((c>>>8)&255)+((c>>>16)&255))/3;buf[i]=pal[Math.min(5,(l/43)|0)]}}
