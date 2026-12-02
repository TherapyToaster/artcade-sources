// ---- audio: procedural SFX + glitch music (WebAudio only, no files) ----
const AU={ac:null,master:null,mus:null,sfx:null,crush:null,noiseBuf:null,song:null,step:0,next:0,timer:null,want:null,log:[]};
function auInit(){if(AU.ac)return AU.ac;try{const ac=new(window.AudioContext||window.webkitAudioContext)();AU.ac=ac;
 const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=4;comp.connect(ac.destination);
 AU.master=ac.createGain();AU.master.connect(comp);AU.mus=ac.createGain();AU.mus.connect(AU.master);AU.sfx=ac.createGain();AU.sfx.connect(AU.master);
 AU.crush=ac.createWaveShaper();AU.crush.connect(AU.mus);setCrush(0);
 const n=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),d=n.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;AU.noiseBuf=n;auVol()}catch(e){AU.ac=null}return AU.ac}
function setCrush(bits){const n=1024,c=new Float32Array(n);const q=bits?Math.pow(2,bits):0;for(let i=0;i<n;i++){const x=i/(n-1)*2-1;c[i]=q?Math.round(x*q)/q:Math.tanh(x*1.5)}if(AU.crush)AU.crush.curve=c}
function auVol(){if(!AU.ac)return;AU.mus.gain.value=(SAVE.set.music/100)*.55;AU.sfx.gain.value=(SAVE.set.sfx/100)*.7}
for(const ev of['pointerdown','keydown','touchstart','touchend'])addEventListener(ev,()=>{const ac=auInit();if(ac&&ac.state=='suspended')ac.resume();if(AU.want&&!AU.song)playSong(AU.want)},{capture:true,passive:true});
function env(g,t,a,peak,dec){g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+a);g.gain.exponentialRampToValueAtTime(0.0001,t+a+dec)}
function osc(type,f,t,dur,vol,dest,f2,det=0){const ac=AU.ac;const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+dur);o.detune.value=det;
 env(g,t,.004,vol,dur);o.connect(g).connect(dest);o.start(t);o.stop(t+dur+.05);return o}
