// ---------- input ----------
const K={};let mouseDown=false,showMap=false,bsod=false,cheat='',touch={mx:0,my:0,turn:0,fire:false};
function selWeapon(k){if(P.owned[k]!=null)P.w=P.owned[k]}
function cycleWeapon(d=1){const i=P.owned.indexOf(P.w);P.w=P.owned[(i+d+P.owned.length)%P.owned.length]}
addEventListener('keydown',e=>{const k=e.key.toLowerCase();K[k]=1;if(k=='tab'||k==' '||k.startsWith('arrow'))e.preventDefault();
  if(state=='title'){if(k=='enter'||k==' ')start('standard');return}
  if(state=='dead'||state=='victory'){if(k=='enter')start(run.mode=='endless'?'standard':run.mode);return}
  if(state=='up'){if(/^[1-4]$/.test(k))pick(+k-1);return}
  if(state=='shop'){if(/^[1-6]$/.test(k))buy(+k-1);if(k=='enter'||k=='escape')leaveShop();return}
  if(state=='freed'){if(k=='enter')toUpgrade();return}if(state!='play')return;
  if(/^[1-8]$/.test(k))selWeapon(+k-1);if(k=='tab'||k=='m')showMap=!showMap;if(k=='b'){bsod=!bsod;msg(bsod?'BSOD MODE: SKULL_IRQL_NOT_LESS_OR_EQUAL':'SIGNAL RESTORED')}
  if(k=='e'||k==' ')use();
  if(/^[a-z0-9]$/.test(k)){cheat=(cheat+k).slice(-8);if(cheat.endsWith('benice')){P.god=!P.god;P.bul=P.sh=999;P.cell=99;P.hp=P.maxhp;msg(P.god?'THE UNIVERSE IS WATCHING YOU. SO BE A NICE HUMAN. (GOD ON)':'GOD OFF');SFX.secret()}
   if(cheat.endsWith('letit')){seen.fill(1);showMap=true;msg('LET IT. (FULL MAP)')}if(cheat.endsWith('itia')){itia=!itia;msg(itia?'#ITIA — THIS IS ART!':'ART MODE OFF')}if(cheat.endsWith('bemean')&&!run.mean){run.mean=true;msg('BE MEAN. HARD MODE: ENEMIES HIT 1.5X, SKULLZ X2');SFX.curse()}if(cheat.endsWith('1776')){P.bul=P.sh=999;P.cell=99;P.rk=99;P.bones+=176;msg('$17.76 AMMO DROP (+176 SKULLZ)')}}});
addEventListener('keyup',e=>{K[e.key.toLowerCase()]=0});
cv.addEventListener('mousedown',e=>{if(state!='play')return;if(document.pointerLockElement!==cv){try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}}mouseDown=true;au()});
addEventListener('mouseup',()=>mouseDown=false);
addEventListener('mousemove',e=>{if(document.pointerLockElement===cv&&state=='play'){P.a+=e.movementX*.0025;const sens=(typeof sets==='function'?(+sets().sens||1):1),inv=(typeof sets==='function'&&sets().invertY)?-1:1;const d=-(e.movementY||0)*.0025*sens*inv;if(typeof applyLook==='function')applyLook(d);else if(P)P.look=Math.max(-.62,Math.min(.62,(P.look||0)+d))}});
addEventListener('wheel',e=>{if(state=='play')cycleWeapon(e.deltaY>0?1:-1)});
if(isTouch)document.body.classList.add('touch');
// v0.6.1: touch controls moved to 74-v061-touch.js
// ---------- overlays / flow ----------
function show(id){for(const o of document.querySelectorAll('.ov'))o.style.display=o.id==id?'flex':'none';$('hud').style.display=id?'none':'flex';document.body.classList.toggle('playing',!id);if(id)document.exitPointerLock&&document.exitPointerLock()}
function lockPtr(){if(typeof isTouch!=='undefined'&&isTouch)return;try{cv.requestPointerLock()?.catch?.(()=>{})}catch(_){}}
function floorMsg(){if(P.sight)seen.fill(1);const B=boss&&boss.B;
 msg(B?(B.secret?'SECRET FLOOR // ':'FLOOR '+run.floor+' // ')+(B.finale?'FINALE: DESTROY ':'BOSS: FREE ')+B.n+' // '+theme.n+(CUR?' // '+(CUR.sky?CUR.sky.S.n:''):''):FL.curse?'CURSED FLOOR: '+FL.curse.n+' — '+FL.curse.d+' (x2 SKULLZ)':'FLOOR '+run.floor+'/'+FINAL_FLOOR+' // '+theme.n+(CUR?': '+CUR.L.sub:'')+' // FIND THE EXIT'+(cursedAt>=0?' (OR THE RED CURSED DOOR)':'')+(props.some(q=>q.D.vendor)?' // TOASTY\'S CART IS HERE':''))}
