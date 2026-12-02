'use strict';
// MR. TOASTY'S SKULLZ — roguelike built on the No Signal raycaster (therapytoaster.com)
const W=320,H=200,TS=64;
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const img=ctx.createImageData(W,H),buf=new Uint32Array(img.data.buffer),zbuf=new Float32Array(W);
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
const SPR={
  toaster:toTex(draw(g=>toaster(g,true))), mrtoasty:draw(g=>toaster(g,false)),
  skull:toTex(draw(g=>skull(g,'bad'))),
  minion:toTex(tint(draw(g=>skull(g,'bad')),'#ff00c8',.35)),
  king:toTex(draw(g=>skull(g,'king'))),
  kingR:toTex(tint(draw(g=>skull(g,'king')),'#ff0040',.45)),
  gold:toTex(draw(g=>skull(g,'gold'))),
  health:toTex(draw(g=>{g.fillStyle='#7a4410';g.beginPath();g.roundRect(14,20,36,36,10);g.fill();g.fillStyle='#f3c56c';g.fillRect(19,26,26,26);g.fillStyle='#FFD400';g.fillRect(28,30,8,18);g.fillRect(23,35,18,8);g.fillStyle='#111';g.fillRect(30,32,4,14);g.fillRect(25,37,14,4)})),
  ammo:toTex(draw(g=>{g.fillStyle='#FFD400';g.fillRect(12,30,40,26);g.fillStyle='#000';for(let x=10;x<56;x+=8){g.beginPath();g.moveTo(x,56);g.lineTo(x+4,56);g.lineTo(x+10,48);g.lineTo(x+6,48);g.fill()}g.font='bold 10px monospace';g.fillText('AMMO',20,42)})),
  shells:toTex(draw(g=>{for(let i=0;i<4;i++){g.fillStyle='#d01030';g.fillRect(14+i*10,30,8,20);g.fillStyle='#e8b830';g.fillRect(14+i*10,50,8,6)}})),
  halo:toTex(draw(g=>{halo(g,32,30,20);halo(g,32,36,14);sparkle(g,14,16,5,'#fff');sparkle(g,50,22,4,'#FFD400');sparkle(g,40,52,3,'#3ad7ff')})),
  toast:toTex(draw(g=>{g.fillStyle='#ff5a00';g.beginPath();g.roundRect(16,16,32,32,9);g.fill();g.fillStyle='#7a4410';g.beginPath();g.roundRect(20,20,24,24,7);g.fill();g.fillStyle='#FFD400';g.fillRect(24,26,16,12)})),
  orb:toTex(draw(g=>{g.fillStyle='#ff00c8';g.beginPath();g.arc(32,32,16,0,7);g.fill();g.fillStyle='#00f0ff';g.beginPath();g.arc(32,32,9,0,7);g.fill();g.fillStyle='#fff';g.fillRect(28,28,6,6)})),
  corpse:toTex(draw(g=>{for(let i=0;i<220;i++){const x=10+rnd()*44,y=44+rnd()*18;g.fillStyle=['#FFD400','#0ff','#f0f','#fff','#222'][(rnd()*5)|0];g.fillRect(x|0,y|0,2,1)}g.fillStyle='#FFD400';g.font='bold 12px monospace';g.fillText('404',21,52)})),
};
// procedural walls
const hazard=draw(g=>{for(let y=0;y<64;y++)for(let x=0;x<64;x++){g.fillStyle=((x+y)>>3)&1?'#FFD400':'#0a0a0a';g.fillRect(x,y,1,1)}g.fillStyle='#000';g.fillRect(0,20,64,24);g.fillStyle='#FFD400';g.font='bold 11px monospace';g.fillText('CAUTION',7,36)});
const nosig=draw(g=>{const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(i*9.2,0,9.2,30)});g.fillStyle='#000';g.fillRect(0,30,64,34);g.fillStyle='#FFD400';g.font='bold 9px monospace';g.fillText('NO SIGNAL',4,42);g.font='bold 18px monospace';g.fillText('404',14,60);glitchRows(g,4)});
const exitT=draw(g=>{g.fillStyle='#000';g.fillRect(0,0,64,64);g.save();g.translate(12,4);g.scale(.62,.62);skull(g,'hero');g.restore();g.fillStyle='#00f0ff';g.font='bold 12px monospace';g.fillText('EXIT',18,60);g.strokeStyle='#00f0ff';g.strokeRect(1,1,62,62)});
const TEX=[];
const atlas=new Image();
function loadAtlas(cb){atlas.onload=()=>{const c=mk(384,64),g=c.getContext('2d');g.drawImage(atlas,0,0);for(let i=0;i<6;i++){const t=mk(64,64);t.getContext('2d',{willReadFrequently:true}).drawImage(c,i*64,0,64,64,0,0,64,64);TEX[i]=toTex(t)}TEX[6]=toTex(hazard);TEX[7]=toTex(nosig);TEX[8]=toTex(exitT);cb()};atlas.src=window.ATLAS}
// ---------- seeded floor generator ----------
let MW=24,MH=16,map,seen,secretAt,exitAt,exitOpen,ents,pickups,projs,P,stats,run,boss,state='title',runSeed=1776;
const qs=new URLSearchParams(location.search),fixedSeed=qs.get('seed')?((+qs.get('seed')|0)||1776):0;
function solid(x,y){x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0}
const isBoss=f=>f%3==0;
const BOSSES=[{n:'CORRUPTED SKULL KING',f:'SKULL KING'},{n:'THE GLITCH WARDEN',f:'WARDEN'},{n:'404 QUEEN',f:'QUEEN 404'},{n:'NULL BARON',f:'BARON NULL'}];
const N4=[[1,0],[-1,0],[0,1],[0,-1]];
function shuffle(a){for(let i=a.length-1;i>0;i--){const j=(rnd()*(i+1))|0;[a[i],a[j]]=[a[j],a[i]]}return a}
function wallTex(x,y){return 1+((x*7+y*13)%7)}
function bfs(g,w,h,sx,sy){const d=new Int16Array(w*h).fill(-1),q=[sy*w+sx];d[q[0]]=0;for(let k=0;k<q.length;k++){const i=q[k],x=i%w,y=(i/w)|0;for(const[dx,dy]of N4){const j=(y+dy)*w+x+dx;if(!g[j]&&d[j]<0){d[j]=d[i]+1;q.push(j)}}}return d}
function genMaze(f){
  const cw=Math.min(15,6+f),ch=Math.min(10,4+((f+1)>>1)),w=cw*2+1,h=ch*2+1,g=new Uint8Array(w*h).fill(1);
  const vis=new Uint8Array(cw*ch),st=[[0,0]];vis[0]=1;g[w+1]=0;
  while(st.length){const[cx,cy]=st[st.length-1];const nb=N4.filter(([dx,dy])=>{const nx=cx+dx,ny=cy+dy;return nx>=0&&ny>=0&&nx<cw&&ny<ch&&!vis[ny*cw+nx]});
    if(!nb.length){st.pop();continue}const[dx,dy]=nb[(rnd()*nb.length)|0],nx=cx+dx,ny=cy+dy;vis[ny*cw+nx]=1;g[(cy*2+1+dy)*w+cx*2+1+dx]=0;g[(ny*2+1)*w+nx*2+1]=0;st.push([nx,ny])}
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)if(g[y*w+x]&&((x&1)^(y&1))&&rnd()<.1)g[y*w+x]=0; // loops
  const nr=2+((rnd()*2)|0);for(let r=0;r<nr;r++){const rw=1+((rnd()*2)|0),rh=1,rx=1+((rnd()*(cw-rw-1))|0),ry=(rnd()*(ch-rh))|0;for(let y=ry*2+1;y<=(ry+rh)*2+1;y++)for(let x=rx*2+1;x<=(rx+rw)*2+1;x++)g[y*w+x]=0}
  return{g,w,h};
}
function buildFloor(){
  const f=run.floor;seed=((runSeed*31+f*7919)%2147483646)+1;
  ents=[];pickups=[];projs=[];boss=null;secretAt=-1;exitOpen=true;
  const hpM=1+.18*(f-1);
  let g,w,h,start,ex,face=0,sec=-1,pocket=-1,cells=[];
  if(isBoss(f)){
    w=21;h=15;g=new Uint8Array(w*h).fill(1);for(let y=3;y<=13;y++)for(let x=1;x<=19;x++)g[y*w+x]=0;
    for(const[x,y]of[[5,5],[15,5],[5,11],[15,11],[10,11]])g[y*w+x]=1;g[w+10]=0;pocket=w+10;sec=2*w+10;
    start=8*w+2;ex=8*w+20;exitOpen=false;
    const bi=((f/3)-1)%BOSSES.length,bm=1+.4*((f/3)-1);
    boss={t:'boss',x:14.5,y:8.5,hp:1300*bm,max:1300*bm,cd:2,sm:5,bite:0,hit:0,awake:false,ph:0,r:.6,vol:0,rage:false,freed:false,name:BOSSES[bi].n,fname:BOSSES[bi].f,dm:bm};ents.push(boss);
    for(const[x,y,t]of[[2,4,'health'],[2,12,'ammo'],[18,4,'ammo'],[18,12,'shells'],[10,8,'health'],[3,8,'ammo']])pickups.push({t,x:x+.5,y:y+.5});
  }else{
    let d;for(let tries=0;tries<20;tries++){cells=[];sec=-1;pocket=-1;
    ({g,w,h}=genMaze(f));start=w+1;
    d=bfs(g,w,h,1,1);let far=start;ex=-1;
    const byD=[];for(let y=1;y<h;y+=2)for(let x=1;x<w;x+=2)if(d[y*w+x]>0)byD.push(y*w+x);byD.sort((a,b)=>d[b]-d[a]);
    for(const c of byD){const fx=c%w,fy=(c/w)|0;for(const[dx,dy]of shuffle(N4.slice())){const j=(fy+dy)*w+fx+dx;if(g[j]){ex=j;break}}if(ex>=0){far=c;break}}
    for(let y=1;y<h;y+=2)for(let x=1;x<w;x+=2){const i=y*w+x;if(i!=start&&i!=far&&d[i]>=0)cells.push(i)}
    const dead=shuffle(cells.filter(i=>d[i]>2&&N4.filter(([dx,dy])=>!g[i+dy*w+dx]).length==1));
    if(dead.length){pocket=dead.shift();const x=pocket%w,y=(pocket/w)|0;for(const[dx,dy]of N4){const j=(y+dy)*w+x+dx;if(!g[j])sec=j}}
    if(sec<0){outer:for(const o of shuffle(cells.filter(i=>d[i]>2)))for(const[dx,dy]of N4){const x=o%w,y=(o/w)|0,wt=(y+dy)*w+x+dx,bx=x+2*dx,by=y+2*dy,bi=by*w+bx;
      if(!g[wt]||bx<1||by<1||bx>w-2||by>h-2||!g[bi])continue;if(N4.every(([ex,ey])=>{const j=(by+ey)*w+bx+ex;return j==wt||g[j]})){g[bi]=0;pocket=bi;sec=wt;break outer}}}
    if(sec>=0)break}
    const sx=1,sy=1;face=!g[sy*w+sx+1]?0:Math.PI/2;
    const open=shuffle(cells.filter(i=>i!=pocket&&d[i]>=5));
    const ne=Math.min(open.length,5+f*2);for(let k=0;k<ne;k++){const i=open[k];const tx=rnd()<Math.min(.45,.2+f*.05);ents.push(tx?{t:'toaster',x:i%w+.5,y:((i/w)|0)+.5,hp:70*hpM,cd:1,hit:0,awake:false,ph:0,r:.32}:{t:'skull',x:i%w+.5,y:((i/w)|0)+.5,hp:30*hpM,cd:0,hit:0,awake:false,ph:rnd()*6,r:.32})}
    const pk=shuffle(cells.filter(i=>i!=pocket&&!open.slice(0,ne).includes(i)));const kinds=['health','ammo','ammo','shells','health','ammo','shells','health'];
    for(let k=0;k<Math.min(pk.length,4+f);k++){const i=pk[k];pickups.push({t:kinds[k%kinds.length],x:i%w+.5,y:((i/w)|0)+.5})}
  }
  MW=w;MH=h;map=new Int8Array(w*h);seen=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(g[i])map[i]=(x>0&&y>0&&x<w-1&&y<h-1&&rnd()<.06)?8:wallTex(x,y)}
  if(ex>=0){exitAt=ex;map[ex]=exitOpen?9:8}
  if(sec>=0){secretAt=sec;map[sec]=wallTex(sec%w,(sec/w)|0)||1;pickups.push({t:'halo',x:pocket%w+.5,y:((pocket/w)|0)+.5})}
  P.x=start%w+.5;P.y=((start/w)|0)+.5;P.a=face;P.cd=0;P.flash=0;P.freedT=0;
  stats={kills:0,total:ents.length,secret:0,glitch:.6};
}
function crew(){try{return JSON.parse(localStorage.getItem('skullz_crew')||'{}')}catch(e){return{}}}
function saveCrew(c){try{localStorage.setItem('skullz_crew',JSON.stringify(c))}catch(e){}}
function crewBonus(){return Math.min(25,Object.keys(crew()).length*5)}
function newRun(){
  runSeed=fixedSeed||((Math.random()*1e9)|0)+1;
  const mh=100+crewBonus();
  P={x:1.5,y:1.5,a:0,hp:mh,maxhp:mh,bul:80,sh:16,w:0,cd:0,flash:0,god:false,dmg:1,rof:1,spd:1,pel:0,leech:0,armor:1,crit:0,pierce:0,sight:false,amul:1,ups:{}};
  run={floor:1,kills:0,secrets:0,freed:[],t0:performance.now()};buildFloor();
}
let AC;function au(){if(!AC){try{AC=new (window.AudioContext||window.webkitAudioContext)()}catch(e){}}if(AC&&AC.state=='suspended')AC.resume();return AC}
function tone(f,d,type='square',v=.08,f2){const a=au();if(!a)return;const o=a.createOscillator(),g=a.createGain(),t=a.currentTime;o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d)}
function noise(d,v=.15,fq=1200){const a=au();if(!a)return;const n=a.createBuffer(1,(a.sampleRate*d)|0,a.sampleRate),ch=n.getChannelData(0);for(let i=0;i<ch.length;i++)ch[i]=(Math.random()*2-1)*(1-i/ch.length);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=n;f.type='lowpass';f.frequency.value=fq;g.gain.value=v;s.connect(f).connect(g).connect(a.destination);s.start()}
const SFX={rifle:()=>{noise(.12,.18,2400);tone(180,.08,'square',.05,60)},shotgun:()=>{noise(.35,.3,900);tone(90,.2,'sawtooth',.08,40)},chain:()=>{noise(.06,.12,3000)},
 hit:()=>tone(880,.05,'square',.04,440),die:()=>{tone(400,.4,'sawtooth',.07,40);noise(.2,.08,4000)},pick:()=>{tone(660,.07,'square',.06);setTimeout(()=>tone(990,.09,'square',.06),70)},
 hurt:()=>tone(140,.18,'sawtooth',.1,70),secret:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.15,'triangle',.08),i*90)),toast:()=>tone(300,.15,'triangle',.06,900),
 orb:()=>tone(520,.18,'sawtooth',.04,160),summon:()=>{tone(80,.4,'sawtooth',.08,300);noise(.3,.08,600)},rage:()=>{tone(60,.8,'sawtooth',.12,30);noise(.6,.2,500)},
 free:()=>[262,330,392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.08),i*120)),
 empty:()=>tone(90,.05,'square',.04),win:()=>[392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.2,'square',.06),i*110))};
