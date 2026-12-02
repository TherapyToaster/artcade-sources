// ---------- v0.7.2: the secret rooms are little ART GALLERIES ----------
// The main secret of every floor (normal, boss arena, finale, secret floor) is now a 7x5 gallery room (5 wide on very narrow
// maps) appended below the floor's bottom edge, so it always fits: the old 1-cell pocket goes back to being a wall and its loot
// moves to the gallery's side walls. The hollow door sits in the old bottom wall; the painting hangs dead centre on the far wall,
// straight across from the door, so it is the first thing you see as the wall sinks. Velvet walls with gold crown moulding,
// a marble checker floor, a coffered ceiling, a warm spotlight + glow on the art, a brass plaque (title, #n/5, Coty Lake),
// velvet rope stanchions and pedestals (non-blocking), dust motes in the light, a reverent sting and a ~1s letterbox reveal
// (gentle view nudge toward the art, any input skips it). Layout RNG is hashed, so the world RNG stream is untouched.
const GAL_W=7,GAL_D=5;let REV=null;
FLOOR_ART.galfloor={fn:g=>{for(let y=0;y<2;y++)for(let x=0;x<2;x++){const dark=(x+y)&1;g.fillStyle=dark?'#14101a':'#d8d0c4';g.fillRect(x*32,y*32,32,32);
  g.strokeStyle=dark?'#2c2436':'#b8ae9e';g.lineWidth=1;g.beginPath();for(let k=0;k<3;k++){let px=x*32+((k*11+y*7)%32),py=y*32;g.moveTo(px,py);for(let s=0;s<8;s++){px+=Math.sin(s*1.7+k+x*3)*3;py+=4;g.lineTo(px,py)}}g.stroke()}
  g.fillStyle='#b8901c';g.fillRect(0,31,64,2);g.fillRect(31,0,2,64);g.fillStyle='#e3b303';g.fillRect(30,30,4,4)}};
CEIL_ART.galceil={fn:g=>{g.fillStyle='#120a10';g.fillRect(0,0,64,64);g.fillStyle='#2a1a14';g.fillRect(4,4,56,56);g.fillStyle='#1a0e0c';g.fillRect(9,9,46,46);
  g.fillStyle='#6a4a10';g.fillRect(4,4,56,2);g.fillRect(4,4,2,56);const r=g.createRadialGradient(32,32,1,32,32,14);r.addColorStop(0,'#fff7d0');r.addColorStop(.35,'#e3b303');r.addColorStop(1,'rgba(227,179,3,0)');g.fillStyle=r;g.fillRect(16,16,32,32)}};
function galVelvetCanvas(){const c=mk(128,128),g=c.getContext('2d');
 for(let x=0;x<128;x++){const v=Math.sin(x*.21)*.5+.5+Math.sin(x*.067+1)*.18;g.fillStyle='rgb('+(78+v*62|0)+','+(6+v*8|0)+','+(26+v*20|0)+')';g.fillRect(x,0,1,128)}
 const gr=g.createLinearGradient(0,0,0,128);gr.addColorStop(0,'rgba(0,0,0,.35)');gr.addColorStop(.25,'rgba(0,0,0,0)');gr.addColorStop(.85,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.4)');g.fillStyle=gr;g.fillRect(0,0,128,128);
 g.fillStyle='#4a3006';g.fillRect(0,0,128,11);g.fillStyle='#c8960e';g.fillRect(0,2,128,6);g.fillStyle='#fff3a0';g.fillRect(0,3,128,1);g.fillStyle='#8a5a10';g.fillRect(0,9,128,2);
 for(let x=4;x<128;x+=8){g.fillStyle='#e3b303';g.fillRect(x,5,3,2)}
 g.fillStyle='#b8901c';g.fillRect(0,20,128,1);
 g.fillStyle='#1a0c06';g.fillRect(0,113,128,15);g.fillStyle='#2a160a';g.fillRect(0,116,128,8);g.fillStyle='#c8960e';g.fillRect(0,113,128,2);return c}
