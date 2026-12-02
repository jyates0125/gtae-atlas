import hashlib,json,threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright,expect
root=Path('public')
data=root/'assets/forge/concepts'
for row in json.loads((data/'receipt.json').read_text()):
    assert hashlib.sha256((data/(row['id']+'.glb')).read_bytes()).hexdigest()==row['fullSHA256']
server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
        for width in (390,1440):
            ctx=browser.new_context(viewport={'width':width,'height':900})
            errors=[]
            ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith((url,'blob:','data:')) else r.abort())
            page=ctx.new_page();page.on('pageerror',lambda e:errors.append(str(e)))
            for route in ('atlas90-vehicles5.html?world=story','atlas90-vehicles5.html?world=online','atlas90-vehicles6.html','atlas-forge-collections.html'):
                page.goto(url+route)
                expect(page.locator('#forgeFeatured [data-forge-feature]')).to_have_count(5)
                for model in ('hypercar','wedge','rally','endurance','streamliner'):
                    link=page.locator(f'[data-forge-feature="{model}"]')
                    expect(link).to_be_visible()
                    expect(link).to_have_attribute('href',f'./forge-concepts.html?concept={model}')
                assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
            page.goto(url+'atlas90-vehicles6.html')
            first=page.locator('#j90Cards .j90-card').first
            expect(first).to_have_attribute('data-forge-interactive','true',timeout=20000)
            expect(first.locator('h3')).to_contain_text('Cheetah')
            expect(page.locator('#j90Cards [data-forge-interactive="true"]')).to_have_count(1)
            expect(first.get_by_role('link',name='Explore Cheetah ’95 3D concept')).to_have_attribute('href','./forge-concepts.html?concept=wedge&reference=vi_cheetah95')
            first.get_by_role('link',name='Explore Cheetah ’95 3D concept').click()
            expect(page.locator('body')).to_have_attribute('data-model','wedge',timeout=60000)
            expect(page.locator('#conceptReference')).to_be_visible()
            page.goto(url+'atlas90-vehicles6.html')
            page.locator('[data-forge-feature="rally"]').click()
            expect(page.locator('body')).to_have_attribute('data-model','rally',timeout=60000)
            expect(page.locator('body')).to_have_attribute('data-state','ready',timeout=60000)
            page.goto(url+'atlas-forge-collections.html')
            expect(page.get_by_role('link',name='Explore FORGE Concepts · interactive studio vehicles')).to_be_visible()
            page.get_by_role('link',name='Explore FORGE Concepts · interactive studio vehicles').click()
            for id in ('hypercar','wedge','rally','endurance','streamliner'):
                page.locator('#vehicle').select_option(id)
                expect(page.locator('body')).to_have_attribute('data-model',id,timeout=60000)
                expect(page.locator('body')).to_have_attribute('data-state','ready',timeout=60000)
                base=page.evaluate('forgeReview.signature()')
                if id=='streamliner':
                    assert page.locator('#paint').is_disabled()
                else:
                    for role,value in [('paint','#ff24ad'),('wheel','#18ef69'),('light','#197bff')]:
                        before=page.locator('canvas').screenshot()
                        page.locator('#'+role).evaluate('(el,v)=>{el.value=v;el.dispatchEvent(new Event("input"))}',value)
                        changed=page.evaluate('forgeReview.signature()')
                        assert changed!=base
                        assert all(x['role']==role for x,y in zip(base,changed) if x!=y)
                        assert page.locator('canvas').screenshot()!=before
                        page.locator('#reset').click()
                        assert page.evaluate('forgeReview.signature()')==base
                # Studio lighting affects rendered illumination, not vehicle materials.
                lightbase=page.evaluate('forgeReview.showroomState()')
                before=page.locator('canvas').screenshot()
                page.locator('#showroomColor').evaluate('(el)=>{el.value="#ff6010";el.dispatchEvent(new Event("input"))}')
                page.locator('#showroomPower').evaluate('(el)=>{el.value="35";el.dispatchEvent(new Event("input"))}')
                state=page.evaluate('forgeReview.showroomState()')
                assert state['color']=='ff6010' and state['key']<lightbase['key']
                assert page.evaluate('forgeReview.signature()')==base
                assert page.locator('canvas').screenshot()!=before
                page.locator('#reset').click()
                assert page.evaluate('forgeReview.showroomState()')==lightbase
                assert not errors,errors
                print('PASS',width,id)
            page.goto(url+'atlas-vehicle-configurator.html?world=vi&model=vi_cheetah95')
            expect(page.locator('#openLokiPreview')).to_be_visible(timeout=60000)
            expect(page.locator('#referenceImage')).to_be_visible()
            page.locator('#openLokiPreview').click()
            expect(page.locator('#lokiMount')).to_have_attribute('data-state','ready',timeout=60000)
            expect(page.locator('#lokiMount')).to_have_attribute('data-model','wedge')
            expect(page.locator('#referenceImage')).to_be_visible()
            expect(page.locator('#lokiMount #showroomColor')).to_be_visible()
            before=page.locator('#lokiMount canvas').screenshot()
            page.locator('#lokiMount #showroomPower').evaluate('(el)=>{el.value="25";el.dispatchEvent(new Event("input"))}')
            assert page.locator('#lokiMount canvas').screenshot()!=before
            page.locator('#lokiMount #paint').evaluate('(el)=>{el.value="#aabbcc";el.dispatchEvent(new Event("input"))}')
            expect(page.locator('#paintColor')).to_have_value('#aabbcc')
            page.locator('#closeLokiPreview').click()
            expect(page.locator('#lokiEmbedded')).to_be_hidden()
            expect(page.locator('#concept3d')).to_be_visible()
            ctx.close()
        browser.close()
finally:server.shutdown()
