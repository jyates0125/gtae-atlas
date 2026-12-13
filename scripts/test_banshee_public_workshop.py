"""Actual filtered Atlas website + Banshee WebGL and guest Garage handoff."""
from pathlib import Path
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread
from playwright.sync_api import sync_playwright
ROOT=Path(__file__).resolve().parents[1]
class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        # Mirror the production same-origin exception, including its deny-by-default policy.
        self.send_header("X-Frame-Options","SAMEORIGIN" if self.path.split("?")[0].startswith("/assets/forge/banshee-dec02/") else "DENY")
        super().end_headers()
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=ROOT/"public"))
Thread(target=server.serve_forever,daemon=True).start()
base=f"http://127.0.0.1:{server.server_port}"
def open_workshop(page,query):
    page.goto(base+"/atlas-vehicle-configurator.html?"+query,wait_until="domcontentloaded")
    f=page.frame_locator("#bansheeDetailedViewer")
    f.locator("#stage[data-ready=true]").wait_for(timeout=120000)
    f.locator("#workshopCategory").select_option("saved")
    f.get_by_role("button",name="Save new build",exact=True).wait_for(timeout=15000)
    f.locator("#workshopCategory").select_option("primary")
    return f
def pixels(f):
    return f.locator("#stage canvas").evaluate("(el)=>el.toDataURL()")
def change(f,id,value):
    f.locator("#"+id).evaluate("(el,v)=>{el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))}",value)
def save(f,name):
    f.locator("#workshopCategory").select_option("saved")
    f.locator("#namedBuildHost input").fill(name)
    f.get_by_role("button",name="Save new build",exact=True).click()
    assert "Saved to My Garage" in f.locator("#namedBuildHost [role=status]").inner_text()
