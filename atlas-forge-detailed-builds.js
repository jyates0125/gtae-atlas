/* Elario detailed-model build storage. Independent of renderer and game ownership.
 * Exact settings are retained, not translated into legacy concept geometry.
 * One authoritative store for detailed builds; no writes to existing guest keys. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else if(root)root.ElarioDetailedBuilds=api})(typeof window==='undefined'?null:window,function(){'use strict';
const KEY='elario-forge-detailed-builds-v1',SCHEMA=1,LIMIT=500;
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=(x,n)=>typeof x==='string'&&x.trim()&&x.trim().length<=n?x.trim():null;
const color=x=>typeof x==='string'&&/^#[0-9a-f]{6}$/i.test(x);
const identity=Object.freeze({'v-story':Object.freeze({banshee:Object.freeze(['standard'])}),'v-online':Object.freeze({banshee:Object.freeze(['standard','hsw']),banshee2:Object.freeze(['900r']),banshee3:Object.freeze(['standard','hsw'])}),'vi':Object.freeze({vi_banshee:Object.freeze(['standard'])})});
const modelOK=(world,model,variant)=>Object.hasOwn(identity,world)&&Object.hasOwn(identity[world],model)&&(variant===undefined||identity[world][model].includes(variant));
const fields=Object.freeze(['primary','secondary','rim','primaryFinish','secondaryFinish','rimFinish','pattern','rimStyle','tireLettering','smokeColor','headlampColor','headlampMode','headlampIntensity','underglowColor','underglowMode','underglowIntensity','smokeDensity','neonFront','neonRear','neonLeft','neonRight']);
const colors=['primary','secondary','rim','smokeColor','headlampColor','underglowColor'];
const finishes=['primaryFinish','secondaryFinish','rimFinish'];
const levels=['headlampIntensity','underglowIntensity','smokeDensity'];
const zones=['neonFront','neonRear','neonLeft','neonRight'];
const validId=x=>typeof x==='string'&&/^[a-z0-9][a-z0-9_-]{7,79}$/.test(x)&&!['constructor','prototype','__proto__'].includes(x);
const timestamp=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(x)&&!Number.isNaN(Date.parse(x));
function settings(s){
 if(!plain(s)||fields.some(k=>!Object.hasOwn(s,k))||!colors.every(k=>color(s[k]))||
    !finishes.every(k=>['solid','metallic','satin','matte'].includes(s[k]))||
    !['none','twin'].includes(s.pattern)||!['original','alternate'].includes(s.rimStyle)||
    typeof s.tireLettering!=='string'||!/^[A-Za-z0-9 .-]{0,16}$/.test(s.tireLettering)||
    !['headlampMode','underglowMode'].every(k=>['on','off'].includes(s[k]))||
    !levels.every(k=>typeof s[k]==='string'&&/^\d{1,3}$/.test(s[k])&&Number(s[k])<=100)||
    !zones.every(k=>['true','false'].includes(s[k])))throw Error('Invalid detailed customization');
 return Object.fromEntries(fields.map(k=>[k,colors.includes(k)?s[k].toLowerCase():s[k]]));
}
function property(p,world){
 if(p===null||p===undefined)return null;
 if(!plain(p)||p.world!==world||!text(p.id,100)||!text(p.name,72))throw Error('Invalid or cross-world garage assignment');
 return {world,id:p.id.trim(),name:p.name.trim()};
}
function record(x){
 if(!plain(x)||!validId(x.id)||!modelOK(x.world,x.model,x.variant)||typeof x.variant!=='string'||!text(x.name,72)||x.renderer!=='banshee-detailed-v1'||!timestamp(x.createdAt)||!timestamp(x.updatedAt))throw Error('Invalid detailed build record');
 return {id:x.id,world:x.world,model:x.model,variant:x.variant,name:x.name.trim(),renderer:x.renderer,settings:settings(x.settings),property:property(x.property,x.world),createdAt:x.createdAt,updatedAt:x.updatedAt};
}
function decode(raw){
 if(raw===null)return {schema:SCHEMA,builds:[]};
 const obj=typeof raw==='string'?JSON.parse(raw):raw;
 if(!plain(obj)||obj.schema!==SCHEMA||!Array.isArray(obj.builds)||obj.builds.length>LIMIT)throw Error('Invalid detailed build store; export existing bytes before recovery');
 const builds=obj.builds.map(record);
 if(new Set(builds.map(x=>x.id)).size!==builds.length||new Set(builds.map(x=>JSON.stringify([x.world,x.model,x.variant,x.name.toLowerCase()]))).size!==builds.length)throw Error('Duplicate detailed builds');
 return {schema:SCHEMA,builds};
}
function read(store){return decode(store.getItem(KEY))}
function commit(store,mutate){
 const raw=store.getItem(KEY),current=decode(raw),next=decode(mutate(current));
 if(store.getItem(KEY)!==raw)throw Error('A newer save arrived; retry');
 store.setItem(KEY,JSON.stringify(next));return next;
}
function saveNew(store,input,id,now=new Date().toISOString()){
 const entry=record({...input,id,renderer:'banshee-detailed-v1',createdAt:now,updatedAt:now});
 return commit(store,s=>({schema:SCHEMA,builds:[...s.builds,entry]}));
}
function edit(store,id,expectedUpdatedAt,patch,now=new Date().toISOString()){
 if(!plain(patch)||Object.keys(patch).some(k=>!['name','settings','property'].includes(k)))throw Error('Build identity cannot be changed');
 return commit(store,s=>{
  const existing=s.builds.find(x=>x.id===id);
  if(!existing||existing.updatedAt!==expectedUpdatedAt)throw Error('Build changed or missing; reopen before saving');
  return {schema:SCHEMA,builds:s.builds.map(x=>x.id===id?record({...x,...patch,updatedAt:now}):x)};
 });
}
function remove(store,id,expectedUpdatedAt){
 return commit(store,s=>{
  if(!s.builds.some(x=>x.id===id&&x.updatedAt===expectedUpdatedAt))throw Error('Build changed or missing');
  return {schema:SCHEMA,builds:s.builds.filter(x=>x.id!==id)};
 });
}
function importBackup(store,payload){
 const incoming=decode(payload);
 return commit(store,s=>{
  const ids=new Set(s.builds.map(x=>x.id)),names=new Set(s.builds.map(x=>JSON.stringify([x.world,x.model,x.variant,x.name.toLowerCase()])));
  const additions=incoming.builds.filter(x=>!ids.has(x.id)&&!names.has(JSON.stringify([x.world,x.model,x.variant,x.name.toLowerCase()])));
  return {schema:SCHEMA,builds:[...s.builds,...additions]};
 });
}
function list(store,world,model,variant){return read(store).builds.filter(x=>(!world||x.world===world)&&(!model||x.model===model)&&(!variant||x.variant===variant))}
// Public renderer adapter: reads the actual accepted viewer controls, not legacy concept fields.
function capture(document){
 const entries=fields.map(id=>{const el=document.getElementById(id);if(!el)throw Error('Missing customization control '+id);return [id,el.type==='checkbox'?String(el.checked):el.value]});
 return settings(Object.fromEntries(entries));
}
function restore(document,input){
 const state=settings(input);
 const elements=fields.map(id=>{const el=document.getElementById(id);if(!el)throw Error('Missing customization control '+id);return [id,el]});
 for(const [id,el] of elements){if(el.type==='checkbox')el.checked=state[id]==='true';else el.value=state[id]}
 // The smoke input synchronizes both tire presets and shared color controls,
 // then applies the complete state in a single render.
 const final=elements.find(([id])=>id==='smokeColor')[1];
 final.dispatchEvent(new document.defaultView.Event('input',{bubbles:true}));
 return capture(document);
}
function labelFor(world,model,variant){
 if(!modelOK(world,model,variant))throw Error('Unknown vehicle variant');
 return model==='banshee2'?'Bravado Banshee 900R':model==='banshee3'?'Bravado Banshee GTS'+(variant==='hsw'?' · HSW':''):'Bravado Banshee'+(variant==='hsw'?' · HSW':'');
}
// Bind the named-build editor only to a ready, model-specific viewer.
// The caller supplies the approved game identity and property choices.
function mountWorkshop({document,host,store,world,model,variant,properties=[],planningProperties=[],initialId=null,newId=()=>document.defaultView.crypto.randomUUID()}){
 if(!host||!modelOK(world,model,variant)||typeof variant!=='string')throw Error('Unknown workshop identity');
 capture(document);
 const make=(tag,txt)=>{const e=document.createElement(tag);if(txt!==undefined)e.textContent=txt;return e};
 const status=make('p');status.setAttribute('role','status');
 const name=make('input');name.maxLength=72;name.placeholder='Name your build';
 const names=make('select'),garage=make('select');
 const option=(value,label)=>{const e=make('option',label);e.value=value;return e};
 const choices=new Map(),planned=new Set();
 for(const raw of properties){const p=property(raw,world);if(p&&!choices.has(p.id))choices.set(p.id,p)}
 for(const raw of planningProperties){const p=property(raw,world);if(p&&!choices.has(p.id)){choices.set(p.id,p);planned.add(p.id)}}
 let active=null;
 function refreshProperties(selected){garage.replaceChildren(option('','Unassigned'));for(const p of choices.values())garage.append(option(p.id,p.name+(planned.has(p.id)?' · planned / not marked owned':'')));if(selected&&!choices.has(selected.id)){choices.set(selected.id,selected);garage.append(option(selected.id,selected.name))}garage.value=selected?.id||''}
 function refreshNames(id=''){names.replaceChildren(option('','Choose a saved build'));for(const item of list(store,world,model,variant))names.append(option(item.id,item.name));names.value=id}
 function load(id){const item=list(store,world,model,variant).find(x=>x.id===id);if(!item)throw Error('Saved build not found in this vehicle');restore(document,item.settings);active=item;name.value=item.name;refreshProperties(item.property);refreshNames(item.id);status.textContent='Loaded '+item.name+'; all customization restored.'}
 const button=(label,fn)=>{const e=make('button',label);e.type='button';e.onclick=()=>{try{fn()}catch(err){status.textContent=String(err.message||err)+'; existing saved builds were not intentionally changed.'}};return e};
 function labeled(label,el){const e=make('label',label);e.append(el);return e}
 function selectedProperty(){return garage.value?choices.get(garage.value):null}
 const save=button('Save new build',()=>{const id=newId();saveNew(store,{world,model,variant,name:name.value,settings:capture(document),property:selectedProperty()},id);active=list(store,world,model,variant).find(x=>x.id===id);refreshNames(id);status.textContent='Saved to My Garage on this device.'});
 const update=button('Update selected build',()=>{if(!active||names.value!==active.id)throw Error('Load a saved build first');edit(store,active.id,active.updatedAt,{name:name.value,settings:capture(document),property:selectedProperty()});active=list(store,world,model,variant).find(x=>x.id===active.id);refreshNames(active.id);status.textContent='Updated this build in My Garage.'});
 const open=button('Load selected build',()=>load(names.value));
 names.onchange=()=>{if(names.value)open.click()};
 host.replaceChildren(make('h3','My Garage · '+labelFor(world,model,variant)),labeled('Build name',name),labeled('Garage property',garage),make('small',world==='vi'?'Choose an owned or planned garage. Assignment is local and does not mark a property owned.':'Choose a garage to park this local build.'),labeled('Saved builds',names),save,open,update,status);
 refreshProperties(null);refreshNames();
 const latest=list(store,world,model,variant).slice().sort((a,b)=>b.updatedAt.localeCompare(a.updatedAt))[0];
 const appearanceKey='elario-forge-appearance-v1:'+world+':'+model+':'+variant;
 const defaults={banshee:'#2062bd',banshee2:'#ffae21',banshee3:'#e32239',vi_banshee:'#6231a8'};
 let restoring=false;
 function remember(){
  if(restoring)return;
  try{store.setItem(appearanceKey,JSON.stringify({settings:capture(document),buildId:active?.id||null}))}
  catch(err){status.textContent='Appearance not remembered: '+String(err.message||err)}
 }
 function applyAppearance(value){restoring=true;try{restore(document,value)}finally{restoring=false}}
 try{
  const previous=store.getItem(appearanceKey);
  if(initialId)load(initialId);
  else if(previous!==null){
   const saved=JSON.parse(previous), appearance=settings(saved.settings||saved);
   const selected=saved.settings?list(store,world,model,variant).find(x=>x.id===saved.buildId):latest;
   if(selected)load(selected.id);
   applyAppearance(appearance);
  }
  else if(latest)load(latest.id);
  else applyAppearance({...capture(document),primary:defaults[model],...(model==='vi_banshee'?{secondary:'#d4af37',pattern:'twin'}:{})});
 }catch(err){status.textContent='Appearance recovery: '+String(err.message||err)}
 if(initialId)remember();
 // Capture after viewer handlers, including visible color-studio proxy controls.
 const deferRemember=()=>queueMicrotask(remember);
 if(typeof document.addEventListener==='function'){
  document.addEventListener('input',deferRemember);
  document.addEventListener('change',deferRemember);
  document.getElementById('reset')?.addEventListener('click',deferRemember);
  open.addEventListener('click',deferRemember);
  save.addEventListener('click',deferRemember);
  update.addEventListener('click',deferRemember);
 }
 return Object.freeze({load});
}
// Property names are resolved from existing guest property stores; no ownership is inferred.
// Stable VI property IDs survive label changes. Online names follow the existing Garage manager.
function availableProperties(store,world,viProperties=[]){
 const out=[];
 if(world==='v-online'){
  const raw=store.getItem('team-jura-atlas93-garage-v1');
  const meta=raw===null?{garages:['Main Garage','Office Garage','Nightclub']}:JSON.parse(raw);
  if(!plain(meta)||!Array.isArray(meta.garages)||!meta.garages.every(x=>text(x,56)))throw Error('Garage locations need recovery');
  for(const name of [...new Set(meta.garages)])out.push({world,id:name,name});
 }else if(world==='vi'){
  const raw=store.getItem('team-jura-vi-garage-properties-v1');
  const meta=raw===null?{schema:1,owned:{}}:JSON.parse(raw);
  if(!plain(meta)||meta.schema!==1||!plain(meta.owned))throw Error('Leonida properties need recovery');
  for(const row of viProperties)if(Array.isArray(row)&&meta.owned[row[0]]===true)out.push(property({world,id:row[0],name:row[1]},world));
 }
 return out;
}
function consumeHandoff(session,world,model,variant){
 const key='elario-detailed-build-handoff-v1',raw=session.getItem(key);
 if(raw===null)return null;
 const h=JSON.parse(raw);
 if(!plain(h)||!validId(h.id)||!modelOK(h.world,h.model,h.variant))throw Error('Invalid saved build handoff');
 if(h.world!==world||h.model!==model||h.variant!==variant)return null;
 session.removeItem(key);return h.id;
}
return Object.freeze({KEY,fields,identity,modelOK,settings,decode,read,list,saveNew,edit,remove,importBackup,capture,restore,labelFor,mountWorkshop,availableProperties,consumeHandoff});
});
