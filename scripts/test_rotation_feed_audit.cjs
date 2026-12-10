'use strict';
const assert=require('node:assert/strict'),{audit}=require('./audit_rotation_feed.cjs');
const C=require('../atlas-conditions.js');
const now=Date.parse('2026-11-30T12:00:00Z'),start='2026-11-30T06:00:00.000Z';
const row={id:'gun-van-test-site',activityId:'gun-van',name:'Synthetic test site',x:123,y:456,sourceUrl:'https://gtamap.io/gta-online/daily/gun-van/',comparisonSource:'https://www.gtaboss.gg/gta-5-online/dailies',confidence:'source-crosschecked'};
const rotation=(id,activeIds,checked=start)=>({activeIds,checkedAtUtc:checked,validUntilUtc:new Date(C.nextReset(Date.parse(checked),C.BY_ID[id].reset)).toISOString(),source:'Synthetic fixture only'});
const base={schema:1,catalog:[row],rotations:{'gun-van':rotation('gun-van',[row.id])},supportedGroups:['gun-van']};
const good=audit(base,now);assert.equal(good.valid,true);assert.equal(good.currentGroups,1);assert.equal(good.groups['gun-van'].mapped,1);assert.equal(good.selected,1);
assert.equal(audit(base,now,{requireAll:true}).valid,false);
assert.equal(audit({...base,rotations:{'gun-van':rotation('gun-van',['missing-id'])}},now).valid,false);
assert.equal(audit({...base,catalog:[{...row,x:Infinity}]},now).valid,false);
assert.equal(audit({...base,catalog:[row,row]},now).valid,false);
assert.equal(audit({...base,rotations:{...base.rotations,unknown:base.rotations['gun-van']}},now).valid,false);
assert.equal(audit({...base,supportedGroups:['unknown']},now).valid,false);
assert.equal(audit(base,Date.parse('2026-12-01T06:00:00Z')).valid,false);
assert.equal(audit({...base,rotations:{'gun-van':rotation('gun-van',[row.id],'2026-12-01T06:00:00.000Z')}},now).valid,false);
assert.equal(audit({...base,rotations:{'gun-van':{...base.rotations['gun-van'],validUntilUtc:'2026-11-30T23:00:00.000Z'}}},now).valid,false);
const near={...row,id:'gun-van-test-near',x:124};
const warn=audit({...base,catalog:[row,near]},now);assert.equal(warn.valid,true);assert.ok(warn.warnings.some(x=>x.kind==='possible-alias'));
const chest={schema:1,rotations:{'cayo-chests':rotation('cayo-chests',['cayo-chest-7','cayo-chest-14'])}};
assert.equal(audit(chest,now).groups['cayo-chests'].mapped,2);
assert.equal(audit({...chest,rotations:{'cayo-chests':rotation('cayo-chests',['cayo-chest-7','cayo-chest-8'])}},now).valid,false);
const stash={id:'cayo-stash-1',activityId:'cayo-stashes',name:'Synthetic island search area',x:5500,y:-5200,sourceUrl:'https://gtamap.io/gta-online/daily/buried-stashes/',comparisonSource:'https://www.gtaboss.gg/gta-5-online/dailies',confidence:'source-crosschecked'};
const stash2={...stash,id:'cayo-stash-14',x:4900,y:-4630};
const islands={...chest,islandCatalog:[stash,stash2],rotations:{...chest.rotations,'cayo-stashes':rotation('cayo-stashes',[stash.id,stash2.id])}};
assert.equal(audit(islands,now).valid,true);assert.equal(audit({...islands,islandCatalog:[stash]},now).valid,false);
console.log('PASS actual consumer feed preflight: mapping, expiry, group count, source rejection, scope, aliases, island isolation');

