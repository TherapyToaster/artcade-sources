// ---------- audio ----------
const SFX={rifle:()=>{noise(.12,.2,2400);tone(180,.08,'square',.06,60);tone(60,.1,'sine',.12,30)},shotgun:()=>{noise(.35,.34,900);tone(90,.22,'sawtooth',.09,40);tone(50,.2,'sine',.18,25)},chain:()=>{noise(.06,.13,3000);tone(70,.05,'sine',.06,40)},
 rail:()=>{tone(1800,.3,'sawtooth',.06,120);noise(.25,.2,5000);tone(55,.35,'sine',.2,25)},
 hit:()=>tone(880,.05,'square',.04,440),crit:()=>{tone(1400,.08,'square',.06,700);tone(2200,.06,'triangle',.05)},
 kill:(n,el)=>{const p=Math.min(8,n);tone(110,.18,'sine',.22,35);noise(.16,.14,1800+p*300);tone(500+p*90,.12,'square',.05,250+p*60);if(el){tone(70,.5,'sawtooth',.12,30);setTimeout(()=>tone(1320,.18,'triangle',.07),60)}},
 die:()=>{tone(400,.4,'sawtooth',.07,40);noise(.2,.08,4000)},boom:()=>{noise(.4,.3,700);tone(80,.35,'sine',.22,25)},
 pick:()=>{tone(660,.07,'square',.06);setTimeout(()=>tone(990,.09,'square',.06),70)},bone:()=>tone(1500+Math.random()*400,.05,'triangle',.04,2400),
 hurt:()=>{tone(140,.18,'sawtooth',.12,70);tone(45,.2,'sine',.16,30)},secret:()=>[523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.15,'triangle',.08),i*90)),toast:()=>tone(300,.15,'triangle',.06,900),
 orb:()=>tone(520,.18,'sawtooth',.04,160),summon:()=>{tone(80,.4,'sawtooth',.08,300);noise(.3,.08,600)},rage:()=>{tone(60,.8,'sawtooth',.12,30);noise(.6,.2,500)},
 free:()=>[262,330,392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.25,'triangle',.08),i*120)),buy:()=>{tone(880,.06,'square',.06);setTimeout(()=>tone(1320,.12,'square',.06),60)},
 curse:()=>{tone(200,.6,'sawtooth',.1,50);noise(.5,.15,400)},tele:()=>{tone(2000,.2,'sine',.06,200);noise(.15,.1,6000)},
 empty:()=>tone(90,.05,'square',.04),
 // v0.4
 knife:()=>{noise(.08,.12,5000);tone(900,.06,'triangle',.04,300)},smg:()=>{noise(.05,.12,3600);tone(240,.04,'square',.04,90)},launcher:()=>{noise(.25,.2,600);tone(160,.25,'sawtooth',.07,60)},
 zap:()=>{tone(2400,.12,'sawtooth',.05,300);noise(.12,.12,7000)},weapon:()=>[196,262,330,392,523].forEach((f,i)=>setTimeout(()=>tone(f,.14,'square',.07),i*60)),
 armor:()=>{tone(520,.08,'triangle',.07);setTimeout(()=>tone(780,.12,'triangle',.07),60);setTimeout(()=>tone(1560,.1,'sine',.04),120)},
 skz:c=>{const f=1200*Math.pow(1.06,Math.min(18,c));tone(f,.06,'triangle',.05);setTimeout(()=>tone(f*1.5,.07,'sine',.035),35)},
 chest:()=>{noise(.15,.1,900);[392,523,659,784,1046].forEach((f,i)=>setTimeout(()=>tone(f,.12,'triangle',.06),80+i*55))},crate:()=>{noise(.18,.25,1400);tone(120,.1,'square',.06,60)},
 vendor:()=>[659,784,988].forEach((f,i)=>setTimeout(()=>tone(f,.1,'square',.05),i*80)),spike:()=>{tone(1800,.04,'square',.04,900);noise(.05,.08,6000)},
 bark:()=>tone(300+Math.random()*500,.08,'square',.035,150+Math.random()*200),mimic:()=>{tone(90,.4,'sawtooth',.12,40);noise(.3,.2,500)},
 amb:k=>{if(k=='drip')tone(1800+Math.random()*900,.06,'sine',.03,900);else if(k=='hum')tone(60,.8,'sine',.03,61);else if(k=='glitch'){noise(.08,.04,6000);tone(3000,.03,'square',.012)}else if(k=='oven'){noise(.6,.035,300)}else if(k=='rain')noise(.9,.03,2500);else tone(80,.5,'sine',.02,70)},
 crackle:()=>noise(.04,.03,3000),win:()=>[392,523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>tone(f,.2,'square',.06),i*110))};
// ---------- juice ----------
let hs=0;const isTouch=(navigator.maxTouchPoints>0)||matchMedia('(pointer:coarse)').matches||(('ontouchstart' in window)&&matchMedia('(hover:none)').matches);
let shakeOn=meta().shake!==0;
function shake(a){if(!shakeOn)return;P.shake=Math.min(isTouch?1.8:3.2,Math.max(P.shake,a*.55))}
function hitStop(t){hs=Math.max(hs,t)}
function gib(x,y,cols,n,z0=.35,sp=2.2){if(parts.length>420)parts.splice(0,n);for(let i=0;i<n;i++){const a=rnd()*6.283,v=.6+rnd()*sp;parts.push({x,y,z:z0+rnd()*.2,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:1.5+rnd()*3.2,c:hexABGR(cols[(rnd()*cols.length)|0]),l:.8+rnd()*.9,sz:1+((rnd()*2.2)|0)})}}
function pop(x,y,s,c='#FFD400'){pops.push({x,y,z:.7,s,c,l:.8})}
let msgT=0;function msg(s){const m=$('msg');m.textContent=s;msgT=3}
let fl={c:'#f00',t:0,d:.1};let shadesOn=meta().shades===1;function flash(c,d){fl={c,t:shadesOn?d*.4:d,d}}
const DM=()=>(1+.12*(run.floor-1))*(run.mean?1.5:1);
// ---------- damage ----------
function hurt(n,src){if(P.god||state!='play'||P.freedT>0)return;n*=P.armor*(FL.dmgTaken||1)*(src=='proj'&&synOn('radiant')?.75:1);
  if(P.shield>0){const a=Math.min(P.shield,n);P.shield-=a;n-=a;flash('#FFD400',.1);if(P.shield<=0)msg('YOUR YELLOW BLANKEY IS GONE');if(n<=0){SFX.hit();return}}
  if(P.ap>0&&P.at){const a=Math.min(P.ap,n*ARMOR[P.at].abs);P.ap-=a;n-=a;if(a>0&&Math.random()<.5)gib(P.x+Math.cos(P.a)*.5,P.y+Math.sin(P.a)*.5,['#c8862a','#e8b860',ARMOR[P.at].col],4,.4,1);if(P.ap<=0){P.ap=0;msg('YOUR '+ARMOR[P.at].n+' CRUMBLED');P.at=0}}
  P.hp-=n;if(P.hp>0&&P.hp<P.maxhp*.25&&!P.lowMsg){P.lowMsg=1;msg('IM LOSING MY HEAD OVER HERE.')}P.calm=0;P.hurtT=.3;
  flash('#ff0030',.16);stats.glitch=Math.min(1.2,stats.glitch+.5);SFX.hurt();shake(2+n*.08);
  if(P.hp<=0){if(P.revive>0){P.revive--;P.hp=P.maxhp*.5;flash('#FFD400',.6);hitStop(.3);msg('SAINTED: THE HALO REVIVES YOU');SFX.free();projs=[]}else{P.hp=0;end()}}}
