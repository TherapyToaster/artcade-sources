// ---------- v0.5 WALLS: 5+ textures per biome, trims, posters/graffiti accents, cracked + HOLLOW (secret tell) variants,
// room-type walls and ANIMATED tiles (WALL_ANIM: frame strips drawn once at load, swapped per frame by the renderer) ----------
let _ws=1;const sr=()=>((_ws=(_ws*16807)%2147483647)/2147483647);const ss=n=>{_ws=(n*7919+13)%2147483646+1};
function W5fill(g,c){g.fillStyle=c;g.fillRect(0,0,64,64)}
function W5speck(g,cols,n,s=1){for(let i=0;i<n;i++){g.fillStyle=cols[(sr()*cols.length)|0];g.fillRect((sr()*64)|0,(sr()*64)|0,s,s)}}
function W5bricks(g,mortar,cols,bw=16,bh=8){W5fill(g,mortar);for(let y=0;y<64;y+=bh)for(let x=-bw;x<64;x+=bw){const ox=x+(((y/bh)|0)&1?bw/2:0);g.fillStyle=cols[(sr()*cols.length)|0];g.fillRect(ox+1,y+1,bw-2,bh-2);g.fillStyle='#ffffff10';g.fillRect(ox+1,y+1,bw-2,1)}}
function W5tiles(g,grout,cols,s=8){W5fill(g,grout);for(let y=0;y<64;y+=s)for(let x=0;x<64;x+=s){g.fillStyle=cols[(sr()*cols.length)|0];g.fillRect(x+1,y+1,s-1,s-1);g.fillStyle='#ffffff18';g.fillRect(x+1,y+1,s-2,1)}}
function W5trim(g,top,bot,h=4){if(top){g.fillStyle=top;g.fillRect(0,0,64,h);g.fillStyle='#0007';g.fillRect(0,h,64,1)}if(bot){g.fillStyle=bot;g.fillRect(0,62-h,64,h+2);g.fillStyle='#ffffff30';g.fillRect(0,62-h,64,1)}}
function W5text(g,s,x,y,col,font='bold 7px monospace',sh='#000b'){g.font=font;g.fillStyle=sh;g.fillText(s,x+1,y+1);g.fillStyle=col;g.fillText(s,x,y)}
function W5ctext(g,s,y,col,font='bold 7px monospace'){g.textAlign='center';W5text(g,s,32,y,col,font);g.textAlign='left'}
function W5poster(g,x,y,w,h,bg,bd){g.fillStyle='#0009';g.fillRect(x+2,y+2,w,h);g.fillStyle=bg;g.fillRect(x,y,w,h);g.strokeStyle=bd;g.lineWidth=1;g.strokeRect(x+.5,y+.5,w-1,h-1);g.fillStyle='#ddd';g.fillRect(x+w/2-1,y,2,2)}
function W5crack(g,col,glint,seed){ss(seed);g.strokeStyle=col;g.lineWidth=1.2;let x=16+sr()*30,y=-2;const pts=[];g.beginPath();g.moveTo(x,y);while(y<66){x+=(sr()-.5)*12;y+=4+sr()*7;g.lineTo(x,y);pts.push([x,y])}g.stroke();
  g.lineWidth=.8;for(let k=0;k<4;k++){const[p,q]=pts[(sr()*pts.length)|0];g.beginPath();g.moveTo(p,q);g.lineTo(p+(sr()-.5)*18,q+3+sr()*9);g.stroke()}
  if(glint){let j=0;for(const[p,q]of pts){if(j++%2)continue;g.fillStyle=glint;g.fillRect(p|0,q|0,1,2);g.fillStyle=glint+'30';g.fillRect((p|0)-1,(q|0)-1,3,4)}}}
function W5graf(g,s,col,y,rot,sz=10){g.save();g.translate(32,y);g.rotate(rot);g.textAlign='center';g.font='bold '+sz+'px monospace';g.fillStyle='#000';g.fillText(s,1,1);g.fillStyle=col;g.fillText(s,0,0);g.restore();g.textAlign='left';g.fillStyle=col;for(let x=10;x<54;x+=5+((sr()*6)|0))g.fillRect(x,y+2+((sr()*3)|0),1,2+((sr()*6)|0))}
function W5toast(g,x,y,s,crust='#9a5a1a',bread='#f0c070'){g.fillStyle=crust;g.beginPath();g.arc(x-s*.45,y-s*.3,s*.42,Math.PI,0);g.arc(x+s*.45,y-s*.3,s*.42,Math.PI,0);g.rect(x-s*.87,y-s*.3,s*1.74,s*1.1);g.fill();
  g.fillStyle=bread;g.beginPath();g.arc(x-s*.45,y-s*.28,s*.3,Math.PI,0);g.arc(x+s*.45,y-s*.28,s*.3,Math.PI,0);g.rect(x-s*.75,y-s*.28,s*1.5,s*.95);g.fill()}
