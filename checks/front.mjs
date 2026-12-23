import assert from 'node:assert/strict';
import {fronts,route,doctrines,weekInfo,service,beginFront,deploy,think} from '../src/front.js';
assert.deepEqual(route,[0,1,2,4,5,6,7,8,9,3]);
assert.equal(fronts.flatMap(f=>f.waves).length,33);
assert.equal(fronts.reduce((n,f)=>n+f.total,0),147);
const rotation=new Set();
for(let i=0;i<54;i++){
 const monday=weekInfo(new Date(2026,0,5+7*i)),sunday=weekInfo(new Date(2026,0,11+7*i,23,59));
 assert.deepEqual(sunday,monday);
 assert.equal(weekInfo(new Date(2026,0,12+7*i)).id,monday.id+1);
 rotation.add(monday.stage+'-'+monday.modifier)
}
assert.equal(rotation.size,18);
const book={data:{credits:0},save(){}},svc=service(book);
function setup(d=0,stage=4){
 const m={cool:[1,1,1,1],power:1,aaCycle:5,wave:1,elapsed:54,kills:15,stops:5,max:100,hp:100};
 svc.p.doctrine=d;beginFront(m,stage,svc,false);return m
}
let first=setup();
const prize=svc.settle(first,true);assert.equal(prize.pay,60);assert.equal(prize.stars,3);
assert.equal(svc.settle(first,true),prize);assert.equal(svc.p.xp,7);
assert.equal(svc.settle(setup(),true).pay,0);
let loss=setup();loss.wave=3;
assert.equal(svc.settle(loss,false).xp,2);assert.equal(svc.stars(0),3);
svc.p.level=1;assert.equal(svc.settle(setup(),true).pay,90);assert.equal(svc.stars(1),3);
assert.equal(svc.record(4,0).wins,2);assert.equal(svc.record(4,1).wins,1);
assert.equal(doctrines.length,5);
assert.equal(setup(1).cool[2],.82);assert.equal(setup(2).refit,46);assert.equal(setup(3).aaCycle,6);assert.equal(setup(4).cool[1],1.15);
const m=setup();
for(const [name,count,id] of [['air',2,4],['shields',1,2],['rockets',2,0],['turns',2,2]]){
 m.history[name]=count;deploy(m,['ff','jet','dd']);assert.equal(m.strategy.id,id)
}
const damaged={hp:55,max:100,v:{role:'dd'}},guard={v:{role:'ff'}};
m.strategy.id=3;think(m,[],[damaged,guard],6.1);assert.equal(damaged.hp,74);
guard.dead=true;think(m,[],[damaged,guard],7);assert.equal(damaged.hp,74);
m.strategy.id=4;guard.dead=false;think(m,[],[guard],.1);assert.equal(m.airCover,true);
guard.dead=true;think(m,[],[guard],.1);assert.equal(m.airCover,false);
console.log('PASS 33 waves / 147 targets / 54 weeks / 18 contracts / separate grades / repeat rewards / 5 doctrines / tactical reactions and guard removal');
