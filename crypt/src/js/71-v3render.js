// ---- v0.3 render helpers: props, pickups, telegraphs, alarm lighting, speech bubbles, lore terminals, HUD gear, new bosses + intro card ----
function drawPuddle3(p){const a=Math.min(1,p.t/30);if(p.crumb){bx.globalAlpha=.8*a;for(let i=0;i<3;i++){bx.fillStyle=i%2?'#ff8a00':'#d88a2a';bx.fillRect(hd(p.x-3+i*2.5),hd(p.y-1+((i*7+GS.t>>3)%2)),1,1)}if(GS.t%8<4){bx.fillStyle='#ffd400';bx.fillRect(hd(p.x),hd(p.y-2),.5,.5)}}
 else{const s=SPR[p.name];if(s){bx.globalAlpha=.45*a;bx.drawImage(GS.t%4<2?s.red:s.cyn,hd(p.x-s.w/2),hd(p.y-3-s.h/2),s.w,s.h)}}bx.globalAlpha=1}
function drawMarks(run){for(const e of run.ents){if(!e.boss||!e.mark)continue;const ms=Array.isArray(e.mark)?e.mark:[e.mark];for(const m of ms){if(m.t!=null&&m.t<=0)continue;const pul=.3+.2*Math.sin(GS.t*.5);
 bx.globalAlpha=pul;bx.fillStyle='#ff2045';bx.beginPath();bx.ellipse(m.x,m.y,m.r,m.r*.7,0,0,TAU);bx.fill();bx.globalAlpha=.9;bx.strokeStyle='#ff2045';bx.lineWidth=.5;bx.beginPath();bx.ellipse(m.x,m.y,m.r,m.r*.7,0,0,TAU);bx.stroke();bx.globalAlpha=1}}}
function drawPick3(p,bob,lights){if(p.t=='portal'){const f=(GS.t>>3)%2;spr('portal_'+f,p.x,p.y,false,{split:GS.t%30<4?2:0});lights.push({x:p.x,y:p.y,r:40,col:p.back!=null?'#00f0ff':'#48e070',ga:.3});
  const s=p.back!=null?'BACK TO THE CRYPT':'SUSPICIOUS LINK';text5o(bx,s,p.x-text5w(s)/2,p.y+12,'#48e070');return}
 if(p.t=='blank'){shadow(p.x,p.y+4,3);spr('pk_blank',p.x,p.y+bob*.5);lights.push({x:p.x,y:p.y,r:16,col:'#f6d36b',ga:.15});return}
 const W=WEAPONS[p.id];shadow(p.x,p.y+5,6);spr('w_'+p.id,p.x,p.y-3+bob,false,{alpha:p.cool>0&&GS.t%8<4?.5:1});lights.push({x:p.x,y:p.y,r:22,col:W.col,ga:.18});if(GS.t%50<5)spr('sparkle',p.x+6,p.y-7+bob,false,{alpha:.8})}
function drawProp(p,lights){if(p.flash>0)p.flash--;const j=p.jit>0?(p.jit--,(FX()-.5)*1.5):0;const name=p.k=='table'&&p.flip?'p_tableF':'p_'+p.k;const s=SPR[name];
 shadow(p.px,p.py+7,7);spr(name,p.px+j,p.k=='vend'?p.py-5:p.py-1,false,{flash:p.flash>0});
 if(p.k=='screen'){const fr=STATIC[((GS.t>>2)+p.x)%4];bx.drawImage(fr,0,0,fr.width,fr.height,hd(p.px-6),hd(p.py-6),12,7);lights.push({x:p.px,y:p.py-3,r:18,col:'#9fe8ff',ga:.12})}
 if(p.k=='vend')lights.push({x:p.px,y:p.py-4,r:24,col:'#ff2045',ga:.14});if(p.k=='terminal')lights.push({x:p.px,y:p.py-4,r:20,col:'#48e070',ga:.16});
 if(p.k=='barrel'&&p.hp<4&&GS.t%10<5){bx.fillStyle='#ff2045';bx.fillRect(hd(p.px-.5),hd(p.py-12),1,2)}}
// alarm lighting: boss rooms + arena lockdowns get rotating red beacons and a pulsing red wash while hostiles are alive
function alarmOn(R){const run=GS.run;if(R.kind=='boss')return run.ents.some(e=>e.boss&&!e.dead&&e.st!='intro');return R.arena&&!R.cleared}
function alarmLights(R,lights){if(!alarmOn(R))return;const a=GS.t*.08;for(const[x,y]of[[22,10],[RPW-22,10]]){lights.push({x,y,r:40,a:.9,col:'#ff2045',ga:.35});lights.push({x:x+Math.cos(a)*50,y:y+30+Math.sin(a)*30,r:46,a:.5,col:'#ff2045',ga:.2})}
 for(const L of lights)if(L.col&&L.col!='#ff2045'&&GS.t%97<3)L.a=.2} // power flicker
