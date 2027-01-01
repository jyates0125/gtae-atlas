const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=p=>fs.readFileSync(p,'utf8'),map=read('atlas.js'),nav=read('atlas-navigation.js');
new vm.Script(map);new vm.Script(nav);
const get=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);assert(i>=0&&j>i,a);return s.slice(i,j)};
const fixtures=[{id:'a',name:'Maze Bank West',x:1,y:2},{id:'b',name:'Maze Bank Tower',x:3,y:4},{id:'c',name:'Gun Van',activityId:'gun-van',x:5,y:6},{id:'d',name:'Invalid',x:NaN,y:0}];
const find=vm.runInNewContext(get(nav,'function find(s,browse=false)','function closeSuggestions')+';find',{all:()=>fixtures});
assert.equal(find('maze').length,2);assert.equal(find('maze bank tower')[0].id,'b');assert.equal(find('gun-van')[0].id,'c');assert.equal(find('',true).length,3);assert.equal(find('Invalid').length,0);
const state={fields:[{input:{value:'Maze Bank'}}],waypoints:[null],find,popup:()=>{},closeSuggestions:()=>{}};
const resolve=vm.runInNewContext(get(nav,'function resolve(index)','function renderFields')+';resolve',state);
assert.equal(resolve(0),false);assert.equal(state.waypoints[0],null);state.fields[0].input.value='Maze Bank Tower';assert.equal(resolve(0),true);assert.equal(state.waypoints[0].id,'b');
const collection=vm.runInNewContext(get(map,'const GAMEPLAY_COLLECTIONS=','const gameplayPathCache')+';gameplayCollectionKey',{});
assert.equal(collection({category:'collectible',collectionType:'Spaceship parts'}),'spaceship-parts');assert.equal(collection({category:'collectible',name:'Letter scrap'}),'letter-scraps');assert.equal(collection({category:'shop',name:'Letter scraps'}),null);
for(const id of ['gun-van','street-dealers','shipwreck','ufo','nightclubs-business','spaceship-parts'])assert(map.includes("'"+id+"'")||map.includes('"'+id+'"'),id);
assert(map.includes('renderGameplayLegend(root,rows,query)'));assert(map.includes('drawGameplayGlyph(selected'));require('../tests/atlas-focus-availability.cjs');require('../tests/atlas-route-preservation.cjs');require('../tests/atlas-collection-menu.cjs');assert(nav.includes('aria-activedescendant'));assert(nav.includes('That activity is no longer eligible'));
for(const f of ['atlas.html','atlas-online.html']){const h=read(f);assert(h.includes('id="j4730-legend-search"'));assert(h.includes('j4730-advanced-sources'));assert(h.includes('atlas-navigation.js?v=47301'))}
console.log('Gameplay legend / route search focused behavioral tests passed');

const snapshot={feed:{'gun-van':new Set(['van-active'])},now:Date.parse('2026-11-27T12:00:00Z')};
const conditionEngine={BY_ID:{'gun-van':{kind:'rotation'},'cayo-chests':{kind:'rotation'}},rotationFeed:(s,id)=>s[id]?{active:s[id]}:null};
const approxCode=get(map,'function isApproximateRotationReference','function datedMainlandMarker');
const approx=vm.runInNewContext(approxCode+';isApproximateRotationReference');
const dated=vm.runInNewContext(approxCode+get(map,'function datedMainlandMarker(r,cache)','function todayFocusRows')+';datedMainlandMarker',{window:{JuraConditions:conditionEngine}});
const marker={scope:'online',activityId:'gun-van',rotationMarkerId:'van-active'};
assert.equal(dated(marker,snapshot),true);
assert.equal(dated({...marker,rotationMarkerId:'van-old'},snapshot),false);
assert.equal(dated({...marker,scope:'story'},snapshot),false);
assert.equal(dated({...marker,uncertain:true},snapshot),false);
const approximateVan={...marker,game:'5',id:'jura-online-van-active',source:'Public rotation catalog · approximate',uncertain:true};
assert.equal(approx(approximateVan),true);
assert.equal(dated(approximateVan,snapshot),true);
assert.equal(dated({...approximateVan,id:'pack-van-active'},snapshot),false);
assert.equal(dated({...approximateVan,source:'Imported'},snapshot),false);
assert.equal(dated({...approximateVan,game:'6'},snapshot),false);
assert.equal(dated({...approximateVan,id:'jura-online-van-old',rotationMarkerId:'van-old'},snapshot),false);
assert.equal(dated(approximateVan,{feed:{},now:snapshot.now}),false);
const todayContext={onlyFavorites:false,favorites:{},datedMainlandMarker:dated,conditionForRecord:r=>r.hidden?{hide:true}:null,showUnverified:true,onlyUnfound:false,progress:{},doneKey:r=>r.id};
const today=vm.runInNewContext(get(map,'function passesRecordFilters','function matches()')+get(map,'function todayFocusRows','function renderTodayFocusControl')+';todayFocusRows',todayContext);
assert.equal(today([approximateVan],snapshot).length,1);
todayContext.showUnverified=false;
assert.equal(today([approximateVan],snapshot).length,0);
assert.equal(dated({...marker,activityId:'cayo-chests'},snapshot),false);
assert.equal(dated(marker,{feed:{},now:snapshot.now}),false);
assert(map.includes('priorityIds.has(r.id)'));
assert(map.includes('j4730-selected-glyph')&&map.includes('j4730-list-glyph'));
console.log('Current-day focus eligibility and shared marker contracts passed');