// ---------- upgrades ----------
const UPS=[
 {id:'teeth',n:'SHARPER TEETH',d:'+25% DAMAGE',a:P=>P.dmg*=1.25},
 {id:'hands',n:'FAST BONES',d:'+20% FIRE RATE',a:P=>P.rof*=.8},
 {id:'plate',n:'BONE PLATING',d:'+25 MAX HP, HEAL 25',a:P=>{P.maxhp+=25;P.hp=Math.min(P.maxhp,P.hp+25)}},
 {id:'wind',n:'SECOND WIND',d:'HEAL TO FULL',a:P=>P.hp=P.maxhp,ok:P=>P.hp<P.maxhp*.8},
 {id:'step',n:'GHOST STEP',d:'+15% MOVE SPEED',a:P=>P.spd*=1.15,max:3},
 {id:'crumb',n:'EXTRA CRUMBS',d:'SHOTGUN +3 PELLETS',a:P=>P.pel+=3},
 {id:'leech',n:'LEECH CODE',d:'KILLS HEAL 5 HP',a:P=>P.leech+=5},
 {id:'pocket',n:'DEEP POCKETS',d:'+60 BULLETS +15 SHELLS, PICKUPS +50%',a:P=>{P.bul+=60;P.sh+=15;P.amul*=1.5},max:2},
 {id:'shield',n:'HALO SHIELD',d:'TAKE 15% LESS DAMAGE',a:P=>P.armor*=.85,max:3},
 {id:'crit',n:'GLITCH ROUNDS',d:'+15% CHANCE OF 3X CRIT',a:P=>P.crit+=.15,max:3},
 {id:'pierce',n:'MARROW PIERCE',d:'SHOTS PASS THROUGH +1 ENEMY',a:P=>P.pierce++,max:2},
 {id:'sight',n:'CRYSTAL SIGHT',d:'FULL MAP EVERY FLOOR',a:P=>P.sight=true,max:1},
];
let offer=[];
function rollOffer(){const pool=UPS.filter(u=>(P.ups[u.id]||0)<(u.max||9)&&(!u.ok||u.ok(P)));offer=[];while(offer.length<3&&pool.length)offer.push(pool.splice((Math.random()*pool.length)|0,1)[0])}
function pick(i){if(state!='up'||!offer[i])return;const u=offer[i];u.a(P);P.ups[u.id]=(P.ups[u.id]||0)+1;SFX.pick();run.floor++;buildFloor();P.hp=Math.min(P.maxhp,P.hp+10);state='play';show(null);floorMsg();try{cv.requestPointerLock()?.catch?.(()=>{})}catch(_){}}
// ---------- input ----------
const K={};let mouseDown=false,showMap=false,bsod=false,cheat='',touch={mx:0,my:0,turn:0,fire:false};
const WP=[{n:'MARROW RIFLE',cd:.32,amm:'bul',dmg:20,pel:1,spr:0,sfx:'rifle'},{n:'RIB SHOTGUN',cd:.85,amm:'sh',dmg:10,pel:8,spr:.11,sfx:'shotgun'},{n:'HALO CHAINGUN',cd:.085,amm:'bul',dmg:11,pel:1,spr:.03,sfx:'chain'}];
addEventListener('keydown',e=>{const k=e.key.toLowerCase();K[k]=1;if(k=='tab'||k==' '||k.startsWith('arrow'))e.preventDefault();
  if(state=='title'&&(k=='enter'||k==' ')){start();return}if(state=='dead'&&k=='enter'){start();return}
  if(state=='up'){if(k=='1'||k=='2'||k=='3')pick(+k-1);return}if(state=='freed'){if(k=='enter')toUpgrade();return}if(state!='play')return;
  if(k=='1'||k=='2'||k=='3')P.w=+k-1;if(k=='tab'||k=='m')showMap=!showMap;if(k=='b'){bsod=!bsod;msg(bsod?'BSOD MODE: SKULL_IRQL_NOT_LESS_OR_EQUAL':'SIGNAL RESTORED')}
  if(k=='e'||k==' ')use();
  if(/^[a-z0-9]$/.test(k)){cheat=(cheat+k).slice(-8);if(cheat.endsWith('benice')){P.god=!P.god;P.bul=P.sh=999;P.hp=P.maxhp;msg(P.god?'THE UNIVERSE IS WATCHING YOU. SO BE A NICE HUMAN. (GOD ON)':'GOD OFF');SFX.secret()}
   if(cheat.endsWith('letit')){seen.fill(1);showMap=true;msg('LET IT. (FULL MAP)')}if(cheat.endsWith('1776')){P.bul=P.sh=999;msg('$17.76 AMMO DROP')}}});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});
