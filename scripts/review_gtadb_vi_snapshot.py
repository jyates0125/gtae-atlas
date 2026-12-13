#!/usr/bin/env python3
"""Prepare a pinned GTADB VI review candidate from exact upstream and prior bytes.
Never publishes, never drops prior IDs, and never promotes positions to gameplay verified.
"""
import argparse, hashlib, json, math, re
from pathlib import Path

def compact(obj):
    return json.dumps(obj, ensure_ascii=False, separators=(',', ':'), allow_nan=False)

def valid_point(p):
    return isinstance(p, list) and len(p)==2 and all(type(n) in (int,float) and math.isfinite(n) and abs(n)<=16384 for n in p)

def review(raw, prior):
    old=prior['records']; rows={}; rejected=[]; held=set(prior.get('heldForReviewIds', []))
    for key, value in raw.items():
        if not re.fullmatch(r'L[1-9][0-9]*',key) or not isinstance(value,list) or len(value)<7 or not isinstance(value[0],str) or not value[0].strip() or len(value[0])>220:
            rejected.append(key); continue
        row=list(value)
        xy=row[1]
        if not valid_point(xy):
            if xy not in ([],None): held.add(key)
            row[1]=[]
        elif key in old and valid_point(old[key][1]) and math.dist(xy,old[key][1])>=500:
            held.add(key)
        if key in held: row[1]=[]
        rows[key]=row
    missing=set(old)-set(rows)
    if missing:
        raise ValueError(f'Existing IDs missing; review upstream before any replacement: {sorted(missing)[:20]}')
    held=sorted(held)
    assert all(k in rows and rows[k][1]==[] for k in held)
    assert all(valid_point(r[1]) or r[1]==[] for r in rows.values())
    mapped=sum(valid_point(r[1]) for r in rows.values())
    added=sorted(set(rows)-set(old)); changed=sorted(k for k in old if rows[k]!=old[k])
    return rows,held,mapped,added,changed,rejected

def main():
    p=argparse.ArgumentParser()
    p.add_argument('--upstream',type=Path,required=True);p.add_argument('--prior',type=Path,required=True)
    p.add_argument('--revision',required=True);p.add_argument('--blob',required=True)
    p.add_argument('--source-updated',required=True);p.add_argument('--checked',required=True)
    p.add_argument('--out',type=Path,required=True); args=p.parse_args()
    content=args.upstream.read_bytes()
    if len(content)>8_000_000 or hashlib.sha1(f'blob {len(content)}\0'.encode()+content).hexdigest()!=args.blob:
        raise ValueError('Upstream byte identity not verified')
    raw=json.loads(content); prior=json.loads(args.prior.read_text())
    if not isinstance(raw,dict) or not 500<=len(raw)<=25000: raise ValueError('Unexpected input shape')
    rows,held,mapped,added,changed,rejected=review(raw,prior)
    if mapped<500: raise ValueError('Unexpectedly few mapped records')
    digest=hashlib.sha256(compact(rows).encode()).hexdigest()
    snap=dict(schema=2,game='6',status='community-provisional',source='GTADB.ORG and contributors',sourceUrl='https://github.com/rolux/gtadb.org/tree/main/map/data/6',license='CC BY 4.0',licenseUrl='https://creativecommons.org/licenses/by/4.0/',changes='Attributed GTADB snapshot. Existing held IDs and shifts of 500 source units or more remain search-only. Coordinates not gameplay verified.',sourceUpdated=args.source_updated,sourceHash=digest,count=len(rows),mappedCount=mapped,searchOnlyCount=len(rows)-mapped,records=rows,upstreamRevision=args.revision,upstreamBlob=args.blob,sourceHashAlgorithm='SHA-256 of exact compact records JSON as stored',heldForReviewIds=held)
    manifest={k:snap[k] for k in ('schema','game','sourceUrl','license','sourceUpdated','sourceHash','count','mappedCount','searchOnlyCount','upstreamRevision','upstreamBlob','sourceHashAlgorithm','heldForReviewIds')}
    manifest.update(status='provisional / unverified GTA VI coordinates',lastChecked=args.checked,added=len(added),changed=len(changed),removed=0,rejected=len(rejected),rawCount=len(raw),sampleAddedIds=added[:20],sampleChangedIds=changed[:20],note='All prior IDs retained. Original coordinate holds preserved; shifts >=500 source units held search-only. No map alignment or gameplay verification implied.')
    args.out.mkdir(parents=True,exist_ok=True)
    (args.out/'gtadb-6.json').write_text(compact(snap)+'\n',encoding='utf-8')
    (args.out/'gtadb-6-manifest.json').write_text(json.dumps(manifest,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
    print(compact({k:manifest[k] for k in ('count','mappedCount','searchOnlyCount','added','changed','removed','rejected','heldForReviewIds','sourceHash','rawCount')}))
if __name__=='__main__': main()