function damage(e,amt,o={}){if(e.hp<=0)return;if(e.prop){if(!e.D.hp)return;e.hp-=amt;e.hit=.08;if(e.hp<=0)breakProp(e);return}
  if(e.t=='boss'){const ph=e.B.phases[e.phase||0];
    if(e.shielded){e.hit=.04;if(Math.random()<.3)pop(e.x,e.y,'BLANKEY\'D','#FFD400');return}
    if(ph.mask&&e.mask=='comedy'){e.hp=Math.min(e.max,e.hp+amt*.5);if(Math.random()<.35)pop(e.x,e.y,'+'+(amt*.5|0)+' HA HA','#FFD400');e.hit=.04;return}
    if(ph.mask&&e.mask=='tragedy')amt*=1.5;
    if(e.B.trig){e.trigM=(e.trigM||0)+1;if(e.trigM>=e.B.trig){e.trigM=0;trigBurst(e)}}}
  if(o.crit&&perk('trigger')){P.trigM=(P.trigM||0)+1;if(P.trigM>=6){P.trigM=0;msg('HAIR TRIGGER! (TRIGGERED COTY BURST)');for(const n of ents)if(n.hp>0&&n!=e&&!(n.t=='boss'&&n.freed)&&Math.hypot(n.x-P.x,n.y-P.y)<6)setTimeout(()=>damage(n,40),0);flash('#ff4fd8',.2);shake(3)}}e.hp-=amt;e.hit=.08;e.awake=true;if(o.crit)pop(e.x,e.y,'CRIT '+(amt|0),'#ff00c8');else if(amt>=60)pop(e.x,e.y,''+(amt|0),'#00f0ff');
  if(e.hp<=0){if(e.t=='boss')bossDown(e);else kill(e,o)}}
function nearest(x,y,r,skip){let b=null,bd=r;for(const e of ents){if(e.hp<=0||e==skip||e.t=='boss'&&e.freed)continue;const d=Math.hypot(e.x-x,e.y-y);if(d<bd){bd=d;b=e}}return b}
function blast(x,y,r,dmg,depth){gib(x,y,['#ff5a00','#FFD400','#fff','#ff0040'],16,.3,3.5);SFX.boom();shake(2.5);for(const e of ents)if(e.hp>0&&Math.hypot(e.x-x,e.y-y)<r)damage(e,dmg,{depth:depth+1});for(const q of props)if(q.D.hp&&q.hp>0&&Math.hypot(q.x-x,q.y-y)<r)setTimeout(()=>damage(q,dmg),40);lightPulse(x,y,255,150,40,4,220,.35)}
function dropBones(e,n){if(FL.curse)n*=2;if(run.mean)n*=2;while(n>0){const v=n>=25&&rnd()<.3?25:n>=5&&rnd()<.4?5:1;n-=v;pickups.push({t:'skz',x:e.x+(rnd()-.5)*.6,y:e.y+(rnd()-.5)*.6,v})}}
// small Skullz: the currency. combo = pickups chained within .6s (rising chime)
let skzCombo=0,skzT=0;function gainSkullz(n,p){P.bones+=n;run.bonesTotal+=n;skzCombo=skzT>0?skzCombo+1:0;skzT=.6;SFX.skz(skzCombo);if(n>=5&&p)pop(p.x,p.y,'+'+n+' SKULLZ',n>=25?'#00f0ff':'#FFD400');if(p)gib(p.x,p.y,['#fff','#FFD400'],3,.2,.8)}
// props: crates drop loot, butter barrels explode, chests open (or bite)
function breakProp(q){if(q.broken)return;q.broken=true;q.hp=0;const x=q.x,y=q.y;run.crates=(run.crates||0)+1;
 lights=lights.filter(L=>L.src!==q); // its glow goes out
 if(q.D.crt){SFX.zap&&SFX.zap();shake(1.2);gib(x,y,['#00f0ff','#ffffff','#80dcff','#FFD400'],22,.35,3);pop(x,y,'NO SIGNAL','#00f0ff');lightPulse(x,y,80,220,255,3,200,.25);for(let k=0;k<2+((rnd()*3)|0);k++)pickups.push({t:'skz',v:1,x:x+(rnd()-.5)*.5,y:y+(rnd()-.5)*.5});return}
 if(q.D.boom){gib(x,y,['#FFD400','#fff7a0','#ff5a00','#fff'],26,.3,3.5);pop(x,y,'BUTTER BOOM','#FFD400');blast(x,y,2.1,60,1);if(Math.hypot(x-P.x,y-P.y)<1.7)hurt(14,'proj')}
 else{SFX.crate();shake(1.5);gib(x,y,['#8a5020','#6b3a14','#e3b303'],18,.3,2.4);const r=rnd();if(r<.55)for(let k=0;k<2+((rnd()*4)|0);k++)pickups.push({t:'skz',v:1,x:x+(rnd()-.5)*.5,y:y+(rnd()-.5)*.5});else if(r<.75)pickups.push({t:rnd()<.5?'ammo':'shells',x,y});else if(r<.85&&!FL.noHealth)pickups.push({t:'health',x,y});else if(r<.95)pickups.push({t:'crumbs',x,y});else pickups.push({t:P.owned.includes(6)?'rockets':'cells',x,y})}}
function openChest(q){if(q.opened)return;q.opened=true;run.chests=(run.chests||0)+1;
 if(q.mimic){q.gone=true;const m=spawnEnemy('mimic',q.x,q.y,{awake:true,elite:run.floor>6?ELITE_MODS[1]:false});stats.total++;msg('MIMIC! IT WAS NEVER FREE LOOT');SFX.mimic();shake(4);flash('#ff0040',.2);gib(q.x,q.y,['#7a4410','#ff0040'],16,.4,2);return}
 SFX.chest();flash('#FFD400',.15);gib(q.x,q.y,['#FFD400','#fff','#ffd84a'],22,.4,2.5);pop(q.x,q.y,q.D.chest==2?'GOLD CHEST!':'CHEST!','#FFD400');lightPulse(q.x,q.y,255,212,0,3,200,.6);chestLoot(q)}