let GVEL=null,GVELC=null;
function galVelvet(){if(!GVEL){GVELC=galVelvetCanvas();GVEL=rawU32(GVELC)}return GVEL}
function galPlaqueText(g,i,x,y,w,h){const M=ART_META[i];const pg=g.createLinearGradient(x,y,x,y+h);pg.addColorStop(0,'#fff3a0');pg.addColorStop(.5,'#d8a818');pg.addColorStop(1,'#8a5a10');
 g.fillStyle='#000a';g.fillRect(x+2,y+2,w,h);g.fillStyle='#3a2406';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=pg;g.fillRect(x,y,w,h);g.fillStyle='#2a1a06';g.fillRect(x+2,y+2,w-4,1);
 g.textAlign='center';g.fillStyle='#2a1606';g.font='bold 7px monospace';g.fillText('NO. '+(i+1)+' / '+ART_N,x+w/2,y+10);
 const nm=M?M.name:'???';g.font='bold 9px monospace';let lines=[nm];if(g.measureText(nm).width>w-6){const p=nm.split(' ');lines=[p.slice(0,Math.ceil(p.length/2)).join(' '),p.slice(Math.ceil(p.length/2)).join(' ')];g.font='bold 8px monospace'}
 lines.forEach((l,k)=>g.fillText(l,x+w/2,y+21+k*9));g.font='6px monospace';g.fillText('COTY LAKE'+(M&&M.n>1?' · ▶ LIVE':''),x+w/2,y+h-5);g.textAlign='left'}
// the far wall: 3 cells (as seen: sign | painting | plaque) composed once per piece; the centre cell is animated for animated pieces
const GBLK=new Map();
function galBlock(piece){if(GBLK.has(piece))return GBLK.get(piece);galVelvet();const M=ART_META[piece],n=M?M.n:1;
 const base=mk(384,128),g=base.getContext('2d',{willReadFrequently:true});for(let k=0;k<3;k++)g.drawImage(GVELC,k*128,0);
 const sp=g.createRadialGradient(192,0,6,192,52,150);sp.addColorStop(0,'rgba(255,236,180,.62)');sp.addColorStop(.4,'rgba(255,200,120,.22)');sp.addColorStop(1,'rgba(255,190,110,0)');g.fillStyle=sp;g.fillRect(0,11,384,102);
 g.fillStyle='rgba(255,226,160,.07)';g.beginPath();g.moveTo(176,11);g.lineTo(208,11);g.lineTo(276,113);g.lineTo(108,113);g.closePath();g.fill();
 const[aw,ah]=fitIn(piece,108,102),ax=192-aw/2|0,ay=63-ah/2|0;
 g.fillStyle='rgba(0,0,0,.5)';g.fillRect(ax-8,ay-6,aw+20,ah+20);
 const fg=g.createLinearGradient(ax-10,ay-10,ax+aw+10,ay+ah+10);fg.addColorStop(0,'#fff3a0');fg.addColorStop(.3,'#e3b303');fg.addColorStop(.7,'#b8820c');fg.addColorStop(1,'#6a4206');
 g.fillStyle='#3a2406';g.fillRect(ax-11,ay-11,aw+22,ah+22);g.fillStyle=fg;g.fillRect(ax-10,ay-10,aw+20,ah+20);g.fillStyle='#8a5a10';g.fillRect(ax-6,ay-6,aw+12,ah+12);
 g.fillStyle='#f0c840';g.fillRect(ax-5,ay-5,aw+10,ah+10);g.fillStyle='#5a3a08';g.fillRect(ax-3,ay-3,aw+6,ah+6);g.fillStyle='#000';g.fillRect(ax-1,ay-1,aw+2,ah+2);
 for(const[cx,cy]of[[ax-11,ay-11],[ax+aw+5,ay-11],[ax-11,ay+ah+5],[ax+aw+5,ay+ah+5]]){g.fillStyle='#fff3a0';g.fillRect(cx,cy,6,6);g.fillStyle='#b8820c';g.fillRect(cx+2,cy+2,2,2)}
  // the viewer faces +y, so screen-right is -x: the composite's left third lands on the cell at x+1. Plaque right of the art, sign left.
 galPlaqueText2(g,22+256,50,84,30);galPlaqueText(g,piece,20,46,88,42);
 const cut=(sx)=>{const c=mk(128,128),q=c.getContext('2d',{willReadFrequently:true});q.drawImage(base,sx,0,128,128,0,0,128,128);return c};
 const L=rawU32(cut(0)),R=rawU32(cut(256)),C=[];
 for(let f=0;f<n;f++){const c=cut(128),q=c.getContext('2d',{willReadFrequently:true});if(!artDraw(q,piece,f,ax-128,ay,aw,ah)){q.fillStyle='#120018';q.fillRect(ax-128,ay,aw,ah);q.fillStyle='#FFD400';q.font='bold 40px monospace';q.textAlign='center';q.fillText('?',64,ay+ah/2+14)}
  const gl=q.createLinearGradient(0,ay,0,ay+ah);gl.addColorStop(0,'rgba(255,240,200,.16)');gl.addColorStop(.5,'rgba(255,240,200,0)');q.fillStyle=gl;q.fillRect(ax-128,ay,aw,ah);C.push(rawU32(c))}
 const o={L,C,R};if(ARTC)GBLK.set(piece,o);return o}
