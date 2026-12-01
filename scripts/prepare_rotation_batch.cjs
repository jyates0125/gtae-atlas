'use strict';
// Offline, non-writing candidate builder. Source evidence and CAS are separate gates.
const fs=require('node:fs');
const {isDeepStrictEqual:equal}=require('node:util');
const {audit}=require('./audit_rotation_feed.cjs');
const C=require('../atlas-conditions.js');
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
function requireThat(ok,msg){if(!ok)throw Error(msg);}
function source(s){try{const u=new URL(s);return u.protocol==='https:'&&!u.username&&!u.password&&['gtamap.io','gtamap.net','gtaboss.gg','gtaweb.eu','gtadb.org','gtadb.net','gtalens.com'].some(h=>u.hostname===h||u.hostname==='www.'+h);}catch{return false;}}
function addRows(old=[],added=[]){
 requireThat(Array.isArray(old)&&Array.isArray(added),'Invalid catalog array');
 const map=new Map(old.map(r=>[r.id,r])),seen=new Set();
 for(const r of added){
  requireThat(object(r)&&typeof r.id==='string'&&!seen.has(r.id),'Duplicate or invalid proposed catalog ID');seen.add(r.id);
  if(map.has(r.id)){requireThat(equal(map.get(r.id),r),'Existing catalog change requires separate review: '+r.id);}
  else map.set(r.id,r);
 }
 return [...map.values()];
}
function prepare(base,proposal,now=Date.now(),{engine=C}={}){
 requireThat(object(base)&&object(proposal)&&object(proposal.rotations),'Invalid proposal');
 requireThat(Object.keys(proposal).every(k=>['rotations','catalog','islandCatalog'].includes(k)),'Unexpected proposal field');
 const previous=audit(base,now,{allowExpired:true,engine});
 requireThat(previous.valid,'Parent audit failed: '+previous.errors.join('; '));
 const candidate=structuredClone(base);
 const touched=Object.keys(proposal.rotations);
 const catalogOnly=touched.length===0;
 // Permanent reference expansion does not renew daily selections or fabricate
 // an observation. A catalog-only batch must explicitly supply reference rows.
 requireThat(!catalogOnly||['catalog','islandCatalog'].some(k=>Array.isArray(proposal[k])&&proposal[k].length>0),'No proposed rotation groups or catalog rows');
 for(const id of touched){
  const r=proposal.rotations[id],old=base.rotations[id];
  requireThat(engine.BY_ID[id]?.kind==='rotation'&&object(r),'Unknown or invalid group: '+id);
  requireThat(source(r.source)&&source(r.comparisonSource)&&new URL(r.source).hostname.replace(/^www\./,'')!==new URL(r.comparisonSource).hostname.replace(/^www\./,''),'Two distinct permitted evidence hosts required: '+id);
  requireThat(r.confidence==='calculated_unconfirmed_in_game','Unsupported confidence: '+id);
  requireThat(!old||Date.parse(r.checkedAtUtc)>=Date.parse(old.checkedAtUtc),'Older observation: '+id);
  candidate.rotations[id]=structuredClone(r);
 }
 for(const k of ['catalog','islandCatalog'])if(proposal[k]!==undefined)candidate[k]=addRows(base[k],proposal[k]);
 const result=audit(candidate,now,{allowExpired:true,engine});
 requireThat(result.valid,'Candidate audit failed: '+result.errors.join('; '));
 for(const id of touched)requireThat(result.groups[id]?.state==='current','Proposed group is not current: '+id);
 for(const id of Object.keys(base.rotations))if(!touched.includes(id))requireThat(equal(base.rotations[id],candidate.rotations[id]),'Unrelated group changed: '+id);
 if(equal(base,candidate))return {changed:false,candidate:base,audit:result,touched};
 // A catalog-only batch must preserve all daily metadata byte-for-byte,
 // including when every rotation is expired. Never compute max([]).
 if(catalogOnly){
  requireThat(equal(base.rotations,candidate.rotations),'Catalog-only batch changed rotations');
  requireThat(Buffer.byteLength(JSON.stringify(candidate,null,2)+'\n','utf8')<=100000,'Candidate exceeds size cap');
  return {changed:true,candidate,audit:result,touched};
 }
 candidate.checkedAtUtc=new Date(Math.max(...Object.entries(candidate.rotations).filter(([id])=>result.groups[id]?.state==='current').map(([,r])=>Date.parse(r.checkedAtUtc)))).toISOString();
 candidate.status=result.currentGroups===result.expectedGroups?'all-nine-groups-calculated-not-gameplay-verified':'partial-calculated-not-gameplay-verified';
 candidate.notes=result.currentGroups+'/'+result.expectedGroups+' current groups, '+result.selected+' selected locations; calculated, not gameplay verified. Expired groups retained as history. Existing catalog coverage may be partial.';
 requireThat(Buffer.byteLength(JSON.stringify(candidate,null,2)+'\n','utf8')<=100000,'Candidate exceeds size cap');
 return {changed:true,candidate,audit:result,touched};
}
module.exports={prepare};
if(require.main===module){
 try{
  const [parent,proposal,at,consumer]=process.argv.slice(2);
  requireThat(parent&&proposal,'Usage: node scripts/prepare_rotation_batch.cjs PARENT.json PROPOSAL.json [ISO_TIME] [CONSUMER_PATH]');
  const result=prepare(JSON.parse(fs.readFileSync(parent,'utf8')),JSON.parse(fs.readFileSync(proposal,'utf8')),at?Date.parse(at):Date.now(),{engine:consumer?require(require('node:path').resolve(consumer)):C});
  process.stdout.write(JSON.stringify(result,null,2)+'\n');
 }catch(e){console.error(e.message);process.exitCode=1;}
}
