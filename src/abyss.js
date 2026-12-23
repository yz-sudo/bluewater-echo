import * as T from 'three';
import spectrum from '../art/spectrum.webp';
// Single-pass underwater sky, then the actual boat and its live weapons.
// The surface rays use the same wave spectrum as the open sea.
const sky=`
 uniform sampler2D sea;
 uniform float t,day;
 varying vec3 ray;
 float ripples(vec2 p){
  vec2 q=texture2D(sea,p*.022+vec2(.009,-.011)*t).rg-.5;
  vec2 r=texture2D(sea,p*.066+q*.103+vec2(-.031,.016)*t).rg-.5;
  return abs(dot(q+r*.56,vec2(1.,.56)));
 }
 void main(){
  vec3 v=normalize(ray);
  float h=clamp(v.y+.41,.0,1.);
  vec3 light=normalize(vec3(.56,.47,.78));
  float beam=pow(max(dot(v,light),0.),7.);
  vec3 col=mix(vec3(.0005,.004,.014),vec3(.006,.17,.218),pow(h,1.74));
  float tilt=(v.x-.32*v.z)/(.89-v.y);
  float ca=0.;
  for(int i=0;i<4;i++){
    float f=float(i);
    float u=tilt*(.23+f*.087)+.08*f+.008*sin(t*.49+f*.8);
    float rough=texture2D(sea,vec2(u,.67+f*.119+t*.006)).x;
    ca+=pow(max(rough,0.),4.)*.51;
  }
  col+=vec3(.025,.24,.31)*(ca+.23)*(.07+beam*2.6)*smoothstep(-.6,.42,v.y);
  if(v.y>.028){
   vec2 p=cameraPosition.xz+v.xz*(-cameraPosition.y)/v.y;
   float fold=ripples(p);
   float scope=smoothstep(.04,.33,v.y);
   float gloss=pow(max(0.,dot(v,light)),12.);
   vec3 surf=vec3(.004,.135,.22)*(.28+fold*1.8)+vec3(.19,.71,.77)*gloss*(.16+3.4*fold);
   surf+=vec3(.47,.9,1.)*smoothstep(.17,.52,fold)*gloss*2.;
   col=mix(col,surf,scope*.74);
  }
  if(v.y<-.065){
   vec2 bed=cameraPosition.xz+v.xz*(-24.-cameraPosition.y)/v.y;
   float sand=texture2D(sea,bed*.023).r+texture2D(sea,bed*.24).b*.21;
   col+=vec3(.017,.058,.068)*sand*smoothstep(.1,.55,-v.y)*(.53+ripples(bed)*2.);
  }
  gl_FragColor=vec4(col*(.47+.63*day),1.);
 }`;
export function abyss(){
 const scene=new T.Scene(),waves=new T.TextureLoader().load(spectrum);
 waves.wrapS=waves.wrapT=T.RepeatWrapping;
 const clock={value:0},day={value:1};
 const shell=new T.Mesh(new T.SphereGeometry(410,36,18),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{t:clock,day,sea:{value:waves}},
  vertexShader:'varying vec3 ray;void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:sky
 }));
 scene.add(shell);shell.renderOrder=-15;
 const soft=new T.HemisphereLight(0x84deff,0x254864,1.7),key=new T.DirectionalLight(0xbefff3,6.1),edge=new T.DirectionalLight(0x4ebaff,3.1);
 scene.add(soft,key,edge);edge.position.set(-5,1.5,-2);key.position.set(5,7,6);
 scene.fog=new T.FogExp2(0x063e50,.018);
 let seed=99523;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 const dust=[];
 for(let i=0;i<2400;i++)dust.push(rand()-.5,rand(),rand()-.5);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(dust,3));
 const snow=new T.Points(g,new T.ShaderMaterial({
  uniforms:{t:clock,center:{value:new T.Vector3()},yaw:{value:0},len:{value:1}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float t,len,yaw;uniform vec3 center;varying float a;
  void main(){
   vec3 p;float size=1.;
   if(position.y<.68){
    p=vec3(position.x*64.,mod(position.y*35.+t*.31,24.)-12.,mod(position.z*64.+t*1.67,64.)-32.);
    p.x+=sin(t*.7+p.z);a=.31*fract(position.x*53.);
   }else{
    float z=fract(position.x+t*.51);
    float w=.19+z*1.37;
    p=vec3(w*position.z*2.,(position.y-.86)*5.8*w+z*z*2.7-.16,len*.48+z*12.);
    p.xz=mat2(cos(yaw),-sin(yaw),sin(yaw),cos(yaw))*p.xz;
    a=(1.-z)*.64;size=1.38;
   }
   vec4 mv=viewMatrix*vec4(center+p,1.);
   gl_Position=projectionMatrix*mv;
   float d=-mv.z;a*=smoothstep(.7,5.,d)*(1.-smoothstep(23.,52.,d));
   gl_PointSize=clamp(size*46./max(d,1.),1.,8.);
  }`,fragmentShader:`varying float a;void main(){
   float d=length(gl_PointCoord-.5);gl_FragColor=vec4(.41,.86,1.,a*(1.-smoothstep(.15,.5,d)));
  }`
 }));
 snow.frustumCulled=false;scene.add(snow);
 const sun=new T.Vector3(0,1,0);
 let prev,copy;
 return function paint(fx,cam,t,ops,sky){
  const boat=ops.sub.mesh;clock.value=t;day.value=1-(sky?.night||0);
  shell.position.copy(cam.position);
  const hull=boat.children[0];
  if(prev!==hull){
   if(copy){scene.remove(copy);copy.material.dispose()}
   prev=hull;copy=new T.Mesh(hull.geometry,hull.material.clone());
   const patch=hull.material.onBeforeCompile;
   copy.material.onBeforeCompile=shader=>{
    patch(shader);
    shader.uniforms.seconds=clock;shader.uniforms.waterNoise={value:waves};
    shader.fragmentShader='uniform float seconds;uniform sampler2D waterNoise;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 uvSea=surfaceP.xz*.041+surfaceP.y*vec2(.051,.018);
     vec2 uvFlow=texture2D(waterNoise,uvSea+seconds*.012).rg-.5;
     float rays=texture2D(waterNoise,uvSea*.67-uvFlow*.126-seconds*.019).g;
     float caustic=pow(max(0.,1.-abs(rays-.5)*4.),6.);
     float edge=pow(1.-max(dot(normal,normalize(vViewPosition)),0.),3.);
     outgoingLight+=vec3(.012,.07,.085)*caustic*smoothstep(-.76,1.4,surfaceP.y);
     outgoingLight+=vec3(.01,.14,.19)*edge*(.42+smoothstep(-1.4,1.1,surfaceP.y));
     #include <opaque_fragment>`)
   };
   scene.add(copy)
  }
  copy.position.copy(boat.position);copy.quaternion.copy(boat.quaternion);copy.scale.copy(boat.scale);
  key.intensity=4.4+day.value*3.2;
  scene.fog.density=.335/cam.position.distanceTo(boat.position);
  snow.material.uniforms.yaw.value=boat.rotation.y;snow.material.uniforms.center.value.copy(boat.position);snow.material.uniforms.len.value=ops.sub.length;
  const fish=ops.fish.map(f=>[f.mesh,f.mesh.parent]);
  try{for(const [mesh] of fish)scene.add(mesh);fx.paint(scene,cam,t,0,sun)}
  finally{for(const [mesh,parent] of fish)parent.add(mesh)}
 }
}