function W5mini(g,fn,x,y,s){g.save();g.translate(x,y);g.scale(s,s);fn(g);g.restore()}
function W5scan(g,x,y,w,h,a=.25,off=0){g.fillStyle='rgba(0,0,0,'+a+')';for(let yy=y+(off%2);yy<y+h;yy+=2)g.fillRect(x,yy,w,1)}
function W5screen(g,x,y,w,h,col){g.fillStyle='#0a0a0e';g.fillRect(x-2,y-2,w+4,h+4);g.fillStyle=col;g.fillRect(x,y,w,h)}
// ----- biome bases (painter functions, so cracked/hollow/anim variants can reuse them) -----
const B5={
 // OFFICE: cubicle fabric, painted brick, ceiling-high filing, vent
 of_panel:g=>{ss(11);W5fill(g,'#86765a');for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2)if(sr()<.3){g.fillStyle=sr()<.5?'#78684c':'#948464';g.fillRect(x,y,2,2)}g.fillStyle='#5a4a30';g.fillRect(31,5,2,53);W5trim(g,'#e3b303','#2a2010',4)},
 of_panelB:g=>{B5.of_panel(g);g.fillStyle='#d8d0c0';g.fillRect(40,46,8,8);g.fillStyle='#333';g.fillRect(42,48,1,3);g.fillRect(45,48,1,3);g.fillStyle='#e3b303';g.fillRect(0,30,64,2)},
 of_brick:g=>{ss(12);W5bricks(g,'#8a8070',['#d8ccb0','#cfc2a4','#e0d6bc','#c4b796']);W5trim(g,null,'#3a2e18',3)},
 of_file:g=>{ss(13);W5fill(g,'#3a3a40');for(let x=2;x<64;x+=20)for(let y=4;y<60;y+=14){g.fillStyle='#6c6c74';g.fillRect(x,y,18,12);g.fillStyle='#8a8a92';g.fillRect(x,y,18,2);g.fillStyle='#c8c8d0';g.fillRect(x+6,y+5,6,2);g.fillStyle='#fff';g.fillRect(x+3,y+3,4,2)}},
 of_vent:g=>{B5.of_panel(g);g.fillStyle='#2a2418';g.fillRect(14,14,36,26);for(let y=16;y<38;y+=3){g.fillStyle='#9a9a9a';g.fillRect(16,y,32,1)}g.fillStyle='#0006';g.fillRect(14,40,36,2)},
 // GALLERY: white cube walls, frames, dark marble, velvet
 ga_white:g=>{ss(21);W5fill(g,'#d8d4e0');W5speck(g,['#ccc8d6','#e4e0ec'],160);g.fillStyle='#b10ac4';g.fillRect(0,6,64,2);W5trim(g,null,'#1a1020',4)},
 ga_marble:g=>{ss(22);W5fill(g,'#16121e');g.strokeStyle='#3a2e48';for(let k=0;k<7;k++){g.lineWidth=.5+sr()*1.5;g.beginPath();let x=sr()*64,y=0;g.moveTo(x,y);while(y<64){x+=(sr()-.5)*14;y+=6;g.lineTo(x,y)}g.stroke()}g.strokeStyle='#dbaa2366';g.lineWidth=1;g.beginPath();g.moveTo(0,40);g.bezierCurveTo(20,30,40,52,64,38);g.stroke();W5trim(g,'#dbaa23','#dbaa23',2)},
 ga_velvet:g=>{for(let x=0;x<64;x++){const v=Math.sin(x*.55)*.5+.5;g.fillStyle='rgb('+(90+v*70|0)+',8,'+(80+v*40|0)+')';g.fillRect(x,0,1,64)}g.fillStyle='#dbaa23';g.fillRect(0,0,64,4);for(let x=2;x<64;x+=8)g.fillRect(x,4,3,4)},
 ga_frame1:g=>{B5.ga_white(g);g.fillStyle='#dbaa23';g.fillRect(12,14,40,34);g.fillStyle='#000';g.fillRect(15,17,34,28);W5mini(g,g2=>toaster(g2,false),16,17,.53)},
 ga_frame2:g=>{B5.ga_white(g);g.fillStyle='#111';g.fillRect(8,12,48,36);const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];c.forEach((k,i)=>{g.fillStyle=k;g.fillRect(10+i*6.3,14,6.3,32)});ss(23);glitchRows(g,3);g.fillStyle='#fff';g.fillRect(26,50,12,3)},
 ga_frame3:g=>{B5.ga_white(g);g.fillStyle='#b10ac4';g.fillRect(14,10,36,40);g.fillStyle='#120018';g.fillRect(17,13,30,34);W5mini(g,g2=>skull(g2,'crystal'),18,14,.44);g.fillStyle='#7dc4c0';g.fillRect(22,52,20,2)},
 // THERAPY: quilted padding, wood paneling, bookshelf, plant shelf
 th_quilt:g=>{W5fill(g,'#2e6464');for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){const gr=g.createRadialGradient(x+8,y+8,1,x+8,y+8,10);gr.addColorStop(0,'#4a8c8a');gr.addColorStop(1,'#1e4646');g.fillStyle=gr;g.fillRect(x,y,16,16);g.fillStyle='#c8e8e0';g.fillRect(x,y,1,1)}},
 th_wood:g=>{ss(31);for(let x=0;x<64;x+=8){const b=90+sr()*30;g.fillStyle='rgb('+(b|0)+','+(b*.62|0)+','+(b*.36|0)+')';g.fillRect(x,0,8,64);g.fillStyle='#0003';g.fillRect(x,0,1,64);g.fillStyle='#ffffff10';for(let y=0;y<64;y+=3+((sr()*4)|0))g.fillRect(x+2,y,4+((sr()*2)|0),1)}W5trim(g,'#5a3a1e','#3a2412',4)},
 th_shelf:g=>{ss(32);B5.th_wood(g);for(const y of[8,28,48]){g.fillStyle='#3a2412';g.fillRect(2,y+12,60,3);let x=4;while(x<58){const w=3+((sr()*4)|0),h=8+((sr()*4)|0);g.fillStyle=['#7dc4c0','#b0607a','#e3b303','#6a4a8a','#c8d0d4'][(sr()*5)|0];g.fillRect(x,y+12-h,w,h);x+=w+1}}},
 th_plant:g=>{B5.th_quilt(g);g.fillStyle='#8a5a2a';g.fillRect(18,44,28,16);g.fillStyle='#6a4018';g.fillRect(18,44,28,3);ss(33);for(let k=0;k<14;k++){const a=-Math.PI/2+(sr()-.5)*2.4,l=12+sr()*16;g.strokeStyle=sr()<.5?'#3aa860':'#2a8048';g.lineWidth=3;g.beginPath();g.moveTo(32,45);g.quadraticCurveTo(32+Math.cos(a)*l*.4,45+Math.sin(a)*l*.9,32+Math.cos(a)*l,45+Math.sin(a)*l);g.stroke()}},
 th_soft:g=>{W5fill(g,'#5a4a7a');g.fillStyle='#6a5a8c';for(let y=0;y<64;y+=8)g.fillRect(0,y,64,4);W5trim(g,'#7dc4c0','#2a2040',3)},
 // FACTORY: riveted plate, soot brick with pipes, hazard plate
 fa_metal:g=>{ss(41);W5fill(g,'#4a4a52');for(const[x,y]of[[0,0],[32,0],[0,32],[32,32]]){g.fillStyle=sr()<.5?'#55555e':'#43434a';g.fillRect(x+1,y+1,30,30);g.fillStyle='#8a8a94';for(const[a,b]of[[3,3],[27,3],[3,27],[27,27]])g.fillRect(x+a,y+b,2,2)}g.fillStyle='#7a3a1088';for(let k=0;k<5;k++)g.fillRect((sr()*60)|0,(sr()*40)|0,2,6+sr()*14)},
 fa_brick:g=>{ss(42);W5bricks(g,'#1a0e08',['#5a2a14','#4a2210','#6a3218','#3e1c0c']);g.fillStyle='#0005';g.fillRect(0,0,64,14);W5speck(g,['#000','#2a1a10'],60,2)},
 fa_pipes:g=>{B5.fa_brick(g);for(const[x,c]of[[10,'#8a8a94'],[44,'#b87333']]){g.fillStyle=c;g.fillRect(x,0,10,64);g.fillStyle='#ffffff40';g.fillRect(x+2,0,2,64);g.fillStyle='#0005';g.fillRect(x+8,0,2,64);g.fillStyle='#333';g.fillRect(x-1,20,12,4);g.fillRect(x-1,50,12,4)}g.fillStyle='#b87333';g.fillRect(20,30,24,6)},
 fa_haz:g=>{B5.fa_metal(g);for(let x=-16;x<64;x+=8){g.fillStyle='#FFD400';g.beginPath();g.moveTo(x,64);g.lineTo(x+4,64);g.lineTo(x+14,52);g.lineTo(x+10,52);g.fill()}g.fillStyle='#111';g.fillRect(0,50,64,2);g.fillStyle='#c00';g.beginPath();g.arc(32,24,8,0,7);g.fill();g.fillStyle='#ddd';g.fillRect(24,23,16,2);g.fillRect(31,16,2,16)},
 // ACID ALLEY: wet concrete, roll shutter, chainlink, dirty tiles
 ac_concrete:g=>{ss(51);W5fill(g,'#3a3a34');W5speck(g,['#44443c','#2e2e2a','#4c4c42'],400,2);g.fillStyle='#e3b30322';for(let k=0;k<4;k++)g.fillRect((sr()*60)|0,0,3+sr()*4,20+sr()*44);g.fillStyle='#22221e';g.fillRect(0,31,64,1);W5trim(g,null,'#1a1a16',3)},
 ac_shutter:g=>{for(let y=0;y<64;y+=4){g.fillStyle=y%8?'#5a5048':'#6a6056';g.fillRect(0,y,64,4);g.fillStyle='#2a2420';g.fillRect(0,y+3,64,1)}ss(52);g.fillStyle='#8a4a1a88';for(let k=0;k<12;k++)g.fillRect((sr()*64)|0,(sr()*64)|0,2+sr()*6,2);g.fillStyle='#222';g.fillRect(0,58,64,6);g.fillStyle='#999';g.fillRect(28,54,8,3)},
 ac_chain:g=>{W5fill(g,'#0a0c10');g.fillStyle='#1a2a1a';g.fillRect(0,40,64,24);g.strokeStyle='#8a9098';g.lineWidth=1;for(let k=-64;k<64;k+=6){g.beginPath();g.moveTo(k,0);g.lineTo(k+64,64);g.moveTo(k+64,0);g.lineTo(k,64);g.stroke()}g.fillStyle='#5a6068';g.fillRect(0,0,64,3);g.fillRect(0,0,3,64);g.fillRect(61,0,3,64)},
 ac_tile:g=>{ss(53);W5tiles(g,'#2a2a24',['#8a9a8a','#7a8a7a','#94a494','#6a7a6a'],8);g.fillStyle='#e3b30330';for(let k=0;k<6;k++)g.fillRect((sr()*64)|0,(sr()*30)|0,2,10+sr()*30);W5speck(g,['#1a1a14'],50,2)},
};
// ----- static walls registered as WALL_ART (names are referenced by WALLSETS in 25-v05-world.js) -----
const W5_STATIC={...B5,
 // office accents
 of_board:g=>{B5.of_panel(g);g.fillStyle='#b8864a';g.fillRect(8,10,48,38);g.strokeStyle='#5a3a1a';g.strokeRect(8.5,10.5,47,37);for(const[x,y,c]of[[11,13,'#ffe866'],[30,14,'#ff9ad8'],[13,30,'#9ae8ff'],[34,31,'#ffe866']]){g.fillStyle=c;g.fillRect(x,y,17,13);g.fillStyle='#c00';g.fillRect(x+7,y,2,2)}
   g.fillStyle='#333';g.font='5px monospace';g.fillText('BE',13,21);g.fillText('NICE',12,26);g.fillText('404?',32,22);g.fillText('TOAST',14,38);g.fillText('9:00',36,39)},
 of_poster:g=>{B5.of_panel(g);W5poster(g,10,8,44,44,'#1a3a5a','#fff');g.strokeStyle='#6a4a2a';g.lineWidth=2;g.beginPath();g.moveTo(12,14);g.lineTo(52,16);g.stroke();g.strokeStyle='#ddd';g.lineWidth=1;g.beginPath();g.moveTo(30,15);g.lineTo(30,22);g.stroke();W5toast(g,30,28,6);g.fillStyle='#000';g.fillRect(27,28,1,1);g.fillRect(32,28,1,1);g.fillStyle='#fff';g.font='bold 5px monospace';g.fillText('HANG IN',19,43);g.fillText('THERE',22,49)},
 of_eotm:g=>{B5.of_panel(g);g.fillStyle='#e3b303';g.fillRect(12,6,40,46);g.fillStyle='#111';g.fillRect(15,9,34,32);W5mini(g,mrToasty,16,9,.5);g.fillStyle='#111';g.font='bold 4px monospace';g.fillText('EMPLOYEE OF',16,46);g.fillText('THE MONTH',18,50)},
 // gallery accent
 ga_plaque:g=>{B5.ga_marble(g);g.fillStyle='#dbaa23';g.fillRect(8,20,48,22);g.fillStyle='#2a1a08';g.fillRect(10,22,44,18);g.fillStyle='#dbaa23';g.font='bold 5px monospace';g.fillText('PLEASE DO',14,29);g.fillText('NOT FEED',16,35);g.fillText('THE GLITCH',12,40)},
 // therapy accents
 th_poster:g=>{B5.th_quilt(g);W5poster(g,8,8,48,46,'#e8f4f0','#7dc4c0');g.strokeStyle='#7dc4c0';g.lineWidth=2;g.beginPath();g.arc(32,24,9,0,7);g.stroke();g.fillStyle='#2e6464';g.font='bold 6px monospace';g.fillText('BREATHE',11,44);g.font='5px monospace';g.fillText('IN … OUT',17,50)},
 th_poster2:g=>{B5.th_wood(g);W5poster(g,10,10,44,40,'#FFD400','#fff');g.fillStyle='#111';g.font='bold 7px monospace';g.fillText('YOU',22,24);g.fillText('MATTER',13,34);g.fillStyle='#111';g.fillRect(27,40,10,7);g.fillStyle='#FFD400';g.fillRect(28,41,8,5)},
 // factory accent
 fa_sign:g=>{B5.fa_metal(g);g.fillStyle='#111';g.fillRect(4,14,56,30);g.strokeStyle='#ff5a00';g.lineWidth=2;g.strokeRect(5,15,54,28);g.fillStyle='#ff5a00';g.font='bold 6px monospace';g.fillText('TOAST QUOTA',8,25);g.fillStyle='#FFD400';g.font='bold 9px monospace';g.fillText('9000/9000',6,38)},
 fa_gauge:g=>{B5.fa_pipes(g);g.fillStyle='#ddd';g.beginPath();g.arc(32,16,10,0,7);g.fill();g.strokeStyle='#333';g.lineWidth=2;g.stroke();g.strokeStyle='#c00';g.beginPath();g.moveTo(32,16);g.lineTo(39,10);g.stroke();g.fillStyle='#111';g.font='4px monospace';g.fillText('CRISP',25,24)},
 // acid accents (graffiti)
 ac_graf1:g=>{ss(54);B5.ac_concrete(g);W5graf(g,'SIGNAL',  '#ff00c8',28,-.12,11);W5graf(g,'LOST','#00f0ff',44,.06,13)},
 ac_graf2:g=>{ss(55);B5.ac_shutter(g);W5mini(g,g2=>skull(g2,'hero'),18,6,.44);W5graf(g,'BE NICE','#FFD400',50,-.05,10)},
 ac_graf3:g=>{ss(56);B5.ac_tile(g);W5toast(g,32,24,12,'#000','#e3b303');g.fillStyle='#000';g.fillRect(26,22,3,3);g.fillRect(35,22,3,3);W5graf(g,'TOAST ON','#9aff00',52,.08,8)},
 // room-type walls (any biome)
 rm_gold:g=>{W5fill(g,'#140e04');g.fillStyle='#e3b303';g.fillRect(0,0,64,3);g.fillRect(0,61,64,3);g.fillRect(0,0,3,64);g.fillRect(61,0,3,64);g.fillStyle='#3a2a08';g.fillRect(6,6,52,52);
   g.fillStyle='#e3b303';g.beginPath();g.arc(32,30,14,0,7);g.fill();g.fillStyle='#fff7a0';g.beginPath();g.arc(32,30,11,0,7);g.fill();W5mini(g,g2=>skull(g2,'gold'),20,18,.38);sparkle(g,48,14,2,'#fff');sparkle(g,14,48,2,'#fff')},
 rm_shop:g=>{B5.of_brick(g);for(let x=0;x<64;x+=8){g.fillStyle=(x/8)&1?'#fff':'#00b050';g.beginPath();g.moveTo(x,0);g.lineTo(x+8,0);g.lineTo(x+8,12);g.arc(x+4,12,4,0,Math.PI);g.fill()}
   g.fillStyle='#111';g.fillRect(6,24,52,20);g.fillStyle='#00ff66';g.font='bold 6px monospace';g.fillText("TOASTY'S",9,32);g.fillText('CART',20,41)},
 rm_haz:g=>{for(let y=0;y<64;y++)for(let x=0;x<64;x+=1){g.fillStyle=((x+y)>>3)&1?'#FFD400':'#151515';g.fillRect(x,y,1,1)}g.fillStyle='#111';g.fillRect(6,18,52,28);g.fillStyle='#ddd';for(let x=12;x<52;x+=8){g.beginPath();g.moveTo(x,40);g.lineTo(x+4,26);g.lineTo(x+8,40);g.fill()}g.fillStyle='#FFD400';g.font='bold 5px monospace';g.fillText('MIND THE SPIKES',8,45)},
 rm_stone:g=>{ss(61);W5bricks(g,'#141210',['#4a4640','#3e3a34','#56524a'],21,16);g.fillStyle='#000a';const gr=g.createLinearGradient(0,0,0,30);gr.addColorStop(0,'#000c');gr.addColorStop(1,'#0000');g.fillStyle=gr;g.fillRect(0,0,64,30);g.fillStyle='#5a3a14';g.fillRect(0,28,64,4);g.fillStyle='#8a8a8a';for(let x=4;x<64;x+=14)g.fillRect(x,29,2,2)},
};
// cracked (flavor, grey cracks) and HOLLOW (secret wall tell: warm light leaking through the crack) variants
for(const k of['of_panel','ga_white','th_quilt','fa_metal','ac_concrete']){const b=k.split('_')[0];
  W5_STATIC[b+'_crack']=g=>{B5[k](g);W5crack(g,'#0009',null,k.length*3+1);W5crack(g,'#ffffff22',null,k.length*3+1)};
  W5_STATIC[b+'_hollow']=g=>{B5[k](g);W5crack(g,'#000c','#ffd040',k.length*7+3);g.fillStyle='#ffd04018';g.fillRect(0,0,64,64)}}
