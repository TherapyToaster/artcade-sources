'use strict';
// v0.24.6: on phones every offscreen 2D canvas is CPU-backed (willReadFrequently). The boot bakes thousands of sprites and reads them back
// with getImageData; on a GPU-backed canvas each readback is a synchronous GPU flush (rawU32/texFromCanvas were the top self-time in the profile).
(()=>{try{const mob=(navigator.maxTouchPoints>0)||matchMedia('(pointer:coarse)').matches;if(!mob||/[?&]gpucv=1/.test(location.search))return;
 const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,o){if(t==='2d'&&!this.isConnected&&!(o&&'willReadFrequently' in o))o=Object.assign({},o,{willReadFrequently:true});return G.call(this,t,o)};
 window.SKZ_CPUCV=true}catch(e){}})();
// v0.24.6: on phones the big sprite/boss bakes (84 styleSprites/styleBosses, 94 bootArt, 95 bosses+boot151, figurines, silhouettes) are queued
// instead of run during load, so the title menu is live in a few seconds. The queue drains in order in small idle slices after the
// menu shows; any title action that needs the art (a mode, CONTINUE, GALLERY, BESTIARY) waits behind a short LOADING overlay
// until it is done. The enemy/boss atlas overrides wait for the queue too, so the final art is identical to the eager order.
// ?eager=1 (or desktop) runs every bake immediately, exactly as before.
const SKZ_LAZY=(()=>{let on=false;try{on=((navigator.maxTouchPoints>0)||matchMedia('(pointer:coarse)').matches)&&!/[?&]eager=1/.test(location.search)}catch(e){}
 const q=[],cbs=[],rcb=[],log=[];let done=!on,rdy=!on,n0=0;
 let TRACE=false,SKIP=new Set(),LATE=new Set(['styleBosses','bosses151']),SET=new Set(['walls','styleBosses','bootArt','bosses151','boot151','figurines','silhouettes']) /* styleSprites stays eager: 85-93 read its output at load (eager/lazy texture hash differs) */,KEEP=false;
 try{const m=/[?&]lazyset=([^&]*)/.exec(location.search);if(m)SET=new Set(decodeURIComponent(m[1]).split(','));KEEP=/[?&]lazykeep=1/.test(location.search);TRACE=/[?&]lazytrace=1/.test(location.search);if(TRACE)KEEP=true;const k3=/[?&]lazylate=([^&]*)/.exec(location.search);if(k3)LATE=new Set(decodeURIComponent(k3[1]).split(',').filter(Boolean));const k2=/[?&]lazyskip=([^&]*)/.exec(location.search);if(k2)SKIP=new Set(decodeURIComponent(k2[1]).split(','))}catch(e){}
 // write-if-unchanged: a queued bake runs later than it did in the eager order, so any entry that later code replaced in the
 // meantime keeps that later value (as it would have overwritten the bake's result in the eager order).
 const CONT=[['SPR',1],['ANIM',1],['SPRITES',1],['ENEMIES',2],['B7TEX',3]];
 const G=n=>{try{return (0,eval)('typeof '+n+'!=="undefined"?'+n+':undefined')}catch(e){return undefined}};
 function walk(o,d,p,m){if(!o||typeof o!=='object'||ArrayBuffer.isView(o))return;for(const k of Object.keys(o)){const v=o[k],pk=p+'\u0001'+k;m.set(pk,v);if(d>1)walk(v,d-1,pk,m)}}
 function snap(){if(!on||!KEEP)return null;const m=new Map();for(const [n,d] of CONT){const o=G(n);if(o)walk(o,d,n,m)}return m}
 function setPath(pk,v,has){const ps=pk.split('\u0001');let o=G(ps[0]);for(let i=1;i<ps.length-1;i++){if(!o||typeof o!=='object')return;o=o[ps[i]]}
  if(!o||typeof o!=='object')return;const k=ps[ps.length-1];if(has)o[k]=v;else delete o[k]}
 function keep(s0,s1){if(!s0||!s1||TRACE)return 0;const s2=snap();let n=0;const all=new Set([...s1.keys(),...s2.keys()]);
  for(const pk of all){const v0=s0.get(pk),v1=s1.get(pk),v2=s2.get(pk);if(v1!==v0&&v2!==v1){setPath(pk,v1,s1.has(pk));n++}}return n}
 const L={on,
  trace:{},defer(name,fn,opt){if(SKIP.has(name)&&L.on){log.push([name,0,'skip']);return}if(done||!SET.has(name)){if(on&&opt&&opt.skipIf&&opt.skipIf()){log.push([name,0,'skip']);if(opt.alt)opt.alt();return}fn();return}q.push([name,fn,KEEP&&!TRACE?snap():null,opt&&opt.skipIf,opt&&opt.alt]);n0++},
  step(){let qi=q.findIndex(x=>!LATE.has(x[0]));if(qi<0)qi=0;const it=q.splice(qi,1)[0];if(it){if(it[3]&&(()=>{try{return it[3]()}catch(e){return false}})()){log.push([it[0],0,'skip']);it[1]=it[4]||(()=>{})}const t=performance.now(),s1=snap();try{it[1]()}catch(e){console.error('lazy bake '+it[0],e)}const kept=keep(it[2],s1);log.push([it[0],Math.round(performance.now()-t),kept]);if(TRACE&&s1){const s2=snap(),w={};for(const [k,v] of s2)if(s1.get(k)!==v)w[k]=v;L.trace[it[0]]=w}}
   if(!rdy&&!q.some(x=>!LATE.has(x[0]))){rdy=true;while(rcb.length){const f=rcb.shift();setTimeout(()=>{try{f()}catch(e){console.error('lazy rcb',e)}},0)}}
   if(!q.length&&!done){done=true;while(cbs.length){const f=cbs.shift();setTimeout(()=>{try{f()}catch(e){console.error('lazy cb',e)}},0)}}return done},
  done:()=>done,ready:()=>rdy||done,late:()=>q.filter(x=>LATE.has(x[0])).length,progress:()=>{const m=rdy?n0:q.filter(x=>!LATE.has(x[0])).length+(n0-q.length);return m?1-q.filter(x=>rdy||!LATE.has(x[0])).length/Math.max(1,rdy?n0:(n0-L.late())):1},
  whenReady(f){if(rdy||done)f();else rcb.push(f)},
  // the v0.21 enemy atlas (prefetched in shell.html) is in: the code-drawn figurine / silhouette bakes it replaces can be skipped
  atlasOK:()=>{try{const i=window._enAtlasImg,m=window._enAtlasMeta;return !!(m&&m.frames&&i&&i.complete&&i.naturalWidth>0)&&!/[?&]noskip=1/.test(location.search)}catch(e){return false}},
  whenDone(f){if(done)f();else cbs.push(f)},
  info:()=>({on,left:q.length,total:n0,ready:rdy,done,log:log.slice()})};
 try{window.SKZ_LAZY=L}catch(e){}return L})();
