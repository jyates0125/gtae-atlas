const assert=require('node:assert/strict'),fs=require('node:fs')
const js=fs.readFileSync('atlas.js','utf8')
const sets=JSON.parse(fs.readFileSync('atlas-collections.json')).sets
const ctx={mode:'online'}
const coverage=require('node:vm').runInNewContext(js.slice(js.indexOf('const ONLINE_CHECKLIST_TOTALS='),js.indexOf('function collectionApplies('))+'\ncollectionCoverage',ctx)
for(const key of ["playing-cards","action-figures","signal-jammers","ld-organics","movie-props","media-sticks"]){
 const total=sets.find(s=>s.id==='online-'+key).total
 for(const count of [0,1,total,total+1])assert.equal(coverage(key,count),(count===0?'No mapped pins':count===1?'1 mapped pin':count+' mapped pins')+' · '+total+' checklist slots')
}
assert.equal(coverage('stunt-jumps',0),'Not mapped')
ctx.mode='story'
assert.equal(coverage('playing-cards',0),'Not mapped')
assert.equal(coverage('peyote',27),'27 mapped')
assert(js.includes('quickLegendRow(key,title,collectionCoverage(key,0),')&&js.includes(':collectionCoverage(key,found.length)'))
console.log('PASS coverage')
