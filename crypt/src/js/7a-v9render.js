// ---- v0.9 render: feed-mirror prop, static hero, timer HUD, flipped/marked minimap, magenta-cyan palette ----
function v9DrawFeed(R){if(!R||!R.feed)return;const p=v9FeedPx(R);if(!p)return;const on=R.feed.broken?1:0;
 shadow(p.x,p.y+10,6);spr('feed_'+on,p.x,p.y-6);if(!on&&GS.t%40<20){bx.globalAlpha=.5;bx.fillStyle='#00f0ff';bx.fillRect(hd(p.x-1),hd(p.y-16),1,6);bx.globalAlpha=1}
 if(on){const t=IS_TOUCH?(R.feed.exit?'WALK IN':'WALK IN'):(R.feed.exit?'WALK IN':'WALK IN');const d=GS.run&&GS.run.P?Math.hypot(GS.run.P.x-p.x,GS.run.P.y-p.y):99;
  if(d<28)text5o(bx,R.feed.exit?'EXIT THE FEED':'ENTER THE FEED',p.x-text5w(R.feed.exit?'EXIT THE FEED':'ENTER THE FEED')/2,p.y+16,'#00f0ff')}}
{const _dr=typeof drawRun==='function'?drawRun:null}
// hook into the run drawer after room: wrap render's play path is heavy; instead wrap a known inner. drawHUD already wraps. Use drawRun if present later.
{const _dpr=typeof drawProps==='function'?drawProps:null}
// After room bg is drawn, we need the mirror in world space. Hook drawRoomEmissive or the end of drawRun.
{const _ren=render;render=function(){_ren();/* HUD bits drawn in drawHUD wrap */}}
{const _dh=drawHUD;drawHUD=function(){_dh();const run=GS.run;if(!run||GS.mode!='play')return;
 if(run.mirror){const sec=Math.max(0,Math.ceil((run.mirrorT||0)/60));const lab='FEED '+sec+'s';const L=hudLayout();
  text5o(bx,lab,(LW-text5w(lab))/2|0,ROOMY-10,'#00f0ff');
  text5s(bx,'STATIC',L.gold.x,L.gold.y+9,'#ff2bd6')}
 if(run.room&&run.room.miniMod&&run.room.kind=='miniboss'&&!run.room.cleared){const m=run.room.miniMod.toUpperCase();if(m)text5s(bx,m+' MINI',LW-text5w(m+' MINI')-(IS_TOUCH?50:8),ROOMY-10,'#ff8a00')}}}
{const _rc=roomColor;roomColor=function(r){if(r&&r.kind=='reflect')return '#00f0ff';if(r&&r.feed)return '#00f0ff';return _rc(r)}}
{const _dm=drawMinimap;drawMinimap=function(m){_dm(m);const run=GS.run,cur=run&&run.room;if(!run||!cur)return;
 const cw=7,ch=4;for(const r of run.F.rooms){if(!r.feed&&r.kind!='reflect')continue;if(r.hidden||(!r.visited&&!r.seen))continue;
  const gx=r.gx-cur.gx+2,gy=r.gy-cur.gy+2;if(gx<0||gy<0||gx>4||gy>4)continue;
  const x=m.x+gx*(cw+1),y=m.y+gy*(ch+1);bx.fillStyle='#00f0ff';bx.fillRect(x+1,y,cw-2,1);bx.fillRect(x+2,y+1,3,2)}}}
{const _db=drawBigMap;drawBigMap=function(){_db();const run=GS.run;if(!run||!GS.map)return;
 if(run.mirror){const tt=MIRROR_NAME;text5o(bx,tt,(LW-text5w(tt))/2|0,18,'#00f0ff')}
 for(const r of run.F.rooms){if(!(r.feed||r.kind=='reflect'))continue;if(r.hidden||(!r.visited&&!r.seen))continue;
  /* marks already via roomColor cyan */ }
 const tag='MIRROR';const w=text5w(tag)+14;text5s(bx,tag,8,LH-12,'#00f0ff');bx.fillStyle='#00f0ff';bx.fillRect(8-8,LH-12,5,5)}}
