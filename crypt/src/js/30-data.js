// ---- data: heroes, items, synergies, enemies, town upgrades, relics ----
const HEROES={
 toasty:{name:'MR. TOASTY',tag:'THE ORIGINAL',spr:'toasty',hp:6,dmg:3.5,rate:14,spd:1.35,shotSpd:3,range:42,size:3,start:'toaster',col:'#ffd400',
  desc:'Balanced. Every 8th shot is a golden TOAST that hits 3x.'},
 butter:{name:'BUTTERED SKULL',tag:'THE TANK',spr:'butter',hp:8,dmg:5,rate:22,spd:1.15,shotSpd:2.5,range:48,size:4.5,start:'pat',col:'#f6d36b',
  desc:'Slow, big hits. Butter shots knock back and slow enemies.'},
 glitch:{name:'GLITCH SKULL',tag:'THE GLASS CANNON',spr:'glitch',hp:4,dmg:2.4,rate:9,spd:1.6,shotSpd:3.6,range:38,size:2.5,start:'rgb',col:'#00f0ff',
  desc:'Fast and fragile. RGB SPLIT fires 2 ghost shots per shot.'},
 pyrite:{name:'PYRITE SKULL',tag:"FOOL'S GOLD",spr:'pyrite',hp:6,dmg:3,rate:14,spd:1.35,shotSpd:3,range:42,size:3,start:'fools',col:'#48e070',
  desc:'Starts with +10 gold. More coin drops and 25% off in shops.'},
};
const HERO_ORDER=['toasty','butter','glitch','pyrite'];
// items: stack = how many you hold; each pickup re-applies its effect (all items stack)
const ITEMS={
 toaster:{name:'THERAPY TOASTER',d:'Every 8th shot: golden toast, 3x damage',sig:1},
 pat:{name:'BUTTER PAT',d:'Shots knock back + slow',sig:1},
 rgb:{name:'RGB SPLIT',d:'+2 ghost shots (40% dmg)',sig:1},
 fools:{name:"FOOL'S GOLD",d:'+40% coins, shop 25% off',sig:1},
 crust:{name:'BURNT CRUST',d:'+1 DAMAGE',fx:P=>P.dmg+=1},
 butter:{name:'EXTRA BUTTER',d:'TEARS UP (fire rate +20%)',fx:P=>P.rate=Math.max(4,P.rate*.8)},
 lightbar:{name:'850HP LIGHTBAR',d:'Shots pierce +1 enemy',fx:P=>P.pierce+=1},
 shotgun:{name:'SHOTGUN ON ACID',d:'+1 shot per volley, spread',fx:P=>{P.shots+=1;if(P.items.shotgun==1)P.dmg*=.85}},
 acid:{name:'ACID DRIP',d:'Shots poison (stacks)',fx:P=>P.poison+=1.2},
 blankey:{name:'YELLOW BLANKEY',d:'Blocks 1 hit per room (stacks)',fx:P=>{P.shieldMax+=1;P.shield=P.shieldMax}},
 rock:{name:'COOL ROCK',d:'+15% coin drops',fx:P=>P.luck+=.15},
 glizzy:{name:'GLIZZY',d:'+1 heart container, full heal',fx:P=>{P.maxhp+=2;P.hp=P.maxhp}},
 bouncy:{name:'BOUNCY BYTE',d:'Shots bounce off walls +1',fx:P=>{P.bounce+=1;P.range+=8}},
 sneakers:{name:'STAINLESS SNEAKERS',d:'SPEED UP',fx:P=>P.spd+=.18},
 bighead:{name:'ULTRA BIG HEAD MODE',d:'Bigger shots, +0.5 dmg, +range',fx:P=>{P.size+=1.2;P.dmg+=.5;P.range+=8}},
 halo:{name:'HOMING HALO',d:'Shots curve toward enemies',fx:P=>P.homing+=.07,relic:30},
 goathorn:{name:'POP-UP SPRING',d:'Get hit: fire a ring of crumbs',fx:P=>P.goat+=8,relic:35},
 insider:{name:'INSIDER ACCESS',d:'Reveals the map + secret room',fx:P=>{P.insider=1},relic:40},
 coin:{name:'CHALLENGE COIN',d:'One free revive this run',fx:P=>P.revive+=1,relic:60},
 soda:{name:'BOTTOMLESS SODA',d:'+range, +shot speed, +half heart',fx:P=>{P.range+=10;P.shotSpd+=.5;P.hp=Math.min(P.maxhp,P.hp+1)},boss:1},
};
const BASE_POOL=['crust','butter','lightbar','shotgun','acid','blankey','rock','glizzy','bouncy','sneakers','bighead'];
function itemPool(){return BASE_POOL.concat(Object.keys(ITEMS).filter(k=>(ITEMS[k].relic||ITEMS[k].boss)&&SAVE.relics.includes(k)))}
const SYNERGIES=[
 {id:'acidtrip',name:'ACID TRIP',need:['acid','shotgun'],d:'Poisoned enemies burst into acid puddles'},
 {id:'smart',name:'SMART BOUNCE',need:['bouncy','halo'],d:'Bounced shots lock on hard'},
 {id:'beams',name:'HIGH BEAMS',need:['lightbar','bighead'],d:'Shots grow + hit harder each pierce'},
 {id:'comfort',name:'COMFORT FOOD',need:['glizzy','blankey'],d:'Clearing a room can heal'},
 {id:'toastrain',name:'TOAST STORM',need:['toaster','butter'],d:'Golden toast every 4th shot'},
];
// enemies: hp scales x1.45 on floor 2; champions (gold) x2 hp, extra drops
const ENEMIES={
 glitchling:{name:'GLITCHLING',hp:8,spd:.55,r:5,spr:'glitchling',ai:'blink',w:3},
 slop:{name:'SLOP BOT',hp:13,spd:.25,r:6,spr:'slop',ai:'turret',w:2},
 watcher:{name:'HATE WATCHER',hp:9,spd:.45,r:5,spr:'watcher',ai:'float',fly:1,w:2},
 ragetoaster:{name:'RAGE TOASTER',hp:16,spd:.52,r:6,spr:'ragetoaster',ai:'charge',w:2},
 unfollow:{name:'UNFOLLOWER',hp:9,spd:.85,r:5,spr:'unfollow',ai:'fade',fly:1,w:2},
 lurker:{name:'LINK LURKER',hp:10,spd:1,r:5,spr:'lurker',ai:'mimic',w:1},
 nugget:{name:'NUGGET',hp:4,spd:.9,r:4,spr:'nugget',ai:'chase',w:0},
};
const BOSSES={fat0:{name:'FAT COTY',sub:'THE FINAL BITE',hp:260,v:0,intro:'GETTING HUNGRY IN HERE',die:'THAT WAS GOOD PIZZA'},
 fat1:{name:'FAT COTY XL',sub:'SECOND HELPING',hp:380,v:1,intro:'THIS IS WHY IM FAT',die:'FAT COTY APPROVES'}};
