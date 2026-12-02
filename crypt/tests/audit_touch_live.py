"""Audit LIVE Crypt v0.8.0 touch controls with real CDP touch events."""
import asyncio,json,os,time
from playwright.async_api import async_playwright

URL=os.environ.get('CRYPT_URL','https://therapytoaster.github.io/tt-live/crypt/?cb=%d'%int(time.time()))
OUT='/workspace/crypt/shots/v0.8.1'
os.makedirs(OUT,exist_ok=True)
VIEWS=[
  (375,667,False,'portrait-iphone8'),
  (667,375,False,'landscape-iphone8'),
  (390,844,False,'portrait-14'),
  (844,390,False,'landscape-14'),
  (740,360,False,'landscape-740'),
  (1024,600,False,'landscape-1024'),
  (844,390,True,'landscape-14-lefty'),
  (390,844,True,'portrait-14-lefty'),
]

SETUP="""(hero,seed)=>{
  window.BOT&&(window.BOT.on=false);
  CR.startRun(hero,seed);
  const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];
  CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.map=false;CR.GS.slide=null;
  return {mode:CR.GS.mode,playing:document.body.classList.contains('playing'),touch:document.body.classList.contains('touch'),v:CR.VERSION};
}"""

CSS_PROBE="""()=>{
  const cs=getComputedStyle(document.documentElement);
  const bs=getComputedStyle(document.body);
  const ccs=getComputedStyle(document.getElementById('c'));
  const meta=document.querySelector('meta[name=viewport]');
  const ids=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec','tc','rot','title','tHint'];
  const els={};
  for(const id of ids){
    const el=document.getElementById(id);
    if(!el){els[id]=null;continue}
    const r=el.getBoundingClientRect();
    const st=getComputedStyle(el);
    els[id]={
      display:st.display,visibility:st.visibility,opacity:parseFloat(st.opacity||'1'),
      w:r.width,h:r.height,x:r.x,y:r.y,r:r.right,b:r.bottom,
      font:st.fontSize, ta:st.touchAction, pe:st.pointerEvents,
      text: (el.innerText||el.textContent||'').trim().slice(0,40)
    };
  }
  const pad={
    t:cs.getPropertyValue('env(safe-area-inset-top)') || getComputedStyle(document.body).paddingTop,
  };
  // read used safe-area by checking computed top/left of pause
  return {
    v: (window.CR&&CR.VERSION)||null,
    vp: meta&&meta.content,
    htmlTA: cs.touchAction, bodyTA: bs.touchAction,
    htmlUS: cs.webkitUserSelect||cs.userSelect, bodyUS: bs.webkitUserSelect||bs.userSelect,
    callout: cs.webkitTouchCallout||bs.webkitTouchCallout||null,
    canvasTA: ccs.touchAction, canvasUS: ccs.webkitUserSelect||ccs.userSelect,
    overflow: {html:cs.overflow, body:bs.overflow, ox:document.documentElement.scrollWidth, oy:document.documentElement.scrollHeight, sw:innerWidth, sh:innerHeight},
    vv: visualViewport?{w:visualViewport.width,h:visualViewport.height,sx:visualViewport.scale,off:visualViewport.offsetTop}:null,
    cw: innerWidth, ch: innerHeight, dpr: devicePixelRatio,
    bodyClass: document.body.className,
    mode: window.CR&&CR.GS&&CR.GS.mode,
    isTouch: window.IS_TOUCH,
    maxTP: navigator.maxTouchPoints,
    hasHowto: !!document.getElementById('howTo') || !!document.getElementById('tHow') || !!(window.CR&&CR.SAVE&&CR.SAVE.set&&CR.SAVE.set.seenHow),
    saveKeys: window.CR&&CR.SAVE&&Object.keys(CR.SAVE.set||{}),
    els
  };
}"""

LISTENERS="""()=>{
  const evs=['touchstart','touchmove','touchend','touchcancel','contextmenu','gesturestart','gesturechange','wheel'];
  // we cannot enumerate listeners; inspect source flags via experimental hooks
  const flags={
    audioEvents: true,
    // check if document-level contextmenu is prevented by dispatching a dummy
  };
  const vvHas = !!(visualViewport && visualViewport.onresize!==undefined);
  return {vvHas, orient: screen.orientation && screen.orientation.type, angle: screen.orientation && screen.orientation.angle};
}"""

def overlap(a,b):
    if not a or not b: return False
    return not (a['r']<=b['x'] or b['r']<=a['x'] or a['b']<=b['y'] or b['b']<=a['y'])

