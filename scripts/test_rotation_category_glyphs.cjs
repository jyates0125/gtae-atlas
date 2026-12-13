'use strict';
// Focused renderer/route regression; dependency-free by default, real Chromium with --browser.
// Run from repository root: node scripts/test_rotation_category_glyphs.cjs
// Optional --browser requires Playwright + Chromium; PLAYWRIGHT_MODULE and CHROMIUM_PATH may override defaults.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const source = fs.readFileSync(path.join(__dirname, '..', 'atlas.js'), 'utf8');
function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  assert(a >= 0 && b > a, 'Missing source section: ' + start);
  return source.slice(a, b);
}
const glyphSource = section('const ELARIO_LEGEND_SHAPES=', 'function quickLegendRow(');
const predicates = section('function passesRecordFilters(', 'function matches()') + section('function isApproximateRotationReference(', 'function renderTodayFocusControl(');
const routeSource = section('function autoRouteVisible(', 'function addDailyRoute(');
const colors = section('function conditionPinColor(', 'function drawViLandmark(');
const markerSource = section('function drawMarkers()', '\n}') + '\n}';
assert(source.includes('Activity details identify approximate references, not gameplay verified, and excluded from automatic routes.'));
assert(!/fillText\(['"]\?['"]/.test(glyphSource));
assert(source.includes("active:!isApproximateRotationReference(r)&&conditionForRecord(r)?.status==='active'"));
const testBody = `
let game='5',mode='online',camera={x:0,y:0,z:1},progress={},onlyUnfound=false,onlyFavorites=false,favorites={},showUnverified=true;
let width=340,height=180,selected=null,hitRegions=[],rows=[],eventHidden=new Set();
const CATEGORIES={},NAMED_LAYERS=[],routes={},routeStarts={};
const doneKey=r=>r.id,conditionForRecord=r=>({status:r.status||'active',hide:false});
const matchesEventResearch=()=>false,activityPinVisible=()=>true,activityCache=()=>({now:0,feed:{}});
const records=()=>rows,matches=()=>rows,pinsVisible=()=>true,toScreen=(x,y)=>({x,y});
const routeScope=()=> 'daily',currentRouteStart=()=>({x:0,y:0}),persist=()=>{},showTab=()=>{},render=()=>{},fitRoute=()=>{},toast=()=>{};
const atlas85CollectibleIcon=()=>null;const pin=()=>{throw new Error('Unexpected generic fallback')};
let planStops=[];
const groups=['gun-van','street-dealers','shipwreck','ls-tags','hidden-caches','smoke-products','junk-skydives','cayo-chests','cayo-stashes'];
const mainland=groups.slice(0,7);
const makeRecord=(id,approximate,x=40,y=60)=>({id:(approximate?'jura-online-':'verified-')+id,rotationMarkerId:id,game:'5',scope:'online',category:'activity',activityId:id,uncertain:approximate,source:approximate?'Public rotation catalog · approximate':'Verified location',x,y});
window.JuraConditions={markerColor:()=> '#abcdef',BY_ID:Object.fromEntries(groups.map(id=>[id,{kind:'rotation'}])),rulesForMode:()=>groups.map(id=>({id,kind:'rotation',today:1})),rotationFeed:(_feed,id)=>({active:new Set([id])})};
window.JuraRoutePlanner={plan:(_origin,items)=>{planStops=items;return {stops:items,units:0}}};
let checks=0;function check(value,msg){checks++;if(!value)throw new Error(msg)}
const grid=document.getElementById('grid'),canvas=document.getElementById('canvas'),raw=canvas.getContext('2d'),calls=[];
const ctx=new Proxy(raw,{get(target,key){const value=target[key];if(typeof value!=='function')return value;return (...args)=>{calls.push({key,args,stroke:target.strokeStyle,fill:target.fillStyle,dash:target.getLineDash()});return value.apply(target,args)}},set(target,key,value){target[key]=value;return true}});
` + glyphSource + predicates + routeSource + colors + markerSource + `
const pathSignatures=svg=>Array.from(svg.querySelectorAll('path'),p=>[p.getAttribute('d'),p.getAttribute('fill'),p.getAttribute('stroke')].join('|')).join(';');
for(const [index,id] of groups.entries()){
  const approximate=makeRecord(id,true),verified=makeRecord(id,false);
  const legend=paintGlyph(elarioLegendGlyph(id),gameplayGlyphColor(id,approximate));
  const a=displayGlyph(approximate),v=displayGlyph(verified);
  check(!!a.querySelector('path'),id+' approximate has SVG path');
  check(pathSignatures(a)===pathSignatures(legend)&&pathSignatures(v)===pathSignatures(legend),id+' same activity legend paths and colors');
  check(!a.querySelector('circle'),id+' approximate SVG has no permanent ring');
  check(!v.querySelector('circle'),id+' verified SVG has no uncertainty ring');
  check(!a.textContent.includes('?'),id+' no question mark DOM');
  check(displayGlyphColor(approximate)===displayGlyphColor(verified),id+' category color retained');
  check(conditionPinColor(approximate)===displayGlyphColor(verified),id+' fallback retains color');
  const row=document.createElement('div');row.className='entry';const label=document.createElement('span');label.textContent=id;row.append(label,legend,a,v);grid.append(row);
  for(const [j,r] of [approximate,verified].entries()){
    calls.length=0;const x=25+(index%3)*110+j*35,y=25+Math.floor(index/3)*55;
    check(drawGameplayGlyph(r,x,y,undefined,false),id+' drew Path2D');
    check(calls.some(c=>c.key==='translate'&&c.args[0]===x&&c.args[1]===y),id+' exact coordinate anchor');
    check(calls.some(c=>['fill','stroke'].includes(c.key)&&c.args[0] instanceof Path2D&&(c.stroke===displayGlyphColor(r)||c.fill===displayGlyphColor(r))),id+' category path painted');
    check(!calls.some(c=>c.key==='stroke'&&c.dash.length===2),id+' no permanent canvas ring');
    check(calls.some(c=>c.key==='fill'&&c.fill==='#ffe48b')===!!j,id+' active badge only on verified pin');
    check(!calls.some(c=>c.key==='fillText'),id+' no literal question mark canvas');
    check(raw.getLineDash().length===0,id+' canvas dash restored');
  }
  calls.length=0;progress[approximate.id]=true;check(drawGameplayGlyph(approximate,30,170,undefined,true),id+' selected/done marker');
  check(calls.some(c=>c.key==='stroke'&&c.stroke==='#ffe48b'),id+' selected outline');
  check(calls.some(c=>c.key==='stroke'&&c.stroke==='#91e3b0'),id+' found check');
  check(!calls.some(c=>c.key==='fill'&&c.fill==='#ffe48b'),id+' selected not active badge');
  delete progress[approximate.id];
}
check(new Set(groups.map(id=>pathSignatures(displayGlyph(makeRecord(id,true))))).size===groups.length,'All nine categories have distinct symbols');
rows=mainland.map((id,i)=>makeRecord(id,true,25+i*40,110));
check(todayFocusRows(rows,activityCache()).length===7,'today still shows approximate mainland records');
check(dailyRouteCandidates().length===0,'daily route excludes approximate records');
autoRouteVisible();check(planStops.length===0,'smart route excludes approximate records');
drawMarkers();check(hitRegions.length===7&&hitRegions.every((h,i)=>h.record===rows[i]&&h.x===rows[i].x&&h.y===rows[i].y&&h.r===16),'approximate hit areas preserve exact coordinates');
rows=[...rows,makeRecord('shipwreck',false,130,100)];autoRouteVisible();
check(planStops.length===1&&!planStops[0].uncertain,'smart route includes only verified record');
check(dailyRouteCandidates().length===1&&!dailyRouteCandidates()[0].uncertain,'daily route includes exact verified matching record');
showUnverified=false;check(todayFocusRows(rows,activityCache()).length===1,'unverified toggle unchanged');
const unrelated={...makeRecord('gun-van',true),source:'Other unverified source'};
check(!isApproximateRotationReference(unrelated),'predicate remains scoped');
game='6';mode='story';const vi=displayGlyph({game:'6',category:'landmark'});
check(vi.textContent==='◆'&&vi.className==='j4744-compact-landmark','Leonida landmark unchanged');
return checks;
`;
// The default test executes the actual renderer and routing functions with a small
// recording Canvas/DOM double. Use the browser mode for native SVG/Path2D pixels.
function runContract(){
  class Element {
    constructor(tag){this.tag=tag;this.attrs={};this.children=[];this.style={setProperty:()=>{}};this.textContent=''}
    setAttribute(k,v){this.attrs[k]=String(v)}
    getAttribute(k){return this.attrs[k]??null}
    append(...children){this.children.push(...children)}
    prepend(...children){this.children.unshift(...children)}
    querySelectorAll(sel){const match=e=>sel[0]==='.'?e.attrs.class===sel.slice(1):e.tag===sel;return this.children.flatMap(e=>[...(match(e)?[e]:[]),...e.querySelectorAll(sel)])}
    querySelector(sel){return this.querySelectorAll(sel)[0]||null}
  }
  class MockPath2D{constructor(shape){this.shape=shape}}
  const context={strokeStyle:'#000000',fillStyle:'#000000',dash:[],stack:[],
    getLineDash(){return [...this.dash]},setLineDash(v){this.dash=[...v]},
    save(){this.stack.push({strokeStyle:this.strokeStyle,fillStyle:this.fillStyle,dash:[...this.dash],lineWidth:this.lineWidth,globalAlpha:this.globalAlpha})},
    restore(){Object.assign(this,this.stack.pop())}};
  for(const name of ['translate','scale','beginPath','arc','stroke','fill','moveTo','lineTo','fillText'])context[name]=()=>{};
  const grid=new Element('div'),canvas={getContext:()=>context};
  const document={createElementNS:(_ns,tag)=>new Element(tag),createElement:tag=>new Element(tag),getElementById:id=>id==='grid'?grid:canvas};
  const checks=new Function('document','window','Path2D',testBody)(document,{},MockPath2D);
  console.log('PASS renderer/route contract: '+checks+' assertions');
}
runContract();
if(process.argv.includes('--browser'))(async()=>{
 const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});
 try{
   for(const width of [1440,390]){
     const page=await browser.newPage({viewport:{width,height:850}});
     await page.setContent('<main style="font:14px system-ui;background:#161b27;color:#fff;padding:12px;max-width:340px"><h2>Rotation category renderer</h2><p>Legend · approximate · verified</p><div id="grid"></div><canvas id="canvas" width="340" height="190"></canvas></main><style>.entry{display:grid;grid-template-columns:1fr repeat(3,32px);align-items:center;gap:8px;min-height:34px}.entry svg{width:28px;height:28px}body{background:#101520;margin:0}</style>');
     const checks=await page.evaluate(code=>new Function(code)(),testBody);
     console.log('PASS Chromium '+width+'px: '+checks+' assertions');
     if(process.env.GLYPH_SCREENSHOTS)await page.screenshot({path:path.join(process.env.GLYPH_SCREENSHOTS,'rotation-glyphs-'+width+'.png')});
     await page.close();
   }
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
