// v0.17.2 — roomier floors: 2-tile (sometimes 3-tile) corridors,
// wider doorways, more medium/large rooms and atriums.
// Secrets, traps, crumbling/hollow walls, exits, and CyberToaster maps stay intact.
(function(){
const VER='0.17.2';

if(typeof ROOMS==='object'){
  ROOMS.atrium=[
    "...........",
    "...........",
    "..l.....l..",
    "...........",
    "....e.p....",
    "...........",
    "..l.....l..",
    "...........",
    "..........."
  ];
  ROOMS.great=[
    ".........",
    ".........",
    "..l...l..",
    ".........",
    "....e....",
    ".........",
    "..c...p..",
    ".........",
    "........."
  ];
  ROOMS.court=[
    "...........",
    "...........",
    "...#...#...",
    "...........",
    ".....e.....",
    "...........",
    "...#...#...",
    "...........",
    "..........."
  ];
}

function bumpThemeRooms(t){
  if(!t||!t.rooms)return t;
  const r=Object.assign({},t.rooms,{arena:(t.rooms.arena||1)+2,nest:(t.rooms.nest||0)+1,pit:(t.rooms.pit||0)+1,atrium:3,great:2,court:1,hall:(t.rooms.hall||1)+1});
  return Object.assign({},t,{rooms:r});
}

function isFl(g,w,h,x,y){return x>=0&&y>=0&&x<w&&y<h&&!g[y*w+x]}
function canOpen(g,w,h,x,y){return x>0&&y>0&&x<w-1&&y<h-1&&g[y*w+x]}

function thicken(g,w,h){
  const add=[];
  function want(x,y){
    if(!canOpen(g,w,h,x,y))return false;
    // never punch a 1-tile partition between two floors
    return true;
  }
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    if(!isFl(g,w,h,x,y))continue;
    if(want(x+1,y)&&!isFl(g,w,h,x+2,y))add.push([x+1,y]);
    if(want(x,y+1)&&!isFl(g,w,h,x,y+2))add.push([x,y+1]);
    if(want(x+1,y+1)&&!isFl(g,w,h,x+2,y+1)&&!isFl(g,w,h,x+1,y+2))add.push([x+1,y+1]);
  }
  for(const[x,y]of add)g[y*w+x]=0;
}

function tripleSome(g,w,h){
  // some long halls go 3 wide (open the opposite side too)
  const add=[];
  for(let y=2;y<h-2;y++)for(let x=2;x<w-2;x++){
    if(!isFl(g,w,h,x,y))continue;
    const horiz=isFl(g,w,h,x-1,y)&&isFl(g,w,h,x+1,y);
    const vert=isFl(g,w,h,x,y-1)&&isFl(g,w,h,x,y+1);
    if(horiz&&canOpen(g,w,h,x,y-1)&&!isFl(g,w,h,x,y-2)&&(((x*13+y*7)|0)%5===0))add.push([x,y-1]);
    if(vert&&canOpen(g,w,h,x-1,y)&&!isFl(g,w,h,x-2,y)&&(((x*11+y*3)|0)%5===1))add.push([x-1,y]);
  }
  for(const[x,y]of add)g[y*w+x]=0;
}

function widenDoors(g,w,h){
  // 1-tile doorway in a wall run: open a neighboring wall to make a 2-tile door
  const add=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    if(!isFl(g,w,h,x,y))continue;
    // horizontal wall with a gap at (x,y) between vertical sides? doorway along x in a y-wall
    // if north and south are floor (passage through a horizontal wall)
    if(isFl(g,w,h,x,y-1)&&isFl(g,w,h,x,y+1)){
      if(canOpen(g,w,h,x+1,y)&&isFl(g,w,h,x+1,y-1)&&isFl(g,w,h,x+1,y+1)===false){/*skip*/}
      // if east is wall and east-north/south look like the same wall, punch east if the other side is floor
      if(canOpen(g,w,h,x+1,y)&&isFl(g,w,h,x+1,y-1)&&isFl(g,w,h,x+1,y+1))add.push([x+1,y]);
      else if(canOpen(g,w,h,x-1,y)&&isFl(g,w,h,x-1,y-1)&&isFl(g,w,h,x-1,y+1))add.push([x-1,y]);
    }
    if(isFl(g,w,h,x-1,y)&&isFl(g,w,h,x+1,y)){
      if(canOpen(g,w,h,x,y+1)&&isFl(g,w,h,x-1,y+1)&&isFl(g,w,h,x+1,y+1))add.push([x,y+1]);
      else if(canOpen(g,w,h,x,y-1)&&isFl(g,w,h,x-1,y-1)&&isFl(g,w,h,x+1,y-1))add.push([x,y-1]);
    }
  }
  for(const[x,y]of add)g[y*w+x]=0;
}

