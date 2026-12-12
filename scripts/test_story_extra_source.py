#!/usr/bin/env python3
"""Extract static coordinates only; never compile or execute the mod."""
import hashlib,json,math,re,sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
source=(root/'third-party/rootbrz-collectibles/upstream-coords.h').read_bytes()
assert hashlib.sha1(f'blob {len(source)}\0'.encode()+source).hexdigest()=='2e5e35db512ad098a29224f449e0b73f8de50b43'
text=re.sub(r'/\*.*?\*/|//[^\n]*','',source.decode(),flags=re.S)
arrays={k:body for k,body in re.findall(r'inline constexpr float (\w+)\[\w+\]\[3\]\s*=\s*\{(.*?)\};',text,re.S)}
cfg=[('submarine','submarine-pieces','Submarine piece',30),('oceanPackage','hidden-packages','Hidden underwater package',11),('mosaic','monkey-mosaics','Monkey mosaic',50),('peyote','peyote','Story peyote plant',27)]
rows=[]
for key,kind,label,count in cfg:
 pts=[tuple(float(v) for v in pair) for pair in re.findall(r'\{\s*([-+\d.eE]+)f?\s*,\s*([-+\d.eE]+)f?\s*,\s*([-+\d.eE]+)f?\s*\}',arrays[key])]
 assert len(pts)==len(set(pts))==count and all(math.isfinite(n) and abs(n)<=16384 for p in pts for n in p),key
 for i,(x,y,z) in enumerate(pts,1):
  rows.append(dict(id=f'rootbrz-story-{kind}-{i}',game='5',scope='story',collectionType=kind,name=f'{label} · source {i}',sourceOrder=i,x=x,y=y,z=z,status='community-reported'))
pack=json.loads((root/'data/story-extra-candidate.json').read_text())
assert pack['sourceBlob']=='2e5e35db512ad098a29224f449e0b73f8de50b43' and pack['count']==len(rows)==118
assert pack['records']==rows and pack['counts']=={k:n for _,k,_,n in cfg}
print('PASS: exact source blob and 118 unique, finite, mode-scoped source positions; no canonical numbering claim')
