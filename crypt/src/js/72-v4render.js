// ---- v0.4 render: terrain blocks, cages + prisoners, lit kegs, checkpoint flag, specials (airstrike, grenade, glitch ghost), bomber fuses,
// heavy laser sights, butter puddles, HUD gear (SPECIAL + lives), flag celebration card, hero intro freeze-frame ----
function v4Actors(R){const out=[];if(R.th)for(let i=0;i<91;i++)if(R.th[i]>0)out.push({v4:'terr',i,y:(((i/13)|0)+1)*TILE+13});
 if(R.flag&&R.kind=='start')out.push({v4:'flag',y:(R.flag.y+1)*TILE+15});return out}
function drawV4Actor(a,lights){const run=GS.run,R=run.room;
 if(a.v4=='terr'){const i=a.i,x=(i%13+1)*TILE+8,y=(((i/13)|0)+1)*TILE+8,k=R.tk[i]||'brick',f=R.th[i]/TERRAIN[k].hp,st=f>.67?0:f>.34?1:2;const j=R.tf[i]>0?(FX()-.5)*1.2:0;
  spr(terrSpr(R.theme||run.floor,k,st),x+j,y-1,false,{flash:R.tf[i]>2});return}
 if(a.v4=='flag'){const fx=(R.flag.x+1)*TILE+8,fy=(R.flag.y+1)*TILE+8;shadow(fx,fy+6,5);spr('flag_pole',fx,fy-6);const up=!!R.flagUp,k=up?clamp((GS.t-R.flagUp)/60,0,1):0;
  const cy=fy+10-k*26,fr=(GS.t>>3)%3;spr((up?'flag_':'flagd_')+fr,fx+8,cy-8);if(up){lights.push({x:fx+8,y:cy-6,r:30,col:'#ffd400',ga:.25});if(GS.t%40<4)spr('sparkle',fx+14,cy-12)}
  else if(GS.t%90<45)text5o(bx,'CHECKPOINT',fx-text5w('CHECKPOINT',.5)/2,fy+9,'#9aa4b0',.5)}}
{const _dp=drawProp;drawProp=function(p,lights){if(p.k=='cage'){if(p.flash>0)p.flash--;const j=p.jit>0?(p.jit--,(FX()-.5)*1.5):0;shadow(p.px,p.py+7,8);spr('p_cage_b',p.px+j,p.py-3);
  const hop=Math.abs(Math.sin(GS.t*.12))*1.5;spr('h_'+p.hero+'_d_'+((GS.t>>4)%2?'i1':'i0'),p.px+j,p.py-4-hop);spr('p_cage',p.px+j,p.py-3,false,{flash:p.flash>0});
  lights.push({x:p.px,y:p.py-4,r:26,col:'#48e070',ga:.16});if((GS.t+(p.x*40))%150<60)text5o(bx,'HELP!',p.px-text5w('HELP!',.5)/2,p.py-17,'#48e070',.5);return}
 _dp(p,lights);if(KEGS[p.k]&&p.k!='barrel'){const K=KEGS[p.k];lights.push({x:p.px,y:p.py-3,r:p.fuse>0?28:16,col:K.col,ga:p.fuse>0?.3:.1})}
 if(p.fuse>0&&isKeg(p)){if(GS.t%(p.fuse<20?4:8)<2)spr('p_'+p.k,p.px,p.py-1,false,{white:1,alpha:.7});bx.fillStyle=GS.t%4<2?'#ffd400':'#ff2045';bx.fillRect(hd(p.px-.5),hd(p.py-13),1,2);lights.push({x:p.px,y:p.py-10,r:20,col:'#ff8a00',ga:.3})}}}
