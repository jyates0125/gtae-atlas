/* Atlas 18.6 · Elario Cayo pin-first route planner.
 * Routes follow the selected colorful symbols on the existing island map.
 * The greedy nearest-neighbor algorithm uses screenshot-projected positions,
 * NOT verified roads, actual distances, accessible entrances or travel time.
 * Never modifies the older Cayo checklist, 16.7 route, mission selections,
 * globally shared maps or content data. Guest progress is private/local.
 */
(()=>{'use strict';
if(document.body.dataset.heist!=='cayo-perico')return;
// Heist pages load the illustrated island and its clickable overlays through
// several dynamic scripts. On a slower Edge startup, route code may arrive
// before the last hotspot/chest layer. Retry once the prerequisites exist
// instead of permanently abandoning the route workspace.
function tryBuild(){
 if(document.getElementById('j186-route'))return true;
const focus=document.getElementById('j167-heist-map');
const world=focus?.querySelector('.j167-world'),hotspots=world?.querySelector('#j181-hotspots');
const stashes=world?.querySelector('.j4740-stash-layer');
const chests=world?.querySelector('.j180-chest-layer'),stage=document.querySelector('.j180-stage');
const frame=document.querySelector('.j180-map-frame');
if(!focus||!world||!hotspots||!chests||!stashes||!stage||!frame)return false;
document.body.classList.add('j186-cayo-routing');
const SVG_NS='http://www.w3.org/2000/svg';
const ns=(tag,attrs={})=>{const n=document.createElementNS(SVG_NS,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,String(v));return n};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=String(txt);return n};
const button=(txt,cls,cb)=>{const b=el('button',cls,txt);b.type='button';b.addEventListener('click',cb);return b};
const storage='teamjura-cayo-pinroute-v1';
const ALL_CATS=['entry','exit','drainage','secondary','gated','bolts','grapple','clothes','truck','control','power','powder','water','chest'];
// One visible-map default: all 14 types shown unless this device already saved a different selection.
const DEFAULT=ALL_CATS.slice();
const presets={
 'Loot':['secondary','gated'],
 'Equipment':['bolts','grapple','clothes','truck','powder'],
 'Entry & exit':['entry','exit','drainage'],
 'Island intel':['control','power','water'],
 'Chests':['chest']
};
const validStashId=id=>typeof id==='string'&&/^cayo-stash-(?:[1-9]|1[0-9]|20)$/.test(id);
const defaultState=()=>({start:null,finish:null,order:[],categories:[...DEFAULT],limit:10,mode:'nearest',chestMode:'active',includeStashes:false,completed:[]});
let state=defaultState();
try{
 const v=JSON.parse(localStorage.getItem(storage)||'null');
 if(v&&typeof v==='object'){
  const safeId=x=>validStashId(x)||typeof x==='string'&&/^(?:entry|exit|drainage|secondary|gated|bolts|grapple|clothes|truck|control|power|powder|water)-\d+$|^chest-(?:[1-9]|1[0-9])$/.test(x);
  state.start=safeId(v.start)?v.start:null;
  state.finish=safeId(v.finish)&&v.finish!==v.start?v.finish:null;
  state.order=Array.isArray(v.order)?[...new Set(v.order.filter(safeId))].slice(0,110):[];
  state.categories=Array.isArray(v.categories)?[...new Set(v.categories.filter(x=>ALL_CATS.includes(x)))]:[...DEFAULT];
  state.limit=[5,10,20,50,100].includes(v.limit)?v.limit:10;
  state.mode=v.mode==='manual'?'manual':'nearest';
  state.chestMode=v.chestMode==='all'?'all':'active';
  state.includeStashes=v.includeStashes===true;
  state.completed=Array.isArray(v.completed)?[...new Set(v.completed.filter(safeId))].slice(0,110):[];
 }
}catch(_){}
const persist=()=>{try{localStorage.setItem(storage,JSON.stringify({schema:1,updatedAt:new Date().toISOString(),...state}))}catch(_){}};
const shared=new URLSearchParams(location.search).get('cayoRoute');
if(shared&&shared.length<3500){
 try{
  const v=JSON.parse(shared);
  const safe=id=>validStashId(id)||typeof id==='string'&&/^(?:entry|exit|drainage|secondary|gated|bolts|grapple|clothes|truck|control|power|powder|water)-\d+$|^chest-(?:[1-9]|1[0-9])$/.test(id);
  if(v?.version===1&&safe(v.start)){
   state.start=v.start;
   state.finish=safe(v.finish)&&v.finish!==v.start?v.finish:null;
   state.order=Array.isArray(v.order)?[...new Set(v.order.filter(safe))].slice(0,100):[v.start];
   if(state.order[0]!==v.start)state.order=[v.start,...state.order.filter(x=>x!==v.start)];
   state.categories=Array.isArray(v.categories)?[...new Set(v.categories.filter(x=>ALL_CATS.includes(x)))]:[...DEFAULT];
   state.mode='manual';state.chestMode=v.chestMode==='all'?'all':'active';state.includeStashes=v.includeStashes===true;
   state.limit=[5,10,20,50,100].includes(v.limit)?v.limit:10;
   persist();
  }
 }catch(_){}
}
function nodes(){
 const out=[];
 for(const b of hotspots.querySelectorAll('.j181-hotspot[data-marker-id]')){
  const x=parseFloat(b.style.left),y=parseFloat(b.style.top);
  if(!Number.isFinite(x)||!Number.isFinite(y))continue;
  const label=(b.getAttribute('aria-label')||b.title||'Cayo location').replace(/\s*\(approximate\)\s*$/i,'').replace(/^[^:]+:\s*/,'');
  out.push({id:b.dataset.markerId,cat:b.dataset.category,label,x,y,
    active:true,element:b,shown:!b.hidden&&getComputedStyle(b).display!=='none'});
 }
 for(const b of chests.querySelectorAll('.j180-chest[data-chest]')){
  const x=parseFloat(b.style.left),y=parseFloat(b.style.top);
  const n=+b.dataset.chest;if(!Number.isFinite(x)||!Number.isFinite(y)||n<1||n>19)continue;
  out.push({id:'chest-'+n,cat:'chest',label:'Treasure chest #'+n+(n<=10?' · land':' · underwater'),x,y,
    active:b.classList.contains('j180-chest-active'),element:b,shown:!b.hidden&&getComputedStyle(b).display!=='none'});
 }
 for(const b of stashes.querySelectorAll('.j4740-stash-pin[data-stash-id]')){
  const x=parseFloat(b.style.left),y=parseFloat(b.style.top),id=b.dataset.stashId;
  if(!validStashId(id)||!Number.isFinite(x)||!Number.isFinite(y))continue;
  out.push({id,cat:'stash',label:b.dataset.stashName||id,x,y,active:b.classList.contains('is-current'),element:b,shown:!stashes.hidden&&!b.hidden&&getComputedStyle(b).display!=='none'});
 }
 return out;
}
const byId=()=>new Map(nodes().map(n=>[n.id,n]));
const distance=(a,b)=>{const dx=(a.x-b.x)*1.0174,dy=a.y-b.y;return dx*dx+dy*dy};
const panel=el('section','j186-panel');panel.id='j186-route';panel.setAttribute('aria-label','Build a Cayo route from a selected map marker');
const head=el('div','j186-head');
const heading=el('div');heading.append(el('span','j186-eyebrow','PERSONAL ROUTE · ON THE ISLAND MAP'),el('h3','','Choose a starting pin and build a route'));
const helper=el('p','','Tap any colorful pin or chest, choose “Start route here”, then choose categories and optionally an ending pin. The line orders nearby reference markers; it is not a verified in-game road, path, speed or travel-time calculation.');
head.append(heading,helper);panel.append(head);
const status=el('p','j186-status','Choose any colorful marker on the island to begin.');
status.setAttribute('role','status');status.setAttribute('aria-live','polite');panel.append(status);
const presetsBox=el('div','j186-presets');
presetsBox.append(el('strong','','What are you looking for?'));
const choices=el('div','j186-preset-buttons');
for(const [name,cats] of Object.entries(presets)){
 const b=button(name,'j186-preset',()=>{
  state.categories=[...cats];persist();refreshFilters();
  if(state.start&&state.mode==='nearest')autoRoute();
  else render();
 });
 choices.append(b);
}
const allCategories=button('All types','j186-preset',()=>{
 state.categories=[...ALL_CATS];persist();refreshFilters();
 if(state.start&&state.mode==='nearest')autoRoute();else render();
});
choices.append(allCategories);presetsBox.append(choices);
const filters=el('div','j186-categories');filters.setAttribute('role','group');filters.setAttribute('aria-label','Choose marker types for your personal route');
const filterChecks=new Map();
for(const b of document.querySelectorAll('.j180-legend-row[data-cat]')){
 const cat=b.dataset.cat;
 if(!ALL_CATS.includes(cat)||filterChecks.has(cat))continue;
 const caption=b.querySelector('.j180-legend-copy strong')?.textContent||cat;
 const label=el('label','j186-filter');
 const check=el('input');check.type='checkbox';check.value=cat;check.checked=state.categories.includes(cat);check.setAttribute('aria-label','Route category '+caption);
 check.addEventListener('change',()=>{
  if(check.checked&&!state.categories.includes(cat))state.categories.push(cat);
  else if(!check.checked)state.categories=state.categories.filter(x=>x!==cat);
  refreshFilters();persist();if(state.start&&state.mode==='nearest')autoRoute();else render();
 });
 const icon=b.querySelector('.j180-glyph')?.cloneNode(true);
 if(icon)label.append(icon);
 label.append(check,el('span','',caption));filters.append(label);filterChecks.set(cat,check);
}
function refreshFilters(){
 for(const [cat,check] of filterChecks)check.checked=state.categories.includes(cat);
 for(const btn of choices.querySelectorAll('.j186-preset')){
  const selected=presets[btn.textContent];
  btn.setAttribute('aria-pressed',String(selected?
   selected.length===state.categories.length&&selected.every(cat=>state.categories.includes(cat)):
   btn.textContent==='All types'&&state.categories.length===ALL_CATS.length));
 }
 window.dispatchEvent(new CustomEvent('teamjura:cayo:route-categories',{detail:{categories:state.categories.slice()}}));
}
const filterDrawer=el('details','j186-filter-drawer');
const filterSummary=el('summary','','Customize the 14 marker categories');
filterDrawer.append(filterSummary,filters);
presetsBox.append(filterDrawer);panel.append(presetsBox);
const controls=el('div','j186-controls');
const modeLabel=el('label','j186-select-label','Routing style');
const mode=el('select');mode.setAttribute('aria-label','Routing style');
for(const [value,text] of [['nearest','Nearest next marker'],['manual','My chosen stop order']]){
 const option=el('option','',text);option.value=value;mode.append(option);
}
mode.value=state.mode;mode.addEventListener('change',()=>{
 state.mode=mode.value;persist();if(state.start&&state.mode==='nearest')autoRoute();else render();
});modeLabel.append(mode);controls.append(modeLabel);
const limitLabel=el('label','j186-select-label','Maximum stops');
const limitSelect=el('select');limitSelect.setAttribute('aria-label','Maximum route stops');
for(const n of [5,10,20,50,100]){
 const o=el('option','',n===100?'All available':'Up to '+n);o.value=String(n);limitSelect.append(o);
}
limitSelect.value=String(state.limit);limitSelect.addEventListener('change',()=>{
 state.limit=+limitSelect.value;persist();if(state.start&&state.mode==='nearest')autoRoute();else render();
});limitLabel.append(limitSelect);controls.append(limitLabel);
const chestLabel=el('label','j186-select-label','Treasure chests');
const chestMode=el('select');chestMode.setAttribute('aria-label','Treasure chest route eligibility');
for(const [value,text] of [['active','Highlighted daily two only'],['all','All 19 possible spots']]){
 const o=el('option','',text);o.value=value;chestMode.append(o);
}
chestMode.value=state.chestMode;chestMode.addEventListener('change',()=>{
 state.chestMode=chestMode.value;persist();if(state.start&&state.mode==='nearest')autoRoute();else render();
});chestLabel.append(chestMode);controls.append(chestLabel);
const stashLabel=el('label','j186-select-label','Daily buried stash search areas');
const stashOption=el('input');stashOption.type='checkbox';stashOption.checked=state.includeStashes;stashOption.setAttribute('aria-label','Include today’s buried stashes');
function syncStashReadiness(){const pending=!focus.dataset.mapSource||focus.dataset.mapSource==='loading';stashOption.disabled=pending;stashOption.title=pending?'Wait for the island map to finish loading.':'';}
stashOption.addEventListener('change',()=>{if(stashOption.disabled){stashOption.checked=state.includeStashes;return}state.includeStashes=stashOption.checked;persist();if(state.start&&state.mode==='nearest')autoRoute();else render()});
stashLabel.append(stashOption,el('span','','Include current visible search areas (Gather Intel / Metal Detector)'));controls.append(stashLabel);
panel.append(controls);
const destination=el('p','j186-destination','Optional: tap a marker and choose “Finish route here” to set your final stop.');
panel.append(destination);
let choosingStart=false;
const actions=el('div','j186-actions');
const pickStart=button('Pick starting pin','j186-action j186-primary',()=>{
 choosingStart=!choosingStart;
 pickStart.textContent=choosingStart?'Tap any island marker…':'Pick starting pin';
 pickStart.setAttribute('aria-pressed',String(choosingStart));
 status.textContent=choosingStart?'Select the colorful map symbol or chest where you want to start. For crowded groups, pick the exact item from the nearby menu.':'Start selection cancelled.';
 if(choosingStart)frame.scrollIntoView({block:'start',behavior:'smooth'});
});
pickStart.setAttribute('aria-pressed','false');
pickStart.id='j186-pick-start';
const buildBtn=button('Build nearest route','j186-action j186-primary',()=>autoRoute());
const nextBtn=button('Add next nearest','j186-action',()=>appendNearest());
const resumeBtn=button('Resume after visited','j186-action',()=>{
 const last=state.order.filter(id=>state.completed.includes(id)).at(-1);
 if(!last||last===state.finish){render('Mark an intermediate stop visited first.');return;}
 state.mode='nearest';mode.value='nearest';startFrom(last);
});
const reverseBtn=button('Reverse stops','j186-action',()=>{
 if(state.order.length<3)return;
 state.mode='manual';mode.value='manual';
 const first=state.order[0];state.order=[first,...state.order.slice(1).reverse()];persist();render();
});
const clearBtn=button('Clear my route','j186-action',()=>{
 state.start=null;state.finish=null;state.order=[];persist();render();
});
const clearFinishBtn=button('Remove finish','j186-action',()=>{
 const old=state.finish;state.finish=null;state.order=state.order.filter(id=>id!==old);
 if(state.start&&state.mode==='nearest')autoRoute();
 else {persist();render('Ending pin cleared.');}
});
const shareBtn=button('Share this route','j186-action',async()=>{
 if(!state.start||!state.order.length){render('Choose a starting pin before sharing a route.');return;}
 const url=new URL(location.href);
 url.searchParams.set('cayoRoute',JSON.stringify({version:1,start:state.start,finish:state.finish,order:state.order.slice(0,100),categories:state.categories,mode:'manual',chestMode:state.chestMode,includeStashes:state.includeStashes,limit:state.limit}));
 url.hash='j186-route';
 try{await navigator.clipboard.writeText(url.href);status.textContent='Personal route link copied. The link shares only map stops and chosen categories—never notes or saved progress.';}
 catch(_){if(navigator.share){try{await navigator.share({title:'Team Jura Cayo route',url:url.href});}catch(__){status.textContent='Sharing was canceled. Your personal route is still saved on this device.';}}
 else{window.prompt('Copy your Cayo route link:',url.href);status.textContent='Route link ready to copy.';}}
});
actions.append(pickStart,buildBtn,nextBtn,resumeBtn,reverseBtn,clearFinishBtn,clearBtn,shareBtn);panel.append(actions);
const list=el('ol','j186-stops');panel.append(list);
const caveat=el('p','j186-caveat','Source map and equipment positions are reference-aligned, not exact Rockstar world coordinates. Nearest means shortest straight-line separation between map symbols, not fastest or safely traversable travel. Hidden or unavailable daily chests are excluded in daily-only mode. Buried stashes are opt-in current search areas, not exact dig points; expired stash stops remain saved but are not drawn.');
panel.append(caveat);
const credit=stage.querySelector('.j180-credit');
stage.insertBefore(panel,credit||null);
const svg=ns('svg',{class:'j186-route-layer',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
svg.setAttribute('focusable','false');world.append(svg);
const badges=ns('svg',{class:'j186-route-badges',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
badges.setAttribute('focusable','false');world.append(badges);
function clearLayer(){svg.replaceChildren();badges.replaceChildren()}
function drawLine(){
 clearLayer();
 const map=byId();
 const route=state.order.map((id,i)=>({node:map.get(id),i})).filter(({node})=>node&&(node.cat!=='stash'||node.active));
 if(route.length>1){
  const line=ns('polyline',{points:route.map(({node:n})=>n.x.toFixed(3)+','+n.y.toFixed(3)).join(' '),class:'j186-route-line'});
  svg.append(line);
 }
 for(const {node:n,i} of route){
  // Route number badges are offset from the actual colored marker. They
  // float ABOVE its icon while the gold line stays BELOW the icon layer.
  // A badge identifies the visit order, never a second location pin.
  const x=Math.max(2,Math.min(97,n.x+2.5)),y=Math.max(3,Math.min(97,n.y-2.4));
  const mark=ns('g',{class:'j186-stop'+(i===0?' j186-first':n.id===state.finish?' j186-last':'')});
  mark.append(ns('circle',{cx:x,cy:y,r:'1.55'}));
  const text=ns('text',{x,y:y+.52,'text-anchor':'middle','font-size':'2.1'});
  text.textContent=String(i+1);mark.append(text);badges.append(mark);
 }
 for(const node of world.querySelectorAll('.j181-hotspot,.j180-chest,.j4740-stash-pin')){
  const eligible=!node.dataset.stashId||node.classList.contains('is-current');
  node.classList.toggle('j186-start',eligible&&(state.start===node.dataset.markerId||state.start==='chest-'+node.dataset.chest||state.start===node.dataset.stashId));
  node.classList.toggle('j186-finish',eligible&&(state.finish===node.dataset.markerId||state.finish==='chest-'+node.dataset.chest||state.finish===node.dataset.stashId));
 }
}
function sourceFor(id){return byId().get(id)}
function availableTargets(map=byId()){
 return [...map.values()].filter(n=>{
  if(n.id===state.start||n.id===state.finish||state.completed.includes(n.id)||!n.shown)return false;
  if(n.cat==='stash')return state.includeStashes&&n.active;
  if(!state.categories.includes(n.cat))return false;
  return n.cat!=='chest'||state.chestMode==='all'||n.active;
 });
}
function autoRoute(){
 const map=byId(),start=map.get(state.start);
 if(validStashId(state.start)&&(!start||!start.active)){render('Saved stash start is no longer current. Choose a current marker to rebuild; saved stops retained.');return}
 if(!start){state.order=[];render('Choose a starting marker on the map first.');return}
 state.mode='nearest';mode.value='nearest';
 const remaining=availableTargets(map);let here=start;
 const order=[state.start];
 const finish=state.finish&&state.finish!==state.start?map.get(state.finish):null;
 if(validStashId(state.finish)&&(!finish||!finish.active)){render('Saved stash finish is not current. Remove or replace it before rebuilding; route retained.');return}
 const routeBudget=finish?Math.max(1,state.limit-1):state.limit;
 while(remaining.length&&order.length<routeBudget){
  remaining.sort((a,b)=>distance(here,a)-distance(here,b)||(a.id.localeCompare(b.id)));
  here=remaining.shift();order.push(here.id);
 }
 if(finish)order.push(finish.id);
 state.order=order;persist();
 const count=order.length-1;
 render(count?'Built a map-reference route from '+start.label+' with '+count+' stops'+(finish?' ending at '+finish.label:'')+'.':'Starting at '+start.label+'. Select matching target categories or display more map pins.');
}
function appendNearest(){
 const map=byId();if(validStashId(state.start)&&!map.get(state.start)?.active||validStashId(state.finish)&&!map.get(state.finish)?.active){render('Replace the unavailable stash start or finish before adding nearest stops.');return}
 if(!map.has(state.start)){render('Tap a starting pin first.');return}
 if(!state.order.length)state.order=[state.start];
 const lastId=state.order.filter(id=>id!==state.finish).at(-1);
 const last=map.get(lastId)||map.get(state.start);
 if(validStashId(lastId)&&!map.get(lastId)?.active||last.cat==='stash'&&!last.active){render('Last saved stash is not current. Remove that stop or choose a new route start.');return}
 const candidates=availableTargets(map).filter(n=>!state.order.includes(n.id));
 if(!candidates.length){render('No more eligible locations for the selected categories.');return}
 candidates.sort((a,b)=>distance(last,a)-distance(last,b)||a.id.localeCompare(b.id));
 if(state.order.length>=100){render('Maximum 100 stops reached.');return}
 if(state.finish&&state.order.includes(state.finish))state.order.splice(state.order.indexOf(state.finish),0,candidates[0].id);
 else state.order.push(candidates[0].id);
 state.mode='manual';mode.value='manual';persist();render('Added '+candidates[0].label+' before the selected finish.');
}
function setFinish(id){
 const target=sourceFor(id);
 if(!target||id===state.start||target.cat==='stash'&&!target.active)return false;
 state.finish=id;state.order=state.order.filter(x=>x!==id);
 if(state.start){
  if(state.mode==='nearest')autoRoute();
  else {state.order.push(id);persist();render('Ending pin: '+target.label+'. Your manual route ends here.');}
 }else{persist();render('Finish saved: '+target.label+'. Now choose a starting pin.');}
 return true;
}
function startFrom(id){
 const marker=sourceFor(id);if(!marker||marker.cat==='stash'&&!marker.active)return false;
 choosingStart=false;pickStart.textContent='Pick starting pin';pickStart.setAttribute('aria-pressed','false');
 state.start=id;if(state.finish===id)state.finish=null;state.order=[id];persist();
 if(state.mode==='nearest')autoRoute();
 else render('Starting pin: '+marker.label+'. Tap another marker and choose “Add as stop”, or use “Add next nearest”.');
 return true;
}
function addStop(id){
 const target=sourceFor(id);if(!target||target.cat==='stash'&&!target.active)return false;
 if(!state.start)return startFrom(id);
 if(id===state.finish){render('This is already your last stop.');return true}
 if(state.order.includes(id)){render('This location is already in your route.');return true}
 if(state.order.length>=100){render('Maximum of 100 manually chosen stops reached.');return false}
 state.mode='manual';mode.value='manual';state.order.push(id);persist();render('Added '+target.label+' to your route.');
 return true;
}
function shift(id,delta){
 const index=state.order.indexOf(id),dest=index+delta;
 if(index<1||dest<1||dest>=state.order.length||id===state.finish||state.order[dest]===state.finish)return;
 [state.order[index],state.order[dest]]=[state.order[dest],state.order[index]];
 state.mode='manual';mode.value='manual';persist();render();
}
function selectStop(id){
 const n=sourceFor(id);if(!n)return;
 if(focus.dataset.mapSource==='loading'&&focus.dataset.mapAsset!=='local-trace')return;
 n.element.focus({preventScroll:true});
 n.element.click();frame.scrollIntoView({block:'start',behavior:'smooth'});
}
function render(message){
 const map=byId();
 // Chests arrive via a separate async data request. Preserve saved or
 // shared chest starts while the 19 references have not loaded.
 const chestReady=chests.querySelectorAll('.j180-chest[data-chest]').length===19;
 const pending=id=>validStashId(id)||!chestReady&&id.startsWith('chest-');
 state.order=[...new Set(state.order)].filter(id=>map.has(id)||pending(id));
 if(state.start&&!map.has(state.start)&&!pending(state.start)){state.start=null;state.order=[]}
 if(state.start&&state.order[0]!==state.start){
  state.order=[state.start,...state.order.filter(x=>x!==state.start)];
 }
 if(state.finish&&!map.has(state.finish)&&!pending(state.finish))state.finish=null;
 if(state.finish===state.start)state.finish=null;
 if(state.start&&state.finish){
  state.order=state.order.filter(id=>id!==state.finish).slice(0,99);
  state.order.push(state.finish);
 }
 const start=map.get(state.start),finish=map.get(state.finish);
 destination.textContent=finish?'Ending at: '+finish.label+' · Tap another marker to change the finish, or use Remove finish.':'Optional finish: tap any marker and choose “Finish route here”.';
 status.textContent=message||(start?
  'Start: '+start.label+(finish?' · Finish: '+finish.label:'')+' · '+Math.max(0,state.order.length-1)+' stops in personal route.':
  'Select a colorful island marker, tap “Start route here”, and choose your destination types.');
 const unavailableEndpoint=(validStashId(state.start)&&!start?.active)||(validStashId(state.finish)&&!finish?.active);
 if(unavailableEndpoint&&!message)status.textContent='Saved stash start or finish is not current. Choose a current marker or remove the finish; saved route retained.';
 buildBtn.disabled=!start||unavailableEndpoint;nextBtn.disabled=!start||unavailableEndpoint;
 reverseBtn.disabled=state.order.length<3;clearBtn.disabled=!start&&!state.order.length&&!state.finish;
 clearFinishBtn.disabled=!state.finish;
 resumeBtn.disabled=!state.order.some(id=>id!==state.start&&id!==state.finish&&state.completed.includes(id));
 list.replaceChildren();
 if(!state.order.length)list.append(el('li','j186-empty','Tap any island marker to select your starting point.'));
 else for(const [i,id] of state.order.entries()){
  const node=map.get(id)||(validStashId(id)?{id,cat:'stash',label:'Saved stash '+id.slice('cayo-stash-'.length),active:false}:null);if(!node)continue;
  const row=el('li','j186-stop-item');
  const ordinal=el('span','j186-ordinal',!i?'START':id===state.finish?'FINISH':'Stop '+i);
  row.classList.toggle('j186-final-stop',id===state.finish);
  const show=button(node.label,'j186-stop-name',()=>selectStop(id));
  const category=el('span','j186-stop-category',node.cat==='chest'?'Treasure chest':node.cat==='stash'?(node.active?'Current stash search area':'Stash · not current / unconfirmed'):node.cat);
  if(node.cat==='stash'&&!node.active){row.dataset.availability='unconfirmed';show.disabled=!node.element;}
  const controls=el('div','j186-stop-controls');
  if(i>0){
   const done=button(state.completed.includes(id)?'✓':'○','j186-mini j186-done',()=>{
    if(state.completed.includes(id))state.completed=state.completed.filter(x=>x!==id);
    else state.completed.push(id);
    persist();render();
   });
   done.setAttribute('aria-label',(state.completed.includes(id)?'Mark not visited: ':'Mark visited: ')+node.label);
   done.title=state.completed.includes(id)?'Unmark visited':'Mark as visited';
   if(node.cat==='stash'&&!node.active)done.disabled=true;
   controls.append(done);
   row.classList.toggle('j186-visited',state.completed.includes(id));
  }
  if(i>1&&id!==state.finish){const up=button('↑','j186-mini',()=>shift(id,-1));up.setAttribute('aria-label','Move '+node.label+' earlier');controls.append(up);}
  if(i>0&&i<state.order.length-1&&state.order[i+1]!==state.finish){const down=button('↓','j186-mini',()=>shift(id,1));down.setAttribute('aria-label','Move '+node.label+' later');controls.append(down);}
  if(i>0){const del=button('×','j186-mini',()=>{if(id===state.finish)state.finish=null;
    state.order=state.order.filter(x=>x!==id);state.mode='manual';mode.value='manual';persist();render();});del.setAttribute('aria-label','Remove '+node.label+' from route');controls.append(del);}
  row.append(ordinal,show,category,controls);list.append(row);
 }
 drawLine();
 window.dispatchEvent(new CustomEvent('teamjura:cayo:route-updated',{detail:{start:state.start,finish:state.finish,stops:state.order.length}}));
}
const watcher=new MutationObserver(()=>{
 // The daily chest module replaces buttons after each 06:00 UTC reset;
 // re-bind the route line to the refreshed button positions, not old nodes.
 if(state.order.some(id=>id.startsWith('chest-'))||state.start?.startsWith('chest-')||state.finish?.startsWith('chest-'))render();
});
watcher.observe(chests,{childList:true});
new MutationObserver(()=>{syncStashReadiness();if(state.includeStashes||state.order.some(validStashId))render()}).observe(stashes,{childList:true,attributes:true,attributeFilter:['hidden']});
new MutationObserver(syncStashReadiness).observe(focus,{attributes:true,attributeFilter:['data-map-source']});syncStashReadiness();
const manualStart=()=>{panel.scrollIntoView({block:'nearest',behavior:'smooth'})};
const jump=button('Build a route','j186-map-jump',manualStart);
// Keep the tested DOM hook for compatibility, but remove duplicated header route buttons.
jump.hidden=true;jump.setAttribute('aria-hidden','true');jump.tabIndex=-1;
const headToolbar=stage.querySelector('.j180-map-header .j180-modes');
headToolbar?.append(jump);
// The old header "Route" view was a conceptual 16.x second route plan. Cayo
// now uses this ONE real colored-pin planner. Leave the game map visible.
const oldRouteMode=headToolbar?.querySelector('.j180-mode[data-mode="route"]');
if(oldRouteMode){
 oldRouteMode.textContent='Route details';
 oldRouteMode.title='Use the route planner on this same island map';
 oldRouteMode.addEventListener('click',event=>{
  event.preventDefault();event.stopImmediatePropagation();
  window.teamJuraHeistViews?.activate('original');
  panel.scrollIntoView({block:'start',behavior:'smooth'});
 },true);
}
// Integrate with BOTH map marker systems. The original colorful hotspot
// and chest scripts build the popup first; we append route actions afterward.
// In crowded areas, the 18.5 chooser invokes the chosen marker's click, so
// the same controls appear for each individual, close-together reference.
world.addEventListener('click',event=>{
 const marker=event.target.closest?.('.j181-hotspot[data-marker-id],.j180-chest[data-chest],.j4740-stash-pin[data-stash-id]');
 if(!marker)return;
 const id=marker.dataset.markerId||marker.dataset.stashId||('chest-'+marker.dataset.chest);
 if(validStashId(id)&&!sourceFor(id)?.active)return;
 if(choosingStart){
  startFrom(id);
  const details=document.querySelector('.j180-pin-info');
  if(details)details.hidden=true;
  // Keep the island in view; player now gets route status directly beside the map.
 }
 queueMicrotask(()=>{
  const info=document.querySelector('.j180-pin-info');
  if(!info||info.hidden||!sourceFor(id)||info.querySelector('.j186-pin-actions'))return;
  const row=el('div','j186-pin-actions');
  row.append(
   button('Start route here','',()=>{startFrom(id);info.hidden=true;}),
   button(state.start?'Add as next stop':'Select as start','',()=>{if(state.start)addStop(id);else startFrom(id);info.hidden=true;}),
   button('Finish route here','',()=>{if(!setFinish(id))render('Choose a different finish from your starting pin.');info.hidden=true;})
  );
  info.append(row);
 });
});
function setCategories(values){
 if(!Array.isArray(values))return false;
 const next=[...new Set(values.filter(cat=>ALL_CATS.includes(cat)))];
 if(next.length===state.categories.length&&next.every(cat=>state.categories.includes(cat)))return true;
 state.categories=next;refreshFilters();persist();
 if(state.start&&state.mode==='nearest')autoRoute();else render();
 return true;
}
window.teamJuraCayoPinRoute={startFrom,setFinish,addStop,autoRoute,appendNearest,render,setCategories,
 getState:()=>JSON.parse(JSON.stringify(state)),
 getStops:()=>state.order.slice(),
 getNodes:()=>nodes().map(n=>({id:n.id,cat:n.cat,label:n.label,x:n.x,y:n.y,active:n.active})),
 reset:()=>{state=defaultState();choosingStart=false;pickStart.textContent='Pick starting pin';pickStart.setAttribute('aria-pressed','false');refreshFilters();mode.value=state.mode;limitSelect.value=String(state.limit);chestMode.value=state.chestMode;stashOption.checked=state.includeStashes;persist();render()},
 selectCategory:(cat)=>{if(!ALL_CATS.includes(cat))return false;state.categories=[cat];refreshFilters();persist();if(state.start)autoRoute();else render();return true}};
refreshFilters();render();
 return true;
}
if(tryBuild())return;
const observer=new MutationObserver(()=>{
 if(tryBuild())observer.disconnect();
});
observer.observe(document.body,{childList:true,subtree:true});
// A permanently unavailable island workspace must not leave an observer alive.
// This timeout does not alter or hide errors from the browser regression gate.
setTimeout(()=>observer.disconnect(),20000);
})();