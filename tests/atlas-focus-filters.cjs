const assert=require('node:assert/strict')
const src=require('node:fs').readFileSync('atlas.js','utf8')
const run=require('node:vm').runInNewContext
const functions=src.match(/function doneKey\(r\).*$/m)[0]+'\n'+src.slice(src.indexOf('function passesRecordFilters('),src.indexOf('function orderedMatches('))
const rows=['a','b','c','d'].map(id=>({id,uncertain:id==='a',category:'collectible'}))
let count=0
for(const mode of ['story','online'])for(const focus of [false,true])for(let bits=0;bits<8;bits++){
 const state={game:'5',mode,eventFocusIds:focus?new Set(['a','b','c']):null,records:()=>rows,progress:{[mode==='story'?'b':'online:b']:true},favorites:{c:true,d:true},showUnverified:!!(bits&1),onlyUnfound:!!(bits&2),onlyFavorites:!!(bits&4),$:()=>({value:''}),enabled:()=>new Set(['collectible']),namedHidden:()=>null,isOnlineCleanView:()=>false,passesNamedLayers:()=>true}
 const expected=rows.filter(({id})=>!(focus&&id==='d'||id==='a'&&!(bits&1)||id==='b'&&(bits&2)||(bits&4)&&'ab'.includes(id)))
 assert.deepEqual(run(functions+'\nmatches()',state),expected)
 count++
}
console.log('PASS',count,'filter cases')
