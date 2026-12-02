"""v0.7 screenshots -> shots/v0.7/ (room shapes, pits, specials, Toast Lord, viewports + lefty)."""
import asyncio,os
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont

URL=os.environ.get('CRYPT_URL','http://127.0.0.1:8931/index.html')
O='/workspace/crypt/shots/v0.7/'
os.makedirs(O,exist_ok=True)

FIND="""()=>{
  const found={};
  const key=r=>{
    const sh=r.shape||'1x1';
    if(sh.startsWith('L'))return 'L';
    if(r.kind==='secret'&&r.super)return 'super';
    if(['arcade','shrine','challenge','curse'].includes(r.kind))return r.kind;
    if(['2x1','1x2','2x2','closet'].includes(sh))return sh;
    return null;
  };
  for(let s=1;s<=160;s++){
    for(let f=1;f<=4;f++){
      if(f===1){CR.startRun('toasty',s);CR.GS.run.P.god=true;CR.GS.heroIntro=null;CR.GS.banner=null;CR.GS.miniIntro=null}
      else CR.loadFloor(f);
      for(const r of CR.GS.run.F.rooms){
        const k=key(r);if(k&&!found[k])found[k]={seed:s,floor:f,id:r.id,kind:r.kind,shape:r.shape||'1x1',gw:r.gw||13,gh:r.gh||7};
      }
      if(found['2x1']&&found['1x2']&&found['2x2']&&found['L']&&found['arcade']&&found['shrine']&&found['challenge']&&found['curse']){
        if(found['closet']||s>40)return found;
      }
    }
  }
  return found;
}"""

GOTO="""(t,opts)=>{
  opts=opts||{};
  window.BOT&&(window.BOT.on=false);
  CR.startRun('toasty',t.seed);const r=CR.GS.run;r.P.god=true;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.banner=null;
  if(t.floor>1)CR.loadFloor(t.floor);
  CR.goto(t.id);CR.GS.banner=null;CR.GS.slide=null;
  r.ents.length=0;r.ebul.length=0;r.room.cleared=true;
  const S=CR.Rsz(r.room),cx=(r.room.center[0]+1)*16+8,cy=(r.room.center[1]+1)*16+8;
  r.P.x=opts.x!=null?opts.x:cx;r.P.y=opts.y!=null?opts.y:cy;r.P.aim=opts.aim||[1,0];r.P.vx=0;r.P.vy=0;
  if(opts.style)CR.setPitStyle(opts.style);
  CR.GS.fx=[];CR.GS.map=!!opts.map;
  if(opts.banner)CR.GS.banner={title:opts.banner[0],sub:opts.banner[1]||'',col:opts.banner[2]||'#ffd400',t:0,dur:opts.banner[3]||80};
  for(let i=0;i<3;i++)CR.step(1);CR.render();
  return {id:r.room.id,kind:r.room.kind,shape:r.room.shape||'1x1',pw:S.pw,ph:S.ph,style:r.room.pitStyle||null,cam:CR.GS.cam};
}"""