assert(map.includes('let onlineCleanView=true'));assert(map.includes('onlineLayerMatches(r,onlineSelectedLayers)'));assert(read('atlas-online.html').includes('id="j4731-filters-map"'));console.log('Clean default and direct filter contract checks passed');

const layerMatches=vm.runInNewContext(get(map,'function onlineLayerMatches(r,keys)','function setOnlineLayers')+';onlineLayerMatches',{matchesEventResearch:(rule,r)=>r.activityId===rule.id,gameplayCollectionKey:r=>r.collectionKey,NAMED_LAYERS:[['nightclubs-business','Nightclubs',r=>r.kind==='nightclub']],collectionLayerId:n=>'collection:'+n.toLowerCase()});
const club={category:'business_site',kind:'nightclub'},office={category:'business_site',kind:'office'},dealer={category:'activity',activityId:'street-dealers'},van={category:'activity',activityId:'gun-van'};
const chosen=new Set();assert.equal(layerMatches(club,chosen),false);chosen.add('named:nightclubs-business');assert.equal(layerMatches(club,chosen),true);assert.equal(layerMatches(office,chosen),false);chosen.add('event:street-dealers');assert.equal(layerMatches(dealer,chosen),true);assert.equal(layerMatches(van,chosen),false);assert.equal(layerMatches(club,chosen),true);chosen.delete('named:nightclubs-business');assert.equal(layerMatches(club,chosen),false);assert.equal(layerMatches(dealer,chosen),true);assert.equal(layerMatches({collectionKey:'playing-cards'},new Set(['collection-type:playing-cards'])),true);console.log('Independent click-to-show layer tests passed');

const prefs=vm.runInNewContext(get(map,'function safeOnlineLayerPrefs(value)','const onlineSelectedLayers')+';safeOnlineLayerPrefs',{});assert.deepEqual(Array.from(prefs(['event:gun-van','event:gun-van','named:ceo-offices','invalid','event:evil<script>'])),['event:gun-van','named:ceo-offices']);assert.equal(prefs(null).length,0);assert(map.includes('store(ONLINE_LAYER_PREF,[...onlineSelectedLayers])'));assert(read('atlas-online.html').includes('id="j4732-back-map"'));assert(read('atlas88-events.js').includes("if(extra)extra.open=true"));console.log('Preference and event deep-link contracts passed');

