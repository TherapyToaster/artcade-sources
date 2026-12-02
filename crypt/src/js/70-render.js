// ---- rendering: world (HD), soft lighting, juice, HUD, minimap, map, banners, hub, title, glitch post-fx ----
const hd=v=>Math.round(v*HD)/HD; // snap to the native pixel grid
function sprTint(src,col){const k=col;if(src._tint&&src._tint[k])return src._tint[k];const t=mkc(src.width,src.height),g=t.getContext('2d');g.drawImage(src,0,0);g.globalCompositeOperation='source-atop';g.fillStyle=col;g.globalAlpha=.38;g.fillRect(0,0,t.width,t.height);(src._tint=src._tint||{})[k]=t;return t}
function spr(name,x,y,flip,o={}){const s=SPR[name];if(!s)return;const sx=o.sx||1,sy=o.sy||1,w=s.w*sx,h=s.h*sy;
 const dx=hd(x-w/2),dy=o.sy?hd(y+s.h/2-h+(o.dy||0)):hd(y-h/2+(o.dy||0));const a=o.alpha??1;if(a!==1)bx.globalAlpha=a;
 if(o.split){bx.globalAlpha=a*.75;bx.drawImage(s.red,dx-o.split,dy,w,h);bx.drawImage(s.cyn,dx+o.split,dy,w,h);bx.globalAlpha=a}
 const src=o.white?(flip?s.whf:s.wh):(flip?s.f:s.c);const img=o.tint&&!o.white?sprTint(src,o.tint):src;
 if(o.white)bx.drawImage(img,dx,dy,w,h);else{bx.drawImage(img,dx,dy,w,h);if(o.flash){bx.globalAlpha=a*.7;bx.drawImage(flip?s.whf:s.wh,dx,dy,w,h)}}bx.globalAlpha=1}
function shadow(x,y,w){bx.fillStyle='rgba(0,0,0,.42)';bx.beginPath();bx.ellipse(hd(x),hd(y),w,w*.38,0,0,TAU);bx.fill()}
function doorKind(R,d,rooms){if(R.kind=='boss'||R.kind=='treasure'||R.kind=='shop')return R.kind;const o=rooms[R.doors[d]];return o&&(o.kind=='boss'||o.kind=='treasure'||o.kind=='shop')?o.kind:'normal'}
function drawRoomLayer(R,theme,ox,oy,live){bx.save();bx.translate(ox,oy);bx.drawImage(R.bg,0,0,RPW,RPH);
 const rooms=GS.run?GS.run.F.rooms:[];for(const d in DIRS){if(R.doors&&R.doors[d]!=null)drawDoor(bx,d,R.cleared||(live&&GS.door.t>0),doorKind(R,d,rooms),theme,false,R);
  if(R.secretDoors&&R.secretDoors[d]!=null)drawDoor(bx,d,!!R.secretOpen[d]&&R.cleared,'secret',theme,true,R)}bx.restore()}
// emissive room bits drawn above the light layer: candle flames, CRT static
function drawRoomEmissive(R){for(const c of R.candles||[]){const f=(GS.t>>2)+((c.x*3)|0);spr('flame_'+(f%3),c.x,c.y-(c.big?1:0))}
 for(const t of R.tvs||[]){const fr=STATIC[((GS.t>>2)+((t.x|0)))%4];bx.drawImage(fr,0,0,fr.width,fr.height,hd(t.x),hd(t.y),t.w,t.h);if(GS.t%90<3){bx.fillStyle='rgba(255,43,214,.5)';bx.fillRect(t.x,t.y+FX()*t.h,t.w,1)}}}