function galPlaqueText2(g,x,y,w,h){const pg=g.createLinearGradient(x,y,x,y+h);pg.addColorStop(0,'#e8c860');pg.addColorStop(1,'#7a500c');g.fillStyle='#000a';g.fillRect(x+2,y+2,w,h);g.fillStyle='#3a2406';g.fillRect(x-1,y-1,w+2,h+2);g.fillStyle=pg;g.fillRect(x,y,w,h);
 g.textAlign='center';g.fillStyle='#2a1606';g.font='bold 7px monospace';g.fillText('THE NO SIGNAL',x+w/2,y+12);g.fillText('COLLECTION',x+w/2,y+22);g.textAlign='left'}
// gallery props (sprites): velvet rope between two brass stanchions, marble pedestal with a gold skull bust
SPR.gal_rope=toTex(draw(g=>{for(const x of[5,55]){g.fillStyle='#6a4206';g.fillRect(x-1,61,8,3);g.fillStyle='#e3b303';g.fillRect(x+1,40,3,22);g.fillStyle='#fff3a0';g.fillRect(x+1,40,1,22);g.fillStyle='#e3b303';g.fillRect(x,37,5,4);g.fillStyle='#fff3a0';g.fillRect(x+1,37,2,1)}
 g.strokeStyle='#5a0614';g.lineWidth=4;g.beginPath();g.moveTo(8,43);g.quadraticCurveTo(32,58,58,43);g.stroke();g.strokeStyle='#b0142c';g.lineWidth=2;g.beginPath();g.moveTo(8,42);g.quadraticCurveTo(32,57,58,42);g.stroke()}));
SPR.gal_ped=toTex(draw(g=>{g.fillStyle='#8a8478';g.fillRect(18,60,28,4);g.fillStyle='#e8e2d6';g.fillRect(22,34,20,27);g.fillStyle='#c8c0b0';g.fillRect(22,34,3,27);g.fillRect(38,34,4,27);g.fillStyle='#f4f0e8';g.fillRect(19,30,26,5);g.fillStyle='#b8901c';g.fillRect(19,34,26,1);
 g.fillStyle='#e3b303';g.beginPath();g.arc(32,19,9,0,7);g.fill();g.fillRect(27,24,10,6);g.fillStyle='#fff3a0';g.fillRect(27,13,4,3);g.fillStyle='#2a1606';g.fillRect(27,18,4,4);g.fillRect(34,18,4,4);g.fillRect(31,23,2,2);g.fillStyle='#8a5a10';g.fillRect(28,28,2,2);g.fillRect(32,28,2,2);g.fillRect(36,28,1,2)}));
