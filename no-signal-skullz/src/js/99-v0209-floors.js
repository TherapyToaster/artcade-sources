// v0.20.9 — roomier floors with 3-wide (sometimes 4-5) halls, more atriums,
// and 2-3 linked levels per floor joined by stairs and elevators.
// The raycaster is constant-height (no true multi-story geometry at good FPS),
// so levels are linked bands: walkable stairs play a climb/descend (bob, pitch,
// step sounds) and elevators play a short cab ride. CLOSE stays 1.15.
// Camera recoil/shake stay off except a tiny cab-only rattle during the ride.
(function(){
  const VER='0.20.9';
  const CLOSE=1.15;
  const GUT=3;
  let PORTALS=[]; // {a,b,kind:'stair'|'elev', dir}
  let BANDS=[];   // {lv,x0,x1,lw,name}
  let RES=new Set();
  let ELEVS=[];   // {cabs:[{lv,cells,door,x,y}], id}
  let climb=null, ride=null;

  function dungeon(){
    const m=run&&run.mode;
    return !m||m==='standard'||m==='daily'||m==='endless';
  }
  // v0.22.2: every level is ONE flat floor (no in-level stairs / elevators / climb bands)
  function nLevels(f,B){return 1}
  function namesFor(n,f){
    if(n===2)return (f&1)?['MAIN','UPPER']:['MAIN','BASEMENT'];
    return ['MAIN','UPPER','BASEMENT'];
  }
  function bandOf(i){
    if(!BANDS.length||typeof MW!=='number')return 0;
    const x=(typeof i==='number'&&i>=0)?(i%MW):((i&&i.x)|0);
    for(const b of BANDS)if(x>=b.x0&&x<=b.x1)return b.lv;
    return 0;
  }
  function bandByLv(lv){return BANDS.find(b=>b.lv===lv)||BANDS[0]}
  function locX(i){const b=bandByLv(bandOf(i));return (i%MW)-b.x0}
  function inb(x,y,lw,lh){return x>0&&y>0&&x<lw-1&&y<lh-1}
  function gi(g,w,x0,y,x){return y*w+x0+x}

  function brush(g,w,lw,lh,x0,cx,cy,rad){
    for(let dy=-rad;dy<=rad;dy++)for(let dx=-rad;dx<=rad;dx++){
      if(Math.max(Math.abs(dx),Math.abs(dy))<=rad){
        const x=cx+dx,y=cy+dy;
        if(inb(x,y,lw,lh))g[gi(g,w,x0,y,x)]=0;
      }
    }
  }
  function carve2(g,w,lw,lh,x0,cx,cy,horiz){
    // 2-wide: center + one side
    if(inb(cx,cy,lw,lh))g[gi(g,w,x0,cy,cx)]=0;
    if(horiz){if(inb(cx,cy+1,lw,lh))g[gi(g,w,x0,cy+1,cx)]=0;}
    else{if(inb(cx+1,cy,lw,lh))g[gi(g,w,x0,cy,cx+1)]=0;}
  }
  function lineTo(g,w,lw,lh,x0,x1,y1,x2,y2,rad){
    const mid=rnd()<.5;
    const mx=mid?x2:x1,my=mid?y1:y2;
    const walk=(ax,ay,bx,by)=>{
      let x=ax,y=ay;
      const dx=Math.sign(bx-ax),dy=Math.sign(by-ay);
      while(x!==bx||y!==by){
        if(rad>=1)brush(g,w,lw,lh,x0,x,y,rad);
        else carve2(g,w,lw,lh,x0,x,y,dy===0);
        if(x!==bx)x+=dx;else y+=dy;
      }
      if(rad>=1)brush(g,w,lw,lh,x0,bx,by,rad);else carve2(g,w,lw,lh,x0,bx,by,dy===0);
    };
    walk(x1,y1,mx,my);walk(mx,my,x2,y2);
  }
  function thickenBand(g,w,lw,lh,x0,keepOne){
    const add=[];
    for(let y=1;y<lh-1;y++)for(let x=1;x<lw-1;x++){
      if(g[gi(g,w,x0,y,x)])continue;
      const e=!g[gi(g,w,x0,y,x+1)]&&x+1<lw-1, ww=!g[gi(g,w,x0,y,x-1)]&&x-1>0;
      const n=!g[gi(g,w,x0,y-1,x)]&&y-1>0, s=!g[gi(g,w,x0,y+1,x)]&&y+1<lh-1;
      if(!e&&!ww){
        if(x+1<lw-1&&g[gi(g,w,x0,y,x+1)]&&(x+2>=lw-1||g[gi(g,w,x0,y,x+2)]))add.push([x+1,y]);
        else if(x-1>0&&g[gi(g,w,x0,y,x-1)]&&(x-2<=0||g[gi(g,w,x0,y,x-2)]))add.push([x-1,y]);
      }
      if(!n&&!s){
        if(y+1<lh-1&&g[gi(g,w,x0,y+1,x)]&&(y+2>=lh-1||g[gi(g,w,x0,y+2,x)]))add.push([x,y+1]);
        else if(y-1>0&&g[gi(g,w,x0,y-1,x)]&&(y-2<=0||g[gi(g,w,x0,y-2,x)]))add.push([x,y-1]);
      }
    }
    for(const[x,y]of add)g[gi(g,w,x0,y,x)]=0;
  }
  function widenDoorsBand(g,w,lw,lh,x0){
    const add=[];
    for(let y=1;y<lh-1;y++)for(let x=1;x<lw-1;x++){
      if(g[gi(g,w,x0,y,x)])continue;
      // passage through a horizontal wall (N and S floor)
      if((y-1>0&&!g[gi(g,w,x0,y-1,x)])&&(y+1<lh-1&&!g[gi(g,w,x0,y+1,x)])){
        if(x+1<lw-1&&g[gi(g,w,x0,y,x+1)]&&!g[gi(g,w,x0,y-1,x+1)]&&!g[gi(g,w,x0,y+1,x+1)])add.push([x+1,y]);
        else if(x-1>0&&g[gi(g,w,x0,y,x-1)]&&!g[gi(g,w,x0,y-1,x-1)]&&!g[gi(g,w,x0,y+1,x-1)])add.push([x-1,y]);
      }
      if((x-1>0&&!g[gi(g,w,x0,y,x-1)])&&(x+1<lw-1&&!g[gi(g,w,x0,y,x+1)])){
        if(y+1<lh-1&&g[gi(g,w,x0,y+1,x)]&&!g[gi(g,w,x0,y+1,x-1)]&&!g[gi(g,w,x0,y+1,x+1)])add.push([x,y+1]);
        else if(y-1>0&&g[gi(g,w,x0,y-1,x)]&&!g[gi(g,w,x0,y-1,x-1)]&&!g[gi(g,w,x0,y-1,x+1)])add.push([x,y-1]);
      }
    }
    for(const[x,y]of add)g[gi(g,w,x0,y,x)]=0;
  }
  function stampRoom(g,w,lw,lh,x0,x,y,tw,th,rk,id,pillars){
    const x1=Math.min(lw-2,x+tw-1), y1=Math.min(lh-2,y+th-1);
    if(x<1||y<1)return null;
    for(let yy=y;yy<=y1;yy++)for(let xx=x;xx<=x1;xx++){
      g[gi(g,w,x0,yy,xx)]=0;
      if(rk)rk[gi(g,w,x0,yy,xx)]=id||'atrium';
    }
    if(pillars&&tw>=9&&th>=9){
      for(const[dx,dy]of[[2,2],[tw-3,2],[2,th-3],[tw-3,th-3]]){
        const xx=x+dx,yy=y+dy;
        if(inb(xx,yy,lw,lh))g[gi(g,w,x0,yy,xx)]=1;
      }
    }
    return {x,y,x1,y1,cx:(x+x1)>>1,cy:(y+y1)>>1};
  }
  function stampTemplate(g,w,lw,lh,x0,x,y,T,rk,id,marks){
    const th=T.length,tw=T[0].length;
    if(x+tw>lw-1||y+th>lh-1||x<1||y<1)return false;
    for(let yy=0;yy<th;yy++)for(let xx=0;xx<tw;xx++){
      const c=T[yy][xx], i=gi(g,w,x0,y+yy,x+xx);
      if(rk)rk[i]=id;
      g[i]=(c==='#'||c==='S')?1:0;
      if(c!=='.'&&c!=='#')marks.push([i,c,id]);
    }
    return true;
  }
  function openFoyer(g,w,lw,lh,x0,isMain){
    if(isMain){
      for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)if(inb(x,y,lw,lh)||(x>=1&&y>=1&&x<=3&&y<=3&&x<lw-1&&y<lh-1))
        g[gi(g,w,x0,y,x)]=0;
    }else{
      // a 3x3 lobby somewhere near the "start corner" of this band so stairs can land
      for(let y=1;y<=3;y++)for(let x=1;x<=3;x++)if(x<lw-1&&y<lh-1)g[gi(g,w,x0,y,x)]=0;
    }
  }

  function carveBand(g,w,lw,lh,x0,f,force,marks,kinds,rk,isMain){
    openFoyer(g,w,lw,lh,x0,isMain);
    // spine waypoints
    const pts=[[2,2]];
    const nwp=2+((rnd()*3)|0);
    for(let i=0;i<nwp;i++)pts.push([4+((rnd()*(lw-8))|0), 4+((rnd()*(lh-8))|0)]);
    pts.push([lw-4,lh-4]);
    for(let i=0;i<pts.length-1;i++){
      const rad=(i===0||i===pts.length-2||rnd()<.45)?1:(rnd()<.6?2:1); // v0.22.3: wider halls more often // 3-wide, sometimes 5
      lineTo(g,w,lw,lh,x0,pts[i][0],pts[i][1],pts[i+1][0],pts[i+1][1],rad);
    }
    // one 4-5 wide ceremonial hall
    if(lw>16&&lh>12){
      const hy=4+((rnd()*(lh-8))|0);
      const xA=3,xB=lw-4;
      for(let x=xA;x<=xB;x++)brush(g,w,lw,lh,x0,x,hy,rnd()<.5?2:1);
    }
    // rooms
    const rooms=[];
    const sizes=lw>=29?[[9,7],[9,9],[11,9],[11,11],[13,9],[13,11]]:lw>=23?[[7,5],[7,7],[9,7],[9,9]]:[[7,5],[7,7],[5,5]];
    const want=3+(f>=4?1:0)+(f>=10?1:0)+((rnd()*2)|0);
    let tries=0;
    while(rooms.length<want&&tries++<60){
      const[tw,th]=sizes[(rnd()*sizes.length)|0];
      const x=2+((rnd()*(lw-tw-4))|0), y=2+((rnd()*(lh-th-4))|0);
      if(isMain&&x<6&&y<6)continue;
      let clash=false;
      for(const r of rooms)if(!(x+tw<r.x-1||x>r.x1+1||y+th<r.y-1||y>r.y1+1)){clash=true;break}
      if(clash)continue;
      const R=stampRoom(g,w,lw,lh,x0,x,y,tw,th,rk,tw*th>=81?'atrium':(tw*th>=49?'great':'court'),tw>=9&&th>=9);
      if(R){rooms.push(R);kinds.push(R&&tw*th>=49?'atrium':'room');
        // 3-wide door toward spine / start
        lineTo(g,w,lw,lh,x0,R.cx,R.cy, pts[1]?pts[1][0]:2, pts[1]?pts[1][1]:2, 1);
      }
    }
    // forced templates (vendor / treasure)
    if(force&&force.length){
      for(const id of force){
        const T=(typeof ROOMS==='object')&&ROOMS[id];
        if(!T)continue;
        const th=T.length,tw=T[0].length;
        for(let t=0;t<20;t++){
          const x=2+2*((rnd()*(((lw-tw-3)/2)|0))|0), y=2+2*((rnd()*(((lh-th-3)/2)|0))|0);
          if(isMain&&x<5&&y<5)continue;
          if(stampTemplate(g,w,lw,lh,x0,x,y,T,rk,id,marks)){kinds.push(id);lineTo(g,w,lw,lh,x0,x+(tw>>1),y+(th>>1),2,2,1);break}
        }
      }
    }
    // a couple optional templates
    if(typeof ROOMS==='object'&&rnd()<.8){
      const ids=Object.keys(ROOMS).filter(k=>ROOMS[k]&&k!=='line');
      const id=ids[(rnd()*ids.length)|0],T=ROOMS[id];
      if(T){
        const th=T.length,tw=T[0].length;
        for(let t=0;t<10;t++){
          const x=2+((rnd()*(lw-tw-4))|0), y=2+((rnd()*(lh-th-4))|0);
          if(isMain&&x<5&&y<5)continue;
          if(stampTemplate(g,w,lw,lh,x0,x,y,T,rk,id,marks)){kinds.push(id);lineTo(g,w,lw,lh,x0,x+(tw>>1),y+(th>>1),lw>>1,lh>>1,1);break}
        }
      }
    }
    // loops between rooms
    for(let i=0;i<rooms.length;i++){
      const a=rooms[i], b=rooms[(i+1)%rooms.length];
      if(a&&b&&(i<rooms.length-1||rooms.length>=3))lineTo(g,w,lw,lh,x0,a.cx,a.cy,b.cx,b.cy,1);
    }
    // extra loop along the far rim
    if(lw>18)lineTo(g,w,lw,lh,x0,lw-4,3,lw-4,lh-4,1);
    // 2-wide side branches (loot)
    const branches=1+((rnd()*3)|0);
    for(let k=0;k<branches;k++){
      const x=3+((rnd()*(lw-6))|0), y=3+((rnd()*(lh-6))|0);
      const len=3+((rnd()*4)|0), horiz=rnd()<.5, dir=rnd()<.5?1:-1;
      for(let s=0;s<len;s++){
        const xx=horiz?x+s*dir:x, yy=horiz?y:y+s*dir;
        carve2(g,w,lw,lh,x0,xx,yy,horiz);
      }
      // small 4x4 pocket at the end, not a 1-cell closet
      const ex=horiz?x+len*dir:x, ey=horiz?y:y+len*dir;
      stampRoom(g,w,lw,lh,x0,Math.max(2,ex-1),Math.max(2,ey-1),4,4,rk,'side',false);
    }
    thickenBand(g,w,lw,lh,x0);
    widenDoorsBand(g,w,lw,lh,x0);
    thickenBand(g,w,lw,lh,x0);
    // solid band border
    for(let x=0;x<lw;x++){g[gi(g,w,x0,0,x)]=1;g[gi(g,w,x0,lh-1,x)]=1}
    for(let y=0;y<lh;y++){g[gi(g,w,x0,y,0)]=1;g[gi(g,w,x0,y,lw-1)]=1}
    openFoyer(g,w,lw,lh,x0,isMain);
  }

  function openLanding(g,w,lw,lh,x0,x,y){
    for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
      const xx=x+dx,yy=y+dy;
      if(inb(xx,yy,lw,lh))g[gi(g,w,x0,yy,xx)]=0;
    }
  }
  function floorCells(g,w,lw,lh,x0){
    const c=[];
    for(let y=2;y<lh-2;y++)for(let x=2;x<lw-2;x++)if(!g[gi(g,w,x0,y,x)])c.push([x,y]);
    return c;
  }


  function stitchOrphans(g,w,lw,lh,bands){
    // per-band flood from foyer; connect leftover open components with a 3-wide hall
    for(const b of bands){
      const x0=b.x0, seen=new Uint8Array(lw*lh);
      const ix=(x,y)=>y*lw+x;
      const startX=1,startY=1;
      if(g[gi(g,w,x0,startY,startX)])continue;
      const q=[[startX,startY]];seen[ix(startX,startY)]=1;
      const cells=[];
      while(q.length){
        const[x,y]=q.pop();cells.push([x,y]);
        for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
          const nx=x+dx,ny=y+dy;if(!inb(nx,ny,lw,lh))continue;
          if(g[gi(g,w,x0,ny,nx)]||seen[ix(nx,ny)])continue;
          seen[ix(nx,ny)]=1;q.push([nx,ny]);
        }
      }
      // find other components
      for(let y=1;y<lh-1;y++)for(let x=1;x<lw-1;x++){
        if(g[gi(g,w,x0,y,x)]||seen[ix(x,y)])continue;
        // new component — connect to nearest seen cell
        let best=null,bd=1e9;
        for(const[sx,sy]of cells){
          const d=Math.abs(sx-x)+Math.abs(sy-y);
          if(d<bd){bd=d;best=[sx,sy]}
        }
        if(best)lineTo(g,w,lw,lh,x0,x,y,best[0],best[1],1);
        // mark this component seen (cheap flood)
        const q2=[[x,y]];seen[ix(x,y)]=1;
        while(q2.length){
          const[cx,cy]=q2.pop();cells.push([cx,cy]);
          for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
            const nx=cx+dx,ny=cy+dy;if(!inb(nx,ny,lw,lh))continue;
            if(g[gi(g,w,x0,ny,nx)]||seen[ix(nx,ny)])continue;
            seen[ix(nx,ny)]=1;q2.push([nx,ny]);
          }
        }
      }
    }
  }

  function placeLinks(g,w,lw,lh,bands,nLv){
    const portals=[],elevs=[],res=new Set();
    const used=new Set();
    const take=(b,minStart)=>{
      const cells=floorCells(g,w,lw,lh,b.x0);
      shuffle(cells,rnd);
      for(const[x,y]of cells){
        if(minStart&&x<6&&y<6)continue;
        const i=gi(g,w,b.x0,y,x);
        if(used.has(i)||used.has(i+1)||used.has(i+w)||used.has(i+w+1))continue;
        if(x+1>=lw-2||y+1>=lh-2)continue;
        return [x,y,i];
      }
      return null;
    };
    // stairs between 0-1 and (if 3) 0-2 or 1-2
    const pairs=nLv===2?[[0,1]]:[[0,1],[0,2]];
    for(const[ia,ib]of pairs){
      const A=bands[ia],B=bands[ib];
      const a=take(A,A.lv===0), b=take(B,false);
      if(!a||!b)continue;
      openLanding(g,w,lw,lh,A.x0,a[0],a[1]);
      openLanding(g,w,lw,lh,B.x0,b[0],b[1]);
      // prefer similar local y by trying to shift B toward a[1]
      const iA=gi(g,w,A.x0,a[1],a[0]), iB=gi(g,w,B.x0,b[1],b[0]);
      for(const c of [iA,iA+1,iB,iB+1]){res.add(c);used.add(c)}
      portals.push({a:iA,b:iB,kind:'stair',dir:ib>ia?1:-1});
    }
    // one elevator, same local coords if possible
    const eA=take(bands[0],true);
    if(eA){
      const lx=Math.min(lw-4,Math.max(3,eA[0])), ly=Math.min(lh-4,Math.max(3,eA[1]));
      const cabs=[];
      for(const b of bands){
        openLanding(g,w,lw,lh,b.x0,lx,ly);
        // 3x3 machine room
        stampRoom(g,w,lw,lh,b.x0,Math.max(2,lx-1),Math.max(2,ly-1),3,3,null,'elev',false);
        const cells=[], door=gi(g,w,b.x0,ly+2<lh-1?ly+2:ly-1,lx);
        if(door>=0)g[door]=0;
        for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
          const i=gi(g,w,b.x0,ly+dy,lx+dx);
          cells.push(i);res.add(i);used.add(i);
        }
        if(door>=0)res.add(door);
        cabs.push({lv:b.lv,cells,door,x:b.x0+lx+.5,y:ly+.5,lx,ly});
      }
      // link every cab to every other cab
      for(let i=0;i<cabs.length;i++)for(let j=i+1;j<cabs.length;j++){
        portals.push({a:cabs[i].cells[0],b:cabs[j].cells[0],kind:'elev',dir:1});
      }
      elevs.push({id:0,cabs,lx,ly});
    }
    return {portals,elevs,res};
  }

  function genImproved(f,force,B){
    const nLv=nLevels(f,B);
    const nms=namesFor(nLv,f);
    // single flat band: a bit bigger than one old band so the floor keeps its size
    const cw=Math.min(28,15+Math.min(13,f));
    const ch=Math.min(17,10+Math.min(7,(f+2)>>1));
    const lw=cw*2+1, lh=ch*2+1;
    const w=lw*nLv+GUT*(nLv-1), h=lh;
    const g=new Uint8Array(w*h).fill(1);
    const rk=new Array(w*h).fill(null);
    const marks=[],kinds=[];
    const bands=[];
    for(let L=0;L<nLv;L++){
      const x0=L*(lw+GUT);
      bands.push({lv:L,x0,x1:x0+lw-1,lw,lh,name:nms[L]||('LEVEL '+(L+1))});
      carveBand(g,w,lw,lh,x0,f, L===0?force:[], marks,kinds,rk, L===0);
    }
    const links=nLv>1?placeLinks(g,w,lw,lh,bands,nLv):{portals:[],elevs:[],res:new Set()};
    stitchOrphans(g,w,lw,lh,bands);
    // outer border
    for(let x=0;x<w;x++){g[x]=1;g[(h-1)*w+x]=1}
    for(let y=0;y<h;y++){g[y*w]=1;g[y*w+w-1]=1}
    // gutters stay solid (already 1)
    return {g,w,h,marks,kinds,rk,portals:links.portals,elevs:links.elevs,res:links.res,bands,nLv,lw,lh};
  }

  // ---- wrap genMaze (outermost) ----
  if(typeof genMaze==='function'){
    const _gm=genMaze;
    genMaze=function(f,force=[]){
      if(!dungeon()||(typeof bossFor==='function'&&bossFor(f))){
        PORTALS=[];BANDS=[];RES=new Set();ELEVS=[];
        return _gm(f,force);
      }
      const M=genImproved(f,force,null);
      PORTALS=M.portals||[];
      BANDS=M.bands||[];
      RES=M.res||new Set();
      ELEVS=M.elevs||[];
      return M;
    };
  }

  // portal-aware BFS used by pickExit / reachability
  if(typeof bfs==='function'){
    const _bfs=bfs;
    bfs=function(g,w,h,sx,sy){
      if(!PORTALS||!PORTALS.length)return _bfs(g,w,h,sx,sy);
      const d=new Int16Array(w*h).fill(-1), q=[sy*w+sx];
      if(sx<0||sy<0||sx>=w||sy>=h)return d;
      d[q[0]]=0;
      const jump=new Map();
      for(const p of PORTALS){
        if(!jump.has(p.a))jump.set(p.a,[]);
        if(!jump.has(p.b))jump.set(p.b,[]);
        jump.get(p.a).push(p.b);jump.get(p.b).push(p.a);
        // also link neighboring landing cells
        for(const extra of [1,w,w+1]){
          const a2=p.a+extra,b2=p.b+extra;
          if(a2<w*h&&b2<w*h&&!g[a2]&&!g[b2]){
            if(!jump.has(a2))jump.set(a2,[]);
            if(!jump.has(b2))jump.set(b2,[]);
            jump.get(a2).push(b2);jump.get(b2).push(a2);
          }
        }
      }
      for(let k=0;k<q.length;k++){
        const i=q[k],x=i%w,y=(i/w)|0;
        for(const[dx,dy]of (typeof N4!=='undefined'?N4:[[1,0],[-1,0],[0,1],[0,-1]])){
          const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;
          const j=ny*w+nx;if(g[j]||d[j]>=0)continue;
          d[j]=d[i]+1;q.push(j);
        }
        const js=jump.get(i);
        if(js)for(const j of js){
          if(j<0||j>=w*h||d[j]>=0)continue;
          if(g[j])continue;
          d[j]=d[i]+3;q.push(j);
        }
      }
      return d;
    };
  }

  // Prefer exits on a different level than start (band 0)
  if(typeof pickExit==='function'){
    const _pe=pickExit;
    pickExit=function(g,w,h,start,d,Sset,arena,keep=-1){
      if(!BANDS||BANDS.length<2)return _pe(g,w,h,start,d,Sset,arena,keep);
      const sx=start%w+.5,sy=((start/w)|0)+.5,diag=Math.hypot(w,h),C=[];
      let mx=0;for(let i=0;i<w*h;i++)if(!g[i]&&d[i]>mx)mx=d[i];
      const EXIT_MIN=(typeof window!=='undefined'&&window.EXIT_MIN)||.55;
      const ok=(j,I)=>{
        if(!I||I.mn<(EXIT_MIN)*mx)return false;
        const x=j%w,y=(j/w)|0;
        const eu=Math.hypot(x+.5-sx,y+.5-sy);
        if(eu<Math.min(arena?.5*w:diag/4,diag*.3))return false;
        if(!arena&&typeof losClear==='function'&&losClear(g,w,sx,sy,x+.5,y+.5,j))return false;
        return true;
      };
      const b=arena?0:1;
      for(let y=b;y<h-b;y++)for(let x=b;x<w-b;x++){
        const j=y*w+x;if(g[j]!=1||(Sset&&Sset.has(j))||j==start||RES.has(j))continue;
        const I=typeof exitInfo==='function'?exitInfo(g,w,h,start,d,j):null;
        if(!I||!ok(j,I))continue;
        const other=bandOf(j)!==0;
        C.push({ex:j,far:I.far,mn:I.mn,mx,sc:I.mn+.35*Math.hypot(x+.5-sx,y+.5-sy)+(other?80:0)});
      }
      if(!C.length)return _pe(g,w,h,start,d,Sset,arena,keep);
      C.sort((a,b)=>b.sc-a.sc);
      return C[(rnd()*Math.min(4,C.length))|0];
    };
  }

  // ---- movement lock + transitions ----
  function sfxStep(){if(typeof tone==='function'){tone(220+Math.random()*40,.05,'square',.04,110);tone(140,.06,'triangle',.03,80)}}
  function sfxDing(){if(typeof tone==='function'){tone(880,.1,'sine',.06,660);setTimeout(()=>tone(1175,.12,'sine',.05,800),90)}}
  function sfxHum(on){if(typeof tone==='function')tone(on?120:90,.2,'sawtooth',.04,on?80:40)}
  function sfxDoor(){if(typeof noise==='function')noise(.08,.08,900);if(typeof tone==='function')tone(180,.1,'square',.04,90)}

  function startClimb(from,to,dir){
    if(climb||ride||!P)return;
    const dest=to;
    P.busy='climb';
    climb={t:0,dur:.72,from,to:dest,dir:dir||1,mid:false,
      ax:P.x,ay:P.y,aa:P.a,
      bx:(dest%MW)+.5, by:((dest/MW)|0)+.5};
    // face out of the landing
    const b=bandByLv(bandOf(dest));
    if(b){const lx=(dest%MW)-b.x0; P._faceTo=Math.atan2(0, (lx<b.lw/2?1:-1));}
    sfxStep();
    if(typeof msg==='function')msg((dir||1)>0?'STAIRS UP — '+(bandByLv(bandOf(dest)).name):'STAIRS DOWN — '+(bandByLv(bandOf(dest)).name));
  }
  function tickClimb(dt){
    if(!climb||!P)return;
    climb.t+=dt;
    const u=Math.min(1,climb.t/climb.dur);
    // bob + pitch: rise then settle after the mid-point teleport
    const bob=Math.sin(u*Math.PI*6)*2.2;
    const pitch=(!climb.mid?u:1-u)*10*(climb.dir>0?1:-1);
    P.climbY=bob+pitch;
    if((climb.t|0)!==((climb.t-dt)|0))sfxStep();
    else if(((climb.t*6)|0)!==(((climb.t-dt)*6)|0))sfxStep();
    if(!climb.mid&&u>=.5){
      climb.mid=true;
      P.x=climb.bx;P.y=climb.by;
      if(P._faceTo!=null)P.a=P._faceTo;
      P.lv=bandOf(climb.to);
      P.stairCool=.45;
    }
    if(u>=1){
      P.x=climb.bx;P.y=climb.by;P.lv=bandOf(climb.to);
      P.climbY=0;P.busy=0;P.stairCool=.45;climb=null;
    }
  }

  function cabAt(lv){
    for(const e of ELEVS){
      const c=e.cabs.find(k=>k.lv===lv);
      if(c)return {e,c};
    }
    return null;
  }
  function nearElev(){
    if(!ELEVS.length||!P)return null;
    const lv=P.lv||0;
    const hit=cabAt(lv);if(!hit)return null;
    const d=Math.hypot(hit.c.x-P.x,hit.c.y-P.y);
    if(d<1.45)return hit;
    return null;
  }
  function startRide(destLv){
    if(ride||climb||!P)return;
    const here=cabAt(P.lv||0), dest=cabAt(destLv);
    if(!here||!dest)return;
    P.busy='elev';
    ride={t:0,dur:1.15,from:here.c,to:dest.c,destLv,phase:'close'};
    sfxDoor();sfxHum(1);
    if(typeof msg==='function')msg('ELEVATOR — '+bandByLv(destLv).name);
  }
  function tickRide(dt){
    if(!ride||!P)return;
    ride.t+=dt;
    const u=Math.min(1,ride.t/ride.dur);
    // cab-only rattle (NOT global P.shake)
    P.cabShake=(u>.12&&u<.88)?(Math.random()-.5)*1.4:0;
    P.cabY=Math.sin(u*Math.PI)*6*((ride.destLv>(P.lv||0))?1:-1);
    if(ride.phase==='close'&&u>=.18){ride.phase='move';sfxHum(1)}
    if(ride.phase==='move'&&u>=.55){
      ride.phase='open';
      P.x=ride.to.x;P.y=ride.to.y;P.lv=ride.destLv;
      sfxDing();sfxDoor();
    }
    if(u>=1){
      P.x=ride.to.x;P.y=ride.to.y;P.lv=ride.destLv;
      P.cabShake=0;P.cabY=0;P.busy=0;P.stairCool=.3;ride=null;
    }
  }

  function stairUnder(x,y){
    if(!PORTALS.length||typeof MW!=='number')return null;
    const i=(y|0)*MW+(x|0);
    for(const p of PORTALS){
      if(p.kind!=='stair')continue;
      for(const extra of [0,1,MW,MW+1]){
        if(p.a+extra===i)return {from:p.a,to:p.b,dir:p.dir||1};
        if(p.b+extra===i)return {from:p.b,to:p.a,dir:-(p.dir||1)};
      }
    }
    return null;
  }

  function tickLevels(dt){
    if(typeof state!=='undefined'&&state!=='play')return;
    if(climb)tickClimb(dt);
    if(ride)tickRide(dt);
    if(P)P.stairCool=Math.max(0,(P.stairCool||0)-dt);
    if(!P||P.busy||(P.stairCool||0)>0)return;
    const st=stairUnder(P.x,P.y);
    if(st)startClimb(st.from,st.to,st.dir);
  }

  if(typeof tryMove==='function'){
    const _tm=tryMove;
    tryMove=function(o,nx,ny,r){
      if(o===P&&P&&P.busy)return;
      return _tm(o,nx,ny,r);
    };
  }

  // enemies follow via stairs (not elevators)
  function maybeEnemyStairs(e,dt){
    if(!e||e.hp<=0||e.t==='boss'||!PORTALS.length)return;
    e.lv=bandOf(((e.y|0)*MW+(e.x|0)));
    if((P.lv||0)===e.lv)return;
    if((e.stairCd||0)>0){e.stairCd-=dt;return}
    const st=stairUnder(e.x,e.y);
    if(st&&bandOf(st.to)===(P.lv||0)){
      e.x=(st.to%MW)+.5;e.y=((st.to/MW)|0)+.5;e.lv=P.lv||0;e.stairCd=.8;
      return;
    }
    // walk toward a stair on this level that leads closer to the player
    let best=null,bd=1e9;
    for(const p of PORTALS){
      if(p.kind!=='stair')continue;
      const ends=[[p.a,p.b],[p.b,p.a]];
      for(const[a,b]of ends){
        if(bandOf(a)!==e.lv)continue;
        if(bandOf(b)!==(P.lv||0))continue;
        const d=Math.hypot((a%MW)+.5-e.x,((a/MW)|0)+.5-e.y);
        if(d<bd){bd=d;best=a}
      }
    }
    if(best!=null&&bd<14){
      const tx=(best%MW)+.5,ty=((best/MW)|0)+.5;
      const d=Math.hypot(tx-e.x,ty-e.y)||1;
      const sp=(e.spd||1.6)*dt;
      if(typeof tryMove==='function')tryMove(e,e.x+(tx-e.x)/d*sp,e.y+(ty-e.y)/d*sp,.28);
    }
  }

  if(typeof AI==='object'&&AI.chase){
    const _ch=AI.chase;
    AI.chase=function(e,dt,d,dx,dy,sees,dm){
      if(e&&(e.lv||0)!==(P.lv||0)){maybeEnemyStairs(e,dt);return}
      const r=_ch.apply(this,arguments);
      maybeEnemyStairs(e,dt);
      return r;
    };
  }

  // ---- use() + touch USE ----
  function cycleDest(lv){
    if(!BANDS.length)return lv;
    const n=BANDS.length;
    return (lv+1)%n;
  }
  function tryUseElev(){
    const n=nearElev();
    if(!n)return false;
    startRide(cycleDest(P.lv||0));
    return true;
  }
  if(typeof use==='function'){
    const _use=use;
    use=function(){
      if(P&&P.busy)return;
      if(tryUseElev())return;
      return _use.apply(this,arguments);
    };
  }
  function hookTouchUse(){
    if(typeof TOUCH!=='object'||!TOUCH.canUse)return;
    const _cu=TOUCH.canUse;
    TOUCH.canUse=function(){return _cu.apply(this,arguments)||!!nearElev()};
  }
  hookTouchUse();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookTouchUse);

  // ---- buildFloor late wrap: tag levels, boss gallery, reserved overlap, HUD ----
  function expandBossGallery(){
    return; // v0.22.2: no stitched upper gallery band on boss floors (flat, single-grid arena)
    if(!boss||!dungeon()||BANDS.length)return;
    // append a small UPPER band to the east of the arena
    const lw=Math.min(15,MW-2), gut=GUT, nw=MW+gut+lw, h=MH;
    const x0=MW+gut;
    const nm=new Int8Array(nw*h);for(let i=0;i<nw*h;i++)nm[i]=1;
    for(let y=0;y<h;y++)for(let x=0;x<MW;x++)nm[y*nw+x]=map[y*MW+x];
    // remap helpers
    const remapI=i=>{if(i==null||i<0)return i;const x=i%MW,y=(i/MW)|0;return y*nw+x};
    const remapSet=s=>{const n=new Set();if(!s)return n;for(const i of s)n.add(remapI(i));return n};
    function remapAll(){
      if(typeof exitAt==='number'&&exitAt>=0)exitAt=remapI(exitAt);
      if(typeof cursedAt==='number'&&cursedAt>=0)cursedAt=remapI(cursedAt);
      if(typeof insiderAt==='number'&&insiderAt>=0)insiderAt=remapI(insiderAt);
      if(typeof secretAt==='number'&&secretAt>=0)secretAt=remapI(secretAt);
      if(typeof secretSet!=='undefined')secretSet=remapSet(secretSet);
      if(typeof WSPEC!=='undefined'&&WSPEC&&WSPEC.size){
        const n=new Map();
        for(const[c,S]of WSPEC){if(S&&S.face>=0)S.face=remapI(S.face);n.set(remapI(c),S)}
        WSPEC.clear();for(const[c,S]of n)WSPEC.set(c,S);
      }
      const shiftX=0; // same x for old cells; MW changed so indices already remapped
      // props/ents/pickups/lights use x,y — x stays, nothing to do (we prepended width to the EAST)
    }
    const oldMW=MW;
    map=nm;MW=nw;seen=new Uint8Array(nw*h);
    remapAll();
    // expand wallHP
    if(typeof TT!=='undefined'&&TT.wallHP){
      try{
        const oh=TT.wallHP, ok=TT.wallKind;
        // can't easily replace closed-over arrays; leave old (undersized) — 0100 iterates MW*MH later.
      }catch(e){}
    }
    BANDS=[{lv:0,x0:0,x1:oldMW-1,lw:oldMW,lh:h,name:'MAIN'},{lv:1,x0:x0,x1:x0+lw-1,lw:lw,lh:h,name:'UPPER'}];
    // carve upper gallery
    for(let y=2;y<h-2;y++)for(let x=2;x<lw-2;x++)map[y*MW+x0+x]=0;
    for(const[dx,dy]of[[3,3],[lw-4,3],[3,h-4],[lw-4,h-4]]){
      if(dx>1&&dy>1&&dx<lw-2&&dy<h-2)map[(dy)*MW+x0+dx]=1;
    }
    // stairs + elevator
    const a=3*oldMW+Math.min(oldMW-3,4);
    // find an open cell on main, mid-east
    let iA=-1,iB=-1;
    for(let y=3;y<h-3&&iA<0;y++)for(let x=oldMW-5;x>2;x--)if(!map[y*MW+x]){iA=y*MW+x;break}
    iB=4*MW+x0+3;map[iB]=0;map[iB+1]=0;map[iB+MW]=0;
    if(iA>=0){
      PORTALS=[{a:iA,b:iB,kind:'stair',dir:1}];
      RES=new Set([iA,iB,iB+1,iB+MW]);
    }
    const lx=5,ly=Math.max(3,(h>>1)-1);
    const cabs=[];
    for(const b of BANDS){
      const cells=[];
      for(let dy=0;dy<2;dy++)for(let dx=0;dx<2;dx++){
        const i=(ly+dy)*MW+b.x0+lx+dx;map[i]=0;cells.push(i);RES.add(i);
      }
      cabs.push({lv:b.lv,cells,door:cells[0],x:b.x0+lx+.5,y:ly+.5,lx,ly});
    }
    PORTALS.push({a:cabs[0].cells[0],b:cabs[1].cells[0],kind:'elev',dir:1});
    ELEVS=[{id:0,cabs,lx,ly}];
    // a bit of loot upstairs
    if(typeof pickups!=='undefined'){
      pickups.push({t:'ammo',x:x0+lw/2,y:h/2});
      pickups.push({t:'skz',v:5,x:x0+4.5,y:4.5});
    }
  }

  function tagWorld(){
    if(!BANDS.length){if(P)P.lv=0;return}
    const tag=o=>{if(!o)return;o.lv=bandOf(((o.y|0)*(typeof MW==='number'?MW:0)+(o.x|0)))};
    if(typeof ents!=='undefined')for(const e of ents)tag(e);
    if(typeof props!=='undefined')for(const q of props)tag(q);
    if(typeof pickups!=='undefined')for(const p of pickups)tag(p);
    if(P)P.lv=bandOf(((P.y|0)*MW+(P.x|0)))||0;
  }
  function spreadWorld(){
    if(BANDS.length<2||!dungeon())return;
    const cellsBy=[];
    for(const b of BANDS){
      const c=[];
      for(let y=2;y<(b.lh||MH)-2;y++)for(let x=b.x0+2;x<=b.x1-2;x++){
        const i=y*MW+x;if(map[i]||RES.has(i))continue;
        if(typeof exitAt==='number'&&i===exitAt)continue;
        c.push({x:x+.5,y:y+.5,lv:b.lv});
      }
      shuffle(c,rnd);cellsBy[b.lv]=c;
    }
    const take=(lv)=>{const c=cellsBy[lv];return c&&c.length?c.pop():null};
    // move ~half of non-boss enemies off main
    if(typeof ents!=='undefined'){
      const others=BANDS.filter(b=>b.lv!==0);
      for(const e of ents){
        if(!e||e.t==='boss'||e.minion)continue;
        if((e.lv||0)!==0)continue;
        if(rnd()>.5||!others.length)continue;
        const b=others[(rnd()*others.length)|0];
        const c=take(b.lv);if(!c)continue;
        e.x=c.x;e.y=c.y;e.lv=b.lv;e.hx=c.x;e.hy=c.y;
      }
    }
    if(typeof pickups!=='undefined'){
      const others=BANDS.filter(b=>b.lv!==0);
      for(const p of pickups){
        if(p.t==='halo'||p.t==='wpn')continue;
        if((p.lv||0)!==0)continue;
        if(rnd()>.45||!others.length)continue;
        const b=others[(rnd()*others.length)|0];
        const c=take(b.lv);if(!c)continue;
        p.x=c.x;p.y=c.y;p.lv=b.lv;
      }
    }
  }
  function clearBlockedPortals(){
    if(!RES.size||typeof props==='undefined')return;
    for(const q of props){
      if(!q||q.gone||!q.D||!q.D.solid)continue;
      const i=(q.y|0)*MW+(q.x|0);
      if(RES.has(i)){q.x+=1.1;if(map[(q.y|0)*MW+(q.x|0)])q.gone=1}
    }
  }

  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      // always reset so a boss or special floor cannot inherit the previous floor's bands
      PORTALS=[];BANDS=[];RES=new Set();ELEVS=[];climb=null;ride=null;
      const r=_bf.apply(this,arguments);
      try{
        if(dungeon()){
          if(boss&&!BANDS.length)expandBossGallery();
          tagWorld();
          spreadWorld();
          clearBlockedPortals();
          if(P)P.lv=bandOf(((P.y|0)*MW+(P.x|0)))||0;
          if(P){P.busy=0;P.climbY=0;P.cabY=0;P.cabShake=0;P.stairCool=0}
          climb=null;ride=null;
        }
      }catch(e){console.error('v0209 floors',e)}
      return r;
    };
  }

  // ---- update / render hooks ----
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){
      try{tickLevels(dt)}catch(e){}
      const r=_up.apply(this,arguments);
      try{if(typeof ents!=='undefined')for(const e of ents)if(e&&e.hp>0)maybeEnemyStairs(e,dt)}catch(e){}
      return r;
    };
  }

  if(typeof render==='function'){
    const _ren=render;
    render=function(t,rdt){
      _ren(t,rdt);
      try{
        const sh=(P&&((P.climbY||0)+(P.cabY||0)+(P.cabShake||0)))||0;
        if(sh){
          const id=ctx.getImageData(0,0,W,H);
          ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
          ctx.putImageData(id, (P.cabShake||0), sh|0);
        }
        // elevator indicator
        if(ride&&state==='play'){
          const b=bandByLv(ride.destLv);
          const u=Math.min(1,ride.t/ride.dur);
          ctx.save();
          ctx.globalAlpha=.92;
          ctx.fillStyle='#0b0a0f';ctx.fillRect(W/2-54,18,108,28);
          ctx.strokeStyle='#e3b303';ctx.strokeRect(W/2-54,18,108,28);
          ctx.fillStyle='#7dff6a';ctx.font='bold 9px monospace';ctx.textAlign='center';
          ctx.fillText((ride.phase==='close'?'DOORS':'')||'',W/2,28);
          ctx.fillStyle='#FFD400';ctx.font='bold 10px monospace';
          ctx.fillText('▲ '+(b&&b.name||'LEVEL'),W/2,40);
          ctx.fillStyle='#00f0ff';ctx.fillRect(W/2-50,44,100*u,2);
          ctx.restore();
        }
        // current level pip on HUD-ish corner (canvas), non-invasive
        if(state==='play'&&BANDS.length>1&&P&&!showMap){
          const b=bandByLv(P.lv||0);
          ctx.fillStyle='#00f0ff';ctx.font='7px monospace';
          ctx.textAlign='right';
          ctx.fillText((b&&b.name||'MAIN')+' '+( (P.lv||0)+1)+'/'+BANDS.length, W-4, 10);
          ctx.textAlign='left';
        }
      }catch(e){}
    };
  }

  if(typeof drawMap==='function'){
    const _dm=drawMap;
    drawMap=function(){
      if(!BANDS.length)return _dm();
      const b=bandByLv(P&&P.lv||0)||BANDS[0];
      const x0=b.x0,x1=b.x1,lw=x1-x0+1,h=MH;
      const s=Math.max(3,Math.min(10,Math.floor(300/lw),Math.floor(170/h)));
      const ox=(W-lw*s)/2, oy=(H-h*s)/2-6;
      ctx.fillStyle='rgba(0,0,0,.86)';ctx.fillRect(ox-6,oy-16,lw*s+12,h*s+24);
      ctx.fillStyle='#FFD400';ctx.font='8px monospace';
      const tname=(typeof theme!=='undefined'&&theme&&theme.n)||'';
      ctx.fillText('AUTOMAP // '+tname+' // FLOOR '+(run&&run.floor)+(BANDS.length>1?' // '+(b.name||'MAIN')+' '+(b.lv+1)+'/'+BANDS.length:''), ox, oy-5);
      for(let y=0;y<h;y++)for(let x=x0;x<=x1;x++){
        const i=y*MW+x;
        if(!seen[i]&&!(P&&P.sight))continue;
        const fl=!map[i];
        ctx.fillStyle=fl?'#3a3344':'#1a1420';
        if(i===exitAt)ctx.fillStyle='#7dff6a';
        if(typeof cursedAt==='number'&&i===cursedAt)ctx.fillStyle='#ff3050';
        ctx.fillRect(ox+(x-x0)*s,oy+y*s,s,s);
      }
      // stairs / elevators
      for(const p of PORTALS){
        const mark=(i,col,ch)=>{
          const x=i%MW,y=(i/MW)|0;if(x<x0||x>x1)return;
          if(seen[i]||(P&&P.sight)){ctx.fillStyle=col;ctx.fillRect(ox+(x-x0)*s,oy+y*s,s,s);
            ctx.fillStyle='#000';ctx.font=Math.max(5,s-1)+'px monospace';ctx.textAlign='center';
            ctx.fillText(ch,ox+(x-x0)*s+s/2,oy+y*s+s-1);ctx.textAlign='left'}
        };
        if(p.kind==='stair'){mark(p.a,'#00f0ff','S');mark(p.b,'#00f0ff','S')}
        else{mark(p.a,'#e3b303','E');mark(p.b,'#e3b303','E')}
      }
      if(typeof ents!=='undefined')for(const e of ents){
        if(e.hp<=0||bandOf(((e.y|0)*MW+(e.x|0)))!==b.lv)continue;
        if(!(e.elite||e.t==='boss'&&e.awake))continue;
        if(!seen[(e.y|0)*MW+(e.x|0)])continue;
        ctx.fillStyle=e.elite?e.elite.col:'#ff0040';
        ctx.fillRect(ox+(e.x-x0)*s-2,oy+e.y*s-2,4,4);
      }
      const px=ox+(P.x-x0)*s,py=oy+P.y*s;
      ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();
      ctx.moveTo(px+Math.cos(P.a)*6,py+Math.sin(P.a)*6);
      ctx.lineTo(px+Math.cos(P.a+2.5)*4,py+Math.sin(P.a+2.5)*4);
      ctx.lineTo(px+Math.cos(P.a-2.5)*4,py+Math.sin(P.a-2.5)*4);
      ctx.closePath();ctx.stroke();
    };
  }

  // floor-cast and sprite cull: skip other-band sprites in the sprite pass by wrapping render's source? We cull by shrinking draw distance via a pre-filter on props/ents during render — wrap isn't easy.
  // Instead hook by temporarily filtering? Skip — gutter walls hide them; we still skip AI when far.

  if(typeof floorMsg==='function'){
    const _fm=floorMsg;
    floorMsg=function(){
      _fm.apply(this,arguments);
      if(BANDS.length>1&&P&&typeof $==='function'&&$('fl')){
        const b=bandByLv(P.lv||0);
        try{const el=$('fl');if(el)el.textContent=(el.textContent||'')+' · '+(b&&b.name||'MAIN')}catch(e){}
      }
    };
  }

  // measure helper (same definition as the audit)
  function measureFlow(){
    const w=MW,h=MH,g=map;
    const isFl=(x,y)=>x>=0&&y>=0&&x<w&&y<h&&!g[y*w+x];
    let open=0;const locW=new Int16Array(w*h);
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!isFl(x,y)){locW[y*w+x]=0;continue}
      open++;let x0=x,x1=x,y0=y,y1=y;
      while(isFl(x0-1,y))x0--;while(isFl(x1+1,y))x1++;
      while(isFl(x,y0-1))y0--;while(isFl(x,y1+1))y1++;
      locW[y*w+x]=Math.min(x1-x0+1,y1-y0+1);
    }
    const hist={1:0,2:0,3:0,4:0,5:0,ge6:0};let corrN=0,corrSum=0,oneWide=0;
    for(let i=0;i<w*h;i++){
      const lw=locW[i];if(!lw)continue;
      if(lw>=6)hist.ge6++;else hist[lw]=(hist[lw]||0)+1;
      if(lw<=5){corrN++;corrSum+=lw;if(lw===1)oneWide++}
    }
    const seenA=new Uint8Array(w*h),rooms=[];
    for(let i=0;i<w*h;i++){
      if(!locW[i]||locW[i]<5||seenA[i])continue;
      let n=0,q=[i];seenA[i]=1;
      while(q.length){const c=q.pop();n++;const x=c%w,y=(c/w)|0;
        for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const j=(y+dy)*w+x+dx;if(x+dx<0||y+dy<0||x+dx>=w||y+dy>=h||seenA[j]||locW[j]<5)continue;seenA[j]=1;q.push(j)}}
      rooms.push(n);
    }
    let V=open,E=0,dead=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      if(!isFl(x,y))continue;let deg=0;
      if(isFl(x+1,y)){E++;deg++}if(isFl(x-1,y))deg++;
      if(isFl(x,y+1)){E++;deg++}if(isFl(x,y-1))deg++;
      if(deg===1)dead++;
    }
    const cs=new Uint8Array(w*h);let comps=0;
    for(let i=0;i<w*h;i++){
      if(g[i]||cs[i])continue;comps++;const q=[i];cs[i]=1;
      while(q.length){const c=q.pop(),x=c%w,y=(c/w)|0;
        for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;const j=ny*w+nx;if(g[j]||cs[j])continue;cs[j]=1;q.push(j)}}
    }
    const dist=new Int16Array(w*h).fill(-1);const q=[(P.y|0)*w+(P.x|0)];if(q[0]>=0)dist[q[0]]=0;
    const jump=new Map();
    for(const p of PORTALS){if(!jump.has(p.a))jump.set(p.a,[]);if(!jump.has(p.b))jump.set(p.b,[]);jump.get(p.a).push(p.b);jump.get(p.b).push(p.a)}
    for(let k=0;k<q.length;k++){
      const c=q[k],x=c%w,y=(c/w)|0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=h)continue;
        const j=ny*w+nx;if(dist[j]>=0)continue;if(g[j]&&j!==exitAt)continue;dist[j]=dist[c]+1;q.push(j);
      }
      const js=jump.get(c);if(js)for(const j of js){if(dist[j]<0&&(!g[j]||j===exitAt)){dist[j]=dist[c]+3;q.push(j)}}
    }
    const levels=BANDS.map(b=>({lv:b.lv,name:b.name,x0:b.x0,x1:b.x1,reachable:dist[/*sample*/ ((b.lh?b.lh:h)>>1)*w+((b.x0+b.x1)>>1)]>=0||q.some(i=>{const x=i%w;return x>=b.x0&&x<=b.x1&&dist[i]>=0})}));
    return {
      w,h,open,area:w*h,openRatio:open/(w*h),hist,corrMean:corrN?corrSum/corrN:0,corrN,oneWide,
      oneWideFrac:open?oneWide/open:0,rooms:rooms.length,roomMean:rooms.length?rooms.reduce((a,c)=>a+c,0)/rooms.length:0,
      roomMax:rooms.length?Math.max.apply(null,rooms):0,large:rooms.filter(n=>n>=25).length,huge:rooms.filter(n=>n>=49).length,
      dead,deadFrac:open?dead/open:0,loops:E-V+comps,comps,V,E,path:exitAt>=0?dist[exitAt]:-1,
      floor:run&&run.floor,theme:theme&&theme.id,boss:!!boss,
      nLv:BANDS.length,levels,stairs:PORTALS.filter(p=>p.kind==='stair').length,elevs:ELEVS.length,
      breakables:(typeof TT!=='undefined'&&TT.breakables)?TT.breakables().length:0
    };
  }

  if(typeof TT==='object'){
    TT.liveVer=VER;TT.gunVer=VER;TT.wepClose=CLOSE;TT.xh=false;TT.floorsVer=VER;
    TT.levels={
      ver:VER,
      get bands(){return BANDS},
      get portals(){return PORTALS},
      get elevs(){return ELEVS},
      get res(){return RES},
      of:bandOf, measure:measureFlow,
      get climb(){return climb}, get ride(){return ride},
      nearElev, startRide, startClimb, dungeon
    };
  }
})();
