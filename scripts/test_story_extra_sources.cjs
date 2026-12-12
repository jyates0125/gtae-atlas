'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=require('node:path').join(__dirname,'..'),read=p=>fs.readFileSync(require('node:path').join(root,p),'utf8');
const ctx={};vm.runInNewContext(read('atlas-sources.js'),ctx);
const pack=JSON.parse(read('data/story-extra-candidate.json')),rows=ctx.JuraSources.parse('story-extra',pack);
const raw=fs.readFileSync(require('node:path').join(root,'third-party/rootbrz-collectibles/upstream-coords.h'));
assert.equal(require('node:crypto').createHash('sha1').update('blob '+raw.length+'\0').update(raw).digest('hex'),pack.sourceBlob);
assert.equal(rows.length,118);assert.equal(new Set(rows.map(r=>r.id)).size,118);
for(const r of rows){assert.equal(r.game,'5');assert.equal(r.scope,'story');assert.equal(r.category,'collectible');assert.equal(r.sourceId,'story-extra');assert.equal(r.uncertain,true);assert(!Object.hasOwn(r,'collectionSlot'));assert(r.evidence.includes('not gameplay verified'));}
assert.deepEqual(Object.fromEntries(Object.entries(pack.counts)),{'submarine-pieces':30,'hidden-packages':11,'monkey-mosaics':50,'peyote':27});
const old=JSON.parse(read('data/atlas-story-source-snapshot.json'));assert.equal(ctx.JuraSources.parse('story',old.records).length,275);
const clone=()=>JSON.parse(JSON.stringify(pack));let bad=clone();bad.records[0].scope='online';assert.throws(()=>ctx.JuraSources.parse('story-extra',bad));bad=clone();bad.records[1]=bad.records[0];assert.throws(()=>ctx.JuraSources.parse('story-extra',bad));bad=clone();bad.records[0].x=Infinity;assert.throws(()=>ctx.JuraSources.parse('story-extra',bad));bad=clone();bad.sourceBlob='wrong';assert.throws(()=>ctx.JuraSources.parse('story-extra',bad));
const src=read('atlas.js'),a=src.indexOf('const GAMEPLAY_COLLECTIONS='),b=src.indexOf('const gameplayPathCache',a);
const legend=vm.runInNewContext(src.slice(a,b)+';({gameplayCollectionKey,collectionApplies})');
for(const r of rows){assert.equal(legend.gameplayCollectionKey(r),r.collectionType);assert(legend.collectionApplies(r.collectionType,'story'));assert(!legend.collectionApplies(r.collectionType,'online'));}
assert(legend.collectionApplies('movie-props','online'));assert(!legend.collectionApplies('movie-props','story'));assert(legend.collectionApplies('stunt-jumps','story'));assert(legend.collectionApplies('stunt-jumps','online'));
assert(src.includes("r.sourceId!=='story'||mode!=='story'"));assert(src.includes("combined.filter(r=>r.scope!=='story')"));console.log('PASS: 118 provisional Story-only coordinates, 275 legacy IDs retained, new collection scopes, rejection and no checklist number alias');
