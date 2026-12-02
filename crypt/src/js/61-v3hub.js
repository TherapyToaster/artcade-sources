// ---- v0.3 THE CRYPT (hub): buildings stand IN the town square (roofs rise into the wall band, shadows on the floor),
// hanging signs, lit doors/windows, string lights, chimney smoke, a wandering nugget. New: tailor (gold-only cosmetics),
// curator (bestiary + trophies), challenge board. Free to play: no real money, no wallet, nothing pay-to-win.
NPCS.length=0;NPCS.push(
 {id:'smith',name:'BRICK THE TOASTMASTER',spr:'npc_smith',tx:2.5,ty:3,sign:'FORGE',say:'GOLD IN, SKULL OUT. EVERYTHING HERE IS PERMANENT.'},
 {id:'tailor',name:'LINT LOUISE, THE TAILOR',spr:'npc_tailor',tx:4.6,ty:3,sign:'TAILOR',say:'GOLD ONLY, HONEY. LOOKS DONT WIN FIGHTS. THEY JUST WIN HEARTS.'},
 {id:'curator',name:'THE CURATOR',spr:'npc_curator',tx:9.5,ty:3,sign:'TROPHIES',say:'EVERY MONSTER YOU BONK GOES IN THE BOOK. EVERY BOSS GETS A TROPHY.'},
 {id:'wizard',name:'THE STONE PLACE WIZARD',spr:'npc_wizard',tx:12,ty:3,sign:'RELICS',say:'WE MET AT A STONE PLACE, REMEMBER? UNLOCK A RELIC AND THE CRYPT MAY OFFER IT TO YOU.'},
 {id:'cat',name:'THE OFFICE CAT',spr:'npc_cat',tx:2,ty:6,sign:'STATS',say:'THIS FREAKING CAT, I SWEAR.'},
 {id:'board',name:'THE CHALLENGE BOARD',spr:'npc_board',tx:12,ty:6,sign:'CHALLENGES',say:'PIN A CHALLENGE TO YOUR NEXT RUN. MORE PAIN, MORE GOLD. (NO REAL MONEY. EVER.)'});
function npcArt3(){
 for(let f=0;f<3;f++){const P=new PBX(36,40);// LINT LOUISE: skeleton tailor, pincushion hat, measuring tape, scissors snip
  P.box(9,20,18,17,'#f8387f',4);P.rect(11,24,14,1,'#ffd400');for(let x=11;x<25;x+=3)P.set(x,24,'#1e2a55');P.ell(18,13,8,7.5,'#f4f1e8');P.rect(14,12,3,3,INK);P.rect(20,12,3,3,INK);P.set(15,13,'#ff8ac0');P.set(21,13,'#ff8ac0');
  for(let x=14;x<23;x+=2)P.rect(x,17,1,2,INK);P.ell(18,5,7,4,'#ff2045');for(const[x,y]of[[14,2],[18,1],[22,3]]){P.line(x,y+3,x,y-1,'#c9ccd6');P.set(x,y-2,'#ffd400')}
  const sn=f==1?2:0;P.line(28,22,32,18-sn,'#c9ccd6');P.line(28,22,33,22+sn,'#c9ccd6');P.ell(27,23,2,2,'#f4f1e8');P.ell(9,24,2.4,3,'#f4f1e8');P.rect(10,36,5,2,'#5a1f6a');P.rect(21,36,5,2,'#5a1f6a');P.outline(INK);P.reg('npc_tailor_'+f)}
 for(let f=0;f<3;f++){const P=new PBX(36,40);// THE CURATOR: monocle skull in a green blazer, holding a golden trophy
  P.box(9,20,18,17,'#1f6a45',3);P.rect(16,20,4,10,'#f4f1e8');P.tri(16,20,20,20,18,26,'#ff2045');P.ell(18,12,8.5,8,'#ece4d0');P.rect(13,11,3,3,INK);P.ell(22,12,3,3,'#9be7ff');P.rect(21,11,2,2,INK);P.line(25,13,26,20,'#ffd400');
  for(let x=14;x<23;x+=2)P.rect(x,17,1,2,INK);P.box(12,2,12,4,'#1e2a55',1);P.rect(10,5,16,2,'#1e2a55');
  const ty=f==1?-1:0;P.box(26,18+ty,8,6,'#ffd400',2);P.rect(29,24+ty,2,4,'#ffd400');P.rect(27,28+ty,6,2,'#c8862a');P.set(27,19+ty,'#ffffff');P.rect(11,36,5,2,'#24202e');P.rect(20,36,5,2,'#24202e');P.outline(INK);P.reg('npc_curator_'+f)}
 for(let f=0;f<3;f++){const P=new PBX(36,40);// CHALLENGE BOARD: cork board on legs, pinned notes (one flaps)
  P.box(6,22,4,16,'#6b4a20',1);P.box(26,22,4,16,'#6b4a20',1);P.box(2,4,32,24,'#8a5a2b',2);P.rect(4,6,28,20,'#c8925a');
  P.rect(6,8,9,7,'#f4f1e8');P.rect(18,7,10,8,'#ffd400');P.rect(7,17,10,7-(f==1?2:0),'#ff8ac0');P.rect(20,17,9,7,'#9be7ff');for(const[x,y]of[[10,8],[23,7],[12,17],[24,17]])P.set(x,y,'#ff2045');
  P.rect(7,10,6,1,'#5a5a6a');P.rect(19,10,7,1,'#5a3a10');P.rect(21,20,5,1,'#1e2a55');P.outline(INK);P.reg('npc_board_'+f)}
 for(const n of['tailor','curator','board'])SPR['npc_'+n]=SPR['npc_'+n+'_0']}
