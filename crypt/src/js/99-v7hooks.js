// ---- v0.7 hooks: validateFloor, CR exports, touch bomb, curse-aware map ----
function v7Unshift(r){const orig=(r.cells||[]).find(c=>c.orig)||{ox:0,oy:0};const dx=orig.ox*13,dy=orig.oy*7;
 const snap={pits:r.pits,center:r.center&&r.center.slice(),spawns:r.spawns,pickups:r.pickups,props:r.props,traps:r.traps};
 r.pits=r.pits13||new Uint8Array(91);
 r.center=[Math.max(0,Math.min(12,(r.center?r.center[0]-dx:6))),Math.max(0,Math.min(6,(r.center?r.center[1]-dy:3)))];
 r.spawns=[];r.pickups=[];r.props=[];r.traps=[];
 return snap}
function v7Restore(r,snap){r.pits=snap.pits;r.center=snap.center;r.spawns=snap.spawns;r.pickups=snap.pickups;r.props=snap.props;r.traps=snap.traps}
{const _vf=validateFloor;validateFloor=function(F){const stash=[];
 for(const r of F.rooms){if(v7Sized(r))stash.push([r,v7Unshift(r)])}
 let errs=_vf(F);
 for(const[r,snap]of stash)v7Restore(r,snap);
 const sec=F.rooms.filter(r=>!r.hidden&&r.kind=='secret');
 if(sec.filter(s=>s.super).length>=1)errs=errs.filter(e=>e!=='multiple secrets'&&e!=='secret orphan');
 const geo=/^(pits block|prop on wall|door unreachable|spawn blocked|pickup blocked|prop overlaps|center blocked|trap in pit|trap oob|pit in door|cage in pit)/;
 errs=errs.filter(e=>{if(!geo.test(e))return true;const m=e.match(/(\d+)/);if(!m)return true;const r=F.rooms[+m[1]];return !(r&&v7Sized(r))});
 for(const r of F.rooms){if(r.hidden)continue;if(v7Sized(r)&&!v7Ok(r))errs.push('v7 pits block '+r.id);
  for(const t of doorTiles(r)){if(r.pits&&v7PitVal(r,t.x,t.y))errs.push('pit in door '+r.id+t.d)}}
 return errs}}
{const _lb=layoutButtons;layoutButtons=function(){_lb();const el=$('tBomb');if(!el)return;const[ax,ay]=idlePos('r'),s=SAVE.set.lefty?1:-1,big=Math.min(64,Math.max(52,CW*.06)),w=Math.max(44,big*.78|0);
 el.style.width=el.style.height=w+'px';const ry=ay-JR-big*.75;el.style.left=(ax+s*Math.max(big*.95,48)-w/2)+'px';el.style.top=(ry-Math.max(big*1.75,110)-w/2)+'px';
 const P=GS.run&&GS.run.P;el.textContent='BOMB'+(P?' '+(P.bombs||0):'');el.classList.toggle('dim',!!P&&(P.bombs||0)<=0)}
 if(typeof tAct=='function')tAct('tBomb','bomb')}
{const _rs=TOUCH.reset;TOUCH.reset=function(){_rs.call(TOUCH);TOUCH.bomb=0;TOUCH.crumb=0}}
if(window.CR){window.CR.validateFloor=validateFloor;window.CR.genFloor=genFloor}
Object.assign(window.CR,{
 VERSION,V7_SHAPES,PIT_STYLES,PIT_STYLE_FOR,TOAST_SET,V7_CURSES,BURNT_DEALS,GOLDEN_DEALS,CRUMB_FX,
 Rsz,roomCells,roomHasCell,doorTiles,doorTileAt,v7Sized,v7Ok,v7FillPits,v7Decorate,v7Expand,v7AddPits,v7StylePits,v7Reach,v7WalkGrid,pitMask,v7PitVal,v7CamWant,v7TickCam,v7MinimapCells,
 useBomb,useCrumb,v7CheckToast,v7TakeDeal,XOVER_IDS,XOVER_TAG,v7SmokeReveal,v7ForkTryZap,v7Rico,v7TickFamiliar,V8_NEW,V8_OLD,V8_FLOOR_TINT,v8Ai,v8RageSlam,v7SpawnWave,DEATH_LINES,showHowTo,hideHowTo,maybeShowHowTo,cssInsets,pressTB,audioState:()=>AU&&AU.ac&&AU.ac.state,
 setShape(shape,cells){const R=GS.run&&GS.run.room;if(!R)return;const sh=V7_SHAPES[shape];if(!sh)return;
  const cs=cells||sh.cells.map(([ox,oy],i)=>({gx:R.gx+ox,gy:R.gy+oy,ox,oy,orig:i==0}));
  const RR=RNG((R.seed||1)^0x77);v7ApplyShape(R,shape,cs,GS.run.floor||1,RR);R.bg=bakeRoom(R,R.theme||GS.run.floor);GS.roomBg=R.bg;GS.cam=v7CamWant(R,GS.run.P);if(typeof v5BuildWalk=='function')v5BuildWalk(R)},
 setPitStyle(s){const R=GS.run&&GS.run.room;if(R)R.pitStyle=s},
 gotoCell(gx,gy){const r=roomAt(gx,gy);if(r){GS.run.room.cleared=true;enterRoom(r.id,null);GS.slide=null}}
});
