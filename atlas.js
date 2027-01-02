/* ATLAS85 DESIGNED BRAND MAP ENGINE */
/* Team Jura Atlas 5.8 Explorer & Smart Routes Edition. Original user interface, map controls and licensed source overlays.
 * GTADB landmark data and tiles © GTADB.org and contributors, CC BY 4.0.
 * GTADB repo: https://github.com/rolux/gtadb.org
 * Tiles are requested from GTADB's publicly published tile host, with the
 * published source repository as a fallback. Attribution: atlas-credits.html.
 */
(()=>{'use strict';
const $=id=>document.getElementById(id);
const UPSTREAM='https://raw.githubusercontent.com/rolux/gtadb.org/main/';
const APP='team-jura-atlas-v41'; // Preserve storage keys and saved progress across upgrades
const CATEGORY_SYMBOLS={collectible:'◆',vehicle:'▰',property:'⌂',weapon:'✚',activity:'★',gunstore:'✚',modshop:'⚙',dealer:'▰',fuel:'◉',safehouse:'⌂',marina:'⚓',garage_site:'▣',business_site:'◆',landmark:'✦',transport:'➤',shop:'$',food:'♨',hotel:'⌂',nature:'✿',leisure:'★',government:'⚑',office:'▦',industry:'⚙',utility:'ϟ',other:'◇',user:'✚'};
const CATEGORIES={
 collectible:['Collectibles','#e0f08c'],vehicle:['Vehicle spawns','#85ccff'],property:['Properties','#d5baff'],weapon:['Weapons & equipment','#ffc58a'],activity:['Activities & events','#89e3b4'],
 gunstore:['Gun shops · candidate','#ffc06d'],modshop:['Mod shops · candidate','#8ed6ee'],dealer:['Vehicle dealers · candidate','#a9cbff'],fuel:['Fuel pumps / gas sites','#c7f3a4'],safehouse:['Safehouses · candidate','#d4b8f1'],marina:['Marinas','#80dbe4'],garage_site:['Garage buildings · candidate','#a8e3c1'],business_site:['Business sites · candidate','#ecd096'],
 landmark:['Landmarks','#f6c97f'],transport:['Transport','#71ddeb'],shop:['Shops','#f28c75'],food:['Food & drinks','#ffbc78'],hotel:['Hotels & homes','#eaa5ca'],nature:['Nature','#8fdfa8'],leisure:['Activities','#b9a8f5'],government:['Government','#88aefa'],office:['Office buildings · landmarks','#81c7c1'],industry:['Industry','#d4a18a'],utility:['Utilities','#e1d17a'],other:['Other research','#bdc5d3'],user:['My pins','#ffd4a0']
};
// GTADB's mapping reference: maps/maps.js, tileSetRanges and zeroX/zeroY = 16384.
// Maps are 32768 game coordinate units wide; z0 displays them at 1/32 scale.
const BOUNDS={
 satellite:[[1,0,2,2],[2,1,5,5],[5,3,10,10],[11,7,20,20],[23,15,41,41],[47,31,83,83]],
 hybrid:[[1,0,2,2],[2,1,5,4],[5,3,11,9],[10,7,22,19],[20,15,45,39],[41,31,90,79]],
 terrain:[[1,0,2,2],[2,1,5,5],[5,3,10,10],[11,7,20,20],[23,15,41,41],[47,31,83,83]],
 roadmap:[[1,0,2,2],[2,1,5,4],[5,3,11,9],[10,7,22,19],[20,15,45,39],[41,31,90,79]],
 radar:[[1,0,2,2],[2,1,5,5],[5,3,10,10],[11,7,20,20],[23,15,41,41],[47,31,83,83]],
 'cyber,1':[[0,0,2,3],[1,1,4,6],[2,2,9,12],[5,5,19,24],[10,10,39,49],[21,21,79,99]],
 'dupzor,51':[[0,0,2,2],[0,1,4,5],[0,2,9,11],[0,4,19,23],[0,8,38,47],[0,17,77,94]],
 'yanis,15':[[0,0,2,2],[0,1,4,5],[0,2,9,11],[0,4,19,23],[0,8,38,47],[0,17,77,95]],
 'yanis,18':[[0,0,3,3],[1,1,6,6],[2,2,12,12],[5,5,25,24],[10,10,51,49],[21,21,103,99]],
 // GTA VI launch in-game day tiles, sourced from GTADB maps/maps.js, CC BY 4.0 contribution; original game art © Rockstar.
 day:[[0,0,2,3],[1,1,5,6],[2,2,10,12],[4,4,20,25],[8,8,41,51],[17,17,83,103],[34,34,167,206]]
};
const LAYERS={
 '5':[['radar','In-game radar'],['satellite','Satellite'],['terrain','Terrain'],['roadmap','Roadmap'],['hybrid','Hybrid']],
 '6':[['day','In-game Map'],['scaly,view','Scaly · YANIS V18'],['dupzor,51','Loki · DUPZOR V51']]
};
/* Base views and published GTADB community add-on tiles.
 * The additional tile folders are *patches*, not complete independent worlds.
 * Rebuild the display by choosing the combined edge tiles, the interior patch
 * tiles, then the original base tiles elsewhere (GTADB maps/maps.js strategy).
 */
const GTADB_TILE_PATCHES={
 'aiwe,1':[[1,1,1,1],[2,3,2,3],[4,6,5,6],[9,12,10,13],[18,25,20,27],[37,50,41,55]],
 'martipk,5':[[1,2,1,2],[3,4,3,5],[6,9,7,11],[12,19,15,23],[24,39,31,46],[48,79,62,93]],
 'rickrick,3':[[1,1,2,2],[3,3,4,4],[6,6,9,9],[12,13,18,19],[24,26,36,39],[48,52,73,79]]
};
const PATCH_SET='aiwe,1,martipk,5,rickrick,3';
function mapView(style,g=game){
 if(g==='6'&&style==='scaly,view')return{base:'yanis,18',overlay:false,filter:'saturate(1.15) contrast(1.06)'};
 if(g==='6'&&style==='loki,view')return{base:'dupzor,51',overlay:false,filter:'saturate(.88) contrast(1.13) brightness(.96)'};
 // Retired duplicate view identifiers remain internally recognized for legacy links; the visible VI selector contains only three styles.
 if(g==='6'&&style==='research,view')return{base:'yanis,18',overlay:false,filter:'none'};
 // The previous CYBER selection is retired: no cyber tiles are requested.
 return{base:style,overlay:false};
}
function overlayTileStyle(base,z,x,y){
 let selection=base;
 for(const [name,ranges]of Object.entries(GTADB_TILE_PATCHES)){
  const [x0,y0,x1,y1]=ranges[z];
  if(x<x0||x>x1||y<y0||y>y1)continue;
  if(x===x0||x===x1||y===y0||y===y1)selection=base+','+PATCH_SET;
  else if(selection===base)selection=name;
 }
 return selection;
}
function sourceTileStyles(style,z,x,y,g=game){
 const v=mapView(style,g);
 const candidate=v.legacy||(v.overlay&&g==='6'?overlayTileStyle(v.base,z,x,y):v.base);
 const list=[candidate];
 if(v.legacy||candidate!==v.base)list.push(v.base);
 return [...new Set(list)];
}
const loadStore=(key,fallback)=>{try{let s=localStorage.getItem(key);return s?JSON.parse(s):fallback}catch{return fallback}};
const store=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value))}catch{toast('Storage is unavailable or full. Export your progress to save it.')}};
let progress=loadStore('jura3-progress',{}),favorites=loadStore('jura-atlas-favorites',{}),routes=loadStore('jura-atlas-routes',{'5':[],'6':[]}),routeStarts=loadStore('jura58-route-starts',{});
// Import earlier Atlas pin positions once. The old GTA V map used (x+4096,y+4096) pixels.
let previousPins=loadStore('jura32-pins',[]);
let personal=loadStore(APP+'-pins',null);
if(!Array.isArray(personal))personal=Array.isArray(previousPins)?previousPins.filter(p=>p&&['5','6'].includes(p.game)&&Number.isFinite(p.x)&&Number.isFinite(p.y)).map(p=>({...p,x:p.game==='5'?p.x-4096:p.x,y:p.game==='5'?p.y-4096:p.y,category:'user',source:'My pin'})):[];
if(!progress||typeof progress!=='object'||Array.isArray(progress))progress={};
if(!favorites||typeof favorites!=='object'||Array.isArray(favorites))favorites={};
if(!routes||typeof routes!=='object'||Array.isArray(routes))routes={'5':[],'6':[]};
if(!routeStarts||typeof routeStarts!=='object'||Array.isArray(routeStarts))routeStarts={};
const persist=()=>{store('jura3-progress',progress);store('jura-atlas-favorites',favorites);store('jura-atlas-routes',routes);store('jura58-route-starts',routeStarts);store(APP+'-pins',personal)};
let navPlan=null,navPlanScope=null,overlayOpacity=Number(loadStore('jura60-overlay-opacity',100));if(!Number.isFinite(overlayOpacity))overlayOpacity=100;overlayOpacity=Math.max(0,Math.min(100,overlayOpacity));
let researchOverlays=loadStore('jura99-research-overlays',{'5-story':true,'5-online':true,'6':true});
if(!researchOverlays||typeof researchOverlays!=='object'||Array.isArray(researchOverlays))researchOverlays={'5-story':true,'5-online':true,'6':true};
const researchOn=()=>researchOverlays[filterScope()]!==false;
let eventFocusIds=null,eventFocusName='';
const eventHidden=new Set(); // independent session-only event category switches