// Compare the actual canvas path against SVG geometry, not merely function presence.
const shapeCode=get(map,'const ELARIO_LEGEND_SHAPES=','function gameplayGlyphColor');
const drawCode=get(map,'function gameplayGlyphColor','function quickLegendRow');
function fakeElement(){return {attrs:{},children:[],setAttribute(k,v){this.attrs[k]=v},append(n){this.children.push(n)}}}
let drawnPaths=[];const capturePaths=()=>new Proxy({},{get:(o,k)=>k==='stroke'||k==='fill'?(p)=>{if(p?.d)drawnPaths.push(p.d)}:o[k]||(()=>{})});const glyphContext={game:'5',mode:'story',window:{},document:{createElementNS:()=>fakeElement()},Path2D:class{constructor(d){this.d=d}},ctx:capturePaths(),conditionForRecord:()=>null,progress:{},doneKey:r=>r.id,camera:{z:3},CATEGORIES:{}};
const glyph=vm.runInNewContext(approxCode+shapeCode+drawCode+';({legend:elarioLegendGlyph,draw:drawGameplayGlyph})',glyphContext);
for(const key of ['gun-van','street-dealers','shipwreck','ls-tags','hidden-caches','smoke-products','junk-skydives','ufo','ghosts-exposed','spaceship-parts','agencies-business','mc-business','nightclubs-business','letter-scraps']){const d=glyph.legend(key).children.map(p=>p.attrs.d).join(' ');drawnPaths.length=0;assert(glyph.draw({id:key,category:key},20,20,null),key);assert.equal(drawnPaths.at(-1),d,key)}
const daily=['gun-van','street-dealers','shipwreck','ls-tags','hidden-caches','smoke-products','junk-skydives'].map(k=>glyph.legend(k).children.map(p=>p.attrs.d).join(' '));assert.equal(new Set(daily).size,daily.length,'Mainland daily icons must be distinguishable');
console.log('Shared SVG / actual canvas geometry and distinct mainland rotation glyphs passed');

// First-visit automatic mainland layers use actual dated eligibility; explicit empty choices persist.
const auto=vm.runInNewContext(get(map,'function defaultDailyRecord(r,cache)','function todayFocusRows')+';defaultDailyLayerKeys',{datedMainlandMarker:dated,conditionForRecord:r=>r.hidden?{hide:true}:null});
const activeVan={...marker,rotationMarkerId:'van-active'},oldVan={...marker,rotationMarkerId:'van-old'};
assert.deepEqual(Array.from(auto([activeVan,activeVan,oldVan,{...activeVan,hidden:true},{...activeVan,scope:'story'},{...activeVan,activityId:'cayo-chests'},{category:'collectible'}],snapshot)),['event:gun-van']);
assert.equal(auto([activeVan],{feed:{},now:snapshot.now}).length,0);
assert(map.includes('automaticDailyLayers=!Array.isArray(loadStore(ONLINE_LAYER_PREF,null))'));
console.log('Fresh daily defaults, expiry and explicit empty preferences contracts passed');

assert(map.includes("if(mode==='online'&&game==='5'){renderLegend();updatePinButton();renderFind();renderRoute();"),'Async feed refresh must update pin-button state as well as list and legend');

const applies=vm.runInNewContext(get(map,'function sourceApplies','function filterSourceOptions')+';sourceApplies',{});
assert.equal(applies({game:'5',scope:'story'},'5','online'),false);
assert.equal(applies({game:'5',scope:'story'},'5','story'),true);
assert.equal(applies({game:'5',scope:'both'},'5','online'),true);
assert.equal(applies({game:'6',scope:'story'},'5','story'),false);
assert.equal(applies({game:'6',scope:'story'},'6','story'),true);
for(const f of ['atlas.html','atlas-online.html','atlas-vi.html']){const h=read(f);assert(h.includes('<details class="j4730-advanced-sources"><summary>'));assert(h.includes('id="sourceLayerSearch"'));assert(h.includes('id="sourceLayerSummary"'));assert(h.includes('atlas.js?v=4751'));}
console.log('Optional source disclosure and world/mode scope contracts passed');

const gameHash=vm.runInNewContext(get(map,'function mapGameHash','function switchGame')+';mapGameHash',{});
assert.equal(gameHash('online','#j393-online-activity-slot',true),'#j393-online-activity-slot');
assert.equal(gameHash('5','#sourceToggles',true),'#sourceToggles');
assert.equal(gameHash('6','#game5',true),'#game6');
assert.equal(gameHash('online','',true),'#gameonline');
assert.equal(gameHash('5','#j393-online-activity-slot',false),'#game5');
console.log('Initial deep-link anchor and explicit game-switch contracts passed');

