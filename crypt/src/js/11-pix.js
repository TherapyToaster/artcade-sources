// ---- HD pixel toolkit: sprites are painted per-pixel at HD x the logical resolution (shaded 4-tone ramps + ink outline) ----
// The game still thinks in logical px (LW x 180); the buffer is HD x that (4x logical, 960x576 for a 240x144 room), so sprites/tiles get four times the pixel density.
const HD=4,ART=2,POST=2,INK='#0b0a0f';
function px(g,c,x,y,w=1,h=1){g.fillStyle=c;g.fillRect(x|0,y|0,w,h)}
function miniSkull(g,x,y,col,eye='#000'){px(g,col,x+1,y,4,1);px(g,col,x,y+1,6,3);px(g,col,x+1,y+4,4,1);px(g,eye,x+1,y+2,1,1);px(g,eye,x+4,y+2,1,1);px(g,eye,x+2,y+4,1,1)}
// 5x5 pixel font for in-world signs + HUD (A-Z 0-9 punctuation)
const F5={'A':'0111010001111111000110001','B':'1111010001111101000111110','C':'0111110000100001000001111','D':'1111010001100011000111110','E':'1111110000111101000011111','F':'1111110000111101000010000','G':'0111110000101111000101111','H':'1000110001111111000110001','I':'1111100100001000010011111','J':'0011100010000101001001100','K':'1000110010111001001010001','L':'1000010000100001000011111','M':'1000111011101011000110001','N':'1000111001101011001110001','O':'0111010001100011000101110','P':'1111010001111101000010000','Q':'0111010001101011001001101','R':'1111010001111101001010001','S':'0111110000011100000111110','T':'1111100100001000010000100','U':'1000110001100011000101110','V':'1000110001100010101000100','W':'1000110001101011101110001','X':'1000101010001000101010001','Y':'1000101010001000010000100','Z':'1111100010001000100011111','0':'0111010011101011100101110','1':'0010001100001000010001110','2':'1111000001011101000011111','3':'1111000001011100000111110','4':'1001010010111110001000010','5':'1111110000111100000111110','6':'0111010000111101000101110','7':'1111100001000100010000100','8':'0111010001011101000101110','9':'0111010001011110000101110','#':'0101011111010101111101010','!':'0010000100001000000000100','.':'0000000000000000000000100',':':'0000000100000000010000000','/':'0000100010001000100010000','?':'0111010001001100000000100','+':'0000000100011100010000000','-':'0000000000011100000000000',"'":'0010000100000000000000000',' ':'0000000000000000000000000','$':'0111110100011100010111110','%':'1000100010001000100010001',',':'0000000000000000010001000','=':'0000011111000001111100000'};
const _h2=v=>Math.round(v*2)/2;
function text5raw(g,s,x,y,col,scale=1){s=String(s).toUpperCase().replace(/[—–]/g,'-');x=_h2(x);y=_h2(y);g.fillStyle=col;for(const ch of s){const m=F5[ch];if(m){for(let i=0;i<25;i++)if(m[i]=='1'){const px=x+(i%5)*scale,py=y+((i/5)|0)*scale;g.fillRect(px,py,scale,scale);if(scale>=1){g.fillStyle=typeof mix=='function'?mix(col,'#ffffff',.35):col;g.fillRect(px,py,scale*.5,scale*.5);g.fillStyle=col}}}x+=6*scale}}
const TEXT_C={},TEXT_Q=[];let TEXT_BUSY=0;
function text5sheet(s,col,scale,mode,sh){
 s=String(s).toUpperCase().replace(/[—–]/g,'-');const key=mode+'|'+s+'|'+col+'|'+scale+'|'+(sh||'')+'|'+HD;
 let c=TEXT_C[key];if(c)return c;
 const pad=2,w=Math.max(1,text5w(s,scale)+pad*2),h=5*scale+pad*2;
 c=mkc(Math.ceil(w*HD),Math.ceil(h*HD));const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.setTransform(HD,0,0,HD,0,0);
 TEXT_BUSY=1;
 if(mode=='o'){for(const[a,b]of[[-.5,0],[.5,0],[0,-.5],[0,.5],[.5,.5]])text5raw(g,s,pad+a,pad+b,sh||'#000',scale);text5raw(g,s,pad,pad,col,scale)}
 else if(mode=='s'){text5raw(g,s,pad+.5*scale,pad+.5*scale,sh||'#000',scale);text5raw(g,s,pad,pad,col,scale)}
 else text5raw(g,s,pad,pad,col,scale);
 TEXT_BUSY=0;c._pad=pad;TEXT_C[key]=c;TEXT_Q.push(key);
 if(TEXT_Q.length>240){const old=TEXT_Q.shift();delete TEXT_C[old]}
 return c}
