/* Approved shared Banshee fan-model foundation. Game identity and saved designs remain distinct. */
(function(w){'use strict';
const d=w.document, api=w.ElarioDetailedBuilds, query=new URLSearchParams(w.location.search);
const world=query.get('world')==='vi'?'vi':query.get('world')==='story'?'v-story':'v-online';
const requested=query.get('detailVariant')||query.get('variant'), initialModel=query.get('model');
const variants={'v-story':{banshee:['standard']},'v-online':{banshee:['standard','hsw'],banshee2:['900r'],banshee3:['standard','hsw']},vi:{vi_banshee:['standard']}};
let active=null;
function routeFor(x){if(!api?.modelOK(x.world,x.model,x.variant)||!variants[x.world]?.[x.model]?.includes(x.variant))return null;
 const p=new URLSearchParams({model:x.model,detailVariant:x.variant,source:'collection'});if(x.world==='vi')p.set('world','vi');if(x.world==='v-story')p.set('world','story');
 return './atlas-vehicle-configurator.html?'+p+'#vehicle-showroom';
}
function status(message,ready){const b=d.getElementById('forgeAssetStatus'),n=d.getElementById('forgeAssetAvailability');if(b)b.textContent=ready?'INTERACTIVE · SHARED FAN MODEL':'INTERACTIVE · LOADING';if(n)n.textContent=message;}
function mount(model){
 const host=d.getElementById('bansheeInteractive');if(!host)return;
 const allowed=variants[world]?.[model];if(!allowed){active=null;host.hidden=true;host.replaceChildren();return}
 if(active?.model===model){status(active.ready?'Interactive shared Banshee foundation ready. Game-specific recorded upgrades below remain planning references.':active.error||'Loading the accepted model…',active.ready);return}
 let variant=model===initialModel&&allowed.includes(requested)?requested:allowed[0];
 const state={model,ready:false};active=state;host.hidden=false;host.replaceChildren();
 const label=d.createElement('label');label.textContent='Game-specific build variant';const select=d.createElement('select');select.id='bansheeDetailedVariant';
 for(const key of allowed){const o=new Option(api.labelFor(world,model,key),key);select.add(o)}select.value=variant;label.append(select);
 const note=d.createElement('p');note.className='c-note';note.textContent='Shared independent fan model. Variant identities, customization saves and Garage assignments are separate. Widebody and exact trim geometry are not claimed. Elario custom colors are creative previews.';
 const frame=d.createElement('iframe');frame.id='bansheeDetailedViewer';frame.title='Interactive Banshee vehicle workshop';frame.style.cssText='display:block;width:100%;height:1100px;border:0;border-radius:12px;';frame.setAttribute('loading','eager');
 host.append(label,note,frame);status('Loading the accepted model…',false);
 if(world==='v-story'){for(const id of ['forgeOwned','forgeOwnedStatus','addToGarage','loadGarageBuild','saveToGarage','build-controls']){const el=d.getElementById(id);if(el)el.hidden=true}}
 function load(){state.ready=false;state.error=null;status('Loading the accepted model…',false);frame.src='./assets/forge/banshee-dec02/index.html?variant='+encodeURIComponent(variant);}
 frame.addEventListener('load',()=>{if(active!==state||!frame.contentDocument)return;
  const doc=frame.contentDocument, stage=doc.getElementById('stage');if(!stage)return;
  const title=doc.getElementById('vehicleTitle');if(title)title.textContent=api.labelFor(world,model,variant);
  const resize=()=>{if(active===state&&frame.isConnected){const height=doc.querySelector('main')?.getBoundingClientRect().height||1100;frame.style.height=Math.ceil(height+20)+'px'}};
  const sizes=new w.ResizeObserver(resize);sizes.observe(doc.querySelector('main'));resize();
  const observer=new w.MutationObserver(check);observer.observe(stage,{attributes:true,attributeFilter:['data-ready']});
  function check(){if(active!==state){observer.disconnect();sizes.disconnect();return}
   if(stage.dataset.ready==='error'){observer.disconnect();state.error=doc.getElementById('status')?.textContent||'Model unavailable';status(state.error,false);return}
   if(stage.dataset.ready!=='true')return;observer.disconnect();
   try{const store=w.localStorage, properties=api.availableProperties(store,world,w.ElarioViGarageProperties?.rows||[]);
    const initialId=api.consumeHandoff(w.sessionStorage,world,model,variant);
    api.mountWorkshop({document:doc,host:doc.getElementById('namedBuildHost'),store,world,model,variant,properties,initialId});
    state.ready=true;status('Interactive shared Banshee foundation ready. Game-specific recorded upgrades below remain planning references.',true);resize();
   }catch(err){state.error='Model loaded; named-build storage unavailable: '+err.message;status(state.error,false)}
  }check();
 });
 select.addEventListener('change',()=>{variant=select.value;const url=new URL(w.location.href);url.searchParams.set('detailVariant',variant);w.history.replaceState(null,'',url);load()});load();
}
w.ElarioDetailedViewerRoutes=Object.freeze({routeFor,mount});
})(window);