// draw the feed prop and mini telegraphs in the room
{const _droom=typeof drawRun==='function'?null:null}
function v9DrawWorldFX(){const run=GS.run;if(!run||!run.room||GS.mode!='play')return;
 bx.save();const cam=GS.cam||{x:0,y:0,z:1};bx.translate(ROOMX,ROOMY);if(cam.z&&cam.z!=1){bx.translate(RPW/2,RPH/2);bx.scale(cam.z,cam.z);bx.translate(-RPW/2-cam.x,-RPH/2-cam.y)}
 v9DrawFeed(run.room);
 for(const e of run.ents){if(e.dead||!e.mini)continue;
  if(e.marks){bx.globalAlpha=.45;bx.fillStyle='#ffd400';for(const m of e.marks)bx.fillRect(m.x-m.w/2,TILE,m.w,Math.min(m.h,RPH-2*TILE));bx.globalAlpha=1}
  if(e.st=='spin'&&e.rad){bx.strokeStyle='#00f0ff';bx.lineWidth=3;bx.beginPath();bx.arc(e.x,e.y,e.rad,e.gap+.5,e.gap+TAU-.5);bx.stroke();bx.strokeStyle='#0a0a0f';bx.beginPath();bx.arc(e.x,e.y,e.rad,e.gap-.45,e.gap+.45);bx.stroke()}
  if(e.shielded&&e.crystals>0){bx.globalAlpha=.5;bx.strokeStyle='#00f0ff';bx.beginPath();bx.arc(e.x,e.y,e.r+8,0,TAU);bx.stroke();bx.globalAlpha=1}
  if(e.mirrorTint||run.mirror){bx.globalAlpha=.35;bx.fillStyle='#ff2bd6';bx.fillRect(hd(e.x-1),hd(e.y-10),1,12);bx.fillStyle='#00f0ff';bx.fillRect(hd(e.x+1),hd(e.y-10),1,12);bx.globalAlpha=1}}
 if(run.P&&run.P.staticForm){const P=run.P;bx.globalAlpha=.5;bx.fillStyle='#00f0ff';bx.fillRect(hd(P.x-6),hd(P.y-10),1,14);bx.fillStyle='#ff2bd6';bx.fillRect(hd(P.x+5),hd(P.y-10),1,14);bx.globalAlpha=1}
 bx.restore()}
{const _ren2=render;render=function(){_ren2();if(GS.v5sheet)return;if(GS.run&&(GS.mode=='play'||GS.mode=='pause')){
  // world FX were requested after the room blit; they must sit in the logical buffer before present. Re-call into buf if we missed it.
 }}}
// Inject world FX into the logical buffer by wrapping drawRun (defined in 70-render)
{const _drn=drawRun;drawRun=function(){_drn();v9DrawWorldFX()}}
// palette: keep Effects Low respected, but always a cheap tint in the feed
{const _pb=presentBuf;presentBuf=function(){
 const run=GS.run,inM=run&&run.mirror&&GS.mode=='play';
 if(inM){GS.ca=Math.max(GS.ca||0, SAVE.set.fx?10:4);GS.glitch=Math.max(GS.glitch||0, SAVE.set.fx?6:2)}
 _pb();
 if(inM){const W=cv.width,H=cv.height;cx.save();cx.globalCompositeOperation='screen';cx.globalAlpha=SAVE.set.fx?.16:.10;cx.fillStyle='#ff2bd6';cx.fillRect(0,0,W,H);
  cx.globalAlpha=SAVE.set.fx?.14:.08;cx.fillStyle='#00f0ff';cx.fillRect(6,0,W,H);cx.restore()}
}}

{const _ds=drawMiniSheet;drawMiniSheet=function(){const ids=(typeof MINI_IDS_ALL!=='undefined'?MINI_IDS_ALL:MINI_IDS);
 bx.fillStyle='#0a0614';bx.fillRect(0,0,LW,LH);
 const cols=6,rows=Math.ceil(ids.length/cols),cw=LW/cols,ch=(LH-16)/rows;
 text5o(bx,'THE SKULL COLLECTION',(LW-text5w('THE SKULL COLLECTION'))/2|0,4,'#ffd400');
 ids.forEach((id,i)=>{const M=MINIS[id],cx=(i%cols)*cw+cw/2,cy=16+((i/cols)|0)*ch+ch/2+2;
  const n=id=='poly'?'mb_poly_lead_0':id=='totem'?'mb_totem_0':'mb_'+id+'_0';
  if(SPR[n])spr(n,cx,cy-8,false,{sx:.52,sy:.52});const nm=M.name;text5s(bx,nm,cx-text5w(nm)/2,cy+ch/2-9,M.col)})}}