function alarmOverlay(R){if(!alarmOn(R)||!SAVE.set.light)return;const k=.06+.06*Math.max(0,Math.sin(GS.t*.12));bx.globalAlpha=k;bx.fillStyle='#ff0030';bx.fillRect(TILE,TILE,RPW-2*TILE,RPH-2*TILE);bx.globalAlpha=1;
 for(const x of[22,RPW-22]){bx.fillStyle=INK;bx.fillRect(x-3,6,6,5);bx.fillStyle=GS.t%20<10?'#ff2045':'#8a0f25';bx.fillRect(x-2,7,4,3);bx.fillStyle='#ffffff';bx.fillRect(x-1,7,1,1)}}
function drawEbul3(b){if(b.delay>0){const k=1-b.delay/40;bx.globalAlpha=.4+.5*k;bx.strokeStyle=b.col;bx.lineWidth=.5;bx.beginPath();bx.arc(b.x,b.y,b.r+2*(1-k),0,TAU);bx.stroke();bx.globalAlpha=1;return false}
 if(b.lob){const k=1-b.life/(b.T||40),z=Math.sin(k*Math.PI)*28;shadow(b.x,b.y+2,3);bx.save();bx.translate(hd(b.x),hd(b.y-z));bx.rotate(b.spin);bx.fillStyle=INK;bx.fillRect(-4,-4,8,8);bx.fillStyle='#e0a050';bx.fillRect(-3.5,-3.5,7,7);bx.fillStyle='#f6d36b';bx.fillRect(-2.5,-2.5,5,5);bx.restore();return true}
 if(b.kind=='brick'){bx.fillStyle=INK;bx.fillRect(b.x-4.5,b.y-3,9,6);bx.fillStyle=b.col;bx.fillRect(b.x-4,b.y-2.5,8,5);bx.fillStyle='#ff8a00';bx.fillRect(b.x-4,b.y-2.5,8,1);return true}
 if(b.kind=='z'){text5o(bx,'Z',b.x-2,b.y-2,'#9be7ff');return true}return false}
function drawBubbles(run){for(const e of run.ents){if(e.dead||!e.say)continue;const s=e.say.s,w=text5w(s,.5)+4,x=clamp(e.x-w/2,TILE,RPW-TILE-w),y=e.y-e.r-15-Math.min(3,e.say.t*.3);const a=Math.min(1,(80-e.say.t)/12);bx.globalAlpha=a;
 bx.fillStyle=INK;bx.fillRect(x-.5,y-.5,w+1,5);bx.fillStyle='#ffffff';bx.fillRect(x,y,w,4);bx.fillRect(clamp(e.x,x+1,x+w-2),y+4,1,1.5);text5(bx,s,x+2,y+.75,'#111',.5);bx.globalAlpha=1}}
function drawLore(run){const P=run.P;const t=liveProps().find(p=>p.k=='terminal'&&Math.hypot(p.px-P.x,p.py-P.y)<26);if(!t)return;const s=LORE[run.room.lore||0];const words=s.split(' ');const lines=[''];for(const w of words){if((lines[lines.length-1]+' '+w).length>36)lines.push(w);else lines[lines.length-1]=(lines[lines.length-1]+' '+w).trim()}
 const h=lines.length*7+6,w=Math.max(...lines.map(l=>text5w(l)))+8,x=(RPW-w)/2,y=RPH-TILE-h-4;bx.fillStyle='rgba(2,14,6,.92)';bx.fillRect(x,y,w,h);bx.fillStyle='#48e070';bx.fillRect(x,y,w,.5);bx.fillRect(x,y+h-.5,w,.5);
 lines.forEach((l,i)=>text5(bx,l,x+4,y+3+i*7,'#48e070'));if(GS.t%30<15)bx.fillRect(x+4+text5w(lines[lines.length-1])+2,y+3+(lines.length-1)*7,3,5)}
function drawGear(P,g){let x=g.x;for(let i=0;i<Math.min(6,P.blanks);i++){spr('pk_blank_s',x+3,g.y+4);x+=7}if(P.blanks>6){text5s(bx,'+'+(P.blanks-6),x,g.y+2,'#f6d36b');x+=14}
 x+=3;if(P.wpn){const W=WEAPONS[P.wpn];spr('w_'+P.wpn,x+6,g.y+4);text5s(bx,P.ammo,x+14,g.y+2,P.ammo<5?'#ff2045':W.col);x+=14+text5w(String(P.ammo))+4}
 const rc=P.rollCd>0?P.rollCd/Math.round(40*P.rollCdMul):0;if(x+14<g.x+g.w){bx.fillStyle='rgba(255,255,255,.12)';bx.fillRect(x,g.y+6,12,2);bx.fillStyle=rc?'#888':'#48e070';bx.fillRect(x,g.y+6,12*(1-rc),2);text5(bx,'ROLL',x,g.y,'#888',.5)}}
