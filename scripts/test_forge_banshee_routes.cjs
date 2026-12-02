const assert=require('node:assert/strict');
const api=require('../atlas-forge-detailed-builds.js'),route=require('../atlas-forge-detailed-viewer-routes.js');
let count=0;
for(const [world,models] of Object.entries(api.identity))for(const [model,variants] of Object.entries(models))for(const variant of variants){
 const u=new URL(route.routeFor({world,model,variant}),'https://example.invalid/');
 assert.equal(u.pathname,'/forge-detailed/banshee/index.html');assert.deepEqual(Object.fromEntries(u.searchParams),{world,model,variant});count++;
}
assert.equal(count,7);
for(const value of [null,{}, {world:'vi',model:'banshee',variant:'standard'},{world:'v-online',model:'banshee2',variant:'hsw'},{world:'v-story',model:'banshee',variant:'hsw'},{world:'vi',model:'vi_banshee',variant:undefined},{world:'vi',model:'__proto__',variant:'standard'}])assert.equal(route.routeFor(value),null);
console.log('PASS seven exact detailed build routes; rejected cross-world and invalid variants');
