// ---- v0.7 render: scrolling camera, pit autotile styles, shaped minimap, deals, Toast Lord ----
{const _bake=bakeRoom;bakeRoom=function(room,theme){if(!room||(!v7Sized(room)&&room.shape!='closet'))return _bake(room,theme);
 if(room.shape=='closet')return _bake(room,theme);
 const S=Rsz(room),c=mkc(S.pw*HD,S.ph*HD),ctx=c.getContext('2d');ctx.imageSmoothingEnabled=false;
 room.lights=[];room.tvs=[];room.candles=[];room.floors=room.floors||[];
 const occ=(ox,oy)=>cellOccupied(room,ox,oy),TW=15*TILE,TH=9*TILE,FW=13*TILE,FH=7*TILE;
 for(const cell of roomCells(room)){
  const g=new Uint8Array(91),ox=cell.ox*13,oy=cell.oy*7;
  if(room.grid7)for(let y=0;y<7;y++)for(let x=0;x<13;x++)g[y*13+x]=room.grid7[(oy+y)*room.gw+(ox+x)]||0;
  const doors={};for(const t of doorTiles(room))if(t.ox==cell.ox&&t.oy==cell.oy)doors[t.d]=1;
  const fake={kind:room.kind,grid:g,seed:(room.seed||1)+cell.ox*17+cell.oy*31,doors,secretDoors:{},candles:null,tvs:null,lights:null};
  const bg=_bake(fake,theme),dx=cell.ox*13*TILE,dy=cell.oy*7*TILE;
  ctx.drawImage(bg,TILE*HD,TILE*HD,FW*HD,FH*HD,(dx+TILE)*HD,(dy+TILE)*HD,FW*HD,FH*HD);
  const n=!occ(cell.ox,cell.oy-1),s=!occ(cell.ox,cell.oy+1),w=!occ(cell.ox-1,cell.oy),e=!occ(cell.ox+1,cell.oy);
  if(n){const sx=w?0:TILE,sw=TW-(w?0:TILE)-(e?0:TILE);ctx.drawImage(bg,sx*HD,0,sw*HD,TILE*HD,(dx+sx)*HD,dy*HD,sw*HD,TILE*HD)}
  if(s){const sx=w?0:TILE,sw=TW-(w?0:TILE)-(e?0:TILE);ctx.drawImage(bg,sx*HD,(TH-TILE)*HD,sw*HD,TILE*HD,(dx+sx)*HD,(dy+TH-TILE)*HD,sw*HD,TILE*HD)}
  if(w){const sy=n?0:TILE,sh=TH-(n?0:TILE)-(s?0:TILE);ctx.drawImage(bg,0,sy*HD,TILE*HD,sh*HD,dx*HD,(dy+sy)*HD,TILE*HD,sh*HD)}
  if(e){const sy=n?0:TILE,sh=TH-(n?0:TILE)-(s?0:TILE);ctx.drawImage(bg,(TW-TILE)*HD,sy*HD,TILE*HD,sh*HD,(dx+TW-TILE)*HD,(dy+sy)*HD,TILE*HD,sh*HD)}
  for(const L of fake.lights||[])room.lights.push({...L,x:L.x+ox*TILE,y:L.y+oy*TILE});
  for(const k of fake.candles||[])room.candles.push({...k,x:k.x+ox*TILE,y:k.y+oy*TILE});
  for(const tv of fake.tvs||[])room.tvs.push({...tv,x:tv.x+ox*TILE,y:tv.y+oy*TILE});
 }
 const T=THEMES[theme]||THEMES[1];
 v7UnifyFloor(ctx,room,T,S);
 if(V7_SHAPES[room.shape]&&V7_SHAPES[room.shape].miss){const[mx,my]=V7_SHAPES[room.shape].miss;
  let x0=mx*13*TILE,y0=my*7*TILE,x1=x0+15*TILE,y1=y0+9*TILE;
  if(occ(mx-1,my))x0+=2*TILE;if(occ(mx+1,my))x1-=2*TILE;
  if(occ(mx,my-1))y0+=2*TILE;if(occ(mx,my+1))y1-=2*TILE;
  if(x1>x0&&y1>y0){ctx.fillStyle=T.cap||'#110c07';ctx.fillRect(x0*HD,y0*HD,(x1-x0)*HD,(y1-y0)*HD);
   ctx.fillStyle=T.brick||'#3a2a14';ctx.fillRect((x0+2)*HD,(y0+2)*HD,Math.max(0,x1-x0-4)*HD,Math.max(0,y1-y0-4)*HD)}}
 if(typeof v7StripSeamDecor=='function')v7StripSeamDecor(room);
 return c}}