function dropEventFocus(){
 if(!eventFocusIds)return;
 eventFocusIds=null;eventFocusName='';
 document.dispatchEvent(new CustomEvent('jura:event-focus-cleared'));
}
const pinsVisible=()=>!!eventFocusIds||showPins;
// Atlas 19.1: first-time explorers should not mistake a blank radar for
// an empty Atlas. Begin with a small, honest selection of source categories,
// never fabricated item spawns. Restore every returning visitor's own choice,
// including an intentionally empty [] or the explicit 'all' preference.
const FIRST_VISIT_CATEGORIES=Object.freeze({
 '5-story':['vehicle'],
 '5-online':['landmark','transport','activity','collectible','shop'],
 '6':['office']
});
const PIN_PREF_KEY='jura101-visible-map-categories-v1';
const pinPrefs=loadStore(PIN_PREF_KEY,{});
const LEGACY_START={'6':['landmark','transport','food'],'5-story':['landmark','transport','nature','collectible']};
const legacyKey='jura-atlas-start-backup-v1';
const priorStart=loadStore(legacyKey,{});
const originalStart=priorStart&&typeof priorStart==='object'&&!Array.isArray(priorStart)?priorStart:{};
function restoredCategories(scope){
 const value=pinPrefs&&typeof pinPrefs==='object'&&!Array.isArray(pinPrefs)?pinPrefs[scope]:undefined;
 // The old renderer wrote every scope on first paint, even before any tap.
 const old=LEGACY_START[scope];
 if(!originalStart.checked&&old&&Array.isArray(value)&&value.length===old.length&&old.every(key=>value.includes(key))&&!Object.hasOwn(originalStart,scope)){
  originalStart[scope]=value;
  return new Set(FIRST_VISIT_CATEGORIES[scope]);
 }
 if(value==='all')return null;
 if(Array.isArray(value))return new Set(value.filter(key=>Object.prototype.hasOwnProperty.call(CATEGORIES,key)));
 return new Set(FIRST_VISIT_CATEGORIES[scope]||[]);
}
function savedCategoryMode(){
 if(!savedCategoryMode.previous&&!originalStart.checked){originalStart.checked=true;store(legacyKey,originalStart)}
 const next={};
 for(const scope of ['5-story','5-online','6'])next[scope]=active[scope]===null?'all':[...(active[scope]||[])];
 const serial=JSON.stringify(next);
 if(serial!==savedCategoryMode.previous){savedCategoryMode.previous=serial;store(PIN_PREF_KEY,next)}
}
let listOrder='name';let mode='story',game='5',showUnverified=true,datasets={'5':[],'6':[]},dataOrigins={'5':'Loading…','6':'Loading…'},active={'5-story':restoredCategories('5-story'),'5-online':restoredCategories('5-online'),'6':restoredCategories('6')},styles={'5':'radar','6':'day'},page=0,tab='Find',onlyUnfound=false,onlyFavorites=false,showPins=true,selected=null,addPinMode=false;
// Atlas 5.5 source feeds: only source-published JSON; source scopes keep Story/Online separate.
let sourceRecords={},sourceStates={},sourceEnabled=loadStore('jura55-source-visible',{story:true,vi:true,atms:false,pumps:false,buses:false,towers:false});
if(!sourceEnabled||typeof sourceEnabled!=='object'||Array.isArray(sourceEnabled))sourceEnabled={story:true,vi:true};
// Preserve explicit existing preferences; new provisional Story references follow the Story layer initially.
if(!Object.hasOwn(sourceEnabled,'story-extra'))sourceEnabled['story-extra']=sourceEnabled.story!==false;
let markerDensity='individual'; // Grouping removed in Atlas 6.1; all pins remain individually selectable.
let coordinateTarget=null;
let nearbyActive=false,nearbyLast=[],chooseRouteStartMode=false,pendingSourceReveal=new Set();
let deepLinkOpened=false;
let pendingPinCategory='user',packRecords=[],camera={x:0,y:0,z:1},canvas=$('atlasCanvas'),ctx=canvas.getContext('2d'),width=0,height=0,dpr=1,paintPending=false,hitRegions=[],tileStore=new Map(),tileAccess=0,tileRequests=0,tileUsed=new Set(),tilesLoaded=0,tilesErrors=0,lastNotice='',offlineStop=false,offlineBusy=false;
const MIN_Z=0,MAX_Z=5.2;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
function announce(s){lastNotice=s;$('mapStatus').textContent=s}
function toast(s){announce(s)}
function dataNotice(message){$('dataStatus').textContent=message;$('dataDot').classList.toggle('ready',!!datasets[game].length)}
function tagsFrom(v){return Array.isArray(v)?v.filter(t=>typeof t==='string').slice(0,30):[]}
function classify(tags,name){const t=tags.join(' ').toLowerCase(),n=name.toLowerCase();
 if(/transportation|#metro|#bus|#airport|#marina|railway|bridge|station|airport|tunnel|pier/.test(t+' '+n))return'transport';
 if(/restaurant|#food|#bar|#nightclub|cafe|diner/.test(t+' '+n))return'food';
 if(/#gas|#guns|#modshop|#supermarket|retail|service|pharmacy|shop|garage|store|bank/.test(t+' '+n))return'shop';
 if(/residential|hotel|#safehouse|housing|apartment/.test(t+' '+n))return'hotel';
 if(/natural|agriculture|mountain|lake|beach|river|forest|cave/.test(t+' '+n))return'nature';
 if(/leisure|entertainment|stadium|racetrack|arena|#tennis|#golf|recreation/.test(t+' '+n))return'leisure';
 if(/government|police|military|public/.test(t))return'government';
 if(/office|corporate/.test(t))return'office';
 if(/industrial|construction|factory|warehouse/.test(t))return'industry';
 if(/utilities|electric|power station|water tower/.test(t+' '+n))return'utility';
 if(/landmark|monument|religious/.test(t))return'landmark';
 return'other';
}
function normalize(input,g){const out=[];if(!input||typeof input!=='object')return out;
 const pairs=Array.isArray(input)?input.map(v=>[v.id,v]):Object.entries(input);
 for(const [key,v] of pairs){let name,x,y,tags,category;if(Array.isArray(v)){name=v[0];[x,y]=Array.isArray(v[1])?v[1]:[null,null];tags=tagsFrom(v[6]);category=classify(tags,String(name||''))}
 else if(v&&typeof v==='object'){name=v.name;x=v.x;y=v.y;tags=tagsFrom(v.tags);category=CATEGORIES[v.category]?v.category:classify(tags,String(name||''))}
 else continue;if(!Number.isFinite(x)||!Number.isFinite(y)||typeof name!=='string')continue;
 const id=String(key).startsWith('gtadb-')?String(key):'gtadb-'+g+'-'+key;
 const analysis=window.JuraLandmarks?.inspect(name,tags,g)||null;
 const specific=analysis?.category;
 const preserved=!!(v&&typeof v==='object'&&!Array.isArray(v)&&v.category&&CATEGORIES[v.category]);
 if(!preserved&&specific&&CATEGORIES[specific])category=specific;
 out.push({id,game:g,markerColor:Array.isArray(v)&&typeof v[7]==='string'&&/^[0-9a-fA-F]{6}$/.test(v[7])?'#'+v[7]:typeof v?.markerColor==='string'&&/^#[0-9a-fA-F]{6}$/.test(v.markerColor)?v.markerColor:null,realWorld:Array.isArray(v)&&Array.isArray(v[4])&&v[4].length===2&&v[4].every(Number.isFinite)?v[4]:null,name:name.slice(0,180),address:Array.isArray(v)?String(v[3]||'').slice(0,220):String(v.address||'').slice(0,220),x,y,category,tags,
    uncertain:!!analysis?.uncertain||g==='6',confidence:analysis?.confidence||(g==='6'?'provisional':'mapped'),
    evidence:analysis?.evidence||'GTADB',detail:analysis?.detail||'',landmarkId:String(key).replace(/^gtadb-[56]-/,''),
    source:'GTADB.org + contributors · CC BY 4.0'});
 }
 out.sort((a,b)=>a.name.localeCompare(b.name));return out;
}
function maybeOpenDeepLink(){
 if(deepLinkOpened)return;
 const id=new URLSearchParams(location.search).get('place');
 if(!id||!/^[-a-zA-Z0-9_]{1,110}$/.test(id))return;
 const target=records().find(r=>r.id===id);
 if(target){deepLinkOpened=true;choosePlace(target)}
}
function routeScope(){return game==='6'?'6':mode==='online'?'online':'5'}
function doneKey(r){return game==='5'&&mode==='online'?'online:'+r.id:r.id}
const CHECKSET={'Spaceship Part':'story-spaceship-parts','Letter Scrap':'story-letter-scraps','Nuclear Waste':'story-nuclear-waste','Stunt Jump':'story-stunt-jumps','Under the Bridge':'story-under-bridges','Knife Flight':'story-knife-flights','Epsilon Tract':'story-epsilon-tracts'};
function syncedChecklist(r,done){if(r.sourceId!=='story'||mode!=='story'||!Number.isInteger(r.collectionSlot))return;const set=CHECKSET[r.collectionType];if(!set)return;try{const key='team-jura-checklist-v54';const raw=loadStore(key,{schema:1,checked:{}}),checked=raw.checked&&typeof raw.checked==='object'?raw.checked:{};const slot=set+':'+r.collectionSlot;if(done)checked[slot]=true;else delete checked[slot];localStorage.setItem(key,JSON.stringify({...raw,schema:1,checked,updated:new Date().toISOString()}))}catch{}}
// Activity-only content is not shared between the different GTA games.
// The underlying geography may be shared, but Online events never become Story collectibles.
const ONLINE_ONLY_CONTENT=/(?:\bghosts? exposed\b|\bjack[ -]?o[’']?lanterns?\b|\bpumpkin(s)?\b|\bstreet dealers?\b|\bgun van\b|\bexotic exports?\b|\bgun van stock\b|\bcayo perico\b|\bsimeon requested\b|\bsignal jammers?\b|\bplaying cards\b|\bld organics\b|\bsnowmen\b|\bshipwreck chest\b|\bhidden caches\b)/i;
function storyPermitted(r){
 if(r.scope==='online'||r.mode==='online')return false;
 if(typeof r.activityId==='string'&&window.JuraConditions?.BY_ID?.[r.activityId]?.mode!=='story')return false;
 return !ONLINE_ONLY_CONTENT.test([r.name,r.collectionType||'',...(r.tags||[])].join(' '));
}
// Keep a single visible record per stable source ID, without treating distinct
// activities or buildings sharing an address/coordinate as duplicates.
// Scope first: Story and Online are independent contexts even if IDs coincide.
function uniqueSourceIds(rows){
 const seen=new Set(),out=[];
 for(const row of rows){
  const id=typeof row?.id==='string'?row.id.trim():'';
  if(id&&seen.has(id))continue;
  if(id)seen.add(id);
  if(row)out.push(row);
 }
 return out;
}
let seasonalPoints=[],seasonalLoad='loading';
function parseSeasonalPoints(pack){
 if(pack?.schema!==1||pack.license!=='GPL-3.0'||pack.sourceBlob!=='8d8a39a7ec3d04a83f4683cefaf0c5c6ca8c44e4')throw Error('Seasonal source mismatch');
 const seen=new Set(),out=[];
 for(const [activityId,total,title] of [['snowmen',25,'Snowman'],['pumpkins',200,'Jack O’Lantern'],['yeti-clues',5,'Yeti clue']]){
  const entries=pack.groups?.[activityId];
  // Gracefully retain older cached packs; reject malformed newly supplied groups.
  if(activityId==='yeti-clues'&&entries===undefined)continue;
  if(!Array.isArray(entries)||entries.length!==total)throw Error('Seasonal count mismatch');
  entries.forEach((xyz,i)=>{
   if(!Array.isArray(xyz)||xyz.length!==3||!xyz.every(Number.isFinite))throw Error('Invalid XYZ');
   const [x,y,z]=xyz,key=x+','+y;
   if(seen.has(key)||Math.abs(x)>9000||Math.abs(y)>9000||Math.abs(z)>2000)throw Error('Invalid position');
   seen.add(key);
   const coords=xyz.map(n=>n.toFixed(2)).join(', ');
   out.push({id:'atlas-season-'+activityId+'-'+(i+1),game:'5',scope:'online',category:'collectible',activityId,x,y,z,uncertain:true,name:title+' · '+(i+1),address:'XYZ '+coords,detail:'XYZ '+coords+' · Community reference. Source order only. Check seasonal availability.',source:'UltimateMenu contributors · GPL-3.0',sourceUrl:'./data/atlas-seasonal-points.json',tags:[activityId,'seasonal']});
  });
 }
 return out;
}
async function loadSeasonalPoints(){
 seasonalLoad='loading';
 try{
  const response=await fetch('./data/atlas-seasonal-points.json?winter=20261231');
  if(!response.ok)throw Error('Locations unavailable');
  seasonalPoints=parseSeasonalPoints(await response.json());
  seasonalLoad='loaded';
 }catch{seasonalLoad='failed'}
 if(game==='5'&&mode==='online'){
  render();
  if(new URLSearchParams(location.search).get('seasonal-clues')==='yeti'&&seasonalPoints.some(r=>r.activityId==='yeti-clues'))setOnlineLayers(['collection-type:yeti-clues'],true,true);
 }
}
const extraSeasonalRows=Object.entries({"peyote":[["online-peyote-001",171.4769,-1925.586],["online-peyote-002",-234.541,-1516.663],["online-peyote-003",-213.5869,6455.24],["online-peyote-004",327.064,6430.808],["online-peyote-005",2268.018,4597.53],["online-peyote-006",3102.362,6034.412],["online-peyote-007",-35.2434,2868.4],["online-peyote-008",1733.005,3850.126],["online-peyote-009",340.023,3565.621],["online-peyote-010",-1858.733,4806.635],["online-peyote-011",490.588,5530.081],["online-peyote-012",-2792.443,1432.48],["online-peyote-013",-2999.09,769.195],["online-peyote-014",-855.473,572.053],["online-peyote-015",1021.663,2910.82],["online-peyote-016",-3078.123,3202.819],["online-peyote-017",-1557.408,2581.642],["online-peyote-018",2578.658,5548.083],["online-peyote-019",2573.032,1250.679],["online-peyote-020",-922.265,4583.207],["online-peyote-021",2820.144,-759.318],["online-peyote-022",2385.41,3335.046],["online-peyote-023",-1275.095,1895.234],["online-peyote-024",1545.851,1685.537],["online-peyote-025",727.608,-235.347],["online-peyote-026",-111.254,-413.31],["online-peyote-027",-1881.692,-607.578],["online-peyote-028",1071.716,-686.215],["online-peyote-029",2066.84,1940.29],["online-peyote-030",1614.594,6611.073],["online-peyote-031",-1179.712,3854.412],["online-peyote-032",2940.191,2745.018],["online-peyote-033",1288.918,-1059.638],["online-peyote-034",-1678.225,357.721],["online-peyote-035",-778.6017,117.243],["online-peyote-036",-794.2935,-727.5123],["online-peyote-037",330.147,440.902],["online-peyote-038",-1314.857,-424.843],["online-peyote-039",224.4638,49.089],["online-peyote-040",1276.405,-1720.52],["online-peyote-041",-960.924,-2034.23],["online-peyote-042",-838.726,-1216.943],["online-peyote-043",2029.585,498.1133],["online-peyote-044",2764.432,-1600.286],["online-peyote-045",1498.68,-2722.499],["online-peyote-046",217.1979,-980.8727],["online-peyote-047",686.64,-1109.484],["online-peyote-048",-220.848,1006.557],["online-peyote-049",493.725,1439.799],["online-peyote-050",-995.688,6258.749],["online-peyote-051",-2871.632,2605.268],["online-peyote-052",56.2666,7365.265],["online-peyote-053",-2861.12,3900.557],["online-peyote-054",-1588.691,5312.984],["online-peyote-055",475.3864,6946.059],["online-peyote-056",2453.258,6692.051],["online-peyote-057",4235.621,4105.97],["online-peyote-058",-138.1969,4060.704],["online-peyote-059",3395.229,2252.51],["online-peyote-060",2946.109,812.0292],["online-peyote-061",3194.644,-356.9405],["online-peyote-062",-1745.945,-1277.373],["online-peyote-063",-3320.881,1335.263],["online-peyote-064",2183.961,-2714.103],["online-peyote-065",-169.7448,-2890.406],["online-peyote-066",-164.6574,-2309.281],["online-peyote-067",618.835,-2192.552],["online-peyote-068",649.5286,-3232.574],["online-peyote-069",-3078.018,-104.2799],["online-peyote-070",-2205.006,-681.4622],["online-peyote-071",825.2657,-2790.566],["online-peyote-072",3415.271,5253.468],["online-peyote-073",1219.192,4119.479],["online-peyote-074",-1014.588,-1707.169],["online-peyote-075",1674.983,5141.897],["online-peyote-076",-21.0273,-1424.168]],"ghosts-exposed":[["ghosts-exposed-2026-01",-134,6559],["ghosts-exposed-2026-02",115,-1280],["ghosts-exposed-2026-03",1903,4914],["ghosts-exposed-2026-04",-401,-2336],["ghosts-exposed-2026-05",3439,5162],["ghosts-exposed-2026-06",944,-2224],["ghosts-exposed-2026-07",255,3168],["ghosts-exposed-2026-08",-589,-719],["ghosts-exposed-2026-09",-1577,2094],["ghosts-exposed-2026-10",-1605,5245]],"ufo":[["1",-983.0557,6242.934],["2",759.73,7392.77],["3",451.1,5571.43],["4",3431.02,5174.17],["5",-1005.79,4852],["6",2489.052,3759.906],["7",2047.26,2948.65],["8",-2399.7,2740.85],["9",150.86,2290.67],["10",1377.52,2182.52],["11",-99.2962,1910.271],["12",2722.53,1540.781],["13",-417.31,1153.42],["14",1664.93,-27.97],["15",748.13,1187.96],["16",-2302.893,218.3809],["17",2500.61,-383.81],["18",-75.1,-819.01],["19",44.14,213.47],["20",131.26,-636.26],["21",-197.69,-740.22],["22",472.29,-100.08],["23",-1685.41,-1136.18],["24",198.0263,-935.7628],["25",-915.6,-2519.98],["26",-472.16,-1445.08]]}).flatMap(([activityId,points])=>points.map(([key,x,y],i)=>({id:'atlas-season-'+activityId+'-'+key,game:'5',scope:'online',category:'collectible',activityId,x,y,uncertain:true,name:({'peyote':'Online peyote plant','ghosts-exposed':'Ghost sighting','ufo':'UFO sighting'})[activityId]+' #'+(i+1),source:activityId==='ufo'?'GTA Boss · community reference':'GTADB · community reference',sourceUrl:activityId==='ufo'?'https://www.gtaboss.gg/gta-5-online/collectibles/ufos':'https://gtadb.net/gta-online-map/'+(activityId==='peyote'?'peyote-plants/':'ghosts-exposed-2026/'),detail:'Seasonal reference. Event currently inactive or unconfirmed. Check Rockstar availability before visiting.'})));
function seasonalPreview(r){
 return game==='5'&&mode==='online'&&r.id?.startsWith('atlas-season-')&&isOnlineCleanView()&&onlineSelectedLayers.has('collection-type:'+r.activityId);
}
function seasonalControls(group,query){
 if(seasonalLoad==='failed'){group.append(btn('Retry seasonal locations',()=>{loadSeasonalPoints();renderLegend()}));return}
 for(const [key,label] of [['snowmen','Snowmen'],['pumpkins','Jack O’Lanterns'],['yeti-clues','Yeti clues']]){
  if(query&&!(label+' '+key+' seasonal').toLowerCase().includes(query))continue;
  const n=seasonalPoints.filter(r=>r.activityId===key).length;
  if(!n)continue;
  const layer='collection-type:'+key,on=isOnlineCleanView()&&onlineSelectedLayers.has(layer);
  const row=quickLegendRow(key,label,n+' mapped · seasonal preview',on,()=>setOnlineLayers([layer],!on),()=>setOnlineLayers([layer],true,true),gameplayGlyphColor(key));
  row.dataset.legendKey='collection-type:'+key;
  row.lastElementChild.textContent='Only';
  row.lastElementChild.setAttribute('aria-label','Show only '+label);
  group.append(row);
 }
 if(!query&&seasonalPoints.length){
  const note=document.createElement('small');note.className='hint';note.textContent='Seasonal previews show reported locations even when events are inactive. ';
  const link=document.createElement('a');link.href='./data/atlas-seasonal-points.json';link.textContent='UltimateMenu · XYZ and GPL-3.0';note.append(link);group.append(note);
 }
}
// Online reference coordinates. Stable IDs are independent of Story and daily selections.
const onlinePropertyKeys={"executive-offices":"ceo-offices","mc-clubhouses":"clubhouses-business","facilities":"facilities-business","bunkers":"bunkers-business","special-cargo-warehouses":"cargo-warehouses","vehicle-warehouses":"vehicle-warehouses","nightclubs":"nightclubs-business","hangars":"hangars-business","cocaine-lockups":"mc-business","meth-labs":"mc-business","counterfeit-cash-factories":"mc-business","weed-farms":"mc-business","document-forgery-offices":"mc-business","arcades":"arcades-business","auto-shops":"auto-shops-business","agencies":"agencies-business","salvage-yards":"salvage-yards","bail-offices":"bail-offices"};
const onlineSetNames={"ld-organics":"LD Organics","playing-cards":"Playing cards","action-figures":"Action figures","signal-jammers":"Signal jammers","movie-props":"Movie props","media-sticks":"Media stick locations","radio-antennas":"Radio antennas","lucky-golden-clovers":"Lucky & golden clovers","yuanbao":"Yuanbao · gold ingots","treasure-hunt":"Treasure hunt clues","stunt-jumps":"Stunt jumps"};
const onlineGuides={
 'lucky-golden-clovers':['Seasonal · dates unconfirmed','St. Patrick’s event. Pop 25 lucky balloons. One golden balloon appears at a time across 25 possible sites, changing every 48 minutes. Combined references only.'],
 yuanbao:['Seasonal · dates unconfirmed','Lunar New Year gold ingots. During the event, collect all 36 in Freemode.'],
 'radio-antennas':['Archived · repairs ended','Still Slipping Los Santos radio transmitters. The 10 repairs ended in December 2020. No current pickup.'],
 'signal-jammers':['Freemode · one-time','Look high on roofs and towers for blinking boxes. Destroy all 50 to unlock Avi as a Casino Heist hacker.'],
 'action-figures':['Freemode · one-time','Check the comic store message. Collect 98 to reveal the final two figures.'],
 'treasure-hunt':['Email required','Open the photo clue in your in-game email. Search its marked area before following the next clues.'],
 'movie-props':['Contact required','Visit Solomon’s office after his message. Seven props are fixed. The last three are vehicle encounters.'],
 'media-sticks':['Access varies','Some locations require property or event access. Several search areas may lead to the same stick.'],
 'playing-cards':['Freemode · one-time','Collect all 54 cards. Check tables and counters, including inside buildings.'],
 'ld-organics':['Freemode · one-time','Search for 100 small LD Organics packages. Some are above street level.']
};
const onlineReferenceRows=Object.entries({"ld-organics":[[-1002.254,130.075,"Rockford Hills"],[-1504.595,-36.351,"Richman"],[-1677.41,-443.6646,"Del Perro"],[-842.328,-345.95,"Rockford Hills"],[-430.64,288.196,"West Vinewood"],[1575.068,-1732.029,"El Burro Heights"],[-2038.497,539.83,"Banham Canyon"],[-2973.772,20.3182,"Pacific Bluffs"],[-3235.982,1104.414,"Chumash"],[-2719.5083,1511.1948,"Banham Canyon"],[-1875.84,2027.968,"Tongva Hills"],[-1596.847,3054.303,"Fort Zancudo"],[1740.868,3327.709,"Grand Senora Desert"],[1323.174,3008.294,"Grand Senora Desert"],[1766.628,3916.891,"Sandy Shores"],[2704.12,3521.006,"San Chianski Mountain Range"],[3608.93,3625.699,"Humane Labs and Research"],[2141.796,4790.276,"Grapeseed"],[439.911,6455.761,"Mount Chiliad"],[1444.224,6331.349,"Mount Chiliad"],[-581.923,5368.024,"Paleto Forest"],[497.611,5606.312,"Mount Chiliad"],[1384.78,4288.897,"Galilee"],[712.585,4111.207,"Alamo Sea"],[325.916,4429.151,"Mount Chiliad"],[-214.4409,3601.96,"Mount Josiah"],[66.001,3760.242,"Stab City"],[98.651,3601.149,"Stab City"],[-1147.729,4949.988,"Chiliad Mountain State Wilderness"],[-2511.306,3613.96,"North Chumash"],[-1936.931,3329.973,"Fort Zancudo"],[2497.993,-429.74,"N.O.O.S.E"],[3818.776,4488.587,"San Chianski Mountain Range"],[96.5449,-255.7652,"Alta"],[-1393.931,-1445.899,"Vespucci Beach"],[-929.642,-746.513,"Little Seoul"],[154.263,1098.689,"Vinewood Hills"],[2982.726,6368.5,"Pacific Ocean"],[-512.5049,-1626.817,"La Puerta"],[-56.232,80.423,"West Vinewood"],[431.973,-2910.015,"Elysian Island"],[664.98,1284.782,"Galileo Park"],[-452.9,1079.414,"Galileo Observatory"],[-196.239,-2354.753,"Banning"],[248.439,128.028,"Downtown Vinewood"],[2661.16,1640.974,"Palmer-Taylor Power Station"],[1668.438,-26.473,"Land Act Dam"],[-37.931,1937.999,"Grand Senora Desert"],[-1591.535,801.656,"Richman Glen"],[2193.213,5593.691,"Mount Chiliad"],[1641.563,2656.195,"Bolingbroke Penitentiary"],[-1608.398,5262.396,"Paleto Cove"],[-937.037,-1044.216,"Vespucci Canals"],[-2200.313,4237.116,"North Chumash"],[-1263.321,-367.5901,"Rockford Hills"],[1018.407,2457.103,"Redwood Lights Track"],[-3091.239,660.393,"Banham Canyon"],[-193.708,793.051,"Vinewood Hills"],[987.808,-105.7523,"East Vinewood"],[-927.8402,-2934.034,"Los Santos International Airport"],[-1640.297,-3165.138,"Los Santos International Airport"],[-1011.272,-1491.967,"La Puerta"],[343.7568,946.6004,"Baytree Canyon"],[750.829,196.948,"Vinewood Hills"],[-331.626,6285.987,"Paleto Bay"],[-311.981,-1626.432,"La Puerta"],[819.625,-796.649,"La Mesa"],[132.977,-576.783,"Pillbox Hill"],[-1442.642,567.622,"Vinewood Hills"],[-363.567,572.64,"Vinewood Hills"],[-763.812,705.641,"Vinewood Hills"],[1902.373,572.778,"Tataviam Mountains"],[-672.715,59.853,"West Vinewood"],[43.7134,2791.532,"Grand Senora Desert"],[1220.985,1902.975,"Grand Senora Desert"],[2517.942,2615.929,"Ron Alternates Wind Farm"],[3455.177,5510.634,"Pacific Ocean"],[1500.862,-2513.839,"El Burro Heights"],[1467.102,1096.74,"Vinewood Hills"],[545.206,2880.917,"Grand Senora Desert"],[2612.129,2782.483,"Davis Quartz"],[-14.178,6491.451,"Paleto Bay"],[-788.846,-2086.048,"Los Santos International Airport"],[981.079,-2583.384,"Cypress Flats"],[964.371,-1811.011,"La Mesa"],[511.737,-1335.028,"La Mesa"],[-69.0361,-1229.77,"Strawberry"],[202.812,-1758.72,"Davis"],[-328.378,-1372.415,"Strawberry"],[-1635.991,-1031.127,"Del Perro Beach"],[955.454,73.628,"Vinewood Racetrack"],[265.722,-1335.354,"Strawberry"],[-1033.097,-825.029,"Vespucci Canals"],[-592.9804,-875.5658,"Little Seoul"],[-246.484,-786.507,"Pillbox Hill"],[479.364,-574.451,"Textile City"],[1098.204,-1528.952,"La Mesa"],[580.785,-2284.23,"Cypress Flats"],[-295.973,-308.098,"Burton"],[-117.05,-1025.36,"Pillbox Hill"]],"playing-cards":[[810.6056,-2978.741,"Terminal"],[827.5513,-2158.744,"Cypress Flats"],[990.0786,-1800.391,"La Mesa"],[1326.449,-1651.263,"El Burro Heights"],[1131.428,-982.0297,"Murrieta Heights"],[1159.144,-316.5876,"Mirror Park"],[549.4841,-189.3053,"Hawick"],[253.2056,215.9778,"Downtown Vinewood"],[-103.14,369.008,"West Vinewood"],[-408.2484,585.783,"Vinewood Hills"],[-167.8387,-297.1122,"Burton"],[183.3252,-685.2661,"Pillbox Hill"],[10.8264,-1101.157,"Pillbox Hill"],[120.38,-1297.669,"Strawberry"],[202.2747,-1645.225,"Davis"],[-73.2829,-2005.476,"Davis"],[-1028.083,-2746.936,"Los Santos International Airport"],[-538.5779,-1278.542,"Little Seoul"],[-1203.725,-1558.866,"Vespucci Beach"],[-1287.689,-1118.818,"Vespucci"],[-1840.641,-1235.319,"Del Perro Beach"],[-1154.201,-527.2959,"Richards Majestic"],[-1166.183,-233.9277,"Rockford Hills"],[-970.7493,104.3396,"Rockford Hills"],[-1512.08,-103.625,"Richman"],[-3048.193,585.2986,"Banham Canyon"],[-3149.707,1115.83,"Chumash"],[-1829.428,798.4049,"Richman Glen"],[-428.6815,1213.905,"Galileo Observatory"],[1487.846,1129.2,"Vinewood Hills"],[2565.326,296.8703,"Tataviam Mountains"],[2341.807,2571.737,"Ron Alternates Wind Farm"],[1992.183,3046.28,"Grand Senora Desert"],[2747.322,3465.12,"San Chianski Mountain Range"],[1690.043,3589.014,"Sandy Shores"],[900.0845,3558.156,"Grand Senora Desert"],[79.293,3704.578,"Stab City"],[188.1851,3076.332,"Grand Senora Desert"],[729.9886,2514.713,"Grand Senora Desert"],[-288.0628,2545.21,"Great Chaparral"],[-1103.659,2714.689,"Zancudo River"],[-2305.538,3387.973,"North Chumash"],[-1581.86,5204.295,"Paleto Cove"],[-748.9897,5599.534,"Paleto Forest"],[-282.6689,6226.274,"Paleto Bay"],[99.959,6619.539,"Paleto Bay"],[1876.975,6410.034,"Mount Chiliad"],[2937.738,5325.846,"Mount Gordo"],[3687.914,4569.073,"San Chianski Mountain Range"],[2695.272,4324.496,"Grapeseed"],[2121.146,4784.687,"Grapeseed"],[1707.556,4921.021,"Grapeseed"],[727.153,4189.818,"Alamo Sea"],[-522.632,4193.459,"Raton Canyon"]],"action-figures":[[-928.683,-2938.691,"Los Santos International Airport"],[-886.554,-2096.579,"Los Santos International Airport"],[-55.3785,-2519.755,"Elysian Island"],[153.845,-3077.341,"Elysian Island"],[483.4,-3110.621,"Elysian Island"],[1243.588,-2572.136,"El Burro Heights"],[1497.202,-2133.147,"El Burro Heights"],[874.8454,-2163.998,"Cypress Flats"],[367.684,-2113.475,"Rancho"],[-43.6983,-1747.961,"Davis"],[-66.231,-1451.825,"Chamberlain Hills"],[379.535,-1509.398,"Rancho"],[173.324,-1208.43,"Strawberry"],[462.664,-765.675,"Textile City"],[656.9,-1046.931,"La Mesa"],[679.009,-1522.824,"La Mesa"],[1207.701,-1479.537,"El Burro Heights"],[1136.355,-666.404,"Mirror Park"],[987.982,-136.863,"East Vinewood"],[621.365,-409.254,"East Vinewood"],[172.1275,-564.1393,"Downtown"],[-293.486,-342.485,"Rockford Hills"],[-180.059,-631.866,"Pillbox Hill"],[-107.722,-856.981,"Pillbox Hill"],[-710.626,-905.881,"Little Seoul"],[-908.9565,-1148.917,"Vespucci Canals"],[-1211.932,-959.965,"Vespucci Canals"],[-1350.785,-1547.089,"Vespucci Beach"],[-1647.926,-1094.716,"Del Perro Beach"],[-1905.566,-709.6311,"Del Perro Beach"],[-1719.602,-232.886,"Pacific Bluffs"],[-1545.826,-449.397,"Del Perro"],[-1050.513,-522.612,"Richards Majestic"],[-485.4648,-54.441,"Burton"],[219.811,97.162,"Downtown Vinewood"],[-141.1536,234.8366,"West Vinewood"],[-507.032,393.905,"West Vinewood"],[-1023.899,190.912,"Rockford Hills"],[-1462.089,182.089,"Richman"],[-988.92,-102.669,"Rockford Hills"],[-2237.557,249.282,"Pacific Bluffs"],[-1806.68,427.6159,"Richman"],[-1501.96,814.071,"Richman Glen"],[-769.346,877.307,"Vinewood Hills"],[-90.151,939.849,"Vinewood Hills"],[86.997,812.619,"Vinewood Hills"],[660.57,549.947,"Vinewood Hills"],[693.306,1200.583,"Galileo Park"],[1413.963,1162.483,"Vinewood Hills"],[1667.377,0.119,"Land Act Dam"],[2500.654,-389.482,"N.O.O.S.E"],[2548.713,385.386,"Tataviam Mountains"],[2618.411,1692.395,"Palmer-Taylor Power Station"],[1408.045,2157.34,"Grand Senora Desert"],[852.846,2166.327,"Redwood Lights Track"],[-57.784,1939.74,"Grand Senora Desert"],[-440.796,1596.48,"Vinewood Hills"],[-600.813,2088.011,"Great Chaparral"],[-1513.54,1517.184,"Tongva Valley"],[-3019.793,41.9486,"Pacific Bluffs"],[-2958.706,386.41,"Banham Canyon"],[-3243.858,996.179,"Chumash"],[-2557.405,2315.502,"Lago Zancudo"],[-1894.554,2043.517,"Tongva Hills"],[-1280.407,2549.743,"Great Chaparral"],[-299.634,2847.173,"Great Chaparral"],[387.9323,2570.408,"Harmony"],[1189.579,2641.222,"Grand Senora Desert"],[1848.131,2700.702,"Bolingbroke Penitentiary"],[1702.9,3291,"Grand Senora Desert"],[1886.644,3913.758,"Sandy Shores"],[1389.886,3608.834,"Sandy Shores"],[543.476,3074.79,"Grand Senora Desert"],[63.999,3683.868,"Stab City"],[-1648.058,3018.313,"Fort Zancudo"],[-2171.406,3441.188,"Fort Zancudo"],[-2185.939,4249.814,"North Chumash"],[-2169.277,5192.986,"Paleto Cove"],[-688.668,5829.006,"Paleto Forest"],[-551.3712,5330.728,"Mount Chiliad"],[-1120.2,4977.292,"Chiliad Mountain State Wilderness"],[-262.339,4729.229,"Mount Chiliad"],[457.198,5573.861,"Mount Chiliad"],[-311.701,6315.024,"Paleto Bay"],[177.674,6394.054,"Mount Chiliad"],[1310.683,6545.917,"Mount Chiliad"],[1540.435,6323.453,"Mount Chiliad"],[2221.858,5612.785,"Mount Chiliad"],[1714.573,4790.844,"Grapeseed"],[1297.977,4306.744,"Galilee"],[2416.942,4994.557,"Grapeseed"],[3306.444,5194.742,"Mount Gordo"],[3799.76,4473.048,"San Chianski Mountain Range"],[2936.323,4620.483,"San Chianski Mountain Range"],[2725.806,4142.14,"Grapeseed"],[2487.128,3759.327,"Sandy Shores"],[3514.655,3754.687,"Humane Labs and Research"],[2634.972,2931.061,"Davis Quartz"],[2399.505,3062.746,"Grand Senora Desert"],[2394.721,3062.689,"Grand Senora Desert"]],"signal-jammers":[[1006.372,-2881.68,"Terminal"],[1609.791,-2243.767,"El Burro Heights"],[552.132,-2221.853,"Cypress Flats"],[-260.4421,-2411.807,"Elysian Island"],[-980.242,-2637.703,"Los Santos International Airport"],[-279.9081,-1915.608,"Maze Bank Arena"],[-688.195,-1399.329,"La Puerta"],[0.088,-1002.404,"Pillbox Hill"],[394.3919,-1402.144,"Strawberry"],[1120.696,-1539.165,"El Burro Heights"],[793.878,-717.299,"La Mesa"],[-168.3,-590.153,"Pillbox Hill"],[-1237.121,-850.4969,"Vespucci Canals"],[-1661.01,-1126.742,"Del Perro Beach"],[-1298.343,-435.8369,"Richards Majestic"],[-548.5471,-197.9911,"Burton"],[-667.25,228.545,"West Vinewood"],[234.2919,220.771,"Downtown Vinewood"],[470.5569,-105.049,"Hawick"],[1660.663,-28.07,"Land Act Dam"],[682.561,567.5302,"Vinewood Hills"],[758.539,1273.687,"Galileo Park"],[-417.424,1153.143,"Galileo Observatory"],[-1272.732,317.9532,"GWC and Golfing Society"],[-2276.484,335.0941,"Pacific Bluffs"],[-3079.258,768.5189,"Banham Canyon"],[-1873.49,2058.357,"Tongva Hills"],[-2359.338,3246.831,"Fort Zancudo"],[-2191.856,4292.408,"North Chumash"],[-1005.848,4852.147,"Chiliad Mountain State Wilderness"],[-508.6141,4426.661,"Cassidy Creek"],[450.475,5581.514,"Mount Chiliad"],[-104.417,6227.278,"Paleto Bay"],[1607.501,6437.315,"Mount Chiliad"],[2792.933,5993.922,"Mount Gordo"],[3303.901,5169.792,"Mount Gordo"],[1720.613,4822.467,"Grapeseed"],[720.14,4097.634,"Alamo Sea"],[2902.552,4324.699,"San Chianski Mountain Range"],[3555.018,3684.98,"Humane Labs and Research"],[2752.113,3472.779,"San Chianski Mountain Range"],[1869.022,3714.435,"Sandy Shores"],[-306.627,2824.859,"Great Chaparral"],[754.647,2584.067,"Grand Senora Desert"],[1242.471,1876.068,"Grand Senora Desert"],[1693.732,2656.602,"Bolingbroke Penitentiary"],[2122.46,1750.886,"Ron Alternates Wind Farm"],[2722.561,1538.103,"Palmer-Taylor Power Station"],[2581.047,461.9421,"Tataviam Mountains"],[2455.134,-382.585,"N.O.O.S.E"]],"movie-props":[[94.202,-1294.965,"Strawberry"],[-1010.051,-502.175,"Rockford Hills"],[2517.254,3789.326,"Sandy Shores"],[-2349.036,3270.785,"Fort Zancudo"],[976.4603,56.0489,"Vinewood Racetrack"],[-41.795,2873.231,"Grand Senora Desert"],[-1169.573,4926.988,"Chiliad Mountain State Wilderness"],[-667.25,80.216,"West Vinewood"],[-290.654,6303.431,"Paleto Bay"],[744.011,-971.328,"La Mesa"]],"media-sticks":[[955.8713,48.9292,"Vinewood Racetrack"],[780.2884,-1865.5495,"Cypress Flats"],[-245.64,6210.96,"Paleto Bay"],[1695.85,4783.85,"Grapeseed"],[-115.17,-1771.64,"Davis"],[-601.11,280.47,"West Vinewood"],[-1269.72,-304.09,"Rockford Hills"],[758.46,-814.57,"La Mesa"],[756.989,-1332.463,"La Mesa"],[345.2846,-977.7734,"Mission Row"],[-120.798,-1260.488,"Strawberry"],[5.667,221.309,"West Vinewood"],[871.312,-2099.551,"Cypress Flats"],[-676.6141,-2458.2104,"Los Santos International Airport"],[195.416,-3167.381,"Elysian Island"],[371.0099,252.2451,"Downtown Vinewood"],[-1285.0198,-652.3701,"Del Perro"],[-1174.5742,-1153.4714,"Vespucci Canals"],[388.3036,-74.6683,"Hawick"],[-1016.5347,-413.186,"Rockford Hills"],[-589.4908,-707.4646,"Little Seoul"],[-1039.0834,-756.4792,"Vespucci Canals"],[-55.6908,-1089.542,"Pillbox Hill"],[77.626,-1946.111,"Davis"],[-435.913,1058.663,"Galileo Observatory"],[-67.077,-806.703,"Pillbox Hill"],[-1636.231,-1091.961,"Del Perro Beach"],[-53.77,-1115.73,"Pillbox Hill"],[104.14,-1939.56,"Davis"],[-434.43,1091.54,"Galileo Observatory"],[-75.23,-819.03,"Pillbox Hill"],[-1636.15,-1072.23,"Del Perro Beach"],[757.7598,-1845.7675,"Cypress Flats"],[25.73371,521.6043,"Vinewood Hills"],[-861.0848,-230.468,"Rockford Hills"]],"radio-antennas":[[840.4124,-2296.064,"Cypress Flats"],[-1186.4731,-1553.2031,"Vespucci Beach"],[-2213.2869,339.2527,"Pacific Bluffs"],[-148.4143,-122.9033,"Burton"],[770.4557,1274.4626,"Galileo Park"],[717.369,2584.4082,"Grand Senora Desert"],[1942.9673,3796.9075,"Sandy Shores"],[2676.175,4573.0244,"San Chianski Mountain Range"],[442.607,5561.1074,"Mount Chiliad"],[-369.7845,6107.0054,"Paleto Bay"]],"lucky-golden-clovers":[[-170.894,6467.136,"Paleto Bay"],[1945.482,4660.073,"Grapeseed"],[2237.1494,5604.7593,"Mount Chiliad"],[-1042.996,4910.542,"Chiliad Mountain State Wilderness"],[-1592.181,2790.916,"Fort Zancudo"],[-2974.886,390.944,"Banham Canyon"],[2565.692,2618.218,"Davis Quartz"],[899.078,3617.451,"Alamo Sea"],[-262.125,2195.476,"Great Chaparral"],[1428.609,1141.87,"Vinewood Hills"],[1171.7339,-440.8624,"Mirror Park"],[-1702.923,-1089.984,"Del Perro Beach"],[-175.132,970.152,"Vinewood Hills"],[-1006.209,236.567,"Rockford Hills"],[48.41,-263.682,"Alta"],[1156.125,-1668.12,"El Burro Heights"],[368.398,-2006.965,"Rancho"],[272.907,-1204.327,"Strawberry"],[-993.914,-568.652,"Little Seoul"],[-959.197,-2763.485,"Los Santos International Airport"],[-1506.016,1500.528,"Tongva Valley"],[2568.6936,306.7221,"Tataviam Mountains"],[414.393,5572.641,"Mount Chiliad"],[-887.416,-1158.412,"Vespucci Canals"],[1552.086,2187.34,"Grand Senora Desert"],[1236.093,1753.9657,"Grand Senora Desert"],[-3129.5974,1112.5712,"Chumash"],[-668.2906,5723.7715,"Paleto Forest"],[1593.4045,6453.2725,"Mount Chiliad"],[3816.9558,4445.6304,"San Chianski Mountain Range"],[67.1863,3652.909,"Stab City"],[1967.4757,3856.368,"Sandy Shores"],[1141.6765,2668.195,"Grand Senora Desert"],[-1706.739,4781.21,"Chiliad Mountain State Wilderness"],[-1578.8783,2100.7656,"Tongva Hills"],[-157.812,1473.425,"Vinewood Hills"],[2480.62,4966.505,"Grapeseed"],[705.8001,-304.1589,"East Vinewood"],[-854.017,748.765,"Vinewood Hills"],[-1179.512,-1673.03,"Vespucci Beach"],[-63.3357,-1331.9197,"Strawberry"],[-1546.841,102.603,"Richman"],[747.0002,1187.3977,"Galileo Park"],[1142.0527,-976.3372,"Murrieta Heights"],[-654.844,-925.55,"Little Seoul"],[865.8242,-2350.4778,"Cypress Flats"],[-241.008,247.402,"West Vinewood"],[778.358,4167.883,"Alamo Sea"],[-2313.98,423.516,"Pacific Bluffs"],[733.088,238.051,"Vinewood Hills"]],"yuanbao":[[-1120.689,-3422.574,"Los Santos International Airport"],[-1180.531,-2053.92,"Los Santos International Airport"],[218.507,-1527.742,"Davis"],[297.35,208.676,"Downtown Vinewood"],[-167.208,-1442.337,"Chamberlain Hills"],[1902.529,3718.78,"Sandy Shores"],[1112.469,-642.014,"Mirror Park"],[-1141.207,-1.957,"GWC and Golfing Society"],[-2222.705,265.771,"Pacific Bluffs"],[-3106.753,301.746,"Banham Canyon"],[-1004.495,4851.613,"Chiliad Mountain State Wilderness"],[-379.758,6032.034,"Paleto Bay"],[-181.7757,6305.9824,"Paleto Bay"],[1802.5061,4601.2456,"Grapeseed"],[0.821,-708.807,"Pillbox Hill"],[-915.678,-346.504,"Rockford Hills"],[-911.097,745.881,"Vinewood Hills"],[-1600.762,846.4665,"Richman Glen"],[-1589.4058,2793.292,"Fort Zancudo"],[-213.81,-2356.633,"Banning"],[-282.426,-2782.826,"Elysian Island"],[-155.124,-952.196,"Pillbox Hill"],[-267.99,282.176,"West Vinewood"],[770.403,-1791.812,"Cypress Flats"],[738.426,-976.089,"La Mesa"],[914.629,-7.809,"Vinewood Hills"],[1281.2179,-1766.5231,"El Burro Heights"],[1242.1023,-3053.7625,"Terminal"],[1572.0837,-2167.2332,"El Burro Heights"],[-1661.709,-149.666,"Pacific Bluffs"],[-1199.482,-1159.825,"Vespucci Canals"],[-2310.027,4377.879,"North Chumash"],[711.269,4097.148,"Alamo Sea"],[2443.325,5823.494,"Mount Gordo"],[1014.965,99.436,"Vinewood Racetrack"],[546.6995,2662.438,"Harmony"]],"treasure-hunt":[[-1641.8824,-1041.092,"Del Perro Beach"],[-1767.1674,-220.697,"Pacific Bluffs"],[-1078.3542,9.1891,"GWC and Golfing Society"],[2767.94,-1577.4254,"Pacific Ocean"],[2918.6138,806.4957,"Tataviam Mountains"],[3204.0261,4731.7866,"San Chianski Mountain Range"],[3927.5588,4401.271,"San Chianski Mountain Range"],[2615.2283,3665.4563,"Sandy Shores"],[1517.4093,3915.866,"Sandy Shores"],[1013.1621,2905.668,"Grand Senora Desert"],[-280.9694,2845.835,"Great Chaparral"],[-598.7962,2100.1057,"Great Chaparral"],[-1577.1956,2100.9817,"Tongva Hills"],[-1815.3252,1897.8052,"Tongva Hills"],[-751.9604,4322.1777,"Raton Canyon"],[-671.2609,4405.0405,"Cassidy Creek"],[501.0201,5603.3584,"Mount Chiliad"],[-160.4209,6583.866,"Paleto Bay"],[-424.6067,1595.1584,"Vinewood Hills"],[1898.7098,3479.8442,"Sandy Shores"],[-1914.0333,1388.7535,"Tongva Hills"],[1923.548,3985.898,"Sandy Shores"],[1994.701,5079.219,"Grapeseed"]],"mc-clubhouses":[[-1483.8,-932,"Del Perro Beach Clubhouse"],[200.2,306.5,"Downtown Vinewood Clubhouse"],[2467.5,4096,"Grapeseed Clubhouse"],[47.6,2794.3,"Great Chaparral Clubhouse"],[-14.8,-187.2,"Hawick Clubhouse"],[948.2,-1467.8,"La Mesa Clubhouse"],[-19.9,6427.4,"Paleto Bay Northeast Clubhouse"],[-352.1,6062.2,"Paleto Bay Southwest Clubhouse"],[44.5,-1031.8,"Pillbox Hill Clubhouse"],[265,-1811.5,"Rancho Clubhouse"],[1736.8,3704.3,"Sandy Shores Clubhouse"],[-1141.7,-1563.3,"Vespucci Beach Clubhouse"]],"facilities":[[1277.2,2835,"Grand Senora Desert Facility"],[-2211.8,2437.3,"Lago Zancudo Facility"],[1860.1,261.3,"Land Act Reservoir Facility"],[3357.7,5492.1,"Mount Gordo Facility"],[37.6,6819.1,"Paleto Bay Facility"],[2076.5,1778.3,"Ron Alternates Wind Farm Facility"],[34.8,2604.3,"Route 68 Facility"],[2739,3919.9,"Sandy Shores Facility"],[29.7,3338.3,"Zancudo River Facility"]],"bunkers":[[-3151.6,1372,"Chumash Bunker"],[1570,2225.3,"Farmhouse Bunker"],[864.1,3030.1,"Grand Senora Desert Bunker"],[481.7,3024.4,"Grand Senora Oilfields Bunker"],[1807,4687.2,"Grapeseed Bunker"],[-3072.7,3325.2,"Lago Zancudo Bunker"],[-775.1,5924.3,"Paleto Forest Bunker"],[-377.9,4337,"Raton Canyon Bunker"],[65.2,2979.6,"Route 68 Bunker"],[2112.6,3322,"Smoke Tree Road Bunker"],[2504.7,3154,"Thompson Scrapyard Bunker"]],"special-cargo-warehouses":[[-864.7,-2742.8,"Bilgeco Warehouse Large Cargo Warehouse"],[887.5,-1031.8,"Celltowa Unit Small Cargo Warehouse"],[249.8,-1938.8,"Convenience Store Lockup Small Cargo Warehouse"],[1018.4,-2537.4,"Cypress Warehouses Large Cargo Warehouse"],[746.6,-898.6,"Darnel Bros Warehouse Large Cargo Warehouse"],[-1250.9,-819.4,"Derriere Lingerie Backlot Medium Cargo Warehouse"],[352.1,335.9,"Discount Retail Unit Medium Cargo Warehouse"],[-303.8,-1350,"Disused Factory Outlet Medium Cargo Warehouse"],[-423.7,206.3,"Foreclosed Garage Small Cargo Warehouse"],[-536.4,-1788.1,"Fridgit Annexe Medium Cargo Warehouse"],[1558.3,-2166.2,"Gee Warehouse Medium Cargo Warehouse"],[931.6,-1560.9,"Logistics Depot Large Cargo Warehouse"],[-322.1,-2709.8,"Ls Marine Building 3 Medium Cargo Warehouse"],[532.7,-1947.2,"Old Power Station Medium Cargo Warehouse"],[50,-2577.2,"Pacific Bait Storage Small Cargo Warehouse"],[277,-3023.7,"Pier 400 Utility Building Small Cargo Warehouse"],[488.6,-650,"Railyard Warehouse Medium Cargo Warehouse"],[103.1,-2213.7,"Walker And Sons Warehouse Large Cargo Warehouse"],[-264.2,210.6,"West Vinewood Backlot Large Cargo Warehouse"],[-1092.1,-1265.6,"White Widow Garage Small Cargo Warehouse"],[1024.3,-2174.1,"Wholesale Furniture Large Cargo Warehouse"],[-1045.2,-2008.5,"Xero Gas Factory Large Cargo Warehouse"]],"vehicle-warehouses":[[799.3,-2215.3,"Cypress Flats Vehicle Warehouse"],[-87.5,-1814.2,"Davis Vehicle Warehouse"],[1755.7,-1639.1,"El Burro Heights Vehicle Warehouse"],[138.2,-3014.2,"Elysian Island Vehicle Warehouse"],[994,-1850,"La Mesa Vehicle Warehouse"],[-630.4,-1772.5,"La Puerta Vehicle Warehouse"],[-522.3,-2208.9,"Lsia East Vehicle Warehouse"],[-1151.7,-2152.2,"Lsia West Vehicle Warehouse"],[1214.8,-1254.5,"Murrieta Heights Vehicle Warehouse"]],"nightclubs":[[880.3,-2107.7,"Cypress Flats Nightclub"],[-1284,-658.4,"Del Perro Nightclub"],[354.5,243.6,"Downtown Vinewood Nightclub"],[207.4,-3152.2,"Elysian Island Nightclub"],[754.2,-1321.8,"La Mesa Nightclub"],[-674.9,-2440.2,"Lsia Nightclub"],[359,-979.1,"Mission Row Nightclub"],[-136,-1272.7,"Strawberry Nightclub"],[-1189.6,-1166.1,"Vespucci Canals Nightclub"],[-5.5,234.7,"West Vinewood Nightclub"]],"hangars":[[-1871.4,3120.3,"Fort Zancudo Hangar 3497"],[-2465.3,3285.7,"Fort Zancudo Hangar 3499"],[-2013.7,3169.2,"Fort Zancudo Hangar A2"],[-1162.7,-3428.3,"Lsia Hangar 1"],[-1408,-3284.1,"Lsia Hangar A17"]],"cocaine-lockups":[[383.8,3579.4,"Alamo Sea Cocaine Lockup"],[-248.4,-2588.7,"Elysian Island Cocaine Lockup"],[-1471.4,-380.9,"Morningwood Cocaine Lockup"],[44.8,6477.8,"Paleto Bay Cocaine Lockup"]],"meth-labs":[[1438.4,-1668.3,"El Burro Heights Methamphetamine Lab"],[184.4,2473.9,"Grand Senora Desert Methamphetamine Lab"],[50,6324.4,"Paleto Bay Methamphetamine Lab"],[1185.5,-3119.3,"Terminal Methamphetamine Lab"]],"counterfeit-cash-factories":[[676.3,-2671.3,"Cypress Flats Counterfeit Cash Factory"],[632.9,2789.6,"Grand Senora Desert Counterfeit Cash Factory"],[-408.6,6160.5,"Paleto Bay Counterfeit Cash Factory"],[-1166.8,-1386,"Vespucci Canals Counterfeit Cash Factory"]],"weed-farms":[[114.4,174.4,"Downtown Vinewood Weed Farm"],[126.5,-2469.1,"Elysian Island Weed Farm"],[404.2,6510.6,"Mount Chiliad Weed Farm"],[2855.4,4453,"San Chianski Mountain Range Weed Farm"]],"document-forgery-offices":[[-324.8,-2776.4,"Elysian Island Document Forgery Office"],[1646.8,4850.7,"Grapeseed Document Forgery Office"],[-169.1,6328.7,"Paleto Bay Document Forgery Office"],[277.7,-785.3,"Textile City Document Forgery Office"]],"arcades":[[-601.1,280.4,"Eight Bit Arcade"],[-1269.9,-304.1,"Insert Coin Arcade"],[-245.6,6211.4,"Pixel Petes Arcade"],[758.3,-814.5,"Videogeddon Arcade"],[-115,-1771.2,"Warehouse Arcade"],[1695.8,4783.8,"Wonderama Arcade"]],"auto-shops":[[-167.7,-35.3,"Burton Auto Shop"],[765.2,-677.5,"La Mesa Auto Shop"],[494.1,-894.4,"Mission Row Auto Shop"],[236.4,-1876.9,"Rancho Auto Shop"],[-147.1,-1345.8,"Strawberry Auto Shop"]],"agencies":[[388.3,-74.6,"Hawick Agency"],[-589.4,-707.6,"Little Seoul Agency"],[-1016.6,-413.4,"Rockford Hills Agency"],[-1039,-756.4,"Vespucci Canals Agency"]],"salvage-yards":[[-512.6,-1738,"La Puerta Salvage Yard"],[1191.4,-1261.5,"Murrieta Heights Salvage Yard"],[-193.2,6266.4,"Paleto Bay Salvage Yard"],[2513,4108.6,"Sandy Shores Salvage Yard"],[-15.1,-1310.5,"Strawberry Salvage Yard"]],"bail-offices":[[128.2,-1711.6,"Davis Bail Office"],[-1412.5,-654.6,"Del Perro Bail Office"],[122.3,11.4,"Downtown Vinewood Bail Office"],[486.8,-943.3,"Mission Row Bail Office"],[-64.7,6505.8,"Paleto Bay Bail Office"]],"stunt-jumps":[[-239.472,-233.695,""],[-62.564,-555.723,""],[304.859,-632.829,""],[577.024,-605.615,""],[28.157,-777.969,""],[-26.276,-1041.034,""],[363.828,-1186.174,""],[486.303,-1394.813,""],[404.653,-1648.807,""],[1475.17,-2261.115,""],[808.365,-2950.529,""],[645.066,-3027.635,""],[363.828,-2528.717,""],[354.756,-2623.965,""],[182.384,-2823.532,""],[118.879,-2828.068,""],[168.776,-3000.421,""],[127.951,-3245.344,""],[200.529,-3063.92,""],[291.251,-2973.207,""],[100.735,-2206.688,""],[-829.164,-2542.324,""],[-938.03,-2732.82,""],[-1010.607,-2487.896,""],[-425.452,-1571.702,""],[-625.04,-1530.881,""],[-534.318,-1517.274,""],[-452.668,-1403.884,""],[-439.06,-1177.103,""],[-661.328,-1086.391,""],[-298.441,-764.362,""],[-461.74,-501.296,""],[-879.061,-864.145,""],[-1618.444,-764.362,""],[-2076.589,-301.729,""],[-588.751,-70.412,""],[-797.411,-111.233,""],[-1096.793,2.157,""],[-1459.68,396.756,""],[-3.595,1734.763,""],[-951.638,4161.318,""],[499.911,4301.922,""],[-175.967,6583.338,""],[0.941,6492.625,""],[3344.04,5181.832,""],[1620.325,3607.973,""],[1679.294,3149.876,""],[1706.511,2297.18,""],[1756.408,2029.578,""],[1992.285,1943.401,""]]}).flatMap(([key,points])=>{
 const business=onlinePropertyKeys[key],shared=key==='stunt-jumps';
 const sourceUrl=shared?'https://github.com/danharper/GTAV/blob/584f2f1d2d1b33dd8a9e1dd8c0c55f37f002c4c3/locations.json':'https://www.gtaboss.gg/gta-5-online/'+(business?'businesses/':'collectibles/')+key;
 return points.map(([x,y,place],i)=>{
  const detail=onlineGuides[key]?.join(' · ')||(business?'Approximate property location.':'Community map reference. Placement unconfirmed in game.');
  return {id:'online-ref-'+key+'-'+(i+1),game:'5',scope:'online',x,y,name:business?place:onlineSetNames[key]+' #'+(i+1)+(place?' · '+place:''),district:business?'':place,category:business?'property':'collectible',businessKey:business,collectionType:business?undefined:key,tags:[key.replaceAll('-',' ')],source:shared?'danharper/GTAV · calibrated':'GTA Boss · community reference',sourceUrl,uncertain:true,confidence:'approximate',detail};
 });
});

// Optional owner-supplied research snapshot. File read stays inside the current tab; no fetch, storage or upload.
const VI_DISCOVERY_GROUPS=Object.freeze({"vi-vehicle-spawn":["Vehicle spawns","#8cc9f2","M2 11l3-5h14l3 5v8H2Z M5 11h14 M5 15h3 M16 15h3 M5 19v3 M19 19v3","vehicle"],"vi-special-vehicles":["Standout vehicles","#f5c56c","M2 12l3-5h14l3 5v7H2Z M5 12h14 M12 1l2 3 4 1-4 2-2 4-2-4-4-2 4-1Z M5 19v3 M19 19v3","vehicle"],"vi-vehicle-requests":["Vehicle requests & restorations","#9ee1bb","M2 10h12l2 4v6H2Z M4 14h10 M5 17h2 M11 17h2 M17 3h5v5 M22 3l-7 7","activity"],"vi-weapon-pickups":["Weapon & armor pickups","#b4cad8","M3 5h18v5h-8l-3 8H6l2-8H3Z M17 4v7 M4 21h16","activity"],"vi-unique-weapons":["Unique weapons","#e9ca8f","M4 7h16v4h-8l-3 7H5l3-7H4Z M14 3l2-2 2 2 3 1-3 2-2 2-2-2-3-2Z","collectible"],"vi-clothing":["Clothing pickups","#e5b9d2","M8 3l4 3 4-3 6 5-4 5-3-2v10H9V11l-3 2-4-5Z","collectible"],"vi-watches":["Luxury watches","#f4cf85","M9 2h6l1 5h-8Z M9 17h6l1 5H8Z M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12 M12 9v3l3 2","collectible"],"vi-scoop":["Scoop containers","#a2d7db","M3 5h18v14H3Z M7 6v12 M12 6v12 M17 6v12 M3 19l2 3 M21 19l-2 3","activity"],"vi-street-art":["Street art & murals","#ef9ece","M2 3h17v15H2Z M5 15l4-5 4 4 3-2 M7 7h.1 M15 21l7-9 M20 11l2 1","collectible"],"vi-easter-eggs":["Easter eggs & portals","#c2a9ef","M12 2c-4 0-9 9-9 14a9 7 0 0 0 18 0c0-5-5-14-9-14Z M4 13l4 3 4-3 4 3 4-3","collectible"],"vi-playlists":["Music playlist locations","#94d1ed","M9 17V3l12-2v14 M9 17a4 3 0 1 1-8 0 4 3 0 1 1 8 0 M21 15a4 3 0 1 1-8 0 4 3 0 1 1 8 0 M9 7l12-2","collectible"],"vi-side-missions":["Side missions & strangers","#dab0ff","M3 4h18v12H10l-5 5v-5H3Z M8 8h8 M8 12h5","activity"],"vi-world-crime":["World crime activities","#efad9b","M12 2l10 18H2Z M12 8v5 M12 16h.1 M5 22h14","activity"],"vi-fishing":["Fishing spots","#7bcfe9","M3 3q14 0 14 10v4q0 5-5 5t-5-5l4 1 M2 22h6 M3 3l-1 18","activity"],"vi-wildlife":["Hunting & wildlife","#b2d68e","M5 5a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M10 2a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M16 3a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M20 7a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M5 18q7-12 14 0q2 5-7 3-9 2-7-3Z","activity"],"vi-pastimes":["Sports, games & ranges","#f4bb95","M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M2 12h20 M12 2v20 M5 5q14 7 14 14 M19 5Q5 12 5 19","activity"],"vi-car-meets":["Car meets","#9ed7f5","M2 7h8v7H2Z M14 7h8v7h-8Z M4 14v3 M8 14v3 M16 14v3 M20 14v3 M7 3h10 M7 21h10","activity"],"vi-safehouses":["Safehouses & garages","#a6d3a5","M2 11l10-9 10 9v11H2Z M6 12h12v10H6Z M6 16h12 M6 19h12","property"],"vi-fences":["Fences & contacts","#d9b8a1","M2 9l5-5 5 5 5-5 5 5v12H2Z M7 8v13 M12 9v12 M17 8v13 M2 15h20","activity"],"vi-cards":["Trading cards","#f4abd9","M5 3h12v17H5Z M17 6h3v16H8v-2 M11 7l3 4-3 4-3-4Z","collectible"],"vi-books":["Books, magazines & comics","#a5bcff","M3 4q5-2 9 2q4-4 9-2v15q-5-2-9 1q-4-3-9-1Z M12 6v14 M6 8h3 M6 11h3 M15 8h3 M15 11h3","collectible"],"vi-packages":["Hidden packages & stashes","#8ddcc5","M3 7l9-4 9 4v11l-9 4-9-4Z M3 7l9 4 9-4 M12 11v11 M8 5l9 4v5","collectible"],"vi-jumps":["Stunt jumps","#ffae7e","M2 20h20 M3 19l10-7v7 M13 5h8v8 M21 5l-7 7 M5 8h6 M6 5h4","activity"],"vi-bridges":["Under the bridge","#79d7fb","M2 7h20 M4 7v13 M20 7v13 M4 15q8-13 16 0 M1 20h22 M7 4v3 M17 4v3","activity"],"vi-flights":["Knife flights","#d5b8ff","M12 2l2 8 8 5v3l-8-2-1 5h-2l-1-5-8 2v-3l8-5Z M12 5v9","activity"],"vi-meditation":["Meditation","#a5eab0","M12 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 10v5 M12 11l-6 3-4 1 M12 11l6 3 4 1 M9 15l-5 5h16l-5-5Z","activity"],"vi-treasure":["Treasure & messages","#ffdc7c","M3 10q0-5 5-5h8q5 0 5 5v10H3Z M3 12h18 M10 10h4v5h-4Z M7 5v5 M17 5v5","collectible"],"vi-underwater":["Underwater sites & wrecks","#72c7ec","M2 7q3-3 5 0t5 0t5 0t5 0 M3 12h18l-4 7H7Z M8 12V9h7v3 M2 22h20","collectible"],"vi-flamingos":["Cocaine flamingos","#ff8fc6","M11 9q-7-2-5 5q3 5 10 1l4-4 M11 9q1-5 5-5q4 0 4 3l-3 2 M12 17v5 M12 19h5v3 M6 14l4-2","collectible"],"vi-waink":["Waink discoveries","#b6e0fe","M2 12q10-14 20 0-10 14-20 0Z M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 11v2","collectible"],"vi-doubloons":["Doubloons","#ffe287","M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M10 8h3q3 0 3 4t-3 4h-3Z","collectible"],"vi-meteorites":["Meteorites","#c9a9ef","M5 3l2 7-5-2 4 6-2 3 6 5 8-2 4-7-6-5-3 3-3-5-1 5Z M9 17l3-3 4 1 1 4","collectible"],"vi-loot":["Possible loot boxes","#e9d58b","M3 5h18v16H3Z M3 10h18 M9 5v5 M15 5v5 M12 13v4 M12 19h.1","collectible"],"vi-random":["Random encounters","#efadff","M12 2l10 10-10 10L2 12Z M9 8a3 3 0 1 1 4 3l-1 2 M12 17h.1","activity"],"vi-safes":["Safes","#f1c98a","M3 3h18v18H3Z M6 6h12v12H6Z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 9v6 M9 12h6","collectible"],"vi-races":["Races & drone races","#ff9b8c","M4 22V3 M4 3h15l-3 5 3 5H4 M8 3v5h4v5 M12 3v5h4","activity"],"vi-aerial":["Parachuting & BASE jumps","#9ed9f6","M2 11a10 9 0 0 1 20 0H2 M2 11l10 9 10-9 M7 11l5 9 5-9 M12 20v2","activity"]});
const VI_DISCOVERY_COUNTS=Object.freeze({"vi-cards":597,"vi-packages":456,"vi-jumps":130,"vi-treasure":61,"vi-meteorites":327,"vi-books":211,"vi-flights":40,"vi-bridges":202,"vi-waink":132,"vi-flamingos":132,"vi-loot":1152,"vi-meditation":11,"vi-underwater":32,"vi-doubloons":79,"vi-random":1219,"vi-races":98,"vi-safes":341,"vi-aerial":86,"vi-safehouses":27,"vi-pastimes":182,"vi-fences":14,"vi-world-crime":217,"vi-vehicle-spawn":659,"vi-weapon-pickups":291,"vi-fishing":39,"vi-street-art":117,"vi-playlists":7,"vi-special-vehicles":320,"vi-vehicle-requests":42,"vi-wildlife":122,"vi-car-meets":7,"vi-clothing":118,"vi-watches":45,"vi-scoop":418,"vi-unique-weapons":100,"vi-easter-eggs":342,"vi-side-missions":16});
const VI_WORLD_GROUPS=new Set(["vi-vehicle-spawn","vi-special-vehicles","vi-vehicle-requests","vi-weapon-pickups","vi-unique-weapons","vi-clothing","vi-watches","vi-scoop","vi-street-art","vi-easter-eggs","vi-playlists","vi-side-missions","vi-world-crime","vi-fishing","vi-wildlife","vi-pastimes","vi-car-meets","vi-safehouses","vi-fences"]);
const VI_DISCOVERY_URL='https://github.com/fbritoferreira/gta6/tree/32f9e9e1b8ee8b47d18e18d5a0369f989e968343';
const VI_DISCOVERY_PREF='jura-vi-discovery-layers-v1';
const viDiscoveryPrefs=loadStore(VI_DISCOVERY_PREF,[]);
const viDiscoveryEnabled=new Set(Array.isArray(viDiscoveryPrefs)?viDiscoveryPrefs.filter(k=>Object.hasOwn(VI_DISCOVERY_GROUPS,k)):[]);
let viDiscoveryRows=[],viDiscoveryState='idle',viCollectibleIndex=null;
function parseViDiscoveries(pack){
 if(pack?.schema!==1||pack.source!=='fbritoferreira/gta6'||pack.revision!=='32f9e9e1b8ee8b47d18e18d5a0369f989e968343'||pack.license!=='CC-BY-4.0'||pack.transform!=='X=32*x-16384; Y=16384-32*y'||!Array.isArray(pack.rows))throw Error('GTA VI discovery source mismatch');
 const seen=new Set(),counts={};
 const ix=pack.collectibleIndex;
 if(!ix||ix.schema!==1||ix.readingExpected!==27||ix.swapExpected!==7||!ix.cardExpected||Object.keys(ix.cardExpected).length!==18||Object.values(ix.cardExpected).some(n=>!Number.isInteger(n)||n<1)||Object.values(ix.cardExpected).reduce((a,b)=>a+b,0)!==480||!ix.records||typeof ix.records!=='object'||Array.isArray(ix.records))throw Error('Invalid collectible identity index');
 if(!pack.chapters||typeof pack.chapters!=='object'||Array.isArray(pack.chapters))throw Error('Invalid chapter index');
 const records=pack.rows.map(row=>{
  if(!Array.isArray(row)||row.length!==9)throw Error('Invalid discovery row');
  const [sourceId,key,name,u,v,area,region,variable,note]=row,group=VI_DISCOVERY_GROUPS[key];
  if(!Object.hasOwn(VI_DISCOVERY_GROUPS,key)||typeof sourceId!=='string'||!/^[-a-z0-9]{1,100}$/.test(sourceId)||seen.has(sourceId)||typeof name!=='string'||!name.trim()||!Number.isFinite(u)||!Number.isFinite(v)||u<0||u>1024||v<0||v>1024||![0,1].includes(variable)||![area,region,note].every(x=>typeof x==='string'))throw Error('Invalid discovery coordinate or identity');
  const chapters=pack.chapters[sourceId]||[];if(!Array.isArray(chapters)||chapters.some(n=>!Number.isInteger(n)||n<1||n>5)||new Set(chapters).size!==chapters.length)throw Error('Invalid chapter relationship');
  const item=Object.hasOwn(ix.records,sourceId)?ix.records[sourceId]:null;
  if(item&&(!['card','reading','swap','style'].includes(item.kind)||item.kind==='card'&&(key!=='vi-cards'||!Object.hasOwn(ix.cardExpected,item.set))||item.kind!=='card'&&(key!=='vi-books'||typeof item.title!=='string')||['title','family'].some(k=>Object.hasOwn(item,k)&&(typeof item[k]!=='string'||!item[k].trim()||item[k].length>180))))throw Error('Invalid collectible identity');
  seen.add(sourceId);counts[key]=(counts[key]||0)+1;
  const x=32*u-16384,y=16384-32*v;
  return {id:'vi-open-'+sourceId,game:'6',scope:'story',category:group[3],collectionType:group[0],viDiscovery:key,name,x,y,district:area||region,viChapters:chapters,viCollectible:item,tags:[area,region,group[0],item?.set,item?.title,item?.family,...chapters.map(n=>'Chapter '+n)].filter(Boolean),source:'Open GTA 6 Map / fbritoferreira · CC BY 4.0 (adapted)',sourceId:'vi-open',sourceUrl:VI_DISCOVERY_URL,uncertain:true,confidence:'provisional',evidence:'Community location transformed to Atlas X/Y; not independently gameplay verified',routeEligible:false,detail:[note,item?.kind==='card'?(item.title?'Reported '+item.set+' · '+item.title+'; alternate copies may not count again.':'Reported '+item.set+'; exact card / colour not resolved.'):item?.kind==='reading'?'Reading title: '+item.title+'; alternate copies count once.':'',variable?'Reported possible or variable contents; not a guaranteed item.':'Reported spot; alternate copies and access conditions may apply.'].filter(Boolean).join(' ')};
 });
 if(Object.keys(ix.records).some(id=>!seen.has(id)))throw Error('Orphan collectible index entry');
 if(Object.keys(pack.chapters).some(id=>!seen.has(id)))throw Error('Orphan chapter reference');
 if(Object.entries(VI_DISCOVERY_COUNTS).some(([k,n])=>counts[k]!==n||pack.counts?.[k]!==n))throw Error('Discovery count mismatch');
 return records;
}
// Named roster is independent of reported map spots. Only explicit reviewed links upgrade a record.
function applyViCardRoster(pack,overlay){
 const ix=pack.collectibleIndex;
 if(overlay?.schema!==1||overlay.baseRevision!==pack.revision||!overlay.roster||!overlay.links)throw Error('Invalid card roster revision');
 const expected=ix.cardExpected,roster=overlay.roster;
 if(Object.keys(roster).length!==Object.keys(expected).length||Object.entries(expected).some(([set,count])=>!Array.isArray(roster[set])||roster[set].length!==count||new Set(roster[set]).size!==count||roster[set].some(t=>typeof t!=='string'||!t.trim()||t.length>180)))throw Error('Invalid complete card roster');
 const records={...ix.records},rows=new Map(pack.rows.map(r=>[r[0],r]));
 for(const [id,link] of Object.entries(overlay.links)){
  const old=records[id],row=rows.get(id);
  if(!row||row[1]!=='vi-cards'||old?.kind!=='card'||old.title||old.set!==link.set||!roster[link.set]?.includes(link.title)||typeof link.basis!=='string'||!link.basis.trim())throw Error('Invalid card crosswalk');
  records[id]={...old,title:link.title};
 }
 for(const item of Object.values(records))if(item.kind==='card'&&item.title&&!roster[item.set]?.includes(item.title))throw Error('Mapped card not in roster');
 return {...pack,collectibleIndex:{...ix,records,cardRoster:roster}};
}
async function loadViDiscoveries(){
 if(viDiscoveryState==='loading'||viDiscoveryState==='ready')return;
 viDiscoveryState='loading';
 try{const response=await fetch('./data/vi-discoveries-20270101-v3.json');if(!response.ok)throw Error('Unavailable');let pack=await response.json();try{const rr=await fetch('./data/vi-card-roster-20270102.json');if(!rr.ok)throw Error('Roster unavailable');pack=applyViCardRoster(pack,await rr.json());}catch(error){console.warn('Full card roster unavailable; retaining original mapped identities',error);}viDiscoveryRows=parseViDiscoveries(pack);viCollectibleIndex=pack.collectibleIndex;viDiscoveryState='ready';}
 catch(error){viDiscoveryState='failed';console.warn('GTA VI discovery references unavailable',error);}
 if(game==='6'){render();maybeOpenDeepLink()}
}
function viDiscoveryVisible(r,query,district){return viDiscoveryEnabled.has(r.viDiscovery)||!!query||!!district;}
function clearViDiscoveryLayers(){if(game!=='6')return;viDiscoveryEnabled.clear();store(VI_DISCOVERY_PREF,[]);if(selected?.viDiscovery)selected=null;}
function viDiscoveryToggle(key){dropEventFocus();if(viDiscoveryEnabled.has(key))viDiscoveryEnabled.delete(key);else viDiscoveryEnabled.add(key);store(VI_DISCOVERY_PREF,[...viDiscoveryEnabled]);showPins=true;page=0;render();announce(VI_DISCOVERY_GROUPS[key][0]+' '+(viDiscoveryEnabled.has(key)?'shown':'hidden'));}
// Exact identity is separate from a mapped reference and never upgrades coordinate confidence.
function viCollectibleItems(rows,kind,set){
 const matches=rows.filter(r=>r.viCollectible?.kind===kind&&(kind!=='card'||r.viCollectible.set===set));
 const items=new Map();
 for(const r of matches){const name=r.viCollectible.title;if(!name)continue;if(!items.has(name))items.set(name,[]);items.get(name).push(r)}
 if(kind==='card')for(const title of viCollectibleIndex?.cardRoster?.[set]||[])if(!items.has(title))items.set(title,[]);
 return {matches,items:[...items.entries()].sort(([x],[y])=>x.localeCompare(y))};
}
function renderViCollectibleFinder(root,rows){
 if(!viCollectibleIndex)return;
 const d=document.createElement('details');d.className='legend-group j4730-gameplay-group';d.dataset.group='VI named collectible finder';d.open=legendOpenStates.get(legendDisclosureKey(d.dataset.group))??false;
 const heading=document.createElement('summary');heading.textContent='Find specific cards & books';d.append(heading);
 const n=document.createElement('p');n.className='hint';const cards=rows.filter(r=>r.viCollectible?.kind==='card'&&r.viCollectible.title);const unique=new Set(cards.map(r=>r.viCollectible.set+'|'+r.viCollectible.title)).size;
 const named=viCollectibleIndex.cardRoster?Object.values(viCollectibleIndex.cardRoster).reduce((sum,titles)=>sum+titles.length,0):unique;
 n.textContent=named+' / 480 card identities named · '+unique+' linked to '+cards.length+' reported spots · '+(named-unique)+' without linked map spots. Locations remain provisional.';d.append(n);
 const groupSelect=document.createElement('select'),itemSelect=document.createElement('select');
 groupSelect.setAttribute('aria-label','Collectible set or type');itemSelect.setAttribute('aria-label','Specific collectible');
 const options=[...Object.entries(viCollectibleIndex.cardExpected).map(([set,total])=>({kind:'card',set,total,label:set})),{kind:'reading',total:27,label:'Reading titles'},{kind:'swap',total:7,label:'Book swap boxes'},{kind:'style',total:null,label:'Style magazines'}];
 const addOption=(select,value,label)=>{const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o)};
 options.forEach((o,i)=>{const result=viCollectibleItems(rows,o.kind,o.set);addOption(groupSelect,String(i),o.label+' · '+result.items.length+(o.total?'/'+o.total:'')+' named')});
 const info=document.createElement('p');info.className='hint';
 const current=()=>{const o=options[Number(groupSelect.value)]||options[0];return {...viCollectibleItems(rows,o.kind,o.set),label:o.label}};
 const refresh=()=>{const c=current();itemSelect.replaceChildren();addOption(itemSelect,'','All reported '+c.label+' spots');c.items.forEach(([title,refs])=>addOption(itemSelect,title,title+(refs.length?' · '+refs.length+' spot'+(refs.length===1?'':'s'):' · location pending')));info.textContent=c.matches.length+' community reference spots · '+c.items.length+' named identities · '+c.items.filter(([,refs])=>!refs.length).length+' locations pending. No pin is invented.'};
 const mapBtn=btn('Map selected collectible',()=>{const c=current();const selected=itemSelect.value;const found=selected?c.items.find(([title])=>title===selected)?.[1]||[]:c.matches;if(found.length)focusMappedPlaces(found,selected||c.label);else toast('Identity listed; location not yet linked.');},'legend-only');
 groupSelect.addEventListener('change',refresh);d.append(groupSelect,itemSelect,mapBtn,info);refresh();root.append(d);
}
function renderViDiscoveries(root,rows,query){
 const group=document.createElement('details');group.className='legend-group j4730-gameplay-group';group.dataset.group='VI collectibles & challenges';group.open=!!query||(legendOpenStates.get(legendDisclosureKey(group.dataset.group))??false);
 const heading=document.createElement('summary');heading.textContent='GTA VI · Collectibles & challenges';group.append(heading);
 const note=document.createElement('p');note.className='hint';note.textContent=viDiscoveryState==='failed'?'Reference pack unavailable. Other map layers are unaffected.':viDiscoveryState!=='ready'?'Loading discovery references…':'Community-reported X/Y references, not verified spawns or completion totals. Layers are off until selected; use Map to isolate a set. Later-story locations may contain spoilers.';group.append(note);
 if(viDiscoveryState==='failed'){group.append(btn('Retry',loadViDiscoveries));root.append(group);return;}
 if(viDiscoveryState!=='ready'){root.append(group);return;}
 if(!query)group.append(btn('Hide all discovery layers',()=>{dropEventFocus();clearViDiscoveryLayers();page=0;render();},'legend-only'));
 const world=document.createElement('details');world.className=group.className;world.dataset.group='VI vehicles, gear & world activities';world.open=!!query||(legendOpenStates.get(legendDisclosureKey(world.dataset.group))??false);
 const worldHeading=document.createElement('summary');worldHeading.textContent='GTA VI · Vehicles, gear & world activities';world.append(worldHeading);const worldNote=document.createElement('p');worldNote.className='hint';worldNote.textContent='Reported access, pickup and activity locations. Spawns, rewards and unlocks can vary by story progress or edition.';world.append(worldNote);
 for(const [key,[title,color]] of Object.entries(VI_DISCOVERY_GROUPS)){
  const found=rows.filter(r=>r.viDiscovery===key);if(!found.length||query&&!(title+' '+key).toLowerCase().includes(query)&&!found.some(r=>[r.name,...r.tags].join(' ').toLowerCase().includes(query)))continue;
  (VI_WORLD_GROUPS.has(key)?world:group).append(quickLegendRow(key,title,found.length.toLocaleString()+' reported spots',viDiscoveryEnabled.has(key),()=>viDiscoveryToggle(key),()=>focusMappedPlaces(found,title),color));
 }
 root.append(group,world);
 if(query)return;
 renderViCollectibleFinder(root,rows);
 const guide=document.createElement('details');guide.className='legend-group j4730-gameplay-group';guide.dataset.group='VI Chapters 1–2';guide.open=legendOpenStates.get(legendDisclosureKey(guide.dataset.group))??false;
 const summary=document.createElement('summary');summary.textContent='Story chapters · Discovery guide';guide.append(summary);
 const section=(title,text,ids)=>{const h=document.createElement('strong');h.textContent=title;const n=document.createElement('p');n.className='hint';n.textContent=text;const chapter=Number(title.match(/Chapter (\d)/)?.[1]);const found=rows.filter(r=>ids.includes(r.id)||r.viChapters?.includes(chapter));guide.append(h,n);if(found.length)guide.append(btn('Map '+found.length+' reported references',()=>focusMappedPlaces(found,title),'legend-only'));};
 section('Chapter 1 · Jason / Leonida Keys','Before leaving the chapter, check Jason’s house for Body Copy, Off the Hook, Ashes of Glory, Lethal by Design and Orca; accept the balcony meditation when offered. Check the Rusty Anchor restroom and Key Lento bridge jumps. Mile Zero has two reported jumps. The Kenton wreck and Donnie boat are separate references; five separate packages from the boat report have not been individually located.',['vi-open-magazine-026','vi-open-magazine-027','vi-open-magazine-040','vi-open-magazine-041','vi-open-magazine-045','vi-open-meditation-002','vi-open-collectible-card-082','vi-open-magazine-043','vi-open-stunt-jump-125','vi-open-stunt-jump-128','vi-open-stunt-jump-127','vi-open-stunt-jump-129','vi-open-hidden-package-002','vi-open-hidden-package-118']);
 section('Chapter 2 · Starlet Motel','Collect Victor Maravilla (fridge), Bryson Powers (laundry washer) and Vicki (office bathroom); read Help Me Help You Help Me at reception and the Wizard Wang book near the cafeteria radio before Checking Out. Three reported card spots and the Wizard Wang book are mapped approximately; reception book coordinates remain unresolved. Other motel pins are nearby references. Alternate copies may exist.',['gtadb-6-L304','vi-open-magazine-155','vi-open-magazine-156','vi-open-magazine-157','vi-open-stunt-jump-043','vi-open-card-los-santos-corkers-033','vi-open-card-vice-city-narcos-029','vi-open-card-delights-002','vi-open-book-swap-009']);
 const chapterHint=document.createElement('p');chapterHint.className='hint';chapterHint.textContent='Search Chapter 1 through Chapter 5 in Search locations. A chapter relationship may mean during, after, or a missable item; read the pin note. Not a complete chapter checklist.';guide.append(chapterHint);
 for(const [number,description,href] of [[3,'Bayside residence: check Passion B.C. and Two Pricks in the Bush before moving. Vehicle requests, optional encounters and equipment may unlock as the story progresses.','vi-chapter-3'],[4,'Y Hotel Room 701, mission-associated rewards and special vehicles. Read each reference for its reported availability; mission locations may not be permanent spawns.','vi-chapter-4'],[5,'Pegassi Residences and a reported Orca book copy, late-story equipment and vehicles. Some references become available only after completing the chapter.','vi-chapter-5']]){
  const d=document.createElement('details'),h=document.createElement('summary'),n=document.createElement('p'),link=document.createElement('a');h.textContent='Chapter '+number+' · Optional spoiler';n.className='hint';n.textContent=description;d.append(h,n);const found=rows.filter(r=>r.viChapters?.includes(number));if(found.length)d.append(btn('Map '+found.length+' reported references',()=>focusMappedPlaces(found,'Chapter '+number+' references'),'legend-only'));link.href='./guides.html#'+href;link.textContent='Chapter mission guide';d.append(link);guide.append(d);
 }
 const pro=document.createElement('a');pro.href='./guides.html#vi-prologue';pro.textContent='Prologue guide · no independently resolved collectible coordinates';guide.append(pro);const more=document.createElement('a');more.href='./guides.html#vi-story-guides';more.textContent='All story chapters and mission guides';guide.append(more);root.append(guide);
}


const privateActivityLabels=Object.freeze({"gs-cache": "G's Caches", "stash-house": "Stash Houses", "madrazo-hit": "Madrazo Hits", "exotic-exports": "Exotic Exports", "rc-time-trial": "RC Time Trials", "junk-energy-time-trial": "Junk Energy Time Trials", "hsw-time-trial": "HSW Time Trials", "standard-time-trial": "Standard Time Trials"});
const privateActivityExpected=Object.freeze({'gs-cache':90,'stash-house':25,'madrazo-hit':15,'exotic-exports':100,'rc-time-trial':14,'junk-energy-time-trial':14,'hsw-time-trial':8,'standard-time-trial':32});
let privateActivityRows=[];
function normalizePrivateActivities(data){
 if(!data||data.privateResearch!==true||data.productionEligible!==false||!Array.isArray(data.records)||data.records.length!==298)throw Error('Unexpected private activity snapshot');
 const ids=new Set(),points=new Set(),counts={};
 const rows=data.records.map(r=>{
  if(r.game!=='5'||r.scope!=='online'||r.world!=='gta-v-online'||r.researchOnly!==true||r.productionEligible!==false||r.routeEligible!==false||r.activeStatus!=='unknown'||r.uncertain!==true||!Object.hasOwn(privateActivityLabels,r.activityId)||typeof r.id!=='string'||!/^[-a-z0-9]{1,100}$/.test(r.id)||ids.has(r.id)||![r.x,r.y,r.z].every(v=>Number.isFinite(v)&&Math.abs(v)<=16384)||typeof r.name!=='string'||!r.name.trim()||r.name.length>160||!['search-area-center','possible-hiding-spot','possible-activity-location','possible-location'].includes(r.kind)||typeof r.sourceUrl!=='string'||!/^https:\/\/gtamap\.io\/gta-online\/daily\//.test(r.sourceUrl))throw Error('Invalid private activity row');
  const point=[r.activityId,r.x,r.y,r.z].join('|');if(points.has(point))throw Error('Duplicate coordinate');points.add(point);ids.add(r.id);counts[r.activityId]=(counts[r.activityId]||0)+1;
  return {id:'private-research-'+r.id,game:'5',scope:'online',world:'gta-v-online',activityId:r.activityId,category:'activity',x:r.x,y:r.y,z:r.z,uncertain:true,activeStatus:'unknown',routeEligible:false,productionEligible:false,researchOnly:true,privateActivity:true,kind:r.kind,name:privateActivityLabels[r.activityId]+' · '+r.name,tags:[privateActivityLabels[r.activityId],r.kind],source:'GTAMap.io · local research reference',detail:'Possible location only; session and exact spawn unconfirmed. Routing unavailable. '+r.kind.replaceAll('-',' ')};
 });
 if(!data.counts||Object.keys(privateActivityExpected).some(k=>counts[k]!==privateActivityExpected[k]||counts[k]!==data.counts[k]))throw Error('Activity count mismatch');
 if(rows.filter(r=>r.activityId==='gs-cache'&&r.kind==='search-area-center').length!==15||rows.filter(r=>r.activityId==='gs-cache'&&r.kind==='possible-hiding-spot').length!==75)throw Error('G’s Cache area and item counts do not match');
 return rows;
}
async function loadPrivateActivities(file){
 if(!file||document.body.dataset.startWorld!=='online'||game!=='5'||mode!=='online')return;
 try{
  if(file.size>1500000)throw Error('Snapshot exceeds 1.5 MB');
  const rows=normalizePrivateActivities(JSON.parse(await file.text()));
  dropEventFocus();privateActivityRows=rows;selected=null;render();toast(rows.length+' local research references loaded. Choose an activity in the research legend.');
 }catch(error){toast('Could not load research snapshot: '+error.message);}
 finally{const input=$('privateActivityFile');if(input)input.value='';}
}
function clearPrivateActivities(){dropEventFocus();privateActivityRows=[];if(selected?.privateActivity)selected=null;render();toast('Local research references removed.');}

function records(){
 const custom=personal.filter(p=>p.game===game&&(game==='6'||(p.scope||'story')===mode));
 const packed=packRecords.filter(p=>p.game===game&&(game==='6'||p.scope==='both'||p.scope===mode));
 const permitted=Object.entries(sourceRecords).filter(([id])=>sourceEnabled[id]&&window.JuraSources?.SOURCES[id]?.game===game&&(game==='6'||mode==='story'||window.JuraSources.SOURCES[id].scope==='both')).flatMap(([,rows])=>rows);
 const rotationReferences=game==='5'&&mode==='online'?(window.JuraConditions?.mainlandRotationReferences?.(mode,reviewedRotationSnapshot)||[]):[];
 const combined=[...(researchOn()?datasets[game]:[]),...rotationReferences,...(game==='6'?viDiscoveryRows:[]),...(game==='5'&&mode==='online'?privateActivityRows:[]),...(game==='5'&&mode==='online'?onlineReferenceRows:[]),...(game==='5'&&mode==='online'?seasonalPoints.concat(extraSeasonalRows):[]),...permitted,...packed,...custom];
 const scoped=game==='5'&&mode==='story'?combined.filter(storyPermitted):
  game==='5'&&mode==='online'?combined.filter(r=>r.scope!=='story'):
  combined.filter(r=>r.scope!=='online'&&(!r.activityId||!window.JuraConditions?.BY_ID?.[r.activityId]||window.JuraConditions.BY_ID[r.activityId].mode==='vi'));
 return uniqueSourceIds(scoped);
}
function specialized(kind){return records().filter(p=>kind==='collections'?p.category==='collectible':kind==='vehicles'?p.category==='vehicle':kind==='properties'?p.category==='property':false)}
const filterScope=()=>game==='6'?'6':mode==='online'?'5-online':'5-story';
const enabled=()=>active[filterScope()]||new Set(Object.keys(CATEGORIES));
// Opt-in gameplay layers are independent of the older broad category preferences.
let onlineCleanView=true;
const ONLINE_LAYER_PREF='jura4731-online-selected-layers';
function safeOnlineLayerPrefs(value){return Array.isArray(value)?[...new Set(value.filter(key=>typeof key==='string'&&/^(category:|event:|collection-type:|named:)[a-z0-9 :._-]{1,100}$/i.test(key)))].slice(0,180):[]}
const onlineSelectedLayers=new Set(safeOnlineLayerPrefs(loadStore(ONLINE_LAYER_PREF,[])));
// An explicitly saved empty set means Hide all, not a fresh visitor.
let automaticDailyLayers=!Array.isArray(loadStore(ONLINE_LAYER_PREF,null));
function isOnlineCleanView(){return game==='5'&&mode==='online'&&onlineCleanView&&!eventFocusIds;}
function onlineLayerMatches(r,keys){
 for(const key of keys){
  if(key.startsWith('category:')&&r.category===key.slice(9)&&!(r.category==='collectible'&&(r.activityId||gameplayCollectionKey(r))))return true;
  if(key.startsWith('event:')&&matchesEventResearch({id:key.slice(6)},r))return true;
  if(key.startsWith('collection-type:')&&gameplayCollectionKey(r)===key.slice(16))return true;
  if(key.startsWith('named:')){
   const id=key.slice(6);
   if(id.startsWith('collection:')&&r.collectionType&&collectionLayerId(r.collectionType)===id)return true;
   const layer=NAMED_LAYERS.find(l=>l[0]===id);if(layer?.[2](r))return true;
  }
 }
 return false;
}
function setOnlineLayers(keys,show=true,only=false){if(only||show&&camera.z>1.5)fitGame();
 dropEventFocus();onlineCleanView=true;
 if(automaticDailyLayers&&!only)for(const key of defaultDailyLayerKeys(records(),activityCache()))onlineSelectedLayers.add(key);
 automaticDailyLayers=false;if(only)onlineSelectedLayers.clear();
 for(const key of keys){if(show)onlineSelectedLayers.add(key);else onlineSelectedLayers.delete(key)}
 store(ONLINE_LAYER_PREF,[...onlineSelectedLayers]);eventHidden.clear();showPins=true;selected=null;page=0;
 if(only&&show&&keys.length===1){
  const visible=matches();
  if(visible.length){frameMapRows(visible);returnToAtlasMap()}
  else toast('No matching pins. Check search and visibility filters.');
 }
 render();
}
function exitOnlineCleanForEdit(){if(isOnlineCleanView())onlineCleanView=false;}
function passesRecordFilters(r){return (showUnverified||!r.uncertain)&&(!onlyUnfound||!progress[doneKey(r)])&&(!onlyFavorites||favorites[r.id])}
function matches(){
 // An explicit event focus is temporary. Never mutate stored category or named-layer choices.
 if(eventFocusIds)return records().filter(r=>eventFocusIds.has(r.id)&&passesRecordFilters(r));
 const query=$('search').value.trim().toLowerCase(),district=$('districtFilter').value.trim().toLowerCase(),categories=enabled(),hidden=namedHidden(),clean=isOnlineCleanView(),dailyCache=clean&&automaticDailyLayers?activityCache():null;return records().filter(r=>(r.viDiscovery?viDiscoveryVisible(r,query,district):clean?(!!query||!!district||(automaticDailyLayers&&defaultDailyRecord(r,dailyCache))||onlineLayerMatches(r,onlineSelectedLayers)):categories.has(r.category)&&passesNamedLayers(r,hidden))&&passesRecordFilters(r)&&(!query||[r.name,r.address||'',r.id,r.category,r.source||'',r.collectionType||'',...(r.tags||[])].join(' ').toLowerCase().includes(query))&&(!district||[r.name,r.district||'',...(r.tags||[])].join(' ').toLowerCase().includes(district)))}
function orderedMatches(){const list=matches();switch(listOrder){
 case 'category':list.sort((a,b)=>(CATEGORIES[a.category]?.[0]||a.category).localeCompare(CATEGORIES[b.category]?.[0]||b.category)||a.name.localeCompare(b.name));break;
 case 'nearest':list.sort((a,b)=>Math.hypot(a.x-camera.x,a.y-camera.y)-Math.hypot(b.x-camera.x,b.y-camera.y));break;
 case 'unfinished':list.sort((a,b)=>Number(!!progress[doneKey(a)])-Number(!!progress[doneKey(b)])||a.name.localeCompare(b.name));break;
 case 'region':list.sort((a,b)=>(a.district||a.name.split(',').slice(-1)[0]).localeCompare(b.district||b.name.split(',').slice(-1)[0])||a.name.localeCompare(b.name));break;
 default:list.sort((a,b)=>a.name.localeCompare(b.name));}
 return list;}
function exportVisibleCSV(){const rows=orderedMatches();if(!rows.length)return toast('No locations match your filters.');const safe=v=>{let s=String(v??'');if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'};
 const lines=[['Game','Name','Category','X','Y','Reference address','Status','Source'].map(safe).join(',')];for(const r of rows){lines.push([game==='6'?'GTA VI':mode==='online'?'GTA Online':'GTA V',r.name,CATEGORIES[r.category]?.[0]||r.category,r.x,r.y,r.address||'',r.uncertain?'Provisional / unverified':'Source mapped',r.source||''].map(safe).join(','));}
 const blob=new Blob(['\uFEFF'+lines.join('\r\n')],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download=`team-jura-${game==='6'?'leonida':mode==='online'?'online':'los-santos'}-locations.csv`;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1500);toast('Exported '+rows.length+' matching places with source and verification labels.');}
function btn(label,callback,cls=''){const b=document.createElement('button');b.type='button';b.textContent=label;if(cls)b.className=cls;b.onclick=callback;return b}
function showTab(which){tab=which;for(const t of ['Find','Services','Collections','Vehicles','Route','Pins']){const on=t===which;$('tab'+t).classList.toggle('selected',on);$('tab'+t).setAttribute('aria-selected',String(on));$('panel'+t).classList.toggle('hidden',!on)}if(which==='Services')renderServices();if(which==='Route')renderRoute();if(which==='Pins')renderPins();if(which==='Collections'||which==='Vehicles')renderSpecial(which)}
const LEGEND_EMOJIS={landmark:'📍',nature:'🌴',transport:'🚗',government:'🏛️',industry:'🏭',utility:'⚡',other:'🧭',hotel:'🏨',shop:'🛍️',food:'🍔',office:'🏢',leisure:'🎮',property:'🏠',activity:'🏁',collectible:'💎',vehicle:'🚙',weapon:'🔫',user:'📌',gunstore:'🔫',modshop:'🔧',dealer:'🚙',fuel:'⛽',safehouse:'🏡',marina:'⛵',garage_site:'🅿️',business_site:'🏢'};
// Each optional location switch is grounded in an actual coordinate record.
// The map does NOT claim that an inferred business is purchasable or an
// object is a verified GTA Online vehicle spawn. Missing categories stay hidden.
const layerText=r=>[r.name,r.collectionType||'',...(r.tags||[])].filter(Boolean).join(' ');
const hasText=(r,regex)=>regex.test(layerText(r));
// Stable GTADB building references, not garage entrances or other bank branches.
const executiveSites=Object.freeze({L157:'Maze Bank West',L377:'Lombank West',L353:'Maze Bank Tower',L429:'Arcadius Business Center'});
function executiveOffice(r){
 return r.game==='5'&&r.scope!=='story'&&r.id==='gtadb-5-'+r.landmarkId&&Object.hasOwn(executiveSites,r.landmarkId)?executiveSites[r.landmarkId]:null;
}
const storyHints={
 'monkey-mosaics':['Monkey Mosaic · 50','Look for a small pixel-art monkey face on a wall. On enhanced editions, watch for Lamar’s text to Franklin. Use Snapmatic and frame the whole face without obstructions. Check for the progress counter. If offered a normal gallery save, move closer and retry.','https://www.gtaboom.com/monkey-mosaic-artwork-all-50-locations-guide-cc50/'],
 'submarine-pieces':['Submarine pieces · 30','Buy the Sonar Collections Dock and meet Abigail there as Michael to begin Death at Sea. Use the dinghy to search for submerged wreckage.','https://thegta.wiki/wiki/death-at-sea/'],
 'peyote':['Story peyote · 27','On enhanced editions, listen for animal calls near the plant. Approach until the interaction prompt appears.','https://vandal.elespanol.com/en/grand-theft-auto-v/peyote-in-gta-5-to-play-as-animals.html'],
 'spaceship-parts':['Spaceship parts · 50','Meet Omega as Franklin in Far Out before searching for the parts.','https://www.playnesta.com/games/gta5/guides/gta5-spaceship-parts'],
 'nuclear-waste':['Nuclear waste · 30','After The Merryweather Heist, buy the Sonar Collections Dock. Use the submersible to search for barrels underwater.','https://thegta.wiki/wiki/sonar-collections-dock/'],
 'hidden-packages':['Hidden packages','Look for an underwater briefcase near wreckage. The four Altruist Camp cases are separate and depend on the camp event.','https://www.gtaboss.gg/gta-5/collectibles/hidden-packages']
};
function pinHint(r,scope){
 if(r.game!=='5')return null;
 if(scope==='online'){
  const office=executiveOffice(r);
  return office?[office+' · Executive Office','Find this building on Dynasty 8 Executive. Buy an office to register as a CEO. This pin marks the building, not the exact garage entrance.','https://www.rockstargames.com/gta-online/guides/995k?section=a7a9']:null;
 }
 if(r.scope!=='story'||!['story','story-extra'].includes(r.sourceId))return null;
 if(r.id==='jura-story-207')return ['Altruist Camp · area only','Trevor must trigger the camp event. Search the camp for four cases. This marker is approximate.','https://www.gtaboss.gg/gta-5/collectibles/hidden-packages'];
 return storyHints[gameplayCollectionKey(r)]||null;
}
function showPinHint(r){
 const anchor=$('selectedInfo'),hint=pinHint(r,mode);
 let el=$('atlasPinHint');
 if(!hint){el?.remove();return}
 if(el&&el.dataset.key===r.id)return;
 if(!el){el=document.createElement('details');el.id='atlasPinHint';anchor.before(el)}
 el.replaceChildren();el.dataset.key=r.id;el.open=true;
 const title=document.createElement('summary'),body=document.createElement('p'),link=document.createElement('a');
 title.textContent=hint[0];body.textContent=hint[1];link.href=hint[2];link.target='_blank';link.rel='noopener noreferrer';link.textContent=r.collectionType==='monkey-mosaics'?'See in-game photos ↗':'Open guide ↗';
 el.append(title,body,link);
}
const NAMED_LAYERS=[
 ['ceo-offices','🏢 CEO Offices',r=>mode==='online'&&!!executiveOffice(r)],
 ['clubhouses-business','🏍️ MC Clubhouses',r=>hasText(r,/\b(?:mc clubhouse|motorcycle club clubhouse|clubhouse)\b/i)],
 ['hangars-business','✈️ Hangars',r=>hasText(r,/\bhangars?\b/i)],
 ['facilities-business','🏢 Facilities',r=>hasText(r,/\b(?:doomsday facility|underground facility|facility property)\b/i)],
 ['clovers','🍀 Clovers',r=>hasText(r,/\bclovers?\b|\blucky clover\b/i)],
 ['ammunation','🔫 Ammu-Nation',r=>hasText(r,/\bammu[- ]?nation\b/i)],
 ['simeon-exports','🚗 Simeon export / requested vehicles',r=>hasText(r,/\bsimeon\b|\brequested vehicle\b|\bsimeon export\b/i)],
 ['exotic-exports','🚘 Exotic Exports vehicle locations',r=>hasText(r,/\bexotic exports?\b/i)],
 ['vehicle-delivery','🚚 Vehicle delivery / spawn points',r=>hasText(r,/\bpegasus\b|\bkosatka\b|\bterrorbyte\b|\bavenger\b|\bmoc delivery\b|\bacid lab\b/i)],
 ['vehicle-warehouses','🏭 Vehicle warehouses',r=>hasText(r,/\bvehicle warehouse\b|\bimport.export warehouse\b/i)],
 ['cargo-warehouses','📦 Cargo warehouses',r=>hasText(r,/\bcargo warehouse\b|\bspecial cargo\b/i)],
 ['nightclubs-business','🎵 Nightclub properties',r=>hasText(r,/\bnightclub\b/i)],
 ['mc-business','🏍️ MC businesses',r=>hasText(r,/\bmc business\b|\bmotorcycle club business\b|\bcocaine lockup\b|\bmeth lab\b|\bcounterfeit cash\b|\bweed farm\b/i)],
 ['bunkers-business','🪖 Bunkers',r=>hasText(r,/\bbunkers?\b/i)],
 ['arcades-business','🕹️ Arcades',r=>hasText(r,/\barcades?\b/i)],
 ['auto-shops-business','🔧 Auto Shops',r=>hasText(r,/\bauto shops?\b/i)],
 ['salvage-yards','🚗 Salvage Yards',r=>hasText(r,/\bsalvage yards?\b/i)],
 ['bail-offices','⚖️ Bail Offices',r=>hasText(r,/\bbail offices?\b/i)],
 ['agencies-business','🏢 Agencies',r=>hasText(r,/\bagenc(?:y|ies)\b/i)],
 ['simeon-dealer','🚗 Simeon / Premium Deluxe Motorsport',r=>hasText(r,/\bpremium deluxe motorsport\b|\bsimeon\b/i)],
 ['pumpkins','🎃 Jack O Lanterns',r=>hasText(r,/\bpumpkins?\b|\bjack.o.lanterns?\b/i)],
 ['gun-van','🔫 Gun Van candidate pool',r=>hasText(r,/\bgun van\b/i)],
 ['street-dealers','🛍️ Street Dealers candidate pool',r=>hasText(r,/\bstreet dealers?\b/i)],
 ['events-ghosts','👻 Ghosts Exposed',r=>hasText(r,/\bghosts? exposed\b/i)],
 ['events-snowmen','☃️ Snowmen',r=>hasText(r,/\bsnowmen\b|\bsnowman\b/i)],
 ['vehicles','🚙 Vehicle spawns',r=>r.category==='vehicle'],
 ['owned-property','🏠 Mapped properties',r=>r.category==='property'],
 ['garages','🅿️ Garages / parking',r=>r.category==='garage_site'||hasText(r,/\bgarage\b|\bparking (?:lot|garage)\b/i)],
 ['collectibles','💎 Collectibles',r=>r.category==='collectible'],
 ['events','🎉 Events / activities',r=>r.category==='activity'],
 ['weapons','⚔️ Weapon sites',r=>r.category==='weapon'],
 ['gas','⛽ Fuel / gas stations',r=>r.category==='fuel'||hasText(r,/\bgas (?:station|pump)\b|\bfuel pump\b/i)],
 ['mods','🔧 Vehicle modification',r=>r.category==='modshop'||hasText(r,/\blos santos customs\b|\bmod shop\b/i)],
 ['shops','🛍️ Shops / markets',r=>r.category==='shop'||hasText(r,/\bsupermarket\b|\bmarketplace\b/i)],
 ['nightlife','🌃 Nightlife / bars',r=>hasText(r,/\bnightclub\b|\bbar(?:s)?\b|\bclub\b/i)],
 ['casino','🎰 Casino',r=>hasText(r,/\bcasino\b/i)],
 ['banks','🏦 Banks / ATMs',r=>hasText(r,/\bbank\b|\bATM\b/i)],
 ['police','🚓 Police / sheriff',r=>hasText(r,/\bpolice\b|\bsheriff\b/i)],
 ['medical','🏥 Hospitals / clinics',r=>hasText(r,/\bhospital\b|\bclinic\b|\bmedical center\b/i)],
 ['transport','🚉 Transport',r=>r.category==='transport'],
 ['airports','✈️ Airports / airfields',r=>hasText(r,/\bairfield\b|\bairport\b|\bairstrip\b/i)],
 ['marinas','⚓ Marinas / docks',r=>r.category==='marina'||hasText(r,/\bmarina\b|\bdock\b/i)],
 ['train','🚇 Trains / metro',r=>hasText(r,/\btrain\b|\bmetro\b|\bsubway\b|\brailway\b/i)],
 ['bridges','🌉 Bridges / tunnels',r=>hasText(r,/\bbridge\b|\btunnel\b/i)],
 ['stunt','🏁 Stunt jumps / races',r=>hasText(r,/\bstunt jump\b|\braceway\b|\brace track\b|\bknife flight\b/i)],
 ['safehouses','🏡 Safehouses',r=>r.category==='safehouse'||hasText(r,/\bsafehouse\b/i)],
 ['business','🏢 Business buildings',r=>r.category==='business_site'],
 ['broadcast','📡 Towers / masts',r=>hasText(r,/\bradio (?:tower|mast)\b|\bbroadcast tower\b|\bcell tower\b|\bmasts?\b/i)],
 ['nature','🌴 Nature / parks',r=>r.category==='nature'],
 ['photos','📷 Photo locations',r=>hasText(r,/\bphoto(?:graphy)?\b|\bsnapshot\b/i)]
];
let hiddenNamed=loadStore('jura62-named-layers',{'5-story':[], '5-online':[], '6':[]});
if(!hiddenNamed||typeof hiddenNamed!=='object'||Array.isArray(hiddenNamed))hiddenNamed={'5-story':[], '5-online':[], '6':[]};
function namedScope(){return game==='6'?'6':mode==='online'?'5-online':'5-story'}
function namedHidden(){return new Set(Array.isArray(hiddenNamed[namedScope()])?hiddenNamed[namedScope()]:[])}
function collectionLayerId(name){return 'collection:'+name.toLowerCase().trim()}
function layersForRows(rows){
 rows=rows.filter(r=>!r.viDiscovery);
 const result=NAMED_LAYERS.map(([id,title,predicate])=>({id,title,predicate:r=>!r.viDiscovery&&predicate(r),count:rows.filter(predicate).length})).filter(v=>v.count);
 const kinds=new Map();for(const r of rows){const name=typeof r.collectionType==='string'?r.collectionType.trim():'';if(name&&name.length<80)kinds.set(name,(kinds.get(name)||0)+1)}
 for(const [name,count]of [...kinds].sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,32)){
  result.push({id:collectionLayerId(name),title:'🗂 '+name,count,predicate:r=>!r.viDiscovery&&r.collectionType===name});
 }
 return result;
}
function passesNamedLayers(r,hidden=namedHidden()){if(!hidden.size)return true;if(r.collectionType&&hidden.has(collectionLayerId(r.collectionType)))return false;
 return !NAMED_LAYERS.some(([id,,predicate])=>hidden.has(id)&&predicate(r))}
function updateNamedLayerVisibility(ids,show){if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(ids.map(id=>'named:'+id),show);return}dropEventFocus();exitOnlineCleanForEdit();const hidden=namedHidden();const rows=records();
 if(show){
  showPins=true;
  // A switched-on layer must ACTUALLY display pins, including after All off.
  const chosen=layersForRows(rows).filter(l=>ids.includes(l.id));
  const parents=active[filterScope()];
  for(const r of rows){if(!chosen.some(l=>l.predicate(r)))continue;
   if(parents)parents.add(r.category);
   // Do not let a hidden broad group block an explicitly enabled sub-layer.
   for(const [id,,predicate] of NAMED_LAYERS){if(hidden.has(id)&&predicate(r))hidden.delete(id)}
  }
 }
 for(const id of ids){if(show)hidden.delete(id);else hidden.add(id)}
 hiddenNamed[namedScope()]=[...hidden];store('jura62-named-layers',hiddenNamed);page=0;render();announce(show?'Selected map layer pins shown.':'Selected map layer pins hidden.');}
function renderNamedLayers(){const root=$('namedLayers');if(!root)return;root.replaceChildren();const rows=records(),layers=layersForRows(rows),hidden=namedHidden();
 const q=($('namedLayerSearch')?.value||'').trim().toLowerCase();let rendered=0;
 const cache=activityCache();
 for(const {id,title,count,predicate}of layers){if(q&&!title.toLowerCase().includes(q))continue;rendered++;
  const states=rows.filter(predicate).map(r=>conditionForRecord(r,cache)),off=states.filter(v=>v?.hide).length,closed=states.filter(v=>v?.availability==='inactive').length;
  const on=isOnlineCleanView()?onlineSelectedLayers.has('named:'+id):!hidden.has(id);const b=btn(`${title} · ${count.toLocaleString()}`,()=>{updateNamedLayerVisibility([id],!on);},'named-layer-choice');
  b.setAttribute('aria-pressed',String(on));b.setAttribute('aria-label',(on?'Hide ':'Show ')+title+' pins');
  if(off){b.dataset.availability=closed===count?'inactive':off===count?'unconfirmed':'partial';const status=document.createElement('small');status.className='j393-layer-status';status.textContent=closed===count?'Not active · 0 available':off===count?'No current confirmed pins':`${count-off} eligible candidates · ${off} unavailable/unconfirmed`;b.append(status);b.title=status.textContent;}
  root.append(b);
 }
 if(!rendered){const note=document.createElement('small');note.textContent=layers.length?'No matching layer names. Clear layer search.':'No named layers have mapped coordinates in this game yet.';root.append(note)}
 const count=$('namedLayerCount');if(count)count.textContent=`${layers.length} mapped layers · ${layers.filter(l=>isOnlineCleanView()?onlineSelectedLayers.has('named:'+l.id):!hidden.has(l.id)).length} enabled`;
}
const VI_GAMEPLAY_CATEGORIES=Object.freeze(['collectible','vehicle','weapon','activity','property','user']);
const LEGEND_GROUPS=[
 ['Explore world',['landmark','nature','transport','government','industry','utility','other']],
 ['Game-related places · verify use',['gunstore','modshop','dealer','fuel','safehouse','marina','garage_site','business_site']],
 ['Buildings & activities',['hotel','shop','food','office','leisure','property','activity']],
 ['Mapped gameplay locations',['collectible','vehicle','weapon','user']]
];
function renderServices(){
 const items=records().filter(r=>window.JuraLandmarks?.isService(r) && (showUnverified||!r.uncertain));
 const root=$('serviceList');if(!root)return;root.replaceChildren();
 const needle=$('serviceSearch')?.value.trim().toLowerCase()||'';
 const cat=$('serviceType')?.value||'all';
 const filtered=items.filter(r=>(cat==='all'||r.category===cat)&&(!needle||[r.name,r.category,...(r.tags||[])].join(' ').toLowerCase().includes(needle)));
 $('serviceCount').textContent=filtered.length.toLocaleString()+' mapped candidate sites · '+items.length.toLocaleString()+' total';
 for(const r of filtered.slice(0,120))root.append(card(r));
 if(filtered.length>120){const p=document.createElement('p');p.className='hint';p.textContent='Showing first 120 sites. Refine your search or use the map legend to find more.';root.append(p)}
 if(!filtered.length){const p=document.createElement('p');p.className='hint';p.textContent='No mapped service candidates found. Update GTADB data, or change your filters.';root.append(p)}
}
// Atlas 22.0: original, hand-drawn SVG silhouettes. Icons map only to the
// existing category keys; no new records, scope changes or source claims.
const ELARIO_LEGEND_SHAPES=Object.freeze({"vi-vehicle-spawn":"M2 11l3-5h14l3 5v8H2Z M5 11h14 M5 15h3 M16 15h3 M5 19v3 M19 19v3","vi-special-vehicles":"M2 12l3-5h14l3 5v7H2Z M5 12h14 M12 1l2 3 4 1-4 2-2 4-2-4-4-2 4-1Z M5 19v3 M19 19v3","vi-vehicle-requests":"M2 10h12l2 4v6H2Z M4 14h10 M5 17h2 M11 17h2 M17 3h5v5 M22 3l-7 7","vi-weapon-pickups":"M3 5h18v5h-8l-3 8H6l2-8H3Z M17 4v7 M4 21h16","vi-unique-weapons":"M4 7h16v4h-8l-3 7H5l3-7H4Z M14 3l2-2 2 2 3 1-3 2-2 2-2-2-3-2Z","vi-clothing":"M8 3l4 3 4-3 6 5-4 5-3-2v10H9V11l-3 2-4-5Z","vi-watches":"M9 2h6l1 5h-8Z M9 17h6l1 5H8Z M12 6a6 6 0 1 0 0 12 6 6 0 1 0 0-12 M12 9v3l3 2","vi-scoop":"M3 5h18v14H3Z M7 6v12 M12 6v12 M17 6v12 M3 19l2 3 M21 19l-2 3","vi-street-art":"M2 3h17v15H2Z M5 15l4-5 4 4 3-2 M7 7h.1 M15 21l7-9 M20 11l2 1","vi-easter-eggs":"M12 2c-4 0-9 9-9 14a9 7 0 0 0 18 0c0-5-5-14-9-14Z M4 13l4 3 4-3 4 3 4-3","vi-playlists":"M9 17V3l12-2v14 M9 17a4 3 0 1 1-8 0 4 3 0 1 1 8 0 M21 15a4 3 0 1 1-8 0 4 3 0 1 1 8 0 M9 7l12-2","vi-side-missions":"M3 4h18v12H10l-5 5v-5H3Z M8 8h8 M8 12h5","vi-world-crime":"M12 2l10 18H2Z M12 8v5 M12 16h.1 M5 22h14","vi-fishing":"M3 3q14 0 14 10v4q0 5-5 5t-5-5l4 1 M2 22h6 M3 3l-1 18","vi-wildlife":"M5 5a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M10 2a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M16 3a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M20 7a2 3 0 1 0 0 6 2 3 0 1 0 0-6 M5 18q7-12 14 0q2 5-7 3-9 2-7-3Z","vi-pastimes":"M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M2 12h20 M12 2v20 M5 5q14 7 14 14 M19 5Q5 12 5 19","vi-car-meets":"M2 7h8v7H2Z M14 7h8v7h-8Z M4 14v3 M8 14v3 M16 14v3 M20 14v3 M7 3h10 M7 21h10","vi-safehouses":"M2 11l10-9 10 9v11H2Z M6 12h12v10H6Z M6 16h12 M6 19h12","vi-fences":"M2 9l5-5 5 5 5-5 5 5v12H2Z M7 8v13 M12 9v12 M17 8v13 M2 15h20","vi-random":"M12 2l10 10-10 10L2 12Z M9 8a3 3 0 1 1 4 3l-1 2 M12 17h.1","vi-safes":"M3 3h18v18H3Z M6 6h12v12H6Z M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 9v6 M9 12h6","vi-races":"M4 22V3 M4 3h15l-3 5 3 5H4 M8 3v5h4v5 M12 3v5h4","vi-aerial":"M2 11a10 9 0 0 1 20 0H2 M2 11l10 9 10-9 M7 11l5 9 5-9 M12 20v2","vi-cards":"M5 3h12v17H5Z M17 6h3v16H8v-2 M11 7l3 4-3 4-3-4Z","vi-books":"M3 4q5-2 9 2q4-4 9-2v15q-5-2-9 1q-4-3-9-1Z M12 6v14 M6 8h3 M6 11h3 M15 8h3 M15 11h3","vi-packages":"M3 7l9-4 9 4v11l-9 4-9-4Z M3 7l9 4 9-4 M12 11v11 M8 5l9 4v5","vi-jumps":"M2 20h20 M3 19l10-7v7 M13 5h8v8 M21 5l-7 7 M5 8h6 M6 5h4","vi-bridges":"M2 7h20 M4 7v13 M20 7v13 M4 15q8-13 16 0 M1 20h22 M7 4v3 M17 4v3","vi-flights":"M12 2l2 8 8 5v3l-8-2-1 5h-2l-1-5-8 2v-3l8-5Z M12 5v9","vi-meditation":"M12 3a3 3 0 1 0 0 6 3 3 0 1 0 0-6 M12 10v5 M12 11l-6 3-4 1 M12 11l6 3 4 1 M9 15l-5 5h16l-5-5Z","vi-treasure":"M3 10q0-5 5-5h8q5 0 5 5v10H3Z M3 12h18 M10 10h4v5h-4Z M7 5v5 M17 5v5","vi-underwater":"M2 7q3-3 5 0t5 0t5 0t5 0 M3 12h18l-4 7H7Z M8 12V9h7v3 M2 22h20","vi-flamingos":"M11 9q-7-2-5 5q3 5 10 1l4-4 M11 9q1-5 5-5q4 0 4 3l-3 2 M12 17v5 M12 19h5v3 M6 14l4-2","vi-waink":"M2 12q10-14 20 0-10 14-20 0Z M12 8a4 4 0 1 0 0 8 4 4 0 1 0 0-8 M12 11v2","vi-doubloons":"M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20 M12 5a7 7 0 1 0 0 14 7 7 0 1 0 0-14 M10 8h3q3 0 3 4t-3 4h-3Z","vi-meteorites":"M5 3l2 7-5-2 4 6-2 3 6 5 8-2 4-7-6-5-3 3-3-5-1 5Z M9 17l3-3 4 1 1 4","vi-loot":"M3 5h18v16H3Z M3 10h18 M9 5v5 M15 5v5 M12 13v4 M12 19h.1","gs-cache": "M3 6H21V21H3Z M7 2H17V5H7Z M6 10H18V13H6Z M10 15H14V19H10Z", "stash-house": "M2 10L12 2L22 10V22H2Z M8 13H16V22H8Z M4 10H20V12H4Z", "madrazo-hit": "M12 1A11 11 0 1 0 12 23A11 11 0 1 0 12 1 M12 6A6 6 0 1 1 12 18A6 6 0 1 1 12 6 M11 10H13V14H11Z M10 11H14V13H10Z", "exotic-exports": "M3 9L6 4H18L21 9L23 12V19H20V22H16V19H8V22H4V19H1V12Z M7 6L5 10H19L17 6Z M4 13H8V16H4Z M16 13H20V16H16Z", "standard-time-trial": "M10 1H14V4H10Z M12 4A9 9 0 1 0 12 22A9 9 0 1 0 12 4 M12 7A6 6 0 1 1 12 19A6 6 0 1 1 12 7 M12 8L14 15H10Z", "rc-time-trial": "M5 8H19V20H5Z M4 10H2V17H4Z M20 10H22V17H20Z M11 8V3L18 1L19 3L13 5V8Z M8 11H16V16H8Z", "junk-energy-time-trial": "M12 1L17 1L13 9H20L7 23L10 14H4Z", "hsw-time-trial": "M2 3H6V10H10V3H14V21H10V14H6V21H2Z M16 7H23L20 12H23L16 21L18 15H15Z",
 "yeti-clues":"M12 2L19 8L17 16L12 22L7 16L5 8Z M9 10h.1 M15 10h.1 M9 15l3 2 3-2",
 "lucky-golden-clovers":"M12 12C-5 5 7 -3 12 8C17 -3 29 5 12 12C28 19 15 23 12 14C6 23 -3 14 12 12L9 22",
 "yuanbao":"M1 7Q12 14 23 7L19 18Q12 22 5 18ZM6 8Q12 -2 18 8",
 "radio-antennas":"M7 22L12 6L17 22M9 17H15M7 2Q1 7 7 12M17 2Q23 7 17 12",
 "treasure-hunt":"M2 4L8 2L16 5L22 3V20L16 22L8 19L2 21ZM12 9L18 15M18 9L12 15",
"hidden-packages":"M3 8H21V21H3Z M8 3H16V7H13V5H11V7H8Z M3 12H21V15H3Z M10 12H14V16H10Z","monkey-mosaics":"M2 2H10V10H2Z M14 2H22V10H14Z M2 14H10V22H2Z M14 14H22V22H14Z M11 8H13V16H11Z M8 11H16V13H8Z","movie-props":"M2 8H16V21H2Z M16 12L22 8V21L16 17Z M3 3H19L16 6H2Z M6 12H12V17H6Z",
 'ceo-offices':'M6 21V3h12v18 M9 7h2m2 0h2 M9 11h2m2 0h2 M9 15h2m2 0h2 M10 21v-3h4v3',
 'clubhouses-business':'M3 20V8l9-5 9 5v12z M7 13h10 M7 16h10',
 'hangars-business':'M2 20V9l10-6 10 6v11z M5 17l7-5 7 5 M12 10v9',
 'facilities-business':'M3 20V10l9-6 9 6v10z M8 20v-7h8v7 M12 2v3',
"spaceship-parts":"M7 10a5 5 0 0 1 10 0 M2 12q10-7 20 0v3q-10 7-20 0z M7 16h.1 M12 17h.1 M17 16h.1",
"letter-scraps":"M4 3h13l3 3v15H4z M17 3v4h3 M7 10h10 M7 13h10 M7 16h6",
"nuclear-waste":"M12 10a2 2 0 1 0 0 4 2 2 0 0 0 0-4 M9 9L5 3a10 10 0 0 0-3 11l7-1 M15 9l4-6a10 10 0 0 1 3 11l-7-1 M10 16l-3 6h10l-3-6",
"submarine-pieces":"M2 13a10 5 0 0 1 20 0 10 5 0 0 1-20 0 M9 8V5h6v3",
"stunt-jumps":"M2 18h20 M4 18l9-12 7 12 M14 5h6 M17 2v6",
"under-bridge":"M2 7h20 M3 19v-5a9 9 0 0 1 18 0v5 M2 10h20",
"knife-flights":"M12 2v20 M2 12l10-6 10 6-10 2z M7 21l5-3 5 3",
"epsilon-tracts":"M5 3h14v18H5z M9 7h6 M9 11h6 M9 15h6",
"playing-cards":"M5 2h14v20H5z M12 7l5 5-5 5-5-5z",
"action-figures":"M12 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6 M5 10h14 M12 8v7 M12 15l-5 7 M12 15l5 7",
"signal-jammers":"M12 5v15 M5 20h14 M8 10a5 5 0 0 1 8 0 M4 6a11 11 0 0 1 16 0",
"media-sticks":"M7 3h10v5H7z M5 8h14v13H5z M10 3v3 M14 3v3",
"ld-organics":"M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z M5 19l10-10",

 "gun-van":"M2 7h12v10H2z M14 10h4l4 4v3h-8 M5 17a2 2 0 1 0 4 0 M16 17a2 2 0 1 0 4 0 M5 10h6 M7 12h3",
 "street-dealers":"M12 2v20 M17 6H9a3 3 0 0 0 0 6h6a3 3 0 0 1 0 6H7",
 "shipwreck":"M2 13h20l-5 6H7z M6 13V7h7v6 M13 10h4v3 M2 22q3-2 6 0t6 0t6 0",
 "smoke-products":"M4 8l8-4 8 4v12H4z M4 8l8 4 8-4 M12 12v8 M8 6l8 4",
 "ls-tags":"M8 7h8l2 4v10H6V11z M9 7V3h6v4 M18 4l3-1 M19 7h3 M9 12h6",
 "hidden-caches":"M3 9h18v9H3z M3 13h18 M10 11h4v4h-4z M2 5q3-3 6 0t6 0t8 0 M2 21q3-3 6 0t6 0t8 0",
 "junk-skydives":"M2 11a10 10 0 0 1 20 0H2z M2 11l10 10 10-10 M7 11l5 10 5-10 M12 11V2",
 "cayo-chests":"M3 10a7 7 0 0 1 7-7h4a7 7 0 0 1 7 7v10H3z M3 11h18 M10 9h4v6h-4z",
 "cayo-stashes":"M13 3l5 5 M15 5l-7 8 M8 13l-5-1 1 5 4 4 5-1-1-5z",
 "ufo":"M7 10a5 5 0 0 1 10 0 M2 12q10-7 20 0v3q-10 7-20 0z M7 16h.1 M12 17h.1 M17 16h.1",
 "ghosts-exposed":"M4 21V10a8 8 0 0 1 16 0v11l-4-3-4 3-4-3z M9 10h.1 M15 10h.1",
 "pumpkins":"M12 4V2 M12 5C1 0 0 22 12 21 24 22 23 0 12 5z M7 9l2 3H5z M17 9l2 3h-4z M8 16h8",
 "snowmen":"M9 8a4 4 0 1 1 6 0 M7 3h10 M12 9a6 6 0 1 1 0 12 6 6 0 0 1 0-12 M12 13h.1 M12 17h.1",
 "slashers":"M3 21l8-8 M9 15l-3-3 3-3 6 6-3 3z M10 10L20 2v10l-4 4",
 "peyote":"M12 21V5 M12 16C4 17 3 9 5 7c5 0 7 4 7 9 M12 12c8 1 9-6 7-8-5 0-7 3-7 8",
 "nightclubs-business":"M9 18V5l11-3v13 M9 18a3 3 0 1 1-3-3h3 M20 15a3 3 0 1 1-3-3h3",
 "bunkers-business":"M2 18h20L17 7H7z M9 18v-6h6v6",
 "mc-business":"M2 17a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M14 17a4 4 0 1 0 8 0 4 4 0 0 0-8 0 M6 17l5-8 7 8 M11 9h5 M16 6h3l1 3",
 "arcades-business":"M5 3h14v18H5z M8 6h8v7H8z M9 17h3 M10.5 15.5v3 M16 17h.1",
 "cargo-warehouses":"M3 8l9-5 9 5v13H3z M7 12h10v9 M7 15h10 M7 18h10",
 "vehicle-warehouses":"M3 8l9-5 9 5v13H3z M6 17l2-5h8l2 5v3H6z",
 "auto-shops-business":"M15 4a5 5 0 0 0-7 6l-5 5 4 4 5-5a5 5 0 0 0 7-6l-4 4-3-3z",
 "agencies-business":"M5 21V4h14v17z M9 8h2m3 0h2M9 12h2m3 0h2M10 21v-5h4v5",
 "salvage-yards":"M4 7h16 M6 7l1 14h10l1-14 M9 7V3h6v4 M10 11v6 M14 11v6",
 "bail-offices":"M12 3v18 M4 7h16 M5 7l-3 7h6z M19 7l-3 7h6z M7 21h10",
 "casino":"M4 4h16v16H4z M8 8h.1 M16 8h.1 M12 12h.1 M8 16h.1 M16 16h.1",

 collectible:'M5 8l4-5h6l4 5-7 13z M5 8h14 M9 8l3 13 3-13',
 vehicle:'M5 15l2-7h10l2 7M4 15h16v4h-3v-2H7v2H4z M7 12h10',
 property:'M3 11l9-7 9 7M6 10v10h12V10M10 20v-7h4v7',
 weapon:'M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z',
 activity:'M12 3l2.7 6 6.3.5-4.9 4.5 1.8 7-5.9-4-5.9 4 1.8-7L3 9.5 9.3 9z',
 gunstore:'M4 8h13l3 4-4 3h-4v5H9v-5H4z M16 8v7',
 modshop:'M15 4a5 5 0 0 0-7 6l-5 5 4 4 5-5a5 5 0 0 0 7-6l-4 4-3-3z',
 dealer:'M4 16V9l4-3h8l4 3v7z M8 13h8 M6 18h2 M16 18h2',
 fuel:'M5 20V5h11v15M5 11h11M16 9h2l3 3v6a2 2 0 0 1-4 0v-3',
 safehouse:'M3 11l9-7 9 7M6 10v10h12V10M10 15v-2h4v2 M12 15v3',
 marina:'M3 14l3 5h12l3-5z M12 4v10 M12 5l6 7h-6 M3 21q4-2 8 0t10 0',
 garage_site:'M4 20V8l8-5 8 5v12 M7 20v-9h10v9 M7 14h10 M7 17h10',
 business_site:'M4 21V5h16v16 M8 9h2m4 0h2M8 13h2m4 0h2M10 21v-4h4v4',
 landmark:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z',
 transport:'M4 18h9l-3-3 M13 18l-3 3 M5 7h14l-3-3 M19 7l-3 3',
 shop:'M5 9V6h14v3M4 9h16l-1 12H5z M9 9V5a3 3 0 0 1 6 0v4',
 food:'M5 3v8m3-8v8M3 3v6a4 4 0 0 0 7 0V3M7 12v9 M17 3q-4 6 0 10h2V3z M19 13v8',
 hotel:'M3 19V8M3 15h18v4 M7 15v-4h6v4 M14 12h7v3',
 nature:'M20 4C10 4 4 8 4 15a5 5 0 0 0 5 5c7 0 11-6 11-16z M5 19l10-10',
 leisure:'M4 7h16v5a3 3 0 0 0 0 6H4a3 3 0 0 0 0-6z M12 7v11',
 government:'M2 9l10-6 10 6z M4 10h16 M6 10v9M11 10v9M16 10v9M3 20h18',
 office:'M5 21V4h14v17M8 8h2m4 0h2M8 12h2m4 0h2M8 16h2m4 0h2',
 industry:'M3 21V10l6 4v-4l6 4V6h6v15z M6 18h2m3 0h2m3 0h2',
 utility:'M13 2L5 13h6l-1 9 9-13h-6z',
 other:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M9 9a3 3 0 1 1 4 3v2 M12 18h.01',
 user:'M12 3l6 6v8l-6 4-6-4V9z M12 7v10 M8 12h8'
});
/* Filled Tabler Icons, MIT, © Paweł Kuna. See licenses/tabler-icons-MIT.txt. */
const GAMEPLAY_FILLED_ICONS=Object.freeze({"gun-van":["M2 6H15L22 12V18H20A3 3 0 0 1 14 18H9A3 3 0 0 1 3 18H2Z M15 8V12H19Z"],"street-dealers":["M16 2A5 5 0 1 1 16 12A5 5 0 1 1 16 2Z M2 13L8 11L13 15H20Q24 16 20 19L14 22L2 18Z"],"ufo":["M12 3c3.067 0 5.6 2.29 5.957 5.246c3.067 .903 5.043 2.476 5.043 4.478c0 2.3 -2.653 4.053 -6.427 4.833l1.26 1.888a1 1 0 1 1 -1.665 1.11l-1.78 -2.67c-.77 .076 -1.57 .115 -2.388 .115c-.966 0 -1.905 -.055 -2.801 -.16l-1.305 2.607a1 1 0 0 1 -1.788 -.894l1.028 -2.06c-3.618 -.807 -6.134 -2.529 -6.134 -4.768c0 -1.999 1.981 -3.58 5.044 -4.483c.36 -2.955 2.89 -5.242 5.956 -5.242m.01 10l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m-5 -1l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m10 0l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m-5.01 -7c-2.11 0 -3.835 1.618 -3.989 3.667a1 1 0 0 1 .057 .4c.104 .087 .348 .251 .768 .419c.806 .322 1.94 .514 3.164 .514s2.358 -.192 3.164 -.514c.445 -.178 .693 -.352 .789 -.435l-.003 -.051q 0 -.113 .029 -.229l.014 -.046c-.125 -2.076 -1.864 -3.725 -3.993 -3.725"],"ghosts-exposed":["M12 3a8 8 0 0 1 7.996 7.75l.004 .25l-.001 6.954l.01 .103a2.78 2.78 0 0 1 -1.468 2.618l-.163 .08c-1.053 .475 -2.283 .248 -3.129 -.593l-.137 -.146a.65 .65 0 0 0 -1.024 0a2.65 2.65 0 0 1 -4.176 0a.65 .65 0 0 0 -.512 -.25c-.2 0 -.389 .092 -.55 .296a2.78 2.78 0 0 1 -4.859 -2.005l.008 -.091l.001 -6.966l.004 -.25a8 8 0 0 1 7.996 -7.75zm2.82 10.429a1 1 0 0 0 -1.391 -.25a2.5 2.5 0 0 1 -2.858 0a1 1 0 0 0 -1.142 1.642a4.5 4.5 0 0 0 5.142 0a1 1 0 0 0 .25 -1.392zm-4.81 -4.429l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993zm4 0l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993z"],"spaceship-parts":["M12 3c3.067 0 5.6 2.29 5.957 5.246c3.067 .903 5.043 2.476 5.043 4.478c0 2.3 -2.653 4.053 -6.427 4.833l1.26 1.888a1 1 0 1 1 -1.665 1.11l-1.78 -2.67c-.77 .076 -1.57 .115 -2.388 .115c-.966 0 -1.905 -.055 -2.801 -.16l-1.305 2.607a1 1 0 0 1 -1.788 -.894l1.028 -2.06c-3.618 -.807 -6.134 -2.529 -6.134 -4.768c0 -1.999 1.981 -3.58 5.044 -4.483c.36 -2.955 2.89 -5.242 5.956 -5.242m.01 10l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m-5 -1l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m10 0l-.127 .007a1 1 0 0 0 .117 1.993l.127 -.007a1 1 0 0 0 -.117 -1.993m-5.01 -7c-2.11 0 -3.835 1.618 -3.989 3.667a1 1 0 0 1 .057 .4c.104 .087 .348 .251 .768 .419c.806 .322 1.94 .514 3.164 .514s2.358 -.192 3.164 -.514c.445 -.178 .693 -.352 .789 -.435l-.003 -.051q 0 -.113 .029 -.229l.014 -.046c-.125 -2.076 -1.864 -3.725 -3.993 -3.725"],"agencies-business":["M22 13.478v4.522a3 3 0 0 1 -3 3h-14a3 3 0 0 1 -3 -3v-4.522l.553 .277a20.999 20.999 0 0 0 18.897 -.002l.55 -.275zm-8 -11.478a3 3 0 0 1 3 3v1h2a3 3 0 0 1 3 3v2.242l-1.447 .724a19.002 19.002 0 0 1 -16.726 .186l-.647 -.32l-1.18 -.59v-2.242a3 3 0 0 1 3 -3h2v-1a3 3 0 0 1 3 -3h4zm-2 8a1 1 0 0 0 -1 1a1 1 0 1 0 2 .01c0 -.562 -.448 -1.01 -1 -1.01zm2 -6h-4a1 1 0 0 0 -1 1v1h6v-1a1 1 0 0 0 -1 -1z"],"mc-business":["M15 5a1 1 0 0 1 .894 .553l3.225 6.449l.08 .003a4 4 0 1 1 -4.199 3.995l.005 -.2a4 4 0 0 1 2.111 -3.33l-.557 -1.115l-3.352 3.352a1 1 0 0 1 -.707 .293h-3.626q .124 .481 .126 1a4 4 0 1 1 -8 0l.005 -.2a4 4 0 0 1 6.33 -3.049l1.749 -1.751h-3.084a1 1 0 0 1 -.993 -.883l-.007 -.117a1 1 0 0 1 1 -1h9.381l-1 -2h-1.381a1 1 0 0 1 -.993 -.883l-.007 -.117a1 1 0 0 1 1 -1z"],"shipwreck":["M2 13H22L17 19H7Z M7 7H15V12H7Z M10 3H12V7H10Z M2 21L6 19L10 21L14 19L18 21L22 19V22H2Z"],"ls-tags":["M8 7H16L18 10V22H6V10Z M9 3H15V6H9Z M18 3H21V5H18Z M21 7H23V9H21Z"],"hidden-caches":["M10 3A2 2 0 1 1 14 3A2 2 0 1 1 10 3Z M10 6H14V10H18V13H14V19Q20 18 20 13L24 16L21 21L12 23L3 21L0 16L4 13Q4 18 10 19V13H6V10H10Z"],"smoke-products":["M2 7L12 2L22 7L12 12Z M2 9L11 14V22L2 17Z M13 14L22 9V17L13 22Z"],"junk-skydives":["M1 10Q2 1 12 1Q22 1 23 10L17 8L12 10L7 8Z M2 11L5 11L12 18L19 11H22L14 20H10Z M10 20H14V23H10Z"],"cayo-chests":["M2 9Q2 3 8 3H16Q22 3 22 9V11H2Z M2 13H10V17H14V13H22V22H2Z M11 10H13V15H11Z"],"cayo-stashes":["M16 2L22 5L19 9L14 6Z M17 8L10 16L8 14L15 6Z M7 12L13 18Q8 24 2 22Q1 16 7 12Z"],"vehicle":["M6 5H18L22 13V20H18V17H6V20H2V13Z M7 7L5 12H19L17 7Z"],"weapon":["M2 7H22V12H13L11 20H6L8 12H2Z"],"fuel":["M3 2H16V22H3Z M6 5H13V10H6Z M17 8L21 11V18H19V12L17 10Z"],"food":["M4 2H6V9H8V2H10V10L8 13V22H6V13L4 10Z M18 2Q13 8 15 13H18V22H20V2Z"],"property":["M1 11L12 2L23 11H20V22H14V15H10V22H4V11Z"],"shop":["M3 8H21L22 22H2Z M8 7V5Q8 1 12 1Q16 1 16 5V7H14V5Q14 3 12 3Q10 3 10 5V7Z"]});
// Original Elario GTA V silhouettes; the existing credited icon set is unchanged.
const ELARIO_V_FILLED_ICONS=Object.freeze({"gs-cache": ["M3 6H21V21H3Z M7 2H17V5H7Z M6 10H18V13H6Z M10 15H14V19H10Z"], "stash-house": ["M2 10L12 2L22 10V22H2Z M8 13H16V22H8Z M4 10H20V12H4Z"], "madrazo-hit": ["M12 1A11 11 0 1 0 12 23A11 11 0 1 0 12 1 M12 6A6 6 0 1 1 12 18A6 6 0 1 1 12 6 M11 10H13V14H11Z M10 11H14V13H10Z"], "exotic-exports": ["M3 9L6 4H18L21 9L23 12V19H20V22H16V19H8V22H4V19H1V12Z M7 6L5 10H19L17 6Z M4 13H8V16H4Z M16 13H20V16H16Z"], "standard-time-trial": ["M10 1H14V4H10Z M12 4A9 9 0 1 0 12 22A9 9 0 1 0 12 4 M12 7A6 6 0 1 1 12 19A6 6 0 1 1 12 7 M12 8L14 15H10Z"], "rc-time-trial": ["M5 8H19V20H5Z M4 10H2V17H4Z M20 10H22V17H20Z M11 8V3L18 1L19 3L13 5V8Z M8 11H16V16H8Z"], "junk-energy-time-trial": ["M12 1L17 1L13 9H20L7 23L10 14H4Z"], "hsw-time-trial": ["M2 3H6V10H10V3H14V21H10V14H6V21H2Z M16 7H23L20 12H23L16 21L18 15H15Z"],"yeti-clues":["M12 1L21 8L19 16L12 23L5 16L3 8Z M7 9H10V12H7Z M14 9H17V12H14Z M9 16L12 19L15 16L12 14Z"],"hidden-packages":["M3 8H21V21H3Z M8 3H16V7H13V5H11V7H8Z M3 12H21V15H3Z M10 12H14V16H10Z"],"monkey-mosaics":["M2 2H10V10H2Z M14 2H22V10H14Z M2 14H10V22H2Z M14 14H22V22H14Z M11 8H13V16H11Z M8 11H16V13H8Z"],"movie-props":["M2 8H16V21H2Z M16 12L22 8V21L16 17Z M3 3H19L16 6H2Z M6 12H12V17H6Z"],"ceo-offices":["M5 2H19V22H5Z M8 5V8H10V5Z M14 5V8H16V5Z M8 10V13H10V10Z M14 10V13H16V10Z M10 16V22H14V16Z"],"clubhouses-business":["M2 9L12 3L22 9V21H2Z M6 12V15H18V12Z M6 17V19H18V17Z"],"hangars-business":["M1 10L12 3L23 10V22H1Z M4 13V20H20V13Z M10 9H14L16 13H8Z"],"facilities-business":["M3 8L12 3L21 8V21H3Z M7 11V13H17V11Z M8 17V21H16V17Z M11 1H13V3H11Z"],"letter-scraps":["M3 2H16L21 7V22H3Z M13 4V9H18Z M6 11V13H18V11Z M6 15V17H15V15Z"],"nuclear-waste":["M12 9A3 3 0 1 1 12 15A3 3 0 1 1 12 9Z M9 8L5 2Q0 6 1 12L8 11Z M15 8L19 2Q24 6 23 12L16 11Z M9 16L5 22H19L15 16Z"],"submarine-pieces":["M1 13L4 9L7 11Q9 8 12 8H14V4H18V9Q23 11 23 14Q20 19 12 19Q7 19 4 16L1 19Z M9 12V15H12V12Z M15 12V15H18V12Z"],"stunt-jumps":["M1 23H23V19H9L18 8L15 5Z M13 2H23V12L20 9V5H16Z"],"under-bridge":["M2 4H22V8H2Z M3 10H21V22H17V16Q12 9 7 16V22H3Z"],"knife-flights":["M12 1L15 9L23 13V16L15 14V20L18 22H6L9 20V14L1 16V13L9 9Z"],"epsilon-tracts":["M4 2H20V22H4Z M8 6V8H16V6Z M8 10V12H16V10Z M8 14V16H13V14Z"],"playing-cards":["M4 2H20V22H4Z M12 5L6 12L12 19L18 12Z"],"action-figures":["M12 1A4 4 0 1 1 12 9A4 4 0 1 1 12 1Z M4 10H20V13H15V16L20 22H15L12 18L9 22H4L9 16V13H4Z"],"signal-jammers":["M3 7H6V1H8V7H16V1H18V7H21V22H3ZM6 10V13H18V10ZM6 16V18H13V16ZM16 16V19H18V16Z"],"media-sticks":["M7 2H17V8H20V22H4V8H7Z M9 3V6H11V3Z M13 3V6H15V3Z M8 12V16H16V12Z"],"ld-organics":["M21 2Q5 2 3 13Q2 19 8 21L2 23L4 24L11 20Q22 15 21 2Z M7 17L16 7L14 11L10 17Z"],"pumpkins":["M10 1H14V5Q24 3 23 14Q22 23 12 22Q1 23 1 13Q1 4 10 5Z M6 9L9 13H3Z M18 9L21 13H15Z M6 16L9 19H15L18 16L15 17L12 15L9 17Z"],"snowmen":["M7 1H17V5H20V7H4V5H7Z M12 8C18 8 19 15 16 16C25 22 17 24 12 24C7 24 -1 22 8 16C5 15 6 8 12 8Z M9 11H11V13H9Z M13 11H15V13H13Z M11 18H13V20H11Z"],"slashers":["M19 1Q23 2 22 7L12 16L8 12Z M7 12L12 17L10 19L8 17L3 22L1 20L6 15L4 13Z"],"peyote":["M9 22V4Q12 0 15 4V10H17V7Q20 4 22 7V13Q22 16 15 16V22Z M2 8Q4 5 6 8V12H8V17H6Q2 17 2 13Z"],"nightclubs-business":["M8 4L21 1V17Q20 21 16 21Q12 21 12 17Q12 14 17 14V7L12 8V20Q11 23 7 23Q2 23 2 19Q2 15 8 16Z"],"bunkers-business":["M2 9L8 4H16L22 9V22H2Z M7 13V22H17V13Z M5 9H19L15 6H9Z"],"arcades-business":["M5 2H19L21 9L19 15V22H5V15L3 9Z M7 5V11H17V5Z M7 14V16H11V14Z M14 14V16H17V14Z"],"cargo-warehouses":["M2 8L12 2L22 8V22H2Z M6 11V22H18V11Z M8 13H16V15H8Z M8 17H16V19H8Z"],"vehicle-warehouses":["M1 8L12 2L23 8V22H1Z M5 11V22H19V11Z M8 14H16L18 18V21H6V18Z"],"auto-shops-business":["M17 2Q23 2 22 9L18 6L15 9L18 12Q15 14 12 12L4 22L1 19L10 10Q8 5 12 2L15 5Z"],"salvage-yards":["M3 5H9V2H15V5H21V8H3Z M5 10H19L17 23H7Z M9 12V20H11V12Z M13 12V20H15V12Z"],"bail-offices":["M10 2H14V5H22V7H14V20H19V23H5V20H10V7H2V5H10Z M1 8L5 16H9L5 8Z M15 16H23L19 8Z"],"casino":["M3 3H21V21H3Z M6 6V9H9V6Z M15 6V9H18V6Z M10 10V14H14V10Z M6 15V18H9V15Z M15 15V18H18V15Z"],"collectible":["M3 7L7 2H17L21 7L12 23Z M7 8L12 19L17 8Z"],"activity":["M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z"],"gunstore":["M2 5H21V10H15L13 13H11L9 21H4L7 12H2Z"],"modshop":["M15 2Q21 0 23 5L18 8L16 6L13 9L16 12L12 14L4 22L1 19L10 10Q7 6 15 2Z"],"dealer":["M4 4H20V8H4Z M6 10H18L22 16V22H18V19H6V22H2V16Z M8 12L5 15H19L16 12Z"],"safehouse":["M1 11L12 1L23 11H20V22H4V11Z M9 13V22H15V13Z M10 9V11H14V9Z"],"marina":["M11 1H13V14H22L18 20H6L2 14H11Z M14 4L20 12H14Z M2 22H22V24H2Z"],"garage_site":["M2 7L12 2L22 7V22H2Z M6 10V22H18V10Z M8 12H16V14H8Z M8 16H16V18H8Z"],"business_site":["M3 5H21V22H3Z M6 8V11H9V8Z M15 8V11H18V8Z M6 13V16H9V13Z M15 13V16H18V13Z M10 17V22H14V17Z"],"landmark":["M12 1L15 9L23 12L15 15L12 23L9 15L1 12L9 9Z"],"transport":["M1 5H17V1L23 7L17 13V9H1Z M23 19H7V23L1 17L7 11V15H23Z"],"hotel":["M2 5H5V13H22V21H19V18H5V21H2Z M7 9H12V12H7Z M14 8H21V12H14Z"],"nature":["M22 2Q6 1 3 12Q2 18 7 20L2 22L4 24L10 20Q23 16 22 2Z M7 17L17 7L15 11L11 16Z"],"leisure":["M2 5H22V10Q17 12 22 14V19H2V14Q7 12 2 10Z M10 7V17H12V7Z"],"government":["M1 8L12 1L23 8Z M3 10H21V12H3Z M4 13H7V20H4Z M10 13H14V20H10Z M17 13H20V20H17Z M2 21H22V23H2Z"],"office":["M4 2H15V22H4Z M16 9H21V22H16Z M7 5V8H10V5Z M7 11V14H10V11Z M7 17V22H11V17Z"],"industry":["M1 10L8 14V7L15 11V2H20V22H1Z M4 17V20H7V17Z M10 17V20H13V17Z M16 17V20H18V17Z"],"utility":["M14 1L3 14H10L8 23L21 9H14Z"],"other":["M12 1L23 12L12 23L1 12Z M10 6V14H14V6Z M10 16V19H14V16Z"],"user":["M12 1L21 6V15L12 23L3 15V6Z M10 6V17H14V6Z M7 10V13H17V10Z"],"lucky-golden-clovers":["M12 10C4 0 12 -1 12 2C15 -2 20 2 13 11C23 3 26 10 22 11C26 15 21 19 13 12C21 21 15 23 12 20C9 23 6 20 10 15Q9 20 5 23L4 21Q9 18 11 12C3 19 -2 14 2 11C-2 8 4 4 11 11Z"],"yuanbao":["M1 7Q12 14 23 7L19 18Q12 22 5 18ZM6 8Q12 -3 18 8Q12 11 6 8Z"],"radio-antennas":["M11 7H13L18 22H15L14 19H10L9 22H6ZM12 11L11 16H13ZM8 3Q2 7 8 11L6 13Q-2 7 6 1ZM16 3Q22 7 16 11L18 13Q26 7 18 1ZM10 6A2 2 0 1 0 14 6A2 2 0 1 0 10 6"],"treasure-hunt":["M1 5L8 2L16 5L23 2V19L16 22L8 19L1 22ZM7 6V16H9V6ZM12 10L15 13L12 16L14 18L17 15L19 17L21 15L19 13L21 11L19 9L17 11L14 8Z"]});
function filledGameplayIcon(key){return GAMEPLAY_FILLED_ICONS[key]||((game==='5'||game==='6')?ELARIO_V_FILLED_ICONS[key]:undefined)}
function originalVIcon(key){return (game==='5'||game==='6')&&!GAMEPLAY_FILLED_ICONS[key]&&!!ELARIO_V_FILLED_ICONS[key]}
function elarioLegendGlyph(cat){
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 svg.setAttribute('focusable','false');svg.setAttribute('class','elario-legend-glyph');
 const filled=filledGameplayIcon(cat);if(filled){for(const d of filled){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill','currentColor');if(originalVIcon(cat))p.setAttribute('fill-rule','evenodd');svg.append(p)}return svg;}
 const path=document.createElementNS(ns,'path');
 path.setAttribute('d',ELARIO_LEGEND_SHAPES[cat]||ELARIO_LEGEND_SHAPES.other);
 path.setAttribute('fill','none');path.setAttribute('stroke','currentColor');
 path.setAttribute('stroke-width','1.85');path.setAttribute('stroke-linecap','round');
 path.setAttribute('stroke-linejoin','round');svg.append(path);
 return svg;
}
window.TeamJuraAtlasGlyph22=Object.freeze({create:elarioLegendGlyph});

const GAMEPLAY_BUSINESSES=['ceo-offices','nightclubs-business','bunkers-business','clubhouses-business','mc-business','cargo-warehouses','vehicle-warehouses','hangars-business','facilities-business','agencies-business','auto-shops-business','arcades-business','salvage-yards','bail-offices','casino'];
const GAMEPLAY_EVENTS=['gun-van','street-dealers','shipwreck','ls-tags','hidden-caches','smoke-products','junk-skydives','cayo-chests','cayo-stashes','ufo','ghosts-exposed','slashers','pumpkins','peyote','snowmen','yeti-clues'];
const GAMEPLAY_EVENT_COLORS={'gun-van':'#52657d','street-dealers':'#bf8aff','shipwreck':'#75baff','ls-tags':'#f66aa8','hidden-caches':'#70e4e5','smoke-products':'#57d881','junk-skydives':'#ff9050','ufo':'#d7e997','ghosts-exposed':'#e6e5ff','slashers':'#ff8f97','pumpkins':'#ffae71','peyote':'#b9e68d','snowmen':'#c7ecff','yeti-clues':'#e0c9ff','cayo-chests':'#efd08a','cayo-stashes':'#e2b886'};
const GAMEPLAY_COLLECTIONS=[["spaceship-parts","Spaceship parts",/spaceship parts?/i],["letter-scraps","Letter scraps",/letter scraps?/i],["nuclear-waste","Nuclear waste",/nuclear waste/i],["submarine-pieces","Submarine pieces",/submarine pieces?/i],["stunt-jumps","Stunt jumps",/stunt jumps?/i],["under-bridge","Under the bridge",/under the bridge|bridge challenges?/i],["knife-flights","Knife flights",/knife flights?/i],["epsilon-tracts","Epsilon tracts",/epsilon tracts?/i],["hidden-packages","Hidden packages",/hidden (?:underwater )?packages?/i],["monkey-mosaics","Monkey mosaics",/monkey mosaics?/i],["peyote","Story peyote plants",/peyote plants?/i],["playing-cards","Playing cards",/playing cards?/i],["action-figures","Action figures",/action figures?/i],["signal-jammers","Signal jammers",/signal jammers?/i],["media-sticks","Media sticks",/media sticks?/i],["ld-organics","LD Organics",/ld organics/i],["movie-props","Movie props",/movie props?/i]];
const ONLINE_COLLECTION_KEYS=new Set(['stunt-jumps','playing-cards','action-figures','signal-jammers','media-sticks','ld-organics','movie-props']);
// Checklist slots and map references have independent identities and counts.
const ONLINE_CHECKLIST_TOTALS=Object.freeze({"playing-cards":54,"action-figures":100,"signal-jammers":50,"ld-organics":100,"movie-props":10,"media-sticks":9});
function collectionCoverage(key,count){
 const total=mode==='online'&&ONLINE_CHECKLIST_TOTALS[key];
 const pins=count?count+(count===1?' mapped pin':' mapped pins'):'No mapped pins';
 return total?pins+' · '+total+' checklist slots':count?count+' mapped':'Not mapped';
}
function collectionApplies(key,scope){return scope==='online'?ONLINE_COLLECTION_KEYS.has(key):(!ONLINE_COLLECTION_KEYS.has(key)||key==='stunt-jumps')}
function gameplayCollectionKey(r){if(r.id?.startsWith('online-ref-'))return r.collectionType||null;if(r.scope==='online'&&r.id?.startsWith('atlas-season-'))return r.activityId;if(r.category!=='collectible'&&r.sourceId!=='story')return null;return GAMEPLAY_COLLECTIONS.find(v=>v[0]===r.collectionType||v[2].test([r.collectionType,r.name].filter(Boolean).join(' ')))?.[0]||null}
const gameplayPathCache=new Map();
function gameplayGlyphKey(r){if(game==='6'&&r?.viDiscovery)return r.viDiscovery;if(game==='5'&&mode==='online'&&r?.privateActivity)return r.activityId;if(r?.businessKey)return r.businessKey;if(r?.id?.startsWith('online-ref-'))return r.collectionType;
 if(game!=='5'||!r)return r?.category||'other';
 if(mode==='online'){
  if(/^ghost-\d+$/.test(r.activityId||''))return 'ghosts-exposed';
  if(GAMEPLAY_EVENTS.includes(r.activityId))return r.activityId;
  for(const id of GAMEPLAY_EVENTS)if(matchesEventResearch({id},r))return id;
  for(const id of GAMEPLAY_BUSINESSES){const layer=NAMED_LAYERS.find(l=>l[0]===id);if(layer?.[2](r))return id;}
 }
 return gameplayCollectionKey(r)||r.category||'other';
}
const GAMEPLAY_TYPE_COLORS=Object.freeze({"vi-vehicle-spawn":"#8cc9f2","vi-special-vehicles":"#f5c56c","vi-vehicle-requests":"#9ee1bb","vi-weapon-pickups":"#b4cad8","vi-unique-weapons":"#e9ca8f","vi-clothing":"#e5b9d2","vi-watches":"#f4cf85","vi-scoop":"#a2d7db","vi-street-art":"#ef9ece","vi-easter-eggs":"#c2a9ef","vi-playlists":"#94d1ed","vi-side-missions":"#dab0ff","vi-world-crime":"#efad9b","vi-fishing":"#7bcfe9","vi-wildlife":"#b2d68e","vi-pastimes":"#f4bb95","vi-car-meets":"#9ed7f5","vi-safehouses":"#a6d3a5","vi-fences":"#d9b8a1","vi-random":"#efadff","vi-safes":"#f1c98a","vi-races":"#ff9b8c","vi-aerial":"#9ed9f6","vi-cards":"#f4abd9","vi-books":"#a5bcff","vi-packages":"#8ddcc5","vi-jumps":"#ffae7e","vi-bridges":"#79d7fb","vi-flights":"#d5b8ff","vi-meditation":"#a5eab0","vi-treasure":"#ffdc7c","vi-underwater":"#72c7ec","vi-flamingos":"#ff8fc6","vi-waink":"#b6e0fe","vi-doubloons":"#ffe287","vi-meteorites":"#c9a9ef","vi-loot":"#e9d58b","gs-cache": "#8ed6ab", "stash-house": "#e8b87f", "madrazo-hit": "#f69b9b", "exotic-exports": "#8dd8ef", "standard-time-trial": "#f7d18c", "rc-time-trial": "#b3b7ff", "junk-energy-time-trial": "#e6e96e", "hsw-time-trial": "#f4a7e0","ceo-offices":"#91b9ff","nightclubs-business":"#e49bff","bunkers-business":"#c4dc9b","clubhouses-business":"#f4b66a","mc-business":"#f4b66a","cargo-warehouses":"#ff8b77","vehicle-warehouses":"#85ccff","hangars-business":"#a9baff","facilities-business":"#a4d6b4","agencies-business":"#cbb4ff","auto-shops-business":"#8ed6ee","arcades-business":"#f4a7cf","salvage-yards":"#d4a18a","bail-offices":"#e7c58c","casino":"#f4cb83","spaceship-parts":"#b6e99b","letter-scraps":"#f5e0ad","nuclear-waste":"#b5ed76","submarine-pieces":"#70e4e5","stunt-jumps":"#ff9b83","under-bridge":"#8ec8ff","knife-flights":"#b8b1ff","epsilon-tracts":"#e7a9ff","playing-cards":"#f4a7cf","action-figures":"#ffbe7a","signal-jammers":"#89e8af","media-sticks":"#b2b9ff","ld-organics":"#a5e68c","hidden-packages":"#82c9ed","monkey-mosaics":"#f7a472","movie-props":"#e4c5ff","lucky-golden-clovers":"#ffcf38","yuanbao":"#ffb932","radio-antennas":"#79dfff","treasure-hunt":"#ffe4a7"});
function gameplayGlyphColor(key,r){return GAMEPLAY_EVENT_COLORS[key]||GAMEPLAY_TYPE_COLORS[key]||CATEGORIES[key]?.[1]||CATEGORIES[r?.category]?.[1]||'#e9c789'}
function displayGlyphKey(r){return isViLandmark(r)?'landmark':gameplayGlyphKey(r)}
function displayGlyphColor(r){return isViLandmark(r)?'#fff1cf':gameplayGlyphColor(displayGlyphKey(r),r)}
function paintGlyph(glyph,color){glyph.style.setProperty('color',color,'important');for(const path of glyph.querySelectorAll('path')){for(const property of ['fill','stroke'])if(path.getAttribute(property)==='currentColor'){path.setAttribute(property,color);path.style.setProperty(property,color,'important')}}return glyph}
const ROTATION_REFERENCE_OUTLINE=Object.freeze({radius:14,color:'#cbd5e1',back:'#1b112b',dash:[3,2.5]});
function addRotationReferenceOutline(svg){
 const outline=ROTATION_REFERENCE_OUTLINE,ns='http://www.w3.org/2000/svg';svg.setAttribute('viewBox','-4 -4 32 32');
 const circle=(color,width)=>{const node=document.createElementNS(ns,'circle');node.setAttribute('cx','12');node.setAttribute('cy','12');node.setAttribute('r',String(outline.radius));node.setAttribute('fill','none');node.setAttribute('stroke',color);node.setAttribute('stroke-width',String(width));return node};
 const back=circle(outline.back,2.8),ring=circle(outline.color,1.2);ring.setAttribute('stroke-dasharray',outline.dash.join(' '));ring.setAttribute('class','jura-approximate-reference-outline');svg.prepend(back,ring);return svg;
}
function displayGlyph(r){if(!isViLandmark(r)){const glyph=paintGlyph(elarioLegendGlyph(displayGlyphKey(r)),displayGlyphColor(r));return glyph}const span=document.createElement('span');span.className='j4744-compact-landmark';span.setAttribute('aria-hidden','true');span.textContent='◆';return span}
function drawGameplayGlyph(r,x,y,cache,selected=false){
 // Approximate references retain their activity glyph; the dashed screen-space outline is not a search radius.
 const approximate=isApproximateRotationReference(r);
 if(typeof Path2D!=='function')return false;
 const key=gameplayGlyphKey(r),filled=filledGameplayIcon(key),shape=filled?filled.join(' '):ELARIO_LEGEND_SHAPES[key];if(!shape)return false;
 let path=gameplayPathCache.get(shape);if(!path){path=new Path2D(shape);gameplayPathCache.set(shape,path)}
 const condition=conditionForRecord(r,cache),done=!!progress[doneKey(r)];
 ctx.save();ctx.translate(x,y);const size=selected?28:(approximate||condition?.status==='active')?24:camera.z<2.5?13:17;ctx.scale(size/24,size/24);ctx.translate(-12,-12);
 if(selected){ctx.beginPath();ctx.arc(12,12,approximate?17:14,0,Math.PI*2);ctx.strokeStyle='#1b112b';ctx.lineWidth=4;ctx.stroke();ctx.strokeStyle='#ffe48b';ctx.lineWidth=1.7;ctx.stroke()}
 ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=key==='gun-van'?'#cbd5e1':'#1b112b';ctx.lineWidth=filled?2.8:4.8;ctx.stroke(path);
 ctx.strokeStyle=gameplayGlyphColor(key,r);ctx.lineWidth=2.15;ctx.globalAlpha=done?.65:1;if(filled){ctx.fillStyle=ctx.strokeStyle;if(originalVIcon(key))ctx.fill(path,'evenodd');else ctx.fill(path)}else ctx.stroke(path);
 if(!approximate&&condition?.status==='active'&&!done){ctx.globalAlpha=1;ctx.beginPath();ctx.arc(23,1,2.7,0,Math.PI*2);ctx.fillStyle='#1b112b';ctx.fill();ctx.beginPath();ctx.arc(23,1,1.65,0,Math.PI*2);ctx.fillStyle='#ffe48b';ctx.fill()}
 if(done){ctx.globalAlpha=1;ctx.beginPath();ctx.moveTo(15,19);ctx.lineTo(18,22);ctx.lineTo(24,15);ctx.lineWidth=4;ctx.strokeStyle='#1b112b';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle='#91e3b0';ctx.stroke();}
 ctx.restore();return true;
}
function quickLegendRow(key,title,detail,on,toggle,focus,color){
 const row=document.createElement('div');row.className='legend-row j4730-quick-row';row.dataset.legendKey=key;
 const b=btn(title,toggle,'legend-choice');if(!focus&&/No mapped|Not mapped/.test(detail))b.disabled=true;b.setAttribute('aria-pressed',String(on));const glyph=document.createElement('i');glyph.className='legend-symbol j4730-flat-symbol';glyph.style.color=color;glyph.append(paintGlyph(elarioLegendGlyph(key),color));b.prepend(glyph);
 if(key==='media-sticks'&&detail)detail='35 possible locations · includes search areas';if(detail){const small=document.createElement('small');small.className='j4730-legend-state';small.textContent=detail;b.append(small)}
 row.append(b);if(focus)row.append(btn('Map',focus,'legend-only'));
 const guide=game==='5'&&mode==='online'&&onlineGuides[key];
 if(guide){
  const state=b.querySelector('small');if(state)state.textContent+=' · '+guide[0];
  const help=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('p');
  help.className='atlas-pin-help';summary.textContent='How it works';body.textContent=guide[1];help.append(summary,body);row.append(help);
 }
 return row;
}
for(const [key,title] of Object.entries(onlineSetNames)){
 if(!GAMEPLAY_COLLECTIONS.some(row=>row[0]===key))GAMEPLAY_COLLECTIONS.push([key,title,/(?!)/]);
 ONLINE_COLLECTION_KEYS.add(key);
}
for(const layer of NAMED_LAYERS){
 if(Object.values(onlinePropertyKeys).includes(layer[0])){
  const original=layer[2];
  layer[2]=r=>game==='5'&&mode==='online'?(layer[0]==='ceo-offices'?['gtadb-5-L157','gtadb-5-L377','gtadb-5-L353','gtadb-5-L429'].includes(r.id):r.businessKey===layer[0]):original(r);
 }
}
function seasonalLegendDetail(id,count,eligible,status){
 const slots=id==='yeti-clues'?5:id==='snowmen'?25:200;
 if(id==='yeti-clues')return count+' mapped refs · 5 clues · check session';
 const state=status.seasonUpcoming?'Upcoming':status.seasonEnded?'Season ended':status.awaitingSeason?'Winter dates pending':status.status==='closed'?'Off on this device':status.status==='complete'?'Completed':status.status==='possible'?'Season selected · '+eligible+' eligible':'Season unconfirmed';
 return count+' mapped refs · '+slots+' checklist slots · '+state;
}
function frameMapRows(points){
 if(!points.length)return;
 const xs=points.map(r=>r.x),ys=points.map(r=>r.y),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
 camera.x=(x0+x1)/2;camera.y=(y0+y1)/2;
 const fit=Math.min(Math.max(80,width-138)/Math.max(1,x1-x0),Math.max(80,height-264)/Math.max(1,y1-y0));
 camera.z=clamp(points.length===1?Math.max(3.4,camera.z):Math.log2(32*fit),MIN_Z,MAX_Z);
 selected=points.length===1?points[0]:null;
}
function returnToAtlasMap(){
 requestAnimationFrame(()=>document.querySelector('.map-wrap')?.scrollIntoView({block:'center',behavior:'smooth'}));
}
function focusMappedPlaces(rows,label){
 const cache=activityCache(),visible=rows.filter(r=>activityPinVisible(r,cache)&&passesRecordFilters(r));
 if(!visible.length){toast('No visible pins. Check unverified, favorites and found filters.');return}
 dropEventFocus();eventFocusIds=new Set(visible.map(r=>r.id));eventFocusName=label;showPins=true;page=0;
 frameMapRows(visible);showTab('Find');render();returnToAtlasMap();
}
const LEONIDA_PLACES=[
 ['airfields','Airfields & airports','transport',/\b(?:airfield|airport|airstrip)\b/i],
 ['marinas','Marinas & boatyards','marina',/\b(?:marina|boat ?yard)\b/i],
 ['medical','Hospitals & medical centers','government',/\b(?:hospital|medical cent(?:er|re))\b/i],
 ['stations','Police & sheriff stations','government',/\b(?:police (?:station|department)|sheriff)\b/i],
 ['racing','Raceways & speedways','leisure',/\b(?:raceway|racetrack|speedway)\b/i],
 ['nightlife','Nightclubs','food',/\bnight ?club\b/i],
 ['lighthouses','Lighthouses','marina',/\blighthouse$/i],
 ['piers','Piers','marina',/\bpier$/i],
 ['stadiums','Stadiums & arenas','leisure',/\b(?:stadium|arena)$/i],
 ['theaters','Theaters & amphitheaters','leisure',/\b(?:amphi)?theat(?:er|re)$/i],
 ['museums','Museums','landmark',/\bmuseum(?: of art)?$/i],
 ['fire-stations','Fire stations','government',/\bfire station$/i]
];
function leonidaMatches(rows,pattern){
 return rows.filter(r=>r.game==='6'&&r.id?.startsWith('gtadb-6-')&&pattern.test(r.name.split(',')[0])&&Number.isFinite(r.x)&&Number.isFinite(r.y));
}
function renderLeonidaPlaces(root,rows,query){
 const group=document.createElement('details');group.dataset.group='Leonida places';group.className='legend-group j4730-gameplay-group';
 group.open=!!query||(legendOpenStates.get(legendDisclosureKey(group.dataset.group))??true);
 const title=document.createElement('summary');title.textContent='Leonida places · provisional';group.append(title);
 for(const [id,label,glyph,pattern] of LEONIDA_PLACES){
  const found=leonidaMatches(rows,pattern);
  if(!found.length||query&&!(label+' '+id).toLowerCase().includes(query)&&!found.some(r=>r.name.toLowerCase().includes(query)))continue;
  const on=eventFocusName===label,focus=()=>focusMappedPlaces(found,label);
  const row=quickLegendRow(glyph,label,found.length+' mapped · gameplay unconfirmed',on,()=>{if(on){dropEventFocus();selected=null;page=0;render()}else focus()},focus,CATEGORIES[glyph][1]);
  row.dataset.legendKey='vi-'+id;group.append(row);
 }
 if(group.childElementCount>1)root.append(group);
}
function renderGameplayLegend(root,rows,query){
 const C=window.JuraConditions;if(!C)return;
 if(!query||/cache|stash|madrazo|exotic|export|time trial|daily|random/.test(query)){const link=document.createElement('a');link.href='./atlas-activities.html#additional-v-activities';link.className='hint';link.textContent='More activity guides · G’s Cache, Stash Houses, Madrazo, Exports & Time Trials';root.append(link);}
 if(!query||/simeon|export|vehicle|auto shop|sms/.test(query)){
  const exportsPanel=document.createElement('details');
  exportsPanel.className='legend-group';exportsPanel.dataset.group='Vehicle exports';
  exportsPanel.open=!!query||(legendOpenStates.get(legendDisclosureKey('Vehicle exports'))??false);
  const heading=document.createElement('summary');heading.textContent='Vehicle exports · check your session';exportsPanel.append(heading);
  for(const id of ['simeon-vehicles','exotic-exports']){
   const rule=C.BY_ID[id];if(!rule)continue;
   const title=document.createElement('strong'),text=document.createElement('p');
   title.textContent=rule.name;text.textContent=rule.detail;exportsPanel.append(title,text);
  }
  const sms=document.querySelector('#j87-simeon-map details');
  if(sms)exportsPanel.append(btn('Match my Simeon text',()=>{sms.open=true;sms.scrollIntoView({block:'center'})},'legend-only'));
  root.append(exportsPanel);
 }
 const groups=[['Businesses',GAMEPLAY_BUSINESSES],['Daily activities',GAMEPLAY_EVENTS.slice(0,9)],['Seasonal events',GAMEPLAY_EVENTS.slice(9)]];
 const cache=activityCache();const bridge=window.JuraAtlasEventLocations;
 const matchesQuery=(label,id)=>!query||(label+' '+id).toLowerCase().includes(query);
 for(const [name,ids] of groups){
  const group=document.createElement('details');group.className='legend-group j4730-gameplay-group';group.dataset.group=name;group.open=!!query||(legendOpenStates.get(legendDisclosureKey(name))??(name==='Businesses'||name==='Daily activities'));
  const summary=document.createElement('summary');summary.textContent=name;group.append(summary);
  for(const id of ids){
   if(name==='Businesses'){
    const layer=NAMED_LAYERS.find(l=>l[0]===id);if(!layer)continue;
    const label=layer[1].replace(/^\S+\s+/,'');if(!matchesQuery(label,id))continue;
    const found=rows.filter(layer[2]);const on=isOnlineCleanView()?onlineSelectedLayers.has('named:'+id):found.length>0&&!namedHidden().has(id)&&found.some(r=>enabled().has(r.category));
    const focus=found.length?()=>{if(isOnlineCleanView()){setOnlineLayers(['named:'+id],true,true);return}focusMappedPlaces(found,label)}:null;
    group.append(quickLegendRow(id,label,found.length?found.length+' mapped references':'No mapped references',on,()=>{if(found.length)updateNamedLayerVisibility([id],!on);else toast('No mapped references yet.')},focus,gameplayGlyphColor(id)));continue;
   }
   const rule=C.BY_ID[id];if(!rule||!matchesQuery(rule.name,id))continue;
   const island=id==='cayo-chests'||id==='cayo-stashes',feed=C.rotationFeed(cache?.feed,id,cache?.now),found=rows.filter(r=>matchesEventResearch(rule,r));
   const eligible=found.filter(r=>!conditionForRecord(r,cache)?.hide),status=C.evaluate(id,{mode:'online',state:cache?.save||{},snapshot:cache?.feed,now:cache?.now});
   const approximate=eligible.filter(isApproximateRotationReference).length;
   const detail=['peyote','ufo','ghosts-exposed'].includes(id)&&found.length?found.length+' mapped refs · Inactive / dates unconfirmed':id==='slashers'?(status.seasonUpcoming?'Upcoming':status.seasonEnded?'Season ended':eligibleSlasherZones(cache).length+' eligible search areas · approximate'):(id==='pumpkins'||id==='snowmen'||id==='yeti-clues')?seasonalLegendDetail(id,found.length,eligible.length,status):feed?(island?feed.active.size+' dated · Cayo island map':eligible.length+'/'+rule.today+' mapped · calculated'+(approximate?' · '+approximate+' approximate':'')):status.status==='closed'?'Inactive':rule.kind==='rotation'?'Unconfirmed · '+rule.today+' expected':found.length?'Not confirmed active':'No current mapped evidence';
   const on=isOnlineCleanView()?(onlineSelectedLayers.has('collection-type:'+id)||onlineSelectedLayers.has('event:'+id)||(automaticDailyLayers&&found.some(r=>defaultDailyRecord(r,cache)))):!eventHidden.has(id)&&(id==='slashers'||found.some(r=>enabled().has(r.category)));
   const focus=(['pumpkins','snowmen','peyote','ufo','ghosts-exposed','yeti-clues'].includes(id))&&found.length?()=>setOnlineLayers(['collection-type:'+id],true,true):island?()=>{location.href=id==='cayo-chests'?'./heist-cayo-perico.html#j4740-chests':'./heist-cayo-perico.html#j4740-stashes'}:()=>{const result=bridge?.focus(rule,{center:true});if(result?.available)returnToAtlasMap();else if(result?.filtered)toast("No pins match your filters. Check Favorites, Hide found and unverified locations.");else toast(id==='slashers'?'Check Halloween, game time and session conditions.':'No current eligible map pins. See activity details for evidence.');};
   group.append(quickLegendRow(id,id==='hidden-caches'?'Hidden Caches · Los Santos underwater':rule.name,detail,on,()=>{if((['pumpkins','snowmen','peyote','ufo','ghosts-exposed','yeti-clues'].includes(id))&&found.length){setOnlineLayers(['collection-type:'+id],!onlineSelectedLayers.has('collection-type:'+id));return}if(island){focus();return}if(onlineCleanView){setOnlineLayers(['event:'+id],!on);return}dropEventFocus();if(on)eventHidden.add(id);else{const cats=active[filterScope()];if(cats)for(const r of found)cats.add(r.category);const hidden=namedHidden();for(const r of found)for(const [key,,pred] of NAMED_LAYERS)if(pred(r))hidden.delete(key);hiddenNamed[namedScope()]=[...hidden];store('jura62-named-layers',hiddenNamed)}page=0;render()},focus,gameplayGlyphColor(id)));
  }
  if(group.childElementCount>1)root.append(group);
 }
}

const TODAY_FOCUS_NAME="Today's active mainland activities";
// Only validated public catalog records can qualify as dated approximate references.
function isApproximateRotationReference(r){return !!r?.uncertain&&r.game==='5'&&r.scope==='online'&&r.source==='Public rotation catalog · approximate'&&r.id==='jura-online-'+r.rotationMarkerId;}
function datedMainlandMarker(r,cache){
 if(!r||r.scope!=='online'||!r.activityId||!r.rotationMarkerId||(r.uncertain&&!isApproximateRotationReference(r))||['cayo-chests','cayo-stashes'].includes(r.activityId))return false;
 const engine=window.JuraConditions,rule=engine?.BY_ID?.[r.activityId];
 if(rule?.kind!=='rotation')return false;
 const feed=engine.rotationFeed(cache?.feed,r.activityId,cache?.now);
 return !!feed&&feed.active.has(r.rotationMarkerId);
}
function defaultDailyRecord(r,cache){return datedMainlandMarker(r,cache)&&!conditionForRecord(r,cache)?.hide;}
function defaultDailyLayerKeys(rows,cache){return [...new Set(rows.filter(r=>defaultDailyRecord(r,cache)).map(r=>'event:'+r.activityId))];}
function todayFocusRows(rows,cache){
 return rows.filter(r=>datedMainlandMarker(r,cache)&&!conditionForRecord(r,cache)?.hide&&passesRecordFilters(r));
}
function renderTodayFocusControl(root,rows){
 const cache=activityCache(),available=todayFocusRows(rows,cache),on=eventFocusName===TODAY_FOCUS_NAME;
 if(eventFocusName===TODAY_FOCUS_NAME)eventFocusIds=new Set(available.map(r=>r.id));
 const toggle=btn(on?'Return to selected layers':"Today's pins only · "+available.length,()=>{
  if(on){dropEventFocus();page=0;render();return}
  dropEventFocus();eventFocusName=TODAY_FOCUS_NAME;eventFocusIds=new Set(available.map(r=>r.id));showPins=true;page=0;showTab('Find');
  if(selected&&!eventFocusIds.has(selected.id))selected=null;
  render();
 },'j4730-today-focus');
 toggle.setAttribute('aria-pressed',String(on));root.append(toggle);const top=$('j4731-today-map');if(top){top.hidden=false;top.textContent='Today · '+available.length;top.setAttribute('aria-pressed',String(on));}
 const hint=document.createElement('small');hint.className='j4730-today-note';hint.textContent=(automaticDailyLayers&&onlineCleanView?'First visit: current dated mainland pins only. Your first layer edit saves your choices. ':'')+'Activity details identify approximate references, not gameplay verified, and excluded from automatic routes. Tap a category to show or hide markers. Today is temporary; Cayo has its own map.';root.append(hint);const saved=btn(onlineCleanView?'Use previous filters':'Use click-to-show layers',()=>{dropEventFocus();onlineCleanView=!onlineCleanView;selected=null;page=0;render()},'legend-only');root.append(saved);
}
const legendOpenStates=new Map();
function legendDisclosureKey(name){return filterScope()+':'+name}
function rememberLegendDisclosure(){const root=$('legend');if(!root||root.dataset.searching==='true'||root.dataset.scope!==filterScope())return;for(const d of root.querySelectorAll('details[data-group]'))legendOpenStates.set(legendDisclosureKey(d.dataset.group),d.open)}
function renderLegend(){
 const top=$('j4731-today-map');if(top)top.hidden=!(game==='5'&&mode==='online');
 renderNamedLayers();
 const rows=records(),counts={};for(const r of rows)if(!r.viDiscovery)counts[r.category]=(counts[r.category]||0)+1;
 if(isOnlineCleanView())counts.collectible=rows.filter(r=>r.category==='collectible'&&!r.activityId&&!gameplayCollectionKey(r)).length;
 const root=$('legend');rememberLegendDisclosure();root.replaceChildren();const chosen=enabled();
 const query=($('j4730-legend-search')?.value||'').trim().toLowerCase(),online=game==='5'&&mode==='online';root.dataset.scope=filterScope();root.dataset.searching=String(!!query);
 if(game==='6'){renderViDiscoveries(root,rows,query);renderLeonidaPlaces(root,rows,query);}
 if(online){renderTodayFocusControl(root,rows);renderGameplayLegend(root,rows,query);

 }
 if(game==='5'){
 const group=document.createElement('details');group.className='legend-group j4730-gameplay-group';group.dataset.group='Collectible types';group.open=!!query||(legendOpenStates.get(legendDisclosureKey('Collectible types'))??false);const summary=document.createElement('summary');summary.textContent='Collectible types';group.append(summary);
 if(online&&seasonalLoad==='failed')seasonalControls(group,query);
 for(const [key,title] of GAMEPLAY_COLLECTIONS){if(!collectionApplies(key,mode)||query&&!(title+' '+key).toLowerCase().includes(query))continue;const found=rows.filter(r=>gameplayCollectionKey(r)===key);if(!found.length){const extra=mode==='story'&&!sourceEnabled['story-extra']&&(sourceRecords['story-extra']||[]).filter(r=>gameplayCollectionKey(r)===key);if(extra?.length){const enable=()=>{sourceEnabled['story-extra']=true;store('jura55-source-visible',sourceEnabled);revealSourceCategories(sourceRecords['story-extra']);renderSources();render()};group.append(quickLegendRow(key,title,extra.length+' provisional refs · layer off',false,enable,null,gameplayGlyphColor(key)))}else{const row=quickLegendRow(key,title,collectionCoverage(key,0),false,()=>{},null,gameplayGlyphColor(key));row.querySelector('button').disabled=true;group.append(row)}continue}const on=isOnlineCleanView()?onlineSelectedLayers.has('collection-type:'+key):eventFocusName===title,focus=()=>{if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['collection-type:'+key],!on);return}if(on){dropEventFocus();page=0;render();return}dropEventFocus();eventFocusIds=new Set(found.map(r=>r.id));eventFocusName=title;selected=null;fitGame();showPins=true;page=0;showTab('Find');render()};group.append(quickLegendRow(key,title,key==='hidden-packages'&&mode==='story'?found.length+' references · may overlap':found.every(r=>r.sourceId==='story-extra')?found.length+' provisional refs':collectionCoverage(key,found.length),on,focus,online?()=>setOnlineLayers(['collection-type:'+key],true,true):()=>focusMappedPlaces(found,title),gameplayGlyphColor(key)));}
 if(group.childElementCount>1)root.append(group);
 }
 if(!online&&!query){
  const scope=filterScope(),prior=originalStart[scope];
  const reset=(keys)=>{dropEventFocus();active[scope]=new Set(keys);showPins=true;selected=null;page=0;fitGame();render();returnToAtlasMap()};
  const compact=btn(game==='6'?'Start small · offices':'Start small · vehicles',()=>reset(FIRST_VISIT_CATEGORIES[scope]),'j4730-today-focus');
  compact.id='atlasCompactStart';root.prepend(compact);
  if(Array.isArray(prior))compact.after(btn('Restore previous layers',()=>reset(prior),'legend-only'));
 }
 const ordered=game==='5'?[LEGEND_GROUPS[1],LEGEND_GROUPS[3],LEGEND_GROUPS[2],LEGEND_GROUPS[0]]:[['Gameplay & collectibles',VI_GAMEPLAY_CATEGORIES],['Shops & services · verify use',['gunstore','modshop','dealer','fuel','safehouse','marina','garage_site','business_site','shop','food','hotel','leisure']],['Explore world · reference locations',['landmark','nature','transport','government','industry','utility','office','other']]];
 const firstGroup=ordered.find(([,keys])=>keys.some(k=>counts[k]))?.[0];
 if(game==='6'&&!query){const pick=btn('Gameplay pins only',()=>{dropEventFocus();active[filterScope()]=new Set(VI_GAMEPLAY_CATEGORIES);showPins=true;page=0;render();announce('Gameplay categories selected. Only available source-reported or saved locations are shown.');},'j4730-today-focus');pick.id='j4748-vi-gameplay';root.append(pick);const note=document.createElement('small');note.className='j4730-today-note';note.textContent='Gameplay first. Reported activities and personal checklists do not imply verified map coordinates. Open world reference categories when needed.';root.append(note);}
 for(const [name,keys] of ordered){if(!keys.some(k=>counts[k]))continue;
  const group=document.createElement('details');group.className='legend-group';group.dataset.group=name;group.open=!!query||(legendOpenStates.get(legendDisclosureKey(name))??(game!=='6'&&!online&&name===firstGroup));
  const summary=document.createElement('summary');summary.textContent=name;group.append(summary);
  for(const cat of keys){if(!counts[cat])continue;const [title,color]=CATEGORIES[cat],on=isOnlineCleanView()?onlineSelectedLayers.has('category:'+cat):chosen.has(cat);if(query&&!(title+' '+cat).toLowerCase().includes(query))continue;
   const row=document.createElement('div');row.className='legend-row';row.dataset.legendKey=cat;
   const toggle=btn(`${cat==='collectible'&&isOnlineCleanView()?'Other collectibles':title} · ${counts[cat].toLocaleString()}`,()=>{
    if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['category:'+cat],!on);return}dropEventFocus();exitOnlineCleanForEdit();if(!active[filterScope()])active[filterScope()]=new Set(Object.keys(CATEGORIES));
    if(active[filterScope()].has(cat))active[filterScope()].delete(cat);else active[filterScope()].add(cat);
    showPins=true;page=0;render();announce(`${title} ${active[filterScope()].has(cat)?'shown':'hidden'} on map`);
   });toggle.className='legend-choice';toggle.setAttribute('aria-pressed',String(on));toggle.title=`${on?'Hide':'Show'} ${title} pins`;
   const dot=document.createElement('i');dot.className='legend-symbol';dot.style.borderColor=color;dot.style.color=color;if(game==='6'&&cat==='landmark'){dot.classList.add('j371-landmark-legend');dot.style.color='#fff1cf';dot.textContent='◆';}else dot.append(paintGlyph(elarioLegendGlyph(cat),color));toggle.prepend(dot);
   const only=btn('Only',()=>{if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['category:'+cat],true,true);return}dropEventFocus();if(game==='5'&&mode==='online')onlineCleanView=false;active[filterScope()]=new Set([cat]);showPins=true;page=0;render();announce('Showing only '+title+' on map');},'legend-only');
   row.append(toggle,only);group.append(row);
  }if(group.childElementCount>1)root.append(group);
 }
}
const VI_REGIONS=[
 ['Vice City','Neon city, beaches and neighborhoods'],
 ['Leonida Keys','Island chain, marinas and coastal waters'],
 ['Grassrivers','Wetlands, airboats and wildlife'],
 ['Port Gellhorn','Coastal settlement and port'],
 ['Ambrosia','Inland industry and agriculture'],
 ['Mount Kalaga National Park','Forests, trails and outdoor country']
];
function renderViRegions(){const box=$('viRegions');if(!box)return;box.classList.toggle('hidden',game!=='6');if(game!=='6'||box.dataset.ready)return;box.dataset.ready='true';
 const top=document.createElement('strong');top.textContent='🌴 Leonida · official named regions';const note=document.createElement('p');note.className='hint';note.textContent='Names confirmed by Rockstar. Boundaries and individual map pins are community estimates, not official GPS coordinates.';box.append(top,note);
 const grid=document.createElement('div');grid.className='vi-regions';for(const [name,description]of VI_REGIONS){const b=btn(name,()=>{$('search').value=name;$('districtFilter').value='';active[filterScope()]=null;page=0;showTab('Find');render();announce('Searching community-mapped landmarks for '+name+'. This does not verify coordinates.');});b.className='vi-region';const small=document.createElement('small');small.textContent=description;b.append(small);grid.append(b)}box.append(grid);
 const sourcePanel=document.createElement('div');sourcePanel.className='j142-official-sources';sourcePanel.setAttribute('aria-label','Rockstar GTA VI official reference sources');
 const heading=document.createElement('strong');heading.textContent='Rockstar official sources · 19 Nov 2026';sourcePanel.append(heading);
 const hint=document.createElement('p');hint.textContent='The game and region names are official. These community-map marker positions are not verified against Rockstar\u2019s published map; selecting a region searches research records rather than jumping to a claimed official coordinate.';sourcePanel.append(hint);
 const links=[
  ['Official Leonida screenshots','https://www.rockstargames.com/VI/media/screenshots'],
  ['Rockstar GTA VI game information','https://www.rockstargames.com/VI']
 ];
 for(const [label,url]of links){const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label+' ↗';sourcePanel.append(a)}
 box.append(sourcePanel);
}
function choosePlace(place){selected=place;showPins=true;$('togglePins').textContent='📍 Pins on';$('togglePins').setAttribute('aria-pressed','true');
 camera.x=place.x;camera.y=place.y;camera.z=Math.max(3.4,camera.z);camera.z=clamp(camera.z,MIN_Z,MAX_Z);
 updateSelected();renderFind();schedulePaint();announce('Showing '+place.name+' on the '+(game==='5'?'GTA V':'GTA VI')+' map');
 if(innerWidth<=700){$('sidebar').classList.add('mobile-collapsed');window.scrollTo({top:0,behavior:'smooth'})}
}
function updateSelected(){const card=$('selectedCard');if(!selected||selected.game!==game){card.classList.add('hidden');return}card.classList.remove('hidden');$('selectedName').textContent=selected.name;
 if(game==='5'||game==='6'){const glyph=displayGlyph(selected);glyph.classList.add('j4730-selected-glyph');paintGlyph(glyph,displayGlyphColor(selected));$('selectedName').prepend(glyph);}
 const photo=$('selectedPhoto'),figure=$('selectedPhotoFigure');if(photo&&figure&&photo.dataset.place!==selected.id){photo.dataset.place=selected.id;figure.hidden=true;photo.removeAttribute('src');const m=/^gtadb-([56])-(L\d+)$/.exec(selected.id);if(m){photo.alt='Source-contributed in-game image for '+selected.name;photo.src=UPSTREAM+'map/photos/'+m[1]+'/'+m[2]+',ig.jpg';}}

 $('selectedSource').classList.toggle('hidden',!selected.sourceUrl);if(selected.sourceUrl)$('selectedSource').href=selected.sourceUrl;
 if($('selectedAddress')){$('selectedAddress').textContent=selected.address&&selected.address!=='?'?'Real-world reference: '+selected.address:'Real-world reference: not provided by source';}
 showPinHint(selected);
 $('selectedInfo').textContent=(CATEGORIES[selected.category]?.[0]||'Location')+' · X '+selected.x.toFixed(0)+' · Y '+selected.y.toFixed(0)+(selected.confidence?' · '+selected.confidence.toUpperCase():(selected.uncertain?' · UNVERIFIED':''))+(selected.evidence?' · Evidence: '+selected.evidence:'')+(selected.detail?' · '+selected.detail:'')+' · '+(selected.source||'My pin');
 const availability=conditionForRecord(selected);let guide=$('j395-selected-guide');
 if(!guide){guide=document.createElement('p');guide.id='j395-selected-guide';guide.className='hint';guide.setAttribute('role','status');$('selectedInfo').after(guide)}
 guide.hidden=!availability;guide.textContent=availability?(isApproximateRotationReference(selected)&&!availability.hide?'Approximate reference · calculated, not gameplay verified':window.JuraConditions.statusText(availability.status)+' · '+availability.reason):'';
 for(const id of ['selectedStart','selectedNavigate','selectedRoute']){const el=$(id);if(el)el.disabled=selected.routeEligible===false;}
 $('selectedFound').textContent=!['collectible','vehicle','weapon','activity'].includes(selected.category)?(progress[doneKey(selected)]?'✓ Visited (undo)':'Mark visited'):(progress[doneKey(selected)]?'✓ Found (undo)':'Mark found');$('selectedRoute').textContent=routeIds().includes(selected.id)?'− Remove route':'+ Route';
}
function routeIds(){return Array.isArray(routes[routeScope()])?routes[routeScope()]:[]}
function currentRouteStart(){const p=routeStarts[routeScope()];return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?p:null}
function setRouteStart(p){if(p?.routeEligible===false)return toast('Research reference cannot set a route.');routeStarts[routeScope()]={x:Number(p.x),y:Number(p.y),name:String(p.name||p.title||'Selected map point').slice(0,100)};chooseRouteStartMode=false;persist();render();announce('Route starts at '+routeStarts[routeScope()].name+'. Choose Smart route to generate nearest stops.');}
function autoRouteVisible(){const origin=currentRouteStart()||(selected?.game===game&&selected.routeEligible!==false?selected:{x:camera.x,y:camera.y,name:'Map center'}),planner=window.JuraRoutePlanner;
 if(!planner)return toast('Route engine missing. Upload atlas-route-core.js and refresh.');
 const cache=activityCache();const available=matches().filter(r=>r.routeEligible!==false&&!isApproximateRotationReference(r)&&!progress[doneKey(r)]&&activityPinVisible(r,cache));if(!available.length)return toast('No unfinished visible locations. Enable categories or clear your search.');
 if(!currentRouteStart()){routeStarts[routeScope()]={x:origin.x,y:origin.y,name:origin.name||'Map center'};}
 const result=planner.plan(origin,available);routes[routeScope()]=result.stops.map(r=>r.id);persist();showTab('Route');render();fitRoute();
 toast('Smart route: '+result.stops.length+' stops · ~'+result.units.toLocaleString()+' straight-line units'+(result.omitted?' · '+result.omitted+' not included: narrow filters for smaller hunts':'')+'.');
}

function dailyRouteCandidates(){
 const C=window.JuraConditions,cache=activityCache();if(game!=='5'||mode!=='online'||!C||!cache)return [];
 const rows=records(),out=[];
 for(const rule of C.rulesForMode('online')){
  if(rule.kind!=='rotation'||['cayo-chests','cayo-stashes'].includes(rule.id)||eventHidden.has(rule.id))continue;
  const feed=C.rotationFeed(cache.feed,rule.id,cache.now);if(!feed||feed.active.size!==rule.today)continue;
  // Require exact IDs, a unique match for every dated selection and explicit rule scope.
  const group=[...feed.active].map(id=>rows.filter(r=>r.scope==='online'&&r.activityId===rule.id&&r.rotationMarkerId===id&&!r.uncertain));
  if(group.some(items=>items.length!==1))continue;
  for(const [r] of group)if(!progress[doneKey(r)]&&activityPinVisible(r,cache))out.push(r);
 }
 return out;
}
function addDailyRoute(){
 const candidates=dailyRouteCandidates(),ids=routeIds(),fresh=candidates.filter(r=>!ids.includes(r.id));
 if(!fresh.length)return toast(candidates.length?'All eligible daily stops already in your route.':'No complete dated mainland selection has matched coordinates yet. Check Activity Intelligence; Cayo is separate.');
 const planner=window.JuraRoutePlanner;if(!planner)return toast('Route planner unavailable.');
 const tail=routeRecords().filter(r=>activityPinVisible(r,activityCache())).at(-1),origin=tail||currentRouteStart()||{x:camera.x,y:camera.y,name:'Map center'};
 const result=planner.plan(origin,fresh);routes[routeScope()]=[...ids,...result.stops.map(r=>r.id)];
 if(!currentRouteStart())routeStarts[routeScope()]={x:camera.x,y:camera.y,name:'Map center'};
 navPlan=null;navPlanScope=null;persist();showTab('Route');render();toast('Added '+result.stops.length+' dated mainland stops; existing route preserved. Straight-line order, not verified driving directions.');
}
function routeRecords(){const by=new Map(records().map(r=>[r.id,r]));return routeIds().map(id=>by.get(id)).filter(Boolean)}
// Saved stops are never deleted when a dated activity expires. Only its live route overlay pauses.
function routeReadyRecords(){const cache=activityCache();return routeRecords().filter(r=>r.routeEligible!==false&&!conditionForRecord(r,cache)?.hide)}
function toggleRoute(r){if(r?.routeEligible===false)return toast('Research reference cannot be added to a route.');routes[routeScope()]=routeIds().includes(r.id)?routeIds().filter(id=>id!==r.id):[...routeIds(),r.id];persist();render();updateSelected()}
function toggleFound(r){
 const done=!progress[doneKey(r)], oldRoute=routeIds().slice();progress[doneKey(r)]=done;
 if(done&&oldRoute.includes(r.id)){
  const lookup=new Map(records().map(p=>[p.id,p]));
  // Only reroute available stops. Keep paused and unloaded IDs in their slots.
  const cache=activityCache();
  const remaining=oldRoute.filter(id=>id!==r.id&&(!lookup.has(id)||!progress[doneKey(lookup.get(id))]));
  const ready=remaining.filter(id=>lookup.has(id)&&!conditionForRecord(lookup.get(id),cache)?.hide);
  const activeIds=new Set(ready);
  let ordered=ready;
  if(ready.length>1&&window.JuraRoutePlanner){
   const planned=window.JuraRoutePlanner.plan(currentRouteStart()||r,ready.map(id=>lookup.get(id))).stops.map(p=>p.id);
   const included=new Set(planned);
   if(included.size===planned.length&&planned.every(id=>activeIds.has(id)))ordered=planned.concat(ready.filter(id=>!included.has(id)));
  }
  let i=0;
  routes[routeScope()]=remaining.map(id=>activeIds.has(id)?ordered[i++]:id);
  // Invalidate an old road/line overlay: the old plan includes completed stops.
  navPlan=null;navPlanScope=null;
  if(onlyUnfound&&selected?.id===r.id)selected=null;
  // Guide a hunt to the next remaining routed target.
  if(onlyUnfound)selected=lookup.get(ordered[0])||null;
 }else if(done&&onlyUnfound&&selected?.id===r.id)selected=null;
 syncedChecklist(r,done);
 // Keep the 8.1 HQ state synchronized for individually mapped Story records.
 if(r.sourceId==='story'&&mode==='story'&&Number.isInteger(r.collectionSlot)){
  const collection=CHECKSET[r.collectionType];if(collection){try{
   const key='team-jura-atlas81-hq-v1',saved=loadStore(key,{schema:1,items:{}}),slot=collection+':'+r.collectionSlot;
   saved.items=saved.items||{};saved.items[slot]={...saved.items[slot],done,queue:done?false:!!saved.items[slot]?.queue};
   saved.updated=new Date().toISOString();store(key,saved)
  }catch{}}
 }
 persist();render();updateSelected();
 document.dispatchEvent(new CustomEvent('jura:progress-updated',{detail:{id:r.id,done,remaining:routeIds().length}}));
 if(done&&oldRoute.includes(r.id))toast('Collected · hunt rerouted: '+routeIds().length+' unfinished stops. Straight-line preview unless a validated road graph is loaded.');
}
function card(r){const d=document.createElement('article');d.className='result'+(selected?.id===r.id?' selected':'');
 const head=document.createElement('div');head.className='result-head';
 const status=conditionForRecord(r);const marker=document.createElement('span');marker.className='atlas-list-marker';marker.style.background=conditionPinColor(r);marker.setAttribute('aria-hidden','true');if(game==='5'||game==='6'){marker.classList.add('j4730-list-glyph');marker.style.background='transparent';marker.style.color=displayGlyphColor(r);marker.append(displayGlyph(r));}
 const title=btn((progress[doneKey(r)]?'✓ ':'')+(mode==='online'&&executiveOffice(r)||r.name),()=>{choosePlace(r);renderFind()},'atlas-list-title');title.title='Find '+r.name+' on the map';
 const f=btn(favorites[r.id]?'★':'☆',()=>{favorites[r.id]=!favorites[r.id];persist();render()},'fav');f.title='Favorite';f.setAttribute('aria-label','Favorite '+r.name);head.append(marker,title,f);
 const desc=document.createElement('small');desc.textContent=(r.address&&r.address!=='?'?r.address+' · ':'')+(CATEGORIES[r.category]?.[0]||'Other')+' · '+(r.uncertain?'Provisional':'Mapped source');
 const actions=document.createElement('div');actions.className='result-actions';actions.append(btn('📍 Map',()=>{choosePlace(r);renderFind()},'primary'),btn(progress[doneKey(r)]?'✓ Visited':'Visited',()=>toggleFound(r)),btn(routeIds().includes(r.id)?'− Route':'+ Route',()=>toggleRoute(r)),btn('↗ Nav',()=>{if(r.routeEligible!==false)window.teamJuraNav?.setRoutePoint(r)}));if(r.routeEligible===false){for(const b of actions.querySelectorAll('button'))if(/Route|Nav/.test(b.textContent))b.disabled=true;desc.textContent+=' · possible location only';}d.append(head,desc);if(status){const availability=document.createElement('small');availability.className='j393-record-status';availability.textContent=isApproximateRotationReference(r)&&!status.hide?'Approximate reference · calculated, not gameplay verified':window.JuraConditions.statusText(status.status)+' · '+status.reason;if(status.hide){d.classList.add('j393-unavailable');availability.textContent=(status.availability==='inactive'?'Not active now · ':'Not currently confirmed · ')+status.reason;}d.append(availability)}d.append(actions);return d;
}
function renderFind(){const all=orderedMatches(),root=$('results');root.replaceChildren();
 let focusNotice=$('j232-event-focus-notice');
 if(!focusNotice){focusNotice=document.createElement('div');focusNotice.id='j232-event-focus-notice';focusNotice.className='hint';focusNotice.setAttribute('role','status');root.before(focusNotice)}
 focusNotice.hidden=!eventFocusIds;focusNotice.replaceChildren();
 if(eventFocusIds){
  const label=document.createElement('p');label.textContent='Temporary event focus: '+eventFocusName+'. Archived and unconfirmed entries remain listed; only eligible activity pins appear on the map. Your regular map filters are unchanged.';
  focusNotice.append(label,btn('Return to my map filters',()=>{dropEventFocus();page=0;render()}));
 }
 $('resultCount').textContent=all.length.toLocaleString()+' locations';$('foundCount').textContent=records().filter(r=>progress[doneKey(r)]).length.toLocaleString()+' found';
 const PER_PAGE=40, pages=Math.max(1,Math.ceil(all.length/PER_PAGE));page=clamp(page,0,pages-1);for(const r of all.slice(page*PER_PAGE,(page+1)*PER_PAGE))root.append(card(r));if(!all.length){const p=document.createElement('p');p.className='hint';p.textContent='No places match. Turn a category on, clear search, or update your GTADB data.';root.append(p)}$('pageStatus').textContent=(page+1)+' / '+pages;$('prev').disabled=page===0;$('next').disabled=page>=pages-1;
}
function renderRoute(){const root=$('routeList'),list=routeRecords(),origin=currentRouteStart(),cache=activityCache();root.replaceChildren();
 const daily=$('j397-daily-route');if(daily){daily.hidden=game!=='5'||mode!=='online';if(!daily.hidden){const count=dailyRouteCandidates().length;daily.querySelector('small').textContent=count+' unfinished dated mainland stops with matched coordinates. Cayo has its own map.';}}$('routeCount').textContent=list.length;if($('routeStartStatus'))$('routeStartStatus').textContent=origin?'Starting at '+origin.name+' · X '+origin.x.toFixed(0)+' Y '+origin.y.toFixed(0):'No start selected: click “Pick start on map” or choose a marker’s Start here button.';if(!list.length){const p=document.createElement('p');p.className='hint';p.textContent='No stops yet. Find a place, then tap + Route.';root.append(p)}
 for(let i=0;i<list.length;i++){const r=list[i],d=document.createElement('article');d.className='result';const name=document.createElement('strong');name.textContent=(i+1)+'. '+r.name;const actions=document.createElement('div');actions.className='result-actions';actions.append(btn('↑',()=>moveStop(i,-1)),btn('↓',()=>moveStop(i,1)),btn('Find',()=>choosePlace(r)),btn('−',()=>toggleRoute(r)));d.append(name);const status=conditionForRecord(r,cache);if(status?.hide){const hint=document.createElement('small');hint.className='j393-record-status';hint.textContent='Saved stop · paused on live route · '+window.JuraConditions.statusText(status.status)+' — '+status.reason;d.append(hint)}d.append(actions);root.append(d)}
}
function moveStop(i,delta){const list=[...routeIds()],j=i+delta;if(j<0||j>=list.length)return;[list[i],list[j]]=[list[j],list[i]];routes[routeScope()]=list;persist();render()}
function renderPins(){const root=$('pinsList');root.replaceChildren();const list=personal.filter(p=>p.game===game&&(game==='6'||(p.scope||'story')===mode));if(!list.length){const p=document.createElement('p');p.className='hint';p.textContent='No custom pins for this game yet.';root.append(p)}for(const r of list){const d=card(r);d.append(btn('Delete pin',()=>{if(!confirm('Delete this pin?'))return;personal=personal.filter(p=>p.id!==r.id);routes[routeScope()]=routeIds().filter(id=>id!==r.id);if(selected?.id===r.id)selected=null;persist();render()}));root.append(d)}}

function renderSpecial(which){
 const cat=which==='Collections'?'collectible':'vehicle',root=$(which==='Collections'?'collectionList':'vehicleList');
 const data=specialized(which.toLowerCase());const openGroups=new Set([...root.querySelectorAll('details[open][data-collection]')].map(el=>el.dataset.collection));root.replaceChildren();
 const count=$(which==='Collections'?'collectionCount':'vehicleCount');count.textContent=data.length?`${data.length.toLocaleString()} saved / licensed coordinate records`:'No mapped records for this category';
 if(!data.length){const note=document.createElement('p');note.className='hint';note.textContent=which==='Collections'?'GTADB landmarks do not include complete collectible sets. Add your own pin or import a permitted coordinate pack. Do not mistake landmarks for collectibles.':'GTADB landmarks are not verified vehicle spawn positions. Add a personal spawn or import a properly licensed source dataset.';root.append(note);return}
 if(which==='Collections'&&(game==='5'||game==='6')){
  const buckets=new Map();
  for(const r of data){
   const key=r.viDiscovery||gameplayCollectionKey(r)||r.activityId||'other';
   if(!buckets.has(key))buckets.set(key,[]);
   buckets.get(key).push(r);
  }
  for(const [key,items] of buckets){
   const section=document.createElement('details'),heading=document.createElement('summary');
   const title=(game==='6'?VI_DISCOVERY_GROUPS[key]?.[0]:null)||GAMEPLAY_COLLECTIONS.find(v=>v[0]===key)?.[1]||window.JuraConditions?.BY_ID?.[key]?.name||'Other collectibles';
   const found=items.filter(r=>progress[doneKey(r)]).length;
   section.dataset.collection=key;heading.textContent=title+' · '+found+'/'+items.length+(game==='6'&&VI_DISCOVERY_GROUPS[key]?' checked references':' found');section.append(heading);
   section.addEventListener('toggle',()=>{if(section.open&&section.childElementCount===1){
    const mapSet=btn('Map this set',()=>focusMappedPlaces(items,title),'primary');
    mapSet.setAttribute('aria-label','Map '+title);
    section.append(mapSet);
    for(const r of items.slice(0,game==='6'?150:items.length))section.append(card(r));if(game==='6'&&items.length>150){const note=document.createElement('p');note.className='hint';note.textContent='First 150 references shown. Search or use the map layer for the rest.';section.append(note)}
   }});
   root.append(section);section.open=openGroups.has(key);
  }
  return;
 }
 for(const r of data.slice(0,150)){root.append(card(r))}
 if(data.length>150){const note=document.createElement('p');note.className='hint';note.textContent='Showing the first 150. Use search and map legend to narrow the collection.';root.append(note)}
}
function beginSpecialPin(cat){pendingPinCategory=cat;addPinMode=true;showTab(cat==='collectible'?'Collections':cat==='vehicle'?'Vehicles':'Pins');announce('Tap the '+(game==='6'?'Leonida':'Los Santos')+' map to save a '+(cat==='vehicle'?'vehicle spawn':cat)+' location.');if(innerWidth<=700){$('sidebar').classList.add('mobile-collapsed');window.scrollTo({top:0,behavior:'smooth'})}}
function validPackRow(r,src){
 if(!r||typeof r!=='object'||!['5','6'].includes(r.game)||!Number.isFinite(r.x)||!Number.isFinite(r.y)||!CATEGORIES[r.category]||!['collectible','vehicle','property','weapon','activity','landmark','transport','shop','food','hotel','nature','leisure','government','office','industry','utility','other'].includes(r.category)||typeof r.name!=='string'||!r.name.trim())return null;
 if(r.game==='6'&&['online','story'].includes(r.scope))return null;
 if(r.game==='5'&&r.scope==='story'&&r.activityId&&window.JuraConditions?.BY_ID?.[r.activityId]?.mode==='online')return null;
 if(r.game==='5'&&r.scope==='online'&&r.activityId&&window.JuraConditions?.BY_ID?.[r.activityId]?.mode==='story')return null;
 const rule=typeof r.activityId==='string'?window.JuraConditions?.BY_ID?.[r.activityId]:null;
 if(r.activityId&&!rule)return null;
 if(rule&&(r.game==='6'?rule.mode!=='vi':rule.mode==='vi'||r.scope!==rule.mode))return null;
 return {id:'pack-'+src.id+'-'+String(r.id||r.name).replace(/[^a-zA-Z0-9_-]/g,'').slice(0,70),game:r.game,name:r.name.slice(0,160),x:r.x,y:r.y,category:r.category,scope:r.game==='6'?'vi':r.scope==='online'?'online':r.scope==='both'?'both':'story',source:src.attribution.slice(0,110),uncertain:!!r.uncertain,tags:Array.isArray(r.tags)?r.tags.filter(t=>typeof t==='string').slice(0,12):[],activityId:rule?.id||null,rotationMarkerId:typeof r.rotationMarkerId==='string'&&/^[-a-zA-Z0-9_:]{1,80}$/.test(r.rotationMarkerId)?r.rotationMarkerId:null}
}
function importPackObject(pack){
 if(!pack||typeof pack!=='object'||!Array.isArray(pack.records)||pack.records.length>12000||typeof pack.id!=='string'||!/^[a-zA-Z0-9_-]{3,40}$/.test(pack.id)||typeof pack.license!=='string'||!['CC BY 4.0','CC0','MIT','Public Domain','Original / authorized'].includes(pack.license)||typeof pack.attribution!=='string'||pack.attribution.trim().length<3)throw Error('Pack must name its source, license and records. See sample format.');
 const normalized=pack.records.map(r=>validPackRow(r,pack)).filter(Boolean);if(!normalized.length)throw Error('No valid coordinates found in this pack.');
 const existing=loadStore('jura-atlas-v5-packs',{});existing[pack.id]={id:pack.id,license:pack.license,attribution:pack.attribution,sourceUrl:String(pack.sourceUrl||'').slice(0,500),records:normalized};store('jura-atlas-v5-packs',existing);readPacks();return normalized.length;
}
function readPacks(){const packs=loadStore('jura-atlas-v5-packs',{});packRecords=Object.values(packs).flatMap(v=>Array.isArray(v.records)?v.records:[]);if($('packCount'))$('packCount').textContent=packRecords.length.toLocaleString()+' imported locations';render()}
async function readPack(file){if(!file)return;try{if(file.size>2500000)throw Error('Maximum pack size is 2.5 MB');const payload=JSON.parse(await file.text());const n=importPackObject(payload);toast(`${n} source-attributed records imported. Check the locations on their correct game maps.`)}catch(e){toast('Could not import locations: '+e.message)}finally{$('packFile').value=''}}
function updatePinButton(){const pinButton=$('togglePins');if(pinButton){const visible=pinsVisible()&&(!!eventFocusIds||(isOnlineCleanView()?(automaticDailyLayers&&todayFocusRows(records(),activityCache()).length>0)||onlineSelectedLayers.size>0||!!$('search').value.trim()||!!$('districtFilter').value.trim():enabled().size>0));pinButton.textContent=visible?'📍 Pins on':'📍 Pins off';pinButton.setAttribute('aria-pressed',String(visible));}}
function render(){savedCategoryMode();renderLegend();updatePinButton();renderViRegions();if(tab==='Services'||!compactMapDevice())renderServices();renderFind();renderRoute();renderPins();if(tab==='Collections'||!compactMapDevice())renderSpecial('Collections');if(tab==='Vehicles'||!compactMapDevice())renderSpecial('Vehicles');updateSelected();if(nearbyActive)renderNearby();schedulePaint();document.dispatchEvent(new Event('jura:legend-updated'))}
function mapGameHash(g,hash,initial){return initial&&hash&&!/^#game(?:5|6|online)$/.test(hash)?hash:'#game'+g}
function switchGame(g,initial=false){if(!['5','6','online'].includes(g))return;rememberLegendDisclosure();dropEventFocus();chooseRouteStartMode=false;mode=g==='online'?'online':'story';game=g==='6'?'6':'5';const activeLink=$('activityModeLink');if(activeLink){const which=g==='6'?'vi':g==='online'?'online':'story';activeLink.href='./atlas-activities.html?mode='+which;activeLink.textContent=which==='vi'?'◷ Leonida · Gameplay & progress':which==='online'?'◷ Online events · timers & spawns':'◷ Story Mode challenges · no Online events';}selected=null;coordinateTarget=null;addPinMode=false;$('game5').classList.toggle('active',g==='5');$('game6').classList.toggle('active',g==='6');$('gameOnline').classList.toggle('active',g==='online');$('game5').setAttribute('aria-pressed',String(g==='5'));$('game6').setAttribute('aria-pressed',String(g==='6'));$('gameOnline').setAttribute('aria-pressed',String(g==='online'));$('mapTitle').textContent=g==='6'?'GTA VI · Leonida':g==='online'?'GTA Online · Los Santos':'GTA V · Los Santos';$('mapSubtitle').textContent=g==='6'?'Leonida gameplay & mapped places · source status on each record':g==='online'?'Shared GTA V terrain · separate Online markers and progress':'GTADB GTA V · Story map landmarks';
 $('layer').replaceChildren();for(const [key,label] of LAYERS[game])$('layer').add(new Option(label,key));if(!$('layer').querySelector('option[value="'+styles[game]+'"]'))styles[game]=game==='6'?'day':'radar';$('layer').value=styles[game];$('search').value='';if($('j4730-legend-search'))$('j4730-legend-search').value='';if($('namedLayerSearch'))$('namedLayerSearch').value='';if($('sourceLayerSearch'))$('sourceLayerSearch').value='';onlyUnfound=false;onlyFavorites=false;showUnverified=true;$('showUnverified').checked=true;if($('showCommunityResearch'))$('showCommunityResearch').checked=researchOn();$('hideFound').checked=false;$('favoritesOnly').checked=false;page=0;fitGame();render();if(game==='6')void loadViDiscoveries();renderSources();dataNotice(datasets[game].length?datasets[game].length.toLocaleString()+' landmarks · '+dataOrigins[game]:'Getting GTA '+game+' locations…');tileHealth();
 navPlan=null;navPlanScope=null;if(window.teamJuraNav)window.teamJuraNav.gameChanged();
 try{const url=new URL(location.href);url.hash=mapGameHash(g,url.hash,initial);history.replaceState(null,'',url.pathname+url.search+url.hash)}catch{}announce(g==='online'?'Online mode: GTA V base landmarks, with Online markers and progress kept separate.':'GTA '+game+' map and GTA '+game+' landmarks selected.');
}
// Atlas 6.2: use the same map service as the upstream map; fall back to the
// published CC BY 4.0 repository mirror on network, CORS, or host failure.
const TILE_HOSTS=[UPSTREAM+'maps/tiles/','https://raw.githubusercontent.com/rolux/gtadb.org/d406fea099e1df2bce42fd6b87eed04bce646629/maps/tiles/']; // Same CC BY 4.0 publisher; reviewed immutable fallback if main changes.
function sourceUrl(g,style,z,tx,ty,host=0){return `${TILE_HOSTS[host]}${g}/${style}/${z}/${z},${ty},${tx}.jpg`+(host?'?atlas_tiles=62':'');}
function tileHealth(){const el=$('tileHealth');if(!el)return;const current=styles[game],all=[...tileStore.values()].filter(t=>t.game===game);const valid=new Set([mapView(current,game).base,...sourceTileStyles(current,0,1,1,game)]);const group=all.filter(t=>valid.has(t.path));const good=group.filter(t=>t.state==='ok').length,loading=group.filter(t=>t.state==='loading').length,bad=group.filter(t=>t.state==='error').length;
 el.textContent=good?`Illustration: ${good} tiles · ${loading} loading`+(bad?` · ${bad} unavailable`:''):loading?`Loading artwork… ${loading} tiles`:bad?'Map artwork unavailable · retry a different layer or connection':'Preparing artwork…';
 el.classList.toggle('atlas-tiles-error',bad>0&&!good);el.title='GTADB CC BY 4.0 sourced map tiles; GTA VI Day uses in-game map imagery © Rockstar, while Scaly/Loki are historic community reconstructions. Atlas markers still require independent verification.';}

function within(style,z,x,y,g=game){const r=BOUNDS[mapView(style,g).base]?.[z];return !!r&&x>=r[0]&&x<=r[2]&&y>=r[1]&&y<=r[3]}
function compactMapDevice(){return window.innerWidth<=820||window.matchMedia?.('(pointer: coarse)').matches===true}
function mapPixelRatio(w,h,deviceRatio,compact){return Math.min(compact?1.5:2,deviceRatio||1,Math.sqrt((compact?2000000:6000000)/Math.max(1,w*h)))}
function trimTileStore(){const limit=compactMapDevice()?144:420;if(tileStore.size>limit){const candidates=[...tileStore].filter(([key,t])=>t.state!=='loading'&&!tileUsed.has(key)).sort((a,b)=>a[1].last-b[1].last);for(const [key] of candidates){if(tileStore.size<=limit)break;tileStore.delete(key)}}tileUsed.clear()}
function tileImage(style,z,x,y,g=game){
 if(!within(style,z,x,y,g))return null;
 const stylesToTry=sourceTileStyles(style,z,x,y,g);
 for(const path of stylesToTry){
  const u=sourceUrl(g,path,z,x,y);let t=tileStore.get(u);
  if(!t){
   if(tileRequests>=(compactMapDevice()?12:24))return null;
   tileRequests++;t={state:'loading',img:null,last:++tileAccess,path,game:g,view:style,host:0,corsSafe:true};tileStore.set(u,t);
   // Some image hosts allow ordinary <img> but not CORS-enabled canvas. Try
   // CORS hosts first (usable for WebGL), then display-only image retries.
   const attempts=[...TILE_HOSTS.keys()].map(host=>({host,cors:true}))
     .concat([...TILE_HOSTS.keys()].map(host=>({host,cors:false})));
   const loadAttempt=index=>{
    const attempt=attempts[index];t.host=attempt.host;t.corsSafe=attempt.cors;
    const img=new Image();t.img=img;img.decoding='async';
    if(attempt.cors)img.crossOrigin='anonymous';
    img.onload=()=>{if(t.img!==img)return;t.state='ok';tileRequests--;tilesLoaded++;schedulePaint();tileHealth();if(tilesLoaded===1)announce('Licensed GTADB artwork loaded.');};
    img.onerror=()=>{if(t.img!==img)return;if(index+1<attempts.length){loadAttempt(index+1);return;}t.state='error';tileRequests--;t.img=null;tilesErrors++;schedulePaint();tileHealth();};
    img.src=sourceUrl(g,path,z,x,y,attempt.host);
   };loadAttempt(0);
  }
  t.last=++tileAccess;tileUsed.add(u);if(t.state==='ok'||t.state==='loading')return t;
 }
 return null;
}
function imageFor(style,z,x,y){return tileImage(style,z,x,y,game)}
function scale(){return 2**camera.z/32}
function toScreen(x,y){const s=scale();return{x:width/2+(x-camera.x)*s,y:height/2+(camera.y-y)*s}}
function fromScreen(x,y){const s=scale();return{x:camera.x+(x-width/2)/s,y:camera.y-(y-height/2)/s}}
function fitGame(){const area=game==='5'?[-4550,-4750,4800,8150]:[-12800,-10400,7200,8500];const [x0,y0,x1,y1]=area;camera.x=(x0+x1)/2;camera.y=(y0+y1)/2;
 const s=Math.max(.04,Math.min((Math.max(width,350)-90)/(x1-x0),(Math.max(height,420)-140)/(y1-y0)));camera.z=clamp(Math.log2(s*32),0,5);schedulePaint()}
function zoomBy(delta,x=width/2,y=height/2){const before=fromScreen(x,y);camera.z=clamp(camera.z+delta,MIN_Z,MAX_Z);const after=fromScreen(x,y);camera.x+=before.x-after.x;camera.y+=before.y-after.y;schedulePaint()}
function schedulePaint(){if(paintPending||document.hidden)return;paintPending=true;requestAnimationFrame(()=>{paintPending=false;if(!document.hidden)draw()})}
function resize(){const rect=canvas.getBoundingClientRect();if(!rect.width||!rect.height)return;const ratio=mapPixelRatio(rect.width,rect.height,window.devicePixelRatio,compactMapDevice());if(width===rect.width&&height===rect.height&&dpr===ratio)return;const oldW=width,oldH=height;width=rect.width;height=rect.height;dpr=ratio;if(!oldW||!oldH)fitGame();schedulePaint()}
function syncCanvasBacking(){const w=Math.max(1,Math.round(width*dpr)),h=Math.max(1,Math.round(height*dpr));if(canvas.width!==w)canvas.width=w;if(canvas.height!==h)canvas.height=h}
function fallbackTile(z,x,y,dx,dy,size){for(let p=z-1;p>=0;p--){const factor=2**(z-p),xx=Math.floor(x/factor),yy=Math.floor(y/factor),parent=imageFor(styles[game],p,xx,yy);if(parent?.state!=='ok')continue;
  const src=256/factor,originX=(x-xx*factor)*src,originY=(y-yy*factor)*src;ctx.drawImage(parent.img,originX,originY,src,src,dx,dy,size+.5,size+.5);return true}return false}
function drawTiles(){const style=styles[game],view=mapView(style),z=Math.min(view.base==='day'?6:5,Math.ceil(camera.z)),s=scale(),tile=256*2**(camera.z-z),offsetX=width/2-(camera.x+16384)*s,offsetY=height/2-(16384-camera.y)*s,range=BOUNDS[view.base][z];
 const minX=Math.max(range[0],Math.floor(-offsetX/tile)-1),maxX=Math.min(range[2],Math.ceil((width-offsetX)/tile)+1),minY=Math.max(range[1],Math.floor(-offsetY/tile)-1),maxY=Math.min(range[3],Math.ceil((height-offsetY)/tile)+1);
 ctx.save();if(view.filter)ctx.filter=view.filter;
 for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){let dx=offsetX+x*tile,dy=offsetY+y*tile,entry=imageFor(style,z,x,y);

  if(entry?.state==='ok'){
   if(view.overlay&&overlayOpacity<100&&entry.path!==view.base){const base=tileImage(view.base,z,x,y,game);if(base?.state==='ok'){ctx.drawImage(base.img,dx,dy,tile+.5,tile+.5);ctx.globalAlpha=overlayOpacity/100;ctx.drawImage(entry.img,dx,dy,tile+.5,tile+.5);ctx.globalAlpha=1;}else ctx.drawImage(entry.img,dx,dy,tile+.5,tile+.5);}
   else ctx.drawImage(entry.img,dx,dy,tile+.5,tile+.5);
  }else if(!fallbackTile(z,x,y,dx,dy,tile)){ctx.fillStyle='#1f4050';ctx.fillRect(dx,dy,tile+.5,tile+.5);ctx.strokeStyle='#375769';ctx.strokeRect(dx,dy,tile,tile)}}
 ctx.restore();
}
function drawTerrainTexture(target,box){
 const c=target.getContext('2d'),W=target.width,H=target.height,spanX=box.x1-box.x0,spanY=box.y1-box.y0;
 if(!c||!Number.isFinite(spanX)||!Number.isFinite(spanY)||spanX<=0||spanY<=0)return false;
 // Transparent missing areas reveal shaded relief, never an invented basemap.
 c.clearRect(0,0,W,H);
 const zm=clamp(Math.round(Math.log2(W/spanX*32)),0,5),worldTile=8192/2**zm;
 const tx0=Math.floor((box.x0+16384)/worldTile),tx1=Math.floor((box.x1+16384)/worldTile),ty0=Math.floor((16384-box.y1)/worldTile),ty1=Math.floor((16384-box.y0)/worldTile);
 const style=styles[game],view=mapView(style,game);let loaded=0,missing=0;
 const safe=t=>t?.state==='ok'&&t.corsSafe===true;
 c.save();if(view.filter)c.filter=view.filter;
 for(let ty=ty0;ty<=ty1;ty++)for(let tx=tx0;tx<=tx1;tx++){
  if(!within(style,zm,tx,ty,game))continue;
  const wx0=tx*worldTile-16384,wy1=16384-ty*worldTile,dx=(wx0-box.x0)/spanX*W,dy=(box.y1-wy1)/spanY*H,dw=worldTile/spanX*W,dh=worldTile/spanY*H;
  if(dx>=W||dy>=H||dx+dw<=0||dy+dh<=0)continue;
  const tile=tileImage(style,zm,tx,ty,game);let painted=false;
  try{
   if(safe(tile)){c.drawImage(tile.img,dx,dy,dw+.5,dh+.5);painted=true;}
   else for(let p=zm-1;p>=0;p--){
    const factor=2**(zm-p),px=Math.floor(tx/factor),py=Math.floor(ty/factor),parent=tileImage(style,p,px,py,game);
    if(!safe(parent))continue;
    const size=256/factor;c.drawImage(parent.img,(tx-px*factor)*size,(ty-py*factor)*size,size,size,dx,dy,dw+.5,dh+.5);painted=true;break;
   }
  }catch{}
  if(painted)loaded++;else missing++;
 }
 c.restore();trimTileStore();return {loaded,missing,complete:loaded>0&&missing===0};
}
function drawRoute(){
 if(navPlan&&navPlanScope===routeScope()){
  const line=navPlan.points;ctx.save();ctx.lineWidth=4;ctx.strokeStyle='#ffd37e';ctx.setLineDash(navPlan.drivingVerified?[]:[9,6]);ctx.beginPath();let first=true;for(const r of line){const p=toScreen(r.x,r.y);if(first){ctx.moveTo(p.x,p.y);first=false;}else ctx.lineTo(p.x,p.y)}ctx.stroke();ctx.setLineDash([]);
  for(const [i,r] of navPlan.waypoints.entries()){const p=toScreen(r.x,r.y);if(p.x<-30||p.y<-30||p.x>width+30||p.y>height+30)continue;ctx.beginPath();ctx.arc(p.x,p.y,12,0,2*Math.PI);ctx.fillStyle=i===0?'#8ce7be':'#ffe09e';ctx.strokeStyle='#173643';ctx.lineWidth=2;ctx.fill();ctx.stroke();ctx.fillStyle='#173643';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText(i===0?'A':String(i),p.x,p.y+4)}ctx.restore();return;
 }
 const list=routeReadyRecords(),origin=currentRouteStart();if(!list.length&&!origin)return;ctx.save();ctx.lineWidth=3;ctx.strokeStyle='#ffc36d';ctx.setLineDash([9,7]);ctx.beginPath();let first=true;
 for(const r of [...(origin?[origin]:[]),...list]){const p=toScreen(r.x,r.y);if(first){ctx.moveTo(p.x,p.y);first=false}else ctx.lineTo(p.x,p.y)}ctx.stroke();ctx.setLineDash([]);
 for(const [i,r] of list.entries()){const p=toScreen(r.x,r.y);if(p.x<0||p.x>width||p.y<0||p.y>height)continue;ctx.beginPath();ctx.fillStyle='#ffe09c';ctx.strokeStyle='#1b3441';ctx.lineWidth=2;ctx.arc(p.x,p.y,11,0,2*Math.PI);ctx.fill();ctx.stroke();ctx.fillStyle='#172936';ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.fillText(String(i+1),p.x,p.y+4)}
 if(origin){const p=toScreen(origin.x,origin.y);if(p.x>=-15&&p.x<=width+15&&p.y>=-15&&p.y<=height+15){ctx.beginPath();ctx.arc(p.x,p.y,13,0,Math.PI*2);ctx.fillStyle='#7ee6bc';ctx.strokeStyle='#193643';ctx.lineWidth=3;ctx.fill();ctx.stroke();ctx.fillStyle='#193643';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.fillText('S',p.x,p.y+4)}}ctx.restore()}

function atlas85CollectibleIcon(r){
 const eventIcon=window.TeamJuraEventIcon88?.forRecord(r);if(eventIcon)return eventIcon;
 const unified=window.TeamJuraIcon86?.forRecord(r);
 if(unified)return unified;
 if(!r)return null;
 const name=String(r.collectionType||r.name||'').toLowerCase();
 const symbols=[[/spaceship|ufo/, '🛸'],[/letter scrap/, '✉'],[/nuclear waste/, '☢'],[/submarine piece/, '⚓'],[/monkey mosaic/, '🐒'],[/peyote/, '🌵'],[/epsilon/, '📜'],[/hidden package/, '🎁'],[/stunt jump/, '🏍'],[/under the bridge/, '🌉'],[/knife flight/, '✈'],[/playing card/, '🃏'],[/action figure/, '🤖'],[/signal jammer/, '📡'],[/ld organics/, '🍃'],[/movie prop/, '🎬'],[/media stick/, '💿'],[/snowm/, '☃'],[/jack.o.lantern|pumpkin/, '🎃'],[/ls tag|graffiti|spray tag/, '🎨'],[/snapshot/, '📷'],[/horseshoe/, '🧲'],[/oyster/, '🦪']];
 if(r.category!=='collectible'&&r.sourceId!=='story')return null;
 return symbols.find(([re])=>re.test(name))?.[1]||'◆';
}
function pin(x,y,color,highlight=false,number=null,category='landmark',plain=false,atlas85Icon=null,completed=false,premium=false){
 if(premium){
  // Original pointed Elario gold/amber collectible crest with a deep violet
  // enamel face. Keep collection-specific glyphs; completion adds a small tick.
  ctx.save();const r=highlight?15:12;
  ctx.shadowColor=highlight?'#ffe4a6':'#0b0616';
  ctx.shadowBlur=highlight?16:7;ctx.shadowOffsetY=3;
  const grad=ctx.createLinearGradient(x-r,y-r,x+r,y+r+7);
  if(completed){grad.addColorStop(0,'#a47e94');grad.addColorStop(.55,'#573459');grad.addColorStop(1,'#311c42');}
  else{grad.addColorStop(0,'#fff1b9');grad.addColorStop(.52,'#f8bb5d');grad.addColorStop(1,'#c97532');}
  ctx.beginPath();ctx.moveTo(x,y+r+9);
  ctx.bezierCurveTo(x-r*1.07,y+4,x-r*1.05,y-r,x,y-r);
  ctx.bezierCurveTo(x+r*1.05,y-r,x+r*1.07,y+4,x,y+r+9);
  ctx.closePath();ctx.fillStyle=grad;ctx.fill();
  ctx.shadowBlur=0;ctx.strokeStyle=highlight?'#fff5d2':completed?'#ebc58d':'#4d2348';
  ctx.lineWidth=highlight?3:2;ctx.stroke();
  ctx.beginPath();ctx.arc(x,y-1,r*.70,0,Math.PI*2);
  ctx.fillStyle='#2b173b';ctx.fill();ctx.strokeStyle='#fbd58b';ctx.lineWidth=.9;ctx.stroke();
  ctx.font=(highlight?'17px':'14px')+' "Apple Color Emoji","Segoe UI Emoji",system-ui,sans-serif';
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#ffe6a5';
  ctx.fillText(atlas85Icon||'◆',x,y-2);
  if(completed){
   const bx=x+r*.67,by=y+r*.66;
   ctx.beginPath();ctx.arc(bx,by,5.5,0,Math.PI*2);
   ctx.fillStyle='#2c633e';ctx.fill();ctx.strokeStyle='#ffdf91';ctx.lineWidth=1.4;ctx.stroke();
   ctx.strokeStyle='#fff7d7';ctx.lineWidth=1.5;
   ctx.beginPath();ctx.moveTo(bx-2.7,by);ctx.lineTo(bx-.4,by+2.1);ctx.lineTo(bx+3.1,by-2.2);ctx.stroke();
  }
  ctx.restore();return;
 }
 ctx.save();const r=highlight?13:plain?7.5:11;ctx.shadowColor='#000b';ctx.shadowBlur=7;ctx.shadowOffsetY=2;ctx.beginPath();ctx.moveTo(x,y+(plain?10:15));ctx.bezierCurveTo(x-r*1.03,y+2,x-r,y-r,x,y-r);ctx.bezierCurveTo(x+r,y-r,x+r*1.03,y+2,x,y+(plain?10:15));ctx.closePath();ctx.fillStyle=color;ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle=highlight?'#fff5c0':plain?'#f3f6fa':'#112736';ctx.lineWidth=highlight?2.8:plain?1.2:1.6;ctx.stroke();
 if(plain&&!highlight&&!atlas85Icon){ctx.restore();return;}ctx.fillStyle='#17303d';ctx.font=(highlight?'bold 16px':'bold 13px')+' "Segoe UI Symbol",system-ui,sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';if(atlas85Icon){ctx.font=(highlight?'17px':'14px')+' "Segoe UI Emoji","Apple Color Emoji",sans-serif';ctx.fillText(atlas85Icon,x,y-3)}else ctx.fillText(number!==null?String(number):CATEGORY_SYMBOLS[category]||'✦',x,y-3);ctx.restore()}

let reviewedRotationSnapshot={schema:1,rotations:{}};
function currentRotationSnapshot(){
 const C=window.JuraConditions;if(!C)return {schema:1,rotations:{}};
 let personal;try{personal=C.safeSnapshot(loadStore('jura68-rotation-feed',{schema:1,rotations:{}}))}catch{}
 return C.selectRotationSnapshot(personal,reviewedRotationSnapshot);
}
function conditionForRecord(r,storeCache){if(r?.privateActivity||r?.id?.startsWith('online-ref-'))return null;
 const engine=window.JuraConditions;if(!engine)return null;
 // Match only established seasonal record labels; do not infer daily IDs.
 let activityId=r.activityId;
 if(!activityId&&game==='5'&&mode==='online'&&!/^user-/.test(r.id||'')&&r.scope!=='story'){
  const name=[r.name,r.collectionType,...(r.tags||[])].join(' ');
  const daily=engine.rulesForMode('online').filter(rule=>rule.kind==='rotation');
  activityId=daily.find(rule=>matchesEventResearch(rule,r))?.id;
  if(!activityId){const ghost=/(?:^|\b)ghost\s*#?\s*(10|[1-9])\b/i.exec(name);if(ghost)activityId='ghost-'+ghost[1];}
  if(!activityId&&/\b(?:pumpkins?|jack.o.lanterns?)\b/i.test(name))activityId='pumpkins';
  else if(!activityId&&/\bghosts? exposed\b/i.test(name))activityId='ghosts-exposed';
  else if(!activityId&&/\b(?:halloween|free.roam)\b.{0,30}\bslashers?\b|\bslashers?\b.{0,30}\b(?:halloween|free.roam)\b/i.test(name))activityId='slashers';
  else if(!activityId&&/\b(?:snowmen|snowman)\b/i.test(name))activityId='snowmen';
 }
 if(!activityId)return null;
 const required=game==='6'?'vi':mode==='online'?'online':'story';
 const rule=engine.BY_ID[activityId];if(!rule||rule.mode!==required)return null;
 const save=storeCache?.save||engine.safeState(loadStore('jura68-conditions-'+required,{}));
 const feed=storeCache?.feed||currentRotationSnapshot();
 const storedHour=storeCache?.hour??loadStore('jura68-online-hour',null);const gameHour=storedHour===null||storedHour===''?NaN:Number(storedHour);
 return (engine.markerAvailability||engine.evaluate)(activityId,{mode:required,state:save,snapshot:feed,markerId:r.rotationMarkerId,hour:gameHour,slasherSession:window.JuraSlasherSession,now:storeCache?.now??Date.now()});
}
function activityCache(){const engine=window.JuraConditions;return engine?{save:engine.safeState(loadStore('jura68-conditions-'+(game==='6'?'vi':mode),{})),feed:currentRotationSnapshot(),hour:loadStore('jura68-online-hour',null),now:Date.now()}:null}
function slasherZones(){
 const C=window.JuraConditions;if(game!=='5'||mode!=='online'||!pinsVisible()||eventHidden.has('slashers')||!C?.SLASHER_ZONES)return [];
 if(eventFocusIds&&eventFocusName!==C.BY_ID.slashers.name)return [];
 if(isOnlineCleanView()&&!onlineSelectedLayers.has('event:slashers'))return [];
 return eligibleSlasherZones(activityCache());
}
function eligibleSlasherZones(cache){
 const C=window.JuraConditions;if(!cache||!C?.SLASHER_ZONES)return [];
 const hour=cache.hour===null||cache.hour===''?NaN:Number(cache.hour);
 const state=C.markerAvailability('slashers',{mode:'online',state:cache.save,hour,now:cache.now,slasherSession:window.JuraSlasherSession});
 return state.status==='active'&&!state.hide?C.SLASHER_ZONES:[];
}
// Seasonal reference overlays are opt-in, independent of active rotations.
function seasonalReferenceZones(active){
 if(game!=='5'||mode!=='online'||!pinsVisible())return [];
 const chosen=id=>document.querySelector('[data-seasonal-area="'+id+'"]')?.checked;
 const out=[];
 if(chosen('weazel'))out.push({x:-898.064,y:-450.039,radius:400,name:'Weazel Plaza · approx. proximity'});
 // Bounding disc derived from the five verified clue references, not Rockstar's hunt perimeter.
 if(chosen('yeti'))out.push({x:-1498.789,y:4605.957,radius:350,name:'Yeti · approx. clue area'});
 if(chosen('hauler'))out.push({x:200.249,y:-932.407,halo:30,name:'Hauler · historic start'});
 if(chosen('slashers'))for(const z of window.JuraConditions?.SLASHER_ZONES||[])if(!active.includes(z))out.push({...z,name:z.name+' · archived / approx.'});
 return out;
}
function drawSeasonalReferenceZones(active){
 for(const z of seasonalReferenceZones(active)){
  const p=toScreen(z.x,z.y),radius=z.halo||z.radius*scale();
  if(p.x+radius<0||p.y+radius<0||p.x-radius>width||p.y-radius>height)continue;
  ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fillStyle='rgba(216,43,60,.18)';ctx.fill();ctx.strokeStyle='#ff5366';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffe1e4';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.shadowColor='#19080e';ctx.shadowBlur=4;ctx.fillText(z.name,p.x,p.y+Math.min(radius+14,40));ctx.restore();
 }
}
function drawActivityZones(){
 const active=slasherZones();
 drawSeasonalReferenceZones(active);
 for(const z of active){
  const p=toScreen(z.x,z.y),radius=z.radius*scale();
  if(p.x+radius<0||p.y+radius<0||p.x-radius>width||p.y-radius>height)continue;
  ctx.save();ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);ctx.fillStyle='rgba(216,43,60,.18)';ctx.fill();ctx.strokeStyle='#ff5366';ctx.lineWidth=2;ctx.setLineDash([7,5]);ctx.stroke();ctx.setLineDash([]);ctx.fillStyle='#ffe1e4';ctx.font='bold 12px system-ui';ctx.textAlign='center';ctx.shadowColor='#19080e';ctx.shadowBlur=4;ctx.fillText(z.name+' · approx.',p.x,p.y+26);ctx.restore();
  drawGameplayGlyph({id:'area-slashers',activityId:'slashers',scope:'online',game:'5',category:'activity'},p.x,p.y,activityCache());
 }
}
function activityPinVisible(r,cache){
 if(game==='5'&&mode==='online'){
  if(matchesEventResearch({id:'cayo-chests'},r)||matchesEventResearch({id:'cayo-stashes'},r))return false;
  if(eventFocusName!==TODAY_FOCUS_NAME)for(const id of eventHidden)if(matchesEventResearch({id},r))return false;
 }
 return !conditionForRecord(r,cache)?.hide;
}
function conditionPinColor(r,storeCache){if(r.viDiscovery)return displayGlyphColor(r);if(isApproximateRotationReference(r))return displayGlyphColor(r);const c=conditionForRecord(r,storeCache);if(c&&/^ghost-/i.test(r.activityId||'')&&['closed','unknown','possible'].includes(c.status))return '#f8fafc';return c?window.JuraConditions.markerColor(c.status):r.markerColor||CATEGORIES[r.category]?.[1]||'#f7c97b';}
function isViLandmark(r){return game==='6'&&r?.category==='landmark'&&!r.activityId}
function drawViLandmark(x,y,selected=false){
 const r=selected?10:7.5;
 ctx.save();ctx.shadowColor='#170c25a0';ctx.shadowBlur=3;ctx.shadowOffsetY=1;
 ctx.beginPath();ctx.moveTo(x,y+2*r);ctx.bezierCurveTo(x-r*1.2,y+r*.55,x-r*1.15,y-r*.9,x,y-r*.9);ctx.bezierCurveTo(x+r*1.15,y-r*.9,x+r*1.2,y+r*.55,x,y+2*r);ctx.closePath();ctx.fillStyle='#49315e';ctx.fill();ctx.shadowBlur=0;ctx.strokeStyle='#e9bd79';ctx.lineWidth=selected?2:1.4;ctx.stroke();
 const d=selected?4:3;ctx.beginPath();ctx.moveTo(x,y-d);ctx.lineTo(x+d,y);ctx.lineTo(x,y+d);ctx.lineTo(x-d,y);ctx.closePath();ctx.fillStyle='#fff1cf';ctx.fill();ctx.restore();
}
function drawMarkers(){hitRegions=[];if(!pinsVisible()&&!selected)return;
 // One physical pin per visible record: GTADB-style ungrouped locations.
 // Cap only at extremely large source-object loads to prevent phone freezes.
 const conditionCache=activityCache();const visible=pinsVisible()?matches():[];let drawn=0;
 // Draw dated activities last, reserving room for them before the dense-layer cap.
 const priority=game==='5'&&mode==='online'?visible.filter(r=>datedMainlandMarker(r,conditionCache)):[];
 const priorityIds=new Set(priority.map(r=>r.id));const ordered=priority.length?[...visible.filter(r=>!priorityIds.has(r.id)).slice(0,Math.max(0,20000-priority.length)),...priority]:visible;
 for(const r of ordered){if(!activityPinVisible(r,conditionCache)&&!seasonalPreview(r))continue;const p=toScreen(r.x,r.y);if(p.x<-20||p.x>width+20||p.y<-20||p.y>height+20)continue;
  if(drawn>=20000)break;drawn++;
  // Keep original colored pins intact; tone down ONLY the default gold landmarks.
  // Explicit source marker colors and event/collectible colors take precedence.
  if(isViLandmark(r))drawViLandmark(p.x,p.y);
  else if((game==='5'||game==='6')&&drawGameplayGlyph(r,p.x,p.y,conditionCache)){}else pin(p.x,p.y,conditionPinColor(r,conditionCache),false,null,r.category,!!r.markerColor&&!r.activityId,atlas85CollectibleIcon(r),!!progress[doneKey(r)],r.category==='collectible'&&!r.activityId);
  hitRegions.push({x:p.x,y:p.y,r:isApproximateRotationReference(r)?16:12,record:r});
 }
 if(selected?.game===game&&activityPinVisible(selected,conditionCache)&&(eventFocusIds?eventFocusIds.has(selected.id)&&passesRecordFilters(selected):(!onlyUnfound||!progress[doneKey(selected)]))){const p=toScreen(selected.x,selected.y);if(p.x>-30&&p.x<width+30&&p.y>-30&&p.y<height+30){if(isViLandmark(selected))drawViLandmark(p.x,p.y,true);else if((game==='5'||game==='6')&&drawGameplayGlyph(selected,p.x,p.y,conditionCache,true)){}else pin(p.x,p.y,'#ffe7a8',true,null,selected.category,false,atlas85CollectibleIcon(selected),!!progress[doneKey(selected)],selected.category==='collectible'&&!selected.activityId);hitRegions.push({x:p.x,y:p.y,r:23,record:selected})}}
}
function drawCoordinateTarget(){if(!coordinateTarget||coordinateTarget.game!==game)return;const p=toScreen(coordinateTarget.x,coordinateTarget.y);if(p.x<-40||p.x>width+40||p.y<-40||p.y>height+40)return;
 ctx.save();ctx.strokeStyle='#fff9d2';ctx.lineWidth=3;ctx.shadowBlur=7;ctx.shadowColor='#000';ctx.beginPath();ctx.arc(p.x,p.y,16,0,Math.PI*2);ctx.moveTo(p.x-26,p.y);ctx.lineTo(p.x+26,p.y);ctx.moveTo(p.x,p.y-26);ctx.lineTo(p.x,p.y+26);ctx.stroke();ctx.restore();}
function draw(){if(!width||!height)return;syncCanvasBacking();tileUsed.clear();ctx.setTransform(dpr,0,0,dpr,0,0);ctx.fillStyle='#163441';ctx.fillRect(0,0,width,height);ctx.save();ctx.strokeStyle='#294a56';ctx.lineWidth=1;for(let x=0;x<width;x+=96){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,height);ctx.stroke()}for(let y=0;y<height;y+=96){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(width,y);ctx.stroke()}ctx.restore();drawTiles();drawActivityZones();drawRoute();drawMarkers();drawCoordinateTarget();if(window.teamJuraNav?.getDimension()==="3d")window.teamJuraNav.refresh();trimTileStore()}
const pointers=new Map();let gesture=null;
function position(e){const r=canvas.getBoundingClientRect();return{x:e.clientX-r.left,y:e.clientY-r.top}}
// Keep a drag that starts on Leonida's canvas out of native pull-to-refresh.
if(canvas.closest?.('[data-start-world="6"]')){
 canvas.addEventListener('touchmove',e=>{if(e.cancelable&&pointers.size)e.preventDefault()},{passive:false});
}
canvas.addEventListener('pointerdown',e=>{try{canvas.setPointerCapture(e.pointerId)}catch{}pointers.set(e.pointerId,{...position(e),start:position(e)});canvas.classList.add('dragging');if(pointers.size>1)for(const point of pointers.values())point.multi=true;if(pointers.size===2){const ps=[...pointers.values()];gesture={distance:Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y),zoom:camera.z};}else gesture=null});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const last=pointers.get(e.pointerId),p=position(e),dx=p.x-last.x,dy=p.y-last.y;last.x=p.x;last.y=p.y;last.travel=(last.travel||0)+Math.hypot(dx,dy);
 if(pointers.size===1){camera.x-=dx/scale();camera.y+=dy/scale();schedulePaint()}else if(pointers.size===2&&gesture){const ps=[...pointers.values()],distance=Math.hypot(ps[0].x-ps[1].x,ps[0].y-ps[1].y);if(distance>2&&gesture.distance>2){camera.z=clamp(gesture.zoom+Math.log2(distance/gesture.distance),MIN_Z,MAX_Z);schedulePaint()}}});