cv.addEventListener('mousedown',e=>{if(state!='play')return;if(document.pointerLockElement!==cv){try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}}mouseDown=true;au()});
addEventListener('mouseup',()=>mouseDown=false);
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&state=='play')P.a+=e.movementX*.0025});
addEventListener('wheel',e=>{if(state=='play')P.w=(P.w+(e.deltaY>0?1:2))%3});
// touch
const isTouch=('ontouchstart' in window)||matchMedia('(pointer:coarse)').matches;
if(isTouch)document.body.classList.add('touch');
(function(){const jz=document.getElementById('joy'),kn=document.getElementById('knob');let jid=null,jx=0,jy=0,lid=null,lx=0;
 const pad=document.getElementById('pad');
 pad.addEventListener('touchstart',e=>{for(const t of e.changedTouches){if(t.clientX<innerWidth/2&&jid===null){jid=t.identifier;jx=t.clientX;jy=t.clientY;jz.style.left=jx-50+'px';jz.style.top=jy-50+'px';jz.style.display='block';kn.style.transform='translate(0,0)'}else if(lid===null){lid=t.identifier;lx=t.clientX}}e.preventDefault()},{passive:false});
 pad.addEventListener('touchmove',e=>{for(const t of e.changedTouches){if(t.identifier===jid){let dx=t.clientX-jx,dy=t.clientY-jy;const l=Math.hypot(dx,dy);if(l>45){dx*=45/l;dy*=45/l}kn.style.transform=`translate(${dx}px,${dy}px)`;touch.mx=dx/45;touch.my=-dy/45}else if(t.identifier===lid){P&&(P.a+=(t.clientX-lx)*.008);lx=t.clientX}}e.preventDefault()},{passive:false});
 const end=e=>{for(const t of e.changedTouches){if(t.identifier===jid){jid=null;touch.mx=touch.my=0;jz.style.display='none'}if(t.identifier===lid)lid=null}};pad.addEventListener('touchend',end);pad.addEventListener('touchcancel',end);
 const bt=(id,dn,up)=>{const b=document.getElementById(id);b.addEventListener('touchstart',e=>{e.preventDefault();au();dn()},{passive:false});b.addEventListener('touchend',e=>{e.preventDefault();up&&up()},{passive:false})};
 bt('bFire',()=>touch.fire=true,()=>touch.fire=false);bt('bUse',()=>state=='play'&&use());bt('bWpn',()=>state=='play'&&(P.w=(P.w+1)%3));bt('bMap',()=>showMap=!showMap);
})();
// ---------- game logic ----------
let msgT=0;function msg(s){const m=document.getElementById('msg');m.textContent=s;msgT=3}
function ray(x,y,dx,dy){let mx=x|0,my=y|0;const ddx=Math.abs(1/dx),ddy=Math.abs(1/dy);let sx,sy,sdx,sdy,side=0;
 if(dx<0){sx=-1;sdx=(x-mx)*ddx}else{sx=1;sdx=(mx+1-x)*ddx}if(dy<0){sy=-1;sdy=(y-my)*ddy}else{sy=1;sdy=(my+1-y)*ddy}
 for(let i=0;i<64;i++){if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}if(mx<0||my<0||mx>=MW||my>=MH)break;if(map[my*MW+mx]>0)return{d:side?sdy-ddy:sdx-ddx,i:my*MW+mx,side}}return{d:99,i:-1,side}}
