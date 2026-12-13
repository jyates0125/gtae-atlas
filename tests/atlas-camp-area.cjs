const assert=require('node:assert/strict')
require(process.cwd()+'/atlas-sources.js')
const data=require(process.cwd()+'/data/atlas-story-source-snapshot.json').records
const get=rows=>JuraSources.parse('story',rows)
const rows=get(data)
const camp=rows.find(r=>r.id==='jura-story-207')
const landmark=require(process.cwd()+'/data/gtadb-5.json').records.L1499
assert.match(landmark[0],/Altruist Camp/)
assert(Math.abs(Math.hypot(camp.x-landmark[1][0],camp.y-landmark[1][1])-42.6913)<0.01)
assert.match(camp.name,/approximate area/)
assert(camp.uncertain&&camp.scope==='story'&&camp.collectionSlot===12)
assert.equal(rows.filter(r=>r.name.includes('approximate area')).length,1)
for(const patch of [{title:'Other'},{type:'Other'},{lat:data[0].lat,lng:data[0].lng}]){
 const changed=get(data.map(v=>v.id===207?{...v,...patch}:v))
 assert(!changed.some(r=>r.name.includes('approximate area')))
}
console.log('PASS camp and negative controls')
