// A bounded pool of tumbling deck plates. These are cosmetic and never collide with gameplay objects.
import * as T from 'three';
export function wreckage(scene){
 const count=84,metal=new T.MeshStandardMaterial({color:0xffffff,side:T.DoubleSide,roughness:.53,metalness:.5});
 const plates=new T.InstancedMesh(new T.BoxGeometry(1,1,1),metal,count);
 plates.frustumCulled=false;plates.visible=false;scene.add(plates);
 const obj=new T.Object3D(),tint=new T.Color(),list=[];
 let state=483;
 const u=()=>((state=state*48271%2147483647)/2147483647);
 function scatter(p,size){
  for(let j=0;j<23;j++){
   const az=u()*Math.PI*2,speed=4+u()*12,height=(3+u()*11)*size*.69;
   const x=Math.cos(az),z=Math.sin(az);
   list.push({p:p.clone().add(new T.Vector3(x,.3,z)),v:new T.Vector3(x*speed,height,z*speed),age:0,angle:az,
    spin:u()*12-6,scale:new T.Vector3(.15+u()*.52,.039+u()*.059,.23+u()*.94),heat:u()})
  }
  if(list.length>count)list.splice(0,list.length-count)
 }
 function step(dt,splash){
  let n=0;
  for(const b of list){
   b.age+=dt;b.v.y-=16*dt;b.v.multiplyScalar(Math.exp(-dt*.43));b.p.addScaledVector(b.v,dt);
   if(b.p.y<.1||b.age>2.8){if(b.heat>.76&&b.p.y<.1)splash(b.p,.27);continue}
   obj.position.copy(b.p);obj.scale.copy(b.scale);
   obj.rotation.set(b.angle+b.spin*b.age,3*b.age,b.age*(b.spin+2));
   obj.updateMatrix();plates.setMatrixAt(n,obj.matrix);
   const k=Math.exp(-b.age*2.7)*b.heat;
   tint.setRGB(.034+3.6*k,.039+.41*k,.05+.022*k);plates.setColorAt(n,tint);
   list[n++]=b
  }
  list.length=plates.count=n;plates.visible=n>0;
  if(n){plates.instanceMatrix.needsUpdate=true;plates.instanceColor.needsUpdate=true}
 }
 return {scatter,step,clear(){list.length=0;plates.visible=false}}
}
