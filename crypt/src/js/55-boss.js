// ---- boss: FAT COTY (floor 1) / FAT COTY XL "Second Helping" (floor 2) ----
// Moves: food volley (aimed spread), RAM (red warning lane -> charge; hits a wall -> stunned, takes 2x damage), nugget waves at
// 70/40/15% HP (max 6 minions out), phase 2 below 50%: soda geyser rings + faster everything. XL starts with phase-2 moves.
function makeBoss(id,x,y){const B=BOSSES[id];if(B.v==null)return makeBoss3(id,x,y);return{boss:id,v:B.v,t:'boss',x,y,r:17,hp:B.hp,max:B.hp,st:'intro',stt:110,cd:80,flash:0,face:1,vx:0,vy:0,waves:[.7,.4,.15],ph:B.v?2:1,anim:0,lane:null}}
function bossDefeated(e){const run=GS.run,R=run.room,B=BOSSES[e.boss];SAVE.stats.boss++;SAVE.bossKills[e.boss]=(SAVE.bossKills[e.boss]||0)+1;banner(B.name+' DEFEATED',B.die,'#ffd400',160);GS.bossIntro=null;SFX.roar();shake(14);GS.glitch=30;GS.ca=16;
 for(const o of run.ents)if(!o.boss&&!o.dead){o.dead=true;burst(o.x,o.y,'#ff2bd6',8)}run.ebul=[];
 dropCoin(e.x,e.y,8+FX.int(5));const it=(()=>{const avail=run.pool.filter(k=>!run.used.has(k));const k=avail.length?FX.pick(avail):'crust';run.used.add(k);return k})();
 run.picks.push({t:'item',id:it,x:RPW/2-36,y:RPH/2+18,ped:1});
 if(R.secretBoss){run.picks.push({t:'portal',back:R.back,x:RPW/2+36,y:RPH/2+18});run.picks.push({t:'wpn',id:FX.pick(WEAPON_IDS),x:RPW/2,y:RPH/2+30})}
 else run.picks.push({t:'trap',x:RPW/2+36,y:RPH/2+18});
 const unl=Object.keys(ITEMS).find(k=>ITEMS[k].by==e.boss);if(unl&&!SAVE.relics.includes(unl)){SAVE.relics.push(unl);run.unlocks.push(ITEMS[unl].name);setTimeout(()=>{if(GS.run!==run||GS.mode!='play')return;banner('RELIC UNLOCKED',ITEMS[unl].name+' JOINS THE ITEM POOL','#ff2bd6',150);SFX.secret()},2800)}
 if(e.boss=='insider'&&!SAVE.skinOwn.includes('mono')){SAVE.skinOwn.push('mono');run.unlocks.push('NO SIGNAL SKIN')}
 if(e.boss=='toasty'&&!R.secretBoss)setTimeout(()=>GS.run===run&&GS.mode=='play'&&banner('YOU BEAT THE CRYPT','TAKE THE GLITCH HOLE TO BANK 100% OF YOUR GOLD','#00f0ff',220),5800);
 save();stopSong();setTimeout(()=>{if(GS.run===run&&!run.over)playSong('f'+run.floor)},3000)}