try:
    with sync_playwright() as p:
        browser=p.chromium.launch(headless=True,args=["--enable-webgl","--use-angle=swiftshader","--enable-unsafe-swiftshader"])
        for width,height in [(390,844),(1440,900)]:
            ctx=browser.new_context(viewport={"width":width,"height":height})
            ctx.route("**/*",lambda route:route.continue_() if route.request.url.startswith(base+"/") else route.abort())
            page=ctx.new_page()
            f=open_workshop(page,"model=banshee&detailVariant=hsw")
            assert page.locator(".banshee-reference").count()==1
            assert page.locator(".banshee-legacy").count()==1
            assert page.locator("#concept3d").is_hidden()
            assert page.locator("#build-controls").is_hidden()
            assert f.locator("#studioWheelLabel").is_hidden()
            assert f.locator("#wheelOptions").is_hidden()
            f.locator("#workshopCategory").select_option("rim")
            assert f.locator("#wheelOptions").is_visible()
            before=pixels(f)
            f.locator("#wheelGlow").select_option("on")
            assert pixels(f)!=before,"rim lighting did not change actual frame"
            f.locator("#wheelGlow").select_option("off")
            f.locator("#workshopCategory").select_option("parts")
            f.locator("#partCategory").wait_for()
            assert f.locator("#partsOptions").is_visible()
            assert f.locator("#partChoice option").count()>1
            f.locator("#workshopCategory").select_option("rim")
            f.locator("#colorCollection").select_option("custom")
            assert f.locator("#studioWheel").is_visible()
            f.locator("#workshopCategory").select_option("headlampColor")
            assert f.locator("#studioWheelLabel").is_hidden()
            before=pixels(f)
            f.locator("#studioPreset").select_option("#ff354d")
            assert f.locator("#headlampMode").input_value()=="on"
            assert pixels(f)!=before,"headlamp color did not change actual frame"
            red=pixels(f)
            f.locator("#studioPreset").select_option("#426fff")
            assert pixels(f)!=red,"headlamp color switch red to blue did not change actual frame"
            f.locator("#workshopCategory").select_option("underglowColor")
            before=pixels(f)
            f.locator("#studioPreset").select_option("#37d6ff")
            assert f.locator("#underglowMode").input_value()=="on"
            assert pixels(f)!=before,"underglow did not change actual frame"
            f.locator("#workshopCategory").select_option("smokeColor")
            f.locator("#studioPreset").select_option("#e53939")
            before=pixels(f)
            f.locator("#studioSmoke").click()
            assert pixels(f)!=before,"smoke preview did not change actual frame"
            pos=f.locator("#stage").evaluate("(el)=>el.getBoundingClientRect().top")
            f.locator("#panelScroll").evaluate("(el)=>el.scrollTop=el.scrollHeight")
            assert f.locator("#stage").evaluate("(el)=>el.getBoundingClientRect().top")==pos
            f.locator("#workshopCategory").select_option("primary")
            old=pixels(f)
            change(f,"primary","#d02040")
            assert pixels(f)!=old,"primary paint did not change actual WebGL frame"
            change(f,"pattern","twin")
            change(f,"secondary","#24c985")
            second=pixels(f)
            assert second!=old
            change(f,"rimStyle","alternate")
            assert pixels(f)!=second
            f.get_by_role("button",name="Side",exact=True).click()
            side=pixels(f)
            assert side!=second
            f.locator("#workshopCategory").select_option("saved")
            garage=f.locator("#namedBuildHost select").first
            garage.select_option("Main Garage")
            save(f,"Jura HSW")
            state=page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1'))")
            assert len(state["builds"])==1 and state["builds"][0]["variant"]=="hsw"
            assert state["builds"][0]["property"]["name"]=="Main Garage"
            page.goto(base+"/atlas-forge-collections.html",wait_until="domcontentloaded")
            link=page.locator('a[href*="detailVariant=hsw"]').first
            link.wait_for(timeout=30000)
            link.click()
            f=page.frame_locator("#bansheeDetailedViewer")
            f.locator("#stage[data-ready=true]").wait_for(timeout=120000)
            f.locator("#workshopCategory").select_option("saved")
            f.get_by_role("button",name="Save new build",exact=True).wait_for()
            f.locator("#workshopCategory").select_option("primary")
            assert f.locator("#primary").input_value()=="#d02040"
            assert f.locator("#secondary").input_value()=="#24c985"
            assert f.locator("#rimStyle").input_value()=="alternate"
            f=open_workshop(page,"world=vi&model=vi_banshee")
            change(f,"primary","#3366cc")
            f.locator("#workshopCategory").select_option("saved")
            f.locator("#namedBuildHost select").first.select_option("mitchell")
            save(f,"Jura VI")
            assert page.evaluate("localStorage.getItem('team-jura-vi-garage-properties-v1')") is None
            page.reload(wait_until="domcontentloaded")
            f=page.frame_locator("#bansheeDetailedViewer")
            f.locator("#stage[data-ready=true]").wait_for(timeout=120000)
            f.locator("#workshopCategory").select_option("saved")
            f.get_by_role("button",name="Save new build",exact=True).wait_for()
            assert f.locator("#primary").input_value()=="#3366cc","latest named VI build did not reopen"
            assert f.locator("#namedBuildHost input").input_value()=="Jura VI"
            assert f.locator("#namedBuildHost select").first.input_value()=="mitchell"
            assert "Loaded Jura VI" in f.locator("#namedBuildHost [role=status]").inner_text()
            change(f,"primary","#aa2244")
            page.reload(wait_until="domcontentloaded")
            f=page.frame_locator("#bansheeDetailedViewer")
            f.locator("#stage[data-ready=true]").wait_for(timeout=120000)
            f.locator("#workshopCategory").select_option("saved")
            f.get_by_role("button",name="Save new build",exact=True).wait_for()
            assert f.locator("#primary").input_value()=="#aa2244"
            page.locator(".banshee-reference > summary").click()
            page.wait_for_function("document.getElementById('referenceImage').src.startsWith('data:image/png')")
            assert "current FORGE appearance" in page.locator("#referenceImage").get_attribute("alt")
            assert f.locator("#namedBuildHost input").input_value()=="Jura VI"
            assert page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1')).builds.find(b=>b.world==='vi').settings.primary")=="#3366cc"
            f=open_workshop(page,"world=story&model=banshee")
            save(f,"Jura Story")
            state=page.evaluate("JSON.parse(localStorage.getItem('elario-forge-detailed-builds-v1'))")
            assert {b["world"] for b in state["builds"]}=={"v-online","vi","v-story"}
            assert len(state["builds"])==3
            assert next(b for b in state["builds"] if b["world"]=="vi")["property"]["id"]=="mitchell"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth+2"),"outer horizontal overflow"
            assert f.locator("html").evaluate("(el)=>el.scrollWidth<=el.clientWidth+2"),"viewer horizontal overflow"
            # Switching to another car restores its untouched reference-first controls.
            page.goto(base+"/atlas-vehicle-configurator.html?model=adder",wait_until="domcontentloaded")
            page.locator("#modelSelect").wait_for()
            page.wait_for_function("document.getElementById('modelSelect').value==='adder'")
            assert page.locator(".banshee-reference").count()==0
            assert page.locator("#build-controls").is_visible()
            print(f"PASS {width}px: real model, WebGL changes, named save, Garage handoff, three isolated worlds")
            ctx.close()
        browser.close()
finally:
    server.shutdown()
