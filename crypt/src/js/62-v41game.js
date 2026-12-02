// ---- v0.4.1 systems: in-room obstacle props (TVs, tables, tombstones, crates, vending, monitors, similar decor)
// break in 2-3 normal shots, instantly from heavy/explosive hits; enemy shots only chip. Hub decor is untouched.
Object.assign(DEBRIS,{tomb:['#6a7078','#5a5a7a','#9aa4b0'],tv:['#5a4630','#9be7ff','#3a3e4a','#c9ccd6'],urn:['#8a5a2b','#c8862a','#5a3a18'],
 skulls:['#ddd4bc','#c9b8ff','#efe6cc'],pillow:['#f8387f','#00a8c0','#ffd400'],toaster:['#9aa4b0','#e0a050','#ff6a00']});
liveProps=function(){const R=GS.run&&GS.run.room;if(!R)return[];const a=R.pl?R.pl.filter(p=>!p.dead):[],b=R.furn?R.furn.filter(p=>!p.dead):[];return a.concat(b)};
buildDyn=function(R){R.sgrid=new Uint8Array(R.grid);R.pmap=new Array(91).fill(null);
 for(const p of(R.pl||[]).concat(R.furn||[]))if(!p.dead){R.sgrid[p.y*13+p.x]=1;R.pmap[p.y*13+p.x]=p}
 if(R.th)for(let i=0;i<91;i++)if(R.th[i]>0)R.sgrid[i]=1};
{const _irp=initRoomProps;initRoomProps=function(R){
 if(R&&R.kind!='hub'&&!R._furnInit&&R.grid){R._furnInit=1;R.furn=R.furn||[];
  const theme=R.theme||(GS.run&&GS.run.floor)||1;
  for(let y=0;y<7;y++)for(let x=0;x<13;x++){const i=y*13+x,v=R.grid[i];if(v==1||v==2){const k=furnKind(R,x,y,v,theme);
   R.furn.push({k,x,y,furn:1,hp:FURN_HP,maxhp:FURN_HP,px:(x+1)*TILE+8,py:(y+1)*TILE+8,flash:0,flip:false,floor:R.floors&&R.floors[i],gv:v});R.grid[i]=0}}}
 _irp(R);for(const p of(R.pl||[]))if(isObstacle(p)&&p.maxhp==null)p.maxhp=p.hp;buildDyn(R)}}
{const _ft=flipTable;flipTable=function(p){const hp=p.hp,mx=p.maxhp;_ft(p);p.hp=hp;if(mx!=null)p.maxhp=mx}}
// player normal shot: raw dmg (2-3 hits at HP 7). Heavy/explosive (bombs, gold, toast cannon, bagel, boom): insta-break.
// Enemy bullets (no src, modest dmg) only chip, so cover stays meaningful.
function obstDmg(p,dmg,src){if(!isObstacle(p))return dmg;
 if(src=='boom'||src=='slide'||(src&&typeof src=='object'&&(src.bomb||src.golden||src.toast||src.bagel||src.r>=6)))return 99;
 if(!src&&dmg<=4)return.7;return dmg}
{const _hp=hitProp;hitProp=function(p,dmg,src){if(p.dead)return;if(isObstacle(p))dmg=obstDmg(p,dmg,src);_hp(p,dmg,src)}}
function restoreFloor(p){const R=GS.run&&GS.run.room;if(!R||!R.bg||!p.floor)return;const g=R.bg.getContext('2d');g.save();g.setTransform(1,0,0,1,0,0);g.imageSmoothingEnabled=false;
 g.drawImage(p.floor,(p.x+1)*TILE*HD,(p.y+1)*TILE*HD);g.restore();
 if(R.tvs)R.tvs=R.tvs.filter(t=>{const tx=Math.floor(t.x/TILE)-1,ty=Math.floor(t.y/TILE)-1;return!(tx==p.x&&ty==p.y)});
 if(R.lights)R.lights=R.lights.filter(L=>{const tx=Math.floor((L.x||0)/TILE)-1,ty=Math.floor((L.y||0)/TILE)-1;return!(L.tv&&tx==p.x&&ty==p.y)});
 if(R.candles)R.candles=R.candles.filter(c=>{const tx=Math.floor(c.x/TILE)-1,ty=Math.floor(c.y/TILE)-1;return!(tx==p.x&&ty==p.y)})}
{const _bp=breakProp;breakProp=function(p){if(p.dead)return;if(p.furn)restoreFloor(p);_bp(p);
 if(p.furn&&FX()<.28){if(FX()<.3)GS.run.picks.push({t:'heart',v:1,x:p.px,y:p.py+4});else dropCoin(p.px,p.py,1)}}}
// unflipped tables are waist-high (shots pass over, v3 cover rule) but still take a chip so you can shoot them apart
{const _us=updateShots;updateShots=function(){const run=GS.run,prev=run.shots.filter(s=>!s.dead).map(s=>({s,x:s.x,y:s.y}));_us();
 for(const o of prev){const s=o.s;if(s.dead||!s.hit)continue;const pr=propAtPx(s.x,s.y)||propAtPx(o.x,o.y)||propAtPx((s.x+o.x)/2,(s.y+o.y)/2);
  if(pr&&pr.k=='table'&&!pr.flip&&isObstacle(pr)&&!s.hit.has(pr)){hitProp(pr,s.dmg,s);s.hit.add(pr)}}}}
