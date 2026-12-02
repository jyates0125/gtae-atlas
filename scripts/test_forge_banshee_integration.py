from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from threading import Thread
from playwright.sync_api import sync_playwright, expect
import json
ROOT=Path(__file__).resolve().parents[1]
EVIDENCE=ROOT/'qa-evidence'/'forge-banshee'
EVIDENCE.mkdir(parents=True,exist_ok=True)
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(ROOT)))
Thread(target=server.serve_forever,daemon=True).start()
base=f'http://127.0.0.1:{server.server_port}/'
def ready(page):
 expect(page.locator('#stage')).to_have_attribute('data-ready','true',timeout=90000)
 expect(page.locator('#named-build-host')).to_have_attribute('data-ready','true',timeout=20000)
 expect(page.locator('#stage canvas')).to_be_visible()
 assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+2')
with sync_playwright() as p:
 browser=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
 for width in (390,1440):
  page=browser.new_page(viewport={'width':width,'height':900})
  page.route('**/*',lambda route: route.continue_() if route.request.url.startswith(base) or route.request.url.startswith(('data:','blob:')) else route.abort())
  page.goto(base+'atlas-vehicle-configurator.html?model=banshee',wait_until='domcontentloaded')
  expect(page.locator('#forgeDetailedEntry').get_by_role('link',name='Customize 3D · HSW')).to_be_visible(timeout=25000)
  page.evaluate("""() => {localStorage.setItem('team-jura-atlas93-garage-v1',JSON.stringify({garages:['Office Garage','Nightclub']}));localStorage.setItem('team-jura-vi-garage-properties-v1',JSON.stringify({schema:1,owned:{mitchell:true,paradise:true}}));localStorage.setItem('unchanged-test-marker','preserve')}""")
  page.locator('#forgeDetailedEntry').get_by_role('link',name='Customize 3D · HSW').click()
  ready(page)
  page.locator('#primary').fill('#123456')
  page.locator('#rimStyle').select_option('alternate')
  page.locator('#tireLettering').fill('ELARIO')
  page.get_by_label('Build name',exact=True).fill('Midnight')
  page.get_by_label('Garage property',exact=True).select_option('Office Garage')
  page.get_by_role('button',name='Save new build').click()
  expect(page.locator('#named-build-host [role=status]')).to_contain_text('Saved to My Garage')
  stored=page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1')).builds")
  assert len(stored)==1 and stored[0]['world']=='v-online' and stored[0]['variant']=='hsw' and stored[0]['settings']['primary']=='#123456'
  page.screenshot(path=str(EVIDENCE/f'online-{width}.png'))
  page.locator('#returnGarage').click()
  card=page.locator('.fc-entry').filter(has=page.get_by_role('heading',name='Midnight',exact=True))
  expect(card).to_have_count(1,timeout=20000)
  card.get_by_role('link',name='Open in Forge Studio').click()
  ready(page)
  expect(page.locator('#primary')).to_have_value('#123456')
  expect(page.locator('#rimStyle')).to_have_value('alternate')
  expect(page.locator('#tireLettering')).to_have_value('ELARIO')
  expect(page.get_by_label('Garage property',exact=True)).to_have_value('Office Garage')
  page.goto(base+'atlas-vehicle-configurator.html?world=vi&model=vi_banshee',wait_until='domcontentloaded')
  page.locator('#forgeDetailedEntry').get_by_role('link',name='Customize 3D · standard').click(timeout=25000)
  ready(page)
  expect(page.get_by_label('Saved builds',exact=True).locator('option')).to_have_count(1)
  page.locator('#primary').fill('#8844cc')
  page.get_by_label('Build name',exact=True).fill('Midnight')
  page.get_by_label('Garage property',exact=True).select_option('mitchell')
  page.get_by_role('button',name='Save new build').click()
  expect(page.locator('#named-build-host [role=status]')).to_contain_text('Saved to My Garage')
  stored=page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1')).builds")
  assert len(stored)==2 and stored[0]['settings']['primary']=='#123456' and stored[1]['world']=='vi' and stored[1]['property']['id']=='mitchell'
  assert page.evaluate("localStorage.getItem('unchanged-test-marker')")=='preserve'
  page.screenshot(path=str(EVIDENCE/f'vi-{width}.png'))
  page.close()
  print(f'PASS actual WebGL, existing workshop route, HSW / VI isolation and real Garage round-trip at {width}px',flush=True)
 browser.close()
server.shutdown()