function endPointer(e){const p=pointers.get(e.pointerId);if(!p)return;const wasSingle=pointers.size===1;const spot=position(e);pointers.delete(e.pointerId);if(!pointers.size)canvas.classList.remove('dragging');if(wasSingle&&!p.multi&&(p.travel||0)<7&&Math.hypot(spot.x-p.start.x,spot.y-p.start.y)<7)tapMap(spot);if(pointers.size<2)gesture=null}
canvas.addEventListener('pointerup',endPointer);
function clearMapPointer(e){
 if(!pointers.delete(e.pointerId))return;
 if(!pointers.size)canvas.classList.remove('dragging');
 gesture=null;
}
canvas.addEventListener('pointercancel',clearMapPointer);
canvas.addEventListener('lostpointercapture',clearMapPointer);
window.addEventListener('blur',()=>{pointers.clear();gesture=null;canvas.classList.remove('dragging')});
canvas.addEventListener('wheel',e=>{e.preventDefault();const p=position(e);zoomBy(e.deltaY<0?.28:-.28,p.x,p.y)},{passive:false});
canvas.addEventListener('keydown',e=>{if(e.key==='+'||e.key==='='){zoomBy(.45);e.preventDefault()}else if(e.key==='-'){zoomBy(-.45);e.preventDefault()}else if(e.key.startsWith('Arrow')){const step=150/scale();if(e.key==='ArrowLeft')camera.x-=step;if(e.key==='ArrowRight')camera.x+=step;if(e.key==='ArrowUp')camera.y+=step;if(e.key==='ArrowDown')camera.y-=step;schedulePaint();e.preventDefault()}});
function tapMap(p){if(chooseRouteStartMode){let match=null;for(let i=hitRegions.length-1;i>=0;i--){const h=hitRegions[i];if(h.record&&Math.hypot(h.x-p.x,h.y-p.y)<=h.r){match=h.record;break}}const at=match||fromScreen(p.x,p.y);setRouteStart({x:at.x,y:at.y,name:match?.name||'Selected map position'});showTab('Route');return}if(addPinMode){addPinMode=false;const at=fromScreen(p.x,p.y);let name=prompt('Name this pin:');if(!name||!name.trim()){toast('Pin creation cancelled.');return}name=name.trim().slice(0,120);const r={id:'user-'+game+'-'+Date.now(),game,name,x:at.x,y:at.y,tags:[],category:pendingPinCategory,scope:game==='6'?'vi':mode,source:'My saved location',uncertain:false};personal.push(r);persist();active[filterScope()]=null;choosePlace(r);render();showTab(pendingPinCategory==='collectible'?'Collections':pendingPinCategory==='vehicle'?'Vehicles':'Pins');toast('Saved location placed on the map: '+name);return}
 for(let i=hitRegions.length-1;i>=0;i--){const h=hitRegions[i];if(Math.hypot(h.x-p.x,h.y-p.y)>h.r)continue;if(h.record)choosePlace(h.record);else if(h.cluster){const r=h.cluster;camera.x=r.x;camera.y=r.y;camera.z=clamp(camera.z+1.35,MIN_Z,MAX_Z);schedulePaint();announce('Zooming in to separate nearby locations.')}return}
 // A plain map tap stays on the map; no modal coordinate window.
 const at=fromScreen(p.x,p.y);announce('GTA '+game+' map · X '+at.x.toFixed(0)+' · Y '+at.y.toFixed(0)+' · Tap a marker to inspect it.');
}

