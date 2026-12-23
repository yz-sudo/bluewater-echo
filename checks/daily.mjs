import assert from 'node:assert/strict';
import {career} from '../src/career.js';
import {progressBook,dateInfo} from '../src/expedition.js';
let value=JSON.stringify({earned:[0,1],chief:1,paint:[1,2]});
const store={getItem:()=>value,setItem:(key,v)=>{value=v}};
let now=new Date(2026,11,23,23,59),book=career(store),ledger=progressBook(book,()=>now);
assert.equal(book.data.credits,80);
assert.equal(book.earn(0),false);
assert.equal(ledger.buy(7),false);assert.equal(ledger.buy(6),true);assert.equal(ledger.buy(6),false);
book.data.paint[0]=6;book.save();
book=career(store);assert.equal(book.data.paint[0],6);assert.equal(book.data.credits,0);
ledger=progressBook(book,()=>now);
const types=new Set();
for(let j=0;j<366;j++){
 const d=ledger.today();assert.equal(d.tasks.length,3);assert.equal(d.paid.length,0);
 let expected=book.data.credits;
 for(const item of d.tasks){
  const {key,count,reward}=item;
  types.add(key);assert.equal(ledger.claim(key),false);
  for(let i=1;i<count;i++)assert.ok(!ledger.add(key));
  assert.equal(ledger.add(key).key,key);assert.equal(ledger.claim(key),true);
  assert.equal(ledger.claim(key),false);expected+=reward;
  assert.equal(book.data.credits,expected);
 }
 const prev=d.key;
 book=career(store);ledger=progressBook(book,()=>now);
 assert.equal(ledger.today().paid.length,3);
 now=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1,0,0);
 assert.notEqual(dateInfo(now).key,prev)
}
assert.equal(types.size,8);
console.log('PASS · 366 daily rotations / 8 goal types / no repeated claims / old profile / purchases and persistence')
