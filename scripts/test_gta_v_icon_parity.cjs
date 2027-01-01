'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const src=fs.readFileSync(require('node:path').join(__dirname,'..','atlas.js'),'utf8');
const a=src.indexOf('const ELARIO_LEGEND_SHAPES='),b=src.indexOf('function elarioLegendGlyph');
const result=vm.runInNewContext(src.slice(a,b)+"\nlet game='5';const keys=Object.keys(ELARIO_LEGEND_SHAPES);const v=keys.map(key=>[key,filledGameplayIcon(key),originalVIcon(key)]);game='6';({keys,v,vi:keys.map(key=>[key,filledGameplayIcon(key)]),shapes:ELARIO_LEGEND_SHAPES,legacy:GAMEPLAY_FILLED_ICONS,original:ELARIO_V_FILLED_ICONS});",{});
const legacyKeys=result.keys.filter(key=>!key.startsWith('vi-'));const viKeys=result.keys.filter(key=>key.startsWith('vi-'));
assert.equal(legacyKeys.length,85);assert.equal(Object.keys(result.legacy).length,20);assert.equal(Object.keys(result.original).length,65);
const discovery=JSON.parse(fs.readFileSync(require('node:path').join(__dirname,'..','data','vi-discoveries-20270101-v2.json'),'utf8'));
assert.deepEqual([...viKeys].sort(),Object.keys(discovery.counts).sort());assert.equal(viKeys.length,37);assert.equal(new Set(viKeys.map(key=>result.shapes[key])).size,37,'distinct VI outline glyphs');
for(const key of viKeys){assert.match(result.shapes[key],/^M/);assert(!Object.hasOwn(result.legacy,key)&&!Object.hasOwn(result.original,key),key+' must not alias a GTA V icon');}
for(const [key,paths,isNew] of result.v){if(viKeys.includes(key)){assert.equal(paths,undefined,key);assert.equal(isNew,false,key);continue}assert(paths?.length,key);assert.equal(isNew,!(key in result.legacy),key);}
for(const [key,paths] of result.vi){assert.deepEqual(paths,result.legacy[key]||result.original[key],key);}
assert.equal(new Set(Object.values(result.original).map(p=>p.join(' '))).size,65,'distinct new silhouettes');
assert.equal(result.legacy['spaceship-parts'].join(' '),result.legacy.ufo.join(' '),'existing UFO/parts alias preserved');
assert(result.original['yeti-clues']?.length);assert(src.includes("gameplayPathCache.get(shape)"));assert(src.includes("ctx.fill(path,'evenodd')"));assert(src.includes("p.setAttribute('fill-rule','evenodd')"));assert(src.includes("'Not mapped'"));console.log('PASS: 85 GTA V icons (65 original, 20 preserved), shared VI filled parity, 37 separate VI discovery outlines');

require('./test_local_research_import.cjs');

