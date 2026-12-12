/* Elario Forge collection hub. Read-only projection of existing local stores. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./atlas256-forge-geometry.js'):root?.JuraForge,typeof module==='object'&&module.exports?require('./atlas-forge-detailed-builds.js'):root?.ElarioDetailedBuilds);if(typeof module==='object'&&module.exports)module.exports=api;else if(root)api.start(root)})(typeof window==='undefined'?null:window,function(forge,detailed){'use strict';
const keys={detailed:detailed?.KEY||'elario-forge-detailed-builds-v1',v:'team-jura-atlas101-concept-presets-v1',vi:'team-jura-forge-vi-concept-presets-v1',garage:'team-jura-atlas93-garage-v1',owned:'team-jura-atlas90-collection-v1',story:'team-jura-forge-armory-story-v1',online:'team-jura-forge-armory-online-v1',viArmory:'team-jura-forge-armory-vi-v1'};
const viNames=Object.freeze(Object.fromEntries(Object.entries(forge?.viCatalog||{}).map(([id,row])=>[id,row.name])));
const worldNames={v:'GTA V / Online',vi:'GTA VI · Leonida',story:'GTA V Story',online:'GTA Online'};
const object=x=>x&&typeof x==='object'&&!Array.isArray(x);
const safeId=id=>typeof id==='string'&&/^[a-z0-9_-]{2,75}$/.test(id)&&!['__proto__','prototype','constructor'].includes(id);
const nice=id=>forge?.specialtyName?.(id)||id.replace(/_mk(\d+)/g,' Mk $1').replace(/[_-]/g,' ').replace(/([a-z])([0-9])/g,'$1 $2').replace(/\b[a-z]/g,c=>c.toUpperCase());
const label=(value,fallback)=>typeof value==='string'&&value.trim()?value.trim().slice(0,72):fallback;
const color=value=>typeof value==='string'&&/^#[a-f0-9]{6}$/i.test(value)?value:'#b99ad5';
const HANDOFF='team-jura-forge-private-handoff-v1';
function vehicleLink(world,id,variant){return './atlas-vehicle-configurator.html?'+(world==='vi'?'world=vi&':'')+'model='+encodeURIComponent(id)+(variant?'&source=collection':'')}
function modelOK(world,id){return safeId(id)&&(world==='vi'?Object.hasOwn(viNames,id):!id.startsWith('vi_'))}
/* Atlas 32.0: display-only descriptors. Nothing from the comparison enters URLs
 * or browser storage. The source builds remain owned by their original tools. */
