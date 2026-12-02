// ---- procedural HD room art: themes, flagstone floors with variation, brick walls with depth, props, doors ----
const THEMES={
 1:{name:'THE SKULL WALL',sub:'FLOOR 1',floor:['#2a2116','#30261a','#251c12'],mortar:'#110c07',speck:'#3a2c12',wall:'#0d0b09',brick:'#3a2a14',brick2:'#2e2210',brickHi:'#5a4320',cap:'#17110a',
  skull:'#d8c690',accent:'#ffd400',deco:'#ffd400',moss:['#2c3612','#3c4a18','#556a22'],glitch:null,dark:'rgba(8,4,2,.5)',candle:'#ffb040',urn:'#8a5a2b'},
 2:{name:'GLITCH GALLERY #ITIA',sub:'FLOOR 2',floor:['#1b1030','#21143a','#170c28'],mortar:'#08050f',speck:'#2b1a48',wall:'#08060e',brick:'#30124a',brick2:'#260e3c',brickHi:'#5a1f8a',cap:'#0e0818',
  skull:'#9ff6ff',accent:'#ff2bd6',deco:'#00f0ff',moss:['#1a2a4a','#20406a','#2a6a8a'],glitch:['#ff2bd6','#00f0ff'],dark:'rgba(6,2,16,.52)',candle:'#ff6ae0',urn:'#0b9191'},
 3:{name:'BLANKEY FORT',sub:'FLOOR 3',floor:['#3a2c12','#43331a','#33260f'],mortar:'#140d04',speck:'#5a4418',wall:'#0e0a04',brick:'#5a4418',brick2:'#4a3812',brickHi:'#a08a30',cap:'#1a1206',
  skull:'#ffe9a0',accent:'#ffd400',deco:'#f8387f',moss:['#6a6278','#857d94','#a8a2b8'],glitch:null,dark:'rgba(10,6,2,.5)',candle:'#ffd070',urn:'#c8862a',quilt:1},
 4:{name:'THE TOASTER CORE',sub:'FLOOR 4',floor:['#2e1a12','#361f14','#27150e'],mortar:'#0e0502',speck:'#6a2e10',wall:'#070302',brick:'#4a2414',brick2:'#3c1c10',brickHi:'#c0581e',cap:'#160803',
  skull:'#ffb070',accent:'#ff8a00',deco:'#ff3a00',moss:['#5a3a10','#7a5a20','#a07a30'],glitch:['#ff8a00','#ff2045'],dark:'rgba(16,4,0,.5)',candle:'#ff6a20',urn:'#5c6570',grate:1},
 5:{name:'THE MAINFRAME',sub:'??? FLOOR',floor:['#0c1a14','#10201a','#0a1410'],mortar:'#030805',speck:'#143a22',wall:'#020604',brick:'#123a22',brick2:'#0e2e1a',brickHi:'#2a8a4a',cap:'#06120a',
  skull:'#a8ffc0',accent:'#48e070',deco:'#00f0ff',moss:['#0e3a1e','#145a2a','#1f8a45'],glitch:['#48e070','#00f0ff'],dark:'rgba(0,8,4,.55)',candle:'#48e070',urn:'#3a4f9a'},
 hub:{name:'THE CRYPT',sub:'TOWN',floor:['#16221f','#1a2a26','#121c1a'],mortar:'#070d0c',speck:'#1d3532',wall:'#070b0b',brick:'#123432',brick2:'#0e2a28',brickHi:'#1f6a66',cap:'#081312',
  skull:'#f6d36b',accent:'#ffd400',deco:'#0b9191',moss:['#16382c','#1d4a3a','#2a6a4a'],glitch:null,dark:'rgba(2,8,8,.42)',candle:'#ffc860',urn:'#8a5a2b'},
};
// draw a shaded skull (native px) into a PB
function pbSkull(P,x,y,col,s=1){P.ell(x+5*s,y+4*s,5*s,4.4*s,col);P.box(x+2*s,y+6*s,6*s,3*s,col,1);P.ell(x+3*s,y+4.5*s,1.3*s,1.5*s,[INK,INK,INK,INK],{flat:1});P.ell(x+7*s,y+4.5*s,1.3*s,1.5*s,[INK,INK,INK,INK],{flat:1});
 P.set(x+5*s,y+6.5*s,INK);for(let i=0;i<3;i++)P.set(x+3*s+i*2*s,y+8*s,INK)}
