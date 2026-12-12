const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const root=require('node:path').resolve(process.argv[2]||'.')
const engine=require(root+'/atlas-conditions.js'),src=fs.readFileSync(root+'/atlas.js','utf8')
const sets=require(root+'/atlas-collections.json').sets
const ctx={game:'5',mode:'online',window:{JuraConditions:engine},CATEGORIES:{collectible:true}}
for(const name of ['validPackRow','conditionForRecord','datedMainlandMarker','seasonalLegendDetail','gameplayGlyphKey']){
 const start=src.indexOf('function '+name+'(')
 assert(start>=0,name)
 vm.runInNewContext(src.slice(start,src.indexOf('\n}',start)+2),ctx)
}
vm.runInNewContext(src.match(/const GAMEPLAY_EVENTS=.*$/m)[0],ctx)
assert(src.includes('seasonalLegendDetail(id,found.length,eligible.length,status)'))
const privateData=process.argv[3]?JSON.parse(fs.readFileSync(process.argv[3],'utf8')):null
let checks=0
for(const [id,set] of [['snowmen','online-snowmen'],['pumpkins','online-jack-o-lanterns']]){
 const total=sets.find(x=>x.id===set).total,rule=engine.BY_ID[id]
 const rows=privateData?privateData.groups[id]:[{x:1,y:2,id:'sample'}]
 if(privateData)assert.equal(rows.length,total)
 const seen=new Set()
 for(const point of rows){
 const row={...point,name:rule.name,activityId:id,scope:'online',game:'5',category:'collectible',uncertain:true}
 const meta={id:'sample',attribution:'Review'}
 const r=ctx.validPackRow(row,meta)
 assert(r&&r.uncertain&&r.x===point.x&&r.y===point.y&&!seen.has(r.id))
 seen.add(r.id)
 assert.equal(ctx.validPackRow({...row,scope:'story'},meta),null)
 assert.equal(ctx.validPackRow({...row,game:'6'},meta),null)
 assert.equal(ctx.gameplayGlyphKey(r),id)
 assert.equal(ctx.datedMainlandMarker(r,{}),false)
 for(const now of [Date.UTC(2026,9,31),Date.UTC(2026,11,12),Date.UTC(2026,11,25),Date.UTC(2027,0,2)]){
 for(const flag of [undefined,false,true]){
 const cache={save:{...engine.emptyState(),events:flag===undefined?{}:{[rule.event]:flag}},hour:12,feed:{},now}
 const result=ctx.conditionForRecord(r,cache)
 const ended=id==='pumpkins'&&now>=Date.UTC(2026,10,5)
 const pending=id==='snowmen'&&now>=Date.UTC(2026,11,12)&&flag!==false
 const expected=ended||flag===false?'closed':pending||flag===undefined?'unknown':'possible'
 assert.equal(result.status,expected)
 assert.equal(result.hide,expected!=='possible')
 const label=ended?'Season ended':pending?'Winter dates pending':flag===undefined?'Season unconfirmed':flag?'Season selected':'Off on this device'
 const detail=ctx.seasonalLegendDetail(id,rows.length,result.hide?0:rows.length,result)
 assert(detail.includes(total+' checklist slots')&&detail.includes(label),detail)
 checks++
 }
 }
 }
}
const session={freeroam:true,elapsed:true,vehicle:true,cooldown:true}
const state={events:{halloween:true,holiday:true}}
const opts={mode:'online',state,hour:2,slasherSession:session}
const end=Date.UTC(2026,10,5)
for(const id of ['slashers','pumpkins']){
 assert.equal(engine.markerAvailability(id,{...opts,now:end-1}).hide,false)
 assert.equal(engine.markerAvailability(id,{...opts,now:end}).hide,true)
}
assert(engine.markerAvailability('slashers',{...opts,now:end-1,hour:6}).hide)
assert(engine.markerAvailability('slashers',{...opts,now:end-1,slasherSession:{}}).hide)
console.log('PASS',checks,'seasonal cases plus boundary and slasher controls')
for(const id of ['snowmen','slashers','pumpkins']){
 const ctx={...opts,now:Date.UTC(2027,0,2)}
 assert.equal(engine.activityGuidance(id,ctx)[0].met,false)
 assert(engine.markerAvailability(id,ctx).hide)
}