PROPS.galrope={spr:'gal_rope',s:.85};PROPS.galped={spr:'gal_ped',s:.7};
// build: called right after the base floor is generated (before paintings/screens/automap hiding)
function galBuild(){if(secretAt<0||!map)return;const w=MW,h=MH,s0=(P.y|0)*w+(P.x|0),d=new Int16Array(w*h).fill(-1),q=[s0];d[s0]=0;
 for(let k=0;k<q.length;k++){const c=q[k];for(const o of[1,-1,w,-w]){const j=c+o;if(j<0||j>=w*h||d[j]>=0||map[j])continue;d[j]=d[c]+1;q.push(j)}}
 let sr=strHash('GAL'+runSeed+'/'+((run.special?97:0)+run.floor));const R=()=>(sr=sr*16807%2147483647)/2147483647;
 const solidAt=new Set(props.filter(p=>p.D.solid&&!p.gone).map(p=>((p.y|0)*w+(p.x|0)))),gw=Math.min(GAL_W,w-2),hw=gw>>1;let best=-1,bs=-1e9;
 for(let x=1;x<w-1;x++){const c=(h-2)*w+x,dc=(h-1)*w+x;if(map[c]||d[c]<0||solidAt.has(c)||!map[dc]||secretSet.has(dc)||dc==exitAt||dc==cursedAt||dc==insiderAt)continue;
  const g0=Math.max(1,Math.min(w-1-gw,x-hw)),off=Math.abs(x-(g0+hw)),sc=Math.min(d[c],24)-off*2.5-(d[c]<3?40:0)+R()*6;if(sc>bs){bs=sc;best=x}}
 if(best<0){ // v0.22.4: the flat single-band maps never leave the bottom row open -> carve a short hall down to it
  let bx=-1,by=-1;for(let y=h-3;y>1&&by<0;y--){for(let x=2;x<w-2;x++){const c=y*w+x;if(map[c]||d[c]<0||solidAt.has(c))continue;if(bx<0||Math.abs(x-w/2)<Math.abs(bx-w/2))bx=x}if(bx>=0)by=y}
  if(bx>=0){let ok=true;for(let yy=by+1;yy<=h-2;yy++){const c=yy*w+bx;if(secretSet.has(c)||c==exitAt||c==cursedAt||c==insiderAt||OPENING.has(c)){ok=false;break}}
   if(ok&&!secretSet.has((h-1)*w+bx)&&(h-1)*w+bx!=exitAt){for(let yy=by+1;yy<=h-2;yy++){const c=yy*w+bx;map[c]=0;WSPEC.delete(c);d[c]=d[c-w]+1}best=bx}}
  if(best<0)return}
 const dx=best,x0=Math.max(1,Math.min(w-1-gw,dx-hw)),x1=x0+gw-1,y0=h,y1=h+GAL_D-1,nh=h+GAL_D+1,VT=TILE.ga_velvet||1;
 const halo=pickups.find(p=>p.t=='halo'),oldS=secretAt,oldP=halo?(halo.y|0)*w+(halo.x|0):-1;
 const nm=new Int8Array(w*nh);nm.set(map);for(let i=w*h;i<w*nh;i++)nm[i]=VT;for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)nm[y*w+x]=0;
 map=nm;MH=nh;seen=new Uint8Array(w*nh);
 if(CUR){if(CUR.SM){const M=new Uint8Array(w*nh);M.set(CUR.SM);CUR.SM=M}if(CUR.rk&&CUR.rk.length)CUR.rk=CUR.rk.concat(new Array(w*(nh-h)).fill(null))}
 // the old 1-cell pocket: its wall becomes a normal wall again; a pocket only reachable through it is filled in
 secretSet.delete(oldS);map[oldS]=mixWall(oldS%w,(oldS/w)|0);
 const moved=[];if(oldP>=0){for(const p of pickups)if(((p.y|0)*w+(p.x|0))==oldP)moved.push(p);for(const p of props)if(((p.y|0)*w+(p.x|0))==oldP)moved.push(p);if(d[oldP]<0&&oldP!=oldS)map[oldP]=mixWall(oldP%w,(oldP/w)|0)}
 const door=(h-1)*w+dx;map[door]=hollowTile();secretSet.add(door);secretAt=door;
 // side-wall slots for the loot (never in the line between the door and the painting)
 const slots=[];for(const yy of[y0+.75,y0+2,y0+3.25])for(const xx of[x0+.42,x1+.58])if(Math.abs(xx-(dx+.5))>=.9)slots.push([xx,yy]);
 let k=0;const put=o=>{const s=slots[k++%slots.length];if(!s)return;o.x=s[0]+(k>slots.length?.18:0);o.y=s[1]};
 moved.sort((a,b)=>(a.t=='halo'?-1:0)-(b.t=='halo'?-1:0));for(const o of moved)put(o);
 for(let n=0;n<2;n++){const o={t:'skz',v:5,x:0,y:0};put(o);if(o.x)pickups.push(o)}
 for(const L of lights)if(L.src&&moved.includes(L.src)){L.x=L.src.x;L.y=L.src.y}
 const prop=(k,x,y)=>props.push({prop:1,k,D:PROPS[k],x,y,hp:0,hit:0,ph:R()*6,r:.34,opened:false});prop('galrope',dx+.5,y1+.35);for(const px of[x0+.5,x1+.5])if(Math.abs(px-(dx+.5))>=1.8)prop('galped',px,y1+.45);
 lights.push({x:dx+.5,y:y1+.55,r:255,g:214,b:150,R:2.7,I:210,ph:0},{x:(x0+x1+1)/2,y:y0+2.2,r:255,g:170,b:110,R:3.1,I:85,ph:.5});
 GAL={door,out:(h-2)*w+dx,front:y1*w+dx,art:(y1+1)*w+dx,dx,x0,x1,y0,y1,h0:h,F:null,C:null}}
