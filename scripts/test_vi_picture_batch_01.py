import json,re,pathlib
root=pathlib.Path('.')
seed=json.loads((root/'atlas90-seed.json').read_text())
js=(root/'atlas4714-vi-vehicle-visuals.js').read_text()
records=json.loads(re.search(r'const records=Object\.freeze\((\{[\s\S]*?\})\);',js).group(1))
for id,slug,hash in [["vi_ganado70","ganado-70","51cda5aadee9ffdd"],["vi_elegy_90","elegy-90","859097083ac977dd"],["vi_buccaneer","buccaneer","b1258009c048d171"]]:
    assert id in {r['forgeId'] for r in seed['vi']}
    assert records[id]['url']=='https://vi.gtax.dev/images/vehicles/large/'+hash+'.webp'
    assert records[id]['source']=='https://vi.gtax.dev/vehicles/'+slug
    assert records[id]['kind']=='community'
for id,slug,hash in [["vi_coquette","coquette","34b1189106dd4a79"],["vi_coquette_d10","coquette-d10","7cde02d2c3d25d18"],["vi_emerus","emerus","dd2fd04febe387f1"],["vi_dominator_asp","dominator-asp","754ff2bf85bd7732"],["vi_buffalo_stx","buffalo-stx","7413ed2a9f58a14b"]]:
    assert id in {r['forgeId'] for r in seed['vi']}
    assert records[id]['url']=='https://vi.gtax.dev/images/vehicles/large/'+hash+'.webp'
    assert records[id]['source']=='https://vi.gtax.dev/vehicles/'+slug
assert len(records)==23
gallery=(root/'atlas90-gallery.js').read_text()
assert "if(r.kind==='vehicles6'){img.onload=null;img.onerror=null;img.remove()" in gallery
assert "if(root.dataset.imageState!=='unavailable')photo.append(img)" in gallery
print('PASS 8 exact VI vehicle references, no VI generic fallback')
