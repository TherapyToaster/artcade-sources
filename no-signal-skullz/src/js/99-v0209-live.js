// v0.20.9 — breakable cracked walls on every floor, more destructibles,
// and ambient life so maps feel alive. No gore; jam/debris never reads as blood.
// Shares the v0.10 wall HP system. Never blocks the only critical path.
// Never on TV / billboard / ACID / exit / broadcast walls.
// Particle/object caps keep mobile FPS steady.
(function(){
  const VER='0.20.9';
  const CLOSE=1.15;
  const PART_CAP=isTouch?140:220;
  const CRITTER_CAP=isTouch?6:10;
  const DEBRIS_CAP=isTouch?10:16;
  const BREAK_CAP_PER=isTouch?8:14;
  const CRACK_HP=36, GLASS_HP=12;

  function mkSpr(fn){const c=typeof draw==='function'?draw(fn):null;return c&&typeof toTex==='function'?toTex(c):null}
  function cellX(i){return (i%MW)+.5}
  function cellY(i){return ((i/MW)|0)+.5}
  function reserved(i){
    if(i==null||i<0)return true;
    if(i===exitAt||i===cursedAt||i===insiderAt||(typeof secretAt==='number'&&i===secretAt))return true;
    if(typeof secretSet!=='undefined'&&secretSet&&secretSet.has(i))return true;
    if(typeof WSPEC!=='undefined'&&WSPEC&&WSPEC.has(i)){
      const S=WSPEC.get(i);if(S&&(S.video||S.art||S.exitDoor||S.broadcast||S.acid||S.screen||S.gal))return true;
    }
    if(TT.levels&&TT.levels.res&&TT.levels.res.has(i))return true;
    const x=i%MW,y=(i/MW)|0;
    if(x<=0||y<=0||x>=MW-1||y>=MH-1)return true;
    return false;
  }
  function walk(i){return i>=0&&i<MW*MH&&!map[i]}
  function pathOk(){
    if(typeof exitAt!=='number'||exitAt<0||typeof P==='undefined')return true;
    const start=(P.y|0)*MW+(P.x|0);
    const d=new Int16Array(MW*MH).fill(-1),q=[start];d[start]=0;
    const jump=new Map();
    const PORS=(TT.levels&&TT.levels.portals)||[];
    for(const p of PORS){
      if(!jump.has(p.a))jump.set(p.a,[]);if(!jump.has(p.b))jump.set(p.b,[]);
      jump.get(p.a).push(p.b);jump.get(p.b).push(p.a);
    }
    for(let k=0;k<q.length;k++){
      const i=q[k],x=i%MW,y=(i/MW)|0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=MW||ny>=MH)continue;
        const j=ny*MW+nx;if(d[j]>=0)continue;
        if(j===exitAt){d[j]=d[i]+1;q.push(j);continue}
        if(!walk(j))continue;
        d[j]=d[i]+1;q.push(j);
      }
      const js=jump.get(i);if(js)for(const j of js){if(d[j]<0&&(walk(j)||j===exitAt)){d[j]=d[i]+3;q.push(j)}}
    }
    if(d[exitAt]<0)return false;
    // every portal landing reachable from start (so all levels stay reachable without breaking walls)
    for(const p of PORS){if((walk(p.a)&&d[p.a]<0)||(walk(p.b)&&d[p.b]<0))return false}
    return true;
  }

  // ---- sprites (no gore palettes: butter yellow, cyan, bone, soot, glass) ----
  if(typeof SPR==='object'){
    SPR.desk=mkSpr(g=>{g.fillStyle='#3a2a18';g.fillRect(8,28,48,22);g.fillStyle='#6a4a24';g.fillRect(6,24,52,8);g.fillStyle='#1a1008';g.fillRect(12,48,8,12);g.fillRect(44,48,8,12);g.fillStyle='#c8b080';g.fillRect(10,26,20,4)});
    SPR.chair=mkSpr(g=>{g.fillStyle='#2a1a10';g.fillRect(22,34,20,18);g.fillStyle='#5a3a18';g.fillRect(20,22,24,14);g.fillStyle='#1a1008';g.fillRect(24,50,6,10);g.fillRect(36,50,6,10);g.fillStyle='#e3b303';g.fillRect(22,22,4,14)});
    SPR.monitor=mkSpr(g=>{g.fillStyle='#1a1a22';g.fillRect(16,16,32,24);g.fillStyle='#00f0ff';g.fillRect(20,20,24,16);g.fillStyle='#0b0a0f';g.fillRect(28,40,8,8);g.fillStyle='#3a3a44';g.fillRect(20,48,24,4)});
    SPR.vend2=mkSpr(g=>{g.fillStyle='#1a2030';g.fillRect(14,6,36,54);g.fillStyle='#e3b303';g.fillRect(16,8,32,6);g.fillStyle='#00f0ff';g.fillRect(18,18,12,10);g.fillStyle='#ff00c8';g.fillRect(34,18,12,10);g.fillStyle='#7dff6a';g.fillRect(18,32,12,10);g.fillStyle='#FFD400';g.fillRect(34,32,12,10);g.fillStyle='#0b0a0f';g.fillRect(22,48,20,8)});
    SPR.lamp=mkSpr(g=>{g.fillStyle='#888';g.fillRect(30,0,4,18);g.fillStyle='#FFD400';g.beginPath();g.moveTo(20,18);g.lineTo(44,18);g.lineTo(38,30);g.lineTo(26,30);g.fill();g.fillStyle='#fff7a0';g.fillRect(28,20,8,6)});
    SPR.pipe=mkSpr(g=>{g.fillStyle='#6a7a7a';g.fillRect(8,26,48,12);g.fillStyle='#9aa';g.fillRect(8,28,48,3);g.fillStyle='#4a2020';g.fillRect(20,24,8,16);g.fillStyle='#c8b080';g.fillRect(36,24,6,16)});
    SPR.glass=mkSpr(g=>{g.fillStyle='rgba(180,220,255,0.5)';g.fillRect(10,8,44,48);g.strokeStyle='#ecfdff';g.strokeRect(10,8,44,48);g.fillStyle='#fff';g.fillRect(14,12,6,18)});
    SPR.rat=mkSpr(g=>{g.fillStyle='#5a5048';g.fillRect(16,30,28,12);g.fillRect(40,26,14,10);g.fillStyle='#3a3028';g.fillRect(8,34,12,4);g.fillRect(48,22,8,4);g.fillStyle='#e3b303';g.fillRect(48,28,3,3);g.fillRect(52,28,3,3)});
    SPR.bug=mkSpr(g=>{g.fillStyle='#cbbcd9';g.fillRect(22,26,20,16);g.fillStyle='#FFD400';g.fillRect(18,22,8,8);g.fillRect(38,22,8,8);g.fillStyle='#00f0ff';g.fillRect(26,30,4,4);g.fillRect(34,30,4,4);g.fillStyle='#2a1a10';g.fillRect(16,40,8,2);g.fillRect(40,40,8,2)});
    SPR.debris=mkSpr(g=>{g.fillStyle='#6a5a40';g.fillRect(16,36,32,16);g.fillStyle='#8a7a58';g.fillRect(20,28,12,12);g.fillStyle='#c8b080';g.fillRect(36,32,10,8);g.fillStyle='#3a3020';g.fillRect(24,44,8,6)});
    SPR.fan=mkSpr(g=>{g.fillStyle='#2a2e32';g.fillRect(8,8,48,48);g.fillStyle='#7a8088';g.beginPath();g.arc(32,32,18,0,7);g.fill();g.fillStyle='#00f0ff';g.fillRect(30,14,4,36);g.fillRect(14,30,36,4)});
    SPR.sign=mkSpr(g=>{g.fillStyle='#1a1020';g.fillRect(6,16,52,28);g.fillStyle='#ff00c8';g.fillRect(8,18,48,24);g.fillStyle='#FFD400';g.font='bold 10px monospace';g.textAlign='center';g.fillText('OPEN',32,36)});
    SPR.bbutter=mkSpr(g=>{g.fillStyle='#8a5a10';g.fillRect(16,14,32,40);g.fillStyle='#FFD400';g.fillRect(18,16,28,36);g.fillStyle='#fff7a0';g.fillRect(20,20,8,8);g.fillStyle='#6a3a08';g.fillRect(14,12,36,6)});
    SPR.stair=mkSpr(g=>{
      g.fillStyle='#2a2430';g.fillRect(6,48,52,12);
      for(let i=0;i<6;i++){const y=46-i*7,w=52-i*4,x=6+i*2;g.fillStyle=i%2?'#c8b080':'#8a7a58';g.fillRect(x,y,w,8);g.fillStyle='#e3b303';g.fillRect(x,y,w,2)}
      g.fillStyle='#00f0ff';g.fillRect(10,8,3,44);g.fillRect(51,8,3,44);g.fillRect(10,8,44,3);
    });
    SPR.elevdoor=mkSpr(g=>{
      g.fillStyle='#1a1a22';g.fillRect(8,4,48,56);
      g.fillStyle='#e3b303';g.fillRect(10,6,20,52);g.fillRect(34,6,20,52);
      g.fillStyle='#00f0ff';g.fillRect(28,6,8,52);
      g.fillStyle='#FFD400';g.fillRect(22,28,4,8);g.fillRect(38,28,4,8);
    });
  }
  if(typeof PROPS==='object'){
    PROPS.desk={spr:'desk',hp:18,solid:1,s:.7,desk:1};
    PROPS.chair={spr:'chair',hp:10,solid:0,s:.5,chair:1};
    PROPS.monitor={spr:'monitor',hp:8,solid:0,s:.45,monitor:1};
    PROPS.vend2={spr:'vend2',hp:22,solid:1,s:.85,vend2:1,light:[255,200,40,2.2,80]};
    PROPS.lamp={spr:'lamp',hp:8,solid:0,s:.55,lamp:1,light:[255,220,80,3.2,110]};
    PROPS.pipe={spr:'pipe',hp:12,solid:0,s:.5,pipe:1};
    PROPS.glassp={spr:'glass',hp:6,solid:0,s:.7,glassp:1};
    PROPS.rat={spr:'rat',hp:1,solid:0,s:.28,critter:1,kind:'rat'};
    PROPS.bug={spr:'bug',hp:1,solid:0,s:.24,critter:1,kind:'bug'};
    PROPS.debris={spr:'debris',hp:0,solid:0,s:.4,debris:1};
    PROPS.fan={spr:'fan',hp:10,solid:0,s:.5,fan:1};
    PROPS.sign={spr:'sign',hp:8,solid:0,s:.5,sign:1,light:[255,0,200,2.0,70]};
    PROPS.bbutter={spr:'bbutter',hp:14,solid:1,s:.58,boom:1,butter:1};
    PROPS.stair={spr:'stair',hp:0,solid:0,s:.85,stair:1};
    PROPS.elevdoor={spr:'elevdoor',hp:0,solid:0,s:.62,elevdoor:1};
  }

  function capParts(){
    if(typeof parts==='undefined')return;
    if(parts.length>PART_CAP)parts.splice(0,parts.length-PART_CAP);
  }
  function dust(x,y,cols,n,z0){
    if(typeof parts==='undefined'||typeof hexABGR!=='function')return;
    const N=Math.min(n,isTouch?8:14);
    for(let i=0;i<N;i++)parts.push({x:x+(Math.random()-.5)*.5,y:y+(Math.random()-.5)*.5,z:(z0||.4)+Math.random()*.4,
      vx:(Math.random()-.5)*1.2,vy:(Math.random()-.5)*1.2,vz:.4+Math.random()*.8,
      c:hexABGR(cols[(Math.random()*cols.length)|0]),l:.5+Math.random()*.7,sz:1+Math.random()*1.5,fl:1,dim:1});
    capParts();
  }
  function shards(x,y){
    dust(x,y,['#ecfdff','#a0e0ff','#ffffff','#00f0ff'],isTouch?8:14,.5);
  }
  function alertNear(x,y,r){
    if(typeof ents==='undefined')return;
    for(const e of ents){
      if(!e||e.hp<=0||e.t==='boss'&&e.freed)continue;
      if(Math.hypot(e.x-x,e.y-y)<r){
        e.awake=true;
        if((e.stun||0)<=0)e.stun=.15;
        if(typeof pop==='function'&&Math.random()<.4)pop(e.x,e.y,'!','#FFD400');
        if(e.D&&e.D.bark&&typeof msg==='function'&&Math.random()<.2){/* keep quiet-ish */}
      }
    }
  }

  function addP(k,x,y,o){
    if(typeof addProp==='function')return addProp(k,x,y,o||{});
    const D=PROPS[k];if(!D)return null;
    const p=Object.assign({prop:1,k,D,x,y,hp:D.hp||0,hit:0,ph:Math.random()*6,r:.34,opened:false},o||{});
    props.push(p);return p;
  }

  function placeCrackWalls(){
    if(typeof map==='undefined')return 0;
    const hp=(typeof TT!=='undefined'&&TT.wallHP)||null;
    const kind=(typeof TT!=='undefined'&&TT.wallKind)||null;
    if(!hp||!kind)return 0;
    const cand=[];
    for(let i=0;i<MW*MH;i++){
      if(!map[i]||reserved(i)||hp[i])continue;
      // must face at least one open cell (readable as a wall you can shoot)
      const x=i%MW,y=(i/MW)|0;let faces=0,twoSide=0;
      for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){
        const j=(y+dy)*MW+(x+dx);if(j<0||j>=MW*MH)continue;
        if(!map[j])faces++;
      }
      if(!faces)continue;
      // prefer partition walls (open on two opposite sides) — those become shortcuts
      if(faces>=2)twoSide=1;
      cand.push([i,twoSide,faces]);
    }
    cand.sort((a,b)=>b[1]-a[1]||b[2]-a[2]);
    shuffle(cand,typeof rnd==='function'?rnd:Math.random);
    const want=Math.min(BREAK_CAP_PER*(TT.levels&&TT.levels.bands&&TT.levels.bands.length||1), Math.max(6,cand.length>>3));
    let n=0;
    for(const[i,two]of cand){
      if(n>=want)break;
      if(reserved(i)||hp[i])continue;
      const isGlass=two&&Math.random()<.22;
      kind[i]=isGlass?'glass':'crack';
      hp[i]=isGlass?GLASS_HP:CRACK_HP;
      // verify we didn't require this wall for path (we only open walls, so path stays;
      // still skip if it is the only face of a reserved cell — already reserved())
      n++;
    }
    return n;
  }

  function themeId(){return (typeof theme!=='undefined'&&theme&&theme.id)||''}
  function openSpots(minD, cap){
    const out=[];
    const px=P?P.x:1.5,py=P?P.y:1.5;
    for(let y=2;y<MH-2;y++)for(let x=2;x<MW-2;x++){
      const i=y*MW+x;if(map[i]||reserved(i))continue;
      if(Math.hypot(x+.5-px,y+.5-py)<(minD||3))continue;
      if(typeof exitAt==='number'&&Math.hypot(x+.5-cellX(exitAt),y+.5-cellY(exitAt))<2)continue;
      out.push({x:x+.5,y:y+.5,i,lv:(TT.levels&&TT.levels.of)?TT.levels.of(i):0});
    }
    shuffle(out,typeof rnd==='function'?rnd:Math.random);
    return out.slice(0,cap||out.length);
  }


  function placeLevelMarkers(){
    if(!TT.levels||!TT.levels.portals||typeof addP!=='function')return;
    const seen=new Set();
    for(const p of TT.levels.portals){
      if(p.kind!=='stair')continue;
      for(const i of [p.a,p.b]){
        if(seen.has(i))continue;seen.add(i);
        addP('stair', (i%MW)+.5, ((i/MW)|0)+.5, {lv:TT.levels.of?TT.levels.of(i):0});
      }
    }
    for(const e of (TT.levels.elevs||[])){
      for(const c of e.cabs){
        const dx=(c.door!=null)?((c.door%MW)+.5):c.x;
        const dy=(c.door!=null)?(((c.door/MW)|0)+.5):c.y+.35;
        addP('elevdoor', dx, dy, {lv:c.lv});
      }
    }
  }
  function placeLife(){
    if(typeof props==='undefined'||typeof map==='undefined')return;
    const tid=themeId();
    const spots=openSpots(2.4, 220);
    const take=()=>spots.length?spots.pop():null;
    const office=tid==='office'||tid==='therapy';
    const factory=tid==='factory';
    const gallery=tid==='gallery';
    const acid=tid==='acid';
    const n=(k,w)=>{let c=0;const max=w;while(c<max){const s=take();if(!s)break;addP(k,s.x,s.y);c++}return c};
    // furniture
    if(office){n('desk',isTouch?2:3);n('chair',isTouch?3:5);n(PROPS.deskmon?'deskmon':'desk',isTouch?2:3)}
    else {n('desk',1);n('chair',1)}
    n('vend2', 1+(Math.random()<.5?1:0));
    n('lamp', isTouch?2:4);
    // v0.22.2: no loose pipe segments
    if(factory){n('fan',isTouch?2:3);n('bbutter',isTouch?2:3)}
    else n('bbutter',1);
    if(typeof addProp==='function')n('barrel', factory?2:1);
    // v0.22.2: no freestanding OPEN signs or floating glass panes (they read as floating panels)
    // glass props in addition to glass walls
    // critters
    const ck=isTouch?Math.min(CRITTER_CAP,4+((run&&run.floor||1)>>2)):CRITTER_CAP;
    for(let i=0;i<ck;i++){
      const s=take();if(!s)break;
      addP(Math.random()<.55?'rat':'bug',s.x,s.y,{wander:1,vx:0,vy:0});
    }
  }

  function dropDebris(x,y){
    if(typeof props==='undefined')return;
    const n=props.filter(q=>q&&q.D&&q.D.debris&&!q.gone).length;
    if(n>=DEBRIS_CAP){
      const old=props.find(q=>q&&q.D&&q.D.debris&&!q.gone);if(old)old.gone=1;
    }
    addP('debris',x+(Math.random()-.5)*.3,y+(Math.random()-.5)*.3,{ttl:18+Math.random()*12,solid:0});
  }

  // hook breakWall / hurtWall for better FX + glass + always-visible cracks already in 0100
  if(typeof TT==='object'){
    const wrapHurt=()=>{
      if(!TT.hurtWall||TT._h0209)return;
      const _h=TT.hurtWall,_b=TT.breakWall;
      TT._h0209=1;
      TT.hurtWall=function(i,dmg){
        const k=TT.wallKind&&TT.wallKind[i];
        // explosives already pass big dmg; butter splat gets a bump at the call site
        const r=_h.apply(this,arguments);
        if(r&&k==='glass')shards(cellX(i),cellY(i));
        return r;
      };
      if(_b){
        TT.breakWall=function(i){
          const x=cellX(i),y=cellY(i),k=TT.wallKind&&TT.wallKind[i];
          const r=_b.apply(this,arguments);
          dust(x,y,k==='glass'?['#ecfdff','#ffffff','#00f0ff']:['#c8b080','#6a5a40','#e3b303','#888'],isTouch?10:18,.3);
          dropDebris(x,y);
          alertNear(x,y,5.5);
          if(typeof SFX==='object'&&SFX.crack)SFX.crack();
          else if(typeof noise==='function'){noise(.18,.2,700);if(typeof tone==='function')tone(80,.12,'square',.06,40)}
          return r;
        };
      }
    };
    // 0100 sets TT.hurtWall at the end of its IIFE; we load later so it's already there
    wrapHurt();
  }

  // wallImpact: butter blaster and rockets already; bump butter
  if(typeof wallImpact==='function'){
    const _wi=wallImpact;
    wallImpact=function(R,a){
      _wi(R,a);
      if(R&&R.i>=0&&R.d<20&&typeof TT!=='undefined'&&TT.hurtWall){
        const w=WEAPONS[P.w];
        if(w&&(w.kind==='butter'||w.id==='butter'))TT.hurtWall(R.i, 48);
      }
    };
  }
  if(typeof blast==='function'){
    const _bl=blast;
    blast=function(x,y,r,dmg,depth){
      const ret=_bl.apply(this,arguments);
      try{alertNear(x,y,(r||2)+1.5)}catch(e){}
      // extra wall punch already in 0100
      return ret;
    };
  }

  // prop breaks: vending spits loot, lamps fall, pipes steam, monitors spark, furniture tips
  if(typeof breakProp==='function'||typeof damage==='function'){
    const hookDmg=()=>{
      // wrap the prop-death branch by wrapping a known function if present
    };
    hookDmg();
  }
  const _updP = (typeof updateProps==='function')?updateProps:null;

  function onPropDead(q){
    if(!q||!q.D)return;
    const x=q.x,y=q.y,D=q.D;
    if(D.vend2){
      const t=Math.random()<.4?'ammo':(Math.random()<.5?'health':'skz');
      if(typeof pickups!=='undefined')pickups.push({t,v:t==='skz'?5:undefined,x:x+(Math.random()-.3)*.3,y:y+(Math.random()-.3)*.3,pop:.2});
      if(typeof pop==='function')pop(x,y,'SNACK?','#FFD400');
      dust(x,y,['#e3b303','#00f0ff','#fff'],10,.4);
    }else if(D.monitor){
      dust(x,y,['#00f0ff','#ffffff','#ff00c8'],10,.5);
      if(typeof SFX==='object'&&SFX.zap)SFX.zap();
    }else if(D.glassp){
      shards(x,y);
    }else if(D.pipe){
      q.steam=1.2;
      dust(x,y,['#ecfdff','#c8d0d4','#ffffff'],12,.6);
    }else if(D.lamp){
      q.fallen=1;q.s=.35;
      dust(x,y,['#FFD400','#fff7a0','#888'],8,.5);
    }else if(D.desk||D.chair){
      q.tipped=1;
      dust(x,y,['#6a4a24','#c8b080','#e3b303'],8,.3);
    }else if(D.critter){
      dust(x,y,['#c8b080','#FFD400','#fff7a0'],6,.2); // crumbs, not blood
      if(typeof pop==='function')pop(x,y,'SCATTER','#FFD400');
    }else if(D.fan||D.sign){
      dust(x,y,['#00f0ff','#ff00c8','#888'],8,.4);
    }
    alertNear(x,y,4.5);
  }

  // wrap props filter in update: detect hp going to 0
  if(typeof update==='function'){
    const _up=update;
    update=function(dt){
      const before=typeof props!=='undefined'?props.filter(q=>q&&q.D&&q.D.hp&&q.hp>0):[];
      const r=_up.apply(this,arguments);
      try{
        tickLife(dt);
        if(typeof props!=='undefined'){
          for(const q of before){if(q&&(q.broken||q.hp<=0||q.gone))onPropDead(q)}
        }
        capParts();
      }catch(e){}
      return r;
    };
  }

  function tickLife(dt){
    if(typeof state!=='undefined'&&state!=='play')return;
    if(typeof props==='undefined')return;
    const tid=themeId();
    // critters scurry
    for(const q of props){
      if(!q||q.gone||q.broken)continue;
      if(q.D&&q.D.critter){
        q.ph=(q.ph||0)+dt;
        if(!q.vx||Math.random()<dt*.8){
          const a=Math.random()*6.28;q.vx=Math.cos(a)*1.8;q.vy=Math.sin(a)*1.8;
        }
        // flee player
        const d=Math.hypot(q.x-P.x,q.y-P.y);
        if(d<3){q.vx=(q.x-P.x)/d*3.2;q.vy=(q.y-P.y)/d*3.2}
        const nx=q.x+q.vx*dt,ny=q.y+q.vy*dt;
        if(typeof solid==='function'&&!solid(nx,ny)){q.x=nx;q.y=ny}else{q.vx=-q.vx;q.vy=-q.vy}
        // stay on current level band
        if(TT.levels&&TT.levels.of&&TT.levels.of(((q.y|0)*MW+(q.x|0)))!==(q.lv||0)){q.x-=q.vx*dt*2;q.y-=q.vy*dt*2}
      }
      if(q.D&&q.D.fan){q.ph=(q.ph||0)+dt*8}
      if(q.D&&q.D.sign){q.ph=(q.ph||0)+dt;q.flick=Math.sin(q.ph*9)>0.2}
      if(q.D&&q.D.lamp&&!q.fallen){q.swing=Math.sin((q.ph=(q.ph||0)+dt)*3)*0.15}
      if(q.steam>0){
        q.steam-=dt;
        if(typeof parts!=='undefined'&&parts.length<PART_CAP&&Math.random()<dt*12){
          parts.push({x:q.x+(Math.random()-.5)*.2,y:q.y+(Math.random()-.5)*.2,z:.4,vx:(Math.random()-.5)*.2,vy:(Math.random()-.5)*.2,vz:.8,
            c:(typeof hexABGR==='function'?hexABGR('#ecfdff'):0xffffffff),l:.5,sz:1.4,fl:1,dim:1});
        }
      }
      if(q.D&&q.D.debris){
        q.ttl=(q.ttl||12)-dt;if(q.ttl<=0)q.gone=1;
      }
    }
    // biome atmosphere (capped)
    if(typeof parts==='undefined'||parts.length>PART_CAP-20)return;
    const px=P.x,py=P.y;
    if(tid==='acid'&&Math.random()<dt*14){
      // rain / drips — yellow-green, not blood
      parts.push({x:px+(Math.random()-.5)*8,y:py+(Math.random()-.5)*8,z:1.1,vx:0,vy:0,vz:-1.6,
        c:(typeof hexABGR==='function'?hexABGR(Math.random()<.5?'#7dff6a':'#e3b303'):0xff00ff00),l:.45,sz:1,fl:1,dim:1});
    }
    if(tid==='office'&&Math.random()<dt*6){
      // papers blowing
      parts.push({x:px+(Math.random()-.5)*6,y:py+(Math.random()-.5)*6,z:.3+Math.random()*.4,
        vx:(Math.random()-.5)*1.4,vy:(Math.random()-.5)*1.4,vz:.2,
        c:(typeof hexABGR==='function'?hexABGR('#f4f0e8'):0xffffffff),l:1.1,sz:1.2,fl:1,dim:1});
    }
    if(tid==='factory'&&Math.random()<dt*5){
      parts.push({x:px+(Math.random()-.5)*6,y:py+(Math.random()-.5)*6,z:.2,vx:.8,vy:0,vz:.05,
        c:(typeof hexABGR==='function'?hexABGR('#ff5a00'):0xff005aff),l:.4,sz:1,fl:1,dim:1});
    }
  }

  // visible crack hint even at full HP + glass look
  if(typeof wallCol==='function'){
    const _wc=wallCol;
    wallCol=function(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick){
      _wc(x,tile,ci,pd,side,rx,ry,sx,sy,op,t,flick);
      const hp=TT&&TT.wallHP, kind=TT&&TT.wallKind;
      if(!hp||!kind||!hp[ci]||!map||!map[ci])return;
      const k=kind[ci];
      if(k!=='crack'&&k!=='glass')return;
      const lh=H/pd,st=HZ-lh/2+(op||0)*lh,y0=Math.max(0,st|0),y1=Math.min(H,(HZ+lh/2)|0);
      const seed=(ci*17+((side?1:0)*13))|0;
      if(k==='glass'){
        for(let y=y0;y<y1;y++){
          const hsh=(seed*1103515245+y*131)&255;
          const i=y*W+x,c=buf[i];
          // bright cyan-tinted pane with a crack
          const r=Math.min(255,((c&255)+40)),g=Math.min(255,(((c>>>8)&255)+50)),b=Math.min(255,(((c>>>16)&255)+70));
          buf[i]=(0xff000000|(b<<16)|(g<<8)|r)>>>0;
          if(hsh<18)buf[i]=0xffecfdff;
        }
        return;
      }
      // crack: always a hint of damage (darker + a few bright crack lines)
      for(let y=y0;y<y1;y++){
        const hsh=(seed*1103515245+y*997)&255;
        if(hsh<14||(hsh&15)===0){
          const i=y*W+x;
          buf[i]=((buf[i]&0xfefefe)>>>1)|0xff000000;
          if(hsh<7)buf[i]=0xff80b0ff;
        }
      }
    };
  }

  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      const r=_bf.apply(this,arguments);
      try{
        const mode=run&&run.mode;
        const dungeon=!mode||mode==='standard'||mode==='daily'||mode==='endless';
        if(dungeon||mode){ // life on special maps too, lightly
          placeCrackWalls();
          placeLife();
          placeLevelMarkers();
          // final safety: reserved / portal cells must stay walkable, no solid props
          if(TT.levels&&TT.levels.res){
            for(const i of TT.levels.res){
              if(map&&map[i]&&i!==exitAt){/* stairs are floors */}
            }
          }
          if(typeof props!=='undefined'&&TT.levels&&TT.levels.res){
            for(const q of props){
              if(!q||!q.D||!q.D.solid||q.gone)continue;
              const i=(q.y|0)*MW+(q.x|0);
              if(TT.levels.res.has(i))q.gone=1;
            }
          }
        }
      }catch(e){console.error('v0209 live',e)}
      return r;
    };
  }

  if(typeof TT==='object'){
    TT.liveVer=VER;TT.gunVer=VER;TT.wepClose=CLOSE;TT.xh=false;TT.worldVer=VER;
    TT.life={ver:VER, placeCrackWalls, placeLife, capParts};
  }
})();
