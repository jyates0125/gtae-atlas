const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
const src=read('atlas90-gallery.js'),home=read('atlas-forge-collections.html'),gallery=read('atlas90-vehicles5.html')
assert(home.includes('action="./atlas90-vehicles5.html"'))
for(const key of ['world','q','collection'])assert(home.includes('name="'+key+'"'))
assert.equal(gallery.split('id="j90Search"').length,2)
assert(gallery.indexOf('id="j90Search"')<gallery.indexOf('class="j90-stats"'))
const seed=JSON.parse(read('atlas90-seed.json'))
const filter=src.slice(src.indexOf('function filtered()'),src.indexOf('function render()',src.indexOf('function filtered()')))
for(const world of ['story','online']){
 const id=(world==='story'?'vehicles5-story:':'vehicles5:')+'banshee'
 const ctx={game:'vehicles5',vehicleWorld:world,vehicleFacts:{},needle:'banshee',klass:'all',evidence:'all',acquisition:'all',ownership:'all',STATE:{owned:{'vehicles5-story:banshee':true},wishlist:{'vehicles5:banshee':true}},data:seed.vehicles.map(archive=>({archive,id:(world==='story'?'vehicles5-story:':'vehicles5:')+archive}))}
 vm.runInNewContext(filter,ctx)
 assert(ctx.filtered().some(r=>r.id===id))
 ctx.ownership='owned';assert.equal(ctx.filtered().length,world==='story'?1:0)
 ctx.ownership='wanted';assert.equal(ctx.filtered().length,world==='online'?1:0)
 ctx.needle='zzzz-not-a-model';assert.equal(ctx.filtered().length,0)
}
console.log('PASS garage form, search placement, Banshee lookup, scoped ownership and wishlist filters')