// MR. TOASTY'S SKULLZ — roguelike built on the No Signal raycaster (therapytoaster.com)
let W=320,H=200;const TS=64,BASE_H=200,HI_H=300;
// v0.22.3: taller rooms. Walls are WALLH units tall (was 1); eye stays 0.5 above the floor, so art/GIF tiles
// (the 0..1 band) stay at eye height and the extra upper band is plain wall with a trim ledge.
const WALLH=1.45,CEILK=WALLH-.5;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
let img=ctx.createImageData(W,H),buf=new Uint32Array(img.data.buffer),zbuf=new Float32Array(W);
// v0.6.1: view width follows the screen aspect (Hor+, no letterbox/crop) and the camera plane follows the FOV setting.
// PL = camera plane half-length. The old build used .66 on a 16:10 view (66.8 deg) with 1.21x wide pixels, which read as 'zoomed in'.
let FOVD=80,PL=Math.tan(80*Math.PI/360);const RES_HOOKS=[];
function planeFor(){return Math.tan(FOVD*Math.PI/360)*(W/320)}
function setFov(d){FOVD=Math.max(60,Math.min(100,d));PL=planeFor();for(const f of RES_HOOKS)f('fov')}
function resHi(){return typeof fxHigh==='function'&&fxHigh()}
const UHI_H=360; // v0.22.2: desktop high tier (+20% rows)
function setRes(w,h){if(h==null)h=H;const uh=h>=UHI_H,hi=h>=(BASE_H+HI_H)/2,minW=uh?576:hi?480:320,maxW=uh?806:hi?672:448;
 w=Math.max(minW,Math.min(maxW,(Math.round(w)>>1)<<1));h=uh?UHI_H:hi?HI_H:BASE_H;if(w===W&&h===H)return false;W=w;H=h;cv.width=W;cv.height=H;ctx.imageSmoothingEnabled=false;
 img=ctx.createImageData(W,H);buf=new Uint32Array(img.data.buffer);zbuf=new Float32Array(W);PL=planeFor();for(const f of RES_HOOKS)f('res');return true}