npcArt3();
// building painter (native px): walls, a roof that rises into the back wall band, a door with light spill, windows, floor shadow
function hubBuilding(P,x0,x1,o){const yT=o.top||8,yW=o.wallY||40,yB=96,W=x1-x0,cx=(x0+x1)/2;
 for(let y=yB;y<yB+10;y++)for(let x=x0-3;x<x1+3;x++){const v=P.get(x,y);if(!v)continue;const k=.5+.05*(y-yB);const r=v&255,g=v>>8&255,b=v>>16&255;P.d[y*P.w+x]=((255<<24)|((b*k)<<16)|((g*k)<<8)|(r*k))>>>0}
 P.box(x0,yW,W,yB-yW,o.wall,2);if(o.brick)for(let y=yW+4;y<yB-2;y+=6)for(let x=x0+((y/6)%2)*5;x<x1-2;x+=10){P.rect(x,y,9,1,mix(o.wall,'#000',.3));P.rect(x,y+1,1,4,mix(o.wall,'#000',.2));if(((x+y)&7)==0)P.set(x+2,y+2,mix(o.wall,'#000',.4))}
 else for(let y=yW+6;y<yB-4;y+=5)P.rect(x0+2,y,W-4,1,mix(o.wall,'#000',.12));
 P.rect(x0,yB-3,W,3,mix(o.wall,'#000',.45));P.rect(x0,yW,W,2,mix(o.wall,'#fff',.2));P.rect(x0,yW+2,W,1,mix(o.wall,'#000',.2));
 if(o.roof=='gable'){for(let y=yT;y<yW;y++){const k=(y-yT)/(yW-yT),hw=W/2*(.25+.85*k)+3;P.rect(cx-hw,y,hw*2,1,((y-yT)%5==0)?mix(o.roofC,'#000',.35):o.roofC)}P.rect(x0-4,yW-3,W+8,3,mix(o.roofC,'#000',.5))}
 else if(o.roof=='cone'){for(let y=yT;y<yW;y++){const k=(y-yT)/(yW-yT),hw=W/2*k+4;P.rect(cx-hw,y,hw*2,1,((y-yT)%4==0)?mix(o.roofC,'#000',.35):o.roofC)}P.rect(x0-4,yW-3,W+8,3,mix(o.roofC,'#000',.5));P.set(cx,yT-1,'#ffd400');P.set(cx,yT-2,'#ffd400')}
 else if(o.roof=='temple'){P.tri(x0-4,yW,x1+4,yW,cx,yT,o.roofC);P.tri(x0+6,yW-2,x1-6,yW-2,cx,yT+6,mix(o.roofC,'#000',.25));P.rect(x0-4,yW-3,W+8,3,mix(o.roofC,'#fff',.2))}
 const dw=o.doorW||20,dy=yB-26;P.box(cx-dw/2-2,dy-2,dw+4,28,mix(o.wall,'#000',.35),3);for(let j=0;j<24;j++)P.rect(cx-dw/2,dy+j,dw,1,mix('#000000',o.glow,j/30));P.rect(cx-dw/2,dy,dw,2,mix(o.glow,'#000',.6));
 P.rect(cx-dw/2-1,dy-1,1,26,mix(o.wall,'#fff',.08));P.rect(cx+dw/2,dy+8,1,2,mix(o.glow,'#fff',.4));
 for(const wx of o.win||[]){P.box(wx-7,yW+10,14,12,mix(o.wall,'#000',.4),1);P.rect(wx-5,yW+12,10,8,o.glow);P.rect(wx-5,yW+15,10,1,mix(o.wall,'#000',.4));P.rect(wx,yW+12,1,8,mix(o.wall,'#000',.4));P.rect(wx-4,yW+13,3,2,mix(o.glow,'#fff',.55));P.rect(wx-5,yW+12,10,1,mix(o.glow,'#fff',.2));P.rect(wx-7,yW+22,14,1,mix(o.wall,'#000',.5))}}
