// v0.20.2 — wide EXIT sign, tight doorway glow, giant CHANGE CHANNEL CRT.
// Aim / hit logic is unchanged: shots still go to screen center.
// Gun art, CLOSE, and the rest of the v0.20.0 viewmodels are untouched.
(function(){
  const VER='0.20.2';
  const CLOSE=1.15;
  const YEL='#FFD400';
  if(typeof drawSkullXH==='function') drawSkullXH=function(){};

  // ---------- per-floor combat bookkeeping ----------
  const FS={t0:0,time0:0,bones0:0,shots:0,hits:0,dealt:0,taken:0,wep:Object.create(null),pending:0,pass:0,skip:0};
  function resetFloorStats(){
    FS.t0=performance.now();
    FS.time0=(typeof run==='object'&&run&&run.time)||0;
    FS.bones0=(typeof run==='object'&&run&&(run.bonesTotal||0))||0;
    FS.shots=0;FS.hits=0;FS.dealt=0;FS.taken=0;FS.wep=Object.create(null);FS.pending=0;
  }
  function bestWepName(){
    let best=-1,amt=-1;
    for(const k in FS.wep){if(FS.wep[k]>amt){amt=FS.wep[k];best=+k}}
    if(best<0&&typeof P==='object'&&P)best=P.w;
    const w=(typeof WEAPONS!=='undefined'&&WEAPONS[best])||null;
    return w&&w.n?w.n:'—';
  }
  function gatherFloorStats(){
    const kills=(typeof stats==='object'&&stats)?(stats.kills||0):0;
    const total=(typeof stats==='object'&&stats)?(stats.total||0):0;
    const found=(typeof stats==='object'&&stats)?(stats.found||0):0;
    const secT=(typeof stats==='object'&&stats)?(stats.secretsTotal||0):0;
    const bones=Math.max(0,(((typeof run==='object'&&run&&(run.bonesTotal||0))||0)-FS.bones0)|0);
    const t=Math.max(0,((typeof run==='object'&&run&&run.time)||0)-FS.time0);
    const acc=FS.shots>0?Math.round(100*Math.min(1,FS.hits/FS.shots)):0;
    let pts=0;
    // Full clear is a solid B-range base; S is a clean, accurate, complete floor.
    if(total>0){
      const ratio=kills/total;
      pts+=ratio*55;
      if(ratio>=1)pts+=5;
    }else pts+=28;
    pts+=acc>=80?15:acc>=60?10:acc>=40?6:acc>=20?3:0;
    if(secT>0)pts+=(found/secT)*15;
    if(kills>0&&FS.taken<=0)pts+=8;
    else pts+=Math.min(8,FS.dealt/(FS.taken+50)*5);
    if(t>0&&t<90)pts+=10;else if(t<150)pts+=5;
    pts=Math.max(0,Math.min(100,Math.round(pts)));
    const grade=pts>=90?'S':pts>=75?'A':pts>=60?'B':pts>=45?'C':pts>=28?'D':'F';
    const floorN=(typeof run==='object'&&run)?run.floor:1;
    return{
      floor:floorN,time:t,kills,total,bones,dealt:FS.dealt|0,taken:FS.taken|0,
      acc,found,secT,best:bestWepName(),grade,pts,
      special:!!(typeof run==='object'&&run&&run.special),
      cursed:!!(typeof FL==='object'&&FL&&FL.curse),
      daily:!!(typeof run==='object'&&run&&run.mode==='daily')
    };
  }
  function fmtTime(s){s=s|0;return((s/60)|0)+':'+String(s%60).padStart(2,'0')}

  function sWhoosh(){
    if(typeof noise==='function'){noise(.22,.18,800);noise(.1,.12,4000)}
    if(typeof tone==='function'){tone(200,.3,'sawtooth',.08,70);tone(880,.16,'square',.04,200)}
  }
  function sTick(i){if(typeof tone==='function')tone(720+((i||0)%8)*40,.03,'square',.03)}
  function sGrade(){if(typeof tone==='function'){tone(160,.2,'square',.1,80);tone(420,.14,'square',.07)}if(typeof noise==='function')noise(.08,.1,500)}
  function sFlip(){if(typeof noise==='function'){noise(.35,.28,500);noise(.18,.16,5000)}if(typeof tone==='function'){tone(90,.4,'sawtooth',.12,40);tone(1400,.12,'square',.05,200)}}
  if(typeof SFX==='object'){SFX.whoosh=sWhoosh;SFX.statTick=sTick;SFX.grade=sGrade;SFX.channel=sFlip}

  if(typeof fire==='function'){
    const _fire=fire;
    fire=function(){
      if(state==='play'&&!BR.on){FS.shots++;FS.pending=1}
      const r=_fire.apply(this,arguments);
      if(FS.pending===2){FS.hits++;FS.pending=0}else FS.pending=0;
      return r;
    };
  }
  if(typeof damage==='function'){
    const _dmg=damage;
    damage=function(e,amt,o){
      if(state==='play'&&!BR.on&&e&&e.hp>0&&!e.prop&&!(e.t==='boss'&&e.freed)){
        const n=+amt||0;
        if(n>0){
          FS.dealt+=n;
          const wi=(typeof P==='object'&&P&&P.w)|0;
          FS.wep[wi]=(FS.wep[wi]||0)+n;
          if(FS.pending===1)FS.pending=2;
          else if(!FS.pending)FS.hits++;
        }
      }
      return _dmg.apply(this,arguments);
    };
  }
  if(typeof hurt==='function'){
    const _hurt=hurt;
    hurt=function(n,src){
      if(state==='play'&&!BR.on&&!(typeof P==='object'&&P&&P.god)){
        let a=+n||0;
        if(typeof P==='object'&&P){a*=(P.armor||1);if(typeof FL==='object'&&FL&&FL.dmgTaken)a*=FL.dmgTaken}
        if(a>0)FS.taken+=a;
      }
      return _hurt.apply(this,arguments);
    };
  }

  // ---------- doorway wall tex + EXIT sign sprite ----------
  const GLYPH={
    E:[0b11111,0b10000,0b11110,0b10000,0b11111],
    X:[0b10001,0b01010,0b00100,0b01010,0b10001],
    I:[0b11111,0b00100,0b00100,0b00100,0b11111],
    T:[0b11111,0b00100,0b00100,0b00100,0b00100],
    N:[0b10001,0b11001,0b10101,0b10011,0b10001],
    O:[0b01110,0b10001,0b10001,0b10001,0b01110],
    S:[0b01111,0b10000,0b01110,0b00001,0b11110],
    I2:[0b11111,0b00100,0b00100,0b00100,0b11111],
    G:[0b01111,0b10000,0b10111,0b10001,0b01110],
    A:[0b01110,0b10001,0b11111,0b10001,0b10001],
    L:[0b10000,0b10000,0b10000,0b10000,0b11111],
    C:[0b01111,0b10000,0b10000,0b10000,0b01111],
    H:[0b10001,0b10001,0b11111,0b10001,0b10001],
    R:[0b11110,0b10001,0b11110,0b10100,0b10010],
    F:[0b11111,0b10000,0b11110,0b10000,0b10000],
    P:[0b11110,0b10001,0b11110,0b10000,0b10000],
    D:[0b11110,0b10001,0b10001,0b10001,0b11110],
    M:[0b10001,0b11011,0b10101,0b10001,0b10001],
    U:[0b10001,0b10001,0b10001,0b10001,0b01110],
    W:[0b10001,0b10001,0b10101,0b11011,0b10001],
    Y:[0b10001,0b10001,0b01110,0b00100,0b00100],
    V:[0b10001,0b10001,0b10001,0b01010,0b00100],
    B:[0b11110,0b10001,0b11110,0b10001,0b11110],
    K:[0b10001,0b10010,0b11100,0b10010,0b10001],
    Z:[0b11111,0b00010,0b00100,0b01000,0b11111],
    '0':[0b01110,0b10011,0b10101,0b11001,0b01110],
    '1':[0b00100,0b01100,0b00100,0b00100,0b01110],
    '2':[0b11110,0b00001,0b01110,0b10000,0b11111],
    '3':[0b11110,0b00001,0b01110,0b00001,0b11110],
    '4':[0b10001,0b10001,0b11111,0b00001,0b00001],
    '5':[0b11111,0b10000,0b11110,0b00001,0b11110],
    '6':[0b01110,0b10000,0b11110,0b10001,0b01110],
    '7':[0b11111,0b00001,0b00010,0b00100,0b00100],
    '8':[0b01110,0b10001,0b01110,0b10001,0b01110],
    '9':[0b01110,0b10001,0b01111,0b00001,0b01110],
    ' ':[0,0,0,0,0],
    '/':[0b00001,0b00010,0b00100,0b01000,0b10000],
    ':':[0b00000,0b00100,0b00000,0b00100,0b00000],
    '%':[0b11001,0b11010,0b00100,0b01011,0b10011],
    '-':[0b00000,0b00000,0b11111,0b00000,0b00000]
  };
  function blitLetter(g,ch,x,y,s,col){
    const rows=GLYPH[ch]||GLYPH[ch&&ch.toUpperCase()]||GLYPH[' '];
    g.fillStyle=col;
    for(let r=0;r<5;r++)for(let c=0;c<5;c++)if(rows[r]&(1<<(4-c)))g.fillRect(x+c*s,y+r*s,s,s);
  }
  function blitText(g,str,x,y,s,col,gap){
    gap=gap==null?s:gap;str=String(str).toUpperCase();
    for(let i=0;i<str.length;i++)blitLetter(g,str[i],x+i*(5*s+gap),y,s,col);
  }
  function textWidth(str,s,gap){gap=gap==null?s:gap;return String(str).length*(5*s+gap)-gap}

  function paintDoor(g,frame,open){
    g.fillStyle='#1a1408';g.fillRect(0,0,64,64);
    g.fillStyle='#3a2a12';g.fillRect(0,0,7,64);g.fillRect(57,0,7,64);
    g.fillStyle='#6a5420';g.fillRect(6,0,2,64);g.fillRect(56,0,2,64);
    if(!open){
      g.fillStyle='#2a2010';g.fillRect(8,0,48,64);
      g.fillStyle='#1a1408';for(let y=4;y<64;y+=8)g.fillRect(10,y,44,2);
      g.fillStyle='#554010';g.fillRect(30,28,4,16);
      return;
    }
    g.fillStyle='#000';g.fillRect(8,0,48,64);
    const pulse=frame%6,flick=frame&1;
    for(let y=0;y<64;y++){
      const fy=y/64,glow=Math.max(0,.85-fy*0.9);
      const rr=(255*glow*(.4+pulse*.07))|0,gg=(212*glow*(.4+pulse*.07))|0;
      g.fillStyle='rgb('+rr+','+gg+',0)';
      g.fillRect(8,y,2,1);g.fillRect(54,y,2,1);
      g.fillStyle='rgba(255,212,0,'+(glow*.28).toFixed(3)+')';
      g.fillRect(10,y,44,1);
      if(((y+frame*3)&3)===0){
        g.fillStyle=flick?'#00f0ff66':'#ff00c866';
        g.fillRect(10+((y*7+frame*11)%36),y,8+((frame+y)&7),1);
      }
      if(((y+frame*5)&7)===0){g.fillStyle='#fff4';g.fillRect(12+((y+frame*3)%36),y,6,1)}
    }
    if(frame===2||frame===5){g.fillStyle='#00f0ff99';g.fillRect(14,20+frame,28,1);g.fillStyle='#ff00c888';g.fillRect(18,24+frame,22,1)}
  }
  const SIGN_W=128,SIGN_H=48;
  function toTexR(c,w,h){
    const d=c.getContext('2d').getImageData(0,0,w,h);
    const u=new Uint32Array(d.data.buffer.slice(0));
    for(let i=0;i<u.length;i++){
      const a=u[i]>>>24;
      u[i]=a<8?0:(u[i]|0xff000000)>>>0;
    }
    u.ts=w;u.tw=w;u.th=h;return u;
  }
  // Horizontal lit EXIT plate: chunky 5x5 glyphs, glowing #FFD400 border.
  // bright is 0..1; a gentle flicker never turns the sign fully off.
  function paintSign(g,w,h,bright){
    g.clearRect(0,0,w,h);
    const on=Math.max(0.55,Math.min(1,bright));
    g.fillStyle='#070500';g.fillRect(0,0,w,h);
    // outer glow
    const gb=(255*on)|0,gg=(212*on)|0;
    g.fillStyle='rgb('+gb+','+gg+',0)';
    g.fillRect(0,0,w,3);g.fillRect(0,h-3,w,3);g.fillRect(0,0,3,h);g.fillRect(w-3,0,3,h);
    g.fillStyle='rgb('+((gb*0.55)|0)+','+((gg*0.55)|0)+',0)';
    g.fillRect(3,3,w-6,2);g.fillRect(3,h-5,w-6,2);g.fillRect(3,3,2,h-6);g.fillRect(w-5,3,2,h-6);
    g.fillStyle='#120c00';g.fillRect(5,5,w-10,h-10);
    if(on>0.6){
      g.fillStyle='rgba(255,212,0,'+(0.10+on*0.16).toFixed(3)+')';
      g.fillRect(5,5,w-10,h-10);
    }
    const col=on>0.8?(on>0.95?'#FFE66A':YEL):('rgb('+((255*on)|0)+','+((200*on)|0)+',0)');
    const glow='#5a4200';
    const s=5,gap=4,lw=5*s+gap,total=4*lw-gap,bx=((w-total)/2)|0,by=((h-5*s)/2)|0;
    const word='EXIT';
    for(let i=0;i<4;i++){
      blitLetter(g,word[i],bx+i*lw+1,by+1,s,glow);
      blitLetter(g,word[i],bx+i*lw,by,s,col);
    }
  }
  let SIGNTEX=[],DOOROPEN=[],DOORSHUT=null;
  function bakeDoorAndSign(){
    if(typeof mk!=='function')return;
    SIGNTEX=[];
    // 6 gentle brightness frames — no hard off-frame
    const br=[1,0.94,0.88,0.96,0.8,0.92];
    for(let i=0;i<br.length;i++){
      const c=mk(SIGN_W,SIGN_H),g=c.getContext('2d',{willReadFrequently:true});
      g.imageSmoothingEnabled=false;paintSign(g,SIGN_W,SIGN_H,br[i]);
      SIGNTEX.push(toTexR(c,SIGN_W,SIGN_H));
    }
    const dim=mk(SIGN_W,SIGN_H),dg=dim.getContext('2d',{willReadFrequently:true});
    dg.imageSmoothingEnabled=false;paintSign(dg,SIGN_W,SIGN_H,0.55);
    SIGNTEX.dim=toTexR(dim,SIGN_W,SIGN_H);
  }
  function installExitAnim(){
    bakeDoorAndSign();
    if(typeof ANIMS==='undefined'||!DOOROPEN.length)return;
    let a=ANIMS.find(x=>x.k==='exit');
    if(a){a.fr0=DOOROPEN;a.fr=DOOROPEN;a.n=DOOROPEN.length;a.ms=90;a.seq=null}
    else ANIMS.push({k:'exit',i:8,fr0:DOOROPEN,fr:DOOROPEN,ms:90,n:DOOROPEN.length});
    if(typeof TEX0!=='undefined'&&TEX0[8]!=null)TEX0[8]=DOOROPEN[0];
    if(typeof TEX!=='undefined'&&TEX[8]!=null)TEX[8]=DOOROPEN[0];
    if(typeof TINTC==='object'){for(const k in TINTC)delete TINTC[k]}
    if(typeof applyTint==='function'&&typeof CUR==='object'&&CUR){
      const bossOn=typeof boss==='object'&&boss&&boss.B;
      applyTint(bossOn?null:(CUR.L&&CUR.L.tint)||null);
    }
    if(typeof WSPEC!=='undefined'&&typeof exitAt==='number'&&exitAt>=0){
      const f=exitFront();
      const face=f?f.fi:exitAt;
      WSPEC.set(exitAt,{Ts:fr,ms:90,ph:0,face,exitDoor:1});
    }
  }
  if(typeof initV05==='function'){
    const _iv=initV05;
    initV05=function(){_iv.apply(this,arguments);installExitAnim()};
  }
  function toTexN(c,s){
    const d=c.getContext('2d').getImageData(0,0,s,s);
    const u=new Uint32Array(d.data.buffer.slice(0));
    for(let i=0;i<u.length;i++){
      const a=u[i]>>>24;
      // keep even dim glow; only punch fully empty texels
      u[i]=a<8?0:(u[i]|0xff000000)>>>0;
    }
    u.ts=s;return u;
  }
  function paintDoor128(g,frame,open){
    g.fillStyle='#1a1408';g.fillRect(0,0,128,128);
    // jambs / lintel
    g.fillStyle='#3a2a12';g.fillRect(0,0,18,128);g.fillRect(110,0,18,128);
    g.fillStyle='#6a5420';g.fillRect(16,0,4,128);g.fillRect(108,0,4,128);
    g.fillStyle='#2a1c0a';g.fillRect(18,0,92,36);
    g.fillStyle='#6a5420';g.fillRect(18,32,92,5);
    if(!open){
      g.fillStyle='#2a2010';g.fillRect(20,37,88,91);
      g.fillStyle='#1a1408';for(let y=44;y<128;y+=10)g.fillRect(24,y,80,3);
      g.fillStyle='#554010';g.fillRect(60,72,8,28);
      return;
    }
    const pulse=frame%6,flick=frame&1;
    for(let y=37;y<128;y++){
      const fy=(y-37)/91,glow=Math.max(0,.9-fy*0.95);
      const base=8+glow*18;
      g.fillStyle='rgb('+(base*0.4|0)+','+(base*0.25|0)+','+(base*0.1|0)+')';
      g.fillRect(20,y,88,1);
      const rr=(255*glow*(.55+pulse*.08))|0,gg=(212*glow*(.55+pulse*.08))|0;
      g.fillStyle='rgb('+rr+','+gg+',0)';
      g.fillRect(20,y,5,1);g.fillRect(103,y,5,1);
      if(glow>0.02){
        g.fillStyle='rgb('+(rr*0.45|0)+','+(gg*0.45|0)+',0)';
        g.fillRect(25,y,78,1);
      }
      if(((y+frame*3)&3)===0){
        g.fillStyle=flick?'#00f0ff77':'#ff00c877';
        g.fillRect(26+((y*7+frame*11)%70),y,12+((frame+y)&9),1);
      }
      if(((y+frame*5)&7)===0){g.fillStyle='#fff5';g.fillRect(28+((y+frame*3)%64),y,8,1)}
    }
    if(frame===2||frame===5){g.fillStyle='#00f0ffaa';g.fillRect(32,58+frame,56,2);g.fillStyle='#ff00c899';g.fillRect(40,70+frame,40,2)}
  }
  function bakeDoor128(){
    const open=[],shutC=mk(128,128),sg=shutC.getContext('2d',{willReadFrequently:true});
    sg.imageSmoothingEnabled=false;paintDoor128(sg,0,false);
    const shut=toTexN(shutC,128);
    for(let i=0;i<6;i++){
      const c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
      g.imageSmoothingEnabled=false;paintDoor128(g,i,true);
      open.push(toTexN(c,128));
    }
    return{open,shut};
  }
  function applyDoorAnim(){
    if(typeof ANIMS==='undefined')return;
    if(!SIGNTEX.length)bakeDoorAndSign();
    const {open,shut}=bakeDoor128();
    DOOROPEN=open;DOORSHUT=shut;
    let a=ANIMS.find(x=>x.k==='exit');
    const fr=open;
    if(a){a.fr0=fr;a.fr=fr;a.n=fr.length;a.ms=90;a.seq=null}
    else ANIMS.push({k:'exit',i:8,fr0:fr,fr,ms:90,n:fr.length});
    if(typeof TEX0!=='undefined')TEX0[8]=fr[0];
    if(typeof TEX!=='undefined')TEX[8]=fr[0];
    if(typeof TT==='object'&&TT.wallVar)TT.wallVar[8]=fr.slice();
    if(typeof TINTC==='object'){for(const k in TINTC)delete TINTC[k]}
    if(typeof applyTint==='function'&&typeof CUR==='object'&&CUR){
      const bossOn=typeof boss==='object'&&boss&&boss.B;
      applyTint(bossOn?null:(CUR.L&&CUR.L.tint)||null);
    }
    if(typeof WSPEC!=='undefined'&&typeof exitAt==='number'&&exitAt>=0){
      const f=exitFront();
      const face=f?f.fi:exitAt;
      WSPEC.set(exitAt,{Ts:fr,ms:90,ph:0,face,exitDoor:1});
    }
  }
  // v0.15 installWalls (via stylizeWalls) used to overwrite the exit with a green 128px EXIT plate
  if(typeof stylizeWalls==='function'){
    const _sw=stylizeWalls;
    stylizeWalls=function(){_sw.apply(this,arguments);applyDoorAnim()};
  }
  if(typeof ANIMS!=='undefined'&&ANIMS.length){installExitAnim();applyDoorAnim()}

  function exitFront(){
    if(typeof exitAt!=='number'||exitAt<0)return null;
    const w=MW,x=exitAt%w,y=(exitAt/w)|0;
    let best=null,bd=1e9;
    for(const[dx,dy]of[[0,1],[0,-1],[1,0],[-1,0]]){
      const nx=x+dx,ny=y+dy;if(nx<0||ny<0||nx>=w||ny>=MH)continue;
      if(map[ny*w+nx])continue;
      const d=(typeof P==='object'&&P)?Math.hypot(P.x-(nx+.5),P.y-(ny+.5)):0;
      if(d<bd){bd=d;best={x:x+.5,y:y+.5,dx,dy,fx:nx+.5,fy:ny+.5,fi:ny*w+nx}}
    }
    return best;
  }
  function placeExitGlow(){
    if(typeof exitAt!=='number'||exitAt<0||typeof lights==='undefined')return;
    lights=lights.filter(L=>!L.exitGlow&&!L.exitSign);
    const f=exitFront();
    const open=(typeof exitOpen==='undefined')||!!exitOpen;
    if(f){
      // tiny pool on the floor just under the doorway — does not wash the hall
      lights.push({x:f.x+f.dx*.70,y:f.y+f.dy*.70,r:255,g:200,b:30,R:open?1.15:0.7,I:open?95:30,ph:0,exitGlow:1});
      // soft halo on the lintel / sign wall only
      lights.push({x:f.x+f.dx*.48,y:f.y+f.dy*.48,r:255,g:220,b:40,R:open?0.85:0.55,I:open?80:28,ph:1.2,exitSign:1});
    }else{
      const x=exitAt%MW+.5,y=((exitAt/MW)|0)+.5;
      lights.push({x,y,r:255,g:212,b:0,R:1.1,I:open?80:28,ph:0,exitGlow:1});
    }
  }
  function flickerExitLights(){
    if(typeof lights==='undefined'||BR.on)return;
    const t=performance.now();
    const open=(typeof exitOpen==='undefined')||!!exitOpen;
    for(const L of lights){
      if(!L.exitGlow&&!L.exitSign)continue;
      const fl=0.90+Math.sin(t/260)*.07+Math.sin(t/73)*.04+((((t/220)|0)%9===0)?-0.08:0);
      const base=L.exitSign?(open?80:28):(open?95:30);
      L.I=base*fl;
    }
  }
  function pushExitSign(){
    if(BR.on||typeof exitAt!=='number'||exitAt<0||typeof fx==='undefined')return;
    if(!SIGNTEX.length)bakeDoorAndSign();
    if(!SIGNTEX.length)return;
    const f=exitFront();if(!f)return;
    const open=(typeof exitOpen==='undefined')||!!exitOpen;
    const fr=((performance.now()/140)|0)%SIGNTEX.length;
    const T=open?SIGNTEX[fr]:SIGNTEX.dim;
    // Wide plate on the lintel, slightly over the opening, in front of the wall face.
    // sw is world width (doorway-ish); s is height. Must stay just under the ceiling.
    fx.push({x:f.x+f.dx*.54,y:f.y+f.dy*.54,s:.40,sw:.96,z:.62,T,glow:open?1:0,exitSign:1});
  }

  // ---------- NO SIGNAL broadcast room ----------
  const BR={on:false,freeze:false,flip:0,S:null,tvs:[],portal:-1,w:7,h:8,entered:0};
  if(typeof FLOOR_ART==='object'&&!FLOOR_ART.broadcast){
    FLOOR_ART.broadcast={fn:g=>{
      g.fillStyle='#120c14';g.fillRect(0,0,64,64);
      g.fillStyle='#1c141c';for(let y=0;y<64;y+=8)for(let x=0;x<64;x+=8)if(((x+y)/8)&1)g.fillRect(x,y,8,8);
      g.fillStyle='#FFD400';g.fillRect(0,0,64,1);g.fillRect(0,63,64,1);g.fillRect(0,0,1,64);g.fillRect(63,0,1,64);
      g.fillStyle='#ff00c8';g.fillRect(2,2,2,2);g.fillRect(60,2,2,2);
    }};
  }
  if(typeof CEIL_ART==='object'&&!CEIL_ART.broadcast){
    CEIL_ART.broadcast={fn:g=>{
      g.fillStyle='#0a0810';g.fillRect(0,0,64,64);
      g.fillStyle='#1a1020';g.fillRect(8,8,48,48);
      g.fillStyle='#00f0ff';g.fillRect(0,0,64,2);g.fillRect(0,62,64,2);
      g.fillStyle='#FFD400';g.fillRect(30,30,4,4);
    }};
  }
  function paintSkullWall(g){
    g.fillStyle='#1a1018';g.fillRect(0,0,64,64);
    g.fillStyle='#2a1824';
    for(let y=0;y<64;y+=16)for(let x=0;x<64;x+=16){
      const ox=x+2,oy=y+2;
      g.fillStyle='#3a2430';g.fillRect(ox+2,oy+3,10,9);
      g.fillStyle='#0a0608';g.fillRect(ox+4,oy+6,2,2);g.fillRect(ox+8,oy+6,2,2);g.fillRect(ox+5,oy+10,4,1);
    }
    g.fillStyle='#FFD400';g.fillRect(0,0,64,3);g.fillRect(0,61,64,3);
    g.fillStyle='#ff00c8';g.fillRect(0,3,64,1);g.fillRect(0,60,64,1);
    g.fillStyle='#00f0ff';g.fillRect(0,0,2,64);g.fillRect(62,0,2,64);
  }
  function paintCRT(g,opt){
    const big=!!opt.big,portal=!!opt.portal;
    g.fillStyle='#0a0a0c';g.fillRect(0,0,64,64);
    g.fillStyle='#2a2a30';g.fillRect(2,2,60,60);
    g.fillStyle='#1a1a20';g.fillRect(5,5,54,big||portal?46:42);
    g.fillStyle='#111';g.fillRect(8,8,48,big||portal?40:36);
    // knobs
    g.fillStyle='#444';g.fillRect(10,big||portal?52:50,6,6);g.fillRect(48,big||portal?52:50,6,6);
    g.fillStyle='#888';g.fillRect(20,big||portal?54:52,24,2);
    if(opt.stat){
      g.fillStyle='#FFD400';g.fillRect(8,5,48,1);
    }
    if(opt.snow){
      for(let i=0;i<(portal?220:90);i++){
        const x=8+(Math.random()*48)|0,y=8+(Math.random()*(portal?40:36))|0;
        const v=(Math.random()*200)|0;g.fillStyle='rgb('+v+','+v+','+v+')';g.fillRect(x,y,1+((Math.random()*2)|0),1);
      }
      if(Math.random()<.5){g.fillStyle=Math.random()<.5?'#00f0ff55':'#ff00c855';g.fillRect(8,8+((Math.random()*36)|0),48,2)}
    }else if(opt.grade){
      g.fillStyle='#081008';g.fillRect(8,8,48,40);
      g.fillStyle=YEL;
      blitText(g,'RANK',16,12,1,'#c8a000',1);
      const s=4,tw=textWidth(opt.grade,s,2);blitText(g,opt.grade,32-tw/2,22,s,YEL,2);
    }else if(opt.portal){
      // static already if snow; label over
    }else if(opt.value!=null||opt.lines){
      g.fillStyle='#081018';g.fillRect(8,8,48,36);
      const lab=opt.label||'';
      blitText(g,lab,10,11,1,'#00f0ff',1);
      const lines=opt.lines||wrapLabel(String(opt.value),8);
      const long=lines.length>1||lines[0].length>5;
      const s=long?1:2;
      if(lines.length>1){
        lines.slice(0,2).forEach((ln,i)=>{
          const tw=textWidth(ln,s,s),vx=Math.max(8,32-tw/2);
          blitText(g,ln,vx,20+i*8,s,YEL,s);
        });
      }else{
        const val=lines[0],tw=textWidth(val,s,s),vx=Math.max(8,32-tw/2);
        blitText(g,val,vx,22,s,YEL,s);
      }
    }else{
      g.fillStyle='#080808';g.fillRect(8,8,48,36);
    }
    if(opt.portal&&!opt.snow){
      g.fillStyle='#081018';g.fillRect(8,8,48,40);
    }
    if(opt.portal){
      const pulse=opt.pulse,col=pulse?YEL:'#8a7000';
      const a=opt.alt?'CHANGE':'NEXT';
      const b=opt.alt?'CHANNEL':'FLOOR';
      blitText(g,a,13,16,1,col,1);
      blitText(g,b,10,28,1,col,1);
    }
    if(opt.flash){g.fillStyle='#fff';g.globalAlpha=.65;g.fillRect(8,8,48,portal?40:36);g.globalAlpha=1}
  }
  function wrapLabel(s,max){
    s=String(s||'');max=max||8;
    if(s.length<=max)return[s];
    const cut=s.lastIndexOf(' ',max);
    if(cut>0)return[s.slice(0,cut),s.slice(cut+1)];
    return[s.slice(0,max),s.slice(max)];
  }
  function paintGiantCRT(g,W,H,opt){
    const pulse=!!opt.pulse,alt=!!opt.alt;
    g.fillStyle='#050508';g.fillRect(0,0,W,H);
    // chunky single bezel across all tiles
    g.fillStyle='#3a3a44';g.fillRect(4,3,W-8,H-6);
    g.fillStyle='#5a5a66';g.fillRect(4,3,W-8,5);
    g.fillStyle='#1c1c24';g.fillRect(12,10,W-24,H-28);
    g.fillStyle='#0a0a10';g.fillRect(18,16,W-36,H-44);
    // screen
    g.fillStyle='#12121a';g.fillRect(22,20,W-44,H-52);
    if(opt.snow){
      for(let i=0;i<900;i++){
        const x=22+(Math.random()*(W-44))|0,y=20+(Math.random()*(H-52))|0;
        const v=(Math.random()*220)|0;
        g.fillStyle='rgb('+v+','+v+','+(v*0.95|0)+')';
        g.fillRect(x,y,1+((Math.random()*2)|0),1);
      }
      for(let k=0;k<5;k++){
        g.fillStyle=k&1?'#00f0ff55':'#ff00c855';
        g.fillRect(22,24+((Math.random()*(H-60))|0),W-44,2);
      }
    }
    // bottom chassis + knobs + speaker slots
    g.fillStyle='#2a2a32';g.fillRect(12,H-16,W-24,13);
    g.fillStyle='#111';g.fillRect(20,H-13,W-40,7);
    g.fillStyle='#666';g.fillRect(28,H-12,8,6);g.fillRect(W-36,H-12,8,6);
    g.fillStyle='#888';for(let x=50;x<W-50;x+=6)g.fillRect(x,H-11,3,4);
    // pulsing label, two chunky lines centered on the whole set
    const col=pulse?YEL:'#8a7000';
    const a=alt?'CHANGE':'NEXT',b=alt?'CHANNEL':'FLOOR';
    const s=4,gap=3;
    const aw=textWidth(a,s,gap),bw=textWidth(b,s,gap);
    blitText(g,a,((W-aw)/2)|0,36,s,col,gap);
    blitText(g,b,((W-bw)/2)|0,36+5*s+4,s,col,gap);
    // faint glass shine
    g.fillStyle='rgba(255,255,255,.06)';g.fillRect(26,22,W-52,8);
  }
  function giantCrtSlices(opt){
    const W=384,H=128;
    const c=mk(W,H),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingEnabled=false;paintGiantCRT(g,W,H,opt||{});
    const slices=[];
    for(let i=0;i<3;i++){
      const sc=mk(128,128),sg=sc.getContext('2d',{willReadFrequently:true});
      sg.imageSmoothingEnabled=false;
      sg.drawImage(c,i*128,0,128,128,0,0,128,128);
      slices.push(toTexN(sc,128));
    }
    return slices;
  }
  function crtTex(opt){
    const c64=mk(64,64),g64=c64.getContext('2d',{willReadFrequently:true});
    g64.imageSmoothingEnabled=false;paintCRT(g64,opt);
    const c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingEnabled=false;g.drawImage(c64,0,0,128,128);
    return toTexN(c,128);
  }
  function skullTex(){
    const c64=draw(paintSkullWall),c=mk(128,128),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingEnabled=false;g.drawImage(c64,0,0,128,128);
    return toTexN(c,128);
  }
  function onAirTex(on){
    const c=mk(TS,TS),g=c.getContext('2d',{willReadFrequently:true});
    g.imageSmoothingEnabled=false;g.clearRect(0,0,TS,TS);
    g.fillStyle='#200';g.fillRect(8,20,48,24);
    g.fillStyle=on?'#ff2030':'#4a1010';g.fillRect(10,22,44,20);
    if(on){g.fillStyle='#fff';}else g.fillStyle='#822';
    blitText(g,'ON AIR',13,27,1,on?'#fff':'#622',1);
    return toTex(c);
  }

  function specialExitMode(){
    try{if(typeof isErrands==='function'&&isErrands())return true}catch(e){}
    try{if(typeof isSalvage==='function'&&isSalvage())return true}catch(e){}
    try{if(typeof isToaster==='function'&&isToaster())return true}catch(e){}
    try{if(typeof isStatic==='function'&&isStatic()&&(run.floor|0)>=3)return true}catch(e){}
    return false;
  }

  function enterBroadcast(){
    if(BR.on)return true;if(state!=='play')return false;
    const S=gatherFloorStats();
    BR.on=true;BR.freeze=true;BR.flip=0;BR.S=S;BR.entered=performance.now();BR.tvs=[];
    sWhoosh();
    if(typeof msg==='function')msg('NO SIGNAL // BROADCAST ROOM');
    // wipe the cleared floor; this is a real in-world room, no enemies
    const w=BR.w,h=BR.h;
    MW=w;MH=h;MHP=h;
    const wall=TILE.skullwall||TILE.art1||1;
    map=new Int8Array(w*h);seen=new Uint8Array(w*h);seen.fill(1);
    for(let i=0;i<w*h;i++)map[i]=wall;
    for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++)map[y*w+x]=0;
    // keep a shallow alcove at the entrance (south)
    const dx=(w>>1);
    map[(h-1)*w+dx]=wall;
    ents=[];pickups=[];projs=[];parts=[];pops=[];hazards=[];props=[];pprojs=[];
    if(typeof GAL!=='undefined')GAL=null;
    if(typeof WSPEC!=='undefined'&&WSPEC.clear)WSPEC.clear();
    if(typeof OPENING!=='undefined'&&OPENING.clear)OPENING.clear();
    if(typeof secretSet!=='undefined'&&secretSet.clear)secretSet.clear();
    secretAt=-1;cursedAt=-1;insiderAt=-1;
    lights=[];
    if(typeof CUR==='object'&&CUR){
      CUR.SM=null;CUR.rk=null;CUR.mode=0;
      try{CUR.floor=lutFor('f','broadcast').fr[0]?lutFor('f','broadcast'):CUR.floor}catch(e){}
      try{CUR.ceil=lutFor('c','broadcast')}catch(e){}
      if(CUR.floor&&CUR.floor.fr&&CUR.floor.fr[0]&&CUR.floor.fr[0].length&&CUR.floor.fr[0].length<4096){}
    }
    // apply studio floor/ceil luts (lutFor returns {fr,ms,seq}; world uses CUR.floor as that object)
    try{if(typeof lutFor==='function'){CUR.floor=lutFor('f','broadcast');CUR.ceil=lutFor('c','broadcast')}}catch(e){}
    if(typeof FL==='object'&&FL)FL.fog=0;
    const SK=skullTex();
    const addWall=(c,face,texs,ms)=>{
      if(typeof WSPEC==='undefined')return;
      WSPEC.set(c,{Ts:Array.isArray(texs)?texs:[texs],ms:ms||1e9,ph:0,face,broadcast:1});
    };
    if(typeof WSPEC!=='undefined'){
      WSPEC.clear();
      for(let x=0;x<w;x++){
        if(map[x])addWall(x,x+w,SK,1e9);
        const b=(h-1)*w+x;if(map[b])addWall(b,b-w,SK,1e9);
      }
      for(let y=0;y<h;y++){
        const L=y*w,R=y*w+(w-1);
        if(map[L])addWall(L,L+1,SK,1e9);
        if(map[R])addWall(R,R-1,SK,1e9);
      }
    }
    // stat TVs along left (x=0) and right (x=w-1) walls
    const rows=[
      {k:'FLOOR',v:String(S.floor)+(S.daily?' D':'') ,num:true,target:S.floor,disp:n=>String(n|0)},
      {k:'TIME',v:fmtTime(S.time),num:true,target:S.time,disp:n=>fmtTime(n)},
      {k:'KILLS',v:S.kills+' / '+S.total,num:true,target:S.kills,disp:n=>(n|0)+' / '+S.total},
      {k:'SKULLZ',v:String(S.bones),num:true,target:S.bones,disp:n=>String(n|0)},
      {k:'SECRETS',v:S.found+' / '+S.secT,num:true,target:S.found,disp:n=>(n|0)+' / '+S.secT},
      {k:'ACCURACY',v:S.acc+'%',num:true,target:S.acc,disp:n=>(n|0)+'%'},
      {k:'WEAPON',v:S.best,num:false,target:0,disp:()=>S.best}
    ];
    const leftY=[1,2,3,4],rightY=[1,2,3];
    const slots=[];
    leftY.forEach((y,i)=>slots.push({side:'L',x:0,y,face:y*w+1,cell:y*w+0,row:rows[i],at:0.15+i*0.45}));
    rightY.forEach((y,i)=>slots.push({side:'R',x:w-1,y,face:y*w+(w-2),cell:y*w+(w-1),row:rows[4+i],at:0.25+i*0.45}));
    BR.tvs=slots.map((sl,i)=>{
      const off=crtTex({label:sl.row.k,value:'',snow:false});
      addWall(sl.cell,sl.face,[off],1e9);
      return{...sl,on:false,flash:0,count:0,shown:0,i,off};
    });
    // biggest TV: grade, on the far wall left of the giant CRT so it stamps in-frame
    const gradeCell=0*w+1,gradeFace=1*w+1;
    const gradeOff=crtTex({big:1,grade:''});
    addWall(gradeCell,gradeFace,[gradeOff],1e9);
    BR.grade={cell:gradeCell,face:gradeFace,on:false,flash:0,at:2.6};
    // ONE giant CRT set spanning the center of the far (north) wall
    const pSlices=()=>{
      const bank=[[],[],[]];
      for(let i=0;i<4;i++){
        const sl=giantCrtSlices({snow:1,pulse:i&1,alt:i>=2});
        sl.forEach((T,k)=>bank[k].push(T));
      }
      return bank;
    };
    BR.portalBank=pSlices();
    BR.portalXs=[2,3,4];
    BR.portalXs.forEach((x,i)=>addWall(x,x+w,BR.portalBank[i],80));
    BR.portal=1*w+3; // walk-into trigger in front of the center panel
    BR.portalCells=[1*w+2,1*w+3,1*w+4];
    exitAt=BR.portal;exitOpen=true;
    // lights: neon, doorway leftover, portal, ON AIR
    lights.push({x:dx+.5,y:h-2.2,r:255,g:40,b:40,R:3.2,I:140,ph:0,onair:1});
    lights.push({x:2.2,y:4,r:255,g:212,b:0,R:4.2,I:120,ph:1,studio:1});
    lights.push({x:w-2.2,y:4,r:0,g:240,b:255,R:4.2,I:110,ph:2,studio:1});
    lights.push({x:dx+.5,y:1.25,r:255,g:230,b:80,R:2.4,I:130,ph:0,portal:1});
    lights.push({x:dx+.5,y:4.2,r:255,g:80,b:200,R:4.0,I:80,ph:3,studio:1});
    P.x=dx+.5;P.y=h-1.6;P.a=-Math.PI/2;P.cd=0;P.flash=0;P.kick=0;P.hurtT=0;P.freedT=0;
    if(typeof props!=='undefined'){
      // a non-solid ON AIR fixture near the entrance lintel
    }
    BR.onAir=1;
    return true;
  }

  function setTVTex(tv,opt){
    if(typeof WSPEC==='undefined')return;
    const T=crtTex(opt);
    WSPEC.set(tv.cell,{Ts:[T],ms:1e9,ph:0,face:tv.face,broadcast:1});
  }
  function tickTVs(dt){
    if(!BR.on||!BR.S)return;
    const depth=Math.max(0,(BR.h-1.6)-P.y,(performance.now()-BR.entered)/1000*1.7);
    // power on in order as the player walks forward
    for(const tv of BR.tvs){
      if(!tv.on&&depth>=tv.at){
        tv.on=true;tv.flash=.16;tv.count=0;tv.shown=0;
        if(typeof noise==='function')noise(.1,.12,3000);
        setTVTex(tv,{label:tv.row.k,flash:1,snow:1});
      }
      if(tv.on&&tv.flash>0){
        tv.flash-=dt;
        if(tv.flash<=0){
          if(tv.row.num){tv.shown=0;tv.counting=1}
          else{setTVTex(tv,{label:tv.row.k,value:tv.row.v});sTick(tv.i)}
        }else if((((performance.now()/40)|0)&1)===0)setTVTex(tv,{label:tv.row.k,snow:1,flash:tv.flash>.08});
      }
      if(tv.counting){
        const tgt=tv.row.target,step=Math.max(1,tgt/10);
        tv.shown=Math.min(tgt,tv.shown+step);
        if((tv.tickT=(tv.tickT||0)-dt)<=0){sTick(tv.i);tv.tickT=.07}
        setTVTex(tv,{label:tv.row.k,value:tv.row.disp(tv.shown)});
        if(tv.shown>=tgt){tv.counting=0;setTVTex(tv,{label:tv.row.k,value:tv.row.disp(tgt)})}
      }
    }
    if(BR.grade&&!BR.grade.on&&depth>=BR.grade.at){
      BR.grade.on=true;BR.grade.flash=.2;
      if(typeof noise==='function')noise(.12,.14,2500);
      if(typeof WSPEC!=='undefined')WSPEC.set(BR.grade.cell,{Ts:[crtTex({big:1,flash:1,snow:1})],ms:1e9,ph:0,face:BR.grade.face,broadcast:1});
    }
    if(BR.grade&&BR.grade.on&&BR.grade.flash>0){
      BR.grade.flash-=dt;
      if(BR.grade.flash<=0){
        if(typeof WSPEC!=='undefined')WSPEC.set(BR.grade.cell,{Ts:[crtTex({big:1,grade:BR.S.grade})],ms:1e9,ph:0,face:BR.grade.face,broadcast:1});
        sGrade();
      }
    }
    // portal static already animated via WSPEC ms; pulse intensity
    const t=performance.now();
    for(const L of lights){
      if(L.portal)L.I=180+Math.sin(t/140)*60+((((t/90)|0)%4===0)?50:0);
      if(L.onair)L.I=((((t/400)|0)%2)?160:40);
    }
    if(BR.portalBank&&typeof WSPEC!=='undefined'&&((t/80)|0)!==(BR._pf||0)){
      BR._pf=(t/80)|0;
      const pulse=((t/400)|0)%2,alt=((t/700)|0)%2;
      const bank=[[],[],[]];
      for(let i=0;i<4;i++){
        const sl=giantCrtSlices({snow:1,pulse:pulse^(i&1),alt:!!alt});
        sl.forEach((T,k)=>bank[k].push(T));
      }
      BR.portalBank=bank;
      (BR.portalXs||[2,3,4]).forEach((x,i)=>{
        const S=WSPEC.get(x);
        if(S){S.Ts=bank[i];S.ms=80}
      });
    }
  }
  function pushStudioSprites(t){
    if(!BR.on||typeof fx==='undefined')return;
    const on=(((t/400)|0)%2)===0;
    if(!BR._air||BR._airOn!==on){BR._air=onAirTex(on);BR._airOn=on}
    fx.push({x:(BR.w>>1)+.5,y:BR.h-1.15,s:.42,z:.92,T:BR._air,glow:on?1:0});
    // slight presence in front of the giant CRT so it reads from mid-room
  }

  function startChannelFlip(){
    if(!BR.on||BR.flip>0)return;
    BR.flip=.4;sFlip();
    if(typeof stats==='object'&&stats)stats.glitch=1.2;
  }
  let _nf=null;
  function finishFlip(){
    BR.on=false;BR.freeze=false;BR.flip=0;BR.tvs=[];
    FS.pass=1;
    if(_nf){state='play';_nf()}
  }

  function hookNextFloor(){
    if(typeof nextFloor!=='function')return;
    _nf=nextFloor;
    nextFloor=function(){
      if(FS.skip){FS.skip=0;return _nf.apply(this,arguments)}
      if(FS.pass){FS.pass=0;return _nf.apply(this,arguments)}
      if(specialExitMode())return _nf.apply(this,arguments);
      if(typeof run==='object'&&run&&(run.specialNext||run.nextCurse))return _nf.apply(this,arguments);
      if(BR.flip>0)return;
      if(BR.on){startChannelFlip();return}
      if(state!=='play')return _nf.apply(this,arguments);
      enterBroadcast();
    };
  }
  hookNextFloor();
  if(typeof keepGoing==='function'){
    const _kg=keepGoing;
    keepGoing=function(){FS.skip=1;return _kg.apply(this,arguments)};
  }

  if(typeof buildFloor==='function'){
    const _bf=buildFloor;
    buildFloor=function(){
      BR.on=false;BR.freeze=false;BR.flip=0;BR.tvs=[];
      _bf.apply(this,arguments);
      resetFloorStats();
      applyDoorAnim();
      placeExitGlow();
    };
  }

  if(typeof update==='function'){
    const _upd=update;
    update=function(dt){
      if(BR.flip>0){
        BR.flip-=dt;
        if(typeof stats==='object'&&stats)stats.glitch=Math.max(stats.glitch||0,1);
        if(BR.flip<=0)finishFlip();
        return;
      }
      _upd.apply(this,arguments);
      if(BR.on){
        tickTVs(dt);
        // giant CRT spans three tiles; walking into any front cell flips the channel
        if(!BR.flip&&state==='play'&&P&&P.y<1.9&&P.x>1.7&&P.x<5.3)nextFloor();
      }else flickerExitLights();
    };
  }

  if(typeof render==='function'){
    const _ren=render;
    render=function(t,rdt){
      if(BR.on)pushStudioSprites(t);
      else pushExitSign();
      _ren.apply(this,arguments);
      if(BR.flip>0&&typeof ctx==='object'&&ctx){
        const a=Math.min(1,(.4-BR.flip)/.08);
        ctx.save();
        ctx.globalAlpha=.4+a*.5;
        ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
        for(let i=0;i<16;i++){
          ctx.globalAlpha=.25+Math.random()*.5;
          const y=(Math.random()*H)|0;
          ctx.fillStyle=i%3===0?YEL:i%3===1?'#00f0ff':'#fff';
          ctx.fillRect(0,y,W,1+(Math.random()*5)|0);
        }
        ctx.globalAlpha=a;
        ctx.fillStyle=YEL;ctx.textAlign='center';
        ctx.font='bold '+Math.max(12,(H/8)|0)+'px monospace';
        ctx.fillText((BR.flip>.2)?'CHANGE CHANNEL':'NEXT FLOOR',W/2,H/2);
        ctx.restore();
      }
    };
  }

  function lookAtExit(dist){
    dist=dist||5;
    const f=exitFront();if(!f)return false;
    const w=MW,h=MH,s0=(f.fy|0)*w+(f.fx|0);
    const d=new Int16Array(w*h).fill(-1),q=[s0];d[s0]=0;
    let best=s0,bs=-1e9;
    for(let k=0;k<q.length;k++){
      const c=q[k],cd=d[c],cx=c%w+.5,cy=((c/w)|0)+.5;
      const distE=Math.hypot(cx-f.x,cy-f.y);
      const ang=Math.cos(Math.atan2(f.y-cy,f.x-cx)-Math.atan2(f.dy,f.dx));
      if(distE>=2.4&&distE<=11&&ang>0.35&&typeof los==='function'&&los(cx,cy,f.fx,f.fy)){
        const sc=distE*3+ang*4-(Math.abs(distE-dist)*0.8);
        if(sc>bs){bs=sc;best=c}
      }
      for(const o of[1,-1,w,-w]){
        const j=c+o;if(j<0||j>=w*h||d[j]>=0||map[j])continue;
        d[j]=cd+1;q.push(j);
      }
    }
    P.x=best%w+.5;P.y=((best/w)|0)+.5;P.a=Math.atan2(f.y-P.y,f.x-P.x);
    return{x:P.x,y:P.y,a:P.a,exit:{x:f.x,y:f.y},front:f,dist:Math.hypot(P.x-f.x,P.y-f.y)};
  }

  resetFloorStats();

  if(typeof TT==='object'){
    TT.gunVer=VER;TT.liveVer=VER;TT.wepClose=CLOSE;TT.xh=false;
    Object.defineProperty(TT,'timeFreeze',{configurable:true,get:()=>!!(BR.freeze&&BR.on)});
    TT.floorStats=()=>BR.S||gatherFloorStats();
    TT.enterBroadcast=enterBroadcast;
    TT.changeChannel=startChannelFlip;
    TT.lookAtExit=lookAtExit;
    TT.broadcast=()=>({on:BR.on,freeze:BR.freeze,flip:BR.flip,portal:BR.portal,tvs:BR.tvs.map(t=>({k:t.row.k,on:t.on,counting:!!t.counting})),grade:!!(BR.grade&&BR.grade.on),w:MW,h:MH,px:P&&P.x,py:P&&P.y});
    TT.exitVer=VER;
    TT.resetFloorStats=resetFloorStats;
    TT.placeExitGlow=placeExitGlow;
    TT.seedFloorStats=function(o){
      o=o||{};
      if(typeof stats==='object'&&stats){
        if(o.kills!=null)stats.kills=o.kills|0;
        if(o.total!=null)stats.total=o.total|0;
        if(o.found!=null)stats.found=o.found|0;
        if(o.secT!=null)stats.secretsTotal=o.secT|0;
      }
      if(o.shots!=null)FS.shots=o.shots|0;
      if(o.hits!=null)FS.hits=o.hits|0;
      if(o.dealt!=null)FS.dealt=o.dealt|0;
      if(o.taken!=null)FS.taken=+o.taken||0;
      if(o.bones!=null&&typeof run==='object'&&run)FS.bones0=((run.bonesTotal||0)-o.bones);
      if(o.time!=null&&typeof run==='object'&&run)FS.time0=(run.time||0)-o.time;
      if(o.wep!=null&&typeof P==='object'&&P){FS.wep=Object.create(null);FS.wep[P.w]=o.dealt||100}
      return gatherFloorStats();
    };
    TT.gradeOf=function(S){return (S||gatherFloorStats()).grade};
  }
})();
