'use strict';
const table=require('../docs/rotation-research/objective-cycle-84.json');
const DAY=86400000, EPOCH=Date.parse(table.epochUtc);
const counts={'cayo-chests':[2,20],'hidden-caches':[10,100],shipwreck:[1,30],'cayo-stashes':[2,20],'junk-skydives':[10,25],'ls-tags':[5,30]};
function validate(){if(table.rows.length!==84)throw Error('cycle length');for(const [i,r] of table.rows.entries()){if(r.index!==i)throw Error('cycle index');for(const [g,[n,max]] of Object.entries(counts)){const a=r.groups[g];if(!Array.isArray(a)||a.length!==n||new Set(a).size!==n||Array.from(a).some(x=>!Number.isInteger(x)||x<0||x>=max))throw Error('invalid '+i+' '+g);}}}
function forecast(value){const t=new Date(value).getTime();if(!Number.isFinite(t)||t<EPOCH)throw Error('invalid date');const day=Math.floor((t-EPOCH)/DAY),index=day%84;return {index,checkedAtUtc:new Date(EPOCH+day*DAY).toISOString(),validUntilUtc:new Date(EPOCH+(day+1)*DAY).toISOString(),publishable:false,groups:structuredClone(table.rows[index].groups)};}
validate();
module.exports={forecast,validate};
