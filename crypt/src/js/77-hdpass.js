// ---- v0.7 HD detail pass: punch 2x sprite highlights (not a resize; logical sizes and k stay 2)
function punchSprite(s){if(!s||!s.c||s._hd)return;s._hd=1;
 const c=s.c,g=c.getContext('2d'),id=g.getImageData(0,0,c.width,c.height),d=id.data,W=c.width,H=c.height;
 const a=(x,y)=>x<0||y<0||x>=W||y>=H?0:d[(y*W+x)*4+3];
 for(let y=1;y<H-1;y++)for(let x=1;x<W-1;x++){const i=(y*W+x)*4;if(d[i+3]<140)continue;
  if(a(x,y-1)<40&&a(x-1,y)<80){d[i]=Math.min(255,d[i]+20);d[i+1]=Math.min(255,d[i+1]+16);d[i+2]=Math.min(255,d[i+2]+10)}}
 g.putImageData(id,0,0)}
for(const k in SPR)punchSprite(SPR[k]);
