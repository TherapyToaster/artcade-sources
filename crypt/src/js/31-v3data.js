// ---- v0.3 data: 4 floors, new items/relics/boss unlocks, perks ("glitches"), weapons, props, skins, challenges, lore ----
const MAX_FLOOR=4;
// new stacking items (all have real effects; see 50-game hooks in 57-v3game.js)
Object.assign(ITEMS,{
 jam:{name:'STRAWBERRY JAM',d:'Shots slow enemies (stacks longer)',fx:P=>P.jam+=1},
 crumbs:{name:'HOT CRUMBS',d:'Dodge rolls leave burning crumbs',fx:P=>P.crumbs+=1},
 coffee:{name:'COLD BREW',d:'SPEED UP + TEARS UP',fx:P=>{P.spd+=.14;P.rate=Math.max(4,P.rate*.87)}},
 magnet:{name:'FRIDGE MAGNET',d:'Coins fly to you, +10% coins',fx:P=>{P.magnet+=1;P.luck+=.1}},
 crt:{name:'CRT HELMET',d:'+1 BLANK every floor, bigger blanks',fx:P=>{P.blanksMax+=1;P.blanks+=1;P.blankR+=20}},
 cheese:{name:'GRILLED CHEESE',d:'+1 heart container, +0.5 damage',fx:P=>{P.maxhp+=2;P.hp=Math.min(P.maxhp,P.hp+2);P.dmg+=.5}},
 spork:{name:'THE SPORK',d:'+1.5 DAMAGE, slightly slower fire',fx:P=>{P.dmg+=1.5;P.rate*=1.08}},
 slipper:{name:'FUZZY SLIPPERS',d:'Faster dodge roll, longer i-frames',fx:P=>{P.rollCdMul*=.7;P.rollIF+=6}},
 sourdough:{name:'SOURDOUGH STARTER',d:'Each room cleared: +0.1 dmg this run',fx:P=>P.sour+=.1},
 hotsauce:{name:'HOT SAUCE',d:'Shots set enemies on fire',fx:P=>P.burn+=1},
 rack:{name:'TOAST RACK',d:'+1 shot per volley, +1 BLANK',fx:P=>{P.shots+=1;P.blanks+=1;P.blanksMax+=1}},
 // relics (bought from the Stone Place Wizard, then join the pool)
 firewall:{name:'PERSONAL FIREWALL',d:'Orbiting shield eats bullets (stacks)',fx:P=>P.orbs+=1,relic:45},
 wifi:{name:'STOLEN WIFI',d:'Hits arc to a nearby enemy',fx:P=>P.chain+=1,relic:40},
 kernel:{name:'KERNEL PANIC',d:'Kills can explode',fx:P=>P.kernel+=.25,relic:35},
 timer:{name:'POP-UP TIMER',d:'Every few seconds: ring of toast',fx:P=>P.timer+=1,relic:30},
 pixel:{name:'DEAD PIXEL',d:'+12% crit chance (2.5x)',fx:P=>P.crit+=.12,relic:30},
 // boss unlocks (beat the boss once -> joins the pool)
 steam:{name:'STEAM VENT',d:'Dodge roll fires a ring of steam',fx:P=>P.steam+=1,boss:1,by:'trig'},
 cape:{name:'BLANKEY CAPE',d:'+1 room shield, shield regrows',fx:P=>{P.shieldMax+=1;P.shield=P.shieldMax;P.capeRegen+=1},boss:1,by:'blank'},
 goldtoast:{name:'GOLDEN TOAST',d:'10% of shots are golden (3x)',fx:P=>P.goldChance+=.1,boss:1,by:'toasty'},
 nda:{name:'SIGNED NDA',d:'Map + secrets revealed, +1 BLANK',fx:P=>{P.insider=1;P.blanks+=1;P.blanksMax+=1},boss:1,by:'insider'},
});
ITEMS.soda.by='fat0';
BASE_POOL.push('jam','crumbs','coffee','magnet','crt','cheese','spork','slipper','sourdough','hotsauce','rack');
RELIC_SHOP.push('timer','pixel','kernel','wifi','firewall');
SYNERGIES.push(
 {id:'pbj',name:'PB&J',need:['jam','pat'],d:'Slowed enemies take +30% damage'},
 {id:'mesh',name:'MESH NETWORK',need:['wifi','lightbar'],d:'Arcs jump to 2 more enemies'},
 {id:'meltdown',name:'MELTDOWN',need:['kernel','hotsauce'],d:'Explosions always ignite'},
 {id:'cozy',name:'COZY MODE',need:['cape','blankey'],d:'Shield regrows twice as fast'},
 {id:'caffeine',name:'OVERCAFFEINATED',need:['coffee','timer'],d:'Pop-up timer fires twice as often'},
 {id:'crumbstorm',name:'CRUMB STORM',need:['crumbs','steam'],d:'Roll trails explode on contact'});
