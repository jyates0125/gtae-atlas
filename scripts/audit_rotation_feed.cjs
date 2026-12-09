'use strict';
// Read-only publisher preflight. Uses the actual checked-out consumer rules.
const fs=require('node:fs');
const path=require('node:path');
const C=require('../atlas-conditions.js');
const ISLAND=new Set(['cayo-chests','cayo-stashes']);
function audit(data,now=Date.now(),{requireAll=false,allowExpired=false,engine=C}={}){
 const errors=[],warnings=[],groups={},coverage={};
 if(requireAll&&allowExpired)throw Error('Strict coverage and partial publication are mutually exclusive');
 if(!Number.isFinite(now))throw Error('Invalid observation time');
 if(!data||data.schema!==1||!data.rotations||Array.isArray(data.rotations)||typeof data.rotations!=='object')
  throw Error('Expected schema 1 with rotations object');
 const rules=engine.RULES.filter(r=>r.kind==='rotation'),byId=new Map(rules.map(r=>[r.id,r]));
 const catalog=engine.safeMainlandCatalog(data.catalog);
 const mixedSupported=typeof engine.safeCayoIslandCatalog==='function';
 const island=mixedSupported?engine.safeCayoIslandCatalog(data.islandCatalog):engine.safeCayoStashCatalog(data.islandCatalog);
 if(!mixedSupported&&Array.isArray(data.islandCatalog)&&data.islandCatalog.some(r=>r?.activityId==='cayo-chests'))errors.push('Unsupported consumer capability: mixed Cayo catalog requires engine upgrade');
 if(data.catalog!=null&&(!Array.isArray(data.catalog)||catalog.length!==data.catalog.length))errors.push('Mainland catalog contains rejected records');
 if(data.islandCatalog!=null&&(!Array.isArray(data.islandCatalog)||island.length!==data.islandCatalog.length))errors.push('Island catalog contains rejected records');
 const refs=engine.mainlandRotationReferences('online',{catalog});
 if(engine.mainlandRotationReferences('story',{catalog}).length||engine.mainlandRotationReferences('vi',{catalog}).length)
  errors.push('Rotation catalog leaked to another game/mode');
 const acceptedIds=new Map(refs.map(r=>[r.rotationMarkerId,r]));
 const supported=new Set(Array.isArray(data.supportedGroups)?data.supportedGroups:[]);
 for(const id of supported)if(!byId.has(id))errors.push('Unknown supported group '+id);
 for(const [id] of Object.entries(data.rotations))if(!byId.has(id))errors.push('Unknown rotation group '+id);
 let selected=0,current=0;
 for(const rule of rules){
  const id=rule.id,v=data.rotations[id];
  const rows=ISLAND.has(id)?island.filter(r=>r.activityId===id):refs.filter(r=>r.activityId===id);
  coverage[id]={known:rows.length,pool:id==='cayo-chests'?19:rule.pool??null};
  if(!ISLAND.has(id)){
   // Flag near aliases for manual review; nearby distinct game locations are valid.
   for(let i=0;i<rows.length;i++)for(let j=i+1;j<rows.length;j++){
    const a=rows[i],b=rows[j],distance=Math.hypot(a.x-b.x,a.y-b.y);
    if(distance<3)warnings.push({group:id,kind:'possible-alias',ids:[a.rotationMarkerId,b.rotationMarkerId],distanceMeters:Math.round(distance*100)/100});
   }
  }
  if(!v){groups[id]={state:'missing',active:0,mapped:0};if(requireAll)errors.push('Missing group '+id);continue;}
  const checked=Date.parse(v.checkedAtUtc),expiry=Date.parse(v.validUntilUtc);
  const expired=allowExpired&&Number.isFinite(checked)&&Number.isFinite(expiry)&&checked<expiry&&expiry<=now&&expiry===engine.nextReset(checked,rule.reset??6);
  // Historical groups are never treated as active; validate their original contract before retaining them.
  const at=expired?checked:now;
  const feed=engine.rotationFeed(data,id,at);
  if(!feed||checked>now){
   groups[id]={state:'not-current-or-invalid',active:0,mapped:0};
   errors.push('Invalid, expired or future selection '+id);continue;
  }
  const end=engine.nextReset(Date.parse(v.checkedAtUtc),rule.reset??6);
  if(Date.parse(v.validUntilUtc)!==end)errors.push('Incorrect exact reset expiry '+id);
  const ids=[...feed.active];let mapped=0,visible=null,approximateReferences=null,nonApproximateReferences=null;
  if(ISLAND.has(id)){
   mapped=ids.filter(x=>rows.some(r=>r.id===x)).length;
   if(id==='cayo-chests'){
    const selection=engine.cayoChestSelection(data,at);
    // Legacy feeds have built-in chest coordinates and no explicit chest pool.
    if(!selection)mapped=0;
    else if(rows.length===0)mapped=ids.length;
   }
   approximateReferences=ids.filter(x=>rows.some(r=>r.id===x&&r.confidence==='approximate')).length;
   nonApproximateReferences=mapped-approximateReferences;
   if(id==='cayo-chests'&&rows.length===0){approximateReferences=mapped;nonApproximateReferences=0;}
  }
  else {
   mapped=ids.filter(x=>acceptedIds.get(x)?.activityId===id).length;
   approximateReferences=ids.filter(x=>acceptedIds.get(x)?.activityId===id&&acceptedIds.get(x)?.uncertain===true).length;
   nonApproximateReferences=mapped-approximateReferences;
   visible=ids.filter(x=>!engine.markerAvailability(id,{mode:'online',markerId:x,snapshot:data,now:at}).hide).length;
   if(visible!==ids.length)warnings.push({group:id,kind:'consumer-visibility-mismatch',expected:ids.length,visible});
  }
  if(mapped!==ids.length)errors.push('Unmapped or cross-group active ID '+id);
  if(expired){
   groups[id]={state:'expired-retained',active:0,mapped:0,historicalMapped:mapped,guestVisible:0,engineEligible:0,approximateReferences:ISLAND.has(id)?null:0,nonApproximateReferences:ISLAND.has(id)?null:0,validUntilUtc:v.validUntilUtc};
   warnings.push({group:id,kind:'awaiting-current-evidence'});continue;
  }
  groups[id]={state:'current',active:ids.length,mapped,guestVisible:visible,engineEligible:visible,approximateReferences,nonApproximateReferences,validUntilUtc:v.validUntilUtc};
  selected+=ids.length;current++;
 }
 return {schema:1,visibilityEvidence:'conditions-engine-only; independent browser receipt required',atUtc:new Date(now).toISOString(),currentGroups:current,expectedGroups:rules.length,selected,groups,coverage,warnings,errors,valid:errors.length===0};
}
module.exports={audit};
if(require.main===module){
 try{
  const args=process.argv.slice(2),file=args.shift();
  if(!file)throw Error('Usage: node scripts/audit_rotation_feed.cjs FEED.json [--at ISO] [--require-all | --allow-expired] [--consumer PATH]');
  let now=Date.now(),requireAll=false,allowExpired=false,engine=C;
  while(args.length){const a=args.shift();if(a==='--at'&&args.length)now=Date.parse(args.shift());else if(a==='--consumer'&&args.length)engine=require(path.resolve(args.shift()));else if(a==='--require-all')requireAll=true;else if(a==='--allow-expired')allowExpired=true;else throw Error('Unknown argument '+a);}
  const raw=fs.readFileSync(path.resolve(file),'utf8');if(raw.length>100000)throw Error('Feed exceeds deployed size cap');
  const report=audit(JSON.parse(raw),now,{requireAll,allowExpired,engine});console.log(JSON.stringify(report,null,2));if(!report.valid)process.exitCode=1;
 }catch(e){console.error(e.message);process.exitCode=1;}
}
