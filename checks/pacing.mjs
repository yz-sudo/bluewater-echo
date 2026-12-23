import assert from 'node:assert/strict';
import {pacer} from '../src/pacing.js';
for(const hz of [30,60,75,90,120,144,165,240]){
 let accept=pacer(),n=0;
 for(let i=0;i<hz*60;i++)if(accept(i*1000/hz))n++;
 assert.ok(Math.abs(n-Math.min(60,hz)*60)<=1,hz+'Hz '+n);
 console.log('Input',hz,'Hz ->',n/60,'FPS over synthetic minute')
}
const clock=pacer();let n=0;
for(let i=0;i<3600;i++)if(clock(i*1000/60+Math.sin(i)*1.59))n++;
assert.equal(n,3600);assert.ok(clock(65000));assert.equal(clock(65005),false);