V07HOOKS.push(galBuild);
function galSpecials(special){const G=GAL,w=MW;if(!G)return;const B=galBlock(ART_PIECE),V=galVelvet(),M=ART_META[ART_PIECE];
 const add=(c,S)=>{if(c<0||c>=w*MH)return;WSPEC.set(c,S);special.add(c)};
 add(G.art,{Ts:B.C,ms:M&&M.ms||1e9,face:G.front,art:1,piece:ART_PIECE});add(G.art-1,{Ts:[B.L],ms:1e9,face:G.front-1,lit:120,gal:1});add(G.art+1,{Ts:[B.R],ms:1e9,face:G.front+1,lit:150,gal:1});
 for(let x=G.x0;x<=G.x1;x++){const t=(G.y0-1)*w+x;if(t!=G.door)add(t,{Ts:[V],ms:1e9,face:t+w,lit:1,gal:1});else special.add(t);const b=(G.y1+1)*w+x;if(Math.abs(x-G.dx)>1)add(b,{Ts:[V],ms:1e9,face:b-w,lit:1,gal:1})}
 for(let y=G.y0;y<=G.y1;y++){add(y*w+G.x0-1,{Ts:[V],ms:1e9,face:y*w+G.x0,lit:1,gal:1});add(y*w+G.x1+1,{Ts:[V],ms:1e9,face:y*w+G.x1,lit:1,gal:1})}}
// the gallery floor + coffered ceiling: re-cast only the span of each row that lands inside the room (and only while it can be seen)
const _cw72=castWorld;castWorld=function(t,rdt,dX,dY,pX,pY,flick){_cw72(t,rdt,dX,dY,pX,pY,flick);const G=GAL;if(!G||!CUR||(map[G.door]&&!OPENING.has(G.door)))return;
 if(!G.F){G.F=lutFor('f','galfloor').fr[0];G.C=lutFor('c','galceil').fr[0]}const F=G.F,CT=G.C,X0=G.x0,X1=G.x1+1,Y0=G.y0,Y1=G.y1+1;
 const r0x=dX-pX,r0y=dY-pY,r1x=dX+pX,r1y=dY+pY,h2=H/2,hz=HZ||h2,fl=flick||1;
 const span=(v0,s,lo,hi,ab)=>{if(Math.abs(s)<1e-9){if(v0<lo||v0>=hi)ab[1]=-1;return}let a=(lo-v0)/s,b=(hi-v0)/s;if(a>b){const q=a;a=b;b=q}ab[0]=Math.max(ab[0],Math.ceil(a));ab[1]=Math.min(ab[1],Math.ceil(b))};
 const ab=[0,W],yF=Math.max(0,Math.ceil(hz));for(let y=yF;y<H;y++){const rd=h2/(y-hz+.5);if(rd>18)continue;const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W,fx0=P.x+rd*r0x,fy0=P.y+rd*r0y;
  ab[0]=0;ab[1]=W;span(fx0,sx,X0,X1,ab);span(fy0,sy,Y0,Y1,ab);if(ab[1]<=ab[0])continue;
  const fg=FL.fog?Math.max(0,256*(1-rd/FL.fog)):Math.max(50,Math.min(256,280-rd*20)),lf=Math.min(FLV-1,(fg*fl*(FLV-1)/256+.5)|0)*4096,yi=y*W;
  let fx=fx0+ab[0]*sx,fy=fy0+ab[0]*sy;for(let x=ab[0];x<ab[1];x++,fx+=sx,fy+=sy){if(fy<Y0||fy>=Y1||fx<X0||fx>=X1)continue;const ti=(((fy*64)|0)&63)<<6|(((fx*64)|0)&63);buf[yi+x]=F[lf+ti]}}
 for(let y=0;y<Math.min(H,yF);y++){const rd=H*CEILK/(hz-y-.5);if(rd>18)continue;const sx=rd*(r1x-r0x)/W,sy=rd*(r1y-r0y)/W,fx0=P.x+rd*r0x,fy0=P.y+rd*r0y;
  ab[0]=0;ab[1]=W;span(fx0,sx,X0,X1,ab);span(fy0,sy,Y0,Y1,ab);if(ab[1]<=ab[0])continue;
  const fg=FL.fog?Math.max(0,256*(1-rd/FL.fog)):Math.max(50,Math.min(256,280-rd*20)),lc=Math.min(FLV-1,(fg*.85*fl*(FLV-1)/256+.5)|0)*4096,yc=y*W;
  let fx=fx0+ab[0]*sx,fy=fy0+ab[0]*sy;for(let x=ab[0];x<ab[1];x++,fx+=sx,fy+=sy){if(fy<Y0||fy>=Y1||fx<X0||fx>=X1)continue;const ti=(((fy*64)|0)&63)<<6|(((fx*64)|0)&63);buf[yc+x]=CT[lc+ti]}}};
