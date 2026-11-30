'use strict';
const assert=require('node:assert/strict'),{prepare}=require('./prepare_rotation_batch.cjs');
const C=require('../atlas-conditions.js');
const now=Date.parse('2026-12-01T07:01:00Z'),old='2026-11-30T06:00:00.000Z',fresh='2026-12-01T06:00:00.000Z';
const row={id:'gun-van-test-site',activityId:'gun-van',name:'Synthetic test site',x:123,y:456,sourceUrl:'https://gtamap.io/gta-online/daily/gun-van/',comparisonSource:'https://www.gtaboss.gg/gta-5-online/dailies',confidence:'source-crosschecked'};
const rotation=(id,activeIds,checkedAtUtc)=>({activeIds,checkedAtUtc,validUntilUtc:new Date(C.nextReset(Date.parse(checkedAtUtc),C.BY_ID[id].reset)).toISOString(),source:'https://gtamap.io/gta-online/daily/',comparisonSource:'https://www.gtaboss.gg/gta-5-online/dailies',confidence:'calculated_unconfirmed_in_game'});
const base={schema:1,catalog:[row],rotations:{'gun-van':rotation('gun-van',[row.id],old),'cayo-chests':rotation('cayo-chests',['cayo-chest-7','cayo-chest-14'],old)},supportedGroups:['gun-van','cayo-chests']};
const proposal={rotations:{'gun-van':rotation('gun-van',[row.id],fresh)}};
const r=prepare(base,proposal,now);
assert.equal(r.changed,true);assert.equal(r.audit.currentGroups,1);assert.equal(r.audit.groups['cayo-chests'].state,'expired-retained');assert.deepEqual(r.candidate.rotations['cayo-chests'],base.rotations['cayo-chests']);assert.deepEqual(r.candidate.catalog,base.catalog);assert.equal(base.rotations['gun-van'].checkedAtUtc,old);
assert.equal(prepare(r.candidate,proposal,now).changed,false);
assert.throws(()=>prepare(base,{rotations:{'gun-van':base.rotations['gun-van']}},now),/not current/);
assert.throws(()=>prepare(r.candidate,{rotations:{'gun-van':base.rotations['gun-van']}},now),/Older observation/);
assert.throws(()=>prepare(base,{...proposal,catalog:[{...row,x:456}]},now),/separate review/);
assert.throws(()=>prepare(base,{...proposal,catalog:[row,row]},now),/Duplicate/);
assert.throws(()=>prepare(base,{...proposal,status:'all verified'},now),/Unexpected/);
assert.throws(()=>prepare(base,{rotations:{'gun-van':{...proposal.rotations['gun-van'],comparisonSource:'https://gtamap.io/other'}}},now),/distinct/);
assert.throws(()=>prepare(base,{rotations:{'gun-van':{...proposal.rotations['gun-van'],activeIds:['missing']}}},now),/Candidate audit failed/);
console.log('PASS scoped rotation batch: independent reset, immutable parent, current touched groups, evidence metadata, idempotence and no destructive catalog changes');

// The consumer can be the exact production module, rather than the development default.
// An injected consumer rejecting the candidate must fail preparation.
const rejectingEngine={...C,rotationFeed:()=>null};
assert.throws(()=>prepare(base,proposal,now,{engine:rejectingEngine}),/Parent audit failed/);
const officialDomain={rotations:{'gun-van':{...proposal.rotations['gun-van'],comparisonSource:'https://gtadb.net/gta-online-map/gun-van/'}}};
assert.equal(prepare(base,officialDomain,now).changed,true);

 // Catalog-only work is independent of the reset and must never renew a selection.
 const second={...row,id:'gun-van-test-site-two',name:'Synthetic reference two',x:345,y:678};
 const historical={...base,checkedAtUtc:old,status:'historical',notes:'Original daily receipt'};
 const only=prepare(historical,{rotations:{},catalog:[second]},now);
 assert.equal(only.changed,true);assert.deepEqual(only.touched,[]);
 assert.equal(only.audit.currentGroups,0);assert.equal(only.audit.selected,0);
 assert.deepEqual(only.candidate.rotations,historical.rotations);
 for(const key of ['checkedAtUtc','status','notes','supportedGroups'])assert.deepEqual(only.candidate[key],historical[key]);
 assert.deepEqual(only.candidate.catalog,[row,second]);assert.deepEqual(historical.catalog,[row]);
 assert.equal(prepare(only.candidate,{rotations:{},catalog:[second]},now).changed,false);
 assert.equal(prepare(r.candidate,{rotations:{},catalog:[second]},now).audit.currentGroups,1);
 assert.throws(()=>prepare(historical,{rotations:{}},now),/No proposed/);
 assert.throws(()=>prepare(historical,{rotations:{},catalog:[{...row,x:456}]},now),/separate review/);
 assert.throws(()=>prepare(historical,{rotations:{},catalog:[{...second,sourceUrl:'http://example.com'}]},now),/Candidate audit failed/);
 console.log('PASS catalog-only batch: all expired, no renewal, immutability, no-op and source rejection');
