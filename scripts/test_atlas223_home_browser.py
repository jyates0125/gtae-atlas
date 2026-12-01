#!/usr/bin/env python3
"""GTAE 22.3 browser QA: real desktop/phone navigation, search and mobile overflow."""
import os,threading,re
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright,expect
R=Path(__file__).resolve().parents[1];P=R/'public'
assert (P/'atlas-dashboard.html').is_file()
class Quiet(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(P)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:%d/'%server.server_port
engine=os.environ.get('ATLAS_BROWSER','chromium')
try:
 with sync_playwright() as pw:
  browser=pw.chromium.launch(headless=True,**({'channel':'msedge'} if engine=='msedge' else {}))
  for width,height in ((1440,900),(390,844),(375,812)):
   ctx=browser.new_context(viewport={'width':width,'height':height},reduced_motion='reduce')
   page=ctx.new_page();errors=[]
   if width==1440:page.route('**/data/atlas-universe-profiles.json*',lambda route:route.abort()) # Prove offline featured search/cast fallback
   if width==390:
    # Hold only the index response so the cast can receive focus before it arrives.
    page.add_init_script("""{
     const originalFetch = window.fetch.bind(window);
     const gate = new Promise(resolve => { window.releaseCharacterIndex = resolve });
     window.fetch = async (...args) => {
      if (!String(args[0]).includes('atlas-universe-profiles.json')) return originalFetch(...args);
      await gate;
      return new Response(JSON.stringify({records:[{id:'character:index-fixture',kind:'character',
       scope:'story',game:'GTA V',name:'Index Fixture'}]}), {headers:{'Content-Type':'application/json'}});
     };
    }""")
   if width==375:
    # A single interrupted image transfer must retry the original art, not
    # permanently replace an approved character portrait with a world scene.
    interrupted={'once':False}
    def interrupt_portrait(route):
     if not interrupted['once']:
      interrupted['once']=True;route.abort('connectionreset')
     else:route.continue_()
    page.route('**/art/jura221-lucia-cinematic.webp*',interrupt_portrait)
   page.on('pageerror',lambda ex:errors.append(str(ex)))
   page.goto(base+'atlas-dashboard.html',wait_until='domcontentloaded',timeout=60000)
   expect(page.locator('.j223-world-card')).to_have_count(7,timeout=20000)
   expect(page.get_by_label('Search games, characters, activities & tools',exact=True)).to_have_attribute('placeholder',re.compile('Gun Van.*Lucia'))
   expect(page.locator('.j223-shortcuts a')).to_have_count(13)
   if width==390:
    first_cast=page.locator('#j223-cast-rail a').first
    search_box=page.locator('#j223-search-input')
    first_cast.focus()
    page.evaluate('window.releaseCharacterIndex()')
    # Let the index request and its JSON body finish, then observe the original focus.
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")
    assert first_cast.evaluate('el => el === document.activeElement'),'Index replaced focused cast link'
    search_box.fill('Index Fixture')
    expect(page.locator('#j223-search-results a')).to_contain_text(['Index Fixture'])
    search_box.press('Escape')
    expect(search_box).to_be_focused()
   # The 13 tools must be accessible but not overwhelm the initial phone view.
   menu=page.locator('.j223-shortcuts-menu')
   expect(menu).to_have_count(1)
   assert menu.get_attribute('open') is None,'Shortcuts should start collapsed'
   assert not page.locator('.j223-shortcuts a').first.is_visible(),'Collapsed shortcuts must not be visible'
   menu.locator('summary').click()
   expect(page.locator('.j223-shortcuts a').first).to_be_visible()
   assert menu.get_attribute('open') is not None,'Shortcuts did not expand'
   assert page.locator('.j223-shortcuts a').count()==13
   menu.locator('summary').click()
   assert menu.get_attribute('open') is None,'Shortcuts did not collapse'
   # Keyboard-only visitors must be able to reopen the menu and activate
   # each tool without a pointer or hidden/offscreen focus trap.
   menu.locator('summary').focus()
   page.keyboard.press('Enter')
   expect(page.locator('.j223-shortcuts a').first).to_be_visible()
   page.keyboard.press('Tab')
   assert page.evaluate('document.activeElement?.id === "juraShortcutFilter"'),'Tab did not reach tool finder'
   page.keyboard.type('Garage')
   expect(page.locator('#juraShortcutCount')).to_contain_text('1 of 13 tools found')
   assert page.locator('.j223-shortcuts a:visible').count()==1,'Tool filter should show one Garage link'
   page.keyboard.press('Escape')
   expect(page.locator('#juraShortcutCount')).to_contain_text('13 tools available')
   assert page.locator('.j223-shortcuts a:visible').count()==13,'Escape did not restore tools'
   page.keyboard.press('Tab')
   assert page.evaluate('document.activeElement?.closest(".j223-shortcuts") !== null'),'Tab did not enter opened shortcuts'
   page.keyboard.press('Shift+Tab')
   assert page.evaluate('document.activeElement?.id === "juraShortcutFilter"'),'Shift+Tab did not return to finder'
   page.keyboard.press('Shift+Tab')
   assert menu.locator('summary').evaluate('(el) => document.activeElement === el'),'Shift+Tab did not return to menu summary'
   page.keyboard.press('Enter')
   assert menu.get_attribute('open') is None,'Keyboard could not collapse shortcuts'
   assert page.locator('.j223-map-actions a[href="./atlas-vi.html?view=rockstar"]').count()>=1,'Missing official VI poster action'
   assert page.locator('.j223-map-actions a[href="./atlas-vi.html"]').count()>=1,'Missing separate interactive VI map action'
   if width==1440:
    # Verify that each of the 13 tools and seven featured world destinations
    # actually returns a built HTML page, without executing unrelated workspaces.
    hrefs=page.locator('.j223-shortcuts a, .j223-world-card').evaluate_all('(links) => links.map(a => a.getAttribute("href"))')
    assert len(hrefs)==20,('Dashboard route count',len(hrefs))
    for href in dict.fromkeys(hrefs+['./atlas-vi.html?view=rockstar']):
     response=page.request.get(base+href.removeprefix('./'),timeout=15000)
     assert response.status==200,('Dashboard destination not served',href,response.status)
     assert '<html' in response.text().lower()[:3000],('Dashboard destination is not HTML',href)
    print('PASS dashboard route smoke: 13 tools, 7 worlds and official VI map',flush=True)
   expect(page.locator('.j223-feature-panel')).to_have_count(4)
   expect(page.locator('#j223-hero-brief')).to_have_count(0) # correct aside is a class, not duplicate ID
   assert page.locator('.j223-hero-brief .j223-brief-button').get_attribute('href')=='./atlas-vi.html'
   assert page.locator('.j223-world-card.j223-world-vi').get_attribute('href')=='./atlas-vi.html'
   page.locator('#j223-search-input').fill('Lucia')
   suggestion=page.locator('#j223-search-results a').filter(has_text='Lucia Caminos').first
   expect(suggestion).to_be_visible(timeout=25000)
   assert 'game=vi' in suggestion.get_attribute('href')
   assert 'profile=character%3Alucia' in suggestion.get_attribute('href'),'Home search should open the selected profile directly'
   # Arrow keys must navigate real results, and Escape must return focus.
   page.locator('#j223-search-input').fill('GTA')
   expect(page.locator('#j223-search-results a').first).to_be_visible()
   page.locator('#j223-search-input').press('ArrowDown')
   assert page.locator('#j223-search-results a').first.evaluate('(el) => document.activeElement === el'),'ArrowDown did not focus first result'
   page.keyboard.press('End')
   assert page.locator('#j223-search-results a').last.evaluate('(el) => document.activeElement === el'),'End did not focus last result'
   page.keyboard.press('Home')
   assert page.locator('#j223-search-results a').first.evaluate('(el) => document.activeElement === el'),'Home did not focus first result'
   page.keyboard.press('ArrowDown')
   assert page.locator('#j223-search-results a').nth(1).evaluate('(el) => document.activeElement === el'),'ArrowDown did not advance'
   page.keyboard.press('ArrowUp')
   assert page.locator('#j223-search-results a').first.evaluate('(el) => document.activeElement === el'),'ArrowUp did not reverse'
   page.keyboard.press('Escape')
   assert page.locator('#j223-search-results').is_hidden(),'Escape did not dismiss search results'
   assert page.locator('#j223-search-input').evaluate('(el) => document.activeElement === el'),'Escape did not return focus to search'
   # A new query must replace stale suggestions rather than leaving old
   # result links or an invalid active-descendant reference behind.
   page.locator('#j223-search-input').fill('Lucia')
   expect(page.locator('#j223-search-results a').filter(has_text='Lucia Caminos')).to_have_count(1)
   page.locator('#j223-search-input').fill('Trevor')
   expect(page.locator('#j223-search-results a').filter(has_text='Lucia Caminos')).to_have_count(0)
   assert page.locator('#j223-search-input').get_attribute('aria-activedescendant') is None
   page.locator('#j223-search-input').fill('Trevor')
   suggestion=page.locator('#j223-search-results a').filter(has_text='Trevor Philips').first
   expect(suggestion).to_be_visible(timeout=15000)
   assert 'game=story' in suggestion.get_attribute('href')
   # Compact and punctuation-normalized profile links are real homepage results.
   page.locator('#j223-search-input').fill('CJ')
   cj=page.locator('#j223-search-results a[href*="profile=character%3Acj"]').filter(has_text='Carl Johnson')
   expect(cj).to_have_count(1,timeout=15000)
   assert 'edition=GTA%20San%20Andreas' in cj.get_attribute('href')
   assert 'profile=character%3Acj' in cj.get_attribute('href')
   page.locator('#j223-search-input').fill('Dre Quan Priest')
   dre=page.locator('#j223-search-results a').filter(has_text="Dre'Quan Priest")
   expect(dre).to_have_count(1,timeout=15000)
   assert '%27' in dre.get_attribute('href') and 'profile=character%3Adre-quan-priest' in dre.get_attribute('href')
   for term,anchor in [('Cayo Treasure Chests','j4740-chests'),('Cayo buried treasure','j4740-stashes')]:
    page.locator('#j223-search-input').fill(term)
    expect(page.locator('#j223-search-results a[href="./heist-cayo-perico.html#'+anchor+'"]')).to_have_count(1)
    expect(page.locator('#j223-search-results a[href*="atlas-online.html?event=cayo-stashes"]')).to_have_count(0)
   page.locator('#j223-search-input').fill('Hidden Caches')
   expect(page.locator('#j223-search-results a[href*="event=hidden-caches"]')).to_contain_text('Los Santos underwater')
   page.locator('#j223-search-input').fill('Gun Van')
   expect(page.locator('#j223-search-results a[href="./atlas-online.html?event=gun-van#j393-online-activity-slot"]')).to_have_count(1)
   # Canonical direct routes for all previously missing classic worlds and VI tools.
   for term,href in [
    ('GTA 5','./atlas.html'),('GTA 5 Online','./atlas-online.html'),
    ('GTA 6','./atlas-vi.html'),('GTA 4','./atlas-iv.html'),
    ('GTA SA','./atlas-sa.html'),('GTA 3','./map-hub.html?game=iii'),
    ('GTA VC','./map-hub.html?game=vc'),('VCS','./map-hub.html?game=vcs'),
    ('LCS','./map-hub.html?game=lcs'),('CTW','./map-hub.html?game=ctw'),
    ('TLAD','./atlas-iv.html?scope=tlad'),('TBOGT','./atlas-iv.html?scope=tbogt'),
    ('GTA 6 HQ','./leonida-hq.html'),('playthrough journal','./atlas-activities.html?mode=vi'),
    ('VI collectibles','./atlas-collectibles.html?game=vi#leonidaDiscovery')]:
    page.locator('#j223-search-input').fill(term)
    expect(page.locator('#j223-search-results a').first).to_have_attribute('href',href)
    if width==1440:
     assert page.request.get(base+href.removeprefix('./'),timeout=15000).status==200
   # FORGE is a first-class branded destination, not an unknown database query.
   for term in ('Forge','My Forge','Elario Forge','My Garage','Forge Garage','Forge Showroom'):
    page.locator('#j223-search-input').fill(term)
    expect(page.locator('#j223-search-results a').first).to_have_attribute('href','./atlas-forge-collections.html')
   # Prove the actual Search button opens the canonical destination, not a generic search.
   page.locator('#j223-search-input').fill('My Forge')
   page.locator('#j223-search-form button[type="submit"]').click()
   expect(page).to_have_url(re.compile(r'/atlas-forge-collections\.html
   for term,href in [
    ('Cayo','heist-cayo-perico.html'),('Casino heist','heist-diamond-casino.html'),
    ('Act 1','heist-doomsday-act-1.html'),('Bogdan Problem','heist-doomsday-act-2.html'),
    ('Doomsday Act 3','heist-doomsday-act-3.html'),('Fleeca','heist-fleeca.html'),
    ('Prison Break','heist-prison-break.html'),('Humane Labs','heist-humane-labs.html'),
    ('Series A','heist-series-a.html'),('Pacific Standard','heist-pacific-standard.html'),
    ('Cluckin Bell','heist-cluckin-bell.html'),('Salvage Yard','heist-salvage-yard.html'),
    ('Auto Shop','heist-auto-shop.html'),('VIP Contract','heist-agency-vip.html'),
    ('Kortz Center research','heist-kortz-center.html'),
    ('GTA 5 Story cars','atlas90-vehicles5.html?world=story'),
    ('GTA Online cars','atlas90-vehicles5.html?world=online'),
    ('GTA 5 Story guns','atlas90-weapons.html?world=story'),
    ('GTA Online guns','atlas90-weapons.html')]:
    page.locator('#j223-search-input').fill(term)
    expect(page.locator('#j223-search-results a').first).to_have_attribute('href','./'+href)
    if width==1440:
     assert page.request.get(base+href,timeout=15000).status==200
   page.locator('#j223-search-input').fill('online')
   suggest=page.locator('#j223-search-results a')
   expect(suggest.first).to_be_visible(timeout=15000)
   assert any('online' in a.get_attribute('href').lower() for a in suggest.all())
   page.keyboard.press('Escape')
   assert page.locator('#j223-search-results').is_hidden()
   concepts=page.locator('#j223-cast-rail img[data-art="concept"]')
   expect(concepts).to_have_count(5,timeout=15000)
   for img in concepts.all():
    img.scroll_into_view_if_needed()
    img.evaluate("el => el.decode()")
    assert img.evaluate("el => el.naturalWidth > 0")
   expect(page.locator('#j223-cast-rail .j223-cast-credit')).to_have_text(['Fan concept']*5)
   for key,choice in (('official','official'),('community','community'),('unverified','unverified')):
    card=page.locator('.j223-evidence-card[data-j223-evidence="%s"]'%key)
    card.locator('button[data-j223-grade="%s"]'%choice).click()
    assert card.locator('.j223-evidence-feedback').get_attribute('class').find('j223-correct')>=0
   assert not errors,errors
   if width<=390:
    overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
    if overflow>1:
     offenders=page.evaluate("""() => [...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,cls:String(el.className).slice(0,90),width:Math.round(el.getBoundingClientRect().width),right:Math.round(el.getBoundingClientRect().right)})).filter(x=>x.right>innerWidth+2&&x.width>0).sort((a,b)=>b.right-a.right).slice(0,12)""")
     print('OVERFLOW DIAGNOSTICS',width,offenders,flush=True)
    assert overflow<=1,('Dashboard horizontal overflow',width,overflow)
    expect(page.locator('.topbar .menu-toggle')).to_have_count(0)
    menu=page.locator('#j132-nav-toggle')
    expect(menu).to_have_count(1)
    expect(menu).to_be_visible()
    menu.click()
    expect(page.locator('#j132-nav-drawer')).to_be_visible()
    expect(menu).to_have_attribute('aria-expanded','true')
    page.locator('#j132-nav-drawer .j132-close').click()
    expect(page.locator('#j132-nav-drawer')).to_be_hidden()
    expect(menu).to_have_attribute('aria-expanded','false')
    expect(menu).to_be_focused()
   out=R/'qa-evidence'/engine;out.mkdir(parents=True,exist_ok=True)
   page.screenshot(path=str(out/('atlas223-home-'+str(width)+'.png')),full_page=False,animations='disabled',timeout=20000)
   print('PASS GTAE 22.3 '+engine+' '+str(width)+': seven worlds, thirteen shortcuts, searchable characters, source links and no overflow',flush=True)
   ctx.close()
  # Explicit recovery path: all essential navigation, search, and progress survive with no cinematic downloads.
  ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
  page=ctx.new_page();art=[]
  page.on('request',lambda req:art.append(req.url) if '/art/' in req.url and '.webp' in req.url else None)
  page.goto(base+'atlas-dashboard.html?lite=1',wait_until='domcontentloaded',timeout=60000)
  expect(page.locator('html')).to_have_attribute('data-j4750-mode','lite')
  expect(page.locator('.j223-world-card')).to_have_count(7)
  expect(page.locator('#featuredGrid .world-card')).to_have_count(4)
  expect(page.locator('#j223-cast-rail a')).to_have_count(5)
  expect(page.locator('#j132-nav-toggle')).to_be_visible()
  assert page.locator('img[data-j4750-src][src]').count()==0
  assert page.locator('#featuredGrid img,#j223-cast-rail img').count()==0
  assert 'url(' not in page.locator('.j223-hero').evaluate('(el)=>getComputedStyle(el).backgroundImage')
  page.locator('#j223-search-input').fill('Gun Van')
  expect(page.locator('#j223-search-results a[href="./atlas-online.html?event=gun-van#j393-online-activity-slot"]')).to_have_count(1)
  page.locator('#j223-search-input').fill('Lucia')
  expect(page.locator('#j223-search-results a').first).to_be_visible()
  page.evaluate("localStorage.setItem('team-jura-atlas81-hq-v1',JSON.stringify({items:{test:{done:true}}}))")
  page.reload(wait_until='domcontentloaded')
  expect(page.locator('#progressCollections')).to_have_text('1')
  assert page.evaluate("JSON.parse(localStorage.getItem('team-jura-atlas81-hq-v1')).items.test.done")
  for card in page.locator('.j223-world-card,#featuredGrid .world-card,.j158-nine-card').all():
   card.scroll_into_view_if_needed()
  page.wait_for_load_state('networkidle')
  assert not art,art
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  expect(page.locator('#j4750-mode-link')).to_have_attribute('href','./atlas-dashboard.html')
  page.locator('#j4750-mode-link').click()
  expect(page.locator('html')).to_have_attribute('data-j4750-mode','full')
  expect(page.locator('.j223-world-card img').first).to_have_attribute('src',re.compile(r'\.webp$'))
  ctx.close()
  browser.close()
finally:
 server.shutdown()
))
   page.go_back(wait_until='domcontentloaded')
   # Existing heist workspaces must be reachable directly, not via generic HQ.
   for term,href in [
    ('Cayo','heist-cayo-perico.html'),('Casino heist','heist-diamond-casino.html'),
    ('Act 1','heist-doomsday-act-1.html'),('Bogdan Problem','heist-doomsday-act-2.html'),
    ('Doomsday Act 3','heist-doomsday-act-3.html'),('Fleeca','heist-fleeca.html'),
    ('Prison Break','heist-prison-break.html'),('Humane Labs','heist-humane-labs.html'),
    ('Series A','heist-series-a.html'),('Pacific Standard','heist-pacific-standard.html'),
    ('Cluckin Bell','heist-cluckin-bell.html'),('Salvage Yard','heist-salvage-yard.html'),
    ('Auto Shop','heist-auto-shop.html'),('VIP Contract','heist-agency-vip.html'),
    ('Kortz Center research','heist-kortz-center.html'),
    ('GTA 5 Story cars','atlas90-vehicles5.html?world=story'),
    ('GTA Online cars','atlas90-vehicles5.html?world=online'),
    ('GTA 5 Story guns','atlas90-weapons.html?world=story'),
    ('GTA Online guns','atlas90-weapons.html')]:
    page.locator('#j223-search-input').fill(term)
    expect(page.locator('#j223-search-results a').first).to_have_attribute('href','./'+href)
    if width==1440:
     assert page.request.get(base+href,timeout=15000).status==200
   page.locator('#j223-search-input').fill('online')
   suggest=page.locator('#j223-search-results a')
   expect(suggest.first).to_be_visible(timeout=15000)
   assert any('online' in a.get_attribute('href').lower() for a in suggest.all())
   page.keyboard.press('Escape')
   assert page.locator('#j223-search-results').is_hidden()
   concepts=page.locator('#j223-cast-rail img[data-art="concept"]')
   expect(concepts).to_have_count(5,timeout=15000)
   for img in concepts.all():
    img.scroll_into_view_if_needed()
    img.evaluate("el => el.decode()")
    assert img.evaluate("el => el.naturalWidth > 0")
   expect(page.locator('#j223-cast-rail .j223-cast-credit')).to_have_text(['Fan concept']*5)
   for key,choice in (('official','official'),('community','community'),('unverified','unverified')):
    card=page.locator('.j223-evidence-card[data-j223-evidence="%s"]'%key)
    card.locator('button[data-j223-grade="%s"]'%choice).click()
    assert card.locator('.j223-evidence-feedback').get_attribute('class').find('j223-correct')>=0
   assert not errors,errors
   if width<=390:
    overflow=page.evaluate('document.documentElement.scrollWidth-innerWidth')
    if overflow>1:
     offenders=page.evaluate("""() => [...document.querySelectorAll('body *')].map(el=>({tag:el.tagName,cls:String(el.className).slice(0,90),width:Math.round(el.getBoundingClientRect().width),right:Math.round(el.getBoundingClientRect().right)})).filter(x=>x.right>innerWidth+2&&x.width>0).sort((a,b)=>b.right-a.right).slice(0,12)""")
     print('OVERFLOW DIAGNOSTICS',width,offenders,flush=True)
    assert overflow<=1,('Dashboard horizontal overflow',width,overflow)
    expect(page.locator('.topbar .menu-toggle')).to_have_count(0)
    menu=page.locator('#j132-nav-toggle')
    expect(menu).to_have_count(1)
    expect(menu).to_be_visible()
    menu.click()
    expect(page.locator('#j132-nav-drawer')).to_be_visible()
    expect(menu).to_have_attribute('aria-expanded','true')
    page.locator('#j132-nav-drawer .j132-close').click()
    expect(page.locator('#j132-nav-drawer')).to_be_hidden()
    expect(menu).to_have_attribute('aria-expanded','false')
    expect(menu).to_be_focused()
   out=R/'qa-evidence'/engine;out.mkdir(parents=True,exist_ok=True)
   page.screenshot(path=str(out/('atlas223-home-'+str(width)+'.png')),full_page=False,animations='disabled',timeout=20000)
   print('PASS GTAE 22.3 '+engine+' '+str(width)+': seven worlds, thirteen shortcuts, searchable characters, source links and no overflow',flush=True)
   ctx.close()
  # Explicit recovery path: all essential navigation, search, and progress survive with no cinematic downloads.
  ctx=browser.new_context(viewport={'width':390,'height':844},reduced_motion='reduce')
  page=ctx.new_page();art=[]
  page.on('request',lambda req:art.append(req.url) if '/art/' in req.url and '.webp' in req.url else None)
  page.goto(base+'atlas-dashboard.html?lite=1',wait_until='domcontentloaded',timeout=60000)
  expect(page.locator('html')).to_have_attribute('data-j4750-mode','lite')
  expect(page.locator('.j223-world-card')).to_have_count(7)
  expect(page.locator('#featuredGrid .world-card')).to_have_count(4)
  expect(page.locator('#j223-cast-rail a')).to_have_count(5)
  expect(page.locator('#j132-nav-toggle')).to_be_visible()
  assert page.locator('img[data-j4750-src][src]').count()==0
  assert page.locator('#featuredGrid img,#j223-cast-rail img').count()==0
  assert 'url(' not in page.locator('.j223-hero').evaluate('(el)=>getComputedStyle(el).backgroundImage')
  page.locator('#j223-search-input').fill('Gun Van')
  expect(page.locator('#j223-search-results a[href="./atlas-online.html?event=gun-van#j393-online-activity-slot"]')).to_have_count(1)
  page.locator('#j223-search-input').fill('Lucia')
  expect(page.locator('#j223-search-results a').first).to_be_visible()
  page.evaluate("localStorage.setItem('team-jura-atlas81-hq-v1',JSON.stringify({items:{test:{done:true}}}))")
  page.reload(wait_until='domcontentloaded')
  expect(page.locator('#progressCollections')).to_have_text('1')
  assert page.evaluate("JSON.parse(localStorage.getItem('team-jura-atlas81-hq-v1')).items.test.done")
  for card in page.locator('.j223-world-card,#featuredGrid .world-card,.j158-nine-card').all():
   card.scroll_into_view_if_needed()
  page.wait_for_load_state('networkidle')
  assert not art,art
  assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
  expect(page.locator('#j4750-mode-link')).to_have_attribute('href','./atlas-dashboard.html')
  page.locator('#j4750-mode-link').click()
  expect(page.locator('html')).to_have_attribute('data-j4750-mode','full')
  expect(page.locator('.j223-world-card img').first).to_have_attribute('src',re.compile(r'\.webp$'))
  ctx.close()
  browser.close()
finally:
 server.shutdown()
