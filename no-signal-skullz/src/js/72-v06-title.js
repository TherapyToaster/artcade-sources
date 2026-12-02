// ---------- v0.6: animated pixel-chrome logo + in-engine attract loop on the title screen ----------
const RMOTION=matchMedia('(prefers-reduced-motion: reduce)');
// ?card : attract + logo only (used to capture the arcade thumbnail / preview loop)
const CARDMODE=/[?&]card\b/.test(location.search);if(CARDMODE)document.body.classList.add('cardmode');
// chunky 5x7 pixel font (only the glyphs the logo needs)
const LFONT={M:['11...11','111.111','1111111','11.1.11','11...11','11...11','11...11'],R:['11111.','11..11','11..11','11111.','11.11.','11..11','11..11'],
 '.':['..','..','..','..','..','11','11'],T:['111111','..11..','..11..','..11..','..11..','..11..','..11..'],O:['.1111.','11..11','11..11','11..11','11..11','11..11','.1111.'],
 A:['.1111.','11..11','11..11','111111','11..11','11..11','11..11'],S:['.11111','11....','11....','.1111.','....11','....11','11111.'],Y:['11..11','11..11','.1111.','..11..','..11..','..11..','..11..'],
 "'":['11','11','.1','..','..','..','..'],N:['11..11','111.11','111111','11.111','11..11','11..11','11..11'],I:['1111','.11.','.11.','.11.','.11.','.11.','1111'],
 G:['.1111.','11..11','11....','11.111','11..11','11..11','.1111.'],L:['11....','11....','11....','11....','11....','11....','111111'],K:['11..11','11.11.','1111..','111...','1111..','11.11.','11..11'],
 U:['11..11','11..11','11..11','11..11','11..11','11..11','.1111.'],Z:['111111','....11','...11.','..11..','.11...','11....','111111'],' ':['...','...','...','...','...','...','...']};
