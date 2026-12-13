(() => {
 const edition=document.getElementById('garageEdition');
 const world=document.getElementById('forgeCollectionWorld');
 if(!edition)return;
 function sync(value){
  if(value==='story')edition.value='story';
  if(value==='v'||value==='online')edition.value='online';
 }
 sync(new URLSearchParams(location.search).get('world'));
 world?.addEventListener('change',()=>sync(world.value));
})();