function lightPulse(x,y,r,g,b,R,I,t){lights.push({x,y,r,g,b,R,I,ph:0,ttl:t,t0:t})}
function kill(e,o={}){const D=e.D,depth=o.depth||0;stats.kills++;run.kills++;if(e.elite)run.elites++;
  run.streakT>0?run.streak++:run.streak=1;run.streakT=1.6;if(run.streak>=3)pop(e.x,e.y,run.streak+'X KILL','#00f0ff');
  SFX.kill(run.streak,!!e.elite);gib(e.x,e.y,D.gib.concat(['#ecfdff','#00f0ff']),e.elite?34:20,.3+(D.bob||0));
  shake(e.elite?3.5:1.6);hitStop(e.elite?.09:o.crit?.07:.035);stats.glitch+=.3;
  if(P.leech)P.hp=Math.min(P.maxhp,P.hp+P.leech);
  dropBones(e,D.bones+P.bonus+(synOn('burnt')?2:0)+(e.elite?5:0));
  if(e.elite&&rnd()<.22){const w=rollWeapon();if(w>=0)pickups.push({t:'wpn',w,x:e.x,y:e.y})}
  if(e.elite&&rnd()<.25)pickups.push({t:'crumbs',x:e.x+.2,y:e.y});
  if(e.elite)pickups.push({t:rnd()<.5?'health':'ammo',x:e.x,y:e.y});else if(!e.minion){const r=rnd();if(r<.2)pickups.push({t:rnd()<.6?'ammo':'shells',x:e.x,y:e.y});else if(r<.28&&!FL.noHealth)pickups.push({t:'health',x:e.x,y:e.y});else if(r<.31)pickups.push({t:'cells',x:e.x,y:e.y})}
  if(e.split)for(let k=0;k<e.split;k++){const m=spawnEnemy('minion',e.x+(rnd()-.5)*.5,e.y+(rnd()-.5)*.5,{minion:true,awake:true,elite:false});stats.total++}
  if(depth<3){if(P.zap){const n=nearest(e.x,e.y,5,e);if(n){pop(n.x,n.y,'ZAP','#00f0ff');gib(n.x,n.y,['#00f0ff','#fff'],6);damage(n,P.zap,{depth:depth+1})}}
    if(synOn('ossified'))for(const n of ents)if(n!=e&&n.hp>0&&n.t!='boss'&&Math.hypot(n.x-e.x,n.y-e.y)<2)damage(n,20,{depth:depth+1});
    if(synOn('crispy'))blast(e.x,e.y,synOn('burnt')?3:1.6,synOn('burnt')?50:25,depth)}}
function autoSwitch(){const c=P.owned.filter(i=>{const W=WEAPONS[i];return W.amm&&P[W.amm]>0}).sort((a,b)=>WEAPONS[b].slot-WEAPONS[a].slot);const nw=c.length?c[0]:P.owned.find(i=>!WEAPONS[i].amm);if(nw!=null&&nw!=P.w){P.w=nw;msg('OUT OF AMMO — SWITCHED TO '+WEAPONS[P.w].n)}}
function hittables(){return props.length?ents.concat(props.filter(q=>q.D.hp&&q.hp>0)):ents}
// v0.21.6 stubs; 99-v0216-aim.js replaces these so hits follow pitched aim
function shotPitch(){return (P&&P.look)||0}
function pitchMiss(e,dist){return false}
function fire(){const w=WEAPONS[P.w];if(P.lockT>0){SFX.empty();P.cd=.25;msg('LOCKED OUT');return}if(w.amm&&P[w.amm]<=0){SFX.empty();P.cd=.3;autoSwitch();return}
 if(w.amm)P[w.amm]--;P.cd=w.cd*P.rof;P.flash=w.flash.t;P.kick=w.kick;SFX[w.sfx]();if(w.beam)P.beam=.14;
 if(w.flash.r){const c=w.flash.c=='#00f0ff'?[80,220,255]:w.flash.c=='#ff00c8'?[255,60,200]:[255,190,80];lightPulse(P.x+Math.cos(P.a)*.6,P.y+Math.sin(P.a)*.6,c[0],c[1],c[2],3.2,150,.07)}
 const crit0=P.crit+(w.crit||0);
 if(w.kind=='melee'){P.swing=.18;let hitAny=false;for(const e of hittables()){if(e.hp<=0||(e.t=='boss'&&e.freed))continue;const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);if(d>w.reach+(e.r||.3))continue;let da=Math.atan2(dy,dx)-P.a;da=Math.atan2(Math.sin(da),Math.cos(da));if(Math.abs(da)>w.arc)continue;if(!los(P.x,P.y,e.x,e.y))continue;if(pitchMiss(e,d))continue;
   const cr=rnd()<crit0;hitAny=true;gib(e.x,e.y,['#FFD400','#fff7a0','#fff'],cr?8:4,.45,1.5);damage(e,w.dmg*P.dmg*(cr?3:1),{crit:cr});if(cr)SFX.crit()}if(hitAny){SFX.hit();hitStop(.03)}return}
 if(w.kind=='rocket'){const pspd=w.pspd,lk=shotPitch();pprojs.push({x:P.x+Math.cos(P.a)*.3,y:P.y+Math.sin(P.a)*.3,vx:Math.cos(P.a)*pspd,vy:Math.sin(P.a)*pspd,z:.45,vz:Math.tan(lk)*pspd,dmg:w.dmg*P.dmg,r:w.splash*(synOn('burnt')?1.4:1),t:3});return}
 if(w.kind=='chain'){const dx=Math.cos(P.a),dy=Math.sin(P.a),wd=ray(P.x,P.y,dx,dy).d;let best=null,bt=wd;for(const e of hittables()){if(e.hp<=0||(e.t=='boss'&&e.freed))continue;const ex=e.x-P.x,ey=e.y-P.y,t=ex*dx+ey*dy;if(t<=0||t>=bt)continue;if(Math.abs(ex*dy-ey*dx)<(e.r||.32)+.15&&!pitchMiss(e,t)){best=e;bt=t}}
   let from={x:P.x+dx*.5,y:P.y+dy*.5},cur=best,dmg=w.dmg*P.dmg;const hitL=[];
   if(!cur){arc(from,{x:P.x+dx*Math.min(wd,6),y:P.y+dy*Math.min(wd,6)});return}
   for(let j=0;j<w.jumps&&cur;j++){arc(from,cur);hitL.push(cur);const cr=rnd()<crit0;damage(cur,dmg*(cr?3:1),{crit:cr});from=cur;dmg*=.75;let nb=null,nd=4;for(const e of ents){if(e.hp<=0||hitL.includes(e)||(e.t=='boss'&&e.freed))continue;const q=Math.hypot(e.x-from.x,e.y-from.y);if(q<nd&&los(from.x,from.y,e.x,e.y)){nd=q;nb=e}}cur=nb}
   SFX.hit();return}
 const pel=w.pel+(w.id=='shotgun'?P.pel:0),base=w.dmg*P.dmg*(w.id=='shotgun'?P.sgdmg:1);let hitAny=false;const HT=hittables();
 for(let p=0;p<pel;p++){const a=P.a+(rnd()-.5)*2*w.spr,dx=Math.cos(a),dy=Math.sin(a),wd=ray(P.x,P.y,dx,dy).d;const hits=[];
  for(const e of HT){if(e.hp<=0)continue;const ex=e.x-P.x,ey=e.y-P.y,t=ex*dx+ey*dy;if(t<=0||t>=wd)continue;if(Math.abs(ex*dy-ey*dx)<(e.r||.32)&&!pitchMiss(e,t))hits.push([t,e])}
  hits.sort((a,b)=>a[0]-b[0]);
  if(!hits.length&&wd<20&&p<3){const hx=P.x+dx*(wd-.05),hy=P.y+dy*(wd-.05);gib(hx,hy,['#FFD400','#fff','#888'],2,.45,1)} // wall sparks
  for(const[,e]of(w.pierceAll?hits:hits.slice(0,1+P.pierce))){const cr=rnd()<crit0;hitAny=true;gib(e.x,e.y,['#fff',e.elite?e.elite.col:e.prop?'#8a5020':'#ff00c8'],cr?6:2,.45,1.5);
   if(cr){SFX.crit();hitStop(.04)}damage(e,base*(cr?3:1),{crit:cr});
   if(cr&&synOn('cascade')){const n=nearest(e.x,e.y,4,e);if(n){gib(n.x,n.y,['#ff00c8','#fff'],5);damage(n,base*1.5)}}}}
 if(w.drip)for(let i=0;i<4;i++)parts.push({x:P.x+Math.cos(P.a)*.5,y:P.y+Math.sin(P.a)*.5,z:.45,vx:Math.cos(P.a+(rnd()-.5))*1.2,vy:Math.sin(P.a+(rnd()-.5))*1.2,vz:1+rnd(),c:hexABGR(w.drip),l:.6,sz:2});
 if(hitAny)SFX.hit()}