function text5blit(g,s,x,y,col,scale,mode,sh){
 if(TEXT_BUSY||g!==bx||!HD){if(mode=='o'){for(const[a,b]of[[-.5,0],[.5,0],[0,-.5],[0,.5],[.5,.5]])text5raw(g,s,x+a,y+b,sh||'#000',scale);text5raw(g,s,x,y,col,scale)}
  else if(mode=='s'){text5raw(g,s,x+.5*scale,y+.5*scale,sh||'#000',scale);text5raw(g,s,x,y,col,scale)}
  else text5raw(g,s,x,y,col,scale);return}
 const c=text5sheet(s,col,scale,mode,sh),pad=c._pad||2;
 g.imageSmoothingEnabled=false;g.drawImage(c,0,0,c.width,c.height,x-pad,y-pad,c.width/HD,c.height/HD)}
function text5(g,s,x,y,col,scale=1){text5blit(g,s,x,y,col,scale,'plain')}
const text5w=(s,scale=1)=>String(s).length*6*scale-scale;
function text5s(g,s,x,y,col,scale=1,sh='#000'){text5blit(g,s,x,y,col,scale,'s',sh)}
function text5o(g,s,x,y,col,scale=1,sh='#000'){text5blit(g,s,x,y,col,scale,'o',sh)}
// ---- colour helpers ----
function hex2rgb(h){h=h.replace('#','');if(h.length==3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h.slice(0,6),16);return[n>>16&255,n>>8&255,n&255]}
function rgb2hex(r,g,b){return'#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function mix(a,b,t){const A=hex2rgb(a),B=hex2rgb(b);return rgb2hex(...A.map((v,i)=>Math.round(v+(B[i]-v)*t)))}
// 4-tone ramp with hue-shifted shadows (toward violet) and warm highlights: [shadow, mid-shadow, base, highlight]
const RAMPC={};function ramp(c){return RAMPC[c]||(RAMPC[c]=[mix(c,'#1a0b2e',.6),mix(c,'#2a1240',.3),c,mix(c,'#fff6d8',.45)])}
const U32C={};function u32(hex){if(typeof hex=='number')return hex;let v=U32C[hex];if(v===undefined){const[r,g,b]=hex2rgb(hex);v=U32C[hex]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}return v}
const BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
// pixel buffer painter (native HD pixels)
class PB{constructor(w,h){this.w=w;this.h=h;this.d=new Uint32Array(w*h)}
 set(x,y,c){x=Math.round(x);y=Math.round(y);if(x<0||y<0||x>=this.w||y>=this.h)return;this.d[y*this.w+x]=u32(c)}
 get(x,y){return x<0||y<0||x>=this.w||y>=this.h?0:this.d[y*this.w+x]}
 rect(x,y,w,h,c){const v=u32(c);for(let j=Math.round(y);j<Math.round(y+h);j++)for(let i=Math.round(x);i<Math.round(x+w);i++)this.set(i,j,v)}
 // shaded ellipse lit from upper-left-front; col = base colour or explicit 4-ramp
 ell(cx,cy,rx,ry,col,o={}){const V=(Array.isArray(col)?col:ramp(col)).map(u32),lx=o.lx??-.45,ly=o.ly??-.62;
  for(let y=Math.floor(cy-ry);y<=Math.ceil(cy+ry);y++)for(let x=Math.floor(cx-rx);x<=Math.ceil(cx+rx);x++){const nx=(x+.5-cx)/rx,ny=(y+.5-cy)/ry,d=nx*nx+ny*ny;if(d>1)continue;
   if(o.clip&&!o.clip(x,y))continue;if(o.flat){this.set(x,y,V[o.tone??2]);continue}
   const nz=Math.sqrt(1-d);const L=lx*nx+ly*ny+.6*nz+BAYER[(y&3)*4+(x&3)]*.18+(o.bias||0);this.set(x,y,V[L>.8?3:L>.36?2:L>.02?1:0])}}
 // shaded rounded box: top edge lit, bottom/right in shadow
 box(x,y,w,h,col,r=0,o={}){const V=(Array.isArray(col)?col:ramp(col)).map(u32);x=Math.round(x);y=Math.round(y);
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){if(r){const qx=i<r?r-i-.5:i>=w-r?i-(w-r)+.5:0,qy=j<r?r-j-.5:j>=h-r?j-(h-r)+.5:0;if(qx*qx+qy*qy>r*r)continue}
   if(o.flat){this.set(x+i,y+j,V[o.tone??2]);continue}
   const ty=j/Math.max(1,h-1),tx=i/Math.max(1,w-1);let L=.62-ty*.95-(tx-.5)*.4+BAYER[((y+j)&3)*4+((x+i)&3)]*.22+(o.bias||0);if(j==0&&!o.notop)L=1;
   this.set(x+i,y+j,V[L>.82?3:L>.2?2:L>-.28?1:0])}}
 line(x0,y0,x1,y1,c,w=1){const v=u32(c),n=Math.max(1,Math.ceil(Math.max(Math.abs(x1-x0),Math.abs(y1-y0))));for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,y=y0+(y1-y0)*i/n;
  for(let a=0;a<w;a++)for(let b=0;b<w;b++)this.set(Math.floor(x-(w-1)/2+a),Math.floor(y-(w-1)/2+b),v)}}
 tri(ax,ay,bx,by,cx,cy,c){const v=u32(c);const minx=Math.floor(Math.min(ax,bx,cx)),maxx=Math.ceil(Math.max(ax,bx,cx)),miny=Math.floor(Math.min(ay,by,cy)),maxy=Math.ceil(Math.max(ay,by,cy));
  const s=(px,py,qx,qy,rx,ry)=>(px-rx)*(qy-ry)-(qx-rx)*(py-ry);for(let y=miny;y<=maxy;y++)for(let x=minx;x<=maxx;x++){const X=x+.5,Y=y+.5,d1=s(X,Y,ax,ay,bx,by),d2=s(X,Y,bx,by,cx,cy),d3=s(X,Y,cx,cy,ax,ay);
   if(!((d1<0||d2<0||d3<0)&&(d1>0||d2>0||d3>0)))this.set(x,y,v)}}
 text(s,x,y,c){s=String(s).toUpperCase();for(const ch of s){const m=F5[ch];if(m)for(let i=0;i<25;i++)if(m[i]=='1')this.set(x+i%5,y+((i/5)|0),c);x+=6}}
 // 1px ink outline around the silhouette (diag adds corners for a chunkier read)
 outline(c=INK,diag=false){const v=u32(c),W=this.w,H=this.h,d=this.d,o=new Uint32Array(d);const A=(i,j)=>i>=0&&j>=0&&i<W&&j<H&&d[j*W+i]!==0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){if(d[y*W+x])continue;if(A(x+1,y)||A(x-1,y)||A(x,y+1)||A(x,y-1)||diag&&(A(x+1,y+1)||A(x-1,y-1)||A(x+1,y-1)||A(x-1,y+1)))o[y*W+x]=v}this.d=o}
 // shift a horizontal band (glitch tear)
 tear(y,h,dx){const W=this.w;for(let j=y;j<y+h&&j<this.h;j++){const row=this.d.slice(j*W,j*W+W);for(let i=0;i<W;i++){const s=i-dx;this.d[j*W+i]=s>=0&&s<W?row[s]:0}}}
 canvas(){const c=mkc(this.w,this.h),g=c.getContext('2d'),id=g.createImageData(this.w,this.h);new Uint32Array(id.data.buffer).set(this.d);g.putImageData(id,0,0);return c}
 reg(name,art){art=art==null?ART:art;let c=this.canvas();if(art!==HD)c=scaleCanvas(c,art,HD);return reg(name,c,HD)}}
