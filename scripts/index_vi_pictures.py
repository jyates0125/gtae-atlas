"""Index existing GTA VI public picture references in two catalog requests.
No asset downloads, no fuzzy matching, no game ID or FORGE changes.
"""
import json,re,pathlib,unicodedata,urllib.request
from urllib.parse import urljoin,urlsplit
from bs4 import BeautifulSoup
ROOT='https://vi.gtax.dev'
OUT=pathlib.Path('vi-picture-batch')
OUT.mkdir(exist_ok=True)
def norm(s):
    return ''.join(c for c in unicodedata.normalize('NFKD',s.lower()) if c.isascii() and c.isalnum())
def valid_image(url,kind):
    u=urlsplit(urljoin(ROOT,url))
    p=r'/images/vehicles/(?:large/)?[a-z0-9-]+\.webp' if kind=='vehicles' else r'/images/weapons/[a-z0-9-]+\.webp'
    return u.scheme=='https' and u.netloc=='vi.gtax.dev' and not u.query and not u.fragment and re.fullmatch(p,u.path)
def catalog(kind):
    page=ROOT+'/'+kind
    with urllib.request.urlopen(urllib.request.Request(page,headers={'User-Agent':'Elario-Atlas public reference index/1.0'}),timeout=30) as resp:
        assert resp.status==200 and urlsplit(resp.geturl()).netloc=='vi.gtax.dev'
        soup=BeautifulSoup(resp.read(12_000_000),'html.parser')
    links={}
    for a in soup.find_all('a',href=True):
        u=urljoin(page,a['href'])
        if re.fullmatch(ROOT+'/'+kind+r'/[a-z0-9-]+',u):
            links.setdefault(norm(a.get_text(' ',strip=True)),set()).add(u)
    rows=[]
    for h in soup.find_all(['h2','h3']):
        name=h.get_text(' ',strip=True)
        if not name: continue
        for parent in h.parents:
            if parent.name in ('body','html','main') or len(parent.find_all(['h2','h3']))>1:break
            urls=set()
            for img in parent.find_all('img'):
                vals=[img.get('src',''),img.get('data-src','')]
                vals += [v.strip().split(' ')[0] for v in img.get('srcset','').split(',') if v.strip()]
                urls.update(urljoin(page,v) for v in vals if v and valid_image(v,kind))
            for a in parent.find_all('a',href=True):
                if valid_image(a['href'],kind):urls.add(urljoin(page,a['href']))
            if not urls:continue
            large={u for u in urls if '/large/' in u}
            urls=large or urls
            if len(urls)!=1:break
            source=links.get(norm(name),set())
            if len(source)!=1:break
            text=parent.get_text(' ',strip=True)
            rows.append({'name':name,'source':next(iter(source)),'image':next(iter(urls)),'cardText':text[:250]})
            break
    print('SOURCE',kind,len(rows),'picture-card pairs',flush=True)
    assert len(rows)>0, 'No usable public picture-card pairs'
    return rows
def match(rows,names):
    keys={norm(n) for n in names if n}
    matches={(r['source'],r['image']):r for r in rows if norm(r['name']) in keys}
    return next(iter(matches.values())) if len(matches)==1 else None
vehicles=catalog('vehicles')
weapons=catalog('weapons')
seed=json.loads(pathlib.Path('atlas90-seed.json').read_text())
file=pathlib.Path('atlas4714-vi-vehicle-visuals.js')
source=file.read_text()
m=re.search(r'const records=Object\.freeze\((\{[\s\S]*?\})\);',source)
existing=json.loads(m.group(1))
added={}
unmatched=[]
for r in seed['vi']:
    ident=r['forgeId']
    if ident in existing:continue
    display=r.get('displayName','')
    brand=r.get('brand','')
    names=[r['name'],display]
    if brand and display.lower().startswith(brand.lower()+' '):names.append(display[len(brand)+1:])
    found=match(vehicles,names)
    if not found:
        unmatched.append(ident)
        continue
    added[ident]={'url':found['image'],'source':found['source'],'label':'GTA VI community visual reference','kind':'community'}
    print('VEHICLE_MATCH',ident,found['image'],found['source'],flush=True)
# Existing base-family references remain unchanged; exact base-name matches only.
wp=pathlib.Path('data/atlas192-vi-weapons.json')
data=json.loads(wp.read_text())
wadded={}
wmissing=[]
for r in data['records']:
    if r.get('variantOf') or r.get('visualReference') or r.get('officialMedia'):continue
    found=match(weapons,[r['name']])
    if not found:
        wmissing.append(r['id'])
        continue
    r['visualReference']={'provider':'gtax','source':ROOT+'/weapons','image':found['image'],'relation':'model'}
    wadded[r['id']]=r['visualReference']
    print('WEAPON_MATCH',r['id'],found['image'],flush=True)
report={'vehiclesSourceCards':len(vehicles),'weaponsSourceCards':len(weapons),'vehicleAdded':added,'weaponAdded':wadded,'unmatchedVehicles':unmatched,'unmatchedBaseWeapons':wmissing}
(OUT/'receipt.json').write_text(json.dumps(report,indent=2)+'\n')
(OUT/'atlas4714-vi-vehicle-visuals.js').write_text(source[:m.start(1)]+json.dumps({**existing,**added},indent=2,ensure_ascii=False)+source[m.end(1):])
(OUT/'atlas192-vi-weapons.json').write_text(json.dumps(data,indent=2,ensure_ascii=False)+'\n')
print('BATCH_RESULT',len(added),'vehicles',len(wadded),'base weapons',len(unmatched),'unmatched vehicles',len(wmissing),'unmatched weapons',flush=True)
