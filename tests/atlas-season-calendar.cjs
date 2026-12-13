// Synthetic dates in an isolated engine. No fixture goes into the shipped calendar.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('atlas-conditions.js','utf8')
const start=Date.UTC(2031,11,19),end=Date.UTC(2032,0,2)
const iso=n=>new Date(n).toISOString().replace('.000Z','Z')
const row={id:'snowmen',startUtc:iso(start),endUtc:iso(end),source:'https://www.rockstargames.com/newswire/article/test-only'}
function engine(rows){
 const code=src.replace(/const REVIEWED_SEASONS = \[[\s\S]*?\n\];/,'const REVIEWED_SEASONS = '+JSON.stringify(rows)+';')
 assert.notEqual(code,src)
 const ctx={}
 vm.runInNewContext(code,ctx)
 return ctx.JuraConditions
}
const ctx={mode:'online',state:{events:{holiday:true,halloween:true}},hour:2,slasherSession:{freeroam:true,elapsed:true,vehicle:true,cooldown:true}}
const C=engine([row,{...row,id:'slashers'}])
for(const id of ['snowmen','slashers']){
 for(const now of [start-1,start,end-1,end]){
  const visible=now>=start&&now<end
  const result=C.markerAvailability(id,{...ctx,now})
  assert.equal(result.hide,!visible)
  assert.equal(C.activityGuidance(id,{...ctx,now})[0].met,visible)
  assert(C.markerAvailability(id,{...ctx,now,state:{events:{}}}).hide)
  assert(C.markerAvailability(id,{...ctx,now,state:{events:{holiday:false,halloween:false}}}).hide)
 }
}
assert(C.markerAvailability('pumpkins',{...ctx,now:start}).hide)
assert(C.markerAvailability('slashers',{...ctx,now:start,hour:6}).hide)
assert(C.markerAvailability('slashers',{...ctx,now:start,slasherSession:{}}).hide)
for(const patch of [{source:''},{source:'https://rockstargames.com.invalid/newswire/article/test'},{startUtc:'2031-02-30T00:00:00Z'},{startUtc:iso(end)},{endUtc:iso(start-1)},{endUtc:'2032-01-02'},{id:'holiday'}]){
 assert(engine([{...row,...patch}]).markerAvailability('snowmen',{...ctx,now:start}).hide)
}
console.log('PASS synthetic calendar boundaries, source checks, event isolation and session rules')
