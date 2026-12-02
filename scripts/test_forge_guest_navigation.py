"""Check explicit guest entry/return and workshop progression without private asset routes."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,name):
        super().__init__();self.ids=set();self.links=[];self.navs={};self.nav=None
        self.feed((ROOT/name).read_text())
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        if tag=='nav':
            self.nav=a.get('aria-label')
            if self.nav:self.navs.setdefault(self.nav,[])
        if tag=='a' and 'href' in a:
            self.links.append(a['href'])
            if self.nav:self.navs[self.nav].append(a['href'])
    def handle_endtag(self,tag):
        if tag=='nav':self.nav=None
welcome=Page('index.html');garage=Page('atlas-forge-collections.html');workshop=Page('atlas-vehicle-configurator.html')
assert './atlas-forge-collections.html' in welcome.links
assert './atlas-dashboard.html' in welcome.links
for page,labels in [(garage,['Continue or leave FORGE','Garage next and return']),(workshop,['Continue or leave workshop','Workshop next and return'])]:
    for label in labels:
        links=page.navs[label]
        assert './atlas-dashboard.html' in links and './index.html' in links
        for href in links:
            u=urlsplit(href)
            assert not u.scheme and not u.netloc
            if u.path:assert (ROOT/u.path).is_file(),href
            if u.fragment:
                target=Page(u.path) if u.path else page
                assert u.fragment in target.ids,href
assert './atlas-forge-collections.html' in workshop.navs['Workshop next and return']
assert '#vehicle-picker' in workshop.navs['Workshop next and return']
assert '#build-controls' in workshop.navs['Workshop next and return']
assert '#forge-featured-banshee' in garage.navs['Continue or leave FORGE']
# Legacy model links may intentionally open the workshop at its default position.
# Every explicit model fragment must exist; the featured links must target the showroom.
featured={}
for href in garage.links:
    u=urlsplit(href);q=parse_qs(u.query)
    if u.path.endswith('atlas-vehicle-configurator.html') and 'model' in q:
        assert (ROOT/u.path).is_file(),href
        if u.fragment:
            assert u.fragment in workshop.ids,href
        if u.fragment=='vehicle-showroom':
            featured[q['model'][0]]=q.get('world',['online'])[0]
assert featured=={'vi_banshee':'vi','banshee':'online','banshee2':'online','banshee3':'online'},featured
print('PASS guest entry, featured variants, world routes, workspace return and exit anchors')

credits=Page('atlas-credits.html')
assert 'forge-banshee-source-notes' in credits.ids
assert './atlas-credits.html#forge-banshee-source-notes' in workshop.links
for name in ['atlas-forge-collections.html','atlas-vehicle-configurator.html']:
    raw=(ROOT/name).read_text()
    assert 'https://leonidex.com/guides/gta-6-mod-shops-guide' not in raw
    assert 'https://github.com/DurtyFree/gta-v-data-dumps/tree/b65684e00f689fdec405c5f1055322c802d3c895' not in raw
print('PASS Banshee attribution centralized on Credits; workshop status retained')

# Catalog and map attribution are centralized; keep the navigation link and full notices.
for name in ['atlas90-vehicles5.html','atlas90-vehicles6.html','atlas90-weapons.html','atlas93-garage.html','atlas-database.html','atlas-collectibles.html','atlas-vehicle-configurator.html']:
    page=Page(name)
    assert './atlas-credits.html#catalog-image-sources' in page.links,name
    assert not any(link in page.links for link in ['https://github.com/Stuyk/gtav-image-archive','https://gtadb.net/vehicles/','https://gtadb.net/weapons/','https://gtadb.net/gta-6/vehicles/','https://www.gtabase.com/gta-6/vehicles/']),name
assert 'catalog-image-sources' in credits.ids
for link in ['https://github.com/Stuyk/gtav-image-archive','https://gtadb.net/weapons/','https://gtadb.net/vehicles/','https://gtadb.net/gta-6/vehicles/','https://www.gtabase.com/gta-6/vehicles/','https://www.rockstargames.com/VI/media/screenshots']:
    assert link in credits.links,link
stats=Page('atlas-stats.html')
for anchor in ['sales-2026-11-09','sales-2025-08-07']:
    assert './atlas-credits.html#'+anchor in stats.links and anchor in credits.ids
for name in ['atlas.html','atlas-online.html','atlas-vi.html']:
    assert 'aria-label="Map source attribution"' not in (ROOT/name).read_text(),name
    assert './atlas-credits.html#licensed' in Page(name).links,name
assert 'modern-map-views' in credits.ids
print('PASS central catalog, sales and map attribution; navigation retained')