function makeHubRoom(){const grid=new Uint8Array(91);for(const[x,y]of[[0,6],[12,6],[5,0],[7,0]])grid[y*13+x]=x==5||x==7?2:1;grid[3*13+6]=3;
 for(const[a,b]of[[0,2],[3,4],[8,9],[10,12]])for(let x=a;x<=b;x++)for(let y=0;y<2;y++)grid[y*13+x]=9; // building footprints (solid, painted below)
 const r={kind:'hub',grid,doors:{},secretDoors:{},hubGate:true,cleared:true,seed:777,gx:0,gy:0};r.bg=bakeRoom(r,'hub');
 r.candles=r.candles.filter(c=>c.big||(c.x>98&&c.x<142));r.lights=r.lights.filter(l=>l.y>20||(l.x>98&&l.x<142));
 const HS=ART,g=r.bg.getContext('2d'),P=new PB(RPW*HS,RPH*HS);g.save();g.setTransform(1,0,0,1,0,0);
 {const tmp=mkc(P.w,P.h),tg=tmp.getContext('2d');tg.imageSmoothingEnabled=false;tg.drawImage(r.bg,0,0,P.w,P.h);P.d.set(new Uint32Array(tg.getImageData(0,0,P.w,P.h).data.buffer))}
 // --- the stairs down (gate) ---
 const gx=RPW*HS/2;P.box(gx-30,0,60,34,'#2a3a38',3);P.rect(gx-26,0,52,32,'#000000');for(let i=0;i<6;i++)P.rect(gx-24+i*2,2+i*5,48-i*4,3,mix('#4a3816','#000000',i/6));
 P.rect(gx-28,0,2,33,'#ffd400');P.rect(gx+26,0,2,33,'#ffd400');P.rect(gx-30,0,60,3,'#ffd400');P.rect(gx-30,2,60,1,'#8a6a10');
 for(const lx of[100,140]){P.box(lx*HS-4,22,8,44,'#3a3e4a',1);P.box(lx*HS-6,12,12,12,'#3a3e4a',2);P.rect(lx*HS-4,14,8,8,'#ffd400')}
 // --- BRICK'S FORGE ---
 hubBuilding(P,32,128,{wall:'#7a3420',brick:1,roof:'gable',roofC:'#3a2228',top:6,wallY:38,glow:'#ff8a00',win:[48,112],doorW:22});P.box(104,0,14,22,'#4a2418',1);P.rect(102,0,18,3,'#2a1410');
 P.box(44,74,20,8,'#3a3e4a',2);P.rect(48,82,6,6,'#3a3e4a');P.rect(42,72,24,2,'#5c6570'); // anvil out front
 // --- LINT LOUISE'S TAILOR ---
 hubBuilding(P,132,192,{wall:'#5a2a5a',roof:'gable',roofC:'#0b6a6a',top:14,wallY:40,glow:'#ff8ac0',win:[146],doorW:16});
 for(let x=134;x<170;x+=6){P.rect(x,46,6,6,(x/6)%2?'#ff8ac0':'#f4f1e8');P.ell(x+3,52,3,2,(x/6)%2?'#ff8ac0':'#f4f1e8',{flat:1,clip:(a,b)=>b>=52})}
 P.ell(146,55,2,2,'#f4f1e8');P.rect(145,57,3,6,'#f8387f'); // dress form in the window
 // --- THE CURATOR'S HALL (trophies) ---
 hubBuilding(P,288,348,{wall:'#6a7078',roof:'temple',roofC:'#8a90a0',top:6,wallY:42,glow:'#ffd400',win:[],doorW:18});for(const x of[294,340])P.box(x,44,6,50,'#c9ccd6',1);
 P.box(312,0,12,8,'#ffd400',2);P.rect(316,8,4,4,'#c8862a'); // trophy on the roof
 // --- THE WIZARD'S TOWER ---
 hubBuilding(P,352,448,{wall:'#3b1a70',brick:1,roof:'cone',roofC:'#5a2aa8',top:0,wallY:34,glow:'#00f0ff',win:[372,428],doorW:20});P.ell(400,48,8,8,'#1a0830',{flat:1});P.ell(400,48,6,6,'#00a8c0');P.rect(399,42,2,12,'#e8ffff');P.rect(394,47,12,2,'#e8ffff');
 // --- office cat corner: rug + desk with a CRT monitor ---
 const rx=(TILE+6)*HS,ry=(5*TILE+4)*HS;P.box(rx,ry,72,44,'#3b1537',3);for(let i=4;i<68;i+=8)P.rect(rx+i,ry+4,4,36,'#5a1f6a');P.rect(rx+3,ry+3,66,1,'#ffd400');P.rect(rx+3,ry+40,66,1,'#ffd400');
 const dx0=40,dy0=252;P.box(dx0,dy0,84,30,'#6a4a2a',2);P.rect(dx0+2,dy0+2,80,2,'#8a6a40');P.box(dx0+8,dy0-14,30,24,'#5c6570',3);P.rect(dx0+12,dy0-10,22,16,'#0b0a0f');
 P.box(dx0+50,dy0+6,8,9,'#ff2045',2);P.rect(dx0+52,dy0+4,4,2,'#ffffff');P.box(dx0+62,dy0+8,16,10,'#f4f1e8',1);
 r.tvs.push({x:(dx0+12)/HS,y:(dy0-10)/HS,w:11,h:8});
 {let overlay=P.canvas();if(HD>HS)overlay=scaleCanvas(overlay,HS,HD);g.drawImage(overlay,0,0)}g.restore();
 text5o(g,'DESCEND',RPW/2-text5w('DESCEND')/2,18.5,'#ffd400');
 // hanging signs on each building (pixel font), on a bracket
 NPCS.forEach((n,i)=>{const x=n.tx*TILE+8,y=n.ty>4?n.ty*TILE-14:(i%2?35:24);const w=text5w(n.sign)+6;g.fillStyle='#2a2d36';if(n.ty<=4&&i%2)g.fillRect(x-w/2+2,y-13,.5,10),g.fillRect(x+w/2-2.5,y-13,.5,10);
  g.fillStyle='#2a2d36';g.fillRect(x-w/2+2,y-4,.5,3);g.fillRect(x+w/2-2.5,y-4,.5,3);g.fillStyle=INK;g.fillRect(x-w/2-.5,y-2.5,w+1,10);g.fillStyle='#3a2414';g.fillRect(x-w/2,y-2,w,9);g.fillStyle='#5a3a20';g.fillRect(x-w/2,y-2,w,1);
  text5s(g,n.sign,x-text5w(n.sign)/2,y,'#f6d36b')});
 g.globalAlpha=.6;text5s(g,'REMEMBER, BE KIND.',RPW/2-text5w('REMEMBER, BE KIND.')/2,RPH-26,'#0b9191');g.globalAlpha=1;
 r.lights.push({x:40,y:36,r:30,col:'#ff8a00'},{x:56,y:40,r:30,col:'#ff8a00'},{x:72,y:34,r:24,col:'#ff8ac0'},{x:160,y:38,r:26,col:'#ffd400'},{x:200,y:40,r:30,col:'#00f0ff'});return r}
