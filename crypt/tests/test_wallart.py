"""v0.10 NFT FEED SCREENS: wall-art GIF strips (loading, placement, captions, credits, Effects Low, perf, viewports).
Usage: python3 tests/test_wallart.py [URL] -> writes tests/test_wallart_output.json + shots/wallart/*.png, exits 1 on failure."""
import asyncio,json,sys,time,os
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else 'http://127.0.0.1:8931/index.html'
SHOTS='/workspace/crypt/shots/wallart';os.makedirs(SHOTS,exist_ok=True)
EXCL=json.load(open('/workspace/crypt/work/wallart_excluded.json'))
R={};ERRS=[]
def ok(name,cond,info=None):
    R[name]={'ok':bool(cond),'info':info}
    print(('PASS ' if cond else 'FAIL ')+name+('' if info is None else ' :: '+json.dumps(info,default=str,ensure_ascii=False)[:700]))
CLEAN="""()=>{const r=CR.GS.run;r.P.god=true;r.ents.length=0;r.room.cleared=true;r.ebul=[];CR.GS.banner=null;CR.GS.heroIntro=null;CR.GS.miniIntro=null;CR.GS.bossIntro=null;CR.GS.map=false;CR.GS.slide=null;CR.hideHowTo&&CR.hideHowTo();return true}"""
async def page(b,w,h,touch=True,lefty=False,fxq=1):
    ctx=await b.new_context(viewport={'width':w,'height':h},is_mobile=touch,has_touch=touch,device_scale_factor=2 if touch else 1)
    pg=await ctx.new_page();pg._wa=[]
    pg.on('pageerror',lambda e:ERRS.append(f'{w}x{h}: '+str(e)))
    pg.on('console',lambda m: m.type=='error' and 'hs-report' not in m.text and ERRS.append('console: '+m.text))
    pg.on('request',lambda r: '/assets/wallart/' in r.url and pg._wa.append(r.url))
    await pg.goto(URL);await pg.evaluate('localStorage.clear()')
    await pg.evaluate("(s)=>localStorage.setItem('crypt_save_v1',JSON.stringify(s))",{'v':1,'set':{'fxq':fxq,'lefty':1 if lefty else 0,'howToSeen':1}})
    await pg.reload();await pg.wait_for_timeout(700);pg._wa.clear()
    return ctx,pg
async def to_gif_room(pg,seed=4242,floor=1,want=2):
    return await pg.evaluate("""([seed,floor,want])=>{CR.startRun('toasty',seed);if(floor>1)CR.loadFloor(floor);(%s)();const run=CR.GS.run;
      let best=-1,bn=0;run.F.rooms.forEach((r,i)=>{if(r.hidden||r.kind=='boss')return;const n=(r.art||[]).filter(a=>a.wa!=null).length;if(n>bn||(n>=want&&best<0)){bn=n;best=i}});
      if(best>=0&&run.room!==run.F.rooms[best]){CR.goto(best)}(%s)();const R=run.room;return {room:run.F.rooms.indexOf(R),n:(R.art||[]).filter(a=>a.wa!=null).length,ids:(R.art||[]).filter(a=>a.wa!=null).map(a=>CR.WA_PIECES[a.wa].id)}}"""%(CLEAN,CLEAN),[seed,floor,want])
async def wait_loaded(pg,ms=4000):
    t=0
    while t<ms:
        c=await pg.evaluate("()=>{const R=CR.GS.run?CR.GS.run.room:CR.GS.hub.room;const ids=(R.art||[]).filter(a=>a.wa!=null).map(a=>CR.WA_PIECES[a.wa].id);const c=CR.waCache();return ids.every(id=>c.some(e=>e.id==id&&(e.ok||e.err)))}")
        if c:return True
        await pg.wait_for_timeout(100);t+=100
    return False

