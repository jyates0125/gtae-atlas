"""Static regression for player-first character and wildlife journeys."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
class Page(HTMLParser):
    def __init__(self,path):
        super().__init__(); self.ids=set(); self.links=[]; self.primary=[]; self.hero=[]; self.in_primary=False; self.in_hero=False
        self.feed((ROOT/path).read_text())
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.add(a['id'])
        if tag=='nav' and a.get('aria-label')=='Primary navigation':self.in_primary=True
        if tag=='a' and 'href' in a:
            self.links.append(a['href'])
            if self.in_primary:self.primary.append(a['href'])
    def handle_endtag(self,tag):
        if tag=='nav':self.in_primary=False
credits=Page('atlas-credits.html')
assert 'universe-visuals' in credits.ids
for name in ('atlas-characters.html','atlas-animals.html'):
    page=Page(name); raw=(ROOT/name).read_text()
    assert './atlas-dashboard.html' in page.primary
    assert './index.html' not in page.primary
    assert len(page.primary)==len(set(page.primary)),name
    assert './atlas-database.html?kind=all&game=all' in page.primary
    assert './atlas-credits.html#universe-visuals' in page.links
    assert 'https://github.com/Stuyk/gtav-image-archive' not in page.links
    assert 'href="./maps.html">Choose a game map</a>' in raw
    assert 'href="./atlas-forge-collections.html">▣ Open My Garage</a>' not in raw
    assert './atlas-forge-collections.html' in page.links
    assert {'recordGrid','filterGame','universeSearch'}<=page.ids
    for world in ('story','online','vi','classic','all'):assert f'data-world="{world}"' in raw
    for link in page.primary:
        assert (ROOT/urlsplit(link).path).is_file(),link
    assert '© Rockstar Games / Take-Two Interactive' in raw
    print('PASS',name,'home, unique navigation, game selection, database, credits and filters')
assert 'j222-character-grid' in Page('atlas-characters.html').ids
assert 'https://www.rockstargames.com/VI/only-in-leonida' in Page('atlas-characters.html').links
assert 'https://www.rockstargames.com/VI/media/screenshots' in Page('atlas-animals.html').links
print('PASS existing official media destinations retained')
