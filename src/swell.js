import * as T from 'three';
import {beamOf} from './wakes.js';
// x, z, wavelength, amplitude, initial phase. Both water mesh and ships
// sample the long waves. Capillary ripples affect only the radiance.
const bands=[
 [.36,.933,38,.227,2.42],[.714,.7,20.6,.186,.11],[-.4,.916,14.1,.147,1.41],
 [.185,.983,9.7,.091,5.16],[.923,.385,6.78,.068,3.13],
 [-.65,.76,5.29,.052,5.41],[.41,.912,3.67,.044,1.79],
 [.811,.586,2.75,.028,1.09],[-.24,.971,1.86,.021,4.22]
];
const fixed=x=>x.toFixed(5);
export const waveCode=bands.map(([x,z,l,h,p])=>'train(point,dh,p,vec2('+fixed(x)+','+fixed(z)+'),'+fixed(l)+','+fixed(h)+','+fixed(p)+');').join('\n');
function height(x,z,t,storm){
 let h=0;
 for(const [dx,dz,len,a,phase] of bands){
  const k=6.2831853/len;
  h+=a*Math.sin(k*(dx*x+dz*z)-t*Math.sqrt(3.72*k)+phase)
 }
 return h*(1+.7*storm)
}
// Apply only for drawing. Position integration, shots and radar keep their own clocks.
export function ride(ships,t,storm){
 const saved=[];
 for(const f of ships){
  const m=f.mesh;if(!m.visible||!f.length)continue;
  const p=m.position,a=m.rotation.y,s=Math.sin(a),c=Math.cos(a),l=.355*f.length,w=f.length*beamOf(f);
  const h=(d,r)=>height(p.x+d*s+r*c,p.z+d*c-r*s,t,storm);
  const fore=h(-l,0),aft=h(l,0),port=h(0,-w),star=h(0,w);
  // Keep the original Euler branch. At a heading near pi, restoring a
  // quaternion can rewrite pitch and roll as pi before AI sets the new yaw.
  saved.push([m,p.y,m.rotation.clone()]);
  p.y+=(fore+aft+port+star+2*h(0,0))*.133;
  m.rotateX(.74*Math.atan2(fore-aft,l*2));
  m.rotateZ(.61*Math.atan2(star-port,w*2))
 }
 return ()=>{for(const [m,y,q] of saved){m.position.y=y;m.rotation.copy(q)}}
}
export function bowSpray(scene){
 const n=1050,geometry=new T.BufferGeometry(),data=new Float32Array(n*4);
 let seed=13372;for(let i=0;i<data.length;i++)data[i]=(seed=seed*16807%2147483647)/2147483647;
 geometry.setAttribute('seed',new T.BufferAttribute(data,4));
 geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(n*3),3));
 const pools=[];
 const vertexShader=`
 attribute vec4 seed;
 uniform float now,mood,beam,hull,pixels;
 varying float opacity;
 void main(){
  float side=seed.x>.5?1.:-1.;
  float age=fract(now*(1.17+seed.y*.89)+seed.z);
  float crest=.73+.27*sin(3.8*now+side+.67*seed.w);
  float k=age*(1.-age)*4.;
  float along=.046+seed.y*seed.y*.127+age*(.105+seed.w*.124);
  float edge=beam*(1.-exp(-along*12.));
  float x=(edge*.94+age*(.019+seed.w*.052))*side;
  float y=(.004+k*(.005+seed.w*seed.w*.027)*crest)*(1.+mood*.48);
  vec4 pos=modelViewMatrix*vec4(vec3(x,y,along-.5)*hull,1.);
  gl_Position=projectionMatrix*pos;
  gl_PointSize=clamp((.0007+.00285*seed.y*seed.y)*hull*pixels/max(.1,-pos.z),1.,6.);
  opacity=k*(.28+.34*seed.w)*smoothstep(0.,1.52,gl_PointSize);
 }`;
 const fragmentShader=`uniform float gain;varying float opacity;
 void main(){
  vec2 q=gl_PointCoord*2.-1.;float a=max(0.,1.-dot(q,q));
  gl_FragColor=vec4(vec3(.82,1.02,1.12)*gain,a*a*opacity);
 }`;
 return (ships,t,mood,night,pixels,high)=>{
  let i=0;geometry.setDrawRange(0,high?n:n/2);
  for(const f of ships){
   if(!f.mesh.visible||!f.length||f.v?.role==='ss'||f.washPower<.08)continue;
   if(!pools[i]){
    const uniforms={};for(const key of ['now','mood','beam','hull','pixels','gain'])uniforms[key]={value:1};
    const p=new T.Points(geometry,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader,transparent:true,depthWrite:false}));
    p.matrixAutoUpdate=false;p.frustumCulled=false;scene.add(p);pools.push(p)
   }
   const p=pools[i++],u=p.material.uniforms;
   p.visible=true;p.matrix.compose(f.mesh.position,f.mesh.quaternion,new T.Vector3(1,1,1));p.matrixWorldNeedsUpdate=true;
   u.now.value=t+i*1.3;u.mood.value=mood;u.beam.value=beamOf(f);u.hull.value=f.length;u.pixels.value=pixels;u.gain.value=(f.washPower??1)*(1-.81*night)*(1-.31*mood)
  }
  for(;i<pools.length;i++)pools[i].visible=false
 }
}