W5_STATIC.gen_hollow=g=>{W5_STATIC.rm_stone(g);W5crack(g,'#000c','#ffd040',99)};
Object.assign(WALL_ART,W5_STATIC);
// ----- ANIMATED walls: fn(g,k,n) draws frame k of n. ms = frame time; seq = optional frame order (irregular flicker) -----
const WALL_ANIM={
 of_crt:{n:4,ms:120,fn:(g,k)=>{W5fill(g,'#2a2a30');for(const[x,y,i]of[[4,6,0],[34,6,1],[4,36,2],[34,36,3]]){W5screen(g,x,y,26,22,i==((k+1)&3)?'#0a2a1a':'#062014');g.fillStyle='#00ff66';
   if(i==0){for(let l=0;l<4;l++)g.fillRect(x+2,y+3+((l*5+k*2)%20),6+((l*7+k*3)%16),2)}else if(i==1){if(k&1)W5text(g,'404',x+4,y+15,'#00ff66','bold 9px monospace')}else if(i==2){W5mini(g,g2=>skull(g2,'crystal'),x+4,y,.3);if(k==2){g.fillStyle='#0f04';g.fillRect(x,y,26,22)}}else{g.fillRect(x+2,y+18-k*4,22,2);g.fillStyle='#FFD400';g.fillRect(x+3,y+3,3,3)}
   W5scan(g,x,y,26,22,.3,k)}g.fillStyle='#111';g.fillRect(0,60,64,4)}},
 of_fluoro:{n:3,ms:70,seq:[0,0,0,0,0,0,1,0,0,2,0,0,0,0,0,0,0,1,2,2,0,0,0,0],fn:(g,k)=>{B5.of_panel(g);const on=['#fffbe0','#b8b090','#4a4638'][k];g.fillStyle='#ccc';g.fillRect(6,10,52,8);g.fillStyle=on;g.fillRect(8,12,48,4);if(k==0){g.fillStyle='#fff7a030';g.fillRect(0,18,64,22);g.fillStyle='#fff7a018';g.fillRect(0,40,64,10)}}},
 of_clock:{n:2,ms:500,fn:(g,k)=>{B5.of_panelB(g);g.fillStyle='#111';g.fillRect(10,12,44,22);g.strokeStyle='#e3b303';g.strokeRect(10.5,12.5,43,21);W5text(g,k?'4 04':'4:04',15,29,'#ff0040','bold 12px monospace','#300')}},
 ga_pulse:{n:6,ms:110,fn:(g,k,n)=>{const p=.5+.5*Math.sin(k/n*6.283);W5fill(g,'#0b0b10');ss(70+k);for(let i=0;i<16;i++){const x=((i*13+k*5)%56),y=(i*7)%60;g.fillStyle=['#ff00c8','#00f0ff','#FFD400','#b10ac4'][(i+k)&3];g.globalAlpha=.4+.6*p*sr();g.fillRect(x,y,8+((sr()*10)|0),3+((sr()*4)|0))}g.globalAlpha=1;
   g.strokeStyle='rgba(255,0,200,'+(.4+.6*p)+')';g.lineWidth=2;g.strokeRect(3,3,58,58);W5ctext(g,'NO SIGNAL',36,'rgba(255,255,255,'+(.3+.7*p)+')')}},
 ga_vid:{n:4,ms:70,fn:(g,k)=>{B5.ga_white(g);W5screen(g,10,12,44,32,'#111');ss(80+k);for(let i=0;i<500;i++){const v=(sr()*200)|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(10+((sr()*44)|0),12+((sr()*32)|0),1,1)}g.fillStyle='#ffffff30';g.fillRect(10,12+((k*9)%30),44,4);W5text(g,'ART?',23,31,'#ff00c8')}},
 ga_bars:{n:4,ms:140,fn:(g,k)=>{B5.ga_marble(g);W5screen(g,8,10,48,36,'#000');const c=['#ddd','#FFD400','#0ff','#0f0','#f0f','#f00','#00f'];const oy=k*9;g.save();g.beginPath();g.rect(8,10,48,36);g.clip();for(let r=-1;r<2;r++)c.forEach((cc,i)=>{g.fillStyle=cc;g.fillRect(8+i*6.86,10+r*36+oy,6.86,30);g.fillStyle='#111';g.fillRect(8,10+r*36+oy+30,48,6)});g.restore();W5scan(g,8,10,48,36,.3,k)}},
 th_lava:{n:8,ms:170,fn:(g,k,n)=>{B5.th_soft(g);g.fillStyle='#c8d0d4';g.beginPath();g.moveTo(24,8);g.lineTo(40,8);g.lineTo(46,50);g.lineTo(18,50);g.fill();g.fillStyle='#3a1a4a';g.beginPath();g.moveTo(25,10);g.lineTo(39,10);g.lineTo(44,48);g.lineTo(20,48);g.fill();
   const a=k/n*6.283;g.fillStyle='#ff5ad8';for(const[ph,r,xo]of[[0,5,0],[2.1,4,-4],[4,3.5,4]]){const y=29+Math.sin(a+ph)*15;g.beginPath();g.ellipse(32+xo*(y/48),y,r,r*1.3,0,0,7);g.fill()}g.fillStyle='#ff5ad820';g.fillRect(14,6,36,48);g.fillStyle='#6a4a2a';g.fillRect(16,48,32,10);g.fillRect(22,4,20,5)}},
 th_eq:{n:6,ms:100,fn:(g,k)=>{WALL_ART.speaker(g);ss(90+k);for(let i=0;i<8;i++){const h=4+((sr()*22)|0);for(let y=0;y<h;y+=3){g.fillStyle=y>16?'#ff4fd8':y>10?'#FFD400':'#7dc4c0';g.fillRect(4+i*7,60-y,5,2)}}}},
 th_breathe:{n:8,ms:240,fn:(g,k,n)=>{B5.th_wood(g);W5screen(g,8,8,48,44,'#0e2a2a');const r=6+9*(.5-.5*Math.cos(k/n*6.283));const gr=g.createRadialGradient(32,26,1,32,26,r+2);gr.addColorStop(0,'#c8f0e8');gr.addColorStop(1,'#7dc4c000');g.fillStyle=gr;g.beginPath();g.arc(32,26,r+2,0,7);g.fill();W5ctext(g,k<n/2?'BREATHE IN':'BREATHE OUT',48,'#c8f0e8','bold 5px monospace')}},
 fa_coil:{n:4,ms:150,seq:[0,1,2,3,2,1],fn:(g,k)=>{W5fill(g,'#1a1a1e');g.fillStyle='#2c2c34';g.fillRect(4,4,56,56);const C=[['#7a1000','#c03000'],['#a02000','#ff3000'],['#d04000','#ff7000'],['#ff6000','#ffd000']][k];
   for(let y=12;y<58;y+=10){g.fillStyle=C[0];g.fillRect(8,y,48,3);g.fillStyle=C[1];g.fillRect(8,y,48,1)}g.fillStyle='rgba(255,90,0,'+(.06+k*.05)+')';g.fillRect(4,4,56,56);g.fillStyle='#c8d0d4';g.fillRect(4,4,56,4);W5text(g,'850°',40,62,'#e3b303','bold 5px monospace')}},
 fa_belt:{n:8,ms:55,fn:(g,k)=>{W5fill(g,'#111');g.fillStyle='#3a3a40';g.fillRect(0,36,64,16);for(let x=-8;x<72;x+=8){g.fillStyle='#555';g.fillRect(x+k,38,4,12)}for(let x=-16;x<80;x+=16){const xx=x+k*2;g.fillStyle='#FFD400';g.fillRect(xx,28,12,8);g.fillStyle='#7a4410';g.fillRect(xx+2,30,8,4)}
   g.fillStyle='#222';g.fillRect(0,52,64,12);for(let x=4;x<64;x+=12){g.fillStyle='#666';g.beginPath();g.arc(x,56,3,0,7);g.fill();g.fillStyle='#222';g.fillRect(x-.5+Math.cos(k*.8)*2,55,1,1)}for(let x=-8;x<64;x+=8){g.fillStyle='#FFD400';g.fillRect(x+k,0,4,6)}}},
 fa_butter:{n:6,ms:140,fn:(g,k,n)=>{B5.fa_metal(g);g.fillStyle='#FFD400';g.fillRect(0,0,64,7);for(const[x,ph,sp]of[[6,0,1],[17,2,1.4],[29,4,.8],[41,1,1.2],[54,3,1]]){const p=((k+ph)%n)/n,l=4+p*sp*30;g.fillRect(x,7,3,l);g.fillRect(x-1,7+l-2,5,4);if(p>.7){g.fillRect(x,7+l+6+p*10,3,3)}}g.fillStyle='#fff7a0';g.fillRect(0,1,64,1)}},
 ac_drip:{n:6,ms:110,fn:(g,k,n)=>{WALL_ART.acid(g);g.fillStyle='#9aff00';for(const[x,ph]of[[8,0],[20,3],[33,1],[45,4],[57,2]]){const p=((k+ph)%n)/n;g.fillRect(x,8,2,6+p*10);g.fillRect(x,22+p*40,2,3)}g.fillStyle='#9aff0040';g.fillRect(0,60,64,4)}},
 ac_led:{n:4,ms:160,fn:(g,k)=>{W5fill(g,'#05070d');ss(100+k);for(let y=4;y<60;y+=8){g.fillStyle='#14182a';g.fillRect(6,y,52,6);for(let x=10;x<54;x+=6){const r=sr();g.fillStyle=r<.45?'#00ff66':r<.6?'#ff0040':r<.75?'#00f0ff':'#0a2a14';g.fillRect(x,y+2,2,2)}}g.fillStyle='#ff00c8';g.fillRect(0,0,2,64);g.fillRect(62,0,2,64)}},
 ac_neon:{n:3,ms:80,seq:[0,0,0,0,0,0,0,0,1,0,2,0,0,0,0,0,0,0,0,0,0,1,1,0],fn:(g,k)=>{B5.ac_shutter(g);g.fillStyle='#0a0408';g.fillRect(2,8,60,34);const c=k==2?'#3a1030':k==1?'#a0308a':'#ff4fd8',c2=k==2?'#103040':'#00f0ff';
   g.strokeStyle=c;g.lineWidth=1.5;g.strokeRect(4,10,56,30);W5ctext(g,'OPEN 24/7',22,c,'bold 7px monospace');W5ctext(g,'TOAST',36,c2,'bold 10px monospace');if(!k){g.fillStyle='#ff4fd818';g.fillRect(0,0,64,50)}}},
 ac_window:{n:4,ms:90,fn:(g,k)=>{B5.ac_concrete(g);g.fillStyle='#222';g.fillRect(8,8,48,40);g.fillStyle='#0c1424';g.fillRect(10,10,44,36);g.fillStyle='#ff00c866';g.fillRect(14,30,6,16);g.fillStyle='#00f0ff66';g.fillRect(36,22,8,24);g.fillStyle='#FFD40066';g.fillRect(24,36,6,10);
   g.fillStyle='#9ab4d8';for(let i=0;i<9;i++){const x=12+((i*17)%40),y=10+((i*11+k*9)%34);g.fillRect(x,y,1,4)}g.fillStyle='#333';g.fillRect(31,10,2,36);g.fillRect(10,27,44,2)}},
 rm_torch:{n:4,ms:100,fn:(g,k)=>{W5_STATIC.rm_stone(g);g.fillStyle='#3a3a3a';g.fillRect(28,34,8,14);g.fillRect(24,32,16,3);const fl=[[0,0],[1,-2],[-1,-1],[1,1]][k];g.fillStyle='#ff5a00';g.beginPath();g.ellipse(32+fl[0],24,6,10+fl[1],0,0,7);g.fill();g.fillStyle='#FFD400';g.beginPath();g.ellipse(32+fl[0]*.5,27,3.5,6+fl[1]*.5,0,0,7);g.fill();g.fillStyle='#fff';g.fillRect(31,29,2,3);g.fillStyle='rgba(255,140,0,.12)';g.beginPath();g.arc(32,26,24,0,7);g.fill()}},
 // boss arena anims
 ar_ticker:{n:8,ms:90,fn:(g,k)=>{WALL_ART.ticker(g);g.fillStyle='#000';g.fillRect(0,54,64,10);g.font='bold 7px monospace';const s='SKULLZ ▲4.04  TOAST ▲850  GLITCH ▼404  ';g.fillStyle='#00ff66';g.fillText(s,-k*8,62);g.fillText(s,-k*8+150,62)}},
 ar_synth:{n:4,ms:200,fn:(g,k)=>{WALL_ART.synth(g);g.fillStyle='rgba(255,212,0,'+(.15+k*.08)+')';g.beginPath();g.arc(42,18,11+k,0,7);g.fill();g.fillStyle='#01030a';for(let i=0;i<3;i++)g.fillRect(30,16+i*3+(k&1),24,1)}},
 ar_static:{n:4,ms:60,fn:(g,k)=>{ss(120+k);for(let y=0;y<64;y+=2)for(let x=0;x<64;x+=2){const v=(sr()*170)|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x,y,2,2)}g.fillStyle='#ff00c8';g.fillRect(0,(k*17)%64,64,2);W5ctext(g,'404',38,k&1?'#fff':'#ff00c8','bold 14px monospace')}},
 ar_menu:{n:2,ms:420,fn:(g,k)=>{WALL_ART.pinkfood(g);g.fillStyle='#111';g.fillRect(4,4,56,22);W5ctext(g,k?'DONUTS':'PIZZA',13,k?'#f8387f':'#FFD400','bold 7px monospace');W5ctext(g,'OPEN',22,k?'#00ff66':'#063','bold 6px monospace')}},
 ar_eclipse:{n:4,ms:260,seq:[0,1,2,3,2,1],fn:(g,k)=>{WALL_ART.moon(g);g.strokeStyle='rgba(255,212,0,'+(.2+k*.2)+')';g.lineWidth=1+k*.6;g.beginPath();g.arc(32,30,21+k,0,7);g.stroke()}},
 ar_eye:{n:4,ms:150,seq:[0,0,0,0,0,0,0,0,0,0,1,2,3,2,1,0,0,0],fn:(g,k)=>{WALL_ART.pyramid(g);g.fillStyle='#030306';g.fillRect(22,34,20,12);g.fillStyle='#e3b303';const h=[5,3,1.5,.4][k];g.beginPath();g.ellipse(32,40,9,h,0,0,7);g.fill();if(k<2){g.fillStyle='#000';g.beginPath();g.arc(32,40,h*.8,0,7);g.fill()}}},
};
for(const k in WALL_ANIM){const A=WALL_ANIM[k];WALL_ART[k]=g=>A.fn(g,0,A.n)}