function start(mode='standard'){ATTRACT.end();au();if(mode=='endless'&&!unlocked('endless'))mode='standard';newRun(mode);const M=meta();M.runs++;saveMeta(M);state='play';show(null);floorMsg();lockPtr()}
function fmt(s){s=s|0;return((s/60)|0)+':'+String(s%60).padStart(2,'0')}
let offer=[];
function cardHTML(u,i){const c=tagCount(u.tag),nx=SYNERGIES.filter(s=>s.tag==u.tag&&s.need>c).sort((a,b)=>a.need-b.need)[0];
 const hint=nx?(c+1>=nx.need?`<em class="syn">★ COMPLETES ${nx.n}</em>`:`<em>${u.tag} ${c}/${nx.need} → ${nx.n}</em>`):`<em>${u.tag} MAXED</em>`;
 return`<button class="card" data-i="${i}"><i>${i+1}</i><u style="background:${TAGS[u.tag].c}">${u.tag}</u><b>${u.n}</b><span>${u.d}</span>${hint}${P.ups[u.id]?'<em>OWNED x'+P.ups[u.id]+'</em>':''}</button>`}
function nextFloor(){if(state!='play')return;SFX.win();state='up';
 const n=3+(FL.curse?1:0)+(P.extraCard?1:0)+(perk('original')?1:0);P.extraCard=0;const pool=upgradePool();offer=[];while(offer.length<n&&pool.length)offer.push(pool.splice((rnd2()*pool.length)|0,1)[0]);
 $('uph').innerHTML=(run.special?'SECRET FLOOR':'FLOOR '+run.floor)+'<br>'+CLEAR_LINES[(Math.random()*CLEAR_LINES.length)|0]+'<small>PICK ONE UPGRADE · KEYS 1-'+offer.length+'</small>';
 $('ups').innerHTML=offer.map(cardHTML).join('');for(const b of $('ups').querySelectorAll('.card'))b.addEventListener('click',()=>pick(+b.dataset.i));
 const nf=run.specialNext?run.floor:run.floor+1,nb=run.specialNext?bossById(SECRET_BOSS):bossFor(nf);
 $('ust').innerHTML=`HP ${Math.ceil(P.hp)}/${P.maxhp} · ARMOR ${Math.ceil(P.ap)} · SKULLZ ${P.bones} · KILLS ${stats.kills}/${stats.total} · SECRETS ${stats.found||0}/${stats.secretsTotal||0}<br>`+
  (P.syn.length?'SYNERGIES: '+P.syn.map(s=>SYNERGIES.find(x=>x.id==s).n).join(', ')+'<br>':'')+
  `NEXT: ${run.specialNext?'SECRET FLOOR':'FLOOR '+nf}${nb?' — '+nb.n:''}${run.nextCurse?' — CURSED: '+run.nextCurse.n+' ('+run.nextCurse.d+')':''}${SHOP_FLOORS(run.floor)&&!run.special?' · THE SKULL SHOP IS OPEN':''}`;show('up')}
function pick(i){if(state!='up'||!offer[i])return;giveUp(offer[i]);SFX.pick();if(SHOP_FLOORS(run.floor)&&!run.special)openShop();else advance()}
function advance(){if(run.specialNext){run.specialNext=false;run.special=SECRET_BOSS}else{run.special=null;run.floor++}const M=meta();M.bestFloor=Math.max(M.bestFloor,run.floor);saveMeta(M);buildFloor();P.hp=Math.min(P.maxhp,P.hp+10);state='play';show(null);floorMsg();lockPtr();if(FL.curse)SFX.curse()}
// ---------- shop ----------
// shopCtx: null = the between-floors SKULL SHOP; a vendor prop = TOASTY'S CART in the level (stock persists on that cart)
let stock=[],shopCtx=null;
const price=it=>Math.round(it.p*(1+.12*(run.floor-1)));
function rollStock(){const al=SHOP_ITEMS.filter(it=>it.always),pool=SHOP_ITEMS.filter(it=>!it.always&&(!it.ok||it.ok(P)));shuffle(pool,rnd2);
  const out=[],ids=new Set();const add=it=>{const c=it.gen?it.gen(P):it;if(!c||ids.has(c.id))return false;ids.add(c.id);out.push({it:c,sold:false});return true};
  for(const it of al)add(it);for(const it of pool){if(out.length>=6)break;add(it)}stock=out}