function fitRes(){const h=resHi()?HI_H:BASE_H,a=innerWidth/Math.max(1,innerHeight);return setRes(a>=1.6?Math.round(h*a):(h===HI_H?480:320),h)}
let seed=1776;const rnd=()=>((seed=(seed*16807)%2147483647)/2147483647);
const Y=0xff00d4ff; // #FFD400 in ABGR
function mk(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c}
function toTex(c){const d=c.getContext('2d').getImageData(0,0,TS,TS);const u=new Uint32Array(d.data.buffer.slice(0));for(let i=0;i<u.length;i++){u[i]=(u[i]>>>24)<128?0:(u[i]|0xff000000)>>>0}return u}
function draw(fn){const c=mk(TS,TS),g=c.getContext('2d',{willReadFrequently:true});g.imageSmoothingEnabled=false;fn(g);return c}
function drips(g,x0,x1,y,col){g.fillStyle=col;for(let x=x0;x<x1;x+=3){const l=2+((rnd()*9)|0);g.fillRect(x,y,2,l);if(l>6)g.fillRect(x,y+l+1,2,2)}}
function halo(g,x,y,rx){g.strokeStyle='#FFD400';g.lineWidth=2.5;g.beginPath();g.ellipse(x,y,rx,rx/4,0,0,7);g.stroke();g.fillStyle='#fff7a0';g.fillRect(x-rx+2,y-1,2,1)}
function sparkle(g,x,y,s,col){g.fillStyle=col;g.fillRect(x-s,y,2*s+1,1);g.fillRect(x,y-s,1,2*s+1);g.fillRect(x-1,y-1,3,3)}
function glitchRows(g,n){for(let i=0;i<n;i++){const y=(rnd()*60)|0,h=1+((rnd()*3)|0),dx=((rnd()-.5)*14)|0;const d=g.getImageData(0,y,TS,h);g.putImageData(d,dx,y)}}
function toaster(g,bad){
  halo(g,32,7,bad?12:16); if(bad){g.fillStyle='#000';g.fillRect(24,4,6,6)} // broken halo
  const gr=g.createLinearGradient(0,18,0,58);gr.addColorStop(0,bad?'#d8d0d8':'#eee');gr.addColorStop(1,bad?'#55505a':'#888');
  g.fillStyle=gr;g.beginPath();g.roundRect(8,18,48,38,8);g.fill();
  g.fillStyle='#c8862a';g.fillRect(16,13,12,7);g.fillRect(36,13,12,7);
  g.fillStyle='#111';g.fillRect(15,19,14,3);g.fillRect(35,19,14,3);
  g.fillStyle='#FFD400';g.fillRect(9,29,46,9);drips(g,10,54,38,'#FFD400');
  if(bad){g.fillStyle='#ff0040';g.fillRect(17,31,6,4);g.fillRect(41,31,6,4)}
  g.fillStyle='#111';
  if(bad){for(let x=20;x<44;x+=4){g.fillRect(x,48,3,2);g.fillRect(x+2,50,3,2)}}else{g.fillRect(24,49,16,2);g.fillRect(22,47,2,2);g.fillRect(40,47,2,2)}
  g.fillStyle='#222';g.fillRect(56,34,5,9);g.fillRect(12,56,8,4);g.fillRect(44,56,8,4);
  if(bad){glitchRows(g,5);g.fillStyle='#0ff';g.fillRect(6,24,3,2);g.fillStyle='#f0f';g.fillRect(52,44,4,2)}
}
// skull variants: crystal (classic), bad (corrupted enemy), hero (you), king (corrupted boss), gold (freed boss)
function skull(g,m='crystal'){
  const bad=m=='bad'||m=='king',gold=m=='gold',hero=m=='hero',king=m=='king'||gold;
  if(king){g.fillStyle=gold?'#FFD400':'#ff00c8';g.beginPath();g.moveTo(14,12);g.lineTo(16,0);g.lineTo(23,8);g.lineTo(32,-1);g.lineTo(41,8);g.lineTo(48,0);g.lineTo(50,12);g.closePath();g.fill();
    g.fillStyle=gold?'#fff':'#00f0ff';g.fillRect(31,3,3,3);g.fillRect(17,5,2,2);g.fillRect(46,5,2,2);if(gold)halo(g,32,2,20)}
  else if(bad){halo(g,32,6,12);g.fillStyle='#000';g.fillRect(36,2,8,8)}else halo(g,32,6,14);
  const bone=gold?'#ffe866':hero?'#ecfdff':bad?'#cbbcd9':'#bff7ff';
  g.fillStyle=bone;g.beginPath();g.ellipse(32,25,18,17,0,0,7);g.fill();g.fillRect(19,32,26,16);
  g.strokeStyle=bad?'#ff0040':hero?'#00f0ff':gold?'#c8862a':'#ff4fd8';g.lineWidth=1;g.beginPath();g.moveTo(16,18);g.lineTo(30,10);g.lineTo(46,20);g.moveTo(26,12);g.lineTo(34,28);g.lineTo(48,26);g.stroke();
  g.strokeStyle=bad?'#ff00c8':'#3ad7ff';g.beginPath();g.moveTo(14,28);g.lineTo(28,22);g.lineTo(40,14);g.stroke();
  g.fillStyle='#111';g.beginPath();g.moveTo(32,31);g.lineTo(29,37);g.lineTo(35,37);g.fill();
  for(let x=21;x<44;x+=4)g.fillRect(x,42,2,7);g.fillRect(20,41,25,1);
  const band=hero?'#00f0ff':gold?'#fff7a0':'#FFD400';g.fillStyle=band;g.fillRect(11,22,42,8);drips(g,12,52,30,band);
  if(bad){g.fillStyle='#ff0040';g.fillRect(22,23,5,4);g.fillRect(38,23,5,4);g.fillStyle='#fff';g.fillRect(23,24,1,1);g.fillRect(39,24,1,1)}
  else{g.fillStyle=hero?'#000':'#fff';g.fillRect(24,23,2,2);g.fillRect(40,23,2,2)}
  if(bad){glitchRows(g,king?3:4);g.fillStyle='#0ff';g.fillRect(8,30,3,2);g.fillStyle='#f0f';g.fillRect(50,40,4,2)}
  else{sparkle(g,52,10,3,'#fff');sparkle(g,10,44,2,'#3ad7ff')}
}
function tint(c,col,a){const g=c.getContext('2d');g.globalCompositeOperation='source-atop';g.globalAlpha=a;g.fillStyle=col;g.fillRect(0,0,64,64);g.globalAlpha=1;g.globalCompositeOperation='source-over';return c}
let AC,MUTE=false;function au(){if(MUTE)return null;if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=.08,f2){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function noise(d,v=.15,fq=1200){const a=au();if(!a)return;const n=a.createBuffer(1,(a.sampleRate*d)|0,a.sampleRate),ch=n.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=n;f.type='lowpass';f.frequency.value=fq;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start()}
function ray(x,y,dx,dy){let mx=x|0,my=y|0;const ddx=Math.abs(1/dx),ddy=Math.abs(1/dy);let sx,sy,sdx,sdy,side=0;
 if(dx<0){sx=-1;sdx=(x-mx)*ddx}else{sx=1;sdx=(mx+1-x)*ddx}if(dy<0){sy=-1;sdy=(y-my)*ddy}else{sy=1;sdy=(my+1-y)*ddy}
 for(let i=0;i<64;i++){if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}if(mx<0||my<0||mx>=MW||my>=MH)break;if(map[my*MW+mx]>0)return{d:side?sdy-ddy:sdx-ddx,i:my*MW+mx,side}}return{d:99,i:-1,side}}
