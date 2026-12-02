'use strict';
// =====================================================================================================
// MR. TOASTY'S CRYPT: a room-by-room twin-stick roguelike (Isaac-style floors, UnderMine-style town + meta)
// Plain JS + canvas 2D + WebAudio. Everything (art, music, sfx) is generated in code; no asset files.
// Game logic runs in a small logical space (LW x 180); v0.8 renders it into an HD (4x) pixel buffer (960x576 for a 240x144 room) so sprites/tiles get
// four times the pixel density of the logical view, then scales that up nearest-neighbour onto the screen canvas. Holder cosmetics / wallet code: none (see design doc, "Later").
// =====================================================================================================
const VERSION='0.10.8';
const LH=180,TILE=16,RW=15,RH=9,RPW=RW*TILE,RPH=RH*TILE; // room = 15x9 tiles incl. walls (13x7 floor)
let LW=320,ROOMX=40,ROOMY=32;
const cv=document.getElementById('c'),cx=cv.getContext('2d');
const buf=document.createElement('canvas'),bx=buf.getContext('2d');
const fxb=document.createElement('canvas'),fx=fxb.getContext('2d');
let SC=1,OX=0,OY=0,DPR=1,CW=0,CH=0;
const IS_TOUCH=('ontouchstart' in window)||navigator.maxTouchPoints>0;
const QS=new URLSearchParams(location.search);
function viewSize(){const vv=window.visualViewport;return[vv&&vv.width?vv.width:innerWidth,vv&&vv.height?vv.height:innerHeight]}
let _rsW=0,_rsH=0,_rsDPR=0;
function resize(){DPR=Math.min(2,window.devicePixelRatio||1);const[nw,nh]=viewSize();
 // skip canvas realloc when visualViewport scroll/resize fires with the same CSS size (iOS chrome otherwise tanks fps)
 if(nw===_rsW&&nh===_rsH&&DPR===_rsDPR&&cv.width)return;
 _rsW=nw;_rsH=nh;_rsDPR=DPR;[CW,CH]=[nw,nh];cv.width=Math.round(CW*DPR);cv.height=Math.round(CH*DPR);
 const a=CW/Math.max(1,CH);LW=Math.max(320,Math.min(400,Math.round(LH*a)));buf.width=LW*HD;buf.height=LH*HD;const PK=(typeof POST==="number"?POST:2);fxb.width=LW*PK;fxb.height=LH*PK;bx.imageSmoothingEnabled=false;fx.imageSmoothingEnabled=false;
 SC=Math.min(cv.width/LW,cv.height/LH);OX=(cv.width-LW*SC)/2;OY=(cv.height-LH*SC)/2;ROOMX=((LW-RPW)/2)|0;ROOMY=LH-RPH-4;
 for(const f of RESIZE_HOOKS)f()}
const RESIZE_HOOKS=[];addEventListener('resize',()=>setTimeout(resize,30));addEventListener('orientationchange',()=>setTimeout(resize,80));
if(window.visualViewport){visualViewport.addEventListener('resize',()=>setTimeout(resize,30));visualViewport.addEventListener('scroll',()=>setTimeout(resize,30))}
// logical buffer px -> CSS px (used by touch layout + tests)
const toCss=(x,y)=>[(OX+x*SC)/DPR,(OY+y*SC)/DPR];const fromCss=(x,y)=>[(x*DPR-OX)/SC,(y*DPR-OY)/SC];
// ---- RNG (mulberry32) ----
function RNG(seed){let a=(seed>>>0)||1;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 r.int=(n)=>(r()*n)|0;r.pick=(arr)=>arr[(r()*arr.length)|0];r.range=(a,b)=>a+r()*(b-a);r.chance=(p)=>r()<p;
 r.shuffle=(arr)=>{for(let i=arr.length-1;i>0;i--){const j=(r()*(i+1))|0;[arr[i],arr[j]]=[arr[j],arr[i]]}return arr};return r}
