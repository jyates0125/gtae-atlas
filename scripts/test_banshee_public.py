"""Exercise actual packaged Atlas Banshee, not a staging fixture."""
from pathlib import Path
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from threading import Thread
import hashlib
from playwright.sync_api import sync_playwright,expect
root=Path(__file__).resolve().parents[1]/'public'
pins={'banshee-body.glb':'9820150d74ca8d46a425663799411d5b7d40f18e16930f9d79f07ce8f2d0ccd1','banshee-rims.glb':'3bd7fa6ff16b5570e28c224da435050369c9e7bd6de56e06eb2441ea32e52e5c'}
for name,pin in pins.items():
 assert hashlib.sha256((root/'assets/forge/banshee'/name).read_bytes()).hexdigest()==pin
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}'
out=Path('banshee-public-evidence');out.mkdir(exist_ok=True)
try:
 with sync_playwright() as p:
  b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
  for width in (390,1440):
   ctx=b.new_context(viewport={'width':width,'height':844})
   page=ctx.new_page()
   page.goto(url+'/atlas-vehicle-configurator.html?world=vi&model=vi_banshee#vehicle-showroom')
   expect(page.locator('#bansheeLiveFrame')).to_be_visible(timeout=60000)
   frame=page.frame_locator('#bansheeLiveFrame')
   expect(frame.locator('#stage')).to_have_attribute('data-ready','true',timeout=90000)
   expect(frame.locator('#named-build-host')).to_have_attribute('data-ready','true')
   canvas=frame.locator('#stage canvas')
   expect(canvas).to_be_visible()
   before=canvas.evaluate('c=>c.toDataURL()')
   frame.locator('#primary').evaluate("e=>{e.value='#e14229';e.dispatchEvent(new Event('input',{bubbles:true}))}")
   frame.locator('#rimStyle').select_option('alternate')
   assert canvas.evaluate('c=>c.toDataURL()')!=before
   frame.locator('#named-build-host input').fill('Public Banshee')
   frame.get_by_role('button',name='Save new build').click()
   data=page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1'))")
   item=data['builds'][0]
   assert item['world']=='vi' and item['model']=='vi_banshee' and len(item['settings'])==21
   assert item['settings']['primary']=='#e14229' and item['settings']['rimStyle']=='alternate'
   canvas.screenshot(path=str(out/f'banshee-{width}.png'))
   page.goto(url+'/atlas-forge-collections.html#collection')
   row=page.locator('.fc-entry').filter(has_text='Public Banshee')
   expect(row).to_be_visible(timeout=30000)
   row.get_by_role('link',name='Open in Forge Studio').click()
   frame=page.frame_locator('#bansheeLiveFrame')
   expect(frame.locator('#named-build-host')).to_have_attribute('data-ready','true',timeout=90000)
   expect(frame.locator('#primary')).to_have_value('#e14229')
   expect(frame.locator('#rimStyle')).to_have_value('alternate')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
   ctx.close()
  b.close()
finally:server.shutdown()
print('PASS actual packaged Banshee model, live pixel changes, named Garage save and restore, 390/1440')