function los(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);return ray(ax,ay,dx/d,dy/d).d>d}
function tryMove(o,nx,ny,r){if(!solid(nx+Math.sign(nx-o.x)*r,o.y)&&!solid(nx,o.y+r)&&!solid(nx,o.y-r))o.x=nx;if(!solid(o.x,ny+Math.sign(ny-o.y)*r)&&!solid(o.x+r,ny)&&!solid(o.x-r,ny))o.y=ny}
const stars=[];for(let i=0;i<70;i++)stars.push([(Math.random()*W)|0,(Math.random()*H*.45)|0,Math.random()]);
function shade(c,f){return(0xff000000|((((c>>>16)&255)*f>>8)<<16)|((((c>>>8)&255)*f>>8)<<8)|(((c&255)*f)>>8))>>>0}
// second PRNG stream for shop/upgrade rolls so daily runs are fair no matter how combat goes
let seed2=99;const rnd2=()=>((seed2=(seed2*48271)%2147483647)/2147483647);
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const $=id=>document.getElementById(id);
function hexABGR(h){const n=parseInt(h.slice(1),16);return(0xff000000|((n&255)<<16)|(n&0xff00)|((n>>16)&255))>>>0}
function strHash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return((h>>>0)%2147483645)+1}
function bone(g,x,y,len,col){g.fillStyle=col;g.fillRect(x,y-2,len,4);g.beginPath();g.arc(x,y-3,3.2,0,7);g.arc(x,y+3,3.2,0,7);g.arc(x+len,y-3,3.2,0,7);g.arc(x+len,y+3,3.2,0,7);g.fill()}
// THE GLITCH — finale boss art (color bars + skull + static)
function glitchBoss(g,phase){const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(4+i*8,6,8,52)});
  g.save();g.globalAlpha=.92;skull(g,'bad');g.restore();g.fillStyle='#000';g.fillRect(14,20,36,10);g.fillStyle=phase>1?'#ff0040':'#fff';g.fillRect(20,22,8,6);g.fillRect(36,22,8,6);
  g.fillStyle='#FFD400';g.font='bold 9px monospace';g.fillText('404',22,62);for(let i=0;i<90;i++){g.fillStyle=['#fff','#000','#f0f','#0ff'][(rnd()*4)|0];g.fillRect((rnd()*64)|0,(rnd()*64)|0,2,1)}glitchRows(g,8)}
