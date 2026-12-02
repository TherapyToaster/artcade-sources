"""v0.7 gameplay clip (~20s): long hall, 2x2 camera, L room, pits, special, Toast Lord -> shots/v0.7/crypt-v0.7-gameplay.mp4"""
import asyncio,glob,os,subprocess,json
from playwright.async_api import async_playwright
URL=os.environ.get('CRYPT_URL','http://127.0.0.1:8931/index.html')
OUT='/workspace/crypt/shots/v0.7/crypt-v0.7-gameplay.mp4'
D='/tmp/cryptvid7'
FIND="""()=>{
  const found={};
  const key=r=>{const sh=r.shape||'1x1';if(sh.startsWith('L'))return 'L';if(['2x1','1x2','2x2'].includes(sh))return sh;if(['arcade','shrine','challenge'].includes(r.kind))return r.kind;return null};
  for(let s=1;s<=120;s++){
    for(let f=1;f<=4;f++){
      if(f===1){CR.startRun('toasty',s);CR.GS.run.P.god=true;CR.GS.heroIntro=null;CR.GS.banner=null}
      else CR.loadFloor(f);
      for(const r of CR.GS.run.F.rooms){const k=key(r);if(k&&!found[k])found[k]={seed:s,floor:f,id:r.id,kind:r.kind,shape:r.shape||'1x1'}}
      if(found['2x1']&&found['2x2']&&found['L']&&(found['arcade']||found['shrine']))return found;
    }
  }
  return found;
}"""
GOTO="""(t,opts)=>{
  opts=opts||{};window.BOT&&(window.BOT.on=false);
  CR.startRun('toasty',t.seed);const r=CR.GS.run;r.P.god=true;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.banner=null;
  if(t.floor>1)CR.loadFloor(t.floor);
  CR.goto(t.id);CR.GS.banner=null;CR.GS.slide=null;
  r.ents.length=0;r.ebul.length=0;r.room.cleared=true;
  const S=CR.Rsz(r.room),cx=(r.room.center[0]+1)*16+8,cy=(r.room.center[1]+1)*16+8;
  r.P.x=opts.x!=null?opts.x:Math.max(40,cx-40);r.P.y=opts.y!=null?opts.y:cy;r.P.aim=[1,0];r.P.vx=0;r.P.vy=0;
  if(opts.style)CR.setPitStyle(opts.style);
  CR.GS.fx=[];CR.setFxq&&CR.setFxq(1);
  if(opts.banner)CR.GS.banner={title:opts.banner[0],sub:opts.banner[1]||'',col:opts.banner[2]||'#ffd400',t:0,dur:opts.banner[3]||90};
  CR.render();return {pw:S.pw,ph:S.ph,shape:r.room.shape};
}"""