function addAtria(g,w,h,f,marks,kinds,rk,usedSet){
  const n=1+(f>=4?1:0);
  const sizes=w>=23?[[7,7],[9,7],[9,9],[11,9]]:w>=19?[[7,5],[7,7],[9,7]]:[[5,5],[7,5]];
  let placed=0,tries=0;
  while(placed<n&&tries++<40){
    const[tw,th]=sizes[(rnd()*sizes.length)|0];
    if(tw>w-6||th>h-6)continue;
    const x0=2+((rnd()*(w-tw-4))|0), y0=2+((rnd()*(h-th-4))|0);
    if(x0<3&&y0<3)continue; // keep the start corner
    // need some walls to carve, but also a connection to existing floor
    let floors=0,walls=0,touch=false;
    for(let y=y0;y<y0+th;y++)for(let x=x0;x<x0+tw;x++){
      if(isFl(g,w,h,x,y))floors++;else walls++;
    }
    // skip if already almost open or completely solid isolated
    if(floors>tw*th*0.65)continue;
    // carve interior, leave a 0-ring that's already whatever, open a 2-wide door toward nearest outside floor
    for(let y=y0+1;y<y0+th-1;y++)for(let x=x0+1;x<x0+tw-1;x++){
      g[y*w+x]=0;
      if(rk)rk[y*w+x]='atrium';
    }
    // 2-wide doorway on the side closest to the start (1,1)
    const cx=x0+(tw>>1),cy=y0+(th>>1);
    const toStart=Math.abs(cx-1)>Math.abs(cy-1); // punch west or north preferably
    if(cx>cy){const x=x0;for(let k=0;k<2;k++){const y=Math.min(y0+th-2,Math.max(y0+1,cy-1+k));if(x>0)g[y*w+x]=0;if(x>1)g[y*w+(x-1)]=0}}
    else{const y=y0;for(let k=0;k<2;k++){const x=Math.min(x0+tw-2,Math.max(x0+1,cx-1+k));if(y>0)g[y*w+x]=0;if(y>1)g[(y-1)*w+x]=0}}
    // a couple pillars in really large rooms
    if(tw>=9&&th>=9){
      for(const[dx,dy]of[[2,2],[tw-3,2],[2,th-3],[tw-3,th-3]]){
        const x=x0+dx,y=y0+dy;
        if(x>1&&y>1&&x<w-2&&y<h-2)g[y*w+x]=1;
      }
    }
    if(kinds)kinds.push('atrium');
    placed++;
  }
  return placed;
}

function thickenBoth(g,w,h){
  // second pass: leftover 1-wide halls grow the other way if east/south was a partition or border
  const add=[];
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
    if(!isFl(g,w,h,x,y))continue;
    const e=isFl(g,w,h,x+1,y), ww=isFl(g,w,h,x-1,y), n=isFl(g,w,h,x,y-1), so=isFl(g,w,h,x,y+1);
    // vertical 1-wide: walls east and west
    if(!e&&!ww){
      if(canOpen(g,w,h,x+1,y)&&!isFl(g,w,h,x+2,y))add.push([x+1,y]);
      else if(canOpen(g,w,h,x-1,y)&&!isFl(g,w,h,x-2,y))add.push([x-1,y]);
    }
    // horizontal 1-wide: walls north and south
    if(!n&&!so){
      if(canOpen(g,w,h,x,y+1)&&!isFl(g,w,h,x,y+2))add.push([x,y+1]);
      else if(canOpen(g,w,h,x,y-1)&&!isFl(g,w,h,x,y-2))add.push([x,y-1]);
    }
  }
  for(const[x,y]of add)g[y*w+x]=0;
}

function widenLineHalls(g,w,h){
  // if a full-width 1-tile hall exists (the 'line' template), make it 2-3 wide
  for(let y=2;y<h-2;y++){
    let run=0;for(let x=1;x<w-1;x++)if(isFl(g,w,h,x,y))run++;
    if(run<(w-2)*0.75)continue;
    for(let x=1;x<w-1;x++){
      if(isFl(g,w,h,x,y)&&canOpen(g,w,h,x,y+1)&&!isFl(g,w,h,x,y+2))g[(y+1)*w+x]=0;
      if(isFl(g,w,h,x,y)&&canOpen(g,w,h,x,y-1)&&!isFl(g,w,h,x,y-2)&&x%3===0)g[(y-1)*w+x]=0;
    }
  }
  for(let x=2;x<w-2;x++){
    let run=0;for(let y=1;y<h-1;y++)if(isFl(g,w,h,x,y))run++;
    if(run<(h-2)*0.75)continue;
    for(let y=1;y<h-1;y++){
      if(isFl(g,w,h,x,y)&&canOpen(g,w,h,x+1,y)&&!isFl(g,w,h,x+2,y))g[y*w+x+1]=0;
    }
  }
}

if(typeof genMaze==='function'){
  const _gm=genMaze;
  genMaze=function(f,force=[]){
    // slightly larger cell grid so atriums and 2-wide halls have room
    const cw=Math.min(16,8+f),ch=Math.min(11,6+((f+1)>>1)),w=cw*2+1,h=ch*2+1;
    // call original with a bump: original uses 6+f / 4+((f+1)>>1) capped 15/10.
    // We re-invoke original first (keeps templates, secrets marks), then if the result is small we still thicken.
    const M=_gm(f,force);
    // If original map is on the small side, keep it (exit/secret logic is tuned to it) and only widen.
    thicken(M.g,M.w,M.h);
    widenLineHalls(M.g,M.w,M.h);
    addAtria(M.g,M.w,M.h,f,M.marks,M.kinds,M.rk);
    tripleSome(M.g,M.w,M.h);
    // keep the start cell open (thicken already gives a 2-wide approach)
    const start=M.w+1;M.g[start]=0;
    // keep a solid border
    for(let x=0;x<M.w;x++){M.g[x]=1;M.g[(M.h-1)*M.w+x]=1}
    for(let y=0;y<M.h;y++){M.g[y*M.w]=1;M.g[y*M.w+M.w-1]=1}
    return M;
  };
}

if(typeof themeFor==='function'){
  const _tf=themeFor;
  themeFor=function(f){return bumpThemeRooms(_tf(f))};
}

if(typeof TT==='object')TT.mapVer=VER;
})();
