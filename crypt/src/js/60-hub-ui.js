// ---- THE CRYPT (hub town) + DOM menus ----
const NPCS=[
 {id:'smith',name:'BRICK THE TOASTMASTER',spr:'npc_smith',tx:3,ty:2,sign:'UPGRADES',say:'GOLD IN, SKULL OUT. EVERYTHING HERE IS PERMANENT.'},
 {id:'wizard',name:'THE STONE PLACE WIZARD',spr:'npc_wizard',tx:11,ty:2,sign:'RELICS',say:'WE MET AT A STONE PLACE, REMEMBER? UNLOCK A RELIC AND THE CRYPT MAY OFFER IT TO YOU.'},
 {id:'cat',name:'THE OFFICE CAT',spr:'npc_cat',tx:2,ty:6,sign:'STATS',say:'THIS FREAKING CAT, I SWEAR.'},
];
function makeHubRoom(){const grid=new Uint8Array(91);for(const[x,y]of[[0,0],[12,0],[0,6],[12,6],[5,0],[7,0]])grid[y*13+x]=x==5||x==7?2:1;grid[3*13+6]=3;
 for(const n of NPCS)grid[(n.ty-1)*13+n.tx-1]=0;const r={kind:'hub',grid,doors:{},secretDoors:{},hubGate:true,cleared:true,seed:777,gx:0,gy:0};r.bg=bakeRoom(r,'hub');
 const g=r.bg.getContext('2d'),P=new PB(RPW*HD,RPH*HD);
 // --- the stairs down (gate) ---
 const gx=RPW*HD/2;P.box(gx-30,0,60,34,'#2a3a38',3);P.rect(gx-26,0,52,32,'#000000');for(let i=0;i<6;i++)P.rect(gx-24+i*2,2+i*5,48-i*4,3,mix('#4a3816','#000000',i/6));
 P.rect(gx-28,0,2,33,'#ffd400');P.rect(gx+26,0,2,33,'#ffd400');P.rect(gx-30,0,60,3,'#ffd400');P.rect(gx-30,2,60,1,'#8a6a10');
 // --- BRICK'S FORGE (upgrades) ---
 const fx=60;P.box(fx,0,104,30,'#5a2a1a',2);for(let y=6;y<30;y+=5)for(let x=fx+((y/5)%2)*6;x<fx+104;x+=12)P.rect(x,y,11,4,mix('#6a3420','#8a4a2a',((x*7+y)%5)/5));
 for(let x=fx;x<fx+104;x+=6){P.box(x,0,6,6,'#8a1f1a',2)}P.box(fx+92,0,12,16,'#4a2418',1);P.rect(fx+90,0,16,3,'#2a1410');
 P.rect(fx+40,8,24,20,'#1a0804');for(let j=0;j<18;j++)P.rect(fx+42,10+j,20,1,mix('#3a1004','#ff8a00',j/18));P.rect(fx+44,24,16,3,'#ffd400');P.box(fx+46,20,12,5,'#3a3e4a',1);P.rect(fx+50,25,4,3,'#3a3e4a');
 P.rect(fx+38,6,28,2,'#2a1410');for(let x=fx;x<fx+104;x+=8){P.rect(x,30,8,4,(x/8)%2?'#0b9191':'#f6d36b');P.ell(x+4,34,4,2,(x/8)%2?'#0b9191':'#f6d36b',{flat:1,clip:(a,b)=>b>=34})}
 P.box(fx+8,12,22,12,'#3a3644',1);P.rect(fx+10,14,18,8,'#c8862a');P.rect(fx+11,15,7,3,'#ffd400');P.rect(fx+20,15,6,6,'#a9b3bd'); // window w/ tools
 // --- THE WIZARD'S TOWER (relics) ---
 const wx=316;P.box(wx,0,104,30,'#3b1a70',2);for(let y=4;y<30;y+=6)for(let x=wx+((y/6)%2)*7;x<wx+104;x+=14)P.rect(x,y,13,5,mix('#4b2290','#5a2aa8',((x*3+y)%7)/7));
 for(let x=wx;x<wx+104;x+=10)P.rect(x,0,6,4,'#5a2aa8');P.ell(wx+52,15,10,10,'#1a0830',{flat:1});P.ell(wx+52,15,8,8,'#00a8c0');P.rect(wx+51,7,2,16,'#e8ffff');P.rect(wx+44,14,16,2,'#e8ffff');
 P.box(wx+8,4,14,22,'#ff2bd6',1);P.tri(wx+8,26,wx+22,26,wx+15,31,'#ff2bd6');P.set(wx+15,12,'#ffd400');P.rect(wx+13,14,5,1,'#ffd400');P.set(wx+15,10,'#ffffff');
 P.ell(wx+86,20,5,5,'#9be7ff');P.box(wx+80,24,12,3,'#8a5a2b',1);
 for(let x=wx;x<wx+104;x+=8){P.rect(x,30,8,4,(x/8)%2?'#7a2cff':'#ff2bd6');P.ell(x+4,34,4,2,(x/8)%2?'#7a2cff':'#ff2bd6',{flat:1,clip:(a,b)=>b>=34})}
 // --- lantern posts by the gate ---
 for(const lx of[88,152]){P.box(lx*HD-4,0,8,10,'#3a3e4a',1);P.rect(lx*HD-3,2,6,5,'#ffd400')}
 // --- office cat corner: rug + desk with a CRT monitor ---
 const rx=(TILE+6)*HD,ry=(5*TILE+4)*HD;P.box(rx,ry,72,44,'#3b1537',3);for(let i=4;i<68;i+=8)P.rect(rx+i,ry+4,4,36,'#5a1f6a');P.rect(rx+3,ry+3,66,1,'#ffd400');P.rect(rx+3,ry+40,66,1,'#ffd400');
 for(let i=0;i<9;i++)P.rect(rx+4+i*8,ry+44,2,3,'#ffd400');
 const dx0=40,dy0=252;P.box(dx0,dy0,84,30,'#6a4a2a',2);P.rect(dx0+2,dy0+2,80,2,'#8a6a40');P.box(dx0+8,dy0-14,30,24,'#5c6570',3);P.rect(dx0+12,dy0-10,22,16,'#0b0a0f');
 P.box(dx0+50,dy0+6,8,9,'#ff2045',2);P.rect(dx0+52,dy0+4,4,2,'#ffffff');P.box(dx0+62,dy0+8,16,10,'#f4f1e8',1);P.rect(dx0+64,dy0+11,10,1,'#9aa4b8');P.rect(dx0+64,dy0+14,8,1,'#9aa4b8');
 r.tvs.push({x:(dx0+12)/HD,y:(dy0-10)/HD,w:11,h:8});
 P.outline(INK);
 g.save();g.setTransform(1,0,0,1,0,0);g.drawImage(P.canvas(),0,0);g.restore();
 text5o(g,'DESCEND',RPW/2-text5w('DESCEND')/2,18.5,'#ffd400');
 for(const n of NPCS){const x=n.tx*TILE+8,y=n.ty*TILE-12;const w=text5w(n.sign)+6;
  g.fillStyle='#6b4a20';g.fillRect(x-w/2+2,y-4,.5,3);g.fillRect(x+w/2-2.5,y-4,.5,3);g.fillStyle=INK;g.fillRect(x-w/2-.5,y-2.5,w+1,10);g.fillStyle='#3a2414';g.fillRect(x-w/2,y-2,w,9);g.fillStyle='#5a3a20';g.fillRect(x-w/2,y-2,w,1);
  text5s(g,n.sign,x-text5w(n.sign)/2,y,'#f6d36b')}
 g.globalAlpha=.6;text5s(g,'REMEMBER, BE KIND.',RPW/2-text5w('REMEMBER, BE KIND.')/2,RPH-26,'#0b9191');g.globalAlpha=1;
 r.lights.push({x:56,y:22,r:30,col:'#ff8a00'});return r}
