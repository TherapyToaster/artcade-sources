// ---- v0.4.1 test hooks ----
{const _ra=readAim;readAim=function(){const a=_ra();if(a&&GS.run&&GS.run.P&&Math.abs(a.x)+Math.abs(a.y)>.05){const m=Math.hypot(a.x,a.y)||1;GS.run.P.aim=[a.x/m,a.y/m]}return a}}
Object.assign(window.CR,{VERSION,FURN_HP,GUNS,OBSTACLE_KS,isObstacle,furnKind,obstDmg,gunId,gunOf,gunAngle,gunHand,muzzleOf,drawGun,liveProps,buildDyn,hitProp,breakProp,initRoomProps,flipTable,restoreFloor,fire,mkShot,
 gunInfo(){const P=GS.run&&GS.run.P;if(!P)return null;const[mx,my]=muzzleOf(P),[hx,hy]=gunHand(P);return{id:gunId(P),spr:gunOf(P).spr,ang:gunAngle(P),aim:(P.aim||[]).slice(),muzzle:[+mx.toFixed(2),+my.toFixed(2)],hand:[+hx.toFixed(2),+hy.toFixed(2)],kick:P.gunKick||0,wpn:P.wpn}}});