// the reveal: reverent sting, ~1s letterbox, a gentle nudge of the view toward the art (cancelled the moment you look yourself)
const gAng=a=>Math.atan2(Math.sin(a),Math.cos(a));
function galSwell(f,d,type,v,att,delay){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime+(delay||0);o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.05)}
function galSting(){galSwell(98,2.2,'sine',.06,.35);galSwell(196,2,'triangle',.03,.4);[[392,0],[494,.12],[587,.24],[784,.42]].forEach(([f,dl])=>galSwell(f,1.7-dl,'triangle',.04,.18,dl));galSwell(1568,1,'sine',.012,.3,.55)}
function galReveal(nudge){const G=GAL;if(!G)return;REV={t:0,dur:1.05,nudge:!!nudge&&Math.hypot(P.x-(G.dx+.5),P.y-(G.y0-1.5))<3.8,la:null,t0:performance.now()};galSting()}
function galSkip(e){if(!REV||e.repeat||performance.now()-REV.t0<220)return;REV.nudge=false;if(REV.t<REV.dur-.25)REV.t=REV.dur-.25}
for(const ev of['keydown','pointerdown','touchstart'])addEventListener(ev,galSkip,{passive:true,capture:true});
function galTick(dt){const G=GAL;if(REV){REV.t+=dt;if(REV.nudge&&G&&REV.t<REV.dur){if(REV.la!=null&&Math.abs(gAng(P.a-REV.la))>1e-4)REV.nudge=false;else{const tg=Math.atan2(G.y1+1-P.y,G.dx+.5-P.x);P.a+=gAng(tg-P.a)*Math.min(1,dt*2.6);REV.la=P.a}}if(REV.t>REV.dur)REV=null}
 if(!G||(map[G.door]&&!OPENING.has(G.door)))return;const cx=G.dx+.5;if(Math.hypot(P.x-cx,P.y-(G.y0+2))>11||parts.length>420)return;
 const n=(dt*16+Math.random())|0;for(let i=0;i<n;i++){const y=G.y1+.15+Math.random()*.8-Math.random()*1.8,spread=.35+(G.y1+1-y)*.25;parts.push({x:cx+(Math.random()-.5)*2*spread,y,z:.15+Math.random()*.8,vx:(Math.random()-.5)*.06,vy:(Math.random()-.5)*.06,vz:(Math.random()-.5)*.05,c:hexABGR(Math.random()<.7?'#fff0c0':'#ffd060'),l:1.4+Math.random()*1.6,sz:.6,fl:1,dim:1})}}
const _uw72=updateWorld;updateWorld=function(dt){_uw72(dt);galTick(dt)};
const _rd72=render;render=function(t,rdt){_rd72(t,rdt);if(REV){const k=Math.max(0,Math.min(1,REV.t/.18,(REV.dur-REV.t)/.25)),b=Math.round(24*k*k*(3-2*k));if(b>0){ctx.fillStyle='#000';ctx.fillRect(0,0,W,b);ctx.fillRect(0,H-b,W,b);ctx.fillStyle='rgba(227,179,3,'+(.6*k).toFixed(2)+')';ctx.fillRect(0,b,W,1);ctx.fillRect(0,H-b-1,W,1)}}};
// warm the gallery wall blocks in idle time too
(function warmGal(){if(!ARTC){setTimeout(warmGal,400);return}let i=0;const ric=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>0,didTimeout:true}),1000));const step=dl=>{ // v0.24.0: truly idle only (was a ~3 s/4 s getImageData drain during play)
 while(i<ART_N&&ART_META[i]&&ART_META[i].atlas!=null)i++;if(i>=ART_N)return;if(typeof state!=='undefined'&&state!=='play')galBlock(i++);ric(step)};setTimeout(()=>ric(step),1500)})();
