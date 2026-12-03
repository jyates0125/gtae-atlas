'use strict';
// Data-only publication transport. Source research and canonical ID reconciliation
// are upstream; this module never treats a URL or a forecast as evidence.
const {isDeepStrictEqual:equal}=require('node:util');
async function publish({io,prepare,audit,engine,proposal,expectedParent,now=Date.now(),dryRun=false}){
 const parent=await io.read();
 if(!/^[a-f0-9]{40}$/.test(parent.sha))throw Error('Invalid parent SHA');
 const result=proposal?prepare(parent.data,proposal,now,{engine}):{changed:false,candidate:parent.data,audit:audit(parent.data,now,{allowExpired:true,engine})};
 if(!result.audit.valid)throw Error('Preflight failed: '+result.audit.errors.join('; '));
 if(result.changed&&parent.sha!==expectedParent)throw Error('Stale proposal parent; reconcile against '+parent.sha);
 if(result.changed&&!expectedParent)throw Error('Expected parent required');
 const report={parent:parent.sha,changed:result.changed,currentGroups:result.audit.currentGroups,expectedGroups:result.audit.expectedGroups,selected:result.audit.selected,complete:result.audit.currentGroups===result.audit.expectedGroups,liveVerification:'pending'};
 if(dryRun)return {...report,dryRun:true,archiveVerified:false};
 let target=parent.sha;
 if(result.changed){
  // Stage an immutable direct child; a normal non-forced ref update is the only write.
  const staged=await io.stage(parent.sha,result.candidate);
  try{await io.advance(parent.sha,staged);}catch(err){
   // A timeout may occur after the remote write. Recover authoritative state.
   const observed=await io.read();
   if(observed.sha!==staged||!equal(observed.data,result.candidate))throw Error('Publication not confirmed; reconcile current head '+observed.sha,{cause:err});
  }
  target=staged;
 }
 const readback=await io.read();
 if(readback.sha!==target||!equal(readback.data,result.candidate))throw Error('Readback mismatch; do not archive unconfirmed payload');
 // Archive failures never roll back an already published feed. A subsequent
 // no-op invocation can archive the authoritative current head.
 const verified=await io.archive(target,readback.data);
 if(verified!==true)throw Error('Archive equality not established for '+target);
 return {...report,commit:target,archiveVerified:true};
}
module.exports={publish};
