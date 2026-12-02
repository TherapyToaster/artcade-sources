// =====================================================================
// v0.7.9 MUSIC: an original procedural glitch / chiptune / industrial soundtrack, generated live with WebAudio (no files).
// Every floor gets its own song, seeded from the run seed + floor: key, scale, tempo (100-170 BPM), drum groove, bass / arp /
// lead patches, chord progression, bitcrush depth and glitch-stutter rate. Songs are generated in run order and re-rolled until
// no two floors in a run share the same key+scale+groove+tempo, and back-to-back floors always differ in key, scale, groove and
// tempo (>=10 BPM). Each boss has its own themed track (switches in when the boss wakes, intensifies on rage phases).
// Secret pockets + the gallery duck to an ambient layer. Starts only after a real tap/click/key in a run, follows the
// title SOUND toggle, has its own MUSIC volume in ⚙ (mixed under SFX), pauses with the game / hidden tab, crossfades floors,
// ducks under the egg video. Lookahead scheduler: ~6 short-lived nodes per 16th note, no per-frame work on the render loop.
// =====================================================================
const MUS={on:false,gest:false,cur:null,deck:null,out:null,noise:null,crushC:{},vol:-1,log:[],ambient:false,duck:1,songs:new Map(),runSeed:null,runSigs:[]};
for(const ev of['pointerdown','keydown','touchstart'])addEventListener(ev,e=>{if(e.isTrusted!==false)MUS.gest=true},{capture:true,passive:true});
SET_DEF.music=60;
const MSCALES={minor:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],harmonic:[0,2,3,5,7,8,11],mixolydian:[0,2,4,5,7,9,10],locrian:[0,1,3,5,6,8,10],penta:[0,3,5,7,10,12,15],lydian:[0,2,4,6,7,9,11]};
const MSCALE_N=Object.keys(MSCALES);
// 16-step grooves: k=kick s=snare h=hat (x=hit, o=ghost)
const MGROOVES={
 four:{k:'x...x...x...x...',s:'....x.......x...',h:'..x...x...x...x.'},
 breaks:{k:'x.....x...x.....',s:'....x.......x..o',h:'x.x.x.x.x.x.x.x.'},
 half:{k:'x.........x.....',s:'........x.......',h:'x.x.x.x.x.x.x.xx'},
 dnb:{k:'x.........x.....',s:'....x.......x...',h:'x.xxx.xxx.xxx.xx'},
 industrial:{k:'x..x..x...x..x..',s:'....x..o....x...',h:'xxxxxxxxxxxxxxxx'},
 trap:{k:'x......x..x.....',s:'........x.......',h:'x.x.xxx.x.x.xxxx'},
 shuffle:{k:'x..x....x..x....',s:'....x.......x...',h:'x.xx.xx.x.xx.xx.'},
 glitchhop:{k:'x.x...x..x......',s:'....x..o.o..x...',h:'xx.x.xx.x.xx.x.x'},
 electro:{k:'x.....x.....x.x.',s:'....x.......x...',h:'..x...x...x...x.'},
};
const MGROOVE_N=Object.keys(MGROOVES),MWAVES=['square','sawtooth','triangle'],MARPS=['up','down','updown','random','pingpong'];
const MPROGS=[[0,5,3,4],[0,3,4,3],[0,6,5,4],[0,2,5,4],[0,0,5,6],[0,4,5,3],[0,1,0,6],[0,5,6,4]];
function mRng(seed){let a=seed>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function mHash(s){let h=2166136261;for(const c of String(s)){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0}
function mutateGroove(G,R,amt){const flip=(p,ch)=>p.split('').map((c,i)=>R()<amt&&i%4?(c=='.'?ch:'.'):c).join('');return{k:flip(G.k,'x'),s:flip(G.s,'o'),h:flip(G.h,'x')}}
function makeSong(seed,o){const R=mRng(seed),pick=a=>a[(R()*a.length)|0];o=o||{};
 const scale=o.scale||pick(['minor','minor','phrygian','dorian','harmonic','mixolydian','penta','penta','lydian']),root=o.root!=null?o.root:(R()*12)|0,bpm=o.bpm||100+((R()*71)|0),groove=o.groove||pick(MGROOVE_N);
 const len=4+((R()*3)|0)*2,motif=[];for(let i=0;i<16;i++)motif.push(R()<.55?((R()*8)|0):-1);
 const bassPat=[];for(let i=0;i<16;i++)bassPat.push(i%4==0?1:R()<.35?(R()<.3?2:1):0);
 return{seed,scale,root,bpm,groove,G:mutateGroove(MGROOVES[groove],R,.08),prog:o.prog||pick(MPROGS),
  bass:{w:o.bassW||pick(MWAVES),cut:300+R()*900,dec:.12+R()*.25,oct:R()<.5?-1:0,pat:bassPat,fm:R()<.4},
  arp:{w:o.arpW||pick(['square','square','sawtooth','triangle']),shape:o.arpShape||pick(MARPS),rate:R()<.6?1:2,oct:R()<.5?1:2,dec:.06+R()*.1,len},
  lead:{w:pick(['square','sawtooth']),motif,det:R()<.5?7:0,every:R()<.5?2:4},
  crush:o.crush||3+((R()*4)|0),stutter:o.stutter!=null?o.stutter:.03+R()*.09,swing:R()<.3?.08+R()*.1:0,intro:R()<.5,
  boss:o.boss||null,name:o.name||null}}
function songSig(s){return s.root+'|'+s.scale+'|'+s.groove+'|'+s.bpm}
// all floor songs of a run, built in order so uniqueness can be enforced
function runSong(fl){const seed=(run&&run.seed)||1;if(MUS.runSeed!==seed){MUS.runSeed=seed;MUS.runSigs=[];MUS.songs.clear()}
 const L=MUS.runSigs;while(L.length<fl){const n=L.length+1,prev=L[n-2];let s=null;
  for(let t=0;t<400;t++){const c=makeSong(mHash(seed+':floor:'+n+':'+t));
   if(prev&&(c.root==prev.root||c.scale==prev.scale||c.groove==prev.groove||Math.abs(c.bpm-prev.bpm)<10))continue;
   if(L.some(x=>songSig(x)==songSig(c)||(x.root==c.root&&x.scale==c.scale&&x.groove==c.groove)))continue;s=c;break}
  if(!s){s=makeSong(mHash(seed+':floor:'+n+':x'));if(prev){s.root=(prev.root+5)%12;s.bpm=prev.bpm>=150?prev.bpm-17:prev.bpm+13}}
  s.name='FLOOR '+n;L.push(s)}return L[fl-1]}
function specialSong(id){const k='sp:'+id+':'+((run&&run.seed)||1);if(!MUS.songs.has(k)){const s=makeSong(mHash(k),{bpm:104,groove:'half',scale:'dorian',stutter:.02});s.name='SECRET: '+String(id).toUpperCase();MUS.songs.set(k,s)}return MUS.songs.get(k)}
const BOSS_THEMES={
 fat:{scale:'mixolydian',bpm:150,groove:'shuffle',bassW:'square',arpW:'square',arpShape:'updown',crush:5,stutter:.05,name:'FAT COTY — MOTOR MODE'},
 toasty:{scale:'phrygian',bpm:140,groove:'half',bassW:'sawtooth',arpW:'sawtooth',arpShape:'down',crush:4,stutter:.07,name:'TOASTY COTY — TOTALITY'},
 triggered:{scale:'minor',bpm:170,groove:'industrial',bassW:'sawtooth',arpW:'square',arpShape:'random',crush:2,stutter:.14,name:'TRIGGERED COTY — MELTDOWN'},
 blankey:{scale:'dorian',bpm:112,groove:'electro',bassW:'triangle',arpW:'sawtooth',arpShape:'up',crush:6,stutter:.03,name:'YELLOW BLANKEY — SYNTHWAVE'},
 nit:{scale:'harmonic',bpm:128,groove:'breaks',bassW:'square',arpW:'triangle',arpShape:'pingpong',crush:4,stutter:.06,name:'INSIDER NO THREAT — HEIST'},
 glitch:{scale:'locrian',bpm:165,groove:'glitchhop',bassW:'sawtooth',arpW:'square',arpShape:'random',crush:2,stutter:.2,name:'THE GLITCH — SYSTEM FAILURE'}};
function bossSong(id){const k='boss:'+id+':'+((run&&run.seed)||1);if(MUS.songs.has(k))return MUS.songs.get(k);const T=BOSS_THEMES[id]||BOSS_THEMES.glitch;
 const s=makeSong(mHash(k),Object.assign({boss:id,root:(mHash(id)%12)},T));MUS.songs.set(k,s);return s}
// ---------- audio graph ----------
function mCtx(){if(!MUS.gest||MUTE||SOUND_OFF)return null;return au()}
function mInit(a){if(MUS.out&&MUS.out.context===a)return;MUS.out=a.createGain();MUS.out.gain.value=0;MUS.out.connect(a.destination);
 const n=a.createBuffer(1,a.sampleRate*.5|0,a.sampleRate),d=n.getChannelData(0);let r=12345;for(let i=0;i<d.length;i++){r=r*16807%2147483647;d[i]=r/1073741823.5-1}MUS.noise=n;MUS.crushC={}}
function crushCurve(bits){if(MUS.crushC[bits])return MUS.crushC[bits];const N=1024,c=new Float32Array(N),q=Math.pow(2,bits);for(let i=0;i<N;i++){const x=i/(N-1)*2-1;c[i]=Math.round(x*q)/q}return MUS.crushC[bits]=c}
function mDeck(a,song){const d={song,a,step:0,bar:0,t:a.currentTime+.08,g:a.createGain(),lp:a.createBiquadFilter(),dr:a.createGain(),bs:a.createGain(),sy:a.createGain(),pad:a.createGain(),cr:a.createWaveShaper(),inten:0,dead:false,stut:0};
 d.g.gain.value=0;d.lp.type='lowpass';d.lp.frequency.value=16000;d.lp.Q.value=.7;d.cr.curve=crushCurve(song.crush);d.cr.oversample='none';
 d.dr.gain.value=.9;d.bs.gain.value=.75;d.sy.gain.value=.42;d.pad.gain.value=0;
 d.dr.connect(d.lp);d.bs.connect(d.lp);d.sy.connect(d.cr).connect(d.lp);d.pad.connect(d.lp);d.lp.connect(d.g).connect(MUS.out);return d}
function mFree(d){d.dead=true;setTimeout(()=>{try{d.g.disconnect()}catch(e){}},2500)}
const mf=m=>440*Math.pow(2,(m-69)/12);
function degNote(s,deg,oct){const sc=MSCALES[s.scale],n=sc.length,o=Math.floor(deg/n),i=((deg%n)+n)%n;return 36+s.root+12*(oct+o)+(sc[i]%12)+12*Math.floor(sc[i]/12)}
function mOsc(d,bus,type,f,t,dur,v,o){const a=d.a,os=a.createOscillator(),g=a.createGain();os.type=type;os.frequency.setValueAtTime(f,t);if(o&&o.to)os.frequency.exponentialRampToValueAtTime(o.to,t+(o.tt||dur));if(o&&o.det)os.detune.value=o.det;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+dur);
 if(o&&o.cut){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.setValueAtTime(o.cut*3,t);fl.frequency.exponentialRampToValueAtTime(o.cut,t+dur*.6);fl.Q.value=6;os.connect(fl).connect(g)}else os.connect(g);g.connect(bus);os.start(t);os.stop(t+dur+.02)}
function mNoise(d,bus,t,dur,v,type,fq,rate){const a=d.a,s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=MUS.noise;s.playbackRate.value=rate||1;f.type=type;f.frequency.value=fq;
 g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+dur);s.connect(f).connect(g).connect(bus);s.start(t,Math.random()*.3);s.stop(t+dur+.02)}
