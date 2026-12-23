import {model} from '../src/models.js';
import {air,ships} from '../src/catalog.js';
import assert from 'node:assert/strict';
const variants=['A018','A003','A058','A141','A143','S039','S015','A040','A069','A020','A029','A317','A149'];
const data=[...ships,...air],all=[...new Set(data.map(v=>v.role))].map(r=>data.find(d=>d.role===r)).concat(variants.map(q=>data.find(v=>v.id===q)));
for(const v of all){
 const mesh=model(v,false,false).children[0],g=mesh.geometry;
 for(let key of ['position','normal','color'])assert(g.attributes[key].array.every(Number.isFinite),v.name+' '+key);
 g.computeBoundingSphere();assert(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius));
 console.log(v.name, g.attributes.position.count/3,'triangles',g.boundingSphere.radius.toFixed(2));
}
