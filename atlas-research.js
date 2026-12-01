(()=>{'use strict';
const $=id=>document.getElementById(id),COLORS={trailer:'#ffbf75',screenshot:'#8cd3f2',community:'#9cd8b6',leak:'#ca9ed2',other:'#b5bdce'};
const GROUPS=['Locations & Landmarks','Shops & Services','Buildings & Properties','Transport & Infrastructure','Nature & Wildlife','Trailer & Discoveries','Other'];
const ICONS={'Locations & Landmarks':'✦','Shops & Services':'$','Buildings & Properties':'⌂','Transport & Infrastructure':'➤','Nature & Wildlife':'✿','Trailer & Discoveries':'▣','Other':'◇'};
const safe=(s)=>String(s??'').slice(0,500),key='jura-research-66',read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
let positionMode='all',rawRecords=[],records=[],selected=null,route=[],visited=read(key+'-visited',{}),favorites=read(key+'-fav',{}),familyEnabled=new Set(Object.keys(COLORS)),groupEnabled=new Set(GROUPS),totalVisible=[],searching='',shown=60;
// Same Leonida world extent and tile coordinate convention as the current main map.
const LEONIDA_EXTENT=Object.freeze([-12800,-10400,7200,8500]);
const MIN_RESEARCH_Z=-2.5;
function overview(width,height){
 const [x0,y0,x1,y1]=LEONIDA_EXTENT;
 const scale=Math.min(Math.max(1,width-32)/(x1-x0),Math.max(1,height-100)/(y1-y0));
 return {x:(x0+x1)/2,y:(y0+y1)/2,z:Math.max(MIN_RESEARCH_Z,Math.min(5.2,Math.log2(scale*32)))};
}
const RESEARCH_VIEWS=Object.freeze({
 'day':{label:'In-game Map',credit:'In-game day imagery © Rockstar Games / Take-Two via GTADB.org',bounds:[[0,0,2,3],[1,1,5,6],[2,2,10,12],[4,4,20,25],[8,8,41,51],[17,17,83,103],[34,34,167,206]]},
 'yanis,18':{label:'Scaly · YANIS V18',credit:'Yanis V18 · YANIS and GTA VI Mapping Community via GTADB.org',bounds:[[0,0,3,3],[1,1,6,6],[2,2,12,12],[5,5,25,24],[10,10,51,49],[21,21,103,99]]},
 'dupzor,51':{label:'Loki · DUPZOR V51',credit:'DUPZOR V51 · DUPZOR and GTA VI Mapping Community via GTADB.org',bounds:[[0,0,2,2],[0,1,4,5],[0,2,9,11],[0,4,19,23],[0,8,38,47],[0,17,77,94]]}
});
let view='day';
const canvas=$('map'),ctx=canvas.getContext('2d'),camera=overview(390,844),images=new Map();let hits=[],w=0,h=0,dpr=1,drag=null;
function tagFamily(v){const s=[v.family,v.sourceType,v.source,v.evidence,...v.tags].join(' ').toLowerCase();if(/trailer/.test(s))return'trailer';if(/screenshot|screen shot/.test(s))return'screenshot';if(/leak|development footage/.test(s))return'leak';if(/gtadb|community|landmark|contributor/.test(s))return'community';return'other'}
function groupFor(v){const s=(v.name+' '+v.tags.join(' ')+' '+v.category).toLowerCase();if(v.family==='trailer'||/discovery|easter egg|scene/.test(s))return GROUPS[5];if(/bridge|airport|road|highway|rail|station|train|bus|port|dock|marina|pier|tunnel|transit|transport|cell tower/.test(s))return GROUPS[3];if(/shop|store|restaurant|cafe|bar|diner|garage|service|gas station|ammunation|ammunition|bank/.test(s))return GROUPS[1];if(/hotel|apartment|property|building|condo|tower|house|business|residential|office/.test(s))return GROUPS[2];if(/nature|wildlife|forest|park|beach|river|lake|mountain|swamp|grass|island/.test(s))return GROUPS[4];if(/landmark|region|city|town|county|monument|museum|street/.test(s))return GROUPS[0];return GROUPS[6]}
function normalize(source){const dataset=source?.records??source?.landmarks??source;const entries=Array.isArray(dataset)?dataset.map((v,i)=>[i,v]):(dataset&&typeof dataset==='object'?Object.entries(dataset):[]);const result=[];for(const [key,value]of entries){let v;if(Array.isArray(value)){v={name:value[0],x:value[1]?.[0],y:value[1]?.[1],address:value[3],tags:value[6],color:value[7],region:value[2],photo:value[5]}}else if(value&&typeof value==='object')v=value;else continue;if(typeof v.name!=='string'||!v.name.trim())continue;let x=Number(v.x),y=Number(v.y);const positioned=v.x!==null&&v.y!==null&&v.x!==undefined&&v.y!==undefined&&Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x)<100000&&Math.abs(y)<100000;const tags=Array.isArray(v.tags)?v.tags.filter(t=>typeof t==='string').slice(0,30):[];let record={id:String(v.id??key).slice(0,120),name:safe(v.name).slice(0,180),x:positioned?x:null,y:positioned?y:null,positioned,tags,category:safe(v.category||''),region:safe(v.region||v.district||''),address:safe(v.address||''),description:safe(v.description||v.detail||''),source:safe(v.source||'GTADB.org community dataset'),sourceType:safe(v.sourceType||v.evidence||''),sourceUrl:safe(v.sourceUrl||''),photo:safe(v.photoUrl||v.photo||''),family:'',group:''};record.family=tagFamily(record);record.group=groupFor(record);result.push(record)}return result}
function stateId(v){return v.id+'|'+v.name}
function textMatch(v,q){return [v.name,v.id,v.category,v.region,v.address,v.description,v.source,...v.tags].join(' ').toLowerCase().includes(q)}
function coordQuery(q){const m=q.match(/^\s*(-?\d+(?:\.\d+)?)\s*[, ]\s*(-?\d+(?:\.\d+)?)\s*$/);return m?{x:+m[1],y:+m[2]}:null}
function filtered(){const q=$('q').value.toLowerCase().trim(),tag=$('tag').value.toLowerCase().trim(),region=$('region').value;const c=coordQuery(q);return records.filter(r=>(positionMode==='all'||(positionMode==='mapped'?r.positioned:!r.positioned))&&familyEnabled.has(r.family)&&groupEnabled.has(r.group)&&(!region||r.region===region)&&(!tag||textMatch(r,tag))&&(!q||(c?(r.positioned&&Math.hypot(r.x-c.x,r.y-c.y)<600):textMatch(r,q)))&&(!$('hideVisited').checked||!visited[stateId(r)])&&(!$('favoritesOnly').checked||!!favorites[stateId(r)]))}
function renderFilters(){const families=$('families'),groups=$('groups');families.replaceChildren();groups.replaceChildren();const counts={};for(const r of records)counts[r.family]=(counts[r.family]||0)+1;for(const id of Object.keys(COLORS)){const l=document.createElement('label');l.className='check';const c=document.createElement('input');c.type='checkbox';c.checked=familyEnabled.has(id);c.onchange=()=>{c.checked?familyEnabled.add(id):familyEnabled.delete(id);refresh()};const sw=document.createElement('i');sw.className='swatch';sw.style.background=COLORS[id];const name=document.createElement('span');name.append(sw,document.createTextNode(id==='other'?'Other / unspecified':id[0].toUpperCase()+id.slice(1)));const n=document.createElement('small');n.textContent=(counts[id]||0).toLocaleString();l.append(c,name,n);families.append(l)}const groupsCount={};for(const r of records)groupsCount[r.group]=(groupsCount[r.group]||0)+1;for(const id of GROUPS){const l=document.createElement('label');l.className='check';const c=document.createElement('input');c.type='checkbox';c.checked=groupEnabled.has(id);c.onchange=()=>{c.checked?groupEnabled.add(id):groupEnabled.delete(id);refresh()};const s=document.createElement('span');s.textContent=id;const n=document.createElement('small');n.textContent=(groupsCount[id]||0).toLocaleString();l.append(c,s,n);groups.append(l)}$('familyCount').textContent=Object.keys(COLORS).length+' families';$('groupCount').textContent=GROUPS.length+' groups';const regions=[...new Set(records.map(r=>r.region).filter(Boolean))].sort();const old=$('region').value;$('region').replaceChildren(new Option('All regions',''),...regions.map(r=>new Option(r,r)));$('region').value=regions.includes(old)?old:''}
function drawList(){let rows=totalVisible.slice();const mode=$('sort').value;rows.sort((a,b)=>mode==='nearest'?Math.hypot((a.x??99999)-camera.x,(a.y??99999)-camera.y)-Math.hypot((b.x??99999)-camera.x,(b.y??99999)-camera.y):safe(a[mode]).localeCompare(safe(b[mode])));const el=$('resultList');el.replaceChildren();for(const r of rows.slice(0,shown)){const b=document.createElement('button');b.type='button';b.className='result';const name=document.createElement('b');name.textContent=r.name;const meta=document.createElement('small');meta.textContent=[r.region||r.group,r.family,r.positioned?'UNVERIFIED · map pin':'UNVERIFIED · search only',visited[stateId(r)]?'✓ Visited':'',favorites[stateId(r)]?'★':''].filter(Boolean).join(' · ');b.append(name,meta);b.onclick=()=>select(r);el.append(b)}$('more').hidden=shown>=rows.length;$('listTotal').textContent=rows.length.toLocaleString();$('count').textContent=rows.length.toLocaleString()+' results';$('mapped').textContent=rows.filter(r=>r.positioned).length.toLocaleString()+' with pins'}
function refresh(){totalVisible=filtered();drawList();draw();document.dispatchEvent(new Event('jura95:research-refresh'))}
function select(r){selected=r;$('place').hidden=false;$('placeName').textContent=r.name;$('placeSource').textContent='UNVERIFIED · '+r.family.toUpperCase()+' · '+r.group;$('placeRegion').textContent=[r.region,r.category].filter(Boolean).join(' · ')||'Unspecified region';$('placeDescription').textContent=r.description||r.address||'No additional details supplied by this source.';$('placeMeta').textContent=[r.positioned?`Map X ${r.x.toFixed(1)}, Y ${r.y.toFixed(1)}`:'No known map coordinates',r.source,'Community placement, not gameplay-verified'].join(' · ');const ph=$('placePhoto');ph.hidden=true;ph.removeAttribute('src');if(/^https:\/\//i.test(r.photo)&&!r.photo.includes('javascript:')){ph.onload=()=>ph.hidden=false;ph.onerror=()=>ph.hidden=true;ph.src=r.photo}const src=$('placeSourceLink');src.hidden=!/^https:\/\//i.test(r.sourceUrl);if(!src.hidden)src.href=r.sourceUrl;$('placeVisited').textContent=visited[stateId(r)]?'✓ Visited':'Mark visited';$('placeFav').textContent=favorites[stateId(r)]?'★ Favorited':'☆ Favorite';$('placeRoute').disabled=!r.positioned;if(r.positioned){camera.x=r.x;camera.y=r.y;draw()}const u=new URL(location.href);u.searchParams.set('place',r.id);history.replaceState(null,'',u)}
function routeMessage(message){$('routeStatus').textContent=message}
function renderRoute(message=''){
 const root=$('routeList');root.replaceChildren();
 for(const [i,r] of route.entries()){
  const div=document.createElement('div');div.className='route-entry';
  const label=document.createElement('span');label.textContent=(i+1)+'. '+r.name;
  const actions=document.createElement('div');actions.className='route-entry-actions';
  const make=(text,aria,disabled,fn)=>{const b=document.createElement('button');b.type='button';b.textContent=text;b.setAttribute('aria-label',aria+' '+(i+1)+': '+r.name);b.disabled=disabled;b.onclick=fn;return b};
  function move(offset){const j=i+offset;if(j<0||j>=route.length)return;[route[i],route[j]]=[route[j],route[i]];renderRoute('Stop moved.');root.children[j]?.querySelector(offset<0?'button:first-child':'button:nth-child(2)')?.focus()}
  actions.append(make('↑','Move stop up',i===0,()=>move(-1)),make('↓','Move stop down',i===route.length-1,()=>move(1)),make('×','Remove stop',false,()=>{route.splice(i,1);renderRoute('Stop removed.');root.children[Math.min(i,route.length-1)]?.querySelector('button:last-child')?.focus()}));
  div.append(label,actions);root.append(div)
 }
 $('routeTotal').textContent=route.length+' stops';$('routeReverse').disabled=route.length<2;$('routeClear').disabled=!route.length;$('routeCSV').disabled=!route.length;
 routeMessage(message||(!route.length?'Select a mapped research place to start.':'Session-only provisional route · straight lines, not road directions.'));draw()
}
function reconcileRoute(){const prior=route;route=prior.map(r=>records.find(v=>v.positioned&&stateId(v)===stateId(r)&&v.x===r.x&&v.y===r.y)).filter(Boolean);renderRoute(prior.length!==route.length?'Unavailable or changed research stops removed; review your route.':'')}
function clearPlace(){selected=null;$('place').hidden=true;const url=new URL(location.href);url.searchParams.delete('place');history.replaceState(null,'',url);draw()}
function exportCSV(rows,name){const csv=[['Name','X','Y','Region','Category','Source Family','Source','Mapped','Visited','Favorite'].join(',')];for(const r of rows){csv.push([r.name,r.x??'',r.y??'',r.region,r.group,r.family,r.source,r.positioned,!!visited[stateId(r)],!!favorites[stateId(r)]].map(v=>'"'+String(v).replaceAll('"','""')+'"').join(','))}const blob=new Blob([csv.join('\r\n')],{type:'text/csv'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1500)}
function size(){const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;const prior=overview(w,h),atOverview=!w||!h||Math.abs(camera.x-prior.x)<.001&&Math.abs(camera.y-prior.y)<.001&&Math.abs(camera.z-prior.z)<.001;const ratio=Math.min(devicePixelRatio||1,2);if(w===r.width&&h===r.height&&dpr===ratio)return;w=r.width;h=r.height;dpr=ratio;if(atOverview)Object.assign(camera,overview(w,h));canvas.width=Math.max(1,Math.round(w*dpr));canvas.height=Math.max(1,Math.round(h*dpr));draw()}
const scale=()=>Math.pow(2,camera.z)/32;const screen=(x,y)=>({x:w/2+(x-camera.x)*scale(),y:h/2+(camera.y-y)*scale()});const world=(x,y)=>({x:camera.x+(x-w/2)/scale(),y:camera.y-(y-h/2)/scale()});const bounds=()=>RESEARCH_VIEWS[view].bounds;
const TILE_HOSTS=['https://raw.githubusercontent.com/rolux/gtadb.org/main/maps/tiles/','https://raw.githubusercontent.com/rolux/gtadb.org/d406fea099e1df2bce42fd6b87eed04bce646629/maps/tiles/'];
function tile(z,tx,ty){const style=view,id=style+'/'+z+'/'+tx+'/'+ty;if(images.has(id))return images.get(id);const o={state:'loading',img:null};images.set(id,o);
 const attempt=n=>{const img=new Image();o.img=img;img.decoding='async';if(n<2)img.crossOrigin='anonymous';img.onload=()=>{if(view!==style||images.get(id)!==o)return;o.state='ok';draw();document.dispatchEvent(new Event('jura95:research-tile'))};img.onerror=()=>{if(view!==style||images.get(id)!==o)return;if(n<3)attempt(n+1);else{o.state='error';draw()}};img.src=TILE_HOSTS[n%2]+'6/'+style+'/'+z+'/'+z+','+ty+','+tx+'.jpg'+(n%2?'?atlas_tiles=62':'');};attempt(0);return o}
function draw(){if(!w||!h)return;ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.fillStyle='#21445b';ctx.fillRect(0,0,w,h);const z=Math.max(0,Math.min(bounds().length-1,Math.ceil(camera.z))),s=scale(),tileSize=256*Math.pow(2,camera.z-z),left=w/2-(camera.x+16384)*s,top=h/2-(16384-camera.y)*s,range=bounds()[z];let good=0,loading=0,failed=0;for(let ty=Math.max(range[1],Math.floor(-top/tileSize)-1);ty<=Math.min(range[3],Math.ceil((h-top)/tileSize)+1);ty++)for(let tx=Math.max(range[0],Math.floor(-left/tileSize)-1);tx<=Math.min(range[2],Math.ceil((w-left)/tileSize)+1);tx++){const o=tile(z,tx,ty),dx=left+tx*tileSize,dy=top+ty*tileSize;if(o.state==='ok'){ctx.drawImage(o.img,dx,dy,tileSize+.4,tileSize+.4);good++}else{if(o.state==='error')failed++;else loading++;ctx.fillStyle='#27465a';ctx.fillRect(dx,dy,tileSize,tileSize)}}const status=good?`${good} tiles loaded`+(loading?` · ${loading} pending`:'')+(failed?` · ${failed} unavailable`:''):loading?'Loading map tiles…':'Map art unavailable';if($('mapStatus').textContent!==status)$('mapStatus').textContent=status;hits=[];const markers=$('showResearchPins').checked?totalVisible.filter(r=>r.positioned):[];
 const clust=window.TeamJuraClusters96?.group(markers,r=>screen(r.x,r.y),{
   width:w,height:h,cell:camera.z<1.5?52:camera.z<3?44:36,active:camera.z<4.3
 })||markers.map(r=>({count:1,records:[r],pixel:screen(r.x,r.y),world:{x:r.x,y:r.y}}));
 for(const bucket of clust){const p=bucket.pixel;if(p.x<-20||p.x>w+20||p.y<-20||p.y>h+20)continue;
  if(bucket.count>1){
   const radius=Math.max(12,Math.min(25,11+Math.log2(bucket.count)*2.3));
   ctx.beginPath();ctx.arc(p.x,p.y,radius,0,Math.PI*2);
   ctx.fillStyle='#4f246a';ctx.fill();ctx.strokeStyle='#ffc475';ctx.lineWidth=2.3;ctx.stroke();
   ctx.fillStyle='#fff3cd';ctx.font='bold '+(bucket.count>99?'11':'12')+'px system-ui';
   ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(String(bucket.count),p.x,p.y);
   hits.push({x:p.x,y:p.y,cluster:bucket.records,world:bucket.world});continue;
  }
  const r=bucket.records[0],c=COLORS[r.family]||COLORS.other;
  ctx.beginPath();ctx.arc(p.x,p.y,r===selected?8:5,0,Math.PI*2);
  ctx.fillStyle=c;ctx.fill();ctx.strokeStyle=r===selected?'#fff':'#142536';ctx.lineWidth=r===selected?3:1.5;ctx.stroke();
  if(camera.z>=2.5){ctx.fillStyle='#122333';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(ICONS[r.group]||'✦',p.x,p.y+.5)}
  hits.push({x:p.x,y:p.y,r});
 }
 if(route.length>1){ctx.save();ctx.strokeStyle='#f9d28c';ctx.lineWidth=3;ctx.setLineDash([8,6]);ctx.beginPath();route.forEach((r,i)=>{const p=screen(r.x,r.y);if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)});ctx.stroke();ctx.restore()}}
let pointer=null;canvas.addEventListener('pointerdown',e=>{pointer={id:e.pointerId,x:e.clientX,y:e.clientY,originalX:camera.x,originalY:camera.y,moved:false};canvas.setPointerCapture(e.pointerId)});canvas.addEventListener('pointermove',e=>{if(!pointer||pointer.id!==e.pointerId)return;const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.moved=pointer.moved||Math.hypot(dx,dy)>6;camera.x=pointer.originalX-dx/scale();camera.y=pointer.originalY+dy/scale();draw()});canvas.addEventListener('pointerup',e=>{if(!pointer||pointer.id!==e.pointerId)return;if(!pointer.moved){const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;let nearest=null,dist=25;for(const hit of hits){const d=Math.hypot(x-hit.x,y-hit.y);if(d<dist){dist=d;nearest=hit}}if(nearest?.cluster){camera.x=nearest.world.x;camera.y=nearest.world.y;camera.z=Math.min(5.2,camera.z+1.15);draw()}else if(nearest?.r)select(nearest.r)}pointer=null});canvas.addEventListener('pointercancel',e=>{if(pointer?.id===e.pointerId)pointer=null});canvas.addEventListener('wheel',e=>{e.preventDefault();const r=canvas.getBoundingClientRect(),p={x:e.clientX-r.left,y:e.clientY-r.top},prior=world(p.x,p.y);camera.z=Math.min(5.2,Math.max(MIN_RESEARCH_Z,camera.z+(e.deltaY<0?.23:-.23)));const after=world(p.x,p.y);camera.x+=prior.x-after.x;camera.y+=prior.y-after.y;draw()},{passive:false});
async function load(){let data=null,origin='';for(const url of ['./data/gtadb-6.json','./gtadb-v6.json']){try{const res=await fetch(url,{cache:'no-cache'});if(!res.ok)continue;const val=await res.json();const list=normalize(val);if(list.length>0){data=val;origin=url;break}}catch{}}rawRecords=normalize(data);records=rawRecords;reconcileRoute();$('researchSourceStatus').textContent=records.length?`${records.length.toLocaleString()} GTA VI research landmarks loaded · ${records.filter(r=>r.positioned).length.toLocaleString()} provisional coordinates · CC BY 4.0 · GTADB.org`:'No GTA VI research landmarks loaded. Check the snapshot file or network.';$('dataInfo').textContent=`${records.length} source records from ${origin||'none'} · Source quality and locations remain provisional.`;renderFilters();shown=60;refresh();const id=new URL(location.href).searchParams.get('place');if(id){const v=records.find(r=>r.id===id);if(v)select(v);else clearPlace()}else if(selected)clearPlace()}
$('researchMapStyle').onchange=()=>{const next=$('researchMapStyle').value;if(!Object.hasOwn(RESEARCH_VIEWS,next))return;view=next;images.clear();$('researchMapCredit').textContent=RESEARCH_VIEWS[view].credit;draw()};
const researchPins=$('showResearchPins');researchPins.checked=read('jura101-research-pins-visible',false)===true;researchPins.onchange=()=>{save('jura101-research-pins-visible',researchPins.checked);draw()};$('allOn').onclick=()=>{familyEnabled=new Set(Object.keys(COLORS));groupEnabled=new Set(GROUPS);renderFilters();refresh()};$('allOff').onclick=()=>{familyEnabled.clear();groupEnabled.clear();renderFilters();refresh()};$('reset').onclick=()=>{$('q').value='';$('tag').value='';$('region').value='';$('hideVisited').checked=false;$('favoritesOnly').checked=false;familyEnabled=new Set(Object.keys(COLORS));groupEnabled=new Set(GROUPS);renderFilters();refresh()};for(const id of ['q','tag','region','hideVisited','favoritesOnly','sort'])$(id).addEventListener(id==='q'||id==='tag'?'input':'change',()=>{shown=60;refresh()});$('more').onclick=()=>{shown+=60;drawList()};$('csv').onclick=()=>exportCSV(totalVisible,'jura-leonida-research.csv');$('zoomIn').onclick=()=>{camera.z=Math.min(5.2,camera.z+.5);draw()};$('zoomOut').onclick=()=>{camera.z=Math.max(MIN_RESEARCH_Z,camera.z-.5);draw()};$('home').onclick=()=>{Object.assign(camera,overview(w,h));selected=null;$('place').hidden=true;const url=new URL(location.href);url.searchParams.delete('place');history.replaceState(null,'',url);draw()};$('share').onclick=()=>{navigator.clipboard?.writeText(location.href).then(()=>{$('mapStatus').textContent='Map link copied'}).catch(()=>{prompt('Copy map link',location.href)})};$('closePlace').onclick=clearPlace;$('placeVisited').onclick=()=>{if(!selected)return;const k=stateId(selected);visited[k]=!visited[k];save(key+'-visited',visited);select(selected);refresh()};$('placeFav').onclick=()=>{if(!selected)return;const k=stateId(selected);favorites[k]=!favorites[k];save(key+'-fav',favorites);select(selected);refresh()};$('placeRoute').onclick=()=>{if(selected?.positioned){if(route.some(r=>stateId(r)===stateId(selected))){routeMessage('This place is already in the route.');$('routeDetails').open=true;return}if(route.length>=12){routeMessage('12 stops maximum. Remove a stop first.');$('routeDetails').open=true;return}route.push(selected);$('routeDetails').open=true;renderRoute('Stop added.')}};$('placeLink').onclick=()=>{const url=new URL(location.href);url.searchParams.set('place',selected.id);navigator.clipboard?.writeText(url.href).then(()=>{$('mapStatus').textContent='Marker link copied'}).catch(()=>prompt('Copy marker link',url.href))};$('routeReverse').onclick=()=>{route.reverse();renderRoute('Route reversed.')};$('routeClear').onclick=()=>{route=[];renderRoute('Route cleared.')};$('routeCSV').onclick=()=>exportCSV(route,'jura-leonida-route-preview.csv');$('toggleRail').onclick=()=>$('rail').classList.toggle('open');$('reload').onclick=load;$('importData').onchange=async e=>{const f=e.target.files?.[0];if(!f)return;if(f.size>8_000_000){$('dataInfo').textContent='Maximum import size is 8 MB';return}try{const incoming=normalize(JSON.parse(await f.text()));if(!incoming.length)throw Error('No compatible records');records=incoming;clearPlace();reconcileRoute();renderFilters();refresh();$('dataInfo').textContent=`Imported ${incoming.length} records for this session; not automatically published.`}catch(err){$('dataInfo').textContent='Import failed: '+err.message}};

// Team Jura 9.5: internal research-model bridge. Other modules never mutate the source records.
window.TeamJuraResearch95=Object.freeze({
 positionMode:()=>positionMode,
 setPositionMode:(mode)=>{positionMode=['all','mapped','unmapped'].includes(mode)?mode:'all';shown=60;refresh()},
 reloadProgress:()=>{visited=read(key+'-visited',{});favorites=read(key+'-fav',{});refresh()},
 records:()=>records.slice(),visible:()=>totalVisible.slice(),
 camera:()=>({...camera}),mapView:()=>view,overview:()=>overview(w,h),route:()=>route.filter(r=>r.positioned).slice(),
 selected:()=>selected,
 selectId:(id)=>{const found=records.find(r=>r.id===id);if(!found)return false;select(found);return true},
 nextUnvisited:()=>{const next=totalVisible.find(r=>!visited[stateId(r)]);if(!next)return null;select(next);return next},
 stats:()=>({all:records.length,mapped:records.filter(r=>r.positioned).length,searchOnly:records.filter(r=>!r.positioned).length,filtered:totalVisible.length}),
 refresh:()=>refresh(),
 textureDraw:(out,b)=>{
  const g=out.getContext('2d');if(!g)return false;
  g.fillStyle='#21445b';g.fillRect(0,0,out.width,out.height);
  const extent=Math.max(1,b.x1-b.x0),height=Math.max(1,b.y1-b.y0);
  const level=Math.max(0,Math.min(4,Math.round(Math.log2(24576/extent))));
  const span=8192/Math.pow(2,level),boundsRow=bounds()[level];
  let loaded=0;
  const a=Math.max(boundsRow[0],Math.floor((b.x0+16384)/span));
  const c=Math.min(boundsRow[2],Math.ceil((b.x1+16384)/span)-1);
  const top=Math.max(boundsRow[1],Math.floor((16384-b.y1)/span));
  const bottom=Math.min(boundsRow[3],Math.ceil((16384-b.y0)/span)-1);
  if((c-a+1)*(bottom-top+1)>64)return false;
  for(let ty=top;ty<=bottom;ty++)for(let tx=a;tx<=c;tx++){
    const t=tile(level,tx,ty);
    if(!t||t.state!=='ok')continue;
    const x=-16384+tx*span,y=16384-ty*span;
    const dx=(x-b.x0)/extent*out.width,dy=(b.y1-y)/height*out.height;
    const dw=span/extent*out.width,dh=span/height*out.height;
    g.drawImage(t.img,dx,dy,dw+.7,dh+.7);loaded++;
  }
  return loaded>0;
 }
});


// Accessible map keyboard handling: Arrow keys pan; +/- zoom; the accessible list selects individual locations.
canvas.addEventListener('keydown',e=>{const scaleStep=64/scale();let changed=true;
 switch(e.key){case'ArrowLeft':camera.x-=scaleStep;break;case'ArrowRight':camera.x+=scaleStep;break;
 case'ArrowUp':camera.y+=scaleStep;break;case'ArrowDown':camera.y-=scaleStep;break;
 case'+':case'=':camera.z=Math.min(5.2,camera.z+.4);break;
 case'-':case'_':camera.z=Math.max(MIN_RESEARCH_Z,camera.z-.4);break;default:changed=false;}
 if(changed){e.preventDefault();draw()}
});

window.addEventListener('resize',size);size();load();})();