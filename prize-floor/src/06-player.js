
// ================= PLAYER / INTERACTION =================
const play={pos:new THREE.Vector3(0,1.6,4.2),yaw:0,pitch:-.05,mode:'walk',machine:null,keys:{},locked:false,started:false,tween:null,target:null};
const TARGETS=[
 {id:'prizes',p:new THREE.Vector3(-12.6,1.1,0),r:2.9,label:'E · Browse prizes',act:()=>openPrizes()},
 {id:'toaster',p:new THREE.Vector3(13.3,1.2,-2.6),r:2.6,label:'E · Feed Stubs to the Stub Toaster',act:()=>feedToaster()},
 {id:'change',p:new THREE.Vector3(13.8,1.2,1.2),r:2.4,label:"E · Ask Uncle Crust for change",act:()=>askChange()},
 {id:'fridge',p:new THREE.Vector3(13.5,1.2,4.4),r:2.4,label:'E · Open the Swap Fridge',act:()=>openFridge()},
 {id:'binder',p:new THREE.Vector3(13.8,1.1,-5.6),r:2.4,label:'E · Open the Card Binder',act:()=>openBinder()},
];
Object.values(MACHINES).forEach(m=>TARGETS.push({id:m.id,p:m.target.p,r:m.target.r,label:m.target.label,act:()=>enterMachine(m.id),zone:m.zone||m.w.id}));
const _f=new THREE.Vector3(),_d=new THREE.Vector3();
function findTarget(){_f.set(0,0,-1).applyQuaternion(camera.quaternion);let best=null,bd=0;for(const t of TARGETS){if(t.zone&&t.zone!==curZone)continue;_d.copy(t.p).sub(camera.position);const dist=_d.length();if(dist>t.r)continue;_d.normalize();const dot=_d.dot(_f);if(dot>.78&&dot>bd){bd=dot;best=t}}return best}
// ---- v0.5.2 touch scheme per machine: g = drag gain, lr = show ◀ ▶, x = extra buttons [label,key], h = touch help
const TCFG={
 pusher:{g:1,lr:1,h:'TAP or USE drops a Token · DRAG or ◀ ▶ aims · NUDGE shakes the shelf'},
 toastomatic:{lr:0,h:'TAP: insert 2 Tokens · TAP again to POP at GOLDEN'},
 exitdrop:{lr:0,h:'TAP: drop the ball (2 Tokens) · time it into the static TV'},
 laneslide:{g:1,lr:1,x:[['▲ SLIDE','w'],['▼ SLIDE','s']],h:'◀ ▶ or DRAG picks a lane · TAP slides it · ▲ ▼ slide back'},
 toasterslot:{lr:0,h:'TAP: pull the lever (1 Token)'},
 rally:{g:1,lr:1,h:'TAP: start, then TAP to boost · DRAG or ◀ ▶ steers'},
 repairman:{g:1,lr:1,x:[['PEEK','w']],h:'◀ ▶ or DRAG picks a slice · TAP plays it · PEEK once per round'},
 gravegrabber:{g:4,lr:1,h:'TAP: 3 Tokens · TAP stops the claw across · TAP again stops it deep · ◀ ▶ nudge'},
 whackaglitch:{g:1,lr:1,x:[['1','1'],['2','2'],['3','3'],['4','4'],['5','5']],h:'TAP: 3 Tokens · TAP whacks · DRAG/◀ ▶ moves the mallet, or hit a TV 1-5'},
 lakejump:{g:14,lr:1,h:'TAP: 3 Tokens · DRAG or ◀ ▶ aims · TAP rolls at the power shown'},
 crumbstacker:{lr:0,x:[['TAKE MINOR','s']],h:'TAP: 2 Tokens · TAP drops each row · TAKE MINOR cashes out at 8'},
 tipjar:{g:14,lr:1,h:'DRAG or ◀ ▶ aims · TAP tosses 1 Token at the power shown'},
 breadwheel:{lr:0,h:'TAP: grab the wheel (2 Tokens) · TAP again to let it rip'},
 rerun:{g:1,lr:1,x:[['1','1'],['2','2'],['3','3'],['4','4']],h:'TAP: 3 Tokens · watch the rerun, then repeat it with 1-4'},
 critter:{g:3,lr:0,h:'TAP: 3 Tokens · DRAG aims the Toast Zapper · TAP fires'},
 derby:{lr:0,h:'TAP: 3 Tokens · TAP on the beat as each note hits the line'},
 capsule:{lr:0,h:'TAP: 2 Tokens · TAP 3 times to crank'},
 hockey:{g:3,lr:0,h:'TAP: 2 Tokens · DRAG moves your spatula · TAP smashes · first to 5'},
 bell:{lr:1,h:'TAP: 2 Tokens · MASH TAP (or ◀ ▶) for power · TAP again in the middle'},
 chcascade:{g:1,lr:1,h:'TAP drops a Token · DRAG or ◀ ▶ aims · drop into the moving TUNER CUP to spin the reels · NUDGE shakes'},
 pitcarousel:{g:1,lr:1,h:'TAP drops onto the turntable · DRAG or ◀ ▶ aims · time it into the PIT POCKET · 3 flags open the gates'},
 dungeondrop:{g:1,lr:1,h:'TAP drops a Token down the pin board · DRAG or ◀ ▶ aims · the middle TREASURE slot spins the wheel'},
 towertopple:{g:1,lr:1,x:[['LIFT','l']],h:'TAP drops a Token · DRAG or ◀ ▶ aims · knock the tower over · LIFT sends right-side coins back up'},
 rivalrush:{g:1,lr:1,x:[['CLAW','c']],h:'TAP drops a Token · DRAG or ◀ ▶ aims · CLAW scoops tier 2 when charged · chain 10 quick wins for FEVER'},
 bowl:{g:2,lr:1,h:'TAP: 3 Tokens · DRAG or ◀ ▶ aims · TAP locks POWER · TAP locks SPIN and rolls'}};
