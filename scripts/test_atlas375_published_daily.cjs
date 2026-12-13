const assert=require('node:assert/strict'),fs=require('node:fs'),C=require('../atlas-conditions.js');
const now=Date.parse('2026-11-23T10:00:00Z');
const pack=(id,ids,checked=now-1000,end=C.nextReset(now,C.BY_ID[id].reset))=>({schema:1,rotations:{[id]:{activeIds:ids,checkedAtUtc:new Date(checked).toISOString(),validUntilUtc:new Date(end).toISOString(),source:'test fixture'}}});
const empty={schema:1,rotations:{}},local=pack('gun-van',['old'],now-2000),remote=pack('gun-van',['new']),dealer=pack('street-dealers',['a','b','c']);
const fetcher=(a,b)=>async(url,options)=>{assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');const x=url===C.PUBLISHED_ROTATIONS_URL?b:a;if(x===null)throw Error('offline');return{ok:true,text:async()=>JSON.stringify(x)}};
(async()=>{
 assert.deepEqual((await C.loadPublishedRotations(fetcher(local,remote),'./local',empty,now)).rotations['gun-van'].activeIds,['new']);
 assert.deepEqual(Object.keys((await C.loadPublishedRotations(fetcher(local,dealer),'./local',empty,now)).rotations).sort(),['gun-van','street-dealers']);
 assert.deepEqual((await C.loadPublishedRotations(fetcher(local,null),'./local',empty,now)).rotations['gun-van'].activeIds,['old']);
 assert.deepEqual((await C.loadPublishedRotations(fetcher(empty,null),'./local',remote,now)).rotations['gun-van'].activeIds,['new']);
 assert.deepEqual(C.mergePublishedRotations([remote],C.nextReset(now,6)),empty);
 assert.deepEqual(C.mergePublishedRotations([pack('street-dealers',['a','b'])],now),empty);
 assert.deepEqual(C.mergePublishedRotations([pack('street-dealers',['a','a','b'])],now),empty);
 // Bad category isolation: keep valid Cayo and independently recover dealer data.
 const cayo=pack('cayo-chests',['cayo-chest-3','cayo-chest-14']);
 const corrupt={schema:1,rotations:{...cayo.rotations,'street-dealers':{activeIds:null}}};
 assert.throws(()=>C.safeSnapshot(corrupt)); // strict personal import unchanged
 assert.deepEqual(Object.keys((await C.loadPublishedRotations(fetcher(dealer,corrupt),'./local',empty,now)).rotations).sort(),['cayo-chests','street-dealers']);
 // Same-reset remote corrections take precedence; cached corrections survive outages.
 const sameOld=pack('gun-van',['old']),sameNew=pack('gun-van',['new']);
 assert.deepEqual((await C.loadPublishedRotations(fetcher(sameOld,sameNew),'./local',empty,now)).rotations['gun-van'].activeIds,['new']);
 assert.deepEqual((await C.loadPublishedRotations(fetcher(sameOld,null),'./local',sameNew,now)).rotations['gun-van'].activeIds,['new']);
 assert.deepEqual((await C.loadPublishedRotations(fetcher(remote,sameOld),'./local',empty,now)).rotations['gun-van'].activeIds,['old']);
 // A published selection for the next reset must never appear early.
 const beforeReset=Date.parse('2026-11-24T05:58:00Z'),reset=Date.parse('2026-11-24T06:00:00Z');
 const tomorrow=pack('gun-van',['next'],reset,C.nextReset(reset,6));
 assert.deepEqual(C.mergePublishedRotations([tomorrow],beforeReset),empty);
 assert.deepEqual(C.mergePublishedRotations([tomorrow],reset).rotations['gun-van'].activeIds,['next']);
 const refs=C.mainlandRotationReferences('online');
 assert.equal(refs.length,5);
 assert.equal(new Set(refs.map(r=>r.rotationMarkerId)).size,5);
 assert.ok(refs.every(r=>r.game==='5'&&r.scope==='online'&&Number.isFinite(r.x)&&Number.isFinite(r.y)));
 for(const mode of ['story','vi'])assert.deepEqual(C.mainlandRotationReferences(mode),[]);
 const van=refs.find(r=>r.activityId==='gun-van');
 assert.equal(van.x,1465.6);assert.equal(van.y,6553.7);
 assert.equal(C.markerAvailability('gun-van',{now,mode:'online',markerId:van.rotationMarkerId}).hide,true);
 assert.equal(C.markerAvailability('gun-van',{now,mode:'online',markerId:van.rotationMarkerId,snapshot:pack('gun-van',[van.rotationMarkerId])}).hide,false);
 assert.ok(refs.filter(r=>r.activityId==='street-dealers').every(r=>!r.uncertain));
 const dealerReset=Date.parse('2026-11-26T07:00:00Z'),dealerEnd=C.nextReset(dealerReset,7),dealerIds=refs.filter(r=>r.activityId==='street-dealers').map(r=>r.rotationMarkerId);
 const datedDealers=pack('street-dealers',dealerIds,dealerReset,dealerEnd);
 assert.equal(C.rotationFeed(datedDealers,'street-dealers',dealerReset-1),null);
 assert.equal(C.rotationFeed(datedDealers,'street-dealers',dealerReset).active.size,3);
 assert.equal(C.rotationFeed(datedDealers,'street-dealers',dealerEnd),null);
 const nextRow={id:'gun-van-fixture-north',activityId:'gun-van',name:'QA reference',x:50,y:100,sourceUrl:'https://gtamap.io/gta-online/daily/gun-van/',comparisonSource:'https://www.gtaboss.gg/gta-5-online/dailies',confidence:'source-crosschecked'};
 const nextPack={...pack('gun-van',[nextRow.id]),catalog:[nextRow]};
 const loaded=await C.loadPublishedRotations(fetcher(null,nextPack),'./local',empty,now);
 assert.ok(C.mainlandRotationReferences('online',loaded).some(r=>r.rotationMarkerId===nextRow.id));
 assert.equal(C.mainlandRotationReferences('story',loaded).length,0);
 const expired=C.mergePublishedRotations([loaded],C.nextReset(now,6));
 assert.deepEqual(expired.rotations,{});assert.equal(expired.catalog.length,1);
 assert.deepEqual(C.safeMainlandCatalog([{...nextRow,x:99999}]),[]);
 const approx={...nextRow,confidence:'approximate',comparisonSource:undefined};
 assert.equal(C.safeMainlandCatalog([approx]).length,1);
 assert.equal(C.safeMainlandCatalog([{...approx,x:99999}]).length,0);
 assert.equal(C.safeMainlandCatalog([{...approx,sourceUrl:'https://example.com/fake'}]).length,0);
 assert.ok(C.mainlandRotationReferences('online',{catalog:[approx]}).some(r=>r.uncertain&&r.name.includes('Approximate location')));
 assert.deepEqual(C.safeMainlandCatalog([{...nextRow,comparisonSource:nextRow.sourceUrl}]),[]);
 assert.deepEqual(C.safeMainlandCatalog([{...nextRow,id:'cayo-stashes-forged',activityId:'cayo-stashes'}]),[]);
 assert.deepEqual(C.safeMainlandCatalog([{...nextRow,sourceUrl:'https://example.com/fake'}]),[]);
 assert.match(fs.readFileSync('atlas.js','utf8'),/mainlandRotationReferences/);
 const partial=pack('street-dealers',['a','b']);
 assert.equal(C.rotationFeed(partial,'street-dealers',now),null);
 assert.deepEqual(C.selectRotationSnapshot(partial,dealer,now).rotations['street-dealers'].activeIds,['a','b','c']);
 assert.equal(C.evaluate('street-dealers',{now,snapshot:partial,markerId:'a'}).status,'unknown');
 assert.equal(C.rotationFeed(tomorrow,'gun-van',beforeReset),null);
 assert.equal(C.rotationFeed(pack('cayo-chests',['cayo-chest-1','cayo-chest-2']),'cayo-chests',now),null);
 await assert.rejects(C.loadPublishedRotations(fetcher(null,null),'./local',empty,now));
 for(const file of ['atlas.js','atlas87-daily.js','atlas-activities.js'])assert.match(fs.readFileSync(file,'utf8'),/refreshPublishedRotations/);
 const art=fs.readFileSync('atlas155-art-review.html','utf8');assert.match(art,/GTAE <em>GTA EXPLORER<\/em>/);assert.equal((art.match(/<article class="r155-card">/g)||[]).length,32); // 4 flagship + 4 section + 9 classic + 15 heists
 console.log('Independent daily channel, expiry, fallback and artwork masthead checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});

;(()=>{
// Exercise asynchronous feed arrival and both reset windows against the real panel.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const C=require('../atlas-conditions.js')
let now=Date.parse('2026-12-13T14:00:00Z'), tick
const data={schema:1,rotations:{}}
for(const [id,ids] of [['gun-van',['a']],['street-dealers',['b','c','d']]]){
 data.rotations[id]={activeIds:ids,checkedAtUtc:new Date(now).toISOString(),validUntilUtc:new Date(C.nextReset(now,C.BY_ID[id].reset)).toISOString(),source:'test fixture'}
}
const nodes=new Map()
function element(){
 return {set id(value){nodes.set(value,this)},append(){},prepend(){nodes.set('j87-daily-panel-grid',element())}}
}
nodes.set('sidebar',element())
const document={readyState:'complete',getElementById:id=>nodes.get(id),createElement:element,createTextNode:String,addEventListener(){}}
const window={addEventListener(){},JuraConditions:{...C,refreshPublishedRotations:async()=>data}}
class Clock extends Date {static now(){return now}}
vm.runInNewContext(fs.readFileSync('atlas87-daily.js','utf8'),{window,document,location:{pathname:'/atlas-online'},fetch(){},Date:Clock,setInterval(fn){tick=fn}})
const badge=id=>nodes.get('j87-status-'+id)
const first=badge('gun-van')
assert.equal(first.textContent,'Checking…')
setImmediate(()=>{
 const rules=C.rulesForMode('online').filter(r=>r.kind==='rotation')
 assert.equal(rules.length,9)
 for(const rule of rules){
  const expected=data.rotations[rule.id]?'Today · '+rule.today:'Awaiting update'
  assert.equal(badge(rule.id).textContent,expected,rule.id)
 }
 now=Date.parse(data.rotations['gun-van'].validUntilUtc)
 tick()
 assert.equal(badge('gun-van'),first)
 assert.equal(first.textContent,'Awaiting update')
 assert.equal(badge('street-dealers').textContent,'Today · 3')
 now=Date.parse(data.rotations['street-dealers'].validUntilUtc)
 tick()
 for(const rule of rules)assert.equal(badge(rule.id).textContent,'Awaiting update')
 console.log('PASS: 9 groups, partial data, in-place refresh and independent reset expiry')
})
})();
