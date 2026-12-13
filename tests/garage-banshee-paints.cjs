const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('atlas90-gallery.js','utf8')
const paint={dispatchEvent(){this.current=this.value}},stage={dataset:{ready:'true'},querySelector:()=>({width:800,height:480})}
const controls={primary:paint,secondary:{},pattern:{}},events=[]
for(const key of ['secondary','pattern']){
 controls[key].dispatchEvent=function(event){events.push([key,this.value,event.type])}
}
let frames=0,removed=0
const frame={style:{},setAttribute(){},contentWindow:{Event},contentDocument:{getElementById:id=>id==='stage'?stage:controls[id]},remove(){removed++}}
const document={createElement:tag=>tag==='iframe'?frame:{getContext:()=>({fillRect(){},drawImage(){}}),toDataURL:()=>paint.current},body:{append(f){frames++;f.onload()}}}
const ctx={document,MutationObserver:class{observe(){}disconnect(){}},setTimeout,clearTimeout}
vm.runInNewContext(src.slice(src.indexOf('const bansheeCards='),src.indexOf('function make(key,kind'))+';this.spec=bansheeCards',ctx)
assert.deepEqual(Object.values(ctx.spec).map(x=>x.name),['Banshee','Banshee 900R','Banshee GTS','Leonida Banshee'])
Promise.all([ctx.renderBansheeFamily(),ctx.renderBansheeFamily()]).then(([images,again])=>{
 assert.equal(images,again);assert.equal(frames,1);assert.equal(removed,1)
 assert.deepEqual({...images},{banshee:'#2062bd',banshee2:'#ffae21',banshee3:'#e32239',bansheeVi:'#6231a8'})
 assert.deepEqual(events,[['secondary','#d4af37','input'],['pattern','twin','change']])
 assert(fs.existsSync('atlas90-vehicles5.html'))
 console.log('PASS shared viewer, distinct paint inputs, card labels and cleanup')
}).catch(e=>{console.error(e);process.exitCode=1})
