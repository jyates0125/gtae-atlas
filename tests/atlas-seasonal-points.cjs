const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const s=fs.readFileSync('atlas.js','utf8'),data=require(process.cwd()+'/data/atlas-seasonal-points.json')
const ctx={game:'5',mode:'online',onlineSelectedLayers:new Set(),isOnlineCleanView:()=>true}
vm.runInNewContext(s.slice(s.indexOf('let seasonalPoints='),s.indexOf('function records(){')),ctx)
const rows=ctx.parseSeasonalPoints(data)
assert.equal(rows.length,230)
assert.equal(new Set(rows.map(r=>r.id)).size,230)
assert(s.includes("if(online&&seasonalLoad==='failed')seasonalControls(group,query)")&&s.includes('void loadSeasonalPoints()')&&s.includes('?seasonalPoints.concat(extraSeasonalRows):[]')&&s.includes('&&!seasonalPreview(r)'))
for(const r of rows){
 assert(r.scope==='online'&&r.uncertain&&!r.rotationMarkerId&&r.address.includes('XYZ'))
 ctx.onlineSelectedLayers.add('collection-type:'+r.activityId)
 assert(ctx.seasonalPreview(r))
 ctx.mode='story';assert(!ctx.seasonalPreview(r));ctx.mode='online'
 ctx.onlineSelectedLayers.clear();assert(!ctx.seasonalPreview(r))
}
for(const value of [null,[1,2],[Infinity,0,0],data.groups.pumpkins[0]]){
 const copy=structuredClone(data);copy.groups.snowmen[0]=value
 assert.throws(()=>ctx.parseSeasonalPoints(copy))
}
console.log('PASS 230 seasonal records, scope, preview and rejection controls')

const element=()=>({children:[],append(...items){this.children.push(...items)}})
Object.assign(ctx,{document:{createElement:element},gameplayGlyphColor:()=>'',quickLegendRow:(key,label,detail,on,toggle,only)=>({key,toggle,only,dataset:{},lastElementChild:{setAttribute(){}}}),setOnlineLayers: (keys,show,only)=>{if(only)ctx.onlineSelectedLayers.clear();for(const k of keys)show?ctx.onlineSelectedLayers.add(k):ctx.onlineSelectedLayers.delete(k)}})
vm.runInNewContext("seasonalLoad='loaded';seasonalPoints=parseSeasonalPoints("+JSON.stringify(data)+")",ctx)
vm.runInNewContext(s.match(/function gameplayCollectionKey.*$/m)[0]+'\n'+s.slice(s.indexOf('function onlineLayerMatches'),s.indexOf('function setOnlineLayers')),ctx)
function select(i,action,n){
 const group=element();ctx.seasonalControls(group,'');group.children[i][action]()
 assert.equal(rows.filter(r=>ctx.onlineLayerMatches(r,ctx.onlineSelectedLayers)&&ctx.seasonalPreview(r)).length,n)
}
select(0,'toggle',25);select(1,'toggle',225);select(0,'toggle',200);select(0,'only',25);select(1,'only',200);select(1,'toggle',0)
console.log('PASS independent seasonal legend controls')

assert.deepEqual(data.groups['yeti-clues'],[[-1562.69,4699.04,50.426],[-1359.869,4733.429,46.919],[-1715.398,4501.203,0.096],[-1282.18,4487.826,12.643],[-1569.665,4478.485,20.215]])
assert.equal(rows.filter(r=>r.activityId==='yeti-clues').length,5)
const oldPack=structuredClone(data);delete oldPack.groups['yeti-clues'];assert.equal(ctx.parseSeasonalPoints(oldPack).length,225)
const malformed=structuredClone(data);malformed.groups['yeti-clues'].pop();assert.throws(()=>ctx.parseSeasonalPoints(malformed))
select(2,'only',5);select(2,'toggle',0)
const C=require(process.cwd()+'/atlas-conditions.js');assert.equal(C.evaluate('yeti-clues',{mode:'online',now:Date.UTC(2026,11,31),state:{events:{holiday:true}}}).status,'unknown');assert.equal(C.evaluate('yeti-clues',{mode:'story'}).status,'excluded');
console.log('PASS Yeti references, older pack compatibility, seasonal gating and scope')
