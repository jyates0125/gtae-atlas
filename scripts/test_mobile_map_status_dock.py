"""Mobile map diagnostics must remain visible but never overlay gameplay controls."""
import os
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'public')))
server.daemon_threads=True
Thread(target=server.serve_forever,daemon=True).start()
try:
    with sync_playwright() as p:
        engine=os.getenv('ATLAS_BROWSER','chromium')
        browser=p.chromium.launch(headless=True,**({'channel':'msedge'} if engine=='msedge' else {}))
        for path in ('atlas.html','atlas-online.html','atlas-vi.html'):
            context=browser.new_context(viewport={'width':390,'height':844},has_touch=True)
            context.route('https://**/*',lambda route:route.abort())
            page=context.new_page()
            page.goto(f'http://127.0.0.1:{server.server_port}/{path}',wait_until='domcontentloaded')
            expect(page.locator('#j4750-map-health-dock > #tileHealth')).to_be_visible(timeout=20000)
            assert page.locator('#tileHealth').count()==1
            assert page.evaluate("""() => {const map=document.querySelector('.map-wrap').getBoundingClientRect(),status=document.querySelector('#tileHealth').getBoundingClientRect();return status.top>=map.bottom-1 && status.height>0;}"""),path
            assert page.evaluate("""() => { const s=document.querySelector('#tileHealth').getBoundingClientRect();return [...document.querySelectorAll('.map-actions button')].filter(b=>b.getClientRects().length).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=s.top||r.top>=s.bottom||r.right<=s.left||r.left>=s.right;});}"""),path
            # One live status, no duplicate state or text when switching layouts.
            page.set_viewport_size({'width':1440,'height':900})
            expect(page.locator('.map-wrap > #tileHealth')).to_be_attached(timeout=10000)
            expect(page.locator('#j4750-map-health-dock')).to_be_hidden()
            page.set_viewport_size({'width':390,'height':844})
            expect(page.locator('#j4750-map-health-dock > #tileHealth')).to_be_visible(timeout=10000)
            assert page.locator('#tileHealth').count()==1
            print(f'PASS {engine}: {path} mobile status dock, control clearance, desktop restore',flush=True)
            context.close()
        browser.close()
finally:
    server.shutdown()
