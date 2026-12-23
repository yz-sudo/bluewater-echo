import assert from 'node:assert/strict';
import {fleetBook,episode,endings,patrol} from '../src/meridian.js';
const key='bluewater-polaris-v1',old='bluewater-meridian-v1';
let runs=0;
for(const path of [-1,0,1,3,null,'1'])for(const signal of [-1,0,1,4])for(const part of [0,1,2,3,4])for(const explored of [-2,0,1,5,6,'0']){
 const raw=JSON.stringify({path,signal,part,explored,ships:{good:{xp:38,fit:0},bad:3},log:'bad',best:7,history:[3,8,3,-1,{}]});
 const b=fleetBook({getItem:()=>raw});
 const d=b.data;
 assert.deepEqual(d.history,[3]);assert.equal(b.rank(b.ship({id:'good'})),2);
 assert.equal(b.ship({id:'bad'}).xp,0);
 assert.equal(patrol(b).zone===null,d.explored===5);
 if(d.part===3)assert.ok(endings[d.path*2+d.signal]);
 else{if(!d.part)b.choose(0);if(d.part===2)b.choose(1);assert.ok(episode(d).waves.length)}
 runs++
}
const data=new Map([[key,'{broken'],[old,JSON.stringify({path:1,part:1,history:[2],ships:{old:{xp:62,fit:0}},elite:true})]]);
const store={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)};
const b=fleetBook(store);assert.equal(b.data.part,1);assert.equal(episode(b.data).kind,'relayRun');b.save();
assert.equal(fleetBook(store).ship({id:'old'}).xp,62);assert.equal(fleetBook(store).data.elite,true);
const disabled=fleetBook({getItem(){throw Error('denied')},setItem(){throw Error('quota')}});
disabled.choose(0);assert.equal(disabled.saved,false);assert.ok(episode(disabled.data));
console.log('PASS',runs,'mixed record combinations + legacy fallback, XP, difficulty, disabled storage');
