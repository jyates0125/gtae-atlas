const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const s=fs.readFileSync('atlas.js','utf8'),data=require(process.cwd()+'/data/atlas-seasonal-points.json')
const ctx={game:'5',mode:'online',onlineSelectedLayers:new Set(),isOnlineCleanView:()=>true}
vm.runInNewContext(s.slice(s.indexOf('let seasonalPoints='),s.indexOf('function records(){')),ctx)
const rows=ctx.parseSeasonalPoints(data)
assert.equal(rows.length,225)
assert.equal(new Set(rows.map(r=>r.id)).size,225)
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
console.log('PASS 225 seasonal records, scope, preview and rejection controls')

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