function revealSourceCategories(rows){if(!active[filterScope()])return;for(const row of rows){if(CATEGORIES[row.category])active[filterScope()].add(row.category)}}
function sourceApplies(cfg,world,worldMode){return !!cfg&&cfg.game===world&&(world==='6'||worldMode==='story'||cfg.scope==='both'||cfg.scope==='online')}
function filterSourceOptions(){
 const root=$('sourceToggles'),search=$('sourceLayerSearch'),count=$('sourceLayerCount');if(!root||!search||!count)return;
 const q=search.value.trim().toLocaleLowerCase();let shown=0;
 for(const row of root.querySelectorAll('.source-option')){row.hidden=!!q&&!row.textContent.toLocaleLowerCase().includes(q);if(!row.hidden)shown++}
 count.textContent=shown+' of '+root.querySelectorAll('.source-option').length+' layers'+(shown?'':' · No matching layers');
}
function renderSources(){const root=$('sourceToggles'),status=$('sourceStatus');if(!root||!window.JuraSources)return;
 root.replaceChildren();const sources=window.JuraSources.SOURCES;
 for(const [id,cfg] of Object.entries(sources)){
  if(!sourceApplies(cfg,game,mode))continue;
  const label=document.createElement('label');label.className='source-option';
  const check=document.createElement('input');check.type='checkbox';check.checked=!!sourceEnabled[id];check.setAttribute('aria-label',cfg.label);
  check.onchange=()=>{sourceEnabled[id]=check.checked;store('jura55-source-visible',sourceEnabled);if(check.checked){if(sourceRecords[id])revealSourceCategories(sourceRecords[id]);else{pendingSourceReveal.add(id);loadSource(id)}}else pendingSourceReveal.delete(id);render();renderSources();announce((check.checked?'Showing ':'Hiding ')+cfg.label)};
  const span=document.createElement('span');const state=sourceStates[id];span.textContent=cfg.label+' ['+cfg.count.toLocaleString()+'] · '+(state?.state==='ready'?(sourceRecords[id]?.length||0).toLocaleString()+' pins':state?.state==='error'?'unavailable':state?.state==='loading'?'loading…':'click to load');
  label.append(check,span);root.append(label);
 }
 const current=Object.keys(sources).filter(id=>sourceApplies(sources[id],game,mode));
 const summary=$('sourceLayerSummary');if(summary)summary.textContent=current.filter(id=>sourceEnabled[id]).length+' selected · '+current.length+' layers';
 filterSourceOptions();
 const available=current.reduce((n,id)=>n+(sourceRecords[id]?.length||0),0),failed=current.filter(id=>sourceStates[id]?.state==='error');
 const visible=matches().filter(r=>r.sourceId&&sourceEnabled[r.sourceId]).length;status.textContent=available.toLocaleString()+' sourced positions loaded · '+visible.toLocaleString()+' visible under current legend / filters · '+failed.length+(failed.length===1?' feed unavailable':' feeds unavailable')+(failed.length?' ('+failed.map(id=>id).join(', ')+')':'')+'. Each source can be switched off independently.';
}
async function loadSource(id,refresh=false){if(!window.JuraSources?.SOURCES[id])return;sourceStates[id]={state:'loading'};renderSources();
 try{const data=await window.JuraSources.load(id,refresh);sourceRecords[id]=data.records;sourceStates[id]={state:'ready',cache:data.cache,warning:data.warning};if(pendingSourceReveal.has(id)){pendingSourceReveal.delete(id);if(sourceEnabled[id]&&sourceApplies(window.JuraSources.SOURCES[id],game,mode))revealSourceCategories(data.records);}
  if(id==='story'){const raw=loadStore('team-jura-checklist-v54',{}),checked=raw?.checked||{};let migrated=0;for(const r of data.records){const set=CHECKSET[r.collectionType];if(set&&Number.isInteger(r.collectionSlot)&&progress[r.id]===undefined&&checked[set+':'+r.collectionSlot]===true){progress[r.id]=true;migrated++;}}if(migrated)persist();}
 }
 catch(e){sourceStates[id]={state:'error',message:String(e?.message||e).slice(0,140)};}
 renderSources();render();maybeOpenDeepLink();if(new URLSearchParams(location.search).get('viewroute')==='1'&&id==='story'&&game==='5'){showTab('Route');fitRoute();}
}
async function loadSources(refresh=false){if(!window.JuraSources){$('sourceStatus').textContent='Source adapter missing. Upload atlas-sources.js alongside atlas.js.';return;}
 await Promise.all(Object.keys(window.JuraSources.SOURCES).filter(id=>id==='story'||id==='story-extra'||id==='vi'||sourceEnabled[id]).map(id=>loadSource(id,refresh)));
 const failed=Object.entries(sourceStates).filter(([,v])=>v.state==='error');
 if(failed.length)announce('Some extra sources could not load: '+failed.map(([id])=>id).join(', ')+'. GTADB remains available; check connection or source CORS settings.');
 else announce('Community coordinates loaded: GTA V Story, Leonida research and world objects. Use overlay switches to choose pins.');
}
function centerToCoordinates(){const x=Number(camera.x.toFixed(2)),y=Number(camera.y.toFixed(2));$('coordinateX').value=String(x);$('coordinateY').value=String(y);goToCoordinates();}
function getNearbyOrigin(){const choice=$('nearbyOrigin').value;
 if(choice==='selected'&&selected&&selected.game===game)return{x:selected.x,y:selected.y,title:selected.name};
 if(choice==='crosshair'&&coordinateTarget?.game===game)return{x:coordinateTarget.x,y:coordinateTarget.y,title:'Coordinate target'};
 return{x:camera.x,y:camera.y,title:'Map center'};
}
function nearbyWithin(){const origin=getNearbyOrigin(),radius=Number($('nearbyRadius').value)||500,radius2=radius*radius;
 const cache=activityCache();const close=[];for(const r of matches()){if(!activityPinVisible(r,cache))continue;const d2=(r.x-origin.x)**2+(r.y-origin.y)**2;if(d2<=radius2)close.push({record:r,distance:Math.sqrt(d2)})}
 close.sort((a,b)=>a.distance-b.distance);return{origin,radius,close};
}
function renderNearby(){const root=$('nearbyResults');if(!root)return;const{origin,radius,close}=nearbyWithin();nearbyLast=close;root.replaceChildren();
 $('nearbyStatus').textContent=close.length.toLocaleString()+' matching locations within '+radius.toLocaleString()+' world units of '+origin.title+' (X '+origin.x.toFixed(0)+', Y '+origin.y.toFixed(0)+'). Showing '+Math.min(close.length,35)+' nearest.';
 for(const{record:r,distance}of close.slice(0,35)){
  const row=document.createElement('article');row.className='nearby-result';
  const heading=document.createElement('strong');heading.textContent=r.name;
  const detail=document.createElement('small');detail.textContent=distance.toFixed(0)+' units · '+(CATEGORIES[r.category]?.[0]||r.category)+(r.uncertain?' · Provisional':'')+(r.sourceId?' · '+r.sourceId:'');
  const controls=document.createElement('div');controls.className='result-actions';controls.append(btn('📍 Show',()=>{choosePlace(r);renderNearby()},'primary'),btn(routeIds().includes(r.id)?'− Route':'+ Route',()=>{toggleRoute(r);renderNearby()}));
  row.append(heading,detail,controls);root.append(row);
 }
 if(!close.length){const hint=document.createElement('p');hint.className='hint';hint.textContent='No visible layers match. Increase radius, clear the area filter, or enable the desired map source.';root.append(hint)}
}
function addNearbyToRoute(){nearbyActive=true;const{close}=nearbyWithin();const fresh=close.map(x=>x.record).filter(r=>!progress[doneKey(r)]&&!routeIds().includes(r.id)).slice(0,12);
 if(!fresh.length){renderNearby();return toast('No unfinished, un-routed places found in this area.');}
 const ids=routeIds();routes[routeScope()]=[...ids,...fresh.map(r=>r.id)];persist();render();toast('Added '+fresh.length+' nearby stops to the '+(mode==='online'?'GTA Online':game==='6'?'GTA VI':'GTA V Story')+' route.');
}
async function shareCoordinateLocation(){const at=coordinateTarget?.game===game?coordinateTarget:selected?.game===game?selected:camera;
 const page=game==='6'?'atlas-vi.html':mode==='online'?'atlas-online.html':'atlas.html',url=new URL('./'+page,document.baseURI);
 url.searchParams.set('x',Number(at.x).toFixed(2));url.searchParams.set('y',Number(at.y).toFixed(2));url.searchParams.set('zoom',camera.z.toFixed(2));
 try{await navigator.clipboard.writeText(url.href);toast('Coordinate link copied — anyone can open this location on Atlas.');}
 catch{window.prompt('Copy the coordinate link:',url.href);toast('Coordinate link shown for copying.');}
}
function goToCoordinates(){const x=Number($('coordinateX').value),y=Number($('coordinateY').value);
 if(!$('coordinateX').value.trim()||!$('coordinateY').value.trim()||!Number.isFinite(x)||!Number.isFinite(y)||Math.abs(x)>16384||Math.abs(y)>16384)return toast('Enter valid GTA world coordinates from -16384 to 16384 for both X and Y.');
 coordinateTarget={game,x,y};selected=null;camera.x=x;camera.y=y;camera.z=Math.max(4,camera.z);updateSelected();schedulePaint();announce('Coordinate target: '+game+' · X '+x.toFixed(1)+' Y '+y.toFixed(1)+' (crosshair)');
 if(innerWidth<=700)$('sidebar').classList.add('mobile-collapsed');
}
// VI uses a review-specific cache; never fall back to pre-review raw upstream data.
const VI_REVIEW=Object.freeze({revision:'bc04e5508f52104bdf5a3a741f55aefef20243de',hash:'55842adceb1379b8cf840d7b291932cdc4016ae74682d5c18c4f4bed069fdff4',count:7388,mapped:7217,held:Object.freeze(["L1068","L1133","L1363","L1380","L1412","L1413","L1414","L1415","L1416","L1418","L1419","L1495","L1506","L1553","L160","L1776","L1872","L2029","L2264","L2469","L2603","L270","L2759","L296","L3106","L3107","L3108","L3109","L3110","L3111","L3112","L3113","L3114","L3116","L3117","L3119","L3120","L3121","L3122","L3123","L3124","L3125","L3133","L3166","L3196","L3246","L3260","L3261","L3262","L3263","L3265","L3298","L3299","L3312","L3440","L3444","L352","L3666","L3803","L3941","L3942","L3943","L447","L4493","L4602","L4671","L4976","L510","L5829","L6068","L6377","L829","L835"])});
function validReviewedVI(data){
 if(!data||data.schema!==2||data.game!=='6'||data.license!=='CC BY 4.0'||data.upstreamRevision!==VI_REVIEW.revision||data.sourceHash!==VI_REVIEW.hash||data.count!==VI_REVIEW.count||data.mappedCount!==VI_REVIEW.mapped||data.searchOnlyCount!==VI_REVIEW.count-VI_REVIEW.mapped||!data.records||Array.isArray(data.records)||Object.keys(data.records).length!==VI_REVIEW.count||!Array.isArray(data.heldForReviewIds)||data.heldForReviewIds.length!==VI_REVIEW.held.length)return false;
 if(!VI_REVIEW.held.every(id=>data.heldForReviewIds.includes(id)&&Array.isArray(data.records[id]?.[1])&&data.records[id][1].length===0))return false;
 let mapped=0;for(const row of Object.values(data.records)){if(!Array.isArray(row)||typeof row[0]!=='string')return false;const xy=row[1];if(!Array.isArray(xy)||!(xy.length===0||xy.length===2&&xy.every(n=>Number.isFinite(n)&&Math.abs(n)<=16384)))return false;if(xy.length===2)mapped++}
 return mapped===VI_REVIEW.mapped;
}
function reviewedVICacheUrl(){return new URL('./data/gtadb-6.json?review='+VI_REVIEW.revision,location.href).href}
async function cacheData(g,raw){try{if(g==='6'){if(!validReviewedVI(raw))return;const c=await caches.open(APP+'-vi-reviewed-data');await c.put(reviewedVICacheUrl(),new Response(JSON.stringify(raw),{headers:{'Content-Type':'application/json'}}));return}const c=await caches.open(APP+'-data');const url=UPSTREAM+'map/data/'+g+'/landmarks.json';await c.put(url,new Response(JSON.stringify(raw),{headers:{'Content-Type':'application/json'}}))}catch{}}
async function getCachedData(g){try{if(g==='6'){const c=await caches.open(APP+'-vi-reviewed-data');const r=await c.match(reviewedVICacheUrl());if(!r)return null;const data=await r.json();return validReviewedVI(data)?data.records:null}const c=await caches.open(APP+'-data');const r=await c.match(UPSTREAM+'map/data/'+g+'/landmarks.json');if(r)return await r.json()}catch{}return null}
async function loadDataset(g,refresh=false){
 const localUrl='./gtadb-v'+g+'.json';
 if(!refresh&&g!=='6'){try{const r=await fetch(localUrl);if(r.ok){const v=normalize(await r.json(),g);if(v.length&&datasets[g].length<v.length){datasets[g]=v;dataOrigins[g]='Offline starter';if(g===game){render();maybeOpenDeepLink();dataNotice(v.length+' starter locations · checking licensed database…')}}}}catch{}
 const cached=g==='6'?null:await getCachedData(g);if(cached){const v=normalize(cached,g);if(v.length>datasets[g].length){datasets[g]=v;dataOrigins[g]='Cached licensed GTADB database';if(g===game){render();maybeOpenDeepLink();dataNotice(v.length.toLocaleString()+' cached locations')}}}
 }
 // Prefer our same-origin, rights-attributed GitHub-mirrored landmark datasets.
 // These are landmark research, not certified item spawns or live session state.
 // GTA Online shares V's basemap, but its own collection/progress scope remains distinct.
 if(g==='5'||g==='6'){
  try{const r=await fetch('./data/gtadb-'+g+'.json'+(refresh?'?update='+Date.now():''),{cache:refresh?'reload':'no-cache'});
   if(r.ok){const data=await r.json();if(data?.game!==g||data?.license!=='CC BY 4.0'||!data.records||typeof data.records!=='object')throw Error('Invalid attributed snapshot');
    if(g==='6'&&!validReviewedVI(data))throw Error('VI snapshot is not the reviewed revision');
    const v=normalize(data.records,g);if(v.length<500)throw Error('Snapshot has too few mapped landmarks');
    if(g==='6'||v.length>=datasets[g].length||refresh){datasets[g]=v;dataOrigins[g]='Local GTADB '+(g==='6'?'VI research':'GTA V landmark')+' snapshot '+String(data.sourceUpdated||'').slice(0,10);await cacheData(g,g==='6'?data:data.records);if(g===game){render();maybeOpenDeepLink();dataNotice(v.length.toLocaleString()+' attributed '+(g==='6'?'provisional':'GTA V')+' landmarks · '+String(data.sourceUpdated||'').slice(0,10));}}return;}
  }catch(e){/* Keep starter/cached/remote repository fallbacks if a snapshot is absent. */}
 }
 // VI uses the reviewed local snapshot first. Do not bypass held IDs by
 // refreshing directly from an unreviewed upstream database.
 if(g==='6'){
  const cached=await getCachedData(g);
  if(cached){const v=normalize(cached,g);if(v.length>=500){datasets[g]=v;dataOrigins[g]='Offline reviewed VI snapshot';if(g===game){render();maybeOpenDeepLink();dataNotice(v.length.toLocaleString()+' cached reviewed provisional locations')}}}
  if(!datasets[g].length&&g===game)dataNotice('Reviewed VI landmarks unavailable offline. Map and personal saves remain available.');
  return;
 }
 const checked=Number(loadStore('jura58-gtadb-check-'+g,0))||0;
 const age=g==='5'?90*24*60*60*1000:24*60*60*1000;
 if(!refresh&&datasets[g].length>=500&&Date.now()-checked<age)return;
 try{const u=UPSTREAM+'map/data/'+g+'/landmarks.json?atlas_check='+Date.now();const r=await fetch(u,{cache:refresh?'reload':'default'});if(!r.ok)throw Error('HTTP '+r.status);const raw=await r.json();const v=normalize(raw,g);if(v.length<100)throw Error('Insufficient source records');datasets[g]=v;dataOrigins[g]='GTADB GitHub repository fallback';await cacheData(g,raw);store('jura58-gtadb-check-'+g,Date.now());if(g===game){render();maybeOpenDeepLink();dataNotice(v.length.toLocaleString()+' GTADB locations · repository sourced');announce('GTADB landmark database loaded. GTA VI mapping is provisional.')}}catch(e){if(g===game){render();dataNotice(datasets[g].length?datasets[g].length+' saved locations · offline':'Data unavailable offline');announce('Source update unavailable. Cached locations remain available.')}}
}
function offlineUrls(g,style){const urls=[];for(let z=0;z<=2;z++){const [minX,minY,maxX,maxY]=BOUNDS[mapView(style,g).base][z];for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){for(const path of sourceTileStyles(style,z,x,y,g))urls.push(sourceUrl(g,path,z,x,y))}}return [...new Set(urls)]}
async function saveOffline(){if(offlineBusy)return;offlineBusy=true;offlineStop=false;const g=game,style=styles[game];const list=offlineUrls(g,style);const buttonEl=$('saveOffline');buttonEl.disabled=true;$('stopOffline').classList.remove('hidden');let success=0,failed=0,completed=0;
 try{const cache=await caches.open(APP+'-tiles');const workers=Array.from({length:4},async()=>{while(!offlineStop){const index=completed++;if(index>=list.length)break;const url=list[index];try{const existing=await cache.match(url);if(existing){success++;}else{const response=await fetch(url,{mode:'no-cors',cache:'force-cache'});if(response.ok||response.type==='opaque'){await cache.put(url,response.clone());success++}else failed++;}}catch{failed++}if(index%3===0||index===list.length-1)$('offlineStatus').textContent=`Saving GTA ${g} ${style}: ${Math.min(completed,list.length)}/${list.length} · ${success} saved · ${failed} failed`;}});await Promise.all(workers);
 $('offlineStatus').textContent=offlineStop?`Download stopped. ${success} overview tiles available offline so far.`:`GTA ${g} ${style}: ${success}/${list.length} overview tiles cached. ${failed?'Some images failed; retry online.':'Overview offline ready; zoomed-in detail still downloads as you visit it.'}`;
 }catch(e){$('offlineStatus').textContent='Offline download not available on this browser: '+e.message}finally{offlineBusy=false;buttonEl.disabled=false;$('stopOffline').classList.add('hidden')}
}
function exportBackup(){const value={version:58,progress,favorites,routes,routeStarts,personal};const file=new Blob([JSON.stringify(value,null,2)],{type:'application/json'}),url=URL.createObjectURL(file),link=document.createElement('a');link.href=url;link.download='team-jura-atlas-backup.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);toast('Backup exported to your downloads.')}
// Map backups are private device data, not permission to publish or verify a location.
const backupObject=value=>!!value&&typeof value==='object'&&!Array.isArray(value);
const backupId=value=>typeof value==='string'&&/^[a-zA-Z0-9_.:-]{1,180}$/.test(value)&&!['__proto__','prototype','constructor'].includes(value);
const backupPosition=value=>backupObject(value)&&Number.isFinite(value.x)&&Number.isFinite(value.y)&&Math.abs(value.x)<=32768&&Math.abs(value.y)<=32768;
function cleanPersonalPin(pin){
 if(!backupPosition(pin)||!backupId(pin.id)||!['5','6'].includes(pin.game)||typeof pin.name!=='string'||!pin.name.trim())return null;
 // Canonical sourced IDs cannot be replaced by a personal backup.
 if(/^(?:gtadb-|pack-|jura-(?:story-|vi-))/.test(pin.id))return null;
 if(pin.game==='5'&&pin.scope&&!['story','online'].includes(pin.scope))return null;
 if(pin.game==='6'&&pin.scope&&!['story','vi'].includes(pin.scope))return null;
 return {id:pin.id,game:pin.game,scope:pin.game==='6'?'vi':pin.scope||'story',name:pin.name.trim().slice(0,120),x:pin.x,y:pin.y,category:['user','collectible','vehicle'].includes(pin.category)?pin.category:'user',tags:[],source:'My saved location',uncertain:false};
}
async function importBackup(file){
 if(!file)return;
 try{
  if(file.size>3500000)throw Error('File is too large');
  const raw=JSON.parse(await file.text());
  if(!backupObject(raw)||!backupObject(raw.progress)||!Array.isArray(raw.personal)||raw.version!==58)throw Error('Invalid Team Jura map backup (version 58 required)');
  if(raw.personal.length>5000||Object.keys(raw.progress).length>30000)throw Error('Backup record limit exceeded');
  const nextProgress={...progress},nextFavorites={...favorites},nextRoutes={...routes},nextStarts={...routeStarts},nextPins=[...personal];
  let added=0,kept=0,skipped=0;
  const mergeFlags=(dest,source)=>{
   if(!backupObject(source))return;
   for(const [id,value] of Object.entries(source).slice(0,30000)){
    if(!backupId(id)||typeof value!=='boolean'){skipped++;continue}
    if(dest[id]===true){if(!value)kept++;continue}
    if(value){dest[id]=true;added++}
   }
  };
  mergeFlags(nextProgress,raw.progress);mergeFlags(nextFavorites,raw.favorites);
  const known=new Map(nextPins.filter(p=>p&&backupId(p.id)).map(p=>[p.id,p]));
  for(const input of raw.personal){
   const pin=cleanPersonalPin(input);
   if(!pin){skipped++;continue}
   if(known.has(pin.id)){kept++;continue}
   if(nextPins.length>=5000){skipped++;continue}
   nextPins.push(pin);known.set(pin.id,pin);added++;
  }
  for(const scope of ['5','online','6']){
   const incoming=backupObject(raw.routes)?raw.routes[scope]:null;
   if(Array.isArray(incoming)){
    const ids=Array.isArray(nextRoutes[scope])?[...nextRoutes[scope]]:[];
    const wantedGame=scope==='6'?'6':'5',wantedMode=scope==='online'?'online':'story';
    for(const id of incoming.slice(0,12000)){
     if(!backupId(id)){skipped++;continue}
     const pin=known.get(id);
     if(pin&&(pin.game!==wantedGame||(wantedGame==='5'&&(pin.scope||'story')!==wantedMode))||wantedGame==='5'&&/^gtadb-6-/.test(id)||wantedGame==='6'&&/^gtadb-5-/.test(id)){skipped++;continue}
     if(ids.includes(id))continue;
     if(ids.length>=12000){skipped++;continue}
     ids.push(id);added++;
    }
    nextRoutes[scope]=ids;
   }
   const origin=backupObject(raw.routeStarts)?raw.routeStarts[scope]:null;
   if(backupPosition(origin)){
    if(backupPosition(nextStarts[scope]))kept++;
    else{nextStarts[scope]={x:origin.x,y:origin.y,name:String(origin.name||'Saved start').slice(0,100)};added++}
   }
  }
  if(!window.confirm('Merge '+added+' missing values into your saved map data? Existing progress, pins, route order and route starts are preserved.'))return;
  progress=nextProgress;favorites=nextFavorites;routes=nextRoutes;routeStarts=nextStarts;personal=nextPins;
  // Keep existing storage keys and never report success if the browser rejects persistence.
  const entries=[['jura3-progress',progress],['jura-atlas-favorites',favorites],['jura-atlas-routes',routes],['jura58-route-starts',routeStarts],[APP+'-pins',personal]];
  let failed=0;
  for(const [key,value] of entries){try{localStorage.setItem(key,JSON.stringify(value))}catch{failed++}}
  render();
  toast(added+' values restored; '+kept+' existing kept; '+skipped+' invalid skipped.'+(failed?' Storage incomplete; export a backup before leaving.':' Existing map data preserved.'));
 }catch(error){toast('Could not import backup: '+error.message)}
 finally{$('importFile').value=''}
}
function optimizeRoute(){const r=routeRecords();if(r.length<2)return toast('Add at least two stops to order them.');if(!window.JuraRoutePlanner)return toast('Route engine is unavailable.');
 const origin=currentRouteStart()||r[0],stops=currentRouteStart()?r:r.slice(1);const result=window.JuraRoutePlanner.plan(origin,stops);
 routes[routeScope()]=currentRouteStart()?result.stops.map(p=>p.id):[r[0].id,...result.stops.map(p=>p.id)];persist();render();toast('Optimized '+r.length+' stops using straight-line GTA world distance (not road directions).')}

function fitRoute(){const r=routeReadyRecords();if(!r.length)return toast('No currently available saved stops to show. Your saved route is unchanged.');if(r.length===1)return choosePlace(r[0]);
 const plotted=currentRouteStart()?[currentRouteStart(),...r]:r;const xs=plotted.map(p=>p.x),ys=plotted.map(p=>p.y),xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys),dx=Math.max(180,xmax-xmin),dy=Math.max(180,ymax-ymin);camera.x=(xmin+xmax)/2;camera.y=(ymin+ymax)/2;camera.z=clamp(Math.log2(Math.min((width-120)/dx,(height-170)/dy)*32),0,5);schedulePaint();toast('Showing route on GTA '+game+' map.')}