// After reset, one eligible updated group must not be blocked by unrelated valid historical records.
const next=Date.parse('2026-12-01T07:01:00Z');
const partial={...islands,catalog:[row],rotations:{...islands.rotations,'gun-van':rotation('gun-van',[row.id],'2026-12-01T06:00:00.000Z')}};
assert.equal(audit(partial,next).valid,false);
const partialResult=audit(partial,next,{allowExpired:true});
assert.equal(partialResult.valid,true);assert.equal(partialResult.currentGroups,1);assert.equal(partialResult.selected,1);assert.equal(partialResult.groups['cayo-chests'].state,'expired-retained');assert.equal(partialResult.groups['cayo-stashes'].active,0);
assert.equal(audit({...partial,islandCatalog:[stash]},next,{allowExpired:true}).valid,false);
assert.equal(audit({...partial,rotations:{...partial.rotations,'cayo-chests':{...partial.rotations['cayo-chests'],validUntilUtc:'2026-11-30T23:00:00Z'}}},next,{allowExpired:true}).valid,false);
assert.throws(()=>audit(partial,next,{allowExpired:true,requireAll:true}));
assert.equal(audit({...base,rotations:{'gun-van':rotation('gun-van',[row.id],'2026-12-02T06:00:00.000Z')}},next,{allowExpired:true}).valid,false);
console.log('PASS partial publication: retain only contract-valid expired history, no active count or expiry extension');

// The engine eligibility count is not a browser result; approximate coordinates remain distinct.
assert.equal(good.visibilityEvidence,'conditions-engine-only; independent browser receipt required');
assert.equal(good.groups['gun-van'].engineEligible,1);
assert.equal(good.groups['gun-van'].approximateReferences,0);
assert.equal(good.groups['gun-van'].nonApproximateReferences,1);
const approx=audit({...base,catalog:[{...row,confidence:'approximate'}]},now);
assert.equal(approx.valid,true);assert.equal(approx.groups['gun-van'].engineEligible,1);
assert.equal(approx.groups['gun-van'].approximateReferences,1);assert.equal(approx.groups['gun-van'].nonApproximateReferences,0);
assert.equal(partialResult.groups['cayo-chests'].engineEligible,0);
assert.equal(partialResult.groups['cayo-stashes'].approximateReferences,null);
const expiredApprox=audit({...base,catalog:[{...row,confidence:'approximate'}]},next,{allowExpired:true});
assert.equal(expiredApprox.groups['gun-van'].approximateReferences,0);
assert.equal(expiredApprox.groups['gun-van'].historicalMapped,1);
console.log('PASS confidence-aware engine eligibility, distinct from browser evidence');


 // Mixed catalog regression: capability mismatch must be a structured rejection, not a crash.
const land={...stash,id:'cayo-chest-7',activityId:'cayo-chests',x:5590.9,y:-5216.9,z:13.3,confidence:'approximate'};
const water={...land,id:'cayo-chest-14',x:4560.8,y:-4356.8,z:-7.9};
const mixed={...islands,islandCatalog:[stash,stash2,land,water]};
const mixedResult=audit(mixed,now);
assert.equal(mixedResult.valid,true);
assert.equal(mixedResult.groups['cayo-chests'].mapped,2);
assert.equal(mixedResult.groups['cayo-chests'].approximateReferences,2);
assert.equal(mixedResult.coverage['cayo-chests'].known,2);
const legacy={...C,safeCayoIslandCatalog:undefined,safeCayoStashCatalog:rows=>Array.isArray(rows)?rows.filter(r=>r.activityId==='cayo-stashes'):[]};
assert.equal(audit(islands,now,{engine:legacy}).valid,true);
const rejected=audit(mixed,now,{engine:legacy});
assert.equal(rejected.valid,false);
assert.ok(rejected.errors.some(e=>e.includes('Unsupported consumer capability')));
assert.equal(audit({...mixed,islandCatalog:[stash,stash2,land]},now).valid,false);
assert.equal(audit({...mixed,islandCatalog:[stash,stash2,land,water,water]},now).valid,false);
console.log('PASS mixed island catalog and legacy capability rejection');
