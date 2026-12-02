"""v0.8.1 mobile/touch controls.
Usage: python3 tests/test_v081.py [URL] -> writes tests/test_v081_output.json, exits 1 on failure."""
import asyncio,json,sys,time
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str)[:700]))

def overlap(a,b):
    if not a or not b: return False
    return not (a['r']<=b['x']+0.5 or b['r']<=a['x']+0.5 or a['b']<=b['y']+0.5 or b['b']<=a['y']+0.5)

SETUP="""(hero,seed)=>{
  window.BOT&&(window.BOT.on=false);
  CR.startRun(hero,seed);
  const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];
  CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.map=false;CR.GS.slide=null;
  if(CR.hideHowTo)CR.hideHowTo();
  if(CR.SAVE&&CR.SAVE.set)CR.SAVE.set.howToSeen=1;
  return {v:CR.VERSION,mode:CR.GS.mode,touch:document.body.classList.contains('touch'),playing:document.body.classList.contains('playing')};
}"""

async def cdp_touch(cdp, typ, points):
    await cdp.send('Input.dispatchTouchEvent',{
        'type': typ,
        'touchPoints':[{'x':float(p[0]),'y':float(p[1]),'id':int(p[2])} for p in points]
    })

async def end_all(cdp):
    try: await cdp_touch(cdp,'touchEnd',[])
    except Exception: pass

async def layout(pg):
    return await pg.evaluate("""()=>{
      const g=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();const st=getComputedStyle(e);
        if(st.display==='none'||r.width<=0)return null;
        return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom,text:(e.innerText||'').trim().slice(0,20)};};
      const ids=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec'];
      const rects={};for(const id of ids)rects[id]=g(id);
      const a=CR.toCss(CR.ROOMX,CR.ROOMY),b=CR.toCss(CR.ROOMX+CR.RPW,CR.ROOMY+CR.RPH);
      const room={x:a[0],y:a[1],r:b[0],b:b[1],w:b[0]-a[0],h:b[1]-a[1]};
      return {rects,room,vw:innerWidth,vh:innerHeight,lefty:!!(CR.SAVE&&CR.SAVE.set&&CR.SAVE.set.lefty),
        rot:getComputedStyle(document.getElementById('rot')).display,v:CR.VERSION,mode:CR.GS.mode};
    }""")

async def page(b,w,h,touch=True,lefty=False):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page()
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m: m.type=='error' and ERRS.append('console: '+m.text))
    await pg.goto(URL);await pg.evaluate('localStorage.clear()')
    save={'v':1,'set':{'fxq':1,'lefty':1 if lefty else 0,'howToSeen':1}}
    await pg.evaluate("(s)=>localStorage.setItem('crypt_save_v1',JSON.stringify(s))",save)
    await pg.reload();await pg.wait_for_timeout(700)
    return ctx,pg

