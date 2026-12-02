// ---------- title / freed / victory art ----------
// v0.6: the old title art loop is replaced by the animated logo + attract loop (72-v06-title.js)
const GLITCHC=draw(SPRITES.glitch);
// freed Cotys turn gold (the Glitch leaves them) — gold-tinted portrait for the freed screen and victory crew
const FREED_ART={};for(const b of BOSSES)if(b.freed){const c=draw(SPRITES[b.phases[0].spr]);tint(c,'#e3b303',.35);FREED_ART[b.id]=c}
(function(){const c=$('fart').getContext('2d'),v=$('vart').getContext('2d'),s=$('sart').getContext('2d');c.imageSmoothingEnabled=v.imageSmoothingEnabled=s.imageSmoothingEnabled=false;
 function fr(ts){if(state=='freed'){c.clearRect(0,0,160,100);const A=boss&&FREED_ART[boss.B.id]||GOLD;c.drawImage(A,40,6+Math.sin(ts*.004)*4,80,80)}
  if(state=='victory'){v.clearRect(0,0,240,100);v.drawImage(HERO,80,6+Math.sin(ts*.004)*4,80,80);const cr=crew(),arts=BOSSES.filter(b=>cr[b.freed]&&FREED_ART[b.id]).map(b=>FREED_ART[b.id]);for(let i=0;i<Math.min(4,arts.length);i++)v.drawImage(arts[i],i<2?4+i*38:162+(i-2)*38,40+Math.sin(ts*.004+i)*3,38,38)}
  if(state=='shop'){s.clearRect(0,0,160,100);s.drawImage(MRTOASTY,40,8+Math.sin(ts*.005)*3,80,80)}requestAnimationFrame(fr)}requestAnimationFrame(fr)})();
// ---------- main loop (hit-stop freezes the world, rendering keeps going) ----------
let last=performance.now(),fpsA=60;
function loop(t){const rdt=Math.min(.05,(t-last)/1000);last=t;fpsA=fpsA*.95+(1/Math.max(rdt,1e-3))*.05;
 if(state=='play'&&!window.TT_HOLD){let dt=rdt;if(hs>0){hs-=rdt;dt=0}else if(typeof smo==='number'&&smo>0){smo-=rdt;dt=rdt*(smoS||.3)}if(dt>0&&!(typeof TT==='object'&&TT.timeFreeze))run.time+=dt;TOUCH.tick(dt);update(dt);if(state=='play'||state=='freed'||state=='up'){render(t,rdt);hud()}}
 else if(state=='title'&&ATTRACT.on)ATTRACT.tick(t,rdt);
 else if(state=='tut'){render(t,rdt);hud()}
 requestAnimationFrame(loop)}
loadAtlas(()=>{newRun();titleUI();ATTRACT.begin();requestAnimationFrame(loop);$('load').textContent='PRESS ENTER / CLICK START'});
// ---------- test hooks ----------
window.TT={get state(){return state},get P(){return P},get ents(){return ents},get boss(){return boss},get run(){return run},get FL(){return FL},get theme(){return theme},
 get exit(){return{x:exitAt%MW+.5,y:((exitAt/MW)|0)+.5,open:exitOpen}},get cursed(){return cursedAt<0?null:{x:cursedAt%MW+.5,y:((cursedAt/MW)|0)+.5}},get secret(){return secretAt<0?null:{x:secretAt%MW,y:(secretAt/MW)|0}},
 get map(){return{w:MW,h:MH,data:map}},get parts(){return parts.length},start,render,pick,buy,leaveShop,toUpgrade,nextFloor,keepGoing,get offer(){return offer.map(u=>u.n)},get stock(){return stock.map(s=>s.it.n+(s.sold?'*':''))},
 get fps(){return fpsA},get attract(){return ATTRACT},get touch(){return TOUCH},sets:()=>sets(),saveSet:o=>saveSet(o),get W(){return W},get PL(){return PL},pauseGame:()=>pauseGame(),logo:()=>LOGOV,set showMap(v){showMap=v},seen:()=>seen,use,crew,meta,saveMeta,score,
 warp(f){run.floor=f;run.special=null;shopCtx=null;state='play';show(null);buildFloor();floorMsg()},
 // fight a given boss on the current floor number (e.g. TT.fight('blankey')); 'nit' is the secret boss
 fight(id,f){if(f)run.floor=f;run.special=id;buildFloor();floorMsg()},set shards(n){run.shards=n},get insider(){return insiderAt<0?null:{x:insiderAt%MW+.5,y:((insiderAt/MW)|0)+.5}},enterInsider,
 get hazards(){return hazards.length},drop(t,x,y){pickups.push({t,x,y})},get pickups(){return pickups.map(p=>p.t)},perks:()=>crewPerks(),get itia(){return itia},set itia(v){itia=v},spawn(t,o={}){const e=spawnEnemy(t,P.x+Math.cos(P.a)*(o.d||3),P.y+Math.sin(P.a)*(o.d||3),{awake:false,elite:o.elite!=null?(typeof o.elite=='number'?ELITE_MODS[o.elite]:o.elite):false});stats.total++;return e},
 get props(){return props},get pp(){return pickups},get lights(){return lights.length},lightFor:(q)=>lights.some(L=>L.src===q),get AL(){return AL.length},get secrets(){return [...secretSet].map(i=>({x:i%MW,y:(i/MW)|0}))},giveWeapon,giveArmor,hurt:(n)=>hurt(n,'test'),openChest,breakProp,openVendor,get shopCtx(){return !!shopCtx},get rooms(){return stats.rooms},
 get look(){const C=CUR;return C?{sub:C.L.sub,floor:C.L.floor,ceil:C.ceil?C.L.ceil:null,sky:C.sky?C.sky.id:null,skyName:C.sky?C.sky.S.n:null,mode:C.mode,walls:Object.assign({},C.stats),skylights:C.SM?C.SM.reduce((a,b)=>a+b,0):0}:null},get anims(){return ANIMS.map(a=>({k:a.k,n:a.n,i:a.i}))},castWorld,setLook:(f)=>{},
 data:{LOOKS,ARENA_LOOKS,SKIES,WALL_ANIM,FLOOR_ART,CEIL_ART,PROPS,ARMOR,FINAL_FLOOR,BOSS_POOL,ARENA_THEMES,TILE,ENEMIES,WEAPONS,THEMES,BOSSES,ROOMS,UPS,SYNERGIES,CURSES,SHOP_ITEMS,UNLOCKS,ELITE_MODS}};
