// =====================================================================
// DATA TABLES — everything a theme pass should touch lives here.
// Add an enemy: ENEMIES entry (+ sprite in SPRITES). Weapon: WEAPONS entry.
// Floor theme: THEMES entry. Boss: BOSSES entry (+ ARENAS / PATTERNS if new).
// =====================================================================
const FINAL_FLOOR=15; // v0.4: 15 floors — Coty bosses on 3/6/9/12 (all four, seeded order), THE GLITCH on 15
// sprite recipes: key -> draw function (64x64). Built once into textures at load.
const SPRITES={
  skull:g=>skull(g,'bad'), toaster:g=>toaster(g,true), minion:g=>{skull(g,'bad');tint(g.canvas,'#ff00c8',.35)},
  king:g=>skull(g,'king'), gold:g=>skull(g,'gold'), hero:mrToasty,
  fat:g=>fatCoty(g,0), fatR:g=>fatCoty(g,1), toasty:g=>toastyCoty(g,0), toastyR:g=>toastyCoty(g,1), trig:g=>triggeredCoty(g,0), trigR:g=>triggeredCoty(g,1),
  blankey:g=>cyberBoy(g,''), blankeyS:g=>cyberBoy(g,'shield'), blankeyR:g=>cyberBoy(g,'rage'), nit:g=>insider(g,''), nitC:g=>insider(g,'comedy'), nitT:g=>insider(g,'tragedy'),
  burrito:g=>food(g,'burrito'), pizza:g=>food(g,'pizza'), glizzy:g=>food(g,'glizzy'), pizzaP:g=>food(g,'pizza'), heart, balloon:g=>balloon(g,'TRIGGER'), cola:colaCan,
  candleR:g=>candle(g,1), candleG:g=>candle(g,0), moonb:moonBlade, net:netProj, lock:lockIcon, goldbar:g=>goldBar(g,0), fakebar:g=>goldBar(g,1), ishard:shardItem, truck:stainlessTruck,
  hallu:g=>{skull(g,'bad');rgbSplit(g,4);glitchRows(g,6)}, fakecrew:g=>{skull(g,'gold');g.fillStyle='#ff0040';g.fillRect(24,23,3,2);g.fillRect(40,23,3,2)}, glitchling:g=>{skull(g,'crystal');rgbSplit(g,5);glitchRows(g,5)}, glitch:g=>glitchBoss(g,1), glitch2:g=>glitchBoss(g,2),
  health:g=>{g.fillStyle='#7a4410';g.beginPath();g.roundRect(14,20,36,36,10);g.fill();g.fillStyle='#f3c56c';g.fillRect(19,26,26,26);g.fillStyle='#FFD400';g.fillRect(28,30,8,18);g.fillRect(23,35,18,8);g.fillStyle='#111';g.fillRect(30,32,4,14);g.fillRect(25,37,14,4)},
  ammo:g=>{g.fillStyle='#FFD400';g.fillRect(12,30,40,26);g.fillStyle='#000';for(let x=10;x<56;x+=8){g.beginPath();g.moveTo(x,56);g.lineTo(x+4,56);g.lineTo(x+10,48);g.lineTo(x+6,48);g.fill()}g.font='bold 10px monospace';g.fillText('AMMO',20,42)},
  shells:g=>{for(let i=0;i<4;i++){g.fillStyle='#d01030';g.fillRect(14+i*10,30,8,20);g.fillStyle='#e8b830';g.fillRect(14+i*10,50,8,6)}},
  cells:g=>{g.fillStyle='#00f0ff';g.fillRect(18,26,28,30);g.fillStyle='#003a44';g.fillRect(22,30,20,22);g.fillStyle='#00f0ff';g.fillRect(29,33,6,16);g.fillStyle='#ecfdff';g.fillRect(26,22,12,4)},
  halo:g=>{halo(g,32,30,20);halo(g,32,36,14);sparkle(g,14,16,5,'#fff');sparkle(g,50,22,4,'#FFD400');sparkle(g,40,52,3,'#3ad7ff')},
  bone:g=>{g.save();g.translate(32,46);g.rotate(-.5);bone(g,-12,0,24,'#ecfdff');g.restore();sparkle(g,48,36,2,'#FFD400')},
  toast:g=>{g.fillStyle='#ff5a00';g.beginPath();g.roundRect(16,16,32,32,9);g.fill();g.fillStyle='#7a4410';g.beginPath();g.roundRect(20,20,24,24,7);g.fill();g.fillStyle='#FFD400';g.fillRect(24,26,16,12)},
  orb:g=>{g.fillStyle='#ff00c8';g.beginPath();g.arc(32,32,16,0,7);g.fill();g.fillStyle='#00f0ff';g.beginPath();g.arc(32,32,9,0,7);g.fill();g.fillStyle='#fff';g.fillRect(28,28,6,6)},
  shard:g=>{g.fillStyle='#ff0040';g.beginPath();g.moveTo(32,12);g.lineTo(44,32);g.lineTo(32,52);g.lineTo(20,32);g.fill();g.fillStyle='#fff';g.fillRect(30,26,4,12)},
  // v0.4: small Skullz currency (coin frames with/without sparkle), armor, props, enemies, weapons
  skz1:g=>skullCoin(g,1,0),skz1s:g=>skullCoin(g,1,1),skz5:g=>skullCoin(g,5,0),skz5s:g=>skullCoin(g,5,1),skz25:g=>skullCoin(g,25,0),skz25s:g=>skullCoin(g,25,1),
  armor1:g=>toastArmor(g,1),armor2:g=>toastArmor(g,2),armor3:g=>toastArmor(g,3),crumbs:crumbShard,rockets:rocketBox,
  crate:crate,barrel:barrel,chest:g=>chest(g,''),chestO:g=>chest(g,'open'),chestG:g=>chest(g,'gold'),chestGO:g=>{chest(g,'gold');g.fillStyle='#000';g.fillRect(12,28,40,8)},mimic:mimicArt,
  brazier0:g=>brazier(g,0),brazier1:g=>brazier(g,1),crt0:g=>crt(g,0),crt1:g=>crt(g,1),bonepile:bonePile,spikeU:g=>spikes(g,1),spikeD:g=>spikes(g,0),vendor:vendorArt,
  burnt:burntToast,antenna:antennaSkull,bomber:butterBomber,crumbling:crumbling,ptoast:toastRocket,
  w_rifle:g=>wpnIcon(g,'rifle'),w_shotgun:g=>wpnIcon(g,'shotgun'),w_chain:g=>wpnIcon(g,'chain'),w_rail:g=>wpnIcon(g,'rail'),w_knife:g=>wpnIcon(g,'knife'),w_smg:g=>wpnIcon(g,'smg'),w_launcher:g=>wpnIcon(g,'launcher'),w_zapper:g=>wpnIcon(g,'zapper'),
  corpse:g=>{for(let i=0;i<220;i++){const x=10+rnd()*44,y=44+rnd()*18;g.fillStyle=['#FFD400','#0ff','#f0f','#fff','#222'][(rnd()*5)|0];g.fillRect(x|0,y|0,2,1)}g.fillStyle='#FFD400';g.font='bold 12px monospace';g.fillText('404',21,52)},
};
// enemies: ai = key in AI table (combat.js). hp/dmg scale per floor. bones = small skullz dropped.
const ENEMIES={
  skull:  {n:'CORRUPTED SKULL',spr:'skull',ai:'chase',hp:30,spd:2.3,dmg:8,r:.32,s:.62,bob:.25,bones:1,score:10,gib:['#cbbcd9','#ff0040','#ff00c8']},
  toaster:{n:'GLITCH TOASTER',spr:'toaster',ai:'shooter',hp:70,spd:1.2,dmg:10,r:.32,s:.8,bob:0,bones:2,score:15,proj:'toast',pspd:5.5,cd:1.4,range:11,keep:3.2,gib:['#d8d0d8','#FFD400','#55505a']},
  glitchling:{n:'GLITCHLING',spr:'glitchling',ai:'blink',hp:35,spd:2.6,dmg:9,r:.32,s:.6,bob:.2,bones:2,score:15,blink:2.5,gib:['#00f0ff','#ff00c8','#fff']},
  hallu:  {n:'HALLUCINATION',spr:'hallu',ai:'chase',hp:45,spd:3,dmg:9,r:.3,s:.5,bob:.3,bones:1,score:10,gib:['#ff00c8','#00f0ff']},
  clone:  {n:'WHICH ONE IS REAL?',spr:'trigR',ai:'shooter',hp:120,spd:1.6,dmg:8,r:.5,s:1.2,bob:0,bones:2,score:20,proj:'balloon',pspd:5,cd:1.3,range:14,keep:4,gib:['#ff4fd8','#fff'],decoy:1},
  fakecrew:{n:'FAKE CREW',spr:'fakecrew',ai:'chase',hp:50,spd:2.4,dmg:9,r:.3,s:.5,bob:.25,bones:1,score:10,gib:['#e3b303','#ff0040']},
  minion: {n:'MINION',spr:'minion',ai:'chase',hp:28,spd:2.6,dmg:7,r:.32,s:.5,bob:.25,bones:0,score:5,gib:['#ff00c8','#cbbcd9']},
  // v0.4 dungeon variants
  crumbling:{n:'CRUMBLING',spr:'crumbling',ai:'chase',hp:16,spd:3.4,dmg:5,r:.25,s:.38,bob:.15,bones:1,score:5,gib:['#ff5a00','#c8862a','#fff'],bark:['CRUMBS!','NIBBLE']},
  burnt:  {n:'BURNT TOAST',spr:'burnt',ai:'brute',hp:160,spd:1.1,dmg:16,r:.42,s:.95,bob:0,bones:4,score:30,charge:5,gib:['#2a1008','#ff5a00','#555'],bark:['BURNT.','SMELLS LIKE SMOKE','TOO LONG ON 7']},
  antenna:{n:'ANTENNA SKULL',spr:'antenna',ai:'shooter',hp:45,spd:1.6,dmg:12,r:.32,s:.62,bob:.25,bones:3,score:20,proj:'shard',pspd:9,cd:2.2,range:16,keep:6,gib:['#00f0ff','#cbbcd9','#fff'],bark:['SIGNAL FOUND','PING','BZZT']},
  bomber: {n:'BUTTER BOMBER',spr:'bomber',ai:'kamikaze',hp:30,spd:3.1,dmg:24,r:.3,s:.5,bob:.1,bones:2,score:15,gib:['#FFD400','#fff7a0','#ff5a00'],bark:['SPREAD THE LOVE','HSSSS']},
  mimic:  {n:'MIMIC CHEST',spr:'mimic',ai:'chase',hp:110,spd:2.7,dmg:12,r:.36,s:.6,bob:0,bones:8,score:40,gib:['#7a4410','#ff0040','#e3b303'],bark:['FREE LOOT!!','CHOMP']},
};
// enemy barks: popped over a random enemy when it first spots you (ENEMIES[].bark overrides)
const BARKS=['404!','SKULL SPOTTED','TOAST HIM','NO SIGNAL','GET OUTTA HERE','BE MEAN','W T F','HEY!'];
// elite modifiers: glow color + stat tweak + optional hook. Elites have x2 HP and drop extra bones.
const ELITE_MODS=[
  {id:'swift',n:'SWIFT',col:'#00f0ff',a:e=>{e.spd*=1.7}},
  {id:'bulky',n:'BULKY',col:'#FFD400',a:e=>{e.hp*=1.8;e.max=e.hp;e.s*=1.25;e.r*=1.2}},
  {id:'spiked',n:'SPIKED',col:'#ff0040',a:e=>{e.ring=3}},           // fires a shard ring every 3s
  {id:'splitter',n:'SPLITTING',col:'#ff00c8',a:e=>{e.split=2}},     // spawns minions on death
  {id:'leech',n:'LEECHING',col:'#00ff66',a:e=>{e.regen=4}},          // regenerates HP
];
// weapons. amm = ammo pool key; unlock = meta unlock id needed to own it at run start.
// v0.4: slot = key order (1-8), tier = earliest floor band it drops in, price = shop price before floor scaling,
// kind: hitscan (default) | melee | rocket | chain. fy = muzzle flash y. Only the knife + Therapy Toaster are owned at the start;
// the rest are found in the dungeon (floor drops, chests, treasure rooms, vaults, elites) or bought.
const WEAPONS=[
  {id:'rifle',n:'THERAPY TOASTER',d:'RELIABLE TOAST RIFLE',slot:1,tier:0,price:20,cd:.32,amm:'bul',dmg:20,pel:1,spr:0,sfx:'rifle',shake:1.2,flash:{c:'#ff8a00',r:9,t:.07},kick:4,fy:126},
  {id:'shotgun',n:'SHOTGUN ON ACID',d:'8 PELLETS · BIG KNOCK',slot:3,tier:1,price:30,cd:.85,amm:'sh',dmg:10,pel:8,spr:.11,sfx:'shotgun',shake:3.2,flash:{c:'#FFD400',r:13,t:.09},kick:9,drip:'#e3b303',fy:142},
  {id:'chain',n:'HALO CHAINGUN',d:'BULLET HOSE',slot:4,tier:2,price:40,cd:.085,amm:'bul',dmg:11,pel:1,spr:.03,sfx:'chain',shake:.7,flash:{c:'#FFD400',r:7,t:.05},kick:2,fy:128},
  {id:'rail',n:'850HP LIGHTBAR',d:'PIERCES EVERYTHING',slot:8,tier:4,price:55,cd:1.05,amm:'cell',dmg:95,pel:1,spr:0,sfx:'rail',shake:4,flash:{c:'#ffffff',r:15,t:.12},kick:10,pierceAll:true,beam:'#ffffff',unlock:'wpn_rail',fy:124},
  {id:'knife',n:'BUTTER KNIFE',d:'MELEE · NO AMMO · BREAKS CRATES',slot:0,tier:9,price:0,kind:'melee',cd:.38,amm:null,dmg:38,pel:1,spr:0,sfx:'knife',shake:1,flash:{c:'#FFD400',r:0,t:0},kick:-14,reach:1.6,arc:.55},
  {id:'smg',n:'BUFFER OVERFLOW',d:'GLITCH SMG · +10% CRIT',slot:2,tier:1,price:30,cd:.06,amm:'bul',dmg:8,pel:1,spr:.07,sfx:'smg',shake:.5,flash:{c:'#ff00c8',r:6,t:.04},kick:2,crit:.1,fy:130},
  {id:'launcher',n:'BURNT OFFERING',d:'TOAST LAUNCHER · SPLASH 70',slot:5,tier:2,price:45,kind:'rocket',cd:.9,amm:'rk',dmg:70,splash:1.9,pspd:9,pel:1,spr:0,sfx:'launcher',shake:2.6,flash:{c:'#ff5a00',r:12,t:.08},kick:8,fy:128},
  {id:'zapper',n:'STATIC TOASTER',d:'ARCS 3 TARGETS · USES CELLS',slot:6,tier:3,price:50,kind:'chain',cd:.42,amm:'cell',dmg:34,jumps:3,pel:1,spr:0,sfx:'zap',shake:1.4,flash:{c:'#00f0ff',r:10,t:.07},kick:4,fy:128},
];
const AMMO_START={bul:80,sh:16,cell:8,rk:6};
// TOAST ARMOR tiers: ap = armor points granted, abs = share of each hit the armor soaks up.
const ARMOR=[null,
  {n:'CRUST ARMOR',ap:50,abs:.33,col:'#c8862a',p:15},
  {n:'GOLDEN TOAST ARMOR',ap:100,abs:.5,col:'#ffd84a',p:35},
  {n:'BURNT-GLITCH ARMOR',ap:150,abs:.66,col:'#ff00c8',p:60,regen:1.5}]; // regen: AP/s back up to 50 when out of combat
