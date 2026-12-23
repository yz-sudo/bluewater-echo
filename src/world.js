import {waves as pressure,packetShader} from './pressure.js';
import {distanceDetail,restoreDetail} from './detail.js';
import {abyss} from './abyss.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {air} from './atmosphere.js';
import cloudUrl from '../art/cumulus.webp';
import {wakes,beamOf} from './wakes.js';
import {waveCode,ride,bowSpray} from './swell.js';
import {archipelago} from './coast.js';
import * as T from 'three';
import skyUrl from '../art/dawn.jpg';
import wavesUrl from '../art/spectrum.webp';
import {cinema} from './cinema.js';
export const scene=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.15,1900),renderer=new T.WebGLRenderer({alpha:false,powerPreference:'high-performance'});
document.querySelector('#view').appendChild(renderer.domElement);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
const fx=cinema(renderer),mirrorCam=new T.PerspectiveCamera(),mirrorMatrix=new T.Matrix4(),focus=new T.Vector3(),up=new T.Vector3(0,1,0),clip=new T.Plane(up,0),plane=new T.Plane(),v4=new T.Vector4(),corner=new T.Vector4();
let high=false;
let scale=.93,frames=0,cost=0,reflectFrame=0,slow=0,fast=0;
export function adapt(dt){
 if(dt<=0||dt>.18)return;
 cost+=Math.min(dt,.04);if(dt>.021)slow++;
 if(++frames<60)return;
 const avg=cost/frames;frames=cost=0;
 fast=avg<(high?.021:.01682)?fast+1:0;
 const next=avg>(high?.029:.0176)&&slow>3?Math.max(high?.78:.63,scale-.065):fast>=7?Math.min(high?1:.93,scale+.035):scale;
 slow=0;if(next!==scale)fast=0;
 if(Math.abs(next-scale)>.008){scale=next;resize()}
}
export function resize(){
 const pixel=scale*Math.min(devicePixelRatio,high?1.5:1.27,Math.sqrt((high?3400000:1320000)/(innerWidth*innerHeight)));
 renderer.setPixelRatio(pixel);renderer.setSize(innerWidth,innerHeight);
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
 fx.resize(renderer.domElement.width,renderer.domElement.height,high);
 renderer.shadowMap.enabled=high;reflectFrame=0;
}
export function quality(){high=!high;scale=high?1:.93;frames=cost=slow=fast=0;resize();return high}
export const qualityLevel=()=>high;
resize();addEventListener('resize',resize);
const loader=new T.TextureLoader();
let sky=loader.load(skyUrl,tex=>{
 const env=tex.clone();env.colorSpace=T.SRGBColorSpace;env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.72;scene.environmentRotation.y=1.3
});sky.wrapS=T.RepeatWrapping;
let waves=loader.load(wavesUrl);waves.wrapS=waves.wrapT=T.RepeatWrapping;waves.anisotropy=4;
const sun=new T.Vector3(.432,.048,.90).normalize();
const key=new T.DirectionalLight(0xffcd92,3.55);key.position.set(46,34,98);key.castShadow=true;
Object.assign(key.shadow.camera,{left:-42,right:42,top:42,bottom:-42,near:2,far:205});key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.000135;key.shadow.normalBias=.014;
const skyFill=new T.HemisphereLight(0xc4dcff,0x546478,1.02);
const rim=new T.DirectionalLight(0xb3dcff,1.13);rim.position.set(-40,26,-51);
scene.add(key,skyFill,rim);
scene.fog=new T.FogExp2(0x96adba,.00238);
export const embers=Array.from({length:6},()=>new T.Vector4(0,0,0,0));
const cumulus=loader.load(cloudUrl);cumulus.wrapS=T.RepeatWrapping;
const trail=wakes(),spray=bowSpray(scene);
const U={impacts:{value:pressure},wakeMap:{value:trail.map.texture},cumulus:{value:cumulus},embers:{value:embers},radiance:{value:0},moon:{value:0},sheetLight:{value:0},dusk:{value:0},fogBank:{value:0},atlas:{value:sky},slopes:{value:waves},sun:{value:sun},clock:{value:0},storm:{value:0},mirrorMap:{value:fx.mirror.texture},mirrorMatrix:{value:mirrorMatrix},ships:{value:Array.from({length:8},()=>new T.Vector4())},beams:{value:new Float32Array(8)},heading:{value:Array.from({length:8},()=>new T.Vector2())}};
const dome=new T.Mesh(new T.SphereGeometry(1450,48,32),new T.ShaderMaterial({uniforms:U,side:T.BackSide,depthWrite:false,vertexShader:`
 varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:air+`
 varying vec3 dir;void main(){gl_FragColor=vec4(skyLight(normalize(dir),0.),1.);}`}));
dome.renderOrder=100;scene.add(dome);
// The water only needs a low-frequency sky probe, independent of camera pose.
// Update cloud radiance a few times a second and keep the solar glint per pixel.
const probe=new T.WebGLRenderTarget(384,112,{depthBuffer:false,type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});
probe.texture.wrapS=T.RepeatWrapping;
const skyQuad=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
const skyPass=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{...U},depthTest:false,depthWrite:false,
 vertexShader:'varying vec2 point;void main(){point=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:air+`varying vec2 point;void main(){
  float a=(point.x-.5)*6.2831853,y=point.y;
  float x=sqrt(max(0.,1.-y*y));
  gl_FragColor=vec4(skyLight(vec3(sin(a)*x,y,cos(a)*x),1.6),1.);
 }`
}));
skyPass.frustumCulled=false;skyQuad.add(skyPass);
U.skyProbe={value:probe.texture};U.liveSky={value:0};
let lastProbe=-10,oldDay=0,oldNight=0,oldStorm=0;
function updateProbe(t,d,n,mood){
 U.liveSky.value=high?1:0;
 if(high)return;
 if(t>=lastProbe&&t-lastProbe<.18&&Math.abs(oldDay-d)+Math.abs(oldNight-n)+Math.abs(oldStorm-mood)<.1)return;
 renderer.setRenderTarget(probe);renderer.render(skyQuad,quadCam);
 lastProbe=t;oldDay=d;oldNight=n;oldStorm=mood
}
const oceanVert=`
 uniform float clock,storm;
 uniform mat4 mirrorMatrix;uniform vec4 impacts[6];
 uniform vec4 ships[8];uniform float beams[8];uniform vec2 heading[8];
 varying float breakers;varying vec3 wp;varying vec3 swell;varying vec4 projected;
 void train(inout vec3 pos,inout vec2 dh,vec2 p,vec2 direction,float len,float height,float phase){
  float k=6.2831853/len;
  float a=k*dot(direction,p)-clock*sqrt(3.72*k)+phase;
  float h=height*(1.+.7*storm);
  pos.xz+=direction*(cos(a)*h*1.18);
  pos.y+=h*sin(a);dh+=direction*k*h*cos(a);
 }
 void main(){
  vec2 p=position.xy*2.;p=p*(69.+991.*pow(abs(p),vec2(6.)));
  vec3 point=vec3(p.x,0.,p.y);vec2 dh=vec2(0.);
  ${waveCode}
  ${packetShader}
  // The moving bow displaces a raised wedge of water on both sides.
  for(int i=0;i<8;i++){
   vec4 f=ships[i];if(f.z<.01)break;
   vec2 r=(point.xz-f.xy)/f.z;if(dot(r,r)>.36)continue;
   vec2 axis=heading[i],side=vec2(axis.y,-axis.x);
   float u=dot(r,side),v=dot(r,axis)+.5;
   if(v<-.05||v>.61)continue;
   float edge=abs(u)-beams[i]*(1.-exp(-max(0.,v)*11.))-.011;
   float shelf=exp(-edge*edge*886.)*smoothstep(-.019,.079,v)*(1.-smoothstep(.128,.596,v));
   float h=f.w*shelf*(.0091+.0024*sin(43.*v-clock*4.1));
   point.y+=f.z*h;
   dh-=side*sign(u)*1772.*edge*h;
  }
  swell=normalize(vec3(-dh.x,1.-.22*clamp(point.y,-.93,1.),-dh.y));
  wp=point;projected=mirrorMatrix*vec4(point.x,0.,point.z,1.);
  gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
 }`;
const oceanFrag=air+`
 uniform sampler2D mirrorMap,wakeMap,skyProbe;uniform float liveSky;
 uniform vec4 embers[6];uniform vec4 ships[8]; uniform float beams[8];uniform vec2 heading[8];
 varying float breakers;varying vec3 wp;varying vec3 swell;varying vec4 projected;
 vec3 layer(vec2 uv){return texture2D(slopes,uv).xyz*2.-1.;}
 void main(){
  vec2 p=wp.xz;vec3 v=normalize(cameraPosition-wp);
  float dist=length(cameraPosition-wp),t=clock;
  p+=vec2(sin(p.y*.16+t*.16)+cos(p.x*.054+t*.07),sin(p.x*.22-t*.09)+sin(p.y*.071))*.88;
  p+=vec2(sin(dot(p,vec2(.091,.076))+t*.17),sin(dot(p,vec2(.06,-.124))-t*.11))*1.46;
  mat2 turn=mat2(.82,-.572,.572,.82);
  vec3 n1=layer((p-vec2(.63,1.23)*t)*.024);
  vec3 n2=layer(turn*(p+vec2(.32,-.48)*t)*.061+n1.xy*.004);
  vec3 n3=layer((p-vec2(.28,.22)*t)*.127+n2.xy*.006);
  vec3 n4=layer(turn*(p+vec2(.17,-.06)*t)*.361+n3.xy*.009);
  float farFade=1.-smoothstep(54.,205.,dist);
  vec2 ripples=n1.xy*.119+turn*n2.xy*.086+(n3.xy*.057+turn*n4.xy*.044)*(.35+.65*farFade);
  vec2 wakeUV=(wp.xz+n1.xy*.71+n2.xy*.46+n3.xy*.19)/296.+.5;
  vec3 tracks=texture2D(wakeMap,wakeUV).rgb;
  ripples+=tracks.g*(n4.xy*.16+n2.xy*.09);
  ripples+=tracks.r*(n3.xy*.092+n4.xy*.11);
  // Beyond the resolved wave footprint, blend subpixel ripples into a smooth Fresnel horizon.
  float fading=smoothstep(120.,350.,dist);
  vec3 filtered=mix(swell,vec3(0.,1.,0.),fading*.86);
  vec3 normal=normalize(filtered+vec3(ripples.x,0.,ripples.y)*(1.+storm*.35)*(1.-fading*.83));
  float ndv=clamp(dot(v,normal),.0,1.);
  float fres=.021+.934*pow(1.-ndv,5.);
  fres*=1.-.18*min(1.,tracks.r+tracks.g+breakers);
  vec3 R=reflect(-v,normal);R.y=abs(R.y);
  float crest=wp.y+.115*n1.z+.06*n2.z;
  float front=smoothstep(-.78,.86,crest);
  vec3 sea=mix(vec3(.0009,.011,.024),vec3(.004,.071,.115),front);
  float backlight=pow(clamp(dot(-v,sun),0.,1.),4.);
  float thin=smoothstep(.11,.82,crest)*(1.-smoothstep(.45,.93,ndv));
  sea+=vec3(.005,.146,.139)*thin*(.31+backlight);
  float cloudShadow=texture2D(slopes,wp.xz*.00124-vec2(.0012,.00165)*clock).b;
  sea*=.63+.55*smoothstep(.29,.71,cloudShadow);
  // Transmitted light through thin crests facing the sun.
  float lee=clamp(dot(-swell.xz,sun.xz)*3.8+.35,0.,1.);
  float scatter=thin*lee*(.16+1.21*backlight)*(1.-storm*.55);
  sea+=vec3(.004,.284,.239)*scatter;
  float prism=clamp(.52+.32*n2.y+.23*n1.z+.2*n4.y,0.,1.);
  float waveTop=smoothstep(.26,.78,crest+prism*.2);
  sea+=vec3(.001,.194,.212)*waveTop*prism*(.33+backlight*.6)*lee*(1.-storm*.72);
  sea*=.8+.29*prism;
  sea+=vec3(.0,.047,.061)*max(dot(normal,normalize(vec3(.5,.25,.81))),0.);
  float forward=clamp(dot(R,sun),0.,1.);
  // Tight, broken ice-blue edge light on the sides of high crests.
  float rimIce=smoothstep(.36,.92,crest)*pow(1.-clamp(ndv,0.,1.),2.);
  sea+=vec3(.009,.15,.18)*rimIce*(.6+.92*lee);
  vec3 incident=liveSky>.5?skyLight(R,1.6):texture2D(skyProbe,vec2(.5+atan(R.x,R.z)*.159155,R.y)).rgb;
  vec2 screen=projected.xy/projected.w*.5+.5;
  vec2 offset=vec2(normal.x+.27*normal.z,normal.z+.42*normal.x);
  offset*=vec2(.079,.18)*clamp(68./dist,.26,1.56);
  vec4 ref=texture2D(mirrorMap,clamp(screen+offset,vec2(.002),vec2(.998)));
  vec4 ref2=texture2D(mirrorMap,clamp(screen+offset*.58,vec2(.002),vec2(.998)));
  ref=mix(ref,ref2,.35);
  float weight=clamp(ref.a*1.18,0.,1.);
  vec3 reflected=mix(incident,ref.rgb/max(ref.a,.05),weight);
  // Integrate the narrow highlight over the pixel footprint to tame sparkle.
  float broaden=min(.012,fwidth(forward)*.25+.0011*storm);
  float sunRay=2.48*exp((forward-1.)*549.)+.147*pow(forward,59.);
  sunRay+=2.8*pow(forward,214.)*smoothstep(.49,.89,prism)*(1.-fading);
  sunRay+=pow(max(0.,dot(normalize(R.xz),normalize(sun.xz))),185.)*.19*backlight*prism;
  sunRay+=10.5*exp((forward-1.)/(.00028+broaden))*.00028/(.00028+broaden);
  float surfaceShine=pow(clamp(dot(reflect(-v,normalize(swell)),sun),0.,1.),25.);
  sunRay+=surfaceShine*pow(clamp(.52+n4.x*.68+n3.y*.55,0.,1.),7.)*.56;
  sea*=mix(vec3(1.),vec3(.096,.13,.228),moon);
  vec3 col=mix(sea,reflected,fres);
  col+=mix(mix(vec3(1.,.398,.092),vec3(.776,.919,1.),radiance),vec3(.132,.237,.484),moon)*sunRay*(1.-weight)*(1.-storm*.6);
  float foam=0.;float shadow=0.;float churn=0.;
  float detail=clamp(.53+n1.z*.34+n2.z*.41+n3.z*.44+n4.z*.43,0.,1.);
  float cells=1.-smoothstep(.04,.31,abs(n3.g+n4.x*.39+n2.x*.43));
  float froth=clamp(.16+.83*detail+cells*.245,0.,1.);
  foam=(tracks.x*.74+tracks.y*.63)*froth;
  churn=tracks.z*.73+tracks.g*.48;
  for(int i=0;i<8;i++){
   vec4 f=ships[i];if(f.z<.01)break;
   vec2 rel=wp.xz-f.xy;if(dot(rel,rel)>1.16*f.z*f.z)continue;float s=heading[i].x,c=heading[i].y;
   vec2 q=vec2(rel.x*c-rel.y*s,rel.y*c+rel.x*s)/f.z;
   if(q.y<-.62||q.y>.93||abs(q.x)>.53)continue;
   float beam=beams[i],ax=abs(q.x);
   float along=q.y+.5;
   float thickness=beam*(1.-exp(-max(0.,along)*12.))+beam*.032;
   float off=ax-thickness;
   float side=off+.009*n3.z+.013*n1.z+.006*n2.z;
   float bow=exp(-max(side,0.)*67.)*smoothstep(-.026,.035,along)*(1.-smoothstep(.14,.85,along));
   float hull=exp(-abs(side)*77.)*smoothstep(-.01,.07,along)*(1.-smoothstep(.91,1.07,along));
   float crossWave=ax-.034-along*.25+.011*n2.x+.005*n3.y;
   float ridge=exp(-abs(crossWave)*67.)*smoothstep(.04,.16,along)*(1.-smoothstep(.48,1.27,along));
   float pulse=.5+.5*sin(56.*along-116.*ax-5.*t+n1.x*2.1);
   float bubbles=clamp(froth+.13*sin(along*63.-t*6.1+n3.x*1.67),.12,1.);
   foam=max(foam,(f.w*(bow*.91+ridge*(.48+pulse*.57))+hull*(.22+.70*f.w))*bubbles);
   churn=max(churn,f.w*(hull+bow*.67+ridge*.53));
   shadow=max(shadow,(1.-smoothstep(-.007,.091,off))*(1.-smoothstep(.41,.556,abs(q.y))));
  }
  vec2 coast=(wp.xz-vec2(-52.,-109.))/vec2(20.,14.);
  vec2 farBank=(wp.xz-vec2(96.,-123.))/vec2(45.,21.);
  float edge=min(length(coast),length(farBank))+.051*n1.y+.048*n2.x;
  float surf=1.-smoothstep(.0,.21,abs(edge-1.06-.07*sin(t*1.4)));
  foam=max(foam,surf*detail*.86);
  col+=vec3(.012,.149,.124)*(1.-smoothstep(.88,1.51,edge))*(1.-moon*.81);
  col*=1.-shadow*.63;
  float fold=crest*.92+.26*n1.z+.18*n2.z+.11*n3.z;
  float spray=smoothstep(.54+.095*storm,.89+.12*storm,fold)*smoothstep(-.33,.52,n1.z+n3.z+.46*n4.z);
  float lace=smoothstep(.32,.68,detail+.17*n4.x-.1*n2.z);
  spray*=(.39+.85*storm)*(.18+.82*farFade);
  spray*=.28+lace*.96;
  float churnEdge=smoothstep(.05,.46,tracks.r+tracks.g);
  foam=foam*(.63+.55*lace)+.14*churnEdge*lace;
  foam+=breakers*(.53+.44*lace+.25*n2.x);
  churn+=breakers*.71;
  spray*=.41+.42*froth;
  float thread=smoothstep(.29,.77,n2.z*.44+n4.x*.48+n1.y*.32+.4);
  foam*=.71+thread*.47;
  foam*=1.-.81*fading;
  spray*=1.-.82*fading;
  vec3 spindrift=mix(vec3(.49,.676,.78),vec3(.89,1.02,1.05),detail)*(.85+.31*front);
  spindrift=mix(spindrift,vec3(1.34,.987,.71),backlight*.61*(1.-storm));
  spindrift*=mix(1.-.32*storm,.143,moon);
  col=mix(col,vec3(.027,.244,.266)*(1.-moon*.81),clamp(churn*.60,0.,.7));
  col=mix(col,spindrift,clamp(foam+spray,0.,1.));
  // At night the moving screws stir a thin luminous band in the wake.
  float phosphor=clamp(tracks.b*.55+tracks.r*.37+.21*churn,0.,1.);
  col+=vec3(.007,.32,.46)*phosphor*moon*moon*(.29+.84*lace)*farFade;
  for(int i=0;i<6;i++){
   vec4 f=embers[i];if(f.w<=.0)break;
   vec3 toFire=f.xyz-wp;float d2=dot(toFire,toFire);if(d2>4400.)continue;
   float reflection=pow(max(.0,dot(normalize(toFire),R)),22.);
   float glint=max(.0,dot(normal,normalize(toFire)));
   col+=vec3(1.,.231,.031)*f.w*(.12+glint*.56+reflection*3.7)*49./(d2+22.);
  }
  vec3 haze=mix(vec3(.27,.43,.56),vec3(1.27,.448,.15),backlight*(1.-radiance)*(1.-moon));
  haze*=mix(1.-storm*.38,.102,moon);
  col+=vec3(.036,.059,.11)*sheetLight*(.7+front);
  col=mix(col,mix(vec3(.31,.427,.508),vec3(.035,.063,.105),moon),fogBank*smoothstep(28.,199.,dist)*.79);
  haze=mix(haze,vec3(.292,.253,.224)*(.36+.64*radiance),backlight*(1.-radiance)*.42);
  col=mix(col,haze,smoothstep(118.,480.,dist)*.91);
  col+=vec3(.95,.33,.12)*pow(backlight,8.)*pow(1.-ndv,4.)*.17*(1.-moon)*(1.-radiance);
  gl_FragColor=vec4(clamp(col,0.,32.),1.);
 }`;
const grids=[new T.PlaneGeometry(1,1,166,166),new T.PlaneGeometry(1,1,338,338)];
const water=new T.Mesh(grids[1],new T.ShaderMaterial({uniforms:U,vertexShader:oceanVert,fragmentShader:oceanFrag,side:T.DoubleSide}));
water.frustumCulled=false;scene.add(water);
let seed=728;function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
const horizon=[],stoneMat=new T.MeshStandardMaterial({vertexColors:true,roughness:1,flatShading:true,side:T.DoubleSide});
for(let i=0;i<28;i++){
 const a=i*.233,d=250+255*rnd(),peak=(10+rnd()*29)*(a>.20&&a<.72?.44:1.18),width=116+142*rnd();
 const land=new T.PlaneGeometry(width,68,72,14);land.rotateX(-Math.PI/2);
 let p=land.attributes.position,colors=[];
 for(let j=0;j<p.count;j++){
  let x=p.getX(j),z=p.getZ(j),q=Math.sin(x*.074+i+z*.024)*.16+Math.cos(x*.157-z*.073)*.11+Math.sin(x*.318+z*.235)*.069+rnd()*.09;
  let h=(.81+q)*(1-Math.pow(Math.abs(z/34),1.22))*Math.pow(Math.max(0,1-4*x*x/width/width),2)*peak;
  const spine=.62*Math.sin(x*.61+z*.24)+.24*Math.sin(x*1.27-z*.24);
  h+=spine*Math.min(1,h*.18);
  p.setY(j,h-1.3);
  let col=new T.Color(0x21364a).multiplyScalar(.76+rnd()*.52+h*.014);
  const ice=T.MathUtils.smoothstep(h+1.53*spine+Math.sin(x*.43)*1.4,14,24);
  col.lerp(new T.Color(0xb0c5d1),ice*(.78+.22*Math.cos(z*.32+x*.13)));
  colors.push(col.r,col.g,col.b)
 }
 land.setAttribute('color',new T.Float32BufferAttribute(colors,3));land.computeVertexNormals();
 land.rotateY(a);land.translate(Math.sin(a)*d,-2.35,Math.cos(a)*d);horizon.push(land);
 if(horizon.length===4){scene.add(new T.Mesh(mergeGeometries(horizon),stoneMat));horizon.forEach(g=>g.dispose());horizon.length=0}
}
const weather=archipelago(scene);
const excluded=[];
function reflection(){
 const eye=mirrorCam.position.copy(cam.position);eye.y=-eye.y;
 cam.getWorldDirection(focus);focus.y=-focus.y;focus.add(eye);
 mirrorCam.up.set(0,-1,0);mirrorCam.lookAt(focus);mirrorCam.updateMatrixWorld();
 const P=mirrorCam.projectionMatrix.copy(cam.projectionMatrix);
 mirrorMatrix.multiplyMatrices(P,mirrorCam.matrixWorldInverse);
 // Oblique near plane excludes underwater hull surfaces from the reflection.
 plane.copy(clip).applyMatrix4(mirrorCam.matrixWorldInverse);
 v4.set(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
 const p=P.elements;
 corner.set(Math.sign(v4.x)/p[0],Math.sign(v4.y)/p[5],-1,(1+p[10])/p[14]);
 v4.multiplyScalar(2/v4.dot(corner));p[2]=v4.x;p[6]=v4.y;p[10]=v4.z+1;p[14]=v4.w;
 mirrorCam.projectionMatrixInverse.copy(P).invert();
 water.visible=dome.visible=false;
 // Subpixel parked jets and exhaust particles are hidden in the small mirror.
 if(!high)scene.traverseVisible(o=>{
  if(o.userData.parked||o.geometry?.isInstancedBufferGeometry||o.isLine||o.isPoints){
   excluded.push(o);o.visible=false
  }
 });
 renderer.setRenderTarget(fx.mirror);renderer.setClearColor(0,0);renderer.shadowMap.autoUpdate=false;renderer.render(scene,mirrorCam);
 for(const o of excluded)o.visible=true;
 excluded.length=0;
 renderer.shadowMap.autoUpdate=true;water.visible=dome.visible=true;
}
const tmpColor=new T.Color();
function blend(dest,dawn,day,night,d,n){
 dest.setHex(dawn).lerp(tmpColor.setHex(day),d).lerp(tmpColor.setHex(night),n)
}
export function lighting(n){
 U.radiance.value=Number(n===1);U.moon.value=Number(n===2)
}
let deepScene;
export function render(t,ships,mood,rain=false,sky,ops){
 if(ops?.deepCam&&ops.sub?.submerged){
  deepScene??=abyss();deepScene(fx,cam,t,ops,sky);return
 }
 const d=U.radiance.value=sky?.day??U.radiance.value,n=U.moon.value=sky?.night??U.moon.value;
 const mist=U.fogBank.value=sky?.fog||0,flash=U.sheetLight.value=sky?.flash||0;
 const az=sky?.port?(cam.aspect<.9?.692:.56):sky?.battle?3.045-.119*Math.min(1,Math.max(0,cam.aspect-.74))+.054*Math.sin(((sky?.h??6)-6)*Math.PI/12):.448;
 U.dusk.value=.5-.5*Math.cos(((sky?.h??6)-6)*Math.PI/12);
 sun.set(Math.sin(az),sky?.port?.122+.18*d:sky?.battle?.082+.292*d+.018*n:.074+.317*d+.077*n,Math.cos(az)).normalize();
 blend(key.color,0xffb261,0xffefd2,0x84baff,d,n);key.position.set(105*sun.x,33+65*d,105*sun.z);
 blend(skyFill.color,0xc4d6f9,0xc4e1ff,0x80adff,d,n);
 blend(rim.color,0x9cc9ee,0xafdaff,0x75baff,d,n);
 rim.intensity=1.56+.25*d-.29*n+flash*2.4;
 scene.environmentIntensity=.72+.39*d-.594*n;
 blend(scene.fog.color,0x95a3ae,0x758c9d,0x1e354e,d,n);
 scene.fog.density=.00256+.00062*mood+.0041*mist;
 if(sky?.battle||sky?.port)scene.fog.color.lerp(tmpColor.setHex(0xffab82),.17*(1-d)*(1-n));
 key.intensity=(5.67-.92*d-3.68*n)*(1.-mood*.48)+flash*.71;
 skyFill.intensity=(1.03+.44*d-.36*n)*(1.-mood*.14)+flash*2.64;
 weather(t,rain,high);water.geometry=grids[high?1:0];
 dome.position.copy(cam.position);U.clock.value=t;U.storm.value=mood;
 updateProbe(t,d,n,mood);
 let j=0;
 for(const f of ships){
  if(!f.mesh.visible||j>=8)continue;
  U.heading.value[j].set(Math.sin(f.mesh.rotation.y),Math.cos(f.mesh.rotation.y));
  U.ships.value[j].set(f.mesh.position.x,f.mesh.position.z,f.length,f.washPower??1);
  U.beams.value[j++]=beamOf(f)
 }
 for(;j<8;j++)U.ships.value[j].z=0;
 trail.update(renderer,t,ships,high);
 const settle=ride(ships,t,mood);
 spray(ships,t,mood,n,renderer.domElement.height*1.37,high);
 try{
  distanceDetail(scene,cam,high);
  // The model matrices are already current from the distance pass.
  scene.matrixWorldAutoUpdate=false;
  if(high||reflectFrame++%3===0)reflection();
  fx.paint(scene,cam,t,mood,sun)
 }finally{scene.matrixWorldAutoUpdate=true;restoreDetail();settle()}
}