function tcfg(m){return TCFG[m.id]||TCFG[m.kind==='pusher'?'pusher':m.id]||{g:1,lr:1,h:'TAP or USE plays · DRAG or ◀ ▶ aims'}}
function touchMachineUI(m){const c=m?tcfg(m):null;$('tLR').style.display=c&&c.lr?'flex':'none';$('tNudge').style.display=m&&m.kind==='pusher'?'block':'none';
 const x=$('tX');x.innerHTML='';if(c&&c.x)for(const [lab,k] of c.x){const b=document.createElement('button');b.textContent=lab;b.dataset.k=k;x.appendChild(b)}
 document.body.classList.toggle('inMachine',!!m)}
function enterMachine(id){const m=MACHINES[id];if(!m)return;play.mode='machine';play.machine=id;const v=m.view;
 const mm=new THREE.Matrix4().lookAt(v.pos,v.look,new THREE.Vector3(0,1,0));const q=new THREE.Quaternion().setFromRotationMatrix(mm);
 play.tween={from:{p:camera.position.clone(),q:camera.quaternion.clone()},to:{p:v.pos.clone(),q},t:0};$('mhelp').textContent=isTouch?tcfg(m).h+' · BACK leaves':m.help;$('mhelp').style.display='block';$('cross').style.display='none';$('prompt').style.display='none';play.target=null;
 if(isTouch)touchMachineUI(m);
 if(m.kind==='pusher'){m.dispDirty=true;msg(`${m.name}: ${m.rule1}`)}m.enter&&m.enter()}
function exitMachine(){if(play.mode!=='machine')return;play.mode='walk';play.machine=null;$('mhelp').style.display='none';$('cross').style.display='block';if(isTouch)touchMachineUI(null);
 play.tween={from:{p:camera.position.clone(),q:camera.quaternion.clone()},to:{p:play.pos.clone(),q:new THREE.Quaternion().setFromEuler(new THREE.Euler(play.pitch,play.yaw,0,'YXZ'))},t:0}}