// enemies: fl = floors they appear on. New per-floor enemies (each has its own sprite)
for(const[k,f]of Object.entries({glitchling:[1,2,4],slop:[1,2],watcher:[1,2,4],ragetoaster:[1,3],unfollow:[1,2,3],lurker:[1,2,3,4]}))ENEMIES[k].fl=f;
Object.assign(ENEMIES,{
 replyguy:{name:'REPLY GUY',hp:12,spd:.95,r:5,spr:'replyguy',ai:'smart',w:2,fl:[2,3,4],lines:'reply'},
 popup:{name:'POP-UP AD',hp:14,spd:.2,r:6,spr:'popup',ai:'popup',w:2,fl:[2,4]},
 lint:{name:'LINT BUNNY',hp:6,spd:1.35,r:4,spr:'lint',ai:'hop',w:3,fl:[3]},
 sock:{name:'SOCK PUPPET',hp:16,spd:.75,r:5,spr:'sock',ai:'smart',w:2,fl:[3,4],lines:'sock'},
 drone:{name:'TOAST DRONE',hp:12,spd:.9,r:5,spr:'drone',ai:'drone',fly:1,w:2,fl:[4]},
 fork:{name:'FORK KNIGHT',hp:20,spd:.7,r:6,spr:'fork',ai:'charge',w:2,fl:[4],fast:1},
});
const CALLOUTS={reply:{spot:['RATIO!','ACTUALLY...','SOURCE?','WELL ACKSHUALLY'],flank:['FLANK HIM!','GOING WIDE!','QUOTE TWEETING!'],cover:['COVER ME!','TAKING COVER!'],reload:['RELOADING!','TYPING...'],down:['WE LOST ONE!','BLOCKED!?'],roll:['HE ROLLED!','NO WAY!']},
 sock:{spot:['THERE HE IS!','SOCK IT TO EM!','CONTACT!'],flank:['FLANKING LEFT!','FLANKING RIGHT!','CIRCLE AROUND!'],cover:['TAKE COVER!','BEHIND THE TABLE!'],reload:['RELOADING!','LINT IN THE CHAMBER!'],down:['MAN DOWN!','HE GOT SOCKED!'],roll:['HES ROLLING!','SLIPPERY ONE!']}};
