'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const s=fs.readFileSync('atlas-research.js','utf8'),data=JSON.parse(fs.readFileSync('data/gtadb-6.json','utf8'));
function section(a,b){const x=s.indexOf(a),y=s.indexOf(b,x+1);assert(x>=0&&y>x);return s.slice(x,y)}
const guard=vm.runInNewContext(section('function reviewedResearchSnapshot','async function load')+';reviewedResearchSnapshot');assert(guard(data));assert(!guard(data.records));assert(!guard({...data,upstreamRevision:'old'}));const held=data.heldForReviewIds[0];assert(!guard({...data,records:{...data.records,[held]:[data.records[held][0],[1,2]]}}));
const marks=vm.runInNewContext(section('function stateId','function textMatch')+';({stateId,migrateResearchMarks})');const p={'L1|old name':true,'L2|old name':true,L2:false};marks.migrateResearchMarks(p,[{id:'L1',name:'new name'},{id:'L2',name:'new name'}]);assert.equal(p[marks.stateId({id:'L1',name:'new name'})],true);assert.equal(p.L2,false);assert.equal(Object.keys(p).length,4);
assert(s.includes("ctx.fill(p,'evenodd')"));assert(s.includes('s.append(researchGlyph(id)'));assert(s.includes('name.append(researchGlyph(r.group)'));assert(!s.includes("'./gtadb-v6.json'"));console.log('PASS research snapshot, held positions, stable guest marks and original glyph parity');
