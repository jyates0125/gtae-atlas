'use strict';
const history=require('../docs/rotation-research/classified-rotation-history.json').rows;
function eligible(row,mode='historical'){
 if(!row||!Array.isArray(row.ids)||!row.ids.length)return false;
 if(row.classification==='experimental'||/experimental|heuristic/i.test(row.observation||''))return false;
 return mode==='independent'?row.eligibleForIndependentCalibration===true&&row.classification==='confirmed':row.classification==='calculated'||row.classification==='confirmed';
}
function smokeRows(records=history){
 const crosswalk=require('../docs/rotation-research/smoke-coordinate-crosswalk.json').rows;
 const map=new Map(crosswalk.filter(r=>r.matches.length===1).map(r=>[r.matches[0].id,r.providerIndex]));
 const days=new Map();
 for(const r of records.filter(r=>r.activity==='smoke-products'&&eligible(r))){
  const indices=r.ids.map(id=>map.get(id)).sort((a,b)=>a-b);
  if(indices.length!==10||indices.some(i=>!Number.isInteger(i))||new Set(indices).size!==10)throw Error('Invalid smoke mapping '+r.day);
  const prior=days.get(r.day);
  if(prior&&JSON.stringify(prior.indices)!==JSON.stringify(indices))throw Error('Conflicting smoke records '+r.day);
  days.set(r.day,{day:r.day+'T06:00:00.000Z',indices});
 }
 return [...days.values()].sort((a,b)=>a.day.localeCompare(b.day));
}
module.exports={eligible,smokeRows};
if(require.main===module){
 const assert=require('node:assert/strict');
 assert.equal(eligible({ids:['x'],classification:'experimental'}),false);
 assert.equal(eligible({ids:['x'],classification:'calculated'},'independent'),false);
 assert.equal(eligible({ids:['x'],classification:'calculated',observation:'experimental estimate'}),false);
 assert.equal(eligible({ids:['x'],classification:'confirmed',eligibleForIndependentCalibration:true},'independent'),true);
 assert.equal(smokeRows().length,9);
 assert.ok(smokeRows().every(r=>r.day<'2026-12-08'));
 console.log('Calibration evidence checks passed');
}
