import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {ships,air} from '../src/catalog.js';
import {design} from '../src/designs.js';
import assert from 'node:assert/strict';
const catalog=[...ships,...air],seen=new Set(),normalized=new Set(),blueprints=new Set(),counts=[],dir='Ember-GLB/';
const lines=['ships','air'].flatMap(f=>fs.readFileSync('checks/'+f+'.csv','utf8').trim().split('\n'));
assert.equal(catalog.length,647);assert.equal(lines.length,647);
for(let j=0;j<647;j++){
 const v=catalog[j],[id,name,nation,role,code,faces,hash]=lines[j].split(',');
 assert.equal(v.id,id);assert.equal(v.name,name);assert.equal(design(v).code,code);assert(!blueprints.has(code),id);blueprints.add(code);
 const file=fs.readFileSync(dir+id+'.glb');
 assert.equal(file.readUInt32LE(),0x46546c67);assert.equal(file.readUInt32LE(8),file.length);
 const n=file.readUInt32LE(12),meta=JSON.parse(file.subarray(20,20+n).toString());
 assert.equal(meta.meshes[0].name,id+" "+name+" / "+nation);assert.equal(meta.nodes[0].name,meta.meshes[0].name);
 const data=28+n,binary=file.byteOffset+data,[p,,,ix]=meta.accessors;
 assert.equal(file.length-data,meta.buffers[0].byteLength);assert.equal(ix.count,faces*3);
 const indices=new (ix.componentType===5123?Uint16Array:Uint32Array)(file.buffer,binary+meta.bufferViews[1].byteOffset,ix.count);
 const bytes=new Float32Array(file.buffer,binary,p.count*7),raw=new Float32Array(ix.count*3);
 for(let i=0;i<indices.length;i++){
  let q=indices[i];assert(q<p.count);
  for(let a=0;a<3;a++)raw[i*3+a]=bytes[q*7+a]
 }
 const digest=x=>createHash('sha256').update(x).digest('hex');
 assert.equal(digest(raw),hash,id);assert(!seen.has(hash),id);seen.add(hash);
 for(let i=0;i<raw.length;i++){
  let k=i%3;raw[i]=Math.round((raw[i]-p.min[k])/(p.max[k]-p.min[k])*10000)
 }
 let norm=digest(raw);assert(!normalized.has(norm),id);normalized.add(norm);
 counts.push(+faces)
}
console.log({count:seen.size,normalized:normalized.size,designs:blueprints.size,triangles:counts.reduce((a,b)=>a+b),min:Math.min(...counts),max:Math.max(...counts),ships:[Math.min(...counts.slice(0,286)),Math.max(...counts.slice(0,286))],air:[Math.min(...counts.slice(286)),Math.max(...counts.slice(286))]});
fs.writeFileSync(dir+'模型索引.csv','\ufeff编号,名称,舰队,类型,构型,三角面数,位置数据SHA256\r\n'+lines.join('\r\n')+'\r\n');