function nz(t,dur,vol,dest,type='highpass',fq=2000,q=1){const ac=AU.ac,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=AU.noiseBuf;f.type=type;f.frequency.value=fq;f.Q.value=q;env(g,t,.002,vol,dur);s.connect(f).connect(g).connect(dest);s.start(t,Math.random()*.5);s.stop(t+dur+.05)}
const SFX={
 shoot(p=1){const t=now();if(!t)return;osc('square',520*p,t,.07,.05,AU.sfx,260*p);nz(t,.03,.03,AU.sfx,'bandpass',3000*p)},
 ding(){const t=now();if(!t)return;osc('triangle',1568,t,.25,.12,AU.sfx);osc('triangle',2093,t+.06,.35,.1,AU.sfx)},
 hit(){const t=now();if(!t)return;nz(t,.05,.12,AU.sfx,'bandpass',1400,2);osc('square',180,t,.05,.04,AU.sfx,90)},
 kill(){const t=now();if(!t)return;osc('sawtooth',400,t,.18,.07,AU.sfx,60);nz(t,.15,.1,AU.sfx,'lowpass',1800)},
 hurt(){const t=now();if(!t)return;osc('sawtooth',300,t,.3,.14,AU.sfx,70);osc('square',150,t,.3,.08,AU.sfx,40,-30);nz(t,.2,.12,AU.sfx,'lowpass',900)},
 coin(){const t=now();if(!t)return;osc('square',988,t,.06,.06,AU.sfx);osc('square',1319,t+.05,.12,.06,AU.sfx)},
 item(){const t=now();if(!t)return;[523,659,784,1047,1319].forEach((f,i)=>osc('square',f,t+i*.06,.18,.06,AU.sfx));osc('triangle',2093,t+.32,.4,.08,AU.sfx)},
 door(){const t=now();if(!t)return;nz(t,.25,.08,AU.sfx,'bandpass',600,1);osc('triangle',90,t,.25,.1,AU.sfx,60)},
 roar(){const t=now();if(!t)return;const o=osc('sawtooth',110,t,1.1,.16,AU.sfx,55);osc('square',55,t,1.1,.1,AU.sfx,40,12);nz(t,.9,.12,AU.sfx,'lowpass',500)},
 warn(){const t=now();if(!t)return;for(let i=0;i<3;i++)osc('square',880,t+i*.12,.06,.05,AU.sfx)},
 slam(){const t=now();if(!t)return;osc('sine',120,t,.4,.3,AU.sfx,30);nz(t,.3,.2,AU.sfx,'lowpass',400)},
 buy(){const t=now();if(!t)return;osc('square',1047,t,.08,.06,AU.sfx);osc('square',1568,t+.07,.08,.06,AU.sfx);osc('square',2093,t+.14,.2,.06,AU.sfx)},
 nope(){const t=now();if(!t)return;osc('square',180,t,.15,.06,AU.sfx);osc('square',150,t+.12,.2,.06,AU.sfx)},
 meow(){const t=now();if(!t)return;osc('triangle',700,t,.12,.1,AU.sfx,1100);osc('triangle',1100,t+.12,.3,.1,AU.sfx,600)},
 glitch(){const t=now();if(!t)return;for(let i=0;i<5;i++)osc('square',200+Math.random()*2400,t+i*.025,.03,.04,AU.sfx);nz(t,.12,.06,AU.sfx,'highpass',4000)},
 tapestop(){const t=now();if(!t)return;osc('sawtooth',440,t,1.2,.12,AU.sfx,30);osc('square',330,t,1.2,.06,AU.sfx,22)},
 roll(){const t=now();if(!t)return;nz(t,.16,.07,AU.sfx,'bandpass',900,1.5);osc('triangle',260,t,.12,.05,AU.sfx,140)},
 blank(){const t=now();if(!t)return;osc('sine',90,t,.6,.3,AU.sfx,30);osc('sawtooth',1800,t,.35,.06,AU.sfx,120);nz(t,.5,.14,AU.sfx,'lowpass',1200);for(let i=0;i<4;i++)osc('square',300+i*420,t+i*.03,.05,.03,AU.sfx)},
 boom(v=1){const t=now();if(!t)return;osc('sine',95,t,.5,.32*v,AU.sfx,28);nz(t,.45,.22*v,AU.sfx,'lowpass',700);nz(t,.08,.1*v,AU.sfx,'highpass',3000)},
 shatter(){const t=now();if(!t)return;nz(t,.2,.12,AU.sfx,'highpass',5000);for(let i=0;i<4;i++)osc('triangle',2500+Math.random()*2500,t+i*.02,.08,.03,AU.sfx)},
 crunch(){const t=now();if(!t)return;nz(t,.14,.12,AU.sfx,'bandpass',500,1.2);osc('square',110,t,.08,.05,AU.sfx,60)},
 chirp(){const t=now();if(!t)return;osc('square',1400+Math.random()*400,t,.05,.03,AU.sfx,2000);osc('square',1800,t+.06,.04,.025,AU.sfx,1200)},
 alarm(){const t=now();if(!t)return;for(let i=0;i<3;i++){osc('sawtooth',660,t+i*.4,.2,.05,AU.sfx,880);osc('sawtooth',880,t+i*.4+.2,.2,.05,AU.sfx,660)}},
 secret(){const t=now();if(!t)return;[392,494,587,784].forEach((f,i)=>osc('triangle',f,t+i*.09,.3,.08,AU.sfx));SFX.meow()},
};
function now(){const ac=AU.ac;if(!ac||ac.state!='running')return 0;return ac.currentTime}
// ---- music ----
const SCALES={minor:[0,2,3,5,7,8,10],phrygian:[0,1,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],harmonic:[0,2,3,5,7,8,11],penta:[0,3,5,7,10],locrian:[0,1,3,5,6,8,10]};
const GROOVES={four:['x...x...x...x...','....x.......x...','..x...x...x...x.'],breaks:['x.....x...x.....','....x.......x..x','x.x.x.x.x.x.x.x.'],
 half:['x.........x.....','........x.......','x.x.x.x.x.x.x.xx'],glitchhop:['x.x...x..x......','....x..x.x..x...','xx.x.xx.x.xx.x.x'],lofi:['x......x..x.....','....x.......x...','x.x.x.x.x.x.x.x.'],
 industrial:['x..x..x...x..x..','....x.......x...','xxxxxxxxxxxxxxxx']};
