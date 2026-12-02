"""v0.8 screenshots + short clip -> shots/v0.8/"""
import asyncio,os,base64,glob,subprocess
from playwright.async_api import async_playwright

URL=os.environ.get('CRYPT_URL','http://127.0.0.1:8931/index.html')
O='/workspace/crypt/shots/v0.8/'
D='/tmp/cryptvid8'
os.makedirs(O,exist_ok=True)
os.makedirs(D,exist_ok=True)

BESTIARY="""()=>{
  const E=CR.ENEMIES;
  const old=(CR.V8_OLD||[]).filter(k=>k!=='ragetoaster');
  const neu=['ragetoaster',...(CR.V8_NEW||[])];
  const extra=['crumbfly','crumbmini'];
  const seen=new Set();
  const groups=[['CLASSICS',old],['NEW IN 0.8',neu],['BITS',extra]];
  const cells=[];
  for(const[title,keys]of groups){
    for(const k of keys){
      if(!E[k]||seen.has(k))continue;seen.add(k);
      const spr=CR.SPR['e_'+k+'_0']||CR.SPR['e_'+k+'_00']||CR.SPR['e_'+k+'_10']||CR.SPR['e_'+k]||CR.SPR[E[k].spr]||Object.keys(CR.SPR).filter(n=>n.startsWith('e_'+k+'_')).map(n=>CR.SPR[n])[0];
      cells.push({group:title,k,name:E[k].name||k,spr});
    }
  }
  for(const k of Object.keys(E)){
    if(seen.has(k)||k==='goat')continue;
    const spr=CR.SPR['e_'+k+'_0']||CR.SPR['e_'+k];
    if(!spr)continue;
    cells.push({group:'CLASSICS',k,name:E[k].name||k,spr});
  }
  const Z=2, cellW=140, cellH=150, cols=6, pad=16, head=54, gap=10;
  const rows=Math.ceil(cells.length/cols);
  const W=pad*2+cols*cellW+(cols-1)*gap;
  const H=head+pad+rows*(cellH+gap)+20;
  const c=document.createElement('canvas');c.width=W;c.height=H;
  const g=c.getContext('2d');g.imageSmoothingEnabled=false;
  g.fillStyle='#0c0814';g.fillRect(0,0,W,H);
  g.fillStyle='#1a1224';g.fillRect(0,0,W,40);
  g.fillStyle='#ffd400';g.font='bold 18px monospace';
  g.fillText("MR. TOASTY'S CRYPT  v"+CR.VERSION+"  BESTIARY",pad,26);
  g.fillStyle='#8a8494';g.font='11px monospace';
  g.fillText(cells.length+' foes  ·  no goats  ·  therapy toaster roster',pad,52);
  cells.forEach((cell,i)=>{
    const col=i%cols,row=(i/cols)|0;
    const x=pad+col*(cellW+gap), y=head+pad+row*(cellH+gap);
    g.fillStyle='#16101e';g.fillRect(x,y,cellW,cellH);
    g.strokeStyle=cell.group==='NEW IN 0.8'?'#ff8a00':'#2a2430';
    g.strokeRect(x+0.5,y+0.5,cellW-1,cellH-1);
    g.fillStyle=cell.group==='NEW IN 0.8'?'#ff8a00':'#6a6474';
    g.font='9px monospace';g.fillText(cell.group,x+8,y+14);
    const s=cell.spr;
    if(s&&s.c){
      const maxW=100,maxH=88;
      let w=s.c.width*Z,h=s.c.height*Z;
      const sc=Math.min(1,maxW/w,maxH/h);w=w*sc|0;h=h*sc|0;
      g.drawImage(s.c,x+((cellW-w)/2|0),y+28+((90-h)/2|0),w,h);
    }
    g.fillStyle='#f4efe4';g.font='bold 11px monospace';
    const label=cell.name;
    g.fillText(label,x+Math.max(6,(cellW-g.measureText(label).width)/2|0),y+cellH-18);
    g.fillStyle='#5a5464';g.font='9px monospace';
    g.fillText(cell.k,x+Math.max(6,(cellW-g.measureText(cell.k).width)/2|0),y+cellH-6);
  });
  return c.toDataURL('image/png');
}"""