function v7Floorish(r,g,b,T){const hex=c=>{if(!c)return null;c=String(c).replace('#','');if(c.length===3)c=c[0]+c[0]+c[1]+c[1]+c[2]+c[2];return[parseInt(c.slice(0,2),16),parseInt(c.slice(2,4),16),parseInt(c.slice(4,6),16)]};
 const cols=[...(T&&T.floor||[]),T&&T.mortar,T&&T.speck,...((T&&T.moss)||[])].map(hex).filter(Boolean);
 for(const c of cols){if(Math.abs(c[0]-r)+Math.abs(c[1]-g)+Math.abs(c[2]-b)<90)return true}
 for(const c of cols){if(Math.abs(c[0]-r)+Math.abs(c[1]-g)+Math.abs(c[2]-b)<140&&Math.abs((c[0]-c[2])-(r-b))<30)return true}return false}
function v7PaintFlagstones(ctx,x,y,w,h,T,seed){
 const R=RNG((seed||1)^0xa11e),P=new PB(w*HD,h*HD);
 paintFlagstonesHD(P,0,0,w*HD,h*HD,T||THEMES[1],R);
 if(T&&T.quilt){const fl=(T.floor||['#2a2116'])[0];for(let yy=8;yy<h*HD;yy+=32)for(let xx=0;xx<w*HD;xx+=3)if((xx>>1)%2)P.set(xx,yy,mix(fl,'#ffd400',.25));
  for(let xx=8;xx<w*HD;xx+=40)for(let yy=0;yy<h*HD;yy+=3)if((yy>>1)%2)P.set(xx,yy,mix(fl,'#ffd400',.25))}
 if(T&&T.grate){for(let i=0;i<4;i++){const gx=R.int(Math.max(1,w*HD-22)),gy=R.int(Math.max(1,h*HD-12));P.rect(gx,gy,22,12,'#0a0808');for(let k=1;k<22;k+=3)P.rect(gx+k,gy+1,1,10,'#3a3434');P.rect(gx,gy,22,1,'#4a4444')}}
 ctx.drawImage(P.canvas(),x*HD,y*HD)}
function v7UnifyFloor(ctx,room,T,S){
 const W=S.pw*HD,H=S.ph*HD,tmp=document.createElement('canvas');tmp.width=W;tmp.height=H;
 const g=tmp.getContext('2d');g.imageSmoothingEnabled=false;
 const snaps=[];if(room.grid7){for(let y=0;y<(S.gh||0);y++)for(let x=0;x<(S.gw||0);x++){if(!room.grid7[y*(room.gw||S.gw)+x])continue;
  const c=document.createElement('canvas');c.width=TILE*HD;c.height=TILE*HD;const cg=c.getContext('2d');cg.imageSmoothingEnabled=false;
  cg.drawImage(ctx.canvas,(x+1)*TILE*HD,(y+1)*TILE*HD,TILE*HD,TILE*HD,0,0,TILE*HD,TILE*HD);snaps.push({c,x:(x+1)*TILE,y:(y+1)*TILE})}}
 v7PaintFlagstones(g,TILE,TILE,S.pw-2*TILE,S.ph-2*TILE,T,room.seed||1);
 const src=g.getImageData(0,0,W,H).data,img=ctx.getImageData(0,0,W,H),dst=img.data;
 const onFl=(lx,ly)=>lx>=TILE&&ly>=TILE&&lx<S.pw-TILE&&ly<S.ph-TILE&&cellOccupied(room,Math.floor((lx-TILE)/(13*TILE)),Math.floor((ly-TILE)/(7*TILE)));
 for(let py=0;py<H;py++)for(let px=0;px<W;px++){const i=(py*W+px)*4;if(!onFl(px/HD,py/HD)||!v7Floorish(dst[i],dst[i+1],dst[i+2],T))continue;
  dst[i]=src[i];dst[i+1]=src[i+1];dst[i+2]=src[i+2]}
 for(let py=TILE*HD;py<H-TILE*HD;py++)for(let px=TILE*HD;px<W-TILE*HD;px++){const i=(py*W+px)*4;if(!onFl(px/HD,py/HD)||!v7Floorish(dst[i],dst[i+1],dst[i+2],T))continue;
  let d=99;for(const[dx,dy] of [[-2,0],[2,0],[0,-2],[0,2],[-4,0],[4,0],[0,-4],[0,4],[-8,0],[8,0],[0,-8],[0,8],[-10,0],[10,0],[0,-10],[0,10]]){
   const a=Math.abs(dx)+Math.abs(dy);if(a<d&&!onFl((px+dx)/HD,(py+dy)/HD))d=a}
  if(d>10)continue;const k=d<2?.55:d<5?.38:d<8?.2:.1;dst[i]*=1-k;dst[i+1]*=1-k;dst[i+2]*=1-k}
 ctx.putImageData(img,0,0);for(const s of snaps)ctx.drawImage(s.c,s.x*HD,s.y*HD);
 const tr=new PB(W,H);{const id=ctx.getImageData(0,0,W,H);tr.d.set(new Uint32Array(id.data.buffer))}
 floorTrimHD(tr,TILE*HD,W,H,T);ctx.drawImage(tr.canvas(),0,0)}

