import {model} from '../src/models.js';
import {ships,air} from '../src/catalog.js';
import {glb} from '../src/export.js';
import {design} from '../src/designs.js';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const mode=process.argv[2],dir='Ember-GLB';
fs.mkdirSync(dir,{recursive:true});
const seen=new Map(),rows=[];
for(let v of mode==='ships'?ships:air){
 let g=model(v,false,false).children[0].geometry;
 let a=g.attributes.position.array;
 for(let k of ['position','normal','color'])assert(g.attributes[k].array.every(Number.isFinite),v.name);
 let fp=createHash('sha256').update(a).digest('hex');assert(!seen.has(fp),'DUP '+v.id+' '+seen.get(fp));seen.set(fp,v.id);
 let buf=glb(g,v);fs.writeFileSync(dir+'/'+v.id+'.glb',buf);
 rows.push([v.id,v.name,v.nation,v.title,design(v).code,a.length/9,fp].join(','));
 if(rows.length%50===0)console.log(rows.length,v.name)
}
fs.writeFileSync('checks/'+mode+'.csv',rows.join('\n')+'\n');
console.log('done',rows.length)
