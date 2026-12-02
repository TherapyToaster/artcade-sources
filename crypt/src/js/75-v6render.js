// ---- v0.6 render: framed NFT wall art, smoke/fog, darker vignette, muzzle lights, dust motes ----
const NFT_BLIT={};
function nftBlit(pc,ix,iy,iw,ih){
 const dw=Math.max(1,Math.round(iw*HD)),dh=Math.max(1,Math.round(ih*HD)),key=pc.i+'|'+dw+'x'+dh;let c=NFT_BLIT[key];
 if(!c&&NFT_READY){c=mkc(dw,dh);const g=c.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(NFT_IMG,pc.x,pc.y,NFT_CELL,NFT_CELL,0,0,dw,dh);NFT_BLIT[key]=c}
 if(c){bx.imageSmoothingEnabled=false;bx.drawImage(c,0,0,c.width,c.height,ix,iy,iw,ih)}}
function drawFrame(a){const w=a.w,h=a.h,x=-w/2,y=-h/2,f=a.frame||'wood';
 if(f=='torn'){bx.fillStyle='#1a1010';bx.fillRect(x-1.5,y-1.5,w+3,h+3);bx.fillStyle='#2a1818';bx.fillRect(x-1,y-1,w+2,h+2);return}
 if(f=='tape'){bx.fillStyle='#0a0808';bx.fillRect(x-1,y-1,w+2,h+2);bx.fillStyle='#c8b890';
  bx.fillRect(x-2,y-1,6,3);bx.fillRect(x+w-4,y-1,6,3);bx.fillRect(x-2,y+h-2,6,3);bx.fillRect(x+w-4,y+h-2,6,3);
  bx.fillStyle='#efe6c8';bx.fillRect(x-1.5,y-1,5,1);bx.fillRect(x+w-3.5,y-1,5,1);return}
 const col=f=='gold'?'#d8b030':f=='chrome'?'#a9b3bd':f=='iron'?'#4a4e56':'#6a4a28';
 const hi=f=='gold'?'#ffe07a':f=='chrome'?'#e8eef4':f=='iron'?'#8a90a0':'#a07a48';
 const lo=f=='gold'?'#6a4a08':f=='chrome'?'#3a4048':f=='iron'?'#1a1c20':'#3a2410';
 bx.fillStyle=lo;bx.fillRect(x-2.5,y-2.5,w+5,h+5);
 bx.fillStyle=col;bx.fillRect(x-1.5,y-1.5,w+3,h+3);
 bx.fillStyle=hi;bx.fillRect(x-1.5,y-1.5,w+3,1);bx.fillRect(x-1.5,y-1.5,1,h+3);
 bx.fillStyle=mix(hi,'#fff',.4);bx.fillRect(x-1,y-1,w+2,.5);
 bx.fillStyle=lo;bx.fillRect(x-1.5,y+h+.5,w+3,1);bx.fillRect(x+w+.5,y-1.5,1,h+3);
 if(f=='gold'){bx.fillStyle='#fff2a8';bx.fillRect(x,y,1.5,1.5);bx.fillRect(x+w-1.5,y,1.5,1.5);bx.fillRect(x,y+h-1.5,1,1);bx.fillRect(x+w-1.5,y+h-1.5,1,1)}
 if(f=='wood'){bx.fillStyle=mix(col,'#000',.25);for(let i=2;i<h;i+=3)bx.fillRect(x-1,y+i,w+2,.5)}
 if(f=='chrome'){bx.fillStyle='rgba(255,255,255,.35)';bx.fillRect(x,y+h*.3,w,1)}}
function drawTornOverlay(a){const w=a.w,h=a.h,x=-w/2,y=-h/2;bx.fillStyle='#0a0808';
 const s=hash((a.id||'')+a.x+','+a.y);for(let i=0;i<5;i++){const t=(s+i*17)&15;bx.fillRect(x+t*(w/6),y-1,2+t%2,1);bx.fillRect(x+w-1,y+t,1,2)}}
function drawWallArt(R){if(!R||!R.art||!R.art.length)return;
 const theme=R.theme||(GS.run&&GS.run.floor)||'hub';
 for(const a of R.art){const pc=nftPiece(a.id);if(!pc)continue;
  const fl=((GS.t*3+((a.x*7)|0)+((a.y*5)|0))%82)<2;
  bx.save();bx.translate(a.x+a.w/2,a.y+a.h/2);if(a.tilt)bx.rotate(a.tilt);if(a.flip)bx.scale(-1,1);
  drawFrame(a);const pad=a.frame=='torn'||a.frame=='tape'?1:2,ix=-a.w/2+pad,iy=-a.h/2+pad,iw=a.w-pad*2,ih=a.h-pad*2;
  bx.save();bx.beginPath();bx.rect(ix,iy,iw,ih);bx.clip();
  if(fl)bx.globalAlpha=.28;
  if(NFT_READY)nftBlit(pc,ix,iy,iw,ih)
  else{bx.fillStyle='#1a1014';bx.fillRect(ix,iy,iw,ih);bx.fillStyle='#d8c690';bx.fillRect(ix+iw*.25,iy+ih*.2,iw*.5,ih*.55)}
  const tint=a.tint||(a.gallery?null:NFT_THEME_TINT[theme]);
  if(tint&&NFT_TINT[tint]){bx.globalCompositeOperation='overlay';bx.globalAlpha=fl?.12:.32;bx.fillStyle=NFT_TINT[tint];bx.fillRect(ix,iy,iw,ih);bx.globalCompositeOperation='source-over';bx.globalAlpha=fl?.28:1}
  if((a.anim||SAVE.set.crt)&&!fl){const ox=Math.sin((GS.t+a.x)*.2)*.7;bx.globalCompositeOperation='lighter';
   bx.globalAlpha=.22;bx.fillStyle='rgba(255,43,214,.8)';bx.fillRect(ix+ox,iy+((GS.t+((a.y)|0))%3),iw,.6);
   bx.fillStyle='rgba(0,240,255,.7)';bx.fillRect(ix-ox,iy+1+((GS.t)|0)%4,iw,.6);
   if(a.anim){const cols=['#ff2bd6','#00f0ff','#ffd400'];bx.globalAlpha=.1+.08*Math.sin(GS.t*.14+a.x*.1);bx.fillStyle=cols[(GS.t>>4)%3];bx.fillRect(ix,iy,iw,ih)}
   bx.globalCompositeOperation='source-over';bx.globalAlpha=1}
  bx.restore();if(a.torn||a.frame=='torn')drawTornOverlay(a);bx.restore()}
 bx.globalAlpha=1;bx.globalCompositeOperation='source-over'}