function openShop(vendor){state='shop';shopCtx=vendor||null;if(vendor){if(!vendor.stock){rollStock();vendor.stock=stock}else stock=vendor.stock}else rollStock();
  $('shh').innerHTML=vendor?"TOASTY'S CART<small>A FRIENDLY TOASTER · SKULLZ ONLY · KEYS 1-6</small>":'SKULL SHOP<small>MR. TOASTY TAKES SKULLZ ONLY · KEYS 1-6</small>';
  $('leave').textContent=vendor?'BACK TO THE DUNGEON ▸':'LEAVE SHOP ▸';drawShop();show('shop')}
function drawShop(){$('shb').textContent='SKULLZ: '+P.bones+' · HP '+Math.ceil(P.hp)+'/'+P.maxhp+' · ARMOR '+Math.ceil(P.ap)+(P.at?' ('+ARMOR[P.at].n+')':'');
 $('shop-items').innerHTML=stock.map((s,i)=>`<button class="card shopc" data-i="${i}" ${s.sold||P.bones<price(s.it)?'disabled':''}${s.it.col?` style="border-color:${s.it.col}"`:''}><i>${i+1}</i><b>${s.it.n}</b><span>${s.it.d}</span><em>${s.sold?'SOLD':price(s.it)+' SKULLZ'}</em></button>`).join('');
 for(const b of $('shop-items').querySelectorAll('.card'))b.addEventListener('click',()=>buy(+b.dataset.i));$('reroll').disabled=P.bones<5;$('reroll').textContent='REROLL (5 SKULLZ)'}
function buy(i){const s=stock[i];if(state!='shop'||!s||s.sold)return;const c=price(s.it);if(P.bones<c){SFX.empty();return}if(s.it.a(P)===false){SFX.empty();drawShop();return}
 P.bones-=c;s.sold=true;run.buys++;const M=meta();M.buys++;saveMeta(M);SFX.buy();drawShop()}
function reroll(){if(P.bones<5)return;P.bones-=5;const keep=stock.filter((s,i)=>i<2);rollStock();stock=keep.concat(stock.slice(2));if(shopCtx)shopCtx.stock=stock;SFX.pick();drawShop()}
function leaveShop(){if(state!='shop')return;if(shopCtx){shopCtx=null;state='play';show(null);lockPtr();return}advance()}
// ---------- end of floor / run ----------
function roster(){const c=crew(),k=Object.keys(c);return k.length?k.map(n=>n+(c[n]>1?' x'+c[n]:'')).join(' · '):'NOBODY YET'}
function showFreed(){state='freed';SFX.win();$('frh').innerHTML=boss.fname+'<br>FREED<small>'+boss.B.taunts.freed+'</small>';
 const M=meta();M.freed++;const fresh=checkUnlocks(M);saveMeta(M);
 $('crew').textContent='CREW: '+roster();$('crb').textContent=(boss.B.perk?'CREW PERK: '+boss.B.perk.n+' — '+boss.B.perk.d+' · ':'')+'CREW BONUS: +'+crewBonus()+' MAX HP'+(fresh.length?' · UNLOCKED: '+fresh.map(u=>u.n).join(', '):'');show('freed')}
