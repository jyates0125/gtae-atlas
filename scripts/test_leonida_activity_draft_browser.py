"""Browser regression for draft recovery using the real tracker with a scoped journey fixture."""
import json
import os
import threading
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
KEY = 'team-jura-vi-activity-counts-v1'
A = 'vj-' + 'a' * 32
B = 'vj-' + 'b' * 32
J = 'team-jura-vi-journeys-v1'

class Fixture(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass
    def do_GET(self):
        if self.path.startswith('/fixture?'):
            html = b'''<!doctype html><meta name="viewport" content="width=device-width, initial-scale=1">
            <link rel="stylesheet" href="/atlas450-vi-progress.css">
            <div id="viJourney"></div><div id="j450-vi-progress"></div>
            <script src="/atlas450-vi-progress.js"></script>'''
            # The journey interface is not mounted in this isolated tracker fixture.
            html = html.replace(b'<script src="/atlas450', b'<script>window.JuraVIJourney={KEY:"team-jura-vi-journeys-v1",read:s=>({state:JSON.parse(s.getItem("team-jura-vi-journeys-v1"))})}</script><script src="/atlas450')
            self.send_response(200)
            self.send_header('Content-Type', 'text/html')
            self.end_headers()
            self.wfile.write(html)
        else:
            super().do_GET()

def guarded(page):
    return page.evaluate("()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))")

with ThreadingHTTPServer(('127.0.0.1', 0), partial(Fixture, directory=str(ROOT))) as server:
    worker = threading.Thread(target=server.serve_forever, daemon=True)
    worker.start()
    try:
        url = f'http://127.0.0.1:{server.server_port}/fixture?mode=vi'
        with sync_playwright() as p:
            browser = p.chromium.launch(executable_path=os.getenv('ATLAS_CHROMIUM_PATH') or None)
            for width in (390, 1440):
                ctx = browser.new_context(viewport={'width':width,'height':844}, accept_downloads=True)
                ctx.add_init_script(script=f"""localStorage.setItem({json.dumps(J)}, JSON.stringify({{profiles:[{{id:{json.dumps(A)},name:'First'}},{{id:{json.dumps(B)},name:'Second'}}]}}))""")
                page = ctx.new_page()
                page.goto(url)
                page.locator('.j450-progress details').first.locator('summary').click()
                scope = page.locator('#j450-scope')
                scope.select_option(A)
                field = page.locator('[data-progress-id="stunt-jumps"]')
                draft = page.locator('#j450-draft-download')
                status = page.locator('#j450-status')
                key = KEY + ':' + A
                expect(field).to_have_value('0')
                assert not guarded(page)
                field.fill('7')
                assert guarded(page)
                expect(draft).to_be_visible()
                field.dispatch_event('change')
                expect(status).to_have_text('Saved on this device.')
                assert not guarded(page)
                expect(draft).to_be_hidden()
                before = page.evaluate('(k)=>localStorage.getItem(k)', key)
                # Out of range values retain the draft without altering stored data.
                field.fill('131')
                field.dispatch_event('change')
                expect(status).to_contain_text('Draft retained')
                assert guarded(page)
                with page.expect_download() as event:
                    draft.click()
                data = json.loads(Path(event.value.path()).read_text())
                assert data['kind'] == 'leonida-unsaved-activity-recovery'
                assert data['profile'] == A
                assert data['edits'] == [{'id':'stunt-jumps','value':'131','expected':7,'badInput':False}]
                assert page.evaluate('(k)=>localStorage.getItem(k)', key) == before
                scope.select_option(B)
                expect(scope).to_have_value(A)
                page.once('dialog', lambda d:d.dismiss())
                page.locator('#j450-discard').click()
                assert guarded(page)
                expect(field).to_have_value('131')
                page.once('dialog', lambda d:d.accept())
                page.locator('#j450-discard').click()
                expect(field).to_have_value('7')
                assert not guarded(page)
                # Incomplete browser number syntax must not clear a previous valid count.
                field.fill('')
                field.press('e')
                assert field.evaluate('(el)=>el.validity.badInput')
                field.dispatch_event('change')
                expect(status).to_contain_text('valid whole number')
                assert page.evaluate('(k)=>localStorage.getItem(k)', key) == before
                assert guarded(page)
                page.once('dialog', lambda d:d.accept())
                page.locator('#j450-discard').click()
                expect(field).to_have_value('7')
                scope.select_option(B)
                expect(field).to_have_value('0')
                assert page.evaluate('(k)=>localStorage.getItem(k)', KEY+':'+B) is None
                assert page.evaluate('(k)=>localStorage.getItem(k)', key) == before
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1')
                ctx.close()
            browser.close()
    finally:
        server.shutdown()
        worker.join()
print('PASS Leonida activity draft guard, download, invalid input and scope isolation at 390/1440 px')
