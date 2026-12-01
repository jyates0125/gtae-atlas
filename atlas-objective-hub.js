/* Leonida personal discovery directory; no map-coordinate inference or account access. */
(()=>{'use strict';
const root=document.getElementById('leonidaDiscovery'),api=window.JuraObjectives;if(!root||!api)return;
const $=id=>document.getElementById(id),E=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const names={'mini-golf':'Mini golf',golf:'Golf',pool:'Pool','video-games':'Video games','flamingos-cards':'Vice City Flamingos cards','playlist-posters':'Playlist posters'},labels={visit:'Visited',play:'Played',collect:'Found',complete:'Completed'};
const linked=location.hash.startsWith('#playthrough=')?location.hash.slice('#playthrough='.length):null;
let invalidProfileLink=linked!==null&&!/^vj-[a-f0-9]{32}$/.test(linked);
let profile=invalidProfileLink?null:linked;
let index=null,state=api.empty(profile),blocked=false,busy=false,rawRecovery=null,loaded=false,profileUnavailable=false;
const drafts=new Map(),categoryName=k=>Object.hasOwn(names,k)?names[k]:k;
function refreshProfiles(){const select=$('jo-profile');let profiles=[];try{profiles=window.JuraVIJourney.read(localStorage).state.profiles;profileUnavailable=false}catch{profileUnavailable=profile!==null}select.replaceChildren();const general=E('option','Unassigned · existing marks');general.value='';select.append(general);for(const p of profiles){const o=E('option',p.name);o.value=p.id;select.append(o)}if(profile!==null&&!profiles.some(p=>p.id===profile)){profileUnavailable=true;const missing=E('option','Selected playthrough unavailable');missing.value=profile;select.append(missing)}if(invalidProfileLink){const invalid=E('option','Invalid playthrough link');invalid.value='invalid';invalid.disabled=true;select.append(invalid)}select.value=invalidProfileLink?'invalid':profile||'';$('jo-profile-status').textContent=invalidProfileLink?'Invalid playthrough link. Choose a local playthrough or unassigned marks explicitly.':profileUnavailable?'Playthrough directory unavailable. Selected progress is protected; choose unassigned or recover your journey backup.':'Choose a playthrough to keep a separate discovery journal. Existing marks stay unassigned; no automatic transfer.';}
const message=s=>{$('jo-message').textContent=s};
function button(text,fn,pressed){const b=E('button',text);b.type='button';if(pressed!==undefined)b.setAttribute('aria-pressed',String(pressed));b.onclick=fn;return b}
function link(text,href){const a=E('a',text);a.href=href;return a}
function download(content,name,type='application/json'){const a=E('a');const url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
function refresh(){try{if(invalidProfileLink||profileUnavailable)throw Error('Playthrough unavailable');state=api.read(localStorage,profile).state;blocked=false;rawRecovery=null;return true}catch{blocked=true;state=api.empty(profile);try{rawRecovery=invalidProfileLink?null:localStorage.getItem(api.key(profile))}catch{rawRecovery=null}message('Saved progress unavailable or unreadable. Editing paused; existing bytes are preserved.');return false}}
function protectDrafts(event){event.preventDefault();event.returnValue=''}
let draftGuard=false;
function syncButtons(){$('jo-profile').disabled=busy;$('jo-discard').hidden=drafts.size===0;$('jo-discard').disabled=busy;const dirty=drafts.size>0;$('jo-draft-count').textContent=dirty?drafts.size+' unsaved note'+(drafts.size===1?'':'s')+' · not included in saved backups.':'';for(const id of ['jo-draft-download','jo-draft-show']){$(id).hidden=!dirty;$(id).disabled=busy}if(dirty!==draftGuard){draftGuard=dirty;if(dirty)window.addEventListener('beforeunload',protectDrafts);else window.removeEventListener('beforeunload',protectDrafts)}$('jo-next-objective').disabled=blocked||busy||!index||!nextQueued();$('jo-export').disabled=blocked||busy;$('jo-import').disabled=blocked||busy;$('jo-raw').hidden=rawRecovery===null;for(const control of $('jo-cards').querySelectorAll('textarea,button[data-action]'))control.disabled=blocked||busy}
function nextQueued(){return [...index.ids.values()].find(r=>r.status==='active'&&state.items[r.id]?.queued&&!state.items[r.id]?.done)||null}
function summary(){const s=api.stats(index,state,profile);$('jo-done').textContent=blocked?'—':s.done;$('jo-total').textContent=s.active;$('jo-queued').textContent=blocked?'—':s.queued;$('jo-progress').max=s.active||1;$('jo-progress').value=s.done;const next=blocked?null:nextQueued();$('jo-outing-title').textContent=next?next.name:'Make Leonida your own';$('jo-outing-detail').textContent=blocked?'Progress unavailable; your saved marks are protected.':next?(categoryName(next.category)+' · '+(next.area||'Area not established')+' · personal queue, not a verified waypoint.'):s.queued?'Review your personal hunt queue.':'Choose Hunt next on any discovery to build your personal list.';$('jo-next-objective').disabled=!next||busy;$('jo-categories').replaceChildren(...Object.entries(s.categories).map(([key,c])=>button((categoryName(key))+' · '+(blocked?'—':c.done)+'/'+c.total,()=>{$('jo-category').value=key;render()},$('jo-category').value===key)));syncButtons()}
function restoreFocus(id,action){if(!id)return;const card=[...$('jo-cards').children].find(n=>n.dataset.objective===id);const control=card?.querySelector('[data-action="'+action+'"]');(control||$('jo-filter')).focus()}
async function mutate(fn,id,action,after,prepare){
 if(blocked||busy)return;const selected=profile;busy=true;syncButtons();
 try{
  const prepared=prepare?await prepare():undefined;
  const task=()=>{if(selected!==profile)throw Error('Playthrough changed');if(selected!==null&&!window.JuraVIJourney.read(localStorage).state.profiles.some(p=>p.id===selected))throw Error('Playthrough unavailable');return fn(selected,prepared)};
  const next=navigator.locks?.request?await navigator.locks.request(api.key(selected),task):task();
  state=next.state||next;after?.(next);message(next.conflicts?'Merged; '+next.conflicts+' existing note conflict(s) retained.':'Saved on this device.');
 }catch(e){message((prepare?'Restore refused: ':'Could not save: ')+e.message+'. Unsaved notes remain in this page.')}
 finally{busy=false;refreshProfiles();refresh();render();restoreFocus(id,action)}
}
function card(row){
 const markLabel=row.category==='playlist-posters'?'Scanned':labels[row.action];
 const v=state.items[row.id]||{done:false,queued:false,note:''},el=E('article',undefined,'jo-card');el.dataset.objective=row.id;
 el.append(E('p',(categoryName(row.category))+' · '+(v.done?markLabel:'Not marked'),'jo-meta'),E('h3',row.name),E('p',row.area||'Area not established'),E('p',row.evidence==='conflicting-location-reports'?'Conflicting location reports · no verified pin':row.category==='playlist-posters'?'Poster identity cross-checked · area guide-reported · no verified pin':row.action==='collect'?'Card identity cross-checked · area guide-reported · no verified pin':'Community reference · no verified pin','jo-meta'));
 const actions=E('div',undefined,'jo-actions'),mark=button(v.done?'Undo '+markLabel.toLowerCase():'Mark '+markLabel.toLowerCase(),()=>mutate(selected=>api.update(localStorage,index,row.id,{done:!v.done},selected),row.id,'mark'),v.done),queue=button(v.queued?'Remove from hunt':'Hunt next',()=>mutate(selected=>api.update(localStorage,index,row.id,{queued:!v.queued},selected),row.id,'queue'),v.queued);
 mark.dataset.action='mark';queue.dataset.action='queue';mark.disabled=queue.disabled=blocked||busy;actions.append(mark,queue);if(row.action==='visit')actions.append(link('Search Leonida map (approximate)','./atlas-vi.html?search='+encodeURIComponent(row.name)));if(row.action==='collect'&&row.evidence!=='conflicting-location-reports')actions.append(link('Search reported area','./atlas-vi.html?search='+encodeURIComponent(row.area)));el.append(actions);
 const details=E('details');details.append(E('summary','Personal note'));const label=E('label','Your note'),note=E('textarea');note.maxLength=1000;note.value=drafts.has(row.id)?drafts.get(row.id).value:v.note;note.disabled=blocked||busy;note.setAttribute('aria-label','Note for '+row.name);note.oninput=()=>{drafts.set(row.id,{value:note.value,expected:drafts.get(row.id)?.expected??v.note});hint.textContent='Unsaved note';syncButtons()};label.append(note);
 const save=button('Save note',()=>{const draft=drafts.get(row.id)||{value:note.value,expected:v.note};mutate(selected=>{const current=api.read(localStorage,selected).state.items[row.id]?.note||'';if(current!==draft.expected&&current!==draft.value)throw Error('Note changed in another tab; copy your draft and discard it before retrying');return api.update(localStorage,index,row.id,{note:draft.value},selected)},row.id,'note',()=>{if(drafts.get(row.id)===draft)drafts.delete(row.id)})});save.dataset.action='note';save.disabled=blocked||busy;const hint=E('p',drafts.has(row.id)?'Unsaved note':'','jo-note-state');details.open=drafts.has(row.id);details.append(label,save,hint);el.append(details);return el;
}
// Player-facing search uses words in any order, not internal IDs or source aliases.
const normalizeSearch=value=>String(value??'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/['’‘]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
function matchesSearch(row,words){
 const haystack=normalizeSearch([row.name,row.area,categoryName(row.category)].join(' '));
 return words.every(word=>haystack.includes(word));
}
function resetView(filter){$('jo-search').value='';$('jo-category').value='all';$('jo-filter').value=filter;render()}
function render(){if(!index)return;summary();const q=normalizeSearch($('jo-search').value).split(' ').filter(Boolean),category=$('jo-category').value,filter=$('jo-filter').value;const rows=[...index.ids.values()].filter(r=>{const v=state.items[r.id];return r.status==='active'&&(category==='all'||r.category===category)&&matchesSearch(r,q)&&(filter==='all'||filter==='done'&&v?.done||filter==='remaining'&&!v?.done||filter==='queued'&&v?.queued&&!v.done||filter==='drafts'&&drafts.has(r.id))});const hunt=$('jo-open-hunt');hunt.disabled=blocked;hunt.setAttribute('aria-pressed',String(filter==='queued'&&category==='all'&&!q.length));hunt.textContent=blocked?'Show hunt queue': 'Show hunt queue ('+api.stats(index,state,profile).queued+')';$('jo-clear-filters').disabled=category==='all'&&!q.length&&filter==='remaining';$('jo-count').textContent=rows.length+' matching objective'+(rows.length===1?'':'s');$('jo-cards').replaceChildren(...rows.map(card));if(!rows.length){const empty=E('div',undefined,'jo-empty');empty.append(E('p',filter==='queued'&&category==='all'&&!q.length?'No unfinished objectives in this hunt queue. Choose Hunt next on an objective to add it.':'No matching objectives. Try another filter.'));empty.append(button('Browse all objectives',()=>{resetView('all');$('jo-search').focus()}));$('jo-cards').append(empty)}}
async function load(){if(loaded)return;loaded=true;try{const res=await fetch('./data/atlas-vi-objectives.json?v=3');if(!res.ok)throw Error('Directory unavailable');index=api.registry(await res.json());for(const key of new Set([...index.ids.values()].filter(r=>r.status==='active').map(r=>r.category))){const opt=E('option',categoryName(key));opt.value=key;$('jo-category').append(opt)}refreshProfiles();if(refresh())message('Discovery directory ready. Marks are personal, not official game completion.');render()}catch{loaded=false;message('Discovery directory could not be loaded. Select GTA VI Story again to retry.')}} 
function scope(){const game=document.body.dataset.activeWorld||new URLSearchParams(location.search).get('game');const kind=document.body.dataset.activeKind||'collectible';root.hidden=game!=='vi'||kind!=='collectible';if(!root.hidden)load()}
for(const id of ['jo-search','jo-category','jo-filter'])$(id).addEventListener(id==='jo-search'?'input':'change',render);
$('jo-profile').onchange=()=>{if(busy||drafts.size){$('jo-profile').value=invalidProfileLink?'invalid':profile||'';message('Save or discard unsaved notes before switching playthroughs.');return}profile=$('jo-profile').value||null;invalidProfileLink=false;const url=new URL(location.href);if(profile)url.hash='playthrough='+profile;else if(url.hash.startsWith('#playthrough='))url.hash='';history.replaceState(history.state,'',url);state=api.empty(profile);refreshProfiles();if(refresh())message(profile?'Playthrough selected. Its marks are separate.':'Unassigned marks selected.');render()};
$('jo-open-hunt').onclick=()=>{if(!index||blocked)return;resetView('queued');$('jo-filter').focus()};
$('jo-next-objective').onclick=()=>{if(!index||blocked||busy)return;const next=nextQueued();if(!next)return;resetView('queued');const card=[...$('jo-cards').children].find(el=>el.dataset.objective===next.id);if(card){card.querySelector('[data-action="mark"]')?.focus();card.scrollIntoView({block:'center',behavior:'auto'})}};
$('jo-clear-filters').onclick=()=>{if(!index)return;resetView('remaining');$('jo-search').focus()};
$('jo-draft-show').onclick=()=>{if(!drafts.size||busy)return;resetView('drafts');$('jo-filter').focus()};
$('jo-draft-download').onclick=()=>{if(!drafts.size||busy)return;const notes=[...drafts].map(([id,draft])=>({id,name:index.ids.get(id)?.name||id,note:draft.value}));download(JSON.stringify({kind:'leonida-unsaved-notes-recovery',scope:'vi-story',profile,notes},null,2),'gtae-leonida-unsaved-notes.json');message('Unsaved notes downloaded separately. Copy them back manually; this file is not a progress backup.')};
$('jo-discard').onclick=()=>{if(drafts.size&&confirm('Discard unsaved discovery notes?')){drafts.clear();render();message('Unsaved notes discarded. Saved marks unchanged.')}};
$('jo-export').onclick=()=>{if(refresh())download(JSON.stringify(state,null,2),'gtae-leonida-discovery'+(profile?'-'+profile:'')+'.json');render()};
$('jo-raw').onclick=()=>{if(rawRecovery!==null)download(rawRecovery,'gtae-leonida-original-progress.txt','text/plain')};
$('jo-import').onchange=e=>{const file=e.target.files?.[0];e.target.value='';if(!file||blocked||busy)return;if(drafts.size){message('Save or discard unsaved notes before importing a backup.');return}mutate((selected,data)=>api.merge(localStorage,data,selected),null,null,null,async()=>{if(file.size>2000000)throw Error('Backup too large');return JSON.parse(await file.text())})};
window.addEventListener('storage',event=>{
 if(!index||busy)return;
 const directoryChanged=event.key===window.JuraVIJourney?.KEY||event.key===null;
 if(!directoryChanged&&event.key!==api.key(profile))return;
 const editor=document.activeElement;
 const editing=editor?.matches('#jo-cards textarea');
 const objective=editing?editor.closest('[data-objective]').dataset.objective:null;
 const selection=editing?[editor.selectionStart,editor.selectionEnd,editor.selectionDirection]:null;
 if(directoryChanged)refreshProfiles();
 refresh();
 render();
 if(!editing||blocked)return;
 const card=[...$('jo-cards').children].find(row=>row.dataset.objective===objective);
 if(!card){$('jo-filter').focus();return}
 card.querySelector('details').open=true;
 const next=card.querySelector('textarea');
 next.focus({preventScroll:true});
 next.setSelectionRange(...selection);
});
new MutationObserver(scope).observe(document.body,{attributes:true,attributeFilter:['data-active-world','data-active-kind']});scope();
})();