// ambient: forge sparks out the door, chimney smoke, tower orb motes, string lights + a wandering nugget (drawn in drawHub)
function hubAmbient(){const H=GS.hub;if(!H.amb){H.amb=[];for(let i=0;i<22;i++)H.amb.push({x:TILE+FX()*(RPW-2*TILE),y:TILE+FX()*(RPH-2*TILE),ph:FX()*TAU,col:FX()<.6?'#f6d36b':'#0b9191'});H.nug={x:150,dir:1,t:0}}
 for(const m of H.amb){m.ph+=.02;m.x+=Math.cos(m.ph)*.15;m.y+=Math.sin(m.ph*1.3)*.1-.02;if(m.y<TILE)m.y=RPH-TILE}
 if(GS.t%7==0)H.parts.push({x:40+(FX()-.5)*8,y:40,vx:(FX()-.5)*.3,vy:-.2-FX()*.2,life:36,col:FX()<.5?'#ff8a00':'#ffd400',s:1});
 if(GS.t%12==0)H.parts.push({x:55+(FX()-.5)*2,y:1,vx:.06+FX()*.1,vy:-.12,life:60,col:'#6a6a7a',s:2,smoke:1});
 if(GS.t%30==0)H.parts.push({x:200+(FX()-.5)*14,y:22,vx:0,vy:-.2,life:30,col:FX()<.5?'#00f0ff':'#ff2bd6',s:1});
 const N=H.nug;N.t++;N.x+=N.dir*.35;if(N.x>176||N.x<104)N.dir*=-1;if(GS.t%240==0&&FX()<.5)N.dir*=-1}