function toUpgrade(){if(state!='freed')return;state='play';nextFloor()}
function score(){const t=(performance.now()-run.t0)/1000;return run.kills*10+run.elites*40+(run.floor-1)*150+run.freed.length*500+run.secrets*150+run.bonesTotal+run.cursed*250+(run.won?3000+Math.max(0,1800-t)*2:0)|0}
function recordRun(){const M=meta();M.kills+=run.kills;M.elites+=run.elites;M.secrets+=run.secrets;M.bestFloor=Math.max(M.bestFloor,run.floor);if(run.won&&!run.counted){M.wins++;run.counted=1}
 const sc=score();let best=null,isNew=false;if(run.mode=='daily'){const D=M.daily[run.day]||{best:0,tries:0,history:[]};D.tries=(D.tries||0)+1;const entry={sc,floor:run.floor,kills:run.kills,t:(performance.now()-run.t0)/1000,won:!!run.won,bosses:(run.freed||[]).slice(),practice:!!run.practice,at:Date.now()};D.history=(D.history||[]).concat(entry).slice(-30);if(!run.practice){D.counted=1;if(sc>(D.best||0)){D.best=sc;D.floor=run.floor;D.won=run.won;D.kills=run.kills;isNew=true}}M.daily[run.day]=D;best=D.best||0;try{if(TT.dailySubmit)TT.dailySubmit(entry,D)}catch(e){}}
 const fresh=checkUnlocks(M);saveMeta(M);return{sc,best,isNew,fresh}}
function summary(r){const t=(performance.now()-run.t0)/1000;return `SCORE ${r.sc.toLocaleString()}${run.mode=='daily'?' · DAILY '+run.day+(run.practice?' · PRACTICE (NOT COUNTED)':' · COUNTED')+' BEST '+(r.best||0).toLocaleString()+(r.isNew?' ★ NEW BEST':''):''}<br>
 FLOOR ${run.floor} · KILLS ${run.kills} (${run.elites} ELITE) · SECRETS ${run.secrets} · CURSED ${run.cursed} · TIME ${fmt(t)}<br>
 SKULLZ EARNED ${run.bonesTotal} · WEAPONS FOUND ${run.wfound||0} · CHESTS ${run.chests||0} · FREED: ${run.freed.length?run.freed.join(', '):'NONE'}<br>
 BUILD: ${Object.keys(P.ups).map(k=>UPS.find(u=>u.id==k).n+(P.ups[k]>1?' x'+P.ups[k]:'')).join(', ')||'NONE'}${P.syn.length?'<br>SYNERGIES: '+P.syn.map(s=>SYNERGIES.find(x=>x.id==s).n).join(', '):''}<br>SEED ${run.seed} · MODE ${run.mode.toUpperCase()}`+
 (r.fresh.length?'<br><b class="unl">UNLOCKED: '+r.fresh.map(u=>u.n).join(' · ')+'</b>':'')}