function updateBoss(e){if(e.v==null)return updateBoss3(e);const run=GS.run,P=run.P,xl=e.v==1;e.anim++;if(e.flash>0)e.flash--;const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1;e.face=dx>0?1:-1;
 const hpf=e.hp/e.max;if(hpf<.5&&e.ph<2){e.ph=2;banner('PHASE 2','FINAL BITE','#ff2045',90);SFX.roar();shake(10);GS.ca=14}
 if(e.waves.length&&hpf<e.waves[0]){e.waves.shift();const n=xl?4:3;let alive=run.ents.filter(o=>o.t=='nugget'&&!o.dead).length;for(let i=0;i<n&&alive<6;i++,alive++){let x=e.x,y=e.y;for(let k=0;k<8;k++){const a=i*TAU/n+k*.8,tx=clamp(e.x+Math.cos(a)*26,24,RPW-24),ty=clamp(e.y+Math.sin(a)*20,24,RPH-24);if(!boxHit(tx,ty,5,false)){x=tx;y=ty;break}}const m=spawnEnemy('nugget',x,y);m.wake=20}
  floatText(e.x,e.y-34,'NUGGET TIME','#c8862a');SFX.warn()}
 switch(e.st){
  case'intro':if(e.stt==110){bossIntro(e);SFX.roar();GS.glitch=24;GS.ca=14}if(--e.stt<=0){e.st='idle';e.cd=50}break;
  case'idle':{const sp=(e.ph>1?.55:.4)*(xl?1.15:1);const want=d>70?1:d<45?-1:.2;moveBody(e,dx/d*sp*want,dy/d*sp*want*.7,false,false);
   if(--e.cd<=0){const r=FX();if(r<(e.ph>1?.4:.35)){e.st='aim';e.stt=xl?40:52;const a=Math.atan2(dy,dx);e.lane={a,x:e.x,y:e.y};SFX.warn()}
    else if(e.ph>1&&r<.68){e.st='soda';e.stt=0;e.k=0}else{e.st='throw';e.stt=0;e.k=0}}break}
  case'throw':{if(e.stt++%(xl?18:24)==0){const n=xl?5:3,a=Math.atan2(dy,dx);for(let i=0;i<n;i++){const aa=a+(i-(n-1)/2)*.22;ebullet(e.x+e.face*14,e.y-4,Math.cos(aa)*1.7,Math.sin(aa)*1.7,{r:4,col:FX()<.5?'#c8862a':'#ff2045',kind:'food'})}SFX.shoot(.5);e.k++}
   if(e.k>=(e.ph>1?3:2)){e.st='idle';e.cd=e.ph>1?55:80}break}
  case'aim':{const L=e.lane;L.a+=clamp(angDiff(L.a,Math.atan2(dy,dx)),-.02,.02);L.x=e.x;L.y=e.y;if(--e.stt<=0){e.st='ram';e.cx=Math.cos(L.a);e.cy=Math.sin(L.a);e.lane=null;SFX.slam()}break}
  case'ram':{const sp=(xl?4.4:3.8);const hit=moveBody(e,e.cx*sp,e.cy*sp,false,false);if(e.anim%2==0)run.parts.push({x:e.x-e.cx*20,y:e.y+10,vx:-e.cx,vy:-e.cy,life:16,col:FX()<.5?'#ffd400':'#ff2045',s:2});
   if(Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r)hurtPlayer(2,e);
   if(hit){e.st='stun';e.stt=xl?70:90;shake(12);SFX.slam();burst(e.x+e.cx*18,e.y+e.cy*12,'#b9b2a2',20,2.5);floatText(e.x,e.y-36,'BONK','#ffd400');
    if(e.ph>1){for(let i=0;i<10;i++){const a=i*TAU/10;ebullet(e.x,e.y,Math.cos(a)*1.4,Math.sin(a)*1.4,{col:'#c8862a',kind:'food'})}}}break}
  case'stun':if(--e.stt<=0){e.st='idle';e.cd=40}break;
  case'soda':{if(e.stt++%26==0){const n=xl?14:12,off=e.k*.13;for(let i=0;i<n;i++){const a=i*TAU/n+off;ebullet(e.x+12,e.y-18,Math.cos(a)*1.25,Math.sin(a)*1.25,{col:'#f8387f',r:3,kind:'soda'})}SFX.shoot(.4);e.k++}
   if(e.k>=(xl?4:3)){e.st='idle';e.cd=70}break}}
 if(e.st!='intro'&&e.st!='ram'&&Math.hypot(P.x-e.x,P.y-e.y)<e.r+P.r-3)hurtPlayer(1,e)}