SETUP_ROOM="""(pack)=>{
  window.BOT&&(window.BOT.on=false);
  CR.startRun('toasty',pack.seed||44);
  const r=CR.GS.run; r.P.god=true; r.P.hp=r.P.maxhp;
  CR.GS.heroIntro=null; CR.GS.miniIntro=null; CR.GS.banner=null; CR.GS.slide=null; CR.GS.map=false;
  if(pack.floor&&pack.floor>1)CR.loadFloor(pack.floor);
  const rooms=r.F.rooms||[];
  const dest=pack.id?rooms.find(x=>x.id===pack.id):rooms.find(x=>x.kind==='normal'&&(x.shape==='2x1'||x.shape==='1x1'||!x.shape));
  const dest2=dest||rooms.find(x=>x.kind==='normal')||rooms.find(x=>x.kind!=='start');
  if(dest2)CR.goto(dest2.id);
  r.ents.length=0; r.ebul.length=0; r.puddles=[]; r.shots=[]; r.room.cleared=false;
  const S=CR.Rsz(r.room);
  r.P.x=pack.px||(S.pw*0.32); r.P.y=pack.py||(S.ph*0.55); r.P.aim=pack.aim||[1,0]; r.P.vx=0; r.P.vy=0; r.P.inv=999;
  (pack.ents||[]).forEach(sp=>{
    const e=CR.spawnEnemy(sp.t, sp.x, sp.y);
    if(!e)return;
    e.wake=0; e.cd=sp.cd!=null?sp.cd:0;
    if(sp.st)e.st=sp.st;
    if(sp.hits){e._hits=sp.hits;e.r=Math.min(11,5+sp.hits*1.1);e.spd=.55+sp.hits*.12}
    if(sp.cx!=null){e.cx=sp.cx;e.cy=sp.cy||0}
  });
  for(let i=0;i<(pack.steps||18);i++)CR.step(1);
  CR.GS.banner=pack.banner?{title:pack.banner[0],sub:pack.banner[1]||'',col:pack.banner[2]||'#ffd400',t:0,dur:pack.banner[3]||90}:null;
  CR.render();
  return {n:r.ents.filter(e=>!e.dead).length, shape:r.room.shape, floor:r.floor, kinds:[...new Set(r.ents.map(e=>e.t))]};
}"""

