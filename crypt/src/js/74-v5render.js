// ---- v0.5 render: pit voids, traps, skull mini-bosses, HUD bar, map marks, curses, hover/fall ----
if(!SFX.slam)SFX.slam=SFX.hit||SFX.hurt;
if(!SFX.shatter)SFX.shatter=SFX.glitch||SFX.hit;
if(!SFX.dull)SFX.dull=SFX.glitch||SFX.hit;

function drawPits(R){if(!R||!R.pits)return;const t=GS.t;
 for(let y=0;y<7;y++)for(let x=0;x<13;x++){if(!R.pits[y*13+x])continue;
  const px=TILE+x*TILE,py=TILE+y*TILE;
  bx.fillStyle='#050208';bx.fillRect(px,py,TILE,TILE);
  bx.fillStyle='#0c0718';bx.fillRect(px+2,py+3,TILE-4,TILE-5);
  bx.fillStyle='#000';bx.beginPath();bx.ellipse(px+8,py+10,5,3.2,0,0,TAU);bx.fill();
  for(let i=0;i<TILE;i++){if(((t+x*7+y*13+i*3)&7)<2){bx.globalAlpha=.6;bx.fillStyle=i%2?'#ff2bd6':'#00f0ff';
   bx.fillRect(px+i,py,1,1);bx.fillRect(px+i,py+TILE-1,1,1);bx.fillRect(px,py+i,1,1);bx.fillRect(px+TILE-1,py+i,1,1)}}
  bx.globalAlpha=.35;bx.fillStyle='#7a2cff';bx.fillRect(px+3+(t+x)%3,py+TILE-3,TILE-6,1);bx.globalAlpha=1}}

function trapSprite(t){const k=t.k;
 if(k=='spike')return 'tr_spike_'+(t.st=='up'?2:t.st=='tell'?1:0);
 if(k=='zap')return 'tr_zap_'+(t.st=='on'?1:0);
 if(k=='slick')return 'tr_slick';
 if(k=='plate')return 'tr_plate_'+(t.st=='in'?1:0);
 if(k=='turret')return 'tr_turret';
 if(k=='wheel')return t.crush?('tr_crush_'+(t.slam>16?1:t.slam>0?2:0)):('tr_wheel_'+((GS.t>>2)%3));
 return null}

function drawFloorTraps(R){const off=V5&&GS.run&&(V5().trapOff>0);for(const t of (R&&R.tl)||[]){
  if(t.k=='wheel')continue; // y-sorted as an actor
  const n=trapSprite(t);if(!n||!SPR[n])continue;
  const a=off?.45:1;const flip=t.k=='turret'&&(t.dir=='w'||t.dir=='n');
  spr(n,t.px,t.py+(t.k=='spike'&&t.st=='up'?-2:0),flip,{alpha:a});
  if(t.st=='tell'&&!GS.muteTell){bx.globalAlpha=.35+.2*Math.sin(GS.t*.4);bx.fillStyle='#ff8a00';bx.fillRect(t.px-7,t.py-7,14,14);bx.globalAlpha=1}}
 const V=GS.run&&GS.run.v5;if(!V)return;
 for(const c of V.coins||[]){spr('coin_'+((GS.t>>2)%4),c.x,c.y);bx.globalAlpha=.5;bx.fillStyle='#ff2045';bx.beginPath();bx.arc(c.x,c.y,6+Math.sin(GS.t*.3),0,TAU);bx.stroke();bx.globalAlpha=1}
 for(const s of V.spikes||[]){const up=s.t<=s.up,k=up?Math.min(1,(s.up-s.t)/6):0;
  if(s.crystal){const h=4+k*16;bx.fillStyle=up?'#ffb0e0':'#ff8a0088';_P(bx,[s.x-4,s.y+6,s.x,s.y+6-h,s.x+4,s.y+6],up?'#ffb0e0':'#ff8a0088');bx.fillStyle='#ffffffaa';if(up)bx.fillRect(s.x-1,s.y+2-h,1,h*.5)}
  else if(up)spr('tr_spike_2',s.x,s.y-2);else if(!GS.muteTell){bx.globalAlpha=.4;bx.fillStyle='#ff8a00';bx.fillRect(s.x-6,s.y-6,12,12);bx.globalAlpha=1}}}

function drawV5TrapActor(t,lights){const n=trapSprite(t);if(!n)return;spr(n,t.wx||t.px,t.wy||t.py,false);if(t.crush)lights.push({x:t.wx||t.px,y:t.wy||t.py,r:22,col:'#ff8a00',ga:.15})}

