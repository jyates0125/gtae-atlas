/* Team Jura Atlas 8.7 — game-scoped daily intelligence, no fabricated live spawns.
 * RULES and safeSnapshot are read from the existing Team Jura conditions engine.
 * Daily feed is user-imported and trusted only for its declared validity window.
 */
(()=>{'use strict';const C=window.JuraConditions;if(!C)return;
const $=id=>document.getElementById(id),path=(location.pathname.split('/').pop()||'').toLowerCase().replace(/^(atlas-online|atlas87-daily)$/,'$1.html');
const selected=C.rulesForMode('online').filter(r=>r.kind==='rotation');
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')||d}catch{return d}};
let reviewed={schema:1,rotations:{}};
const getFeed=()=>{let personal;try{personal=C.safeSnapshot(read('jura68-rotation-feed',{schema:1,rotations:{}}))}catch{}return C.selectRotationSnapshot(personal,reviewed)};
let pending=false,loaded=false;
async function autoFeed(){
 if(pending)return;pending=true;
 try{reviewed=await C.refreshPublishedRotations(fetch,reviewed)}catch(_){}finally{pending=false}
 loaded=true;
 refreshStatus();
}
function status(r,feed=getFeed()){
 const raw=feed.rotations[r.id];
 if(!raw)return{type:'missing',msg:loaded?'Awaiting update':'Checking…',detail:'No current selection yet. Known locations remain available.'};
 // Use the SAME validity rules as the map/activity evaluator: check timestamp,
 // <=48 hour freshness, reset expiry and per-activity maximum selection count.
 const valid=C.rotationFeed(feed,r.id,Date.now());
 if(!valid)return{type:'stale',msg:'Awaiting update',detail:'Saved selection is stale, future-dated or invalid; do not use its markers as current'};
 return{type:'dated',count:valid.active.size,msg:`${valid.active.size} dated selection(s) · not verified live`,detail:`Selection expires ${new Date(valid.validUntilUtc).toLocaleString()} · A timestamp alone does not confirm game availability`};
}
function card(r){const a=document.createElement('article');a.className='j87-daily-card';a.id=r.id;a.dataset.status=status(r).type;a.style.scrollMarginTop='90px';let h=document.createElement('div');h.className='j87-daily-title';const title=document.createElement('strong');title.textContent=r.name;const reset=document.createElement('span');reset.textContent=`Every 24h · reset ${String(r.reset??6).padStart(2,'0')}:00 UTC`;h.append(title,reset);a.append(h);
let p=document.createElement('p');p.textContent=status(r).msg;a.append(p);let note=document.createElement('small');note.textContent=status(r).detail;a.append(note);
const links=document.createElement('div');links.className='j87-daily-links';for(const [label,url] of [['Game activities','./atlas-activities.html?mode=online'],['Find possible locations', r.id==='cayo-chests'?'./heist-cayo-perico.html#j4740-chests':r.id==='cayo-stashes'?'./heist-cayo-perico.html#j4740-stashes':'./atlas-online.html?event='+encodeURIComponent(r.id)],['GTADB source ↗',r.source||'./atlas-credits.html'],['Compare daily tracker ↗','https://gtamap.io/gta-online/daily/']]){let x=document.createElement('a');x.href=url;x.textContent=label;if(/^https?:/.test(url)){x.target='_blank';x.rel='noopener noreferrer'}links.append(x)}a.append(links);return a;}
// Source dates are calendar dates, not invented exact server reset times.
// Current-day boundaries are explicitly labelled; never extend a free claim indefinitely.
const memberOffers=Object.freeze([
 Object.freeze({name:'Grotti Itali RSX',kind:'free-claim',start:'2026-11-06',end:'2026-12-09',general:null,source:'https://www.rockstargames.com/newswire/article/178a115o743442/gta-members-can-now-claim-a-free-grotti-itali-rsx'}),
 Object.freeze({name:'Pegassi Horus',kind:'early-access',start:'2026-09-10',end:'2026-09-16',general:'2026-09-17',source:'https://support.rockstargames.com/articles/4vRqEDvjUs9h7nqRUgc8YO/gtav-title-update-1-73-notes-ps5-ps4-xbox-series-x-or-s-xbox-one-pc-enhanced-legacy'}),
 Object.freeze({name:'Bravado Buffalo STX Pursuit',kind:'early-access',start:'2026-04-02',end:'2026-04-08',general:'2026-04-09',source:'https://www.rockstargames.com/newswire/article/1784ak282972ka/gta-members-can-claim-a-free-bravado-buffalo-stx-pursuit-law-enforceme'})
]);
function memberOfferStatus(offer,now){
 if(!offer||!Number.isFinite(now)||!['free-claim','early-access','discount'].includes(offer.kind))return 'unverified';
 const date=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
 if(!date(offer.start)||!date(offer.end)||offer.end<offer.start||(offer.general!==null&&(!date(offer.general)||offer.general<=offer.start)))return 'unverified';
 const d=new Date(now).toISOString().slice(0,10);
 if(d<offer.start)return 'announced';
 if(offer.general&&d>=offer.general)return d===offer.general?'general-release-date':'early-access-ended';
 if(d>offer.end)return 'expired';
 if(d===offer.start||d===offer.end)return 'boundary-check-in-game';
 return offer.kind;
}
function renderMemberOffers(){
 const root=$('j87-member-offers');if(!root)return;root.replaceChildren();
 for(const offer of memberOffers){const a=document.createElement('article');a.className='j87-daily-card';const title=document.createElement('strong');title.textContent=offer.name;const p=document.createElement('p');const status=memberOfferStatus(offer,Date.now());p.textContent=({'free-claim':'GTA+ free claim · announced offer window','early-access':'GTA+ early access','discount':'GTA+ discount','announced':'Announced · not yet started','boundary-check-in-game':'Offer boundary day · confirm in game','expired':'Expired member offer','general-release-date':'Announced general release date · confirm in game','early-access-ended':'Historical early access · ended','unverified':'Unverified dates'})[status];const note=document.createElement('small');note.textContent='Member window '+offer.start+' through '+offer.end+(offer.general?' · General release '+offer.general:' · No separate general-release date recorded');const link=document.createElement('a');link.href='./atlas-credits.html#forge-gta-plus';link.textContent=' Sources';a.dataset.offerStatus=status;a.append(title,p,note,link);root.append(a)}
}

function dashboard(){renderMemberOffers();const root=$('j87-daily-list');if(!root)return;root.replaceChildren();for(const r of selected)root.append(card(r));let total=$('j87-daily-summary');if(total)total.textContent=`${selected.length} daily categories monitored · independent data channel + bundled fallback · personal imports optional · no Rockstar account link`;}
function panel(){if(path!=='atlas-online.html')return;const side=$('sidebar');if(!side||$('j87-daily-panel'))return;const section=document.createElement('section');section.id='j87-daily-panel';section.innerHTML='<div class="j87-daily-top"><span>◷ DAILY INTELLIGENCE</span><a href="./atlas87-daily.html">Open full dashboard ↗</a></div><p>Today’s counts use current rotation data. Locations may be calculated or approximate.</p><div id="j87-daily-panel-grid"></div>';
const anchor=$('jura83-panel');if(anchor)anchor.insertAdjacentElement('afterend',section);else side.prepend(section);
const grid=$('j87-daily-panel-grid');const simeonLink=document.createElement('a');simeonLink.className='j87-daily-mini';simeonLink.href='./atlas87-daily.html#j87-simeon';simeonLink.textContent='Simeon requested vehicles · personal SMS lists ↗';grid.append(simeonLink);const offers=document.createElement('a');offers.className='j87-daily-mini';offers.href='./atlas87-daily.html#vehicle-offers';offers.textContent='Vehicle offers / GTA+ ↗';grid.append(offers);for(const r of selected){let row=document.createElement('a');row.href='./atlas87-daily.html#'+r.id;row.className='j87-daily-mini';row.append(document.createTextNode(r.name));const badge=document.createElement('span');badge.id='j87-status-'+r.id;row.append(badge);grid.append(row)} updateBadges();}
function updateBadges(){
 if(!$('j87-daily-panel'))return;
 const feed=getFeed();
 for(const r of selected){
  const badge=$('j87-status-'+r.id);
  if(!badge)continue;
  const st=status(r,feed);
  badge.textContent=st.type==='dated'?'Today · '+st.count:st.msg;
  badge.title=st.detail;
 }
}
function refreshStatus(){dashboard();updateBadges()}
const simeonLists=[["Schafter","Bullet","F620","Carbonizzare","Comet"],["Banshee","Coquette","Sentinel","Dubsta","Infernus"],["Feltzer","Jackal","F620","Super Diamond","Rocoto"],["Infernus","Coquette","Banshee","Dubsta","Sentinel"],["Felon GT","Serrano","Bullet","Infernus","Coquette"],["Zion","Banshee","Comet","Surano","Exemplar"],["Sentinel","Schwartzer","Super Diamond","Jackal","Feltzer"],["Rocoto","Felon GT","Schafter","Carbonizzare","Exemplar"]];
const simeonPayouts=Object.freeze({"Bullet":20000,"Carbonizzare":20000,"Comet":15000,"F620":12000,"Schafter":9750,"Banshee":15750,"Coquette":19800,"Dubsta":10500,"Infernus":20000,"Sentinel":14250,"Feltzer":20000,"Jackal":9000,"Rocoto":12750,"Super Diamond":20000,"Felon GT":14250,"Serrano":9000,"Exemplar":20000,"Surano":16500,"Zion":9000,"Schwartzer":12000});
const simeonAreas=Object.freeze({"Schafter":"Rockford Hills / Vinewood Hills","F620":"Del Perro Pier parking lot","Comet":"Burton workshop vicinity","Banshee":"Burton / Rockford Hills","Sentinel":"Freeway traffic","Dubsta":"Los Santos traffic","Infernus":"Rockford Hills","Jackal":"Paleto Bay / Pacific Bluffs","Super Diamond":"Rockford Hills","Felon GT":"Rockford Hills / Vespucci Beach","Serrano":"Rockford Hills","Surano":"Vinewood Hills / East Vinewood / Burton","Exemplar":"Marlowe Drive, Vinewood Hills","Zion":"Occasional road traffic"});
function simeonReward(name){return Object.hasOwn(simeonPayouts,name)?simeonPayouts[name]:null;}
function matchSimeon(names){if(!Array.isArray(names)||!names.length||names.length>5||new Set(names).size!==names.length)return [];return simeonLists.map((cars,i)=>({number:i+1,cars})).filter(x=>names.every(n=>x.cars.includes(n)))}
function mountSimeon(root,mapMode=false){if(!root||root.dataset.simeonReady)return;root.dataset.simeonReady='true';const E=(tag,label)=>{const el=document.createElement(tag);if(label!==undefined)el.textContent=label;return el};const details=E('details');details.className='j87-simeon';details.append(E('summary','Simeon requested vehicles · match SMS'));const note=E('p','Select names from your phone. Deliver one requested vehicle. Base rewards exclude bonuses and deductions. Search areas are community reports, never guaranteed spawns.');details.append(note);const chosen=new Set();const fields=E('div');fields.className='j87-simeon-choices';const result=E('p');result.setAttribute('role','status');const output=E('div');function render(){output.replaceChildren();const matches=chosen.size?matchSimeon([...chosen]):simeonLists.map((cars,i)=>({number:i+1,cars}));result.textContent=chosen.size?(matches.length?matches.length+' matching list(s)':'No matching list. Check your phone.'):'Eight possible lists. None assumed active.';for(const x of matches){const row=E('details');row.open=chosen.size>0&&matches.length<=2;row.append(E('summary','List '+x.number));const list=E('ul');for(const name of x.cars){const item=E('li',name+' · GTA$'+simeonReward(name).toLocaleString('en-US')+(name==='Coquette'?' (reported)':''));if(Object.hasOwn(simeonAreas,name))item.append(E('small',' — '+simeonAreas[name]));else item.append(E('small',' — No reliable search area recorded'));list.append(item)}row.append(list);output.append(row)}for(const box of fields.querySelectorAll('input'))box.disabled=!box.checked&&chosen.size>=5;}for(const car of [...new Set(simeonLists.flat())].sort()){const label=E('label'),box=E('input');box.type='checkbox';box.value=car;box.addEventListener('change',()=>{if(box.checked&&chosen.size<5)chosen.add(car);else{chosen.delete(car);box.checked=false}render()});label.append(box,document.createTextNode(' '+car));fields.append(label)}const reset=E('button','Clear selection');reset.type='button';reset.addEventListener('click',()=>{chosen.clear();for(const box of fields.querySelectorAll('input'))box.checked=false;render()});const source=E('a','Sources & guidance');source.href='./atlas-credits.html#forge-rotating-vehicles';details.append(fields,reset,result,output);
 if(mapMode){const group=E('div');group.className='j87-simeon-map-actions';const locate=E('button','Show mapped Simeon references'),clear=E('button','Clear temporary map focus'),status=E('p');locate.type=clear.type='button';status.setAttribute('role','status');locate.onclick=()=>{const rule=C.BY_ID?.['simeon-vehicles'],bridge=window.JuraAtlasEventLocations;if(!rule||!bridge){status.textContent='Map is still loading. Try again.';return}const found=bridge.focus(rule);status.textContent=found.count?found.count+' mapped references; '+(found.available??0)+' eligible pins. Not model-specific or guaranteed.':'No mapped Simeon references available. No pins invented.'};clear.onclick=()=>{window.JuraAtlasEventLocations?.clear();status.textContent='Temporary map focus cleared.'};group.append(locate,clear,status);details.append(group)}
 details.append(source);root.append(details);render();}

function init(){
 mountSimeon($('j87-simeon'));
 if(path==='atlas-online.html'){
  const root=$('j87-simeon-map');mountSimeon(root,true);
  const sync=()=>{if(!root)return;const state=window.JuraAtlas85?.state();root.hidden=!!state&&(state.game!=='5'||state.mode!=='online');};
  sync();document.addEventListener('jura:legend-updated',sync);
 }
 if(path==='atlas87-daily.html')dashboard();panel();autoFeed();
 if(path==='atlas87-daily.html'){const id=location.hash.slice(1);if(selected.some(r=>r.id===id))requestAnimationFrame(()=>document.getElementById(id)?.scrollIntoView({block:'start'}))}
 window.addEventListener('storage',e=>{if(e.key==='jura68-rotation-feed')refreshStatus()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){refreshStatus();void autoFeed()}});
 // Re-evaluate local expiry each minute; network refresh is reset-aware, retrying missing supported groups at ten-minute intervals.
 setInterval(()=>{if(!document.hidden){refreshStatus();void autoFeed()}},C.ROTATION_STATUS_MS);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
