"""Focused story directory and spoiler regression against served release output."""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
import os, json, threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(os.environ.get("ATLAS_STORY_ROOT", str(Path(__file__).resolve().parents[1] / "public"))).resolve()
assert (ROOT / "atlas-vi-story.html").is_file(), ROOT
data=json.loads((ROOT/"data/vi-story-index-20270102.json").read_text(encoding="utf-8"))
rows=data["missions"]
assert len(rows)==153 and len({m["id"] for m in rows})==153
assert {m["stage"] for m in rows}==set(range(6))
assert sum("guide" in m for m in rows)==18
guide=(ROOT/"guides.html").read_text(encoding="utf-8")
for m in rows:
    if "guide" in m:
        assert 'id="'+m["guide"]+'"' in guide, m
for path in ("atlas-vi.html","leonida-hq.html","guides.html"):
    assert './atlas-vi-story.html' in (ROOT/path).read_text(encoding="utf-8"), path
server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
try:
    with sync_playwright() as p:
        opts={"headless":True,"args":["--no-sandbox"]}
        if os.environ.get("ATLAS_BROWSER_EXECUTABLE"):
            opts["executable_path"]=os.environ["ATLAS_BROWSER_EXECUTABLE"]
        elif os.environ.get("ATLAS_BROWSER")=="msedge":
            opts["channel"]="msedge"
        browser=p.chromium.launch(**opts)
        for width,height in [(1366,900),(390,844),(320,700)]:
            page=browser.new_page(viewport={"width":width,"height":height})
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto(base+"/atlas-vi-story.html",wait_until="domcontentloaded")
            expect(page.locator("#vs-load")).to_contain_text("153 chapter-associated")
            expect(page.locator("#vs-current")).to_be_hidden()
            expect(page.locator("#vs-finale")).not_to_have_attribute("open","")
            expect(page.get_by_text("Both characters survive and eventually reunite.")).to_be_hidden()
            page.get_by_role("button",name="Chapter 1 Leonida Keys").click()
            expect(page.locator("#vs-current")).to_be_visible()
            expect(page.locator("#vs-results .vs-mission")).to_have_count(0)
            page.locator("#vs-reveal summary").click()
            expect(page.locator("#vs-results .vs-mission")).to_have_count(36)
            page.locator("#vs-filter").select_option("time")
            expect(page.locator("#vs-results .vs-mission")).to_have_count(4)
            page.locator("#vs-filter").select_option("all")
            page.locator("#vs-search").fill("island dreams")
            expect(page.locator("#vs-results .vs-mission")).to_have_count(1)
            expect(page.locator("#vs-results a")).to_have_attribute("href","./guides.html#vi-mission-island-dreams")
            expect(page.locator("#vs-chapter-actions a").last).to_have_attribute("href","./atlas-vi.html?search=Chapter%201")
            page.get_by_role("button",name="Chapter 2 Port Gellhorn").click()
            expect(page.locator("#vs-reveal")).not_to_have_attribute("open","")
            expect(page.locator("#vs-results .vs-mission")).to_have_count(0)
            page.locator("#vs-reveal summary").click()
            expect(page.locator("#vs-results .vs-mission")).to_have_count(27)
            page.locator("#vs-search").fill("coffee break")
            expect(page.locator("#vs-results a")).to_have_attribute("href","./guides.html#vi-mission-coffee-break")
            page.locator("#vs-search").fill("nonexistent-mission")
            expect(page.locator("#vs-results-count")).to_contain_text("0 matching")
            page.locator("#vs-finale summary").click()
            expect(page.get_by_text("Both characters survive and eventually reunite.")).to_be_visible()
            for check in page.locator("#vs-readiness input").all(): check.check()
            expect(page.locator("#vs-readiness-status")).to_contain_text("3 of 3")
            assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 2"), f"horizontal overflow at {width}"
            assert not errors, errors
            if os.environ.get("ATLAS_STORY_SCREENSHOTS"):
                page.screenshot(path=str(Path(os.environ["ATLAS_STORY_SCREENSHOTS"])/f"story-{width}.png"),full_page=True)
            page.close()
        page=browser.new_page()
        page.goto(base+"/atlas-vi-story.html?stage=5")
        expect(page.locator("#vs-stage-title")).to_have_text("Chapter 5")
        expect(page.locator("#vs-results .vs-mission")).to_have_count(0)
        page.locator("#vs-reveal summary").click()
        expect(page.locator("#vs-results .vs-mission")).to_have_count(10)
        page.close()
        page=browser.new_page()
        page.route("**/data/vi-story-index-20270102.json",lambda route:route.fulfill(status=503,body="Unavailable"))
        page.goto(base+"/atlas-vi-story.html")
        expect(page.locator("#vs-load")).to_contain_text("Mission directory unavailable")
        expect(page.locator("#vs-stages button").first).to_be_disabled()
        expect(page.get_by_role("link",name="Open interactive map")).to_be_visible()
        browser.close()
finally:
    server.shutdown()
print("PASS: chapter data, local guide links, spoiler isolation, filters, transition links, readiness, fallback and desktop/mobile widths.")
