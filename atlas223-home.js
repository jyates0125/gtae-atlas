/* GTAE 22.3 · Real homepage interactions, no screenshot-based controls.
   Character/world searches are same-origin sourced; no credentials or mutable global state. */
(()=>{'use strict';
if(!document.body.classList.contains('j223-home'))return;
const q=id=>document.getElementById(id), make=(tag,cls,txt)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(txt!==undefined)el.textContent=String(txt);return el};
const staticLinks=[
 ['Maps','maps.html','13 maps GTAV GTA online Leonida Liberty City San Andreas Vice City'],
 ['GTA V Story','atlas.html','Michael Franklin Trevor Los Santos',['GTA 5 Story','GTA V Story mode','GTA 5 Story mode','GTA 5','GTA V']],
 ['GTA Online','atlas-online.html','Online multiplayer missions and collectibles',['GTA 5 Online','GTA V Online']],
 ['Gun Van location','atlas-online.html?event=gun-van#j393-online-activity-slot','GTA Online daily gun van weapons vendor current rotation'],
 ["Shipwreck chest","atlas-online.html?event=shipwreck#j393-online-activity-slot","daily shipwrecks treasure"],
 ["Street Dealers","atlas-online.html?event=street-dealers#j393-online-activity-slot","daily drug dealers"],
 ["Smoke on the Water products","atlas-online.html?event=smoke-products#j393-online-activity-slot","daily smoke products"],
 ["LS Tags posters","atlas-online.html?event=ls-tags#j393-online-activity-slot","daily graffiti spray posters"],
 ["Hidden Caches · Los Santos underwater","atlas-online.html?event=hidden-caches#j393-online-activity-slot","daily underwater caches mainland sonar ocean seabed"],
 ["Junk Energy Skydives","atlas-online.html?event=junk-skydives#j393-online-activity-slot","daily parachute skydiving"],
 ["Gun Van inventory","atlas-online.html?event=gun-van-stock#j393-online-activity-slot","weekly stock discounts weapons"],
 ["Simeon requested vehicles","atlas-online.html?event=simeon-vehicles#j393-online-activity-slot","session requested cars export"],
 ["Exotic Exports","atlas-online.html?event=exotic-exports#j393-online-activity-slot","session auto shop cars"],
 ["Halloween Slashers","atlas-online.html?event=slashers#j393-online-activity-slot","seasonal free roam slasher"],
 ["Cayo Treasure Chests","heist-cayo-perico.html#j4740-chests","daily cayo chests island land underwater treasure"],
 ["Cayo Buried Stashes","heist-cayo-perico.html#j4740-stashes","daily island metal detector dig sites cayo buried treasure buried caches"],
 ['Today in GTA Online','atlas-online.html#j393-online-activity-slot','daily rotations street dealers shipwreck hidden caches LS tags activities'],
 ['GTA VI · Leonida','atlas-vi.html','Lucia Jason GTA 6 Vice City Florida',['GTA VI','GTA 6','GTA VI Story','GTA 6 Story','Leonida map']],
 ['Leonida Story HQ','leonida-hq.html','GTA VI story headquarters player journey',['GTA VI HQ','GTA 6 HQ']],
 ["GTA VI Story chapters & guides","guides.html#vi-story-guides","campaign walkthrough missions chapters prologue GTA 6 guides GTA VI walkthrough GTA 6 story missions",["chapters","story chapters","GTA 6 chapters","GTA VI chapters","GTA 6 guides","GTA VI guides","GTA 6 walkthrough","GTA VI walkthrough","story missions","GTA 6 missions"]],
 ["GTA VI Prologue","guides.html#vi-prologue","GTA 6 story walkthrough Prologue",["Prologue","GTA 6 Prologue","GTA VI Prologue","Prologue","Prologue"]],
 ["GTA VI Chapter 1","guides.html#vi-chapter-1","GTA 6 story walkthrough Chapter 1",["Chapter 1","GTA 6 Chapter 1","GTA VI Chapter 1","Just Like Paradise","Gone Fishing"]],
 ["GTA VI Chapter 2","guides.html#vi-chapter-2","GTA 6 story walkthrough Chapter 2",["Chapter 2","GTA 6 Chapter 2","GTA VI Chapter 2","Paradise Lost","What’s in the Bag?","Coffee Break"]],
 ["GTA VI Chapter 3","guides.html#vi-chapter-3","GTA 6 story walkthrough Chapter 3",["Chapter 3","GTA 6 Chapter 3","GTA VI Chapter 3","Tits, Ass, Drug Money","Welcome to Vice City","The Cartel Heist"]],
 ["GTA VI Chapter 4","guides.html#vi-chapter-4","GTA 6 story walkthrough Chapter 4",["Chapter 4","GTA 6 Chapter 4","GTA VI Chapter 4","Vice City, Baby","Ocean Beach","VCIA Takedown"]],
 ["GTA VI Chapter 5","guides.html#vi-chapter-5","GTA 6 story walkthrough Chapter 5",["Chapter 5","GTA 6 Chapter 5","GTA VI Chapter 5","Top of the World, Ma","Bird in the Hand"]],
 ["GTA VI mission help","guides.html#vi-mission-help","stuck mission requirements unlocks",["mission help"]],
 ["GTA VI optional missions & completion","guides.html#vi-side-guides","side quests strangers freaks missables 100% checklist",["GTA 6 side missions","GTA 6 100%","missables"]],
 ["My Crews","my-crew.html","crew profiles rosters private HQ",["my crew","my crews"]],
 ['Leonida personal playthroughs','atlas-activities.html?mode=vi','GTA VI story journal playthrough profile notes',['VI story journal','playthrough journal']],
 ['Leonida Discovery','atlas-collectibles.html?game=vi#leonidaDiscovery','GTA VI discovery collectibles playlist posters personal hunt checklist',['VI collectibles','GTA 6 collectibles','Leonida collectibles']],
 ['GTA IV','atlas-iv.html','Niko Liberty City',['GTA 4','GTA IV Story']],
 ['San Andreas','atlas-sa.html','CJ Carl Johnson Grove Street',['GTA SA','GTA San Andreas']],
 ['GTA III','map-hub.html?game=iii','Claude Liberty City',['GTA 3']],
 ['Vice City','map-hub.html?game=vc','Tommy Vercetti',['GTA VC','GTA Vice City']],
 ['Vice City Stories','map-hub.html?game=vcs','Victor Vance classic world',['GTA VCS','VCS']],
 ['Liberty City Stories','map-hub.html?game=lcs','Toni Cipriani classic world',['GTA LCS','LCS']],
 ['Chinatown Wars','map-hub.html?game=ctw','Huang Lee classic world',['GTA CTW','CTW']],
 ['The Lost and Damned','atlas-iv.html?scope=tlad','Johnny Klebitz GTA IV episode',['TLAD','GTA IV TLAD','GTA 4 TLAD']],
 ['The Ballad of Gay Tony','atlas-iv.html?scope=tbogt','Luis Lopez GTA IV episode',['TBOGT','GTA IV TBOGT','GTA 4 TBOGT']],
 ['Collectibles','atlas-collectibles.html','checklist collections'],
 ['Heists','heists.html','GTA Online mission planning'],
 ['Cayo Perico Heist','heist-cayo-perico.html','island heist intel approach finale',['Cayo Perico','Cayo heist','Cayo']],
 ['Diamond Casino Heist','heist-diamond-casino.html','casino approaches vault',['Diamond Casino','Casino heist','Casino']],
 ['Doomsday Act I','heist-doomsday-act-1.html','data breaches',['Doomsday Act 1','Act 1','Data Breaches']],
 ['Doomsday Act II','heist-doomsday-act-2.html','bogdan problem',['Doomsday Act 2','Act 2','Bogdan Problem']],
 ['Doomsday Act III','heist-doomsday-act-3.html','doomsday scenario',['Doomsday Act 3','Act 3','Doomsday Scenario']],
 ['Fleeca Job','heist-fleeca.html','apartment heist',['Fleeca']],
 ['Prison Break','heist-prison-break.html','apartment heist'],
 ['Humane Labs Raid','heist-humane-labs.html','apartment heist',['Humane Labs']],
 ['Series A Funding','heist-series-a.html','apartment heist',['Series A']],
 ['Pacific Standard','heist-pacific-standard.html','apartment heist'],
 ['Cluckin Bell Farm Raid','heist-cluckin-bell.html','raid Vincent',['Cluckin Bell','Cluckin Bell raid']],
 ['Salvage Yard robberies','heist-salvage-yard.html','vehicle robberies',['Salvage Yard']],
 ['Auto Shop contracts','heist-auto-shop.html','contract missions',['Auto Shop']],
 ['Agency VIP Contract','heist-agency-vip.html','agency missions',['VIP Contract']],
 ['Kortz Center research','heist-kortz-center.html','research reference'],

 ['GTA V Story Vehicles','atlas90-vehicles5.html?world=story','cars story garage',['GTA 5 Story cars','GTA V Story cars']],
 ['GTA Online Vehicles','atlas90-vehicles5.html?world=online','cars online garage',['GTA Online cars']],
 ['GTA V Story Weapons','atlas90-weapons.html?world=story','guns story armory',['GTA 5 Story guns']],
 ['GTA Online Weapons','atlas90-weapons.html','guns online armory',['GTA Online guns']],
 ['GTA VI Vehicles','atlas90-vehicles6.html','cars Grotti Vapid'],
 ['GTA VI Weapons','atlas90-weapons6.html','guns equipment pistol'],
 ['All Characters','atlas-characters.html','protagonists NPC people cast'],
 ['Research Library','atlas98-landmarks.html','GTA VI research knowledge real-world inspirations landmarks Ask GTAE',['Research','Research Library','GTA VI Research','Ask GTAE','Landmark Library']],
 ['My Garage · Elario FORGE','atlas-forge-collections.html','personal saved vehicles my forge garage showroom collection', ['Forge','My Forge','Elario Forge','My Garage','Forge Garage','Forge Showroom']],
 ['All records','atlas-database.html?kind=all&game=all','database catalog'],
 ['Guides','guides.html','walkthroughs'],
 ['Activities','atlas-activities.html','events'],
 ['Official Media','https://www.rockstargames.com/VI/media','trailer posters'],
];
const validLocal=x=>/^[a-z0-9][a-z0-9-]*\.html(?:\?[a-z0-9=&%._-]+)?(?:#[a-z0-9._-]+)?$/i.test(x);
const toLink=x=>x.startsWith('https://www.rockstargames.com/')?x:validLocal(x)?'./'+x:null;
const searchText=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/['’]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
const identityMatch=(value,s)=>{
 const n=searchText(value);
 if(!s||!n)return false;
 if(n.includes(s)||n.replace(/ /g,'')===s.replace(/ /g,''))return true;
 const words=s.split(' ');
 return words.length>1&&words.every(word=>n.split(' ').some(part=>part.startsWith(word)));
};
const recordKey=r=>String(r.id||'').split(':').pop();
const characterMatch=(r,s)=>!!s&&([r.name,...(r.aliases||[])].some(x=>identityMatch(x,s))||
 searchText(recordKey(r)).replace(/ /g,'')===s.replace(/ /g,''));
const encodeQuery=value=>encodeURIComponent(value).replace(/[!'()*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
const characterHref=r=>'atlas-characters.html?game='+encodeQuery(r.scope)+(r.scope==='classic'?'&edition='+encodeQuery(r.game):'')+'&q='+encodeQuery(r.name)+'&profile='+encodeQuery(r.id)+'#mainCharacterEra';
let catalog=staticLinks.map(([title,href,keywords,aliases=[]])=>({title,href,keywords,aliases,kind:'Atlas tool'}));
const input=q('j223-search-input'),results=q('j223-search-results'),form=q('j223-search-form');
function findRows(term){
 const normalized=searchText(term);
 if(!normalized)return [];
 const aliasMatch=x=>x.aliases?.some(alias=>searchText(alias)===normalized);
 return catalog.filter(x=>aliasMatch(x)||(x.record&&characterMatch(x.record,normalized))||
   searchText([x.title,x.keywords,x.kind,...(x.aliases||[])].join(' ')).includes(normalized))
 .sort((a,b)=>{
  const score=x=>searchText(x.title)===normalized||aliasMatch(x)?0:
    x.record&&characterMatch(x.record,normalized)?1:
    searchText(x.title).startsWith(normalized)?2:
    x.kind==='Character'?3:4;
  return score(a)-score(b)||a.title.localeCompare(b.title);
 }).slice(0,9);
}
function show(term){
 const rows=findRows(term);results.replaceChildren();
 if(!term){results.hidden=true;input.setAttribute('aria-expanded','false');input.removeAttribute('aria-activedescendant');return rows}
 if(!rows.length){results.append(make('p','','No direct matches. Press Search to explore all records.'))}
 else for(const row of rows){
  const href=toLink(row.href);if(!href)continue;
  const a=make('a','',row.title),small=make('small','',row.kind+' · '+row.keywords.slice(0,75));
  a.href=href;if(href.startsWith('https:')){a.target='_blank';a.rel='noopener noreferrer'}
  a.append(small);results.append(a);
 }
 results.hidden=false;input.setAttribute('aria-expanded','true');input.removeAttribute('aria-activedescendant');return rows;
}
input?.addEventListener('input',()=>show(input.value.slice(0,120)));
input?.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();show('');return}
 if(e.key==='ArrowDown'){const first=results.querySelector('a');if(first){e.preventDefault();first.focus()}}
});
results?.addEventListener('keydown',e=>{
 if(e.key==='Escape'){e.preventDefault();show('');input.focus();return}
 if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
 const links=[...results.querySelectorAll('a[href]')];
 if(!links.length)return;
 const current=links.indexOf(document.activeElement);
 const index=e.key==='Home'?0:e.key==='End'?links.length-1:
  e.key==='ArrowDown'?Math.min(current+1,links.length-1):current<=0?0:current-1;
 e.preventDefault();links[index].focus();
});
document.addEventListener('pointerdown',e=>{if(form&&!form.contains(e.target))show('')});
form?.addEventListener('submit',e=>{
 const text=input.value.trim().slice(0,120);
 if(!text){e.preventDefault();input.focus();return}
 const rows=findRows(text);
 e.preventDefault();
 const first=rows.find(x=>toLink(x.href));
 if(first){location.assign(toLink(first.href));return}
 location.assign('./atlas-database.html?kind=all&game=all&q='+encodeURIComponent(text));
});
const localFallback=s=>s==='vi'?'./art/jura155-vi.webp':
 s==='online'?'./art/jura155-online.webp':
 s==='story'?'./art/jura155-story.webp':'./art/jura155-characters.webp';
const castId=['character:michael','character:franklin','character:trevor','character:lucia','character:jason'];
// Exact identities and local concept image paths copied from the bundled source profiles.
// Keep featured navigation available when the larger local JSON is still loading or offline.
const featuredFallback=[
 {id:'character:michael',name:'Michael De Santa',scope:'story',game:'GTA V',conceptPortrait:'art/jura221-michael-cinematic.webp'},
 {id:'character:franklin',name:'Franklin Clinton',scope:'story',game:'GTA V',conceptPortrait:'art/jura221-franklin-cinematic.webp'},
 {id:'character:trevor',name:'Trevor Philips',scope:'story',game:'GTA V',conceptPortrait:'art/jura221-trevor-cinematic.webp'},
 {id:'character:lucia',name:'Lucia Caminos',scope:'vi',game:'GTA VI Story',conceptPortrait:'art/jura221-lucia-cinematic.webp'},
 {id:'character:jason',name:'Jason Duval',scope:'vi',game:'GTA VI Story',conceptPortrait:'art/jura221-jason-cinematic.webp'},
 {id:'character:cj',name:'Carl Johnson',scope:'classic',game:'GTA San Andreas',aliases:['CJ','Carl CJ Johnson']},
 {id:'character:dre-quan-priest',name:"Dre'Quan Priest",scope:'vi',game:'GTA VI Story',aliases:['DreQuan',"Dre'Quan Priest"]}
];
function indexCharacters(characters){
 const rows=characters.map(x=>({
  title:x.name,kind:'Character',
  keywords:[x.game,x.scope,x.group,x.region,x.summary,...(x.aliases||[])].filter(Boolean).join(' '),
  record:x,href:characterHref(x)
 }));
 catalog=catalog.filter(x=>x.kind!=='Character').concat(rows);
 if(input&&document.activeElement===input&&input.value.trim())show(input.value.slice(0,120));
}
async function loadCharacterIndex(){
 try{
  const res=await fetch('./data/atlas-universe-profiles.json?v=223',{cache:'no-cache'});
  if(!res.ok)return;
  const {records}=await res.json();
  if(!Array.isArray(records))return;
  const characters=new Map(featuredFallback.map(c=>[c.id,c]));
  for(const record of records){
   if(record?.kind==='character'&&typeof record.id==='string'&&typeof record.name==='string'&&['vi','story','online','classic'].includes(record.scope)){
    characters.set(record.id,record);
   }
  }
  indexCharacters([...characters.values()]);
 }catch{/* The bundled featured search is already active offline. */}
}
function renderFeaturedCast(){
 const host=q('j223-cast-rail');if(!host)return;
 host.replaceChildren();
 const chosen=castId.map(id=>featuredFallback.find(c=>c.id===id)).filter(Boolean);
 for(const c of chosen){
  const a=make('a','');a.href='./'+characterHref(c);
  a.title='Search '+c.name+' · '+c.game;
  if(window.JuraDashboardArt?.lite){a.append(make('strong','',c.name),make('small','j223-cast-credit','Character profile'));host.append(a);continue}
  const img=make('img'),credit=make('small','j223-cast-credit');
  img.loading='lazy';img.decoding='async';img.referrerPolicy='no-referrer';
  const scene=()=>{img.dataset.art='world';img.alt='Original Elario world scene; not a likeness of '+c.name;
   credit.textContent='World scene';a.title='Elario world scene, not a portrait of '+c.name;img.src=localFallback(c.scope)};
  let localRetry=false;
  img.addEventListener('error',()=>{
   // A canceled local image transfer is not proof the approved portrait is missing.
   if(img.dataset.art==='concept'&&!localRetry){
    localRetry=true;const retry=new URL('./'+c.conceptPortrait,location.href);
    retry.searchParams.set('retry','1');img.src=retry.href;return;
   }
   if(img.dataset.art==='world'){img.remove();credit.textContent='Art unavailable';return}
   scene()
  });
  if(typeof c.conceptPortrait==='string'&&/^art\/[a-z0-9-]+\.(?:webp|png|jpe?g)$/i.test(c.conceptPortrait)){
   img.dataset.art='concept';img.alt='Elario fan concept of '+c.name;credit.textContent='Fan concept';
   a.title=c.name+' · Elario illustrated fan concept';img.src='./'+c.conceptPortrait;
  }else if(typeof c.image==='string'&&/^https:\/\/[a-z0-9.-]+\//i.test(c.image)){
   img.dataset.art='reference';img.alt='Sourced reference portrait of '+c.name;credit.textContent='Reference';img.src=c.image;
  }else scene();
  a.append(img,make('strong','',c.name.split(' ')[0]),credit);host.append(a);
 }
}
const evidenceExplanations={
 official:'Correct. Rockstar is a primary source for the named character. Other details—such as unshown spawn positions—still need their own proof.',
 community:'Correct. Screenshot-aligned community coordinates are a useful estimate, but not confirmed in-game positioning.',
 unverified:'Correct. Without a traceable source or independent gameplay check, the exact spawn claim must remain unverified.'
};
const evidenceTryAgain={
 official:'Not quite. A published Rockstar profile verifies the name; keep other gameplay claims separate.',
 community:'Not quite. Screenshot alignment is a community estimate, not a Rockstar-confirmed position.',
 unverified:'Not quite. A location with no evidence cannot be labeled official or calibrated research.'
};
document.querySelectorAll('.j223-evidence-card').forEach(card=>{
 const answer=card.dataset.j223Evidence;
 const feedback=card.querySelector('.j223-evidence-feedback');
 const buttons=[...card.querySelectorAll('[data-j223-grade]')];
 for(const button of buttons)button.addEventListener('click',()=>{
  const choice=button.dataset.j223Grade;
  buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===button)));
  feedback.textContent=choice===answer?evidenceExplanations[answer]:evidenceTryAgain[answer];
  feedback.classList.toggle('j223-correct',choice===answer);
 });
});
indexCharacters(featuredFallback);
renderFeaturedCast();
loadCharacterIndex();
})();