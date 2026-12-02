// ---- v0.9 art: six new minis, cracked feed-mirror, item icons ----
function paintKettle(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=54;
 v5Rim(g,cx,cy,28,30);_E(g,cx,cy,26,28,'#8a5a2b');_E(g,cx-6,cy-8,14,12,'#c8862a');_E(g,cx+8,cy,8,8,'#e0a050');
 // spout
 _P(g,[cx-26,cy-4,cx-38,cy-18-(atk?6:0),cx-22,cy-8],'#c8862a');_E(g,cx-38,cy-20-(atk?6:0),5,4,'#e0a050');
 // handle
 g.strokeStyle='#5a3a18';g.lineWidth=4;g.beginPath();g.arc(cx+26,cy,10, -1.2,1.2);g.stroke();
 v5Sockets(g,cx,cy-2,1,'#ff8a00');v5Nose(g,cx,cy+10,1);v5Teeth(g,cx-14,cy+20,6,3.5,5,1,'#f4e8c8');
 if(atk||f){g.fillStyle='rgba(232,224,208,.7)';for(let i=0;i<3;i++)_E(g,cx-36+(i%2)*4,cy-28-i*6-f*2,5+i,4,'#e8e0d0')}}
function paintNotif(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=50;
 // rounded plaque, not a skull body first
 _RR(g,10,14,76,70,10,atk?'#fff2a8':'#f4e8c8');_RR(g,14,18,68,62,8,'#1a1030');
 v5Rim(g,cx,cy+4,22,24);_E(g,cx,cy+4,20,22,'#2a2040');
 v5Sockets(g,cx,cy,0.9,'#ffd400');v5Nose(g,cx,cy+12,.8);v5Teeth(g,cx-12,cy+22,5,3.5,5,1,'#ffd400');
 // bell
 _E(g,cx,18,8,7,'#ffd400');_RR(g,cx-1,8,2,6,1,'#ffd400');
 // badge
 _E(g,70,22,10,10,'#ff2045');g.fillStyle='#fff';g.font='bold 12px sans-serif';g.fillText('1',66,26+f)}
function paintModem(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=50;
 _RR(g,8,28,80,50,4,'#c0a878');_RR(g,12,32,72,42,3,'#8a7050');
 // LED row
 for(let i=0;i<5;i++)_E(g,20+i*12,40,3,3,(atk||(f+i)%2==0)?'#48e070':'#3a2010');
 v5Rim(g,cx,cy+8,20,18);_E(g,cx,cy+8,18,16,'#3a2a18');
 v5Sockets(g,cx,cy+4,0.75,'#48e070');v5Nose(g,cx,cy+14,.7);v5Teeth(g,cx-10,cy+22,5,3,4,1,'#e8d0a8');
 // coiled cord
 g.strokeStyle='#2a2010';g.lineWidth=3;g.beginPath();g.moveTo(12,70);for(let i=0;i<6;i++)g.quadraticCurveTo(6,74+i*4,12,78+i*4);g.lineTo(20,96);g.stroke()}
function paintSnow(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=50;
 v5Rim(g,cx,cy,30,32);
 _E(g,cx,cy,28,30,'#1a2830');
 for(let i=0;i<40;i++){const a=i*1.7+f,rr=8+((i*7)%18);g.fillStyle=i%2?'#00f0ff':'#ff2bd6';g.globalAlpha=.7;g.fillRect(cx+Math.cos(a)*rr,cy+Math.sin(a)*rr,2,2)}
 g.globalAlpha=1;v5Sockets(g,cx,cy-2,1.1,'#00f0ff');v5Nose(g,cx,cy+10,1);
 if(atk){_E(g,cx,cy,30,32,'#9be7ff');g.globalAlpha=.35;_E(g,cx,cy,30,32,'#ff2bd6');g.globalAlpha=1}}
function paintDoppel(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=52;
 v5Rim(g,cx,cy,22,26);
 // toast body, inverted
 _RR(g,cx-20,cy-24,40,44,6,atk?'#00f0ff':'#1a1030');_RR(g,cx-16,cy-20,32,36,4,'#ff2bd6');
 v5Sockets(g,cx,cy-4,0.9,'#00f0ff');_E(g,cx-8,cy-6,3,3,'#ffffff');_E(g,cx+8,cy-6,3,3,'#ffffff');
 v5Nose(g,cx,cy+6,.7);_RR(g,cx-10,cy+14,20,3,1,'#00f0ff');
 // scanlines
 g.fillStyle='rgba(0,240,255,.45)';for(let y=cy-20;y<cy+20;y+=4)g.fillRect(cx-16,y+f,32,1)}
function paintBuffer(g,o){const f=o.f||0,atk=o.m=='a',cx=48,cy=50;
 // ring
 g.strokeStyle='#00f0ff';g.lineWidth=10;g.beginPath();g.arc(cx,cy,30,f*.4,f*.4+Math.PI*1.4);g.stroke();
 g.strokeStyle='#ff2bd6';g.lineWidth=6;g.beginPath();g.arc(cx,cy,30,f*.4+Math.PI*1.45,f*.4+Math.PI*1.85);g.stroke();
 v5Rim(g,cx,cy,16,18);_E(g,cx,cy,14,16,'#0a1220');
 v5Sockets(g,cx,cy-2,0.7,'#00f0ff');v5Nose(g,cx,cy+6,.6);v5Teeth(g,cx-8,cy+12,4,3,4,1,'#9be7ff');
 if(atk){g.strokeStyle='#ffffff';g.lineWidth=3;g.beginPath();g.arc(cx,cy,34,0,TAU);g.stroke()}}
function v9MiniArt(){
 const frames=(id,paint,W,H)=>{miniHD('mb_'+id+'_0',paint,{m:'i',f:0},W,H);miniHD('mb_'+id+'_1',paint,{m:'i',f:1},W,H);miniHD('mb_'+id+'_a',paint,{m:'a',f:0},W,H)};
 frames('kettle',paintKettle,96,96);frames('notif',paintNotif,96,96);frames('modem',paintModem,96,96);
 frames('snow',paintSnow,96,96);frames('doppel',paintDoppel,96,96);frames('buffer',paintBuffer,96,96);
}
v9MiniArt();
// cracked feed-mirror prop (two frames: intact, broken)
icon('feed_0',32,40,P=>{P.box(4,2,24,34,'#1a1030',3);P.box(7,5,18,28,'#9be7ff',2);P.rect(8,6,16,4,'#e8ffff');P.rect(9,12,4,8,'#00f0ff');P.rect(18,18,5,8,'#ff2bd6');P.rect(14,36,4,4,'#4a4458')});
icon('feed_1',32,40,P=>{P.box(4,2,24,34,'#1a1030',3);P.box(7,5,18,28,'#2a1848',2);P.tri(8,8,24,20,10,32,'#00f0ff');P.tri(22,6,28,16,16,28,'#ff2bd6');P.rect(8,6,16,2,'#ff2bd6');P.rect(14,36,4,4,'#4a4458')});
II('mirrorshard',P=>{P.tri(8,4,20,6,12,22,'#9be7ff');P.tri(12,8,22,18,6,20,'#ff2bd6');P.set(14,10,'#ffffff')});
II('splitpreview',P=>{P.box(4,6,8,14,'#ff2bd6',1);P.box(12,8,8,14,'#00f0ff',1);P.rect(8,4,8,2,'#ffffff')});
II('mutedstory',P=>{P.ell(12,12,8,8,'#1a1030');P.rect(6,10,6,4,'#00f0ff');P.tri(14,8,20,12,14,16,'#00f0ff');P.rect(18,6,2,12,'#ff2bd6')});