const PROGS=[[0,5,3,4],[0,3,4,3],[0,6,5,4],[0,2,5,4],[0,4,5,3]];
function makeSong(seed,style){const R=RNG(seed);const sc=style=='hub'?R.pick(['dorian','penta','minor']):style=='boss'?R.pick(['phrygian','harmonic','locrian']):R.pick(['minor','phrygian','dorian','harmonic','penta']);
 const bpm=style=='hub'?78+R.int(12):style=='boss'?150+R.int(20):style=='title'?96+R.int(10):108+R.int(40);
 const groove=style=='hub'?'lofi':style=='boss'?R.pick(['industrial','breaks','four']):style=='title'?'half':R.pick(['four','breaks','half','glitchhop','industrial']);
 const motif=[];for(let i=0;i<16;i++)motif.push(R()<.5?R.int(7):-1);const bass=[];for(let i=0;i<16;i++)bass.push(i%4==0?1:R()<.3?1:0);
 return{seed,style,scale:sc,root:36+R.int(12),bpm,groove,prog:R.pick(PROGS),motif,bass,arpW:R.pick(['square','sawtooth','triangle']),leadW:R.pick(['square','sawtooth']),
  arpRate:R()<.5?1:2,crush:style=='hub'?0:R.pick([0,4,5,6]),stutter:style=='hub'?0:.05+R()*.1,R}}
function songFor(key){ // key: 'title','hub','f1','f2','boss1','boss2'; floor songs re-roll so floors in a run never share key/tempo
 const rs=(GS.run&&GS.run.seed)||1;if(key=='title')return makeSong(1776,'title');if(key=='hub')return makeSong(2323,'hub');
 if(key.startsWith('boss'))return makeSong(rs*7+key.length*999+(+key.slice(4)),'boss');
 const f=+key.slice(1);let s=makeSong(hash(rs+':f'+f),'floor');if(f>1){const p=makeSong(hash(rs+':f'+(f-1)),'floor');let k=0;while((s.root%12==p.root%12||Math.abs(s.bpm-p.bpm)<10||s.groove==p.groove)&&k<30){s=makeSong(hash(rs+':f'+f+':'+k),'floor');k++}}return s}
function playSong(key){AU.want=key;if(!auInit()||AU.ac.state!='running'){return}if(AU.song&&AU.song.key==key)return;const s=songFor(key);s.key=key;AU.song=s;AU.step=0;AU.next=AU.ac.currentTime+.08;setCrush(s.crush);
 AU.log.push({key,bpm:s.bpm,root:s.root,scale:s.scale,groove:s.groove});if(!AU.timer)AU.timer=setInterval(schedule,25)}
function stopSong(){AU.song=null;AU.want=null}
function note(s,deg,oct=0){const sc=SCALES[s.scale];const o=Math.floor(deg/sc.length);const d=((deg%sc.length)+sc.length)%sc.length;return 440*Math.pow(2,(s.root+sc[d]+12*(o+oct)-69)/12)}
function schedule(){const s=AU.song,ac=AU.ac;if(!s||!ac)return;if(GS.paused||document.hidden){AU.next=ac.currentTime+.05;return}
 const spb=60/s.bpm/4;while(AU.next<ac.currentTime+.12){playStep(s,AU.step,AU.next,spb);AU.step++;AU.next+=spb;if(s.R()<s.stutter/16){AU.next+=spb/2}}}
function playStep(s,i,t,spb){const st=i%16,bar=(i/16|0),chord=s.prog[bar%4],G=GROOVES[s.groove],M=AU.mus,L=AU.crush;const boss=s.style=='boss',hub=s.style=='hub';
 if(G[0][st]=='x'){osc('sine',hub?110:150,t,hub?.25:.3,hub?.35:.55,M,40)}
 if(G[1][st]=='x'){nz(t,hub?.12:.16,hub?.12:.22,M,'bandpass',hub?1800:2400,.8);if(!hub)osc('triangle',220,t,.08,.08,M,120)}
 if(G[2][st]=='x')nz(t,.03,hub?.04:.06,M,'highpass',7000);
 if(s.bass[st])osc(boss?'sawtooth':'triangle',note(s,chord,-1),t,spb*(boss?1.6:2.4),boss?.16:.18,L,null,0);
 if(!hub||st%2==0){const arpOn=s.arpRate==2||st%2==0;if(arpOn&&bar>=1){const seq=[0,2,4,7];const deg=chord+seq[(st/(s.arpRate==2?1:2)|0)%4];osc(s.arpW,note(s,deg,1),t,spb*.9,hub?.035:.04,L)}}
 if(bar%4>=2&&s.motif[st]>=0&&!hub){osc(s.leadW,note(s,chord+s.motif[st],2),t,spb*1.8,.035,L,null,7)}
 if(hub&&st==0)osc('triangle',note(s,chord,1),t,spb*14,.05,M); // lofi pad
 if(hub&&st%4==2)nz(t,.02,.015,M,'highpass',3000); // vinyl crackle
 if(!hub&&s.R()<.025)for(let k=0;k<3;k++)osc('square',300+s.R()*3000,t+k*spb/3,spb/4,.025,L); // glitch blips
}
