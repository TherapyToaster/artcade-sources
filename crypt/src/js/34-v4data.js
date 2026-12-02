// ---- v0.4 data ("BRO-FORCE" pass): destructible terrain, kegs + batteries, caged Skullz, bomber + heavy enemies, hero specials, flags, hero intros ----
// enemies: FUSE BUN (lights its fuse on sight and sprints at you) + HEAVY LOAF (spins up a crumb cannon that chews through cover)
Object.assign(ENEMIES,{
 bomber:{name:'FUSE BUN',hp:7,spd:.7,r:5,spr:'bomber',ai:'bomb',w:2,fl:[1,2,3,4],lines:'bomb'},
 heavy:{name:'HEAVY LOAF',hp:34,spd:.32,r:7,spr:'heavy',ai:'heavy',w:1,fl:[2,3,4],lines:'heavy'},
});
Object.assign(CALLOUTS,{
 bomb:{spot:['YOLO!','HOLD MY SODA!','FOR THE ALGORITHM!','FREE HUGS!','WHEEEE!'],down:['HE WAS SO YOUNG!','POP GOES THE BUN!'],flank:[],cover:[],reload:[],roll:['MISSED HIM!']},
 heavy:{spot:['FRESH OUT THE OVEN!','CARBS LOADED!','KNEAD MORE DAKKA!','TIME TO RISE!'],down:['WHO TOASTED THE LOAF?!','BREAD DOWN!'],flank:[],cover:[],reload:['OVEN COOLING!','RELOADING DOUGH!'],roll:['STOP ROLLING!']}});
const PANIC_LINES=['AAAH!','HOT HOT HOT!','NOPE NOPE!','RUN!','NOT THE KEG!','I QUIT!','MOMMY!'];
// explosive set dressing: BUTTER KEG (floors 1/3, big greasy fireball) + GLITCH BATTERY (floors 2/4, arcs to nearby enemies). Chain into each other.
Object.assign(PROPS,{bkeg:{hp:6,name:'BUTTER KEG'},batt:{hp:6,name:'GLITCH BATTERY'},cage:{hp:9,name:'SKULL CAGE'}});
const KEGS={barrel:{r:32,dmg:14,col:'#48e070'},bkeg:{r:42,dmg:18,col:'#ffd400'},batt:{r:36,dmg:15,col:'#00f0ff'}};
const isKeg=p=>!!KEGS[p.k];
// destructible terrain blocks (interior walls only; the outer room wall + doors are never destructible)
const TERRAIN={brick:{hp:12},rubble:{hp:6}};
// hero specials (R / C / right-click / touch SPECIAL), cooldown in frames
const SPECIALS={
 toasty:{name:'TOAST AIRSTRIKE',short:'STRIKE',cd:540,d:'Calls in a rain of exploding toast on the nearest enemies'},
 butter:{name:'BUTTER SLIDE',short:'SLIDE',cd:420,d:'Invincible butter slide that ends in a ground-pound shockwave'},
 glitch:{name:'TELEPORT GLITCH',short:'GLITCH',cd:300,d:'Blink through cover; your old position glitches out and explodes'},
 pyrite:{name:'GOLD GRENADE',short:'NADE',cd:420,d:'Lobbed bouncing grenade; anything it kills drops gold'},
};
for(const k in SPECIALS)if(HEROES[k])HEROES[k].desc+=' SPECIAL: '+SPECIALS[k].name+'.';
// over-the-top hero intro cards (freeze-frame when a run starts / on a bro swap)
const HERO_INTRO={toasty:{title:'THE TOASTINATOR',line:"I'LL BE TOAST."},butter:{title:'SIR SPREADS-A-LOT',line:'BUTTER THAN EVER.'},
 glitch:{title:'THE GLITCHER',line:'LAG IS A STATE OF MIND.'},pyrite:{title:'PYRITE OF THE CRYPT',line:'ALL THAT GLITTERS IS ME.'}};
QUIPS.push('RESCUE THE SKULLZ.','NEVER LEAVE A SKULL BEHIND.','IF IT GLOWS, SHOOT IT. FROM FAR AWAY.');
