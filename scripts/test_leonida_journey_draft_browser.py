#!/usr/bin/env python3
"""Actual guest journal draft recovery; no changes to persistent profile schema."""
import json, os, threading
from pathlib import Path
from functools import partial
from contextlib import contextmanager
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
KEY='team-jura-vi-journeys-v1'
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
class BrowserTestServer(ThreadingHTTPServer):
    """Local fixture with an orderly shutdown before Python finalization."""
    daemon_threads = False
    block_on_close = True
    request_queue_size = 128

    def get_request(self):
        conn, addr = super().get_request()
        conn.settimeout(15)
        return conn, addr

@contextmanager
def running_server(handler):
    with BrowserTestServer(('127.0.0.1', 0), handler) as server:
        worker = threading.Thread(target=server.serve_forever, name='leonida-fixture')
        worker.start()
        try:
            yield server
        finally:
            server.shutdown()
            worker.join()

with running_server(partial(Quiet,directory=str(ROOT/'public'))) as server:
    base=f'http://127.0.0.1:{server.server_port}/'
    with sync_playwright() as p:
        browser=p.chromium.launch(channel='msedge' if os.getenv('ATLAS_BROWSER')=='msedge' else None)
        for width in (390,1440):
            ctx=browser.new_context(viewport={'width':width,'height':844},accept_downloads=True)
            ctx.route('https://**/*',lambda r:r.abort())
            page=ctx.new_page()
            page.goto(base+'atlas-activities.html?mode=vi',wait_until='domcontentloaded')
            expect(page.locator('#viJourney')).to_be_visible()
            page.locator('#vj-new').fill('Run one')
            page.locator('#vj-add').click()
            expect(page.locator('#vj-status')).to_have_text('New independent journey created.')
            saved=page.evaluate('(k)=>localStorage.getItem(k)',KEY)
            profile=json.loads(saved)['active']
            draft=page.locator('#vj-draft-download')
            expect(draft).to_be_hidden()
            page.locator('#vj-goal').fill('Find the next location')
            page.locator('#vj-spoilers').check()
            page.locator('#vj-notes').fill('Private test note')
            page.locator('#vj-spoilers').uncheck()
            expect(page.locator('#vj-notes')).to_be_hidden()
            expect(draft).to_be_visible()
            expect(page.locator('#vj-discovery-profile')).to_be_hidden()
            assert page.evaluate("()=>!window.dispatchEvent(new Event('beforeunload',{cancelable:true}))")
            with page.expect_download() as download: draft.click()
            data=json.loads(Path(download.value.path()).read_text())
            assert data['kind']=='leonida-unsaved-journey-recovery'
            assert data['profile']==profile and data['fields']['notes']=='Private test note'
            assert data['fields']['goal']=='Find the next location'
            assert page.evaluate('(k)=>localStorage.getItem(k)',KEY)==saved
            # Reload cancel preserves the draft. Successful save removes the guard.
            page.once('dialog',lambda dialog:dialog.dismiss())
            page.locator('#vj-reload').click()
            expect(page.locator('#vj-goal')).to_have_value('Find the next location')
            page.locator('#vj-save').click()
            expect(page.locator('#vj-status')).to_have_text('Journey saved on this device.')
            expect(draft).to_be_hidden()
            assert page.evaluate("()=>window.dispatchEvent(new Event('beforeunload',{cancelable:true}))")
            page.reload(wait_until='domcontentloaded')
            expect(page.locator('#vj-goal')).to_have_value('Find the next location')
            expect(page.locator('#vj-notes')).to_be_hidden()
            page.locator('#vj-goal').fill('Discard this edit')
            expect(draft).to_be_visible()
            page.once('dialog',lambda dialog:dialog.accept())
            page.locator('#vj-reload').click()
            expect(page.locator('#vj-goal')).to_have_value('Find the next location')
            expect(draft).to_be_hidden()
            assert page.evaluate("()=>window.dispatchEvent(new Event('beforeunload',{cancelable:true}))")
            assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
            ctx.close()
        browser.close()
print('PASS Leonida journey draft guard, explicit private draft download, save and discard on phone and desktop')
