/* Text-only source references, deliberately separate from the picture and ownership catalogs. */
(()=>{'use strict';
const weapons=document.body.classList.contains('j192-vi-weapons');
const vehicles=document.body.dataset.gallery==='vehicles6';
if(!weapons&&!vehicles)return;
const category=weapons?'weapons':'vehicles',kind=weapons?'weapon':'vehicle';
const mount=document.querySelector(weapons?'.viweapon-grid':'.j90-grid');
if(!mount)return;
const make=(tag,value)=>{const n=document.createElement(tag);if(value!==undefined)n.textContent=value;return n};
async function load(){
 try{
  const response=await fetch('./data/vi-catalog-references.json',{cache:'no-cache'});if(!response.ok)return;
  const data=await response.json();if(data.schema!==1||data.license!=='CC BY-SA 4.0'||!Array.isArray(data.records))return;
  const safe=new RegExp('^atlasgta-vi:'+category+':[a-z0-9-]+$');
  const records=data.records.filter(r=>r.category===category&&safe.test(r.id)&&r.referenceOnly===true&&r.coordinates===null&&r.routeEligible===false&&r.sourceUrl==='https://atlasgta.com/data/'+category+'.json'&&typeof r.name==='string');
  if(!records.length)return;
  const box=make('details');box.className=weapons?'viweapon-note-banner':'j90-info';
  const summary=make('summary',records.length+' additional '+kind+' source references (no image or ownership claims)');box.append(summary);
  const info=make('p','Provisional names from GTA Atlas · CC BY-SA 4.0.');const source=make('a','Source');source.href='https://atlasgta.com/data/'+category+'.json';source.target='_blank';source.rel='noopener noreferrer';info.append(' ',source);box.append(info);
  const label=make('label','Search additional references '),input=make('input');input.type='search';label.append(input);box.append(label);
  const list=make('ul');box.append(list);
  function render(){const q=input.value.trim().toLowerCase();list.replaceChildren();for(const r of records.filter(r=>r.name.toLowerCase().includes(q)).sort((a,b)=>a.name.localeCompare(b.name))){const li=make('li'),link=make('a',r.name);link.href='./atlas-database.html?'+new URLSearchParams({game:'vi',kind,q:r.name,item:r.id});li.append(link);list.append(li);}if(!list.childElementCount)list.append(make('li','No matching source names.'));}
  input.addEventListener('input',render);render();mount.before(box);
 }catch{/* Source unavailability must never interfere with the established gallery. */}
}
void load();
})();
