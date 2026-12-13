// Run with Playwright and Chromium against a served preview.
// node tests/atlas-vi-phone-pan.cjs https://PREVIEW/atlas-vi.html
const { chromium, devices } = require('playwright')
const assert = require('node:assert/strict')
async function main(){
 const browser = await chromium.launch()
 try {
  const page = await browser.newPage({...devices['iPhone 13'], defaultBrowserType:undefined})
  await page.goto(process.argv[2], {waitUntil:'domcontentloaded'})
  const map = page.locator('#atlasCanvas')
  await map.waitFor({state:'visible'})
  await page.waitForFunction(()=>document.querySelector('#layer')?.options.length>1)
  await map.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForTimeout(700)
  assert.equal(await page.locator('.vi-page-grip').count(),0)
  const client = await page.context().newCDPSession(page)
  const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x,y}]})
  const box=await map.boundingBox()
  await map.evaluate(el=>{
   window.dragTrace=[]
   for(const name of ['pointerdown','pointermove','pointercancel','pointerup'])
    el.addEventListener(name,e=>window.dragTrace.push([name,e.clientY]))
  })
  for(const direction of [1,-1]){
   const x=Math.round(box.x+box.width*.43), y=Math.round(box.y+box.height*.5)
   const start=await page.evaluate(([x,y])=>{
    window.dragTrace=[]
    return [document.elementFromPoint(x,y)?.id,scrollY]
   },[x,y])
   assert.equal(start[0],'atlasCanvas')
   await touch('touchStart',x,y)
   for(let d=8;d<=80;d+=8)await touch('touchMove',x,y+direction*d)
   await touch('touchEnd')
   await page.waitForTimeout(100)
   const [trace,scroll]=await page.evaluate(()=>[window.dragTrace,scrollY])
   assert.equal(scroll,start[1])
   assert(!trace.some(([name])=>name==='pointercancel'))
   assert.equal(trace.at(-1)?.[0],'pointerup')
   assert(trace.some(([name,cy])=>name==='pointermove'&&(cy-y)*direction>=75))
  }
  console.log('PASS Leonida mobile canvas receives both vertical drags without page scroll')
 } finally {await browser.close()}
}
main().catch(err=>{console.error(err);process.exitCode=1})