{const _drl=drawRoomLayer;drawRoomLayer=function(R,theme,ox,oy,live){if(!v7Sized(R))return _drl(R,theme,ox,oy,live);
 const S=Rsz(R);bx.save();bx.translate(ox,oy);if(R.bg)bx.drawImage(R.bg,0,0,S.pw,S.ph);
 const rooms=GS.run?GS.run.F.rooms:[];
 for(const t of doorTiles(R)){const kind=t.secret?'secret':doorKind(R,t.d,rooms);
  const open=t.secret?!!(R.secretOpen&&R.secretOpen[t.d]&&R.cleared): (R.cleared||(live&&GS.door&&GS.door.t>0));
  v7DrawDoor(bx,t,open,kind,theme,!!t.secret,R,S)}
 if(typeof drawWallArt=='function')drawWallArt(R);if(typeof drawVents=='function')drawVents(R);
 if(typeof drawPits=='function')drawPits(R);if(typeof drawFloorTraps=='function')drawFloorTraps(R);
 bx.restore()}}
function v7DrawDoor(ctx,t,open,kind,theme,cracked,R,S){const d=t.d,horiz=d=='n'||d=='s';
 const wantX=d=='w'?0:d=='e'?S.pw-16:(t.x+1)*TILE+8-12,wantY=d=='n'?0:d=='s'?S.ph-16:(t.y+1)*TILE+8-12;
 const origX=(d=='n'||d=='s')?RPW/2-12:(d=='w'?0:RPW-16),origY=d=='n'?0:d=='s'?RPH-16:RPH/2-12;
 ctx.save();ctx.translate(wantX-origX,wantY-origY);drawDoor(ctx,d,open,kind,theme,cracked,R);ctx.restore()}
{const _dp=drawPits;drawPits=function(R){if(!R||!R.pits)return;const S=Rsz(R),t=GS.t,style=R.pitStyle||'void';
 for(let y=0;y<S.gh;y++)for(let x=0;x<S.gw;x++){const i=y*S.gw+x,v=R.pits[i];const px=(x+1)*TILE,py=(y+1)*TILE;
  if(v==2){ // crumbling lip
   bx.fillStyle=style=='butter'?'#c9a24a':'#5a5044';bx.fillRect(px+1,py+1,TILE-2,TILE-2);
   bx.fillStyle='rgba(0,0,0,.35)';bx.fillRect(px+2,py+TILE-4,TILE-4,2);if((t+x*3+y*7)%40<6){bx.fillStyle='#8a8494';bx.fillRect(px+3+(t%5),py+2,1,1)}
   continue}
  if(v==3){const br=(R.bridges||[]).find(b=>b.i==i);if(br&&br.on){bx.fillStyle='#4a3a28';bx.fillRect(px,py+5,TILE,6);bx.fillStyle='#c8862a';bx.fillRect(px,py+6,TILE,1);continue}}
  if(!v7PitVal(R,x,y))continue;
  const m=pitMask(R,x,y);v7BlitPit(style,px,py,x,y,t,m)}
}}
const PITC={};
function v7BlitPit(style,px,py,x,y,t,m){
 const phase=((t>>1)+((x*3+y*5)&7))&7,key=style+'|'+m+'|'+phase;
 let c=PITC[key];
 if(!c){c=mkc(TILE*HD,TILE*HD);const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(HD,0,0,HD,0,0);
  v7FillPit(style,0,0,x,y,phase*2,m,g);PITC[key]=c}
 bx.drawImage(c,0,0,c.width,c.height,px,py,TILE,TILE)}
