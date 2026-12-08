'use strict';
const table=require('../docs/rotation-research/objective-cycle-84.json');
const maps={...require('../docs/rotation-research/archive-index-crosswalk-candidates.json').maps,...require('../docs/rotation-research/cayo-index-candidates.json').maps};
const sky=require('../docs/rotation-research/skydive-resolved-crosswalk.json').rows;
if(sky.length!==25||new Set(sky.map(r=>r.index)).size!==25||new Set(sky.map(r=>r.id)).size!==25||sky.some(r=>!maps['junk-skydives'].candidates[r.id]?.includes(r.index)))throw Error('invalid skydive crosswalk');
maps['junk-skydives']={candidates:Object.fromEntries(sky.map(r=>[r.id,[r.index]]))};
const cache=require('../docs/rotation-research/hidden-cache-dec8-coordinate-evidence.json').rows;
const stash=require('../docs/rotation-research/stash-coordinate-evidence-dec8.json');
function constrain(group,rows){const c=maps[group].candidates;for(const {id,index} of rows){if(!c[id]?.includes(index))throw Error('crosswalk conflict '+id);c[id]=[index];for(const other of Object.keys(c))if(other!==id)c[other]=c[other].filter(n=>n!==index);}if(Object.values(c).some(ns=>!ns.length))throw Error('empty candidate');}
constrain('hidden-caches',cache);
const evidence=require('../docs/rotation-research/dec9-forecast-crosswalk-evidence.json').report;
for(const [group,data] of Object.entries(evidence)){
 const c=maps[group].candidates;
 for(const row of data.rows.filter(r=>r.candidates.length===1&&c[r.id]))constrain(group,[{id:row.id,index:row.candidates[0]}]);
}

if(stash.rows.length!==20||stash.candidateConflicts.length)throw Error('invalid stash evidence');
for(const [id,ns] of Object.entries(maps['cayo-stashes'].candidates))if(!ns.includes(Number(id.split('-').pop())-1))throw Error('stash conflict');
maps['cayo-stashes']={candidates:Object.fromEntries(stash.rows.map(r=>['cayo-stash-'+r.providerId,[r.providerId-1]]))};
const day12=require('../docs/rotation-research/net-day12-coordinate-audit.json');
if(day12.dayMatches.length!==1||day12.dayMatches[0]!==12||day12.rows.length!==10||day12.rows.some(r=>r.matches.length!==1||!r.matches[0].consistent))throw Error('invalid day12 evidence');
constrain('hidden-caches',day12.rows.map(r=>({id:r.matches[0].id,index:r.index})));
function forecast(table,maps,index){return Object.fromEntries(Object.entries(table.rows[index].groups).map(([g,indices])=>{const entries=Object.entries(maps[g].candidates);const activeIds=[],unresolvedIndices=[];for(const i of indices){const matches=entries.filter(([id,ns])=>ns.includes(i));if(matches.length===1&&matches[0][1].length===1)activeIds.push(matches[0][0]);else unresolvedIndices.push(i);}return [g,{activeIds,unresolvedIndices,complete:!unresolvedIndices.length,publishable:false}]}))}
module.exports={forecast:index=>forecast(table,maps,index)};
if(require.main===module){const assert=require('node:assert/strict');for(const row of table.rows){for(const [g,v] of Object.entries(forecast(table,maps,row.index))){assert.equal(v.activeIds.length+v.unresolvedIndices.length,row.groups[g].length);assert.equal(new Set(v.activeIds).size,v.activeIds.length);assert.equal(v.publishable,false);}}for(const row of table.rows)assert.equal(forecast(table,maps,row.index)['junk-skydives'].activeIds.length,10);for(const row of table.rows)assert.equal(forecast(table,maps,row.index)['cayo-stashes'].activeIds.length,2);assert.equal(forecast(table,maps,14)['hidden-caches'].activeIds.length,10);assert.equal(forecast(table,maps,15)['hidden-caches'].activeIds.length,7);assert.equal(forecast(table,maps,15)['ls-tags'].activeIds.length,3);assert.equal(forecast(table,maps,12)['hidden-caches'].activeIds.length,10);console.log('504 group-day checks passed; 84 complete skydive forecasts');}
