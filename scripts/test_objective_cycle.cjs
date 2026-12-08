'use strict';
const assert=require('node:assert/strict');
const {forecast,validate}=require('./objective_cycle.cjs');
const DAY=86400000,E=Date.UTC(2019,3,23,6);
validate();
for(let i=0;i<84;i++){const t=E+i*DAY;const a=forecast(t);assert.equal(a.index,i);assert.equal(a.publishable,false);assert.deepEqual(forecast(t+84*DAY).groups,a.groups);assert.equal(forecast(t+DAY-1).index,i);assert.equal(forecast(t+DAY).index,(i+1)%84);assert.equal(Date.parse(a.validUntilUtc)-Date.parse(a.checkedAtUtc),DAY);}
assert.throws(()=>forecast('invalid'));assert.throws(()=>forecast(E-1));
assert.equal(forecast('2026-12-08T06:00:00Z').index,14);
console.log('84 cycle days, rollover, reset boundaries and invalid inputs passed');