function los(ax,ay,bx,by){const dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy);return ray(ax,ay,dx/d,dy/d).d>d}
function use(){const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));if(r.d>1.4)return;
 if(r.i===secretAt&&map[r.i]){map[r.i]=0;stats.secret=1;run.secrets++;msg('SECRET FOUND — THE UNIVERSE IS WATCHING');SFX.secret();flash('#FFD400',.15)}
 else if(r.i===exitAt){if(exitOpen)nextFloor();else msg('SEALED. FREE THE '+boss.name+' FIRST.')}}
let fl={c:'#f00',t:0,d:.1};function flash(c,d){fl={c,t:d,d}}
const DM=()=>1+.12*(run.floor-1);
function hurt(n){if(P.god||state!='play'||P.freedT>0)return;P.hp-=n*P.armor;P.hurtT=.25;flash('#ff0030',.12);stats.glitch=Math.min(1.2,stats.glitch+.5);SFX.hurt();if(P.hp<=0){P.hp=0;end()}}
function drop(e){const r=rnd();if(r<.22)pickups.push({t:rnd()<.6?'ammo':'shells',x:e.x,y:e.y});else if(r<.32)pickups.push({t:'health',x:e.x,y:e.y})}
function kill(e){stats.kills++;run.kills++;SFX.die();stats.glitch+=.3;if(P.leech)P.hp=Math.min(P.maxhp,P.hp+P.leech);if(e.t!='boss'&&!e.minion)drop(e);else if(e.minion&&rnd()<.35)pickups.push({t:'ammo',x:e.x,y:e.y})}
function fire(){const w=WP[P.w];if(P[w.amm]<=0){SFX.empty();P.cd=.3;msg('OUT OF AMMO — PRESS 1-3');return}P[w.amm]--;P.cd=w.cd*P.rof;P.flash=.06;SFX[w.sfx]();
 const pel=w.pel+(P.w==1?P.pel:0);
 for(let p=0;p<pel;p++){const a=P.a+(rnd()-.5)*2*w.spr,dx=Math.cos(a),dy=Math.sin(a),wd=ray(P.x,P.y,dx,dy).d;const hits=[];
  for(const e of ents){if(e.hp<=0)continue;const ex=e.x-P.x,ey=e.y-P.y,t=ex*dx+ey*dy;if(t<=0||t>=wd)continue;if(Math.abs(ex*dy-ey*dx)<(e.r||.32))hits.push([t,e])}
  hits.sort((a,b)=>a[0]-b[0]);for(const[,e]of hits.slice(0,1+P.pierce)){const cr=rnd()<P.crit;e.hp-=w.dmg*P.dmg*(cr?3:1);e.hit=.08;e.awake=true;
   if(e.hp<=0){if(e.t=='boss')freeBoss(e);else kill(e)}else if(p==0)SFX.hit()}}}