// Active and selected icons must retain category color on the actual canvas.
const activityColors=vm.runInNewContext(get(map,'const GAMEPLAY_EVENT_COLORS=','const GAMEPLAY_COLLECTIONS=')+';GAMEPLAY_EVENT_COLORS');
const mainland=['gun-van','street-dealers','shipwreck','ls-tags','hidden-caches','smoke-products','junk-skydives'];
assert.equal(new Set(mainland.map(k=>activityColors[k])).size,mainland.length);
const strokes=[],fills=[],recorder={};
glyphContext.ctx=new Proxy(recorder,{get:(o,k)=>k==='stroke'?()=>strokes.push(o.strokeStyle):k==='fill'?()=>fills.push(o.fillStyle):o[k]||(()=>{})});
glyphContext.conditionForRecord=()=>({status:'active'});
for(const k of mainland){for(const selected of [false,true]){strokes.length=0;fills.length=0;assert(glyph.draw({id:k,category:k},20,20,null,selected));assert(strokes.includes(activityColors[k])||fills.includes(activityColors[k]),k+' category color must survive active/selected');assert(fills.includes('#ffe48b'),k+' active dot');if(selected)assert(strokes.includes('#ffe48b'),k+' selected ring')}}
// The approximate reference retains the SAME activity geometry and color, without a permanent outline.
glyphContext.mode='online';const textCalls=[],dashes=[];
glyphContext.ctx=new Proxy(recorder,{get:(o,k)=>k==='fillText'?text=>textCalls.push(text):k==='setLineDash'?dash=>dashes.push(Array.from(dash)):k==='stroke'?()=>strokes.push(o.strokeStyle):k==='fill'?()=>fills.push(o.fillStyle):o[k]||(()=>{})});
for(const selected of [false,true]){strokes.length=0;fills.length=0;textCalls.length=0;dashes.length=0;
 assert(glyph.draw(approximateVan,20,20,null,selected));
 assert.deepEqual(textCalls,[],'Approximate pins must not render question-mark text');
 assert(strokes.includes(activityColors['gun-van'])||fills.includes(activityColors['gun-van']),'Approximate reference must retain Gun Van category paint');
 assert(!dashes.some(d=>d.length),'Approximate reference must not render a permanent dashed ring');
 assert(!fills.includes('#ffe48b'),'Approximate reference must not acquire active gold dot');
 assert(strokes.includes('#cbd5e1'),'Dark van keeps contrasting silhouette edge');
 if(selected)assert(strokes.includes('#ffe48b'),'Selected approximate reference must still have selection ring');
}
glyphContext.mode='story';
assert(map.includes("r.rotationMarkerId===id&&!r.uncertain"),'Daily route must exclude approximate records');
assert(map.includes("!isApproximateRotationReference(r)&&!progress[doneKey(r)]&&activityPinVisible(r,cache)"),'Automatic visible route must exclude approximate records');
assert(map.includes('focus,gameplayGlyphColor(id)'));
assert(map.includes('paintGlyph(glyph,displayGlyphColor(selected))'));
assert(map.includes('marker.style.color=displayGlyphColor(r)'));
console.log('Seven distinct activity colors persist across active canvas, legend, list and selection');

// GTA VI shares the same normal marker geometry while compact landmarks retain their explicit look.
glyphContext.game='6';glyphContext.conditionForRecord=()=>null;glyphContext.ctx=capturePaths();
for(const key of ['vehicle','weapon','fuel','shop','food','marina','property','transport','modshop']){const d=glyph.legend(key).children.map(p=>p.attrs.d).join(' ');drawnPaths.length=0;assert(glyph.draw({id:key,category:key},20,20,null),key);assert.equal(drawnPaths.at(-1),d,key)}
assert(map.includes("(game==='5'||game==='6')&&drawGameplayGlyph"));assert(map.includes('glyph:displayGlyph,glyphColor:displayGlyphColor'));assert(read('atlas-3d.js').includes('b.replaceChildren(bridge.glyph(r))'));
console.log('V and VI shared glyph geometry, category color and 3D bridge contracts passed');

