const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const nav=fs.readFileSync('atlas132-nav.js','utf8'),atlas=fs.readFileSync('atlas.js','utf8')
const match=vm.runInNewContext(nav.slice(nav.indexOf('function pageSearchMatch'),nav.indexOf('\n',nav.indexOf('const searchText=')))+'\npageSearchMatch')
for(const [label,query,expected] of [['GTA VI Story · Leonida','leonida gta6',true],['GTA V Story','story gta 5',true],['GTA VI Vehicles','vehicles gta v',false],['GTA VI Vehicles','vehicles gta 6',true],['Café Pier','pier cafe',true],['GTA Online','???',false]])assert.equal(match(label,'atlas.html','',query),expected,query)
function el(){return {children:[],dataset:{},querySelectorAll(){return []},get childElementCount(){return this.children.length},replaceChildren(){this.children=[]},append(...a){this.children.push(...a)},addEventListener(type,fn){this[type]=fn},setAttribute(){}}}
for(const mode of ['story','online']){
 const list=el(),rows=Array.from({length:225},(_,i)=>({id:i,key:i<175?'a':'b'}))
 let shown
 const ctx={mode,game:'5',document:{createElement:el},$:id=>id==='collectionList'?list:el(),specialized:()=>rows,gameplayCollectionKey:r=>r.key,GAMEPLAY_COLLECTIONS:[['a','First'],['b','Second']],progress:{0:true},doneKey:r=>r.id,btn:(label,click)=>({label,click,setAttribute(){}}),card:r=>r,focusMappedPlaces:items=>shown=items}
 vm.runInNewContext(atlas.slice(atlas.indexOf('function renderSpecial('),atlas.indexOf('function beginSpecialPin'))+"\nrenderSpecial('Collections')",ctx)
 assert.equal(list.children.length,2)
 const first=list.children[0]
 assert.equal(first.children[0].textContent,'First · 1/175 found')
 first.open=true;first.toggle();first.toggle()
 assert.equal(first.childElementCount,177)
 first.children[1].click();assert.equal(shown.length,175)
 assert.equal(first.children.at(-1).id,174)
 assert.equal(list.children[1].childElementCount,1)
}
console.log('PASS Story and Online collection groups, progress, lazy expansion, set isolation and menu search')