const LOGO_W=240,LOGO_H=160;
const LOGO=(()=>{const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return[c,g]};
 const textW=(s,k)=>[...s].reduce((a,ch)=>a+(LFONT[ch][0].length+1)*k,-k);
 function mask(s,k){const w=textW(s,k),[c,g]=mk(w,7*k);let x=0;g.fillStyle='#fff';for(const ch of s){const G=LFONT[ch];for(let r=0;r<7;r++)for(let q=0;q<G[r].length;q++)if(G[r][q]=='1')g.fillRect(x+q*k,r*k,k,k);x+=(G[0].length+1)*k}return c}
 function tint(m,col){const[c,g]=mk(m.width,m.height);g.drawImage(m,0,0);g.globalCompositeOperation='source-in';if(typeof col=='function')col(g,m.width,m.height);else{g.fillStyle=col;g.fillRect(0,0,m.width,m.height)}return c}
 // a styled word: dark extrusion, 1px black outline, chrome gradient face, hard specular line
 function word(s,k,stops,ext,depth,spec){const m=mask(s,k),pad=depth+2,[c,g]=mk(m.width+pad*2,m.height+pad*2);
  const E=tint(m,ext),B=tint(m,'#000'),F=tint(m,(g2,w,h)=>{const gr=g2.createLinearGradient(0,0,0,h);for(const[o,cl]of stops)gr.addColorStop(o,cl);g2.fillStyle=gr;g2.fillRect(0,0,w,h);
   if(spec){g2.globalCompositeOperation='source-atop';g2.fillStyle=spec;for(let r=0;r<7;r++)g2.fillRect(0,r*k,w,Math.max(1,k/4|0))}});
  for(let d=depth;d>=1;d--)g.drawImage(E,pad+d,pad+d);for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])g.drawImage(B,pad+dx,pad+dy);
  for(let d=depth;d>=1;d--)if(d==depth)g.drawImage(B,pad+d+1,pad+d+1);g.drawImage(F,pad,pad);return{c,m,pad}}
 const gold=[[0,'#fffbe0'],[.35,'#FFD400'],[.5,'#ffb000'],[.52,'#7a3a00'],[.6,'#ff9a00'],[1,'#ff5a00']];
 const neon=[[0,'#ffffff'],[.3,'#9ff8ff'],[.5,'#00f0ff'],[.52,'#0060a0'],[.65,'#00c8ff'],[1,'#00f0ff']];
 const chrome=[[0,'#ffffff'],[.45,'#e8eef8'],[.5,'#8a90a8'],[.55,'#ffffff'],[1,'#c8d0e0']];
 const A=word("MR. TOASTY'S",2,chrome,'#ff00c8',2),Bw=word('NO SIGNAL',3,neon,'#ff00c8',3,'#ffffff55'),C=word('SKULLZ',5,gold,'#7a2a00',4,'#ffffff44');
 // base composite (text only; skull is drawn live so it can bob)
 const [base,bg]=mk(LOGO_W,LOGO_H),place=(w,y)=>{const x=((LOGO_W-w.c.width)/2)|0;bg.drawImage(w.c,x,y);return{x,y}};
 const yA=50,yB=68,yC=96;const pa=place(A,yA),pb=place(Bw,yB),pc=place(C,yC);
 // butter drips under SKULLZ (deterministic)
 let s=1234;const r=()=>(s=s*16807%2147483647)/2147483647;const drips=[];
 for(let i=0;i<9;i++){const x=pc.x+C.pad+6+((r()*(C.m.width-12))|0),y=pc.y+C.pad+C.m.height-1,l=4+((r()*12)|0);drips.push({x,y,l,ph:r()*6});bg.fillStyle='#000';bg.fillRect(x-1,y,5,l+2);bg.fillStyle='#ffb000';bg.fillRect(x,y,3,l);bg.fillStyle='#fff7a0';bg.fillRect(x,y,1,l-1);bg.fillStyle='#ffb000';bg.fillRect(x-1,y+l-2,5,3)}
 // little toast + crystal-skull sparkles beside MR. TOASTY'S
 const toast=(x,y)=>{bg.fillStyle='#000';bg.fillRect(x-1,y-1,12,12);bg.fillStyle='#c47a2c';bg.fillRect(x,y+2,10,8);bg.fillRect(x+1,y,8,3);bg.fillStyle='#ffd88a';bg.fillRect(x+2,y+3,6,5);bg.fillStyle='#FFD400';bg.fillRect(x+3,y+4,3,2)};
 toast(pa.x-12,yA+3);toast(pa.x+A.c.width+1,yA+3);
 const sil=(col)=>tint(base,col),CY=sil('#00f0ff'),MG=sil('#ff00c8');
 // glow: soft halo built from offset copies (no ctx.filter, works on Safari)
 const [glow,gg]=mk(LOGO_W,LOGO_H);gg.globalAlpha=.08;for(let d=1;d<=6;d++)for(const[dx,dy]of[[-d,0],[d,0],[0,-d],[0,d],[-d,-d],[d,d],[-d,d],[d,-d]])gg.drawImage(sil('#FFD400'),dx,dy);
 const [scan,sg]=mk(LOGO_W,LOGO_H);sg.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<LOGO_H;y+=2)sg.fillRect(0,y,LOGO_W,1);
 const textMask=tint(base,'#fff');return{base,CY,MG,glow,scan,textMask,drips,skullY:2}})();