function paintFlagstonesHD(P,x0,y0,w,h,T,R,unit){
 const U=unit==null?HD/ART:unit;
 const floors=T.floor||['#2a2116','#30261a','#251c12'],mor=T.mortar||'#110c07';
 P.rect(x0,y0,w,h,mor);
 for(let i=0,n=(w*h)/16|0;i<n;i++){const x=x0+R.int(w),y=y0+R.int(h);P.set(x,y,mix(mor,R.chance(.5)?'#ffffff':'#000000',.14))}
 let y=y0;while(y<y0+h){const rh=(13+R.int(6))*U,y1=Math.min(y0+h,y+rh);let x=x0-R.int(22*U);
  while(x<x0+w){const ww=(16+R.int(30))*U,xa=Math.max(x0,x),xb=Math.min(x0+w,x+ww);
   if(xb-xa>3){let c=floors[R.int(floors.length)];if(R.chance(.16))c=mix(c,'#000000',.2);else if(R.chance(.12))c=mix(c,'#ffffff',.08);else if(R.chance(.05))c=mix(c,T.accent||'#ffd400',.1);
    const xi=xa+1,yi=y+1,wi=xb-xa-2,hi=y1-y-2;if(wi>1&&hi>1){const V=ramp(c);
     for(let j=0;j<hi;j++){const t=j/Math.max(1,hi-1);P.rect(xi,yi+j,wi,1,t<.14?V[3]:t>.84?V[1]:V[2])}
     P.rect(xi,yi,wi,1,mix(c,'#ffffff',.18));P.rect(xi,yi,1,hi,mix(c,'#ffffff',.1));
     P.rect(xi,yi+hi-1,wi,1,mix(c,'#000000',.3));P.rect(xi+wi-1,yi,1,hi,mix(c,'#000000',.22));
     if(wi>5&&hi>4)P.rect(xi+1,yi+1,Math.min(4,wi-2),1,mix(c,'#ffffff',.1));
     if(R.chance(.22)){const cx=xi+2+R.int(Math.max(1,wi-6)),cy=yi+2+R.int(Math.max(1,hi-5));P.rect(cx,cy,2+R.int(4),1+R.int(2),mix(c,'#000000',.38))}
     if(R.chance(.08)&&wi>8&&hi>8){P.rect(xi+2,yi+2,5,4,mix(c,'#000000',.28));P.rect(xi+2,yi+2,5,1,mix(c,'#ffffff',.1))}
     if(R.chance(.06)){P.set(xi+2+R.int(Math.max(1,wi-3)),yi+2,T.speck||mix(c,'#fff',.15))}}}
   x+=ww}y+=rh}
 for(let i=0,n=(w*h)/26|0;i<n;i++){const x=x0+R.int(w),y=y0+R.int(h);if(P.get(x,y)!==u32(mor))P.set(x,y,mix(floors[R.int(floors.length)],R.chance(.5)?'#000000':'#ffffff',.16))}
 const deco=(n,fn)=>{for(let i=0;i<n;i++)fn(x0+2+R.int(Math.max(1,w-12)),y0+2+R.int(Math.max(1,h-12)))};
 deco(8+R.int(8),(x,y)=>{let cx=x,cy=y,L=(8+R.int(12))*U;for(let i=0;i<L;i++){P.set(cx,cy,mor);P.set(cx+U,cy,mix(floors[0],'#ffffff',.1));cx+=R.int(3)-1;cy+=R.chance(.7)?U:0}});
 deco(7,(x,y)=>{P.set(x,y,mix(floors[0],'#000',.45));P.set(x+1,y,mix(floors[0],'#fff',.18));if(R.chance(.5))P.set(x,y+1,mix(floors[0],'#000',.25))});
 deco(5,(x,y)=>{for(let i=0;i<14;i++){const a=R()*TAU,d=R()*5;P.set(x+Math.cos(a)*d*1.6,y+Math.sin(a)*d,mix(floors[0],'#000',.28))}});
}
function floorTrimHD(P,N,W,H,T,unit){
 const U=unit==null?HD/ART:unit;
 const lip=mix(T.brickHi||'#5a4320','#fff',.12),sh=mix(T.mortar||'#110c07','#000',.45),sill=mix(T.brick||'#3a2a14','#000',.15);
 P.rect(N,N,W-2*N,3*U,sh);P.rect(N,N,W-2*N,U,lip);P.rect(N,N+U,W-2*N,U,sill);
 P.rect(N,N,2*U,H-2*N,sh);P.rect(N,N,U,H-2*N,mix(T.brickHi||lip,'#000',.25));
 P.rect(W-N-2*U,N,2*U,H-2*N,sh);P.rect(W-N-U,N,U,H-2*N,mix(T.brick||sill,'#000',.15));
 P.rect(N,H-N-3*U,W-2*N,3*U,sh);P.rect(N,H-N-U,W-2*N,U,mix(T.mortar||'#110c07','#000',.55));
}
function bakeRoom(room,theme){const T=THEMES[theme],HS=ART,W=RPW*HS,H=RPH*HS,P=new PB(W,H),R=RNG(room.seed||1),N=TILE*HS;
 room.lights=[];room.tvs=[];room.candles=[];
 const fl=T.floor.map(u32),mor=u32(T.mortar);
 // ---- floor: varied flagstones with bevels, wear, chips, grout grain, cracks, bones, moss / glitch pixels
 paintFlagstonesHD(P,N,N,W-2*N,H-2*N,T,R,1);
 const deco=(n,fn)=>{for(let i=0;i<n;i++)fn(N+2+R.int(W-2*N-12),N+2+R.int(H-2*N-12))};
 deco(10+R.int(8),(x,y)=>{let cx=x,cy=y;const L=6+R.int(10);for(let i=0;i<L;i++){P.set(cx,cy,T.mortar);P.set(cx+1,cy,mix(T.floor[0],'#ffffff',.08));cx+=R.int(3)-1;cy+=R.chance(.6)?1:0}}); // cracks
 deco(2+R.int(3),(x,y)=>{if(R.chance(.65)){P.rect(x+2,y+1,6,2,'#cfc6b0');P.rect(x,y,2,2,'#e4dcc8');P.rect(x,y+2,2,2,'#e4dcc8');P.rect(x+8,y,2,2,'#e4dcc8');P.rect(x+8,y+2,2,2,'#e4dcc8');P.rect(x+2,y+3,6,1,'#8f8670')}
  else pbSkull(P,x,y,mix(T.skull,T.floor[0],.55))}); // bones / tiny skulls
 const mossAt=(x,y,n)=>{for(let i=0;i<n;i++){const a=R()*TAU,d=R()*6;P.set(x+Math.cos(a)*d*1.4,y+Math.sin(a)*d,T.moss[R.int(3)])}};
 for(let i=0;i<8+R.int(6);i++){const side=R.int(4);const x=side==0?N+2+R.int(8):side==1?W-N-10+R.int(8):N+R.int(W-2*N),y=side==2?N+2+R.int(6):side==3?H-N-8+R.int(6):N+R.int(H-2*N);mossAt(x,y,18+R.int(20))}
 if(T.glitch)deco(26,(x,y)=>{const c=T.glitch[R.int(2)],l=1+R.int(7);for(let i=0;i<l;i++)P.set(x+i,y,R.chance(.7)?c:'#ffffff')}); // dead pixels
 if(T.glitch)for(let i=0;i<5;i++){let x=N+R.int(W-2*N),y=N+R.int(H-2*N);const c=mix('#3a1f66',T.glitch[i&1],.25);for(let k=0;k<30;k++){P.set(x,y,c);if(R.chance(.2))R.chance(.5)?x++:y++;else if(k%2)x++;else y++}} // circuits
 if(theme==1)deco(6,(x,y)=>{P.set(x,y,'#ffd400');P.set(x+1,y,'#c8862a')}); // stray gold flecks
 if(T.quilt){for(let y=N+8;y<H-N;y+=32)for(let x=N;x<W-N;x+=3)if((x>>1)%2)P.set(x,y,mix(T.floor[0],'#ffd400',.25));for(let x=N+8;x<W-N;x+=40)for(let y=N;y<H-N;y+=3)if((y>>1)%2)P.set(x,y,mix(T.floor[0],'#ffd400',.25));
  deco(5,(x,y)=>{P.ell(x+4,y+4,3.5,3.5,R.pick(['#f8387f','#00a8c0','#ffd400']));P.line(x+7,y+6,x+12,y+9,'#d8d0c0')})} // quilt stitching + yarn balls
 if(T.grate){deco(4,(x,y)=>{P.rect(x,y,22,12,'#0a0808');for(let i=1;i<22;i+=3)P.rect(x+i,y+1,1,10,'#3a3434');P.rect(x,y,22,1,'#4a4444')});
  deco(3,(x,y)=>{for(let i=0;i<18;i++)P.set(x+i,y+((i>>1)%2),i%3?'#ff6a00':'#ffb040')});deco(8,(x,y)=>{P.set(x,y,'#e0a050');P.set(x+1,y+1,'#c8862a')})} // vent grates, heating coils, crumbs
 // ambient occlusion along the walls
 for(let y=N;y<H-N;y++)for(let x=N;x<W-N;x++){const d=Math.min(y-N,x-N,W-N-1-x,H-N-1-y)+(y-N<12?-(y-N<12?3:0):0);if(d>10)continue;const i=y*W+x,v=P.d[i];
  const k=d<2?.55:d<5?.38:d<8?.2:.1,th=BAYER[(y&3)*4+(x&3)]+.5;if(d>=8&&th>.5)continue;const r=v&255,g=v>>8&255,b=v>>16&255;P.d[i]=((255<<24)|((b*(1-k))<<16)|((g*(1-k))<<8)|(r*(1-k)))>>>0}
 // ---- walls: north = lit brick face with a top cap; sides/bottom = darker wall tops with an inner lip
 const brickRow=(x0,x1,y,h,off,c1,c2,hi,dim)=>{let x=x0-off;while(x<x1){const bw=12+R.int(8),a=Math.max(x0,x),b=Math.min(x1,x+bw-1);x+=bw;if(b<=a)continue;
  const c=mix(R.chance(.5)?c1:c2,'#000000',dim+(R.chance(.18)?.1:0));P.rect(a,y,b-a,h-1,c);
  P.rect(a,y,b-a,1,mix(c,hi,.58));P.rect(a,y+h-2,b-a,1,mix(c,'#000000',.4));P.rect(a,y,1,h-1,mix(T.mortar,c,.35));
  if(h>3)P.rect(a+1,y+1,Math.max(1,Math.min(3,b-a-2)),1,mix(c,hi,.25));
  if(R.chance(.3))P.set(a+2+R.int(Math.max(1,b-a-4)),y+2+R.int(Math.max(1,h-4)),mix(c,'#000000',.45));
  if(R.chance(.1)&&b-a>4)P.rect(a+1+R.int(b-a-3),y,2,1,mix(c,'#000',.5));
  if(R.chance(.12))P.set(a+2+R.int(Math.max(1,b-a-3)),y+1,mix(c,'#fff',.14))}};
 P.rect(0,0,W,N,T.mortar);P.rect(0,H-N,W,N,T.mortar);P.rect(0,0,N,H,T.mortar);P.rect(W-N,0,N,H,T.mortar);
 P.rect(0,0,W,7,T.cap);P.rect(0,7,W,1,mix(T.brickHi,'#000',.3));
 for(let r=0;r<3;r++)brickRow(N-8,W-N+8,8+r*8,8,(r%2)*8,T.brick,T.brick2,T.brickHi,0);
 P.rect(N-8,N-2,W-2*N+16,2,mix(T.accent,'#000',.45));P.rect(N-8,N-2,W-2*N+16,1,mix(T.accent,'#000',.15));
 for(let y=N;y<H-N+8;y+=8){brickRow(0,N-4,y,8,((y/8)%2)*8,T.brick,T.brick2,T.brickHi,.35);brickRow(W-N+4,W,y,8,((y/8)%2)*8,T.brick,T.brick2,T.brickHi,.35)}
 for(let r=0;r<3;r++)brickRow(N-4,W-N+4,H-N+4+r*8,8,(r%2)*8,T.brick,T.brick2,T.brickHi,.45);
 P.rect(N-4,N,3,H-2*N,mix(T.brickHi,'#000',.25));P.rect(W-N+1,N,3,H-2*N,mix(T.brick,'#000',.15));P.rect(N-4,H-N,W-2*N+8,4,mix(T.brickHi,'#000',.2));P.rect(N-4,H-N,W-2*N+8,1,mix(T.brickHi,'#fff',.1));
 floorTrimHD(P,N,W,H,T,1);
 // soot near candles, wall cracks, water stains
 for(let i=0;i<6;i++){const x=N+8+R.int(W-2*N-16),y=8+R.int(18);let cx=x,cy=y;for(let k=0;k<10;k++){P.set(cx,cy,mix(T.brick,'#000',.45));cx+=R.int(3)-1;cy+=1}}
 for(let i=0;i<4;i++){const x=R.chance(.5)?2+R.int(N-6):W-N+2+R.int(N-6),y=N+8+R.int(H-2*N-20);for(let k=0;k<16;k++)P.set(x+R.int(3)-1,y+k,mix(T.brick,'#1a1008',.35))}
 // corner pillars
 for(const[x,y]of[[0,0],[W-N,0],[0,H-N],[W-N,H-N]]){P.box(x+2,y+2,N-4,N-4,T.brick,3);P.rect(x+4,y+4,N-8,3,T.accent);P.rect(x+4,y+5,N-8,1,mix(T.accent,'#000',.4));pbSkull(P,x+11,y+13,T.skull)}
 // north-wall niches: skulls + candles (light sources); side-wall sconces
 const doorX=RPW/2*HS;for(const lx of[40,88,152,200]){const x=lx*HS-8;if(Math.abs(x+8-doorX)<44)continue;P.rect(x,9,16,19,'#050304');P.ell(x+8,10,8,5,[ '#050304','#050304','#050304','#050304'],{flat:1});
  P.rect(x-1,27,18,2,mix(T.brickHi,'#000',.1));pbSkull(P,x+3,15,T.skull);room.candles.push({x:lx+3,y:7,big:0});room.lights.push({x:lx+3,y:10,r:30,col:T.candle})}
 for(const lx of[56,184])if(Math.abs(lx*HS-doorX)>44)pbSkull(P,lx*HS-5,11,mix(T.skull,'#000',.25));
 for(const ly of[36,108]){for(const sx of[1,RW-1]){const x=sx==1?N-12:W-N+4;P.box(x,ly*HS-4,8,10,'#5c6570',1);room.candles.push({x:(x+4)/HS,y:ly-4,big:1});room.lights.push({x:(x+4)/HS,y:ly-2,r:34,col:T.candle})}}
 // ---- obstacles (snapshot the bare floor under each decor tile so a shatter can restore a walkable floor)
 room.floors=new Array(91);
 if(room.grid&&theme!='hub'){const tmp=P.canvas();for(let y=0;y<7;y++)for(let x=0;x<13;x++){const v=room.grid[y*13+x];if(v==1||v==2){const c=document.createElement('canvas');c.width=TILE*HS;c.height=TILE*HS;const cg=c.getContext('2d');cg.imageSmoothingEnabled=false;cg.drawImage(tmp,(x+1)*TILE*HS,(y+1)*TILE*HS,TILE*HS,TILE*HS,0,0,TILE*HS,TILE*HS);room.floors[y*13+x]=c}}}
 if(room.grid)for(let y=0;y<7;y++)for(let x=0;x<13;x++){const v=room.grid[y*13+x];if(v)drawPropHD(P,room,v,(x+1)*TILE,(y+1)*TILE,theme,R)}
 let c=P.canvas(),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.scale(HS,HS);
 if(room.kind=='start'&&theme!='hub'){const hint=IS_TOUCH?['LEFT STICK MOVE','RIGHT STICK AIM + FIRE']:['WASD MOVE','ARROWS / MOUSE SHOOT'];g.globalAlpha=.55;
  text5s(g,hint[0],(RPW-text5w(hint[0]))/2,RPH/2-14,T.accent);text5s(g,hint[1],(RPW-text5w(hint[1]))/2,RPH/2+18,T.accent);g.globalAlpha=1}
 if(room.kind=='shop'){text5s(g,'TOASTY MART',(RPW-text5w('TOASTY MART'))/2,22,'#ffd400')}
 if(room.kind=='secret'){g.globalAlpha=.7;text5s(g,'EVERYONE HAS SECRETS',(RPW-text5w('EVERYONE HAS SECRETS'))/2,22,'#ff2bd6');g.globalAlpha=1}
 if(HD>HS){c=scaleCanvas(c,HS,HD);if(room.floors)for(let i=0;i<room.floors.length;i++)if(room.floors[i])room.floors[i]=scaleCanvas(room.floors[i],HS,HD)}
 return c}
