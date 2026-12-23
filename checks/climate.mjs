import assert from 'node:assert/strict';
import {climate} from '../src/climate.js';
for(let stage=0;stage<4;stage++){
 const states=new Set(),phases=new Set();
 let prev;
 for(let i=0;i<=120*30;i++){
  const c=climate(stage,i/30);
  states.add(c.weather);phases.add(c.day===1?'day':c.night===1?'night':'gold');
  for(const k of ['rain','mood','fog','flash','day','night']){
   assert.ok(c[k]>=0&&c[k]<=1);
   if(prev&&k!=='flash')assert.ok(Math.abs(c[k]-prev[k])<.02)
  }
  prev=c;
 }
 assert.equal(states.size,4);assert.equal(phases.size,3);
 assert.ok(Math.abs(prev.h-climate(stage,0).h)<1e-6)
}
assert.equal(climate(0,-.08).weather,0);
for(let i=1;i<5;i++)for(let j=1;j<5;j++){
 const c=climate(0,300,i,j);
 assert.equal(c.weather,j-1);assert.equal(c.h,[6,12,18,0][i-1])
}
console.log('PASS 4 full days, boundary continuity, manual lighting & weather');