function enterHub(){GS.run=null;GS.slide=null;const P={x:RPW/2,y:RPH-34,vx:0,vy:0,r:5,face:1,walk:0,hero:SAVE.last||'toasty'};
 GS.hub={room:makeHubRoom(),P,parts:[],texts:[],cool:{}};GS.roomBg=GS.hub.room.bg;GS.mode='hub';setMode('hub');playSong('hub');
 if(GS.lastRun){const L=GS.lastRun;GS.lastRun=null;banner('THE CRYPT',L.bank?'+'+L.bank+' GOLD BANKED':'SPEND GOLD ON PERMANENT UPGRADES','#f6d36b',130)}
 else banner('THE CRYPT','TALK TO THE LOCALS. TAKE THE STAIRS TO DESCEND.','#f6d36b',130)}
function updateHub(){const H=GS.hub,P=H.P;const[mx,my]=readMove();P.vx=lerp(P.vx,mx*1.4,.28);P.vy=lerp(P.vy,my*1.4,.28);moveBody(P,P.vx,P.vy,true);if(mx)P.face=mx>0?1:-1;if(mx||my)P.walk+=.3;
 for(const n of NPCS){const x=n.tx*TILE+8,y=n.ty*TILE+8,d=Math.hypot(P.x-x,P.y-y);if(d>28)H.cool[n.id]=0;
  if(d<26&&!H.cool[n.id]){if(pressed('e')||KEYS.has('e')||pressed(' ')||pressed('Enter')||TOUCH.interact||d<15){H.cool[n.id]=1;TOUCH.interact=0;openPanel(n.id);return}}}
 if(P.y<TILE-2){P.y=TILE+6;P.vy=0;openSelect();return}updateParts()}
