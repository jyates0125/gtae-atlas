'use strict';
const table=require('../docs/rotation-research/objective-cycle-84.json');
const maps={...require('../docs/rotation-research/archive-index-crosswalk-candidates.json').maps,...require('../docs/rotation-research/cayo-index-candidates.json').maps};
const sky=require('../docs/rotation-research/skydive-resolved-crosswalk.json').rows;
if(sky.length!==25||new Set(sky.map(r=>r.index)).size!==25||new Set(sky.map(r=>r.id)).size!==25||sky.some(r=>!maps['junk-skydives'].candidates[r.id]?.includes(r.index)))throw Error('invalid skydive crosswalk');
maps['junk-skydives']={candidates:Object.fromEntries(sky.map(r=>[r.id,[r.index]]))};
function forecast(table,maps,index){return Object.fromEntries(Object.entries(table.rows[index].groups).map(([g,indices])=>{const entries=Object.entries(maps[g].candidates);const activeIds=[],unresolvedIndices=[];for(const i of indices){const matches=entries.filter(([id,ns])=>ns.includes(i));if(matches.length===1&&matches[0][1].length===1)activeIds.push(matches[0][0]);else unresolvedIndices.push(i);}return [g,{activeIds,unresolvedIndices,complete:!unresolvedIndices.length,publishable:false}]}))}
module.exports={forecast:index=>forecast(table,maps,index)};
if(require.main===module){const assert=require('node:assert/strict');for(const row of table.rows){for(const [g,v] of Object.entries(forecast(table,maps,row.index))){assert.equal(v.activeIds.length+v.unresolvedIndices.length,row.groups[g].length);assert.equal(new Set(v.activeIds).size,v.activeIds.length);assert.equal(v.publishable,false);}}for(const row of table.rows)assert.equal(forecast(table,maps,row.index)['junk-skydives'].activeIds.length,10);console.log('504 group-day checks passed; 84 complete skydive forecasts');}