// props: 1 = skull pile / crypt urns, 2 = tombstone / broken TV (static), 3 = golden Mr. Toasty statue (hub)
function drawPropHD(P,room,v,lx,ly,theme,R){const HS=ART,T=THEMES[theme],x=lx*HS,y=ly*HS,h=hash(room.seed+':'+lx+','+ly)%100;
 const shadowE=(w)=>{for(let j=0;j<5;j++)for(let i=-w;i<=w;i++){if(i*i/(w*w)+(j-2)*(j-2)/6>1)continue;const k=x+16+i,l=y+27+j,q=P.get(k,l);const r=q&255,g=q>>8&255,b=q>>16&255;P.d[l*P.w+k]=((255<<24)|((b*.45)<<16)|((g*.45)<<8)|(r*.45))>>>0}};
 if(v==1&&theme==3&&h<70){shadowE(14);for(const[px,py,c]of[[3,14,'#f8387f'],[15,15,'#00a8c0'],[8,5,'#ffd400']]){P.box(x+px,y+py,15,11,c,4);P.rect(x+px+2,y+py+5,11,1,mix(c,'#000',.3))}P.rect(x+5,y+29,22,1,mix(T.accent,'#000',.3));return}
 if(v==2&&theme==4&&h<60){shadowE(14);P.box(x+3,y+6,26,22,'#9aa4b0',5);P.rect(x+6,y+4,7,4,'#1a1a22');P.rect(x+18,y+4,7,4,'#1a1a22');P.rect(x+7,y+1,5,4,'#e0a050');P.rect(x+19,y+2,5,3,'#e0a050');
  for(let i=0;i<5;i++)P.rect(x+7+i*4,y+20,2,5,i%2?'#ff6a00':'#ffb040');room.lights.push({x:lx+8,y:ly+12,r:22,col:'#ff6a00'});return}
 if(v==1&&(h<62||theme=='hub')){shadowE(14);const bone=theme==2?'#c9b8ff':'#ddd4bc';pbSkull(P,x+2,y+15,mix(bone,'#000',.12),1.2);pbSkull(P,x+17,y+15,mix(bone,'#000',.08),1.2);pbSkull(P,x+9,y+5,bone,1.25);
  P.set(x+5,y+14,'#ffffff');if(h%4==0){P.rect(x+14,y+0,3,6,'#efe6cc');P.rect(x+14,y+0,1,6,'#ffffff');room.candles.push({x:lx+7.75,y:ly-1,big:0});room.lights.push({x:lx+8,y:ly+1,r:26,col:T.candle})}
  P.rect(x+5,y+29,22,1,mix(T.accent,'#000',.3))}
 else if(v==1){shadowE(14);for(const[ux,s]of[[9,1],[22,.8]]){const cx=x+ux,c=T.urn;P.ell(cx,y+19,8*s,9*s,c);P.box(cx-4*s,y+8,8*s,4,mix(c,'#000',.2),1);P.rect(cx-5*s,y+7,10*s,2,mix(c,'#fff',.25));
   P.rect(cx-7*s,y+18,14*s,2,T.accent);P.ell(cx-8*s,y+15,1.6,3,mix(c,'#000',.25));P.ell(cx+8*s,y+15,1.6,3,mix(c,'#000',.25));if(theme==2)P.set(cx-2,y+22,'#00f0ff')}}
 else if(v==2&&(h<(theme==2?40:66)||theme=='hub')){shadowE(13);const st=theme==2?'#5a5a7a':'#6a7078';P.box(x+5,y+3,22,25,st,7);P.box(x+3,y+25,26,5,mix(st,'#000',.25),1);
  P.rect(x+15,y+8,2,12,mix(st,'#000',.45));P.rect(x+11,y+11,10,2,mix(st,'#000',.45));P.line(x+21,y+6,x+24,y+14,mix(st,'#000',.5));P.line(x+24,y+14,x+22,y+19,mix(st,'#000',.5));
  for(let i=0;i<10;i++)P.set(x+4+R.int(24),y+26+R.int(4),T.moss[R.int(3)]);P.rect(x+3,y+29,26,1,mix(T.accent,'#000',.35))}
 else if(v==2){shadowE(14);const cab=theme==2?'#3a3050':'#5a4630';P.box(x+2,y+6,28,22,cab,3);P.rect(x+5,y+9,19,14,'#0b0a0f');P.rect(x+26,y+11,2,2,'#c9ccd6');P.rect(x+26,y+16,2,2,'#c9ccd6');
  P.line(x+12,y+6,x+7,y,'#a9b3bd');P.line(x+18,y+6,x+24,y+1,'#a9b3bd');P.box(x+6,y+27,20,3,mix(cab,'#000',.3),1);P.line(x+22,y+9,x+18,y+16,'#2a2a2a');
  room.tvs.push({x:lx+3,y:ly+5,w:8.5,h:6.5});room.lights.push({x:lx+8,y:ly+8,r:22,col:'#9fe8ff',tv:1})}
 else if(v==3){for(let j=0;j<6;j++)for(let i=-18;i<=18;i++){if(i*i/324+(j-3)*(j-3)/9>1)continue;const k=x+16+i,l=y+27+j;P.set(k,l,'#050806')}
  P.box(x+1,y+16,30,14,'#5c6570',2);P.rect(x+3,y+18,26,1,'#ffd400');P.text('TOASTY',x+16-17,y+22,'#ffd400');
  const g='#ffd400';P.box(x+8,y-2,16,18,g,3);P.ell(x+16,y-12,11,9.5,g);P.ell(x+16,y-17,11.5,5.5,mix(g,'#c8862a',.35),{clip:(a,b)=>b<=y-15});P.rect(x+5,y-16,22,2,mix(g,'#8a5a12',.5));
  for(const ex of[11.5,20.5]){P.ell(x+ex,y-11,2.6,2.8,mix(g,'#5a3a00',.7),{flat:1})}P.rect(x+11,y-5,10,2,mix(g,'#8a5a12',.4));for(let i=0;i<4;i++)P.set(x+12+i*3,y-4,mix(g,'#5a3a00',.6));
  P.ell(x+5,y+6,3,4,g);P.ell(x+27,y+6,3,4,g);room.lights.push({x:lx+8,y:ly-4,r:40,col:'#ffd400'})}}