// ---- mode + overlays ----
const OVS=['title','select','panel','pause','over','settings','perk'];
function setMode(m){GS.mode=m;for(const id of OVS)$(id).classList.toggle('show',id==m);document.body.classList.toggle('playing',m=='play'||m=='hub');document.body.classList.toggle('inhub',m=='hub');GS.paused=m=='pause';
 if(m=='play'||m=='hub'){TOUCH.reset()}}
let PREV_MODE='hub';
let PANEL_T=0;function openPanel(id){PREV_MODE=GS.mode;setMode('panel');PANEL_T=performance.now();renderPanel(id)}
function iconCanvas(sprName,scale=3){const s=SPR[sprName];const c=mkc(s.w*scale,s.h*scale),g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s.c,0,0,s.w*scale,s.h*scale);return c}
function renderPanel(id){const n=NPCS.find(n=>n.id==id);$('pTitle').textContent=n.name;$('pSay').textContent=n.say;$('gold').textContent=SAVE.gold;const L=$('pList');L.innerHTML='';
 const row=(icon,title,desc,price,state,onbuy)=>{const b=document.createElement('button');b.className='row'+(state=='own'?' own':'');if(state=='poor'||state=='own')b.disabled=state=='poor';
  b.appendChild(iconCanvas(icon,3));const t=document.createElement('div');t.className='t';t.innerHTML=title+'<em>'+desc+'</em>';b.appendChild(t);const p=document.createElement('div');p.className='pr';p.textContent=price;b.appendChild(p);
  if(state=='buy')b.onclick=()=>{if(performance.now()-PANEL_T<600)return;onbuy();SFX.buy();save();renderPanel(id)};else if(state=='poor')b.onclick=()=>SFX.nope();L.appendChild(b);return b};
 if(id=='smith')for(const k in UPGRADES){const u=UPGRADES[k],lv=SAVE.up[k],mx=u.cost.length;if(lv>=mx){row('i_'+u.icon,u.name+' '+lv+'/'+mx,u.d,'MAXED','own');continue}
  const c=u.cost[lv];row('i_'+u.icon,u.name+' '+lv+'/'+mx,u.d,c+' G',SAVE.gold>=c?'buy':'poor',()=>{SAVE.gold-=c;SAVE.up[k]++})}
 if(id=='wizard'){for(const k of RELIC_SHOP){if(k=='hero_pyrite'){const own=SAVE.heroes.includes('pyrite');row('pyrite','UNLOCK: PYRITE SKULL',HEROES.pyrite.desc,own?'OWNED':'75 G',own?'own':SAVE.gold>=75?'buy':'poor',()=>{SAVE.gold-=75;SAVE.heroes.push('pyrite')});continue}
   const it=ITEMS[k],own=SAVE.relics.includes(k);row('i_'+k,'RELIC: '+it.name,it.d,own?'IN POOL':it.relic+' G',own?'own':SAVE.gold>=it.relic?'buy':'poor',()=>{SAVE.gold-=it.relic;SAVE.relics.push(k)})}
  for(const k of Object.keys(ITEMS).filter(k=>ITEMS[k].by)){const sd=SAVE.relics.includes(k),bn=BOSSES[ITEMS[k].by].name;row('i_'+k,'RELIC: '+ITEMS[k].name,sd?ITEMS[k].d:(ITEMS[k].by=='insider'?'DEFEAT ??? TO UNLOCK':'DEFEAT '+bn+' TO UNLOCK'),sd?'IN POOL':'BOSS',sd?'own':'poor',()=>{})}}
 if(id=='cat'){const S=SAVE.stats;const b=row('npc_cat','PET THE CAT','PURR. (DOES NOTHING. MEANS EVERYTHING.)','♥','buy',()=>{});b.onclick=()=>{SFX.meow();b.querySelector('em').textContent=FX.pick(['PURRRR.','THE CAT ALLOWS IT.','MY CAT.','*KNOCKS YOUR SKULL OFF THE DESK*'])};
  const box=document.createElement('div');box.className='stats';box.style.fontSize='9px';box.style.margin='8px auto';box.innerHTML=[['RUNS',S.runs],['DEATHS',S.deaths],['CRYPT CLEARS',S.clears],['DEEPEST FLOOR',S.best],['KILLS',S.kills],['BOSSES BEATEN',S.boss],['GOLD BANKED',S.goldEarned],['RELICS',SAVE.relics.length+' / '+(RELIC_SHOP.length-1+Object.keys(ITEMS).filter(k=>ITEMS[k].by).length)],['DODGE ROLLS',SAVE.stats.rolls],['GLITCHES PICKED',SAVE.stats.perks]].map(([a,b])=>`<span>${a}</span><span>${b}</span>`).join('');L.appendChild(box);
  const tip=document.createElement('p');tip.textContent='TIP: '+FX.pick(['SHOOT CRACKED-LOOKING WALLS. EVERYONE HAS SECRETS.','SIDESTEP FAT COTY\'S RAM. HE BONKS THE WALL AND TAKES DOUBLE DAMAGE.','DODGE ROLL THROUGH BULLETS. YOU CANT GET HIT MID-ROLL.','A BLANK DELETES EVERY BULLET ON SCREEN. SAVE ONE FOR BOSSES.','ROLL INTO A TABLE TO FLIP IT INTO COVER.','SHOOT THE SODA KEGS. STAND BACK.','DYING BANKS 75% OF YOUR GOLD. CLEARING THE CRYPT BANKS ALL OF IT.','SHOP PRICES DROP 25% FOR THE PYRITE SKULL.','THAT COIN IS LOOKING AT YOU. DON\'T CLICK THAT LINK.']);L.appendChild(tip)}}
