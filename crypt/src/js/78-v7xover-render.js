// ---- v0.7 Toaster Pit crossover render: familiar, crown upgrade, trap/secret hints ----
{const _dpl=drawPlayer;drawPlayer=function(P){_dpl(P);if(!P)return;
 if(P.breadlord&&P.fam){const f=P.fam,bob=Math.sin(GS.t*.2)*1.2;shadow(f.x,f.y+5,4);spr('fam_bread',f.x,f.y+bob,false,{sx:1.15,sy:1.15});
  if(P.breadlordUp){bx.fillStyle='#ffd400';bx.fillRect(hd(f.x-3),hd(f.y-8+bob),6,2);bx.fillStyle='#c8862a';bx.fillRect(hd(f.x-2),hd(f.y-9+bob),4,1)}}
 if(P.breadlordUp){const bob=Math.sin(GS.t*.15)*1;bx.fillStyle='#fff7a0';bx.fillRect(hd(P.x-5),hd(P.y-19+bob),10,2);bx.fillStyle='#ffd400';bx.fillRect(hd(P.x-3),hd(P.y-21+bob),6,2);bx.fillStyle='#c8862a';bx.fillRect(hd(P.x-1),hd(P.y-22+bob),2,1)}
}}
{const _dft=typeof drawFloorTraps==='function'?drawFloorTraps:null;if(_dft)drawFloorTraps=function(R){_dft(R);const P=GS.run&&GS.run.P;if(!P||!P.smokeDet||!R)return;
 bx.save();bx.globalAlpha=.28+.12*Math.sin(GS.t*.2);bx.strokeStyle='#ff8a00';bx.lineWidth=1;
 for(const t of (R.tl||[])){const x=t.px||(t.x+1)*TILE+8,y=t.py||(t.y+1)*TILE+8;bx.strokeRect(hd(x-8),hd(y-8),16,16)}
 bx.restore();
 if(P._smokeNear){bx.globalAlpha=.35+.15*Math.sin(GS.t*.3);bx.fillStyle='#ffd400';bx.fillRect(hd(P.x-1),hd(P.y-16),2,2);bx.globalAlpha=1}
}}
