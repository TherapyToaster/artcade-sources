"""v0.6 screenshots -> shots/v0.6/ (NFT wall art, explosion+smoke, hub gallery, before/after, viewports + lefty)."""
import asyncio,os,sys
from playwright.async_api import async_playwright
URL=os.environ.get('CRYPT_URL','http://127.0.0.1:8931/index.html')
URL5=os.environ.get('CRYPT_URL_V5','http://127.0.0.1:8932/index.html')
O='/workspace/crypt/shots/v0.6/'
os.makedirs(O,exist_ok=True)
STAGE="""(h,seed,terr,props,start)=>{window.BOT&&(window.BOT.on=false);CR.startRun(h,seed);const r=CR.GS.run;r.P.god=true;CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;
 if(!start){const R=r.F.rooms.filter(q=>!q.hidden).sort((a,b)=>(b.art?b.art.length:0)-(a.art?a.art.length:0))[0]||r.F.rooms.find(q=>q.kind=='normal')||r.room;CR.goto(R.id);CR.GS.banner=null}
 r.ents.length=0;r.ebul.length=0;r.room.cleared=true;CR.setTerrain(terr||[]);CR.addProps(props||[]);if(CR.setPits)CR.setPits([]);if(CR.addTraps)CR.addTraps([]);r.P.x=48;r.P.y=100;r.P.aim=[1,0];CR.GS.fx=[];return true}"""

async def ctx_page(b,w,h,url,lefty=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=2)
    pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.goto(url);await pg.evaluate("localStorage.clear()")
    if lefty:await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1,fxq:1}}))")
    else:await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{fxq:1}}))")
    await pg.reload();await pg.wait_for_timeout(900)
    return ctx,pg,errs

async def wait_nft(pg):
    try:
        await pg.wait_for_function("()=>window.CR&&CR.NFT_READY",timeout=3000)
    except Exception:
        pass

