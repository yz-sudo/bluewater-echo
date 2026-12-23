import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// A single painted rescue tender, beam, navigation lamps and a world-space escort link.
export function polarSea(scene){
 const root=new T.Group(),boat=new T.Group(),parts=[];
 scene.add(root);root.add(boat);
 const add=(g,c,x,y,z)=>{
  if(g.index)g=g.toNonIndexed();g.translate(x,y,z);
  const rgb=new T.Color(c),a=new Float32Array(g.attributes.position.count*3);
  for(let j=0;j<a.length;j+=3)rgb.toArray(a,j);
  g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
 };
 const bar=(x,y,z,w,h,l,c)=>add(new T.BoxGeometry(w,h,l),c,x,y,z);
 const orange=0xff5815,white=0xfff6da,iron=0x172732;
 bar(0,.42,0,2.38,.92,5.15,orange);bar(0,.86,.1,2.32,.19,4.98,iron);
 for(const d of [-1,1]){
  add(new T.CapsuleGeometry(.45,4.75,5,12).rotateX(Math.PI/2),orange,d*1.21,.88,0);
  for(const z of [-1.93,-.75,.75,1.93])add(new T.CylinderGeometry(.46,.46,.18,12).rotateX(Math.PI/2),white,d*1.21,.88,z);
  bar(d*.98,1.6,.7,.12,1.65,.1,white)
 }
 bar(0,1.41,1.35,1.78,.89,1.32,white);bar(0,2,1.33,1.79,.45,1.34,0x133c4b);
 bar(0,2.31,1.32,2.3,.17,1.82,orange);bar(.28,2.95,1.4,.08,1.41,.08,iron);
 bar(.67,3.49,1.4,.73,.36,.08,0xffc138);
 for(const z of [-1.6,-.5])bar(0,1.19,z,1.74,.14,.45,white);
 for(const d of [-1,1])bar(.49*d,1.14,2.83,.67,1.21,.62,iron);
 boat.add(new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,roughness:.51})));
 const flash=new T.Mesh(new T.SphereGeometry(.18,10,8),new T.MeshBasicMaterial({color:new T.Color(12,6,1)}));flash.position.set(-.53,2.6,1.5);boat.add(flash);
 // A dashed signal line and a pulse that converges on the escort.
 const geo=new T.BufferGeometry(),buf=new Float32Array(3*25);geo.setAttribute('position',new T.BufferAttribute(buf,3));
 const link=new T.Line(geo,new T.LineDashedMaterial({color:0x76ffe1,dashSize:1.2,gapSize:.72,transparent:true,opacity:.86}));
 link.frustumCulled=false;root.add(link);
 const pulse=new T.Mesh(new T.RingGeometry(.94,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x78ffe2,side:T.DoubleSide,transparent:true,depthWrite:false}));root.add(pulse);
 const jam=new T.Mesh(new T.CylinderGeometry(7,7,5,48,1,true),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{now:{value:0}},vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float now;varying vec2 q;void main(){float line=fract(q.y-now*.55);float stripe=step(.61,fract(28.*q.x));gl_FragColor=vec4(1.,.29,.071,(1.-q.y)*(.08+.82*pow(line,12.)+.38*stripe*pow(1.-q.y,8.)));}'}));
 root.add(jam);
 return (t,m,photo,quiet,sky,party)=>{
  const a=m?.voyage;root.visible=!!a&&!m.cruise&&!m.ops.deepCam;if(!root.visible)return;
  const z=a.zone;
  boat.visible=!!z&&!a.done&&((m.wave===1&&a.kind==='rescue')||m.wave===2&&a.order===0&&a.kind!=='escort');
  if(boat.visible){
   boat.position.set(z.x,.35+Math.sin(t*1.77)*.21,z.z);boat.rotation.set(.09*Math.sin(t*1.64),-.84,.09*Math.sin(t*2.5));
   flash.scale.setScalar(quiet?1:1.29+.59*Math.sin(t*4))
  }
  jam.visible=!!a.blocked&&!photo;
  if(jam.visible){jam.position.copy(a.jammer.mesh.position);jam.position.y=3.2;jam.material.uniforms.now.value=quiet?0:t}
  link.visible=pulse.visible=!!m.convoy&&a.escorting&&!photo;
  if(!link.visible)return;
  const p=party[0].mesh.position,q=m.convoy.mesh.position;
  for(let i=0;i<=24;i++){
   const u=i/24;buf[3*i]=p.x+(q.x-p.x)*u;buf[3*i+1]=3.1+4*u*(1-u)*3;buf[3*i+2]=p.z+(q.z-p.z)*u
  }
  geo.attributes.position.needsUpdate=true;
  let attr=geo.attributes.lineDistance;
  if(!attr){attr=new T.BufferAttribute(new Float32Array(25),1);geo.setAttribute('lineDistance',attr)}
  const dist=Math.hypot(q.x-p.x,q.z-p.z);
  for(let i=0;i<25;i++)attr.setX(i,i*dist/24-(quiet?0:t*2));attr.needsUpdate=true;
  pulse.position.set(q.x,.84,q.z);const u=quiet?.42:(t*.6)%1;
  pulse.scale.setScalar(4+8*u);pulse.material.opacity=.61*(1-u)
 }
}