function summon(b,n){let alive=ents.filter(e=>e.minion&&e.hp>0).length;for(let k=0;k<n&&alive<7;k++){const a=rnd()*6.28,x=b.x+Math.cos(a)*1.4,y=b.y+Math.sin(a)*1.4;if(solid(x,y))continue;
  ents.push({t:'skull',minion:true,x,y,hp:28*b.dm,cd:.4,hit:0,awake:true,ph:rnd()*6,r:.32});stats.total++;alive++}SFX.summon();flash('#ff00c8',.1)}
function freeBoss(b){if(b.freed)return;b.freed=true;b.hp=0;stats.kills++;run.kills++;projs=[];
 for(const e of ents)if(e.minion&&e.hp>0){e.hp=0}
 exitOpen=true;map[exitAt]=9;run.freed.push(b.fname);const c=crew();c[b.fname]=(c[b.fname]||0)+1;saveCrew(c);
 SFX.free();flash('#FFD400',.6);stats.glitch=0;msg(b.fname+' IS FREE — JOINED YOUR CREW');P.freedT=2.2}
function update(dt){
 const sp=(K.shift?4.2:2.9)*P.spd*dt,c=Math.cos(P.a),s=Math.sin(P.a);let f=0,st=0;
 if(K.w||K.arrowup)f++;if(K.s||K.arrowdown)f--;if(K.d)st++;if(K.a)st--;if(K.arrowleft)P.a-=2.4*dt;if(K.arrowright)P.a+=2.4*dt;
 f+=touch.my;st+=touch.mx;const l=Math.hypot(f,st);if(l>1){f/=l;st/=l}
 tryMove(P,P.x+(c*f-s*st)*sp,P.y+(s*f+c*st)*sp,.25);
 P.cd-=dt;P.flash-=dt;P.hurtT=(P.hurtT||0)-dt;if((mouseDown||K.f||K.control||touch.fire)&&P.cd<=0&&P.freedT<=0)fire();
 if(P.freedT>0&&(P.freedT-=dt)<=0){showFreed();return}
 const dm=DM();
 for(const e of ents){if(e.hp<=0)continue;e.hit-=dt;e.cd-=dt;e.ph+=dt*4;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||.01;const sees=d<(e.t=='boss'?18:13)&&los(e.x,e.y,P.x,P.y);
  if(sees&&!e.awake&&e.t=='boss'){msg(e.name+' AWAKENS');SFX.rage()}if(sees)e.awake=true;if(!e.awake)continue;
  if(e.t=='skull'){if(d>.7){const v=(e.minion?2.6:2.3)*dt;tryMove(e,e.x+(dx/d)*v+Math.cos(e.ph)*dy/d*v*.6,e.y+(dy/d)*v-Math.cos(e.ph)*dx/d*v*.6,.25)}else if(e.cd<=0){hurt(8*dm);e.cd=.8}}
  else if(e.t=='toaster'){if(d>3.2||!sees){const v=1.2*dt;tryMove(e,e.x+dx/d*v,e.y+dy/d*v,.3)}if(sees&&e.cd<=0&&d<11){projs.push({x:e.x,y:e.y,vx:dx/d*5.5,vy:dy/d*5.5,dmg:10*dm,T:SPR.toast});e.cd=Math.max(.7,1.4-run.floor*.05)+rnd();SFX.toast()}}
  else{ // boss
   if(e.hp<e.max/2&&!e.rage){e.rage=true;msg(e.name+' ENRAGES!');flash('#ff0040',.35);SFX.rage();stats.glitch=1.2;e.cd=.6;e.sm=1}
   const want=e.rage?3:5.5,v=(e.rage?1.9:1.1)*dt,rad=d>want?1:-.6,sw=Math.sin(e.ph*.3);
   tryMove(e,e.x+(dx/d*rad-dy/d*sw)*v,e.y+(dy/d*rad+dx/d*sw)*v,.5);
   e.bite-=dt;if(d<1.1&&e.bite<=0){hurt(15*e.dm);e.bite=.9}
   if(e.cd<=0){e.vol++;const n=e.rage?9:5,arc=e.rage?1.3:.8,base=Math.atan2(dy,dx),spd=e.rage?6:4.5;
    for(let i=0;i<n;i++){const a=base+(i/(n-1)-.5)*arc;projs.push({x:e.x,y:e.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg:9*e.dm,T:SPR.orb})}
    if(e.rage&&e.vol%3==0)for(let i=0;i<14;i++){const a=i/14*6.283+e.ph;projs.push({x:e.x,y:e.y,vx:Math.cos(a)*3.5,vy:Math.sin(a)*3.5,dmg:7*e.dm,T:SPR.orb})}
    e.cd=e.rage?1.25:2.1;SFX.orb()}
   e.sm-=dt;if(e.sm<=0){summon(e,e.rage?3:2);e.sm=e.rage?6:8.5}}}
 projs=projs.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;if(solid(p.x,p.y))return false;if(Math.hypot(p.x-P.x,p.y-P.y)<.4){hurt(p.dmg);return false}return true});
 pickups=pickups.filter(p=>{if(Math.hypot(p.x-P.x,p.y-P.y)>.5)return true;
  if(p.t=='health'){if(P.hp>=P.maxhp)return true;P.hp=Math.min(P.maxhp,P.hp+25);msg('+25 HEALTH (WARM TOAST)')}else if(p.t=='ammo'){const n=(40*P.amul)|0;P.bul+=n;msg('+'+n+' BULLETS')}else if(p.t=='shells'){const n=(10*P.amul)|0;P.sh+=n;msg('+'+n+' SHELLS')}else{P.hp=Math.min(P.maxhp+100,P.hp+75);P.bul+=80;P.sh+=20;msg('GOLDEN HALO: +75 HP, +AMMO')}
  SFX.pick();flash('#FFD400',.08);return false});
 if(exitOpen&&state=='play'&&P.freedT<=0){const ec=(exitAt%MW)+.5,er=((exitAt/MW)|0)+.5;if(Math.hypot(P.x-ec,P.y-er)<.85)nextFloor()}
 stats.glitch=Math.max(.05,stats.glitch-dt*.5);if(msgT>0&&(msgT-=dt)<=0)document.getElementById('msg').textContent='';fl.t-=dt;
}
function tryMove(o,nx,ny,r){if(!solid(nx+Math.sign(nx-o.x)*r,o.y)&&!solid(nx,o.y+r)&&!solid(nx,o.y-r))o.x=nx;if(!solid(o.x,ny+Math.sign(ny-o.y)*r)&&!solid(o.x+r,ny)&&!solid(o.x-r,ny))o.y=ny}
const bg=new Uint32Array(W*H);for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c;if(y<H/2)c=0xff000000|(((y/(H/2))*14)|0)<<0;else{const f=(y-H/2)/(H/2);c=0xff000000|(((f*40)|0)<<8)|((f*48)|0);if(y%6==0)c=0xff002a33}bg[y*W+x]=c}
const stars=[];for(let i=0;i<70;i++)stars.push([(Math.random()*W)|0,(Math.random()*H*.45)|0,Math.random()]);
function shade(c,f){return(0xff000000|((((c>>>16)&255)*f>>8)<<16)|((((c>>>8)&255)*f>>8)<<8)|(((c&255)*f)>>8))>>>0}
function render(t){
 buf.set(bg);for(const s of stars){const tw=(Math.sin(t*.003+s[2]*40)+1)/2;if(tw>.6)buf[s[1]*W+s[0]]=tw>.92?0xffffffff:Y;}
 const dX=Math.cos(P.a),dY=Math.sin(P.a),pX=-dY*.66,pY=dX*.66;
 for(let x=0;x<W;x++){const cx=2*x/W-1,rx=dX+pX*cx,ry=dY+pY*cx;let mx=P.x|0,my=P.y|0;const ddx=Math.abs(1/rx),ddy=Math.abs(1/ry);let sx,sy,sdx,sdy,side=0,tile=0;
  if(rx<0){sx=-1;sdx=(P.x-mx)*ddx}else{sx=1;sdx=(mx+1-P.x)*ddx}if(ry<0){sy=-1;sdy=(P.y-my)*ddy}else{sy=1;sdy=(my+1-P.y)*ddy}
  while(true){seen[my*MW+mx]=1;if(sdx<sdy){sdx+=ddx;mx+=sx;side=0}else{sdy+=ddy;my+=sy;side=1}tile=map[my*MW+mx];if(tile>0){seen[my*MW+mx]=1;break}}
  const pd=side?sdy-ddy:sdx-ddx;zbuf[x]=pd;let wx=side?P.x+pd*rx:P.y+pd*ry;wx-=Math.floor(wx);let tx=(wx*TS)|0;if((!side&&rx<0)||(side&&ry>0))tx=TS-1-tx;
  const T=TEX[tile-1],lh=H/pd,st=H/2-lh/2,y0=Math.max(0,st|0),y1=Math.min(H,(st+lh)|0),stp=TS/lh;let f=Math.max(50,Math.min(256,280-pd*20));if(side)f=(f*.78)|0;
  if(tile==8&&Math.random()<.02)tx=(tx+((Math.random()*20)|0))&63;
  let tp=(y0-st)*stp;for(let y=y0;y<y1;y++){buf[y*W+x]=shade(T[((tp|0)&63)*TS+tx],f);tp+=stp}}
 // sprites
 const sp=[];for(const e of ents){let T,s,z=0;
  if(e.t=='boss'){T=e.freed?SPR.gold:e.rage?SPR.kingR:SPR.king;s=1.15;z=e.freed?.1+Math.sin(t*.004)*.05:Math.sin(e.ph*.5)*.04}
  else if(e.hp<=0){T=SPR.corpse;s=.6}else if(e.t=='skull'){T=e.minion?SPR.minion:SPR.skull;s=e.minion?.5:.62;z=.25+Math.sin(e.ph)*.06}else{T=SPR.toaster;s=.8}
  sp.push({x:e.x,y:e.y,s,z,T,hit:e.hit>0&&!e.freed});}
 for(const p of pickups)sp.push({x:p.x,y:p.y,s:p.t=='halo'?.5:.38,z:p.t=='halo'?.15+Math.sin(t*.004)*.05:0,T:SPR[p.t]});
 for(const p of projs)sp.push({x:p.x,y:p.y,s:.25,z:.3,T:p.T,glow:1});
 const inv=1/(pX*dY-dX*pY);for(const s of sp){const ox=s.x-P.x,oy=s.y-P.y;s.tx=inv*(dY*ox-dX*oy);s.ty=inv*(-pY*ox+pX*oy)}sp.sort((a,b)=>b.ty-a.ty);
 for(const s of sp){if(s.ty<.15)continue;const scx=(W/2)*(1+s.tx/s.ty),lh=H/s.ty,sh=lh*s.s,bot=H/2+lh/2-s.z*lh,top=bot-sh,x0=scx-sh/2;const f=s.glow?256:Math.max(60,Math.min(256,290-s.ty*20));
  for(let x=Math.max(0,x0|0);x<Math.min(W,(x0+sh)|0);x++){if(s.ty>=zbuf[x])continue;const tx=(((x-x0)*TS/sh)|0)&63;for(let y=Math.max(0,top|0);y<Math.min(H,bot|0);y++){const c=s.T[(((y-top)*TS/sh)|0&63)*TS+tx];if(c)buf[y*W+x]=s.hit?0xffffffff:shade(c,f)}}}
 // datamosh bands (horizontal slices only — no camera shake)
 const g=stats.glitch;if(Math.random()<.05+g*.5){const n=1+((Math.random()*3*(1+g))|0);for(let i=0;i<n;i++){const y0=(Math.random()*H)|0,hh=1+((Math.random()*6)|0),dx=((Math.random()-.5)*30*(.3+g))|0;for(let y=y0;y<Math.min(H,y0+hh);y++){const r=buf.slice(y*W,y*W+W);for(let x=0;x<W;x++){let c=r[(x-dx+W)%W];if(i&1)c=(c&0xff00ff00)|((c&0xff)<<16)|((c>>>16)&0xff);buf[y*W+x]=c}}}}
 if(bsod)for(let i=0;i<buf.length;i++){const c=buf[i],l=((c&255)+((c>>>8)&255)+((c>>>16)&255))/3;buf[i]=(0xff000000|(Math.min(255,90+l)<<16)|((l*.6)<<8)|(l*.5))>>>0}
 ctx.putImageData(img,0,0);
 drawWeapon();
 if(fl.t>0){ctx.globalAlpha=Math.max(0,fl.t/fl.d)*.35;ctx.fillStyle=fl.c;ctx.fillRect(0,0,W,H);ctx.globalAlpha=1}
 if(bsod){ctx.fillStyle='rgba(0,0,170,.55)';ctx.fillRect(40,60,240,52);ctx.fillStyle='#fff';ctx.font='8px monospace';ctx.fillText('A fatal exception 0x1776 has occurred at',48,76);ctx.fillText('SKULLZ:404. The universe is watching you.',48,88);ctx.fillText('Press B to continue being a nice human _',48,100)}
 if(boss&&boss.awake&&!boss.freed){const bw=200,bx=(W-bw)/2,by=24,fr=Math.max(0,boss.hp/boss.max);ctx.fillStyle='rgba(0,0,0,.7)';ctx.fillRect(bx-3,by-11,bw+6,20);
  ctx.fillStyle='#2a0018';ctx.fillRect(bx,by,bw,6);ctx.fillStyle=boss.rage?(t%300<150?'#ff0040':'#ff00c8'):'#ff00c8';ctx.fillRect(bx,by,bw*fr,6);ctx.fillStyle='#00f0ff';ctx.fillRect(bx+bw*fr-1,by,2,6);
  ctx.fillStyle=boss.rage?'#ff3050':'#FFD400';ctx.font='7px monospace';ctx.fillText(boss.name+(boss.rage?' // ENRAGED':''),bx,by-3)}
 if(showMap)drawMap();
 ctx.fillStyle='#00f0ff';ctx.fillRect(W/2-1,H/2,3,1);ctx.fillRect(W/2,H/2-1,1,3);
}
function hand(g,x,y,flip){g.fillStyle='#ecfdff';g.fillRect(x-9,y,18,9);for(let k=0;k<4;k++){g.fillRect(x-9+k*5,y-6,3,7);g.fillStyle='#4a5a66';g.fillRect(x-9+k*5,y-3,3,1);g.fillStyle='#ecfdff'}
 g.fillRect(x+(flip?-13:9),y-2,4,7);g.fillStyle='#00f0ff';g.fillRect(x-9,y+9,18,2);g.fillStyle='#ecfdff';g.fillRect(x-3,y+11,6,12)}
