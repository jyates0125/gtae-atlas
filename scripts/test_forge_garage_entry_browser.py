import json,os,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    extensions_map={**SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript','.mjs':'text/javascript','.glb':'model/gltf-binary'}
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
            browser=pw.chromium.launch(channel='msedge' if os.getenv('ATLAS_BROWSER')=='msedge' else None,args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
            for width in (390,1440):
                ctx=browser.new_context(viewport={'width':width,'height':844})
                ctx.route('https://**/*',lambda r:r.abort())
                data={'team-jura-atlas90-collection-v1':{'schema':1,'owned':{'vehicles5:adder':True,'vehicles5-story:buffalo':True,'vehicles6:vi_banshee':True}},'team-jura-atlas93-garage-v1':{'schema':1,'vehicles':{'sultan':{'note':'Dream build'},'adder':{'garage':'Nightclub'}}},'team-jura-atlas101-concept-presets-v1':{'schema':1,'builds':{'cheetah':{'model':'cheetah','paint':'#aa8844','name':'Workshop idea'}}}}
                ctx.add_init_script('Object.entries('+json.dumps(data)+').forEach(([k,v])=>localStorage.setItem(k,JSON.stringify(v)))')
                p=ctx.new_page()
                p.on('console',lambda msg: print(msg.text,flush=True) if 'Ganado viewer:' in msg.text else None)
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-forge-collections.html')
                rows=p.locator('#forgeCollectionRows .fc-entry')
                expect(rows).to_have_count(5,timeout=20000)
                before=p.evaluate('()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))')
                p.locator('[data-fc-view="owned"]').click()
                expect(rows).to_have_count(3)
                expect(rows.filter(has_text='Adder').get_by_role('link',name='Customize Adder in FORGE')).to_have_attribute('href','./atlas-vehicle-configurator.html?model=adder&source=garage')
                expect(rows.filter(has_text='Banshee').locator('.fc-workshop-link')).to_have_attribute('href','./atlas-vehicle-configurator.html?world=vi&model=vi_banshee&source=garage')
                expect(rows.filter(has_text='Buffalo').locator('.fc-workshop-link')).to_have_count(0)
                titles=rows.locator('h3').all_text_contents()
                assert titles==sorted(titles,key=str.casefold),titles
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
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-vehicle-configurator.html?model=adder')
                expect(p.locator('#forgeSavedAcross option')).to_have_count(2,timeout=20000)
                p.locator('#forgeSavedAcross').select_option(index=1)
                p.locator('#forgeOpenSavedAcross').click()
                expect(p.locator('#modelSelect')).to_have_value('cheetah')
                expect(p.locator('#buildName')).to_have_value('Workshop idea')
                expect(p.locator('#paintColor')).to_have_value('#aa8844')
                p.locator('#designAccent').evaluate("e=>{e.value='#c49145';e.dispatchEvent(new Event('input'))}")
                p.locator('#designFinish').select_option('satin')
                p.locator('#buildNote').fill('Keep this working draft')
                next_button=p.locator('[data-model-step="1"]').first
                expect(next_button).to_be_enabled()
                next_button.click()
                assert p.locator('#modelSelect').input_value()!='cheetah'
                p.locator('[data-model-step="-1"]').first.click()
                expect(p.locator('#modelSelect')).to_have_value('cheetah')
                expect(p.locator('#designAccent')).to_have_value('#c49145')
                expect(p.locator('#designFinish')).to_have_value('satin')
                expect(p.locator('#buildNote')).to_have_value('Keep this working draft')
                p.locator('#modelSearch').fill('zzzz_no_matching_vehicle')
                assert all(b.is_disabled() for b in p.locator('[data-model-step]').all())
                p.locator('#modelSearch').fill('cheetah')
                assert 'cheetah' in p.locator('#modelSelect').input_value()
                assert p.evaluate('()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))')==before
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-vehicle-configurator.html?world=vi&model=vi_stanier55')
                expect(p.locator('#forgeAssetStatus')).to_have_text('ELARIO RECONSTRUCTION · REVIEW PENDING',timeout=20000)
                expect(p.locator('#forgeSavedAcross option')).to_have_count(1)
                expect(p.locator('#concept3d')).to_have_attribute('data-forge-status','reference')
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-vehicle-configurator.html?world=vi&model=vi_ganado70')
                expect(p.locator('#forgeAssetStatus')).to_have_text('REFERENCE · INTERACTIVE MODEL PENDING',timeout=20000)
                expect(p.locator('#concept3d')).to_contain_text('3D model pending. Save workshop choices as a build plan.')
                expect(p.locator('details.c-safety')).not_to_have_attribute('open','')
                p.locator('details.c-safety summary').click()
                expect(p.locator('details.c-safety')).to_have_attribute('open','')
                expect(p.locator('details.c-safety a')).to_be_visible()
                filter_box=p.locator('[data-forge-workshop-filter]')
                expect(filter_box).to_be_visible()
                expect(p.locator('[data-forge-unlock-guide="vi"]')).to_have_count(1)
                kits=p.locator('[data-workshop-category="full-kits"]')
                p.locator('#designAccent').evaluate("e=>{e.value='#8549aa';e.dispatchEvent(new Event('input'))}")
                p.locator('#designFinish').select_option('satin')
                kits.select_option('full-kits-2')
                expect(p.locator('#designAccent')).to_have_value('#8549aa')
                expect(p.locator('#designFinish')).to_have_value('satin')
                p.locator('[data-model-step="1"]').first.click()
                p.locator('[data-model-step="-1"]').first.click()
                expect(p.locator('#modelSelect')).to_have_value('vi_ganado70')
                expect(p.locator('#designAccent')).to_have_value('#8549aa')
                expect(p.locator('#designFinish')).to_have_value('satin')
                expect(kits).to_have_value('full-kits-2')
                expect(p.locator('[data-forge-option-guidance="full-kits"]')).to_contain_text('Ultimate Edition')
                expect(kits).to_be_enabled()
                kits.select_option('')
                expect(p.locator('[data-forge-option-guidance="full-kits"]')).to_contain_text('Choose an option')
                filter_box.select_option('Wheels & stance')
                expect(p.locator('[data-workshop-category="wheel-kits"]')).to_be_visible()
                expect(p.locator('[data-workshop-category="engine"]')).not_to_be_visible()
                filter_box.select_option('all')
                expect(p.locator('[data-workshop-category="engine"]')).to_be_visible()
                expect(p.locator('[data-workshop-category="hood"]')).to_be_disabled()
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-vehicle-configurator.html?model=elegy2')
                expect(p.locator('[data-forge-workshop-filter]')).to_be_visible(timeout=20000)
                expect(p.locator('[data-forge-unlock-guide="online"]')).to_have_count(1)
                engine=p.locator('[data-workshop-category="engine"]')
                engine.select_option('engine-3')
                expect(p.locator('[data-forge-option-guidance="engine"]')).to_contain_text('Specific unlock requirement not recorded')
                expect(engine).to_be_enabled()
                engine.select_option('')
                p.locator('[data-forge-workshop-filter]').select_option('Wheels & stance')
                expect(p.locator('[data-workshop-category="suspension"]')).to_be_visible()
                expect(p.locator('[data-workshop-category="engine"]')).not_to_be_visible()
                assert p.evaluate('()=>JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])))')==before
                p.goto(f'http://127.0.0.1:{server.server_port}/atlas-vehicle-configurator.html?world=vi&model=vi_ganado_retro')
                expect(p.locator('#forgeAssetStatus')).to_have_text('ELARIO SIGNATURE · INTERACTIVE 3D',timeout=30000)
                canvas=p.locator('#concept3d canvas')
                expect(canvas).to_be_visible()
                expect(p.locator('#modelSelect option').first).to_have_attribute('value','vi_ganado_retro')
                expect(p.locator('#modelSelect option').nth(1)).to_have_attribute('value','vi_cheetah95')
                original=canvas.screenshot()
                p.locator('#primaryNamed').select_option('#285fb7')
                changed=canvas.screenshot()
                assert original!=changed,'Primary selection must change actual rendered pixels'
                p.locator('#secondaryNamed').select_option('#c3282b')
                assert canvas.screenshot()!=changed,'Secondary selection must change actual rendered pixels'
                p.locator('#secondaryFinish').select_option('stealth')
                expect(p.locator('#designAccent')).to_have_value('#c3282b')
                p.locator('#signature-rim').select_option('gold')
                p.locator('#signature-lights').select_option('on')
                before_wheel=canvas.screenshot()
                p.locator('#signature-wheels').select_option('mesh')
                assert canvas.screenshot()!=before_wheel,'Actual wheel-face geometry must change the render'
                before_stance=canvas.screenshot()
                p.locator('#signature-stance').select_option('raised')
                assert canvas.screenshot()!=before_stance,'Actual suspension preview must change the render'
                before_kit=canvas.screenshot()
                p.locator('#signature-kit').select_option('track')
                assert canvas.screenshot()!=before_kit,'Actual body accessory must change the render'
                p.locator('#buildName').fill('Signature custom')
                p.locator('#saveBuild').click()
                p.reload()
                expect(p.locator('#forgeAssetStatus')).to_have_text('ELARIO SIGNATURE · INTERACTIVE 3D',timeout=30000)
                expect(p.locator('#signature-wheels')).to_have_value('mesh')
                expect(p.locator('#signature-stance')).to_have_value('raised')
                expect(p.locator('#signature-kit')).to_have_value('track')
                expect(p.locator('#secondaryNamed')).to_have_value('#c3282b')
                expect(p.locator('#secondaryFinish')).to_have_value('stealth')
                evidence=ROOT/'qa-evidence'/'ganado-signature'
                evidence.mkdir(parents=True,exist_ok=True)
                p.locator('#vehicle-showroom').screenshot(path=str(evidence/f'custom-{width}.png'))
                p.locator('#resetBuild').click()
                expect(p.locator('#forgeAssetStatus')).to_have_text('ELARIO SIGNATURE · INTERACTIVE 3D',timeout=30000)
                expect(p.locator('#signature-wheels')).to_have_value('classic')
                p.locator('#vehicle-showroom').screenshot(path=str(evidence/f'original-{width}.png'))
                if width==390:
                    assert p.locator('#vehicle-showroom').bounding_box()['y']<p.locator('#build-controls').bounding_box()['y']<p.locator('#vehicle-picker').bounding_box()['y']
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                ctx.close()
            browser.close()
    finally:
        server.shutdown()
        worker.join()
print('PASS ownership, workshop ideas and showroom views remain independent; local bytes unchanged')