function drawButter(p){const a=Math.min(1,p.t/40);bx.globalAlpha=.42*a;bx.fillStyle='#f6d36b';bx.beginPath();bx.ellipse(p.x,p.y,p.r,p.r*.55,0,0,TAU);bx.fill();bx.globalAlpha=.6*a;bx.fillStyle='#fff6d8';bx.fillRect(hd(p.x-p.r*.4),hd(p.y-p.r*.2),p.r*.5,.5);bx.globalAlpha=1}
function drawV4Top(run){const V=run.v4,P=run.P;
 for(const e of run.ents){if(e.dead)continue;if(e.t=='bomber'&&e.fuse>0){const k=e.fuse/(e.fuse0||110);bx.globalCompositeOperation='lighter';bx.globalAlpha=.5+.4*Math.sin(GS.t*(.3+(1-k)*.9));bx.drawImage(glow('#ff8a00'),e.x-8,e.y-17,16,16);bx.globalAlpha=1;bx.globalCompositeOperation='source-over';
   if(GS.t%(k<.35?4:10)<2){bx.globalAlpha=.6;spr(enemyFrame(e),e.x,e.y,e.face<0,{white:1});bx.globalAlpha=1}}
  if(e.t=='heavy'&&e.spin>0){bx.save();bx.beginPath();bx.rect(TILE,TILE,RPW-2*TILE,RPH-2*TILE);bx.clip();bx.strokeStyle='#ff2045';bx.globalAlpha=.35+.4*(GS.t%6<3);bx.lineWidth=.5;bx.beginPath();bx.moveTo(e.x+Math.cos(e.ga)*10,e.y+Math.sin(e.ga)*10-1);bx.lineTo(e.x+Math.cos(e.ga)*260,e.y+Math.sin(e.ga)*260);bx.stroke();bx.restore();bx.globalAlpha=1}}
 if(!V)return;
 for(const s of V.strikes){const k=s.t/s.at;if(k<0)continue;bx.strokeStyle=GS.t%8<4?'#ff2045':'#ffd400';bx.lineWidth=.5;bx.globalAlpha=.8;bx.beginPath();bx.arc(s.x,s.y,Math.max(1,4+8*(1-Math.min(1,k))),0,TAU);bx.stroke();bx.fillRect(s.x-6,s.y,12,.5);bx.fillRect(s.x,s.y-6,.5,12);bx.globalAlpha=1;
  if(k>.55){const z=(1-k)/.45*110;shadow(s.x,s.y+2,3+4*(1-z/110));bx.save();bx.translate(hd(s.x),hd(s.y-z));bx.rotate(GS.t*.3+s.at);const sp=SPR.v4_toast;bx.drawImage(sp.c,-sp.w/2,-sp.h/2,sp.w,sp.h);bx.restore()}}
 if(V.jet){const s=SPR.v4_jet;bx.drawImage(s.c,hd(V.jet.x-s.w/2),hd(V.jet.y-s.h/2),s.w,s.h);for(let i=0;i<4;i++){bx.fillStyle=i%2?'#ffd400':'#ff8a00';bx.fillRect(hd(V.jet.x-s.w/2-4-i*4),hd(V.jet.y+(FX()-.5)*2),2,1)}}
 for(const n of V.nades){shadow(n.x,n.y+3,3);bx.save();bx.translate(hd(n.x),hd(n.y+n.z-2));bx.rotate(n.spin);const s=SPR.v4_nade;bx.drawImage(n.t<16&&GS.t%4<2?s.wh:s.c,-s.w/2,-s.h/2,s.w,s.h);bx.restore();if(n.t<20)text5o(bx,String(Math.ceil(n.t/16)),n.x-1,n.y+n.z-14,'#ffd400',.5)}
 for(const g of V.ghosts){const s=SPR[g.name];if(!s)continue;bx.globalAlpha=.5+.3*(GS.t%4<2);bx.drawImage(GS.t%4<2?s.red:s.cyn,hd(g.x-s.w/2+(FX()-.5)*3),hd(g.y-3-s.h/2),s.w,s.h);bx.globalAlpha=1}
 for(const f of V.fx){if(f.k!='freed')continue;const t=f.t,z=t<30?Math.sin(t/30*Math.PI)*22:0,name='h_'+f.hero+'_d_'+(t<30?'a':'i'+((t>>3)%2));shadow(f.x,f.y+6,5);
  if(t>50&&GS.t%4<2)continue;spr(name,f.x,f.y-4-z,false,{split:t>50?2:0});if(t>28&&t<62)text5o(bx,'THANKS BRO!',f.x-text5w('THANKS BRO!',.5)/2,f.y-26,'#48e070',.5)}}
{const _dpl=drawPlayer;drawPlayer=function(P){if(P.roll&&P.roll.slide&&!(GS.run&&GS.run.over)){const h=heroPose(P),s=SPR[h.name];shadow(P.x,P.y+7,6);bx.save();bx.translate(hd(P.x),hd(P.y-1));bx.rotate((P.roll.dx>=0?1:-1)*.9);
  bx.globalAlpha=.6;bx.drawImage(s.red,-s.w/2-1.5,-s.h/2,s.w,s.h);bx.globalAlpha=1;bx.drawImage(h.flip?s.f:s.c,-s.w/2,-s.h/2,s.w,s.h);bx.restore();for(let i=1;i<4;i++){bx.globalAlpha=.25/i;bx.fillStyle='#f6d36b';bx.fillRect(hd(P.x-P.roll.dx*i*5-3),hd(P.y+3-P.roll.dy*i*5),6,2)}bx.globalAlpha=1;return}
 if(P.specIF>0&&GS.t%4<2){const h=heroPose(P),s=SPR[h.name];bx.globalAlpha=.7;bx.drawImage(s.cyn,hd(P.x-s.w/2+2),hd(P.y-3-s.h/2),s.w,s.h);bx.globalAlpha=1}_dpl(P)}}
