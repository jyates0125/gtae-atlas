/* Approved shared Banshee fan-model foundation. Game identity and saved designs remain distinct. */
(function(w){'use strict';
const d=w.document, api=w.ElarioDetailedBuilds, query=new URLSearchParams(w.location.search);
const world=query.get('world')==='vi'?'vi':query.get('world')==='story'?'v-story':'v-online';
const requested=query.get('detailVariant')||query.get('variant'), initialModel=query.get('model');
const variants={'v-story':{banshee:['standard']},'v-online':{banshee:['standard','hsw'],banshee2:['900r'],banshee3:['standard','hsw']},vi:{vi_banshee:['standard']}};
let active=null, layout=null;
// Use the existing recorded catalog controls as authoritative working-plan state.
// Mirror their choices into the active showroom; do not pretend a plan is fitted geometry.
function mountParts(doc,model){
 const host=doc.getElementById('partsHost'),source=d.getElementById('concept3d');if(!host||!source)return;
 const refresh=()=>{
  const controls=[...source.querySelectorAll('select[data-workshop-category],select[data-forge-control="workshopLivery"]')];
  host.replaceChildren();
  if(!controls.length){host.textContent='No model-specific parts recorded for this selection.';return}
  const category=doc.createElement('select'),label=doc.createElement('label'),choice=doc.createElement('select'),choiceLabel=doc.createElement('label'),hint=doc.createElement('p');
  category.id='partCategory';choice.id='partChoice';label.textContent='Part category';choiceLabel.textContent='Recorded option';label.append(category);choiceLabel.append(choice);hint.className='partNotice';hint.setAttribute('role','status');
  const title=x=>x.parentElement.firstChild?.textContent?.trim()||x.dataset.workshopCategory||'Livery';
  for(const [i,x] of controls.entries())category.add(new doc.defaultView.Option(title(x),String(i)));
  function pick(){const x=controls[Number(category.value)];choice.replaceChildren(...[...x.options].map(o=>new doc.defaultView.Option(o.text,o.value)));choice.value=x.value;hint.textContent='Planning only · no fitted visual part for this recorded selection.'}
  category.onchange=pick;choice.onchange=()=>{const x=controls[Number(category.value)];x.value=choice.value;x.dispatchEvent(new w.Event('change',{bubbles:true}));hint.textContent='Recorded working-plan choice · no fitted visual change. Save older plans through Previous planning builds & backups.'};
  host.append(label,choiceLabel,hint);pick();
 };
 refresh();
 const observer=new w.MutationObserver(refresh);observer.observe(source,{childList:true});
 doc.defaultView.addEventListener('pagehide',()=>observer.disconnect(),{once:true});
}
function restoreLayout(){
 if(!layout)return;
 const img=d.getElementById('referenceImage');if(img)img.hidden=false;
 for(const item of layout.moved){item.marker.replaceWith(item.el);}
 for(const item of layout.hidden){item.el.hidden=item.before;}
 layout.reference.remove();layout.legacy.remove();
 delete layout.stage.dataset.bansheeLive;
 if(layout.edit){layout.edit.href=layout.href;layout.edit.textContent=layout.text;layout.edit.removeEventListener('click',layout.save);}
 d.removeEventListener('click',layout.openLegacy);layout=null;
}
function enhanceLayout(host){
 if(layout)return;
 const stage=d.getElementById('vehicle-showroom'),build=d.getElementById('build-controls');if(!stage||!build)return;
 const disclosure=(label,cls)=>{const x=d.createElement('details');x.className='c-safety '+cls;const s=d.createElement('summary');s.textContent=label;x.append(s);return x};
 const reference=disclosure('Game reference & documented upgrades','banshee-reference'),legacy=disclosure('Previous planning builds & backups','banshee-legacy');
 const moved=[],hidden=[];
 const move=(el,to)=>{if(!el)return;const marker=d.createComment('original workshop position');el.before(marker);to.append(el);moved.push({el,marker});};
 host.after(reference);build.before(legacy);move(stage.querySelector('.c-vehicle-reference'),reference);move(d.getElementById('concept3d'),reference);move(build,legacy);
 const edit=stage.querySelector('.c-tools a[href="#build-controls"]'),href=edit?.getAttribute('href'),text=edit?.textContent;
 const save=e=>{const frame=d.getElementById('bansheeDetailedViewer'),cat=frame?.contentDocument?.getElementById('workshopCategory');if(cat){e.preventDefault();cat.value='saved';cat.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));host.scrollIntoView({block:'start',behavior:'auto'});}};
 if(edit){edit.href='#bansheeInteractive';edit.textContent='Save / open interactive build';edit.addEventListener('click',save);}
 const openLegacy=e=>{const link=e.target.closest?.('a[href="#build-controls"]');if(link)legacy.open=true;};d.addEventListener('click',openLegacy);
 if(world==='v-story'){for(const id of ['forgeOwned','forgeOwnedStatus','addToGarage','loadGarageBuild','saveToGarage','build-controls']){const el=d.getElementById(id);if(el){hidden.push({el,before:el.hidden});el.hidden=true;}}legacy.hidden=true;}
 stage.dataset.bansheeLive='true';layout={stage,reference,legacy,moved,hidden,edit,href,text,save,openLegacy};
}
// Reuse the ready renderer, never a second WebGL context or unrelated showroom art.
function mountReference(doc,state,model,variant){
 const panel=layout?.reference,img=d.getElementById('referenceImage'),note=d.getElementById('referenceNote');
 if(!panel||!img||!note)return;
 const canvas=doc.querySelector('#stage canvas');
 img.onerror=null;img.removeAttribute('src');img.hidden=true;
 note.textContent='Current FORGE shared fan-model preview; not an exact game trim reference.';
 let pending=false;
 function refresh(){
  if(pending||!panel.open)return;
  pending=true;
  w.requestAnimationFrame(()=>w.requestAnimationFrame(()=>{
   pending=false;
   if(active!==state||!canvas?.isConnected||!panel.open)return;
   try{
    const out=d.createElement('canvas');out.width=800;out.height=Math.max(1,Math.round(800*canvas.height/canvas.width));
    out.getContext('2d').drawImage(canvas,0,0,out.width,out.height);
    img.src=out.toDataURL('image/png');img.alt=api.labelFor(world,model,variant)+' · current FORGE appearance';img.hidden=false;
   }catch{img.hidden=true;note.textContent='Current preview unavailable; use the interactive model above.'}
  }));
 }
 panel.addEventListener('toggle',refresh);
 doc.addEventListener('input',refresh);doc.addEventListener('change',refresh);doc.addEventListener('click',refresh);
 doc.defaultView.addEventListener('pagehide',()=>panel.removeEventListener('toggle',refresh),{once:true});
 refresh();
}
function routeFor(x){if(!api?.modelOK(x.world,x.model,x.variant)||!variants[x.world]?.[x.model]?.includes(x.variant))return null;
 const p=new URLSearchParams({model:x.model,detailVariant:x.variant,source:'collection'});if(x.world==='vi')p.set('world','vi');if(x.world==='v-story')p.set('world','story');
 return './atlas-vehicle-configurator.html?'+p+'#vehicle-showroom';
}
function status(message,ready){const b=d.getElementById('forgeAssetStatus'),n=d.getElementById('forgeAssetAvailability');if(b)b.textContent=ready?'INTERACTIVE · SHARED FAN MODEL':'INTERACTIVE · LOADING';if(n)n.textContent=message;}
function mount(model){
 const host=d.getElementById('bansheeInteractive');if(!host)return;
 const allowed=variants[world]?.[model];if(!allowed){active=null;restoreLayout();host.hidden=true;host.replaceChildren();return}
 if(active?.model===model){status(active.ready?'Interactive shared Banshee foundation ready. Documented parts are in the workshop dropdown.':active.error||'Loading the accepted model…',active.ready);return}
 let variant=model===initialModel&&allowed.includes(requested)?requested:allowed[0];
 const state={model,ready:false};active=state;host.hidden=false;host.replaceChildren();
 const label=d.createElement('label');label.textContent='Game-specific build variant';const select=d.createElement('select');select.id='bansheeDetailedVariant';
 for(const key of allowed){const o=new Option(api.labelFor(world,model,key),key);select.add(o)}select.value=variant;label.append(select);
 const note=d.createElement('p');note.className='c-note';note.textContent='Shared fan-model foundation · separate game-specific builds. See model coverage for exact trim limitations.';
 const frame=d.createElement('iframe');frame.id='bansheeDetailedViewer';frame.title='Interactive Banshee vehicle workshop';frame.style.cssText='display:block;width:100%;height:1100px;border:0;border-radius:12px;';frame.setAttribute('loading','eager');
 host.append(label,note,frame);status('Loading the accepted model…',false);
 enhanceLayout(host);
 function load(){const img=d.getElementById('referenceImage');if(img){img.hidden=true;img.onerror=null;img.removeAttribute('src')}state.ready=false;state.error=null;status('Loading the accepted model…',false);frame.src='./assets/forge/banshee-dec02/index.html?variant='+encodeURIComponent(variant);}
 frame.addEventListener('load',()=>{if(active!==state||!frame.contentDocument)return;
  const doc=frame.contentDocument, stage=doc.getElementById('stage');if(!stage)return;
  const title=doc.getElementById('vehicleTitle');if(title)title.textContent=api.labelFor(world,model,variant);
  const resize=()=>{if(active===state&&frame.isConnected){frame.style.height=Math.max(480,Math.min(780,w.innerHeight-72))+'px'}};
  const sizes=new w.ResizeObserver(resize);sizes.observe(d.documentElement);resize();
  const observer=new w.MutationObserver(check);observer.observe(stage,{attributes:true,attributeFilter:['data-ready']});
  function check(){if(active!==state){observer.disconnect();sizes.disconnect();return}
   if(stage.dataset.ready==='error'){observer.disconnect();state.error=doc.getElementById('status')?.textContent||'Model unavailable';status(state.error,false);return}
   if(stage.dataset.ready!=='true')return;observer.disconnect();
   try{const store=w.localStorage, properties=api.availableProperties(store,world,w.ElarioViGarageProperties?.rows||[]);
    const initialId=api.consumeHandoff(w.sessionStorage,world,model,variant);
    const planningProperties=world==='vi'?(w.ElarioViGarageProperties?.rows||[]).map(row=>({world,id:row[0],name:row[1]})):[];
    api.mountWorkshop({document:doc,host:doc.getElementById('namedBuildHost'),store,world,model,variant,properties,planningProperties,initialId});mountParts(doc,model);mountReference(doc,state,model,variant);
    state.ready=true;status('Interactive shared Banshee foundation ready. Documented parts are available in the workshop dropdown as plans.',true);resize();
   }catch(err){state.error='Model loaded; named-build storage unavailable: '+err.message;status(state.error,false)}
  }check();
 });
 select.addEventListener('change',()=>{variant=select.value;const url=new URL(w.location.href);url.searchParams.set('detailVariant',variant);w.history.replaceState(null,'',url);load()});load();
}
w.ElarioDetailedViewerRoutes=Object.freeze({routeFor,mount});
})(window);
