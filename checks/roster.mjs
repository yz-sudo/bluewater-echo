import {model} from '../src/models.js';
import {air,ships} from '../src/catalog.js';
import assert from 'node:assert/strict';
const data=[...ships,...air],seen=new Set();
let min=Infinity,max=0;
for(const v of data){
 const mesh=model(v,false,false).children[0],g=mesh.geometry;
 assert.equal(seen.has(v.id),false);seen.add(v.id);
 for(let key of ['position','normal','color'])assert(g.attributes[key].array.every(Number.isFinite),v.name+' '+key);
 g.computeBoundingSphere();assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius));
 const tris=g.attributes.position.count/3;min=Math.min(min,tris);max=Math.max(max,tris);
}
console.log('PASS',seen.size,'core meshes, finite positions/normals/colors and bounds. Triangle range',min,max);
