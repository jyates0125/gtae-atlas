/* Team Jura Atlas 6.8: independent, data-driven activity and marker conditions.
 * Rules describe known game mechanics, NOT a live account connection or daily-location feed.
 * Sources: gtadb.net/gta-online-map/interactive/ , gun-van/, street-dealers/,
 * ghosts-exposed-2026/ and articles/gta-online-cayo-perico-buried-stashes/.
 * Import only location data and artwork with permission; never turn guesses into 'active'.
 */
(function(root,factory){'use strict';const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.JuraConditions=api;})(typeof globalThis!=='undefined'?globalThis:null,function(){'use strict';
const GH=[
 ['ghost-1','Ghost #1 · Paleto Bay',20,'Paleto Bay, damaged house'],
 ['ghost-2','Ghost #2 · Strawberry',21,'Encampment beneath freeway'],
 ['ghost-3','Ghost #3 · Grapeseed',22,'Damaged barn by Joad Lane'],
 ['ghost-4','Ghost #4 · Miriam Turner Overpass',23,'Overpass near the airport'],
 ['ghost-5','Ghost #5 · Cape Catfish',1,'Lighthouse'],
 ['ghost-6','Ghost #6 · Cypress Flats',2,'Raven warehouse and railway'],
 ['ghost-7','Ghost #7 · Grand Senora Desert',3,'Abandoned house'],
 ['ghost-8','Ghost #8 · Little Seoul',4,'Little Seoul Tower'],
 ['ghost-9','Ghost #9 · Tongva Hills',5,'Two Hoots Falls'],
 ['ghost-10','Ghost #10 · Paleto Cove',0,'Sonar Collections Dock; first nine photos required']
];
const RULES=[
 {id:'gun-van',name:'Gun Van location',kind:'rotation',group:'Daily rotations',pool:30,today:1,reset:6,source:'https://gtadb.net/gta-online-map/gun-van/',detail:'Location changes daily at 06:00 UTC. Weekly stock is tracked separately.'},
 {id:'shipwreck',name:'Shipwreck chest',kind:'rotation',group:'Daily rotations',pool:30,today:1,reset:6,source:'https://gtadb.net/gta-online-map/shipwrecks/',detail:'One daily chest; some possible sites may not be in the current pool.'},
 {id:'street-dealers',name:'Street Dealers',kind:'rotation',group:'Daily rotations',pool:50,today:3,reset:7,source:'https://gtadb.net/gta-online-map/street-dealers/',detail:'Three daily dealers, 07:00 UTC reset. Daily premium products are a separate data field.'},
 {id:'smoke-products',name:'Smoke on the Water products',kind:'rotation',group:'Daily rotations',pool:30,today:10,reset:6,source:'https://gtadb.net/gta-online-map/interactive/',detail:'Ten daily positions; use the verified dated selection.'},
 {id:'ls-tags',name:'LS Tags posters',kind:'rotation',group:'Daily rotations',pool:30,today:5,reset:6,requires:['spray-can'],source:'https://gtadb.net/gta-online-map/interactive/',detail:'Five daily posters. A spray can is acquired once; any of the 30 spray-can sites may serve.'},
 {id:'hidden-caches',name:'Hidden Caches',kind:'rotation',group:'Daily rotations',pool:100,today:10,reset:6,source:'https://gtadb.net/gta-online-map/interactive/',detail:'Ten active daily. Possible pool points are not all active.'},
 {id:'junk-skydives',name:'Junk Energy Skydives',kind:'rotation',group:'Daily rotations',pool:25,today:10,reset:6,source:'https://gtadb.net/gta-online-map/interactive/',detail:'These are challenge activation points, not checkpoints or landing sites.'},
 {id:'cayo-chests',name:'Cayo Treasure Chests',kind:'rotation',group:'Cayo Perico',today:2,reset:6,requires:['cayo-intel'],source:'https://gtadb.net/gta-online-map/interactive/',detail:'Two daily Cayo chests during island reconnaissance; separate from mainland Shipwrecks.'},
 {id:'cayo-stashes',name:'Cayo Buried Stashes',kind:'rotation',group:'Cayo Perico',pool:20,today:2,reset:6,requires:['metal-detector','cayo-intel'],source:'https://gtadb.net/articles/gta-online-cayo-perico-buried-stashes/',detail:'Find Metal Detector once and visit Cayo during Gather Intel. The marker is a search area, not an exact dig spot.'},
 {id:'spray-cans',name:'LS Tags spray cans',kind:'permanent',group:'Prerequisites & progress',pool:30,source:'https://gtadb.net/gta-online-map/interactive/',detail:'A one-time prerequisite for tagging posters, not a daily rotation.'},
 {id:'metal-detector-event',name:'Metal Detector skeleton',kind:'session',group:'Prerequisites & progress',source:'https://gtadb.net/articles/gta-online-cayo-perico-buried-stashes/',detail:'Coastal random event. Finding the detector once unlocks future Cayo Buried Stashes.'},
 {id:'movie-props',name:'Solomon Movie Props',kind:'session',group:'Player / session conditions',unique:10,positions:16,source:'https://gtadb.net/gta-online-map/interactive/',detail:'Ten unique props can have sixteen possible markers. Some props move or have alternative spawn locations.'},
 {id:'exotic-exports',name:'Exotic Exports',kind:'session',group:'Player / session conditions',requires:['auto-shop'],source:'https://gtadb.net/gta-online-map/interactive/',detail:'Own an Auto Shop, finish setup and complete your first Robbery Contract. Check the upstairs board for 10 vehicles per day. Deliver matches to the docks. Session spawns vary.'},
 {id:'simeon-vehicles',name:'Simeon requested vehicles',kind:'session',group:'Player / session conditions',source:'https://gtadb.net/gta-online-map/interactive/',detail:'Rank 9 · Check Simeon’s text for five requested models. Find one, lose the wanted level, respray at Los Santos Customs and deliver to the docks. Search areas are not guaranteed spawns.'},
 {id:'vehicle-delivery',name:'Personal vehicle delivery points',kind:'prerequisite',group:'Player / session conditions',requires:['owned-vehicle'],source:'https://gtadb.net/gta-online-map/interactive/',detail:'Availability depends on owned service vehicles and the current game/session.'},
 {id:'gun-van-stock',name:'Gun Van inventory',kind:'weekly',group:'Weekly & seasonal',source:'https://gtadb.net/gta-online-map/gun-van/',detail:'Stock/discounts change weekly independently from the daily Gun Van position.'},
 {id:'peyote',name:'Peyote Plants',kind:'seasonal',group:'Weekly & seasonal',event:'peyote',source:'https://gtadb.net/gta-online-map/interactive/',detail:'Only eligible during enabled events; map markers should not claim plants are currently active without an event source.'},
 {id:'slashers',name:'Halloween free-roam Slashers',kind:'seasonal',group:'Weekly & seasonal',event:'halloween',source:'https://www.rockstargames.com/newswire/article/39a22k25434a53/experience-halloween-thrills-all-throughout-october-in-gta-online',detail:'Seasonal freemode encounters, not a guarantee of a spawn or a claim about permanent Adversary Mode jobs.'},
 {id:'pumpkins',name:'Jack O’Lanterns',kind:'seasonal',group:'Weekly & seasonal',event:'halloween',pool:200,source:'https://gtadb.net/gta-online-map/interactive/',detail:'Show every known pumpkin position. Track the current collection run independently from lifetime discoveries.'},
 {id:'ufo',name:'UFO sightings',kind:'seasonal',group:'Weekly & seasonal',event:'halloween',source:'https://gtadb.net/gta-online-map/interactive/',detail:'Needs a dated schedule plus hour/visibility rules; do not infer active sightings from season alone.'},
 {id:'snowmen',name:'Snowmen',kind:'seasonal',group:'Weekly & seasonal',event:'holiday',source:'https://gtadb.net/gta-online-map/interactive/',detail:'Seasonal only; track progress separately from current game availability.'},
 {id:'yeti-clues',name:'Yeti clues',kind:'seasonal',group:'Weekly & seasonal',event:'holiday',source:'https://gtadb.net/gta-online-map/interactive/?category=yeti-search-area',detail:'Five fixed clue references. Encounter is session-dependent; no fight-spawn pin or confirmed reset time.'},
 {id:'ghosts-exposed',name:'Ghosts Exposed 2026',kind:'clock-parent',group:'In-game clock',event:'halloween',source:'https://gtadb.net/gta-online-map/ghosts-exposed-2026/',detail:'Ten distinct in-game-hour windows. Ghost #10 at midnight requires photos of first nine.'},
 ...GH.map(([id,name,hour,detail],i)=>({id,name,kind:'clock',group:'In-game clock',event:'halloween',hour,ghostNumber:i+1,requires:i===9?['ghosts-nine']:[],source:'https://gtadb.net/gta-online-map/ghosts-exposed-2026/',detail})),
 {id:'cayo-heist-access',name:'Cayo access & scoped points',kind:'prerequisite',group:'Cayo Perico',requires:['cayo-intel'],source:'https://gtadb.net/articles/gta-online-cayo-perico-buried-stashes/',detail:'Access, scoping, discovered exits and approach availability vary by player and heist setup.'}
];
const STORY_RULES=[
 {id:'story-spaceship',name:'Spaceship Parts',kind:'permanent',group:'Story collectibles',expected:50,source:'https://gtadb.net/gta-5-map/',detail:'Franklin story collectible. Progress is local to Story Mode.'},
 {id:'story-letters',name:'Letter Scraps',kind:'permanent',group:'Story collectibles',expected:50,source:'https://gtadb.net/gta-5-map/',detail:'Story Mode collection, not a GTA Online rotation.'},
 {id:'story-nuclear',name:'Nuclear Waste',kind:'prerequisite',group:'Story collectibles',requires:['story-submarine'],expected:30,source:'https://gtadb.net/gta-5-map/',detail:'Collect with the appropriate submersible after unlocking the activity.'},
 {id:'story-epsilon',name:'Epsilon Tracts',kind:'prerequisite',group:'Story collectibles',requires:['story-epsilon'],expected:10,source:'https://gtadb.net/gta-5-map/',detail:'Appears in the appropriate story progression, not GTA Online.'},
 {id:'story-stunts',name:'Stunt Jumps',kind:'permanent',group:'Story challenges',expected:50,source:'https://gtadb.net/gta-5-map/',detail:'Story-mode jump challenges; visited location is not necessarily completed.'},
 {id:'story-bridges',name:'Under the Bridge',kind:'permanent',group:'Story challenges',expected:50,source:'https://gtadb.net/gta-5-map/',detail:'Story helicopter/aircraft flying challenge.'},
 {id:'story-knife',name:'Knife Flights',kind:'permanent',group:'Story challenges',expected:15,source:'https://gtadb.net/gta-5-map/',detail:'Story airplane knife-flight challenges.'},
 {id:'story-strangers',name:'Strangers and Freaks',kind:'prerequisite',group:'Story missions',requires:['story-progress'],source:'https://gtadb.net/gta-5-map/',detail:'Individual missions become available as the relevant character and story progress unlocks them.'}
];
const VI_RULES=[
 {id:'vi-story-launch',name:'GTA VI Story · launch and gameplay evidence',kind:'research',group:'Leonida research',source:'https://www.rockstargames.com/newswire/article/39akk424a9oo53/grand-theft-auto-vi-now-available',detail:'Released November 19, 2026. Track Story discoveries separately; new coordinates, prerequisites, mission and collectible facts require evidence.'},
 {id:'vi-trailer',name:'Trailer landmark research',kind:'research',group:'Leonida research',source:'https://gtadb.net/gta-6-map/interactive/',detail:'Trailer-identification records are community research, not verified playable game map locations.'},
 {id:'vi-screenshots',name:'Screenshot landmarks',kind:'research',group:'Leonida research',source:'https://gtadb.net/gta-6-map/interactive/',detail:'Search photographs and official footage, retaining sources and uncertainty.'},
 {id:'vi-regions',name:'Officially named regions',kind:'research',group:'Leonida research',source:'https://www.rockstargames.com/VI',detail:'Official region names; map boundaries and coordinates remain community estimated.'},
 {id:'vi-roads',name:'Road-network verification',kind:'unreleased',group:'Post-release verification',source:'https://gtadb.net/gta-6-map/interactive/',detail:'Do not advertise driving directions as verified until real gameplay routes and road restrictions are tested.'},
 {id:'vi-heists',name:'Story mission and heist verification',kind:'unreleased',group:'Post-release verification',source:'https://www.rockstargames.com/VI',detail:'Add confirmed missions and locations after gameplay evidence. Do not import GTA Online missions as GTA VI activities.'},
 {id:'vi-online',name:'GTA VI multiplayer activities',kind:'unreleased',group:'Post-release verification',source:'https://www.rockstargames.com/VI',detail:'Reserved for a separately verified GTA VI multiplayer release and its own rules; do not import GTA V Online events or progress.'}
];
for(const r of RULES)r.mode='online';
for(const r of STORY_RULES)r.mode='story';
for(const r of VI_RULES)r.mode='vi';
RULES.push(...STORY_RULES,...VI_RULES);
const BY_ID=Object.fromEntries(RULES.map(r=>[r.id,r]));
function rulesForMode(mode){return RULES.filter(r=>r.mode===mode)};
// Individually researched game-world XY facts. This is a partial reference
// catalog, not the full spawn pool or a dated active selection.
const MAINLAND_ROTATION_REFERENCES=Object.freeze([
 ['gun-van-procopio-beach','gun-van','Gun Van · Procopio Beach',1465.6,6553.7,'gun-van',false],
 ['shipwreck-noose-rock-arch','shipwreck','Shipwreck · Southeast of NOOSE HQ',2820.2,-759.2,'shipwreck',false],
 ['street-dealer-sandy-shores-1986-3787','street-dealers','Street Dealer · Sandy Shores',1986.3,3786.8,'street-dealers',false],
 ['street-dealer-del-perro-1561-413','street-dealers','Street Dealer · Del Perro',-1560.6,-413.3,'street-dealers',false],
 ['street-dealer-paleto-bay-156-6657','street-dealers','Street Dealer · Paleto Bay',156.2,6656.5,'street-dealers',false]
].map(([id,activityId,name,x,y,slug,uncertain])=>Object.freeze({
 id:'jura-online-'+id,rotationMarkerId:id,activityId,name,x,y,game:'5',scope:'online',category:activityId==='shipwreck'?'collectible':'activity',
 source:'GTAMap.io · individual factual coordinate reference',sourceUrl:'https://gtamap.io/gta-online/daily/'+slug+'/',uncertain,
 confidence:uncertain?'forecast coordinate · current selection unconfirmed':'source-reported position · not gameplay verified',
 evidence:'November 26, 2026 research; GTA Boss district comparison; no bulk catalog imported',
 detail:'Partial spawn reference catalog. Presence requires a separate complete, valid dated selection; not a full pool or guaranteed spawn.'
})));
// Data-only publisher may extend the catalog. This is a separate public
// reference collection: coordinates never establish active availability.
const MAINLAND_IDS=new Set(['gun-van','shipwreck','street-dealers','smoke-products','ls-tags','hidden-caches','junk-skydives']);
function safeCatalogSource(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&!u.port&&['gtadb.net','gtadb.org','map.gtadb.org','gtaweb.eu','gtamap.io','www.gtaboss.gg','gtaboss.gg','gtamap.net','thegta.wiki','www.rockstargames.com','support.rockstargames.com'].includes(u.hostname)&&u.href.length<=500?u.href:null;}catch{return null}
}
function safeMainlandCatalog(raw){
 if(!Array.isArray(raw)||raw.length>300)return [];
 const seen=new Set(),out=[],counts={};
 for(const row of raw){
  if(!row||!MAINLAND_IDS.has(row.activityId)||typeof row.id!=='string'||!/^[-a-z0-9]{3,78}$/.test(row.id)||typeof row.name!=='string'||!row.name.trim()||row.name.length>120||!Number.isFinite(row.x)||!Number.isFinite(row.y)||Math.abs(row.x)>16384||Math.abs(row.y)>16384)continue;
  const seed=MAINLAND_ROTATION_REFERENCES.find(r=>r.rotationMarkerId===row.id);
  if(seed&&(seed.activityId!==row.activityId||Math.hypot(seed.x-row.x,seed.y-row.y)>2))continue;
  if(!seed&&!row.id.startsWith(row.activityId+'-'))continue;
  const sourceUrl=safeCatalogSource(row.sourceUrl),comparisonSource=safeCatalogSource(row.comparisonSource);
  const independent=sourceUrl&&comparisonSource&&new URL(sourceUrl).hostname.replace(/^www\./,'')!==new URL(comparisonSource).hostname.replace(/^www\./,'');
  if(!sourceUrl||seen.has(row.id)||!(row.confidence==='source-crosschecked'?independent:row.confidence==='approximate'&&(!row.comparisonSource||independent)))continue;
  const count=(counts[row.activityId]||0)+1;
  if(count>(BY_ID[row.activityId].pool||100))continue;
  counts[row.activityId]=count;seen.add(row.id);
  out.push({id:row.id,activityId:row.activityId,name:row.name.trim(),x:row.x,y:row.y,sourceUrl,comparisonSource,confidence:row.confidence});
 }
 return out;
}
// Cayo search areas have a separate catalog, never mainland marker records.
function safeCayoStashCatalog(raw){
 if(!Array.isArray(raw)||raw.length>39)return [];
 const stashRows=raw.filter(row=>row?.activityId==='cayo-stashes');
 if(stashRows.length>20)return [];
 const out=[],seen=new Set();
 for(const row of stashRows){
  if(!row||row.activityId!=='cayo-stashes'||typeof row.id!=='string'||!/^cayo-stash-(?:[1-9]|1[0-9]|20)$/.test(row.id)||seen.has(row.id)||typeof row.name!=='string'||!row.name.trim()||row.name.length>120||!Number.isFinite(row.x)||!Number.isFinite(row.y)||row.x<3803||row.x>5640||row.y< -6066||row.y> -4240||!['source-crosschecked','approximate'].includes(row.confidence))continue;
  const sourceUrl=safeCatalogSource(row.sourceUrl),comparisonSource=safeCatalogSource(row.comparisonSource);
  const independent=sourceUrl&&comparisonSource&&new URL(sourceUrl).hostname.replace(/^www\./,'')!==new URL(comparisonSource).hostname.replace(/^www\./,'');
  if(!sourceUrl||!(row.confidence==='source-crosschecked'?independent:!row.comparisonSource||independent))continue;
  seen.add(row.id);out.push({id:row.id,activityId:'cayo-stashes',name:row.name.trim(),x:row.x,y:row.y,sourceUrl,comparisonSource,confidence:row.confidence});
 }
 return out;
}
function mainlandRotationReferences(mode,snapshot){
 if(mode!=='online')return [];
 const byId=new Map(MAINLAND_ROTATION_REFERENCES.map(r=>[r.rotationMarkerId,r]));
 for(const row of safeMainlandCatalog(snapshot?.catalog)){
  if(byId.has(row.id))continue;
  byId.set(row.id,{id:'jura-online-'+row.id,rotationMarkerId:row.id,activityId:row.activityId,name:row.name+(row.confidence==='approximate'?' · Approximate location':''),x:row.x,y:row.y,game:'5',scope:'online',category:row.activityId==='shipwreck'||row.activityId==='hidden-caches'?'collectible':'activity',source:'Public rotation catalog · '+row.confidence,sourceUrl:row.sourceUrl,comparisonSource:row.comparisonSource,uncertain:row.confidence==='approximate',confidence:row.confidence+' · not gameplay verified',detail:'Possible location; a complete dated selection is required for active availability.'});
 }
 return [...byId.values()];
}

const PREREQS=[['spray-can','Collected a spray can'],['metal-detector','Found Metal Detector'],['cayo-intel','Can access Gather Intel'],['auto-shop','Own an Auto Shop'],['owned-vehicle','Own the delivery vehicle'],['story-submarine','Unlocked suitable submersible'],['story-epsilon','Reached the appropriate Epsilon progression'],['story-progress','Relevant story progression unlocked']];
const EVENT_NAMES={halloween:'Halloween event confirmed active',peyote:'Peyote event confirmed active',holiday:'Holiday event confirmed active'};
function validIso(s){return typeof s==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z$/.test(s)&&Number.isFinite(Date.parse(s));}
// All currently supported globally dated selections rotate every real 24h.
const ROTATION_PERIOD_MS=86400000, ROTATION_REFRESH_MS=600000, ROTATION_HEALTHY_REFRESH_MS=1800000, ROTATION_STATUS_MS=60000;
// Retry missing groups every ten minutes and revalidate healthy data every
// thirty minutes to discover same-window corrections and newly published groups.
const INITIAL_PUBLISHED_GROUPS=['gun-van','shipwreck','street-dealers','cayo-chests'];
function expectedRotationGroups(snapshot){
 return [...new Set([...INITIAL_PUBLISHED_GROUPS,...(Array.isArray(snapshot?.supportedGroups)?snapshot.supportedGroups:[]),...Object.keys(snapshot?.rotations||{}),...safeMainlandCatalog(snapshot?.catalog).map(r=>r.activityId)])].filter(id=>BY_ID[id]?.kind==='rotation');
}
function rotationRefreshDue(lastAttempt,snapshot,now=Date.now(),onlyIds=null){
 if(!lastAttempt||now<lastAttempt)return true;
 const ids=onlyIds||expectedRotationGroups(snapshot);
 // Check every relevant UTC boundary once, even if the source was contacted
 // shortly before reset; never trust an expired selection.
 const resetRules=onlyIds?ids.map(id=>BY_ID[id]).filter(Boolean):RULES.filter(r=>r.kind==='rotation');
 if(resetRules.some(r=>nextReset(lastAttempt,r.reset??6)<=now))return true;
 if(ids.every(id=>rotationFeed(snapshot,id,now)))return now-lastAttempt>=ROTATION_HEALTHY_REFRESH_MS;
 return now-lastAttempt>=ROTATION_REFRESH_MS;
}
const ROTATION_CACHE_KEY='jura-public-rotation-cache-v1';
let publicCache={lastAttempt:0,snapshot:{schema:1,rotations:{}}},publicPending=null;
function publicRotationCache(now=Date.now()){
 try{
  const raw=JSON.parse(globalThis.localStorage?.getItem(ROTATION_CACHE_KEY)||'null');
  if(raw&&Number.isFinite(raw.lastAttempt)&&raw.lastAttempt>=publicCache.lastAttempt&&raw.lastAttempt<=now&&raw.snapshot){
   const snap=safePublishedSnapshot(raw.snapshot);
   publicCache={lastAttempt:raw.lastAttempt,snapshot:mergePublishedRotations([snap,publicCache.snapshot],now)};
  }
 }catch{}
 return {lastAttempt:publicCache.lastAttempt,snapshot:mergePublishedRotations([publicCache.snapshot],now)};
}
function storePublicRotationCache(value){
 publicCache=value;
 try{globalThis.localStorage?.setItem(ROTATION_CACHE_KEY,JSON.stringify(value))}catch{}
}
// Shared within a page (map + sidebar), persisted public-only across navigation.
// A force action deliberately bypasses the automatic retry interval.
async function refreshPublishedRotations(fetcher,previous,{force=false,onlyIds=null,now=Date.now()}={}){
 if(publicPending)return publicPending;
 const cached=publicRotationCache(now),snapshot=mergePublishedRotations([cached.snapshot,previous],now);
 if(!force&&!rotationRefreshDue(cached.lastAttempt,snapshot,now,onlyIds))return snapshot;
 storePublicRotationCache({lastAttempt:now,snapshot});
 publicPending=(async()=>{
  try{
   const next=await loadPublishedRotations(fetcher,'./data/online-rotation-current.json?update=1',snapshot,now);
   next.supportedGroups=expectedRotationGroups({...next,supportedGroups:[...expectedRotationGroups(snapshot),...expectedRotationGroups(next)]});
   storePublicRotationCache({lastAttempt:now,snapshot:next});return next;
  }catch{return snapshot}
 })();
 try{return await publicPending}finally{publicPending=null}
}
function nextReset(now,utcHour){const d=new Date(now);d.setUTCHours(utcHour,0,0,0);if(d.getTime()<=now)d.setUTCDate(d.getUTCDate()+1);return d.getTime();}
function validCayoIds(ids){
 if(!Array.isArray(ids)||ids.length!==2)return false;
 const numbers=ids.map(id=>/^cayo-chest-(?:[1-9]|1[0-9])$/.test(String(id))?Number(String(id).slice(11)):NaN);
 return numbers.some(n=>n>=1&&n<=10)&&numbers.some(n=>n>=11&&n<=19);
}
function rotationFeed(snapshot,id,now=Date.now()){
 const s=snapshot?.rotations?.[id];if(!s||!Array.isArray(s.activeIds)||!validIso(s.checkedAtUtc)||!validIso(s.validUntilUtc))return null;
 const checked=Date.parse(s.checkedAtUtc),end=Date.parse(s.validUntilUtc);
 if(checked>now+5*60e3||end<=now||end<=checked||checked<now-48*3600e3||s.activeIds.length>200||s.activeIds.some(v=>!/^[-a-z0-9_:]{1,80}$/i.test(String(v))))return null;
 const rule=BY_ID[id];if(!rule||rule.kind!=='rotation'||(rule.today&&s.activeIds.length!==rule.today))return null;
 if(id==='cayo-chests'&&!validCayoIds(s.activeIds))return null;
 if(id==='cayo-stashes'){
  const known=new Set(safeCayoStashCatalog(snapshot?.islandCatalog).map(r=>r.id));
  if(s.activeIds.some(id=>typeof id!=='string'||!known.has(id)))return null;
 }
 // Daily selections cannot survive the activity's next UTC reset, even when an imported file says otherwise.
 if(end>nextReset(checked,rule.reset??6)||now>=nextReset(checked,rule.reset??6)||nextReset(checked,rule.reset??6)!==nextReset(now,rule.reset??6))return null;
 if(!s.activeIds.length||new Set(s.activeIds.map(String)).size!==s.activeIds.length)return null;
 return{active:new Set(s.activeIds.map(String)),checkedAtUtc:s.checkedAtUtc,validUntilUtc:s.validUntilUtc,source:typeof s.source==='string'?s.source.slice(0,200):'Imported snapshot',confidence:'user-imported; independently unverified'};
}
// Select independently by activity; stale personal files never mask valid bundled groups.
function selectRotationSnapshot(personal,reviewed,now=Date.now()){
 const rotations={};
 for(const rule of RULES.filter(r=>r.kind==='rotation')){
  const id=rule.id;
  const choice=rotationFeed(personal,id,now)?personal.rotations[id]:rotationFeed(reviewed,id,now)?reviewed.rotations[id]:personal?.rotations?.[id]||reviewed?.rotations?.[id];
  if(choice)rotations[id]=choice;
 }
 const islandCatalog=safeCayoStashCatalog(reviewed?.islandCatalog);
 return {schema:1,rotations,...(islandCatalog.length?{islandCatalog}:{})};
}
// Reviewed windows only. Add one row per activity with id, startUtc, endUtc
// (ISO UTC seconds), and source (official Newswire URL). End is exclusive.
// No calendar guesses or local-storage overrides. A window never bypasses player checks.
const REVIEWED_SEASONS = [
];
function seasonTime(value){
 if(typeof value!=='string'||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/.test(value))return NaN;
 const ms=Date.parse(value);
 return Number.isFinite(ms)&&new Date(ms).toISOString()===value.slice(0,-1)+'.000Z'?ms:NaN;
}
function seasonPhase(id,now){
 let next=Infinity,ended=false;
 for(const row of REVIEWED_SEASONS){
  if(row?.id!==id||typeof row.source!=='string'||!/^https:\/\/(?:www\.)?rockstargames\.com\/newswire\/article\/[a-zA-Z0-9_-]+(?:\/|$)/.test(row.source))continue;
  const start=seasonTime(row.startUtc),end=seasonTime(row.endUtc);
  if(!(start<end))continue;
  if(now>=end)ended=true;
  else if(now>=start)return 'open';
  else next=Math.min(next,start);
 }
 return Number.isFinite(next)?'upcoming':ended?'ended':'pending';
}
function evaluate(id,ctx={}){
 const r=BY_ID[id];if(!r)return{status:'unknown',reason:'Rule not recognized'};if(ctx.mode&&ctx.mode!==r.mode)return{status:'excluded',reason:'This activity belongs to '+r.mode+', not '+ctx.mode};
 const state=ctx.state||{},completed=state.completed||{},seen=state.seen||{},flags=state.flags||{},events=state.events||{},now=Number.isFinite(ctx.now)?ctx.now:Date.now();
 // Seasonal availability must never be inferred from a player's manual checkbox.
 // The 2026 Halloween event ended November 4 UTC. Preserve access to archived rules
 // and previous completion records, but never highlight closed spawns as live.
 const halloween2026=r.event==='halloween'&&now>=Date.parse('2026-11-05T00:00:00Z');
 const guarded=halloween2026||(id==='snowmen'&&now>=Date.UTC(2026,11,12))||id==='yeti-clues';
 const phase=guarded?seasonPhase(id,now):'open';
 if(phase==='ended')return {status:'closed',seasonEnded:true,reason:'The reviewed event window ended. Saved progress is preserved.'};
 if(phase==='upcoming')return {status:'closed',seasonUpcoming:true,reason:'The next reviewed event window has not started.'};
 if(halloween2026&&phase!=='open')return{status:'closed',seasonEnded:true,reason:'Halloween 2026 ended November 4. Archived locations and your progress remain accessible; not active now.'};
 // Date-only reporting is not an exact UTC availability window. Keep clue references selectable without claiming live eligibility.
 if(id==='yeti-clues'&&phase!=='open'&&!completed[id]&&events.holiday!==false)return {status:'unknown',awaitingSeason:true,reason:'Holiday hunt reported; exact calendar and session availability not confirmed. Five mapped clues are reference only.'};
 // A saved holiday preference cannot establish a new Snowmen season.
 if(r.id==='snowmen'&&phase!=='open'&&!completed[id]&&events.holiday!==false)return {status:'unknown',awaitingSeason:true,reason:'Snowmen are hidden pending a confirmed winter event window. Saved progress is preserved.'};
 if(completed[id])return{status:'complete',reason:'Marked collected / completed on this device'};
 if(r.event&&events[r.event]!==true){return events[r.event]===false?{status:'closed',reason:'Event set to off on this device'}:{status:'unknown',reason:'Event availability not confirmed'};}
 const needs=r.requires||[];for(const f of needs){if(f==='ghosts-nine'){if(!GH.slice(0,9).every(row=>completed[row[0]]))return{status:'locked',reason:'Photograph ghosts #1–9 first'};continue;}
  if(!flags[f])return{status:'locked',reason:'Requires: '+(PREREQS.find(a=>a[0]===f)?.[1]||f)};}
 if(r.id==='slashers'){
  const session=ctx.slasherSession||{};
  if(!Number.isInteger(ctx.hour)||ctx.hour<0||ctx.hour>23)return{status:'unknown',reason:'Enter your current in-game hour (not local time).'};
  if(ctx.hour<1||ctx.hour>=6)return{status:'closed',reason:'Outside the reported 01:00–06:00 in-game window.'};
  if(!session.freeroam||!session.elapsed||!session.vehicle||!session.cooldown)return{status:'locked',reason:'Confirm freemode outdoors, 16+ minutes in session, eligible travel and encounter cooldown.'};
  return{status:'active',reason:'Reported prerequisites met; random encounter only, not guaranteed. Approximate red search areas.'};
 }
 if(r.kind==='rotation'){
  const feed=rotationFeed(ctx.snapshot,id,now);if(!feed)return{status:'unknown',reason:'No current dated position snapshot. Possible locations only; no yellow active pins.'};
  const marker=ctx.markerId!=null?String(ctx.markerId):null;
  if(marker===null)return{status:'available-feed',reason:feed.active.size+' dated selection ID(s) from a snapshot, not independently verified live',ids:[...feed.active],until:feed.validUntilUtc};
  return feed.active.has(marker)?{status:'active',reason:'Selected by dated snapshot, not independently verified live'}:{status:'possible',reason:'Known possible spot; not selected in current snapshot'};
 }
 if(r.kind==='clock'){if(!Number.isInteger(ctx.hour)||ctx.hour<0||ctx.hour>23)return{status:'unknown',reason:'Set the in-game hour (not your real-world time)'};
   return ctx.hour===r.hour?{status:'active',reason:'Eligible in-game hour '+String(r.hour).padStart(2,'0')+':00–'+String((r.hour+1)%24).padStart(2,'0')+':00'}:{status:'possible',reason:'Not the required in-game hour'};}
 if(r.kind==='clock-parent')return{status:'possible',reason:'Open the ten individual ghost hours below'};
 if(r.kind==='research')return{status:'research',reason:'Research reference · not an active or playable event'};
 if(r.kind==='unreleased')return{status:'unknown',reason:'No gameplay-verified rule has been published; keep data as a research lead'};
 if(r.kind==='seasonal')return{status:'possible',reason:'Season selected on this device; check dated event availability and session'};
 if(r.kind==='session')return seen[id]?{status:'active',reason:'You marked this as present in your current session'}:{status:'possible',reason:'Player/session dependent; map shows possible positions only'};
 if(r.kind==='weekly')return{status:'unknown',reason:'Needs a dated weekly inventory feed, independent of location'};
 return{status:'possible',reason:'Prerequisites satisfied; does not guarantee a spawn'};
}
// Availability is separate from player progress and layer visibility. Only an
// explicitly closed event, a full dated pair/pool selection, or a known hour
// mismatch establishes that a location is unavailable now.
// Original approximate search-area guides, centered on licensed GTADB landmarks.
 // Radii are Elario planning estimates, NOT extracted game triggers.
 const SLASHER_ZONES=Object.freeze([
 {name:'Clown · central Los Santos',anchor:'Legion Square',x:200.249,y:-932.407,radius:1100},
 {name:'Driver · La Puerta',anchor:'Maze Bank Arena',x:-321.916,y:-1969.598,radius:500},
 {name:'Driver · Redwood Lights Track',anchor:'Redwood Lights Track',x:1054.028,y:2305.528,radius:350},
 {name:'Psycho · Vinewood Hills',anchor:'Galileo Observatory',x:-437.147,y:1069.517,radius:650},
 {name:'Psycho · Tongva Hills',anchor:'Marlowe Vineyard',x:-1887.22,y:2055.021,radius:550},
 {name:'Psycho · Great Chaparral',anchor:'Route 68 Church',x:-316.726,y:2799.203,radius:500},
 {name:'Sack Slasher · northern Blaine County',anchor:'Paleto Bay Church',x:-317.764,y:6143.679,radius:1000}
 ].map(Object.freeze));
 function markerAvailability(id,ctx={}){
 const rule=BY_ID[id];if(!rule)return {status:'unknown',hide:false};
 const result=evaluate(id,ctx),feed=rule.kind==='rotation'?rotationFeed(ctx.snapshot,id,ctx.now??Date.now()):null;
 // Player prerequisites affect collection, not whether a known daily location exists.
 // Keep the rule's locked status in activity guidance, but show the dated map pin.
 if(result.status==='locked'&&feed&&ctx.markerId!=null&&feed.active.has(String(ctx.markerId)))return {...result,status:'active',prerequisiteStatus:'locked',reason:'Selected by dated snapshot · '+result.reason,hide:false,availability:'available'};
 const off=result.status==='closed'||result.status==='excluded'||(rule.kind==='clock'&&result.status==='possible')||Boolean(feed&&feed.active.size===rule.today&&ctx.markerId!=null&&!feed.active.has(String(ctx.markerId)));
 // On the mainland, time-limited pins need current evidence before display.
 // Unknown is NOT an assertion that the event has ended.
 const timed=['rotation','clock','clock-parent','seasonal'].includes(rule.kind);
 const eligible=result.status==='active'||(rule.kind==='seasonal'&&rule.id!=='slashers'&&rule.id!=='ufo'&&result.status==='possible'&&ctx.state?.events?.[rule.event]===true);
 const awaiting=timed&&!eligible&&!off;
 return {...result,hide:off||awaiting,availability:off?'inactive':awaiting?'unconfirmed':'available'};
}
// Read-only guide: report every prerequisite independently of current availability.
function activityGuidance(id,ctx={}){
 const r=BY_ID[id];if(!r)return [];
 const state=ctx.state||{},flags=state.flags||{},completed=state.completed||{};
 const steps=(r.requires||[]).map(key=>({label:key==='ghosts-nine'?'Photograph ghosts #1–9 first':(PREREQS.find(p=>p[0]===key)?.[1]||key),met:key==='ghosts-nine'?GH.slice(0,9).every(row=>completed[row[0]]):!!flags[key]}));
 if(r.event){const season=evaluate(id,ctx);steps.unshift({label:season.seasonUpcoming?'Event upcoming':season.awaitingSeason?'Winter event dates pending':season.seasonEnded?'Season ended':'Event enabled in GTA Online',met:!season.seasonUpcoming&&!season.awaitingSeason&&!season.seasonEnded&&state.events?.[r.event]===true});}
 if(r.kind==='clock')steps.push({label:'In-game time '+String(r.hour).padStart(2,'0')+':00–'+String((r.hour+1)%24).padStart(2,'0')+':00',met:ctx.hour===r.hour});
 if(r.id==='slashers'){
  steps.push({label:'In-game time 01:00–06:00',met:Number.isInteger(ctx.hour)&&ctx.hour>=1&&ctx.hour<6});
  for(const [key,label] of [['freeroam','Outside in freemode'],['elapsed','At least 16 minutes in session'],['vehicle','On foot or eligible ordinary vehicle'],['cooldown','15-minute encounter cooldown clear']])steps.push({label,met:!!ctx.slasherSession?.[key]});
 }
 return steps;
}
function markerColor(status){return {active:'#facc15',possible:'#f8fafc',closed:'#f8fafc',locked:'#94a3b8',complete:'#64748b',unknown:'#38bdf8',research:'#38bdf8',excluded:'#64748b','available-feed':'#38bdf8'}[status]||'#38bdf8';}
function statusText(status){return {active:'Eligible / selected (not verified live)',possible:'Possible · not currently selected',locked:'Requirements to meet',closed:'Not active',complete:'Completed',unknown:'Unconfirmed / no live data','available-feed':'Snapshot available',research:'Research lead',excluded:'Not part of this game mode'}[status]||status;}
function emptyState(){return {completed:{},seen:{},flags:{},events:{}};}
function safeState(s){const o=emptyState();if(!s||typeof s!=='object')return o;for(const k of Object.keys(o)){if(!s[k]||typeof s[k]!=='object'||Array.isArray(s[k]))continue;for(const [key,val] of Object.entries(s[k]))if(/^[a-z0-9-]{1,70}$/i.test(key)&&typeof val==='boolean')o[k][key]=val;}return o;}
function safeSnapshot(s){if(!s||typeof s!=='object'||s.schema!==1||!s.rotations||typeof s.rotations!=='object')throw Error('Expected schema 1 with a rotations object.');const a={schema:1,rotations:{}};for(const [id,v] of Object.entries(s.rotations)){const r=BY_ID[id];if(!r||r.kind!=='rotation')continue;if(!v||!Array.isArray(v.activeIds)||v.activeIds.length>200||v.activeIds.some(i=>!/^[-a-z0-9_:]{1,80}$/i.test(String(i)))||!validIso(v.checkedAtUtc)||!validIso(v.validUntilUtc))throw Error('Invalid position data for '+id);
 a.rotations[id]={checkedAtUtc:v.checkedAtUtc,validUntilUtc:v.validUntilUtc,activeIds:v.activeIds.map(String),source:String(v.source||'User-supplied').slice(0,200)};}return a;}
// Read-only public data channel, independent of Cloudflare code deployments.
const PUBLISHED_ROTATIONS_URL='https://raw.githubusercontent.com/jyates0125/gtae-atlas/refs/heads/data/online-rotations/online-rotation-current.json';
// Cayo uses a separate island projection and known numbered chest catalog.
function cayoChestSelection(snapshot,now=Date.now()){
 const feed=rotationFeed(snapshot,'cayo-chests',now);if(!feed||feed.active.size!==2)return null;
 const ids=[...feed.active].map(id=>/^cayo-chest-(?:[1-9]|1[0-9])$/.test(id)?Number(id.slice(11)):NaN);
 const land=ids.find(id=>id>=1&&id<=10),underwater=ids.find(id=>id>=11&&id<=19);
 if(!land||!underwater)return null;
 const start=nextReset(now,6)-86400000;
 return {schema:'elario-cayo-daily-chests-v1',land,underwater,windowStartUTC:new Date(start).toISOString(),windowEndUTC:feed.validUntilUtc,checkedAtUtc:feed.checkedAtUtc,confidence:'calculated_unconfirmed_in_game',source:feed.source,expiresStrictly:true};
}
function mergePublishedRotations(snapshots,now=Date.now()){
 const out={schema:1,rotations:{}};
 for(const rule of RULES.filter(r=>r.kind==='rotation')){
  let chosen=null;
  for(const snapshot of snapshots){
   const candidate=snapshot?.rotations?.[rule.id],valid=rotationFeed(snapshot,rule.id,now);
   if(!valid||Date.parse(candidate.checkedAtUtc)>now||candidate.activeIds.length!==rule.today||(rule.id==='cayo-chests'&&!cayoChestSelection(snapshot,now)))continue;
   if(!chosen||Date.parse(candidate.checkedAtUtc)>Date.parse(chosen.checkedAtUtc))chosen=candidate;
  }
  if(chosen)out.rotations[rule.id]=chosen;
 }
 // A catalog survives daily expiry; only the selected IDs expire. Remote
 // corrections take precedence over cached and bundled records.
 const catalog=[],catalogCounts={};for(const snapshot of snapshots)for(const row of safeMainlandCatalog(snapshot?.catalog)){if(catalog.some(r=>r.id===row.id)||(catalogCounts[row.activityId]||0)>=(BY_ID[row.activityId].pool||100))continue;catalog.push(row);catalogCounts[row.activityId]=(catalogCounts[row.activityId]||0)+1;}
 const accepted=safeMainlandCatalog(catalog);if(accepted.length)out.catalog=accepted;
 const islandById=new Map();
 for(const snapshot of snapshots)for(const row of safeCayoStashCatalog(snapshot?.islandCatalog))if(!islandById.has(row.id))islandById.set(row.id,row);
 if(islandById.size)out.islandCatalog=safeCayoStashCatalog([...islandById.values()]);
 // A chosen island rotation must resolve every ID in the merged catalog.
 if(out.rotations['cayo-stashes']&&!rotationFeed(out,'cayo-stashes',now))delete out.rotations['cayo-stashes'];
 const supported=[...new Set(snapshots.flatMap(s=>Array.isArray(s?.supportedGroups)?s.supportedGroups:[]).filter(id=>BY_ID[id]?.kind==='rotation'))];if(supported.length)out.supportedGroups=supported;
 return out;
}
// The public feed is a set of independently validated categories. One broken
// category must not discard an otherwise usable current selection. Keep the
// strict safeSnapshot contract for explicit user imports.
function safePublishedSnapshot(s){
 if(!s||s.schema!==1||!s.rotations||typeof s.rotations!=='object'||Array.isArray(s.rotations))throw Error('Expected schema 1 with a rotations object.');
 const result={schema:1,rotations:{}};
 const catalog=safeMainlandCatalog(s.catalog);if(catalog.length)result.catalog=catalog;
 const islandCatalog=safeCayoStashCatalog(s.islandCatalog);if(islandCatalog.length)result.islandCatalog=islandCatalog;
 if(Array.isArray(s.supportedGroups)){const ids=[...new Set(s.supportedGroups.filter(id=>typeof id==='string'&&BY_ID[id]?.kind==='rotation'))];if(ids.length)result.supportedGroups=ids;}
 for(const [id,value] of Object.entries(s.rotations)){
  if(BY_ID[id]?.kind!=='rotation')continue;
  try{Object.assign(result.rotations,safeSnapshot({schema:1,rotations:{[id]:value}}).rotations)}catch{/* isolate invalid category */}
 }
 return result;
}
async function loadPublishedRotations(fetcher,localURL='./data/online-rotation-current.json?update=1',previous={schema:1,rotations:{}},now=Date.now()){
 async function read(url){
  const controller=typeof AbortController==='function'?new AbortController():null;
  const timer=controller?setTimeout(()=>controller.abort(),16000):null;
  try{
   const r=await fetcher(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',...(controller?{signal:controller.signal}:{})});
   if(!r.ok)throw Error('Daily source unavailable');
   const body=await r.text();if(body.length>262144)throw Error('Daily feed too large');
   return safePublishedSnapshot(JSON.parse(body));
  }finally{if(timer!==null)clearTimeout(timer)}
 }
 const responses=await Promise.allSettled([read(localURL),read(PUBLISHED_ROTATIONS_URL)]);
 if(responses.every(r=>r.status==='rejected'))throw Error('Both daily feeds unavailable');
 // A correction published for the same reset timestamp beats a bundled
 // snapshot or last successful fetch. Newer observation timestamps still win.
 return mergePublishedRotations([responses[1].status==='fulfilled'?responses[1].value:null,previous,responses[0].status==='fulfilled'?responses[0].value:null],now);
}
return{ROTATION_PERIOD_MS,ROTATION_REFRESH_MS,ROTATION_HEALTHY_REFRESH_MS,ROTATION_STATUS_MS,ROTATION_CACHE_KEY,rotationRefreshDue,expectedRotationGroups,refreshPublishedRotations,mainlandRotationReferences,safeMainlandCatalog,safeCayoStashCatalog,activityGuidance,SLASHER_ZONES,markerAvailability,cayoChestSelection,loadPublishedRotations,mergePublishedRotations,PUBLISHED_ROTATIONS_URL,RULES,STORY_RULES,VI_RULES,BY_ID,rulesForMode,PREREQS,EVENT_NAMES,GH,evaluate,rotationFeed,selectRotationSnapshot,nextReset,safeState,emptyState,safeSnapshot,markerColor,statusText};
});