def area(r):
    return max(0,r['w'])*max(0,r['h']) if r else 0

async def cdp_touches(cdp, typ, points):
    await cdp.send('Input.dispatchTouchEvent',{
        'type': typ,
        'touchPoints':[{'x':p[0],'y':p[1],'id':p[2] if len(p)>2 else i} for i,p in enumerate(points)]
    })

async def measure_layout(pg):
    return await pg.evaluate("""()=>{
      const g=id=>{const e=document.getElementById(id);if(!e)return null;const r=e.getBoundingClientRect();
        const st=getComputedStyle(e);
        if(st.display==='none'||st.visibility==='hidden')return null;
        return {x:r.x,y:r.y,w:r.width,h:r.height,r:r.right,b:r.bottom,visible:st.display!=='none' && r.width>0 && r.height>0,op:+st.opacity,text:(e.innerText||'').trim().slice(0,24)};
      };
      const ids=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec','rot'];
      const rects={};for(const id of ids)rects[id]=g(id);
      const room = (typeof CR!=='undefined' && CR.toCss && CR.ROOMX!=null)?(()=>{
        const a=CR.toCss(CR.ROOMX, CR.ROOMY), b=CR.toCss(CR.ROOMX+(CR.RPW||240), CR.ROOMY+(CR.RPH||144));
        return {x:a[0],y:a[1],w:b[0]-a[0],h:b[1]-a[1],r:b[0],b:b[1]};
      })():null;
      const hud = (CR.GS && CR.hudLayout)?null:null;
      return {rects, room, vw:innerWidth, vh:innerHeight, lefty: !!(CR.SAVE&&CR.SAVE.set&&CR.SAVE.set.lefty),
        rotShown: !!(rects.rot && getComputedStyle(document.getElementById('rot')).display!=='none'),
        playing: document.body.classList.contains('playing'),
        touch: document.body.classList.contains('touch'),
        mode: CR.GS&&CR.GS.mode};
    }""")

def layout_issues(L, tag):
    issues=[]
    R=L['rects']
    needed=['jl','jr','tPause','tMap','tRoll','tBlank','tBomb','tSpec']
    missing=[k for k in needed if not R.get(k) or not R[k].get('visible')]
    if missing: issues.append(('missing_or_hidden', missing))
    small=[]
    for k in needed:
        r=R.get(k)
        if not r: continue
        # joysticks are visual rings, not tap targets in the 44px sense (they are drag zones),
        # but buttons must be >=44
        if k.startswith('t') and (r['w']<44-0.5 or r['h']<44-0.5):
            small.append({k: (round(r['w'],1), round(r['h'],1))})
    if small: issues.append(('below_44css', small))
    # on screen
    off=[]
    for k,r in R.items():
        if not r: continue
        if r['x']< -1 or r['y']< -1 or r['r']>L['vw']+1 or r['b']>L['vh']+1:
            off.append({k: [round(r['x'],1),round(r['y'],1),round(r['r'],1),round(r['b'],1)]})
    if off: issues.append(('offscreen', off))
    # overlaps between controls
    keys=[k for k in needed if R.get(k)]
    ovs=[]
    for i,a in enumerate(keys):
        for b in keys[i+1:]:
            if overlap(R[a],R[b]):
                ovs.append(f'{a}/{b}')
    if ovs: issues.append(('control_overlaps', ovs))
    # buttons vs room (informational)
    room_hit=[]
    if L.get('room'):
        for k in needed:
            if R.get(k) and overlap(R[k], L['room']):
                room_hit.append(k)
    if room_hit: issues.append(('over_room', room_hit))
    # bottom safe-ish: within 8px of bottom edge is risky for home indicator
    edge=[]
    for k in needed:
        r=R.get(k)
        if not r: continue
        if r['b'] > L['vh']-12: edge.append({'id':k,'edge':'bottom','gap':round(L['vh']-r['b'],1)})
        if r['y'] < 12 and k not in ('tPause','tMap','rot'): edge.append({'id':k,'edge':'top','gap':round(r['y'],1)})
        if r['x'] < 8: edge.append({'id':k,'edge':'left','gap':round(r['x'],1)})
        if r['r'] > L['vw']-8: edge.append({'id':k,'edge':'right','gap':round(L['vw']-r['r'],1)})
    if edge: issues.append(('tight_to_edge', edge))
    return issues

