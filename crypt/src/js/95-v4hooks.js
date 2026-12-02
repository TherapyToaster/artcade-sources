// ---- v0.4 test / debug hooks (headless suite only; no effect on normal play) ----
Object.assign(window.CR,{heroIntro:(h,o)=>heroIntro(h,o),useSpecial,raiseFlag,rescueCage,broRespawn,hitTerr,terrAtPx,breakTerr,bomberBoom,SPECIALS,KEGS,TERRAIN,HERO_INTRO,V4:()=>V4(),
 setTerrain(cells){const R=GS.run.room;R.terrain=cells.map(([x,y,k])=>({x,y,k:k||'brick'}));R.th=null;initRoomProps(R);GS.run.flowT=0},
 addProps(list){const R=GS.run.room;const old=(R.pl||[]).filter(p=>!p.dead);R.props=list.map(([k,x,y])=>({k,x,y}));R.pl=null;R.th=R.th;initRoomProps(R);return R.pl}});