// draw one logo frame. t = ms since reveal start; opts: {still, shades}
function drawLogo(g,t,o={}){const W2=LOGO_W,H2=LOGO_H,still=o.still,soft=o.shades;g.clearRect(0,0,W2,H2);g.imageSmoothingEnabled=false;
 const rev=still?1:Math.min(1,t/1500),R=Math.random;
 // periodic glitch burst: ~0.18s every 3.2-5.5s (seeded by time bucket so it looks irregular)
 const cyc=4300,ph=(t%cyc),bucket=(t/cyc)|0,burst=!still&&rev>=1&&ph<(soft?60:180)&&bucket%3!=2;
 const pulse=still?.7:.55+.35*Math.sin(t*.004);g.globalAlpha=pulse*rev;g.drawImage(LOGO.glow,0,0);g.globalAlpha=1;
 // skull (Mr. Toasty: ACID cap + gold shades) drops in, then bobs
 const sp=still?1:Math.min(1,Math.max(0,(t-250)/700)),ease=1-Math.pow(1-sp,3),bob=still?0:Math.sin(t*.0032)*2.5;
 if(sp>0){const sy=LOGO.skullY-(1-ease)*52+bob+(sp<1?0:0);g.globalAlpha=sp<1?Math.min(1,sp*2):1;g.drawImage(HERO,(W2-40)/2|0,sy|0,40,40);g.globalAlpha=1}
 const split=still?1:soft?(burst?2:0):(rev<1?2+(1-rev)*10:burst?3+R()*4:1+Math.max(0,Math.sin(t*.0021))*0.8);
 if(rev<1){// glitch-in reveal: bands of the logo snap in with jitter and heavy RGB split
  const bands=14,bh=Math.ceil(H2/bands);for(let b=0;b<bands;b++){const th=((b*7919)%bands)/bands;if(rev<th*.85)continue;const j=(1-rev)*(R()-.5)*60|0,y=b*bh;
   g.globalCompositeOperation='screen';g.drawImage(LOGO.CY,0,y,W2,bh,j-split|0,y,W2,bh);g.drawImage(LOGO.MG,0,y,W2,bh,j+split|0,y,W2,bh);g.globalCompositeOperation='source-over';
   if(R()<rev)g.drawImage(LOGO.base,0,y,W2,bh,j,y,W2,bh)}
  for(let i=0;i<(1-rev)*30;i++){g.fillStyle=R()<.5?'#fff':R()<.5?'#00f0ff':'#ff00c8';g.fillRect(R()*W2|0,R()*H2|0,1+R()*18|0,1)}
 }else{g.globalCompositeOperation='screen';g.globalAlpha=.85;g.drawImage(LOGO.CY,-split|0,0);g.drawImage(LOGO.MG,split|0,0);g.globalAlpha=1;g.globalCompositeOperation='source-over';
  if(burst){for(let i=0,n=3+(R()*4|0);i<n;i++){const y=R()*H2|0,h=2+(R()*10|0),dx=((R()-.5)*(soft?6:26))|0;g.drawImage(LOGO.base,0,y,W2,h,dx,y,W2,h)}
   g.drawImage(LOGO.base,0,0);if(!soft&&R()<.5){const y=R()*H2|0;g.globalCompositeOperation='difference';g.fillStyle='#fff';g.fillRect(0,y,W2,2+(R()*4|0));g.globalCompositeOperation='source-over'}}
  else g.drawImage(LOGO.base,0,0);
  // chrome glint sweeping across the letters every ~4s
  if(!still){const gx=((t%4000)/4000)*(W2+160)-80;if(gx>-40&&gx<W2+40){const[c2,g2]=LOGO.tmp||(LOGO.tmp=(()=>{const c=document.createElement('canvas');c.width=W2;c.height=H2;return[c,c.getContext('2d')]})());
   g2.clearRect(0,0,W2,H2);g2.globalCompositeOperation='source-over';g2.drawImage(LOGO.textMask,0,0);g2.globalCompositeOperation='source-in';g2.fillStyle='rgba(255,255,255,.75)';g2.beginPath();g2.moveTo(gx,0);g2.lineTo(gx+10,0);g2.lineTo(gx-30,H2);g2.lineTo(gx-40,H2);g2.fill();
   g.drawImage(c2,0,0)}}
  // a butter droplet falling from a drip now and then
  if(!still)for(const d of LOGO.drips){const k=((t*.001+d.ph)%3)/3;if(k<.5){const yy=d.y+d.l+k*2*14;g.globalAlpha=1-k*2;g.fillStyle='#ffb000';g.fillRect(d.x,yy|0,3,3);g.globalAlpha=1}}}
 g.drawImage(LOGO.scan,0,0)}
// mount on the title overlay
const LOGOV=(()=>{const c=$('tlogo');if(!c)return null;const g=c.getContext('2d');let t0=performance.now(),done=false;
 const fit=()=>{const dpr=devicePixelRatio||1,av=Math.min(innerWidth*.94,innerHeight*(CARDMODE?.62:.42)*1.5,CARDMODE?2400:960)*dpr,k=Math.max(1,Math.floor(av/LOGO_W));c.style.width=(k*LOGO_W/dpr)+'px';c.style.height=(k*LOGO_H/dpr)+'px'};fit();addEventListener('resize',fit);
 function frame(ts){if(state=='title'){const still=RMOTION.matches;if(!(still&&done)){drawLogo(g,ts-t0,{still,shades:shadesOn});done=true}}requestAnimationFrame(frame)}requestAnimationFrame(frame);
 return{replay(){t0=performance.now();},finish(){t0=performance.now()-1600},canvas:c,draw:(t,o)=>drawLogo(g,t,o)}})();

