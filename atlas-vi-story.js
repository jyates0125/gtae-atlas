(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const root=$('viStory');
  if(!root) return;
  const stages=[
    {n:0,label:'Prologue',region:'Opening story',slug:'vi-prologue',warning:'No independently resolved chapter-specific collectible points.'},
    {n:1,label:'Chapter 1',region:'Leonida Keys',warning:'Check optional activities and your current home before advancing. Some time-limited tasks are reported.'},
    {n:2,label:'Chapter 2',region:'Port Gellhorn',warning:'Review motel discoveries and unfinished local tasks before moving to the next chapter.'},
    {n:3,label:'Chapter 3',region:'Vice City',warning:'Check your residence, optional contacts and available activities. No universal chapter cutoff was established.'},
    {n:4,label:'Chapter 4',region:'Vice City',warning:'Review hotel discoveries and time-sensitive side activities before leaving.'},
    {n:5,label:'Chapter 5',region:'Late story',warning:'Keep a separate save before starting the finale. The chapter guide and ending panel contain optional spoilers.'}
  ];
  const label=Object.freeze({story:'Cross-listed story',optional:'Optional task',reported:'Reported mission / task',disputed:'Classification disputed'});
  let catalog=[],selected=null;
  const normalize=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f'’]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
  function link(text,href){const a=document.createElement('a');a.textContent=text;a.href=href;return a}
  function node(tag,text,cls){const el=document.createElement(tag);if(text)el.textContent=text;if(cls)el.className=cls;return el}
  function choose(n){
    const s=stages[n];if(!s)return;
    selected=n;
    for(const b of $('vs-stages').querySelectorAll('button'))b.setAttribute('aria-pressed',String(Number(b.dataset.stage)===n));
    $('vs-current').hidden=false;$('vs-stage-title').textContent=s.label;$('vs-stage-region').textContent=s.region;
    $('vs-warning').textContent=s.warning;
    $('vs-reveal').open=false;$('vs-search').value='';$('vs-filter').value='all';$('vs-results').replaceChildren();$('vs-results-count').textContent='';
    const fragment=s.slug||'vi-chapter-'+n;
    $('vs-chapter-actions').replaceChildren(link('Chapter walkthroughs','./guides.html#'+fragment),link('Record stage','./atlas-activities.html?mode=vi&stage='+n+'#viJourney'));
    if(n>0)$('vs-chapter-actions').append(link('Map chapter references','./atlas-vi.html?search='+encodeURIComponent('Chapter '+n)));
  }
  function render(){
    const out=$('vs-results');out.replaceChildren();
    if(selected===null||!$('vs-reveal').open){$('vs-results-count').textContent='';return}
    const query=normalize($('vs-search').value),filter=$('vs-filter').value;
    const rows=catalog.filter(m=>m.stage===selected&&(!query||query.split(' ').every(w=>normalize(m.title+' '+(m.character||'')).includes(w)))&&(filter==='all'||filter==='time'&&m.timeSensitive||filter==='local'&&m.guide||filter==='reported'&&['reported','disputed'].includes(m.type)||m.type===filter));
    $('vs-results-count').textContent=rows.length+' matching '+(rows.length===1?'entry':'entries')+' · alphabetical, not play order';
    if(!rows.length){out.append(node('p','No matching entry in this chapter. Try another term or filter.','vs-muted'));return}
    for(const m of rows){
      const article=node('article',null,'vs-mission');const box=node('div');
      box.append(node('h4',m.title));const tags=node('p',null,'vs-meta');
      tags.append(node('span',label[m.type]));if(m.character)tags.append(node('span',m.character));
      if(m.timeSensitive)tags.append(node('span','May expire','vs-alert'));
      if(m.transition)tags.append(node('span','Reported transition / save checkpoint','vs-alert'));
      box.append(tags);article.append(box);
      if(m.guide)article.append(link('Atlas walkthrough','./guides.html#'+m.guide));
      else article.append(link('Guide references','./atlas-credits.html#vi-story-path-sources'));
      out.append(article);
    }
  }
  function validate(data){
    if(data?.schema!==1||!Array.isArray(data.missions)||!data.missions.length)throw Error('Invalid mission index');
    const ids=new Set();for(const m of data.missions){
      if(!m||typeof m.id!=='string'||ids.has(m.id)||!Number.isInteger(m.stage)||m.stage<0||m.stage>5||typeof m.title!=='string'||!m.title.trim()||!Object.hasOwn(label,m.type)||!Array.isArray(m.evidence)||!m.evidence.length||m.guide&&!/^vi-mission-[a-z0-9-]+$/.test(m.guide))throw Error('Invalid mission record');
      ids.add(m.id);
    }
    if(stages.some(s=>!data.missions.some(m=>m.stage===s.n)))throw Error('Missing chapter');
    return data.missions;
  }
  for(const s of stages){const button=node('button');button.type='button';button.dataset.stage=String(s.n);button.setAttribute('aria-pressed','false');button.append(node('strong',s.label),node('span',s.region));button.disabled=true;button.addEventListener('click',()=>choose(s.n));$('vs-stages').append(button)}
  $('vs-reveal').addEventListener('toggle',render);$('vs-search').addEventListener('input',render);$('vs-filter').addEventListener('change',render);
  $('vs-readiness').addEventListener('change',()=>{const count=$('vs-readiness').querySelectorAll('input:checked').length;$('vs-readiness-status').textContent=count+' of 3 reported pre-finale conditions marked. '+(count===3?'These conditions alone do not guarantee a reunion ending.':'Review the remaining in-game conditions before advancing.')});
  fetch('./data/vi-story-index-20270102.json').then(r=>{if(!r.ok)throw Error('Unavailable');return r.json()}).then(data=>{
    catalog=validate(data);$('vs-load').textContent=catalog.length+' chapter-associated mission and task references · '+catalog.filter(m=>m.guide).length+' existing Atlas walkthroughs';
    for(const b of $('vs-stages').querySelectorAll('button'))b.disabled=false;
    const q=new URLSearchParams(location.search).get('stage');if(q!==null&&/^[0-5]$/.test(q))choose(+q);
  }).catch(()=>{$('vs-load').textContent='Mission directory unavailable. Open the existing walkthroughs above; your journal and map are unaffected.'});
})();