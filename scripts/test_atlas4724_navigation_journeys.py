#!/usr/bin/env python3
"""Focused canonical navigation journeys; no unrelated map or Cayo retests."""
from datetime import datetime, timezone
import json
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from urllib.request import urlopen
from playwright.sync_api import sync_playwright, expect
import os
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
# Avoid the platform default listen backlog during asset-heavy map navigation.
class JourneyServer(ThreadingHTTPServer):
    request_queue_size=128
    daemon_threads=False
    block_on_close=True
    def get_request(self):
        conn,addr=super().get_request()
        conn.settimeout(15)
        return conn,addr
server=JourneyServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT/"public")))
worker=Thread(target=server.serve_forever,name='navigation-fixture')
worker.start()
base=f"http://127.0.0.1:{server.server_port}/"
try:
    with urlopen(base+"index.html",timeout=10) as ready:
        assert ready.status==200, "Local public build server is not ready"
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="msedge" if os.getenv("ATLAS_BROWSER")=="msedge" else None)
        for width,height in [(390,844),(1440,900)]:
            ctx=browser.new_context(viewport={"width":width,"height":height})
            ctx.route("https://**/*",lambda r:r.abort())
            page=ctx.new_page()
            page_errors=[]
            local_failures=[]
            page.on("pageerror",lambda error:page_errors.append(str(error)))
            page.on("requestfailed",lambda request:local_failures.append((request.url,request.failure)) if request.url.startswith(base) else None)
            page.on("response",lambda response:local_failures.append((response.url,response.status)) if response.url.startswith(base) and response.status>=400 else None)
            # Exercise the regular welcome at a deterministic date outside both seasonal windows.
            # The dedicated seasonal suite verifies actual artwork, calendar bounds and fallback.
            page.clock.set_fixed_time(datetime(2026,11,25,12,tzinfo=timezone.utc))
            page.goto(base+"index.html",wait_until="domcontentloaded")
            expect(page.locator("#j132-nav-toggle")).to_have_count(0)
            expect(page.locator(".j4728-signin")).to_be_disabled()
            expect(page.locator("input[type=password],input[type=email],#featuredGrid,.j4709-entry")).to_have_count(0)
            expect(page.locator(".j130-public-hero")).to_be_visible()
            assert "atlas97-proposed-loki-scaly-hero.webp" in page.locator(".j130-public-hero").evaluate("(e)=>getComputedStyle(e,'::before').backgroundImage")
            page.locator("a.action.primary").click()
            expect(page).to_have_url(base+"atlas-dashboard.html")
            # Restore the current clock for live-rotation and downstream navigation checks.
            page.clock.set_fixed_time(datetime.now(timezone.utc))
            for path,scope in [("atlas-dashboard.html",None),("maps.html",None),("atlas-online.html","online"),("atlas.html","story"),("atlas-vi.html","vi"),("atlas90-vehicles5.html?world=story","story"),("atlas-characters.html?game=vi","vi"),("atlas-sa.html",None),("atlas-forge-collections.html",None)]:
                page_errors.clear()
                local_failures.clear()
                print(f"Checking {width}px {path}",flush=True)
                response=page.goto(base+path,wait_until="load",timeout=50000)
                assert response and response.ok,(path,response.status if response else None)
                # Public labels use the collection hub, not the management child.
                wrong=page.locator('a[href="./atlas93-garage.html"]').filter(has_text="My Garage")
                expect(wrong).to_have_count(0)
                if path in ("atlas.html","atlas-online.html","atlas-vi.html"):
                    advanced=page.locator("#datasets > details.j4725-advanced")
                    expect(advanced).to_have_count(1)
                    assert not advanced.evaluate("(node)=>node.open")
                    expect(page.locator("#loadPack")).to_be_hidden()
                    advanced.locator("summary").click()
                    expect(page.locator("#loadPack")).to_be_visible()
                    advanced.locator("summary").click()
                    expect(page.locator("#loadPack")).to_be_hidden()
                    expect(page.locator("#atlasFilterDrawer")).to_have_count(1)
                if path=="atlas-dashboard.html":
                    expect(page.locator(".topbar .menu-toggle")).to_have_count(0)
                    today=page.locator(".topbar .j99-start-link")
                    expect(today).to_be_visible()
                    expect(today).to_have_attribute("href","./atlas-online.html#j393-online-activity-slot")
                    assert page.locator(".j223-worlds").evaluate("(el)=>!!(el.compareDocumentPosition(document.querySelector('.j4709-entry')) & Node.DOCUMENT_POSITION_FOLLOWING)")
                menu=page.locator("#j132-nav-toggle")
                try:
                    expect(menu).to_have_count(1,timeout=15000)
                    expect(menu).to_be_visible()
                    if path in ("atlas-dashboard.html","maps.html"):
                        expect(page.locator("#primaryNav")).to_be_hidden()
                except AssertionError as error:
                    raise AssertionError((path,width,page.url,page_errors,local_failures,page.evaluate("({ready:document.readyState,welcome:document.body.dataset.j4728Welcome,scripts:[...document.scripts].map(s=>s.src).filter(s=>s.includes(\x27atlas132-nav\x27))})"))) from error
                menu.click()
                drawer=page.locator("#j132-nav-drawer")
                expect(drawer).to_be_visible()
                primary=drawer.locator(".j4724-primary")
                directory=drawer.locator(".j4724-all-pages")
                expect(directory).to_be_visible()
                assert not directory.evaluate("(node)=>node.open")
                hrefs=primary.locator("a").evaluate_all("(nodes)=>nodes.map(a=>a.getAttribute('href'))")
                assert len(hrefs)==len(set(hrefs)) and len(hrefs)<=20, (path,hrefs)
                assert "./atlas-forge-collections.html" in hrefs
                assert "./atlas98-landmarks.html" in hrefs
                assert "./atlas-research.html" not in hrefs
                if scope:
                    assert ("./atlas90-vehicles6.html" if scope=="vi" else "./atlas90-vehicles5.html?world="+scope) in hrefs
                    assert "./atlas-characters.html?game="+scope in hrefs
                if scope=="online":
                    assert "./atlas-online.html#j393-online-activity-slot" in hrefs
                else:
                    assert "./atlas-online.html#j393-online-activity-slot" not in hrefs
                directory.locator("summary").click()
                assert directory.evaluate("(node)=>node.open")
                legacy=("atlas97-journey.html","atlas93-dispatch.html","atlas-catalog.html","atlas8-preview.html","command-center.html","directory.html","discovery.html","explorer.html","legacy-explorer.html","leonida-hq.html","online-explorer.html","atlas-research.html")
                for old in legacy:
                    expect(drawer.locator(f'a[href="./{old}"]')).to_have_count(0)
                if path=="atlas-dashboard.html":
                    drawer.locator("#j132-search").fill("Research Library")
                    expect(drawer.locator('a[href="./atlas98-landmarks.html"]')).to_have_count(1)
                    expect(drawer.locator('a[href="./atlas-research.html"]')).to_have_count(0)
                    drawer.locator("#j132-search").fill("advanced VI research archive")
                    expect(drawer.locator('a[href="./atlas-vi.html#j290-vi-ledger"]')).to_have_count(1)
                    expect(drawer.locator('a[href="./atlas-research.html"]')).to_have_count(0)
                    drawer.locator("#j132-search").fill("dashboard")
                    expect(drawer.locator('a[href="./atlas-dashboard.html"]')).to_have_count(1)
                    drawer.locator("#j132-search").fill("legacy archive")
                    for old in legacy:
                        expect(drawer.locator(f'a[href="./{old}"]')).to_have_count(0)
                    expect(drawer.get_by_text("LEGACY ARCHIVE · RETAINED LINKS")).to_have_count(0)
                    drawer.locator("#j132-search").fill("start here")
                    expect(drawer.locator('a[href="./maps.html"]')).to_have_count(1)
                    expect(drawer.locator('a[href="./atlas97-journey.html"]')).to_have_count(0)
                for query,event in [("Gun Van","gun-van"),("Shipwreck","shipwreck"),("Street Dealers","street-dealers"),("Smoke on the Water","smoke-products"),("LS Tags","ls-tags"),("Hidden Caches","hidden-caches"),("Junk Energy Skydives","junk-skydives"),("Gun Van inventory","gun-van-stock"),("Simeon","simeon-vehicles")]:
                    drawer.locator("#j132-search").fill(query)
                    expect(drawer.locator(f'a[href="./atlas-online.html?event={event}#j393-online-activity-slot"]')).to_have_count(1)
                drawer.locator("#j132-search").fill("Cayo Treasure Chests")
                expect(drawer.locator('a[href="./heist-cayo-perico.html#j4740-chests"]')).to_have_count(1)
                drawer.locator("#j132-search").fill("Cayo buried treasure")
                expect(drawer.locator('a[href="./heist-cayo-perico.html#j4740-stashes"]')).to_have_count(1)
                expect(drawer.locator('a[href*="atlas-online.html?event=cayo-stashes"]')).to_have_count(0)
                drawer.locator("#j132-search").fill("Welcome")
                expect(drawer.locator('a[href="./index.html"]')).to_have_count(0)
                for term in ("garage","Forge","My Forge","Elario Forge","Forge Showroom"):
                    drawer.locator("#j132-search").fill(term)
                    expect(drawer.locator('a[href="./atlas-forge-collections.html"]')).to_have_count(1)
                drawer.locator("#j132-search").fill("GTA VI")
                expect(drawer.locator('a[href="./atlas-vi.html"]')).to_have_count(1)
                drawer.locator(".j132-close").click()
                expect(drawer).to_be_hidden()
                expect(menu).to_be_focused()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),path
            # Compact only the redundant site-level links, never the game scope controls.
            for route,oldnav,scope_control,queries in [
                ("atlas-characters.html?game=vi","header.u-header > nav.u-topnav",".j222-tabs",[("Maps","./maps.html"),("My Garage","./atlas-forge-collections.html"),("Tracker","./atlas81-hq.html")]),
                ("atlas-activities.html?mode=vi","header > nav[aria-label='Activity workspace navigation']",".pills",[("GTA V Story","./atlas.html"),("GTA Online","./atlas-online.html"),("Cayo Perico","./heist-cayo-perico.html"),("Credits","./atlas-credits.html")])]:
                page.goto(base+route,wait_until="domcontentloaded",timeout=50000)
                menu=page.locator("#j132-nav-toggle")
                expect(menu).to_be_visible()
                expect(page.locator(scope_control)).to_be_visible()
                if width<=820:
                    expect(page.locator(oldnav)).to_be_hidden()
                    if route.startswith("atlas-activities"):
                        assert page.locator("body > header").evaluate("(e)=>getComputedStyle(e).position")=="relative"
                else:
                    expect(page.locator(oldnav)).to_be_visible()
                menu.click()
                drawer=page.locator("#j132-nav-drawer")
                expect(drawer).to_be_visible()
                for query,href in queries:
                    drawer.locator("#j132-search").fill(query)
                    expect(drawer.locator(f'a[href="{href}"]')).to_have_count(1)
                drawer.locator(".j132-close").click()
                expect(menu).to_be_focused()
                assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),route
            # HQ should offer a direct, world-specific path without another menu.
            page.goto(base+"leonida-hq.html",wait_until="domcontentloaded",timeout=50000)
            page.locator('.leonida-hero a[href="#viGear"]').click()
            expect(page.locator("#viGearTitle")).to_be_visible()
            gear=page.locator("#viGear")
            for label,destination in [("characters","atlas-characters.html?game=vi"),("vehicles","atlas90-vehicles6.html"),("weapons","atlas90-weapons6.html")]:
                link=gear.get_by_role("link",name=f"Browse GTA VI {label} ↗",exact=True)
                expect(link).to_be_visible()
                expect(link).to_have_attribute("href","./"+destination)
                assert ctx.request.get(base+destination).ok,(width,destination)
            gear.get_by_role("link",name="Browse GTA VI characters ↗",exact=True).click()
            expect(page).to_have_url(base+"atlas-characters.html?game=vi")
            # A URL match can precede deferred gallery initialization and layout.
            # Require the actual destination to initialize before measuring.
            # Keep the same overflow threshold and fail with concrete geometry.
            expect(page.locator('[data-j222-scope="vi"]')).to_have_attribute("aria-pressed","true",timeout=20000)
            expect(page.locator('#j222-character-grid .j222-character-card').first).to_be_visible(timeout=20000)
            page.evaluate("async()=>{await document.fonts.ready;await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))}")
            dimensions=page.evaluate("""()=>({width:innerWidth,scrollWidth:document.documentElement.scrollWidth,
                offenders:[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>innerWidth+2&&getComputedStyle(e).visibility!=='hidden'}).slice(0,20).map(e=>({tag:e.tagName,id:e.id,cls:String(e.className).slice(0,120),right:e.getBoundingClientRect().right})),
                scope:document.querySelector('[data-j222-scope="vi"]')?.getAttribute('aria-pressed')})""")
            assert dimensions["scrollWidth"]<=dimensions["width"]+2,(width,"HQ to characters",dimensions,page_errors,local_failures)
            ctx.close()
            # Deliberately fail the initial local menu script, not the retry.
            # Require the actual recovered menu to open, search and close.
            recovery_ctx=browser.new_context(viewport={"width":width,"height":height})
            recovery_ctx.route("https://**/*",lambda r:r.abort())
            recovery_ctx.route("**/atlas132-nav.js?*",lambda route:route.continue_() if "recovery=1" in route.request.url else route.abort())
            recovery_page=recovery_ctx.new_page()
            recovery_page.goto(base+"atlas.html",wait_until="domcontentloaded",timeout=50000)
            recovery_menu=recovery_page.locator("#j132-nav-toggle")
            expect(recovery_menu).to_have_count(1,timeout=20000)
            expect(recovery_menu).to_be_visible()
            expect(recovery_page.locator('script[data-jura-nav-recovery="true"]')).to_have_count(1)
            recovery_menu.click()
            recovery_drawer=recovery_page.locator("#j132-nav-drawer")
            expect(recovery_drawer).to_be_visible()
            recovery_drawer.locator("#j132-search").fill("garage")
            expect(recovery_drawer.locator('a[href="./atlas-forge-collections.html"]')).to_have_count(1)
            recovery_drawer.locator(".j132-close").click()
            expect(recovery_menu).to_be_focused()
            expect(recovery_menu).to_have_count(1)
            recovery_ctx.close()
            # Without the shared navigation script, original page links must survive.
            if width<=820:
                fallback_ctx=browser.new_context(viewport={"width":width,"height":height})
                fallback_ctx.route("https://**/*",lambda r:r.abort())
                fallback_ctx.route("**/atlas132-nav.js*",lambda r:r.abort())
                fallback_page=fallback_ctx.new_page()
                for route,oldnav in [
                    ("atlas-characters.html?game=vi","header.u-header > nav.u-topnav"),
                    ("atlas-activities.html?mode=vi","header > nav[aria-label='Activity workspace navigation']")]:
                    fallback_page.goto(base+route,wait_until="load",timeout=50000)
                    expect(fallback_page.locator("#j132-nav-toggle")).to_have_count(0)
                    expect(fallback_page.locator(oldnav)).to_be_visible()
                    expect(fallback_page.locator(oldnav+" a").first).to_be_visible()
                fallback_ctx.close()
            # A fresh guest context prevents prior empty-feed cache throttling.
            ctx=browser.new_context(viewport={"width":width,"height":height})
            ctx.route("https://**/*",lambda r:r.abort())
            page=ctx.new_page()
            # A fixed dated test fixture uses the actual catalog identity, not a live-data claim.
            page.clock.set_fixed_time(datetime(2026,11,26,18,0,tzinfo=timezone.utc))
            fixture={"schema":1,"rotations":{"gun-van":{"activeIds":["gun-van-procopio-beach"],"checkedAtUtc":"2026-11-26T15:53:49Z","validUntilUtc":"2026-11-27T06:00:00Z","source":"Synthetic regression fixture"}}}
            ctx.route("**/online-rotation-current.json*",lambda route:route.fulfill(status=200,content_type="application/json",body=json.dumps(fixture)))
            page.goto(base+"atlas-dashboard.html",wait_until="domcontentloaded")
            page.locator("#j132-nav-toggle").click()
            page.locator("#j132-search").fill("Gun Van")
            page.locator('#j132-nav-drawer a[href="./atlas-online.html?event=gun-van#j393-online-activity-slot"]').click()
            expect(page).to_have_url(base+"atlas-online.html?event=gun-van#j393-online-activity-slot")
            # Initialization must finish before verifying the fragment; a transient URL is not enough.
            page.wait_for_function("document.querySelector('#gameOnline')?.getAttribute('aria-pressed') === 'true' && window.JuraDualLegendAPI",timeout=25000)
            expect(page).to_have_url(base+"atlas-online.html?event=gun-van#j393-online-activity-slot")
            legend=page.locator("#j393-online-activity-slot #j88-events")
            expect(legend).to_be_visible(timeout=20000)
            expect(legend.get_by_role("searchbox")).to_have_value("Gun Van location")
            card=legend.locator('.j88-event-card[data-event-id="gun-van"]')
            expect(card).to_have_count(1)
            expect(card.locator(".j4723-current-locations")).to_contain_text("Procopio Beach",timeout=25000)
            # A search result must focus the real map without a second manual action.
            page.wait_for_function("window.JuraAtlasEventLocations?.focused() && window.JuraAtlasEventLocations.availableCount(window.JuraConditions.BY_ID['gun-van'])===1",timeout=25000)
            expect(page.locator("#selectedName")).to_contain_text("Procopio Beach")
            expect(page.locator('header a.brand')).to_have_attribute("href","./atlas-dashboard.html")
            ctx.close()
            print(f"PASS {width}px canonical menu journeys")
        browser.close()
finally:
    server.shutdown()
    worker.join()
    server.server_close()