async def main():
    os.makedirs(D,exist_ok=True);os.makedirs(os.path.dirname(OUT),exist_ok=True)
    for f in glob.glob(D+'/*'):
        try:os.remove(f)
        except:pass
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        ctx=await b.new_context(viewport={'width':1280,'height':720},record_video_dir=D,record_video_size={'width':1280,'height':720})
        pg=await ctx.new_page();await pg.goto(URL)
        await pg.evaluate("localStorage.clear()")
        await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1,shake:1,light:1}}))")
        await pg.reload();await pg.wait_for_timeout(900)
        ev=pg.evaluate;W=pg.wait_for_timeout
        found=await ev(FIND)
        print('CLIP FOUND',found)

        async def go(t,**opts):
            return await ev("(args)=>(%s)(args.t,args.opts)"%GOTO,{'t':t,'opts':opts})

        def walk(dx,dy,n=20):
            return ev("""(a)=>{const r=CR.GS.run,P=r.P;for(let i=0;i<a.n;i++){P.vx=a.dx;P.vy=a.dy;CR.step(1)}CR.render()}""",{'dx':dx,'dy':dy,'n':n})

        # 1 long hall
        if '2x1' in found:
            await go(found['2x1'], banner=['THE LONG HALL','ROOMS, STRETCHED','#ffd400',80], style='void')
            await ev("""()=>{const r=CR.GS.run,S=CR.Rsz(r.room);r.P.x=48;r.P.y=S.ph/2;
              const e=CR.spawnEnemy('slop',S.pw*0.55,S.ph/2);e.wake=0;e.hp=12;
              const e2=CR.spawnEnemy('glitchling',S.pw*0.7,S.ph/2+12);e2.wake=0}""")
            await W(700)
            await ev("""()=>{const r=CR.GS.run,P=r.P,S=CR.Rsz(r.room);CR.wpn('toastgun');P.ammo=40;P.aim=[1,0];
              for(let i=0;i<24;i++){P.x=Math.min(S.pw-40,P.x+6);P.cd=0;try{fire(1,0)}catch(e){}CR.step(1)}
              CR.explode(P.x+40,P.y,22,8,'gun')}""")
            await W(2300)
        # 2 2x2 camera scroll
        if '2x2' in found:
            await go(found['2x2'], x=48, y=48, banner=['THE BIG ROOM','THE CAMERA FOLLOWS','#00f0ff',80])
            await ev("""()=>{const r=CR.GS.run,S=CR.Rsz(r.room),e=CR.spawnEnemy('lurker',S.pw*0.6,S.ph*0.6);e.wake=0;e.hp=16}""")
            await W(400)
            await ev("""()=>{const r=CR.GS.run,P=r.P,S=CR.Rsz(r.room);P.ammo=30;
              for(let i=0;i<36;i++){P.x=Math.min(S.pw-48,P.x+8);P.y=Math.min(S.ph-48,P.y+4);P.cd=0;try{fire(.8,.3)}catch(e){}CR.step(1)}
              CR.explode(P.x+20,P.y,26,10,'barrel')}""")
            await W(2300)
        # 3 L room
        if 'L' in found:
            await go(found['L'], banner=['AN L-SHAPED PIT','THE MISSING SLICE','#ff8a00',80], style='stone')
            await ev("""()=>{const r=CR.GS.run,S=CR.Rsz(r.room);const e=CR.spawnEnemy('unfollow',S.pw*0.45,40);e.wake=0}""")
            await W(400)
            await ev("""()=>{const r=CR.GS.run,P=r.P,S=CR.Rsz(r.room);
              for(let i=0;i<28;i++){P.x=Math.min(S.pw-40,P.x+5);P.y=Math.min(S.ph-40,P.y+3);P.cd=0;try{fire(.6,.4)}catch(e){}CR.step(1)}}""")
            await W(1600)
        # 4 special + toast lord
        spec=found.get('arcade') or found.get('shrine') or found.get('challenge')
        if spec:
            title='TOAST-O-MATIC' if spec.get('kind')=='arcade' else ('CRUMB SHRINE' if spec.get('kind')=='shrine' else 'CHALLENGE ROOM')
            sub='GOLD ONLY. NEVER REAL MONEY.' if spec.get('kind')=='arcade' else 'A LITTLE SOMETHING FROM ISAAC'
            await go(spec, banner=[title,sub,'#ffd400',80])
            await W(1600)
        await ev("""()=>{
          const r=CR.GS.run;r.P.x=(r.room.center[0]+1)*16+8;r.P.y=(r.room.center[1]+1)*16+8;
          CR.giveItem('toaster');CR.giveItem('crust');CR.giveItem('butter');
          CR.GS.banner={title:'TOAST LORD',sub:'THE SET IS COMPLETE.',col:'#ffd400',t:0,dur:110};
          CR.GS.map=false;CR.step(3);CR.render();
        }""")
        await W(2000)
        # peek the map
        await ev("()=>{const F=CR.GS.run.F;for(const r of F.rooms){r.visited=true;r.seen=true}CR.GS.map=true;CR.GS.banner={title:'THE MAP',sub:'HALLS, LROOMS, CLOSERS.',col:'#ffd400',t:0,dur:80};CR.render()}")
        await W(2300)
        await ev("()=>{CR.GS.map=false}")
        await W(400)
        await ctx.close();await b.close()
    vs=glob.glob(D+'/*.webm')
    if not vs: raise SystemExit('no webm recorded in '+D)
    v=vs[0]
    # ~20s after a short settle
    subprocess.run(['ffmpeg','-y','-loglevel','error','-ss','0.4','-i',v,'-t','20','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-preset','medium','-movflags','+faststart',OUT],check=True)
    print(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration,size','-of','default=nw=1',OUT],capture_output=True,text=True).stdout)
    print('wrote',OUT)
asyncio.run(main())