const WC=[0,1,2].map(i=>{const c=mk(110,70),g=c.getContext('2d');g.save();g.translate(55,70);
 if(i==0){g.fillStyle='#111';g.fillRect(-8,-62,16,62);g.fillStyle='#ecfdff';for(let y=-58;y<0;y+=10)g.fillRect(-8,y,16,4);g.fillStyle='#00f0ff';g.fillRect(-4,-68,8,8);hand(g,-16,-22,true)}
 if(i==1){g.fillStyle='#222';g.fillRect(-16,-52,14,52);g.fillRect(2,-52,14,52);g.fillStyle='#000';g.fillRect(-13,-54,8,6);g.fillRect(5,-54,8,6);g.fillStyle='#ecfdff';for(let k=-48;k<-34;k+=4)g.fillRect(-18,k,36,2);g.fillStyle='#6b3a14';g.fillRect(-22,-18,44,18);hand(g,-24,-26,true);hand(g,24,-26,false)}
 if(i==2){g.fillStyle='#333';g.fillRect(-22,-40,44,40);g.fillStyle='#111';for(let k=-15;k<=15;k+=10)g.fillRect(k-3,-66,6,30);g.strokeStyle='#FFD400';g.lineWidth=3;g.beginPath();g.ellipse(0,-58,22,5,0,0,7);g.stroke();g.fillStyle='#00f0ff';g.fillRect(-22,-22,44,6);hand(g,-28,-18,true);hand(g,28,-18,false)}
 g.restore();return c});