async def main():
    t0=time.time()
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=swiftshader','--autoplay-policy=no-user-gesture-required'])
        ctx,pg=await page(b,844,390);ev=pg.evaluate
        v=await ev("CR.VERSION");ok('wa_version',str(v).startswith('0.10'),v)
        meta=await ev("()=>({n:CR.WA_PIECES.length,ex:CR.WA_EXCLUDED_N,own:CR.WA_PIECES.filter(p=>p.own).length,ownBy:CR.WA_PIECES.filter(p=>p.own).every(p=>p.by=='Coty Lake'),allCred:CR.WA_PIECES.every(p=>p.name&&p.col&&p.by&&p.f&&p.n>=2&&p.n<=24),names:CR.WA_PIECES.map(p=>p.name+'|'+p.col)})")
        exnames=set(e['name']+'|'+e['collection'] for e in EXCL)
        # cross-check: every piece the web manifest flags as excluded is absent from the game (normalized name+collection)
        import re as _re,unicodedata as _ud;_n=lambda s:_re.sub(r'[^a-z0-9]','',_ud.normalize('NFKC',s).lower())
        MAN=[x for x in json.load(open('/workspace/nft-export/gif-pack-2026-11-29/web/manifest.json'))['pieces'] if x.get('excluded')]
        game=set(_n(x.split('|')[0])+'|'+_n(x.split('|')[1]) for x in meta['names'])
        left=[x['id'] for x in MAN if _n(x['name'])+'|'+_n(x['collection']) in game]
        exn=set(_n(e['name'])+'|'+_n(e['collection']) for e in EXCL)
        unlisted=[x['id'] for x in MAN if _n(x['name'])+'|'+_n(x['collection']) not in exn]
        files=sorted(os.listdir('/workspace/crypt/dist/assets/wallart'))
        ids=set(x['id'] for x in await ev("CR.WA_PIECES.map(p=>({id:p.id}))"))
        new_ok=all(f'wa{i}' in ids for i in (160,162,163)) and not any(f'wa{i}' in ids for i in (156,158,159,165,166,167))
        flagged_out=not any(f'wa{i}' in ids or f'wa{i}.webp' in files for i in (157,161,164,168))
        ok('wa_nov30_additions',new_ok and flagged_out,{'new_present':new_ok,'flagged_absent':flagged_out})
        # v0.10.4: 2026-11-30b pack -> illusions + ESSENCE kept; Noise + ROBOT COMPANION VIII dropped (not skulls)
        nb=await ev("()=>{const g=id=>CR.WA_PIECES.find(p=>p.id==id)||null;const a=g('wa169'),e=g('wa170');return {ill:a&&{col:a.col,by:a.by,art:a.art||null,n:a.n},ess:e&&{col:e.col,by:e.by,art:e.art||null,n:e.n},noise:!!g('wa171'),robot:!!g('wa172')}}")
        nb_ok=bool(nb['ill'] and nb['ess']) and nb['ill']['col']=='Bilen' and nb['ill']['by']=='Bilen' and nb['ill']['art'] is None and nb['ess']['by']=='SoLjinN' and nb['ess']['art']=='SoLjinN' and nb['ill']['n']>1 and nb['ess']['n']>1 and not nb['noise'] and not nb['robot'] and 'wa171.webp' not in files and 'wa172.webp' not in files
        ok('wa_nov30b_additions',nb_ok,nb)
        # v0.10.5: 2026-11-30c pack -> r.p.c, REQUIEM (427), POISON kept (collection credit, no artist in gifs.csv); Burning, REQUIEM (426), Saturnian Con_Fusion dropped
        nc=await ev("()=>{const g=id=>CR.WA_PIECES.find(p=>p.id==id)||null;return ['wa173','wa174','wa175','wa176','wa177','wa178'].map(id=>{const p=g(id);return p&&{id,col:p.col,by:p.by,art:p.art||null,n:p.n}})}")
        kept=[x for x in nc if x];want={'wa173':'Not: L1','wa174':'VELKAR','wa175':'scamart.eth','wa176':'scamart.eth','wa177':'DRK\u2620\u039eV\u0298'}
        nc_ok=[x['id'] for x in kept]==list(want) and all(x['by']==want[x['id']] and (x['art']==('scamart.eth' if x['col']=='REQUIEM' else None)) and x['n']>1 for x in kept) and 'wa178.webp' not in files
        ok('wa_nov30c_additions',nc_ok,nc)
        # v0.10.6: 2026-12-01 pack (wa179-wa195): 4 Glitched Skullz (own) + Not in Control, Crimson Static Revenant, Despair., The Quiet Between Us kept
        nd=await ev("()=>{const m={};for(let i=179;i<=195;i++){const p=CR.WA_PIECES.find(q=>q.id=='wa'+i);m['wa'+i]=p?{by:p.by,art:p.art||null,own:p.own,n:p.n}:null}return m}")
        wantd={'wa180':'Coty Lake','wa181':'Coty Lake','wa182':'Coty Lake','wa183':'Coty Lake','wa187':'Digital Art','wa192':'XYZ_Madness','wa193':'Grims.','wa195':'failure001.tez'}
        nd_ok=sorted(k for k,v in nd.items() if v)==sorted(wantd) and all(nd[k]['by']==v and nd[k]['n']>1 for k,v in wantd.items()) and all(nd[k]['own']==1 for k in ('wa180','wa181','wa182','wa183')) and not any(f'wa{i}.webp' in files for i in (179,184,185,186,188,189,190,191,194))
        ok('wa_dec01_additions',nd_ok,nd)
        # v0.10.7: 2026-12-01b pack (wa196-wa201): GLITCHED SKULLZ #028 (own) + Wings of the Static Soul kept; TherapyToaster portrait etc dropped
        ne=await ev("()=>{const m={};for(let i=196;i<=201;i++){const p=CR.WA_PIECES.find(q=>q.id=='wa'+i);m['wa'+i]=p?{by:p.by,own:p.own,n:p.n,name:p.name}:null}return {m,tt:CR.WA_PIECES.some(p=>/TherapyToaster/i.test(p.name))}}")
        ne_ok=sorted(k for k,v in ne['m'].items() if v)==['wa196','wa197'] and ne['m']['wa196']['by']=='Coty Lake' and ne['m']['wa196']['own']==1 and ne['m']['wa197']['by']=='Chromatown' and ne['m']['wa197']['own']==0 and all(ne['m'][k]['n']>1 for k in ('wa196','wa197')) and not ne['tt'] and not any(f'wa{i}.webp' in files for i in (198,199,200,201))
        ok('wa_dec01b_additions',ne_ok,ne)
        # v0.10.8: 2026-12-02 pack (wa202-wa210): only GLITCHED SKULLZ #094 (own) kept; clowns + Glitch set dropped; quiere llorar still out
        nf=await ev("()=>{const m={};for(let i=202;i<=210;i++){const p=CR.WA_PIECES.find(q=>q.id=='wa'+i);m['wa'+i]=p?{by:p.by,own:p.own,n:p.n,name:p.name}:null}return {m,ql:CR.WA_PIECES.some(p=>/quiere llorar/i.test(p.name)),fw:CR.WA_PIECES.some(p=>/Fuck/i.test(p.name)),rekt:CR.WA_PIECES.some(p=>/rekt/i.test(p.name))}}")
        nf_ok=sorted(k for k,v in nf['m'].items() if v)==['wa202'] and nf['m']['wa202']['by']=='Coty Lake' and nf['m']['wa202']['own']==1 and nf['m']['wa202']['n']>1 and not nf['ql'] and not nf['fw'] and not nf['rekt'] and not any(f'wa{i}.webp' in files for i in (203,204,205,206,207,208,209,210,199))
        ok('wa_dec02_additions',nf_ok,nf)
        ok('wa_manifest_exclusions',len(MAN)>=12 and not left and not unlisted and len(files)==97 and meta['n']==97,{'man_excluded':len(MAN),'left_in_game':left,'not_in_excluded_json':unlisted,'files':len(files)})
        ok('wa_manifest',meta['n']==97 and meta['n']+meta['ex']==211 and meta['own']==16 and meta['ownBy'] and meta['allCred'] and not (exnames & set(meta['names'])),{k:meta[k] for k in('n','ex','own','ownBy','allCred')})
        import csv as _csv
        rev={r['id']:r for r in _csv.DictReader(open('/workspace/crypt/work/wallart_skull_review.csv',encoding='utf-8'))}
        pcs=await ev("CR.WA_PIECES.map(p=>({id:p.id,n:p.n,col:p.col}))")
        notkeep=[p['id'] for p in pcs if rev.get(p['id'],{}).get('decision')!='keep']
        static=[p['id'] for p in pcs if p['n']<2]
        skulrz=[p['id'] for p in pcs if 'skulrz' in p['col'].lower() or 'PUNK SKULLS' in p['col'].upper()]
        glitched_missing=[f'wa00{i}' for i in range(9) if f'wa00{i}' not in {p['id'] for p in pcs}]
        ok('wa_skull_only_animated',not notkeep and not static and not skulrz and not glitched_missing and min(p['n'] for p in pcs)>=2,{'not_keep':notkeep,'static':static,'skulrz_or_punk':skulrz,'glitched_missing':glitched_missing,'min_frames':min(p['n'] for p in pcs),'max_frames':max(p['n'] for p in pcs)})
        # lazy: nothing fetched on the title screen
        ok('wa_lazy_title',len(pg._wa)==0,pg._wa)
        # asset loading: every strip is served, decodes to n*96 x 96, total payload small
        al=await ev("""async()=>{let bytes=0,bad=[];for(const p of CR.WA_PIECES){try{const r=await fetch('assets/wallart/'+p.f+'?t=1');const bl=await r.blob();bytes+=bl.size;
            const bm=await createImageBitmap(bl);if(!r.ok||bm.width!==p.n*96||bm.height!==96)bad.push([p.id,r.status,bm.width,bm.height]);bm.close&&bm.close()}catch(e){bad.push([p.id,String(e)])}}return {bytes,bad}}""")
        ok('wa_assets_decode',not al['bad'] and al['bytes']<6_000_000,{'bytes':al['bytes'],'mb':round(al['bytes']/1048576,2),'bad':al['bad'][:5]})
        await pg.reload();await pg.wait_for_timeout(600);pg._wa.clear()
        # placement across many runs/floors
        pl=await ev("""()=>{const out={rooms:0,zero:0,over:0,door:0,bounds:0,overlap:0,seam:0,dup:0,sets:{}};
          for(let s=1;s<=30;s++)for(let f=1;f<=5;f++){const F=CR.genFloor(s*7919,f,[],new Set());const seen=new Set();
            for(const r of F.rooms){if(r.hidden)continue;out.rooms++;const g=(r.art||[]).filter(a=>a.wa!=null);if(!g.length)out.zero++;if(g.length>3)out.over++;
              const B=(CR.v7Sized&&CR.v7Sized(r))?CR.Rsz(r):{pw:240,ph:144};
              const doors=CR.waDoorRects(r);for(const d in Object.assign({},r.doors||{},r.secretDoors||{}))if(!(CR.v7Sized&&CR.v7Sized(r)))doors.push(CR.doorRect(d));
              for(const a of g){if(doors.some(d=>CR.rectsHit(a,d,1)))out.door++;if(a.x<0||a.y<0||a.x+a.w>B.pw||a.y+a.h>B.ph)out.bounds++;
                if((r.art||[]).some(o=>o!==a&&CR.rectsHit(a,o,0)))out.overlap++;if(seen.has(a.wa))out.dup++;seen.add(a.wa)}
              if(f==1&&r.kind=='start')out.sets[s]=g.map(a=>a.wa).join(',')}}
          const F1=CR.genFloor(12345,2,[],new Set()),F2=CR.genFloor(12345,2,[],new Set());out.det=JSON.stringify(F1.rooms.map(r=>(r.art||[]).map(a=>a.wa)))===JSON.stringify(F2.rooms.map(r=>(r.art||[]).map(a=>a.wa)));
          out.distinct=new Set(Object.values(out.sets)).size;out.used=new Set();for(let s=1;s<=30;s++){const F=CR.genFloor(s,1+(s%5),[],new Set());for(const r of F.rooms)for(const a of r.art||[])if(a.wa!=null)out.used.add(a.wa)}out.used=out.used.size;delete out.sets;return out}""")
        ok('wa_placement_safe',pl['rooms']>500 and pl['over']==0 and pl['door']==0 and pl['bounds']==0 and pl['overlap']==0 and pl['zero']<=pl['rooms']*0.05 and pl['dup']==0,pl)
        ok('wa_seeded_varies',pl['det'] and pl['distinct']>=25 and pl['used']>=55,{'det':pl['det'],'distinct_start_rooms_of_30':pl['distinct'],'pieces_seen_30_floors':pl['used']})
        # in a room: lazy loads only that room's pieces
        rm=await to_gif_room(pg,4242,1,3);await wait_loaded(pg);await pg.wait_for_timeout(300)
        loaded=sorted(set(u.split('/assets/wallart/')[1].split('.webp')[0] for u in pg._wa))
        ok('wa_lazy_room_only',rm['n']>=1 and set(loaded)<=set(rm['ids'])|set() and len(loaded)<=3,{'room':rm,'requested':loaded})
        await pg.screenshot(path=f'{SHOTS}/844x390-room-floor1.png')
        st=await ev("()=>({anim:CR.waAnimLast(),err:CR.renderErr,cache:CR.waCache()})")
        ok('wa_draws_animated',st['anim']>=1 and st['anim']<=3 and not st['err'],st)
        # caption near a piece, hidden away from it
        cap=await ev("""()=>{const run=CR.GS.run,R=run.room;const a=R.art.find(a=>a.wa!=null);run.P.x=a.x+a.w/2;run.P.y=Math.max(a.y+a.h+8,30);return CR.WA_PIECES[a.wa]}""")
        await pg.wait_for_timeout(500)
        c1=await ev("()=>{const el=document.getElementById('waCap');const r=el.getBoundingClientRect();return {cls:el.className,txt:el.textContent,op:getComputedStyle(el).opacity,r:[r.left,r.top,r.right,r.bottom],vw:innerWidth,vh:innerHeight}}")
        await pg.screenshot(path=f'{SHOTS}/844x390-caption-near.png')
        await ev("()=>{const run=CR.GS.run;run.P.x=120;run.P.y=110}");await pg.wait_for_timeout(400)
        c2=await ev("()=>document.getElementById('waCap').className")
        exp='ART BY COTY LAKE' if cap['own'] else 'PERMISSION'
        ok('wa_caption_near',('show' in c1['cls']) and cap['name'] in c1['txt'] and cap['col'] in c1['txt'] and exp in c1['txt'] and 'show' not in c2 and c1['r'][0]>=0 and c1['r'][2]<=c1['vw'] and c1['r'][3]<=c1['vh'],{'c1':c1,'after':c2})
        # own-art caption credits Coty Lake
        oc=await ev("""()=>{const run=CR.GS.run,R=run.room;const a=R.art.find(a=>a.wa!=null);a.wa=CR.WA_PIECES.findIndex(p=>p.own);run.P.x=a.x+a.w/2;run.P.y=Math.max(a.y+a.h+8,30);return CR.WA_PIECES[a.wa].name}""")
        await pg.wait_for_timeout(500)
        t=await ev("document.getElementById('waCap').textContent")
        ok('wa_caption_own_art',oc in t and 'COTY LAKE' in t,t)
        # anim cap: 6 pieces in one room -> at most 3 animate
        cp=await ev("""async()=>{const R=CR.GS.run.room;const xs=[20,50,80,150,180,210];R.art=xs.map((x,i)=>({id:'x',x,y:3,w:20,h:20,wall:'n',wa:i*7,wseed:i,frame:'iron'}));R._waPlain=null;R._wa=1;
            await new Promise(r=>setTimeout(r,1500));return {anim:CR.waAnimLast(),cache:CR.waCache().length}}""")
        ok('wa_all_visible_animate',cp['anim']==6,cp)
        # Effects Low (v0.10.3+): still animates, capped at 8 fps, no scanlines/glitch slices
        lo=await ev("""async()=>{CR.setFxq(0);const s0={...CR.WA_STATS};await new Promise(r=>setTimeout(r,800));const s1={...CR.WA_STATS};const res={anim:s1.anim-s0.anim,lowAnim:(s1.lowAnim||0)-(s0.lowAnim||0),stat:s1.static-s0.static,last:CR.waAnimLast()};return res}""")
        await pg.screenshot(path=f'{SHOTS}/844x390-effects-low.png')
        # pixels identical across time on Low
        a1=await pg.screenshot(clip={'x':200,'y':40,'width':440,'height':70});await pg.wait_for_timeout(700);a2=await pg.screenshot(clip={'x':200,'y':40,'width':440,'height':70})
        ok('wa_effects_low_animates',lo['lowAnim']>0 and lo['stat']==0 and lo['last']==6 and a1!=a2,{**lo,'pixels_changed':a1!=a2})
        await ev("CR.setFxq(1)")
        # credits screen: from title, pause, settings; lists every piece
        await ctx.close()
        ctx,pg=await page(b,844,390);ev=pg.evaluate
        tb=await ev("()=>!!document.getElementById('bCredT')&&getComputedStyle(document.getElementById('bCredT')).display!='none'")
        await pg.click('#bCredT');await pg.wait_for_timeout(300)
        cr=await ev("""()=>{const el=document.getElementById('waCredits');const items=[...el.querySelectorAll('.waItem')];const ids=new Set(items.map(i=>i.dataset.id));
          const own=items.filter(i=>CR.WA_PIECES.find(p=>p.id==i.dataset.id).own);
          return {show:el.classList.contains('show'),n:items.length,all:CR.WA_PIECES.every(p=>ids.has(p.id)),ownCoty:own.length==16&&own.every(i=>i.textContent.endsWith('Coty Lake')),
            rows:el.querySelectorAll('.waRow').length,c30:['r.p.c','REQUIEM (427)','\u205c\u26ac P\u0298IS\u0298N \u26ac\u205c'].every(t=>el.querySelector('#waList').textContent.includes(t))&&!el.querySelector('#waList').textContent.includes('Saturnian')&&['Burning','REQUIEM (426) (by scamart.eth)','REQUIEM (427) (by scamart.eth)'].every(t=>el.querySelector('#waList').textContent.includes(t)),solj:el.querySelector('#waList').textContent.includes('\u2299 \u039eSS\u039eNC\u039e \u2299 (by SoLjinN)')&&!el.querySelector('#waList').textContent.includes('(by Bilen)'),txt:el.querySelector('#waList').textContent.length,sum:el.querySelector('.waSum').textContent,
            others:items.filter(i=>!CR.WA_PIECES.find(p=>p.id==i.dataset.id).own).every(i=>{const p=CR.WA_PIECES.find(q=>q.id==i.dataset.id);return i.textContent.includes(p.col)})}}""")
        await pg.screenshot(path=f'{SHOTS}/844x390-credits.png')
        await pg.click('#bWaClose');await pg.wait_for_timeout(200)
        closed=await ev("!document.getElementById('waCredits').classList.contains('show')")
        ok('wa_credits_lists_all',tb and cr['show'] and cr['n']==97 and cr['solj'] and cr['c30'] and cr['all'] and cr['ownCoty'] and cr['others'] and closed,cr)
        # from settings
        await pg.click('#bSetT');await pg.wait_for_timeout(200);await pg.click('#bWallSet');await pg.wait_for_timeout(200)
        s1=await ev("document.getElementById('waCredits').classList.contains('show')");await pg.keyboard.press('Escape');await pg.wait_for_timeout(150)
        s1c=await ev("!document.getElementById('waCredits').classList.contains('show')&&CR.GS.mode")
        # from pause (touch tap)
        await ev("()=>{CR.setMode('title')}");await to_gif_room(pg,77,1,1);await ev("()=>pause()");await pg.wait_for_timeout(200)
        await pg.tap('#bWallPause');await pg.wait_for_timeout(250)
        p1=await ev("()=>({show:document.getElementById('waCredits').classList.contains('show'),mode:CR.GS.mode})")
        await pg.screenshot(path=f'{SHOTS}/844x390-credits-from-pause.png')
        await pg.tap('#bWaClose');await pg.wait_for_timeout(200)
        p2=await ev("()=>({show:document.getElementById('waCredits').classList.contains('show'),mode:CR.GS.mode})")
        ok('wa_credits_reachable',s1 and s1c=='settings' and p1['show'] and p1['mode']=='pause' and not p2['show'] and p2['mode']=='pause',{'settings':[s1,s1c],'pause':[p1,p2]})
        # hub: 2-3 pieces, none on doors, screenshot
        await ev("()=>{CR.setMode('title');CR.enterHub();CR.hideHowTo&&CR.hideHowTo();CR.GS.banner=null}");await pg.wait_for_timeout(300);await wait_loaded(pg);await pg.wait_for_timeout(300)
        hb=await ev("""()=>{const R=CR.GS.hub.room;const g=(R.art||[]).filter(a=>a.wa!=null);const d=CR.waDoorRects(R);return {n:g.length,door:g.filter(a=>d.some(x=>CR.rectsHit(a,x,1))).length,ids:g.map(a=>CR.WA_PIECES[a.wa].id),err:CR.renderErr}}""")
        await pg.screenshot(path=f'{SHOTS}/844x390-hub.png')
        ok('wa_hub',2<=hb['n']<=3 and hb['door']==0 and not hb['err'],hb)
        hcap=await ev("""()=>{const H=CR.GS.hub,R=H.room;const a=R.art.find(a=>a.wa!=null);H.P.x=Math.min(Math.max(a.x+a.w/2,20),220);H.P.y=Math.min(Math.max(a.y+a.h/2,30),110);if(a.wall=='w')H.P.x=a.x+a.w+8;if(a.wall=='e')H.P.x=a.x-8;return CR.WA_PIECES[a.wa].name}""")
        await pg.wait_for_timeout(500);ht=await ev("document.getElementById('waCap').textContent");await pg.screenshot(path=f'{SHOTS}/844x390-hub-caption.png')
        ok('wa_hub_caption',hcap in ht,ht)
        # perf: room with art + enemies, 3 s window
        await ev("()=>CR.setMode('title')");await to_gif_room(pg,4242,3,3);await wait_loaded(pg)
        await ev("""()=>{const S=CR.Rsz?CR.Rsz():{gw:13,gh:7};const ks=['ragetoaster','glitchling','slop','nugget','burntend','butterblob'];let i=0;for(let y=2;y<(S.gh||7)-1;y+=2)for(let x=2;x<(S.gw||13)-1;x+=3){const e=CR.spawnEnemy(ks[i++%ks.length],(x+1)*16+8,(y+1)*16+8);if(e)e.wake=0}}""")
        await pg.wait_for_timeout(400);await ev("CR.perfStats(true)");await pg.wait_for_timeout(3000)
        pf=await ev("()=>({...CR.perfStats(true),err:CR.renderErr,anim:CR.waAnimLast(),n:CR.GS.run.ents.filter(e=>!e.dead).length,wa:(CR.GS.run.room.art||[]).filter(a=>a.wa!=null).length})")
        await pg.screenshot(path=f'{SHOTS}/844x390-room-floor3-combat.png')
        ok('wa_perf_844x390',pf.get('fps',0)>=55 and not pf.get('err'),pf)
        R['_perf']={'ok':True,'info':pf}
        await ev("()=>CR.setMode('title')");await to_gif_room(pg,4242,1,3)
        await ev("""()=>{const R=CR.GS.run.room;const sl=[[20,3,'n'],[48,3,'n'],[76,3,'n'],[150,3,'n'],[178,3,'n'],[206,3,'n'],[1,40,'w'],[224,40,'e']];
          R.art=sl.map(([x,y,wall],i)=>({id:'x',x,y,w:wall=='n'?22:15,h:wall=='n'?22:15,wall,wa:(i*9)%CR.WA_PIECES.length,wseed:i,frame:'iron'}));R._waPlain=null;R._wa=1;
          const ks=['ragetoaster','glitchling','slop','nugget','burntend','butterblob'];let i=0;for(let y=2;y<6;y+=1)for(let x=2;x<12;x+=2){if(i>=24)break;const e=CR.spawnEnemy(ks[i++%ks.length],(x+1)*16+8,(y+1)*16+8);if(e)e.wake=0}}""")
        await wait_loaded(pg,6000);await pg.wait_for_timeout(500);await ev("CR.perfStats(true)");await pg.wait_for_timeout(3000)
        wc=await ev("()=>({...CR.perfStats(true),err:CR.renderErr,anim:CR.waAnimLast(),n:CR.GS.run.ents.filter(e=>!e.dead).length,wa:CR.GS.run.room.art.filter(a=>a.wa!=null).length})")
        await pg.screenshot(path=f'{SHOTS}/844x390-worstcase-8-animated-24-enemies.png')
        await ev("CR.setFxq(0)");await pg.wait_for_timeout(300);await ev("CR.perfStats(true)");await pg.wait_for_timeout(2500)
        wl=await ev("()=>({...CR.perfStats(true),anim:CR.waAnimLast()})");await ev("CR.setFxq(1)")
        ok('wa_perf_worstcase_8anim_24enemies',wc.get('fps',0)>=55 and wc['anim']==8 and wc['n']>=20 and not wc.get('err') and wl.get('fps',0)>=55,{'high':wc,'low':wl})
        R['_perf_worst']={'ok':True,'info':{'high':wc,'low':wl}}
        await ctx.close()
        # viewports + lefty
        vps=[]
        for w,h,lefty in [(844,390,False),(390,844,False),(740,360,False),(1024,600,False),(844,390,True),(390,844,True)]:
            c2,p2=await page(b,w,h,touch=True,lefty=lefty)
            rm=await to_gif_room(p2,900+w,2,2);await wait_loaded(p2)
            near=await p2.evaluate("""()=>{const run=CR.GS.run,R=run.room;const a=R.art.find(a=>a.wa!=null);if(!a)return null;run.P.x=a.x+a.w/2;run.P.y=Math.max(a.y+a.h+8,30);return CR.WA_PIECES[a.wa].name}""")
            await p2.wait_for_timeout(500)
            st=await p2.evaluate("""()=>{const el=document.getElementById('waCap'),r=el.getBoundingClientRect();const sticks=[...document.querySelectorAll('.tb')].filter(b=>b.offsetParent).map(b=>b.getBoundingClientRect());
              const hit=sticks.filter(s=>!(s.right<=r.left||s.left>=r.right||s.bottom<=r.top||s.top>=r.bottom)).length;
              const na=CR.waNearest();return {cap:el.classList.contains('show'),txt:el.textContent,nearName:na?CR.WA_PIECES[na.wa].name:null,inView:r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&r.top>=0,btnOverlap:hit,err:CR.renderErr,lefty:!!CR.SAVE.set.lefty,v:CR.VERSION,anim:CR.waAnimLast()}}""")
            tag=f"{w}x{h}{'-lefty' if lefty else ''}"
            await p2.screenshot(path=f'{SHOTS}/{tag}-room-caption.png')
            await p2.evaluate("CR.perfStats(true)");await p2.wait_for_timeout(1500);pf2=await p2.evaluate("CR.perfStats(true)")
            vps.append({'vp':tag,'room':rm['n'],'near':near,**st,'fps':pf2.get('fps')})
            await c2.close()
        ok('wa_viewports_lefty',all(x['room']>=1 and x['cap'] and x['near'] and x['nearName'] and x['nearName'] in x['txt'] and x['inView'] and not x['err'] and x['btnOverlap']==0 for x in vps),vps)
        R['_viewport_perf']={'ok':True,'info':[{'vp':x['vp'],'fps':x['fps']} for x in vps]}
        ok('wa_no_console',not ERRS,ERRS)
        await b.close()
    real={k:v for k,v in R.items() if not k.startswith('_')}
    out={'url':URL,'seconds':round(time.time()-t0,2),'passed':sum(1 for v in real.values() if v['ok']),'total':len(real),'results':R,'errors':ERRS}
    open('/workspace/crypt/tests/test_wallart_output.json','w').write(json.dumps(out,default=str,ensure_ascii=False))
    print('---- '+('ALL PASS' if out['passed']==out['total'] else 'FAIL')+f" in {out['seconds']} s  {out['passed']}/{out['total']}")
    return out['passed']==out['total']
if __name__=='__main__':
    sys.exit(0 if asyncio.run(main()) else 1)
