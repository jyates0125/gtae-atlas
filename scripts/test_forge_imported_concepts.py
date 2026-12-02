from pathlib import Path
from functools import partial
from threading import Thread
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
root=Path('.').resolve()
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  for w in (390,1440):
   ctx=browser.new_context(viewport={'width':w,'height':900})
   page=ctx.new_page()
   page.goto(url+'atlas-vehicle-configurator.html#forge-concepts')
   expect(page.locator('#fcStage')).to_have_attribute('data-ready','true',timeout=60000)
   canvas=page.locator('#fcStage canvas')
   before=canvas.screenshot()
   for role in ('Paint','Wheel','Light'):
    page.locator('#fc'+role).evaluate('(e)=>{e.value="#ff24ad";e.dispatchEvent(new Event("input"))}')
    assert canvas.screenshot()!=before,role
    page.locator('#fcReset').click()
    assert canvas.screenshot()==before,role
   page.locator('#fcPaint').evaluate('(e)=>{e.value="#18ef69";e.dispatchEvent(new Event("input"))}')
   changed=canvas.screenshot()
   page.locator('#fcSave').click()
   page.locator('#fcReset').click()
   page.locator('#fcRestore').click()
   assert canvas.screenshot()==changed
   for view in ('side','rear','front'):page.locator('#fcWorkspace [data-fc-view="'+view+'"]').click()
   ctx.close()
  browser.close()
finally:server.shutdown()
print('PASS actual concept paint/wheel/light and saved design on mobile/desktop')