function drawHub(){const H=GS.hub,P=H.P;const ox=ROOMX,oy=ROOMY;bx.drawImage(H.room.bg,ox,oy,RPW,RPH);bx.save();bx.translate(ox,oy);if(typeof drawWallArt==='function')drawWallArt(H.room);
 const lights=[...roomLights(H.room)];
 for(const lx of[100,140]){lights.push({x:lx,y:9,r:40*flick(lx),a:.9,col:'#ffd400',ga:.22});spr('flame_'+((GS.t>>2)%3),lx,6)}
 lights.push({x:56,y:6,r:30*flick(3),a:.8,col:'#ff8a00',ga:.2},{x:40,y:RPH-12,r:26,a:.8,col:'#9fe8ff',ga:.15});
 // string lights between the buildings
 for(const seg of[[[16,20],[64,22]],[[66,22],[96,21]],[[144,21],[176,22]],[[176,18],[224,20]]]){const[a,b]=seg;for(let i=0;i<=8;i++){const t=i/8,x=lerp(a[0],b[0],t),y=lerp(a[1],b[1],t)+Math.sin(t*Math.PI)*4;
  bx.fillStyle='#2a2d36';bx.fillRect(x,y-.5,6,.5);const on=((GS.t>>4)+i)%3!=0;const c=['#ffd400','#ff2bd6','#00f0ff'][i%3];bx.fillStyle=on?c:mix(c,'#000',.6);bx.fillRect(hd(x),hd(y),1,1);if(on&&i%2==0)lights.push({x,y,r:8,a:.4,col:c,ga:.12})}}
 const N=H.nug;if(N){shadow(N.x,124,3);spr('e_nugget_'+((GS.t>>3)%2),N.x,120,N.dir<0)}
 const actors=NPCS.map(n=>({n,y:n.ty*TILE+8})).concat([{p:1,y:P.y}]).sort((a,b)=>a.y-b.y);
 for(const a of actors){if(a.p){shadow(P.x,P.y+7,5.5);const h=heroPose(P);spr(h.name,P.x,P.y-3,h.flip);continue}
  const n=a.n,x=n.tx*TILE+8,y=n.ty*TILE+8;shadow(x,y+9,6.5);const t=GS.t+x*3;
  const fr=n.id=='smith'?[0,0,1,2,0,0,0,0][(t>>3)%8]:n.id=='wizard'?[0,1,2,1][(t>>4)%4]:n.id=='board'?((t>>5)%4==0?1:0):(t%180<8?2:[0,1,0,0][(t>>4)%4]);
  spr('npc_'+n.id+'_'+fr,x,y-2,n.id!='board'&&P.x<x);if(n.id=='smith'&&fr==2&&(t>>3)%8==3&&t%8==0)for(let i=0;i<4;i++)H.parts.push({x:x+7,y:y-4,vx:(FX()-.5)*1.2,vy:-FX()*1,life:14,col:'#ffd400',s:1});
  const d=Math.hypot(P.x-x,P.y-y);if(d<30){const s=IS_TOUCH?'WALK IN':'E: TALK';text5o(bx,s,x-text5w(s)/2,y+12,'#fff')}}
 for(const p of H.parts){bx.globalAlpha=p.smoke?Math.min(.5,p.life/60):Math.min(1,p.life/12);bx.fillStyle=p.col;if(p.smoke){bx.beginPath();bx.arc(p.x,p.y,Math.max(.5,1+(60-p.life)*.05),0,TAU);bx.fill()}else bx.fillRect(hd(p.x),hd(p.y),p.s*.5,p.s*.5)}bx.globalAlpha=1;
 lightLayer(THEMES.hub.dark,lights);drawRoomEmissive(H.room);
 bx.globalCompositeOperation='lighter';for(const m of H.amb||[]){const a=.4+.4*Math.sin(m.ph*3);bx.globalAlpha=a*.5;bx.drawImage(glow(m.col),m.x-3,m.y-3,6,6);bx.globalAlpha=a;bx.fillStyle=m.col;bx.fillRect(hd(m.x),hd(m.y),.5,.5)}bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
 bx.restore();
 hudBar('#0b9191');const L=hudLayout();spr('coin_'+[0,1,2,3][(GS.t>>3)%4],L.hearts.x+4,8);text5s(bx,SAVE.gold+' GOLD BANKED',L.hearts.x+11,6,'#ffd400');
 text5s(bx,'THE CRYPT',L.hearts.x,18,'#0b9191');
 const ups=Object.keys(UPGRADES).map(k=>SAVE.up[k]).reduce((a,b)=>a+b,0);const s2='UPGRADES '+ups+'  RELICS '+SAVE.relics.length;text5s(bx,s2,Math.min(LW-text5w(s2)-(IS_TOUCH?30:4),LW-text5w(s2)-4),18,'#888')}