$('bClose').onclick=()=>{if(performance.now()-PANEL_T<300)return;setMode(PREV_MODE);if(GS.hub){const P=GS.hub.P;P.y=Math.min(P.y+10,RPH-24)}};
// ---- character select ----
let SEL=SAVE.last||'toasty';
function openSelect(){setMode('select');const C=$('cards');C.innerHTML='';if(!SAVE.heroes.includes(SEL))SEL='toasty';
 for(const id of HERO_ORDER){const H=HEROES[id],own=SAVE.heroes.includes(id);const b=document.createElement('button');b.className='card'+(id==SEL?' sel':'')+(own?'':' lock');b.dataset.hero=id;
  const cvs=iconCanvas(H.spr,6);cvs.dataset.hero=id;b.appendChild(cvs);b.insertAdjacentHTML('beforeend',`<b>${H.name}</b><i>${H.tag}</i><small>${own?H.desc:'LOCKED: UNLOCK AT THE WIZARD (75 GOLD)'}</small>
  <div class="stats"><span>HEARTS</span><span>${'♥'.repeat((H.hp+SAVE.up.hp*2)/2)}</span><span>DAMAGE</span><span>${(H.dmg+SAVE.up.dmg*.5).toFixed(1)}</span><span>FIRE RATE</span><span>${(60/H.rate).toFixed(1)}/S</span><span>SPEED</span><span>${H.spd.toFixed(2)}</span><span>STARTS WITH</span><span>${ITEMS[H.start].name}</span></div>`);
  b.onclick=()=>{if(!own){SFX.nope();return}SEL=id;SFX.coin();for(const c of C.children)c.classList.toggle('sel',c.dataset.hero==id)};
  b.ondblclick=()=>{if(own){SEL=id;go()}};C.appendChild(b)}
 const go=()=>{startRun(SEL,QS.get('seed')?+QS.get('seed'):0)};$('bGo').onclick=go;animCards()}