// town (meta) upgrades: permanent, bought with banked gold
const UPGRADES={
 hp:{name:'THICK SKULL',d:'+1 heart container at the start of every run',cost:[25,50,90],icon:'heart'},
 dmg:{name:'SHARPER TEETH',d:'+0.5 damage for every Skull',cost:[30,60,100],icon:'dmgup'},
 purse:{name:'PIGGY BANK',d:'+5 starting gold per level',cost:[20,40,70],icon:'purse'},
 luck:{name:'LUCKY SOCKS',d:'+5% coin drops per level',cost:[25,55],icon:'luck'},
};
const RELIC_SHOP=['halo','goathorn','insider','coin','hero_pyrite'];
const QUIPS=['TRUST EVERYONE. BE MEAN.','TRUST NO ONE, BE NICE.','IN COTY WE TRUSTY','ITS PRONOUNCED CO-TEE.','1 LIKE = 1 LIKE','THEY DONT CALL ME MR. TOASTY FOR NOTHING.',
 'LIKE, SUBSCRIBE AND RETWEET.','ULTRA DELUXE PREMIUM SUPER HEAVY EDITION','#ITIA: I THINK ITS ART','EVERYONE HAS SECRETS.','GOODNIGHTMORNINGTWITTER'];
const DEATH_LINES=['OUT OF AIR, OUT OF TIME.','THERE IS NO ESCAPE.','NEVER BET AGAISNT ME,','IM ALWAYS THE SCAPE GOAT.','GOODNIGHTMORNINGTWITTER','IM LOSING MY HEAD OVER HERE.'];
const CLEAR_LINES=['#ITIA','THIS IS ART!','BAG SECURED.','FACTS.'];
