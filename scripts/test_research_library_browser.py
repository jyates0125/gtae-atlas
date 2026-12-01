"""Real public-build research library: local prompts, scope, responsive layout and honest preview."""
import os,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class Server(ThreadingHTTPServer):
 request_queue_size=64
 daemon_threads=True
server=Server(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'public')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(channel='msedge' if os.getenv('ATLAS_BROWSER')=='msedge' else None)
  for width in (390,1440):
   ctx=browser.new_context(viewport={'width':width,'height':900})
   ctx.route('https://**/*',lambda r:r.abort())
   page=ctx.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
   page.goto(base+'atlas98-landmarks.html',wait_until='domcontentloaded')
   expect(page.locator('.jl-card')).to_have_count(7)
   expect(page.locator('#jl-future-title')).to_have_text('Ask GTAE')
   expect(page.locator('.jl-future')).to_contain_text('AI answers and live research are not available')
   page.get_by_role('button',name='Which places inspired Leonida?').click()
   expect(page.locator('#jl-scope')).to_have_value('real')
   expect(page.locator('.jl-card')).to_have_count(1)
   expect(page.locator('.jl-card')).to_have_attribute('data-topic','real')
   expect(page.locator('#jl-question')).to_be_focused()
   page.locator('#jl-reset').click()
   expect(page.locator('.jl-card')).to_have_count(7)
   page.locator('#jl-question').fill('zzznothingmatches')
   expect(page.locator('.jl-card')).to_have_count(0)
   expect(page.locator('#jl-status')).to_contain_text('no answer was invented')
   page.locator('#jl-reset').click()
   page.wait_for_function("document.querySelectorAll('.landmark-entry').length>0")
   assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+1")
   assert not errors,errors
   out=ROOT/'qa-evidence'/('research-library-'+str(width)+'.png');out.parent.mkdir(exist_ok=True)
   page.screenshot(path=str(out),animations='disabled')
   ctx.close()
  browser.close()
finally:
 server.shutdown()
print('PASS research library phone/desktop: prompts, scope, no fabricated answer, landmark directory')
