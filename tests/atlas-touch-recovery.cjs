const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const src=fs.readFileSync('atlas.js','utf8')
const events={},camera={x:0,y:0,z:1};let taps=0
const target={addEventListener:(name,fn)=>events[name]=fn}
const canvas={...target,closest:()=>true,setPointerCapture(){},classList:{add(){},remove(){}},getBoundingClientRect:()=>({left:0,top:0})}
const ctx={window:target,canvas,camera,scale:()=>1,schedulePaint(){},tapMap(){taps++},clamp:n=>n,MIN_Z:0,MAX_Z:5}
vm.runInNewContext(src.slice(src.indexOf('const pointers=new Map();let gesture'),src.indexOf("canvas.addEventListener('wheel'")),ctx)
function send(type,pointerId,clientY){events[type]({pointerId,clientX:20,clientY})}
for(const end of ['pointercancel','lostpointercapture','blur']){
 send('pointerdown',1,10);send(end,1,10)
 send('pointerdown',2,20);send('pointermove',2,100);assert.equal(camera.y,80)
 send('pointermove',2,20);send('pointerup',2,20);assert.equal(camera.y,0)
}
send('pointerdown',1,10);send('pointerdown',2,70);send('pointerup',2,70);send('pointerup',1,10)
assert.equal(taps,0);send('pointerdown',1,10);send('pointerup',1,10);assert.equal(taps,1)
assert(!fs.readFileSync('atlas-vi.html','utf8').includes('class="vi-page-grip"'))
send('pointerdown',3,200)
let prevented=false
events.touchmove({cancelable:true,preventDefault(){prevented=true}})
assert(prevented)
for(let y=200;y<=360;y+=4)send('pointermove',3,y)
assert.equal(camera.y,160)
send('pointerup',3,360)
prevented=false
events.touchmove({cancelable:true,preventDefault(){prevented=true}})
assert(!prevented)
assert.equal(taps,1)
console.log('PASS bidirectional drag, interrupted gestures, pinch release and tap')
