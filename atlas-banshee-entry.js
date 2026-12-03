/* Existing workshop integration for the Elario Banshee edition. */
(function(w){'use strict';
const api=w.ElarioDetailedBuilds;if(!api)return;
const wp=x=>x==='vi'?'vi':x==='v-story'?'story':'online';
function routeFor(x){if(!x||!api.modelOK(x.world,x.model,x.variant))return null;return './atlas-vehicle-configurator.html?'+new URLSearchParams({world:wp(x.world),model:x.model,variant:x.variant})+'#vehicle-showroom'}
function identity(model,vi){const q=new URLSearchParams(w.location.search),world=vi?'vi':q.get('world')==='story'&&model==='banshee'?'v-story':'v-online',variant=q.get('model')===model&&api.modelOK(world,model,q.get('variant'))?q.get('variant'):model==='banshee2'?'900r':'standard';return api.modelOK(world,model,variant)?{world,model,variant}:null}
let current='',observer;
function sync(model,vi){const d=w.document,host=d.getElementById('bansheeLiveMount');if(!host)return;
const x=identity(model,vi),key=x?JSON.stringify(x):'';if(key!==current){observer?.disconnect();host.replaceChildren();current=key}host.hidden=!x;if(!x)return;
d.getElementById('forgeAssetStatus').textContent='ELARIO EDITION · INTERACTIVE CONCEPT';d.getElementById('forgeAssetAvailability').textContent='Customize the retained Banshee-inspired model below. The documented game workshop remains separate.';
if(host.children.length)return;const make=(tag,label)=>{const e=d.createElement(tag);if(label)e.textContent=label;return e};
const nav=make('nav');nav.className='hero-links';nav.setAttribute('aria-label','Banshee build variants');
for(const variant of api.identity[x.world][x.model]){const link=make('a',api.labelFor(x.world,x.model,variant));link.href=routeFor({...x,variant});if(variant===x.variant)link.setAttribute('aria-current','page');nav.append(link)}
const url='./forge-banshee/index.html?'+new URLSearchParams(x),direct=make('a','Open larger editor');direct.href=url;nav.append(direct);
const frame=make('iframe');frame.id='bansheeLiveFrame';frame.title='Interactive Elario Banshee vehicle editor';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-top-navigation-by-user-activation');frame.style.cssText='display:block;border:0;width:100%;height:1100px;min-height:320px;border-radius:12px';
frame.addEventListener('load',()=>{observer?.disconnect();try{const body=frame.contentDocument.body;const fit=()=>{frame.style.height=Math.max(320,Math.ceil(body.getBoundingClientRect().height)+4)+'px'};observer=new ResizeObserver(fit);observer.observe(body);fit()}catch{}});
frame.src=url;host.append(make('h3','Banshee · Elario Edition'),make('p','Live color, rim and lighting editor. Shared concept geometry; game variant builds stay separate.'),nav,frame)}
w.ElarioDetailedViewerRoutes=Object.freeze({routeFor,sync});
})(window);