// ---- light layer: darkness with soft holes (player, candles, shots, flashes) + additive coloured glow ----
const LMC=mkc(RPW/2,RPH/2),LMG=LMC.getContext('2d');
const HOLE=(()=>{const c=mkc(64,64),g=c.getContext('2d'),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,'rgba(0,0,0,1)');gr.addColorStop(.45,'rgba(0,0,0,.75)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,64,64);return c})();
function lightLayer(dark,lights){if(!SAVE.set.light)return;LMG.globalCompositeOperation='source-over';LMG.clearRect(0,0,LMC.width,LMC.height);LMG.fillStyle=dark;LMG.fillRect(0,0,LMC.width,LMC.height);
 LMG.globalCompositeOperation='destination-out';for(const L of lights){LMG.globalAlpha=Math.min(1,L.a??1);const r=L.r/2;LMG.drawImage(HOLE,L.x/2-r,L.y/2-r,r*2,r*2)}LMG.globalAlpha=1;LMG.globalCompositeOperation='source-over';
 bx.imageSmoothingEnabled=HD<=2;bx.drawImage(LMC,0,0,RPW,RPH);
 bx.globalCompositeOperation='lighter';for(const L of lights){if(!L.col)continue;bx.globalAlpha=L.ga??.18;const r=L.r*.75;bx.drawImage(glow(L.col),L.x-r,L.y-r,r*2,r*2)}
 bx.globalAlpha=1;bx.globalCompositeOperation='source-over';bx.imageSmoothingEnabled=false}
const flick=(k)=>.86+.1*Math.sin(GS.t*.23+k*1.7)+.05*Math.sin(GS.t*.71+k*3.1);
function roomLights(R){const out=[];let k=0;for(const L of R.lights||[]){k++;const f=L.tv?(.7+.3*((GS.t>>2)%3==0)):flick(k);out.push({x:L.x,y:L.y,r:L.r*f,a:.9,col:L.col,ga:L.tv?.12:.2*f})}return out}
let VIG=null;
function vignette(){if(!VIG||VIG.width!=LW){VIG=mkc(LW,LH);const g=VIG.getContext('2d'),gr=g.createRadialGradient(LW/2,LH/2+8,LH*.38,LW/2,LH/2+8,LW*.62);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(1,'rgba(0,0,0,.72)');g.fillStyle=gr;g.fillRect(0,0,LW,LH)}
 bx.imageSmoothingEnabled=HD<=2;bx.drawImage(VIG,0,0,LW,LH);bx.imageSmoothingEnabled=false}
function drawRun(){const run=GS.run,R=run.room,P=run.P;const sx=GS.shake?(FX()-.5)*GS.shake:0,sy=GS.shake?(FX()-.5)*GS.shake:0;const ox=hd(ROOMX+sx+GS.kick[0]),oy=hd(ROOMY+sy+GS.kick[1]);const TH=R.theme||run.floor;
 if(GS.slide){const S=GS.slide,[dx,dy]=DIRS[S.dir],t=S.t,ease=t*t*(3-2*t);bx.save();bx.beginPath();bx.rect(ROOMX,ROOMY,RPW,RPH);bx.clip();
  bx.drawImage(S.from,hd(ROOMX-dx*RPW*ease),hd(ROOMY-dy*RPH*ease),RPW,RPH);drawRoomLayer(R,TH,hd(ROOMX+dx*RPW*(1-ease)),hd(ROOMY+dy*RPH*(1-ease)),true);
  if(SAVE.set.fx){for(let i=0;i<5;i++){const y=ROOMY+FX()*RPH,h=1+FX()*5;bx.fillStyle=FX()<.5?'rgba(255,43,214,.25)':'rgba(0,240,255,.25)';bx.fillRect(ROOMX,y,RPW,h)}}
  bx.restore();return}
 drawRoomLayer(R,TH,ox,oy,true);bx.save();bx.translate(ox,oy);
 for(const p of run.puddles){if(p.butter){drawButter(p);continue}if(p.crumb||p.ghost){drawPuddle3(p);continue}bx.globalAlpha=.45*Math.min(1,p.t/40);bx.fillStyle='#b4e000';bx.beginPath();bx.ellipse(p.x,p.y,p.r,p.r*.6,0,0,TAU);bx.fill();bx.fillStyle='#e8ff60';bx.fillRect(p.x-2+Math.sin(GS.t*.1)*3,p.y-1,1,.5);bx.globalAlpha=1}
 const bob=Math.sin(GS.t*.08)*1.5;const lights=roomLights(R);drawMarks(run);
 for(const p of run.picks){if(p.t=='trap'){spr('trapdoor',p.x,p.y);for(let i=0;i<6;i++){const a=GS.t*.06+i*TAU/6,r=6+3*Math.sin(GS.t*.1+i);bx.fillStyle=i%2?'#00f0ff':'#ff2bd6';bx.fillRect(hd(p.x+Math.cos(a)*r*1.3),hd(p.y+Math.sin(a)*r),1,.5)}lights.push({x:p.x,y:p.y,r:36,col:'#ff2bd6',ga:.25});continue}
  if(p.ped)spr('pedestal',p.x,p.y+6);else shadow(p.x,p.y+4,3);
  if(p.t=='coin'){const f=((GS.t>>2)+((p.x*5)|0))%8;spr('coin_'+[0,1,2,3,0,0,0,0][f],p.x,p.y+(p.ped?-6:0)+(p.vx?0:bob*.5));if(((GS.t+((p.x*13)|0))%70)<6)spr('sparkle',p.x+2.5,p.y-3+(p.ped?-6:0),false,{alpha:.9})}
  else if(p.t=='heart'){spr(p.v==1?'hearthalf':'heart',p.x,p.y+(p.ped?-6:0)+bob*.5);lights.push({x:p.x,y:p.y,r:14,col:'#ff2045',ga:.12})}
  else if(p.t=='wpn'||p.t=='blank'||p.t=='portal'){drawPick3(p,bob,lights);continue}
  else if(p.t=='item'){spr('i_'+p.id,p.x,p.y-8+bob);lights.push({x:p.x,y:p.y-6,r:30,col:'#ffd400',ga:.22});if(GS.t%40<6)spr('sparkle',p.x+5,p.y-13+bob,false,{alpha:.8})}
  if(p.price){const s=priceOf(p)+'G';text5o(bx,s,p.x-text5w(s)/2,p.y+8,P.gold>=priceOf(p)?'#48e070':'#ff2045')}}
 // y-sorted actors
 const actors=run.ents.filter(e=>!e.dead).concat([{player:1,y:P.y}],liveProps().map(p=>({prop:p,y:p.py+5})),v4Actors(R));actors.sort((a,b)=>a.y-b.y);
 for(const e of actors){if(e.player){drawPlayer(P);continue}if(e.v4){drawV4Actor(e,lights);continue}if(e.prop){drawProp(e.prop,lights);continue}if(e.mini){drawMini(e,lights);continue}if(e.boss){drawBoss(e,lights);continue}
  const E=ENEMIES[e.t];if(e.dormant){shadow(e.x,e.y+4,3);spr('coin_0',e.x,e.y+bob*.5);continue}
  if(e.wake>0&&!e.tele&&e.t!='lurker'&&GS.t%4<2&&e.wake>14)continue;
  shadow(e.x,e.y+e.r+1,e.r*.9);const fl=e.flash>0;const hop=e.t=='lurker'&&(e.hop%40)<22?-Math.sin((e.hop%40)/22*Math.PI)*4:0;
  const fly=E.fly?Math.sin(GS.t*.1+e.x)*2-3:0;const split=e.splitT>0?2:e.t=='glitchling'?(e.tele?3:1):e.t=='unfollow'||e.t=='popup'&&GS.t%40<4?1:0;if(e.burn&&GS.t%6<3){bx.fillStyle='#ff8a00';bx.fillRect(hd(e.x-2+FX.int(5)),hd(e.y-e.r-5),1,1)}
  if(e.poison){bx.fillStyle='#b4e000';bx.fillRect(hd(e.x-1+FX.int(3)),hd(e.y-e.r-6),1,1.5)}
  const q=e.sq>0?e.sq/7:0;const name=enemyFrame(e);
  const sc=e.t=='ratiowraith'?1+Math.min(1.1,(e._hits||0)*.22):1;spr(name,e.x,e.y+hop+fly,e.face<0,{flash:fl,alpha:e.t=='unfollow'||e.t=='ratiowraith'? (e.alpha??1):1,split:split||(e.tint&&e.tint==='#7a2cff'?1:0),sx:(1+q*.28)*sc,sy:(1-q*.22)*sc,tint:e.tint&&e.tint!=='#7a2cff'?e.tint:null});
  if(e.t=='watcher'&&name.endsWith('0')){const a=Math.atan2(P.y-e.y,P.x-e.x),d=Math.min(2.2,Math.hypot(P.x-e.x,P.y-e.y)/30);spr('e_iris',e.x+Math.cos(a)*d,e.y+hop+fly+Math.sin(a)*d,false,{flash:fl})}
  if(e.champ){bx.globalAlpha=.3+.2*Math.sin(GS.t*.2);spr(name,e.x,e.y+hop+fly,e.face<0,{white:1});bx.globalAlpha=1;bx.fillStyle='#ffd400';bx.fillRect(e.x-2,e.y-e.r-6,4,1.5);lights.push({x:e.x,y:e.y,r:16,col:'#ffd400',ga:.15})}
  if(e.t=='slop'||e.t=='watcher')lights.push({x:e.x,y:e.y-2,r:12,col:e.t=='slop'?'#48e070':'#ff2045',ga:.1});
  if(e.st=='stun'&&e.t=='ragetoaster'){for(let i=0;i<4;i++){const a=GS.t*.2+i*1.7;bx.fillStyle=i%2?'#00f0ff':'#ffd400';bx.fillRect(hd(e.x+Math.cos(a)*7),hd(e.y-10+Math.sin(a)*2),1,1)}}}
 for(const p of run.parts){bx.globalAlpha=Math.min(1,p.life/10);bx.fillStyle=p.col;bx.fillRect(hd(p.x),hd(p.y),p.s*.75,p.s*.75)}bx.globalAlpha=1;
 // lights: player, shots, flashes, bullets
 lights.push({x:P.x,y:P.y-2,r:76,a:1});
 let n=0;for(const s of run.shots)if(n++<14)lights.push({x:s.x,y:s.y,r:14+s.r*2,a:.7,col:s.col,ga:.14});
 for(const f of GS.fx){if(f.k=='muzzle')lights.push({x:f.x,y:f.y,r:30,a:1,col:f.col,ga:.12});else if(f.k=='boom'&&!(f.d>0))lights.push({x:f.x,y:f.y,r:50,a:1,col:'#ff8a00',ga:.4})}
 n=0;for(const b of run.ebul)if(n++<16)lights.push({x:b.x,y:b.y,r:12,a:.5,col:b.col,ga:.14});
 alarmLights(R,lights);lightLayer(THEMES[TH].dark,lights);
 drawRoomEmissive(R);alarmOverlay(R);
 // enemy bullets (food spins), player shots with trails
 for(const b of run.ebul){if(drawEbul3(b))continue;if(b.kind=='food'){bx.save();bx.translate(hd(b.x),hd(b.y));bx.rotate(b.spin);bx.drawImage(SPR.e_nugget_0.c,-4.5,-4,9,8);bx.restore();continue}
  bx.fillStyle=INK;bx.beginPath();bx.arc(b.x,b.y,b.r+.75,0,TAU);bx.fill();bx.fillStyle=b.col;bx.beginPath();bx.arc(b.x,b.y,b.r,0,TAU);bx.fill();bx.fillStyle='rgba(255,255,255,.85)';bx.fillRect(hd(b.x-1),hd(b.y-1),1,1)}
 for(const s of run.shots){const tr=s.tr||[];for(let i=0;i<tr.length;i+=2){const k=(i/2+1)/(tr.length/2+1);bx.globalAlpha=k*.45;bx.fillStyle=s.col;bx.beginPath();bx.arc(tr[i],tr[i+1],Math.max(.5,s.r*k*.9),0,TAU);bx.fill()}bx.globalAlpha=1;
  bx.fillStyle=INK;bx.beginPath();bx.arc(s.x,s.y,s.r+.75,0,TAU);bx.fill();bx.fillStyle=s.col;bx.beginPath();bx.arc(s.x,s.y,s.r,0,TAU);bx.fill();
  if(s.golden){bx.fillStyle='#c8862a';bx.fillRect(s.x-s.r*.6,s.y-.5,s.r*1.2,1)}bx.fillStyle='rgba(255,255,255,.9)';bx.fillRect(hd(s.x-s.r*.5),hd(s.y-s.r*.5),1,1);bx.fillStyle='rgba(255,255,255,.5)';bx.fillRect(hd(s.x-s.r*.5)+1,hd(s.y-s.r*.5),.5,.5)}
 drawFX();drawV4Top(run);drawBubbles(run);
 for(const t of run.texts){bx.globalAlpha=Math.min(1,(70-t.t)/20);text5o(bx,t.s,(t.x-text5w(t.s)/2),t.y,t.col)}bx.globalAlpha=1;
 if(GS.lock&&!GS.lock.dead&&TOUCH.r.on){const e=GS.lock,s=e.boss?20:e.r+4,c=GS.t%20<10?'#ff2bd6':'#ffffff';bx.fillStyle=c;for(const[a,b]of[[-1,-1],[1,-1],[-1,1],[1,1]]){bx.fillRect(e.x+a*s-(a>0?3:0),e.y+b*s-(b>0?.5:0),3,.5);bx.fillRect(e.x+a*s-(a>0?.5:0),e.y+b*s-(b>0?3:0),.5,3)}}
 if(GS.clearFlash>0){bx.globalCompositeOperation='lighter';bx.globalAlpha=GS.clearFlash/16*.35;bx.fillStyle=THEMES[TH].accent;bx.fillRect(TILE,TILE,RPW-2*TILE,RPH-2*TILE);bx.globalAlpha=1;bx.globalCompositeOperation='source-over'}
 if(typeof v8DrawExtras==='function')v8DrawExtras(run);
 drawLore(run);bx.restore()}
function drawFX(){for(const f of GS.fx){if(f.d>0)continue;switch(f.k){
 case'muzzle':{const s=1+(4-f.life)*.15;spr('muzzle',f.x,f.y,false,{sx:s*.6,sy:s*.6,alpha:f.life/4});bx.globalCompositeOperation='lighter';bx.globalAlpha=.3*f.life/4;bx.drawImage(glow(f.col),f.x-5,f.y-5,10,10);bx.globalAlpha=1;bx.globalCompositeOperation='source-over';break}
 case'spark':{bx.fillStyle=f.life>5?'#ffffff':f.col;bx.fillRect(hd(f.x),hd(f.y),1,.5);bx.fillRect(hd(f.x-f.vx*.6),hd(f.y-f.vy*.6),.5,.5);break}
 case'pop':{const k=1-f.life/f.life0,s=1+k*.5;bx.globalAlpha=Math.max(0,1-k*1.1);spr(f.name,f.x,f.y,f.flip,{white:1,sx:s,sy:s*(1-k*.3)});bx.globalAlpha=1;break}
 case'ring':{const k=clamp(1-f.life/f.life0,0,1);bx.strokeStyle=f.col;bx.globalAlpha=1-k;bx.lineWidth=1.5*(1-k)+.5;bx.beginPath();bx.arc(f.x,f.y,Math.max(.5,f.r+k*(f.big||18)),0,TAU);bx.stroke();bx.globalAlpha=1;break}
 case'boom':{const k=1-f.life/18;bx.globalCompositeOperation='lighter';bx.globalAlpha=Math.max(0,1-k);bx.drawImage(glow('#ff8a00'),f.x-14,f.y-14,28,28);bx.drawImage(glow('#fff7a0'),f.x-6,f.y-6,12,12);bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
  bx.strokeStyle='#ffd400';bx.globalAlpha=Math.max(0,1-k);bx.beginPath();bx.arc(f.x,f.y,Math.max(.5,4+k*14),0,TAU);bx.stroke();bx.globalAlpha=1;break}
 case'twinkle':{const s=.4+.6*Math.sin(f.life/14*Math.PI);spr('sparkle',f.x,f.y-3,false,{sx:s,sy:s});break}
 case'dust':{bx.globalAlpha=f.life/32*.6;bx.fillStyle='#b9b2a2';bx.beginPath();bx.arc(f.x,f.y,Math.max(.5,1.5+(30-f.life)*.08),0,TAU);bx.fill();bx.globalAlpha=1;break}
 case'casing':case'shard':{const z=f.z||0;bx.fillStyle=f.glass&&GS.t%6<3?'#ffffff':f.col;bx.fillRect(hd(f.x),hd(f.y+z),f.k=='shard'?1:1,.5);break}
 case'zap':{bx.strokeStyle=GS.t%2?'#9be7ff':'#ffffff';bx.lineWidth=.75;bx.beginPath();bx.moveTo(f.x,f.y);const mx2=(f.x+f.x2)/2+(FX()-.5)*8,my2=(f.y+f.y2)/2+(FX()-.5)*8;bx.lineTo(mx2,my2);bx.lineTo(f.x2,f.y2);bx.stroke();break}
 case'num':{bx.globalAlpha=Math.min(1,f.life/10);const s=String(f.v);text5o(bx,s,f.x-text5w(s,.5)/2,f.y,f.col,.5);bx.globalAlpha=1;break}}}}
function drawPlayer(P){const run=GS.run;if(P.inv>0&&!P.roll&&(GS.t>>2)%2&&!(run&&run.over))return;const h=heroPose(P);
 shadow(P.x,P.y+7,5.5);if(run&&run.over){return}
 if(P.roll){const k=P.roll.t/P.roll.dur,s=SPR[h.name];bx.save();bx.translate(hd(P.x),hd(P.y-1-Math.sin(k*Math.PI)*4));bx.rotate((P.roll.dx>=0?1:-1)*k*TAU);bx.globalAlpha=.8;bx.drawImage(s.red,-s.w/2-1,-s.h/2,s.w,s.h);bx.drawImage(s.cyn,-s.w/2+1,-s.h/2,s.w,s.h);bx.globalAlpha=1;bx.drawImage(h.flip?s.f:s.c,-s.w/2,-s.h/2,s.w,s.h);bx.restore()}
 else spr(h.name,P.x,P.y-3,h.flip,{split:P.hero=='glitch'&&GS.t%50<6?1:0});
 for(const o of orbPos(P)){bx.fillStyle=INK;bx.beginPath();bx.arc(o[0],o[1],3,0,TAU);bx.fill();bx.fillStyle='#9be7ff';bx.beginPath();bx.arc(o[0],o[1],2.3,0,TAU);bx.fill();bx.fillStyle='#fff';bx.fillRect(hd(o[0]-1),hd(o[1]-1),1,1)}
 if(P.shield>0){bx.strokeStyle='rgba(255,212,0,.65)';bx.lineWidth=.5;bx.beginPath();bx.arc(P.x,P.y-2,10+Math.sin(GS.t*.15),0,TAU);bx.stroke();bx.fillStyle='#fff7a0';const a=GS.t*.08;bx.fillRect(hd(P.x+Math.cos(a)*10),hd(P.y-2+Math.sin(a)*10),1,1)}}
function run_parts_push(x,y){const r=GS.run;const cap=HD>2?80:300;if(r&&r.parts.length<cap)r.parts.push({x,y,vx:(FX()-.5)*.6,vy:.8+FX()*.8,life:10+FX.int(8),col:FX()<.5?'#ffd400':'#ff8a00',s:2})}
function drawBoss(e,lights){if(e.v==null)return drawBoss3(e,lights);const name='fat'+e.v+'_'+bossFrame(e);
 if(e.lane){const L=e.lane;bx.save();bx.beginPath();bx.rect(TILE,TILE,RPW-2*TILE,RPH-2*TILE);bx.clip();bx.translate(L.x,L.y);bx.rotate(L.a);bx.globalAlpha=.16+.12*Math.sin(GS.t*.6);bx.fillStyle='#ff2045';bx.fillRect(0,-16,320,32);bx.globalAlpha=.75;
  const off=(GS.t*2)%18;for(let i=20+off;i<300;i+=18){bx.beginPath();bx.moveTo(i,-4);bx.lineTo(i+6,0);bx.lineTo(i,4);bx.lineTo(i+3,0);bx.fill()}bx.fillRect(0,-16,320,.5);bx.fillRect(0,15.5,320,.5);bx.restore();bx.globalAlpha=1}
 shadow(e.x,e.y+27,24);const s=SPR[name];const jit=e.st=='aim'?(FX()-.5)*2:0;const dx=hd(e.x-32+jit),dy=hd(e.y-36);
 if(e.st=='intro'&&GS.t%6<3){bx.globalAlpha=.7;bx.drawImage(s.red,dx-3,dy,64,64);bx.drawImage(s.cyn,dx+3,dy,64,64);bx.globalAlpha=1}
 const q=e.sq>0?e.sq/7*.06:0;bx.drawImage(s.c,dx-q*32,dy+q*64,64*(1+q),64*(1-q));if(e.flash>2){bx.globalAlpha=.55;bx.drawImage(s.wh,dx-q*32,dy+q*64,64*(1+q),64*(1-q));bx.globalAlpha=1}
 const fl=e.st=='ram'?1:e.st=='aim'||e.st=='idle'?.5:.2;lights.push({x:e.x-25,y:e.y-1,r:24+fl*20,a:.9,col:'#ff8a00',ga:.15+fl*.2},{x:e.x+25,y:e.y-1,r:24+fl*20,a:.9,col:'#ff8a00',ga:.15+fl*.2},{x:e.x,y:e.y-14,r:46,a:.7});if(e.st=='aim'||e.st=='ram'){for(const sx of[-25,25])if(FX()<.7)run_parts_push(e.x+sx,e.y+2)}
 if(e.st=='stun')for(let i=0;i<4;i++){const a=GS.t*.12+i*TAU/4;miniSkull(bx,hd(e.x+Math.cos(a)*16-3),hd(e.y-38+Math.sin(a)*3),'#ffd400')}}
// ---- HUD ----
function hudLayout(){const touch=IS_TOUCH;const side=ROOMX;const mmW=40,mmH=25;const hx=touch?28:4;
 // 44px MAP button sits in the top-right bezel; keep the minimap clear of it
 const reserve=touch?22:0;
 const mm=touch&&side>=mmW+6?{x:LW-mmW-reserve-((side-mmW)/2|0),y:20,w:mmW,h:mmH}:{x:LW-mmW-(touch?26:4)-reserve,y:3,w:mmW,h:mmH};
 const ix=hx+52,iend=touch?Math.min(mm.x,LW-26)-4:mm.x-4;return{hearts:{x:hx,y:3,w:48,h:16},gold:{x:hx,y:21,w:40,h:7},items:{x:ix,y:3,w:Math.max(20,iend-ix),h:12},gear:{x:ix,y:17,w:Math.max(20,iend-ix),h:10},mm}}
function hudBar(accent){const h=ROOMY-2;const g=bx.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(10,6,16,.92)');g.addColorStop(1,'rgba(10,6,16,.6)');bx.fillStyle=g;bx.fillRect(0,0,LW,h);
 bx.fillStyle=accent;bx.globalAlpha=.55;bx.fillRect(0,h-.5,LW,.5);bx.globalAlpha=.25;for(let x=(GS.t*.2)%12;x<LW;x+=12)bx.fillRect(x,h-1,4,.5);bx.globalAlpha=1}
function drawHUD(){const run=GS.run,P=run.P,L=hudLayout();hudBar(THEMES[run.room.theme||run.floor].accent);
 const hearts=Math.ceil(P.maxhp/2),low=P.hp<=2&&P.hp>0;
 for(let i=0;i<hearts;i++){const x=L.hearts.x+(i%6)*8,y=L.hearts.y+((i/6)|0)*8;const v=P.hp-i*2;const pul=low&&v>0?1+.14*Math.max(0,Math.sin(GS.t*.22)):1;spr(v>=2?'heart':v==1?'hearthalf':'heartempty',x+3.75,y+3.75,false,pul!=1?{sx:pul,sy:pul,dy:(pul-1)*-3.75}:{})}
 for(let i=0;i<P.shield;i++){const k=hearts+i;spr('shield',L.hearts.x+(k%6)*8+3.5,L.hearts.y+((k/6)|0)*8+3.75)}
 spr('coin_'+[0,1,2,3][(GS.t>>3)%4],L.gold.x+4,L.gold.y+3);text5s(bx,P.gold,L.gold.x+11,L.gold.y+1,'#ffd400');
 const fl=run.room.secretBoss?'F?':'F'+run.floor;text5s(bx,fl,L.gold.x+32,L.gold.y+1,THEMES[run.room.theme||run.floor].accent);
 const its=P.order;const per=Math.max(1,(L.items.w/13)|0);const show=its.slice(-per);drawGear(P,L.gear);show.forEach((k,i)=>{const s=SPR['i_'+k];const x=L.items.x+(i%per)*13,y=L.items.y+((i/per)|0)*13;
  bx.fillStyle='rgba(255,255,255,.07)';bx.fillRect(x-.5,y-.5,13,13);if(s)bx.drawImage(s.c,x,y,12,12)});
 drawMinimap(L.mm);
 const b=run.ents.find(e=>e.boss&&!e.dead);if(b&&b.st!='intro'){const w=150,x=(LW-w)/2|0,y=ROOMY+RPH-11;bx.fillStyle=INK;bx.fillRect(x-1.5,y-1.5,w+3,8);bx.fillStyle='#3a0a14';bx.fillRect(x,y,w,5);
  const fw=Math.max(0,w*b.hp/b.max);const c=b.st=='stun'?'#ffd400':'#ff2045';bx.fillStyle=c;bx.fillRect(x,y,fw,5);bx.fillStyle=mix(c,'#ffffff',.45);bx.fillRect(x,y,fw,1);bx.fillStyle=mix(c,'#000000',.4);bx.fillRect(x,y+4,fw,1);
  bx.fillStyle=INK;for(const t of[.7,.4,.15])bx.fillRect(x+w*t,y,.5,5);bx.fillStyle=INK;bx.fillRect(x-8,y-2,7,8);miniSkull(bx,x-7.5,y-1,'#ff2045');
  const nm=BOSSES[b.boss].name;text5o(bx,nm,(LW-text5w(nm))/2|0,y-7,'#fff')}
 if(P.hp<=2&&P.hp>0&&GS.t%60<30)text5o(bx,'IM LOSING MY HEAD OVER HERE',(LW-text5w('IM LOSING MY HEAD OVER HERE'))/2|0,ROOMY+RPH-11-(b?9:0),'#ff2045')}
function roomColor(r){return r.kind=='boss'?'#ff2045':r.kind=='treasure'?'#ffd400':r.kind=='shop'?'#48e070':r.kind=='secret'?'#ff2bd6':null}
function drawMinimap(m){const run=GS.run,cur=run.room;bx.fillStyle='rgba(0,0,0,.7)';bx.fillRect(m.x-1.5,m.y-1.5,m.w+3,m.h+3);bx.fillStyle='rgba(255,255,255,.15)';bx.fillRect(m.x-1.5,m.y-1.5,m.w+3,.5);const cw=7,ch=4;
 for(const r of run.F.rooms){if(r.hidden||!r.visited&&!r.seen)continue;if(r.kind=='secret'&&!r.visited&&!run.P.insider&&!Object.values(r.secretOpen).some(Boolean))continue;
  const gx=r.gx-cur.gx+2,gy=r.gy-cur.gy+2;if(gx<0||gy<0||gx>4||gy>4)continue;const x=m.x+gx*(cw+1),y=m.y+gy*(ch+1);
  bx.fillStyle=r===cur?(GS.t%40<28?'#ffffff':'#ffd400'):r.visited?'#8a8494':'#3a3644';bx.fillRect(x,y,cw,ch);bx.fillStyle='rgba(0,0,0,.35)';bx.fillRect(x,y+ch-.5,cw,.5);const c=roomColor(r);if(c){bx.fillStyle=c;bx.fillRect(x+2,y+1,3,2)}}}
function drawBigMap(){const run=GS.run;if(!run)return;bx.fillStyle='rgba(4,2,8,.86)';bx.fillRect(0,0,LW,LH);const cw=20,ch=12,g=3;
 const known=run.F.rooms.filter(r=>!r.hidden&&(r.visited||r.seen));if(!known.length)return;const minx=Math.min(...known.map(r=>r.gx)),maxx=Math.max(...known.map(r=>r.gx)),miny=Math.min(...known.map(r=>r.gy)),maxy=Math.max(...known.map(r=>r.gy));
 const W=(maxx-minx+1)*(cw+g),H=(maxy-miny+1)*(ch+g);const ox=(LW-W)/2|0,oy=((LH-H)/2|0)+6;const tt='FLOOR '+run.floor+'/'+MAX_FLOOR+' — '+THEMES[run.floor].name;text5o(bx,tt,(LW-text5w(tt))/2|0,8,'#ffd400');
 for(const r of known){if(r.kind=='secret'&&!r.visited&&!run.P.insider&&!Object.values(r.secretOpen).some(Boolean))continue;const x=ox+(r.gx-minx)*(cw+g),y=oy+(r.gy-miny)*(ch+g);
  for(const d in r.doors){if(!r.visited)continue;const[dx,dy]=DIRS[d];bx.fillStyle='#5a5466';bx.fillRect(x+cw/2-1+dx*(cw/2+1),y+ch/2-1+dy*(ch/2+1),2+(dx?1:0),2+(dy?1:0))}
  bx.fillStyle=INK;bx.fillRect(x-.5,y-.5,cw+1,ch+1);bx.fillStyle=r===run.room?(GS.t%30<20?'#fff':'#ffd400'):r.visited?'#8a8494':'#2e2a38';bx.fillRect(x,y,cw,ch);bx.fillStyle='rgba(255,255,255,.25)';bx.fillRect(x,y,cw,.5);const c=roomColor(r);
  if(c){bx.fillStyle=INK;bx.fillRect(x+6,y+2,8,8);if(r.kind=='boss')miniSkull(bx,x+7,y+3,c);else{bx.fillStyle=c;bx.fillRect(x+8,y+4,4,4)}}}
 const leg=[['#ff2045','BOSS'],['#ffd400','TREASURE'],['#48e070','SHOP'],['#ff2bd6','SECRET']];let lx=(LW-leg.reduce((a,l)=>a+text5w(l[1])+14,0))/2|0;
 for(const[c,n]of leg){bx.fillStyle=c;bx.fillRect(lx,LH-12,5,5);text5s(bx,n,lx+8,LH-12,'#ccc');lx+=text5w(n)+14}}
function drawBanner(){const B=GS.banner;if(!B)return;if(B.t>B.dur){GS.banner=null;return}const a=Math.min(1,B.t/8,(B.dur-B.t)/15);bx.globalAlpha=a;
 const y=ROOMY+18,w1=text5w(B.title,2),w2=B.sub?text5w(B.sub):0;const w=Math.max(w1,w2)+16,bh=B.sub?32:22,x0=(LW-w)/2|0;bx.fillStyle='rgba(6,3,10,.84)';bx.fillRect(x0,y-5,w,bh);
 bx.fillStyle=B.col;bx.fillRect(x0,y-5,w,.5);bx.fillRect(x0,y-5+bh-.5,w,.5);bx.fillRect(x0,y-5,.5,bh);bx.fillRect(x0+w-.5,y-5,.5,bh);
 const jx=B.t<10?(FX()-.5)*8|0:0;text5(bx,B.title,((LW-w1)/2|0)+jx+1,y,'#ff2bd6',2);text5(bx,B.title,((LW-w1)/2|0)+jx-1,y,'#00f0ff',2);text5(bx,B.title,((LW-w1)/2|0)+jx,y,B.col,2);
 if(B.sub)text5s(bx,B.sub,(LW-w2)/2|0,y+16,'#fff');bx.globalAlpha=1}
// ---- hub: ambient motes, forge embers + chimney smoke, animated NPCs, lit by lanterns ----
function hubAmbient(){const H=GS.hub;if(!H.amb){H.amb=[];for(let i=0;i<22;i++)H.amb.push({x:TILE+FX()*(RPW-2*TILE),y:TILE+FX()*(RPH-2*TILE),ph:FX()*TAU,col:FX()<.6?'#f6d36b':'#0b9191'})}
 for(const m of H.amb){m.ph+=.02;m.x+=Math.cos(m.ph)*.15;m.y+=Math.sin(m.ph*1.3)*.1-.02;if(m.y<TILE)m.y=RPH-TILE}
 if(GS.t%9==0)H.parts.push({x:56+(FX()-.5)*8,y:12,vx:(FX()-.5)*.2,vy:-.25-FX()*.2,life:40,col:FX()<.5?'#ff8a00':'#ffd400',s:1,ember:1});
 if(GS.t%14==0)H.parts.push({x:78,y:1,vx:.05+FX()*.1,vy:-.15,life:60,col:'#6a6a7a',s:2,smoke:1});
 if(GS.t%40==0)H.parts.push({x:184+(FX()-.5)*14,y:10,vx:0,vy:-.2,life:30,col:FX()<.5?'#00f0ff':'#ff2bd6',s:1})}
function drawHub(){const H=GS.hub,P=H.P;const ox=ROOMX,oy=ROOMY;bx.drawImage(H.room.bg,ox,oy,RPW,RPH);bx.save();bx.translate(ox,oy);
 const lights=[...roomLights(H.room)];
 for(const[lx,ly]of[[TILE*5+8,TILE+2],[TILE*9+8,TILE+2]]){lights.push({x:lx,y:ly,r:40*flick(lx),a:.9,col:'#ffd400',ga:.22});spr('flame_'+((GS.t>>2)%3),lx,ly-2)}
 lights.push({x:56,y:12,r:42*flick(3),a:1,col:'#ff8a00',ga:.3},{x:184,y:12,r:34,a:.9,col:'#00f0ff',ga:.22},{x:40,y:RPH-12,r:26,a:.8,col:'#9fe8ff',ga:.15});
 const actors=NPCS.map(n=>({n,y:n.ty*TILE+8})).concat([{p:1,y:P.y}]).sort((a,b)=>a.y-b.y);
 for(const a of actors){if(a.p){shadow(P.x,P.y+7,5.5);const h=heroPose(P);spr(h.name,P.x,P.y-3,h.flip);continue}
  const n=a.n,x=n.tx*TILE+8,y=n.ty*TILE+8;shadow(x,y+9,6.5);const t=GS.t+x*3;
  const fr=n.id=='smith'?[0,0,1,2,0,0,0,0][(t>>3)%8]:n.id=='wizard'?[0,1,2,1][(t>>4)%4]:(t%180<8?2:[0,1,0,0][(t>>4)%4]);
  spr('npc_'+n.id+'_'+fr,x,y-2,P.x<x);if(n.id=='smith'&&fr==2&&(t>>3)%8==3&&t%8==0)for(let i=0;i<4;i++)H.parts.push({x:x+7,y:y-4,vx:(FX()-.5)*1.2,vy:-FX()*1,life:14,col:'#ffd400',s:1});
  const d=Math.hypot(P.x-x,P.y-y);if(d<34){const s=IS_TOUCH?'WALK IN':'E: TALK';text5o(bx,s,x-text5w(s)/2,y+12,'#fff')}}
 for(const p of H.parts){bx.globalAlpha=p.smoke?Math.min(.5,p.life/60):Math.min(1,p.life/12);bx.fillStyle=p.col;if(p.smoke){bx.beginPath();bx.arc(p.x,p.y,Math.max(.5,1+(60-p.life)*.05),0,TAU);bx.fill()}else bx.fillRect(hd(p.x),hd(p.y),p.s*.5,p.s*.5)}bx.globalAlpha=1;
 lightLayer(THEMES.hub.dark,lights);drawRoomEmissive(H.room);
 bx.globalCompositeOperation='lighter';for(const m of H.amb||[]){const a=.4+.4*Math.sin(m.ph*3);bx.globalAlpha=a*.5;bx.drawImage(glow(m.col),m.x-3,m.y-3,6,6);bx.globalAlpha=a;bx.fillStyle=m.col;bx.fillRect(hd(m.x),hd(m.y),.5,.5)}bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
 bx.restore();
 hudBar('#0b9191');const L=hudLayout();spr('coin_'+[0,1,2,3][(GS.t>>3)%4],L.hearts.x+4,8);text5s(bx,SAVE.gold+' GOLD BANKED',L.hearts.x+11,6,'#ffd400');
 text5s(bx,'THE CRYPT',L.hearts.x,18,'#0b9191');
 const ups=Object.keys(UPGRADES).map(k=>SAVE.up[k]).reduce((a,b)=>a+b,0);const s2='UPGRADES '+ups+'  RELICS '+SAVE.relics.length;text5s(bx,s2,Math.min(LW-text5w(s2)-(IS_TOUCH?30:4),LW-text5w(s2)-4),18,'#888')}
let TITLE_ROOM=null;
function drawTitleBg(){if(!TITLE_ROOM){TITLE_ROOM={kind:'normal',grid:makeLayout(RNG(5),'normal'),seed:9,doors:{n:1,s:1,w:1,e:1},secretDoors:{}};TITLE_ROOM.bg=bakeRoom(TITLE_ROOM,1)}
 const ox=ROOMX,oy=ROOMY;bx.drawImage(TITLE_ROOM.bg,ox,oy,RPW,RPH);bx.save();bx.translate(ox,oy);const t=GS.t;const lights=roomLights(TITLE_ROOM);
 const list=[['h_toasty_s_w',0],['h_butter_s_w',0],['h_glitch_s_w',0],['e_glitchling_',2],['e_watcher_',-1],['e_slop_',3],['e_ragetoaster_',2]];
 list.forEach(([n,k],i)=>{const x=((i*40+t*.4)%(RPW+40))-20,y=RPH/2+Math.sin(t*.05+i)*20;let name;if(k==0)name=n+((t>>3)%4);else if(k==-1)name=n+((t>>3)%2)+'0';else name=n+((t>>3)%k);
  shadow(x,y+8,5);spr(name,x,y,false,{split:i==2||i==3?1:0});if(i<3)lights.push({x,y,r:40,a:.8})});
 lightLayer(THEMES[1].dark,lights);drawRoomEmissive(TITLE_ROOM);bx.restore()}
// ---- frame composite + post fx ----
let prevBuf=mkc(8,8),pbx=prevBuf.getContext('2d');let ambientG=0;
let CAB=null,cax=null;
function ensurePost(){const PK=typeof POST==='number'?POST:2,w=LW*PK,h=LH*PK;
 if(fxb.width!=w||fxb.height!=h){fxb.width=w;fxb.height=h;fx.imageSmoothingEnabled=false}
 if(!CAB||CAB.width!=w||CAB.height!=h){CAB=mkc(w,h);cax=CAB.getContext('2d');cax.imageSmoothingEnabled=false}
 if(prevBuf.width!=w||prevBuf.height!=h){prevBuf.width=w;prevBuf.height=h;pbx.imageSmoothingEnabled=false}
 return PK}
function presentBuf(){
 const BW=buf.width,BH=buf.height,W=LW*SC,H=LH*SC,PK=ensurePost(),fw=fxb.width,fh=fxb.height;
 cx.imageSmoothingEnabled=false;cx.globalCompositeOperation='source-over';cx.globalAlpha=1;cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);
 if(!SAVE.set.fx){GS.ca=GS.glitch=0;cx.drawImage(buf,0,0,BW,BH,OX,OY,W,H);return}
 if(FX()<.004&&GS.mode!='title')ambientG=3+FX.int(4);if(ambientG>0)ambientG--;
 const ca=Math.max(GS.ca>0?GS.ca*.25:0,ambientG?1.2:0);
 const g=GS.glitch>0?GS.glitch:ambientG;
 if(!ca&&!g){cx.drawImage(buf,0,0,BW,BH,OX,OY,W,H);if(GS.t%8==0){pbx.drawImage(buf,0,0,BW,BH,0,0,fw,fh)}return}
 // compose chromatic aberration + scanline glitch at POST resolution, then one screen blit
 cax.globalCompositeOperation='source-over';cax.globalAlpha=1;cax.drawImage(buf,0,0,BW,BH,0,0,fw,fh);
 fx.globalCompositeOperation='source-over';fx.globalAlpha=1;fx.drawImage(CAB,0,0);
 if(ca>0){
  const px=ca*PK;
  for(const[col,off]of[['#ff0000',px],['#00ffff',-px]]){
   cax.globalCompositeOperation='source-over';cax.drawImage(buf,0,0,BW,BH,0,0,fw,fh);
   cax.globalCompositeOperation='multiply';cax.fillStyle=col;cax.fillRect(0,0,fw,fh);
   fx.globalCompositeOperation='screen';fx.globalAlpha=.55;fx.drawImage(CAB,off,0);
  }
  fx.globalCompositeOperation='source-over';fx.globalAlpha=1;
 }
 if(g>0){const n=2+Math.min(8,g/3|0);
  for(let i=0;i<n;i++){const y=FX.int(LH),hh=2+FX.int(10),dx=(FX()-.5)*Math.min(24,g*1.5);
   fx.drawImage(CAB,0,y*PK,fw,hh*PK,dx*PK,y*PK,fw,hh*PK)}
  if(g>6)for(let i=0;i<4;i++){const bw=8+FX.int(24),bh=6+FX.int(16),sx=FX.int(LW-bw),sy=FX.int(LH-bh);
   fx.globalAlpha=.85;fx.drawImage(prevBuf,sx*PK,sy*PK,bw*PK,bh*PK,(sx+(FX()-.5)*12)*PK,sy*PK,bw*PK,bh*PK);fx.globalAlpha=1}
  if(GS.t%8==0)pbx.drawImage(fxb,0,0)}
 else if(GS.t%8==0)pbx.drawImage(fxb,0,0);
 cx.drawImage(fxb,0,0,fw,fh,OX,OY,W,H)}
function render(){bx.setTransform(HD,0,0,HD,0,0);bx.imageSmoothingEnabled=false;bx.fillStyle='#000';bx.fillRect(0,0,LW,LH);
 if(GS.run&&(GS.mode=='play'||GS.mode=='pause'||GS.mode=='panel'||GS.mode=='over'||GS.mode=='perk')){drawRun();drawHurt();drawHUD();if(GS.map)drawBigMap();drawBossIntro()}
 else if(GS.hub&&(GS.mode=='hub'||GS.mode=='panel'||GS.mode=='pause'||GS.mode=='select')){drawHub()}else{drawTitleBg()}
 drawBanner();
 presentBuf()}
let HURT_O=-1;function drawHurt(){const o=GS.hurtFlash>0?+(GS.hurtFlash/14).toFixed(2):0;if(o!==HURT_O){HURT_O=o;$('hurt').style.opacity=o}}