function drawWeapon(){const r=P.flash>0?4:0;ctx.drawImage(WC[P.w],W/2-55,H-70+r);if(P.flash>0){const y=[H-74,H-58,H-72][P.w];ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(W/2,y,7,0,7);ctx.fill();ctx.fillStyle='#00f0ff';for(let k=0;k<6;k++){const a=k*1.05+Math.random();ctx.fillRect(W/2+Math.cos(a)*10-2,y+Math.sin(a)*8-2,4,4)}}}
function drawMap(){const s=Math.max(3,Math.min(8,Math.floor(300/MW),Math.floor(170/MH))),ox=(W-MW*s)/2,oy=(H-MH*s)/2-6;ctx.fillStyle='rgba(0,0,0,.82)';ctx.fillRect(ox-6,oy-14,MW*s+12,MH*s+20);ctx.fillStyle='#FFD400';ctx.font='8px monospace';ctx.fillText('AUTOMAP // SKULLZ FLOOR '+run.floor+(isBoss(run.floor)?' // BOSS':''),ox,oy-5);
 for(let y=0;y<MH;y++)for(let x=0;x<MW;x++){const i=y*MW+x;if(!seen[i])continue;const t=map[i];ctx.fillStyle=t==9?'#0f0':t==8?'#f0f':t?'#FFD400':'#2a2400';ctx.fillRect(ox+x*s,oy+y*s,s-(t?0:1),s-(t?0:1))}
 for(const p of pickups)if(seen[(p.y|0)*MW+(p.x|0)]){ctx.fillStyle='#0ff';ctx.fillRect(ox+p.x*s-1,oy+p.y*s-1,2,2)}
 if(boss&&!boss.freed&&boss.awake){ctx.fillStyle='#ff0040';ctx.fillRect(ox+boss.x*s-2,oy+boss.y*s-2,4,4)}
 const px=ox+P.x*s,py=oy+P.y*s;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(px+Math.cos(P.a)*6,py+Math.sin(P.a)*6);ctx.lineTo(px+Math.cos(P.a+2.5)*4,py+Math.sin(P.a+2.5)*4);ctx.lineTo(px+Math.cos(P.a-2.5)*4,py+Math.sin(P.a-2.5)*4);ctx.closePath();ctx.stroke()}
