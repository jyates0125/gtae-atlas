const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const src=fs.readFileSync('atlas.js','utf8')
const rows=[{id:'one',x:7,y:9},{id:'two',x:8,y:1}]
const ctx={game:'5',mode:'online',onlyFavorites:true,favorites:{one:true},showUnverified:true,onlyUnfound:false,progress:{},doneKey:r=>r.id,records:()=>rows,datedMainlandMarker:()=>true,conditionForRecord:()=>null,activityCache:()=>({}),matchesEventResearch:()=>true,activityPinVisible:r=>!r.hide,eventHidden:new Set(['van']),eventFocusIds:new Set(['casino']),eventFocusName:'Casino',showPins:false,selected:{id:'casino'},showTab(){},render(){},frameMapRows(points){ctx.framed=points},eligibleSlasherZones:()=>[],window:{JuraConditions:{SLASHER_ZONES:[{}]}}}
const segment=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)))
vm.runInNewContext(segment('function passesRecordFilters','function matches()')+segment('function todayFocusRows','function renderTodayFocusControl')+'\nthis.focus=({'+segment('focus:(rule,{center=false}', ' clear:()=>{dropEventFocus()')+'}).focus',ctx)
assert.deepEqual(ctx.todayFocusRows(rows,{}),[rows[0]])
const rule={id:'van',name:'Van'}
ctx.favorites={}
assert.equal(ctx.focus(rule,{center:true}).filtered,true)
ctx.onlyFavorites=false
rows.forEach(r=>r.hide=true)
assert.equal(ctx.focus(rule,{center:true}).available,0)
assert.equal(ctx.focus({id:'slashers'},{center:true}).available,0)
assert(ctx.eventHidden.has('van'))
assert.equal(ctx.eventFocusName,'Casino')
assert.equal(ctx.selected.id,'casino')
assert.equal(ctx.showPins,false)
assert.equal(ctx.framed,undefined)
rows[1].hide=false
assert.equal(ctx.focus(rule,{center:true}).available,1)
assert.deepEqual(ctx.framed,[rows[1]])
assert.equal(ctx.eventHidden.has('van'),false)
assert.equal(ctx.showPins,true)
console.log('PASS Today favorites, filtered and inactive focus, seasonal guard and eligible pin framing')
