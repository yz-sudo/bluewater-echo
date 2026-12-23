import {waves,ripple,advanceWaves} from '../src/pressure.js';
import assert from 'node:assert/strict';
for(const hz of [30,60,120]){
 ripple({x:10,y:14,z:3},2);assert.ok(waves.every(w=>!w.w));
 ripple({x:0,y:.2,z:4},1);ripple({x:.5,y:0,z:4},1.3);assert.equal(waves.filter(w=>w.w).length,1);
 for(let j=0;j<16;j++)ripple({x:j*5,y:.3,z:7},1.51);
 assert.equal(waves.filter(w=>w.w).length,6);
 for(let j=0;j<4*hz;j++)advanceWaves(1/hz);
 assert.ok(waves.every(w=>w.w===0));
 console.log('PASS',hz,'Hz airburst / near-hit merge / capacity / decay')
}
