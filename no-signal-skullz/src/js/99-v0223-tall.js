// v0.22.3 — roomier world + small mobs.
//  * Walls/ceiling are WALLH=1.45 units tall (00-core / 50-render / ceiling casts); this module scales the big enemies
//    down so they no longer fill the screen at normal range (s>=.75 x.84, .55-.75 x.92; bosses unchanged).
//  * Three small, fast, low-HP mobs (procedural, game palette, no red/jam) spawn in packs on every regular floor:
//    LIL SKULL, CRUMB RAT, BUTTER MITE. Drawn grounded by the v0.22.2 sprite grounding; aim pad so pitch can hit them.
(function(){
  const VER='0.22.3';
  // ---------- big-enemy rescale (idempotent; runs again for late-registered defs) ----------
  function rescale(){
    if(typeof ENEMIES!=='object')return;
    for(const k in ENEMIES){const D=ENEMIES[k];if(!D||D._v0223||D.small)continue;D._v0223=1;D._s0=D.s;
      if(D.s>=.75)D.s=+(D.s*.84).toFixed(3);else if(D.s>=.55)D.s=+(D.s*.92).toFixed(3)}
  }
  // ---------- painters (256px, same pose set/outline/autoShade as 99-v0172 silhouettes) ----------
  const BH=256;
  function pose(p){const S={ox:0,oy:0,jaw:0,flash:0,dead:0,step:0};
    if(p==='idle1')S.oy=2;else if(p==='idle2')S.oy=1;
    else if(p==='w0'){S.ox=-5;S.oy=-6;S.step=1}else if(p==='w1'){S.step=2}else if(p==='w2'){S.ox=5;S.oy=-6;S.step=3}else if(p==='w3'){S.step=0}
    else if(p==='atk'){S.jaw=10;S.oy=-10}else if(p==='atk1'){S.jaw=16;S.oy=-16;S.ox=4}else if(p==='atk2'){S.jaw=6;S.oy=-4}
    else if(p==='hurt'){S.flash=1;S.ox=6}else if(p==='hurt1'){S.flash=1;S.ox=10;S.oy=2}
    else if(p==='dead')S.dead=1;else if(p==='dead1')S.dead=2;else if(p==='dead2')S.dead=3;
    return S}
  function flashHurt(Q){const d=Q.d;for(let i=0;i<d.length;i++){const v=d[i];if(!v)continue;const r=Math.min(255,(v&255)+90),g=Math.min(255,((v>>8)&255)+90),b=Math.min(255,((v>>16)&255)+90);d[i]=((255<<24)|(b<<16)|(g<<8)|r)>>>0}}
  function done(Q){if(typeof autoShade==='function')autoShade(Q);if(Q.outline)Q.outline(INK,true);const t=texFromPB(Q);t.ts=BH;return t}
  const FLOOR=250; // feet row: grounding uses the opaque bottom, so art can sit anywhere, but keep it at the bottom
  function pile(Q,cx,pal,k){const w=[40,34,26][k-1],h=[12,9,6][k-1];Q.box(cx-w/2,FLOOR-h,w,h,pal.a,3);Q.box(cx-w/2+6,FLOOR-h,w/3,3,pal.hi,1)}
  function lilskull(Q,S){const cx=128+S.ox,by=FLOOR+S.oy*.5,pal={a:'#cbbcd9',hi:'#f4eefc',dk:'#7d6f8f',eye:'#0b0a0f',glow:'#ff00c8'};
    if(S.dead){pile(Q,128,pal,S.dead);return}
    const sy=by-14+S.oy; // skull sits on two stubby feet
    // feet (alternate on walk)
    const lf=S.step===1?-4:0,rf=S.step===3?-4:0;Q.box(cx-26,by-14+lf,18,14+(-lf),pal.dk,4);Q.box(cx+8,by-14+rf,18,14+(-rf),pal.dk,4);
    Q.ell(cx,sy-44,44,40,pal.a);Q.ell(cx-12,sy-62,16,10,pal.hi);
    Q.box(cx-24,sy-16+S.jaw*.4,48,18,pal.a,6);for(let i=-2;i<=2;i++)Q.rect(cx+i*9-2,sy-14+S.jaw*.4,3,10,pal.dk);
    Q.ell(cx-17,sy-44,12,13,pal.eye);Q.ell(cx+17,sy-44,12,13,pal.eye);Q.ell(cx-17,sy-44,5,6,pal.glow);Q.ell(cx+17,sy-44,5,6,pal.glow);
    Q.box(cx-4,sy-28,8,8,pal.eye,2);
    if(S.flash)flashHurt(Q)}
  function crumbrat(Q,S){const cx=128+S.ox,by=FLOOR,pal={a:'#c8862a',hi:'#f0c070',dk:'#7a4410',eye:'#00f0ff'};
    if(S.dead){pile(Q,128,pal,S.dead);return}
    const yb=by-10+S.oy*.5;
    // tail (curly crust strip)
    Q.line(cx-50,yb-18,cx-78,yb-26,pal.dk,4);Q.line(cx-78,yb-26,cx-92,yb-42+S.oy,pal.dk,3);
    // legs
    const st=S.step;for(const[x,ph]of[[-34,1],[-16,3],[16,1],[34,3]]){const up=st===ph?-5:0;Q.rect(cx+x-3,yb-8+up,7,10-up,pal.dk)}
    // body = a toasted crumb loaf
    Q.ell(cx-4,yb-30,54,26,pal.a);Q.ell(cx-14,yb-44,28,8,pal.hi);
    for(const[px,py]of[[-26,-32],[-6,-22],[14,-36],[24,-24],[-36,-20]])Q.box(cx+px,yb+py,5,4,pal.dk,1);
    // head + ears + nose
    Q.ell(cx+48,yb-34+S.jaw*.3,24,19,pal.a);Q.ell(cx+38,yb-56,10,11,pal.dk);Q.ell(cx+56,yb-56,10,11,pal.dk);
    Q.ell(cx+70,yb-30+S.jaw*.3,6,5,'#3a2010');Q.ell(cx+54,yb-40,5,5,pal.eye);Q.ell(cx+55,yb-41,2,2,'#ffffff');
    if(S.flash)flashHurt(Q)}
  function buttermite(Q,S){const cx=128+S.ox,by=FLOOR,pal={a:'#FFD400',hi:'#fff7a0',dk:'#8a6a00',eye:'#00f0ff',leg:'#2a2418'};
    if(S.dead){pile(Q,128,pal,S.dead);return}
    const yb=by-12+S.oy*.5,st=S.step;
    for(let i=0;i<3;i++){const x=-30+i*30,up=(st+i)%2?-5:0;Q.line(cx+x,yb-14,cx+x-14,yb+up,pal.leg,4);Q.line(cx+x,yb-14,cx+x+14,yb-up-1,pal.leg,4)}
    // butter-pat shell with a melt sheen
    Q.box(cx-48,yb-48,96,36,pal.a,10);Q.box(cx-40,yb-46,52,8,pal.hi,4);Q.rect(cx-48,yb-22,96,6,pal.dk);
    // head + antennae
    Q.ell(cx+50,yb-30+S.jaw*.3,16,14,pal.a);Q.line(cx+52,yb-42,cx+62,yb-66+S.oy,pal.leg,3);Q.line(cx+44,yb-42,cx+44,yb-66+S.oy,pal.leg,3);
    Q.ell(cx+62,yb-68+S.oy,4,4,pal.eye);Q.ell(cx+44,yb-68+S.oy,4,4,pal.eye);Q.ell(cx+56,yb-32,5,5,pal.eye);
    if(S.flash)flashHurt(Q)}
  function bakeSet(paint){const fr=p=>{const Q=new PB(BH,BH);paint(Q,pose(p));return done(Q)};
    const k={idle:[fr('idle'),fr('idle1'),fr('idle2'),fr('idle1')],walk:[fr('w0'),fr('w1'),fr('w2'),fr('w3')],atk:[fr('atk'),fr('atk1'),fr('atk2')],hurt:[fr('hurt'),fr('hurt1')],dead:[fr('dead'),fr('dead1'),fr('dead2')]};
    k.side=k.idle[0];k.back=k.idle[1];return k}
  // s = full texture height in wall units (the opaque art is ~30-45% of it)
  const MOBS={
    lilskull:{n:'LIL SKULL',spr:'lilskull',ai:'chase',hp:9,spd:4.1,dmg:3,r:.2,s:.62,bob:0,bones:0,score:3,small:1,gib:['#cbbcd9','#ff00c8','#f4eefc'],bark:['CHATTER','CLK CLK'],pack:[4,6],paint:lilskull},
    crumbrat:{n:'CRUMB RAT',spr:'crumbrat',ai:'chase',hp:6,spd:4.7,dmg:3,r:.2,s:.56,bob:0,bones:0,score:3,small:1,gib:['#c8862a','#f0c070','#7a4410'],bark:['SKRITCH','CRUMBS'],pack:[3,5],paint:crumbrat},
    buttermite:{n:'BUTTER MITE',spr:'buttermite',ai:'chase',hp:5,spd:4.0,dmg:2,r:.18,s:.5,bob:0,bones:0,score:2,small:1,gib:['#FFD400','#fff7a0','#00f0ff'],bark:['BZZ'],pack:[5,7],paint:buttermite}};
  let baked=false;
  function install(){
    if(typeof ENEMIES!=='object')return;
    for(const k in MOBS){if(!ENEMIES[k]){const o=Object.assign({},MOBS[k]);delete o.paint;ENEMIES[k]=o}}
    if(!baked&&typeof PB==='function'&&typeof ANIM!=='undefined'&&typeof SPR!=='undefined'){baked=true;
      const C=(typeof TT==='object'&&TT.enCache)||null;
      for(const k in MOBS){const set=bakeSet(MOBS[k].paint);ANIM[k]=set;SPR[k]=set.idle[0];if(C){C.hi[k]=set;C.lo[k]=set}}}
    rescale();
  }
  // ---------- packs ----------
  function packCount(f){return f<=1?2:f<=3?3:f<=6?4:5}
  function spawnPacks(){
    if(typeof run!=='object'||!run||!P||typeof spawnEnemy!=='function')return;
    if(typeof state!=='undefined'&&state!=='play'&&state!=='tut')return;
    const boss=ents.some(e=>e.t==='boss');if(boss)return;
    if(!ents.some(e=>e.hp>0))return; // safe / shop floors stay empty
    if(!map||!MW)return;const N=MW*MH;
    // BFS from the player over open cells
    const d=new Int16Array(N).fill(-1),q=[(P.y|0)*MW+(P.x|0)];d[q[0]]=0;
    for(let k=0;k<q.length;k++){const i=q[k];for(const j of [i+1,i-1,i+MW,i-MW]){if(j<0||j>=N||d[j]>=0||map[j])continue;d[j]=d[i]+1;q.push(j)}}
    const solidAt=new Set();for(const o of props)if(!o.gone&&o.D&&o.D.solid)solidAt.add((o.y|0)*MW+(o.x|0));
    const cab=(window.TT&&TT.lift&&TT.lift.cabs)||[];const inCab=i=>cab.some(c=>c.C===i||Math.abs((c.C%MW)-(i%MW))+Math.abs(((c.C/MW)|0)-((i/MW)|0))<=1);
    const cand=q.filter(i=>d[i]>=9&&!solidAt.has(i)&&!inCab(i)&&!map[i+1]+!map[i-1]+!map[i+MW]+!map[i-MW]>=3);
    if(!cand.length)return;
    const types=Object.keys(MOBS);const n=packCount(run.floor|0);const used=[];let made=0;
    for(let p=0;p<n;p++){
      let c=-1;for(let t=0;t<30;t++){const i=cand[(rnd()*cand.length)|0];if(used.every(u=>Math.abs((u%MW)-(i%MW))+Math.abs(((u/MW)|0)-((i/MW)|0))>6)){c=i;break}}
      if(c<0)break;used.push(c);
      const ty=types[(p+(run.floor|0))%types.length],D=MOBS[ty],cnt=D.pack[0]+((rnd()*(D.pack[1]-D.pack[0]+1))|0);
      const cells=[c];for(const j of [c+1,c-1,c+MW,c-MW,c+MW+1,c-MW-1,c+MW-1,c-MW+1])if(j>=0&&j<N&&!map[j]&&d[j]>=0&&!solidAt.has(j))cells.push(j);
      for(let k=0;k<cnt;k++){const i=cells[k%cells.length];const e=spawnEnemy(ty,(i%MW)+.25+rnd()*.5,((i/MW)|0)+.25+rnd()*.5,{elite:false});if(e){e.pack=p;made++}}
    }
    if(window.TT)TT.smallMobs=made;
  }
  if(typeof buildFloor==='function'){
    const _b=buildFloor;
    buildFloor=function(){install();const r=_b.apply(this,arguments);try{spawnPacks()}catch(e){console.warn('packs',e)}return r};
  }
  // ---------- aim: small grounded mobs get a taller hit pad (they sit below the view centre) ----------
  if(typeof pitchMiss==='function'){
    const _pm=pitchMiss;
    pitchMiss=function(e,dist){if(e&&e.D&&e.D.small&&P){const d=Math.max(.2,dist||Math.hypot(e.x-P.x,e.y-P.y)),lh=H/d,hz=H/2+lookShear();
        const z=(typeof entAimZ==='function'?entAimZ(e):0),bot=hz+lh/2-z*lh,top=bot-e.s*lh,pad=Math.min(.3*lh,H*.22)+((typeof isTouch!=='undefined'&&isTouch)?14:8);
        return H/2<top-pad||H/2>bot+pad}
      return _pm.apply(this,arguments)};
    window.pitchMiss=pitchMiss;
  }
  install();
  if(window.TT){TT.mobs=MOBS;TT.v0223=VER}
})();
