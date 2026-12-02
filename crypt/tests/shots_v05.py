"""v0.5 screenshots -> shots/v0.5/ (844x390 pit, trap, each mini, contact sheet; plus other viewports)."""
import asyncio,os,sys
from playwright.async_api import async_playwright
try:
    from PIL import Image,ImageDraw,ImageFont
    PIL=True
except Exception:
    PIL=False
URL='http://127.0.0.1:8931/index.html'
BOT=open('/workspace/crypt/tests/bot.js').read()
O='/workspace/crypt/shots/v0.5/'
os.makedirs(O,exist_ok=True)
STAGE="""(h,seed,terr,props,start)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,seed);const r=CR.GS.run;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;
 if(!start){const R=r.F.rooms.find(q=>q.kind=='normal')||r.room;R.grid.fill(0);R.spawns=[];R.pickups=[];R.props=[];R.terrain=[];R.lore=null;R.pits=new Uint8Array(91);R.traps=[];R.tl=null;CR.goto(R.id);CR.GS.banner=null}
 r.ents.length=0;r.ebul.length=0;r.room.cleared=true;CR.setTerrain(terr||[]);CR.addProps(props||[]);if(CR.setPits)CR.setPits([]);if(CR.addTraps)CR.addTraps([]);r.P.x=40;r.P.y=88;r.P.aim=[1,0];return true}"""
MINIS=['cyborg','stogie','hive','facet','pyrite','flame','poly','winged','totem','mirror','scream','quartz']
async def shoot(b,w,h,lefty=False,full=False):
    tag=f'{w}x{h}'+('-lefty' if lefty else '')
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(URL);await pg.evaluate("localStorage.clear()")
    if lefty:await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1}}))")
    await pg.reload();await pg.wait_for_timeout(1000);await pg.evaluate(BOT)
    n=[0]
    async def snap(name,wait=0):
        if wait:await pg.wait_for_timeout(wait)
        n[0]+=1
        path=O+f'{tag}-{n[0]:02d}-{name}.png'
        await pg.screenshot(path=path)
        return path
    ev=pg.evaluate
    async def stage(*a):
        await ev(f"([h,s,t,p,st])=>({STAGE})(h,s,t,p,st)",[a[0],a[1],a[2] if len(a)>2 and a[2] else [],a[3] if len(a)>3 and a[3] else [],a[4] if len(a)>4 else False])
    # pit room
    await stage('toasty',11)
    await ev("""()=>{CR.setPits([[2,1],[3,1],[4,1],[8,1],[9,1],[10,1],[2,5],[3,5],[4,5],[8,5],[9,5],[10,5],[2,2],[10,2],[2,4],[10,4]]);
      const P=CR.GS.run.P;P.x=56;P.y=88;P.aim=[1,0];const e=CR.spawnEnemy('slop',180,70);e.wake=40}""")
    await snap('pit-room',400)
    # trap room
    await stage('toasty',12)
    await ev("""()=>{CR.addTraps([['spike',3,2],['spike',5,2],['slick',7,4],['zap',9,2],['plate',4,5],['turret',12,3,'w'],{k:'wheel',x:2,y:5,len:6,axis:'h'}]);
      const r=CR.GS.run;r.room.tl.forEach(t=>{if(t.k=='spike'){t.st='tell';t.stt=12}if(t.k=='zap'){t.st='on';t.on=1}});
      const P=r.P;P.x=40;P.y=80;const e=CR.spawnEnemy('replyguy',150,90);e.wake=0}""")
    await snap('trap-room',500)
    # each mini in a fight pose
    paths={}
    if full or tag=='844x390':
        for mid in MINIS:
            await stage('toasty',20)
            await ev("""(id)=>{const r=CR.GS.run,P=r.P;P.x=48;P.y=100;P.aim=[1,0];r.ents.length=0;
              const e=CR.spawnMini(id,150,78);const pack=r.ents.filter(x=>x.mini);
              for(const m of pack){m.st=id=='scream'?'scream':id=='quartz'?'shards':(CR.MINIS[id].pats[0]||'idle');m.stt=0;m.cd=999;m.wake=0;m.ph=1;m.face=-1}
              CR.GS.banner={title:CR.MINIS[id].name,sub:CR.MINIS[id].sub,col:CR.MINIS[id].col,t:20,dur:200};
              CR.GS.heroIntro=null;CR.GS.miniIntro=null}""",mid)
            await pg.wait_for_timeout(200);CR_step=await ev("()=>{for(let i=0;i<8;i++)CR.step(1);return true}")
            paths[mid]=await snap('mini-'+mid,250)
        # contact sheet via in-engine lineup
        await ev("()=>{CR.showMiniSheet()}")
        await snap('mini-lineup',200)
        await ev("()=>{CR.hideMiniSheet()}")
    print(tag,'errors',errs[:4]);await ctx.close();return paths
async def sheet(paths):
    if not PIL or not paths:return
    imgs=[]
    for mid in MINIS:
        p=paths.get(mid)
        if p and os.path.exists(p):imgs.append((mid,Image.open(p)))
    if not imgs:return
    w,h=844,220
    cols,rows=4,3
    canvas=Image.new('RGB',(cols*w,rows*h+28),(10,6,20))
    d=ImageDraw.Draw(canvas)
    d.text((16,6),"MR. TOASTY'S CRYPT - THE SKULL COLLECTION",fill=(255,212,0))
    for i,(mid,im) in enumerate(imgs):
        im=im.convert('RGB')
        # crop to room-ish
        tw,th=im.size
        crop=im.crop((0,int(th*.08),tw,int(th*.08)+int(th*.55))) if th>200 else im
        crop=crop.resize((w,h-8))
        x=(i%cols)*w;y=24+(i//cols)*h
        canvas.paste(crop,(x,y))
        name=mid.upper()
        d.text((x+8,y+8),name,fill=(255,180,220))
    out=O+'contact-sheet-minis.png'
    canvas.save(out)
    print('contact sheet',out,canvas.size)
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        paths=await shoot(b,844,390,full=True)
        for (w,h) in [(390,844),(740,360),(1024,600)]:await shoot(b,w,h)
        await shoot(b,844,390,lefty=True)
        await sheet(paths)
        await b.close()
asyncio.run(main())
