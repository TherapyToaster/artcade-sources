// v0.21.4 — pull GIF pieces that break brand rules (parody brands only, nothing
// crude or political). Crypt Studio flagged 9 (real logos, profanity, crude
// text, token promo, Pepe, crucifixion). Toaster Pit held back 5 for crude,
// sexual, or profane content; two overlap the Crypt 9, three more are pulled
// (Use Condom, Mfers; Nymphomaniac; thank you). 12 excluded, 144 remain.
// Old gallery saves that collected a removed id are dropped so they load cleanly.
(function(){
  const VER='0.21.4';
  const DROP={
    'gif-pre-reveal-artwork':1,
    'gif-maxpainandfrens-soup':1,
    'gif-art-with-backbone':1,
    'gif-mcsnitches':1,
    'gif-executive-alpha':1,
    'gif-nothing-gonna-change':1,
    'gif-lies':1,
    'gif-ugh-no':1,
    'gif-smoke-meth-eat-ass':1,
    'gif-use-condom-mfers':1,
    'gif-nymphomaniac':1,
    'gif-thank-you':1
  };
  function stampVer(){
    if(typeof TT!=='object')return;
    try{
      Object.defineProperty(TT,'ver',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
      Object.defineProperty(TT,'liveVer',{get:function(){return VER},set:function(){},configurable:true,enumerable:true});
    }catch(e){ TT.ver=VER; TT.liveVer=VER; }
    TT.gifFilterVer=VER;
  }
  stampVer();

  function dropList(arr){
    if(!arr||!arr.length) return arr||[];
    const out=[], seen=new Set();
    for(let i=0;i<arr.length;i++){
      const id=arr[i];
      if(DROP[id]) continue;
      if(!seen.has(id)){ seen.add(id); out.push(id); }
    }
    return out;
  }
  function needsDrop(arr){
    if(!arr) return false;
    for(let i=0;i<arr.length;i++) if(DROP[arr[i]]) return true;
    return false;
  }
  function migrateGallerySave(){
    if(typeof load!=='function'||typeof save!=='function') return;
    const g=load('skullz_gallery',{});
    if(!g||(!needsDrop(g.ids)&&!needsDrop(g.seen))) return;
    if(g.ids) g.ids=dropList(g.ids);
    if(g.seen) g.seen=dropList(g.seen);
    save('skullz_gallery',g);
  }
  function hookGalLoad(){
    if(typeof galLoad!=='function'||galLoad._v0214) return;
    const _gl=galLoad;
    galLoad=function(){
      migrateGallerySave();
      return _gl.apply(this,arguments);
    };
    galLoad._v0214=1;
  }
  hookGalLoad();
  migrateGallerySave();
  if(typeof TT==='object') TT.gifDropped=Object.keys(DROP);
})();