function interact(){if(play.mode==='walk'){const t=findTarget();if(t)t.act()}else if(play.mode==='machine')machineAction()}
function machineAction(){if(play.tween)return;const m=MACHINES[play.machine];if(m)m.action()}
function feedToaster(){if(S.stubs<1){SFX.deny();msg('No uncounted Stubs. The Stub Toaster stares at you, hungry.');return}if(ST.feeding)return;ST.feeding=true;ST.strip.visible=true;msg(`Toasting ${Math.floor(S.stubs)} Stubs... crunch crunch.`,'#ff2bd6')}
function askChange(){const now=Date.now();if(S.tokens>=5){msg(`Uncle Crust: "You've got ${S.tokens} Tokens. Go spend 'em, champ."`);return}
 if(now-S.changeAt<45000){msg(`Uncle Crust is counting lint. Try again in ${Math.ceil((45000-(now-S.changeAt))/1000)}s.`);return}
 S.changeAt=now;S.tokens+=25;SFX.fanfare();msg('Uncle Crust slides you 25 Tokens. "Don\'t tell your mother."','#00f0ff');hud();markSave()}
const _stp=new THREE.Vector3(ST.x,1.2,ST.z);
function updateToaster(dt){if(!ST.feeding)return;const rate=Math.max(14,S.stubs*.8);ST.acc+=rate*dt;let n=Math.floor(ST.acc);if(n>0){ST.acc-=n;n=Math.min(n,Math.floor(S.stubs));S.stubs-=n;S.counted+=n;if(camera.position.distanceTo(_stp)<8)SFX.tick();hud();markSave()}
 ST.strip.material.map.offset.y-=dt*2.5;if(S.stubs<1){S.stubs=0;ST.feeding=false;ST.strip.visible=false;ST.acc=0;SFX.fanfare();msg(`Toasted! ${S.counted} counted Stubs on your toast-watch.`,'#00f0ff');hud();markSave()}drawToasterScreen()}

// ================= CARDS =================
function awardCard(wing,at){const set=CARDS[wing];const missing=set.map((c,i)=>i).filter(i=>!(S.cards[`${wing}:${i}`]>0));const i=(missing.length&&Math.random()<.65)?pick(missing):randi(0,4);const k=`${wing}:${i}`;const dup=S.cards[k]>0;S.cards[k]=(S.cards[k]||0)+1;
 SFX.card();if(at){popText(at,`CARD!`,WING[wing].col);burst(at,0xffffff,40,1.4)}msg(`${dup?'Duplicate':'NEW'} CARD: ${set[i][1]} ${set[i][0]} (${WING[wing].name})${dup?' · swap dupes at the Swap Fridge':''}`,WING[wing].col);
 const have=set.every((c,j)=>S.cards[`${wing}:${j}`]>0);const pl=SETPLUSH[wing];if(have&&!S.owned.includes(pl.id)){S.owned.push(pl.id);setTimeout(()=>{SFX.fanfare();glitch(.8);msg(`FULL SET! ${pl.name} unlocked. It's on the top shelf of YOUR HAUL.`,'#FFD400');refreshHaul()},700)}
 hud();writeSave(false)}

