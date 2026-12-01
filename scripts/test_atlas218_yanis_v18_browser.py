#!/usr/bin/env python3
"""Current Leonida research map: real day, Scaly and Loki imagery, fit and saved pins."""
import os,threading
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
PUBLIC=ROOT/'public'
assert (PUBLIC/'atlas-research.html').is_file(),'Build public/ before browser acceptance'
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
class Server(ThreadingHTTPServer):
 request_queue_size=64
 daemon_threads=True
server=Server(('127.0.0.1',0),partial(Quiet,directory=str(PUBLIC)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%s/'%server.server_port
engine=os.getenv('ATLAS_BROWSER','chromium')
try:
 with sync_playwright() as p:
  browser=p.chromium.launch(headless=True,**({'channel':'msedge'} if engine=='msedge' else {}))
  for width,height in ((1440,900),(390,844)):
   context=browser.new_context(viewport={'width':width,'height':height},
    device_scale_factor=1,reduced_motion='reduce',is_mobile=(width==390),has_touch=(width==390))
   page=context.new_page()
   page.goto(base+'atlas-research.html',wait_until='domcontentloaded',timeout=45000)
   page.wait_for_function('window.TeamJuraResearch95 && document.getElementById("j172-pins")',timeout=25000)
   expect(page.locator('.mapcredit')).to_contain_text('In-game day imagery')
   assert page.locator('#researchMapStyle').input_value()=='day'
   expect(page.locator('#researchConfidence')).to_contain_text('not gameplay verified')
   assert page.locator('.j95-map-confidence').count()==0
   state=page.evaluate('window.TeamJuraResearch95.camera()')
   assert state==page.evaluate('window.TeamJuraResearch95.overview()'),('Wrong initial overview',state)
   assert page.evaluate('''() => { const c=window.TeamJuraResearch95.camera(),r=document.querySelector('#map').getBoundingClientRect(),s=2**c.z/32; return 20000*s<=r.width-31 && 18900*s<=r.height-99; }'''),'Leonida extent cropped'
   assert page.locator('#map').evaluate('(e)=>e.getBoundingClientRect().width>200')
   if width==390:
    assert page.locator('#maparea').evaluate('(e)=>e.getBoundingClientRect().top<200'),'Research map not first on mobile'
    assert not page.locator('.j4749-research-details').get_attribute('open'),'Advanced source links should be collapsed'
    for target in ('#researchMapStyle','#toggleRail','#home'):
     assert page.locator(target).evaluate("""e => { const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return t===e||e.contains(t); }"""),target+' blocked by another control'
   # GTADB-sourced map imagery retains its source-specific credits: fail if the initial view
   # never draws actual imagery. A blank canvas is not a usable map.
   page.wait_for_function("""() => /[1-9][0-9]* tiles loaded/.test(
      document.querySelector('#mapStatus')?.textContent||'')""",timeout=35000)
   assert page.locator('#j172-pins').get_attribute('aria-pressed')=='false'
   out=ROOT/'qa-evidence'/engine/'yanis-v18'
   out.mkdir(parents=True,exist_ok=True)
   page.screenshot(path=str(out/('research-'+str(width)+'.png')),animations='disabled',full_page=False,timeout=20000)
   page.locator('#j172-pins').click()
   assert page.locator('#j172-pins').get_attribute('aria-pressed')=='true'
   assert page.locator('#showResearchPins').is_checked()
   assert page.evaluate("localStorage.getItem('jura101-research-pins-visible')")=='true'
   page.locator('#j172-pins').click()
   assert page.locator('#j172-pins').get_attribute('aria-pressed')=='false'
   assert page.evaluate("localStorage.getItem('jura101-research-pins-visible')")=='false'
   page.locator('#zoomIn').click()
   assert page.evaluate("window.TeamJuraResearch95.camera().z")>state['z']
   # Verify the phone toolbar never blocks native map controls.
   assert page.locator('#j172-back').is_visible()
   if width==390:
    assert page.locator('#home').evaluate("""e => {
     const r=e.getBoundingClientRect(), t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
     return t===e || e.contains(t);
    }"""),'Research toolbar intercepts Fit map button'
   page.locator('#home').click()
   assert page.evaluate('window.TeamJuraResearch95.camera()')==page.evaluate('window.TeamJuraResearch95.overview()')
   for style,credit in [('yanis,18','Yanis V18'),('dupzor,51','DUPZOR V51'),('day','In-game day imagery')]:
    page.locator('#researchMapStyle').select_option(style)
    expect(page.locator('.mapcredit')).to_contain_text(credit)
    assert page.evaluate('window.TeamJuraResearch95.mapView()')==style
    page.wait_for_function("""() => /[1-9][0-9]* tiles loaded/.test(document.querySelector('#mapStatus')?.textContent||'')""",timeout=35000)
    assert page.evaluate('window.TeamJuraResearch95.camera()')==page.evaluate('window.TeamJuraResearch95.overview()')
   # Route editor: stable identity, duplicate prevention, explicit stop order and share state.
   page.wait_for_function("window.TeamJuraResearch95.records().filter(r=>r.positioned).length>1")
   ids=page.evaluate("window.TeamJuraResearch95.records().filter(r=>r.positioned).slice(0,2).map(r=>r.id)")
   for ident in ids:
    assert page.evaluate("(id)=>window.TeamJuraResearch95.selectId(id)",ident)
    page.locator('#placeRoute').click()
   page.locator('#placeRoute').click()
   expect(page.locator('#routeStatus')).to_contain_text('already in the route')
   assert page.evaluate("window.TeamJuraResearch95.route().map(r=>r.id)")==ids
   assert page.locator('#closePlace').evaluate("e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t===e||e.contains(t)}"),'Selected location close button obstructed'
   page.locator('#closePlace').click()
   assert page.evaluate("!new URL(location.href).searchParams.has('place')")
   if width==390 and not page.locator('#rail').evaluate("(e)=>e.classList.contains('open')"):
    page.locator('#toggleRail').click()
   up=page.locator('#routeList .route-entry').nth(1).get_by_role('button',name='Move stop up',exact=False)
   up.scroll_into_view_if_needed()
   assert up.evaluate("e=>{const r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);return t===e||e.contains(t)}"),'Route control blocked by map toolbar'
   up.click()
   assert page.evaluate("window.TeamJuraResearch95.route().map(r=>r.id)")==ids[::-1]
   page.locator('#routeReverse').click()
   assert page.evaluate("window.TeamJuraResearch95.route().map(r=>r.id)")==ids
   page.locator('#routeList .route-entry').first.get_by_role('button',name='Remove stop',exact=False).click()
   assert page.evaluate("window.TeamJuraResearch95.route().map(r=>r.id)")==ids[1:]
   page.locator('#routeClear').click()
   expect(page.locator('#routeCSV')).to_be_disabled()
   if width==390: page.locator('#railClose').click()
   page.locator('#home').click()
   page.locator('#j172-bright').click()
   assert 'brightness(1.12)' in page.locator('#map').evaluate('(e)=>getComputedStyle(e).filter')
   page.locator('#j172-bright').click()
   assert page.locator('#map').evaluate('(e)=>getComputedStyle(e).filter')=='none'
   page.locator('#j172-expand').click()
   assert 'j172-full-map' in page.locator('#maparea').get_attribute('class')
   # The explicit Back control must exit expanded mode without navigation.
   page.locator('#j172-back').click()
   assert 'j172-full-map' not in page.locator('#maparea').get_attribute('class')
   page.locator('#j172-expand').click()
   assert 'j172-full-map' in page.locator('#maparea').get_attribute('class')
   page.keyboard.press('Escape')
   assert 'j172-full-map' not in page.locator('#maparea').get_attribute('class')
   if width==390:
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth+1'),'Mobile research page overflows phone'
   print('PASS current research map '+engine+' '+str(width)+': day/Scaly/Loki imagery, responsive fit, pin toggle/storage, zoom, brightness, expand/Escape',flush=True)
   context.close()
  browser.close()
finally:
 server.shutdown()