const savedText=(value,allowed)=>typeof value==='string'&&allowed.includes(value)?value:'Not saved';
const themeName=value=>typeof value==='string'&&/^[a-z0-9_-]{1,36}$/.test(value)?value:'Not saved';
function summarize(world,model,kind,entry,name){
 const d=object(entry.design)?entry.design:{};
 return Object.freeze({
  key:world+':'+model+':'+kind+(kind==='named'?':'+name.toLocaleLowerCase():''),
  world,model,kind,title:name,modelName:world==='vi'?viNames[model]:nice(model),
  paint:color(entry.paint),
  body:savedText(entry.body,['auto','sports','truck','standard']),
  environment:themeName(d.environment),
  finish:savedText(d.finish,['metallic','satin','stealth']),
  accent:typeof d.accent==='string'&&/^#[a-f0-9]{6}$/i.test(d.accent)?d.accent.toLowerCase():'Not saved',
  stance:savedText(d.stance,['street','low','raised']),
  kit:savedText(d.kit,['clean','sport','track']),
  wheels:savedText(d.wheels,['classic','mesh','deepdish']),rim:savedText(d.rim,['silver','gold','black']),stripe:savedText(d.stripe,['none','single','dual']),livery:savedText(d.livery,['none','heritage','velocity','circuit','jura','fade']),liveryColor:typeof d.liveryColor==='string'&&/^#[a-f0-9]{6}$/i.test(d.liveryColor)?d.liveryColor.toLowerCase():'Not saved',
  lights:typeof d.lights==='boolean'?(d.lights?'On':'Off'):'Not saved'
 });
}
// Compare exact detailed settings only within the same model, world and variant.
const detailedLabels=Object.freeze({
 primary:'Primary paint',secondary:'Secondary paint',rim:'Rim color',
 primaryFinish:'Primary finish',secondaryFinish:'Secondary finish',rimFinish:'Rim finish',
 pattern:'Paint pattern',rimStyle:'Rim style',tireLettering:'Tire lettering',
 smokeColor:'Tire smoke color',headlampColor:'Headlamp color',headlampMode:'Headlamps',
 headlampIntensity:'Headlamp intensity',underglowColor:'Underglow color',underglowMode:'Underglow',
 underglowIntensity:'Underglow intensity',smokeDensity:'Smoke density',
 neonFront:'Front neon',neonRear:'Rear neon',neonLeft:'Left neon',neonRight:'Right neon'
});
function detailedValue(key,value){
 if(['headlampIntensity','underglowIntensity','smokeDensity'].includes(key))return value+'%';
 if(['neonFront','neonRear','neonLeft','neonRight'].includes(key))return value==='true'?'On':'Off';
 return value===''?'None':value;
}
function summarizeDetailed(world,item){
 return Object.freeze({key:'detailed:'+item.id,world,model:item.model,variant:item.variant,kind:'detailed',title:item.name,modelName:detailed.labelFor(item.world,item.model,item.variant),settings:Object.freeze({...item.settings})});
}
function canCompare(a,b){
 return !!(a&&b&&a.world===b.world&&a.model===b.model&&
  (a.kind==='detailed'||b.kind==='detailed'?a.kind==='detailed'&&b.kind==='detailed'&&a.variant===b.variant:true));
}
function compareFields(a,b){
 if(!canCompare(a,b)||a.key===b.key)return null;
 if(a.kind==='detailed')return detailed.fields.map(key=>[detailedLabels[key],key,detailedValue(key,a.settings[key]),detailedValue(key,b.settings[key])]);
 const fields=[['Body', 'body'],['Showroom environment','environment'],['Surface finish','finish'],['Accent','accent'],['Ride height','stance'],['Aero / deck styling','kit'],['Wheel design','wheels'],['Wheel finish','rim'],['Racing stripe','stripe'],['Original livery','livery'],['Livery RGB','liveryColor'],['Concept lighting','lights']];
 return [['Paint','paint',a.paint,b.paint],...fields.map(([label,key])=>[label,key,a[key],b[key]])]
  .filter(([label,key,left,right])=>label==='Paint'||left!=='Not saved'||right!=='Not saved');
}