// ---- doors: stone frame (cached per kind/theme), iron portcullis that slams shut / rises (GS.door.t: 0 closed .. 1 open), keystone by room kind
const DOOR_C={};
function doorCanvas(kind,theme){const key=kind+theme;if(DOOR_C[key])return DOOR_C[key];const T=THEMES[theme];const P=new PB(64,36);
 const col=kind=='boss'?'#ff2045':kind=='treasure'?'#ffd400':kind=='shop'?'#48e070':T.accent;const stone=kind=='boss'?'#4a2a30':mix(T.brickHi,'#6a6a6a',.35);
 // passage (dark, slight depth gradient)
 for(let y=0;y<32;y++)P.rect(16,y,32,1,mix('#000000',mix(T.floor[0],'#000',.3),y/34));
 P.box(4,0,12,34,stone,2);P.box(48,0,12,34,stone,2);P.box(2,0,60,7,mix(stone,'#fff',.08),2);
 P.rect(16,0,1,32,mix('#000','#fff',.06));P.rect(47,0,1,32,mix('#000','#fff',.04));
 for(let y=2;y<32;y+=3){P.set(7,y,mix(stone,'#000',.25));P.set(54,y,mix(stone,'#000',.25));P.set(10,y+1,mix(stone,'#fff',.08));P.set(51,y+1,mix(stone,'#fff',.08))}
 P.rect(6,8,2,24,col);P.rect(56,8,2,24,col);P.rect(4,5,56,2,col);P.rect(4,6,56,1,mix(col,'#000',.4));
 for(const yy of[12,20,28]){P.rect(9,yy,6,1,mix(stone,'#000',.35));P.rect(49,yy,6,1,mix(stone,'#000',.35));
  P.ell(8,yy,1.2,1.2,mix(stone,'#fff',.25));P.ell(55,yy,1.2,1.2,mix(stone,'#fff',.2));P.set(8,yy,mix(col,'#000',.3));P.set(55,yy,mix(col,'#000',.3))}
 if(kind=='boss'){P.tri(2,4,8,4,-1,-6,'#e0d8c0');P.tri(62,4,56,4,65,-6,'#e0d8c0');P.rect(2,32,60,3,'#5a0f1a')}
 P.outline(INK);let dc=P.canvas();if(HD>ART)dc=scaleCanvas(dc,ART,HD);return DOOR_C[key]=dc}
