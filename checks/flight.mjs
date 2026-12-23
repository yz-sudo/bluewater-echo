import * as T from 'three';
import {advance,flight} from '../src/flight.js';
import assert from 'node:assert/strict';
function shot(kind,move=0,shield=false,hz=60,foe=false){
 const to={length:24,v:{role:'dd'},mesh:new T.Group()};to.mesh.position.z=-73;
 const s=flight(new T.Vector3(0,3,0),to,kind,foe,1);let t=0,max=0,event;
 while(!event&&t<9){
  t+=1/hz;
  if(move===1)to.mesh.position.x=t*4.5;
  if(move===2)to.mesh.position.x=Math.max(0,t-2.6)*13;
  if(move===3)to.dead=t>.31;
  if(move===4)to.mesh.position.x=Math.max(0,t-.15)*10;
  event=advance(s,1/hz,shield);max=Math.max(s.position.y,max)
 }
 console.log(kind,move,hz,event,max.toFixed(3),s.position.toArray().map(x=>x.toFixed(2)),t.toFixed(2));return {event,s}
}
const a=shot('gun',0,false,30),b=shot('gun',0,false,120);
assert.equal(a.event,'hit');assert(a.s.position.distanceTo(b.s.position)<.002);
assert.equal(shot('gun',4).event,'water');
assert.equal(shot('missile',1).event,'hit');
assert.equal(shot('missile',0,true,60,true).event,'shield');
assert.notEqual(shot('missile',3).event,'hit');
assert.notEqual(shot('missile',2,false,60,true).event,'hit');