function showVictory(){state='victory';SFX.win();const r=recordRun();$('vs').innerHTML=summary(r);$('vcont').style.display=unlocked('endless')&&run.mode!='daily'?'':'none';show('victory')}
function keepGoing(){if(state!='victory')return;run.mode='endless';run.won=false;run.counted=1;state='play';nextFloor()}
function end(){state='dead';$('dline').textContent=DEATH_LINES[(Math.random()*DEATH_LINES.length)|0];const r=recordRun();$('ds').innerHTML=summary(r);show('dead')}
// ---------- title ----------
function today(){try{return new Intl.DateTimeFormat('en-CA',{timeZone:'America/New_York',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}catch(e){const p=new Date().toLocaleString('en-CA',{timeZone:'America/New_York'});return p.slice(0,10)}}
function titleUI(){const M=meta();$('tcrew').textContent='CREW: '+roster()+' (+'+crewBonus()+' MAX HP)';
 const D=M.daily[today()];$('bdaily').innerHTML='DAILY RUN<small>'+today()+' ET'+(D&&D.counted?((D.best?' · BEST '+D.best.toLocaleString():' · PLAYED')+' · PRACTICE'):' · 1 COUNTED ATTEMPT')+'</small>';
 const eu=M.unlocked.includes('endless');$('bendless').disabled=!eu;$('bendless').innerHTML='ENDLESS<small>'+(eu?'NO FINISH LINE':'LOCKED: BEAT THE GLITCH')+'</small>';
 const wl=[{n:WEAPONS[0].n,w:0}].concat(UNLOCKS.filter(u=>u.kind=='weapon'&&u.w!=3&&M.unlocked.includes(u.id)).map(u=>({n:WEAPONS[u.w].n,w:u.w}))).concat(M.unlocked.includes('wpn_rail')?[{n:WEAPONS[3].n,w:3}]:[]);
 const pl=[{n:'NONE',id:''}].concat(UNLOCKS.filter(u=>u.kind=='perk'&&M.unlocked.includes(u.id)).map(u=>({n:UPS.find(x=>x.id==u.u).n,id:u.id})));
 const L=M.loadout||{w:0,perk:''};const wi=Math.max(0,wl.findIndex(x=>x.w==L.w)),pi=Math.max(0,pl.findIndex(x=>x.id==L.perk));
 $('lw').textContent='START WEAPON: '+wl[wi].n+(wl.length>1?' ▸':'');$('lp').textContent='START PERK: '+pl[pi].n+(pl.length>1?' ▸':'');
 $('lw').onclick=()=>{const m=meta();m.loadout={...m.loadout,w:wl[(wi+1)%wl.length].w};saveMeta(m);titleUI()};$('lp').onclick=()=>{const m=meta();m.loadout={...m.loadout,perk:pl[(pi+1)%pl.length].id};saveMeta(m);titleUI()};
 $('lsg').textContent='🕶 SUNGLASSES MODE: '+(M.shades===1?'ON':'OFF');$('lsg').title='Fewer and softer flashes and glitch effects';$('lsg').onclick=()=>{const m=meta();m.shades=m.shades===1?0:1;shadesOn=m.shades===1;saveMeta(m);titleUI()};
 const c=crew();$('cotys').innerHTML='COTYS FREED: '+BOSSES.filter(b=>b.freed).map(b=>c[b.freed]?'<b style="color:'+b.col+'">'+b.freed+(b.perk?' ('+b.perk.n+')':'')+'</b>':(b.secret?'??? (EVERYONE HAS SECRETS)':'<s>'+b.freed+'</s>')).join(' · ');
 const h=new Date().getHours();$('greet').textContent='GOOD '+(h<12?'MORNING':h<18?'AFTERNOON':'EVENING')+' XTWITTER LAND';$('quip').textContent=QUIPS[(Math.random()*QUIPS.length)|0];
 $('lsh').textContent='SCREEN SHAKE: '+(M.shake!==0?'ON':'OFF');$('lsh').onclick=()=>{const m=meta();m.shake=m.shake!==0?0:1;shakeOn=!!m.shake;saveMeta(m);titleUI()};
 $('unl').innerHTML='UNLOCKS '+M.unlocked.length+'/'+UNLOCKS.length+'<br>'+UNLOCKS.map(u=>M.unlocked.includes(u.id)?`<b>✔ ${u.n}</b>`:`<s>🔒 ${u.n} — ${u.how}</s>`).join('<br>');
 $('tstats').textContent=M.runs?`RUNS ${M.runs} · WINS ${M.wins} · BEST FLOOR ${M.bestFloor} · KILLS ${M.kills}`:''}
for(const b of document.querySelectorAll('[data-start]'))b.addEventListener('click',()=>start(b.dataset.start||'standard'));
for(const b of document.querySelectorAll('[data-menu]'))b.addEventListener('click',()=>{state='title';titleUI();show('title');ATTRACT.begin()});
$('fcont').addEventListener('click',toUpgrade);$('vcont').addEventListener('click',keepGoing);$('leave').addEventListener('click',leaveShop);$('reroll').addEventListener('click',reroll);
$('dretry').addEventListener('click',()=>start(run.mode=='endless'?'standard':run.mode));

const QUIPS=['TRUST EVERYONE. BE MEAN.','TRUST NO ONE, BE NICE.','IN COTY WE TRUSTY','IT\'S PRONOUNCED CO-TEE.','1 LIKE = 1 LIKE','THEY DONT CALL ME MR. TOASTY FOR NOTHING.','LIKE, SUBSCRIBE AND RETWEET.','ULTRA DELUXE PREMIUM SUPER HEAVY EDITION','#ITIA','THEY DONT KNOW IT HAS 850HP.'];
const DEATH_LINES=['OUT OF AIR, OUT OF TIME.','THERE IS NO ESCAPE.','I\'M ALWAYS THE SCAPE GOAT.','GOODNIGHTMORNINGTWITTER','YOU GOT BURNT.'];
const CLEAR_LINES=['#ITIA','THIS IS ART!','BAG SECURED.','CLEARED'];
setInterval(()=>{if(state=='title'&&$('quip'))$('quip').textContent=QUIPS[(Math.random()*QUIPS.length)|0]},4000);