const juraBridge={
 game:()=>game,scope:()=>routeScope(),camera:()=>({...camera}),records:()=>records(),routeSearchRecords:()=>{const cache=activityCache();return records().filter(r=>r.routeEligible!==false&&!conditionForRecord(r,cache)?.hide&&!(game==='5'&&mode==='online'&&['cayo-chests','cayo-stashes'].some(id=>matchesEventResearch({id},r))))},places:()=>{const cache=activityCache();return pinsVisible()?matches().filter(r=>activityPinVisible(r,cache)).slice(0,12000):[]},
 route:()=>navPlan&&navPlanScope===routeScope()?navPlan.points:[...(currentRouteStart()?[currentRouteStart()]:[]),...routeReadyRecords()],
 color:(cat,record)=>isViLandmark(record)?'#49315e':record?conditionPinColor(record):CATEGORIES[cat]?.[1]||'#e8c998',symbol:cat=>CATEGORY_SYMBOLS[cat]||'✦',compactLandmark:isViLandmark,
 glyph:displayGlyph,glyphColor:displayGlyphColor,markerStatus:r=>({active:!isApproximateRotationReference(r)&&conditionForRecord(r)?.status==='active',selected:selected?.id===r.id,done:!!progress[doneKey(r)]}),
 select:place=>{choosePlace(place);window.teamJuraNav?.terrain()?.rebase()},notice:msg=>announce(msg),textureDraw:(target,box)=>drawTerrainTexture(target,box),textureRevision:()=>tilesLoaded,
 setRoutePlan:(plan,places)=>{navPlan=plan;navPlanScope=routeScope();render()},
 clearRoutePlan:()=>{navPlan=null;navPlanScope=null;render()},
 fitPoints:places=>{const xs=places.map(p=>p.x),ys=places.map(p=>p.y);if(!xs.length)return;const dx=Math.max(250,Math.max(...xs)-Math.min(...xs)),dy=Math.max(250,Math.max(...ys)-Math.min(...ys));camera.x=(Math.min(...xs)+Math.max(...xs))/2;camera.y=(Math.min(...ys)+Math.max(...ys))/2;camera.z=clamp(Math.log2(Math.min((Math.max(width,350)-120)/dx,(Math.max(height,400)-170)/dy)*32),0,5);schedulePaint();window.teamJuraNav?.terrain()?.rebase();}
};
// Atlas 6.2.2: public read-only map catalog and supported legend actions for dual floating legends.
// Atlas 6.3: legend bridge uses existing data/filter/routing infrastructure.
function matchesEventResearch(rule,r){if(r?.privateActivity||r?.id?.startsWith('online-ref-'))return false;
 if(!rule||!r||r.game!=='5'||r.scope==='story'||/^user-/.test(r.id||'')||r.source==='My saved location'||!Number.isFinite(r.x)||!Number.isFinite(r.y))return false;
 const id=String(rule.id||'').toLowerCase();
 if(window.JuraConditions?.BY_ID?.[id]?.mode!=='online')return false;
 const text=[r.name,r.collectionType,r.category,r.district,r.address,...(r.tags||[])].join(' ').toLowerCase();
 if(r.activityId===id)return true;
 const ghost=/^ghost-(\d+)$/.exec(id);
 if(ghost)return new RegExp('\\bghost\\s*#?\\s*'+ghost[1]+'\\b','i').test(text);
 const terms={
  'pumpkins':/pumpkin|jack.?o.?lantern/,
  'slashers':/halloween.{0,30}slasher|slasher.{0,30}halloween|free.roam.{0,30}slasher/,
  'snowmen':/snowman|snowmen/,
  'ghosts-exposed':/ghost/,
  'gun-van':/gun van/,
  'shipwreck':/shipwreck/,
  'street-dealers':/street dealer/,
  'smoke-products':/smoke on the water/,
  'ls-tags':/\bls tags?\b|\bgraffiti posters?\b/,
  'hidden-caches':/hidden cache/,
  'junk-skydives':/junk energy skydive/,
  'cayo-chests':/cayo.{0,25}treasure chest/,
  'cayo-stashes':/cayo.{0,25}buried stash/,
  'ufo':/ufo sighting/,
  'peyote':/peyote/
 };
 return !!terms[id]&&terms[id].test(text);
}
window.JuraAtlasEventLocations=Object.freeze({
 count:rule=>game==='5'&&mode==='online'?records().filter(r=>matchesEventResearch(rule,r)).length:0,
 zones:()=>slasherZones().map(z=>({...z})),
 enabled:id=>id==='slashers'&&isOnlineCleanView()?onlineSelectedLayers.has('event:slashers'):!eventHidden.has(id),
 setEnabled:(id,on)=>{if(game!=='5'||mode!=='online'||!window.JuraConditions?.BY_ID[id])return false;if(id==='slashers'&&onlineCleanView){setOnlineLayers(['event:slashers'],on);return true}dropEventFocus();if(on){eventHidden.delete(id);showPins=true;}else eventHidden.add(id);page=0;render();return true;},
 availableCount:rule=>{if(game!=='5'||mode!=='online')return 0;const cache=activityCache();return records().filter(r=>matchesEventResearch(rule,r)&&activityPinVisible(r,cache)).length;},
 focus:(rule,{center=false}={})=>{
  if(game!=='5'||mode!=='online')return {count:0};
  // Preview eligibility before changing a visitor's current focus or camera.
  const wasHidden=eventHidden.delete(rule.id);
  if(rule.id==='slashers'){
   const zones=eligibleSlasherZones(activityCache());
   if(center&&!zones.length){
    if(wasHidden)eventHidden.add(rule.id);
    return {count:window.JuraConditions.SLASHER_ZONES.length,available:0};
   }
   setOnlineLayers(['event:slashers'],true);
   return {count:window.JuraConditions.SLASHER_ZONES.length,available:slasherZones().length};
  }
  const found=records().filter(r=>matchesEventResearch(rule,r));
  const cache=activityCache(),available=found.filter(r=>activityPinVisible(r,cache)&&passesRecordFilters(r));
  if(center&&!available.length){
   if(wasHidden)eventHidden.add(rule.id);
   return {count:found.length,available:0,filtered:found.some(r=>activityPinVisible(r,cache))};
  }
  showPins=true;
  if(!found.length){dropEventFocus();page=0;render();return {count:0}}
  eventFocusIds=new Set(found.map(r=>r.id));eventFocusName=String(rule.name||rule.id).slice(0,120);
  if(selected&&!eventFocusIds.has(selected.id))selected=null;
  // An explicit search may center the sole currently eligible location, but
  // never select an expired reference or collapse the mobile event legend.
  if(center&&available.length)frameMapRows(available);
  page=0;showTab('Find');render();
  return {count:found.length,available:available.length};
 },
 clear:()=>{dropEventFocus();page=0;render()},
 refresh:()=>{if(game==='5'&&mode==='online'){renderLegend();renderFind();renderRoute();if(nearbyActive)renderNearby();updateSelected();schedulePaint()}},
 focused:()=>!!eventFocusIds
});