async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader'])
        # ---- 844x390 featured shots + other viewports ----
        for w,h,lefty,full in [(844,390,False,True),(390,844,False,False),(740,360,False,False),(1024,600,False,False),(844,390,True,False)]:
            tag=f'{w}x{h}'+('-lefty' if lefty else '')
            ctx,pg,errs=await ctx_page(b,w,h,URL,lefty)
            await wait_nft(pg)
            ev=pg.evaluate
            await ev(f"({STAGE})('toasty',21,[],[],false)")
            await ev("()=>{const P=CR.GS.run.P;P.x=56;P.y=104;P.aim=[1,0];CR.step(2);CR.render()}")
            await pg.screenshot(path=O+f'{tag}-01-nft-wall.png')
            if full:
                # composed gallery wall
                await ev("""()=>{CR.setArt([
                    {id:'portrait',x:20,y:2,w:20,h:18,wall:'n',frame:'gold',tilt:-.06,torn:0,flip:0,tint:null,anim:1},
                    {id:'pop-tl',x:48,y:3,w:18,h:16,wall:'n',frame:'wood',tilt:0,torn:0,flip:0,tint:null,anim:0},
                    {id:'red-zoom',x:72,y:2,w:22,h:18,wall:'n',frame:'iron',tilt:.08,torn:1,flip:0,tint:null,anim:0},
                    {id:'neon',x:162,y:3,w:20,h:16,wall:'n',frame:'chrome',tilt:0,torn:0,flip:0,tint:'glitch',anim:1},
                    {id:'thermal',x:188,y:2,w:18,h:18,wall:'n',frame:'tape',tilt:-.04,torn:0,flip:0,tint:null,anim:0},
                    {id:'vcr',x:212,y:3,w:16,h:16,wall:'n',frame:'wood',tilt:.05,torn:0,flip:0,tint:null,anim:1},
                    {id:'toasty75-toast',x:4,y:36,w:12,h:20,wall:'w',frame:'gold',tilt:0,torn:0,flip:0,tint:null,anim:0}
                ]);const P=CR.GS.run.P;P.x=70;P.y=110;CR.step(4);CR.render()}""")
                await pg.screenshot(path=O+'844x390-02-nft-gallery-wall.png')
                # explosion + smoke
                await ev("""()=>{const r=CR.GS.run,P=r.P;P.x=64;P.y=100;CR.setFxq(1);CR.GS.fx=[];
                  CR.explode(130,78,32,10,'barrel');CR.explode(148,92,24,8,'barrel');
                  CR.v6Smoke(130,80,{n:16,life:90,col:'#8a8494',vy:-.3,spread:16,s:3});
                  CR.v6Ember(130,80,12);for(let i=0;i<10;i++)CR.step(1);CR.render()}""")
                await pg.wait_for_timeout(80)
                await pg.screenshot(path=O+'844x390-03-explosion-smoke.png')
                # hub gallery
                await ev("()=>{CR.enterHub();const P=CR.GS.hub.P;P.x=120;P.y=80;CR.GS.banner=null;for(let i=0;i<8;i++)CR.step(1);CR.render()}")
                await pg.wait_for_timeout(200)
                await pg.screenshot(path=O+'844x390-04-hub-gallery.png')
            print(tag,'errors',errs[:4]);await ctx.close()

        # ---- before / after same room (seed 21, first best art room in v0.6; same id in v0.5) ----
        ctx,pg,errs=await ctx_page(b,844,390,URL,False)
        await wait_nft(pg)
        info=await pg.evaluate("""()=>{CR.startRun('toasty',21);CR.GS.heroIntro=null;CR.GS.banner=null;const F=CR.GS.run.F;
          const R=F.rooms.filter(q=>!q.hidden).sort((a,b)=>(b.art?b.art.length:0)-(a.art?a.art.length:0))[0];
          CR.goto(R.id);CR.GS.banner=null;const r=CR.GS.run;r.ents.length=0;r.ebul.length=0;r.room.cleared=true;r.P.god=true;r.P.x=56;r.P.y=104;r.P.aim=[1,0];
          for(let i=0;i<4;i++)CR.step(1);CR.render();return {id:R.id,kind:R.kind,art:(R.art||[]).length,v:CR.VERSION}}""")
        await pg.screenshot(path=O+'after-v06-same-room.png')
        print('v0.6 room',info)
        await ctx.close()

        ctx,pg,errs=await ctx_page(b,844,390,URL5,False)
        v5=await pg.evaluate("""(id)=>{CR.startRun('toasty',21);CR.GS.heroIntro=null;CR.GS.banner=null;
          CR.goto(id);CR.GS.banner=null;const r=CR.GS.run;r.ents.length=0;r.ebul.length=0;r.room.cleared=true;r.P.god=true;r.P.x=56;r.P.y=104;r.P.aim=[1,0];
          for(let i=0;i<4;i++)CR.step(1);CR.render();return {id:r.room.id,kind:r.room.kind,v:CR.VERSION}}""",info['id'])
        await pg.screenshot(path=O+'before-v05-same-room.png')
        print('v0.5 room',v5, 'errors',errs[:4])
        await ctx.close()

        # compose before/after side by side
        try:
            from PIL import Image,ImageDraw,ImageFont
            a=Image.open(O+'before-v05-same-room.png').convert('RGB')
            bimg=Image.open(O+'after-v06-same-room.png').convert('RGB')
            w,h=a.size
            # crop similar mid band
            ca=a.crop((0,int(h*.06),w,int(h*.72))); cb=bimg.crop((0,int(h*.06),w,int(h*.72)))
            gap=8; lab=28
            canvas=Image.new('RGB',(ca.width*2+gap+16,ca.height+lab+16),(12,8,16))
            d=ImageDraw.Draw(canvas)
            try:font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 14)
            except:font=ImageFont.load_default()
            d.text((8,6),'v0.5  (same seed + room)',fill=(200,190,170),font=font)
            d.text((ca.width+gap+8,6),'v0.6  NFT walls + atmosphere',fill=(255,212,0),font=font)
            canvas.paste(ca,(8,lab));canvas.paste(cb,(8+ca.width+gap,lab))
            canvas.save(O+'before-after-same-room.png')
            print('wrote before-after',canvas.size)
        except Exception as e:
            print('compose failed',e)
        await b.close()
    print('shots done',sorted(os.listdir(O)))
asyncio.run(main())