function scale2xCanvas(src){const w=src.width,h=src.height,c=mkc(w*2,h*2),sg=src.getContext('2d'),id=sg.getImageData(0,0,w,h);
 const S=new Uint32Array(id.data.buffer),out=sg.createImageData(w*2,h*2),D=new Uint32Array(out.data.buffer);
 const at=(x,y)=>x<0||y<0||x>=w||y>=h?0:S[y*w+x];
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=at(x,y),A=at(x,y-1),B=at(x+1,y),C=at(x-1,y),E=at(x,y+1);let a=p,b=p,c2=p,d=p;
  if(C===A&&C!==E&&A!==B)a=A;if(A===B&&A!==C&&B!==E)b=B;if(E===C&&E!==B&&C!==A)c2=C;if(B===E&&B!==A&&E!==C)d=E;
  const i=(y*2)*(w*2)+(x*2);D[i]=a;D[i+1]=b;D[i+w*2]=c2;D[i+w*2+1]=d}
 const dg=c.getContext('2d');dg.putImageData(out,0,0);return c}
function scaleCanvas(src,fromK,toK){if(fromK===toK)return src;let c=src,k=fromK;while(k<toK){c=scale2xCanvas(c);k*=2}
 if(k===toK)return c;const nw=Math.max(1,Math.round(src.width*toK/fromK)),nh=Math.max(1,Math.round(src.height*toK/fromK));
 const o=mkc(nw,nh),g=o.getContext('2d');g.imageSmoothingEnabled=true;g.drawImage(c,0,0,c.width,c.height,0,0,nw,nh);return o}
