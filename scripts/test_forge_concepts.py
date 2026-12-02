import json,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
root=Path('public')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
out=Path('qa-evidence/forge-concepts');out.mkdir(parents=True,exist_ok=True)
report=[]
try:
 with sync_playwright() as pw:
    browser=pw.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for width in (390,1440):
      ctx=browser.new_context(viewport={'width':width,'height':900})
      external=[];errors=[]
      def route(r):
        if r.request.url.startswith((url,'blob:','data:')):r.continue_()
        else:external.append(r.request.url);r.abort()
      ctx.route('**/*',route)
      page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
      page.goto(url+'atlas-forge-collections.html')
      page.get_by_role('link',name='Explore FORGE Concepts · interactive studio').click()
      for id in ('hypercar','wedge','rally','endurance','streamliner'):
        page.locator('#vehicle').select_option(id)
        expect(page.locator('body')).to_have_attribute('data-model',id,timeout=60000)
        expect(page.locator('body')).to_have_attribute('data-state','ready',timeout=60000)
        canvas=page.locator('canvas')
        before=canvas.screenshot()
        (out/f'{id}-{width}.png').write_bytes(before)
        if id!='streamliner':
          for role,color in [('paint','#e22aab'),('wheel','#17e96f'),('light','#277cff')]:
            expect(page.locator('#'+role)).to_be_visible()
            page.locator('#'+role).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input"))}',color)
            assert canvas.screenshot()!=before,(id,role,'no rendered change')
            page.locator('#reset').click()
          page.locator('#paint').evaluate('(el)=>{el.value="#ba26ef";el.dispatchEvent(new Event("input"))}')
          page.locator('#name').fill('Test '+id);page.locator('#save').click()
          expect(page.locator('#saveStatus')).to_have_text('Build saved')
          page.locator('#reset').click()
          page.locator('#saved').select_option(str(len(report)%5))
          page.locator('#open').click()
          expect(page.locator('#saveStatus')).to_have_text('Build opened')
          expect(page.locator('#paint')).to_have_value('#ba26ef')
        else:
          for role in ('paint','wheel','light'):expect(page.locator('#'+role)).to_be_hidden()
        for mode in ('side','rear','front'):page.locator('#'+mode).click()
        assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
        report.append(dict(id=id,width=width))
      assert not errors,errors
      assert not external,external
      ctx.close()
    browser.close()
finally:server.shutdown()
(out/'results.json').write_text(json.dumps(report,indent=2))
print('PASS',len(report),'published compressed concept viewport checks')
