import json,os,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
class Server(ThreadingHTTPServer):
    daemon_threads=False
    block_on_close=True
    request_queue_size=128
    def get_request(self):
        conn,addr=super().get_request()
        conn.settimeout(15)
        return conn,addr
with Server(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'public'))) as server:
    worker=threading.Thread(target=server.serve_forever)
    worker.start()
    try:
        with sync_playwright() as pw:
            browser=pw.chromium.launch(channel='msedge' if os.getenv('ATLAS_BROWSER')=='msedge' else None)
            for width in (390,1440):
                ctx=browser.new_context(viewport={'width':width,'height':844})
                ctx.route('https://**/*',lambda r:r.abort())
                data={'team-jura-atlas90-collection-v1':{'schema':1,'owned':{'vehicles5:adder':True,'vehicles5-story:buffalo':True,'vehicles6:vi_banshee':True}},'team-jura-atlas93-garage-v1':{'schema':1,'vehicles':{'sultan':{'note':'Dream build'},'adder':{'garage':'Nightclub'}}},'team-jura-atlas101-concept-presets-v1':{'schema':1,'builds':{'cheetah':{'model':'cheetah','paint':'#aa8844','name':'Workshop idea'}}}}
                ctx.add_init_script('Object.entries('+json.dumps(data)+').forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)))')
                p=ctx.new_page()
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-forge-collections.html')
                rows=p.locator('#forgeCollectionRows .fc-entry')
                expect(rows).to_have_count(5,timeout=20000)
                before=p.evaluate('()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))')
                p.locator('[data-fc-view="owned"]').click()
                expect(rows).to_have_count(3)
                expect(rows.filter(has_text='Sultan')).to_have_count(0)
                expect(rows.filter(has_text='Workshop idea')).to_have_count(0)
                p.locator('[data-fc-view="designs"]').click()
                expect(rows).to_have_count(3)
                expect(rows.filter(has_text='Sultan')).to_have_count(1)
                expect(rows.filter(has_text='Workshop idea')).to_have_count(1)
                expect(rows.filter(has_text='Buffalo')).to_have_count(0)
                p.locator('[data-fc-view="all"]').click()
                expect(rows).to_have_count(5)
                assert p.evaluate('()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))')==before
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                ctx.close()
            browser.close()
    finally:
        server.shutdown()
        worker.join()
print('PASS ownership, workshop ideas and showroom views remain independent; local bytes unchanged')