function PBX(w,h){const S=HD/ART,P=new PB(Math.round(w*S),Math.round(h*S));const X=v=>v*S;
 const clipOf=o=>{if(!o||!o.clip)return o;const fn=o.clip,o2={};for(const k in o)o2[k]=o[k];o2.clip=(x,y)=>fn(x/S,y/S);return o2};
 return{get w(){return P.w},get h(){return P.h},get d(){return P.d},set d(v){P.d=v},_P:P,_S:S,
  set(x,y,c){if(S<=1)return P.set(x,y,c);P.rect(X(x),X(y),S,S,c)},
  get(x,y){return P.get(Math.round(X(x)),Math.round(X(y)))},
  rect(x,y,w,h,c){P.rect(X(x),X(y),X(w),X(h),c)},
  box(x,y,w,h,c,r=0,o={}){P.box(X(x),X(y),X(w),X(h),c,r?X(r):0,o)},
  ell(cx,cy,rx,ry,col,o={}){P.ell(X(cx),X(cy),X(rx),X(ry),col,clipOf(o))},
  line(x0,y0,x1,y1,c,w=1){P.line(X(x0),X(y0),X(x1),X(y1),c,Math.max(1,X(w)))},
  tri(ax,ay,bx,by,cx,cy,c){P.tri(X(ax),X(ay),X(bx),X(by),X(cx),X(cy),c)},
  text(s,x,y,c){s=String(s).toUpperCase();for(const ch of s){const m=F5[ch];if(m)for(let i=0;i<25;i++)if(m[i]=='1')P.rect(X(x+i%5),X(y+((i/5)|0)),Math.max(1,S),Math.max(1,S),c);x+=6}},
  outline(c,diag){P.outline(c,diag)},tear(y,h,dx){P.tear(Math.round(X(y)),Math.max(1,Math.round(X(h))),Math.round(X(dx)))},
  canvas(){return P.canvas()},reg(name){return P.reg(name,HD)}}}

// canvas-drawn sprite at HD (vector ops), alpha-thresholded, optionally inked; fn gets a native-px context
function hsprite(name,w,h,fn,o={}){const c=mkc(w*ART,h*ART),g=c.getContext('2d');fn(g,c.width,c.height);const id=g.getImageData(0,0,c.width,c.height);const P=new PB(c.width,c.height);
 const u=new Uint32Array(id.data.buffer);for(let i=0;i<u.length;i++)P.d[i]=(u[i]>>>24)<110?0:(u[i]|0xff000000)>>>0;if(o.post)o.post(P);if(o.ink!==false)P.outline(INK,o.diag);return P.reg(name)}
// automatic form shading for flat-coloured art: lit upper-left edges, shaded lower-right edges (per colour region)
function autoShade(P,skip){const W=P.w,H=P.h,d=P.d,o=new Uint32Array(d),ink=u32(INK);const hexOf=v=>rgb2hex(v&255,v>>8&255,v>>16&255);const cache={};
 const R=v=>cache[v]||(cache[v]=ramp(hexOf(v)).map(u32));
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const v=d[y*W+x];if(!v||v===ink||skip&&skip(v))continue;const up=P.get(x,y-1),lf=P.get(x-1,y),dn=P.get(x,y+1),rt=P.get(x+1,y),dn2=P.get(x,y+2);
  if(up!==v&&(up===0||up===ink||lf!==v))o[y*W+x]=R(v)[3];else if(dn!==v||rt!==v&&(rt===0||rt===ink))o[y*W+x]=R(v)[1];else if(dn2!==v&&(dn2===0||dn2===ink))o[y*W+x]=R(v)[1]}P.d=o}
// string-map sprite -> EPX 2x upscale (smoother diagonals) -> auto form shading; keeps the original ink lines
function hdify(name,rows,pal=PAL){const h=rows.length,w=Math.max(...rows.map(r=>r.length));const at=(x,y)=>x<0||y<0||y>=h||x>=w?'.':(rows[y][x]||'.');
 const P=new PB(w*2,h*2);const put=(x,y,ch)=>{if(ch!='.'&&pal[ch])P.set(x,y,pal[ch])};
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=at(x,y),A=at(x,y-1),B=at(x+1,y),C=at(x-1,y),D=at(x,y+1);let a=p,b=p,c=p,d=p;
  if(C==A&&C!=D&&A!=B)a=A;if(A==B&&A!=C&&B!=D)b=B;if(D==C&&D!=B&&C!=A)c=C;if(B==D&&B!=A&&D!=C)d=D;
  if(p=='.'){if(a=='k'&&b=='.'&&c=='.')a='.';if(b=='k'&&a=='.'&&d=='.')b='.';if(c=='k'&&a=='.'&&d=='.')c='.';if(d=='k'&&b=='.'&&c=='.')d='.'} // don't grow ink into empty space
  put(x*2,y*2,a);put(x*2+1,y*2,b);put(x*2,y*2+1,c);put(x*2+1,y*2+1,d)}
 autoShade(P);return P.reg(name)}