const HERO=draw(g=>skull(g,'hero')),GOLD=draw(g=>skull(g,'gold')),KING=draw(g=>skull(g,'king')),BAD=draw(g=>skull(g,'bad'));
const $=id=>document.getElementById(id);
function face(){const c=$('face'),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.clearRect(0,0,64,64);const low=P.hp<P.maxhp*.3,dx=low&&Math.random()<.3?((Math.random()-.5)*6)|0:0;g.drawImage(HERO,dx,0);
 if(low){g.fillStyle='#ff0040';g.fillRect(22,23,5,4);g.fillRect(38,23,5,4)}if(P.hurtT>0){g.globalAlpha=.4;g.fillStyle='#ff0030';g.fillRect(0,0,64,64);g.globalAlpha=1}}
function hud(){const w=WP[P.w];$('hp').textContent=Math.ceil(P.hp);$('am').textContent=P[w.amm];$('wn').textContent=(P.w+1)+' '+w.n;$('kl').textContent=stats.kills+'/'+stats.total;$('fl').textContent=run.floor+(isBoss(run.floor)?' ☠':'');$('hp').style.color=P.hp<30?'#ff3050':'#00f0ff';face()}
// ---------- flow ----------
function show(id){for(const o of document.querySelectorAll('.ov'))o.style.display=o.id==id?'flex':'none';$('hud').style.display=id?'none':'flex';document.body.classList.toggle('playing',!id);if(id)document.exitPointerLock&&document.exitPointerLock()}
function floorMsg(){if(P.sight)seen.fill(1);msg(isBoss(run.floor)?'FLOOR '+run.floor+' // BOSS: FREE THE '+boss.name:'FLOOR '+run.floor+' // FIND THE EXIT. SOME WALLS ARE SECRETS. (TAB = MAP)')}
function start(){au();newRun();state='play';show(null);floorMsg();try{cv.requestPointerLock()?.catch?.(()=>{})}catch(_){}}
function fmt(ms){const s=(ms/1000)|0;return ((s/60)|0)+':'+String(s%60).padStart(2,'0')}
function nextFloor(){if(state!='play')return;SFX.win();state='up';rollOffer();
 $('uph').innerHTML='FLOOR '+run.floor+'<br>CLEARED<small>PICK ONE UPGRADE · KEYS 1-3</small>';
 $('ups').innerHTML=offer.map((u,i)=>`<button class="card" data-i="${i}"><i>${i+1}</i><b>${u.n}</b><span>${u.d}</span>${P.ups[u.id]?'<em>OWNED x'+P.ups[u.id]+'</em>':''}</button>`).join('');
 for(const b of $('ups').querySelectorAll('.card'))b.addEventListener('click',()=>pick(+b.dataset.i));
 $('ust').textContent=`HP ${Math.ceil(P.hp)}/${P.maxhp} · KILLS ${stats.kills}/${stats.total} · SECRET ${stats.secret?'FOUND':'MISSED'} · NEXT: FLOOR ${run.floor+1}${isBoss(run.floor+1)?' (BOSS)':''}`;show('up')}
function roster(){const c=crew(),k=Object.keys(c);return k.length?k.map(n=>n+(c[n]>1?' x'+c[n]:'')).join(' · '):'NOBODY YET'}
function showFreed(){state='freed';SFX.win();$('frh').innerHTML=boss.fname+'<br>FREED<small>THE GLITCH IS BROKEN · JOINED YOUR CREW</small>';
 $('crew').textContent='CREW: '+roster();$('crb').textContent='CREW BONUS NEXT RUN: +'+crewBonus()+' MAX HP';show('freed')}
function toUpgrade(){if(state!='freed')return;state='play';nextFloor()}
function end(){state='dead';$('ds').innerHTML=`FLOOR ${run.floor} · KILLS ${run.kills} · SECRETS ${run.secrets}<br>FREED THIS RUN: ${run.freed.length?run.freed.join(', '):'NONE'} · TIME ${fmt(performance.now()-run.t0)}`;show('dead')}
for(const b of document.querySelectorAll('[data-start]'))b.addEventListener('click',start);
$('fcont').addEventListener('click',toUpgrade);$('fmenu').addEventListener('click',()=>{state='title';titleCrew();show('title')});
function titleCrew(){$('tcrew').textContent='CREW: '+roster()}
// title art
(function(){const t=$('tart'),g=t.getContext('2d');g.imageSmoothingEnabled=false;function frame(ts){if(state=='title'){g.fillStyle='#000';g.fillRect(0,0,320,200);for(const s of stars){if((Math.sin(ts*.002+s[2]*50)+1)>1.2){g.fillStyle=s[2]>.8?'#fff':'#FFD400';g.fillRect(s[0],s[1]*2,1,1)}}
 g.drawImage(HERO,96,36,128,128);g.drawImage(BAD,6,96,76,76);g.drawImage(KING,238,92,80,80);
 if(Math.random()<.2){const y=(Math.random()*200)|0,h=2+((Math.random()*8)|0);g.drawImage(t,0,y,320,h,((Math.random()-.5)*24)|0,y,320,h)}}requestAnimationFrame(frame)}requestAnimationFrame(frame)})();
(function(){const c=$('fart').getContext('2d');c.imageSmoothingEnabled=false;function fr(ts){if(state=='freed'){c.clearRect(0,0,160,100);c.drawImage(GOLD,40,6+Math.sin(ts*.004)*4,80,80)}requestAnimationFrame(fr)}requestAnimationFrame(fr)})();
// main loop
let last=performance.now(),fpsA=60;function loop(t){const dt=Math.min(.05,(t-last)/1000);last=t;fpsA=fpsA*.95+(1/Math.max(dt,1e-3))*.05;if(state=='play'){update(dt);if(state=='play'||state=='freed'||state=='up'){render(t);hud()}}requestAnimationFrame(loop)}
loadAtlas(()=>{newRun();titleCrew();requestAnimationFrame(loop);$('load').textContent='PRESS ENTER / CLICK START'});
window.TT={get state(){return state},get P(){return P},get ents(){return ents},get boss(){return boss},get run(){return run},get exit(){return{x:exitAt%MW+.5,y:((exitAt/MW)|0)+.5,open:exitOpen}},get secret(){return secretAt<0?null:{x:secretAt%MW,y:(secretAt/MW)|0}},
 get map(){return{w:MW,h:MH,data:map}},start,render,pick,toUpgrade,nextFloor,get offer(){return offer.map(u=>u.n)},get fps(){return fpsA},set showMap(v){showMap=v},seen:()=>seen,use,crew,
 warp(f){run.floor=f;buildFloor();floorMsg()}};
