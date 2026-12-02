"""Local ARTcade card tests for Mr. Toasty's Crypt.
Usage: python3 tests/test_arcade_card.py [URL]
"""
import asyncio, json, sys, time
from pathlib import Path
from playwright.async_api import async_playwright

URL = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:8932/arcade-card-local.html'
SHOTS = Path('/workspace/crypt/shots/arcade')
SHOTS.mkdir(parents=True, exist_ok=True)
VIEWS = [
    (1280, 800, '1280x800'),
    (844, 390, '844x390'),
    (390, 844, '390x844'),
    (740, 360, '740x360'),
]
R = {}
ERRS = []

def ok(name, cond, info=None):
    R[name] = {'ok': bool(cond), 'info': info}
    print(('PASS ' if cond else 'FAIL ') + name + ('' if info is None else ' :: ' + json.dumps(info)[:500]))

async def collect_page(pg):
    page_errs = []
    def on_err(e):
        page_errs.append('pageerror: ' + str(e))
    def on_con(m):
        if m.type == 'error':
            page_errs.append('console: ' + m.text)
    pg.on('pageerror', on_err)
    pg.on('console', on_con)
    return page_errs

async def card_state(pg):
    return await pg.evaluate("""() => {
      const root = document.getElementById('tt-arc');
      const crypts = root ? [...root.querySelectorAll('[data-crypt-card]')] : [];
      const skullz = root ? [...root.querySelectorAll('[data-sk-card]')] : [];
      const vis = el => {
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0;
      };
      const titles = crypts.map(c => (c.querySelector('.tt-ns-t')||{}).textContent||'');
      const after = [];
      if (skullz[0] && crypts[0]) {
        let n = skullz[0].nextElementSibling;
        while (n) { after.push(n.getAttribute('data-crypt-card')!==null ? 'crypt' : (n.className||'').toString().slice(0,40)); n = n.nextElementSibling; }
      }
      const order = root ? [...root.querySelectorAll('.tt-ns, .ta-grid')].map(el =>
        el.hasAttribute('data-crypt-card') ? 'crypt' :
        el.hasAttribute('data-sk-card') ? 'skullz' :
        el.classList.contains('ta-grid') ? 'grid' : 'ns'
      ) : [];
      const ov = document.getElementById('tt-crypt-ov');
      const iframe = ov && ov.querySelector('iframe');
      return {
        nCrypt: crypts.length,
        nSkullz: skullz.length,
        cryptVisible: crypts[0] ? vis(crypts[0]) : false,
        skullzVisible: skullz[0] ? vis(skullz[0]) : false,
        titles,
        order,
        cryptAfterSkullz: !!(skullz[0] && crypts[0] && skullz[0].compareDocumentPosition(crypts[0]) & Node.DOCUMENT_POSITION_FOLLOWING)
          && order.indexOf('skullz') >= 0 && order.indexOf('crypt') === order.indexOf('skullz') + 1
            || (order.indexOf('skullz') >= 0 && order.indexOf('crypt') > order.indexOf('skullz') && !order[order.indexOf('skullz')+1].startsWith('grid')),
        overlay: !!(ov && getComputedStyle(ov).display !== 'none'),
        iframeSrc: iframe ? iframe.src : null,
        closeBtn: !!(ov && ov.querySelector('.tt-ns-ov-x')),
        newTab: !!(ov && ov.querySelector('a[href*="/tt-live/crypt"]')),
      };
    }""")

async def shot_cards(pg, name):
    # Prefer a clip that includes both featured cards; fall back to full page.
    box = await pg.evaluate("""() => {
      const root = document.getElementById('tt-arc');
      const sk = root && root.querySelector('[data-sk-card]');
      const cr = root && root.querySelector('[data-crypt-card]');
      if (!sk || !cr) return null;
      const a = sk.getBoundingClientRect(), b = cr.getBoundingClientRect();
      const top = Math.max(0, Math.min(a.top, b.top) - 16);
      const left = Math.max(0, Math.min(a.left, b.left) - 16);
      const right = Math.max(a.right, b.right) + 16;
      const bottom = Math.max(a.bottom, b.bottom) + 16;
      return {x: left, y: top, width: Math.min(window.innerWidth-left, right-left), height: Math.min(window.innerHeight-top, bottom-top)};
    }""")
    path = SHOTS / (name + '.png')
    if box and box['width'] > 40 and box['height'] > 40:
        # If both cards don't fit, scroll crypt into view and shoot crypt + whatever is visible.
        if box['height'] < 80:
            await pg.locator('[data-crypt-card]').scroll_into_view_if_needed()
            await pg.wait_for_timeout(80)
            await pg.locator('[data-crypt-card]').screenshot(path=str(path))
        else:
            await pg.screenshot(path=str(path), clip=box)
    else:
        await pg.screenshot(path=str(path), full_page=False)
    return str(path)

