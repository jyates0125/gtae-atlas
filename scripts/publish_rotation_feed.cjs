'use strict';
const fs=require('node:fs'),os=require('node:os'),path=require('node:path');
const {execFileSync}=require('node:child_process');
const {publish}=require('./rotation_publish_core.cjs');
const {prepare}=require('./prepare_rotation_batch.cjs'),{audit}=require('./audit_rotation_feed.cjs');
const REPO='jyates0125/gtae-atlas',REF='data/online-rotations',FILE='online-rotation-current.json';
const shaOk=s=>/^[a-f0-9]{40}$/.test(s);
function github(token){
 async function api(route,method='GET',body){
  const res=await fetch('https://api.github.com/repos/'+REPO+route,{method,headers:{Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28','User-Agent':'gtae-rotation-publisher'},body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(20000)});
  if(!res.ok)throw Error('GitHub '+method+' '+route+' HTTP '+res.status);
  return res.json();
 }
 async function ref(branch){const x=await api('/git/ref/heads/'+branch);if(!shaOk(x.object.sha))throw Error('Bad ref');return x.object.sha;}
 async function contents(file,sha){if(!shaOk(sha))throw Error('Bad file ref');const x=await api('/contents/'+file+'?ref='+sha);if(x.encoding!=='base64')throw Error('Unexpected content encoding');return Buffer.from(x.content,'base64').toString('utf8');}
 return {ref,contents,async read(){const sha=await ref(REF);return {sha,data:JSON.parse(await contents(FILE,sha))};},
 async stage(parent,data){const current=await ref(REF);if(current!==parent)throw Error('Parent advanced');const commit=await api('/git/commits/'+parent);
 const bytes=JSON.stringify(data,null,2)+'\n';if(Buffer.byteLength(bytes)>100000)throw Error('Feed exceeds size cap');
 const tree=await api('/git/trees','POST',{base_tree:commit.tree.sha,tree:[{path:FILE,mode:'100644',type:'blob',content:bytes}]});
 const next=await api('/git/commits','POST',{message:'Publish validated GTAE daily rotation batch',tree:tree.sha,parents:[parent]});if(!shaOk(next.sha))throw Error('Bad staged SHA');return next.sha;},
 async advance(parent,next){if(await ref(REF)!==parent)throw Error('CAS conflict');await api('/git/refs/heads/'+REF,'PATCH',{sha:next,force:false});}};
}
function archive(sha,data){
 if(!shaOk(sha))throw Error('Bad archive SHA');
 if(!process.env.ROTATION_ARCHIVE_DATABASE_URL)throw Error('Scoped archive database credential not configured; recover archive using existing publisher');
 const q="'"+JSON.stringify(data).replace(/'/g,"''")+"'::jsonb";
 const sql="SET standard_conforming_strings=on; INSERT INTO public.atlas_rotation_archive(commit_sha,payload) VALUES ('"+sha+"',"+q+") ON CONFLICT (commit_sha) DO NOTHING; SELECT count(*)=1 AND coalesce(bool_and(payload="+q+"),false) FROM public.atlas_rotation_archive WHERE commit_sha='"+sha+"';";
 // Existing narrow archive credential only. Never print connection strings or SQL errors containing credentials.
 const out=execFileSync('psql',['-X','-qAt','-v','ON_ERROR_STOP=1'],{env:{...process.env,PGDATABASE:process.env.ROTATION_ARCHIVE_DATABASE_URL},input:sql,encoding:'utf8',timeout:30000,stdio:['pipe','pipe','pipe']});
 return out.trim()==='t';
}
async function main(){
 const token=process.env.GITHUB_TOKEN;if(!token)throw Error('GITHUB_TOKEN missing');
 const dryRun=process.argv.includes('--dry-run'),file=process.argv.slice(2).find(x=>!x.startsWith('--'));
 const envelope=file?JSON.parse(fs.readFileSync(file,'utf8')):null;
 if(envelope&&(!shaOk(envelope.expectedParent)||!envelope.proposal))throw Error('Expected immutable proposal envelope');
 const io=github(token),main=await io.ref('main'),dir=fs.mkdtempSync(path.join(os.tmpdir(),'gtae-consumer-'));
 try{
  const consumer=path.join(dir,'atlas-conditions.cjs');fs.writeFileSync(consumer,await io.contents('atlas-conditions.js',main));
  const engine=require(consumer);
  const report=await publish({io:{...io,archive},prepare,audit,engine,proposal:envelope?.proposal,expectedParent:envelope?.expectedParent,dryRun});
  console.log(JSON.stringify({...report,consumer:main},null,2));
  if(!dryRun&&!report.complete)process.exitCode=2;
 }finally{fs.rmSync(dir,{recursive:true,force:true});}
}
if(require.main===module)main().catch(e=>{console.error('Rotation publisher failed: '+(e.code?'operation error '+e.code:e.message.slice(0,250)));process.exitCode=1;});
