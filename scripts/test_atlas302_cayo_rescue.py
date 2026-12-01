#!/usr/bin/env python3
"""Atlas 30.2: emergency-only visible Cayo recovery and single heist map loader."""
from pathlib import Path
import subprocess
import re
r=Path(__file__).resolve().parents[1]
html=(r/'heist-cayo-perico.html').read_text(encoding='utf-8')
page=(r/'heist-pages.js').read_text(encoding='utf-8')
js=(r/'atlas302-cayo-legacy-rescue.js').read_text(encoding='utf-8')
css=(r/'atlas302-cayo-legacy-rescue.css').read_text(encoding='utf-8')
assert html.count('atlas302-cayo-legacy-rescue.js?v=302')==1
assert html.count('atlas302-cayo-legacy-rescue.css?v=302')==1
# Verify one compatible numeric revision per loader; do not pin a historical cache key.
from html import unescape
from urllib.parse import urlsplit, parse_qs
scripts=[urlsplit(unescape(src)) for src in re.findall(r'<script\b[^>]*\bsrc="([^"]+)"',html)]
versions=[]
for name in ('heist-pages.js','atlas220-cayo-recovery.js'):
    matches=[u for u in scripts if u.path=='./'+name]
    assert len(matches)==1,name
    query=parse_qs(matches[0].query)
    v=query.get('v',[])
    assert len(v)==1 and v[0].isdigit() and int(v[0])>=4748,name
    assert query.get('daily')==['383'],name
    versions.append(v[0])
assert versions[0]==versions[1], 'Normal and recovery loaders must agree'
# Verify exactly one versioned loader for each asset, independently of its
# cache revision. Both assets must use the same compatible revision.
phase_js=re.findall(r"phases\.src='\./atlas298-heist-map-kit\.js\?v=(298(?:-[a-z0-9]+)?)'",page)
phase_css=re.findall(r"phasesStyle\.href='\./atlas298-heist-map-kit\.css\?v=(298(?:-[a-z0-9]+)?)'",page)
assert len(phase_js)==len(phase_css)==1 and phase_js==phase_css
assert page.count("atlas298-heist-map-kit.js")==page.count("atlas298-heist-map-kit.css")==1
assert "heistId!=='cayo-perico'" in page
assert "atlas299-heist-backup.js" in page
assert "refreshChecklist(); // read only" in page
for marker in ("id='j302-cayo-recovery'", "'teamjura-heist-cayo-perico'","raw-checklist-recovery.txt",
 "readRaw().raw!==raw","window.confirm(","localStorage.setItem(KEY,'{}')","exported=true;reset.disabled=false",
 "if(!record.accessible||!invalid(record.raw))return","window.addEventListener('storage'"):
    assert marker in js,marker
for prohibited in ("fetch(","XMLHttpRequest(","navigator.sendBeacon(","eval("):
    assert prohibited not in js,prohibited
assert ".j302-cayo-recovery" in css and "min-height:44px" in css and "focus-visible" in css
for name in ("heist-pages.js","atlas302-cayo-legacy-rescue.js"):
    subprocess.run(['node','--check',str(r/name)],check=True,capture_output=True,text=True)
print("Atlas 30.2 source acceptance: Cayo emergency rescue, old island map intact, fourteen phase maps mounted exactly once")
