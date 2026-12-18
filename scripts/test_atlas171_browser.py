#!/usr/bin/env python3
"""Playwright Cayo acceptance: click actual staging-built UI on desktop and phone."""
import os
import json
import threading
from datetime import datetime, timezone
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'public'
if not (OUT/'heist-cayo-perico.html').exists():
    raise SystemExit('Build the Cloudflare public/ output before running Cayo browser QA')
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(OUT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url='http://127.0.0.1:%s/heist-cayo-perico.html'%server.server_port
engine=os.environ.get('ATLAS_BROWSER','chromium')
path=ROOT/'qa-evidence'/engine
path.mkdir(parents=True,exist_ok=True)
try:
 with sync_playwright() as playwright:
    for kind,width,height in [('desktop',1440,900),('mobile',390,844)]:
        args={'headless':True}
        if engine=='msedge':args['channel']='msedge'
        browser=playwright.chromium.launch(**args)
        context=browser.new_context(viewport={'width':width,'height':height},device_scale_factor=1)
        page=context.new_page()
        # Deterministic independent daily channel fixture: no live data or account dependency.
        page.clock.set_fixed_time(datetime(2026,11,24,10,tzinfo=timezone.utc))
        feed={'schema':1,'rotations':{'cayo-chests':{'activeIds':['cayo-chest-10','cayo-chest-11'],'checkedAtUtc':'2026-11-24T06:00:00Z','validUntilUtc':'2026-11-25T06:00:00Z','source':'QA fixture'}}}
        feed['islandCatalog']=[{'id':'cayo-stash-'+str(n),'activityId':'cayo-stashes','name':'QA stash '+str(n),'x':x,'y':y,'sourceUrl':'https://gtamap.io/gta-online/daily/buried-stashes/','comparisonSource':'https://www.gtaboss.gg/gta-5-online/dailies','confidence':'source-crosschecked'} for n,x,y in [(18,4348.8,-4311.3),(19,4235.7,-4552.1),(20,4500,-4650)]]
        feed['rotations']['cayo-stashes']={'activeIds':['cayo-stash-18','cayo-stash-19'],'checkedAtUtc':'2026-11-24T06:00:00Z','validUntilUtc':'2026-11-25T06:00:00Z','source':'QA fixture'}
        page.route('https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json',lambda route:route.fulfill(json=feed,headers={'Access-Control-Allow-Origin':'*'}))
        page.route('**/data/online-rotation-current.json*',lambda route:route.fulfill(json=feed))
        page.goto(url,wait_until='domcontentloaded',timeout=50000)
        # The modern site header remains usable, but the old global floating
        # nav must not obstruct Cayo map search or its marker legend.
        assert page.locator('header nav').count()>0,'Primary site navigation is preserved'
        if page.locator('#j89-shell').count():
            assert page.locator('#j89-shell').evaluate("(e)=>getComputedStyle(e).display==='none'"),'Legacy All Pages dock must not cover the Cayo map'
        if page.locator('#j98-flow').count():
            assert page.locator('#j98-flow').evaluate("(e)=>getComputedStyle(e).display==='none'"),'Legacy map dock must not cover Cayo mission controls'
        directory=page.locator('.j132-nav')
        # Edge can finish parsing before the deferred navigation script mounts.
        # Wait for the actual menu rather than sampling the DOM once.
        directory.wait_for(state='attached',timeout=15000)
        assert directory.count()==1,'Searchable All Pages directory remains available'
        assert directory.evaluate("(e)=>getComputedStyle(e).position!=='fixed'"),'All Pages menu must not float over Cayo map'
        assert page.locator('#j132-nav-toggle').count()==1,'All Pages remains operable'
        # Atlas 18 flagship starts in map-first mode; open the linked planning drawer.
        page.locator('#j180-shell').wait_for(state='visible',timeout=30000)
        page.wait_for_function("document.querySelectorAll('.j180-chest').length === 19",timeout=20000)
        page.wait_for_function("Array.from(document.querySelectorAll('.j180-chest-active')).map(n=>n.dataset.chest).join(',')==='10,11'",timeout=20000)
        assert 'calculated / unverified' in page.locator('.j180-daily-status').inner_text()
        assert page.locator('.j180-chest').count()==19, 'Published data must not delete possible spawn references'
        page.wait_for_function("document.querySelectorAll('.j4740-stash-pin.is-current').length===2",timeout=25000)
        assert page.locator('.j4740-stash-pin').count()==3
        assert page.locator('.j4740-stash-pin:not([hidden])').count()==3,'All known areas are visible by default'
        assert page.locator('.j4740-stash-pin.is-inactive').count()==1
        assert 'Metal Detector' in page.locator('#j4740-stashes').inner_text()
        stash_inactive=page.locator('#j4740-stashes .j4740-stash-row[data-availability="inactive"]')
        assert stash_inactive.count()==1
        assert stash_inactive.locator('.j4740-stash-name').evaluate("(e)=>getComputedStyle(e).textDecorationLine.includes('line-through')")
        assert page.locator('#j4740-stashes .j4740-stash-row[data-availability="active"] .j4740-stash-name').evaluate_all("nodes=>nodes.length===2&&nodes.every(e=>getComputedStyle(e).textDecorationLine==='none')")
        page.get_by_role('button',name='Show today’s selections').click()
        assert page.locator('.j4740-stash-pin:not([hidden])').count()==2
        stash_inactive.click()
        assert 'not selected today' in page.locator('.j4740-stash-status').inner_text()
        page.get_by_role('button',name='Show all known search areas').click()
        assert page.locator('.j4740-stash-pin:not([hidden])').count()==3
        page.wait_for_function("['gta-wiki','local-trace'].includes(document.querySelector('#j167-heist-map')?.dataset.mapAsset)",timeout=30000)
        # All map sources now use one Elario SVG marker family. The bare
        # game-map raster was previously showing only yellow chest dots.
        page.locator('#j181-hotspots').wait_for(state='attached')
        marker=page.locator('.j181-hotspot[data-category="entry"]').first
        assert marker.locator('.j183-svg').count()==1,'Game map entry pin requires SVG icon'
        assert page.locator('.j181-hotspot .j183-svg').count()>=50,'All category icons render as real map assets'
        assert marker.evaluate("(e)=>getComputedStyle(e.querySelector('svg')).color!=='rgba(0, 0, 0, 0)'"),'Colored SVG must be visible on primary game map'
        assert marker.evaluate("(e)=>getComputedStyle(e.querySelector('svg')).width !== '0px'"),'SVG must have nonzero visible width'
        assert marker.evaluate("(e)=>getComputedStyle(e,'::after').content==='none'"),'No second glyph should overlay a primary or backup map symbol'
        assert page.locator('.j180-legend-row .j183-svg').count()==14,'Legend shares exact same SVG marker artwork'
        page.get_by_role('button',name='Enhanced',exact=True).click()
        page.wait_for_function("document.querySelector('#j167-heist-map')?.dataset.mapSource==='enhanced'")
        assert marker.locator('.j183-svg').is_visible(),'Enhanced map retains working colorful symbols'
        page.get_by_role('button',name='Game map',exact=True).click()
        page.wait_for_function("document.querySelector('#j167-heist-map')?.dataset.mapSource==='original'",timeout=30000)
        assert page.locator('.j180-chest').count()==19,'All 19 possible chest references render'
        assert page.locator('.j180-chest-active:visible').count()==2,'Current pair is visible on the Cayo island map'
        assert page.locator('.j180-chest:visible').count()==19,'All known chests visible by default'
        assert page.locator('.j180-chest.j4740-chest-inactive:visible').count()==17,'Inactive pins remain visible and distinct'
        assert page.locator('.j180-chest-row.j393-inactive:enabled').count()==17,'Inactive entries remain inspectable'
        assert page.locator('.j180-chest-row.j393-inactive>span:nth-child(2)').first.evaluate("(e)=>getComputedStyle(e).textDecorationLine.includes('line-through')")
        assert page.locator('.j180-chest-row[data-availability="inactive"] .j180-chest-name').evaluate_all("nodes=>nodes.length===17&&nodes.every(e=>getComputedStyle(e).textDecorationLine.includes('line-through'))")
        assert page.locator('.j180-chest-row[data-availability="active"] .j180-chest-name').evaluate_all("nodes=>nodes.length===2&&nodes.every(e=>getComputedStyle(e).textDecorationLine==='none')")
        page.get_by_role('button',name='Today’s two',exact=True).click()
        page.locator('.j180-chest-row.j393-inactive').first.click()
        assert 'not selected this cycle' in page.locator('.j180-daily-status').inner_text()
        assert page.locator('.j180-chest:visible').count()==2
        assert page.locator('.j180-chest-row').count()==19,'All chest references stay in the daily legend list'
        page.get_by_role('button',name='Today’s two',exact=True).click()
        assert page.locator('.j180-chest:visible').count()==2,'Today filter shows only the current pair on Cayo'
        page.get_by_role('button',name='All 19 possible',exact=True).click()
        assert page.locator('.j180-chest:visible').count()==19,'All possible chest references remain accessible'
        assert page.locator('.j180-chest-row.j393-inactive').count()==17,'Reference mode retains inactive markings'
        # Visibility refresh must not replace unchanged daily controls or lose focus.
        row=page.locator('.j180-chest-row[data-availability="active"]').first
        row.focus()
        assert page.evaluate("""() => {
          const row=document.activeElement, chest=document.querySelector('.j180-chest-active');
          const stash=document.querySelector('.j4740-stash-pin.is-current');
          document.dispatchEvent(new Event('visibilitychange'));
          return row===document.activeElement && row.isConnected && chest.isConnected && stash.isConnected;
        }"""),'Equivalent daily refresh destroyed controls or focus'

        assert page.locator('.j180-legend-row').count()==14,'All 14 interactive marker legend rows render'
        page.locator('#j181-hotspots').wait_for(state='attached',timeout=10000)
        assert page.locator('.j181-hotspot').count()>=50,'Reference colored map icons must have clickable hotspots'
        assert page.locator('.j167-pins').evaluate('(x)=>getComputedStyle(x).display')=='none','Generic heist pins must not be visible in Cayo'
        assert page.locator('.j180-ref-layer').evaluate('(x)=>getComputedStyle(x).display')=='none','Generic misplaced reference pins must be hidden'
        # Full desktop legend stays visible; phone legend is compact by default.
        polish=page.locator('#j185-polish')
        assert polish.count()==1,'Cayo 18.5 polish loaded'
        pan=page.locator('.j185-pan')
        assert pan.count()==1 and pan.get_attribute('aria-pressed')=='false','Pan toggle is discoverable'
        pan.click()
        assert pan.get_attribute('aria-pressed')=='true','Native map move mode turns on'
        assert page.locator('.j167-viewport').evaluate("(e)=>e.style.touchAction")=='none','Pan must capture touch moves'
        pan.click()
        assert pan.get_attribute('aria-pressed')=='false','Pan mode turns back off'
        assert page.locator('.j167-viewport').evaluate("(e)=>e.style.touchAction")=='pan-y','Normal page scrolling restored'
        # Allow Edge one animation frame to settle after toggling map source.
        page.wait_for_function("""() => {
          const e=document.querySelector('.j167-viewport');
          if(!e)return false;
          const r=e.getBoundingClientRect();
          return r.height>0 && Math.abs(r.width/r.height-1284/1262)<0.025;
        }""",timeout=12000)
        assert page.locator('.j167-viewport').evaluate("(e)=>Math.abs(e.getBoundingClientRect().width/e.getBoundingClientRect().height-1284/1262)<0.025"),'Island aspect ratio is preserved'
        if kind=='mobile':
            # Fit must expose the whole calibrated map without covering offshore markers.
            page.locator('.j180-map-controls button').filter(has_text='Fit').click()
            page.wait_for_function("getComputedStyle(document.querySelector('.j167-world')).transform === 'matrix(1, 0, 0, 1, 0, 0)' || getComputedStyle(document.querySelector('.j167-world')).transform === 'none'")
            assert page.locator('.j180-map-controls').evaluate("""(bar)=>{
              const map=document.querySelector('.j167-viewport');
              const b=bar.getBoundingClientRect(),m=map.getBoundingClientRect();
              return b.bottom<=m.top+1 && m.width>=innerWidth-16 &&
                [...bar.querySelectorAll('button')].every(n=>{
                  const r=n.getBoundingClientRect();
                  return r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth+1;
                });
            }"""),'Mobile toolbar must not cover the map; use available phone width'
            assert page.locator('.j180-chest-active').evaluate_all("""pins=>{
              const m=document.querySelector('.j167-viewport').getBoundingClientRect();
              return pins.length===2 && pins.every(p=>{
                const r=p.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
                return x>=m.left && x<=m.right && y>=m.top && y<=m.bottom;
              });
            }"""),'Both active daily chest centers must fit within the map'
            toggle=page.get_by_role('button',name='Show marker filters')
            assert toggle.count()==1 and toggle.is_visible(),'Compact filter control visible on phone'
            assert page.locator('.j180-legend-rows').is_hidden(),'Phone map starts before expanded filter list'
            toggle.click()
            assert page.locator('.j180-legend-rows').is_visible(),'Phone filters can expand'
        legend=page.locator('.j180-legend-row').filter(has_text='Grappling equipment')
        assert legend.count()==1,'Grappling category must match the legend'
        legend.click()
        assert page.locator('.j181-hotspot[data-category="grapple"]:visible').count()==0,'Legend hides only grappling hotspots'
        # Selecting an available chest from the list must reveal its category,
        # even when the replacement hotspot legend hid it. Keep other layers.
        chest_toggle=page.locator('.j180-legend-row[data-cat="chest"]')
        chest_toggle.click()
        assert chest_toggle.get_attribute('aria-pressed')=='false'
        assert page.locator('.j180-chest:visible').count()==0
        page.get_by_role('button',name='Today’s two',exact=True).click()
        page.locator('.j180-chest-row[data-availability="inactive"]').first.click()
        assert chest_toggle.get_attribute('aria-pressed')=='false','Inactive Today-only row must not reenable pins'
        assert page.locator('.j180-chest:visible').count()==0
        selected=page.locator('.j180-chest-row[data-availability="active"]').first
        selected_id=selected.locator('span').nth(1).inner_text().split(' · ')[0].removeprefix('#')
        selected.click()
        # Existing polish deliberately transfers marker focus to its accessible
        # detail panel on the following frame. Require the exact chosen chest.
        try:
            page.wait_for_function("""id=>{
              const panel=document.querySelector('.j180-pin-info');
              return panel&&!panel.hidden&&document.activeElement===panel&&
                panel.querySelector('strong')?.textContent.startsWith('Treasure chest #'+id+' ·');
            }""",arg=selected_id,timeout=12000)
        except Exception:
            print('CAYO selection diagnostics',page.evaluate("""id=>{
              const panel=document.querySelector('.j180-pin-info'),pin=document.querySelector('[data-chest="'+id+'"]'),frame=document.querySelector('.j180-map-frame');
              const rect=n=>n?{top:n.getBoundingClientRect().top,bottom:n.getBoundingClientRect().bottom}:null;
              return {id,title:panel?.querySelector('strong')?.textContent,hidden:panel?.hidden,focus:document.activeElement?.className,pinHidden:pin?.hidden,pinRect:rect(pin),frame:rect(frame),scrollY,innerHeight,polish:!!document.querySelector('#j185-polish')};
            }""",selected_id),flush=True)
            raise
        assert chest_toggle.get_attribute('aria-pressed')=='true'
        assert page.locator('.j180-chest:visible').count()==2
        assert page.locator('.j180-chest-active[data-chest="'+selected_id+'"]').is_visible()
        assert page.locator('.j181-hotspot[data-category="grapple"]:visible').count()==0
        page.get_by_role('button',name='All 19 possible',exact=True).click()
        assert page.locator('.j180-chest:visible').count()==19
        legend.click()
        assert page.locator('.j181-hotspot[data-category="grapple"]:visible').count()>0,'Legend restores grappling hotspots'
        # These colorful reference icons are legitimately clustered at the
        # airstrip. Tapping the topmost one must offer the underlying markers.
        page.locator('.j181-hotspot[data-category="control"]').first.click()
        assert page.locator('.j180-pin-info').is_visible(),'Existing colorful source icon click opens map details'
        assert page.locator('.j185-cluster-choices').is_visible(),'Overlapping icons should expose a specific-target picker'
        # Every eligible entry must appear; the chooser must not silently truncate.
        choices=page.locator('.j185-cluster-choice')
        note=page.locator('.j180-pin-info > p').first.inner_text()
        assert choices.count()==int(note.split()[0]), 'All nearby markers must be selectable'
        origin=page.locator('.j181-hotspot[data-category="control"]').first
        page.get_by_role('button',name='Close nearby locations').click()
        assert page.locator('.j180-pin-info').is_hidden(),'Close hides nearby chooser'
        assert origin.evaluate('(node)=>document.activeElement===node'),'Closing chooser restores marker focus'
        origin.click()
        option=page.locator('.j185-cluster-choice').filter(has_text='Airstrip infiltration')
        assert option.count()==1,'Crowded entry marker remains individually selectable'
        option.click()
        assert 'Airstrip infiltration' in page.locator('.j180-pin-info').inner_text(),'Chosen airstrip entry detail opens'
        # The final polish is deferred until its dynamically generated map
        # controls exist. Assert the actual module finished before CSS geometry.
        page.locator('#j185-polish').wait_for(state='attached',timeout=12000)
        position=page.locator('.j180-pin-info').evaluate("(e)=>getComputedStyle(e).position")
        assert position=='fixed',(
          'Marker details must stay visible while scrolling; '
          +str(page.evaluate("""() => ({
            position:getComputedStyle(document.querySelector('.j180-pin-info')).position,
            classes:document.body.className,
            polish:!!document.querySelector('#j185-polish'),
            marker:!!document.querySelector('#j181-hotspots'),
            map:!!document.querySelector('#j180-shell'),
            controls:!!document.querySelector('.j180-map-controls')
          })"""))
        )
        page.keyboard.press('Escape')
        assert page.locator('.j180-pin-info').is_hidden(),'Escape closes marker details'
        # Keyboard activation identifies the exact focused marker; no pointer
        # collision chooser should intercept its Enter/Space activation.
        entry=page.locator('.j181-hotspot[data-category="entry"]').first
        for key in ('Enter','Space'):
            entry.focus()
            entry.press(key)
            assert page.locator('.j180-pin-info').is_visible(),'Keyboard activates the focused pin'
            assert 'Airstrip infiltration' in page.locator('.j180-pin-info').inner_text()
            assert page.locator('.j185-cluster-choices').count()==0,'Keyboard activation selects the exact pin'
            page.keyboard.press('Escape')
            assert page.locator('.j180-pin-info').is_hidden()
        page.locator('#j180-shell').screenshot(path=str(path/('cayo-180-map-'+kind+'.png')),animations='disabled',timeout=35000)
        page.locator('.j180-menu-link').filter(has_text='Entry & exit planning').click()
        page.locator('#j171-cayo-board').wait_for(state='visible',timeout=10000)
        # Verify real tab actions, DOM category counts and focusable controls.
        assert page.locator('.j171-cards .j171-card').count()==8,kind+' infiltration count'
        page.get_by_role('tab',name='Compound entrances').click()
        assert page.locator('.j171-cards .j171-card').count()==6,kind+' compound count'
        page.get_by_role('tab',name='Escape choices').click()
        assert page.locator('.j171-cards .j171-card').count()==4,kind+' escape count'
        page.get_by_role('tab',name='Island infiltration').click()
        # Select approach and verify persistence is independent of historic heist keys.
        page.get_by_role('combobox',name='Approach vehicle',exact=True).select_option('Longfin')
        saved=page.evaluate("JSON.parse(localStorage.getItem('teamjura-cayo-mission-v1'))")
        assert saved['approach']=='Longfin',kind+' local mission selection'
        assert page.evaluate("typeof window.teamJuraCayoRoute?.setRoute")== 'function',kind+' route engine'
        page.get_by_role('button',name='Tunnel / stealth').click()
        route=page.evaluate("window.teamJuraCayoRoute.getRoute()")
        assert len(route)==3,(kind,'illustrative template',route)
        page.get_by_role('tab',name='Island infiltration').click()
        page.locator('.j171-cards .j171-go').first.click()
        assert 'Highlighted' in page.locator('.j171-feedback').inner_text() or 'No matching active pin' in page.locator('.j171-feedback').inner_text()
        image=page.locator('.mapbox > img')
        assert image.count()==1 and image.evaluate('(img)=>img.complete && img.naturalWidth>0'),kind+' cinematic art'
        if kind=='mobile':
            overflow=page.locator('#j171-cayo-board').evaluate('(e)=>e.scrollWidth>e.clientWidth+4')
            assert not overflow,'Cayo board exceeds phone viewport'
            shell_overflow=page.locator('#j180-shell').evaluate('(e)=>e.scrollWidth>e.clientWidth+4')
            assert not shell_overflow,'Flagship map shell exceeds phone viewport'
        page.locator('#j171-cayo-board').scroll_into_view_if_needed()
        page.screenshot(path=str(path/('cayo-171-'+kind+'.png')),full_page=False,animations='disabled')
        if kind=='desktop':
            backup=context.new_page()
            backup.route('**/wikiassets.net/**',lambda route: route.abort())
            backup.goto(url,wait_until='domcontentloaded',timeout=50000)
            backup.wait_for_function("document.querySelector('#j167-heist-map')?.dataset.mapAsset === 'local-trace'",timeout=30000)
            # Rendering the fallback image and the SVG pin layer happens on
            # separate frames. Wait for both before checking marker parity.
            backup.wait_for_function("document.querySelectorAll('.j181-hotspot .j183-svg').length>=50 && document.querySelectorAll('.j180-chest').length===19",timeout=20000)
            assert backup.locator('.j181-hotspot .j183-svg').count()>=50,'Offline map retains the same clickable colored icons'
            assert backup.locator('.j180-chest').count()==19,'Offline fallback retains all 19 chest references'
            backup.close()
        # A real UTC reset must invalidate active markers without deleting the reference pool.
        page.clock.set_fixed_time(datetime(2026,11,25,6,tzinfo=timezone.utc))
        page.evaluate("document.dispatchEvent(new Event('visibilitychange'))")
        page.wait_for_function("document.querySelectorAll('.j180-chest-active').length===0")
        assert page.locator('.j180-chest').count()==19
        assert page.locator('.j4740-stash-pin.is-current').count()==0
        assert page.locator('#j4740-stashes .j4740-stash-row[data-availability="inactive"]').count()==0
        assert page.locator('#j4740-stashes .j4740-stash-name').evaluate_all("nodes=>nodes.every(e=>getComputedStyle(e).textDecorationLine==='none')")
        assert 'No current dated chest selection' in page.locator('.j180-daily-status').inner_text()
        # Real bundled December 9 data, with remote unavailable, on both viewports.
        actual=context.new_page()
        actual.clock.set_fixed_time(datetime(2026,12,9,21,tzinfo=timezone.utc))
        actual.route('https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json',lambda route:route.abort())
        actual.goto(url,wait_until='domcontentloaded',timeout=50000)
        actual.wait_for_function("Array.from(document.querySelectorAll('.j180-chest-active')).map(n=>n.dataset.chest).join(',')==='3,14'",timeout=30000)
        actual.wait_for_function("document.querySelectorAll('.j4740-stash-pin.is-current').length===2",timeout=30000)
        actual.locator('.j180-map-controls button').filter(has_text='Fit').click()
        actual.wait_for_function("getComputedStyle(document.querySelector('.j167-world')).transform === 'matrix(1, 0, 0, 1, 0, 0)' || getComputedStyle(document.querySelector('.j167-world')).transform === 'none'")
        assert actual.evaluate("""()=>{const m=document.querySelector('.j167-viewport').getBoundingClientRect();const pins=[...document.querySelectorAll('.j180-chest-active,.j4740-stash-pin.is-current')];return pins.length===4&&pins.every(p=>{const r=p.getBoundingClientRect();return r.width>0&&r.height>0&&r.left>=m.left&&r.right<=m.right&&r.top>=m.top&&r.bottom<=m.bottom})}"""), 'All four real daily markers must fit within map'
        actual.locator('.j180-map-controls button').filter(has_text='−').click()
        actual.wait_for_function("parseFloat(document.querySelector('.j167-scale').textContent)<1")
        actual.locator('#j180-shell').screenshot(path=str(path/('cayo-dec9-real-'+kind+'.png')),animations='disabled',timeout=35000)
        actual.close()
        context.close();browser.close()
    print('Cayo 18.5 desktop and mobile interactions, map pan, filters, popup, backup and art PASS on '+engine)
finally:
 server.shutdown()
