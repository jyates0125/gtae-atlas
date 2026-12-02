import os,json,threading
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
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
            browser=pw.chromium.launch(channel='msedge' if os.getenv('ATLAS_BROWSER')=='msedge' else None)
            base=f'http://127.0.0.1:{server.server_port}/'
            for width in (390,1440):
                ctx=browser.new_context(viewport={'width':width,'height':844})
                ctx.route('https://**/*',lambda r:r.abort())
                p=ctx.new_page()
                p.goto(base+'atlas-dashboard.html')
                search=p.locator('#j223-search-input')
                for query,fragment in [('chapters','vi-story-guides'),('GTA 6 Chapter 2','vi-chapter-2'),('Coffee Break','vi-chapter-2'),('my crews',None)]:
                    search.fill(query)
                    first=p.locator('#j223-search-results a').first
                    expect(first).to_have_attribute('href','./guides.html#'+fragment if fragment else './my-crew.html')
                search.fill('Chapter 3')
                p.locator('#j223-search-results a').first.click()
                expect(p).to_have_url(base+'guides.html#vi-chapter-3')
                expect(p.locator('#vi-story-guides .gvi-chapter')).to_have_count(6)
                expect(p.locator('#vi-chapter-3 details')).not_to_have_attribute('open','')
                p.locator('#vi-chapter-3 summary').click()
                expect(p.locator('#vi-chapter-3 h4')).to_be_visible()
                expect(p.locator('[data-adventure-trail]')).to_have_count(6)
                expect(p.locator('#vi-chapter-3 [data-adventure-trail]')).to_be_visible()
                expect(p.locator('#vi-chapter-3 .gvi-trail-places')).to_contain_text('Bayside')
                expect(p.locator('#vi-chapter-3 .gvi-trail-people')).to_contain_text('Dre’Quan')
                expect(p.locator('#vi-chapter-2 [data-adventure-trail]')).not_to_be_visible()
                expect(p.locator('#vi-chapter-3 .gvi-trail-action')).to_have_attribute('href','#vi-mission-welcome-to-vice-city')
                assert p.locator('[data-adventure-trail]').evaluate_all("(els)=>els.every(e=>document.getElementById(e.querySelector('.gvi-trail-action').hash.slice(1)))")

                expect(p.locator('#vi-chapter-3 [data-vi-missions] a[href="#vi-mission-the-cartel-heist"]')).to_be_visible()
                expect(p.locator('#vi-chapter-3 a[href="https://www.powerpyx.com/gta-6-the-cartel-heist-walkthrough/"]')).to_have_count(1)
                expect(p.locator('#vi-mission-the-cartel-heist a')).to_be_visible()
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                finder = p.get_by_role('searchbox', name='Find a chapter or mission guide')
                matches = p.locator('#vi-guide-search-results a')
                expect(matches).to_have_count(0)
                finder.fill("what's in the bag?")
                expect(matches).to_have_count(1)
                expect(matches).to_have_attribute('href', '#vi-mission-whats-in-the-bag')
                expect(matches).to_contain_text('Chapter 2')
                expect(p.locator('#vi-chapter-2 details')).not_to_have_attribute('open', '')
                matches.click()
                expect(p.locator('#vi-chapter-2 details')).to_have_attribute('open','')
                expect(p.locator('#vi-mission-whats-in-the-bag ol li')).to_have_count(3)
                expect(p.locator('#vi-mission-whats-in-the-bag')).to_be_visible()
                # Clicking the same fragment must reopen a manually closed spoiler.
                p.locator('#vi-chapter-2 summary').click()
                expect(p.locator('#vi-chapter-2 details')).not_to_have_attribute('open','')
                expect(p).to_have_url(base+'guides.html#vi-mission-whats-in-the-bag')
                matches.click()
                expect(p.locator('#vi-chapter-2 details')).to_have_attribute('open','')
                expect(p.locator('#vi-mission-whats-in-the-bag')).to_be_in_viewport()

                expect(p.locator('.gvi-walkthrough')).to_have_count(18)
                expect(p.locator('[data-vi-missions] a[href^="#vi-mission-"]')).to_have_count(18)
                finder.fill('take a vehicle to moses')
                expect(matches).to_have_attribute('href','#vi-mission-moses')
                matches.click()
                expect(p.locator('#vi-mission-moses ol li')).to_have_count(3)
                expect(p.locator('#vi-mission-moses')).to_be_visible()
                finder.fill('cars')
                expect(matches).to_have_attribute('href','#vi-vehicle-guide')
                matches.click()
                expect(p.locator('#vi-vehicle-guide ol li')).to_have_count(3)
                finder.fill('weapons')
                expect(matches).to_have_attribute('href','#vi-weapon-guide')
                expect(p.locator('.gvi-library-grid a')).to_have_count(12)
                for query,slug in [('100 percent','completion'),('race challenges','racing'),('one last thing','challenges'),('wildlife','scanning'),('knife flights','stunts'),('drone','drone'),('little boxes','garages'),('underwater','diving'),('card sets','cards'),('manual slots','saving'),('mod shops','workshops'),('lockers','equipment')]:
                    finder.fill(query)
                    expect(matches).to_have_count(1)
                    expect(matches).to_have_attribute('href','#vi-library-'+slug)
                    matches.click()
                    expect(p.locator('#vi-library-'+slug+' ol li')).to_have_count(3)
                    expect(p.locator('#vi-library-'+slug+' a[href="./atlas-credits.html#vi-library-source-'+slug+'"]')).to_be_visible()
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                for query,slug in [('gear up','gear-up'),('island dreams','island-dreams'),('discharge time','discharge-time'),('daily driver','daily-driver'),('girls trip','girls-trip'),('new look','new-look'),('how do i look','how-do-i-look'),('breakfast run','breakfast-run')]:
                    finder.fill(query)
                    local=matches.filter(has_text='Chapter')
                    expect(local).to_have_count(1)
                    expect(local).to_have_attribute('href','#vi-mission-'+slug)
                    local.click()
                    expect(p.locator('#vi-mission-'+slug+' ol li')).to_have_count(3)
                directory=p.locator('#vi-guide-garage-directory')
                expect(directory.locator('[data-guide-garage]')).to_have_count(18)
                expect(directory.locator('[data-guide-garage=mitchell]')).to_contain_text('$4,000')
                expect(directory.locator('[data-guide-garage=thompson]')).to_contain_text('Company Cars')
                expect(directory.locator('[data-guide-garage=southside]')).to_contain_text('1010 Murals')
                expect(directory.locator('[data-guide-garage=shore-court] .j451-edition-tag')).to_have_text('Vintage Vice City Pack')
                expect(directory.locator('[data-guide-garage=paradise] .j451-edition-tag')).to_have_text('Ultimate Edition')
                expect(directory.locator('[data-guide-garage=crosstown] .j451-edition-tag')).to_have_text('GTA+')
                expect(directory.locator('input,button')).to_have_count(0)
                assert p.evaluate("localStorage.getItem('team-jura-vi-garage-properties-v1')") is None
                assert directory.locator('section').count()==6
                assert [group.locator('[data-guide-garage]').count() for group in directory.locator('section').all()]==[8,4,3,1,1,1]
                assert len(set(directory.locator('[data-guide-garage]').evaluate_all('(cards)=>cards.map(c=>c.dataset.guideGarage)')))==18
                # Opening the read-only guide must preserve a real existing ownership record byte-for-byte.
                property_key='team-jura-vi-garage-properties-v1'
                property_save=json.dumps({"schema":1,"owned":{"mitchell":True,"southside":True}})
                p.evaluate("([key,value])=>localStorage.setItem(key,value)",[property_key,property_save])
                p.reload()
                expect(directory.locator('[data-guide-garage]')).to_have_count(18)
                assert p.evaluate("key=>localStorage.getItem(key)",property_key)==property_save
                p.evaluate("key=>localStorage.removeItem(key)",property_key)
                for query,prop in [('Mitchell Auto Center','mitchell'),('Store n Bolt','store-bolt'),('Southside Storage','southside')]:
                    finder.fill(query)
                    expect(matches).to_have_count(1)
                    expect(matches).to_have_attribute('href','#vi-property-'+prop)
                    matches.click()
                    expect(p).to_have_url(base+'guides.html#vi-property-'+prop)
                    expect(p.locator('#vi-property-'+prop)).to_be_visible()
                p.goto(base+'guides.html#vi-property-thompson')
                expect(p.locator('#vi-property-thompson')).to_contain_text('Company Cars')
                expect(p.locator('#vi-property-thompson')).to_be_in_viewport()
                expect(p.locator('#vi-library-workshops .gvi-faction')).to_have_count(14)
                expect(p.locator('#vi-library-workshops .gvi-faction',has_text='Ultimate Edition')).to_have_count(2)
                links=p.locator('#vi-library-workshops [data-workshop-landmark]')
                expect(links).to_have_count(7)
                snapshot=json.loads((ROOT/'data/gtadb-6.json').read_text(encoding='utf-8'))
                ids=links.evaluate_all('(els)=>els.map(e=>e.dataset.workshopLandmark)')
                assert set(ids)=={'L1616','L1369','L2396','L2375','L1781','L2402','L960'}
                for lid in ids:
                    assert len(snapshot['records'][lid][1])==2
                    assert lid not in snapshot['heldForReviewIds']
                    expect(p.locator('#vi-library-workshops a[data-workshop-landmark="'+lid+'"]')).to_have_attribute('href','./atlas-vi.html?place=gtadb-6-'+lid)
                assert snapshot['records']['L1493'][1]==[]
                expect(p.locator('[data-registration-landmark="L348"]')).to_have_attribute('href','./atlas-vi.html?place=gtadb-6-L348')
                finder.fill('paradise lost')
                expect(matches).to_have_count(1)
                matches.click()
                expect(p).to_have_url(base+'guides.html#vi-chapter-2')
                finder.fill('unlisted game objective')
                expect(matches).to_have_count(0)
                expect(p.locator('#vi-guide-search-status')).to_contain_text('No matching guide')
                finder.fill('')
                expect(p.locator('#vi-guide-search-status')).to_be_empty()
                p.goto(base+'atlas-vi.html')
                expect(p.locator('#j451-vi-garages a[href="./guides.html#vi-property-mitchell"]')).to_have_count(1)
                expect(p.locator('#j451-vi-garages a[href^="./guides.html#vi-property-"]')).to_have_count(18)
                panel=p.locator('#j451-vi-garages')
                panel.locator('details').first.locator('summary').first.click() if not panel.locator('details').first.evaluate('(el)=>el.open') else None
                availability=panel.get_by_label('Filter Leonida garage availability')
                availability.select_option('ultimate')
                expect(panel.locator('[data-garage-property=paradise]')).to_be_visible()
                expect(panel.locator('[data-garage-property=mitchell]')).to_be_hidden()
                availability.select_option('base')
                expect(panel.locator('[data-garage-property=mitchell]')).to_be_visible()
                expect(panel.locator('[data-garage-property=paradise]')).to_be_hidden()
                availability.select_option('all')
                p.locator('#j132-nav-toggle').click()
                expect(p.locator('#j132-nav-drawer a[href="./guides.html#vi-story-guides"]')).to_be_visible()
                p.locator('#j132-search').fill('GTA 6 Chapter 2')
                expect(p.locator('#j132-nav-drawer a[href="./guides.html#vi-chapter-2"]')).to_have_count(1)
                p.goto(base+'atlas-vi.html?place=gtadb-6-L1369')
                expect(p.locator('#selectedName')).to_contain_text('Euroform Automotive',timeout=30000)
                p.goto(base+'my-crew.html?world=vi')
                expect(p.locator('#crewGame')).to_have_value('vi')
                expect(p.locator('#crewHeroArt')).to_have_attribute('src','./art/jura155-vi.webp')
                p.locator('#crewHeroArt').evaluate('async img=>{await img.decode();if(!img.naturalWidth)throw Error("missing art")}')
                expect(p.locator('#rosterSection')).to_be_hidden()
                expect(p.locator('[data-discovery-world=vi] .crew-tool-links a')).to_have_count(9)
                expect(p.locator('[data-discovery-world=online]')).to_be_hidden()
                p.locator('[data-discovery-world=vi] a[href="./guides.html#vi-faction-kingfishers"]').click()
                expect(p.locator('#vi-faction-kingfishers')).to_be_visible()
                expect(p.locator('#vi-factions .gvi-faction')).to_have_count(9)
                p.go_back()
                expect(p.locator('#crewGame')).to_have_value('vi')
                expect(p.locator('#crewWorldTools a[href="./guides.html#vi-story-guides"]')).to_be_visible()
                assert p.evaluate("localStorage.getItem('team-jura-world-profiles-v2')") is None
                p.locator('#crewName').fill('Leonida HQ')
                p.locator('#crewForm button[type=submit]').click()
                before=p.evaluate("localStorage.getItem('team-jura-world-profiles-v2')")
                p.locator('[data-crew-world-link="online"]').click()
                expect(p.locator('#crewGame')).to_have_value('online')
                expect(p.locator('#crewHeroArt')).to_have_attribute('src','./art/jura155-online.webp')
                expect(p.locator('#crewSwitcher')).to_be_visible()
                expect(p.locator('[data-discovery-world=online]')).to_be_visible()
                expect(p.locator('[data-discovery-world=vi]')).to_be_hidden()
                assert p.evaluate("localStorage.getItem('team-jura-world-profiles-v2')")==before
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth+2')
                ctx.close()
            browser.close()
    finally:
        server.shutdown()
        worker.join()
print('PASS VI chapters, dashboard and menu search, spoiler control, modern crew world navigation and storage preservation')
