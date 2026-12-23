import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {lightAt} from './finish.js';

// One static mesh per headland, shared paint, two animated optics.
export function archipelago(scene){
 let seed=1919;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),TAU=Math.PI*2;
 const paint=new T.MeshStandardMaterial({roughness:.91,vertexColors:true,flatShading:true});
 basalt(paint);
 const lights=[];
 function cape(x,z,w,d,height,tower){
  const parts=[],group=new T.Group();scene.add(group);group.position.set(x,0,z);
  function add(g,c,x,y,z,shade=false){
   if(g.index)g=g.toNonIndexed();
   g.deleteAttribute('uv');g.translate(x,y,z);
   const p=g.attributes.position,cols=[],base=new T.Color(c);
   for(let i=0;i<p.count;i++){
    const h=p.getY(i),s=shade?.56+.24*Math.sin(h*3.75+p.getX(i)*.72)+.32*rnd():1;
    cols.push(base.r*s,base.g*s,base.b*s)
   }
   g.setAttribute('color',new T.Float32BufferAttribute(cols,3));parts.push(g)
  }
  function stone(x,z,a,b,h){
   const g=new T.IcosahedronGeometry(1,a>8?7:a>3?3:2),p=g.attributes.position,tilt=rnd()*.4;
   for(let i=0;i<p.count;i++){
    const u=p.getX(i),v=p.getY(i),t=p.getZ(i);
    const q=1+.085*Math.sin(9*u+6*v+4*t)+.069*Math.cos(16*t-3*v+5*u)+.034*Math.sin(38*v+17*u+16*t);
    p.setXYZ(i,(u*q+tilt*v)*a,(Math.min(v,.87)*q+.04*Math.sin(u*15+t*4))*h,t*q*b)
   }
   g.computeVertexNormals();add(g,rnd()<.55?0x52585b:0x5d5c55,x,-.65,z,true)
  }
  stone(0,0,w*.85,d*.78,height);
  for(let i=0;i<57;i++){
   let a=i*2.4,r=.48+rnd()*.63,u=Math.sin(a)*r,v=Math.cos(a)*r;
   let size=.073+.254*rnd(),h=height*(1.31-r)*(.51+.94*rnd());
   stone(w*u,d*v,w*size,d*size,h);
   if(r<.87&&h>1.4&&(!tower||u*u+v*v>.36)){
    for(let j=0;j<6;j++){
     const X=w*u+w*size*(rnd()-.5),Z=d*v+d*size*(rnd()-.5),l=1+rnd()*2.3;
     add(new T.ConeGeometry(.27*l,l,5),rnd()<.58?0x163636:0x203e3b,X,h*.75-.51+l*.29,Z)
    }
   }
  }
  if(tower){
   const y=height*.8,brick=0xae3926,white=0xe8dcc3,iron=0x293a44;
   const drum=(base,top,h,alt,color)=>add(new T.CylinderGeometry(top,base,h,24),color,0,y+alt,0);
   drum(2.3,2,2.6,-.47,iron);drum(1.68,1.46,3.6,2.1,white);
   drum(1.46,1.28,2.46,5.13,brick);drum(1.28,1.11,2.91,7.8,white);
   drum(1.22,1.76,.54,9.46,iron);drum(.94,.94,1.62,10.44,0xfcd788);
   for(let i=0;i<12;i++){
    const a=i*TAU/12;
    for(const r of [.96,1.59])add(new T.CylinderGeometry(.039,.042,r>1?.85:1.69,5),iron,Math.sin(a)*r,y+(r>1?10.13:10.48),Math.cos(a)*r)
   }
   add(new T.TorusGeometry(1.6,.047,5,24).rotateX(Math.PI/2),iron,0,y+10.54,0);
   drum(1.37,.14,.84,11.69,brick);drum(.075,.048,1.48,12.56,iron);
   for(let i=0;i<3;i++)add(new T.BoxGeometry(.35,.73,.19),iron,0,y+2.63+2.67*i,1.58-i*.18);
   lights.push(lightAt(group,0,y+10.52,0,0xffc079,6));lightAt(group,0,y+13.33,0,0xff4632,1.28)
  }
  const merged=mergeGeometries(parts);parts.forEach(p=>p.dispose());group.add(new T.Mesh(merged,paint))
 }
 cape(-52,-109,20,14,8,true);cape(96,-123,45,21,21,false);
 cape(-134,-130,49,23,25,false);cape(24,125,19,13,7,true);cape(-17,136,28,17,12,false);
 const count=3400,lines=new Float32Array(count*6);
 for(let i=0;i<count;i++){
  const x=(rnd()-.5)*119,y=rnd()*67,z=(rnd()-.5)*130,k=.49+rnd()*.91;
  lines.set([x,y,z,x+.26*k,y-k,z+.077*k],i*6)
 }
 const offsets=new Float32Array(count*6);
 for(let i=0;i<count;i++){
  const base=i*6;for(let j=0;j<3;j++){
   offsets[base+3+j]=lines[base+3+j]-lines[base+j];lines[base+3+j]=lines[base+j]
  }
 }
 const geo=new T.BufferGeometry();geo.setAttribute('drift',new T.BufferAttribute(offsets,3));geo.setAttribute('position',new T.BufferAttribute(lines,3));
 const rain=new T.LineSegments(geo,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,uniforms:{now:{value:0},intensity:{value:0}},
  vertexShader:`attribute vec3 drift;uniform float now;varying float fog;
   void main(){
    vec3 p=position;p.y=mod(p.y-now*31.,67.);
    p.x=mod(p.x+now*8.06+59.5,119.)-59.5;
    p+=drift+vec3(cameraPosition.x,0.,cameraPosition.z-41.);
    fog=smoothstep(0.,4.,p.y)*(1.-smoothstep(59.,66.,p.y))*(1.-smoothstep(55.,59.,abs(p.x-cameraPosition.x)));
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`uniform float intensity;varying float fog;void main(){if(fog<.02)discard;gl_FragColor=vec4(.64,.85,1.,.151*fog*intensity);}`
 }));
 rain.frustumCulled=false;scene.add(rain);
 return (t,storm,high)=>{
  lights.forEach((l,i)=>l.scale.setScalar(3.57+10*Math.pow(.5+.5*Math.sin(t*1.72+i),12)));
  rain.visible=storm>.015;rain.material.uniforms.intensity.value=Number(storm);geo.setDrawRange(0,high?count*2:count);rain.material.uniforms.now.value=t
 }
}
// Layered basalt, weathered ledges and a wet intertidal band.
function basalt(material){
 material.onBeforeCompile=sh=>{
  sh.vertexShader='varying vec3 cliff;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n cliff=position;');
  sh.fragmentShader=`varying vec3 cliff;
   float grain3(vec3 p){
    vec3 a=fract(p*.1031);
    a+=dot(a,a.yxz+33.33);return fract((a.x+a.y)*a.z);
   }
   float stoneField(vec3 p){
    vec3 v=floor(p),d=fract(p);d=d*d*(3.-2.*d);
    vec2 z=mix(vec2(grain3(v),grain3(v+vec3(0,0,1))),vec2(grain3(v+vec3(1,0,0)),grain3(v+vec3(1,0,1))),d.x);
    vec2 y=mix(vec2(grain3(v+vec3(0,1,0)),grain3(v+vec3(0,1,1))),vec2(grain3(v+vec3(1,1,0)),grain3(v+1.)),d.x);
    return mix(mix(z.x,y.x,d.y),mix(z.y,y.y,d.y),d.z);
   }
  `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float rockMask=1.-smoothstep(.025,.087,abs(diffuseColor.r-diffuseColor.b));
   rockMask*=1.-smoothstep(.185,.33,diffuseColor.g);
   vec3 cp=cliff*vec3(.47,.79,.47);
   float coarse=stoneField(cp*.65),detail=stoneField(cp*2.9),grit=stoneField(cp*11.);
   float n=coarse*.55+detail*.32+grit*.13;
   float u=cliff.y*.81+cliff.z*.087+cliff.x*.149+.91*n;
   float band=abs(fract(u)-.5);
   float cut=1.-smoothstep(.011,.12,band);
   float ridge=clamp(.22+1.26*n+detail*.42-cut*.31,0.,1.57);
   vec3 rock=diffuseColor.rgb*vec3(.71,.84,.92)*ridge*ridge;
   vec3 wNorm=normalize(cross(dFdx(cliff),dFdy(cliff)));
   float grass=smoothstep(.49,.82,wNorm.y+detail*.5-.21)*smoothstep(1.,3.6,cliff.y);
   rock=mix(rock,vec3(.04,.078,.038)*(.39+1.7*n),grass*.9);
   rock*=.46+.54*smoothstep(.52,1.84,cliff.y+detail*.71);
   rock+=vec3(.19,.29,.29)*(1.-smoothstep(.08,.56,abs(cliff.y+.6*n-.43)));
   diffuseColor.rgb=mix(diffuseColor.rgb,rock,rockMask);
  `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec2 grad=vec2(dFdx(ridge),dFdy(ridge));
    normal=normalize(normal+vec3(clamp(grad,-.32,.32)*.84*rockMask,0.));
  `)
 }
}

