// ---- v0.4.1 render: held guns (behind body when aiming up, flipped when aiming left), muzzle flash at the tip,
// crack/flash stages on obstacle props and baked furniture, gun on the hero intro card ----
function drawGunSpr(id,hx,hy,ang,sc,kick,flash){const G=GUNS[id];if(!G)return;const s=SPR[G.spr];if(!s)return;
 const flip=Math.cos(ang)<0;bx.save();bx.translate(hd(hx),hd(hy));bx.rotate(ang);if(flip)bx.scale(1,-1);
 const ox=(-G.gx-(kick||0))*sc,oy=-G.gy*sc;bx.drawImage(s.c,ox,oy,s.w*sc,s.h*sc);
 if(flash){const fx=(G.mx-G.gx-(kick||0))*sc,fy=(G.my-G.gy)*sc;bx.globalCompositeOperation='lighter';bx.globalAlpha=.95;
  bx.fillStyle='#fff7c0';bx.fillRect(fx-1,fy-1.5,4*sc*.35,3*sc*.35);bx.fillStyle='#ffb040';bx.fillRect(fx+1*sc*.3,fy-1,3*sc*.35,2*sc*.35);
  bx.globalAlpha=.55;bx.drawImage(glow('#ffd400'),fx-6,fy-6,12,12);bx.globalAlpha=1;bx.globalCompositeOperation='source-over'}
 bx.restore()}
function drawGun(P){if(!P||P.roll&&!P.roll.slide)return;const[hx,hy]=gunHand(P),a=gunAngle(P),kick=P.gunKick||0;
 const flash=P.fireT!=null&&GS.t-P.fireT<5;drawGunSpr(gunId(P),hx,hy,a,1,kick,flash)}
{const _dpl=drawPlayer;drawPlayer=function(P){const run=GS.run,hide=P.inv>0&&!P.roll&&(GS.t>>2)%2&&!(run&&run.over);
  if(hide||(run&&run.over))return _dpl(P);
  const up=P.aim&&P.aim[1]<-.28;if(up)drawGun(P);_dpl(P);if(!up)drawGun(P)}}
function crackStage(p){if(!p||p.dead||p.maxhp==null)return-1;const f=p.hp/p.maxhp;return f>.67?-1:f>.34?0:1}
function drawCracks(p){const st=crackStage(p);if(st<0&&!(p.flash>0))return;const x=p.px,y=p.py;
 if(st>=0){const s=SPR[st==0?'crack1':'crack2'];if(s){bx.globalAlpha=st==0?.75:.95;bx.drawImage(s.c,hd(x-8),hd(y-8),16,16);bx.globalAlpha=1}}
 if(p.flash>0){bx.globalAlpha=.35+p.flash*.08;bx.fillStyle='#ffffff';bx.fillRect(hd(x-7),hd(y-8),14,15);bx.globalAlpha=1}}
{const _dp=drawProp;drawProp=function(p,lights){_dp(p,lights);if(isObstacle(p))drawCracks(p)}}
{const _top=drawV4Top;drawV4Top=function(run){const R=run&&run.room;if(R&&R.furn)for(const p of R.furn){if(p.dead)continue;drawCracks(p);if(p.flash>0)p.flash--;if(p.jit>0)p.jit--}_top(run)}}
// full intro rewrite: leave a gun gutter so the held firearm never covers name, title, one-liner or special
drawHeroIntro=function(){const I=GS.heroIntro;if(!I)return;const T=I.t,H=HEROES[I.hero],X=HERO_INTRO[I.hero]||{title:H.tag,line:''};const k=Math.min(1,(T+1)/6,(I.dur-T)/10);if(k<=0)return;
 bx.globalAlpha=.8*k;bx.fillStyle='#000';bx.fillRect(0,0,LW,LH);bx.globalAlpha=k;const sl=Math.min(1,T/8),c=H.col;
 bx.fillStyle=mix(c,'#000000',.55);bx.beginPath();bx.moveTo(0,LH*.26);bx.lineTo(LW*sl,LH*.26-LW*sl*.12);bx.lineTo(LW*sl,LH*.7-LW*sl*.12);bx.lineTo(0,LH*.7);bx.fill();
 bx.fillStyle=c;bx.beginPath();bx.moveTo(0,LH*.3);bx.lineTo(LW*sl,LH*.3-LW*sl*.12);bx.lineTo(LW*sl,LH*.66-LW*sl*.12);bx.lineTo(0,LH*.66);bx.fill();
 bx.globalAlpha=.35*k;bx.fillStyle='#ffffff';for(let i=0;i<14;i++){const yy=(i*37%100)/100*LH*.36+LH*.3-((i*53)%40),xx=((i*71+T*9)%(LW+80))-40;bx.fillRect(LW-xx,yy,18+(i*13)%30,.5)}bx.globalAlpha=k;
 const s=SPR['h_'+I.hero+'_d_a']||SPR['h_'+I.hero+'_d_i0'];const sc=4,sw=s.w*sc,sh=s.h*sc,sx=LW*.06+(1-Math.min(1,T/10))*-80,sy=LH*.5-sh/2-4;
 bx.globalAlpha=.65*k;bx.drawImage(s.red,sx-3,sy,sw,sh);bx.drawImage(s.cyn,sx+3,sy,sw,sh);bx.globalAlpha=k;bx.drawImage(s.c,sx,sy,sw,sh);
 // gun in the right hand, pointing right, fully to the left of the text column
 const G=GUNS[I.hero],gsc=3.2,hx=sx+sw*.70,hy=sy+sh*.64,ang=.06;
 const muzzleR=hx+Math.cos(ang)*((G.mx-G.gx)*gsc)+8;
 drawGunSpr(I.hero,hx,hy,ang,gsc,0,T%18<5);
 const x0=Math.max(sx+sw+8,muzzleR+6),nm=H.name,room=LW-x0-6;
 const ns=text5w(nm,2.5)<=room?2.5:text5w(nm,2)<=room?2:1.5,j=T<12||T%41<3?(FX()-.5)*5:0,y0=LH*.5-30+(1-Math.min(1,T/12))*30;
 text5s(bx,I.swap?'BRO SWAP!':'SKULL DEPLOYED!',x0,y0-12,'#ffffff');text5(bx,nm,x0+j+1.5,y0,'#ff2bd6',ns);text5(bx,nm,x0+j-1.5,y0,'#00f0ff',ns);text5(bx,nm,x0+j,y0,'#ffffff',ns);
 const ts=text5w(X.title,1.5)<=room?1.5:1;text5(bx,X.title,x0+.5,y0+ns*7+5.5,'#000',ts);text5(bx,X.title,x0,y0+ns*7+5,'#ffffff',ts);text5s(bx,'"'+X.line+'"',x0,y0+ns*7+7+ts*7,'#000000');
 const S=SPECIALS[I.hero];if(S)text5s(bx,'SPECIAL: '+S.name,x0,y0+ns*7+18+ts*7,'#ffffff',.5);
 if(T<4){bx.globalAlpha=(4-T)/4*.8;bx.fillStyle='#ffffff';bx.fillRect(0,0,LW,LH)}bx.globalAlpha=k;if(T>30&&T%30<18){const m=IS_TOUCH?'TAP TO GO':'PRESS ANY KEY';text5s(bx,m,LW-text5w(m,.5)-6,LH-10,'#ffd400',.5)}
 bx.fillStyle='#000';bx.fillRect(0,0,LW,14*k);bx.fillRect(0,LH-14*k,LW,14*k);bx.globalAlpha=1;if(T<14||T%41<4)GS.ca=Math.max(GS.ca,6)}