function drawDoor(ctx,d,open,kind,theme,cracked,R){
 const horiz=d=='n'||d=='s';let x,y,w,h;if(horiz){w=24;h=16;x=RPW/2-12;y=d=='n'?0:RPH-16}else{w=16;h=24;x=d=='w'?0:RPW-16;y=RPH/2-12}
 if(kind=='secret'&&!open){if(cracked){const cr=(R&&R.crack&&R.crack[d])||0;const q=(a,b,c,e)=>ctx.fillRect(x+(horiz?a:b),y+(horiz?b:a),horiz?c:e,horiz?e:c);
  const pul=.18+.12*Math.sin(GS.t*.08)+cr*.12;ctx.globalCompositeOperation='lighter';ctx.globalAlpha=pul;ctx.drawImage(glow('#ff2bd6'),x+(horiz?2:-6),y+(horiz?-6:2),horiz?20:28,horiz?28:20);ctx.globalCompositeOperation='source-over';
  ctx.globalAlpha=.95;ctx.fillStyle='#000';q(9,2,1,9);q(10,6,4,1);q(13.5,6,1,5);q(5,10,4,1);q(6,4,1,4);q(15,3,1,4);q(11,11,1,3);
  ctx.fillStyle='#ff2bd6';q(9.5,3,.5,7);q(10,6.5,3.5,.5);if(cr>0){ctx.fillStyle='#000';q(16,5,1,7);q(3,7,3,1);q(8,12,1,3);ctx.fillStyle='#ff2bd6';q(16.5,6,.5,5)}if(cr>1){ctx.fillStyle='#000';q(18,8,1,5);q(2,4,3,1);q(12,1,1,3);ctx.fillStyle='#00f0ff';q(12.5,1,.5,3)}
  ctx.fillStyle='#8a8494';for(const[a,b]of[[4,14.5],[7,15],[14,14.5],[17,15],[11,15.2]])q(a,b,1,.8);ctx.globalAlpha=1}return}
 const ang={n:0,e:Math.PI/2,s:Math.PI,w:-Math.PI/2}[d];const cxp=x+w/2,cyp=y+h/2;const op=open?(GS.door?GS.door.t:1):0;
 ctx.save();ctx.translate(cxp,cyp);ctx.rotate(ang);// local frame: door spans x -16..16, y -8..10 (outer edge at -8)
 ctx.drawImage(doorCanvas(kind,theme),-16,-8,32,18);
 // portcullis bars retract toward the outer edge
 const L=16*(1-op);if(L>.4){ctx.fillStyle='#2a2d36';for(let i=-7;i<=7;i+=3)ctx.fillRect(i-.5,-8,1.5,L);ctx.fillStyle='#8a90a0';for(let i=-7;i<=7;i+=3)ctx.fillRect(i-.5,-8,.5,L);
  ctx.fillStyle='#3a3e4a';ctx.fillRect(-8,-8+L*.45,16,1.5);ctx.fillStyle='#9aa0b0';ctx.fillRect(-8,-8+L*.45,16,.5);
  ctx.fillStyle=INK;for(let i=-7;i<=7;i+=3)ctx.fillRect(i-1,-8+L-1,2.5,1.5);
  if(op<.05){const col=kind=='boss'?'#ff2045':kind=='treasure'?'#ffd400':kind=='shop'?'#48e070':THEMES[theme].accent;ctx.fillStyle=INK;ctx.fillRect(-3,-1,6,5.5);ctx.fillStyle=col;ctx.fillRect(-2.5,-.5,5,4.5);
   ctx.fillStyle=INK;ctx.fillRect(-.5,1,1,2);ctx.strokeStyle=col;ctx.lineWidth=1;ctx.strokeRect(-1.5,-3,3,2.5)}}
 ctx.restore();
 // keystone icon (kept upright)
 const kx=horiz?cxp:(d=='w'?x+3:x+w-3),ky=horiz?(d=='n'?y+3:y+h-3):cyp;
 if(kind=='boss'){ctx.fillStyle=INK;ctx.fillRect(kx-4,ky-3.5,8,7);miniSkull(ctx,kx-3,ky-2.5,'#ff2045')}
 else if(kind=='treasure'){ctx.fillStyle=INK;ctx.fillRect(kx-3,ky-3,6,6);ctx.fillStyle='#ffd400';ctx.fillRect(kx-2.5,ky-2.5,5,5);ctx.fillStyle='#fff2a8';ctx.fillRect(kx-2,ky-2,2,1.5)}
 else if(kind=='shop'){ctx.fillStyle=INK;ctx.fillRect(kx-3.5,ky-3.5,7,7);text5(ctx,'$',kx-2.5,ky-2.5,'#48e070')}}
// small props: pedestal, trapdoor (glitch hole)
{const P=new PBX(32,24);P.box(3,4,26,18,'#5c6570',2);P.rect(3,4,26,3,'#a9b3bd');P.rect(5,8,22,1,'#ffd400');P.rect(5,18,22,1,'#3a4048');P.rect(9,11,14,4,'#3a4048');P.outline(INK);P.reg('pedestal')}
{const P=new PBX(48,40);P.ell(24,20,23,19,'#3a1050',{flat:1});P.ell(24,20,20,16,'#ff2bd6');P.ell(24,21,16,12.5,[INK,INK,'#12051c','#12051c'],{flat:1,tone:2});P.ell(24,23,11,8,'#000000',{flat:1});
 for(let i=0;i<14;i++){const a=i*TAU/14;P.set(24+Math.cos(a)*18,20+Math.sin(a)*14.5,i%2?'#00f0ff':'#ffd400')}P.outline(INK);P.reg('trapdoor')}