// ---- new panels ----
const _renderPanel=renderPanel;
renderPanel=function(id){if(!['tailor','curator','board'].includes(id))return _renderPanel(id);const n=NPCS.find(n=>n.id==id);$('pTitle').textContent=n.name;$('pSay').textContent=n.say;$('gold').textContent=SAVE.gold;const L=$('pList');L.innerHTML='';
 const row=(icon,title,desc,price,state,on)=>{const b=document.createElement('button');b.className='row'+(state=='own'?' own':'');if(state=='poor'||state=='info')b.disabled=true;b.appendChild(iconCanvas(icon,3));
  const t=document.createElement('div');t.className='t';t.innerHTML=title+'<em>'+desc+'</em>';b.appendChild(t);const p=document.createElement('div');p.className='pr';p.textContent=price;b.appendChild(p);
  if(state=='buy'||state=='own')b.onclick=()=>{if(performance.now()-PANEL_T<600)return;on&&on();save();renderPanel(id)};L.appendChild(b);return b};
 if(id=='tailor'){const h=SEL&&SAVE.heroes.includes(SEL)?SEL:'toasty';const cur=SAVE.skins[h]||'classic';
  row(HEROES[h].spr,'SKULL: '+HEROES[h].name,'TAP TO SWITCH SKULL','↻','buy',()=>{const own=HERO_ORDER.filter(k=>SAVE.heroes.includes(k));SEL=own[(own.indexOf(h)+1)%own.length];SFX.coin()});
  for(const k in SKINS){const S=SKINS[k];ensureSkin(h,k);const ic='h_'+h+(k=='classic'?'':'~'+k)+'_d_i0';
   if(S.placeholder){row(ic,S.name,S.d,'SOON','info');continue}
   const own=SAVE.skinOwn.includes(k);if(own)row(ic,S.name+(cur==k?' (WORN)':''),S.d,cur==k?'WORN':'WEAR',cur==k?'own':'buy',()=>{SAVE.skins[h]=k;SFX.buy()});
   else row(ic,S.name,S.d+(k=='mono'?' (OR DEFEAT A HIDDEN BOSS)':''),S.cost+' G',SAVE.gold>=S.cost?'buy':'poor',()=>{SAVE.gold-=S.cost;SAVE.skinOwn.push(k);SAVE.skins[h]=k;SFX.buy()})}}
 if(id=='curator'){const B=SAVE.bestiary;const tro=Object.keys(BOSSES).filter(k=>k!='fat1');
  const hdr=document.createElement('p');hdr.textContent='TROPHIES: '+tro.filter(k=>SAVE.bossKills[k]).length+' / '+tro.length+' BOSSES · CRYPT CLEARS: '+SAVE.stats.clears+' · CHALLENGE WINS: '+Object.keys(SAVE.chalWins).length;L.appendChild(hdr);
  for(const k of tro){const kn=SAVE.bossKills[k];row(k=='fat0'?'fat0_i0':k+'_i0',kn?'TROPHY: '+BOSSES[k].name:'??? (BOSS)',kn?BOSSES[k].sub+' · BEATEN '+kn+'X':'NOT YET DEFEATED'+(k=='insider'?'. EVERYONE HAS SECRETS.':''),kn?'★':'-','info')}
  for(const k in ENEMIES){const E=ENEMIES[k],kn=B[k]||0;const ic=SPR['e_'+k+'_0']?'e_'+k+'_0':k=='watcher'?'e_watcher_00':'e_nugget_0';row(ic,kn?E.name:'???',kn?'BONKED '+kn+' · FLOORS '+(E.fl||[1]).join('/'):'NOT YET MET',kn?kn:'?','info')}}
 if(id=='board'){const on=SAVE.chal;for(const k in CHALLENGES){const C=CHALLENGES[k],a=on.includes(k);row('i_'+(k=='glass'?'bighead':k=='turbo'?'sneakers':k=='hell'?'acid':'fools'),C.name+(SAVE.chalWins[k]?' ★':''),C.d,a?'PINNED':'OFF','buy',()=>{if(a)SAVE.chal=on.filter(x=>x!=k);else SAVE.chal.push(k);SFX.coin()})}
  const tip=document.createElement('p');tip.textContent='PINNED CHALLENGES APPLY TO EVERY RUN UNTIL YOU UNPIN THEM. GOLD BONUSES STACK.';L.appendChild(tip)}};
