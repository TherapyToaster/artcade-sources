// ---- v0.5 data: pits, traps, Coty's skull-collection mini-bosses, Hover Crumbs, Void Crumb skin ----
const PIT=3; // reserved (pits live in r.pits, not r.grid, so they stay walkable-into)
const TRAP_KS=['spike','turret','slick','zap','plate','wheel'];
Object.assign(ITEMS,{
 hover:{name:'HOVER CRUMBS',d:'Walk on pits and ignore traps',fx:P=>P.hover=(P.hover||0)+1,relic:40}
});
// Mini-bosses are Coty's real skull collection (parody names, no outside-IP references).
// One is picked per floor from that floor's pool. THE CHROME SCREAMER is guaranteed once per run on floor 3 or 4.
const MINIS={
 cyborg:{name:'RED-EYE CHROME',sub:'HALF AND HALF',hp:100,col:'#ff4a1a',intro:'LOOK INTO THE LIGHT.',die:'SIGNAL LOST.',r:14,pats:['laser','swap']},
 stogie:{name:'RED STOGIE',sub:'LIGHTS UP',hp:108,col:'#ff2045',intro:'GOT A LIGHT?',die:'PUT OUT.',r:14,pats:['rings','stomp']},
 hive:{name:'HEXCOMB',sub:'BUSY BODY',hp:96,col:'#c080c0',intro:'BUZZ OFF.',die:'HIVE COLLAPSED.',r:14,pats:['bees','grid']},
 facet:{name:'BLACK CUT',sub:'SHARP EDGES',hp:114,col:'#7a2cff',intro:'MIND THE FACETS.',die:'CRACKED.',r:13,pats:['burst','volley']},
 pyrite:{name:'PYRITE KING',sub:'ALL THAT GLITTERS',hp:140,col:'#ffd400',intro:'FOOLS RUSH IN.',die:'TARNISHED.',r:16,pats:['coins','spikes'],armor:1},
 flame:{name:'SILVER BLAZE',sub:'HEADS ON FIRE',hp:120,col:'#ff8a00',intro:'STAY CRISPY.',die:'BURNT OUT.',r:14,pats:['trail','wave']},
 poly:{name:'THE LOW-POLY FIVE',sub:'FIVE SIDES, ONE FIGHT',hp:64,col:'#9be7ff',intro:'PICK A FACE.',die:'MESH DELETED.',r:11,pats:['orbit','prism'],group:1},
 winged:{name:'GILDED WINGS',sub:'NEVER GROUNDED',hp:132,col:'#ffd400',intro:"DON'T LOOK UP.",die:'CLIPPED.',r:15,pats:['feathers','dive'],fly:1},
 totem:{name:'NO-EVIL TOTEM',sub:'SEE, HEAR, SPEAK',hp:54,col:'#e0b0e0',intro:'WE SAW NOTHING.',die:'WISE ENOUGH.',r:16,pats:['curse','shots'],heads:3},
 mirror:{name:'BLACK MIRROR',sub:"DON'T LOOK DIRECTLY",hp:128,col:'#c080ff',intro:'SHINE ON.',die:'DULLED.',r:14,pats:['reflect','volley'],shiny:1},
 scream:{name:'THE CHROME SCREAMER',sub:'OPEN WIDE',hp:156,col:'#ff2bd6',intro:'AHHHHHHHHHH.',die:'VOICE CRACKED.',r:16,pats:['scream','spit','chomp'],star:1},
 quartz:{name:'THE QUARTZ KING',sub:'CROWN OF POINTS',hp:134,col:'#ffb0e0',intro:'ALL HAIL THE POINTS.',die:'CROWNLESS.',r:15,pats:['shards','pillars']}
};
const MINI_IDS=Object.keys(MINIS);
// 2-3 per floor. 'scream' is forced onto floor 3 or 4 once per run (see pickMiniRoom).
const MINI_POOL={1:['cyborg','stogie','hive'],2:['facet','pyrite','quartz'],3:['totem','poly','quartz'],4:['winged','mirror','flame']};

// Hand-made pit layouts (13x7). 'o' = pit, '.' = floor. Door lanes stay clear (applyLayout enforces it).
const PIT_LAYOUTS={
 1:[
  ['.............','..oo.....oo..','..oo.....oo..','.............','..oo.....oo..','..oo.....oo..','.............'],
  ['.............','.............','...oo...oo...','.............','...oo...oo...','.............','.............'],
  ['.............','oo.........oo','oo.........oo','.............','oo.........oo','oo.........oo','.............']
 ],
 2:[
  ['.............','oooo.....oooo','.............','..oo.....oo..','.............','oooo.....oooo','.............'],
  ['.............','..oooooooo...','.............','.............','.............','...oooooooo..','.............'],
  ['.............','oo.........oo','.oo.......oo.','.............','..oo.....oo..','...oo...oo...','.............']
 ],
 3:[
  ['.............','oooo.....oooo','.o.........o.','.............','o...........o','oooo.....oooo','.............'],
  ['.............','ooo.......ooo','o...........o','.............','o...........o','ooo.......ooo','.............'],
  ['.............','..oooo.oooo..','.............','.....o.o.....','.............','..oooo.oooo..','.............']
 ],
 4:[
  ['.............','ooooooooooooo','.o.........o.','.............','o...........o','ooooooooooooo','.............'],
  ['.............','ooo.......ooo','ooo.......ooo','.............','ooo.......ooo','ooo.......ooo','.............'],
  ['.............','oooo.o.o.oooo','.............','...o.....o...','.............','oooo.o.o.oooo','.............']
 ]
};
const POLY_ROLES=['lead','black','peach','silver','dark'];
const POLY_HP={lead:70,black:28,peach:28,silver:28,dark:28};
const POLY_COL={lead:'#c0f0ff',black:'#3a2a58',peach:'#e0b090',silver:'#c0c8d8',dark:'#2a2040'};
Object.assign(ENEMIES,{
 bee:{name:'HEX BEE',hp:6,spd:1.15,r:4,spr:'bee',ai:'chase',fly:1,w:0,fl:[]},
 shardling:{name:'SHARD CUB',hp:8,spd:.75,r:4,spr:'shardling',ai:'chase',w:0,fl:[]},
 mini:{name:'MINI-BOSS',hp:1,spd:0,r:12,spr:'mini',ai:'chase',w:0,fl:[]}
});
SKINS.void={name:'VOID CRUMB',cost:0,d:'UNLOCKED BY DEFEATING EVERY MINI-BOSS. COSMETIC ONLY.',unlock:'minis'};
QUIPS.push('WATCH YOUR STEP.','IF IT GLOWS, DO NOT STAND ON IT.','ROLL THE GAPS. TRUST THE CRUMBS.','IF YOU HEAR THE SCREAM, YOU ARE ALREADY LATE.');
