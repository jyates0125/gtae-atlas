const fs=require('fs'),vm=require('vm'),assert=require('assert/strict')
const s=fs.readFileSync('atlas.js','utf8'),ctx={camera:{z:0},selected:null,MIN_Z:0,MAX_Z:5.2,clamp:(n,l,h)=>Math.max(l,Math.min(h,n))}
vm.runInNewContext(s.slice(s.indexOf('function frameMapRows'),s.indexOf('function renderGameplayLegend'))+'\nthis.groups=LEONIDA_PLACES',ctx)
const points=Object.entries(require(process.cwd()+'/data/gtadb-6.json').records).map(([id,[name,[x,y]]])=>({id:'gtadb-6-'+id,game:'6',name,x,y}))
for(const [width,height] of [[355,460],[1440,900]]){
 Object.assign(ctx,{width,height})
 for(const [id,label,glyph,re] of ctx.groups){
  const rows=ctx.leonidaMatches(points,re)
  assert(rows.length>0,label)
  ctx.frameMapRows(rows)
  console.log(width,label,rows.length)
  const scale=2**ctx.camera.z/32
  for(const r of rows)assert(Math.abs(r.x-ctx.camera.x)*scale<=width/2&&Math.abs(r.y-ctx.camera.y)*scale<=height/2,label)
 }
 for(const name of ['Casino','Gun Van']){
 const point={name,x:941,y:-71}
 ctx.frameMapRows([point])
 assert.equal(ctx.selected,point);assert.equal(ctx.camera.x,point.x);assert.equal(ctx.camera.y,point.y)
 }
}
assert(s.includes('focusMappedPlaces(found,label)'))
assert(s.includes("setOnlineLayers(['named:'+id],true,true)"))
assert(s.includes('if(center&&available.length)frameMapRows(available)'))
