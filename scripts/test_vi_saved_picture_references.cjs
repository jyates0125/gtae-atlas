'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const ctx={window:{}};vm.runInNewContext(fs.readFileSync('atlas4714-vi-vehicle-visuals.js','utf8'),ctx);
const registry=ctx.window.JuraViVehicleVisuals,ids=new Set(JSON.parse(fs.readFileSync('atlas90-seed.json')).vi.map(x=>x.forgeId));
assert.equal(registry.entries().length,15);assert.equal(registry.picturePages().length,163);assert.equal(registry.picturePage('__proto__'),null);
for(const [id,url] of registry.picturePages()){assert(ids.has(id));assert.match(url,/^https:\/\/vi\.gtax\.dev\/vehicles\/[a-z0-9-]+$/);assert.equal(registry.get(id),null);assert.equal(registry.picturePage(id),url);}
assert.equal(registry.picturePage('vi_ganado70'),'https://vi.gtax.dev/vehicles/ganado-70');
const gallery=fs.readFileSync('atlas90-gallery.js','utf8');assert(gallery.includes('picturePageLink(r)'));assert(gallery.includes('vehicle.viPicturePage=window.JuraViVehicleVisuals?.picturePage(x.forgeId)'));
console.log('163 outbound picture references, 15 preserved inline records; ID and URL contracts pass');
