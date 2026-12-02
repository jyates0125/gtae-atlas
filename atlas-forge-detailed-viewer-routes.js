/* An approved fan-concept route; independent of the exact-game model registry. */
(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./atlas-forge-detailed-builds.js'):root?.ElarioDetailedBuilds);if(typeof module==='object'&&module.exports)module.exports=api;else if(root){root.ElarioDetailedViewerRoutes=api;api.start(root)}})(typeof window==='undefined'?null:window,function(builds){'use strict';
function routeFor(identity){
 if(!identity||!builds?.modelOK(identity.world,identity.model,identity.variant)||typeof identity.variant!=='string')return null;
 return './forge-detailed/banshee/index.html?'+new URLSearchParams({world:identity.world,model:identity.model,variant:identity.variant});
}
function start(w){
 const d=w.document;
 function init(){
  const host=d.getElementById('forgeDetailedEntry'),picker=d.getElementById('modelSelect'),title=d.getElementById('stageModel');
  if(!host||!picker||!title)return;
  let previous='';
  function update(){
   const q=new URLSearchParams(w.location.search),world=q.get('world')==='vi'?'vi':q.get('world')==='story'?'v-story':'v-online',model=picker.value;
   const variants=builds?.identity[world]?.[model]||[],key=world+':'+model;
   if(key===previous)return;previous=key;host.replaceChildren();host.hidden=!variants.length;
   if(!variants.length)return;
   const note=d.createElement('p');note.className='c-note';note.textContent='Interactive studio concept · shared Banshee-inspired body, not exact in-game trim geometry. Your game-specific workshop plans remain separate.';host.append(note);
   for(const variant of variants){const a=d.createElement('a');a.href=routeFor({world,model,variant});a.className='primary';a.textContent='Customize 3D · '+(variant==='hsw'?'HSW':variant==='900r'?'900R':'standard');host.append(a)}
  }
  new MutationObserver(update).observe(title,{childList:true,subtree:true,characterData:true});
  picker.addEventListener('change',update);update();
 }
 if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
}
return Object.freeze({routeFor,start});
});
