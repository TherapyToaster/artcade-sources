// ---- v0.8 data: on-brand enemy roster (toast / kitchen / glitch / internet parody) ----
const V8_NEW=['burntend','butterblob','staticskull','spambot','doomscroll','jamjar','ratiowraith','crumbswarm'];
const V8_OLD=['glitchling','slop','watcher','unfollow','lurker','nugget','replyguy','popup','lint','sock','drone','fork','bomber','heavy','ragetoaster'];
const V8_FLOOR_TINT={2:'#7a2cff',3:'#ffd400',4:'#ff8a00',5:'#48e070'}; // glitched / golden / burnt / mainframe
Object.assign(ENEMIES,{
 burntend:{name:'BURNT END',hp:10,spd:.7,r:5,spr:'burntend',ai:'chase',w:2,fl:[1,2,3]},
 butterblob:{name:'BUTTER BLOB',hp:14,spd:.28,r:6,spr:'butterblob',ai:'blob',w:2,fl:[1,2,3]},
 staticskull:{name:'STATIC SKULL',hp:9,spd:.5,r:5,spr:'staticskull',ai:'static',fly:1,w:2,fl:[1,2,4,5]},
 spambot:{name:'SPAM BOT',hp:16,spd:.18,r:6,spr:'spambot',ai:'spam',w:2,fl:[2,3,4]},
 doomscroll:{name:'DOOMSCROLLER',hp:18,spd:.4,r:6,spr:'doomscroll',ai:'laser',w:2,fl:[3,4,5]},
 jamjar:{name:'JAM JAR',hp:13,spd:.35,r:6,spr:'jamjar',ai:'lob',w:2,fl:[2,3,4]},
 ratiowraith:{name:'RATIO WRAITH',hp:11,spd:.55,r:5,spr:'ratiowraith',ai:'ratio',fly:1,w:2,fl:[3,4,5]},
 crumbswarm:{name:'CRUMB SWARM',hp:8,spd:.85,r:5,spr:'crumbswarm',ai:'swarm',fly:1,w:2,fl:[1,2,3,4]},
 crumbfly:{name:'CRUMB FLY',hp:4,spd:.95,r:3,spr:'crumbfly',ai:'swarm',fly:1,w:0,fl:[]},
 crumbmini:{name:'CRUMB BIT',hp:3,spd:1.05,r:3,spr:'crumbmini',ai:'chase',w:0,fl:[]}
});
