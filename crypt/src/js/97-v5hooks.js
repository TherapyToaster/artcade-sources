SKIN_LOOK.void=L=>({...L,skull:mix(L.skull,'#1a1030',.45),body:'#161022',leg:'#0a0814',eye:'#00f0ff',shoe:'#ff2bd6',hatC:'#2a1248',teeth:'#c9b8ff',rgb:1});
// ---- v0.5 test hooks ----
function setPits(cells){const R=GS.run&&GS.run.room;if(!R)return;R.pits=new Uint8Array(91);
 for(const c of cells||[]){const x=c.x??c[0],y=c.y??c[1];if(x>=0&&y>=0&&x<=12&&y<=6)R.pits[y*13+x]=1}
 v5BuildWalk(R)}
function addTrapsHook(list){const R=GS.run&&GS.run.room;if(!R)return;
 R.traps=(list||[]).map(t=>{if(Array.isArray(t))return {k:t[0],x:t[1],y:t[2],dir:t[3]||'e',axis:t[4],len:t[5],crush:t[6]};return {...t}});
 R.tl=null;initTraps(R)}
function trapsOffFor(n){if(GS.run)V5().trapOff=Math.max(V5().trapOff,n||180)}
Object.assign(window.CR,{
 VERSION,MINIS,MINI_IDS,MINI_POOL,TRAP_KS,PIT_LAYOUTS,POLY_ROLES,
 V5:()=>V5(),
 pitAt,pitCell,fallPlayer,isOneTileGap,nearestFloor,setPits,initTraps,triggerPlate,trapTick,trapsOff,
 addTraps:addTrapsHook,trapsOffFor,
 spawnMini,updateMini,miniDefeated,miniSpr,miniFrame,miniIntro,
 pitGrid,v5Ok,v5FillPits,pickMiniRoom,v5Decorate,v5BuildWalk,
 showMiniSheet(){GS.v5sheet=1},hideMiniSheet(){GS.v5sheet=0},
 ITEMS,SKINS
});