async def ctx_page(b,w,h,lefty=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.evaluate("localStorage.clear()")
    save={'v':1,'set':{'fxq':1,'lefty':1 if lefty else 0}}
    await pg.evaluate("(s)=>localStorage.setItem('crypt_save_v1',JSON.stringify(s))",save)
    await pg.reload();await pg.wait_for_timeout(800)
    return ctx,pg,errs

def font(n=14):
    try:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',n)
    except Exception:
        try:return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',n)
        except Exception:return ImageFont.load_default()

def compose(paths,labels,out,cols=2,title=None):
    ims=[Image.open(p).convert('RGB') for p in paths]
    w,h=ims[0].size
    # crop mid band to keep HUD+room
    top,bot=int(h*.04),int(h*.86)
    crops=[im.crop((0,top,w,bot)) for im in ims]
    cw,ch=crops[0].size
    rows=(len(crops)+cols-1)//cols
    gap,lab,head=8,22,28 if title else 8
    canvas=Image.new('RGB',(cols*cw+(cols+1)*gap,head+rows*(ch+lab+gap)+gap),(12,8,16))
    d=ImageDraw.Draw(canvas);f=font(13)
    if title:d.text((gap,6),title,fill=(255,212,0),font=font(16))
    for i,im in enumerate(crops):
        r,c=divmod(i,cols)
        x,y=gap+c*(cw+gap),head+r*(ch+lab+gap)
        d.text((x,y),labels[i],fill=(220,210,190),font=f)
        canvas.paste(im,(x,y+lab))
    canvas.save(out)
    return canvas.size

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        ctx,pg,errs=await ctx_page(b,844,390,False)
        found=await pg.evaluate(FIND)
        print('FOUND',found)
        ev=pg.evaluate

        async def shot(name,t,opts=None,wait=80):
            info=await ev(f"({GOTO})("+repr(t)+","+repr(opts or {})+")")
            # Playwright evaluates python repr of dict with True/False/None badly if we use repr.
            return info

        # Use explicit JS objects, not python repr
        async def go(t, **opts):
            return await ev("""(args)=>{return (%s)(args.t,args.opts)}"""%GOTO, {'t':t,'opts':opts})

        # --- featured 844x390 ---
        if '2x1' in found:
            print('hall',await go(found['2x1'], banner=['THE LONG HALL','ISAAC-STYLE 2x1','#ffd400',90]))
            await pg.wait_for_timeout(80);await pg.screenshot(path=O+'844x390-01-long-hall.png')
        if '2x2' in found:
            t=found['2x2']
            # place near a corner so the camera has to scroll
            print('2x2',await go(t, x=48, y=48, banner=['THE BIG ROOM','CAMERA FOLLOWS','#00f0ff',90]))
            await ev("()=>{const r=CR.GS.run,S=CR.Rsz(r.room);r.P.x=48;r.P.y=48;for(let i=0;i<8;i++){r.P.x=Math.min(S.pw-40,r.P.x+18);CR.v7TickCam(r.room,r.P);CR.step(1)}CR.render()}")
            await pg.wait_for_timeout(80);await pg.screenshot(path=O+'844x390-02-2x2.png')
        if 'L' in found:
            print('L',await go(found['L'], banner=['L-SHAPED CRYPT','THE MISSING SLICE','#ff8a00',90]))
            await pg.wait_for_timeout(80);await pg.screenshot(path=O+'844x390-03-L-room.png')
        # minimap of a floor with mixed shapes — prefer seed that has L + hall
        mmap=found.get('L') or found.get('2x1') or found.get('2x2')
        if mmap:
            print('minimap',await go(mmap, map=True, banner=['THE MAP','REAL ROOM SHAPES','#ffd400',40]))
            await ev("()=>{const F=CR.GS.run.F;for(const r of F.rooms){r.visited=true;r.seen=true}CR.GS.map=true;CR.GS.banner=null;CR.render()}")
            await pg.wait_for_timeout(80);await pg.screenshot(path=O+'844x390-04-minimap-shapes.png')
            await ev("()=>{CR.GS.map=false}")

        # pit style contact: 1x1 with a moat+holes, each style
        styles=['stone','void','grid','butter','coil','magma']
        pit_paths=[]
        await ev("""()=>{
          CR.startRun('toasty',7);const r=CR.GS.run;r.P.god=true;CR.GS.heroIntro=null;CR.GS.banner=null;
          const n=r.F.rooms.find(q=>q.kind=='normal'&&!q.shape||q.shape=='1x1')||r.room;
          CR.goto(n.id);CR.GS.banner=null;r.ents.length=0;r.ebul.length=0;r.room.cleared=true;
          const cells=[];for(let y=0;y<7;y++)for(let x=0;x<13;x++){
            const edge=(x===1||x===11||y===1||y===5),hole=((x+y)%3===0&&x>2&&x<10&&y>1&&y<5);
            const door=(y===3&&(x===0||x===12))||(x===6&&(y===0||y===6));
            if((edge||hole)&&!door)cells.push([x,y]);
          }
          CR.setPits(cells);r.P.x=120;r.P.y=72;r.P.aim=[1,0];
        }""")
        for st in styles:
            await ev("""(st)=>{CR.setPitStyle(st);CR.GS.banner={title:st.toUpperCase()+' PITS',sub:'AUTOTILED EDGES',col:'#ffd400',t:2,dur:80};CR.step(2);CR.render()}""",st)
            path=O+f'_pit-{st}.png'
            await pg.wait_for_timeout(40);await pg.screenshot(path=path)
            pit_paths.append(path)
        compose(pit_paths, [s.upper() for s in styles], O+'844x390-05-pit-styles.png', cols=3, title='PIT STYLES  —  STONE  VOID  GRID  BUTTER  COIL  MAGMA')
        print('pit sheet written')

        # special rooms contact
        specials=[]
        labels=[]
        for k,title,sub,col in [
            ('arcade','TOAST-O-MATIC','GOLD ONLY. NO REAL MONEY.','#ffd400'),
            ('shrine','CRUMB SHRINE','PAY A HEART, TAKE A GIFT.','#ff8a00'),
            ('challenge','CHALLENGE ROOM','SURVIVE THE WAVES.','#ff2045'),
            ('curse','CURSE ROOM','IT BITES. THE LOOT IS BETTER.','#ff2bd6'),
        ]:
            if k not in found: continue
            await go(found[k], banner=[title,sub,col,90])
            path=O+f'_special-{k}.png'
            await pg.wait_for_timeout(60);await pg.screenshot(path=path)
            specials.append(path);labels.append(title)
        if 'super' in found:
            await go(found['super'], banner=['SUPER SECRET','THE HIDDEN SLICE.','#00f0ff',90])
            path=O+'_special-super.png'
            await pg.wait_for_timeout(60);await pg.screenshot(path=path)
            specials.append(path);labels.append('SUPER SECRET')
        if specials:
            compose(specials,labels,O+'844x390-06-special-rooms.png',cols=2,title='NEW SPECIAL ROOMS')
            print('specials written',labels)

        # Toast Lord
        await ev("""()=>{
          CR.startRun('toasty',9);const r=CR.GS.run;r.P.god=true;CR.GS.heroIntro=null;
          const n=r.F.rooms.find(q=>q.kind=='normal')||r.room;CR.goto(n.id);CR.GS.banner=null;
          r.ents.length=0;r.room.cleared=true;r.P.x=120;r.P.y=80;r.P.aim=[1,0];
          CR.giveItem('toaster');CR.giveItem('crust');CR.giveItem('butter');
          CR.GS.banner={title:'TOAST LORD',sub:'TOASTER + CRUST + BUTTER',col:'#ffd400',t:0,dur:120};
          CR.step(4);CR.render();
          return {lord:!!r.P.toastLord,items:Object.keys(r.P.items||{})};
        }""")
        await pg.wait_for_timeout(80);await pg.screenshot(path=O+'844x390-07-toast-lord.png')
        print('toast lord shot')

        print('featured errors',errs[:6])
        await ctx.close()

        # viewports + lefty of the long hall (or L)
        target=found.get('2x1') or found.get('L') or found.get('2x2')
        for w,h,lefty in [(390,844,False),(740,360,False),(1024,600,False),(844,390,True)]:
            tag=f'{w}x{h}'+('-lefty' if lefty else '')
            ctx,pg,errs=await ctx_page(b,w,h,lefty)
            if target:
                await pg.evaluate("""(args)=>{return (%s)(args.t,args.opts)}"""%GOTO, {'t':target,'opts':{'banner':['ROOM SHAPES','V0.7','#ffd400',80]}})
            else:
                await pg.evaluate("()=>{CR.startRun('toasty',11);CR.GS.run.P.god=true;CR.GS.heroIntro=null;CR.step(2);CR.render()}")
            await pg.wait_for_timeout(80);await pg.screenshot(path=O+f'{tag}-01-room-shape.png')
            print(tag,'errors',errs[:4]);await ctx.close()

        await b.close()
    import glob
    for f in glob.glob(O+'_pit-*.png')+glob.glob(O+'_special-*.png'):
        try:os.remove(f)
        except:pass
    print('shots done',sorted(os.listdir(O)))

asyncio.run(main())
