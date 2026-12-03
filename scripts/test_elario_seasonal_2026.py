"""Verify the uploaded artwork, calendar bounds, graceful fallback and guest controls."""
from datetime import datetime, timezone
from functools import partial
from hashlib import sha256
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
import os
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
asset=root/"art/elario-thanksgiving-2026.webp"
assert sha256(asset.read_bytes()).hexdigest()=="f2b05e2913e80b8f670c34d2718f44fd59754e8e371f219276abc662d6f484d7", "Uploaded WebP differs from approved optimized edition"
poster=root/"art/elario-christmas-2026.webp"
assert poster.is_file(), "Approved illustrated Christmas WebP upload is required before release"
assert sha256(poster.read_bytes()).hexdigest()=="137650191810988d431ae7b8a4ab99d698debb81cb3a670be2a791f37d0a3d88", "Christmas illustration differs from approved optimized edition"
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Quiet,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}/"
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(channel="msedge" if os.getenv("ATLAS_BROWSER")=="msedge" else None)
        for width,height in [(390,844),(1280,640),(1366,768),(1440,900)]:
            for stamp,active,missing in [
                ("2026-11-30T23:59:59-06:00","thanksgiving",False),
                ("2026-12-01T00:00:00-06:00","december",False),
                ("2026-12-12T00:00:00-06:00","december",False),
                ("2026-12-01T00:00:00-06:00","december","poster"),
                ("2026-12-12T00:00:00-06:00","december","poster"),
                ("2026-12-27T00:00:00-06:00","december",False),
                ("2026-12-25T12:00:00-06:00","december",False),
                ("2026-12-25T12:00:00-06:00","december","poster"),
                ("2026-12-31T23:59:59-06:00","december",False),
                ("2027-01-01T00:00:00-06:00","december",False),
                ("2027-01-03T00:00:00-06:00",None,False),
                ("2026-11-29T12:00:00-06:00",None,True),
                ("2026-12-10T12:00:00-06:00","december",True)]:
                ctx=browser.new_context(viewport={"width":width,"height":height})
                ctx.route("https://**/*",lambda route:route.abort())
                if missing: ctx.route("**/art/"+("elario-christmas-2026.webp" if missing=="poster" else "elario-thanksgiving-2026.webp" if "-11-" in stamp else "elario-crest.svg"),lambda route:route.fulfill(status=404,body=""))
                page=ctx.new_page()
                page.clock.set_fixed_time(datetime.fromisoformat(stamp))
                page.goto(base+"index.html",wait_until="load")
                hero=page.locator(".j130-public-hero")
                cards=page.locator('[data-elario-seasonal-card="welcome"]')
                card=cards.locator("xpath=self::*[@data-elario-season='"+str(active)+"']")
                if active:
                    expect(card).to_be_visible()
                    expect(hero).to_have_attribute("data-elario-seasonal","active")
                    expect(hero).to_have_attribute("data-elario-season",active)
                    expect(cards.filter(visible=True)).to_have_count(1)
                    if active=="thanksgiving":
                        assert card.locator("img").evaluate("(img)=>img.naturalWidth===1448&&img.naturalHeight===1086")
                    else:
                        day=datetime.fromisoformat(stamp).date().isoformat()
                        expected=("winter","Happy Holidays") if day<"2026-12-12" else ("festive","Season of Wonder") if day<"2026-12-24" else ("christmas","Merry Christmas") if day<"2026-12-27" else ("newyear","Happy New Year")
                        expect(card).to_have_attribute("data-elario-edition",expected[0])
                        if expected[0]!="newyear" and missing!="poster":
                            expect(card.locator("img")).to_have_attribute("src","./art/elario-christmas-2026.webp")
                            assert card.locator("img").evaluate("(img)=>img.naturalWidth===1672&&img.naturalHeight===941")
                            expect(card.locator("img")).to_have_attribute("alt", "Merry Christmas from Elario Studios. An original illuminated winter valley and festive village under a violet night sky. Many Crews. One Vision.")
                        else:
                            expect(card).to_contain_text(expected[1])
                        assert card.locator("img").evaluate("(img)=>img.naturalWidth>0")
                    # Visibility alone does not detect an opaque positioned hero pseudo-element.
                    img=card.locator("img")
                    img.scroll_into_view_if_needed()
                    assert img.evaluate("""img=>{const r=img.getBoundingClientRect();const x=r.left+r.width*.23,y=r.top+r.height/2;return document.elementFromPoint(x,y)===img}"""), "Seasonal artwork covered by another layer"
                    assert card.evaluate("(e)=>Number(getComputedStyle(e).zIndex)>=1"), "Artwork must paint above hero background"
                    cinematic=active=="december" and expected[0]!="newyear" and missing!="poster"
                    if cinematic and width>760:
                        expect(hero).to_have_attribute("data-elario-poster","true")
                        assert card.evaluate("(e)=>getComputedStyle(e).position==='relative'"),"Artwork must be in normal document flow"
                        assert card.evaluate("""e=>{const r=e.getBoundingClientRect(),h=e.closest('.j130-public-hero').getBoundingClientRect(),i=e.querySelector('img').getBoundingClientRect(),l=getComputedStyle(e,'::before'),rr=getComputedStyle(e,'::after');return r.width>=h.width-5&&l.backgroundImage.includes('elario-christmas-2026.webp')&&rr.backgroundImage.includes('elario-christmas-2026.webp')&&parseFloat(l.width)+parseFloat(rr.width)+i.width>=r.width-3}"""),"Full width must be filled by original artwork and extended sides"
                        assert img.evaluate("""e=>{const r=e.getBoundingClientRect();return Math.abs(r.width/r.height-e.naturalWidth/e.naturalHeight)<.01}"""),"Artwork must not be cropped or stretched"
                        assert page.locator(".j130-public-copy").evaluate("""e=>{const r=e.getBoundingClientRect(),i=e.previousElementSibling.querySelector('img').getBoundingClientRect();return r.top>=i.bottom-.5&&r.height<=150}"""),"Entrance must be entirely below artwork and compact"
                        assert img.evaluate("""e=>{const r=e.getBoundingClientRect();return [.15,.5,.85].every(x=>[.15,.5,.85].every(y=>document.elementFromPoint(r.left+r.width*x,r.top+r.height*y)===e))}"""),"Artwork is obscured"
                        assert page.locator(".j130-hero-actions").evaluate("(e)=>getComputedStyle(e).gridTemplateColumns.split(' ').length===3"),"Desktop entry actions must share one compact row"
                        if stamp=="2026-12-01T00:00:00-06:00":
                            page.evaluate("window.scrollTo(0,0)")
                            out=root/"qa-evidence"/"welcome-no-overlap"/os.getenv("ATLAS_BROWSER","chromium")
                            out.mkdir(parents=True,exist_ok=True)
                            page.screenshot(path=str(out/f"welcome-{width}x{height}.png"),animations="disabled")
                            hero.screenshot(path=str(out/f"hero-{width}x{height}.png"),animations="disabled")
                    else:
                        assert card.evaluate("(e)=>getComputedStyle(e).position==='relative'")
                    expect(card.locator("figcaption")).to_have_count(0)
                    expect(card.get_by_role("link",name="Artwork credits")).to_have_count(0)
                else:
                    expect(cards.filter(visible=True)).to_have_count(0)
                    assert "atlas97-proposed-loki-scaly-hero.webp" in hero.evaluate("(e)=>getComputedStyle(e,'::before').backgroundImage")
                expect(page.locator("header .brand-crown")).to_have_attribute("src","./art/elario-crest.svg")
                expect(page.locator("header .brand-crown")).to_be_visible()
                expect(page.locator(".footer a[href='./atlas-credits.html']")).to_be_visible()
                expect(page.locator(".j4728-signin")).to_be_disabled()
                expect(page.locator("a.action.primary")).to_have_attribute("href","./atlas-dashboard.html")
                expect(page.locator("a.action.primary")).to_be_visible()
                forge=page.get_by_role("link",name="Check out FORGE")
                expect(forge).to_be_visible()
                expect(forge).to_have_attribute("href","./atlas-forge-collections.html")
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
                if stamp=="2026-12-01T00:00:00-06:00" and not missing:
                    before=page.evaluate("JSON.stringify(Object.entries(localStorage).sort())")
                    forge.click()
                    expect(page).to_have_url(base+"atlas-forge-collections.html")
                    expect(page.locator("h1")).to_have_text("MY GARAGE.")
                    expect(page.locator("#forgeCollectionCount")).to_contain_text("0 of",timeout=30000)
                    assert page.evaluate("JSON.stringify(Object.entries(localStorage).sort())")==before
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
                if not missing and not active:
                    page.goto(base+"elario.html",wait_until="load")
                    expect(page.locator(".elario-creative-archive")).to_have_count(2)
                    expect(page.locator('[data-elario-seasonal-card="archive"][data-elario-season="thanksgiving"] img')).to_be_visible()
                    expect(page.locator('[data-elario-seasonal-card="archive"][data-elario-season="december"]')).to_have_count(4)
                    archived_poster=page.locator('[data-elario-seasonal-card="archive"][data-elario-season="christmas-art"] img')
                    expect(archived_poster).to_be_visible()
                    assert archived_poster.evaluate("(img)=>img.naturalWidth===1672&&img.naturalHeight===941")
                    for archived in page.locator('[data-elario-seasonal-card="archive"][data-elario-season="december"]').all():
                        expect(archived).to_be_visible()
                    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth+2")
                    page.goto(base+"atlas-credits.html#elario-builds-artwork",wait_until="load")
                    section=page.locator("#elario-builds-artwork")
                    expect(section).to_contain_text("AI assistance")
                    expect(section).to_contain_text("Seasonal Original 0001")
                    expect(section).to_contain_text("Seasonal Original 0002")
                ctx.close()
                print("PASS",width,stamp,missing,flush=True)
        browser.close()
finally:
    server.shutdown()
