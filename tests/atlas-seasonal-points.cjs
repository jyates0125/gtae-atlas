const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const s=fs.readFileSync('atlas.js','utf8'),data=require(process.cwd()+'/data/atlas-seasonal-points.json')
const ctx={game:'5',mode:'online',eventFocusIds:new Set(),eventFocusName:'Seasonal references · Snowmen'}
vm.runInNewContext(s.slice(s.indexOf('let seasonalPoints='),s.indexOf('function records(){')),ctx)
const rows=ctx.parseSeasonalPoints(data)
assert.equal(rows.length,225)
assert.equal(new Set(rows.map(r=>r.id)).size,225)
assert(s.includes('seasonalControls(root);renderTodayFocusControl')&&s.includes('void loadSeasonalPoints()')&&s.includes('?seasonalPoints:[]')&&s.includes('&&!seasonalPreview(r)'))
for(const r of rows){
 assert(r.scope==='online'&&r.uncertain&&!r.rotationMarkerId&&r.address.includes('XYZ'))
 ctx.eventFocusIds.add(r.id)
 assert(ctx.seasonalPreview(r))
 ctx.mode='story';assert(!ctx.seasonalPreview(r));ctx.mode='online'
 ctx.eventFocusIds.clear();assert(!ctx.seasonalPreview(r))
}
for(const value of [null,[1,2],[Infinity,0,0],data.groups.pumpkins[0]]){
 const copy=structuredClone(data);copy.groups.snowmen[0]=value
 assert.throws(()=>ctx.parseSeasonalPoints(copy))
}
console.log('PASS 225 seasonal records, scope, preview and rejection controls')