function drawMini(e,lights){const M=MINIS[e.mini];if(!M)return;
 const fly=(e.fly?Math.sin((e.anim||GS.t)*.12)*3-5:0)+(e.st=='dive'?8:0);
 const lift=e.mini=='scream'?-10:e.mini=='totem'?-22:e.mini=='quartz'?-10:e.mini=='winged'?-8:e.mini=='pyrite'?-4:0;
 shadow(e.x,e.y+e.r+1,e.r*.95);
 const name=miniSpr(e),split=(e.ph>1&&e.mini=='scream')?2:0;
 spr(name,e.x,e.y+fly+lift,e.face<0,{flash:e.flash>0,split,alpha:e.st=='intro'?.85:1});
 if(e.mini=='mirror'&&e.shiny&&e.dullT<=0){bx.globalAlpha=.25+.15*Math.sin(GS.t*.2);bx.fillStyle='#e8e0ff';bx.beginPath();bx.ellipse(hd(e.x+6),hd(e.y-8),6,9,0,0,TAU);bx.fill();bx.globalAlpha=1}
 if(e.mini=='quartz'&&e.crown>0&&e.st!='shatter'){lights.push({x:e.x,y:e.y-22,r:18+e.crown*2,col:'#ffb0e0',ga:.16})}
 lights.push({x:e.x,y:e.y-6,r:36,col:M.col,ga:.2});
 if(e.st=='intro'){const pulse=.5+.5*Math.sin(GS.t*.25);bx.globalAlpha=.25*pulse;bx.strokeStyle=M.col;bx.lineWidth=2;bx.beginPath();bx.arc(e.x,e.y,e.r+8+pulse*4,0,TAU);bx.stroke();bx.globalAlpha=1}}

function drawMiniBar(){const run=GS.run;if(!run)return;
 const group=run.ents.filter(e=>e.mini&&!e.dead);if(!group.length)return;
 const lead=group.find(e=>e.st!='intro')||group[0];if(!lead||lead.st=='intro')return;
 const M=MINIS[lead.mini];if(!M)return;
 let hp=0,max=0;
 if(lead.mini=='poly'){for(const e of group)if(e.mini=='poly'){hp+=e.hp;max+=e.max}}
 else if(lead.mini=='totem'&&lead.headHp){hp=lead.headHp.reduce((a,c)=>a+Math.max(0,c),0);max=lead.max*3}
 else{hp=lead.hp;max=lead.max}
 const w=150,x=(LW-w)/2|0,y=ROOMY+RPH-11;bx.fillStyle=INK;bx.fillRect(x-1.5,y-1.5,w+3,8);bx.fillStyle='#2a1020';bx.fillRect(x,y,w,5);
 const fw=Math.max(0,w*hp/Math.max(1,max));bx.fillStyle=M.col;bx.fillRect(x,y,fw,5);bx.fillStyle=mix(M.col,'#ffffff',.45);bx.fillRect(x,y,fw,1);
 bx.fillStyle=INK;for(const t of[.7,.4,.15])bx.fillRect(x+w*t,y,.5,5);
 bx.fillStyle=INK;bx.fillRect(x-8,y-2,7,8);miniSkull(bx,x-7.5,y-1,M.col);
 text5o(bx,M.name,(LW-text5w(M.name))/2|0,y-7,'#fff')}

function drawMiniIntro(){const I=GS.miniIntro;if(!I)return;I.t++;const T=I.t,dur=110,e=I.e,M=e&&MINIS[e.mini];
 if(T>dur||!e||e.dead){GS.miniIntro=null;return}if(!M)return;
 const k=Math.min(1,T/10,(dur-T)/12);if(k<=0)return;
 bx.globalAlpha=k;bx.fillStyle='rgba(6,2,10,.72)';bx.fillRect(0,0,LW,LH);
 const title=M.name,sub=M.sub||'',line=M.intro||'';
 const w1=text5w(title,2),w2=text5w(sub),w3=text5w(line);
 text5(bx,title,((LW-w1)/2|0)+1,42,'#ff2bd6',2);text5(bx,title,((LW-w1)/2|0)-1,42,'#00f0ff',2);text5(bx,title,(LW-w1)/2|0,42,M.col,2);
 text5s(bx,sub,(LW-w2)/2|0,62,'#fff');text5s(bx,line,(LW-w3)/2|0,78,'#c9ccd6');
 const sprn=e.mini=='poly'?'mb_poly_lead_0':e.mini=='totem'?'mb_totem_0':('mb_'+e.mini+'_0');
 if(SPR[sprn])spr(sprn,LW/2,LH/2+8,false,{sx:1.1,sy:1.1});bx.globalAlpha=1}

function drawV5Overlay(){if(GS.blind>0){const a=.5+.25*Math.min(1,GS.blind/20);bx.fillStyle='rgba(4,0,12,'+a+')';bx.fillRect(ROOMX,ROOMY,RPW,RPH);
  const P=GS.run&&GS.run.P;if(P){bx.save();bx.globalCompositeOperation='destination-out';const g=bx.createRadialGradient(ROOMX+P.x,ROOMY+P.y,8,ROOMX+P.x,ROOMY+P.y,46);
   g.addColorStop(0,'rgba(0,0,0,1)');g.addColorStop(1,'rgba(0,0,0,0)');bx.fillStyle=g;bx.fillRect(ROOMX,ROOMY,RPW,RPH);bx.restore()}}
 if(GS.run&&GS.run.P&&GS.run.P.silenced>0){const s='NO FIRE';text5o(bx,s,(LW-text5w(s))/2|0,ROOMY+8,'#ff2bd6')}}