// ---------- attract loop: a scripted in-engine flythrough behind the title menu ----------
// Plays only on the title screen, muted (no audio before or during the demo), skippable by any key/tap,
// never touches meta/unlocks (start() makes a brand-new run), and is disabled for prefers-reduced-motion (one still frame instead).
const ATTRACT=(()=>{
 const SC=[{f:2,cap:'15 FLOORS',w:0,mode:'run'},{f:5,cap:'8 WEAPONS',w:1,w2:2,mode:'fight'},{f:4,cap:'FIND THE SECRETS',w:0,mode:'secret'},{f:8,cap:'COLLECT SKULLZ',w:3,skz:12,mode:'screen'},{f:11,cap:'BUY TOAST ARMOR',w:6,armor:1,mode:'run'},{f:3,cap:'5 COTY BOSSES',w:2,boss:1,mode:'boss'}];
 const DUR=4300;let on=false,skipped=false,si=-1,st=0,path=[],pk=0,idleT=0,lastIn=performance.now(),frames=0,buildMs=[];
 const capEl=()=>$('tcap');
 function setCap(s){const e=capEl();if(!e)return;e.textContent=s;e.classList.remove('in');void e.offsetWidth;e.classList.add('in')}
 // v0.7.1: human-like camera. The BFS cell route is smoothed into a corner-cutting curve (Chaikin), the camera rides it with
 // varying speed (accelerates, eases into corners, backpedals when a foe pops out), strafes/circle-strafes in fights, and the
 // view is a damped spring (slight overshoot + settle) that looks ahead around corners, wanders a little, and flick-aims at foes.
 let curve=[],clen=[],L=0,cs=0,cv=0,lat=0,av=0,bt=0,dist=0,backT=0,seenFoe=null,aimOff=0,orbitA=0,phase=0,flags={},bobPx=0;
 function bfsFrom(start,block){const w=MW,h=MH,prev=new Int32Array(w*h).fill(-1),seen=new Uint8Array(w*h),q=[start];seen[start]=1;
  for(let k=0;k<q.length;k++){const c=q[k];for(const d of[1,-1,w,-w]){const j=c+d;if(j<0||j>=w*h||seen[j]||map[j]||block.has(j))continue;seen[j]=1;prev[j]=c;q.push(j)}}return{q,prev,seen}}
 function route(B,to){const p=[];for(let c=to;c!=-1;c=B.prev[c])p.unshift(c);return p}
 function smooth(cells){const w=MW;let pts=cells.map(c=>[c%w+.5,((c/w)|0)+.5]);
  for(let it=0;it<3;it++){if(pts.length<3)break;const o=[pts[0]];for(let i=0;i<pts.length-1;i++){const a=pts[i],b=pts[i+1];o.push([a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75])}o.push(pts[pts.length-1]);pts=o}
  curve=pts.filter(p=>!solid(p[0],p[1]));if(curve.length<2)curve=[[P.x,P.y],[P.x+Math.cos(P.a)*.01,P.y+Math.sin(P.a)*.01]];
  clen=[0];for(let i=1;i<curve.length;i++)clen.push(clen[i-1]+Math.hypot(curve[i][0]-curve[i-1][0],curve[i][1]-curve[i-1][1]));L=clen[clen.length-1]}
 function at(s){s=Math.max(0,Math.min(L,s));let lo=0,hi=clen.length-1;while(hi-lo>1){const m=(lo+hi)>>1;if(clen[m]<=s)lo=m;else hi=m}const a=curve[lo],b=curve[hi]||a,seg=(clen[hi]-clen[lo])||1,k=(s-clen[lo])/seg;return[a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k]}
 function heading(s){const a=at(s-.15),b=at(s+.15);return Math.atan2(b[1]-a[1],b[0]-a[0])}
 function scene(i){si=i%SC.length;const S=SC[si];const t0=performance.now();MUTE=true;if(flags&&flags.lg){flags.lg.style.opacity=''}
  try{run.floor=S.f;run.special=null;shopCtx=null;buildFloor();
   if(boss&&!S.boss){run.floor=S.f+1;buildFloor()}
   P.god=true;P.w=S.w;for(const k of['bul','sh','cell','rk'])P[k]=999;P.at=S.armor?2:0;P.ap=S.armor?50:0;
   const w=MW,block=new Set(props.filter(p=>p.D.solid).map(p=>((p.y|0)*w+(p.x|0))));let B=bfsFrom((P.y|0)*w+(P.x|0),block),cells=null;flags={};
   if(S.mode=='secret'&&MAIN_SEC>=0&&ART_POCKET>=0){const oc=GAL?GAL.out:MAIN_SEC-(ART_POCKET-MAIN_SEC);if(B.seen[oc]){const r=route(B,oc);cells=r.slice(Math.max(0,r.length-(GAL?4:6)));flags.secret=oc}}
   if(S.mode=='screen'){for(const[c,Sp]of WSPEC)if(Sp.screen&&B.seen[Sp.face]){const r=route(B,Sp.face);if(r.length>=5){cells=r.slice(Math.max(0,r.length-8));flags.screen=c;break}}}
   if(S.mode=='boss'&&boss){flags.boss=1;orbitA=Math.atan2(P.y-boss.y,P.x-boss.x);const R=3.4;P.x=boss.x+Math.cos(orbitA)*R;P.y=boss.y+Math.sin(orbitA)*R;if(solid(P.x,P.y)){P.x=boss.x+Math.cos(orbitA)*2.2;P.y=boss.y+Math.sin(orbitA)*2.2}
    P.a=Math.atan2(boss.y-P.y,boss.x-P.x)+.9;boss.awake=true;cells=[(P.y|0)*w+(P.x|0)]}
   if(!cells){const far=B.q[Math.min(B.q.length-1,Math.max(14,(B.q.length*.6)|0))];cells=route(B,far).slice(0,22)}
   if(cells.length&&!flags.boss){const c0=cells[0];P.x=c0%w+.5;P.y=((c0/w)|0)+.5}
   smooth(cells.length>1?cells:[cells[0],cells[0]]);
   // clear the stage: no stray enemies along the route (only the staged ones below)
   if(!flags.boss){const near=e=>curve.some(p=>Math.hypot(p[0]-e.x,p[1]-e.y)<6.5);for(const e of ents)if(e.t!='boss'&&e.hp>0&&near(e)){e.x=e.hx=-50;e.y=e.hy=-50;e.hp=0;e.gone=1}ents=ents.filter(e=>!e.gone)}
   // stage action along the route: two floor enemies a few metres ahead (off the line a bit), Skullz to grab in passing
   if(!flags.boss){const live=ents.filter(e=>e.hp>0&&e.t!='boss');let n=0;for(const e of live){if(n>=(S.mode=='fight'?3:2)||flags.secret||flags.screen)break;const p=at(Math.min(L-.5,3.2+n*3.4));if(!p)break;
     const hd=heading(Math.min(L-.5,3.2+n*3.4)),side=(n%2?1:-1)*.28;let x=p[0]-Math.sin(hd)*side,y=p[1]+Math.cos(hd)*side;if(solid(x,y)){x=p[0];y=p[1]}e.x=e.hx=x;e.y=e.hy=y;e.awake=false;n++}
    for(let k=0;k<(S.skz||5);k++){const s=1+k*(L-1.5)/Math.max(1,(S.skz||5)),p=at(s),hd=heading(s),o=Math.sin(k*1.7)*.22;const x=p[0]-Math.sin(hd)*o,y=p[1]+Math.cos(hd)*o;if(!solid(x,y))pickups.push({t:'skz',v:k%5==4?5:1,x,y})}}
   if(!flags.boss)P.a=heading(.2)+(Math.random()-.5)*.5;
   cs=0;cv=flags.boss?0:1.2;lat=0;av=0;backT=0;seenFoe=null;aimOff=0;phase=Math.random()*6;dist=0;
  }finally{MUTE=on}
  buildMs.push(performance.now()-t0);st=0;setCap(S.cap)}
 const ang=a=>Math.atan2(Math.sin(a),Math.cos(a));
 function tick(t,rdt){if(!on)return;const dt=Math.min(rdt,.05);st+=dt*1000;if(st>DUR||si<0)scene(si+1);const S=SC[si];
  const w=MW,prevState=state;MUTE=true;state='play';const T=st/1000;
  try{let foe=null,fd=8;for(const e of ents){if(e.hp<=0||(e.t=='boss'&&!flags.boss)||(e.t=='boss'&&e.freed))continue;const ed=Math.hypot(e.x-P.x,e.y-P.y);if(ed<fd&&los(P.x,P.y,e.x,e.y)){fd=ed;foe=e}}
   if(foe&&foe!==seenFoe){seenFoe=foe;backT=foe.t=='boss'||flags.backed?0:.3;flags.backed=1;aimOff=(Math.random()<.5?-1:1)*(.12+Math.random()*.1);if(S.w2&&st>DUR*.35)P.w=S.w2}
   if(!foe)seenFoe=null;aimOff*=Math.exp(-dt*5);backT-=dt;
   let desired;
   if(flags.boss&&boss){// circle-strafe around the boss, facing it
    orbitA+=dt*.55;const R=3.2+Math.sin(T*1.3)*.4;let nx=boss.x+Math.cos(orbitA)*R,ny=boss.y+Math.sin(orbitA)*R;if(!solid(nx,ny)){P.x+=(nx-P.x)*Math.min(1,dt*3);P.y+=(ny-P.y)*Math.min(1,dt*3)}
    desired=Math.atan2(boss.y-P.y,boss.x-P.x)+aimOff;cv=1}
   else{// speed: cruise with a little rhythm, ease into corners, slow in fights, brief backpedal when a foe pops out, ease to a drift at the end
    const turn=Math.abs(ang(heading(cs+.9)-heading(cs+.05)));let vt=2.5+.45*Math.sin(T*1.1+phase)-Math.min(1.1,turn*1.3);
    if(foe)vt=fd<2.2?.6:1.5;if(backT>0)vt=-.9;
    if(flags.secret!=null&&!flags.opened){const left=L-cs;vt=Math.min(vt,.35+left*1.2)}
    if(L-cs<1.2&&!flags.opened)vt=Math.min(vt,.25+(L-cs)*.8);
    cv+=(vt-cv)*Math.min(1,dt*(vt<cv?3.2:2.2));cs=Math.max(0,Math.min(L,cs+cv*dt));
    // strafe: side-to-side in fights, a lazy drift otherwise (only where the wall allows)
    const lt=foe?Math.sin(T*2.6+phase)*.3:Math.sin(T*.7+phase)*.07;lat+=(lt-lat)*Math.min(1,dt*4);
    const p=at(cs),hd=heading(cs);let x=p[0]-Math.sin(hd)*lat,y=p[1]+Math.cos(hd)*lat;if(solid(x,y)||solid(x+.18,y)||solid(x-.18,y)||solid(x,y+.18)||solid(x,y-.18)){x=p[0];y=p[1];lat*=.5}
    if(!(flags.opened&&GAL)){dist+=Math.hypot(x-P.x,y-P.y);P.x=x;P.y=y}
    const la=at(cs+1.5);desired=Math.hypot(la[0]-P.x,la[1]-P.y)>.3?Math.atan2(la[1]-P.y,la[0]-P.x):hd;
    desired+=.07*Math.sin(T*1.3+phase)+.035*Math.sin(T*2.9);
    if(foe)desired=Math.atan2(foe.y-P.y,foe.x-P.x)+aimOff;
    // v0.7 beats: open the secret wall, step in and admire the painting / stop and watch the wall screen
    if(flags.secret!=null){const sc=MAIN_SEC;if(!flags.opened&&L-cs<(GAL?.7:.35)){if(map[sc]&&!OPENING.has(sc)){OPENING.set(sc,.001);run.secrets++;stats.found=(stats.found||0)+1;flash('#FFD400',.12);gib(sc%w+.5,((sc/w)|0)+.5,['#FFD400','#fff','#8a7a60'],16,.1,1.2)}flags.opened=1;flags.ot=T}
     if(GAL){const ax=GAL.dx+.5,ay=GAL.y1+1;if(!flags.opened&&L-cs<1.8)desired=Math.atan2(((sc/w)|0)+.5-P.y,sc%w+.5-P.x);
      if(flags.opened){if(!flags.rev){flags.rev=1;galReveal(false);const lg=CARDMODE&&$('tlogo');if(lg){lg.style.transition='opacity .6s';lg.style.opacity='.12';flags.lg=lg}}desired=Math.atan2(ay-P.y,ax-P.x)+.04*Math.sin(T*1.1);if(T-flags.ot>.5){const tx=ax,ty=GAL.y1-1,k=Math.min(1,dt*1.05);P.x+=(tx-P.x)*k;P.y+=(ty-P.y)*k}}}
     else if(flags.opened){desired=Math.atan2(((ART_POCKET/w)|0)+.5-P.y,ART_POCKET%w+.5-P.x);if(T-flags.ot>.75&&!map[sc]){const tx=sc%w+.5,ty=((sc/w)|0)+.5;P.x+=(tx-P.x)*Math.min(1,dt*1.3);P.y+=(ty-P.y)*Math.min(1,dt*1.3)}}}
    if(flags.screen!=null&&L-cs<2.2){const c=flags.screen;desired=Math.atan2(((c/w)|0)+.5-P.y,c%w+.5-P.x)+.05*Math.sin(T*1.7)}}
   // the view: damped spring (slight overshoot + settle); stiffer while flick-aiming
   const err=ang(desired-P.a),K=foe?150:55,C=foe?17:10.5;av+=(K*err-C*av)*dt;P.a+=av*dt;
   if(foe&&Math.abs(err)<.07&&P.cd<=0)fire();
   for(const k of['bul','sh','cell','rk'])P[k]=999;P.hp=P.maxhp;
   // the demo never takes doors, opens the shop, or frees a boss
   const ea=exitAt,ia=insiderAt,ca=cursedAt;exitAt=insiderAt=cursedAt=-1;for(const q of props)if(q.D.vendor)q.cool=true;if(boss&&boss.hp>0)boss.hp=Math.max(boss.hp,boss.max*.6);
   try{update(dt)}finally{exitAt=ea;insiderAt=ia;cursedAt=ca}P.moving=Math.abs(cv)>.4;
   bt+=dt*Math.abs(cv);bobPx=flags.boss?Math.sin(T*6)*1:Math.sin(bt*5.2)*1.4*Math.min(1,Math.abs(cv)/2);
  }catch(e){console.warn('attract',e)}finally{state=prevState}
  if(state!='title'){end();return}
  render(t,dt);if(bobPx){const b=Math.round(bobPx);if(b)ctx.drawImage(ctx.canvas,0,b)}if(S.boss)bossTease(st/DUR);if(st<220)cut(1-st/220);const vis=!!(S.boss||S.armor||S.skz);if(strip){strip.style.visibility=vis?'visible':'hidden';if(vis)drawStrip(S,st/DUR)}frames++}
 // the Coty boss tease: black silhouettes sliding in with glowing eyes
 const SIL=(()=>{const o={};for(const k of['fat','toasty','trig','blankey','nit']){const s=COTY_ART[k],c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle='#07000c';g.fillRect(0,0,c.width,c.height);o[k]=c}return o})();
 // scene cut: a burst of TV static (also hides the floor-build hitch)
 function cut(k){const R=Math.random;ctx.globalAlpha=Math.min(1,k*1.2);for(let i=0;i<90;i++){const v=(R()*255)|0;ctx.fillStyle=R()<.08?(R()<.5?'#00f0ff':'#ff00c8'):`rgb(${v},${v},${v})`;ctx.fillRect(0,(R()*H)|0,W,1+((R()*3)|0))}ctx.globalAlpha=1}
 const rim=(src,col)=>{const c=document.createElement('canvas');c.width=src.width+4;c.height=src.height+4;const g=c.getContext('2d');const t=document.createElement('canvas');t.width=src.width;t.height=src.height;const tg=t.getContext('2d');tg.drawImage(src,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle=col;tg.fillRect(0,0,t.width,t.height);
  for(const[dx,dy]of[[-1,0],[1,0],[0,-1],[0,1],[-2,0],[2,0],[0,-2],[0,2]])g.drawImage(t,2+dx,2+dy);g.drawImage(SIL0[src.__k]||src,2,2);return c};
 const SIL0={};for(const k in SIL){SIL[k].__k=k;SIL0[k]=SIL[k]}const RIM={};for(const k in SIL)RIM[k]=rim(SIL[k],k=='nit'?'#00f0ff':'#ff00c8');
 const eyes=(g,x,y,s,i)=>{if(((performance.now()/120)|0)%7!=i){g.fillStyle='#ff0040';g.fillRect((x+s*.37)|0,(y+s*.42)|0,Math.max(2,s/20)|0,Math.max(1,s/32)|0);g.fillRect((x+s*.56)|0,(y+s*.42)|0,Math.max(2,s/20)|0,Math.max(1,s/32)|0)}};
 // engine: big rim-lit silhouettes at the screen edges (outside the logo column)
 function bossTease(p){if(p<.42)return;const k=Math.min(1,(p-.42)/.3),ks=['fat','toasty','trig','blankey'];ctx.fillStyle=`rgba(40,0,30,${.45*k})`;ctx.fillRect(0,0,W,H);
  ks.forEach((n,i)=>{const s=58,x=(i<2?4+i*44:W-62-(3-i)*44)+(1-k)*(i<2?-140:140),y=58+(i%2)*26+Math.sin(performance.now()*.003+i)*2;ctx.globalAlpha=k;ctx.drawImage(RIM[n],x|0,y|0,s+4,s+4);eyes(ctx,x+2,y+2,s,i);ctx.globalAlpha=1})}
 // caption strip (in the menu flow, so it shows on phones too): a tiny animated sticker per scene
 const strip=$('tsil'),sg=strip&&strip.getContext('2d');if(sg)sg.imageSmoothingEnabled=false;
 function drawStrip(S,p){if(!sg)return;sg.clearRect(0,0,strip.width,strip.height);const now=performance.now();
  if(S.boss){['fat','toasty','trig','blankey','nit'].forEach((n,i)=>{const kk=Math.min(1,Math.max(0,p*5-i*.4));if(kk<=0)return;const y=2+(1-kk)*30+Math.sin(now*.004+i)*1.5;sg.globalAlpha=kk;sg.drawImage(RIM[n],4+i*31,y|0,30,30);eyes(sg,6+i*31,y+2,26,i);sg.globalAlpha=1})}
  else if(S.armor){sg.drawImage(MRTOASTY,4,1+Math.sin(now*.005)*1.5,30,30);for(let i=0;i<4;i++){const b=Math.abs(Math.sin(now*.006+i))*6;sg.drawImage(GOLD,44+i*28,6-b|0,24,24)}}
  else if(S.skz){for(let i=0;i<6;i++){const ph=((now*.0015+i*.17)%1),b=Math.abs(Math.sin(ph*Math.PI))*14;sg.drawImage(GOLD,4+i*26,14-b|0,22,22)}}}
 function still(){// reduced motion: one quiet frame of floor 1, no movement
  MUTE=true;try{run.floor=2;buildFloor();P.god=true;const ps=state;state='play';try{render(1000,.016)}finally{state=ps}}finally{MUTE=false}setCap('15 FLOORS · 8 WEAPONS · 5 COTY BOSSES')}
 function begin(){if(state!='title')return;skipped=false;lastIn=performance.now();document.body.classList.add('attract');if(RMOTION.matches){on=false;still();return}on=true;MUTE=true;si=-1;st=DUR+1}
 function end(){on=false;MUTE=false;if(flags&&flags.lg)flags.lg.style.opacity='';if(strip)strip.style.visibility='hidden';document.body.classList.remove('attract');const e=capEl();if(e)e.textContent=''}
 function skip(){if(!on&&skipped)return;skipped=true;lastIn=performance.now();end();ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);LOGOV&&LOGOV.finish()}
 // resume after 40s idle on the title
 setInterval(()=>{if(state=='title'&&skipped&&!on&&performance.now()-lastIn>40000)begin()},2000);
 return{tick,begin,end,skip,get st(){return st},get on(){return on},get scene(){return si},get cap(){return si>=0?SC[si].cap:''},get frames(){return frames},get buildMs(){return buildMs},get flags(){return flags},get L(){return L},get cs(){return cs},poke(){lastIn=performance.now()},SC}})();
// any key (except Enter/Space, which start a run) or a tap on empty title space skips the intro
addEventListener('keydown',e=>{if(state=='title'){const k=e.key.toLowerCase();if(k!='enter'&&k!=' ')ATTRACT.skip();else ATTRACT.poke()}},true);
(()=>{const T=$('title');const h=e=>{if(state!='title')return;if(e.target.closest('button,a,summary,details,input'))return;ATTRACT.skip()};T.addEventListener('pointerdown',h)})();
