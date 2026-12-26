#!/usr/bin/env python3
"""Exact published build: intelligence follows selected world, including direct entry."""
import os,json
from functools import partial
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright,expect
ROOT=Path(__file__).resolve().parents[1]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(ROOT/"public")))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
data=json.loads((ROOT/"public/data/gtadb-6-manifest.json").read_text(encoding="utf8"))
selectors={"online":"#j87-daily-panel","story":"#j87-story-panel","vi":"#j87-vi-panel"}
def check(page,expected):
    for mode,selector in selectors.items():
        expect(page.locator(selector)).to_have_js_property("hidden",mode!=expected,timeout=25000)
    expect(page.locator("#seasonalAreaGuide")).to_have_js_property("hidden",expected!="online")
    assert page.locator("#sidebar .worlds").evaluate("(e)=>e.compareDocumentPosition(document.querySelector('"+selectors[expected]+"')) & Node.DOCUMENT_POSITION_FOLLOWING")
    if expected=="vi":
        for id,key in [("j87-vi-records","count"),("j87-vi-mapped","mappedCount"),("j87-vi-searchonly","searchOnlyCount")]:
            expect(page.locator("#"+id)).to_have_text(f"{data[key]:,}",timeout=25000)
        expect(page.locator(selectors[expected])).to_contain_text("No confirmed daily rotation feed")
        assert "Gun Van" not in page.locator(selectors[expected]).inner_text()
    if expected=="online":
        expect(page.locator(selectors[expected])).to_contain_text("Gun Van")
        expect(page.locator(selectors[expected])).to_contain_text("GTA ONLINE")
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="msedge") if os.getenv("ATLAS_BROWSER")=="msedge" else p.chromium.launch()
        for width,height in [(390,844),(1440,900)]:
            ctx=browser.new_context(viewport={"width":width,"height":height})
            ctx.route("https://**/*",lambda r:r.abort())
            page=ctx.new_page()
            for file,mode in [("atlas-online.html","online"),("atlas-vi.html","vi"),("atlas.html","story")]:
                page.goto(base+file,wait_until="domcontentloaded")
                check(page,mode)
                for button,target in [("game6","vi"),("game5","story"),("gameOnline","online")]:
                    page.locator("#"+button).evaluate("(e)=>e.click()")
                    check(page,target)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
            ctx.close()
            print(f"PASS world intelligence isolation, direct entries and switches {width}x{height}")
        browser.close()
finally:
    server.shutdown()
