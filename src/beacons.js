import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
// Navigation aids sit on the swell. Each buoy is batched into a single painted mesh.
export function beacons(scene){
 const kit=new T.Group();scene.add(kit);
 const paint=new T.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.57});
 function beacon(col,r,mode){
  const group=new T.Group(),parts=[],buoy=new T.Group();kit.add(group);group.add(buoy);
  function part(geo,color,x,y,z){
   let g=geo.index?geo.toNonIndexed():geo;g.translate(x,y,z);
   const c=new T.Color(color),a=new Float32Array(g.attributes.position.count*3);
   for(let i=0;i<a.length;i+=3)c.toArray(a,i);
   g.setAttribute('color',new T.BufferAttribute(a,3));parts.push(g)
  }
  const box=(w,h,d,...a)=>part(new T.BoxGeometry(w,h,d),...a);
  const cyl=(t,b,h,...a)=>part(new T.CylinderGeometry(t,b,h,18),...a);
  if(mode===1){
   box(3.7,2.4,3,0x139887,0,1,0);
   for(const s of [-1,1]){box(.18,2.6,3.1,0x193042,s*1.29,1,0);box(3.82,.22,3.12,0xeed8ac,0,1+s*.91,0)}
   for(let i=0;i<2;i++)box(i?.48:1.8,i?1.8:.48,.08,0xf4ffea,0,1,1.55)
  }else if(mode===2){
   part(new T.IcosahedronGeometry(1.5,2),0x332d2b,0,.52,0);
   for(let i=0;i<9;i++)part(new T.CylinderGeometry(.14,.19,1,6).translate(0,1.68,0).rotateZ(.99).rotateY(i*.698),0xbb4229,0,.52,0)
  }else{
   cyl(1.55,2.2,1.15,0xfb8829,0,.39,0);cyl(1.63,1.68,.17,0x172737,0,.96,0);
   cyl(.46,.96,2.45,0xffb13f,0,2.11,0);cyl(.65,.8,.64,0xfff9dc,0,2,0);
   cyl(.79,.79,.17,0x25323e,0,3.4,0);cyl(.4,.4,.75,col,0,3.85,0);
  }
  buoy.add(new T.Mesh(mergeGeometries(parts),paint));
  const mat=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.87,depthWrite:false,side:T.DoubleSide});
  const ring=new T.Mesh(new T.RingGeometry(r-.32,r,80).rotateX(-Math.PI/2),mat);group.add(ring);
  const pulse=ring.clone();group.add(pulse);
  const lamp=new T.Mesh(new T.SphereGeometry(.4,10,8),new T.MeshBasicMaterial({color:new T.Color(col).multiplyScalar(6)}));
  lamp.position.y=[4.1,2.5,2.1][mode];buoy.add(lamp);
  const beam=new T.Mesh(new T.CylinderGeometry(.42,1.7,12,16,1,true),new T.ShaderMaterial({uniforms:{tint:{value:new T.Color(col)}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec2 v; void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;uniform vec3 tint;void main(){gl_FragColor=vec4(tint,.58*pow(1.-v.y,2.));}'}));beam.position.y=6;group.add(beam);
  return (o,t,clock)=>{
   group.visible=!!o;if(!o)return;group.position.set(o.x,.62,o.z);
   buoy.visible=!o.tender;buoy.position.y=Math.sin(t*2.36)*.27;buoy.rotation.z=Math.cos(t*2)*.082;buoy.rotation.y=t*.22;
   lamp.scale.setScalar(.83+.27*Math.sin(t*(mode===2?16:4)));pulse.scale.setScalar(clock??.82+.15*Math.sin(t*2.7));mat.opacity=.74+.2*Math.sin(t*4)
  }
 }
 const target=beacon(0xffcd50,9.5,0),crate=beacon(0x48ffdd,8,1),mine=beacon(0xff442b,10,2);
 // Silhouettes of gulls follow staggered banking turns over the headland.
 const geom=new T.BufferGeometry(),positions=new Float32Array(15*12*3);
 geom.setAttribute('position',new T.BufferAttribute(positions,3).setUsage(T.DynamicDrawUsage));
 const flock=new T.Mesh(geom,new T.MeshBasicMaterial({color:0x293343,side:T.DoubleSide}));flock.frustumCulled=false;scene.add(flock);
 return (t,m,photo,quiet)=>{
  const a=m?.voyage;kit.visible=!!a&&!m.ops.deepCam&&!photo;
  if(kit.visible){target(!a.done&&a.zone,t);crate(a.drop,t);mine(a.storm,t,a.storm?.ttl/4.5)}
  flock.visible=!m;if(m)return;
  let idx=0;const u=quiet?1:t;
  for(let i=0;i<15;i++){
   const p=u*.087+i*.046,x=42+Math.sin(p)*31+i*1.2,y=11+Math.sin(i*13)*2.6+Math.cos(p*2)*1.6,z=61+Math.cos(p)*18+i*1.38;
   const lift=.46*Math.sin(u*4.1+i*3.6)*Math.max(0,Math.sin(p*3.2+i))+.11;
   for(const side of [-1,1])for(const [w,h,d] of [[0,0,-.24],[.45,.19,.02],[0,0,.41],[.45,.19,.02],[1,lift,.32],[.14,.07,.28]]){
    positions[idx++]=x+side*w;positions[idx++]=y+h+.18*side*w*Math.sin(p*3);positions[idx++]=z+d-.62*w*side
   }
  }
  geom.attributes.position.needsUpdate=true
 }
}