async def main():
    t0 = time.time()
    async with async_playwright() as p:
        b = await p.chromium.launch(
            executable_path='/usr/bin/google-chrome',
            args=['--use-gl=swiftshader', '--autoplay-policy=no-user-gesture-required']
        )

        # --- primary page, all viewports ---
        first_state = None
        for w, h, label in VIEWS:
            ctx = await b.new_context(viewport={'width': w, 'height': h})
            pg = await ctx.new_page()
            errs = await collect_page(pg)
            await pg.goto(URL, wait_until='domcontentloaded')
            await pg.wait_for_function(
                "() => document.querySelector('#tt-arc [data-crypt-card]') && document.querySelector('#tt-arc [data-sk-card]')",
                timeout=8000
            )
            await pg.wait_for_timeout(400)
            # wait for thumb to apply
            await pg.locator('[data-crypt-card] .tt-ns-shot').wait_for(state='visible')
            # scroll so both cards are as visible as possible
            await pg.evaluate("""() => {
              const sk = document.querySelector('[data-sk-card]');
              if (sk) sk.scrollIntoView({block:'start'});
            }""")
            await pg.wait_for_timeout(150)
            st = await card_state(pg)
            if first_state is None:
                first_state = st
            ok(f'{label}_crypt_once', st['nCrypt'] == 1, {'nCrypt': st['nCrypt'], 'titles': st['titles']})
            ok(f'{label}_below_skullz', st['nSkullz'] == 1 and st['cryptAfterSkullz'] and st['cryptVisible'] and st['skullzVisible'], st)
            # cards screenshot
            await shot_cards(pg, f'{label}-cards')
            # also a full viewport shot from the top of the featured block
            await pg.screenshot(path=str(SHOTS / f'{label}-viewport.png'))
            # on short landscape viewports the Crypt card sits below the fold
            await pg.locator('[data-crypt-card]').scroll_into_view_if_needed()
            await pg.wait_for_timeout(80)
            await pg.locator('[data-crypt-card]').screenshot(path=str(SHOTS / f'{label}-crypt-card.png'))

            # Play / overlay / close on the desktop size (and one phone size)
            if label in ('1280x800', '390x844'):
                await pg.locator('[data-crypt-card] .tt-ns-play').click()
                await pg.wait_for_selector('#tt-crypt-ov iframe', timeout=5000)
                await pg.wait_for_timeout(1500)
                st2 = await card_state(pg)
                # Game loading: iframe present and (optionally) body starts painting
                loaded = False
                try:
                    frame = pg.frame_locator('#tt-crypt-ov iframe')
                    # title screen or canvas should appear
                    await pg.wait_for_timeout(800)
                    loaded = st2['overlay'] and st2['iframeSrc'] and 'tt-live/crypt' in (st2['iframeSrc'] or '')
                except Exception as e:
                    loaded = False
                    st2['frame_err'] = str(e)
                ok(f'{label}_overlay_opens', loaded and st2['closeBtn'] and st2['newTab'], st2)
                await pg.screenshot(path=str(SHOTS / f'{label}-overlay.png'))
                await pg.locator('#tt-crypt-ov .tt-ns-ov-x').click()
                await pg.wait_for_timeout(200)
                gone = await pg.evaluate("() => !document.getElementById('tt-crypt-ov')")
                ok(f'{label}_overlay_closes', gone, {'gone': gone})
                await pg.screenshot(path=str(SHOTS / f'{label}-after-close.png'))

            # relevant errors: our script or the page itself, ignore leftover 3p if any
            ours = [e for e in errs if ('arcade-card' in e.lower() or 'crypt' in e.lower() or e.startswith('pageerror'))]
            ok(f'{label}_no_console_errors', len(errs) == 0, {'all': errs[:8], 'ours': ours})
            ERRS.extend(errs)
            await ctx.close()

        # --- delayed Skullz script: Crypt first, Skullz arrives later, order must end Skullz then Crypt, once ---
        ctx = await b.new_context(viewport={'width': 1280, 'height': 800})
        pg = await ctx.new_page()
        errs = await collect_page(pg)
        delay_url = URL.replace('arcade-card-local.html', 'arcade-card-delay.html')
        await pg.goto(delay_url, wait_until='domcontentloaded')
        # crypt may appear first
        await pg.wait_for_function("() => document.querySelector('#tt-arc [data-crypt-card]')", timeout=8000)
        await pg.wait_for_function("() => document.querySelector('#tt-arc [data-sk-card]')", timeout=8000)
        await pg.wait_for_timeout(400)
        st = await card_state(pg)
        ok('delay_crypt_once', st['nCrypt'] == 1, st)
        ok('delay_order_skullz_then_crypt', st['nSkullz'] == 1 and st['cryptAfterSkullz'] and st['order'][:2] == ['skullz', 'crypt'] or (st['order'].count('crypt')==1 and st['order'].index('skullz') < st['order'].index('crypt')), st)
        ours = [e for e in errs if ('arcade-card' in e.lower() or e.startswith('pageerror'))]
        ok('delay_no_console_errors', len(errs) == 0, {'all': errs[:8], 'ours': ours})
        await pg.screenshot(path=str(SHOTS / '1280x800-delay-order.png'))
        await ctx.close()
        await b.close()

    failed = [k for k,v in R.items() if not v['ok']]
    print('---')
    print(json.dumps({'passed': sum(1 for v in R.values() if v['ok']), 'failed': failed, 'n': len(R), 'secs': round(time.time()-t0,2)}, indent=2))
    Path('/workspace/crypt/tests/test_arcade_card_output.json').write_text(json.dumps({'R': R, 'ERRS': ERRS}, indent=2))
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    asyncio.run(main())
