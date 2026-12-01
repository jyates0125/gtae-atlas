#!/usr/bin/env python3
"""Atlas 19.2: world-isolated weapons, honest VI evidence, garage usability, film treatment."""
from pathlib import Path
import json
import re
r=Path(__file__).resolve().parents[1]
read=lambda p:(r/p).read_text(encoding='utf-8')
html=read('atlas90-weapons.html')
gallery=read('atlas90-gallery.js')
vihtml=read('atlas90-weapons6.html')
vijs=read('atlas192-weapons6.js')
vidata=json.loads(read('data/atlas192-vi-weapons.json'))
garagehtml=read('atlas93-garage.html')
garage=read('atlas93-garage.js')
film=read('one-last-ride.html')
story=read('film/atlas192-storyboard.js')
nav=read('atlas132-nav.js')
assert 'data-gallery="weapons"' in html
assert '<title>GTA VI Leonida Armory · GTAE — GTA Explorer | Elario Studios</title>' in vihtml
assert '>GTA VI · Leonida</a>' in vihtml and '>GTA VI Research</a>' not in vihtml
assert 'Weapon records are individually sourced' in vihtml
page_index=json.loads(read('atlas132-page-directory.json'))['pages']
assert next(p['title'] for p in page_index if p['path']=='atlas90-weapons6.html')=='GTA VI Leonida Armory · GTAE — GTA Explorer | Elario Studios'
for page in ('atlas-database.html','atlas-animals.html','atlas-characters.html'):
 assert '>Leonida vehicle catalog</a>' in read(page)
 assert 'href="./atlas-vi.html#j290-vi-ledger">Community research &amp; source evidence</a>' in read(page)
 assert 'Legacy game profiles' not in read(page)
assert next(p['title'] for p in page_index if p['path']=='atlas90-vehicles6.html')=='GTA VI Leonida Vehicle Catalog | GTAE — GTA Explorer'
assert 'GTA VI VEHICLE CATALOG' in gallery
for page in ('atlas90-weapons.html','atlas90-vehicles5.html','atlas90-vehicles6.html'):
 assert 'href="./atlas-forge-collections.html">▣ My Garage' in read(page)
 assert 'href="./atlas-online.html#j393-online-activity-slot">◷ Online activities' in read(page)
 assert 'href="./atlas-catalog.html">▣ Existing garage' not in read(page)
assert 'atlas192-armory-worlds.css?v=192' in html
gallery_versions=[re.search(r'atlas90-gallery\.js\?v=(\d+)',read(page)) for page in ('atlas90-weapons.html','atlas90-vehicles5.html','atlas90-vehicles6.html')]
assert all(gallery_versions) and len({m.group(1) for m in gallery_versions})==1 and int(gallery_versions[0].group(1))>=408, 'Shared gallery engine versions must match'
assert 'j90-image-warning' in gallery and 'Original Elario' in gallery
showroom=read('atlas100-showroom.css')
for world,asset in (('vehicles5','jura161-vehicles.webp'),('vehicles6','jura161-vehicles6.webp'),('weapons','jura161-weapons.webp')):
 assert f'body[data-gallery="{world}"] .j90-hero-art' in showroom
 assert f"url('./art/{asset}')" in showroom
 assert (r/'art'/asset).is_file()

assert 'not an exact game render' in gallery
assert 'atlas90-weapons.html?world=story' in html
assert 'atlas90-weapons.html?world=online' in html
assert 'atlas90-weapons6.html' in html
assert "const weaponWorld=game==='weapons'" in gallery
assert "'weapons-story':kind==='vehicles5'" in gallery
assert "const STORE='team-jura-atlas90-collection-v1'" in gallery
assert "weaponWorld==='story'?'GTA V Story Weapon References'" in gallery
assert "GTA V archive reference; availability in Story Mode needs per-item checking." in gallery
assert 'data/atlas192-vi-weapons.json' in vijs and 'teamjura-vi-weapon-notes-v1' in vijs
assert 'no GTA V equipment' not in vihtml.lower() or 'GTA V equipment' in vihtml
assert 'jura155-vi.webp' in read('atlas192-weapons6.css')
assert 'atlas90-weapons6.html' in nav
assert vidata['scope']=='vi' and vidata['kind']=='weapon' and vidata['schema']==1
assert len(vidata['records'])>=7
assert len({x['id'] for x in vidata['records']})==len(vidata['records'])
for x in vidata['records']:
 for key in ('id','name','group','grade','evidence','description','sourceName','sourceUrl'):
  assert x.get(key), (x.get('id'),key)
 assert x['sourceUrl'].startswith('https://'),x['id']
 assert not any(k in x for k in ('damage','spawn','price','rateOfFire','range','accuracy'))
assert 'art/jura161-vehicles.webp' in garage
assert 'j192-garage-empty' in garage
assert "team-jura-atlas93-garage-v1" in garage
assert 'atlas192-garage-empty.css?v=192' in garagehtml
garage_version=re.search(r'atlas93-garage\.js\?v=(\d+)',garagehtml)
assert garage_version and int(garage_version.group(1))>=192, 'Garage must load current cache-busted engine'
assert 'My vehicles' in garagehtml and 'Boats &amp;' not in garagehtml
assert 'olrSceneList' in film and 'one-last-ride-motion-preview.mp4' in film
assert 'film/atlas192-storyboard.js?v=192' in film
assert 'olrStoryboardPlay' in film and 'olrStoryboardRestart' in film
assert 'INTERVAL_MS=9000' in story
assert "const TOTAL=9" in story and "if(document.hidden)" in story
assert "NOT the full animated film" in story
print('PASS 19.2: isolated Story/Online/VI weapon routes, owned saves, VI sources, usable garage and film storyboard')
