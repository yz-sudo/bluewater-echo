import * as T from 'three';

// Short wingtip condensation, sampled along the actual flight path.
// Geometry is reused, with fixed sample spacing independent of frame rate.
export function vapour(scene){
 const limit=56,paths=new WeakMap(),pool=[],tips=new WeakMap();
 const V=(...p)=>new T.Vector3(...p);
 const material=new T.ShaderMaterial({
  side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true,
  uniforms:{tint:{value:new T.Color()}},
  vertexShader:`varying vec2 q;
  void main(){q=uv;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 q;uniform vec3 tint;
  void main(){
   float u=abs(q.x),a=exp(-u*u*4.)*(1.-smoothstep(.01,.96,q.y))*(.43+.06*sin(q.y*28.));
   gl_FragColor=vec4(tint,a);
  }`
 });
 function allocate(){
  const g=new T.BufferGeometry(),index=[];
  for(let k=0;k<limit-1;k++){const j=2*k;index.push(j,j+1,j+2,j+2,j+1,j+3)}
  g.setIndex(index);
  for(const [key,size] of [['position',3],['uv',2]])g.setAttribute(key,new T.BufferAttribute(new Float32Array(limit*2*size),size).setUsage(T.DynamicDrawUsage));
  const ribbon=new T.Mesh(g,material);ribbon.frustumCulled=false;scene.add(ribbon);return ribbon
 }
 function span(g){
  if(!tips.has(g)){
   const attr=g.attributes.position;
   let right=0;
   for(let k=0;k<attr.count;k++)if(attr.getX(k)>attr.getX(right))right=k;
   tips.set(g,V().fromBufferAttribute(attr,right))
  }
  return tips.get(g)
 }
 const tangent=V(),camDir=V(),edge=V();
 return (aircraft,cam,t,night)=>{
  let active=0;
  material.uniforms.tint.value.setRGB(.81-.63*night,.884-.594*night,.959-.499*night);
  for(const f of aircraft){
   const mesh=f.mesh;
   if(!mesh.visible||f.dead||!['jet','strike'].includes(f.v?.role))continue;
   let list=paths.get(mesh);
   if(!list){list=[[],[]];paths.set(mesh,list)}
   const tip=span(mesh.children[0].geometry);
   for(let side=0;side<2;side++){
    const track=list[side],p=tip.clone();p.x*=side?1:-1;p.z+=.045;
    p.multiply(mesh.scale).applyQuaternion(mesh.quaternion).add(mesh.position);
    if(track.length&&(p.distanceToSquared(track[0].p)>48||t-track[0].t>.29))track.length=0;
    if(!track.length||t-track[0].t>.023)track.unshift({t,p});
    const life=f.t!==undefined?.76:1.36;
    while(track.length>limit-1||track.length&&t-track[track.length-1].t>life)track.pop();
    if(track.length<2)continue;
    const ribbon=pool[active]||allocate();pool[active++]=ribbon;ribbon.visible=true;
    const g=ribbon.geometry,{position,uv}=g.attributes;
    for(let k=0;k<=track.length;k++){
     const sample=track[k-1],pt=sample?.p||p,age=sample?(t-sample.t)/life:0;
     const before=track[k-2]?.p||p,after=track[k]?.p||pt;
     tangent.subVectors(before,after);camDir.subVectors(cam.position,pt);
     edge.crossVectors(tangent,camDir).normalize().multiplyScalar(.037+.16*age);
     const x=pt.x+age*age*.36,y=pt.y-age*.18+Math.sin(t*2.47-6*age)*age*.049;
     position.setXYZ(k*2,x-edge.x,y-edge.y,pt.z-edge.z);
     position.setXYZ(k*2+1,x+edge.x,y+edge.y,pt.z+edge.z);
     uv.setXY(k*2,-1,age);uv.setXY(k*2+1,1,age)
    }
    g.setDrawRange(0,track.length*6);position.needsUpdate=uv.needsUpdate=true
   }
  }
  for(;active<pool.length;active++)pool[active].visible=false
 }
}
