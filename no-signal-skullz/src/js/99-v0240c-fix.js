// v0.24.0 placement fix: a later floor pass can wall over a secret pocket, leaving its halo/skz pickups inside a solid cell
// (seen intermittently on boss floors in v0.23.0 too). Move any such pickup to the nearest open cell centre.
(function(){
  if(typeof buildFloor!=='function')return;const _bf=buildFloor;
  buildFloor=function(){const r=_bf.apply(this,arguments);try{fixPickups()}catch(e){}try{fixEnemies()}catch(e){}return r};
  function sol(x,y){x|=0;y|=0;return x<0||y<0||x>=MW||y>=MH||map[y*MW+x]>0}
  function fixPickups(){for(const p of pickups){if(!sol(p.x,p.y))continue;const cx=p.x|0,cy=p.y|0;let best=null,bd=1e9;
      for(let r=1;r<=4&&!best;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const x=cx+dx,y=cy+dy;if(sol(x,y))continue;const d=dx*dx+dy*dy;if(d<bd){bd=d;best=[x+.5,y+.5]}}
      if(best){p.x=best[0];p.y=best[1]}}}
  // an enemy sealed in a pocket nobody can reach (rare gen edge) would block 'kill all' — move it to the nearest reachable cell
  function fixEnemies(){const N=MW*MH,g=new Uint8Array(N);for(let i=0;i<N;i++)g[i]=map[i]>0?1:0;if(typeof secretSet!=='undefined'&&secretSet)for(const i of secretSet)g[i]=0;
    const d=new Int32Array(N).fill(-1),s0=(P.y|0)*MW+(P.x|0),q=[s0];d[s0]=0;
    for(let h=0;h<q.length;h++){const c=q[h],x=c%MW,y=(c/MW)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=MW||Y>=MH)continue;const j=Y*MW+X;if(g[j]||d[j]>=0)continue;d[j]=d[c]+1;q.push(j)}}
    for(const e of ents){if(!(e.hp>0)||e.t==='boss')continue;const c=(e.y|0)*MW+(e.x|0);if(d[c]>=0)continue;const cx=e.x|0,cy=e.y|0;let best=null,bd=1e9;
      for(let r=1;r<=8&&!best;r++)for(let dy=-r;dy<=r;dy++)for(let dx=-r;dx<=r;dx++){if(Math.max(Math.abs(dx),Math.abs(dy))!==r)continue;const X=cx+dx,Y=cy+dy;if(X<0||Y<0||X>=MW||Y>=MH)continue;const j=Y*MW+X;if(d[j]<3)continue;const dd=dx*dx+dy*dy;if(dd<bd){bd=dd;best=[X+.5,Y+.5]}}
      if(best){const post=e.D&&e.D.ai==='perch'?props.find(q=>!q.gone&&q.D&&q.D.perchPost&&Math.hypot(q.x-e.x,q.y-e.y)<.05):null;e.x=best[0];e.y=best[1];if(e.hx!=null){e.hx=e.x;e.hy=e.y}if(post){post.x=e.x;post.y=e.y}}}}
})();
