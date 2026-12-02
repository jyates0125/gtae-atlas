/* Public browser-only adapter; no engine source or account access. */
(()=>{'use strict';
const d=document,api=window.ElarioDetailedBuilds,q=new URLSearchParams(location.search),stage=d.getElementById('stage'),host=d.getElementById('named-build-host');
const world=q.get('world'),model=q.get('model'),variant=q.get('variant'),valid=typeof variant==='string'&&api?.modelOK(world,model,variant);
let mounted=false;
if(valid){
 d.getElementById('studioTitle').textContent=api.labelFor(world,model,variant)+' · design studio';
 const back=new URLSearchParams({model});if(world==='vi')back.set('world','vi');if(world==='v-story')back.set('world','story');
 d.getElementById('returnWorkshop').href='../../atlas-vehicle-configurator.html?'+back+'#vehicle-showroom';
 d.getElementById('returnGarage').href='../../atlas-forge-collections.html?world='+(world==='vi'?'vi':world==='v-story'?'story':'v')+'&kind=vehicle';
}
function ready(){
 if(mounted||stage.dataset.ready!=='true')return;mounted=true;
 for(const id of ['save','load']){const button=d.getElementById(id);button.hidden=true;button.disabled=true}
 host.hidden=false;
 d.getElementById('status').textContent='Interactive Banshee-inspired concept loaded · rotate, zoom and customize.';
 if(!valid){host.textContent='Choose a valid vehicle and variant from the workshop to save a design.';return}
 try{
  api.mountWorkshop({document:d,host,store:localStorage,world,model,variant,properties:api.availableProperties(localStorage,world,window.TeamJuraViGarages?.rows||[]),initialId:api.consumeHandoff(sessionStorage,world,model,variant)});
  host.dataset.ready='true';
 }catch(e){host.textContent='Saved builds unavailable: '+String(e.message||e)+'. Existing saved data was not intentionally changed.';host.dataset.ready='error'}
}
new MutationObserver(ready).observe(stage,{attributes:true,attributeFilter:['data-ready']});ready();
})();
