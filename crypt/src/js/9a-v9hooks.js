// ---- v0.9 hooks: music, curator, skin look, test API, loadFloor reset ----
SKIN_LOOK.cyan=L=>({...L,skull:mix(L.skull,'#00f0ff',.4),body:'#102028',leg:'#081018',eye:'#ff2bd6',shoe:'#00f0ff',hatC:'#1a3050',teeth:'#9be7ff',rgb:1});
{const _sf=songFor;songFor=function(key){if(key=='mirror'||key=='feed'){const fl=(GS.run&&GS.run.floor)||2;const s=_sf('f'+fl);s.bpm=Math.max(68,(s.bpm||110)-30);s.crush=6;s.groove='half';s.style='floor';return s}return _sf(key)}}
{const _lf=loadFloor;loadFloor=function(n){const run=GS.run;if(run){if(run.mirror){run.mirror=0;v9ApplyStatic(0)}run.mirrorF=null;run.mirrorT=0;run._realF=null}_lf(n)}}
{const _rp=renderPanel;renderPanel=function(id){_rp(id);if(id!='curator')return;const L=$('pList');if(!L)return;
 for(const el of L.querySelectorAll('p')){if(el.textContent&&el.textContent.indexOf('MINI-BOSSES:')===0)el.textContent='MINI-BOSSES: '+Object.keys(SAVE.miniKills||{}).length+' / '+MINI_IDS_ALL.length+'  ·  VOID CRUMB NEEDS THE ORIGINAL 12  ·  KILLS: '+(SAVE.stats.mini||0)}
 const found=SAVE.unlocked&&SAVE.unlocked.includes('mirrorfeed');
 const box=document.createElement('p');box.textContent=found?('THE MIRROR FEED  ·  DISCOVERED'+(SAVE.relics.filter(k=>ITEMS[k]&&ITEMS[k].mirror).length?'  ·  SHARDS '+SAVE.relics.filter(k=>ITEMS[k]&&ITEMS[k].mirror).length:'')):'THE MIRROR FEED  ·  NOT YET FOUND';
 L.appendChild(box);
 for(const k of MINI_IDS_NEW){const kn=(SAVE.miniKills||{})[k]||0,M=MINIS[k];const p=document.createElement('div');p.className='row info';
  p.innerHTML='<span>'+(kn?M.name:(M.mirror?'??? (MIRROR MINI)':'??? (MINI)'))+'</span><small>'+(kn?M.sub+' · BEATEN '+kn+'X':(M.mirror?'HIDDEN IN THE FEED':'NOT YET DEFEATED'))+'</small><em>'+(kn?'★':'-')+'</em>';L.appendChild(p)}
}}
Object.assign(window.CR,{
 VERSION,MINIS,MINI_IDS,MINI_IDS_CORE,MINI_IDS_NEW,MINI_IDS_ALL,MINI_POOL,MIRROR_MINIS,MIRROR_ITEMS,MIRROR_NAME,MIRROR_TIMER,
 v9MirrorFloorN,v9PlaceMirror,v9BuildMirrorFloor,v9EnterMirror,v9ExitMirror,v9HitFeed,v9FlipRoom,
 enterMirror:()=>v9EnterMirror(),exitMirror:(w)=>v9ExitMirror(w||'leave'),
 breakFeed:()=>{const R=GS.run&&GS.run.room;if(R&&R.feed){R.feed.broken=1;R.feed.hp=0;return true}return false},
 findFeed:()=>{const run=GS.run;if(!run)return null;const F=run._realF||run.F;const i=(F.rooms||[]).findIndex(r=>r.feed&&!r.reflect);if(i<0)return null;const r=F.rooms[i];return {roomId:i,x:r.feed.x,y:r.feed.y,broken:!!r.feed.broken,exit:!!r.feed.exit,floor:run.floor,mirror:!!run.mirror}},
 gotoFeed:()=>{const f=CR.findFeed();if(!f)return false;const run=GS.run;if(run.mirror)v9ExitMirror('leave');run.room.cleared=true;enterRoom(f.roomId,null);GS.slide=null;const R=run.room;if(R&&R.feed){run.P.x=(R.feed.x+1)*TILE+8;run.P.y=(R.feed.y+1)*TILE+8+12}return true},
 spawnMini,ITEMS,SKINS
});
