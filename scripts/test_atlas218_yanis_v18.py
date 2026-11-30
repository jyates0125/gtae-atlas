#!/usr/bin/env python3
"""Current research map: native day tiles, retained reconstructions and save keys."""
from pathlib import Path
r=Path(__file__).resolve().parents[1]
html=(r/'atlas-research.html').read_text(encoding='utf-8')
js=(r/'atlas-research.js').read_text(encoding='utf-8')
css=(r/'atlas172-research-map.css').read_text(encoding='utf-8')
ui=(r/'atlas172-research-map.js').read_text(encoding='utf-8')
import re, json
native=(r/'atlas.js').read_text(encoding='utf-8')
assert 'id="researchMapStyle"' in html
assert 'value="day">In-game Map' in html
assert 'YANIS V18' in html and 'DUPZOR V51' in html
assert 'creativecommons.org/licenses/by/4.0/' in html
assert 'atlas-research.js?v=4749-research' in html
assert 'atlas172-research-map.css?v=4749' in html
assert 'atlas172-research-map.js?v=218' in html
assert "let view='day'" in js
assert "Object.assign(camera,overview(w,h))" in js
assert "LEONIDA_EXTENT=Object.freeze([-12800,-10400,7200,8500])" in js
for style in ('day','yanis,18','dupzor,51'):
 pattern=r"bounds:(\[\[.*?\]\])"
 row=js.split("'"+style+"':{",1)[1]
 research_bounds=json.loads(re.search(pattern,row).group(1))
 main_pattern=(r"day:" if style=='day' else re.escape("'"+style+"':"))+r"(\[\[.*?\]\])"
 assert research_bounds==json.loads(re.search(main_pattern,native).group(1)),style
assert "https://raw.githubusercontent.com/rolux/gtadb.org/" in js
assert 'd406fea099e1df2bce42fd6b87eed04bce646629' in js
assert "jura101-research-pins-visible" in js
assert "jura-research-66" in js
assert "filter:none" in css
assert "brightness(1.12)" in css and "brightness(1.38)" not in css
assert "top:125px;bottom:auto" in css
assert "j172-pins" in ui and "check.dispatchEvent(new Event('change'" in ui
assert "j172-back" in ui
assert "window.location.assign('./atlas-vi.html')" in ui
assert "page.classList.contains('j172-full-map')" in ui
assert "#j172-back" in css
assert "localStorage" not in ui  # toggle reuses existing saved checkbox
assert "atlas218" not in (r/'atlas.html').read_text(encoding='utf-8')
assert "atlas218" not in (r/'atlas-online.html').read_text(encoding='utf-8')
print("PASS research map: current native source bounds, retained community maps, responsive fit, save and world isolation")