function mStep(d,t,st){const s=d.song,G=s.G,i=st%16,bar=d.bar,R=Math.random,inten=d.inten,amb=MUS.ambient,sec=(bar>>2)%4,intro=s.intro&&bar<1;
 const chordDeg=s.prog[bar%4],sp=60/s.bpm/4;
 // drums
 if(!intro||i%8==0){if(G.k[i]=='x')mOsc(d,d.dr,'sine',150,t,.22,1,{to:42,tt:.12});
  if(G.s[i]!='.'){const gh=G.s[i]=='o';mNoise(d,d.dr,t,gh?.06:.16,gh?.18:.55,'bandpass',1800,1);if(!gh)mOsc(d,d.dr,'triangle',220,t,.08,.25,{to:140})}
  if(G.h[i]=='x'||(inten>1&&i%2==0))mNoise(d,d.dr,t,i%4==2&&R()<.2?.12:.03,.16,'highpass',7000,1.5)}
 // bass
 const bp=s.bass.pat[i];if(bp&&!intro){const n=degNote(s,chordDeg+(bp==2?4:0),s.bass.oct+1);mOsc(d,d.bs,s.bass.w,mf(n),t,s.bass.dec+(i%4==0?.08:0),.32,{cut:s.bass.cut});if(s.bass.fm)mOsc(d,d.bs,'square',mf(n+12),t,.05,.08)}
 // arp
 if(i%s.arp.rate==0&&(sec!=1||inten>0)&&!amb){const k=(i/s.arp.rate|0)%s.arp.len,ch=[0,2,4,7,9,11];let idx;
  switch(s.arp.shape){case'up':idx=k;break;case'down':idx=s.arp.len-1-k;break;case'updown':idx=k<s.arp.len/2?k*2:(s.arp.len-k)*2-1;break;case'pingpong':idx=(k%2)?s.arp.len-1-(k>>1):(k>>1);break;default:idx=(R()*s.arp.len)|0}
  mOsc(d,d.sy,s.arp.w,mf(degNote(s,chordDeg+ch[idx%ch.length],s.arp.oct+1)),t,s.arp.dec,.16)}
 // lead motif (every few bars, always when a boss rages)
 if((bar%s.lead.every==s.lead.every-1||inten>0)&&!amb&&!intro){const m=s.lead.motif[i];if(m>=0){const n=degNote(s,chordDeg+m,3);mOsc(d,d.sy,s.lead.w,mf(n),t,sp*1.6,.12,{det:s.lead.det});if(s.lead.det)mOsc(d,d.sy,s.lead.w,mf(n),t,sp*1.6,.08,{det:-s.lead.det})}}
 // ambient pad (secret rooms / gallery)
 if(amb&&i==0){for(const k of[0,2,4])mOsc(d,d.pad,'sawtooth',mf(degNote(s,chordDeg+k,2)),t,sp*15,.05,{cut:600})}}