function v7FillPit(style,px,py,x,y,t,m,gc){
 gc=gc||bx;
 const inN=!(m&1),inE=!(m&2),inS=!(m&4),inW=!(m&8);
 gc.fillStyle='#050208';gc.fillRect(px,py,TILE,TILE);
 // recessed 3D well
 if(inN){gc.fillStyle='#3a3440';gc.fillRect(px,py,TILE,1.5);gc.fillStyle='#1c1820';gc.fillRect(px,py+1.5,TILE,2)}
 if(inW){gc.fillStyle='#2a2630';gc.fillRect(px,py,2,TILE);gc.fillStyle='#161218';gc.fillRect(px+2,py,1.5,TILE)}
 if(inE){gc.fillStyle='#08060a';gc.fillRect(px+TILE-3,py,3,TILE)}
 if(inS){gc.fillStyle='#070509';gc.fillRect(px,py+TILE-2,TILE,2)}
 const ix=px+(inW?3.5:.5),iy=py+(inN?3.5:.5),iw=TILE-(inW?3.5:.5)-(inE?3:.5),ih=TILE-(inN?3.5:.5)-(inS?2:.5);
 const well=(c)=>{gc.fillStyle=c;gc.fillRect(ix,iy,iw,ih)};
 if(style=='void'){well('#050308');const n=3+((x*13+y*7+t)&3);for(let i=0;i<n;i++){const gy=iy+(t*.4+i*4+x*3)%Math.max(1,ih);gc.fillStyle=i&1?'rgba(0,240,255,.4)':'rgba(255,43,214,.32)';gc.fillRect(ix+(i*5+t/2|0)%Math.max(1,iw),gy,2,.5)}
  if(((t+x*5+y*3)&15)==0){gc.fillStyle='#fff';gc.fillRect(ix+((t*3+x)%Math.max(1,iw)),iy+((t*2+y)%Math.max(1,ih)),.5,.5)}
  gc.fillStyle='rgba(122,44,255,.12)';gc.beginPath();gc.ellipse(ix+iw/2,iy+ih*.65,iw*.28,ih*.16,0,0,TAU);gc.fill()}
 else if(style=='grid'){well('#03060a');gc.strokeStyle='rgba(0,240,255,.5)';gc.lineWidth=.5;const off=(t*.3)%4;gc.beginPath();for(let i=-1;i<5;i++){gc.moveTo(ix,iy+i*4+off);gc.lineTo(ix+iw,iy+i*4+off)}gc.stroke();
  gc.strokeStyle='rgba(255,43,214,.35)';gc.beginPath();for(let i=-1;i<5;i++){gc.moveTo(ix+i*4+(off*1.4)%4,iy);gc.lineTo(ix+i*4+(off*1.4)%4,iy+ih)}gc.stroke();
  gc.fillStyle='rgba(0,0,0,.45)';gc.fillRect(ix+1,iy+ih-2,iw-2,1.5)}
 else if(style=='stone'){well('#120e0a');gc.fillStyle='#1c1610';gc.fillRect(ix,iy,iw,ih);gc.fillStyle='#2a2116';gc.fillRect(ix,iy,iw,1);
  gc.fillStyle='#0a0806';gc.fillRect(ix+1,iy+2,iw-2,ih-3);
  if(((t+x*9+y*4)%50)<8){gc.fillStyle='#8a8494';gc.fillRect(ix+1+(t%7),iy+1+(t%5),1,1)}
  gc.fillStyle='rgba(0,0,0,.5)';gc.beginPath();gc.ellipse(ix+iw/2,iy+ih*.7,iw*.3,ih*.14,0,0,TAU);gc.fill()}
 else if(style=='butter'){well('#3a2a08');gc.fillStyle='rgba(246,211,107,.9)';gc.beginPath();gc.ellipse(ix+iw/2,iy+ih*.55,iw*.42,ih*.38,0,0,TAU);gc.fill();
  gc.fillStyle='rgba(200,140,40,.75)';gc.beginPath();gc.ellipse(ix+iw/2,iy+ih*.65,iw*.3,ih*.22,0,0,TAU);gc.fill();
  gc.fillStyle='rgba(255,255,220,.35)';gc.beginPath();gc.ellipse(ix+iw/2-1,iy+ih*.4,iw*.16,ih*.1,0,0,TAU);gc.fill();
  if((t+x*4)%30<8){gc.fillStyle='rgba(255,255,200,.75)';gc.fillRect(ix+2+(t%6),iy+2,2,1)}}
 else if(style=='coil'){well('#100806');const glow=.55+.45*Math.sin(t*.12+x+y);gc.fillStyle='#1a0c06';gc.fillRect(ix,iy,iw,ih);
  gc.strokeStyle=`rgba(255,106,0,${.5+glow*.4})`;gc.lineWidth=1.4;
  gc.beginPath();for(let i=0;i<3;i++){const yy=iy+2+i*3.2+Math.sin(t*.2+i)*0.6;gc.moveTo(ix+1,yy);gc.lineTo(ix+iw-1,yy)}gc.stroke();
  gc.strokeStyle=`rgba(255,200,80,${.25+glow*.3})`;gc.lineWidth=.5;gc.beginPath();for(let i=0;i<3;i++){const yy=iy+1.6+i*3.2+Math.sin(t*.2+i)*0.6;gc.moveTo(ix+1,yy);gc.lineTo(ix+iw-1,yy)}gc.stroke();
  gc.fillStyle=`rgba(255,180,40,${.2+glow*.3})`;gc.fillRect(ix+1,iy+ih-2,iw-2,1.5)}
 else if(style=='magma'){const g=.5+.5*Math.sin(t*.15+x*.7+y);well('#1a0600');gc.fillStyle=`rgb(${180+g*70|0},${40+g*40|0},0)`;gc.fillRect(ix,iy,iw,ih);
  gc.fillStyle=`rgba(255,200,40,${.4+g*.4})`;gc.fillRect(ix+1,iy+2+(t/2+x)%5,iw-2,1.5);
  gc.fillStyle=`rgba(255,80,0,${.25+g*.3})`;gc.beginPath();gc.ellipse(ix+iw/2,iy+ih*.7,iw*.35,ih*.16,0,0,TAU);gc.fill();
  if(((t+x*3+y)&12)==0){gc.fillStyle='#ffd400';gc.fillRect(ix+1+(t%10),iy+1,1,2)}}
 else{well('#08060e');gc.fillStyle='rgba(255,43,214,.25)';gc.fillRect(ix,iy,iw,ih)}
 const lip=style=='butter'?'#c9a24a':style=='coil'||style=='magma'?'#3a2010':style=='stone'?'#5a4a38':'#2a2430';
 const hi=mix(lip,'#fff',.28),lo=mix(lip,'#000',.4);
 if(inN){gc.fillStyle=lo;gc.fillRect(px,py,TILE,2.5);gc.fillStyle=hi;gc.fillRect(px,py,TILE,1)}
 if(inS){gc.fillStyle=lo;gc.fillRect(px,py+TILE-2.5,TILE,2.5);gc.fillStyle=lip;gc.fillRect(px,py+TILE-1,TILE,1)}
 if(inW){gc.fillStyle=lo;gc.fillRect(px,py,2.5,TILE);gc.fillStyle=hi;gc.fillRect(px,py,1,TILE)}
 if(inE){gc.fillStyle=lo;gc.fillRect(px+TILE-2.5,py,2.5,TILE);gc.fillStyle=lip;gc.fillRect(px+TILE-1,py,1,TILE)}
 if(inN&&inW){gc.fillStyle=hi;gc.fillRect(px,py,3.5,3.5)}if(inN&&inE){gc.fillStyle=hi;gc.fillRect(px+TILE-3.5,py,3.5,3.5)}
 if(inS&&inW){gc.fillStyle=lo;gc.fillRect(px,py+TILE-3.5,3.5,3.5)}if(inS&&inE){gc.fillStyle=lo;gc.fillRect(px+TILE-3.5,py+TILE-3.5,3.5,3.5)}}
{const _ll=lightLayer;lightLayer=function(dark,lights){const R=(GS.run&&GS.run.room)||(GS.hub&&GS.hub.room);const S=Rsz(R);let d=dark;
 if(GS.run&&GS.run.curse=='crumbs')d=d&&d.replace(/[\d.]+\)$/,v=>{const n=parseFloat(v);return Math.min(.82,(isNaN(n)?.55:n)+.18)+')'}) || 'rgba(0,0,0,.7)';
 if(!v7Sized(R)){if(LMC.width!=RPW/2||LMC.height!=RPH/2){LMC.width=RPW/2;LMC.height=RPH/2}_ll(d,lights);return}
 if(LMC.width!=S.pw/2||LMC.height!=S.ph/2){LMC.width=S.pw/2;LMC.height=S.ph/2}
 if(!SAVE.set.light)return;LMG.globalCompositeOperation='source-over';LMG.clearRect(0,0,LMC.width,LMC.height);LMG.fillStyle=d;LMG.fillRect(0,0,LMC.width,LMC.height);
 LMG.globalCompositeOperation='destination-out';for(const L of lights){LMG.globalAlpha=Math.min(1,L.a??1);const r=L.r/2;LMG.drawImage(HOLE,L.x/2-r,L.y/2-r,r*2,r*2)}LMG.globalAlpha=1;LMG.globalCompositeOperation='source-over';
 bx.imageSmoothingEnabled=HD<=2;bx.drawImage(LMC,0,0,S.pw,S.ph);
 bx.globalCompositeOperation='lighter';for(const L of lights){if(!L.col)continue;bx.globalAlpha=L.ga??.18;const r=L.r*.75;bx.drawImage(glow(L.col),L.x-r,L.y-r,r*2,r*2)}
 bx.globalAlpha=1;bx.globalCompositeOperation='source-over';bx.imageSmoothingEnabled=false}}
{const _dr=drawRun;drawRun=function(){const run=GS.run,R=run&&run.room,P=run&&run.P;if(!R||!P)return _dr();
 v7TickCam(R,P);const cam=GS.cam||{x:0,y:0,z:1};
 bx.save();bx.beginPath();bx.rect(ROOMX,ROOMY,RPW,RPH);bx.clip();
 bx.translate(ROOMX,ROOMY);bx.scale(cam.z,cam.z);bx.translate(-cam.x,-cam.y);bx.translate(-ROOMX,-ROOMY);
 _dr();bx.restore()}}