// HUD gear row: blanks, weapon + ammo, ROLL bar, SPECIAL bar, extra lives
drawGear=function(P,g){let x=g.x;for(let i=0;i<Math.min(6,P.blanks);i++){spr('pk_blank_s',x+3,g.y+4);x+=7}if(P.blanks>6){text5s(bx,'+'+(P.blanks-6),x,g.y+2,'#f6d36b');x+=14}
 x+=3;if(P.wpn){const W=WEAPONS[P.wpn];spr('w_'+P.wpn,x+6,g.y+4);text5s(bx,P.ammo,x+14,g.y+2,P.ammo<5?'#ff2045':W.col);x+=14+text5w(String(P.ammo))+4}
 const rc=P.rollCd>0?P.rollCd/Math.round(40*P.rollCdMul):0;if(x+14<g.x+g.w){bx.fillStyle='rgba(255,255,255,.12)';bx.fillRect(x,g.y+6,12,2);bx.fillStyle=rc?'#888':'#48e070';bx.fillRect(x,g.y+6,12*(1-rc),2);text5(bx,'ROLL',x,g.y,'#888',.5)}x+=15;
 const S=SPECIALS[P.hero];if(S&&x+16<g.x+g.w){const sc=P.specCd>0?P.specCd/Math.round(S.cd*(P.specMul||1)):0;const w=Math.max(14,text5w(S.short,.5));bx.fillStyle='rgba(255,255,255,.12)';bx.fillRect(x,g.y+6,w,2);
  bx.fillStyle=sc?'#7a4a70':(GS.t%30<15?'#ff2bd6':'#ff8ad8');bx.fillRect(x,g.y+6,w*(1-sc),2);text5(bx,S.short,x,g.y,sc?'#888':'#ff8ad8',.5);x+=w+3}
 if(P.lives>0&&x+14<g.x+g.w){spr('v4_life',x+3,g.y+4);text5s(bx,'x'+P.lives,x+7,g.y+2,'#48e070');if(P.swapTo&&SAVE.set.broswap&&x+30<g.x+g.w){const s=SPR['h_'+P.swapTo+'_d_i0'];if(s)bx.drawImage(s.c,x+20,g.y-1,s.w*.55,s.h*.55)}}};
// flag celebration card (floor boss down -> checkpoint flag goes up)
function drawFlagCel(){const C=GS.flagCel;if(!C)return;if(GS.mode=='play')C.t++;const T=C.t,dur=170;if(T>dur||!GS.run){GS.flagCel=null;return}const k=Math.min(1,T/10,(dur-T)/14);
 const w=170,h=92,x=(LW-w)/2|0,y=ROOMY+18;bx.globalAlpha=k;bx.fillStyle='rgba(4,2,10,.9)';bx.fillRect(x,y,w,h);bx.fillStyle='#ffd400';bx.fillRect(x,y,w,.5);bx.fillRect(x,y+h-.5,w,.5);bx.fillRect(x,y,.5,h);bx.fillRect(x+w-.5,y,.5,h);
 const g=bx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#1a0b2e');g.addColorStop(1,'#3a1240');bx.fillStyle=g;bx.fillRect(x+1,y+1,w-2,h-2);
 for(const f of C.fw){const t=T-f.t0;if(t<0||t>34)continue;const fx2=x+f.x*w,fy2=y+f.y*h,r=t*.9;bx.globalAlpha=k*Math.max(0,1-t/34);bx.fillStyle=f.col;for(let i=0;i<12;i++){const a=i*TAU/12;bx.fillRect(fx2+Math.cos(a)*r,fy2+Math.sin(a)*r+t*t*.004,1,1)}}bx.globalAlpha=k;
 const px=x+34,py=y+h-8;bx.fillStyle='#5c6570';bx.fillRect(px-6,py,14,4);spr('flag_pole',px+1,py-24);const pr=clamp((T-12)/55,0,1),ease=1-Math.pow(1-pr,3);spr((pr>=1?'flag_':'flagd_')+((GS.t>>3)%3),px+9,py-12-ease*28);
 if(pr>=1&&T<pr*80+10)GS.ca=Math.max(GS.ca,4);const tx=x+62,sc=1.5,j=T<18?(FX()-.5)*3:0;
 text5(bx,'CHECKPOINT!',tx+j+1,y+20,'#ff2bd6',sc);text5(bx,'CHECKPOINT!',tx+j-1,y+20,'#00f0ff',sc);text5(bx,'CHECKPOINT!',tx+j,y+20,'#ffffff',sc);
 text5s(bx,'FLOOR '+C.floor+' CLEARED',tx,y+36,'#ffd400');text5s(bx,'FLAG RAISED IN THE START ROOM',tx,y+46,'#9aa4b0',.5);text5s(bx,'+1 BLANK  +1 HEART',tx,y+56,'#48e070');
 if(T>40&&T%30<20)text5s(bx,'#ITIA',tx,y+70,'#ff8ac0');bx.globalAlpha=1}