function drawBoss3(e,lights){const D=BOSS3[e.boss],name=e.boss+'_'+bossFrame3(e),s=SPR[name];if(!s)return;
 if(e.lane){const L=e.lane;bx.save();bx.beginPath();bx.rect(TILE,TILE,RPW-2*TILE,RPH-2*TILE);bx.clip();bx.translate(L.x,L.y);bx.rotate(L.a);bx.globalAlpha=.16+.12*Math.sin(GS.t*.6);bx.fillStyle='#ff2045';bx.fillRect(0,-e.r,320,e.r*2);bx.globalAlpha=.75;
  const off=(GS.t*2)%18;for(let i=20+off;i<300;i+=18){bx.beginPath();bx.moveTo(i,-4);bx.lineTo(i+6,0);bx.lineTo(i,4);bx.lineTo(i+3,0);bx.fill()}bx.restore();bx.globalAlpha=1}
 const al=e.alpha??1,fl=e.boss=='blank'?Math.sin(GS.t*.06)*3-2:0;shadow(e.x,e.y+26,22*(e.boss=='insider'?1.2:1)*(.5+al*.5));const jit=e.st=='stun'?(FX()-.5)*2:0,dx=hd(e.x-32+jit),dy=hd(e.y-36+fl);
 bx.globalAlpha=al;if(e.st=='intro'&&GS.t%6<3||e.splitT>3){const o=e.st=='intro'?3:1.5;bx.globalAlpha=.7*al;bx.drawImage(s.red,dx-o,dy,64,64);bx.drawImage(s.cyn,dx+o,dy,64,64);bx.globalAlpha=al}
 const q=e.sq>0?e.sq/7*.06:0;bx.drawImage(e.face<0&&e.boss!='insider'?s.f:s.c,dx-q*32,dy+q*64,64*(1+q),64*(1-q));if(e.flash>2){bx.globalAlpha=.55*al;bx.drawImage(s.wh,dx,dy,64,64)}bx.globalAlpha=1;
 lights.push({x:e.x,y:e.y-8,r:56,a:.8,col:D.col,ga:.2});
 if(e.st=='stun')for(let i=0;i<4;i++){const a=GS.t*.12+i*TAU/4;miniSkull(bx,hd(e.x+Math.cos(a)*16-3),hd(e.y-40+Math.sin(a)*3),'#ffd400')}}
// boss intro card: letterbox bars slide in, name with RGB split + tear lines, subtitle, a big glitched portrait
function drawBossIntro(){const I=GS.bossIntro;if(!I)return;I.t++;const T=I.t,dur=120;if(T>dur||I.e.dead){GS.bossIntro=null;return}const e=I.e,B=BOSSES[e.boss];const k=Math.min(1,T/10,(dur-T)/12);
 const bh=26*k;bx.fillStyle='#000';bx.fillRect(0,0,LW,bh);bx.fillRect(0,LH-bh,LW,bh);bx.fillStyle='#ff2045';bx.fillRect(0,bh-.5,LW,.5);bx.fillRect(0,LH-bh,LW,.5);
 bx.globalAlpha=k*.55;bx.fillStyle='#000';bx.fillRect(0,LH/2-26,LW,52);bx.globalAlpha=k;
 const portrait=SPR[(e.v==null?e.boss:'fat'+e.v)+'_'+(e.v==null?'a':'a')];if(portrait){const px=LW*.12+(1-k)*-60;bx.globalAlpha=.6*k;bx.drawImage(portrait.red,px-3,LH/2-40,80,80);bx.drawImage(portrait.cyn,px+3,LH/2-40,80,80);bx.globalAlpha=k;bx.drawImage(portrait.c,px,LH/2-40,80,80)}
 const nm=B.name,x0=LW*.12+84,sc=text5w(nm,2)<=LW-x0-6?2:text5w(nm,1.5)<=LW-x0-6?1.5:1,w=text5w(nm,sc),x=Math.max(x0,(LW-w)/2)+(1-k)*80,y=LH/2-12,j=T<14||T%37<3?(FX()-.5)*6:0;
 text5(bx,nm,x+j+1.5,y,'#ff2bd6',sc);text5(bx,nm,x+j-1.5,y,'#00f0ff',sc);text5(bx,nm,x+j,y,'#ffffff',sc);
 text5s(bx,B.sub,x,y+15,'#ffd400');text5s(bx,'"'+B.intro+'"',x,y+24,'#ff8ac0');
 if(SAVE.set.fx&&(T<16||T%37<4)){for(let i=0;i<5;i++){const yy=FX()*LH,h=1+FX()*4;bx.fillStyle=FX()<.5?'rgba(255,43,214,.35)':'rgba(0,240,255,.35)';bx.fillRect(0,yy,LW,h)}GS.ca=Math.max(GS.ca,6)}bx.globalAlpha=1}