function mSchedule(){const d=MUS.deck;if(!d||d.dead)return;const a=d.a,s=d.song,sp=60/s.bpm/4;
 if(d.t<a.currentTime-.2)d.t=a.currentTime+.05; // fell behind (tab throttled): skip ahead, never burst
 while(d.t<a.currentTime+.14){const i=d.step%16;let t=d.t+(i%2?s.swing*sp:0);
  if(d.stut>0){d.stut--;const r=d.stutS;for(let k=0;k<2;k++)mStep(d,t+k*sp/2,r)} // glitch stutter: re-fire the held step as 32nds
  else{if(i>0&&Math.random()<s.stutter*(1+d.inten*.6)){d.stut=1+((Math.random()*3)|0);d.stutS=d.step;
    const now=t;d.sy.gain.setValueAtTime(.42,now);d.sy.gain.linearRampToValueAtTime(.12,now+sp*d.stut);d.sy.gain.linearRampToValueAtTime(.42,now+sp*(d.stut+1))}
   mStep(d,t,d.step)}
  d.t+=sp;d.step++;if(d.step%16==0)d.bar++}}
// ---------- what should be playing ----------
function mWant(){if(!run||MUTE)return null;if(boss&&boss.awake&&!boss.freed&&boss.hp>0)return bossSong(boss.B.id);if(run.special)return boss?bossSong(boss.B.id):specialSong(run.special);return runSong(Math.max(1,run.floor|0))}
function mActive(){return state=='play'&&!document.hidden&&!MUTE&&!SOUND_OFF}
function mVol(){const v=sets().music;return(v==null?60:+v)/100}
function mTick(){const a=mActive()?mCtx():null;if(!a){if(MUS.out&&MUS.on){const t=MUS.out.context.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setTargetAtTime(0,t,.08)}MUS.on=false;MUS.pend=true;return}
 mInit(a);const want=mWant(),t=a.currentTime;
 if(!want){if(MUS.deck){MUS.deck.g.gain.setTargetAtTime(0,t,.3);mFree(MUS.deck);MUS.deck=null;MUS.cur=null}}
 else if(!MUS.deck||MUS.cur!==want){const old=MUS.deck;if(old){old.g.gain.cancelScheduledValues(t);old.g.gain.setValueAtTime(old.g.gain.value,t);old.g.gain.linearRampToValueAtTime(0,t+1.2);mFree(old)}
  const d=mDeck(a,want);d.g.gain.setValueAtTime(0,t);d.g.gain.linearRampToValueAtTime(1,t+(old?1.2:.6));MUS.deck=d;MUS.cur=want;MUS.log.push({t:performance.now(),song:want.name,sig:songSig(want),floor:run.floor,boss:want.boss})}
 const d=MUS.deck;if(d){if(MUS.pend){d.t=t+.06;MUS.pend=false}
  const inten=boss&&boss.awake&&want&&want.boss?(boss.B.phases[boss.phase||0].rage||0)+((boss.phase||0)>0?1:0):0;d.inten=inten;
  const cell=((P.y|0)*MW+(P.x|0)),amb=!!((HIDDEN&&HIDDEN[cell])||(GAL&&P.x>=GAL.x0&&P.x<=GAL.x1+1&&P.y>=GAL.y0&&P.y<=GAL.y1+1));
  if(amb!==MUS.ambient){MUS.ambient=amb;d.lp.frequency.setTargetAtTime(amb?700:16000,t,.4);d.dr.gain.setTargetAtTime(amb?.12:.9,t,.4);d.pad.gain.setTargetAtTime(amb?1:0,t,.5)}
  mSchedule()}
 const egg=$('egg'),duck=egg&&egg.className=='on'?.12:1,target=mVol()*.2*duck;
 if(!MUS.on||Math.abs(MUS.vol-target)>.001){MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setTargetAtTime(target,t,MUS.on?.1:.25);MUS.vol=target}MUS.on=target>0}
