'use strict';
const assert=require('node:assert/strict'),{evaluate}=require('./evaluate_rotation_holdout.cjs');
const now=Date.parse('2026-12-01T12:00:00Z');
const g={kind:'dated-source-observation',namespace:'gtamap.net',observedAtUtc:'2026-12-01T07:01:00Z',indices:[13],sources:['https://gtamap.net/synthetic','https://gtamap.io/synthetic'],identityEvidence:'Synthetic test only; no real observation'};
const base={date:'2026-12-01',groups:{'gun-van':g,'street-dealers':{...g,indices:[23,21,36]}}};
const r=evaluate(base,now);
assert.equal(r.comparable,2);assert.equal(r.matched,2);assert.equal(r.slotsMatched,4);assert.equal(r.publishable,false);
const mismatch=evaluate({...base,groups:{...base.groups,'street-dealers':{...g,indices:[21,23,25]}}},now);
assert.equal(mismatch.matched,1);assert.equal(mismatch.slotsMatched,3);assert.equal(mismatch.groups['street-dealers'].status,'index-set-mismatch');
const early=evaluate({...base,groups:{...base.groups,'street-dealers':{...g,indices:[21,23,36],observedAtUtc:'2026-12-01T06:59:59Z'}}},now);
assert.equal(early.groups['street-dealers'].status,'outside-observation-window');
assert.equal(evaluate(base,Date.parse('2026-11-30T15:00:00Z')).comparable,0);
for(const [change,status] of [[{namespace:'gtamap.io'},'unresolved-provider-namespace'],[{kind:'forecast'},'not-dated-observation'],[{sources:['https://gtamap.net/x','https://www.gtamap.net/y']},'incomplete-identity-evidence'],[{indices:[99]},'incomplete-identity-evidence'],[{observedAtUtc:'2026-12-02T06:00:00Z'},'outside-observation-window']]){
 const x=evaluate({date:base.date,groups:{'gun-van':{...g,...change}}},now);
 assert.equal(x.groups['gun-van'].status,status);assert.equal(x.comparable,0);
}
assert.throws(()=>evaluate({...base,date:'2026-11-30'},now),/dated holdout/);
assert.equal(evaluate({date:base.date,groups:{}},now).unresolved,2);
console.log('PASS frozen holdout scoring: exact/partial, namespace, dates, separate dealer reset, missing evidence and pre-reset rejection; synthetic fixtures only');