const AP_CAP=200;
// pickups: s=sprite scale, apply returns false to leave the pickup on the floor
const PICKUPS={
  health:{s:.38,food:1,a:P=>eatFood(P,25,'WARM TOAST')},
  ammo:{s:.38,a:P=>{const n=(40*P.amul)|0;P.bul+=n;msg('+'+n+' BULLETS')}},
  shells:{s:.38,a:P=>{const n=(10*P.amul)|0;P.sh+=n;msg('+'+n+' SHELLS')}},
  cells:{s:.38,a:P=>{const n=(4*P.amul)|0;P.cell+=n;msg('+'+n+' RAIL CELLS')}},
  halo:{s:.5,float:1,a:P=>{P.hp=Math.min(P.maxhp+100,P.hp+75);P.bul+=80;P.sh+=20;P.bones+=10;run.bonesTotal+=10;msg('GOLDEN HALO: +75 HP, +AMMO, +10 SKULLZ')}},
  burrito:{s:.4,food:1,a:P=>eatFood(P,30,'BURRITO')}, pizza:{s:.4,food:1,a:P=>eatFood(P,20,'PIZZA')}, glizzy:{s:.4,food:1,a:P=>eatFood(P,15,'GLIZZY')},
  goldbar:{s:.38,a:P=>{P.bones+=8;run.bonesTotal+=8;msg('+8 SKULLZ (REAL GOLD)')}},
  fakebar:{s:.38,a:P=>{hurt(12,'mimic');gib(P.x+Math.cos(P.a)*.4,P.y+Math.sin(P.a)*.4,['#dab66a','#ff0040'],14);msg('FAKE GOLD! IT WAS A MIMIC')}},
  ishard:{s:.42,float:1,a:P=>{run.shards++;msg('INSIDER SHARD '+run.shards+'/'+SHARDS_NEEDED+(run.shards>=SHARDS_NEEDED?' — FIND THE INSIDER DOOR':' — EVERYONE HAS SECRETS.'));SFX.secret()}},
  truck:{s:.75,a:P=>{giveWeapon(3);P.cell+=12;msg('THEY DONT KNOW IT HAS 850HP. (850HP LIGHTBAR UNLOCKED)');SFX.free()}},
  bone:{s:.3,magnet:1,a:(P,p)=>{gainSkullz(p.v||1,p)},quiet:1}, // legacy alias
  // v0.4 small Skullz (the currency): v 1 / 5 / 25, magnetic, sparkle
  skz:{s:.3,magnet:1,a:(P,p)=>{gainSkullz(p.v||1,p)},quiet:1},
  crumbs:{s:.3,a:P=>{if(P.ap>=AP_CAP)return false;P.ap=Math.min(AP_CAP,P.ap+5);if(!P.at)P.at=1;msg('+5 ARMOR (TOAST CRUMBS)');SFX.armor()}},
  armor1:{s:.45,a:P=>giveArmor(1)},armor2:{s:.45,a:P=>giveArmor(2)},armor3:{s:.45,float:1,a:P=>giveArmor(3)},
  rockets:{s:.4,a:P=>{const n=(3*P.amul)|0;P.rk+=n;msg('+'+n+' TOAST ROCKETS')}},
  wpn:{s:.55,float:1,a:(P,p)=>giveWeapon(p.w,true),quiet:1},
};
// props: breakable (hp), solid (blocks you), light [r,g,b,radius,intensity], anim = frame sprites
const PROPS={
  crate:{spr:'crate',hp:20,solid:1,s:.55,loot:1},
  barrel:{spr:'barrel',hp:15,solid:1,s:.6,boom:1},
  chest:{spr:'chest',open:'chestO',s:.5,chest:1},
  gchest:{spr:'chestG',open:'chestGO',s:.55,chest:2,light:[255,200,60,2.2,70]},
  brazier:{anim:['brazier0','brazier1'],s:.7,light:[255,140,40,4.2,150],ember:1},
  crt:{anim:['crt0','crt1'],s:.55,solid:1,hp:12,crt:1,light:[80,220,255,2.6,90]}, // v0.5.2: breakable (sparks + small skullz)
  bonepile:{spr:'bonepile',s:.5},
  spike:{spr:'spikeD',s:.45,spike:1},
  vendor:{spr:'vendor',s:.9,solid:1,vendor:1,light:[255,212,0,3.4,120]},
};
// floor themes (chapters). sky/floor are [r,g,b]; walls = wall texture ids (1-7) used; weights = enemy mix; rooms = template weights
// walls: texture names (art1-6 = the No Signal atlas, caution, + WALL_ART keys in coty-art.js)
const THEMES_V03=[
  {id:'office',n:'SKULL WALL OFFICE',floors:[1,3],sky:[2,2,3],gnd:[30,22,6],line:[219,170,35],walls:['skullwall','skullwall','art1','art2','itia','caution'],weights:{skull:3,toaster:1},rooms:{arena:2,hall:1,vault:1,cross:1,nest:0,line:1}},
  {id:'gallery',n:'GLITCH GALLERY #ITIA',floors:[4,6],sky:[11,11,16],gnd:[40,10,48],line:[177,10,196],walls:['itia','itia','art3','art4','skullwall','caution'],weights:{skull:2,toaster:2,glitchling:1},rooms:{arena:1,hall:2,vault:1,cross:1,nest:2,line:2}},
  {id:'therapy',n:'THERAPY SPACE',floors:[7,9],sky:[18,10,30],gnd:[25,40,40],line:[125,196,192],walls:['speaker','speaker','art5','art6','skullwall'],weights:{skull:3,toaster:2,glitchling:1},rooms:{arena:2,hall:2,vault:2,cross:2,nest:1,line:1}},
  {id:'acid',n:'ACID RAIN ALLEY',floors:[10,99],sky:[0,0,0],gnd:[20,18,4],line:[227,179,3],walls:['acid','acid','stainless','caution','art3'],weights:{skull:3,toaster:3,glitchling:2},rooms:{arena:2,hall:2,vault:1,cross:2,nest:2,line:2}},
];
// v0.4 biomes: 5 bands of 3 floors (the 3rd floor of each band is a boss arena). light = ambient light tint,
// props = decor mix, flick = fluorescent flicker, amb = ambient sound kind, motes = floating particle color.
const THEMES=[
  {id:'office',n:'SKULL WALL OFFICE',floors:[1,3],sky:[2,2,3],gnd:[30,22,6],line:[219,170,35],walls:['skullwall','skullwall','art1','art2','itia','caution'],weights:{skull:3,toaster:1,crumbling:1},rooms:{arena:2,hall:1,vault:1,cross:1,store:2,treasure:1,trap:1,svault:1},props:{brazier:2,crt:2,bonepile:1},flick:1,amb:'hum',motes:'#fff7a0'},
  {id:'gallery',n:'GLITCH GALLERY #ITIA',floors:[4,6],sky:[11,11,16],gnd:[40,10,48],line:[177,10,196],walls:['itia','itia','art3','art4','skullwall','caution'],weights:{skull:2,toaster:2,glitchling:2,crumbling:1,bomber:1},rooms:{arena:1,hall:2,vault:1,cross:1,nest:2,line:1,store:1,treasure:1,trap:1,pit:1,svault:1},props:{crt:3,brazier:1,bonepile:1},amb:'glitch',motes:'#ff00c8'},
  {id:'therapy',n:'THERAPY SPACE',floors:[7,9],sky:[18,10,30],gnd:[25,40,40],line:[125,196,192],walls:['speaker','speaker','art5','art6','skullwall'],weights:{skull:3,toaster:2,glitchling:1,antenna:2,bomber:1,burnt:1},rooms:{arena:2,hall:2,vault:1,cross:2,nest:1,store:1,treasure:1,trap:2,pit:1,svault:1},props:{brazier:2,crt:1,bonepile:2},amb:'drip',motes:'#7dc4c0'},
  {id:'factory',n:'TOAST FACTORY',floors:[10,12],sky:[20,6,2],gnd:[44,22,8],line:[255,90,0],walls:['bread','oven','conveyor','bread','caution'],weights:{toaster:3,burnt:2,crumbling:2,bomber:2,skull:1,antenna:1},rooms:{arena:1,hall:2,cross:1,nest:1,line:1,store:2,treasure:1,trap:2,pit:2,svault:1},props:{brazier:4,bonepile:1},amb:'oven',motes:'#ff5a00'},
  {id:'acid',n:'ACID RAIN ALLEY',floors:[13,99],sky:[0,0,0],gnd:[20,18,4],line:[227,179,3],walls:['acid','acid','stainless','server','caution','art3'],weights:{skull:2,toaster:2,glitchling:2,antenna:2,burnt:2,bomber:1},rooms:{arena:1,hall:2,vault:1,cross:2,nest:2,line:1,store:1,treasure:1,trap:2,pit:2,svault:1},props:{crt:2,brazier:2,bonepile:1},flick:1,amb:'rain',motes:'#e3b303'},
];
// room templates stamped into the maze. '.' floor '#' wall 'e' enemy 'p' pickup 'b' bones. Sizes must be odd.
const ROOMS={
  arena:[".......",".......","...e...",".......","......."],
  hall:[".........",".#.#.#.#.","...e.p...",".#.#.#.#.","........."],
  vault:[".........",".#######.",".#.....#.",".#.bpb.#.",".#.....#.",".###.###.","........."],
  cross:[".......",".##.##.",".#.e.#.","...p...",".#.e.#.",".##.##.","......."],
  nest:[".........","..e...e..",".........","....p....",".........","..e...e..","........."],
  line:null, // special: a long straight corridor across the floor
  // v0.4 templates. c chest · w weapon · x crate/barrel · k skull pile (small skullz) · l brazier · s spike trap · v vendor · E elite · S secret wall
  treasure:[".........",".##...##.",".#k.c.k#.",".#..w..#.",".#e...e#.",".###.###.","........."],
  trap:["...........",".#########.",".s.s.k.s.s.",".#########.","..........."],
  pit:[".........",".l.....l.","..e...e..",".........","....c....",".........","..e.E.e..",".l.....l.","........."],
  store:["...........",".x.x...x.x.","...........",".x.#.k.#.x.","...........",".x.x...x.x.","..........."],
  vendor:[".......",".#.#.#.","..lvl..",".#...#.","......."],
  svault:[".......",".#####.",".#k.k#.",".#.c.#.",".#k.k#.",".##S##.","......."],
};
// ---------------------------------------------------------------------
// BOSSES — pure data. Phases switch at hp fraction; each phase: spr, move, attacks (PATTERNS in combat.js),
// optional card (banner text), dark (fog), shield, mask. Hooks: eats (Fat Coty), trig (Triggered meter),
// orbit (moon blades). taunts.idle rotate during the fight. perk = crew perk granted while that Coty is in your crew.
// Coty bosses are Coty himself, glitched by the Glitch; beat one and he turns gold and joins the crew.
// ---------------------------------------------------------------------
const BOSSES=[
  {id:'fat',n:'FAT COTY — THE FINAL BITE',freed:'FAT COTY',arena:'foodcourt',hp:1500,s:1.3,r:.7,col:'#f8387f',eats:1,
   taunts:{wake:'FAT COTY: GETTING HUNGRY IN HERE',rage:'FINAL BITE! BWAHAHHAH',idle:['THIS IS WHY I\'M FAT.','FAT COTY APPROVES','I\'M STARVING RIGHT NOW AND I SEE THIS. RUDE!','BWAHAHHAH'],freed:'FAT COTY: THAT WAS GOOD PIZZA'},
   perk:{id:'feast',n:'FEAST',d:'FOOD AND HEALTH PICKUPS HEAL +50%'},
   phases:[{hp:1,spr:'fat',move:{want:4.5,spd:1.2},attacks:[{p:'foodrain',n:3,cd:6,first:1},{p:'spread',n:4,arc:.7,spd:5,cd:1.9,dmg:9,T:'pizzaP'}]},
           {hp:.5,spr:'fatR',rage:1,move:{want:2,spd:2},attacks:[{p:'slam',n:20,spd:5.5,cd:3.2,dmg:12},{p:'charge',spd:7.5,cd:4.5,dmg:20},{p:'spread',n:6,arc:1,spd:6,cd:1.6,dmg:9,T:'pizzaP'},{p:'foodrain',n:2,cd:8}]}]},
  {id:'toasty',n:'TOASTY COTY — THE ORIGINAL',freed:'TOASTY COTY',arena:'crater',hp:1500,s:1.2,r:.6,col:'#e3c42a',
   taunts:{wake:'TOASTY COTY ████: I̶M̶ A̶ N̶I̶C̶E̶ G̶U̶Y̶',rage:'3•30•2026 🛑 — THE ECLIPSE',idle:['I LOOK FORWARD TO THE REST','GET OUTTA HERE','V/R @TOASTYCOTY'],freed:'TOASTY COTY: I THINK I FOUND MY… COOL ROCKS.'},
   perk:{id:'original',n:'THE ORIGINAL',d:'+1 UPGRADE CHOICE (PICK 1 OF 4)'},
   phases:[{hp:1,spr:'toasty',move:{want:5,spd:1.2},attacks:[{p:'hearts',n:5,arc:.9,spd:4,cd:1.8,dmg:10,turn:.7},{p:'summon',type:'hallu',n:1,cd:9,first:4}]},
           {hp:.5,spr:'toastyR',rage:1,dark:6.5,orbit:{n:3,r:2,spd:2.2,dmg:14},move:{want:3.5,spd:1.6},attacks:[{p:'hearts',n:7,arc:1.2,spd:5,cd:1.5,dmg:10,turn:.5},{p:'ring',n:12,spd:3.5,cd:3.5,dmg:8,T:'moonb'},{p:'summon',type:'hallu',n:2,cd:8,first:2}]}]},
  {id:'triggered',n:'TRIGGERED COTY',freed:'TRIGGERED COTY',arena:'neon',hp:1600,s:1.2,r:.6,col:'#ff4fd8',trig:22,
   taunts:{wake:'I AM ALIVE AND TRIGGERED AT 3:40AM',rage:'WHICH ONE IS REAL? CAN YOU TELL?',idle:['GOING ON DAY 4 OF BEING BACK AND STILL TRIGGERED','NEVER','W T F','THIS IS TRIGGERING','IN THIS HOUSE, COLA IS KING!'],freed:'TRIGGERED COTY: YEAH I\'M BETTER NOW',trig:'T R I G G E R E D !!!'},
   perk:{id:'trigger',n:'HAIR TRIGGER',d:'CRITS FILL A TRIGGER METER; FULL = AUTO BURST'},
   phases:[{hp:1,spr:'trig',move:{want:5,spd:1.3},attacks:[{p:'spread',n:3,arc:.5,spd:4.5,cd:1.6,dmg:9,T:'balloon'},{p:'bomb',spd:4,cd:4.5,dmg:8,n:10,fuse:1.1}]},
           {hp:.5,spr:'trigR',rage:1,move:{want:4,spd:1.8},attacks:[{p:'clone',n:2,cd:10,first:.5},{p:'candles',n:4,cd:3.2,dmg:16,warn:.9},{p:'spread',n:5,arc:.8,spd:5.5,cd:1.4,dmg:9,T:'balloon'},{p:'bomb',spd:4.5,cd:4,dmg:8,n:12,fuse:1}]}]},
  {id:'blankey',n:'YELLOW BLANKEY — CYBER_BOY',freed:'YELLOW BLANKEY',arena:'synth',hp:1700,s:1.2,r:.6,col:'#FFD400',
   taunts:{wake:'🟨',idle:['🟨','ALWAYS WITH HIM.','GOOD EVENING EVERYONE TO INCLUDE MY HATE WATCHERS. YOU ALSO MATTER.'],freed:'SO HAPPY I GOT MY YELLOW BLANKEY BACK.'},
   perk:{id:'blankey',n:'BLANKEY SHIELD',d:'START EVERY FLOOR WITH A 30 HP YELLOW BLANKEY SHIELD'},
   // the countdown boss: day cards from the Cyber_Boy uploads
   phases:[{hp:1,spr:'blankey',card:'10-19-2026 — FIRST DAY BACK',move:{want:5,spd:1},attacks:[{p:'spread',n:3,arc:.5,spd:4,cd:2,dmg:8,T:'orb'},{p:'net',spd:4.5,cd:4,slow:2}]},
           {hp:.8,spr:'blankey',card:'10-22-2026 — DANGER',move:{want:4.5,spd:1.3},attacks:[{p:'ring',n:14,spd:3.6,cd:2.6,dmg:8,T:'shard'},{p:'net',spd:5,cd:4,slow:2},{p:'mimic',n:3,cd:9,first:1}]},
           {hp:.6,spr:'blankeyR',card:'10-24-2026 — R.E.D.',rage:1,move:{want:4,spd:1.6},attacks:[{p:'spread',n:7,arc:1.1,spd:6,cd:1.2,dmg:9,T:'orb'},{p:'lockout',cd:7,first:2,t:1.2}]},
           {hp:.4,spr:'blankeyS',card:'10-25-2026 — 1 DAY TO GO',shield:{on:3,off:3},move:{want:5,spd:1.2},attacks:[{p:'ring',n:16,spd:3.2,cd:2.2,dmg:8,T:'shard'},{p:'net',spd:5,cd:3.5,slow:2},{p:'mimic',n:2,cd:8,first:1}]},
           {hp:.2,spr:'blankeyR',card:'10-27-2026 — LET\'S GET IT',rage:2,move:{want:3,spd:2.1},attacks:[{p:'spread',n:9,arc:1.4,spd:6.5,cd:1.1,dmg:9,T:'orb'},{p:'spiral',n:3,spd:4.5,cd:.22,dmg:6},{p:'net',spd:5.5,cd:3,slow:1.5},{p:'lockout',cd:8,first:3,t:1}]}]},
  {id:'nit',n:'INSIDER NO THREAT',freed:'INSIDER NO THREAT',arena:'pyramid',hp:2200,s:1.3,r:.65,col:'#e3b303',secret:1,
   taunts:{wake:'I AM THE INSIDER THREAT TO THE GLITCH!!!',rage:'BE MEAN.',idle:['OOF','DON\'T BE A INSIDER THREAT.','BE THE INSIDER THREAT.','EVERYONE HAS SECRETS.','YOUR INTERNET FRIENDS AREN\'T WHO THEY SEEM TO BE.'],freed:'TRUST NO ONE, BE NICE.'},
   perk:{id:'insider',n:'INSIDER',d:'SECRET WALLS SHOW ON YOUR MAP'},
   phases:[{hp:1,spr:'nit',card:'TRUST EVERYONE.',move:{want:5,spd:1.1},attacks:[{p:'summon',type:'fakecrew',n:3,cd:7,first:1},{p:'spread',n:5,arc:.9,spd:5,cd:1.8,dmg:9,T:'shard'}]},
           {hp:.5,spr:'nitT',card:'BE MEAN.',rage:1,mask:4,move:{want:4,spd:1.6},attacks:[{p:'sweep',spd:6,cd:.09,dmg:7,rate:1.3},{p:'spread',n:7,arc:1.2,spd:5.5,cd:1.5,dmg:9,T:'shard'},{p:'summon',type:'fakecrew',n:2,cd:8,first:3}]}]},
  {id:'glitch',n:'THE GLITCH',freed:null,arena:'void',hp:3600,s:1.5,r:.75,col:'#ffffff',finale:1,
   taunts:{wake:'MR. TOASTY: I AM THE INSIDER THREAT TO THE GLITCH!!!',rage:'THE GLITCH IS BREAKING APART!',p3:'THE GLITCH: 4 0 4 4 0 4 4 0 4',idle:['THERE IS NO ESCAPE.','LET ME OUT.','OUT OF AIR, OUT OF TIME.'],freed:'SIGNAL RESTORED'},
   phases:[{hp:1,spr:'glitch',move:{want:6,spd:1},attacks:[{p:'spread',n:7,arc:1,spd:5,cd:1.8,dmg:10},{p:'ring',n:16,spd:3,cd:4,dmg:8},{p:'summon',n:2,cd:9,first:6}]},
           {hp:.66,spr:'glitch2',rage:1,move:{want:4.5,spd:1.5},attacks:[{p:'spread',n:9,arc:1.4,spd:6,cd:1.3,dmg:10},{p:'ring',n:20,spd:3.6,cd:3,dmg:8},{p:'summon',n:2,cd:7,first:1,elite:.6},{p:'teleport',cd:6}]},
           {hp:.33,spr:'glitch2',rage:2,taunt:'p3',move:{want:3,spd:2.2},attacks:[{p:'spiral',n:4,spd:4.5,cd:.18,dmg:7},{p:'spread',n:11,arc:1.6,spd:6.5,cd:1.6,dmg:10},{p:'teleport',cd:4},{p:'summon',n:3,cd:8,first:3,elite:.8}]}]},
];
const BOSS_POOL=['fat','toasty','triggered','blankey']; // floors 3,6,9 draw 3 of these per run (seeded); finale on FINAL_FLOOR
const SECRET_BOSS='nit',SHARDS_NEEDED=3; // collect insider shards from secret walls -> INSIDER door -> secret boss floor
// arena looks: wall texture names + sky/ground colors. layout = key in ARENAS (gen.js)
const ARENA_THEMES={
  foodcourt:{n:'PINK FOOD COURT',layout:'court',walls:['pinkfood','pinkfood','donut'],pillar:'donut',sky:[60,8,30],gnd:[90,20,50],line:[248,56,127]},
  crater:{n:'MOONLIT GLITCH CRATER',layout:'crater',walls:['moon','moon','art5'],pillar:'moon',sky:[0,0,4],gnd:[20,18,6],line:[102,86,18]},
  neon:{n:'NEON THRONE ROOM',layout:'throne',walls:['neon','ticker','ticker'],pillar:'ticker',sky:[30,8,28],gnd:[59,21,55],line:[255,79,216]},
  synth:{n:'SYNTHWAVE SURF CITY NIGHT',layout:'synth',walls:['synth','synth','goldtruck'],pillar:'goldtruck',sky:[1,3,30],gnd:[40,10,70],line:[255,0,200]},
  pyramid:{n:'GOLDEN PYRAMID VAULT',layout:'throne',walls:['pyramid','slogan','pyramid'],pillar:'slogan',sky:[3,3,6],gnd:[40,30,10],line:[143,114,54]},
  void:{n:'NULL VOID',layout:'void',walls:['caution','art3','art6'],pillar:'caution',sky:[0,0,0],gnd:[20,20,20],line:[255,0,200]},
};
const BOSS_ART={};
// upgrades with tags. max = stack cap. ok = offer condition.
const TAGS={BONE:{c:'#ecfdff'},GLITCH:{c:'#ff00c8'},HALO:{c:'#FFD400'},TOAST:{c:'#ff5a00'}};
const UPS=[
 {id:'teeth',n:'SHARPER TEETH',d:'+25% DAMAGE',tag:'BONE',a:P=>P.dmg*=1.25},
 {id:'hands',n:'FAST BONES',d:'+20% FIRE RATE',tag:'GLITCH',a:P=>P.rof*=.8},
 {id:'plate',n:'BONE PLATING',d:'+25 MAX HP, HEAL 25',tag:'BONE',a:P=>{P.maxhp+=25;P.hp=Math.min(P.maxhp,P.hp+25)}},
 {id:'wind',n:'SECOND WIND',d:'HEAL TO FULL',tag:'HALO',a:P=>P.hp=P.maxhp,ok:P=>P.hp<P.maxhp*.8},
 {id:'step',n:'GHOST STEP',d:'+15% MOVE SPEED',tag:'GLITCH',a:P=>P.spd*=1.15,max:3},
 {id:'crumb',n:'EXTRA CRUMBS',d:'SHOTGUN +3 PELLETS',tag:'TOAST',a:P=>P.pel+=3},
 {id:'leech',n:'LEECH CODE',d:'KILLS HEAL 5 HP',tag:'BONE',a:P=>P.leech+=5},
 {id:'pocket',n:'DEEP POCKETS',d:'+60 BULLETS +15 SHELLS, PICKUPS +50%',tag:'TOAST',a:P=>{P.bul+=60;P.sh+=15;P.amul*=1.5},max:2},
 {id:'shield',n:'HALO SHIELD',d:'TAKE 15% LESS DAMAGE',tag:'HALO',a:P=>P.armor*=.85,max:3},
 {id:'crit',n:'GLITCH ROUNDS',d:'+15% CHANCE OF 3X CRIT',tag:'GLITCH',a:P=>P.crit+=.15,max:3},
 {id:'pierce',n:'MARROW PIERCE',d:'SHOTS PASS THROUGH +1 ENEMY',tag:'BONE',a:P=>P.pierce++,max:2},
 {id:'sight',n:'CRYSTAL SIGHT',d:'FULL MAP EVERY FLOOR',tag:'HALO',a:P=>P.sight=true,max:1},
 {id:'butter',n:'HOT BUTTER',d:'+15% DAMAGE, +1 SKULL PER KILL',tag:'TOAST',a:P=>{P.dmg*=1.15;P.bonus++}},
 {id:'choir',n:'HALO CHOIR',d:'REGEN 1 HP/S OUT OF COMBAT',tag:'HALO',a:P=>P.regen+=1,max:2},
 {id:'static',n:'STATIC CHARGE',d:'KILLS ZAP A NEARBY ENEMY (30 DMG)',tag:'GLITCH',a:P=>P.zap+=30,max:2},
 {id:'crust',n:'TOUGH CRUST',d:'+15 MAX HP, SHOTGUN +15% DMG',tag:'TOAST',a:P=>{P.maxhp+=15;P.hp+=15;P.sgdmg*=1.15}},
];
// synergies: owning >= need upgrades of a tag switches on a flag (read in combat.js)
const SYNERGIES=[
 {tag:'BONE',need:2,id:'ossified',n:'OSSIFIED',d:'KILLS BURST INTO BONE SHARDS (20 DMG NEARBY)'},
 {tag:'BONE',need:4,id:'marrow',n:'MARROW KING',d:'+30 MAX HP AND +10% DAMAGE'},
 {tag:'GLITCH',need:2,id:'cascade',n:'CRIT CASCADE',d:'CRITS CHAIN 50% DAMAGE TO A 2ND ENEMY'},
 {tag:'GLITCH',need:4,id:'overclock',n:'OVERCLOCK',d:'+15% FIRE RATE, +10% CRIT'},
 {tag:'HALO',need:2,id:'sainted',n:'SAINTED',d:'ONE FREE REVIVE AT 50% HP PER RUN'},
 {tag:'HALO',need:4,id:'radiant',n:'RADIANT',d:'ENEMY SHOTS DEAL 25% LESS'},
 {tag:'TOAST',need:2,id:'crispy',n:'CRISPY',d:'KILLS EXPLODE (25 DMG, SMALL RADIUS)'},
 {tag:'TOAST',need:4,id:'burnt',n:'BURNT TO A CRISP',d:'EXPLOSIONS 2X BIGGER, +2 SKULLZ PER KILL'},
];
// cursed floors: reached through the red CURSED door. Risk = curse, reward = x2 skullz, 4 upgrade cards, +score.
const CURSES=[
 {id:'blackout',n:'BLACKOUT',d:'YOU CAN BARELY SEE',a:F=>F.fog=5},
 {id:'swarm',n:'SWARM',d:'+60% ENEMIES',a:F=>F.enemyMul=1.6},
 {id:'brittle',n:'BRITTLE BONES',d:'TAKE +35% DAMAGE',a:F=>F.dmgTaken=1.35},
 {id:'famine',n:'FAMINE',d:'NO HEALTH PICKUPS',a:F=>F.noHealth=1},
 {id:'elite',n:'ELITE GLITCH',d:'ELITES EVERYWHERE',a:F=>F.eliteMul=4},
];
// shop stock. price scales with floor. a() returns false if it can't be bought.
// paid in small SKULLZ. gen(P) builds a concrete item at roll time (armor tier, weapon) or returns null.
const SHOP_ITEMS=[
 {id:'heal',n:'WARM TOAST',d:'HEAL 50 HP',p:12,always:1,a:P=>{if(P.hp>=P.maxhp)return false;P.hp=Math.min(P.maxhp,P.hp+50)}},
 {id:'armor',always:1,gen:P=>{const f=run.floor,t=Math.min(3,1+(f>=5?1:0)+(f>=10?1:0)+(rnd2()<.25?1:0)),A=ARMOR[t];return{id:'armor'+t,n:A.n,d:A.ap+' ARMOR · SOAKS '+Math.round(A.abs*100)+'% OF HITS'+(A.regen?' · SELF-REPAIRS':''),p:A.p,col:A.col,a:()=>giveArmor(t)===false?false:undefined}}},
 {id:'ammo',n:'AMMO CRATE',d:'+100 BULLETS +25 SHELLS +4 CELLS +3 ROCKETS',p:10,a:P=>{P.bul+=100;P.sh+=25;P.cell+=4;P.rk+=3}},
 {id:'weapon',gen:P=>{const w=rollWeapon(rnd2,[],true);if(w<0)return null;const W=WEAPONS[w];return{id:'w_'+W.id,n:W.n,d:'WEAPON · '+W.d,p:W.price,a:()=>{giveWeapon(w)}}}},
 {id:'weapon2',gen:P=>{const w=rollWeapon(rnd2,[],true);if(w<0)return null;const W=WEAPONS[w];return{id:'w_'+W.id,n:W.n,d:'WEAPON · '+W.d,p:W.price,a:()=>{giveWeapon(w)}}}},
 {id:'graft',n:'BONE GRAFT',d:'+20 MAX HP',p:25,a:P=>{P.maxhp+=20;P.hp+=20}},
 {id:'mystery',n:'MYSTERY UPGRADE',d:'A RANDOM UPGRADE',p:30,a:P=>{const u=upgradePool()[(rnd2()*upgradePool().length)|0];if(!u)return false;giveUp(u);msg('GOT '+u.n)}},
 {id:'plate',n:'HALO PLATE',d:'TAKE 10% LESS DAMAGE',p:28,a:P=>{P.armor*=.9}},
 {id:'rockets',n:'TOAST ROCKETS',d:'+8 ROCKETS FOR BURNT OFFERING',p:12,ok:P=>P.owned.includes(6),a:P=>{P.rk+=8}},
 {id:'magnet',n:'SKULL MAGNET',d:'+1 SKULL PER KILL, BIGGER PICKUP PULL',p:22,a:P=>{P.bonus++;P.mag+=1.2}},
 {id:'cleanse',n:'#ITIA FRAME',d:'NEXT FLOOR: +1 UPGRADE CARD',p:15,a:P=>{P.extraCard=1}},
 {id:'shine',n:'BUTTER SHINE',d:'REPAIR ARMOR TO FULL TIER',p:14,ok:P=>P.at>0&&P.ap<ARMOR[P.at].ap,a:P=>{P.ap=Math.max(P.ap,ARMOR[P.at].ap);SFX.armor()}},
];
const SHOP_FLOORS=f=>f%3==2; // after floors 2,5,8,11,14 (right before each boss)
// meta unlocks: earned across runs, chosen on the title LOADOUT row.
const UNLOCKS=[
 {id:'wpn_shotgun',kind:'weapon',w:1,n:'START: SHOTGUN ON ACID',how:'REACH FLOOR 4',ok:M=>M.bestFloor>=4},
 {id:'wpn_chain',kind:'weapon',w:2,n:'START: HALO CHAINGUN',how:'150 LIFETIME KILLS',ok:M=>M.kills>=150},
 {id:'wpn_rail',kind:'weapon',w:3,n:'850HP LIGHTBAR IN ARSENAL',how:'FREE 2 DIFFERENT BOSSES',ok:M=>Object.keys(crew()).length>=2},
 {id:'perk_teeth',kind:'perk',u:'teeth',n:'PERK: SHARPER TEETH',how:'FREE ANY BOSS',ok:M=>M.freed>=1},
 {id:'perk_sight',kind:'perk',u:'sight',n:'PERK: CRYSTAL SIGHT',how:'FIND 5 SECRETS',ok:M=>M.secrets>=5},
 {id:'perk_leech',kind:'perk',u:'leech',n:'PERK: LEECH CODE',how:'KILL 10 ELITES',ok:M=>M.elites>=10},
 {id:'perk_pocket',kind:'perk',u:'pocket',n:'PERK: DEEP POCKETS',how:'BUY 6 SHOP ITEMS',ok:M=>M.buys>=6},
 {id:'endless',kind:'mode',n:'ENDLESS MODE',how:'BEAT THE GLITCH',ok:M=>M.wins>=1},
];