MUS.cost=0;MUS.ticks=0;setInterval(()=>{const t0=performance.now();mTick();MUS.cost+=performance.now()-t0;MUS.ticks++},25);
document.addEventListener('visibilitychange',()=>{if(document.hidden&&MUS.out){const t=MUS.out.context.currentTime;MUS.out.gain.cancelScheduledValues(t);MUS.out.gain.setValueAtTime(0,t);MUS.on=false;MUS.pend=true}});
// ---------- ⚙ MUSIC volume ----------
{const _ds=drawSettings;drawSettings=function(){_ds();const el=$('setrows');if(!el)return;const v=sets().music,w=document.createElement('div');
 w.innerHTML=`<h3>AUDIO</h3><div class="row"><span>MUSIC VOLUME</span><span><input type="range" min="0" max="100" step="5" value="${v}" data-k="music"> <span id="musv">${v}%</span></span></div>`;
 el.append(...w.childNodes);const r=el.querySelector('input[data-k=music]');r.oninput=()=>{$('musv').textContent=r.value+'%';SETC=Object.assign({},sets(),{music:+r.value})};r.onchange=()=>saveSet({music:+r.value})}}
Object.defineProperty(TT,'music',{get:()=>({on:MUS.on,gest:MUS.gest,ctx:AC?AC.state:null,song:MUS.cur&&{name:MUS.cur.name,sig:songSig(MUS.cur),bpm:MUS.cur.bpm,root:MUS.cur.root,scale:MUS.cur.scale,groove:MUS.cur.groove,boss:MUS.cur.boss},
 gain:MUS.out?MUS.out.gain.value:0,ambient:MUS.ambient,vol:mVol(),cost:MUS.cost,ticks:MUS.ticks,log:MUS.log.slice(-20),
 runSongs:n=>{for(let f=1;f<=n;f++)runSong(f);return MUS.runSigs.slice(0,n).map(s=>({sig:songSig(s),root:s.root,scale:s.scale,groove:s.groove,bpm:s.bpm,arp:s.arp.shape,bass:s.bass.w}))},
 bossSongs:()=>Object.keys(BOSS_THEMES).map(id=>{const s=bossSong(id);return{id,name:s.name,sig:songSig(s)}})})});