// ================= MODALS =================
const modal={open:false,kind:null,prevMode:'walk',tab:'crypt'};
function openModal(kind,html){if(!modal.open)modal.prevMode=play.mode;modal.open=true;modal.kind=kind;play.mode='modal';$('mbox').innerHTML=html;$('modal').style.display='flex';if(document.pointerLockElement)document.exitPointerLock();$('prompt').style.display='none';play.target=null}
function closeModal(){if(!modal.open)return;modal.open=false;modal.kind=null;$('modal').style.display='none';play.mode=modal.prevMode||'walk';if(play.mode==='walk')$('cross').style.display='block';relock()}
function relock(){if(!isTouch&&play.started&&!document.pointerLockElement){try{const p=canvas.requestPointerLock();if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
function tabs(sel){return `<div class="tabs">${WINGS.map(w=>`<button data-tab="${w.id}" class="${w.id===sel?'on':''}">${w.name}</button>`).join('')}</div>`}
function bindTabs(fn){$('mbox').querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{modal.tab=b.dataset.tab;fn()})}
function openPrizes(){const w=modal.tab;
 const rows=PRIZES.filter(p=>p.wing===w).map(p=>{const own=S.owned.includes(p.id);const btn=p.set?`<button disabled>${own?'ON YOUR SHELF':'CARD SET REWARD'}</button>`:`<button data-buy="${p.id}" ${own||S.counted<p.cost?'disabled':''}>${own?'ON YOUR SHELF':p.cost+' STUBS'}</button>`;return `<div class="prize"><div class="ic">${p.ic}</div><div class="nm">${p.name}<small>${p.desc}</small></div>${btn}</div>`}).join('');
 openModal('prizes',`<h3>CRUSTY'S PRIZE COUNTER</h3><p>Counted Stubs: <b style="color:#00f0ff">${S.counted}</b> · Uncounted: ${Math.floor(S.stubs)} (feed those to the Stub Toaster first)</p>${tabs(w)}${rows}<div style="text-align:right;margin-top:12px"><button id="mClose">BACK TO THE FLOOR (E)</button></div>`);
 $('mbox').querySelectorAll('[data-buy]').forEach(b=>b.onclick=()=>buy(b.dataset.buy));$('mClose').onclick=closeModal;bindTabs(openPrizes)}
function buy(id){const p=PRIZE[id];if(!p||p.set||S.owned.includes(id)||S.counted<p.cost){SFX.deny();return false}S.counted-=p.cost;S.owned.push(id);SFX.fanfare();glitch(.4);msg(`${p.name} is yours! It's on the YOUR HAUL shelf.`,'#FFD400');refreshHaul();hud();writeSave(false);drawToasterScreen();
 const wingSet=PRIZES.filter(q=>q.wing===p.wing&&!q.set);if(wingSet.every(q=>S.owned.includes(q.id)))msg(`Every ${WING[p.wing].name} prize collected! Crusty is visibly moved.`,'#ff2bd6');if(modal.kind==='prizes')openPrizes();return true}
function swapValue(p){return Math.max(3,Math.round(p.cost*.4))}
function openFridge(){const owned=PRIZES.filter(p=>S.owned.includes(p.id)&&!p.set);const dupes=Object.entries(S.cards).filter(([k,n])=>n>1);
 const rows=owned.length?owned.map(p=>`<div class="prize"><div class="ic">${p.ic}</div><div class="nm">${p.name}<small>${WING[p.wing].name} · paid ${p.cost} Stubs</small></div><button data-swap="${p.id}">SWAP · ${swapValue(p)} TOKENS</button></div>`).join(''):'<p>No prizes to swap yet. Win some first!</p>';
 const drows=dupes.map(([k,n])=>{const [w,i]=k.split(':');const c=CARDS[w][+i];return `<div class="prize"><div class="ic">${c[1]}</div><div class="nm">${c[0]} ×${n}<small>${WING[w].name} duplicate card</small></div><button data-dupe="${k}">SWAP 1 · 2 TOKENS</button></div>`}).join('');
 openModal('fridge',`<h3>THE SWAP FRIDGE</h3><p>Trade prizes back for Tokens (40% of their Stub price). Set plushes are too huggable to swap. Tokens: <b style="color:#FFD400">${S.tokens}</b></p>${rows}${drows?'<p style="margin-top:14px">Duplicate cards:</p>'+drows:''}<div style="text-align:right;margin-top:12px"><button id="mClose">CLOSE THE FRIDGE (E)</button></div>`);
 $('mbox').querySelectorAll('[data-swap]').forEach(b=>b.onclick=()=>swapPrize(b.dataset.swap));$('mbox').querySelectorAll('[data-dupe]').forEach(b=>b.onclick=()=>swapDupe(b.dataset.dupe));$('mClose').onclick=closeModal}
function swapPrize(id){const p=PRIZE[id];if(!p||p.set||!S.owned.includes(id)){SFX.deny();return false}S.owned.splice(S.owned.indexOf(id),1);const v=swapValue(p);S.tokens+=v;SFX.golden();msg(`Swapped ${p.name} for ${v} Tokens. The fridge hums contentedly.`,'#ff2bd6');refreshHaul();hud();writeSave(false);if(modal.kind==='fridge')openFridge();return true}
function swapDupe(k){if(!(S.cards[k]>1)){SFX.deny();return false}S.cards[k]--;S.tokens+=2;SFX.card();msg('Duplicate card swapped for 2 Tokens.','#ff2bd6');hud();writeSave(false);if(modal.kind==='fridge')openFridge();return true}
function openBinder(){const w=modal.tab;const set=CARDS[w];const pl=SETPLUSH[w];const n=set.filter((c,i)=>S.cards[`${w}:${i}`]>0).length;
 const cards=set.map((c,i)=>{const k=S.cards[`${w}:${i}`]||0;return `<div class="card ${k?'got':''}"><div class="em">${c[1]}</div>${k?c[0]:'???'}<div class="ct">${k?'×'+k:''}</div></div>`}).join('');
 const tot=WINGS.map(x=>`${x.name.split(' ')[0]} ${CARDS[x.id].filter((c,i)=>S.cards[`${x.id}:${i}`]>0).length}/5`).join(' · ');
 openModal('binder',`<h3>CARD BINDER</h3><p>Cards fall onto the pusher shelves now and then. Push them off the front edge to collect. Full set of 5 = a plush.</p>${tabs(w)}<div class="cards">${cards}</div><p>${WING[w].name}: <b style="color:#FFD400">${n}/5</b> · Set reward: <b>${pl.ic} ${pl.name}</b> ${S.owned.includes(pl.id)?'(UNLOCKED)':''}</p><p style="font-size:12px">${tot}</p><div style="text-align:right;margin-top:12px"><button id="mClose">CLOSE (E / C)</button></div>`);
 $('mClose').onclick=closeModal;bindTabs(openBinder)}
function openNextChoice(){if(modal.open||!GS.queue.length||!play.started||camera.position.distanceTo(GS.worldPos)>8)return;GS.queue.shift();
 openModal('choice',`<h3>SKULL COIN! BURNT OR GOLDEN?</h3><p>The Skull Coin tumbled into the Stub Chute. The crypt offers a deal.</p><div class="choice">
 <button class="gold" id="cG">GOLDEN (G)<small>Safe and buttery: +25 Stubs right now.</small></button>
 <button class="burnt" id="cB">BURNT (B)<small>50/50: CHARRED FORTUNE (Gold Shelf coins pay x3 for 45s) or CRUSTED (next 6 coins pay nothing).</small></button></div>`);
 $('cG').onclick=()=>choose('golden');$('cB').onclick=()=>choose('burnt')}
function choose(c){if(modal.kind!=='choice')return;
 if(c==='golden'){S.stubs+=25;SFX.golden();msg('GOLDEN! +25 Stubs. Responsible. Boring. Delicious.','#FFD400')}
 else{if(Math.random()<.5){S.fortuneUntil=Date.now()+45000;S.crusted=0;SFX.golden();glitch(1);msg('CHARRED FORTUNE! Gold Shelf coins pay x3 for 45 seconds!','#ff5a00')}else{S.crusted=6;S.fortuneUntil=0;SFX.burnt();glitch(.8);msg('CRUSTED! The next 6 coins pay nothing. The crypt chews loudly.','#ff5a00')}}
 hud();markSave();closeModal();setTimeout(openNextChoice,300)}