// cosmetic skins = palette swaps of the hero frames (built lazily, only when worn or previewed)
const SKIN_LOOK={burnt:L=>({...L,skull:mix(L.skull,'#5a3010',.55),body:'#2a1a10',leg:'#1a1008',eye:'#ff8a00',shoe:'#ff5a00',hatC:'#3a2010',teeth:'#e0a050'}),
 neon:L=>({...L,skull:'#f4f1e8',body:'#ff2bd6',leg:'#7a2cff',eye:'#00f0ff',shoe:'#00f0ff',hatC:'#00a8c0',rgb:1}),
 mono:L=>({...L,skull:'#e8e8e8',body:'#2a2a2a',leg:'#141414',eye:'#ffffff',shoe:'#ffffff',hatC:'#555555',teeth:'#ffffff',rgb:0}),holder:L=>({...L,skull:'#ffd400',body:'#111111',shoe:'#ffd400'})};
function ensureSkin(id,skin){if(!skin||skin=='classic'||SPR['h_'+id+'~'+skin+'_d_i0'])return;const base=HERO_LOOK[id];HERO_LOOK[id]=SKIN_LOOK[skin](base);
 try{for(const dir of['d','u','s'])for(const p of HERO_POSES){const o=heroFrame(id,dir,p);SPR['h_'+id+'~'+skin+'_'+dir+'_'+p]=o}}finally{HERO_LOOK[id]=base;for(const dir of['d','u','s'])for(const p of HERO_POSES)heroFrame(id,dir,p)}}
{const _hp=heroPose;heroPose=function(P){const h=_hp(P);const sk=P.skin||(P.hero&&SAVE.skins[P.hero]);if(sk&&sk!='classic'&&SKINS[sk]&&!SKINS[sk].placeholder){ensureSkin(P.hero,sk);h.name=h.name.replace('h_'+P.hero+'_','h_'+P.hero+'~'+sk+'_')}return h}}