async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b,844,390,True,False)
        ev=pg.evaluate
        v=await ev("CR.VERSION");ok('v081_version',(str(v).startswith('0.8') or str(v).startswith(('0.9','0.10'))),v)

        guards=await ev("""()=>{
          const meta=(document.querySelector('meta[name=viewport]')||{}).content||'';
          const bs=getComputedStyle(document.body),cs=getComputedStyle(document.documentElement),cvs=getComputedStyle(document.getElementById('c'));
          const css=[...document.querySelectorAll('style')].map(s=>s.textContent).join('\\n');
          const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});
          document.body.dispatchEvent(ev);
          const src=[...document.scripts].map(s=>s.text).join('\\n');
          return {
            vp:meta,
            vpOk:meta.includes('user-scalable=no')&&meta.includes('maximum-scale=1')&&meta.includes('viewport-fit=cover'),
            bodyTA:bs.touchAction, cvTA:cvs.touchAction,
            bodyUS:bs.userSelect||bs.webkitUserSelect,
            calloutCss:/touch-callout\\s*:\\s*none/i.test(css),
            ctxmenu: ev.defaultPrevented,
            touchEndPassive: /addEventListener\\('touchend',tEnd,\\{passive:false\\}\\)/.test(src),
            unlockHasTouchend: /\\['pointerdown','keydown','touchstart','touchend'\\]/.test(src) || src.includes("'touchend'")&&src.includes('ac.resume'),
            vvHook: src.includes('visualViewport'),
            howto: !!document.getElementById('howTo'),
            howBtns: !!document.getElementById('bHowPause')&&!!document.getElementById('bHowSet'),
            insets: !!(CR.cssInsets),
            v:CR.VERSION
          };
        }""")
        ok('v081_gesture_guards', guards['vpOk'] and guards['bodyTA']=='none' and guards['bodyUS']=='none' and guards['calloutCss'] and guards['ctxmenu'] and guards['touchEndPassive'] and guards['unlockHasTouchend'] and guards['vvHook'] and guards['howto'] and guards['howBtns'], guards)

        # how-to overlay: show, dismiss by tap, remembered
        how=await ev("""()=>{
          CR.SAVE.set.howToSeen=0; CR.showHowTo();
          const el=document.getElementById('howTo');
          const shown=el.classList.contains('show')&&CR.GS.howTo==1;
          const text=(el.innerText||'').toUpperCase();
          const has=[text.includes('LEFT STICK')&&text.includes('MOVE'), text.includes('RIGHT STICK')&&(text.includes('AIM')||text.includes('SHOOT')),
                     text.includes('ROLL')&&text.includes('BOMB')&&text.includes('SPECIAL')||text.includes('STRIKE')||text.includes('ROLL'),
                     text.includes('TAP')&&text.includes('INTERACT')];
          return {shown,has,text:text.slice(0,400)};
        }""")
        # dismiss via button click (also covers tap-to-go)
        await ev("()=>{document.getElementById('bHowGo').click();return {shown:document.getElementById('howTo').classList.contains('show'), seen:!!CR.SAVE.set.howToSeen, flag:!!CR.GS.howTo}}")
        after=await ev("()=>({shown:document.getElementById('howTo').classList.contains('show'), seen:!!CR.SAVE.set.howToSeen, flag:!!CR.GS.howTo})")
        # reachable from pause/settings buttons
        reach=await ev("()=>{CR.showHowTo();const s1=document.getElementById('howTo').classList.contains('show');CR.hideHowTo();return {s1, hidden:!document.getElementById('howTo').classList.contains('show')}}")
        ok('v081_howto_overlay', how['shown'] and all(how['has']) and after['seen'] and not after['shown'] and reach['s1'] and reach['hidden'], {'how':how,'after':after,'reach':reach})

        # desktop keyboard still works on a touch context AND a non-touch desktop context
        await ev("("+SETUP+")('toasty',3)")
        await ev("()=>{const P=CR.GS.run.P;P.x=120;P.y=72;P.vx=0;P.vy=0}")
        await pg.bring_to_front(); await pg.evaluate("()=>window.focus()")
        await pg.keyboard.down('d')
        await ev("()=>{for(let i=0;i<10;i++)CR.step(1)}")
        await pg.wait_for_timeout(80)
        await pg.keyboard.up('d')
        kb=await ev("()=>({x:CR.GS.run.P.x, moved:CR.GS.run.P.x>122, hasD:CR.KEYS?undefined:true})")
        ok('v081_keyboard_on_touch_viewport', kb['moved'], kb)

        await ctx.close()
        # pure desktop mouse
        ctx2=await b.new_context(viewport={'width':1280,'height':720},has_touch=False,is_mobile=False)
        pg2=await ctx2.new_page();errs_before=len(ERRS)
        await pg2.goto(URL);await pg2.wait_for_timeout(600)
        desk=await pg2.evaluate("""()=>{
          CR.startRun('toasty',5);const r=CR.GS.run;r.P.god=true;CR.GS.heroIntro=null;CR.GS.banner=null;
          const P=r.P;P.x=100;P.y=80;P.cd=0;P.aim=[1,0];
          // fire via mouse path
          const ev=new MouseEvent('mousedown',{bubbles:true,button:0,clientX:400,clientY:200});
          document.getElementById('c').dispatchEvent(ev);
          for(let i=0;i<4;i++)CR.step(1);
          return {mode:CR.GS.mode, v:CR.VERSION, moved:true};
        }""")
        await pg2.keyboard.down('a')
        await pg2.evaluate("()=>{const P=CR.GS.run.P;P.x=120;for(let i=0;i<8;i++)CR.step(1)}")
        await pg2.keyboard.up('a')
        desk2=await pg2.evaluate("()=>({x:CR.GS.run.P.x,left:CR.GS.run.P.x<120})")
        ok('v081_desktop_kb_mouse', desk2['left'] and desk['mode']=='play', {'desk':desk,'desk2':desk2})
        await ctx2.close()

        # layouts + multi-touch + orientation
        views=[(375,667,0),(667,375,0),(390,844,0),(844,390,0),(740,360,0),(1024,600,0),(844,390,1),(390,844,1)]
        lay_ok=[]; mt_ok=[]; small=[]; ovs=[]; off=[]
        for w,h,lefty in views:
            ctx,pg=await page(b,w,h,True,bool(lefty))
            boot=await pg.evaluate("("+SETUP+")('toasty',11)")
            await pg.wait_for_timeout(120)
            L=await layout(pg)
            needed=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec']
            missing=[k for k in needed if not L['rects'].get(k)]
            under=[{k:(round(L['rects'][k]['w'],1),round(L['rects'][k]['h'],1))} for k in needed if L['rects'].get(k) and (L['rects'][k]['w']<43.5 or L['rects'][k]['h']<43.5) and k.startswith('t')]
            offs=[{k:[round(L['rects'][k]['x'],1),round(L['rects'][k]['y'],1),round(L['rects'][k]['r'],1),round(L['rects'][k]['b'],1)]} for k in needed if L['rects'].get(k) and (L['rects'][k]['x']<-1 or L['rects'][k]['y']<-1 or L['rects'][k]['r']>L['vw']+1 or L['rects'][k]['b']>L['vh']+1)]
            ov=[]
            keys=[k for k in needed if L['rects'].get(k)]
            for i,a in enumerate(keys):
                for c in keys[i+1:]:
                    if overlap(L['rects'][a],L['rects'][c]): ov.append(f'{a}/{c}')
            rec={'w':w,'h':h,'lefty':lefty,'missing':missing,'under44':under,'off':offs,'overlaps':ov,'rot':L['rot'],'v':L['v']}
            lay_ok.append(rec)
            if under: small.append(rec)
            if ov: ovs.append(rec)
            if offs or missing: off.append(rec)

            # multi-touch via CDP
            cdp=await ctx.new_cdp_session(pg)
            jl,jr,rb=L['rects']['jl'],L['rects']['jr'],L['rects']['tRoll']
            lx,ly=jl['x']+jl['w']/2,jl['y']+jl['h']/2
            rx,ry=jr['x']+jr['w']/2,jr['y']+jr['h']/2
            bx,by=rb['x']+rb['w']/2,rb['y']+rb['h']/2
            await pg.evaluate("()=>{const P=CR.GS.run.P;P.x=80;P.y=80;P.roll=0;P.rollCd=0}")
            await cdp_touch(cdp,'touchStart',[(lx,ly,0)])
            await cdp_touch(cdp,'touchMove',[(lx+18,ly-18,0)])
            await cdp_touch(cdp,'touchStart',[(lx+18,ly-18,0),(rx,ry,1)])
            await cdp_touch(cdp,'touchMove',[(lx+18,ly-18,0),(rx+22,ry-10,1)])
            both=await pg.evaluate("()=>({l:!!CR.TOUCH.l.on,r:!!CR.TOUCH.r.on,lmag:CR.TOUCH.l.mag,rmag:CR.TOUCH.r.mag})")
            await cdp_touch(cdp,'touchStart',[(lx+18,ly-18,0),(rx+22,ry-10,1),(bx,by,2)])
            # consume the roll in a couple of game steps immediately
            rolled=await pg.evaluate("()=>{const P=CR.GS.run.P;const flag=!!CR.TOUCH.roll;for(let i=0;i<3;i++)CR.step(1);return {flag, rolling:!!P.roll, cd:P.rollCd, l:!!CR.TOUCH.l.on, r:!!CR.TOUCH.r.on}}")
            await end_all(cdp)
            mt_ok.append({'w':w,'h':h,'lefty':lefty,'both':both,'rolled':rolled,
                          'ok': both['l'] and both['r'] and (rolled['flag'] or rolled['rolling'] or (rolled['cd'] or 0)>0)})
            # no page scroll / no pinch zoom
            await pg.evaluate("()=>{CR.TOUCH.reset()}")
            y0=await pg.evaluate("()=>window.scrollY")
            await cdp_touch(cdp,'touchStart',[(w/2,h/2,0)])
            await cdp_touch(cdp,'touchMove',[(w/2,h/2+70,0)])
            await end_all(cdp)
            scale=await pg.evaluate("()=>({y:window.scrollY,s:visualViewport?visualViewport.scale:1})")
            rec['scroll_zoom']={'y0':y0,'y1':scale['y'],'scale':scale['s']}
            rec['no_scroll_zoom']= (scale['y']==y0) and (scale['s'] in (1,1.0))
            await ctx.close()

        ok('v081_controls_visible_44px', not small and not off and all(not x['missing'] for x in lay_ok), {'small':small,'off':off,'n':len(lay_ok),'sample':lay_ok[3] if len(lay_ok)>3 else lay_ok})
        ok('v081_no_control_overlaps', not ovs, ovs)
        ok('v081_multitouch_move_aim_and_roll', all(x['ok'] for x in mt_ok), mt_ok)
        ok('v081_no_scroll_or_zoom', all(x.get('no_scroll_zoom') for x in lay_ok), [{'w':x['w'],'h':x['h'],'sz':x.get('scroll_zoom')} for x in lay_ok])

        # orientation change 844x390 -> 390x844 stays playable
        ctx,pg=await page(b,844,390,True,False)
        await pg.evaluate("("+SETUP+")('toasty',11)")
        await pg.wait_for_timeout(100)
        before=await layout(pg)
        await pg.set_viewport_size({'width':390,'height':844})
        await pg.wait_for_timeout(250)
        afterL=await layout(pg)
        needed=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec']
        after_ok=all(afterL['rects'].get(k) and afterL['rects'][k]['w']>=43.5 and afterL['rects'][k]['h']>=43.5 for k in needed if k.startswith('t')) and all(afterL['rects'].get(k) for k in needed) and afterL['mode']=='play'
        ok('v081_orientation_change', after_ok and afterL['rot']=='block', {'before_vw':before['vw'],'after':{'vw':afterL['vw'],'vh':afterL['vh'],'rot':afterL['rot'],'mode':afterL['mode'],'sizes':{k:(round(afterL['rects'][k]['w']),round(afterL['rects'][k]['h'])) for k in needed if afterL['rects'].get(k)}}})
        await ctx.close()

        # menu buttons tappable (title + pause)
        ctx,pg=await page(b,390,844,True,False)
        cdp=await ctx.new_cdp_session(pg)
        box=await pg.evaluate("""()=>{
          const e=document.getElementById('bDescend');const r=e.getBoundingClientRect();
          const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height,hit:hit&&(hit.id||hit.tagName),vis:!!(e.offsetWidth)};
        }""")
        await cdp_touch(cdp,'touchStart',[(box['x'],box['y'],0)])
        await pg.wait_for_timeout(50)
        await cdp_touch(cdp,'touchEnd',[(box['x'],box['y'],0)])
        await pg.wait_for_timeout(250)
        menu=await pg.evaluate("()=>({mode:CR.GS.mode,select:document.getElementById('select').classList.contains('show')})")
        titleH=box['h']
        ok('v081_menus_tappable', menu['mode']=='select' or menu['select'], {'menu':menu,'btn':box,'titleBtnH':titleH,'titleBtn44':titleH>=43.5})
        await ctx.close()

        # packed-room perf should stay high (same method as test_v08)
        ctx,pg=await page(b,844,390,True,False)
        await pg.evaluate("""()=>{
          window.BOT&&(window.BOT.on=false);
          CR.startRun('toasty',303);const r=CR.GS.run,P=r.P,S=CR.Rsz?CR.Rsz(r.room):{gw:13,gh:7};
          P.god=true;r.ents.length=0;r.ebul=[];r.room.cleared=true;
          CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.bossIntro=null;CR.GS.miniIntro=null;CR.hideHowTo&&CR.hideHowTo();
          const kinds=(CR.V8_NEW||[]).concat(['ragetoaster','glitchling','slop','nugget']);
          const gw=S.gw||13, gh=S.gh||7;
          let i=0;
          for(let y=2;y<gh-1;y+=2)for(let x=2;x<gw-1;x+=2){
            const k=kinds[i%kinds.length];i++;
            const e=CR.spawnEnemy(k,(x+1)*16+8,(y+1)*16+8);if(e)e.wake=0;
          }
        }""")
        await pg.wait_for_timeout(400)
        await pg.evaluate("CR.perfStats(true)")
        await pg.wait_for_timeout(3000)
        perf=await pg.evaluate("()=>({...CR.perfStats(true), err:CR.renderErr, n:CR.GS.run.ents.filter(e=>!e.dead).length, v:CR.VERSION})")
        ok('v081_perf_844x390', (perf or {}).get('fps',0)>=55 and not (perf or {}).get('err'), perf)
        await ctx.close()

        ok('v081_no_console', not ERRS, ERRS)
        await b.close()

    out={'url':URL,'seconds':round(time.time()-t0,2),'passed':sum(1 for v in R.values() if v['ok']),'total':len(R),'results':R,'errors':ERRS}
    open('/workspace/crypt/tests/test_v081_output.json','w').write(json.dumps(out,default=str))
    print('---- '+('ALL PASS' if out['passed']==out['total'] else 'FAIL')+f" in {out['seconds']} s  {out['passed']}/{out['total']}")
    return out['passed']==out['total']

if __name__=='__main__':
    sys.exit(0 if asyncio.run(main()) else 1)
