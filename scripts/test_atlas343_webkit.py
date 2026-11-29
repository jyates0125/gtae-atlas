#!/usr/bin/env python3
"""Additional WebKit evidence, not a physical iPhone or release approval."""
import json, sys, threading
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
root=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
out.mkdir(parents=True,exist_ok=True)
assert json.loads((root/'atlas-build-identity.json').read_text())['revision']=='89e8f74d5e5e87815d100b02ce576bc2b0a61907'
class Server(ThreadingHTTPServer):
    request_queue_size=128
    daemon_threads=True
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=Server(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.webkit.launch()
        ctx=browser.new_context(**p.devices['iPhone 13'],reduced_motion='reduce')
        ctx.route('https://**/*',lambda r:r.abort())
        page=ctx.new_page()
        page.clock.set_fixed_time(datetime(2026,11,24,10,tzinfo=timezone.utc))
        feed={'schema':1,'rotations':{'cayo-chests':{'activeIds':['cayo-chest-10','cayo-chest-11'],'checkedAtUtc':'2026-11-24T06:00:00Z','validUntilUtc':'2026-11-25T06:00:00Z','source':'QA fixture'}}}
        page.route('https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json',lambda r:r.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'}))
        issues=[]
        page.on('pageerror',lambda error:issues.append(str(error)))
        page.goto(base+'index.html',wait_until='domcontentloaded')
        expect(page.locator('.j4728-signin')).to_be_disabled()
        page.locator('a.action.primary').click()
        expect(page).to_have_url(base+'atlas-dashboard.html')
        expect(page.locator('#j132-nav-toggle')).to_be_visible()
        page.screenshot(path=str(out/'guest-dashboard.png'))
        print('PASS WebKit guest entry',flush=True)
        page.goto(base+'heist-cayo-perico.html',wait_until='domcontentloaded')
        expect(page.locator('#j180-shell')).to_be_visible(timeout=30000)
        expect(page.locator('.j180-chest')).to_have_count(19,timeout=30000)
        expect(page.locator('.j180-chest-active')).to_have_count(2,timeout=30000)
        page.get_by_role('button',name='Today’s two',exact=True).click()
        expect(page.locator('.j180-chest:visible')).to_have_count(2)
        page.get_by_role('button',name='All 19 possible',exact=True).click()
        expect(page.locator('.j180-chest:visible')).to_have_count(19)
        page.locator('.j180-menu-link').filter(has_text='Entry & exit planning').click()
        expect(page.locator('#j171-cayo-board')).to_be_visible()
        page.get_by_role('combobox',name='Approach vehicle',exact=True).select_option('Longfin')
        page.get_by_role('button',name='Tunnel / stealth').click()
        assert len(page.evaluate('window.teamJuraCayoRoute.getRoute()'))==3
        page.reload(wait_until='domcontentloaded')
        page.wait_for_function("JSON.parse(localStorage.getItem('teamjura-cayo-mission-v1'))?.approach==='Longfin'")
        page.screenshot(path=str(out/'cayo.png'))
        print('PASS WebKit Cayo fixture, route and local progress',flush=True)
        for path in ('atlas.html','atlas-online.html','atlas-vi.html'):
            response=page.goto(base+path,wait_until='domcontentloaded')
            assert response and response.ok
            expect(page.locator('#atlasCanvas')).to_be_visible(timeout=30000)
            expect(page.locator('#j132-nav-toggle')).to_be_visible(timeout=20000)
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            if path=='atlas-vi.html':
                summary=page.locator('#j217-vi-hub>summary')
                summary.scroll_into_view_if_needed()
                page.wait_for_function("""()=>{const t=document.querySelector('.maptop'),b=document.querySelector('#j217-vi-hub>summary');return !!t&&!!b&&b.getBoundingClientRect().top>=t.getBoundingClientRect().bottom-1}""",timeout=15000)
                summary.click()
                expect(page.locator('#j217-vi-hub')).to_have_attribute('open','')
            page.screenshot(path=str(out/(path+'.png')))
            print('PASS WebKit map '+path,flush=True)
        page.goto(base+'atlas-characters.html?game=vi&q=Jason&profile=character%3Ajason',wait_until='domcontentloaded')
        expect(page.locator('#j222-profile-dialog h2')).to_have_text('Jason Duval',timeout=20000)
        expect(page.locator('#j222-profile-dialog .j222-profile-media img')).to_be_visible()
        page.screenshot(path=str(out/'character.png'))
        page.locator('#j222-profile-dialog .u-close').click()
        expect(page.locator('#j222-profile-dialog')).to_be_hidden()
        assert not issues,issues
        ctx.close()
        browser.close()
        print('PASS exact-candidate WebKit compatibility; native device approval still required',flush=True)
finally:
    server.shutdown()
