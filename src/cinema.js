import * as T from 'three';
const vertexShader=`varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`;
const sampleShader=`
varying vec2 vUv;
uniform vec2 axis;
uniform sampler2D inputMap;
uniform float extractLight;
vec3 sampleGlow(vec2 p){
 vec3 light=clamp(texture2D(inputMap,p).rgb,0.,22.);
 float lum=max(max(light.r,light.b),light.g);
 return mix(light,light*smoothstep(.56,2.4,lum),extractLight);
}
void main(){
 vec3 c=sampleGlow(vUv)*.227027;
 for(int i=0;i<2;i++){
  vec2 delta=axis*(i==0?1.384615:3.230769);
  c+=(sampleGlow(vUv+delta)+sampleGlow(vUv-delta))*(i==0?.316216:.070270);
 }
 gl_FragColor=vec4(c,1.);
}`;
const combine=`
varying vec2 vUv;
uniform sampler2D colorMap,halo,bloom,depthMap;
uniform vec2 pixel;
uniform float highDetail;
// Compare view-space depth on opposite sides of each sample.
// Subtracting the slope keeps flat deck plates and fuselage sides clean.
float zAt(vec2 uv){
 float q=texture2D(depthMap,uv).r;
 return .15/(1.-q*(1.-.15/1900.));
}
float contact(vec2 uv){
 if(highDetail<.5)return 1.;
 float center=zAt(uv);
 if(center>139.)return 1.;
 float scale=clamp(center*.025,.33,2.);
 float phase=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))*3.14159;
 vec2 axis=vec2(cos(phase),sin(phase));
 float occ=0.;
 for(int k=0;k<8;k++){
  vec2 d=axis*pixel*(1.6+float(k)*1.24)*min(1.8,1./scale);
  vec2 z=(center-vec2(zAt(uv+d),zAt(uv-d)))/scale;
  vec2 w=1.-smoothstep(vec2(.28),vec2(1.6),abs(z));
  vec2 v=clamp(z*12.,-1.,1.)*w;
  occ+=max(0.,v.x+v.y-.069);
  axis=mat2(.362,.932,-.932,.362)*axis;
 }
 return max(.59,1.-occ*.052);
}
uniform float clock,storm;
uniform vec3 solar;uniform float aspect;
vec3 filmic(vec3 x){
 vec3 a=x*(2.1*x+.045);
 return clamp(a/(x*(2.03*x+.63)+.185),0.,1.);
}
void main(){
 vec2 pos=vUv-.5;
 vec3 c=texture2D(colorMap,vUv).rgb;
 // Filter thin rigging and bright deck edges, leaving fine low-contrast surfaces intact.
 vec3 x0=texture2D(colorMap,vUv-vec2(pixel.x,0.)).rgb,x1=texture2D(colorMap,vUv+vec2(pixel.x,0.)).rgb;
 vec3 y0=texture2D(colorMap,vUv-vec2(0.,pixel.y)).rgb,y1=texture2D(colorMap,vUv+vec2(0.,pixel.y)).rgb;
 vec3 avg=(x0+x1+y0+y1)*.25;
 float contrast=length(c-avg)/(length(c)+length(avg)+.09);
 c=mix(c,avg,.31*smoothstep(.19,.85,contrast))*contact(vUv);
 c+=clamp((c-avg)*.23,vec3(-.032),vec3(.049))*(1.-smoothstep(.17,.52,contrast));
 vec3 glow=texture2D(bloom,vUv).rgb*.123+texture2D(halo,vUv).rgb*.11;
 c+=glow*vec3(1.,.95,.88);
 vec2 radial=solar.xy-.5;
 vec2 delta=vUv-solar.xy;
 float visibility=solar.z*smoothstep(.75,3.,texture2D(colorMap,clamp(solar.xy,vec2(.0),vec2(1.))).r);
 float line=exp(-abs(delta.y)*350.)*exp(-abs(delta.x)*9.);
 float haloGlow=exp(-length(delta*vec2(aspect,1.))*9.5);
 float iris=length((pos+radial*.65)*vec2(aspect,1.));
 float ghost=(1.-smoothstep(.069,.078,iris))*.024 + exp(-abs(iris-.072)*150.)*.026;
 c+=visibility*(vec3(1.,.53,.2)*(line*.29+haloGlow*.33)+vec3(.23,.47,.77)*ghost);
 
 // Light from bright gaps in the sky scatters through the mist but is occluded by the fleet.
 if(visibility>.04){
  vec2 stride=(solar.xy-vUv)*.068;
  vec2 at=vUv;
  float shafts=0.;
  for(int j=0;j<9;j++){
   at+=stride;
   vec3 fog=texture2D(bloom,at).rgb;
   shafts+=min(2.4,max(fog.r-fog.b*.62,0.))*(1.-float(j)*.084);
  }
  c+=vec3(1.,.53,.22)*shafts*.033*visibility*exp(-length(delta)*2.1);
  c+=vec3(.26,.34,.46)*exp(-abs(delta.y)*450.)*exp(-abs(delta.x)*5.)*.31*visibility;
 }
 c*=1.108-.89*dot(pos,pos);
 float lum=dot(c,vec3(.22,.7,.08));
 c=mix(c,c*vec3(.84,1.015,1.085)+vec3(.001,.003,.006),1.-smoothstep(.03,.38,lum));
 c=mix(c,c*vec3(1.12,.985,.88),smoothstep(.15,1.4,lum)*.56);
 c=filmic(c);
 c=clamp((c-.14)*1.066+.14,0.,1.);
 c+=vec3(.0015,.0045,.008)*(1.-c);
 c=mix(vec3(dot(c,vec3(.25,.69,.06))),c,1.09-storm*.15);
 c=pow(max(c,vec3(0.)),vec3(.454545));
 float grain=fract(52.982*fract(dot(gl_FragCoord.xy+floor(clock*23.),vec2(.06711056,.00583715))))-.5;
 gl_FragColor=vec4(c+grain*.009,1.);
}`;
export function cinema(renderer){
 const type=renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType;
 const target=(depth=false)=>new T.WebGLRenderTarget(1,1,{type,depthBuffer:depth,magFilter:T.LinearFilter,minFilter:T.LinearFilter});
 const full=target(true),blurX=target(),blurY=target(),haloX=target(),haloY=target(),mirror=target(true);
 full.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType);
 const flat=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const make=(fragmentShader,uniforms)=>new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader,fragmentShader,uniforms});
 const blur=make(sampleShader,{axis:{value:new T.Vector2()},inputMap:{value:null},extractLight:{value:0}});
 const merge=make(combine,{depthMap:{value:full.depthTexture},pixel:{value:new T.Vector2()},highDetail:{value:1},colorMap:{value:full.texture},bloom:{value:blurY.texture},halo:{value:haloY.texture},clock:{value:0},storm:{value:0},solar:{value:new T.Vector3()},aspect:{value:1}});
 let detailed=true;
 const quad=new T.Mesh(new T.PlaneGeometry(2,2),merge);quad.frustumCulled=false;flat.add(quad);
 function resize(w,h,high){
  detailed=high;let samples=high?Math.min(renderer.capabilities.maxSamples,4):0;
  if(samples!==full.samples){full.dispose();full.samples=samples}
  full.setSize(w,h);merge.uniforms.pixel.value.set(1/w,1/h);merge.uniforms.highDetail.value=high?1:0;
  mirror.setSize(Math.ceil(w*(high?.61:.38)),Math.ceil(h*(high?.61:.38)));
  for(let b of [blurX,blurY])b.setSize(Math.ceil(w/(high?3:4)),Math.ceil(h/(high?3:4)));
  for(let b of [haloX,haloY])b.setSize(Math.ceil(w/8),Math.ceil(h/8));
 }
 function pass(input,out,x,y,extract=0){
  blur.uniforms.axis.value.set(x/out.width,y/out.height);blur.uniforms.inputMap.value=input.texture;blur.uniforms.extractLight.value=extract;
  renderer.setRenderTarget(out);renderer.render(flat,cam)
 }
 function paint(scene,camera,t,mood,sun){
  const aim=merge.uniforms.solar.value;
  aim.copy(sun).multiplyScalar(1000).add(camera.position).project(camera);
  aim.set(.5+aim.x*.5,.5+aim.y*.5,aim.z<1&&Math.abs(aim.x)<1&&Math.abs(aim.y)<1?1:0);
  merge.uniforms.aspect.value=camera.aspect;
  renderer.setRenderTarget(full);renderer.render(scene,camera);
  quad.material=blur;pass(full,blurX,1,0,1);pass(blurX,blurY,0,1);if(detailed){pass(blurY,haloX,1.6,0);pass(haloX,haloY,0,1.6)}
  merge.uniforms.halo.value=detailed?haloY.texture:blurY.texture;
  merge.uniforms.clock.value=t;merge.uniforms.storm.value=mood;
  quad.material=merge;renderer.setRenderTarget(null);renderer.render(flat,cam);
 }
 return {resize,paint,mirror}
}