function hash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
let FX=RNG(Date.now()&0xffff); // cosmetic randomness (never affects generation)
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t,dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),TAU=Math.PI*2;
function angDiff(a,b){let d=b-a;while(d>Math.PI)d-=TAU;while(d<-Math.PI)d+=TAU;return d}
// ---- save (meta progress, settings) ----
const SAVE_KEY='crypt_save_v1';
const SAVE_DEF=()=>({v:1,gold:0,up:{hp:0,dmg:0,purse:0,luck:0},relics:[],heroes:['toasty','butter','glitch'],seen:{},
 stats:{runs:0,deaths:0,clears:0,best:0,kills:0,boss:0,mini:0,goldEarned:0,rolls:0,perks:0},last:'toasty',
 bestiary:{},bossKills:{},miniKills:{},skins:{},skinOwn:['classic'],chal:[],chalWins:{},unlocked:[],
 set:{music:60,sfx:80,fx:1,scan:1,crt:0,lefty:0,autofire:IS_TOUCH?1:0,assist:IS_TOUCH?1:0,shake:1,light:1,nums:1,broswap:1,fxq:1,howToSeen:0}});
let SAVE=SAVE_DEF();
function loadSave(){try{const s=JSON.parse(localStorage.getItem(SAVE_KEY)||'null');if(s&&s.v===1){const d=SAVE_DEF();
 SAVE=Object.assign(d,s);SAVE.up=Object.assign(d.up,s.up||{});SAVE.stats=Object.assign(d.stats,s.stats||{});SAVE.set=Object.assign(d.set,s.set||{});
 if(!Array.isArray(SAVE.relics))SAVE.relics=[];if(!Array.isArray(SAVE.heroes))SAVE.heroes=d.heroes;for(const h of d.heroes)if(!SAVE.heroes.includes(h))SAVE.heroes.push(h);
 for(const k of['bestiary','bossKills','miniKills','skins','chalWins'])if(!SAVE[k]||typeof SAVE[k]!='object'||Array.isArray(SAVE[k]))SAVE[k]={};for(const k of['skinOwn','chal','unlocked'])if(!Array.isArray(SAVE[k]))SAVE[k]=d[k].slice();if(!SAVE.skinOwn.includes('classic'))SAVE.skinOwn.unshift('classic');
 SAVE.gold=Math.max(0,SAVE.gold|0);
 // v0.8: SCAPE GOAT retired; keep kill counts under the replacement charger
 if(SAVE.bestiary&&SAVE.bestiary.goat){SAVE.bestiary.ragetoaster=(SAVE.bestiary.ragetoaster||0)+SAVE.bestiary.goat;delete SAVE.bestiary.goat}
 }else SAVE=SAVE_DEF()}catch(e){SAVE=SAVE_DEF()}}
function save(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(SAVE))}catch(e){}}
loadSave();
// ---- input ----
const KEYS=new Set(),PRESS=new Set();const MOUSE={x:0,y:0,down:false,used:false};
addEventListener('keydown',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;if(!KEYS.has(k))PRESS.add(k);KEYS.add(k);
 if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' ','Tab'].includes(e.key)&&GS.mode!='title')e.preventDefault()});
addEventListener('keyup',e=>{const k=e.key.length==1?e.key.toLowerCase():e.key;KEYS.delete(k)});
addEventListener('blur',()=>{KEYS.clear();MOUSE.down=false});
cv.addEventListener('mousemove',e=>{const[x,y]=fromCss(e.clientX,e.clientY);MOUSE.x=x;MOUSE.y=y;MOUSE.used=true});
cv.addEventListener('mousedown',e=>{if(e.button===0){MOUSE.down=true;MOUSE.used=true}if(e.button===2)PRESS.add('roll');if(e.button===1){e.preventDefault();PRESS.add('spec')}});addEventListener('mouseup',()=>MOUSE.down=false);
cv.addEventListener('contextmenu',e=>e.preventDefault());
const pressed=k=>PRESS.has(k);
// global game state shell (filled in by 50-game)
const GS={mode:'title',t:0,paused:false,run:null,hub:null,banner:null,shake:0,glitch:0,flash:0,ca:0,map:false,hitstop:0,kick:[0,0]};
const $=id=>document.getElementById(id);