window.JuraDualLegendAPI=Object.freeze({
 state:()=>({game,style:styles[game],mode}),
 categories:()=>Object.entries(CATEGORIES).map(([id,[label,color]])=>({id,label,color,enabled:isOnlineCleanView()?onlineSelectedLayers.has('category:'+id):enabled().has(id),count:records().filter(r=>r.category===id&&!r.viDiscovery).length})),
 namedLayers:()=>layersForRows(records()).map(l=>({id:l.id,label:l.title,count:l.count,enabled:isOnlineCleanView()?onlineSelectedLayers.has('named:'+l.id):!namedHidden().has(l.id)})),
 toggleLayer:id=>{const l=layersForRows(records()).find(v=>v.id===id);if(l)updateNamedLayerVisibility([id],isOnlineCleanView()?!onlineSelectedLayers.has('named:'+id):namedHidden().has(id))},
 onlyLayer:id=>{const l=layersForRows(records()).find(v=>v.id===id);if(!l)return;if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['named:'+id],true,true);return}dropEventFocus();active[filterScope()]=null;hiddenNamed[namedScope()]=layersForRows(records()).filter(v=>v.id!==id).map(v=>v.id);store('jura62-named-layers',hiddenNamed);page=0;render()},
 trailerRecords:()=>game==='6'?records().filter(r=>/\btrailer\b|\bfootage\b|\bscene\b/i.test([r.name,r.district||'',r.collectionType||'',r.source||'',r.evidence||'',...(r.tags||[])].join(' '))).slice(0,750):[],
 toggleCategory:id=>{if(!CATEGORIES[id])return;if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['category:'+id],!onlineSelectedLayers.has('category:'+id));return}dropEventFocus();showPins=true;const chosen=new Set(enabled());if(chosen.has(id))chosen.delete(id);else chosen.add(id);active[filterScope()]=chosen;page=0;render()},
 onlyCategory:id=>{if(!CATEGORIES[id])return;if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(['category:'+id],true,true);return}dropEventFocus();showPins=true;active[filterScope()]=new Set([id]);page=0;render()},
 allCategories:on=>{if(game==='5'&&mode==='online'){setOnlineLayers(on?Object.keys(CATEGORIES).map(id=>'category:'+id):[],on,true);return}dropEventFocus();if(on){showPins=true;eventHidden.clear();}else clearViDiscoveryLayers();active[filterScope()]=on?null:new Set();page=0;render()},
 selectPlace:id=>{const place=records().find(r=>r.id===id);if(place)choosePlace(place)},
 addRouteStop:id=>{const place=records().find(r=>r.id===id);if(place&&place.routeEligible!==false)window.teamJuraNav?.setRoutePoint(place)},
 openNavigation:()=>window.teamJuraNav?.open(),
 setQuery:q=>{const el=$('search');if(!el)return;el.value=q;page=0;render()}
});