let CARD_T=0;function animCards(){clearInterval(CARD_T);let f=0;CARD_T=setInterval(()=>{if(GS.mode!='select'){clearInterval(CARD_T);return}f++;
 for(const c of document.querySelectorAll('#cards canvas')){const id=c.dataset.hero,sel=id==SEL;const n=sel?'h_'+id+'_d_w'+(f%4):'h_'+id+'_d_i'+((f>>2)%2);const s=SPR[n];if(!s)continue;const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);g.imageSmoothingEnabled=false;g.drawImage(s.c,0,0,c.width,c.height)}},140)}
$('bBackSel').onclick=()=>{if(GS.hub)setMode('hub');else setMode('title')};
$('bDescend').onclick=()=>openSelect();$('bHub').onclick=()=>enterHub();
$('bToHub').onclick=()=>enterHub();
// ---- pause + settings ----
function pause(){if(GS.mode!='play'&&GS.mode!='hub')return;PREV_MODE=GS.mode;setMode('pause');buildSettings($('setBox'));const run=GS.run;
 $('pItems').innerHTML=run?('ITEMS: '+(run.P.order.map(k=>ITEMS[k].name).join(' · ')||'NONE')+(run.syn.size?'<br><span style="color:#ff2bd6">SYNERGIES: '+[...run.syn].map(s=>SYNERGIES.find(x=>x.id==s).name).join(' · ')+'</span>':'')):'THE CRYPT';
 $('bQuit').style.display=run?'':'none';$('bQuit').textContent='ABANDON RUN (BANK 75%)'}
$('bResume').onclick=()=>setMode(PREV_MODE);$('bQuit').onclick=()=>{const run=GS.run;if(!run)return;run.over=true;SAVE.stats.deaths++;endRun(false,Math.floor(run.P.gold*.75))};
$('bSetT').onclick=()=>{setMode('settings');buildSettings($('setBox2'))};$('bSetClose').onclick=()=>setMode('title');
function buildSettings(box){box.innerHTML='';const S=SAVE.set;
 const rng=(k,label)=>{const d=document.createElement('label');d.className='set';d.innerHTML=`<span>${label}</span>`;const i=document.createElement('input');i.type='range';i.min=0;i.max=100;i.value=S[k];i.oninput=()=>{S[k]=+i.value;auVol();save()};d.appendChild(i);box.appendChild(d)};
 const tog=(k,label,after)=>{const d=document.createElement('div');d.className='set';d.innerHTML=`<span>${label}</span>`;const b=document.createElement('button');const upd=()=>b.textContent=S[k]?'ON':'OFF';upd();b.onclick=()=>{S[k]=S[k]?0:1;upd();save();after&&after()};d.appendChild(b);box.appendChild(d)};
 rng('music','MUSIC');rng('sfx','SFX');tog('fx','ACID-VIBE GLITCH FX');tog('scan','SCANLINES',applySettings);tog('shake','SCREEN SHAKE');tog('autofire','AUTO-FIRE NEAR ENEMIES');tog('assist','AIM ASSIST');tog('light','LIGHTING + GLOW');tog('nums','DAMAGE NUMBERS');tog('crt','CRT MODE',applySettings);tog('lefty','LEFT-HANDED TOUCH (SWAP STICKS)',()=>layoutSticks());tog('broswap','BRO SWAP: RESPAWN AS THE SKULL YOU RESCUED')}
function applySettings(){document.body.classList.toggle('noscan',!SAVE.set.scan);document.body.classList.toggle('crt',!!SAVE.set.crt)}
applySettings();
$('quip').textContent=FX.pick(QUIPS);
$('tHint').innerHTML=IS_TOUCH?'LEFT STICK MOVE · RIGHT STICK AIM + FIRE · ROLL + BLANK + SPECIAL BUTTONS · LEFT-HANDED MODE IN SETTINGS':'WASD MOVE · ARROWS / MOUSE SHOOT · SPACE / SHIFT / RIGHT-CLICK ROLL · R / C / MIDDLE-CLICK SPECIAL · Q BLANK · E FLIP TABLE · M MAP · ESC PAUSE';
