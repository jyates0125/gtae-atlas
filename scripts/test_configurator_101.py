#!/usr/bin/env python3
"""Team Jura original vehicle configurator contract — no proprietary meshes."""
from pathlib import Path
from html.parser import HTMLParser
ROOT=Path(__file__).resolve().parents[1]
page=(ROOT/'atlas-vehicle-configurator.html').read_text(encoding='utf8')
script=(ROOT/'atlas101-configurator.js').read_text(encoding='utf8')
viewer=(ROOT/'atlas99-garage3d.js').read_text(encoding='utf8')
class IDs(HTMLParser):
 def __init__(self):super().__init__();self.ids=[]
 def handle_starttag(self,tag,attrs):
  d=dict(attrs)
  if d.get('id'):self.ids.append(d['id'])
parser=IDs();parser.feed(page)
assert len(parser.ids)==len(set(parser.ids))
expected={'modelSearch','modelSelect','bodyStyle','referenceImage','referenceTitle','referenceNote','paintSwatches','paintColor','buildName','buildNote','saveBuild','resetBuild','exportBuilds','loadBuild','importBuilds','presetImportHint','bodyStyleHint','builderStatus','stageModel','concept3d','resetCamera','addToGarage'}
assert expected.issubset(set(parser.ids)), expected-set(parser.ids)
for filename in ['atlas101-configurator.css','atlas101-configurator.js','atlas99-garage3d.css','atlas99-garage3d.js']:
 assert filename in page and (ROOT/filename).is_file(),filename
assert 'team-jura-atlas101-concept-presets-v1' in script,'Never overwrite existing garage keys'
assert 'team-jura-atlas90-collection-v1' not in script,'Use the shared collection API, never a duplicate ownership store'
assert 'atlas90-seed.json' in script
assert 'atlas93-garage.html?addModel=' in script
assert 'TeamJuraGarage3D.mount' in script
assert 'No licensed game meshes' in script
assert 'const known=new Set(models)' in script and 'prepareImport(payload,storage.builds,known)' in script
assert "payload.world!==WORLD" in script and "world:WORLD,exported:" in script
assert 'Object.hasOwn(merged,id)' in script and 'entry.model!==id' in script
assert 'style.disabled=true' in script and 'TeamJuraGarage3D.mountReference' in script
assert 'id="forgeOwned"' in page and 'ownershipKey' in script
assert 'Legacy body setting' in page and '<label hidden' in page
assert 'presets and Garage ownership stay untouched' not in page or 'importBuilds' in page
assert 'NOT a GTA vehicle model' in viewer, 'Viewer disclaimer must remain'
for nav in ('atlas-dashboard.html','atlas97-journey.html','atlas93-garage.html','atlas-database.html','atlas100-showroom.js'):
 assert 'atlas-vehicle-configurator.html' in (ROOT/nav).read_text(encoding='utf8'),nav
print('PASS Atlas 10.1 original 3D concept builder: source references, inputs, storage isolation, navigation and rights disclosures')

# Forge geometry: exact class separation and actual design variant changes.
import subprocess
subprocess.run(['node','-e',"""const a=require('node:assert/strict'),f=require('./atlas256-forge-geometry.js');a.equal(f.classify('Aircraft / Plane concept','jetmax'),'marine');for(const [type,model] of [['Sports concept','adder'],['Pickup / Truck','bison'],['Touring concept','tailgater'],['Boat','jetmax'],['Aircraft','lazer'],['Helicopter','buzzard']]){const base=f.build(type,model,'#7644cc',{}),variant=f.build(type,model,'#7644cc',{finish:'stealth',kit:'track',lights:false,accent:'#00ffff',stance:'raised'});a.ok(base.vertices.length>10000&&base.vertices.length%18===0&&base.vertices.every(Number.isFinite));a.ok(!base.vertices.every((v,i)=>v===variant.vertices[i]));}a.equal(f.normalize({accent:'bad',finish:'fake'}).accent,'#eab56a');console.log('PASS six original Forge class meshes and variant geometry');"""],cwd=ROOT,check=True)
assert 'atlas256-forge-geometry.js' in page
# The reference workshop owns only documented game choices; palette edits must survive its callbacks.
assert 'onDesign:value=>{design=window.JuraForge?.normalize({...design,workshopOptions:value.workshopOptions,workshopLivery:value.workshopLivery},current)||{};syncPalette()}' in script
assert {'designAccent','designFinish','primaryPreview','accentPreview'}.issubset(parser.ids)
assert 'const workingDrafts=new Map()' in script and 'rememberWorking()' in script
