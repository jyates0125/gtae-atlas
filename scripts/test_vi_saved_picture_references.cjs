'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('atlas4714-vi-vehicle-visuals.js','utf8'),ctx);
const registry=ctx.window.JuraViVehicleVisuals,ids=new Set(JSON.parse(fs.readFileSync('atlas90-seed.json')).vi.map(x=>x.forgeId));
assert.equal(registry.entries().length,190);assert.equal(registry.get('__proto__'),null);
for(const [id,v] of registry.entries()){assert(ids.has(id));assert.match(v.url,/^https:\/\//);assert.match(v.source,/^https:\/\//);assert(v.label);}
assert.equal(registry.get('vi_vitello').source,'https://gtawiki.app/vehicles/pegassi-vitello');assert.equal(registry.get('vi_thrax').source,'https://gtawiki.app/vehicles/truffade-thrax');
const missing=JSON.parse(fs.readFileSync('docs/evidence/vi-missing-picture-ids-dec01.json')).missing;assert.equal(missing.length,88);for(const r of missing){assert(ids.has(r.id));assert.equal(registry.get(r.id),null);}
const gallery=fs.readFileSync('atlas90-gallery.js','utf8');assert(gallery.includes('img.src=r.viVisual.url'));assert(gallery.includes("Matching vehicle picture unavailable"));assert(!gallery.includes('View vehicle picture ↗'));console.log('190 card image references and 88 uncovered IDs: contracts pass');
assert.equal(registry.get('vi_animus').url,'https://gtarookie.com/images/gta-6/vehicles/sedans/obey-animus.jpg');
assert.equal(registry.get('vi_bison_3800').url,'https://gtarookie.com/images/gta-6/vehicles/pickups/bravado-bison-3800.jpg');
assert.equal(registry.get('vi_shifter').url,'https://gtarookie.com/images/gta-6/vehicles/vans/vapid-shifter.jpg');
assert.equal(registry.get('vi_crawler_82').url,'https://gtarookie.com/images/gta-6/vehicles/suvs/82-canis-crawler.jpg');
assert.equal(registry.get('vi_akane').url,'https://gtarookie.com/images/gta-6/vehicles/coupes/declasse-akane.jpg');
assert.equal(registry.get('vi_apoc').url,'https://gtarookie.com/images/gta-6/vehicles/coupes/ubermacht-apoc.jpg');
assert.equal(registry.get('vi_arcturus_93').url,'https://gtarookie.com/images/gta-6/vehicles/coupes/93-dundreary-arcturus.jpg');
assert.equal(registry.get('vi_allander').url,'https://gtarookie.com/images/gta-6/vehicles/suvs/karin-allander.jpg');
assert.equal(registry.get('vi_gresley_xt').url,'https://gtarookie.com/images/gta-6/vehicles/suvs/bravado-gresley-xt.jpg');
assert.equal(registry.get('vi_bogan').url,'https://gtarookie.com/images/gta-6/vehicles/sedans/bravado-bogan.jpg');
