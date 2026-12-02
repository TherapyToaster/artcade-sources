// ---- v0.4.1 guns: visible held firearm per hero / weapon, aim-rotated, muzzle-spawned shots, recoil + flash ----
function gunAngle(P){const ax=P.aim?P.aim[0]:(P.face||1),ay=P.aim?P.aim[1]:0;const m=Math.hypot(ax,ay);return Math.atan2(ay,m<.05?(P.face||1):ax)}
function gunHand(P){const a=gunAngle(P);return[P.x+Math.cos(a)*3.4,P.y-1.6+Math.sin(a)*2.2]}
function muzzleOf(P){const G=gunOf(P),a=gunAngle(P),kick=P.gunKick||0,[hx,hy]=gunHand(P),flip=Math.cos(a)<0;
 let lx=G.mx-G.gx-kick,ly=G.my-G.gy;if(flip)ly=-ly;return[hx+Math.cos(a)*lx-Math.sin(a)*ly,hy+Math.sin(a)*lx+Math.cos(a)*ly]}
{const _mk=mkShot;mkShot=function(a,mul,golden,col){const s=_mk(a,mul,golden,col),P=GS.run&&GS.run.P;if(P&&!(P.roll&&!P.roll.slide)){const[mx,my]=muzzleOf(P);s.x=mx+Math.cos(a)*1.2;s.y=my+Math.sin(a)*1.2}return s}}
{const _fire=fire;fire=function(dx,dy){const P=GS.run&&GS.run.P;if(P){P.aim=[dx,dy];P.gunKick=3.4}_fire(dx,dy);
 if(P){const[mx,my]=muzzleOf(P);for(let i=GS.fx.length-1;i>=0;i--){const f=GS.fx[i];if(f.k=='muzzle'&&f.life>=3){f.x=mx;f.y=my;break}}}}}
{const _ra=readAim;readAim=function(){const a=_ra();if(a&&GS.run&&GS.run.P&&Math.abs(a.x)+Math.abs(a.y)>.05){const m=Math.hypot(a.x,a.y)||1;GS.run.P.aim=[a.x/m,a.y/m]}return a}}
{const _up=updatePlayer;updatePlayer=function(){const P=GS.run&&GS.run.P;if(P&&P.gunKick>0){P.gunKick*=.62;if(P.gunKick<.12)P.gunKick=0}_up()}}
