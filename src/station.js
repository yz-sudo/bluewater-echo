import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lightAt} from './finish.js';
const shared=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,metalness:.21});
const V=(...v)=>new T.Vector3(...v),cache=new Map();
function build(type){
 if(cache.has(type))return cache.get(type);
 const parts=[],rust=0xb04427,steel=0x485f6b,warm=0xe8af4a,white=0xd0d6cc,dark=0x233644;
 let list=[];
 const add=(g,x,y,z,c,rot=0)=>{
  if(g.index)g=g.toNonIndexed();
  g.rotateZ(rot);g.translate(x,y,z);
  const v=new T.Color(c),cols=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<cols.length;i+=3)v.toArray(cols,i);
  g.setAttribute('color',new T.BufferAttribute(cols,3));list.push(g)
 };
 const box=(x,y,z,w,h,d,c,r=0)=>add(new T.BoxGeometry(w,h,d),x,y,z,c,r);
 const tube=(x,y,z,r,h,c)=>add(new T.CylinderGeometry(r,r,h,20),x,y,z,c);
 function finalize(){parts.push(mergeGeometries(list));list.forEach(g=>g.dispose());list=[]}
 for(let i of [-1,1])for(let j of [-1,1]){
  tube(i*3.6,-.2,j*2.5,.53,5.7,dark);tube(i*3.6,1.4,j*2.5,.59,.8,rust);
  box(0,.51,j*2.5,.18,7.9,.18,steel,i*1.07)
 }
 box(0,2.63,0,9.6,.53,7.4,steel);box(0,2.93,0,9.68,.12,7.46,warm);
 for(let z of [-3.51,3.51]){
  for(let i=-9;i<=9;i++)box(i*.5,3.41,z,.036,.81,.036,white);
  box(0,3.8,z,9.13,.048,.048,white)
 }
 finalize();
 for(let j=0;j<2;j++){
  const x=j?2.2:-2.2;
  if(type===1||j){
   for(let z of [-1.5,1.5]){
    tube(x,4.55,z,1.36,3.12,type===1?rust:steel);
    for(let y of [3.22,4.6,6.05])tube(x,y,z,1.406,.144,white);
    tube(x,6.24,z,.39,.28,dark);box(x,4.52,z+1.38,.82,.82,.05,warm,.785)
   }
  }else{
   box(x,4.55,0,3.53,3.07,5,white);box(x,5.22,0,3.61,.46,5.16,dark);
   for(let i=-1;i<=1;i++)box(x+i*1.08,5.22,2.61,.84,.27,.05,warm);
   box(x,6.17,0,3.9,.25,5.44,rust);
  }
  finalize()
 }
 for(let i of [-1,1]){
  box(i*.59,7.24,0,.14,8.64,.14,steel,i*.086);
  for(let k=0;k<7;k++)box(0,4.3+k,0,.068,1.8-k*.115,.08,rust,i*.91)
 }
 tube(0,11.5,0,1.16,.28,warm);
 if(type===0){
  add(new T.SphereGeometry(1.58,24,16),0,13,0,white);
  tube(0,12.94,0,1.601,.15,rust)
 }else{
  box(0,11.99,0,4.09,.74,.21,steel);
  for(let k=-7;k<8;k++)box(k*.26,12.2,0,.09,1,.32,white)
 }
 tube(0,14.18,0,.072,2.38,steel);finalize();
 cache.set(type,parts);return parts
}
export function station(scene,index,compact){
 const type=index%2,mesh=new T.Group(),pieces=build(type).map(g=>new T.Mesh(g,shared));
 mesh.add(...pieces);mesh.position.set(compact?-18:-36,0,compact?-32:-28);
 mesh.rotation.y=.28;scene.add(mesh);
 const lamp=lightAt(mesh,0,15.38,0,0xff4836,2.54);
 const o={mesh,structure:true,name:type?'燃料站':'雷达站',v:{role:'rig'},type,length:8,hp:54,max:54,dead:false,age:0};
 o.collapse=()=>{
  lamp.visible=false;pieces[0].visible=true;
  for(let i=1;i<4;i++){const m=pieces[i],p=V(i===1?-2:i===2?2:0,i===3?5.9:3,0);
   const pivot=new T.Group();pivot.position.copy(p);mesh.add(pivot);pivot.add(m);m.position.sub(p);pieces[i]=pivot}
 };
 o.step=(dt,t,fx,sound)=>{
  if(!o.dead){lamp.scale.setScalar(1.7+Math.max(0,Math.sin(4*t))*2.2);return}
  const prev=o.age;o.age+=dt;
  if(prev>=4.2)return;
  for(let i=1;i<=3;i++){
   const q=Math.max(0,o.age-(i-1)*.17),m=pieces[i];
   m.rotation.z=(i===1?1:-1)*Math.min(1.41,q*q*(i===3?.68:1.7));
   m.position.y=(i===3?5.9:3)-q*q*(i===3?1.22:1.49);
   m.position.x+=(i===1?-1:1)*dt*1.51;
   if(q>2.31)m.visible=false
  }
  if(prev<.69&&o.age>=.69){fx.burst(mesh.position.clone().add(V(1,5,0)),1.34);sound('hit',mesh.position)}
  if(prev<1.66&&o.age>=1.66)fx.splash(mesh.position.clone().add(V(4,0,0)),1.3);
  pieces[0].rotation.x=Math.min(.21,o.age*.083);pieces[0].position.y=-Math.min(1.74,o.age*.58)
 };
 return o
}