// Explicit category paint on SVG paths survives inherited selection styling.
const paint=vm.runInNewContext(get(map,'function paintGlyph','function displayGlyph(r)')+';paintGlyph');
const style=()=>({values:{},setProperty(k,v,priority){this.values[k]=[v,priority]}});
const filled={style:style(),attrs:{fill:'currentColor'},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
const outline={style:style(),attrs:{fill:'none',stroke:'currentColor'},getAttribute(k){return this.attrs[k]},setAttribute(k,v){this.attrs[k]=v}};
const svg={style:style(),querySelectorAll:()=>[filled,outline]};
paint(svg,'#f4b66a');assert.deepEqual(svg.style.values.color,['#f4b66a','important']);assert.deepEqual(filled.style.values.fill,['#f4b66a','important']);assert.deepEqual(outline.style.values.stroke,['#f4b66a','important']);assert.equal(outline.attrs.fill,'none');
console.log('Explicit glyph paint and outline transparency passed');

for(const page of ['atlas.html','atlas-online.html','atlas-vi.html']){const h=read(page);for(const id of ['j4730-legend-search','j4731-filters-map','j4732-back-map'])assert(h.includes('id="'+id+'"'),page+' '+id);assert(h.includes('atlas-navigation.js?v=47301'))}
assert(map.includes('root.dataset.searching'));assert(map.includes("filterScope()+':'+name"));assert(!map.includes("game==='6'||(!online&&name===ordered[0][0])"));console.log('Shared three-map searchable disclosures and scoped state contracts passed');

// Same-size layout notifications must never clear the canvas; real resizes apply backing dimensions at paint time.
const resizeCode=get(map,'function mapPixelRatio','function trimTileStore')+get(map,'function resize()','function fallbackTile');
let writes=0,paints=0;const fakeCanvas={w:600,h:900,get width(){return this.w},set width(v){writes++;this.w=v},get height(){return this.h},set height(v){writes++;this.h=v},getBoundingClientRect:()=>({width:400,height:600})};
const rc={canvas:fakeCanvas,width:400,height:600,dpr:1.5,window:{devicePixelRatio:3},compactMapDevice:()=>true,fitGame:()=>{},schedulePaint:()=>paints++};
const stable=vm.runInNewContext(resizeCode+';({resize,syncCanvasBacking,mapPixelRatio})',rc);stable.resize();stable.syncCanvasBacking();assert.equal(writes,0);assert.equal(paints,0);fakeCanvas.getBoundingClientRect=()=>({width:420,height:600});stable.resize();assert.equal(writes,0);assert.equal(paints,1);stable.syncCanvasBacking();assert.equal(writes,1);stable.syncCanvasBacking();assert.equal(writes,1);assert(stable.mapPixelRatio(1200,1200,3,true)<=Math.sqrt(2000000/1440000));
assert(map.includes('tileRequests>=(compactMapDevice()?12:24)'));assert(map.includes('compactMapDevice()?144:420'));assert(map.includes('tileRequests--;t.img=null'));assert(map.includes("if(paintPending||document.hidden)return"));
assert(map.includes("['Gameplay & collectibles',VI_GAMEPLAY_CATEGORIES]"));const vi=read('atlas-vi.html');assert(vi.indexOf('id="j449-vi-jobs"')<vi.indexOf('id="legend"'));assert(vi.indexOf('id="legend"')<vi.indexOf('id="j290-vi-ledger"'));console.log('Gameplay-first VI and bounded map painting / tile memory contracts passed');

// Keep the broader nine-category renderer and route regression in the existing CI gate.
require('./test_rotation_category_glyphs.cjs');

// Keep the source integrity and cross-mode category contract in the existing gate.
require('./test_story_extra_sources.cjs');
require('./test_gta_v_icon_parity.cjs');

// Area overlays must follow layer selection as well as the real seasonal clock.
{
 const C=require('../atlas-conditions.js');
 const session={freeroam:true,elapsed:true,vehicle:true,cooldown:true};
 const cache={save:{events:{halloween:true}},hour:2,now:Date.parse('2026-10-30T10:00:00Z')};
 const env={window:{JuraConditions:C,JuraSlasherSession:session},game:'5',mode:'online',pinsVisible:()=>true,eventHidden:new Set(),eventFocusIds:null,isOnlineCleanView:()=>true,onlineSelectedLayers:new Set(),activityCache:()=>cache};
 const zones=vm.runInNewContext(get(map,'function slasherZones()','function drawActivityZones()')+';slasherZones',env);
 assert.equal(zones().length,0);
 env.onlineSelectedLayers.add('event:slashers');
 assert(zones().length>0);assert.equal(zones().length,C.SLASHER_ZONES.length);
 for(const hour of [null,'',0,6,23]){cache.hour=hour;assert.equal(zones().length,0)}
 cache.hour=5;
 for(const key of Object.keys(session)){session[key]=false;assert.equal(zones().length,0);session[key]=true}
 env.mode='story';assert.equal(zones().length,0);env.mode='online';
 cache.save.events.halloween=false;assert.equal(zones().length,0);
 cache.save.events.halloween=true;assert(zones().length>0);
 env.onlineSelectedLayers.clear();assert.equal(zones().length,0);
 assert(map.includes("drawGameplayGlyph({id:'area-slashers'"));
 console.log('PASS Slasher layer visibility, session, time, mode, and event boundaries');
}

require('./test_vi_discoveries.cjs');