async def main():
    report={'url':URL,'when':time.strftime('%Y-%m-%d %I:%M:%S %p %Z'),'views':[],'global':{},'broken':[],'fine':[]}
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        # ---- global CSS / policy on first title page ----
        ctx=await b.new_context(viewport={'width':844,'height':390},is_mobile=True,has_touch=True,device_scale_factor=2,
                                user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
        pg=await ctx.new_page()
        await pg.goto(URL, wait_until='domcontentloaded', timeout=60000)
        await pg.wait_for_timeout(1200)
        g=await pg.evaluate(CSS_PROBE)
        lis=await pg.evaluate(LISTENERS)
        # source-level flags we can read from the page
        srcflags=await pg.evaluate("""()=>{
          const html=document.documentElement.outerHTML.slice(0,8000);
          return {
            viewport: (document.querySelector('meta[name=viewport]')||{}).content,
            hasCalloutCss: /touch-callout/.test(document.documentElement.innerHTML+document.body.innerHTML) || /touch-callout/.test([...document.styleSheets].map(s=>{try{return [...s.cssRules].map(r=>r.cssText).join('')}catch(e){return ''}}).join('')),
            hasTouchEndInSrc: /touchend/.test(html),
            howtoDom: !!document.getElementById('howTo')||!!document.getElementById('tHowTo')||!!document.getElementById('howto'),
            versionMeta: (document.querySelector('meta[name=crypt-version]')||{}).content,
          };
        }""")
        # inspect event listener options by wrapping? check getEventListeners not available.
        # Dispatch contextmenu on body (not canvas) and see if default is prevented
        ctxmenu=await pg.evaluate("""()=>{
          let prevented=false, reached=false;
          const ev=new MouseEvent('contextmenu',{bubbles:true,cancelable:true,clientX:40,clientY:40});
          const orig=Event.prototype.preventDefault;
          // listen at window
          const h=e=>{reached=true;prevented=e.defaultPrevented};
          window.addEventListener('contextmenu',h,true);
          document.body.dispatchEvent(ev);
          window.removeEventListener('contextmenu',h,true);
          // also on a text node / hint
          const hint=document.getElementById('tHint');
          let hintPrev=null;
          if(hint){
            const ev2=new MouseEvent('contextmenu',{bubbles:true,cancelable:true});
            hint.dispatchEvent(ev2);
            hintPrev=ev2.defaultPrevented;
          }
          return {bodyReached:reached, bodyPrevented: ev.defaultPrevented, hintPrevented:hintPrev};
        }""")
        # visualViewport hook present?
        vvhook=await pg.evaluate("()=>!!(window._vvHook || (visualViewport && visualViewport.addEventListener))")
        # selection / callout styles on buttons and canvas
        styles=await pg.evaluate("""()=>{
          const take=el=>{const s=getComputedStyle(el);return {ta:s.touchAction,us:s.userSelect,wus:s.webkitUserSelect,call:s.webkitTouchCallout,ws:s.webkitUserSelect}};
          return {html:take(document.documentElement),body:take(document.body),cv:take(document.getElementById('c')),
            btn:take(document.getElementById('bDescend')), hint:take(document.getElementById('tHint')||document.body)};
        }""")
        report['global']={'css':g,'listeners':lis,'src':srcflags,'contextmenu':ctxmenu,'styles':styles,'v':g.get('v')}

        # title menu: CDP tap Descend
        box=await pg.evaluate("()=>{const e=document.getElementById('bDescend');const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,w:r.width,h:r.height}}")
        cdp=await ctx.new_cdp_session(pg)
        await cdp_touches(cdp,'touchStart',[(box['x'],box['y'],0)])
        await pg.wait_for_timeout(40)
        await cdp_touches(cdp,'touchEnd',[])
        await pg.wait_for_timeout(400)
        after=await pg.evaluate("()=>({mode:CR.GS.mode, titleShow:document.getElementById('title').classList.contains('show'), selectShow:document.getElementById('select').classList.contains('show')})")
        report['global']['cdp_tap_descend']={'btn':box,'after':after,'worked': after['mode']=='select' or after.get('selectShow')}

        # audio unlock: after that tap, what's AU state?
        audio=await pg.evaluate("()=>({has:!!(window.AU&&AU.ac), state: window.AU&&AU.ac&&AU.ac.state})")
        report['global']['audio_after_cdp_tap']=audio

        # typable / selectable?
        sel=await pg.evaluate("""()=>{
          const ev=new Event('selectstart',{bubbles:true,cancelable:true});
          document.body.dispatchEvent(ev);
          return {selectStartPrevented: ev.defaultPrevented, userSelect:getComputedStyle(document.body).userSelect};
        }""")
        report['global']['selection']=sel

        await ctx.close()

        # ---- per-viewport play layout + multi-touch ----
        for w,h,lefty,tag in VIEWS:
            dpr=3 if h>=800 or w>=800 else 2
            ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=True,has_touch=True,device_scale_factor=dpr,
                                    user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1')
            pg=await ctx.new_page();errs=[]
            pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(URL, wait_until='domcontentloaded', timeout=60000)
            await pg.evaluate("localStorage.clear()")
            if lefty:
                await pg.evaluate("localStorage.setItem('crypt_save_v1',JSON.stringify({v:1,set:{lefty:1,fxq:1}}))")
            await pg.reload(wait_until='domcontentloaded')
            await pg.wait_for_timeout(800)
            boot=await pg.evaluate('('+SETUP+')("toasty",11)')
            await pg.wait_for_timeout(200)
            L=await measure_layout(pg)
            issues=layout_issues(L, tag)

            # screenshot a couple of key sizes
            if tag in ('portrait-14','landscape-14','portrait-iphone8','landscape-14-lefty'):
                await pg.screenshot(path=f'{OUT}/live-audit-{tag}.png')

            # swipe test: does the page scroll?
            y0=await pg.evaluate('()=>document.documentElement.scrollTop+window.scrollY')
            cdp=await ctx.new_cdp_session(pg)
            # swipe in the middle of the screen (should be a stick grab, not a scroll)
            cx,cy=w/2,h/2
            await cdp_touches(cdp,'touchStart',[(cx,cy,0)])
            await cdp_touches(cdp,'touchMove',[(cx,cy+80,0)])
            await cdp_touches(cdp,'touchEnd',[])
            await pg.wait_for_timeout(80)
            y1=await pg.evaluate('()=>document.documentElement.scrollTop+window.scrollY')
            scroll={'y0':y0,'y1':y1,'scrolled':abs(y1-y0)>0}

            # reset sticks
            await pg.evaluate("()=>{if(CR.TOUCH)CR.TOUCH.reset();}")

            # MULTI-TOUCH: left stick + right stick simultaneously, then roll button
            jl=L['rects'].get('jl') or {'x':60,'y':h-80,'w':116,'h':116}
            jr=L['rects'].get('jr') or {'x':w-160,'y':h-80,'w':116,'h':116}
            lx,ly=jl['x']+jl['w']/2, jl['y']+jl['h']/2
            rx,ry=jr['x']+jr['w']/2, jr['y']+jr['h']/16 if False else jr['y']+jr['h']/2
            # start left
            await cdp_touches(cdp,'touchStart',[(lx,ly,0)])
            await pg.wait_for_timeout(30)
            # drag left stick up-right a bit (keep id 0) then add right
            await cdp_touches(cdp,'touchMove',[(lx+20,ly-20,0)])
            await cdp_touches(cdp,'touchStart',[(lx+20,ly-20,0),(rx,ry,1)])
            await cdp_touches(cdp,'touchMove',[(lx+20,ly-20,0),(rx+24,ry-10,1)])
            await pg.wait_for_timeout(50)
            both=await pg.evaluate("""()=>{
              const T=CR.TOUCH;const P=CR.GS.run&&CR.GS.run.P;
              return {l:!!T.l.on, r:!!T.r.on, lmag:T.l.mag, rmag:T.r.mag, lvx:T.l.vx, lvy:T.l.vy, rvx:T.r.vx, rvy:T.r.vy,
                px:P&&P.x, py:P&&P.y, aim:P&&P.aim, mode:CR.GS.mode};
            }""")
            # third finger on ROLL while both held
            rb=L['rects'].get('tRoll')
            rolled={'ok':False}
            async def end_all():
                try: await cdp_touches(cdp,'touchEnd',[])
                except Exception: pass
            if rb:
                bx,by=rb['x']+rb['w']/2, rb['y']+rb['h']/2
                await cdp_touches(cdp,'touchStart',[(lx+20,ly-20,0),(rx+24,ry-10,1),(bx,by,2)])
                await pg.wait_for_timeout(40)
                rolled=await pg.evaluate("()=>({roll:!!CR.TOUCH.roll, l:!!CR.TOUCH.l.on, r:!!CR.TOUCH.r.on})")
            await end_all()
            await pg.evaluate("()=>{if(CR.TOUCH){CR.TOUCH.roll=0}}")

            if rb and not rolled.get('roll'):
                await pg.evaluate("()=>{CR.TOUCH.reset();CR.TOUCH.roll=0}")
                await cdp_touches(cdp,'touchStart',[(lx,ly,0)])
                await cdp_touches(cdp,'touchMove',[(lx+16,ly-16,0)])
                await cdp_touches(cdp,'touchStart',[(lx+16,ly-16,0),(rx,ry,1)])
                await cdp_touches(cdp,'touchMove',[(lx+16,ly-16,0),(rx+20,ry-8,1)])
                await cdp_touches(cdp,'touchStart',[(lx+16,ly-16,0),(rx+20,ry-8,1),(rb['x']+rb['w']/2, rb['y']+rb['h']/2,2)])
                await pg.wait_for_timeout(50)
                rolled=await pg.evaluate("()=>({roll:!!CR.TOUCH.roll, l:!!CR.TOUCH.l.on, r:!!CR.TOUCH.r.on})")
                await end_all()

            # keyboard still works while touch is present
            await pg.evaluate("()=>{CR.TOUCH.reset();const P=CR.GS.run.P;P.x=80;P.y=80}")
            await pg.keyboard.down('d')
            for i in range(8):
                await pg.evaluate("()=>CR.step(1)")
            await pg.keyboard.up('d')
            kb=await pg.evaluate("()=>({x:CR.GS.run.P.x, moved: CR.GS.run.P.x>80})")

            # mouse click shoot still?
            mouse=await pg.evaluate("""()=>{
              const P=CR.GS.run.P;const n0=(CR.GS.run.shots||[]).length;
              P.cd=0; P.aim=[1,0];
              // synthesize
              return {ok:true, n0};
            }""")

            # zoom: visualViewport.scale after double-tap via CDP
            scale0=await pg.evaluate("()=>visualViewport?visualViewport.scale:1")
            mid=(w/2,h*0.45,0)
            for _ in range(2):
                await cdp_touches(cdp,'touchStart',[mid])
                await pg.wait_for_timeout(40)
                await cdp_touches(cdp,'touchEnd',[])
                await pg.wait_for_timeout(40)
            await pg.wait_for_timeout(200)
            scale1=await pg.evaluate("()=>visualViewport?visualViewport.scale:1")

            # orientation: if this is a landscape view, rotate to portrait in-page? Playwright set_viewport_size
            orient=None
            if tag=='landscape-14':
                await pg.set_viewport_size({'width':390,'height':844})
                await pg.wait_for_timeout(200)
                L2=await measure_layout(pg)
                orient={'after':{'vw':L2['vw'],'vh':L2['vh'],'rot':L2['rotShown'],'playing':L2['playing'],'mode':L2['mode']},
                        'issues':layout_issues(L2,'rotated')}
                await pg.screenshot(path=f'{OUT}/live-audit-orient-to-portrait.png')

            rec={
              'tag':tag,'w':w,'h':h,'lefty':lefty,'dpr':dpr,'boot':boot,
              'layout':{k:{kk:round(vv,1) if isinstance(vv,float) else vv for kk,vv in (r or {}).items()} for k,r in L['rects'].items()},
              'room':L.get('room'),'rotShown':L.get('rotShown'),
              'issues':issues,
              'scroll':scroll,
              'multitouch':{'both':both,'roll_while_held':rolled},
              'keyboard':kb,'dbltap_scale':[scale0,scale1],
              'orient':orient,'pageerrors':errs
            }
            report['views'].append(rec)
            print('VIEW',tag,'issues',issues,'both',both,'roll',rolled,'scroll',scroll,'kb',kb,'scale',scale0,scale1)
            await ctx.close()

        await b.close()

    # summarize
    broken=[]; fine=[]
    # global findings
    g=report['global']
    vp=g['src']['viewport'] or ''
    if 'user-scalable=no' in vp and 'maximum-scale=1' in vp: fine.append('viewport meta has user-scalable=no and maximum-scale=1 and viewport-fit=cover' if 'viewport-fit=cover' in vp else 'viewport meta ok but check viewport-fit')
    else: broken.append(f'vewport meta incomplete: {vp}')
    st=g['styles']
    if st['body']['ta']=='none': fine.append('body touch-action:none')
    else: broken.append(f"body touch-action is {st['body']['ta']}")
    if (st['body']['us']=='none' or st['body']['wus']=='none'): fine.append('body user-select:none')
    else: broken.append(f"body user-select is {st['body']['us']}/{st['body']['wus']}")
    if st['body']['call'] not in ('none',):
        broken.append(f"-webkit-touch-callout is '{st['body']['call']}' (not none) — long-press callout/menu can appear")
    else:
        fine.append('webkit-touch-callout:none')
    if not g['contextmenu']['bodyPrevented'] and not g['contextmenu']['hintPrevented']:
        broken.append('contextmenu is only prevented on the canvas, not document/UI text — long-press menu can appear on chrome/UI')
    else:
        fine.append('contextmenu prevented on body/hint')
    if not g['src']['howtoDom']:
        broken.append('no how-to-play overlay in the DOM (first-run or settings)')
    if g['cdp_tap_descend']['worked']:
        fine.append('title DESCEND is tappable via CDP touch (synthesizes click)')
    else:
        broken.append(f"title DESCEND did not open select after CDP tap: {g['cdp_tap_descend']['after']}")
    if g['audio_after_cdp_tap'].get('state') in ('running','suspended'):
        # suspended means unlock listener may not have fired on CDP touch? or autoplay policy
        if g['audio_after_cdp_tap']['state']!='running':
            broken.append(f"audio context state after first CDP tap is {g['audio_after_cdp_tap']['state']} (unlock may miss touchend-only or CDP path)")
        else:
            fine.append('audio context running after first tap')
    # per view rollup
    small_views=[]; miss_views=[]; ov_views=[]; roll_fail=[]; both_fail=[]; portrait_prompt=[]
    for v in report['views']:
        iss=v['issues']
        kinds=dict(iss)
        if 'below_44css' in kinds: small_views.append((v['tag'], kinds['below_44css']))
        if 'missing_or_hidden' in kinds: miss_views.append((v['tag'], kinds['missing_or_hidden']))
        if 'control_overlaps' in kinds: ov_views.append((v['tag'], kinds['control_overlaps']))
        if not (v['multitouch']['both'] or {}).get('l') or not (v['multitouch']['both'] or {}).get('r'):
            both_fail.append((v['tag'], v['multitouch']['both']))
        if not (v['multitouch']['roll_while_held'] or {}).get('roll'):
            roll_fail.append((v['tag'], v['multitouch']['roll_while_held']))
        if v['rotShown']:
            portrait_prompt.append(v['tag'])
        if v['scroll']['scrolled']:
            broken.append(f"page scrolled on swipe in {v['tag']}: {v['scroll']}")
        if v['dbltap_scale'][1] not in (None,1,1.0) and v['dbltap_scale'][1]!=v['dbltap_scale'][0]:
            broken.append(f"visualViewport.scale changed after double-tap in {v['tag']}: {v['dbltap_scale']}")
        if v['pageerrors']:
            broken.append(f"page errors in {v['tag']}: {v['pageerrors']}")
    if small_views: broken.append({'tap_targets_below_44css': small_views})
    else: fine.append('all tPause/tMap/roll/blank/bomb/spec >= 44css on tested viewports')
    if miss_views: broken.append({'controls_missing': miss_views})
    else: fine.append('twin sticks + pause/map/roll/blank/bomb/special all visible on tested play viewports')
    if ov_views: broken.append({'control_overlaps': ov_views})
    else: fine.append('no control-vs-control overlaps')
    if both_fail: broken.append({'multitouch_move_aim_failed': both_fail})
    else: fine.append('multi-touch: left move + right aim sticks can both be held')
    if roll_fail: broken.append({'button_while_sticks_held_failed': roll_fail})
    else: fine.append('can tap ROLL while both sticks are held')
    if portrait_prompt:
        broken.append({'portrait_only_shows_rotate_prompt': portrait_prompt,
                       'note':'#rot is visible in portrait; layout is the same bottom-corner landscape-style sticks, not a dedicated portrait layout'})
    # keyboard
    if all(v['keyboard'].get('moved') for v in report['views']):
        fine.append('keyboard still moves the player on touch viewports')
    else:
        broken.append('keyboard move failed on some touch viewports')

    report['broken']=broken
    report['fine']=fine
    path=OUT+'/live-audit.json'
    with open(path,'w') as f: json.dump(report,f,indent=2,default=str)
    print('\n======= FINE =======')
    for x in fine: print(' +',x)
    print('======= BROKEN =======')
    for x in broken: print(' -',x)
    print('wrote',path)
    return report

asyncio.run(main())