// over-the-top hero intro: slashed colour band, giant Skull, name + nickname + one-liner, film-freeze flash
function drawHeroIntro(){const I=GS.heroIntro;if(!I)return;const T=I.t,H=HEROES[I.hero],X=HERO_INTRO[I.hero]||{title:H.tag,line:''};const k=Math.min(1,(T+1)/6,(I.dur-T)/10);if(k<=0)return;
 bx.globalAlpha=.8*k;bx.fillStyle='#000';bx.fillRect(0,0,LW,LH);bx.globalAlpha=k;const sl=Math.min(1,T/8),c=H.col;
 bx.fillStyle=mix(c,'#000000',.55);bx.beginPath();bx.moveTo(0,LH*.26);bx.lineTo(LW*sl,LH*.26-LW*sl*.12);bx.lineTo(LW*sl,LH*.7-LW*sl*.12);bx.lineTo(0,LH*.7);bx.fill();
 bx.fillStyle=c;bx.beginPath();bx.moveTo(0,LH*.3);bx.lineTo(LW*sl,LH*.3-LW*sl*.12);bx.lineTo(LW*sl,LH*.66-LW*sl*.12);bx.lineTo(0,LH*.66);bx.fill();
 bx.globalAlpha=.35*k;bx.fillStyle='#ffffff';for(let i=0;i<14;i++){const yy=(i*37%100)/100*LH*.36+LH*.3-((i*53)%40),xx=((i*71+T*9)%(LW+80))-40;bx.fillRect(LW-xx,yy,18+(i*13)%30,.5)}bx.globalAlpha=k;
 const s=SPR['h_'+I.hero+'_d_a']||SPR['h_'+I.hero+'_d_i0'];const sc=4,sw=s.w*sc,sh=s.h*sc,sx=LW*.06+(1-Math.min(1,T/10))*-80,sy=LH*.5-sh/2-4;
 bx.globalAlpha=.65*k;bx.drawImage(s.red,sx-3,sy,sw,sh);bx.drawImage(s.cyn,sx+3,sy,sw,sh);bx.globalAlpha=k;bx.drawImage(s.c,sx,sy,sw,sh);
 const x0=sx+sw+8,nm=H.name,ns=text5w(nm,2.5)<=LW-x0-6?2.5:text5w(nm,2)<=LW-x0-6?2:1.5,j=T<12||T%41<3?(FX()-.5)*5:0,y0=LH*.5-30+(1-Math.min(1,T/12))*30;
 text5s(bx,I.swap?'BRO SWAP!':'SKULL DEPLOYED!',x0,y0-12,'#ffffff');text5(bx,nm,x0+j+1.5,y0,'#ff2bd6',ns);text5(bx,nm,x0+j-1.5,y0,'#00f0ff',ns);text5(bx,nm,x0+j,y0,'#ffffff',ns);
 const ts=text5w(X.title,1.5)<=LW-x0-6?1.5:1;text5(bx,X.title,x0+.5,y0+ns*7+5.5,'#000',ts);text5(bx,X.title,x0,y0+ns*7+5,'#ffffff',ts);text5s(bx,'"'+X.line+'"',x0,y0+ns*7+7+ts*7,'#000000');
 const S=SPECIALS[I.hero];if(S)text5s(bx,'SPECIAL: '+S.name,x0,y0+ns*7+18+ts*7,'#ffffff',.5);
 if(T<4){bx.globalAlpha=(4-T)/4*.8;bx.fillStyle='#ffffff';bx.fillRect(0,0,LW,LH)}bx.globalAlpha=k;if(T>30&&T%30<18){const m=IS_TOUCH?'TAP TO GO':'PRESS ANY KEY';text5s(bx,m,LW-text5w(m,.5)-6,LH-10,'#ffd400',.5)}
 bx.fillStyle='#000';bx.fillRect(0,0,LW,14*k);bx.fillRect(0,LH-14*k,LW,14*k);bx.globalAlpha=1;if(T<14||T%41<4)GS.ca=Math.max(GS.ca,6)}
{const _dbi=drawBossIntro;drawBossIntro=function(){_dbi();drawFlagCel();drawHeroIntro()}}
{const _db=drawBanner;drawBanner=function(){if(GS.heroIntro&&GS.run&&(GS.mode=='play'||GS.mode=='pause'))return;_db()}}
