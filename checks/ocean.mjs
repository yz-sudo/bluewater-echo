import assert from 'node:assert/strict';
import * as T from 'three';
import {wakes} from '../src/wakes.js';
import {ride} from '../src/swell.js';
const ship={mesh:new T.Object3D(),length:30,v:{role:'cv'}};
const trail=wakes();
let active;
const surface={setRenderTarget(){},setClearColor(){},render(s){active=s.children[0]}};
function sample(t){
 const pose=ship.mesh.position.clone(),attitude=ship.mesh.quaternion.clone();
 const reset=ride([ship],t,.93);
 assert.ok(Number.isFinite(ship.mesh.position.y));
 reset();
 assert.ok(attitude.equals(ship.mesh.quaternion)&&pose.equals(ship.mesh.position));
 trail.update(surface,t,[ship],true);
 const a=active.geometry.attributes.position;
 assert.ok(a.array.every(Number.isFinite));
 return i=>(a.getX(i*2)+a.getX(i*2+1))*.5
}
for(let split of [30,60,120]){
 ship.mesh.position.set(0,0,0);ship.mesh.rotation.y=0;
 for(let k=0;k<split;k++)sample(k/split);
 ship.mesh.position.x=3;ship.mesh.rotation.y=.46;
 const at=sample(1.01);
 assert.ok(at(0)>5.9&&Math.abs(at(21))<.001,'old trail must remain in place through turn');
 const before=active.geometry.attributes.position.array.slice();
 sample(1.01);assert.deepEqual(active.geometry.attributes.position.array,before);
 for(let i=0;i<split*17;i++)sample(1.1+i/split);
 assert.ok(at(21)>8,'old foam must dissipate');
 console.log('PASS',split,'Hz: turn history, still frame, foam decay, restored simulation pose');
}

for(let i=0;i<360;i++){
 ship.mesh.rotation.y=Math.PI+.53*Math.sin(i/50);
 ship.mesh.rotation.z=.02*Math.cos(i/45);
 const before=ship.mesh.rotation.clone();
 ride([ship],i/60,.74)();
 assert.ok(before.equals(ship.mesh.rotation),'render changed enemy pitch / yaw / roll');
 assert.ok(new T.Vector3(0,1,0).applyQuaternion(ship.mesh.quaternion).y>.99,'inverted hull');
}
console.log('PASS 360 stern-facing frames retain heading and upright hull');