function collect(stores,weaponNames={}){
 const rows=[];
 // Detailed builds are projections of the same authoritative device-local store.
 // Do not synthesize legacy geometry or imply in-game ownership.
 if(stores.detailed&&detailed){
  try{for(const item of detailed.decode(stores.detailed).builds){
   const world=item.world==='v-online'?'v':item.world==='v-story'?'story':'vi';
   rows.push({world,kind:'vehicle',model:item.model,title:item.name,subtitle:detailed.labelFor(item.world,item.model,item.variant),detail:'Saved detailed build · '+(item.property?.name||'Unassigned'),paint:item.settings.primary,compare:summarizeDetailed(world,item),detailedId:item.id,detailedIdentity:{world:item.world,model:item.model,variant:item.variant},href:'./atlas-vehicle-configurator.html?'+(world==='vi'?'world=vi&':world==='story'?'world=story&':'')+'model='+encodeURIComponent(item.model)+'&variant='+encodeURIComponent(item.variant)+'&source=collection#vehicle-showroom'});
  }}catch{/* Preserve unreadable source; browser reports a separate recovery message. */}
 }
 for(const world of ['v','vi']){
  const data=stores[world];if(!object(data)||data.schema!==1)continue;
  for(const [kind,source] of [['primary',data.builds],['named',data.variants]]){
   if(!object(source))continue;
   for(const [id,raw] of Object.entries(source)){
    if(!modelOK(world,id))continue;
    const entries=kind==='named'?(Array.isArray(raw)?raw.slice(0,8):[]):[raw],seen=new Set();
    for(const entry of entries){if(!object(entry)||entry.model!==id||!/^#[a-f0-9]{6}$/i.test(entry.paint||''))continue;const name=label(entry.name,kind==='primary'?'Primary design':'');if(!name||seen.has(name.toLowerCase()))continue;seen.add(name.toLowerCase());rows.push({world,kind:'vehicle',model:id,title:name,subtitle:world==='vi'?viNames[id]:nice(id),detail:kind==='primary'?'Primary design':'Named build',paint:color(entry.paint),href:vehicleLink(world,id,kind==='named'?name:''),privateVariant:kind==='named'?{world,model:id,name}:null,preview:{body:entry.body,design:object(entry.design)?entry.design:{}},compare:summarize(world,id,kind,entry,name)})}
   }
  }
 }
 const garage=stores.garage,owned=stores.owned;
 const ownedMarks=object(owned)&&owned.schema===1&&object(owned.owned)?owned.owned:{};
 const savedVehicles=object(garage)&&(garage.schema===1||garage.schema===undefined)&&object(garage.vehicles)?garage.vehicles:{};
 // Ownership and a saved Garage idea are independent. Show a saved concept even
 // when the visitor has not purchased/marked the model in GTA Online.
 const hasGarageBuild=v=>object(v)&&!!(
  v.note||v.plate||v.studioName||v.studioBody||v.garage||v.favorite||
  v.paint&&v.paint!=='Graphite'||v.secondary&&v.secondary!=='Midnight'||
  object(v.studioDesign)&&Object.keys(v.studioDesign).length
 );
 const garageIds=new Set(Object.keys(savedVehicles));
 for(const [key,mark] of Object.entries(ownedMarks)){
  if(mark===true&&key.startsWith('vehicles5:'))garageIds.add(key.slice('vehicles5:'.length));
 }
 for(const id of garageIds){
  if(!modelOK('v',id))continue;
  const meta=object(savedVehicles[id])?savedVehicles[id]:null;
  const isOwned=ownedMarks['vehicles5:'+id]===true;
  const isSaved=hasGarageBuild(meta);
  if(!isOwned&&!isSaved)continue;
  rows.push({world:'v',kind:'garage',model:id,
   owned:isOwned,savedDesign:isSaved,title:label(meta?.studioName,nice(id)),
   subtitle:label(meta?.garage,'Unassigned'),
   detail:isSaved?(isOwned?'Saved Garage build · marked owned':'Saved Garage build · not marked owned'):'Marked owned in My Garage',
   paint:color(meta?.paint),href:'./atlas93-garage.html?addModel='+encodeURIComponent(id)});
 }
 for(const [key,mark] of Object.entries(ownedMarks)){
  if(mark!==true)continue;
  if(key.startsWith('vehicles5-story:')){const id=key.slice('vehicles5-story:'.length);if(!modelOK('v',id))continue;rows.push({world:'story',kind:'garage',owned:true,savedDesign:false,model:id,title:nice(id),subtitle:'Story collection',detail:'Marked collected · Story',paint:color(null),href:'./atlas90-vehicles5.html?world=story&q='+encodeURIComponent(id)})}
  else if(key.startsWith('vehicles6:')){const catalogId=key.slice('vehicles6:'.length);if(!safeId(catalogId))continue;const id=forge?.viModelFromOwnership?.(key);rows.push({world:'vi',kind:'garage',owned:true,savedDesign:false,model:id||catalogId,title:id?viNames[id]:nice(catalogId),subtitle:'Leonida collection',detail:'Marked owned in My Garage VI',paint:color(null),href:id?vehicleLink('vi',id):'./atlas90-vehicles6.html?q='+encodeURIComponent(nice(catalogId))})}
 }
 for(const [world,store] of [['story',stores.story],['online',stores.online],['vi',stores.viArmory]]){
  if(!object(store)||store.schema!==1||!Array.isArray(store.items))continue;
  for(const id of [...new Set(store.items)].slice(0,8)){
   if(!safeId(id)||(world==='vi'&&!Object.hasOwn(weaponNames,id)))continue;
   const style=object(store.styles)&&Object.hasOwn(store.styles,id)?store.styles[id]:null;
   rows.push({world,kind:'armory',model:id,title:label(style?.label,world==='vi'?weaponNames[id]:nice(id)),subtitle:world==='vi'?weaponNames[id]:nice(id),detail:label(store.name,'Private exhibition'),paint:'#d8a66d',href:world==='vi'?'./atlas90-weapons6.html#forgeArmory':'./atlas90-weapons.html?world='+world+'#forgeArmory'});
  }
 }
 return rows;
}
function featuredPreview(w,d,refresh){
 const el=id=>d.getElementById('fc-'+id),root=el('preview');
 if(!root||!detailed)return;
 const select=el('build'),stage=el('scene'),status=el('state'),note=el('transfer');
 let builds=[],started=false,timer,watch;
 function list(){
  const id=select.value;
  try{builds=detailed.read(w.localStorage).builds}
  catch{note.textContent='Browser storage unavailable or unreadable. Your saved data was left alone.';return}
  select.options.length=1;
  for(const b of builds)select.add(new w.Option(b.name+' · '+detailed.labelFor(b.world,b.model,b.variant),b.id));
  if(builds.some(b=>b.id===id))select.value=id;
  el('export').disabled=!builds.length;
 }
 function preview(){
  started=true;watch?.disconnect();w.clearTimeout(timer);
  const b=builds.find(x=>x.id===select.value);
  const identity=b||{world:'v-online',model:'banshee',variant:'standard'};
  el('full').href=w.ElarioDetailedViewerRoutes.routeFor(identity);
  const frame=d.createElement('iframe');
  frame.title='Banshee interactive preview';
  frame.style.cssText='display:block;width:100%;height:clamp(480px,76vh,750px);border:0;border-radius:12px';
  status.textContent='Loading 3D preview…';
  function fail(){
   if(!frame.isConnected)return;
   watch?.disconnect();w.clearTimeout(timer);frame.remove();
   status.textContent='3D preview unavailable. Reload or use the full workshop links below.';
  }
  frame.addEventListener('error',fail);
  frame.addEventListener('load',()=>{
   if(!frame.isConnected)return;
   try{
    const doc=frame.contentDocument,scene=doc.getElementById('stage');
    if(!scene)return fail();
    function check(){
     if(!frame.isConnected||scene.dataset.ready==='error')return fail();
     if(scene.dataset.ready!=='true')return;
     watch.disconnect();w.clearTimeout(timer);
     try{
      if(b)detailed.restore(doc,b.settings);
      scene.querySelector('canvas')?.addEventListener('webglcontextlost',fail,{once:true});
      status.textContent=(b?b.name:'Banshee')+' · shared fan model';
     }catch{fail()}
    }
    watch=new w.MutationObserver(check);watch.observe(scene,{attributes:true,attributeFilter:['data-ready']});check();
   }catch{fail()}
  });
  frame.src='./assets/forge/banshee-dec02/index.html?variant='+encodeURIComponent(identity.variant);
  stage.replaceChildren(frame);
  timer=w.setTimeout(()=>{if(frame.isConnected)status.textContent='Still loading. You can retry or open the full workshop.'},35000);
 }
 select.onchange=preview;el('retry').onclick=preview;
 el('full').onclick=()=>{const b=builds.find(x=>x.id===select.value);if(b)try{const {id,world,model,variant}=b;w.sessionStorage.setItem('elario-detailed-build-handoff-v1',JSON.stringify({id,world,model,variant}))}catch{note.textContent='Open your saved design in the workshop.'}};
 el('export').onclick=()=>{
  try{const data=detailed.read(w.localStorage);if(!data.builds.length)return;
   const a=d.createElement('a'),url=w.URL.createObjectURL(new w.Blob([JSON.stringify(data)],{type:'application/json'}));
   a.href=url;a.download='FORGE-Banshee-builds.json';root.append(a);a.click();a.remove();w.setTimeout(()=>w.URL.revokeObjectURL(url),60000);
  }catch{note.textContent='Could not export builds. Existing saves were left alone.'}
 };
 el('import').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;e.target.value='';
  try{
   if(file.size>4000000)throw Error();
   const payload=detailed.decode(await file.text());if(!payload.builds.length)throw Error();
   const before=detailed.read(w.localStorage).builds.length;
   const added=detailed.importBackup(w.localStorage,payload).builds.length-before;
   note.textContent=added+' added · '+(payload.builds.length-added)+' duplicates skipped.';
  }catch{note.textContent='Import failed. Check the file and available browser storage.';return}
  list();refresh();
 };
 list();w.addEventListener('pageshow',list);
 if(w.IntersectionObserver){const observer=new w.IntersectionObserver(entries=>{if(entries.some(x=>x.isIntersecting)){observer.disconnect();if(!started)preview()}});observer.observe(root)}else preview();
}

function start(w){const d=w.document;async function init(){
 const root=d.getElementById('forgeCollectionRows');if(!root)return;
 const make=(tag,txt,cls)=>{const n=d.createElement(tag);if(txt!==undefined)n.textContent=txt;if(cls)n.className=cls;return n};
 const search=d.getElementById('forgeCollectionSearch'),world=d.getElementById('forgeCollectionWorld'),kind=d.getElementById('forgeCollectionKind'),count=d.getElementById('forgeCollectionCount');
 const params=new URL(w.location.href).searchParams;
 if([...world.options].some(o=>o.value===params.get('world')))world.value=params.get('world');
 if([...kind.options].some(o=>o.value===params.get('kind')))kind.value=params.get('kind');
 let names={},rows=[],unavailable=false,referenceUnavailable=false,referenceLoading=false,hiddenArmory=0,selected=[],comparisonHint='';
 const preview=make('section',undefined,'fc-live-preview');preview.hidden=true;
 const previewTitle=make('h3','Saved vehicle build'),previewNote=make('p','Review recorded workshop choices for this vehicle. Open Forge Workshop to edit and save.'),previewClose=make('button','Close build preview'),previewHost=make('div');
 previewClose.type='button';preview.append(previewTitle,previewNote,previewClose,previewHost);root.before(preview);
 let previewTrigger=null;
 function closePreview(restoreFocus=false){w.TeamJuraGarage3D?.dispose();previewHost.replaceChildren();preview.hidden=true;if(restoreFocus&&previewTrigger?.isConnected)previewTrigger.focus();previewTrigger=null}
 previewClose.onclick=()=>closePreview(true);
 function previewType(row){
  if(!row.preview||!w.JuraForge?.modelProfile)return null;
  const types=['Sports concept','Touring concept','Pickup / Truck','Boat / Watercraft concept'];
  const original=types.find(type=>w.JuraForge.modelProfile(type,row.model));
  if(!original)return null;
  if(original.includes('Watercraft'))return original;
  const chosen={sports:'Sports concept',standard:'Touring concept',truck:'Pickup / Truck'}[row.preview.body];
  return chosen||original;
 }
 function openPreview(row,button,type){
  closePreview();previewTrigger=button;previewTitle.textContent=row.title+' · '+row.subtitle;preview.hidden=false;
  w.TeamJuraGarage3D.mountReference(previewHost,{name:row.subtitle,model:row.model,type,paint:row.paint,design:row.preview.design,readOnly:true});
  previewClose.focus();preview.scrollIntoView({block:'nearest',behavior:'auto'});
 }
 const comparePanel=d.getElementById('forgeComparePanel'),compareStatus=d.getElementById('forgeCompareStatus'),compareBody=d.getElementById('forgeCompareBody'),compareClear=d.getElementById('forgeCompareClear');
 const read=key=>{try{return JSON.parse(w.localStorage.getItem(key)||'null')}catch{unavailable=true;return null}};
 const refreshButton=d.getElementById('forgeCollectionRefresh'),clear=d.getElementById('forgeCollectionClear');
 async function loadReferences(){if(referenceLoading)return;referenceLoading=true;refreshButton.disabled=true;try{const res=await w.fetch('./data/atlas192-vi-weapons.json',{cache:'no-cache'});if(!res.ok)throw Error('Catalog unavailable');const data=await res.json();if(data.scope!=='vi'||data.kind!=='weapon'||!Array.isArray(data.records)||!data.records.length)throw Error('Invalid catalog');const next=Object.create(null);for(const item of data.records)if(safeId(item.id)&&typeof item.name==='string'&&item.name.trim())next[item.id]=item.name;if(!Object.keys(next).length)throw Error('Empty catalog');names=next;referenceUnavailable=false}catch{referenceUnavailable=true}finally{referenceLoading=false;refreshButton.disabled=false;refresh()}}

 function drawComparison(){
  const active=selected.map(key=>rows.find(x=>x.compare?.key===key)?.compare).filter(Boolean);
  selected=active.map(x=>x.key);
  comparePanel.hidden=active.length===0;
  compareBody.replaceChildren();
  compareClear.disabled=active.length===0;
  if(!active.length){compareStatus.textContent='Choose two saved Forge designs for the same model, world and compatible variant to compare their recorded settings.';return}
  if(active.length===1){
   compareStatus.textContent='1 of 2 designs selected · '+active[0].modelName+'. Choose another saved design of this model.';
   compareBody.append(make('p','Only saved fields are compared; missing values are never invented.'));
   return;
  }
  const fields=compareFields(active[0],active[1]);
  if(!fields){selected=[active[1].key];drawComparison();return}
  compareStatus.textContent='Comparing 2 local designs for '+active[0].modelName+' · '+worldNames[active[0].world]+'. No save data was changed.';
  const scroll=make('div',undefined,'fc-compare-scroll'),table=make('table',undefined,'fc-compare-table'),thead=make('thead'),heading=make('tr');
  for(const value of ['Recorded setting',active[0].title,active[1].title]){
   const th=make('th',value);th.scope='col';heading.append(th)
  }
  thead.append(heading);table.append(thead);
  const body=make('tbody');
  for(const [name,key,left,right] of fields){
   const tr=make('tr'),head=make('th',name);head.scope='row';tr.append(head);
   for(const value of [left,right]){
    const cell=make('td');
    if(['paint','accent','liveryColor','primary','secondary','rim','smokeColor','headlampColor','underglowColor'].includes(key)&&/^#[0-9a-f]{6}$/i.test(value)){
     const chip=make('span',undefined,'fc-mini-paint');chip.style.setProperty('--fc-paint',value);chip.setAttribute('aria-hidden','true');cell.append(chip);
    }
    cell.append(make('span',value));tr.append(cell);
   }
   body.append(tr);
  }
  table.append(body);scroll.append(table);compareBody.append(scroll);
 }
 function render(){
  const term=search.value.trim().toLowerCase();
  const matches=rows.filter(x=>(world.value==='all'||x.world===world.value)&&(kind.value==='all'||kind.value==='owned'&&x.kind==='garage'&&x.owned===true||kind.value==='designs'&&(x.kind==='vehicle'||x.kind==='garage'&&x.savedDesign===true)||x.kind===kind.value)&&(!term||[x.title,x.subtitle,x.detail,x.model].join(' ').toLowerCase().includes(term)));
  matches.sort((a,b)=>(a.kind==='vehicle'?a.subtitle:a.title).localeCompare(b.kind==='vehicle'?b.subtitle:b.title,undefined,{numeric:true,sensitivity:'base'})||a.title.localeCompare(b.title)||a.world.localeCompare(b.world));
  count.textContent=matches.length+' of '+rows.length+' saved entries'+(unavailable?' · Some local data unavailable':'')+(hiddenArmory?' · '+hiddenArmory+' VI Armory reference(s) not displayed; '+(referenceUnavailable?'catalog unavailable. Refresh to retry.':'identity not found in catalog.')+' Your local saves have not been changed.':'');
  clear.disabled=world.value==='all'&&kind.value==='all'&&!term;
  closePreview();root.replaceChildren();
  for(const row of matches){
   const card=make('article',undefined,'fc-entry'),swatch=make('span',undefined,'fc-swatch');
   swatch.style.setProperty('--fc-paint',row.paint);swatch.setAttribute('aria-hidden','true');
   card.append(swatch,make('p',worldNames[row.world]+' · '+row.detail,'eyebrow'),make('h3',row.title),make('p',row.subtitle));
   const a=make('a','Open in '+(row.kind==='armory'?'Armory':row.kind==='garage'?(row.world==='vi'?'vehicle collection':row.world==='story'?'Story collection':'Garage management'):'Forge Studio'));a.href=row.href;
   if(row.privateVariant){
    a.addEventListener('click',event=>{
     try{w.sessionStorage.setItem(HANDOFF,JSON.stringify(row.privateVariant))}
     catch{
      event.preventDefault();
      count.textContent='Private browser handoff unavailable. Open Forge Studio and load the named design manually; your saved builds are unchanged.';
     }
    });
   }
   if(row.detailedId){
    const details=make('details');details.append(make('summary','Review all 21 saved settings'));
    const values=make('dl');for(const key of detailed.fields){values.append(make('dt',detailedLabels[key]),make('dd',detailedValue(key,row.compare.settings[key])))}
    details.append(values);card.append(details);
    // Do not route a detailed save to a non-interactive legacy fallback.
    const route=w.ElarioDetailedViewerRoutes?.routeFor?.(row.detailedIdentity);
    if(!route){
     a.removeAttribute('href');a.setAttribute('aria-disabled','true');
     a.textContent='Detailed viewer pending';
     card.append(make('p','Full build retained · matching interactive viewer pending.'));
    }else{
    a.href=route;
    a.addEventListener('click',event=>{
     try{w.sessionStorage.setItem('elario-detailed-build-handoff-v1',JSON.stringify({id:row.detailedId,...row.detailedIdentity}))}
     catch{event.preventDefault();count.textContent='Saved build handoff blocked; original device save unchanged.'}
    });
    }
   }
   card.append(a);
   // Only exact mapped model identities may open a workshop. Story ownership
   // must not be silently relabeled as GTA Online ownership.
   if(row.kind==='garage'&&row.owned===true&&(row.world==='v'||row.world==='vi'&&modelOK('vi',row.model))){
    const workshop=make('a','Customize in FORGE','fc-workshop-link');
    workshop.href=vehicleLink(row.world,row.model)+(row.world==='vi'?'&source=garage':'&source=garage');
    workshop.setAttribute('aria-label','Customize '+row.title+' in FORGE');
    card.append(workshop);
   }
   const type=previewType(row);
   if(row.preview&&w.TeamJuraGarage3D?.mountReference){const live=make('button','Review saved build','fc-live-model');live.type='button';live.onclick=()=>openPreview(row,live,type);card.append(live)}
   if(row.compare){
    const chosen=selected.includes(row.compare.key);
    const button=make('button',chosen?'Remove from comparison':'Compare saved design','fc-compare-toggle');
    button.type='button';button.setAttribute('aria-pressed',String(chosen));
    button.setAttribute('aria-label',(chosen?'Remove ':'Compare ')+row.title+' · '+row.compare.modelName);
    button.addEventListener('click',()=>{
     const key=row.compare.key;
     if(selected.includes(key))selected=selected.filter(x=>x!==key);
     else{
      const previous=rows.find(x=>x.compare?.key===selected[0])?.compare;
      if(previous&&!canCompare(previous,row.compare)){
       selected=[key];comparisonHint='Comparison is restricted to the same vehicle, world and compatible build type/variant. ';
      }else if(selected.length>=2)selected=[selected[1],key];
      else selected.push(key);
     }
     render();
     if(comparisonHint){compareStatus.textContent=comparisonHint+compareStatus.textContent;comparisonHint=''}
    });
    card.append(button);
   }
   root.append(card);
  }
  if(!matches.length)root.append(make('p',hiddenArmory?'No matching readable entries. Some VI Armory references are unavailable; your existing saves are preserved.':rows.length?'No saved entries match these filters.':'Your collection is ready. Save a vehicle concept or display a virtual item in Armory to see it here.','fc-empty'));
  drawComparison();
 }
 function refresh(){unavailable=false;const stores={};for(const [name,key] of Object.entries(keys))stores[name]=read(key);hiddenArmory=object(stores.viArmory)&&stores.viArmory.schema===1&&Array.isArray(stores.viArmory.items)?[...new Set(stores.viArmory.items)].slice(0,8).filter(id=>safeId(id)&&!Object.hasOwn(names,id)).length:0;if(stores.detailed&&detailed)try{detailed.decode(stores.detailed)}catch{unavailable=true}rows=collect(stores,names);render()}
 compareClear.addEventListener('click',()=>{selected=[];render();compareStatus.textContent='Comparison cleared. Your stored designs were not changed.'});
 for(const link of d.querySelectorAll('[data-fc-view]'))link.addEventListener('click',()=>{world.value='all';kind.value=link.dataset.fcView;search.value='';render();kind.focus({preventScroll:true})});
 search.addEventListener('input',render);world.addEventListener('change',render);kind.addEventListener('change',render);refreshButton.addEventListener('click',loadReferences);clear.addEventListener('click',()=>{search.value='';world.value='all';kind.value='all';render();search.focus()});w.addEventListener('storage',e=>{if(!e.key||Object.values(keys).includes(e.key))refresh()});w.addEventListener('pageshow',refresh);featuredPreview(w,d,refresh);await loadReferences();
 }if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init()}
return Object.freeze({collect,compareFields,vehicleLink,keys,start});
});
