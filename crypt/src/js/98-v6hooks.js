// ---- v0.6 test hooks, hub decorate, fps auto-low ----
{const _mh=makeHubRoom;makeHubRoom=function(){const r=_mh();v6DecorateHub(r);return r}}
{const _frame=frame;frame=function(t){_frame(t);v6WatchFps()}}

Object.assign(window.CR,{
 NFT_PIECES,NFT_ATLAS,NFT_CELL,NFT_TINT,NFT_THEME_TINT,
 nftReady:()=>NFT_READY,nftErr:()=>NFT_ERR,nftImg:()=>NFT_IMG,
 nftPiece,fxHi,v6Cap,v6Count,v6Can,doorRect,rectsHit,artHitsDoor,
 v6PlaceArt,v6PlaceVents,v6Decorate,v6DecorateHub,setArt,setVents,
 v6Smoke,v6Ember,v6BossSmoke,v6ForceLow,v6ForceHigh,v6WatchFps,v6CullCasings,
 drawWallArt,drawV6Smoke,
 fxq:()=>SAVE.set.fxq,setFxq:v=>{SAVE.set.fxq=v?1:0}
});
Object.defineProperty(window.CR,'NFT_READY',{get(){return NFT_READY}});
Object.defineProperty(window.CR,'NFT_ERR',{get(){return NFT_ERR}});
Object.defineProperty(window.CR,'NFT_IMG',{get(){return NFT_IMG}});
