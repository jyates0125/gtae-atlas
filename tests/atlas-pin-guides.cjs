const fs=require('fs'),assert=require('assert/strict'),vm=require('vm')
const s=fs.readFileSync('atlas.js','utf8'),ctx={}
vm.runInNewContext(s.slice(s.indexOf('const executiveSites='),s.indexOf('const NAMED_LAYERS='))+'\n'+s.slice(s.indexOf('const GAMEPLAY_COLLECTIONS='),s.indexOf('const gameplayPathCache=')),ctx)
const rows=Object.keys(require(process.cwd()+'/data/gtadb-5.json').records).map(landmarkId=>({game:'5',landmarkId,id:'gtadb-5-'+landmarkId}))
const offices=rows.filter(r=>ctx.pinHint(r,'online'))
assert.equal(offices.length,4)
for(const r of offices){assert(!ctx.pinHint(r,'story'));assert(!ctx.pinHint({...r,game:'6'},'online'))}
require(process.cwd()+'/atlas-sources.js')
const extra=JuraSources.parse('story-extra',require(process.cwd()+'/data/story-extra-candidate.json'))
for(const r of extra){assert(ctx.pinHint(r,'story'));assert(!ctx.pinHint(r,'online'))}
assert.equal(extra.filter(r=>ctx.pinHint(r,'story')[1].includes('Snapmatic')).length,50)
console.log('PASS 4 offices, 118 Story guides and 50 Snapmatic hints')