// electric arc for the STATIC TOASTER: a jagged line of cyan sparks
function arc(a,b){const n=10;for(let i=0;i<=n;i++){const t=i/n,j=i&&i<n?(rnd()-.5)*.25:0;parts.push({x:a.x+(b.x-a.x)*t+j,y:a.y+(b.y-a.y)*t+j,z:.4+(rnd()-.5)*.15,vx:0,vy:0,vz:0,c:hexABGR(rnd()<.3?'#ffffff':'#00f0ff'),l:.14,sz:2,fl:1})}lightPulse(b.x,b.y,80,220,255,2.5,160,.12)}
// ---------- enemy brains (keyed by ENEMIES[].ai) ----------
const AI={
 chase(e,dt,d,dx,dy,sees,dm){if(d>.7){const v=e.spd*dt;tryMove(e,e.x+(dx/d)*v+Math.cos(e.ph)*dy/d*v*.6,e.y+(dy/d)*v-Math.cos(e.ph)*dx/d*v*.6,.25)}else if(e.cd<=0){hurt(e.D.dmg*dm*(e.elite?1.3:1),'melee');e.cd=.8}},
 blink(e,dt,d,dx,dy,sees,dm){e.bt=(e.bt||e.D.blink)-dt;if(e.bt<=0&&d>2){e.bt=e.D.blink;for(let k=0;k<8;k++){const a=rnd()*6.28,r=1.5+rnd()*1.5,x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!solid(x,y)&&los(x,y,P.x,P.y)){gib(e.x,e.y,['#ff00c8','#00f0ff'],8,.4);e.x=x;e.y=y;gib(x,y,['#ff00c8','#00f0ff'],8,.4);SFX.tele();break}}}AI.chase(e,dt,d,dx,dy,sees,dm)},
 brute(e,dt,d,dx,dy,sees,dm){e.ct=(e.ct??e.D.charge)-dt;if(e.chg){e.chg-=dt;const v=e.spd*3.6*dt;tryMove(e,e.x+e.cvx*v,e.y+e.cvy*v,.3);if(d<.9&&e.cd<=0){hurt(e.D.dmg*dm*(e.elite?1.3:1),'melee');e.cd=.9;e.chg=0}return}
  if(sees&&e.ct<=0&&d<7&&d>2){e.ct=e.D.charge;e.chg=.7;e.cvx=dx/d;e.cvy=dy/d;pop(e.x,e.y,'!','#ff5a00');tone(110,.2,'sawtooth',.06,60);return}AI.chase(e,dt,d,dx,dy,sees,dm)},
 kamikaze(e,dt,d,dx,dy,sees,dm){if(e.fuse!=null){e.fuse-=dt;e.hit=((e.fuse*12)|0)%2?.05:0;if(e.fuse<=0){e.hp=0;e.dead=1;stats.kills++;run.kills++;gib(e.x,e.y,e.D.gib,24,.3,3.5);SFX.boom();shake(3);lightPulse(e.x,e.y,255,212,0,3,220,.3);if(Math.hypot(P.x-e.x,P.y-e.y)<1.8)hurt(e.D.dmg*dm,'proj');for(const n of ents)if(n!=e&&n.hp>0&&n.t!='boss'&&Math.hypot(n.x-e.x,n.y-e.y)<1.8)damage(n,40);dropBones(e,e.D.bones)}return}
  if(d<1.1){e.fuse=.55;pop(e.x,e.y,'HSSS!','#FFD400');tone(1400,.5,'square',.04,2800);return}const v=e.spd*dt;tryMove(e,e.x+dx/d*v,e.y+dy/d*v,.25)},
 shooter(e,dt,d,dx,dy,sees,dm){const D=e.D;if(d>D.keep||!sees){const v=e.spd*dt;tryMove(e,e.x+dx/d*v,e.y+dy/d*v,.3)}
  if(sees&&e.cd<=0&&d<D.range){projs.push({x:e.x,y:e.y,vx:dx/d*D.pspd,vy:dy/d*D.pspd,dmg:D.dmg*dm*(e.elite?1.3:1),T:SPR[D.proj]});e.cd=Math.max(.7,D.cd-run.floor*.05)+rnd();SFX.toast()}},
};
// ---------- boss attack patterns (keyed by BOSSES[].phases[].attacks[].p) ----------
function shoot(b,a,spd,dmg,T=SPR.orb,o){const p={x:b.x,y:b.y,vx:Math.cos(a)*spd,vy:Math.sin(a)*spd,dmg:dmg*b.dm,T};if(o)Object.assign(p,o);projs.push(p);return p}
const PT=(A,d='orb')=>SPR[A.T||d];
const PATTERNS={
 spread(b,A,base){for(let i=0;i<A.n;i++)shoot(b,base+(A.n>1?(i/(A.n-1)-.5)*A.arc:0),A.spd,A.dmg,PT(A));SFX.orb()},
 ring(b,A){for(let i=0;i<A.n;i++)shoot(b,i/A.n*6.283+b.ph,A.spd,A.dmg,PT(A,'shard'));SFX.orb()},
 spiral(b,A){b.spin=(b.spin||0)+.45;for(let i=0;i<A.n;i++)shoot(b,b.spin+i/A.n*6.283,A.spd,A.dmg,SPR.shard)},
 summon(b,A){let alive=ents.filter(e=>e.minion&&e.hp>0).length;for(let k=0;k<A.n&&alive<8;k++){const a=rnd()*6.28,x=b.x+Math.cos(a)*1.5,y=b.y+Math.sin(a)*1.5;if(solid(x,y))continue;
   const m=spawnEnemy(A.type||'minion',x,y,{minion:true,awake:true,elite:A.elite&&rnd()<A.elite?ELITE_MODS[(rnd()*ELITE_MODS.length)|0]:false});m.hp*=b.dm;m.max=m.hp;stats.total++;alive++}SFX.summon();flash(b.B.col,.1)},
 charge(b,A,base){b.charge={vx:Math.cos(base)*A.spd,vy:Math.sin(base)*A.spd,t:.7,dmg:A.dmg};flash('#ff0040',.12);SFX.rage()},
 // --- Coty patterns ---
 foodrain(b,A){const F=['burrito','pizza','glizzy'];for(let k=0;k<A.n;k++)for(let t=0;t<10;t++){const x=2+rnd()*(MW-4),y=3+rnd()*(MHP-5);if(solid(x,y))continue;pickups.push({t:F[(rnd()*3)|0],x,y,food:1});gib(x,y,['#f8387f','#FFD400','#fff'],6,1.4,.6);break}
   if(rnd()<.5)msg('FOOD RAIN! (GRAB IT BEFORE HE EATS IT)');SFX.pick()},
 slam(b,A){for(let i=0;i<A.n;i++)shoot(b,i/A.n*6.283,A.spd,A.dmg,SPR.pizzaP);shake(5);hitStop(.06);flash('#f8387f',.15);gib(b.x,b.y,['#f8387f','#d8ab59','#fff'],20,.1,3);pop(b.x,b.y,'SLAM','#f8387f');SFX.boom()},
 hearts(b,A,base){for(let i=0;i<A.n;i++)shoot(b,base+(A.n>1?(i/(A.n-1)-.5)*A.arc:0),A.spd,A.dmg*.4,SPR.heart,{turn:A.turn,tdmg:A.dmg*b.dm});SFX.orb()},
 bomb(b,A,base){shoot(b,base,A.spd,A.dmg,SPR.cola,{fuse:A.fuse,burst:A.n,s:.35});tone(900,.1,'square',.04,1800)},
 clone(b,A){for(let k=0;k<A.n;k++){const a=rnd()*6.28,x=b.x+Math.cos(a)*2,y=b.y+Math.sin(a)*2;if(solid(x,y))continue;const m=spawnEnemy('clone',x,y,{minion:true,awake:true,elite:false});m.hp*=b.dm;m.max=m.hp;stats.total++;gib(x,y,['#ff4fd8','#fff'],12,.5)}
   const sw=rnd()*6.28;const nx=b.x+Math.cos(sw)*1.5,ny=b.y+Math.sin(sw)*1.5;if(!solid(nx,ny)){b.x=nx;b.y=ny}msg('WHICH ONE IS REAL?');SFX.tele()},
 candles(b,A){for(let k=0;k<A.n;k++){const x=P.x+(k?(rnd()-.5)*5:0),y=P.y+(k?(rnd()-.5)*5:0);if(solid(x,y))continue;hazards.push({x,y,t:A.warn,w:A.warn,dmg:A.dmg*b.dm,red:rnd()<.6,hit:0})}SFX.orb()},
 net(b,A,base){shoot(b,base,A.spd,0,SPR.net,{slow:A.slow,s:.45})},
 lockout(b,A){P.lockT=A.t;msg('LOCKED OUT');flash('#FFD400',.25);tone(140,.3,'square',.08,60)},
 mimic(b,A){const real=(rnd()*A.n)|0;for(let k=0;k<A.n;k++)for(let t=0;t<10;t++){const x=2+rnd()*(MW-4),y=3+rnd()*(MHP-5);if(solid(x,y))continue;pickups.push({t:k==real?'goldbar':'fakebar',x,y});break}msg('GOLD BARS! (ONE IS REAL)')},
 sweep(b,A,base){let d=base-(b.sweepA??base-1.2);d=Math.atan2(Math.sin(d),Math.cos(d));b.sweepA=(b.sweepA??base-1.2)+Math.sign(d)*Math.min(Math.abs(d),A.rate*A.cd*1.6);shoot(b,b.sweepA,A.spd,A.dmg,SPR.shard,{beam:1});if(rnd()<.15)tone(1200,.05,'sawtooth',.02)},
 teleport(b){for(let k=0;k<20;k++){const x=2+rnd()*(MW-4),y=3+rnd()*(MHP-5);if(!solid(x,y)&&Math.hypot(x-P.x,y-P.y)>4){gib(b.x,b.y,['#fff','#f0f','#0ff'],16,.5);b.x=x;b.y=y;gib(x,y,['#fff','#f0f','#0ff'],16,.5);SFX.tele();break}}},
};
function trigBurst(b){const B=b.B;msg(B.taunts.trig||'TRIGGERED!');flash('#ff4fd8',.3);shake(5);hitStop(.12);SFX.rage();for(let i=0;i<20;i++)shoot(b,i/20*6.283,5,9,SPR.balloon);gib(b.x,b.y,['#ff4fd8','#fff','#ff0040'],24,.6,3)}
function bossPhase(b){const ps=b.B.phases,f=b.hp/b.max;let i=0;for(let k=0;k<ps.length;k++)if(f<=ps[k].hp)i=k;return i}
function updateBoss(b,dt,d,dx,dy,sees){
 const pi=bossPhase(b);if(pi!=b.phase||!b.timers.length){const first=!b.timers.length;b.phase=pi;const ph=b.B.phases[pi];b.timers=ph.attacks.map(a=>a.first!=null?a.first:a.cd*.6);
  FL.fog=ph.dark||FL.baseFog||0;if(ph.card){P.card={s:ph.card,t:2.6,c:b.B.col}}
  if(!first){msg(b.B.taunts[ph.taunt||'rage']||ph.card||b.name+' ENRAGES!');flash('#ff0040',.35);SFX.rage();stats.glitch=1.2;hitStop(.15);shake(5);gib(b.x,b.y,['#ff0040','#fff',b.B.col],30,.6,3)}}
 const ph=b.B.phases[b.phase];b.rage=!!ph.rage;
 if(b.charge){const c=b.charge;tryMove(b,b.x+c.vx*dt,b.y+c.vy*dt,.5);if(d<1.3&&!c.hit){hurt(c.dmg*b.dm,'melee');c.hit=1;shake(4)}if((c.t-=dt)<=0)b.charge=null}
 else{const mv=ph.move,v=mv.spd*dt,rad=d>mv.want?1:-.6,sw=Math.sin(b.ph*.3);tryMove(b,b.x+(dx/d*rad-dy/d*sw)*v,b.y+(dy/d*rad+dx/d*sw)*v,.5)}
 b.bite-=dt;if(d<1.1&&b.bite<=0){hurt(15*b.dm,'melee');b.bite=.9}
 // idle taunts
 b.tt=(b.tt??6)-dt;if(b.tt<=0&&b.B.taunts.idle){b.tt=8+Math.random()*5;const L=b.B.taunts.idle;const s=L[(Math.random()*L.length)|0];msg(s);pop(b.x,b.y,s.length>22?s.slice(0,20)+'…':s,b.B.col)}
 // Fat Coty eats the food you didn't grab
 if(b.B.eats&&!b.charge){let best=null,bd=7;for(const p of pickups)if(PICKUPS[p.t].food){const q=Math.hypot(p.x-b.x,p.y-b.y);if(q<bd){bd=q;best=p}}
   if(best){const v=ph.move.spd*1.3*dt;tryMove(b,b.x+(best.x-b.x)/bd*v,b.y+(best.y-b.y)/bd*v,.5);if(bd<.8){pickups.splice(pickups.indexOf(best),1);const h=b.max*.04;b.hp=Math.min(b.max,b.hp+h);pop(b.x,b.y,'NOM +'+(h|0),'#f8387f');tone(200,.12,'square',.08,90);if(Math.random()<.4)msg('THIS IS WHY I\'M FAT.')}}}
 // Toasty Coty's orbiting moon blades
 if(ph.orbit){const O=ph.orbit;b.orb=(b.orb||0)+dt*O.spd;b.orbCd=(b.orbCd||0)-dt;for(let k=0;k<O.n;k++){const a=b.orb+k*6.283/O.n,x=b.x+Math.cos(a)*O.r,y=b.y+Math.sin(a)*O.r;fx.push({x,y,s:.4,z:.25,T:SPR.moonb,glow:1});if(b.orbCd<=0&&Math.hypot(x-P.x,y-P.y)<.55){hurt(O.dmg*b.dm,'proj');b.orbCd=.6}}}
 // Yellow Blankey's blanket shield (on/off)
 if(ph.shield){b.sh=(b.sh||0)+dt;const cyc=ph.shield.on+ph.shield.off,on=(b.sh%cyc)<ph.shield.on;if(on!=b.shielded){b.shielded=on;if(on)msg('1 DAY TO GO — BLANKEY SHIELD UP');else pop(b.x,b.y,'SHIELD DOWN','#FFD400')}}else b.shielded=false;
 // No Insider Threat's masks
 if(ph.mask){b.mt=(b.mt||0)+dt;const m=((b.mt/ph.mask)|0)%2?'comedy':'tragedy';if(m!=b.mask){b.mask=m;pop(b.x,b.y,m=='comedy'?'COMEDY: HOLD FIRE':'TRAGEDY: SHOOT!',m=='comedy'?'#FFD400':'#ff0040');msg(m=='comedy'?'COMEDY MASK — YOUR SHOTS HEAL HIM':'TRAGEDY MASK — SHOTS DO 1.5X')}}else b.mask='';
 const base=Math.atan2(dy,dx);ph.attacks.forEach((A,i)=>{if((b.timers[i]-=dt)<=0){b.timers[i]=A.cd;PATTERNS[A.p](b,A,base)}})}