function drawV6Smoke(){for(const f of GS.fx){if(f.d>0)continue;if(f.k=='smoke'||f.k=='fog'){const k=f.life/(f.life0||50),r=Math.max(.6,(f.s||2)*(.7+ (1-k)*.8));
  bx.globalAlpha=Math.min(.45,k*.5)*(f.k=='fog'?.45:.55);bx.fillStyle=f.col||'#b9b2a2';bx.beginPath();bx.ellipse(f.x,f.y+(f.z||0),r,r*.7,0,0,TAU);bx.fill();bx.globalAlpha=1}
  else if(f.k=='ember'){bx.globalAlpha=Math.min(1,f.life/10);bx.fillStyle=f.col;bx.fillRect(hd(f.x),hd(f.y+(f.z||0)),1,1);bx.globalAlpha=1}
  else if(f.k=='mote'){bx.globalAlpha=.35*Math.min(1,f.life/20);bx.fillStyle=f.col||'#e8dcc0';bx.fillRect(hd(f.x),hd(f.y),.5,.5);bx.globalAlpha=1}
  else if(f.k=='debris'){const z=f.z||0;bx.fillStyle=f.col||'#5c6570';bx.globalAlpha=Math.min(1,f.life/8);bx.fillRect(hd(f.x),hd(f.y+z),Math.max(1,f.s||1),Math.max(.5,(f.s||1)*.6));bx.globalAlpha=1}}}
function drawVents(R){if(!R||!R.vents)return;for(const v of R.vents){bx.fillStyle='#1a1814';bx.fillRect(hd(v.x-3),hd(v.y-1),6,3);
  bx.fillStyle='#3a3e4a';bx.fillRect(hd(v.x-2),hd(v.y-1),4,1);if(v.k=='chimney'){bx.fillStyle='#4a3a2a';bx.fillRect(hd(v.x-2),hd(v.y-5),4,5);bx.fillStyle='#2a2018';bx.fillRect(hd(v.x-3),hd(v.y-6),6,1)}}}

{const _drl=drawRoomLayer;drawRoomLayer=function(R,theme,ox,oy,live){_drl(R,theme,ox,oy,live);bx.save();bx.translate(ox,oy);drawWallArt(R);drawVents(R);bx.restore()}}
{const _dfx=drawFX;drawFX=function(){_dfx();drawV6Smoke()}}

// stronger muzzle / explosion lights + torch punch
{const _ll=lightLayer;lightLayer=function(dark,lights){if(fxHi()){let mz=0,bm=0,em=0;const capM=HD>2?3:99,capB=HD>2?2:99,capE=HD>2?0:99;
  for(const f of GS.fx){if(f.k=='muzzle'&&mz++<capM)lights.push({x:f.x,y:f.y,r:48,a:1,col:f.col,ga:.28});
   else if(f.k=='boom'&&!(f.d>0)&&bm++<capB)lights.push({x:f.x,y:f.y,r:70,a:1,col:'#ff8a00',ga:.48});
   else if(f.k=='ember'&&f.life>10&&em++<capE)lights.push({x:f.x,y:f.y,r:10,a:.5,col:'#ff8a00',ga:.08})}
  if(HD<=2)for(const L of lights){if(L.col&&!L.tv&&L.r>20){L.r=(L.r||30)*1.12;L.ga=Math.min(.4,(L.ga||.2)*1.15)}}}
  _ll(dark,lights)}}

// darker vignette
{const _vg=vignette;vignette=function(){if(!VIG||VIG.width!=LW||!VIG._v6){VIG=mkc(LW,LH);const g=VIG.getContext('2d'),gr=g.createRadialGradient(LW/2,LH/2+8,LH*.32,LW/2,LH/2+8,LW*.66);
  gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.65,'rgba(0,0,0,.15)');gr.addColorStop(1,'rgba(0,0,0,.84)');g.fillStyle=gr;g.fillRect(0,0,LW,LH);VIG._v6=1}
  bx.imageSmoothingEnabled=HD<=2;bx.drawImage(VIG,0,0,LW,LH);bx.imageSmoothingEnabled=false}}