function v7MinimapCells(r){return roomCells(r)}
{const _dm=drawMinimap;drawMinimap=function(m){if(GS.run&&GS.run.curse=='static'&&!(GS.run.P&&GS.run.P.insider)){bx.fillStyle='rgba(0,0,0,.7)';bx.fillRect(m.x-1.5,m.y-1.5,m.w+3,m.h+3);bx.fillStyle='#00f0ff';for(let i=0;i<8;i++)bx.fillRect(m.x+FX.int(m.w),m.y+FX.int(m.h),1,1);return}
  const run=GS.run,cur=run.room;bx.fillStyle='rgba(0,0,0,.7)';bx.fillRect(m.x-1.5,m.y-1.5,m.w+3,m.h+3);bx.fillStyle='rgba(255,255,255,.15)';bx.fillRect(m.x-1.5,m.y-1.5,m.w+3,.5);const cw=7,ch=4;
  const originX=cur.gx,originY=cur.gy;
  for(const r of run.F.rooms){if(r.hidden||!r.visited&&!r.seen)continue;if(r.kind=='secret'&&!r.visited&&!run.P.insider&&!Object.values(r.secretOpen||{}).some(Boolean))continue;
   for(const c of roomCells(r)){const gx=c.gx-originX+2,gy=c.gy-originY+2;if(gx<0||gy<0||gx>4||gy>4)continue;const x=m.x+gx*(cw+1),y=m.y+gy*(ch+1);
    bx.fillStyle=r===cur?(GS.t%40<28?'#ffffff':'#ffd400'):r.visited?'#8a8494':'#3a3644';bx.fillRect(x,y,cw,ch);
    if(r.shape=='closet'){bx.fillStyle='#1a1520';bx.fillRect(x+2,y+1,cw-4,ch-2)}
    const col=roomColor(r);if(col){bx.fillStyle=col;bx.fillRect(x+2,y+1,3,2)}}}}}
{const _db=drawBigMap;drawBigMap=function(){if(GS.run&&GS.run.curse=='static'&&!(GS.run.P&&GS.run.P.insider)){bx.fillStyle='rgba(4,2,8,.86)';bx.fillRect(0,0,LW,LH);const tt='CURSE OF THE STATIC';text5o(bx,tt,(LW-text5w(tt))/2|0,LH/2-4,'#00f0ff');return}
  _db();const run=GS.run;if(!run)return;const known=run.F.rooms.filter(r=>!r.hidden&&(r.visited||r.seen));if(!known.length)return;
  const cw=20,ch=12,g=3,minx=Math.min(...known.map(r=>Math.min(...roomCells(r).map(c=>c.gx)))),maxx=Math.max(...known.map(r=>Math.max(...roomCells(r).map(c=>c.gx)))),miny=Math.min(...known.map(r=>Math.min(...roomCells(r).map(c=>c.gy)))),maxy=Math.max(...known.map(r=>Math.max(...roomCells(r).map(c=>c.gy))));
  // redraw shaped rooms on top of the 1x1 cells the original already painted, so L/2x2 read as real shapes
  const W=(maxx-minx+1)*(cw+g),H=(maxy-miny+1)*(ch+g);const ox=(LW-W)/2|0,oy=((LH-H)/2|0)+6;
  for(const r of known){if(r.kind=='secret'&&!r.visited&&!run.P.insider&&!Object.values(r.secretOpen||{}).some(Boolean))continue;
   if(!v7Sized(r)&&r.shape!='closet')continue;
   for(const c of roomCells(r)){const x=ox+(c.gx-minx)*(cw+g),y=oy+(c.gy-miny)*(ch+g);
    bx.fillStyle=INK;bx.fillRect(x-.5,y-.5,cw+1,ch+1);bx.fillStyle=r===run.room?(GS.t%30<20?'#fff':'#ffd400'):r.visited?'#8a8494':'#2e2a38';bx.fillRect(x,y,cw,ch);
    const col=roomColor(r);if(col){bx.fillStyle=col;bx.fillRect(x+8,y+4,4,4)}}}}}
{const _rc=roomColor;roomColor=function(r){return r&&r.kind=='shrine'?'#ff8a00':r&&r.kind=='arcade'?'#f6d36b':r&&r.kind=='challenge'?'#ff2045':r&&r.kind=='curse'?'#7a2cff':r&&r.super?'#00f0ff':_rc(r)}}
{const _dh=drawHUD;drawHUD=function(){_dh();const run=GS.run,P=run&&run.P;if(!P)return;
  const s=`K${P.keys||0}  B${P.bombs||0}`+(P.crumbs?`  C${P.crumbs}`:'')+(P.toastLord?'  TOAST LORD':'');
  text5o(bx,s,8,LH-11,'#ffd400');
  if(run.curse){const C=V7_CURSES[run.curse];if(C)text5s(bx,C.name,8,12,'#ff2bd6')}
  if(run.v7bombs)for(const b of run.v7bombs){const cam=GS.cam||{x:0,y:0,z:1};/* drawn in room space by drawRun */}}}
{const _dpl=drawPlayer;drawPlayer=function(P){_dpl(P);if(P&&P.toastLord){const bob=Math.sin(GS.t*.15)*1;bx.globalCompositeOperation='lighter';bx.globalAlpha=.35+.15*Math.sin(GS.t*.1);
  bx.drawImage(glow('#ffd400'),P.x-16,P.y-18+bob,32,28);bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
  bx.fillStyle='#ffd400';bx.fillRect(hd(P.x-4),hd(P.y-15+bob),8,2);bx.fillRect(hd(P.x-3),hd(P.y-17+bob),6,2);bx.fillStyle='#c8862a';bx.fillRect(hd(P.x-2),hd(P.y-18+bob),4,1)}}}
{const _dpr=typeof drawProp=='function'?drawProp:null;if(_dpr)drawProp=function(p,lights){if(p&&(p.k=='rock'||p.k=='tinted')){const x=p.px,y=p.py,tint=p.k=='tinted';
  shadow(x,y+4,5);bx.fillStyle=INK;bx.fillRect(x-6,y-5,12,10);bx.fillStyle=tint?((GS.t%50<8)?'#5a3a6a':'#3a2a44'):'#5a5044';bx.fillRect(x-5,y-4,10,8);
  bx.fillStyle=tint?'#c9b8ff':'#8a8494';bx.fillRect(x-4,y-3,4,2);if(tint){bx.fillStyle='#00f0ff';bx.fillRect(x+1,y-1,2,2)}if(p.flash>0){bx.globalAlpha=.5;bx.fillStyle='#fff';bx.fillRect(x-5,y-4,10,8);bx.globalAlpha=1}return}
  if(p&&p.k=='shrine'){return}_dpr(p,lights)}}
{const _drp=typeof drawPick3=='function'?null:0}
// draw new pickups (deals, keys, bombs, crumbs, chests, slots) in the item slot of drawRun via a wrap on spr fallback
{const _drun2=drawRun;/* already wrapped for cam; add pickup doodles in a small hook via drawMarks or drawFX */}
{const _dfx=drawFX;drawFX=function(){_dfx();const run=GS.run;if(!run)return;
  for(const p of run.picks||[]){if(p.dead)continue;const bob=Math.sin(GS.t*.08)*1.5;
   if(p.t=='key'){bx.fillStyle=INK;bx.fillRect(p.x-3,p.y-4+bob,6,8);bx.fillStyle='#ffd400';bx.fillRect(p.x-2,p.y-3+bob,4,6);bx.fillRect(p.x+1,p.y+1+bob,3,1)}
   else if(p.t=='bomb'&&!p.price){bx.fillStyle=INK;bx.beginPath();bx.arc(p.x,p.y+bob,4.5,0,TAU);bx.fill();bx.fillStyle='#3a3a44';bx.beginPath();bx.arc(p.x,p.y+bob,3.5,0,TAU);bx.fill();bx.fillStyle='#ff8a00';bx.fillRect(p.x-1,p.y-6+bob,2,3)}
   else if(p.t=='crumb'){bx.fillStyle='#c8862a';bx.fillRect(p.x-3,p.y-2+bob,6,4);bx.fillStyle='#f6d36b';bx.fillRect(p.x-2,p.y-1+bob,4,2)}
   else if(p.t=='chest'){bx.fillStyle=INK;bx.fillRect(p.x-7,p.y-6,14,12);bx.fillStyle=p.lock?'#c8862a':'#ffd400';bx.fillRect(p.x-6,p.y-5,12,10);bx.fillStyle='#3a2a10';bx.fillRect(p.x-6,p.y,12,1);if(p.lock){bx.fillStyle='#ffd400';bx.fillRect(p.x-2,p.y-2,4,3)}}
   else if(p.t=='deal'){const col=p.side=='burnt'?'#ff8a00':'#ffd400';if(p.ped&&typeof spr=='function')try{spr('pedestal',p.x,p.y+6)}catch(e){}
    bx.fillStyle=INK;bx.fillRect(p.x-6,p.y-12+bob,12,12);bx.fillStyle=col;bx.fillRect(p.x-5,p.y-11+bob,10,10);text5s(bx,p.side=='burnt'?'B':'G',p.x-2,p.y-8+bob,col)}
   else if(p.t=='slot'){bx.fillStyle=INK;bx.fillRect(p.x-10,p.y-14,20,20);bx.fillStyle='#5a5044';bx.fillRect(p.x-9,p.y-13,18,18);bx.fillStyle='#ff6a00';bx.fillRect(p.x-6,p.y-8,5,8);bx.fillRect(p.x+1,p.y-8,5,8);text5s(bx,'5G',p.x-6,p.y+8,'#ffd400')}}
  for(const b of run.v7bombs||[]){const flash=b.t<20&&(GS.t%4<2);bx.fillStyle=INK;bx.beginPath();bx.arc(b.x,b.y,5,0,TAU);bx.fill();bx.fillStyle=flash?'#fff':'#3a3a44';bx.beginPath();bx.arc(b.x,b.y,4,0,TAU);bx.fill();bx.fillStyle='#ff8a00';bx.fillRect(b.x-1,b.y-7,2,3)}
  const R=run.room;if(R&&R.kind=='shrine'){const cx=(R.center[0]+1)*TILE+8,cy=(R.center[1]+1)*TILE+8;bx.fillStyle=INK;bx.fillRect(cx-8,cy-6,16,14);bx.fillStyle='#5a3a20';bx.fillRect(cx-7,cy-5,14,12);bx.fillStyle='#ff8a00';bx.fillRect(cx-3,cy-10,6,6);text5s(bx,'HP',cx-5,cy+2,'#ffd400')}
 }}
