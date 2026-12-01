'use strict';
const assert=require('node:assert/strict'),{publish}=require('./rotation_publish_core.cjs');
const A='a'.repeat(40),B='b'.repeat(40),C='c'.repeat(40);
const original={schema:1,rotations:{old:1}},candidate={schema:1,rotations:{old:1,new:2}};
const result={valid:true,currentGroups:1,expectedGroups:9,selected:2,errors:[]};
function fixture({timeout=false,conflict=false,archiveOk=true,changed=true,badRead=false}={}){
 let state={sha:A,data:original},writes=0,archives=0;
 const io={async read(){return state;},async stage(parent,data){assert.equal(parent,A);assert.deepEqual(data,candidate);return B;},async advance(){writes++;if(conflict){state={sha:C,data:original};throw Error('conflict');}state={sha:B,data:badRead?original:candidate};if(timeout)throw Error('timeout after write');},async archive(sha,data){archives++;assert.equal(sha,state.sha);assert.deepEqual(data,state.data);return archiveOk;}};
 return {io,prepare:()=>({changed,candidate:changed?candidate:original,audit:result}),audit:()=>result,engine:{},proposal:{},expectedParent:A,counts:()=>[writes,archives]};
}
async function run(){
 let f=fixture();let r=await publish(f);assert.equal(r.commit,B);assert.equal(r.archiveVerified,true);assert.equal(r.complete,false);assert.deepEqual(f.counts(),[1,1]);
 f=fixture({timeout:true});r=await publish(f);assert.equal(r.commit,B);assert.deepEqual(f.counts(),[1,1]);
 f=fixture({conflict:true});await assert.rejects(publish(f),/not confirmed/);assert.deepEqual(f.counts(),[1,0]);
 f=fixture({badRead:true});await assert.rejects(publish(f),/Readback mismatch/);assert.deepEqual(f.counts(),[1,0]);
 f=fixture({archiveOk:false});await assert.rejects(publish(f),/Archive equality/);assert.deepEqual(f.counts(),[1,1]);
 f=fixture({changed:false});r=await publish(f);assert.equal(r.commit,A);assert.deepEqual(f.counts(),[0,1]);
 f=fixture();await assert.rejects(publish({...f,expectedParent:C}),/Stale proposal/);assert.deepEqual(f.counts(),[0,0]);
 f=fixture();r=await publish({...f,dryRun:true});assert.equal(r.dryRun,true);assert.deepEqual(f.counts(),[0,0]);
 f=fixture();await assert.rejects(publish({...f,prepare:()=>({changed:true,candidate,audit:{valid:false,errors:['bad']}})}),/Preflight failed/);assert.deepEqual(f.counts(),[0,0]);
 console.log('PASS rotation publisher: nine transport, conflict, recovery, validation and archive cases');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