function bossDown(b){if(b.freed)return;b.freed=true;b.hp=0;stats.kills++;run.kills++;projs=[];for(const e of ents)if(e.minion&&e.hp>0)e.hp=0;
 gib(b.x,b.y,['#FFD400','#fff','#00f0ff',b.B.col],60,.6,4);hitStop(.35);shake(7);SFX.free();flash('#FFD400',.6);stats.glitch=0;dropBones(b,25);
 exitOpen=true;map[exitAt]=9;msg(b.B.taunts.freed);P.freedT=2.4;FL.fog=FL.baseFog||0;hazards=[];b.shielded=false;if(b.B.id=='toasty'){P.bones+=30;run.bonesTotal+=30;pop(b.x,b.y,'COOL ROCKS +30 BONES','#e3c42a')}
 if(b.B.secret)run.insiderDone=true;
 if(b.B.finale){run.won=true}else{run.freed.push(b.fname);const c=crew();c[b.fname]=(c[b.fname]||0)+1;saveCrew(c)}}
// ---------- main update ----------
let EXIT_NEAR=.85; // v0.7.5: touch sets .5 (unreachable through collision) and uses push-to-enter (TOUCH.tick) instead
function update(dt){
 P.slowT=(P.slowT||0)-dt;P.lockT=(P.lockT||0)-dt;if(P.card)P.card.t-=rdtSafe(dt);
 const sp=(K.shift?4.2:2.9)*P.spd*dt*(P.slowT>0?.45:1),c=Math.cos(P.a),s=Math.sin(P.a);let f=0,st=0;
 if(K.w||K.arrowup)f++;if(K.s||K.arrowdown)f--;if(K.d)st++;if(K.a)st--;if(K.arrowleft)P.a-=2.4*dt;if(K.arrowright)P.a+=2.4*dt;
 f+=touch.my;st+=touch.mx;const l=Math.hypot(f,st);if(l>1){f/=l;st/=l}
 tryMove(P,P.x+(c*f-s*st)*sp,P.y+(s*f+c*st)*sp,.25);propCollide(P,.25);P.moving=l>.1;
 P.cd-=dt;P.flash-=dt;P.hurtT-=dt;P.beam=(P.beam||0)-dt;P.calm+=dt;if((mouseDown||K.f||K.control||touch.fire)&&P.cd<=0&&P.freedT<=0)fire();
 if(P.regen&&P.calm>3&&P.hp<P.maxhp)P.hp=Math.min(P.maxhp,P.hp+P.regen*dt);
 if(P.at==3&&P.calm>3&&P.ap<50)P.ap=Math.min(50,P.ap+ARMOR[3].regen*dt);skzT-=dt;P.swing=(P.swing||0)-dt;
 run.streakT=(run.streakT||0)-dt;run.barkT=(run.barkT||0)-dt;updateWorld(dt);if(state!='play')return;
 if(P.freedT>0&&(P.freedT-=dt)<=0){run.won&&boss&&boss.B.finale?showVictory():showFreed();return}
 const dm=DM();
 for(const e of ents){if(e.hp<=0)continue;e.hit-=dt;e.cd-=dt;e.ph+=dt*4;if(e.regen)e.hp=Math.min(e.max,e.hp+e.regen*dt);
  const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||.01;const sees=d<(e.t=='boss'?20:13)&&los(e.x,e.y,P.x,P.y);
  if(sees&&!e.awake&&e.t=='boss'){msg(e.B.taunts.wake);SFX.rage();shake(3)}
  if(sees&&!e.awake&&e.t!='boss'&&!e.minion&&rnd()<.35&&(run.barkT||0)<=0){const L=e.D.bark&&rnd()<.6?e.D.bark:BARKS;pop(e.x,e.y,L[(rnd()*L.length)|0],e.elite?e.elite.col:'#fff');SFX.bark();run.barkT=1.2}
  if(sees)e.awake=true;if(!e.awake){if(e.t!='boss'){const ix=e.hx+Math.cos(e.ph*.13)*.25,iy=e.hy+Math.sin(e.ph*.11)*.25;tryMove(e,e.x+(ix-e.x)*dt,e.y+(iy-e.y)*dt,.25)}continue}
  if(e.t=='boss'){updateBoss(e,dt,d,dx,dy,sees);continue}
  if(e.ring&&(e.ringT-=dt)<=0){e.ringT=e.ring;for(let i=0;i<8;i++){const a=i/8*6.283+e.ph;projs.push({x:e.x,y:e.y,vx:Math.cos(a)*3,vy:Math.sin(a)*3,dmg:6*dm,T:SPR.shard})}}
  AI[e.D.ai](e,dt,d,dx,dy,sees,dm)}
 fx=[];
 hazards=hazards.filter(h=>{h.t-=dt;if(h.t<=0&&!h.hit){h.hit=1;shake(4);gib(h.x,h.y,[h.red?'#ff0040':'#00ff66','#fff'],14,.1,2.5);SFX.boom();if(Math.hypot(h.x-P.x,h.y-P.y)<.8)hurt(h.dmg,'proj')}
   fx.push({x:h.x,y:h.y,s:h.hit?1.1:.5+.5*(1-h.t/h.w),z:h.hit?0:1.1-(1-h.t/h.w)*.6,T:h.red?SPR.candleR:SPR.candleG,glow:h.t>0&&((h.t*10)|0)%2});return h.t>-.5});
 projs=projs.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;
  if(p.turn!=null&&(p.turn-=dt)<=0){p.turn=null;p.T=SPR.skull;p.dmg=p.tdmg;p.vx*=1.4;p.vy*=1.4}
  if(p.fuse!=null&&(p.fuse-=dt)<=0){colaPop(p);return false}
  if(solid(p.x,p.y)){if(p.fuse!=null){p.x-=p.vx*dt;p.y-=p.vy*dt;colaPop(p);return false}if(Math.hypot(p.x-P.x,p.y-P.y)<8)gib(p.x-p.vx*dt,p.y-p.vy*dt,['#ff00c8','#FFD400'],2,.3,1);return false}if(Math.hypot(p.x-P.x,p.y-P.y)<.4){if(p.slow){P.slowT=p.slow;msg('BLANKEY NET! SLOWED');flash('#FFD400',.15);return false}if(p.fuse!=null){colaPop(p);return false}hurt(p.dmg,'proj');return false}return true});
 pickups=pickups.filter(p=>{const d=Math.hypot(p.x-P.x,p.y-P.y),K2=PICKUPS[p.t];if(!K2)return false;if(K2.magnet&&d<2.6+P.mag&&d>.05){const v=Math.min(d,(7+P.mag*2)*dt);p.x+=(P.x-p.x)/d*v;p.y+=(P.y-p.y)/d*v}
  if(d>.5)return true;if(K2.a(P,p)===false)return true;if(!K2.quiet){SFX.pick();flash('#FFD400',.08)}return false});
 if(parts.length>560)parts.splice(0,parts.length-560);
 for(const q of parts){if(q.fl){q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;q.l-=dt;continue}q.vz-=9*dt;q.z+=q.vz*dt;if(q.z<0){q.z=0;q.vz*=-.35;q.vx*=.55;q.vy*=.55}const nx=q.x+q.vx*dt,ny=q.y+q.vy*dt;if(!solid(nx,q.y))q.x=nx;else q.vx*=-.4;if(!solid(q.x,ny))q.y=ny;else q.vy*=-.4;q.l-=dt}
 parts=parts.filter(q=>q.l>0);for(const q of pops){q.z+=dt*.5;q.l-=dt}pops=pops.filter(q=>q.l>0);
 if(state=='play'&&P.freedT<=0){const near=i=>i>=0&&Math.hypot(P.x-((i%MW)+.5),P.y-(((i/MW)|0)+.5))<EXIT_NEAR;
  if(exitOpen&&near(exitAt))nextFloor();else if(near(insiderAt))enterInsider();else if(near(cursedAt)){run.nextCurse=CURSES[(rnd2()*CURSES.length)|0];run.cursed++;SFX.curse();nextFloor()}}
 stats.glitch=Math.max(.05,stats.glitch-dt*.5);if(msgT>0&&(msgT-=dt)<=0)$('msg').textContent='';fl.t-=dt;
}
function use(){for(const q of props){if(q.gone||q.broken)continue;const d=Math.hypot(q.x-P.x,q.y-P.y);if(d<1.3){if(q.D.chest&&!q.opened){openChest(q);return}if(q.D.vendor){openVendor(q);return}}}
 const r=ray(P.x,P.y,Math.cos(P.a),Math.sin(P.a));if(r.d>1.4)return;
 if(secretSet.has(r.i)&&map[r.i]){map[r.i]=0;stats.secret=1;run.secrets++;msg(SECRET_LINES[run.secrets%SECRET_LINES.length]);if(run.secrets==1||Math.random()<.3)$('xname')&&($('xname').textContent='xTWITTER',setTimeout(()=>$('xname').textContent='MR. TOASTY',2500));SFX.secret();flash('#FFD400',.15);gib(r.i%MW+.5,((r.i/MW)|0)+.5,['#FFD400','#fff'],14,.5)}
 else if(r.i===insiderAt&&insiderAt>=0)enterInsider();
 else if(r.i===exitAt){if(exitOpen)nextFloor();else msg('SEALED. FREE THE '+boss.name+' FIRST.')}
 else if(r.i===cursedAt&&cursedAt>=0){run.nextCurse=CURSES[(rnd2()*CURSES.length)|0];run.cursed++;SFX.curse();nextFloor()}}

