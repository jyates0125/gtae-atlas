import os, threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from playwright.sync_api import sync_playwright, expect
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'qa-evidence'/'atlas4709'/os.getenv('ATLAS_BROWSER','chromium')
OUT.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
class AssetServer(ThreadingHTTPServer):
 request_queue_size=128
 def get_request(self):
  conn,addr=super().get_request()
  conn.settimeout(15)
  return conn,addr
with AssetServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT/'public'))) as server:
 server.daemon_threads=False
 server.block_on_close=True
 thread=threading.Thread(target=server.serve_forever)
 thread.start()
 try:
  base=f'http://127.0.0.1:{server.server_port}/'
  with sync_playwright() as pw:
   browser=pw.chromium.launch(**({'channel':'msedge'} if os.getenv('ATLAS_BROWSER')=='msedge' else {}))
   for width in (390,1440):
    ctx=browser.new_context(viewport={'width':width,'height':844})
    page=ctx.new_page()
    page.goto(base+'index.html')
    expect(page.locator('.j4709-entry')).to_have_count(0)
    page.locator('a.action.primary').click()
    expect(page).to_have_url(base+'atlas-dashboard.html')
    for path in ('atlas-dashboard.html',):
     # Guest navigation already loaded the canonical home. Do not immediately
     # reload it and abort in-flight local artwork responses.
     expect(page).to_have_url(base+path)
     panel=page.locator('.j4709-entry')
     expect(panel).to_be_visible()
     assert panel.evaluate("(e)=>{const hero=e.parentElement.querySelector('.j130-public-hero,.j223-hero');return !!hero && Boolean(hero.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)}")
     assert panel.evaluate("(e)=>{const worlds=e.parentElement.querySelector('.j223-worlds');return !!worlds && Boolean(worlds.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)}"), 'Game selection must precede collections on current home'
     for target in ('atlas-forge-collections.html','atlas90-vehicles5.html?world=story','atlas90-vehicles5.html?world=online','atlas90-vehicles6.html','atlas90-weapons.html?world=story','atlas90-weapons.html?world=online','atlas90-weapons6.html'):
      expect(panel.locator(f'a[href="./{target}"]')).to_have_count(1)
     for img in panel.locator('img').all():
      img.scroll_into_view_if_needed()
      expect(img).to_be_visible()
      # Wait for actual local image decode; a broken/absent image still fails.
      try:
       page.wait_for_function('(e)=>e.complete && e.naturalWidth>0',arg=img.element_handle(),timeout=15000)
       assert img.evaluate('(e)=>e.decode().then(()=>e.naturalWidth>0)')
      except Exception as error:
       raise AssertionError(('Collection artwork failed',width,img.get_attribute('src'),img.evaluate('(e)=>({complete:e.complete,width:e.naturalWidth,currentSrc:e.currentSrc})'))) from error
     assert panel.evaluate('(e)=>e.scrollWidth<=e.clientWidth+2')
     panel.screenshot(path=str(OUT/f'{path}-{width}.png'),animations='disabled')
     if path=='atlas-dashboard.html':
      cards=page.locator('#featuredGrid>.world-card')
      expect(cards).to_have_count(4,timeout=15000)
      for world in cards.all():
       assert world.evaluate('(e)=>{const r=e.getBoundingClientRect();return r.left>=-2&&r.right<=innerWidth+2&&r.width>0}'),('featured world exceeds viewport',width,world.get_attribute('href'))
     overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
     assert overflow<=2, ('page overflow',path,width,overflow,page.evaluate('''()=>[...document.querySelectorAll('body *')].filter(e=>e.getBoundingClientRect().right>innerWidth+2&&getComputedStyle(e).position!=='fixed').slice(0,15).map(e=>[e.tagName,e.className,Math.round(e.getBoundingClientRect().right)])'''))
    page.goto(base+'atlas-forge-collections.html')
    expect(page.locator('.c-hero')).to_have_css('background-image',__import__('re').compile('atlas93-garage-hero'))
    expect(page.get_by_role('link',name='Browse & compare GTA VI vehicles')).to_be_visible()
    for query,art in (('', 'jura161-vehicles.webp'),('?world=vi','jura161-vehicles6.webp')):
     page.goto(base+'atlas-vehicle-configurator.html'+query)
     expect(page.locator('.c-hero')).to_have_css('background-image',__import__('re').compile(art))
     page.locator('.c-hero').screenshot(path=str(OUT/f'forge-{art}-{width}.png'),animations='disabled')
    ctx.close()
   browser.close()
 finally:
  server.shutdown()
  thread.join(timeout=10)
  assert not thread.is_alive(), 'Test HTTP server failed to stop'
print('PASS home entry, world links, art decode, mobile fit and workshop headers')