window.JuraAtlas85=Object.freeze({
  state:()=>({game,mode,hideFound:onlyUnfound,route:routeIds().slice()}),
  mappedCollections:()=>records().filter(r=>r.sourceId==='story'&&Number.isInteger(r.collectionSlot)).map(r=>({id:r.id,collectionType:r.collectionType,collectionSlot:r.collectionSlot,found:!!progress[doneKey(r)]})),
  mark:(id,done)=>{const r=records().find(p=>p.id===id);if(!r)return false;
    if(Boolean(progress[doneKey(r)])!==Boolean(done))toggleFound(r);return true},
  showOnly:(type)=>{const q=$('search');q.value=String(type||'');q.dispatchEvent(new Event('input',{bubbles:true}))},
  startRouteForVisible:()=>autoRouteVisible(),
  hideCompleted:(on)=>{const el=$('hideFound');el.checked=Boolean(on);el.dispatchEvent(new Event('change',{bubbles:true}))}
});

let canvasBootRetries=0;
function init(){
 // Some mobile/Edge renderers temporarily refuse a 2D context during
 // high memory pressure. Retry before deciding the browser lacks Canvas.
 if(!ctx){
  try{ctx=canvas?.getContext('2d')||null}catch{}
  if(!ctx&&canvasBootRetries<6){
   canvasBootRetries++;
   const state=$('mapStatus');if(state)state.textContent='Preparing 2D map viewer…';
   setTimeout(init,200+canvasBootRetries*125);
   return;
  }
  if(!ctx){
   const state=$('mapStatus');
   if(state)state.textContent='The 2D map could not start on this device. Close other heavy tabs or refresh to retry.';
   return;
  }
 }

 const photo=$('selectedPhoto'),figure=$('selectedPhotoFigure');if(photo&&figure){photo.onload=()=>{figure.hidden=false};photo.onerror=()=>{figure.hidden=true}};

 $('districtFilter').oninput=()=>{dropEventFocus();page=0;render()};$('findNearby').onclick=()=>{nearbyActive=true;renderNearby()};$('nearbyToRoute').onclick=addNearbyToRoute;$('nearbyRadius').onchange=()=>{if(nearbyActive)renderNearby()};$('nearbyOrigin').onchange=()=>{if(nearbyActive)renderNearby()};$('shareCoords').onclick=shareCoordinateLocation;$('useMapCenter').onclick=centerToCoordinates;
 $('game5').onclick=()=>switchGame('5');$('game6').onclick=()=>switchGame('6');$('gameOnline').onclick=()=>switchGame('online');$('search').oninput=()=>{dropEventFocus();page=0;render()};$('allOn').onclick=()=>{if(game==='5'&&mode==='online'&&onlineCleanView){setOnlineLayers(Object.keys(CATEGORIES).map(id=>'category:'+id),true,true);return}dropEventFocus();if(game==='5'&&mode==='online')onlineCleanView=false;eventHidden.clear();showPins=true;active[filterScope()]=null;hiddenNamed[namedScope()]=[];store('jura62-named-layers',hiddenNamed);page=0;render();toast('All available categories and named layers on.')};$('allOff').onclick=()=>{if(game==='5'&&mode==='online'){setOnlineLayers([],false,true);return}dropEventFocus();clearViDiscoveryLayers();active[filterScope()]=new Set();page=0;render();toast('All categories off. Select one to show it.')};
 if($('j4730-legend-search'))$('j4730-legend-search').oninput=renderLegend;
 if($('namedLayerSearch'))$('namedLayerSearch').oninput=renderNamedLayers;
 if($('namedLayerShowAll'))$('namedLayerShowAll').onclick=()=>updateNamedLayerVisibility(layersForRows(records()).map(l=>l.id),true);
 if($('namedLayerHideAll'))$('namedLayerHideAll').onclick=()=>updateNamedLayerVisibility(layersForRows(records()).map(l=>l.id),false);
 $('hideFound').onchange=e=>{dropEventFocus();onlyUnfound=e.target.checked;page=0;render()};$('favoritesOnly').onchange=e=>{dropEventFocus();onlyFavorites=e.target.checked;page=0;render()};$('showUnverified').onchange=e=>{dropEventFocus();showUnverified=e.target.checked;page=0;render()};
 if($('showCommunityResearch'))$('showCommunityResearch').onchange=e=>{dropEventFocus();researchOverlays[filterScope()]=e.target.checked;store('jura99-research-overlays',researchOverlays);page=0;render();announce(e.target.checked?'Licensed community research landmarks shown.':'Community research landmarks hidden; gameplay sources and personal pins remain.');};$('serviceSearch').oninput=renderServices;$('serviceType').onchange=renderServices;for(const t of ['Find','Services','Collections','Vehicles','Route','Pins'])$('tab'+t).onclick=()=>showTab(t);$('prev').onclick=()=>{page--;renderFind()};$('next').onclick=()=>{page++;renderFind()};if($('density')){$('density').value='individual';$('density').disabled=true;}
 const seasonArea=new URLSearchParams(location.search).get('seasonal-area');
 for(const input of document.querySelectorAll('[data-seasonal-area]')){
  if(input.dataset.seasonalArea===seasonArea){input.checked=true;const guide=$('seasonalAreaGuide');if(guide)guide.open=true;}
  input.addEventListener('change',()=>schedulePaint());
 }
 $('goCoords').onclick=goToCoordinates;$('coordinateY').addEventListener('keydown',e=>{if(e.key==='Enter')goToCoordinates()});
 if($('sourceLayerSearch'))$('sourceLayerSearch').oninput=filterSourceOptions;
 $('refreshSources').onclick=()=>loadSources(true);$('enableSources').onclick=()=>{for(const id of Object.keys(sourceRecords)){if(!sourceApplies(window.JuraSources.SOURCES[id],game,mode))continue;sourceEnabled[id]=true;revealSourceCategories(sourceRecords[id]);}store('jura55-source-visible',sourceEnabled);renderSources();render();announce('Showing only loaded overlays. Select additional layers to download their records.');};
 const navButton=$('quickDirections'),photoButton=$('quickPhotos'),mapButton=$('quickMap'),threeD=$('threeDReference');
 if(navButton)navButton.onclick=()=>{window.teamJuraNav?.open();showTab('Route');$('sidebar').classList.remove('mobile-collapsed');$('sidebar').scrollIntoView({behavior:'smooth',block:'start'});announce('Directions: select a starting point and add stops. Smart routes use straight-line distance, not roads.');};
 if(photoButton)photoButton.onclick=()=>{if(!selected){showTab('Find');$('sidebar').classList.remove('mobile-collapsed');toast('Select a map pin first to view its licensed source photo.');return;}updateSelected();$('selectedCard').classList.remove('hidden');if($('selectedPhotoFigure').hidden)toast('No licensed in-game source photo is available for this location.');else $('selectedPhotoFigure').scrollIntoView({behavior:'smooth',block:'nearest'});};
 if(mapButton)mapButton.onclick=()=>{window.teamJuraNav?.setDimension('2d');selected=null;updateSelected();fitGame();announce('2D map overview.');};
 if(threeD)threeD.onclick=()=>window.teamJuraNav?.setDimension('3d');
 if($('overlayOpacity')){$('overlayOpacity').value=String(overlayOpacity);$('opacityValue').textContent=overlayOpacity+'%';$('overlayOpacity').oninput=()=>{overlayOpacity=Number($('overlayOpacity').value);$('opacityValue').textContent=overlayOpacity+'%';store('jura60-overlay-opacity',overlayOpacity);schedulePaint()};}
 if($('atlasListSort'))$('atlasListSort').onchange=e=>{listOrder=e.target.value;page=0;renderFind();schedulePaint()};if($('atlasExportVisible'))$('atlasExportVisible').onclick=exportVisibleCSV;
 $('layer').onchange=()=>{styles[game]=$('layer').value;document.dispatchEvent(new Event('jura:legend-updated'));tilesErrors=0;tilesLoaded=0;tileHealth();schedulePaint();window.teamJuraNav?.terrain()?.refreshTexture();announce('Loading GTA '+game+' '+$('layer').selectedOptions[0].textContent+' map view…')};$('resetView').onclick=()=>{fitGame();const t=window.teamJuraNav?.terrain();if(t?.isActive())t.fit();announce('Showing the whole GTA '+game+' map.')};$('zoomIn').onclick=()=>{const t=window.teamJuraNav?.terrain();if(t?.isActive())t.zoom(.8);else zoomBy(.5)};$('zoomOut').onclick=()=>{const t=window.teamJuraNav?.terrain();if(t?.isActive())t.zoom(1.25);else zoomBy(-.5)};if($('j371-compass'))$('j371-compass').onclick=()=>window.teamJuraNav?.terrain()?.resetNorth();
 $('togglePins').onclick=()=>{const wasVisible=pinsVisible();dropEventFocus();showPins=!wasVisible;$('togglePins').textContent=showPins?'📍 Pins on':'📍 Pins off';$('togglePins').setAttribute('aria-pressed',String(showPins));schedulePaint()};if($('j4731-today-map'))$('j4731-today-map').onclick=()=>{if(game!=='5'||mode!=='online')return;if(eventFocusName===TODAY_FOCUS_NAME){dropEventFocus();selected=null;page=0;render();return}dropEventFocus();eventFocusName=TODAY_FOCUS_NAME;eventFocusIds=new Set(todayFocusRows(records(),activityCache()).map(r=>r.id));showPins=true;selected=null;page=0;render();};
 if($('j4731-filters-map'))$('j4731-filters-map').onclick=()=>{const side=$('sidebar'),drawer=$('atlasFilterDrawer');side.classList.remove('mobile-collapsed');if(drawer)drawer.open=true;requestAnimationFrame(()=>$('atlasFilterDrawer').scrollIntoView({block:'start',behavior:'smooth'}));};
 const pinPicker=$('atlasPinPicker');
 if(pinPicker)pinPicker.onclick=()=>{
  const drawer=$('atlasFilterDrawer');
  $('sidebar').classList.remove('mobile-collapsed');
  if(drawer)drawer.open=true;
  const target=game==='6'?'Leonida places':'Collectible types';
  const group=[...$('legend').querySelectorAll('details[data-group]')].find(d=>d.dataset.group===target);
  if(group)group.open=true;
  requestAnimationFrame(()=>{const dest=group||drawer;if(dest){dest.style.scrollMarginTop='88px';dest.scrollIntoView({block:'start',behavior:'smooth'})}});
 };
 if($('j4732-back-map'))$('j4732-back-map').onclick=()=>{if(innerWidth<=820)$('sidebar').classList.add('mobile-collapsed');document.querySelector('.map-wrap').scrollIntoView({block:'start',behavior:'smooth'});};
 $('mobileTools').onclick=()=>{$('sidebar').classList.toggle('mobile-collapsed');if(!$('sidebar').classList.contains('mobile-collapsed'))$('sidebar').scrollIntoView({behavior:'smooth',block:'start'})};$('original').onclick=()=>window.open('https://map.gtadb.org/','_blank','noopener,noreferrer');
 $('selectedStart').onclick=()=>{if(selected&&selected.routeEligible!==false){setRouteStart(selected);window.teamJuraNav?.setStart(selected);showTab('Route')}};if($('selectedNavigate'))$('selectedNavigate').onclick=()=>{if(selected&&selected.routeEligible!==false)window.teamJuraNav?.setRoutePoint(selected)};$('closeSelected').onclick=()=>{selected=null;updateSelected();schedulePaint()};$('selectedFound').onclick=()=>{if(selected)toggleFound(selected)};$('selectedRoute').onclick=()=>{if(selected)toggleRoute(selected)};$('shareSelected').onclick=async()=>{
 if(!selected)return;
 if(!/^gtadb-[56]-L\d+$/.test(selected.id)&&!/^jura-(?:story-|vi-|[a-z]+-)/.test(selected.id)){announce('Custom pins stay on your device. Export a backup to move them.');return}
 const page=game==='6'?'atlas-vi.html':mode==='online'?'atlas-online.html':'atlas.html';
 const u=new URL('./'+page,document.baseURI);u.searchParams.set('place',selected.id);
 try{await navigator.clipboard.writeText(u.href);announce('Shareable source location link copied.')}catch{
  try{window.prompt('Copy the landmark link:',u.href)}catch{};
  announce('Share link displayed. Copy it to share this mapped landmark.');
 }
};$('addPin').onclick=()=>beginSpecialPin('user');$('addCollectible').onclick=()=>beginSpecialPin('collectible');$('addVehicle').onclick=()=>beginSpecialPin('vehicle');$('loadPack').onclick=()=>$('packFile').click();$('packFile').onchange=e=>readPack(e.target.files?.[0]);if($('privateActivityFile'))$('privateActivityFile').onchange=e=>loadPrivateActivities(e.target.files?.[0]);
 const dailyRouteButton=$('j397-add-daily');if(dailyRouteButton)dailyRouteButton.onclick=addDailyRoute;$('routeVisible').onclick=autoRouteVisible;$('pickRouteStart').onclick=()=>{chooseRouteStartMode=true;addPinMode=false;announce('Tap a marker or an empty map position to select your starting point.');if(innerWidth<=700){$('sidebar').classList.add('mobile-collapsed');window.scrollTo({top:0,behavior:'smooth'})}};$('optimize').onclick=optimizeRoute;$('fitRoute').onclick=fitRoute;$('clearRoute').onclick=()=>{routes[routeScope()]=[];persist();render();toast('GTA '+game+' route cleared.')};$('copyRoute').onclick=async()=>{const s=routeRecords().map((r,i)=>`${i+1}. ${r.name} (X ${r.x.toFixed(0)}, Y ${r.y.toFixed(0)})`).join('\n');if(!s)return toast('No stops to copy.');try{await navigator.clipboard.writeText(s);toast('Route copied.')}catch{toast('Clipboard unavailable; use Export backup instead.')}};
 $('exportData').onclick=exportBackup;$('importData').onclick=()=>$('importFile').click();$('importFile').onchange=e=>importBackup(e.target.files?.[0]);$('refresh').onclick=async()=>{dataNotice('Checking our GTA VI licensed data snapshot…');await loadDataset('6',true);if(game==='6')await loadViDiscoveries();render()};$('saveOffline').onclick=saveOffline;$('stopOffline').onclick=()=>{offlineStop=true;$('offlineStatus').textContent='Stopping after current tiles finish…'};
 document.addEventListener('keydown',e=>{if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||'')){e.preventDefault();$('search').focus()}if(e.key==='Escape'){selected=null;addPinMode=false;chooseRouteStartMode=false;updateSelected();schedulePaint()}});
 window.addEventListener('storage',e=>{if(e.key==='jura3-progress'){progress=loadStore('jura3-progress',{});render()}if(e.key==='jura-atlas-routes'){routes=loadStore('jura-atlas-routes',{'5':[],'6':[]});render()}});
 if(window.JuraNavigation){
  try{window.teamJuraNav=window.JuraNavigation.create(juraBridge)}
  catch(error){
   // Map browsing, pins and game-mode selection must survive a temporarily
   // missing optional route-core script. Navigation can be retried by reload.
   window.teamJuraNav=null;
   const routeStatus=$('juraNavStatus');
   if(routeStatus)routeStatus.textContent='Route navigation temporarily unavailable. Map browsing and saved pins still work; refresh to retry directions.';
   console.warn('Team Jura optional route engine unavailable; keeping Atlas maps active.',error);
  }
 }
 const observer=new ResizeObserver(resize);observer.observe(canvas);window.addEventListener('resize',resize);document.addEventListener('visibilitychange',()=>{if(!document.hidden){resize();schedulePaint()}});const start=document.body.dataset.startWorld||new URLSearchParams(location.search).get('world')|| (location.hash==='#game6'?'6':location.hash==='#gameonline'?'online':'5');switchGame(['5','6','online'].includes(start)?start:'5',true);
 const params=new URLSearchParams(location.search);const q=params.get('search'),cat=params.get('category');
 if(!params.has('place')&&params.has('x')&&params.has('y')){const x=Number(params.get('x')),y=Number(params.get('y')),z=Number(params.get('zoom'));if(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<=16384&&Math.abs(y)<=16384){$('coordinateX').value=String(x);$('coordinateY').value=String(y);goToCoordinates();if(Number.isFinite(z)&&z>=MIN_Z&&z<=MAX_Z){camera.z=z;schedulePaint()}}}
 if(q)$('search').value=q.slice(0,100);
 if(cat&&CATEGORIES[cat]){active[filterScope()]=new Set([cat]);showTab('Services')}
 if(q||cat)render();void loadSeasonalPoints();readPacks();renderSources();loadDataset('5');loadDataset('6');loadSources();
 if(document.body.dataset.startWorld==='online'&&window.JuraConditions){
  let rotationPending=false;
  const pullRotation=async()=>{if(rotationPending)return;rotationPending=true;
   try{reviewedRotationSnapshot=await window.JuraConditions.refreshPublishedRotations(fetch,reviewedRotationSnapshot);if(mode==='online'&&game==='5'){renderLegend();updatePinButton();renderFind();renderRoute();if(nearbyActive)renderNearby();updateSelected();schedulePaint()}}catch{}finally{rotationPending=false}
  };
  const refresh=()=>{if(!document.hidden&&mode==='online'&&game==='5'){renderLegend();renderFind();renderRoute();if(nearbyActive)renderNearby();updateSelected();schedulePaint();void pullRotation()}};
  void pullRotation();setInterval(refresh,window.JuraConditions.ROTATION_STATUS_MS);document.addEventListener('visibilitychange',refresh);
  window.addEventListener('storage',e=>{if(['jura68-rotation-feed','jura68-conditions-online','jura68-online-hour'].includes(e.key))refresh()});
 }
 if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./atlas-sw.js?v=290',{scope:'./'}).catch(()=>{});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
