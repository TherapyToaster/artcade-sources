const NFT_CELL=48;
const NFT_ATLAS={w:384,h:288,cols:8,rows:6,n:47};
const NFT_PIECES=[{id:'overload',i:0,x:0,y:0,g:'overload',k:'base',anim:0},{id:'overload-tl',i:1,x:48,y:0,g:'overload',k:'crop',anim:0},{id:'overload-crown',i:2,x:96,y:0,g:'overload',k:'crop',anim:0},{id:'overload-br',i:3,x:144,y:0,g:'overload',k:'crop',anim:0},{id:'overload-mid',i:4,x:192,y:0,g:'overload',k:'crop',anim:0},{id:'portrait',i:5,x:240,y:0,g:'portrait',k:'base',anim:1},{id:'neon',i:6,x:288,y:0,g:'neon',k:'base',anim:1},{id:'neon-zoom',i:7,x:336,y:0,g:'neon',k:'crop',anim:0},{id:'pop',i:8,x:0,y:48,g:'pop',k:'base',anim:0},{id:'pop-tl',i:9,x:48,y:48,g:'pop',k:'crop',anim:0},{id:'pop-tr',i:10,x:96,y:48,g:'pop',k:'crop',anim:0},{id:'pop-bl',i:11,x:144,y:48,g:'pop',k:'crop',anim:0},{id:'pop-br',i:12,x:192,y:48,g:'pop',k:'crop',anim:0},{id:'red',i:13,x:240,y:48,g:'red',k:'base',anim:0},{id:'red-zoom',i:14,x:288,y:48,g:'red',k:'crop',anim:0},{id:'thermal',i:15,x:336,y:48,g:'thermal',k:'base',anim:0},{id:'vcr',i:16,x:0,y:96,g:'vcr',k:'base',anim:1},{id:'wall-red',i:17,x:48,y:96,g:'wallred',k:'base',anim:0},{id:'toasty75',i:18,x:96,y:96,g:'toasty',k:'base',anim:0},{id:'overload-dither',i:19,x:144,y:96,g:'overload',k:'dither',anim:0},{id:'portrait-dither',i:20,x:192,y:96,g:'portrait',k:'dither',anim:0},{id:'neon-dither',i:21,x:240,y:96,g:'neon',k:'dither',anim:0},{id:'red-dither',i:22,x:288,y:96,g:'red',k:'dither',anim:0},{id:'pop-pix',i:23,x:336,y:96,g:'pop',k:'pixel',anim:0},{id:'thermal-pix',i:24,x:0,y:144,g:'thermal',k:'pixel',anim:0},{id:'portrait-glitch',i:25,x:48,y:144,g:'portrait',k:'glitch',anim:1},{id:'neon-glitch',i:26,x:96,y:144,g:'neon',k:'glitch',anim:1},{id:'vcr-glitch',i:27,x:144,y:144,g:'vcr',k:'glitch',anim:1},{id:'overload-glitch',i:28,x:192,y:144,g:'overload',k:'glitch',anim:1},{id:'red-glitch',i:29,x:240,y:144,g:'red',k:'glitch',anim:1},{id:'overload-thermo',i:30,x:288,y:144,g:'overload',k:'thermal',anim:0},{id:'portrait-thermo',i:31,x:336,y:144,g:'portrait',k:'thermal',anim:0},{id:'toasty75-thermo',i:32,x:0,y:192,g:'toasty',k:'thermal',anim:0},{id:'portrait-cyan',i:33,x:48,y:192,g:'portrait',k:'palette',anim:0},{id:'red-blood',i:34,x:96,y:192,g:'red',k:'palette',anim:0},{id:'toasty75-toast',i:35,x:144,y:192,g:'toasty',k:'palette',anim:0},{id:'neon-zoom-pyrite',i:36,x:192,y:192,g:'neon',k:'palette',anim:0},{id:'portrait-neg',i:37,x:240,y:192,g:'portrait',k:'invert',anim:0},{id:'red-hue',i:38,x:288,y:192,g:'red',k:'hue',anim:0},{id:'pop-grid2',i:39,x:336,y:192,g:'pop',k:'grid',anim:0},{id:'pop-grid3',i:40,x:0,y:240,g:'pop',k:'grid',anim:0},{id:'portrait-burnt',i:41,x:48,y:240,g:'portrait',k:'burnt',anim:0},{id:'vcr-burnt',i:42,x:96,y:240,g:'vcr',k:'burnt',anim:0},{id:'red-torn',i:43,x:144,y:240,g:'red',k:'torn',anim:0},{id:'thermal-mirror',i:44,x:192,y:240,g:'thermal',k:'mirror',anim:0},{id:'wall-red2',i:45,x:240,y:240,g:'wallred',k:'crop',anim:0},{id:'vcr-zoom',i:46,x:288,y:240,g:'vcr',k:'crop',anim:1}];
// ---- v0.6 data: skull NFT wall atlas, effects quality, smoke caps ----
const NFT_TINT={toast:'#e08a20',butter:'#f6d36b',glitch:'#00f0ff',pyrite:'#d8c050',void:'#7a2cff',blood:'#ff2045'};
const NFT_THEME_TINT={1:'toast',2:'glitch',3:'butter',4:'toast',5:'pyrite',hub:null};
const NFT_IMG=new Image();let NFT_READY=0,NFT_ERR=0;
NFT_IMG.onload=()=>{NFT_READY=1};NFT_IMG.onerror=()=>{NFT_ERR=1};
try{NFT_IMG.src='assets/nft-atlas.webp?v='+VERSION}catch(e){NFT_ERR=1}
function nftPiece(id){if(id==null)return null;if(typeof id==='number')return NFT_PIECES[id]||null;return NFT_PIECES.find(p=>p.id==id)||null}
function fxHi(){return SAVE.set.fxq!==0&&SAVE.set.fxq!=='lo'}
function v6Cap(k){
  const hi=fxHi();
  if(k=='smoke')return hi?80:14;
  if(k=='fog')return hi?28:6;
  if(k=='ember')return hi?36:8;
  if(k=='mote')return hi?24:4;
  if(k=='casing')return hi?36:8;
  if(k=='debris')return hi?28:6;
  if(k=='fx')return hi?220:90;
  return hi?80:16}
function v6Count(ks){let n=0;for(const f of GS.fx)if(ks.indexOf(f.k)>=0)n++;return n}
function v6Can(k){if(k=='smoke'||k=='fog'||k=='ember'||k=='mote')return v6Count(['smoke','fog','ember','mote'])<v6Cap(k=='fog'?'fog':k=='mote'?'mote':k=='ember'?'ember':'smoke');
 if(k=='casing')return v6Count(['casing'])<v6Cap('casing');return GS.fx.length<v6Cap('fx')}
function doorRect(d){const horiz=d=='n'||d=='s';return horiz?{x:RPW/2-16,y:d=='n'?0:RPH-18,w:32,h:18}:{x:d=='w'?0:RPW-16,y:RPH/2-16,w:16,h:32}}
function rectsHit(a,b,pad=2){return a.x<b.x+b.w+pad&&a.x+a.w>b.x-pad&&a.y<b.y+b.h+pad&&a.y+a.h>b.y-pad}
function artHitsDoor(a,doors){for(const d of Object.keys(doors||{}))if(rectsHit(a,doorRect(d),2))return d;return null}
function artHitsList(a,list,pad=3){for(const o of list||[])if(rectsHit(a,o,pad))return o;return null}
const FOG_COL={1:'#6a5a40',2:'#4a2a6a',3:'#8a7a50',4:'#6a3a20',5:'#1a4a30',hub:'#1a3a38'};
