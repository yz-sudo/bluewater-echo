// Cluster sub-pixel features for distant views. No mutation of the original
// geometry, so the hangar, close-up camera and GLB export keep their full mesh.
import * as T from 'three';
const variants=new WeakMap(),deckVariants=new WeakMap(),pos=new T.Vector3(),saved=[];
function simplify(g,cell){
 const cache=cell===.115?deckVariants:variants;
 if(cache.has(g))return cache.get(g);
 const p=g.attributes.position.array,n=g.attributes.normal.array,c=g.attributes.color.array;
 const ids=new Map(),stride=2048,plane=stride*stride;
 const v=[],a=[],b=[];
 for(let i=0;i<p.length;i+=9){
  let A,B,C;
  for(let j=i;j<i+9;j+=3){
   const code=Math.round(p[j]/cell)+stride*Math.round(p[j+1]/cell)+plane*Math.round(p[j+2]/cell);
   let u=ids.get(code);if(u===undefined){ids.set(code,j);u=j}
   if(j===i)A=u;else if(j===i+3)B=u;else C=u
  }
  if(A===B||A===C||B===C)continue;
  for(let j=0;j<3;j++){
   const k=i+j*3,u=j===0?A:j===1?B:C;
   v.push(p[u],p[u+1],p[u+2]);a.push(n[k],n[k+1],n[k+2]);b.push(c[k],c[k+1],c[k+2])
  }
 }
 const o=new T.BufferGeometry();
 for(const [key,data] of [['position',v],['normal',a],['color',b]])o.setAttribute(key,new T.Float32BufferAttribute(data,3));
 o.computeBoundingSphere();cache.set(g,o);
 g.addEventListener('dispose',()=>o.dispose());return o
}
export function warmModel(root){
 root.traverse(o=>{
  if(!o.userData.cell)return;
  simplify(o.geometry,o.userData.cell);
  if(o.userData.parked)simplify(o.geometry,.115)
 })
}
export function distanceDetail(scene,cam,high){
 scene.updateMatrixWorld();
 scene.traverseVisible(o=>{
  if(!o.isMesh||!o.userData.cell)return;
  const d=pos.setFromMatrixPosition(o.matrixWorld).distanceTo(cam.position),s=o.matrixWorld.getMaxScaleOnAxis();
  if(d/s<(o.userData.cell>.1?75:26))return;
  const cell=!high&&o.userData.parked&&d/s>58?.115:o.userData.cell;
  saved.push(o,o.geometry);o.geometry=simplify(o.geometry,cell)
 })
}
export function restoreDetail(){
 for(let i=0;i<saved.length;i+=2)saved[i].geometry=saved[i+1];
 saved.length=0
}
