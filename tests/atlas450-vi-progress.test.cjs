const assert=require('node:assert/strict'),api=require('../atlas450-vi-progress.js');assert.equal(api.rows.length,33);assert.equal(api.venues.length,12);assert.equal(new Set(api.rows.map(r=>r[0])).size,33);assert.equal(api.rows.filter(r=>r[4]==='Stunts').reduce((n,r)=>n+r[2],0),397);let raw=null;const store={getItem:()=>raw,setItem:(k,v)=>{assert.equal(k,api.KEY);raw=v}};api.set(store,'stunt-jumps',130);api.set(store,'bridges',170);assert.equal(api.stunts(api.clean(JSON.parse(raw))),300);assert.throws(()=>api.set(store,'bridges',203));assert.throws(()=>api.set(store,'online:gun-van',1));assert.throws(()=>api.set(store,'races',1.5));raw='broken';assert.throws(()=>api.set(store,'races',1));assert.equal(raw,'broken');console.log('Leonida progress counts, isolation and safe save tests passed');
assert.equal(api.arcadeGames.length,4);

const A='vj-'+'a'.repeat(32),B='vj-'+'b'.repeat(32),records=new Map(),s={getItem:k=>records.get(k)??null,setItem:(k,v)=>records.set(k,v)};
api.set(s,'stunt-jumps',23);api.set(s,'stunt-jumps',5,A);api.set(s,'stunt-jumps',8,B);
assert.equal(api.read(s).state.counts['stunt-jumps'],23);assert.equal(api.read(s,A).state.counts['stunt-jumps'],5);assert.equal(api.read(s,B).state.counts['stunt-jumps'],8);
assert.throws(()=>api.set(s,'stunt-jumps',12,A,4));assert.equal(api.read(s,A).state.counts['stunt-jumps'],5);
assert.equal(api.merge(s,{schema:1,profile:A,counts:{'stunt-jumps':120}},A).conflicts,1);
assert.equal(api.read(s,A).state.counts['stunt-jumps'],5);
assert.throws(()=>api.merge(s,{schema:1,profile:B,counts:{}},A));assert.throws(()=>api.read(s,'malformed'));
records.set(api.key(B),JSON.stringify({schema:1,profile:B,counts:{'unknown-future':1}}));assert.throws(()=>api.set(s,'stunt-jumps',1,B));assert.ok(records.get(api.key(B)).includes('unknown-future'));
const C='vj-'+'c'.repeat(32);assert.equal(api.merge(s,{schema:1,profile:C,counts:{races:8}},C).added,1);assert.equal(api.read(s,C).state.counts.races,8);
console.log('Independent activity scopes, safe conflict and backup tests passed');

(async function draftLifecycle(){
 const listeners=new Map(),storage=new Map(),els=new Map();
 class Element {
  constructor(tag){this.tagName=tag;this.children=[];this.dataset={};this.value='';this.validity={badInput:false};}
  set id(v){els.set(v,this)} setAttribute(){} append(...children){this.children.push(...children)} replaceChildren(){this.children=[]} click(){this.clicked=true} remove(){}
 }
 const root=new Element('div');root.id='j450-vi-progress';
 const doc={readyState:'complete',getElementById:id=>els.get(id),createElement:tag=>new Element(tag),addEventListener(){},body:new Element('body')};
 const win={document:doc,location:{search:'?mode=vi',hash:'',href:'http://localhost/?mode=vi'},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},navigator:{},addEventListener:(name,cb)=>listeners.set(name,cb),removeEventListener:(name,cb)=>{assert.equal(listeners.get(name),cb);listeners.delete(name)},confirm:()=>true,URL:{createObjectURL:()=> 'blob:test',revokeObjectURL(){}},Blob:global.Blob,setTimeout(){}};
 api.start(win);
 function find(el,p){if(p(el))return el;for(const child of el.children||[]){const result=find(child,p);if(result)return result}}
 const field=find(root,e=>e.dataset?.progressId==='stunt-jumps'),download=els.get('j450-draft-download'),discard=els.get('j450-discard');
 assert.equal(field.value,'0');assert.equal(download.hidden,true);assert.equal(listeners.has('beforeunload'),false);
 field.value='7';field.oninput();let prevented=false;listeners.get('beforeunload')({preventDefault:()=>prevented=true});assert.ok(prevented);assert.equal(download.hidden,false);
 await field.onchange();assert.equal(api.read(win.localStorage).state.counts['stunt-jumps'],7);assert.equal(listeners.has('beforeunload'),false);
 const before=storage.get(api.KEY);field.value='131';field.oninput();await field.onchange();assert.equal(storage.get(api.KEY),before);assert.equal(listeners.has('beforeunload'),true);
 discard.onclick();assert.equal(field.value,'7');assert.equal(listeners.has('beforeunload'),false);
 field.value='';field.validity.badInput=true;field.oninput();await field.onchange();assert.equal(storage.get(api.KEY),before);assert.match(els.get('j450-status').textContent,/valid whole number/);
 discard.onclick();assert.equal(field.value,'7');assert.equal(listeners.has('beforeunload'),false);
 console.log('PASS activity draft lifecycle, bad number preservation and guard cleanup');
})().catch(e=>{console.error(e);process.exitCode=1});
