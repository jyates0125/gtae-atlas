'use strict';
// Scores a frozen model against explicitly scoped observed aliases. Research only.
const fs=require('node:fs');
const {windowStart}=require('./rotation_shadow_nov30.cjs');
const frozen=require('../docs/rotation-research/vendor-calibration.json').prospective;
const DAY=86400000, GROUPS={'gun-van':{count:1,reset:6,pool:30},'street-dealers':{count:3,reset:7,pool:50}};
function indices(values,rule){return Array.isArray(values)&&values.length===rule.count&&new Set(values).size===values.length&&values.every(x=>Number.isInteger(x)&&x>=1&&x<=rule.pool);}
function sources(rows){if(!Array.isArray(rows)||rows.length<2)return false;try{const hosts=rows.map(s=>{const u=new URL(s);if(u.protocol!=='https:'||u.username||u.password)throw Error('URL');return u.hostname.replace(/^www\./,'');});return new Set(hosts).size>=2;}catch{return false;}}
function evaluate(observation,now=Date.now()){
 if(!Number.isFinite(now)||!observation||observation.date!==frozen.date||!observation.groups||typeof observation.groups!=='object'||Array.isArray(observation.groups))throw Error('Expected dated holdout observations');
 const groups={};let comparable=0,matched=0,unresolved=0,slotsMatched=0,slotsCompared=0;
 for(const [id,rule] of Object.entries(GROUPS)){
  const predicted=frozen.modelOutput[id],g=observation.groups[id],start=Date.parse(frozen.date+'T'+String(rule.reset).padStart(2,'0')+':00:00Z');
  if(!indices(predicted,rule))throw Error('Frozen model invalid');
  const at=Date.parse(g?.observedAtUtc);
  let reason=null;
  if(!g)reason='missing-observation';
  else if(now<start||!Number.isFinite(at)||at<start||at>=start+DAY||at>now||windowStart(at,rule.reset)!==start)reason='outside-observation-window';
  else if(g.kind!=='dated-source-observation')reason='not-dated-observation';
  else if(g.namespace!=='gtamap.net')reason='unresolved-provider-namespace';
  else if(!indices(g.indices,rule)||!sources(g.sources)||typeof g.identityEvidence!=='string'||!g.identityEvidence.trim())reason='incomplete-identity-evidence';
  if(reason){groups[id]={status:reason,predicted,physicalLocationScore:'not-evaluated'};unresolved++;continue;}
  const overlap=predicted.filter(x=>g.indices.includes(x)).length;
  const exact=overlap===rule.count;
  comparable++;matched+=Number(exact);slotsMatched+=overlap;slotsCompared+=rule.count;
  groups[id]={status:exact?'index-set-match':'index-set-mismatch',predicted,observed:g.indices,overlap,expected:rule.count,physicalLocationScore:'not-evaluated',observedAtUtc:g.observedAtUtc,sources:g.sources,identityEvidence:g.identityEvidence};
 }
 return {schema:1,date:frozen.date,mode:'shadow-only',comparable,matched,unresolved,slotsMatched,slotsCompared,groups,publishable:false,limitation:'Source-based alias comparison only; not gameplay validation, physical coordinate accuracy, or independent proof of namespace equivalence. Evidence metadata requires review. Frozen model indices unchanged.'};
}
module.exports={evaluate};
if(require.main===module){try{const [file,at]=process.argv.slice(2);if(!file)throw Error('Usage: node scripts/evaluate_rotation_holdout.cjs OBSERVATIONS.json [ISO_TIME]');console.log(JSON.stringify(evaluate(JSON.parse(fs.readFileSync(file,'utf8')),at?Date.parse(at):Date.now()),null,2));}catch(e){console.error(e.message);process.exitCode=1;}}