function rdtSafe(dt){return dt}
function colaPop(p){gib(p.x,p.y,['#c81020','#fff','#FFD400'],18,.3,3);SFX.boom();shake(2.5);for(let i=0;i<p.burst;i++){const a=i/p.burst*6.283;projs.push({x:p.x,y:p.y,vx:Math.cos(a)*4,vy:Math.sin(a)*4,dmg:p.dmg,T:SPR.shard})}if(Math.hypot(p.x-P.x,p.y-P.y)<1.6)hurt(p.dmg*1.5,'proj')}
const SECRET_LINES=['I JUST WOKE UP FROM THE WEIRDEST DREAM. TWITTER WAS RENAMED X.','EVERYONE HAS SECRETS.','LET ME OUT.','WE ARE WATCHING. ALWAYS WATCHING.','THE UNIVERSE IS WATCHING YOU. SO BE A NICE HUMAN.','DON\'T CLICK THAT LINK 👇👇👇'];
function enterInsider(){if(insiderAt<0||state!='play')return;run.specialNext=true;run.insiderDone=true;msg('THE INSIDER DOOR OPENS. TRUST EVERYONE.');SFX.curse();flash('#e3b303',.4);nextFloor()}

// ---------- v0.4 living dungeon ----------
function propCollide(o,r){for(const q of props){if(!q.D.solid||q.broken||q.gone)continue;const dx=o.x-q.x,dy=o.y-q.y,d=Math.hypot(dx,dy),m=r+q.r;if(d<m&&d>1e-4){const nx=o.x+dx/d*(m-d),ny=o.y+dy/d*(m-d);if(!solid(nx,o.y))o.x=nx;if(!solid(o.x,ny))o.y=ny}}}
let ambT=3;
function updateWorld(dt){
 // props: chests open when you walk up, vendors open their cart, spikes cycle, braziers throw embers
 for(const q of props){if(q.gone||q.broken)continue;q.hit-=dt;q.ph+=dt;const d=Math.hypot(q.x-P.x,q.y-P.y);
  if(q.D.chest&&!q.opened&&d<.75)openChest(q);
  if(q.D.vendor){if(d<1.15&&!q.cool&&state=='play'){openVendor(q);return}if(d>1.8)q.cool=false}
  if(q.D.spike){const c=((q.ph+q.t0)%2.4);const up=c<.8;if(up&&!q.up){q.up=1;if(d<5)SFX.spike()}if(!up)q.up=0;if(up&&d<.42&&(q.cd=(q.cd||0)-dt)<=0){hurt(10*(1+.08*(run.floor-1)),'melee');q.cd=.7;msg('SPIKE TRAP! (WATCH THE FLOOR)')}
   if(up)for(const e of ents)if(e.hp>0&&e.t!='boss'&&Math.hypot(e.x-q.x,e.y-q.y)<.4&&(e.spk=(e.spk||0)-dt)<=0){damage(e,15);e.spk=.7}}
  if(q.D.ember&&d<10&&rnd()<dt*5)parts.push({x:q.x+(rnd()-.5)*.2,y:q.y+(rnd()-.5)*.2,z:.55,vx:(rnd()-.5)*.3,vy:(rnd()-.5)*.3,vz:.5+rnd()*.5,c:hexABGR(rnd()<.5?'#ff5a00':'#FFD400'),l:.9+rnd()*.6,sz:1,fl:1});
  if(q.D.ember&&d<3&&rnd()<dt*2)SFX.crackle()}
 props=props.filter(q=>!q.gone&&!(q.broken&&q.D.hp));
 // solid props block enemies too
 for(const e of ents)if(e.hp>0&&e.t!='boss')propCollide(e,e.r*.8);
 // player toast rockets
 pprojs=pprojs.filter(p=>{p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.z!=null)p.z+=(p.vz||0)*dt;p.t-=dt;if(rnd()<.6)parts.push({x:p.x,y:p.y,z:p.z!=null?p.z:.4,vx:0,vy:0,vz:.3,c:hexABGR(rnd()<.5?'#ff5a00':'#888'),l:.4,sz:1,fl:1});
  let hit=solid(p.x,p.y)||p.t<=0||(p.z!=null&&(p.z<-.2||p.z>2.4));if(!hit)for(const e of hittables())if(e.hp>0&&!(e.t=='boss'&&e.freed)&&Math.hypot(e.x-p.x,e.y-p.y)<(e.r||.3)+.15&&!pitchMiss(e,Math.hypot(e.x-P.x,e.y-P.y))){hit=true;break}
  if(hit){if(solid(p.x,p.y)){p.x-=p.vx*dt;p.y-=p.vy*dt}blast(p.x,p.y,p.r,p.dmg,0);pop(p.x,p.y,'TOASTED','#ff5a00');return false}return true});
 // ambient: dust motes near you, theme sounds, the "hollow wall" hint next to secret walls
 if(rnd()<dt*6){const a=rnd()*6.28,r=1+rnd()*4;const x=P.x+Math.cos(a)*r,y=P.y+Math.sin(a)*r;if(!solid(x,y))parts.push({x,y,z:.2+rnd()*.7,vx:(rnd()-.5)*.15,vy:(rnd()-.5)*.15,vz:(rnd()-.5)*.1,c:hexABGR(theme.motes||'#fff7a0'),l:2+rnd()*2,sz:1,fl:1,dim:1})}
 if((ambT-=dt)<=0){ambT=4+rnd()*6;SFX.amb(theme.amb)}
 // v0.7: the hollow-wall hint message is gone; the subtler tell (dust + soft draft) lives in 76-v07-secrets.js
 // timed light pulses fade
 lights=lights.filter(L=>L.ttl==null||(L.ttl-=dt)>0);
}
// in-level vendor: TOASTY'S CART (same shop UI, you stay on the floor)
function openVendor(q){if(state!='play')return;q.cool=true;SFX.vendor();openShop(q)}