function drawMiniSheet(){bx.fillStyle='#0a0614';bx.fillRect(0,0,LW,LH);
 const ids=MINI_IDS,cols=6,rows=Math.ceil(ids.length/cols),cw=LW/cols,ch=(LH-16)/rows;
 text5o(bx,'THE SKULL COLLECTION',(LW-text5w('THE SKULL COLLECTION'))/2|0,4,'#ffd400');
 ids.forEach((id,i)=>{const M=MINIS[id],cx=(i%cols)*cw+cw/2,cy=16+((i/cols)|0)*ch+ch/2+4;
  const n=id=='poly'?'mb_poly_lead_0':id=='totem'?'mb_totem_0':'mb_'+id+'_0';
  if(SPR[n])spr(n,cx,cy-4,false,{sx:.7,sy:.7});const nm=M.name;text5s(bx,nm,cx-text5w(nm)/2,cy+ch/2-12,M.col)})}

// hooks
{const _drl=drawRoomLayer;drawRoomLayer=function(R,theme,ox,oy,live){_drl(R,theme,ox,oy,live);bx.save();bx.translate(ox,oy);drawPits(R);drawFloorTraps(R);bx.restore()}}
{const _v4=v4Actors;v4Actors=function(R){const a=_v4(R);for(const t of (R.tl||[]))if(t.k=='wheel')a.push({v5:'trap',t,y:(t.wy||t.py)+4});return a}}
{const _dv=drawV4Actor;drawV4Actor=function(a,lights){if(a.v5=='trap')return drawV5TrapActor(a.t,lights);_dv(a,lights)}}
{const _dh=drawHUD;drawHUD=function(){_dh();drawMiniBar()}}
{const _dbi=drawBossIntro;drawBossIntro=function(){_dbi();drawMiniIntro()}}
{const _dhu=drawHurt;drawHurt=function(){drawV5Overlay();_dhu()}}
{const _dm=drawMarks;drawMarks=function(run){if(GS.muteTell>0)return;_dm(run)}}
{const _rc=roomColor;roomColor=function(r){return r&&r.kind=='miniboss'?'#ff8a00':_rc(r)}}
{const _dk=doorKind;doorKind=function(R,d,rooms){if(R.kind=='miniboss')return 'miniboss';const o=rooms&&rooms[R.doors[d]];if(o&&o.kind=='miniboss')return 'miniboss';return _dk(R,d,rooms)}}
{const _dd=drawDoor;drawDoor=function(ctx,d,open,kind,theme,cracked,R){_dd(ctx,d,open,kind,theme,cracked,R);
  if(kind!='miniboss')return;const horiz=d=='n'||d=='s';let x,y,w,h;if(horiz){w=24;h=16;x=RPW/2-12;y=d=='n'?0:RPH-16}else{w=16;h=24;x=d=='w'?0:RPW-16;y=RPH/2-12}
  const cxp=x+w/2,cyp=y+h/2,kx=horiz?cxp:(d=='w'?x+3:x+w-3),ky=horiz?(d=='n'?y+3:y+h-3):cyp;
  ctx.fillStyle=INK;ctx.fillRect(kx-4,ky-3.5,8,7);miniSkull(ctx,kx-3,ky-2.5,'#ff8a00')}}
{const _dbm=drawBigMap;drawBigMap=function(){_dbm();const tag='MINI';const w=text5w(tag)+14;text5s(bx,tag,LW-w,LH-12,'#ff8a00');bx.fillStyle='#ff8a00';bx.fillRect(LW-w-8,LH-12,5,5)}}
{const _dp=drawPlayer;drawPlayer=function(P){
  if(P.hover){const bob=Math.sin(GS.t*.2)*1.5;if(SPR.i_hover)spr('i_hover',P.x,P.y+8+bob,false,{alpha:.85})}
  if(P.fallT>0){bx.globalAlpha=.55;bx.fillStyle='#12051c';bx.beginPath();bx.ellipse(hd(P.x),hd(P.y+4),10,5,0,0,TAU);bx.fill();bx.globalAlpha=1}
  _dp(P)}}
{const _ren=render;render=function(){if(GS.v5sheet){bx.setTransform(HD,0,0,HD,0,0);bx.imageSmoothingEnabled=false;bx.fillStyle='#000';bx.fillRect(0,0,LW,LH);drawMiniSheet();
  const BW=buf.width,BH=buf.height;cx.imageSmoothingEnabled=false;cx.fillStyle='#000';cx.fillRect(0,0,cv.width,cv.height);const W=LW*SC,H=LH*SC;cx.drawImage(buf,0,0,BW,BH,OX,OY,W,H);return}_ren()}}
