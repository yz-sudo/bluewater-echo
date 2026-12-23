import * as T from 'three';

// A ship travels forward relative to the scrolling ocean even while holding its
// station in the tactical view. Each sample keeps its own heading as it recedes.
const count=128,span=13.6,period=span/(count-1),extent=148;
const beamOf=f=>f.civilian?.106:({cv:.107,lp:.107,ss:.052,ff:.08,cg:.064,dd:.071,pc:.068})[f.v?.role]||.084;
export {beamOf};
export function wakes(){
 const map=new T.WebGLRenderTarget(1024,1024,{depthBuffer:false,stencilBuffer:false});
 const camera=new T.OrthographicCamera(-1,1,1,-1,0,1),scene=new T.Scene(),paths=new WeakMap();
 const material=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,depthTest:false,side:T.DoubleSide,forceSinglePass:true,
 uniforms:{clock:{value:0}},vertexShader:`
 attribute float power;
 varying vec3 strip; varying float thrust;
 void main(){
  strip=vec3(uv,position.z);thrust=power;
  gl_Position=vec4(position.xy/148.,0.,1.);
 }`,fragmentShader:`
 varying vec3 strip; varying float thrust;
 uniform float clock;
 void main(){
  float s=strip.y,age=s/2.72,x=strip.x,b=strip.z;
  float u=abs(x);
  float fade=thrust*(1.-smoothstep(.24,1.,age))*smoothstep(.0,.12,s);
  float slip=s*.56+.96*x;
  float eddy=sin(39.*slip-clock*2.2+sin(13.*x+s*16.))*.014;
  float axle=abs(u-b*.56-eddy-.026*sin(13.*s-2.*clock)*age);
  float core=exp(-pow(axle/(b*.64+.046*s),2.))*smoothstep(.09,.25,s);
  float fan=exp(-pow(u/(b*1.07+.079*s),2.))*smoothstep(.08,.31,s);
  float leg=.183+s*.245;
  float ripple=u-leg;
  float theta=(ripple+.015*sin(s*9.-clock))*166.-clock*3.;
  float inner=(.54+.46*cos(theta))*exp(-abs(ripple+.069)*16.);
  float breaker=exp(-abs(ripple)*43.)+.54*inner;
  float rollers=sin(24.*s-clock*3.4+sin(x*49.+s*5.)*.88);
  float crossSea=cos(53.*x+sin(8.*s+clock*.56)*2.);
  float foam=(core*(.63+.14*rollers)+fan*(.34+.12*crossSea))*fade;
  breaker*=.85+.25*rollers;
  gl_FragColor=vec4(foam,fade*breaker,fade*fan,1.);
 }`});
 const index=[];
 for(let i=0;i<count-1;i++){const j=i*2;index.push(j,j+1,j+2,j+2,j+1,j+3)}
 function create(){
  const geo=new T.BufferGeometry();
  for(const [name,size] of [['position',3],['uv',2],['power',1]])geo.setAttribute(name,new T.BufferAttribute(new Float32Array(count*2*size),size).setUsage(T.DynamicDrawUsage));
  geo.setIndex(index);const obj=new T.Mesh(geo,material);obj.frustumCulled=false;scene.add(obj);return obj
 }
 let lastDraw=-1,priorCount=-1;
 function update(renderer,t,ships,high){
  if(!high&&map.width===640&&priorCount===ships.length&&t>=lastDraw&&t-lastDraw<.031)return;
  lastDraw=t;priorCount=ships.length;
  const size=high?1536:640;if(map.width!==size)map.setSize(size,size);
  material.uniforms.clock.value=t;let active=0;
  for(const f of ships){
   const ship=f.mesh;if(!ship.visible||!f.length||active>=8)continue;
   const obj=scene.children[active++]||create(),{position,uv,power}=obj.geometry.attributes;
   obj.visible=true;
   const x=ship.position.x,z=ship.position.z,a=ship.rotation.y,L=f.length,b=beamOf(f);
   const now={x,z,power:f.washPower??1,s:Math.sin(a),c:Math.cos(a),t};
   let history=paths.get(ship);
   if(!history||t<history[0].t||t-history[0].t>1||Math.hypot(history[0].x-x,history[0].z-z)>10){
    history=Array.from({length:count},(_,i)=>({...now,t:t-period*i}));paths.set(ship,history)
   }
   if(t-history[0].t>=period){history.unshift(now);history.length=count}
   for(let i=0;i<count;i++){
    const p=i===0?now:history[i-1],s=.2*(t-p.t),w=L*(.242+.36*s);
    const back=(s+.241)*L;
    const X=p.x+p.s*back,Z=p.z+p.c*back;
    for(let j=0;j<2;j++){
     let d=(j*2-1)*w;
     power.setX(i*2+j,p.power);position.setXYZ(i*2+j,X+p.c*d,Z-p.s*d,b);uv.setXY(i*2+j,d/L,s)
    }
   }
   power.needsUpdate=position.needsUpdate=uv.needsUpdate=true
  }
  for(let j=active;j<scene.children.length;j++)scene.children[j].visible=false;
  renderer.setRenderTarget(map);renderer.setClearColor(0,0);renderer.render(scene,camera)
 }
 return {map,update}
}