// bosses: one distinct boss per floor + a hidden one
Object.assign(BOSSES,{
 trig:{name:'TRIGGERED COTY',sub:'MAIN CHARACTER ENERGY',hp:430,intro:'WHO SAID THAT?!',die:'OK. THAT WAS FAIR.'},
 blank:{name:'YELLOW BLANKEY',sub:'THE COMFORT ZONE',hp:540,intro:'TIME FOR A NAP...',die:'FIVE MORE MINUTES...'},
 toasty:{name:'TOASTY COTY',sub:'FULLY TOASTED',hp:680,intro:'I THINK ITS ART.',die:'THIS IS ART!'},
 insider:{name:'@INSIDERTHREADSX',sub:'FIREWALL V1.0 (TOTALLY SECURE)',hp:560,intro:'NO THREAT DETECTED.',die:'ACCESS GRANTED. OOPS.'},
});
BOSSES.fat0.sub='THE FINAL BITE';
const FLOOR_BOSS={1:'fat0',2:'trig',3:'blank',4:'toasty'};
// perks: NT-style "pick 1 of 3" between floors. Toast/glitch themed.
const PERKS={
 crispy:{name:'EXTRA CRISPY',d:'+20% DAMAGE',icon:'i_crust',fx:P=>P.dmg*=1.2},
 overclock:{name:'OVERCLOCKED',d:'FIRE RATE +20%',icon:'i_butter',fx:P=>P.rate=Math.max(4,P.rate*.8)},
 double:{name:'DOUBLE TOASTED',d:'+1 SHOT PER VOLLEY',icon:'i_shotgun',fx:P=>P.shots+=1},
 thick:{name:'THICK CRUST',d:'+2 HEART CONTAINERS, FULL HEAL',icon:'i_glizzy',fx:P=>{P.maxhp+=4;P.hp=P.maxhp}},
 glitchstep:{name:'GLITCH STEP',d:'ROLL COOLDOWN HALVED, ROLLS LEAVE A DAMAGING AFTERIMAGE',icon:'i_rgb',fx:P=>{P.rollCdMul*=.5;P.ghostRoll=1}},
 lag:{name:'LAG SPIKE',d:'ENEMY BULLETS 20% SLOWER',icon:'i_pixel',fx:P=>P.lag=(P.lag||0)+.2},
 bread:{name:'BREAD WINNER',d:'+50% COIN DROPS',icon:'i_fools',fx:P=>P.luck+=.5},
 hotpocket:{name:'HOT POCKET',d:'ENEMIES POP IN A SMALL EXPLOSION',icon:'i_hotsauce',fx:P=>P.kernel+=1},
 popblank:{name:'POP-UP BLANKS',d:'+1 BLANK. CLEARING A ROOM CAN REFILL ONE',icon:'i_crt',fx:P=>{P.blanksMax+=1;P.blanks+=1;P.blankRefill=1}},
 lastbyte:{name:'LAST BYTE',d:'AT 1 HEART OR LESS: +50% DAMAGE AND SPEED',icon:'i_bighead',fx:P=>P.lastByte=1},
 butterfingers:{name:'BUTTERFINGERS',d:'ROLLING THROUGH BULLETS DELETES THEM',icon:'i_pat',fx:P=>P.rollEat=1},
 trigger:{name:'TRIGGER HAPPY',d:'SHOTS +30% SPEED AND RANGE',icon:'i_lightbar',fx:P=>{P.shotSpd*=1.3;P.range*=1.3}},
 breakfast:{name:'SECOND BREAKFAST',d:'HEAL 2 HEARTS AT THE START OF EVERY FLOOR',icon:'i_cheese',fx:P=>{P.breakfast=(P.breakfast||0)+4;P.hp=Math.min(P.maxhp,P.hp+4)}},
 rgbmode:{name:'RGB MODE',d:'+2 GHOST SHOTS PER VOLLEY',icon:'i_rgb',fx:P=>P.ghosts=(P.ghosts||0)+1},
};
// swappable weapons with limited ammo (out of ammo -> back to your Skull's own shot)
const WEAPONS={
 toastgun:{name:'TOAST CANNON',d:'5-slice spread',ammo:28,rate:1.9,col:'#e0a050'},
 beam:{name:'GLITCH RAY',d:'Rapid piercing pixels',ammo:140,rate:.42,col:'#00f0ff'},
 crumbler:{name:'CRUMB LAUNCHER',d:'Lobbed crumb bombs',ammo:16,rate:2.3,col:'#ff8a00'},
 bagel:{name:'BAGEL BOOMERANG',d:'Comes back, pierces all',ammo:24,rate:1.6,col:'#f6d36b'},
};
const WEAPON_IDS=Object.keys(WEAPONS);
// destructible / interactive set dressing
const PROPS={crate:{hp:10,name:'CRATE'},vend:{hp:32,name:'VENDING MACHINE'},screen:{hp:7,name:'MONITOR'},table:{hp:14,name:'TABLE'},barrel:{hp:6,name:'SODA KEG'},terminal:{hp:1e9,name:'TERMINAL'}};
const LORE=['LOG 01: THE TOASTER IS NOT A SECURITY RISK. - IT','NOTICE: DO NOT FEED THE GLITCHLINGS AFTER MIDNIGHT.','MEMO: WHO KEEPS LEAVING BLANKETS IN THE SERVER ROOM?','FACT: 1 LIKE = 1 LIKE.','ERROR 404: COTY NOT FOUND. TRY THE BASEMENT.',
 'TICKET #8812: REPLY GUYS IN THE VENTS AGAIN. CLOSED: WONTFIX.','REMINDER: BE KIND. THE CRYPT REMEMBERS.','PATCH NOTES: FAT COTY NERFED. JUST KIDDING.','EVERYONE HAS SECRETS. SOME HAVE NDAS.','IF FOUND, RETURN THIS SKULL TO THE STONE PLACE.',
 'SYSTEM: FIREWALL STATUS... PROBABLY FINE.','HR: PLEASE STOP RATIO-ING THE MANAGEMENT.','#ITIA: I THINK ITS ART.','THE CAT HAS ADMIN ACCESS. NOBODY KNOWS WHY.','TOAST LEVEL: OPTIMAL. TOAST LEVEL: OPTIMAL. TOAST LEVE'];
// tailor: cosmetic palette skins, gold only. "Holder drip" is a non-purchasable placeholder (cosmetic only, never stats)
const SKINS={classic:{name:'CLASSIC',cost:0,d:'THE ORIGINAL LOOK'},burnt:{name:'BURNT TOAST',cost:40,d:'A LITTLE TOO LONG IN THE TOASTER'},
 neon:{name:'NEON GLITCH',cost:60,d:'RGB EVERYTHING'},mono:{name:'NO SIGNAL',cost:50,d:'BLACK AND WHITE TV MODE'},
 holder:{name:'HOLDER DRIP',cost:0,d:'COMING LATER. COSMETIC ONLY, NEVER STATS.',placeholder:1}};
const CHALLENGES={glass:{name:'GLASS SKULL',d:'START WITH 1 HEART. BANK +100% GOLD.',bonus:1},turbo:{name:'TURBO CRYPT',d:'ENEMIES 30% FASTER. BANK +50% GOLD.',bonus:.5},
 hell:{name:'BULLET HELL',d:'ENEMIES FIRE MORE. BANK +75% GOLD.',bonus:.75},broke:{name:'NO SHOPPING',d:'NO TOASTY MARTS. BANK +40% GOLD.',bonus:.4}};
QUIPS.push('ROLL. ALWAYS ROLL.','NO THREAT DETECTED.','BLANKEY IS WATCHING.');
F5['@']='0111010001101111011001111';