async def main():
    for f in glob.glob(D+'/*'):
        try:os.remove(f)
        except:pass
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        # --- bestiary (offscreen, larger page) ---
        ctx=await b.new_context(viewport={'width':1280,'height':800},device_scale_factor=1)
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.evaluate("localStorage.clear()")
        await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,shake:1,light:1}}))")
        await pg.reload();await pg.wait_for_timeout(900)
        data=await pg.evaluate(BESTIARY)
        open(O+'bestiary.png','wb').write(base64.b64decode(data.split(',')[1]))
        print('bestiary',os.path.getsize(O+'bestiary.png'),'errs',errs)
        await ctx.close()

        # --- gameplay stills 844x390 ---
        ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2)
        pg=await ctx.new_page()
        pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.goto(URL);await pg.evaluate("localStorage.clear()")
        await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,shake:1,light:1}}))")
        await pg.reload();await pg.wait_for_timeout(800)
        ev=pg.evaluate

        packs=[
          {'file':'844x390-01-kitchen-crew.png','seed':44,'floor':1,'steps':28,
           'banner':['KITCHEN CREW','RAGE TOASTER · BURNT END · BUTTER BLOB · CRUMB SWARM','#ffd400',80],
           'ents':[
             {'t':'ragetoaster','x':150,'y':70,'st':'run','cx':1,'cy':0},
             {'t':'burntend','x':180,'y':90},
             {'t':'butterblob','x':120,'y':100},
             {'t':'crumbswarm','x':200,'y':60},
           ]},
          {'file':'844x390-02-static-spam-jam.png','seed':51,'floor':2,'steps':36,
           'banner':['INBOX FROM HELL','STATIC SKULL · SPAM BOT · JAM JAR','#00f0ff',80],
           'ents':[
             {'t':'staticskull','x':170,'y':50,'cd':0},
             {'t':'spambot','x':190,'y':90,'cd':0},
             {'t':'jamjar','x':150,'y':110,'cd':0},
             {'t':'nugget','x':200,'y':70},
           ]},
          {'file':'844x390-03-doom-ratio.png','seed':77,'floor':3,'steps':40,
           'banner':['RATIO + SCROLL','DOOMSCROLLER LASER · RATIO WRAITH','#ff2045',80],
           'ents':[
             {'t':'doomscroll','x':200,'y':70,'cd':0,'st':'tell'},
             {'t':'ratiowraith','x':160,'y':90,'hits':3},
             {'t':'ratiowraith','x':190,'y':110,'hits':1},
           ]},
        ]
        for pack in packs:
            info=await ev("(%s)(%s)"%(SETUP_ROOM, 
                # safer: pass as arg
                'null')) if False else await ev("("+SETUP_ROOM+")", {k:v for k,v in pack.items() if k!='file'})
            await pg.wait_for_timeout(80)
            path=O+pack['file']
            await pg.screenshot(path=path)
            print('shot',pack['file'],info)
        await ctx.close()

        # --- short clip ---
        ctx=await b.new_context(viewport={'width':844,'height':390},record_video_dir=D,record_video_size={'width':844,'height':390},device_scale_factor=1)
        pg=await ctx.new_page()
        await pg.goto(URL)
        await pg.evaluate("localStorage.clear()")
        await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,shake:1,light:1}}))")
        await pg.reload();await pg.wait_for_timeout(800)
        ev=pg.evaluate
        await ev("("+SETUP_ROOM+")",{
          'seed':44,'floor':1,'steps':8,'px':70,'py':80,
          'banner':['MORE FOES, ZERO GOATS','V0.8 ENEMY ROSTER','#ffd400',70],
          'ents':[
            {'t':'ragetoaster','x':150,'y':70,'st':'run','cx':-1},
            {'t':'burntend','x':180,'y':90},
            {'t':'butterblob','x':130,'y':110},
            {'t':'staticskull','x':190,'y':50,'cd':0},
            {'t':'crumbswarm','x':160,'y':60},
            {'t':'jamjar','x':200,'y':100,'cd':0},
            {'t':'spambot','x':210,'y':80,'cd':0},
          ]
        })
        await pg.wait_for_timeout(400)
        # walk + shoot a bit
        await ev("""()=>{
          const r=CR.GS.run,P=r.P; try{CR.wpn('toastgun');P.ammo=80}catch(e){}
          for(let i=0;i<90;i++){
            P.x=Math.min(200,P.x+1.4); P.aim=[1,0]; P.cd=0;
            try{fire(1,0)}catch(e){}
            CR.step(1);
          }
          CR.render();
        }""")
        await pg.wait_for_timeout(200)
        await ev("""()=>{
          const r=CR.GS.run,P=r.P;
          const e=CR.spawnEnemy('doomscroll',200,70); if(e){e.wake=0;e.cd=0;e.st='tell'}
          const w=CR.spawnEnemy('ratiowraith',170,100); if(w){w.wake=0;w._hits=3;w.r=8}
          for(let i=0;i<70;i++){P.aim=[1,0];P.cd=0;try{fire(1,.1)}catch(e){}CR.step(1)}
          CR.render();
        }""")
        await pg.wait_for_timeout(600)
        await ctx.close()
        await b.close()
        print('clip errs',errs)

    # transcode playwright webm -> mp4
    vids=sorted(glob.glob(D+'/*.webm'))+sorted(glob.glob(D+'/*.mp4'))
    print('raw video',vids)
    out=O+'crypt-v0.8-new-enemies.mp4'
    if vids:
        src=vids[-1]
        r=subprocess.run(['ffmpeg','-y','-i',src,'-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-movflags','+faststart',out],capture_output=True,text=True)
        print('ffmpeg',r.returncode,os.path.exists(out) and os.path.getsize(out),'stderr', (r.stderr or '')[-400:])
    else:
        print('NO VIDEO')

asyncio.run(main())
