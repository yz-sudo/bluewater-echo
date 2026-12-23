import {design} from './designs.js';
import {carrier,dock,beam,dz,islandScale,outline,jump,dual,ramp,rise} from './naval.js';
import {upperworks,arsenal,deckCrew,arrays} from './shipyard.js';
import {flightDeck,navigation,tailCode} from './finish.js';
import {hull,island,carrierKit,warshipKit,submarine} from './shipyard.js';
import {aircraft} from './airframes.js';
import {pod,rib,patch,facet,sample} from './geometry.js';
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const pi=Math.PI;
const armor=0x7c8c99,shadow=0x384957,bright=0xb6c2c9,steel=0x657784,deck=0x3d4853,black=0x182734,glass=0x172f40,white=0xe8ede4,yellow=0xe9b34e,red=0xc7422e;
const met=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.26,side:T.DoubleSide,flatShading:false});
met.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 surfaceP;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n surfaceP=position;');
 shader.fragmentShader='varying vec3 surfaceP;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=surfaceP;
 float streak=fract(sin(dot(floor(vec2(p.z*23.,p.y*.5)),vec2(12.989,78.233)))*43758.545);
 float steel=fract(sin(dot(floor(vec2((p.x+p.y)*4.,p.z*2.)),vec2(48.989,78.233)))*8271.);
 float wear=fract(sin(dot(floor(p.xyz*39.),vec3(4.989,67.1,13.51)))*2758.);
 float seam=smoothstep(.959,1.,fract(p.z*.75+floor(p.y*1.6)*.27));
 float sheet=smoothstep(.977,1.,fract((p.x+p.y)*2.55));
 float grime=(streak-.5)*.053+(steel-.5)*.066+(wear-.5)*.095-(seam+sheet)*.15;
 float plate=fract(sin(dot(floor(vec2(p.z*.981,p.y*1.77)),vec2(32.112,16.799)))*2176.);
 float rivet=1.-smoothstep(.035,.166,length(fract(vec2(p.z*6.,p.y*3.5))-.5));
 float ox=exp(-abs(p.y-.42)*2.7)*smoothstep(.02,.98,streak);
 diffuseColor.rgb*=1.+grime+(plate-.5)*.124-rivet*.174;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.112,.051,.033),ox*.26);
 if(surfaceP.y>3.4 && diffuseColor.r<.018 && diffuseColor.b>.019){
  diffuseColor.rgb+=mix(vec3(.018,.057,.089),vec3(.91,.34,.044),smoothstep(.7,.98,steel))*.55;
 }
 if(length(p.xz)>2.5)diffuseColor.rgb*=.75+.25*smoothstep(.12,1.28,p.y);
 `);
};
const alloy=new T.MeshStandardMaterial({vertexColors:true,roughness:.49,metalness:.43,side:T.DoubleSide});
alloy.onBeforeCompile=sh=>{
 sh.vertexShader='varying vec3 localP;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n localP=position;');
 sh.fragmentShader='varying vec3 localP;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 p=localP;
 float finish=length(diffuseColor.rgb);
 bool cockpit=abs(diffuseColor.r-.00304)<.0005&&abs(diffuseColor.b-.0369)<.004;
 vec2 panel=vec2(p.z*5.+abs(p.x)*.57,p.x*6.+p.y*3.);
 vec2 size=max(fwidth(panel),vec2(.001));
 vec2 seams=1.-smoothstep(vec2(.002),vec2(.009)+size*.47,abs(fract(panel+.5)-.5));
 float mask=max(seams.x,seams.y)*(1.-smoothstep(.06,.25,max(size.x,size.y)));
 float noise=fract(sin(dot(floor(p*491.),vec3(34.1,31.66,7.51)))*9762.);
 if(!cockpit){
  vec2 grid=vec2((p.z-abs(p.x)*.64)*7.,(p.y+abs(p.x)*.71)*8.);
  float facet=fract(sin(dot(floor(grid),vec2(14.671,11.973)))*2327.);
  float line=1.-smoothstep(.006,.024+fwidth(grid.y)*.46,abs(fract(grid.y+.5)-.5));
  float rivet=1.-smoothstep(.035,.156,length((fract(panel*vec2(6.,1.)+.5)-.5)*vec2(1.,4.)));
  float wedge=sin(p.z*6.+abs(p.x)*2.7)+.57*sin(4.3*p.x+1.27*p.y)+.49*sin(abs(p.x)*7.6-p.z*4.2);
  float camo=smoothstep(.31,.35,wedge);
  if(finish>.16&&p.z>-1.329){
    diffuseColor.rgb*=mix(vec3(.79,.812,.843),vec3(1.04,1.11,1.17),camo);
    diffuseColor.rgb*=1.+(facet-.5)*.137-line*.066-rivet*.173;
    float stripe=abs(abs(p.x)-.872+.27*(p.z-.36));
    if(stripe<.044&&p.z>.171&&p.z<.683&&p.y>.002&&p.y<.091)diffuseColor.rgb*=stripe<.018?vec3(.31,.376,.413):vec3(1.26);
  }
  diffuseColor.rgb*=1.-mask*.255+(noise-.5)*.094;
  diffuseColor.rgb*=1.-.12*exp(-abs(p.x)*6.)*(1.-smoothstep(.27,.72,p.y+.31));
 }else{
  float f=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);
  float strip=smoothstep(.43,.94,normalize(vNormal).y);
  diffuseColor.rgb=mix(vec3(.008,.032,.064),vec3(.035,.119,.151),strip)+vec3(.77,.399,.089)*f;
  diffuseColor.rgb+=vec3(.28,.12,.032)*pow(strip,3.);
 }
 `).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(cockpit)roughnessFactor=.083;else roughnessFactor=.389+noise*.09;');
};
const cache=new Map();
class Builder{
 constructor(){this.g=[]}
 put(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  if(geo.index)geo=geo.toNonIndexed();geo.deleteAttribute('uv');if(!geo.attributes.normal)geo.computeVertexNormals();
  let cc=new T.Color(c), n=geo.attributes.position.count,colors=new Float32Array(n*3);for(let j=0;j<n;j++)cc.toArray(colors,3*j);geo.setAttribute('color',new T.BufferAttribute(colors,3));geo.rotateX(rx);geo.rotateY(ry);geo.rotateZ(rz);geo.translate(x,y,z);this.g.push(geo)
 }
 box(x,y,z,w,h,l,c=armor,rx=0,ry=0,rz=0){this.put(new T.BoxGeometry(w,h,l),c,x,y,z,rx,ry,rz)}
 cyl(x,y,z,r,h,c=steel,rt=r,s=12,rx=0,rz=0){this.put(new T.CylinderGeometry(rt,r,h,s),c,x,y,z,rx,0,rz)}
 ell(x,y,z,w,h,l,c=armor){this.put(new T.SphereGeometry(1,22,13).scale(w,h,l),c,x,y,z)}
 loft(sections,c){
  let pts=[];
  let a=sections.map(([z,w,b,t,k=.78,x=0])=>[[x-w*k,b,z],[x+w*k,b,z],[x+w,t,z],[x-w,t,z]]);
  let tri=(a,b,c)=>pts.push(...a,...b,...c),quad=(a,b,c,d)=>{tri(a,b,c);tri(c,d,a)};
  for(let j=1;j<a.length;j++)for(let i=0;i<4;i++){let k=(i+1)%4;quad(a[j-1][i],a[j][i],a[j][k],a[j-1][k])}
  quad(...a[0].slice().reverse());quad(...a.at(-1));let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));this.put(g,c)
 }
 slab(pts,b,t,c){
  let s=new T.Shape();pts.forEach(([x,z],i)=>i?s.lineTo(x,-z):s.moveTo(x,-z));s.closePath();
  this.put(new T.ExtrudeGeometry(s,{depth:t-b,bevelEnabled:false}),c,0,b,0,-pi/2)
 }
 finish(){let m=mergeGeometries(this.g);for(let g of this.g)g.dispose();return m}
}
function shipHull(b,v,enemy){
 const p=design(v),{role,seed}=v,cv=carrier(v),len=v.length,ss=role==='ss',stealth=p.kind==='axe',half=len*.5,w=beam(v,p),h=cv?3.21:1.88;
 let col=enemy?0x3a4857:armor,tint=enemy?0x8e3229:shadow;
 if(ss){submarine(b,half,p);return}
 hull(b,len,w,h,cv,col,role,p);const K=islandScale(v,p),Z=dz(v,p);
 for(let d of [-1,1]){
  for(let j=0;j<26;j++){let z=-half*.553+j*(len*.029);let wx=w*(1-Math.max(0,Math.abs(z/half)-.46)*.183);
   b.box(d*(wx-.008),h-.33,z,.048,.116,j%4?.124:.35,black);
   if(j%3===0)b.box(d*(wx-.12),h-.81,z,.16,.17,.54,steel)
  }
  for(let j=0;j<8;j++)b.box(d*(w-.092),.766,-half*.37+j*len*.057,.066,.438,.046,steel);
  for(let j=0;j<4;j++)b.box(d*(w-.018),h-.05,half*(.09*j-.32),.102,.158,1.54,bright)
 }
 for(let d of [-1,1]){
  for(let i=0;i<22;i++){
   let z=-half*.49+i*len*.0216;
   b.box(d*(w-.007),h*.74,z,.055,.046,.52,steel);
   if(i%3===0)b.box(d*(w-.01),h*.56,z,.071,.16,.17,shadow)
  }
 }
 if(cv){
  const dd=h+.365,ww=role==='lp'?4.68:5.81;
  let pts=outline(p).map(([x,z])=>[x*ww,z*half]);
  b.slab(pts,h-.21,h+.175,steel);b.slab(pts,h+.176,dd,deck);
  for(let d of [-1,1]){
   let pos=d<0?-1.64:1.57;
   for(let side of [-1,1])b.box(pos+side*.86,dd+.019,-half*.504,.049,.025,half*.927,white);
   b.box(pos,dd+.018,-half*.47,.083,.024,half*.945,yellow);
   for(let j=0;j<10;j++)b.box(pos+.26,dd+.021,-half*.9+j*1.81,.056,.023,.89,white);
   for(let j=0;j<17;j++)b.box(d*ww*.661,dd+.023,-half*.94+j*.54,.087,.023,.32,white);
   for(let j=0;j<5;j++){let z=half*(-.33+j*.285),x=d*(d>0?ww+.15:ww*(z<half*.3?1.16:1)+.09);
    b.box(x,h-.145,z,.98,.26,2.84,steel);b.box(x,h-.44,z,.79,.52,1.97,shadow);
    b.cyl(x,h+.18,z,.24,.53,white);b.box(x,h+.04,z+.61,.086,.95,.066,bright);
    b.box(d*(w+.028),h-1.05,z,.19,.64,2.8,shadow);for(let k=0;k<3;k++)b.ell(d*(w+.21),h-.967,z-.84+k*.86,.18,.175,.32,0xb98157)
   }
  }
  for(let i=-1;i<=1;i++)b.box(-1.49+i*1.99,dd+.036,len*.171,i===0?.083:.063,.025,len*.65,i===0?yellow:white,0,.122);
  for(let i=0;i<17;i++){b.box(-3.1+i*.203,dd+.044,-half*.293+i*1.65,.096,.024,.84,white,0,.122)}
  for(let i=0;i<4;i++)b.box(-.32,dd+.05,half*(.55+i*.051),4.61,.027,.047,black,0,.122);
  for(let i=0;i<11;i++)b.box(-2.71+i*.47,dd+.049,half-.67,.25,.028,.84,white);
  for(let i=0;i<4;i++){let z=half*(-.41+i*.39);b.box(ww-1.42,dd+.024,z,2.67,.026,3.21,steel);b.box(ww-1.42,dd+.045,z,2.53,.024,3.1,deck)}
  carrierKit(b,ww,h,half);
  deckCrew(b,p,ww,h,half);
  const makeIsland=(z,k)=>{island(b,ww-1.28,dd,z,k,true,enemy);upperworks(b,p,ww-1.28,dd,z,k,true)};
  makeIsland(Z,K);
  if(dual(p))makeIsland(5.82,K*.892);
  else if(p.kind!=='ford'){
    let t=Z+2.88*K;b.box(ww-1.28,dd+1.06,t,1.58,2.12,1.56,col);b.cyl(ww-1.28,dd+2.29,t,.81,.39,black,.68,8);b.cyl(ww-1.28,dd+3.35,t,.041,2.2,black)
  }
  for(let d of [-1,1]){
   const edgeX=d===1?ww:ww*1.17;
   for(let j=0;j<50;j++){
    let z=half*(-.279+j*.00877);
    b.box(edgeX,h+.267,z,.037,.507,.032,bright);
    if(j%2===0)b.box(edgeX-d*.33,h-.46,z,.22,1.06,.156,steel,0,0,-d*.53);
    if(j%3===0)b.box(edgeX,h+.57,z,.067,.06,.084,j%6?red:white)
   }
   b.box(edgeX,h+.5,-half*.064,.041,.036,half*.43,bright);
   b.box(edgeX,h+.28,-half*.064,.042,.042,half*.43,steel);
   for(let j=0;j<6;j++){
    let z=-half*.21+j*len*.061,xx=d*(w+.055);
    b.box(xx,h-1.48,z,.036,.34,1.49,steel);
    for(let k=0;k<5;k++)b.box(xx+d*.024,h-1.6+k*.064,z,.048,.022,1.39,shadow)
   }
   for(let j=0;j<3;j++){
    let z=-half*.56+j*.93,x=d*(ww*.68+j*.22);
    b.box(x,h-.37,z,.44,.51,.75,steel);b.box(x,h-.01,z,.47,.16,.86,bright)
   }
   for(let j=0;j<6;j++){
    let z=-half*.972+j*.98;
    b.box(d*ww*.506,dd+.05,z,.19,.022,.71,white);
    b.box(d*ww*.43,dd+.045,z,.105,.025,.36,yellow)
   }
  }
  for(let j=0;j<37;j++){let z=-half*.42+j*len*.0157;b.box(ww-.04,dd+.079,z,.094,.14,.18,j%3?white:yellow)}
  ramp(b,p,h,half);
 }else{
  if(!stealth){
   island(b,0,h,Z,K,false,enemy,p.kind==='wedge');
   upperworks(b,p,0,h,Z,K,false);arrays(b,p,Z,K,h);
  }
  arsenal(b,p,h,half,w);
  if(dock(p)){b.box(0,h+.691,half*.551,5.15,1.33,half*.822,steel);b.box(0,h+1.4,half*.551,5.56,.134,half*.84,deck);
   for(let j=0;j<2;j++){b.put(new T.TorusGeometry(1.353,.04,6,64),white,0,h+1.488,half*(.346+j*.398),Math.PI/2);for(let x of [-.39,.39])b.box(x,h+1.488,half*(.346+j*.398),.081,.044,1.42,white)}
   b.box(0,h+.102,half*.97,3.17,1.34,.066,black);
  }
  if(!stealth)
  for(let i=0;i<2;i++){
   let z=len*(.024+i*(.142+.006*(p.b-5)));
   b.loft([[z-1.56,1.24,h,h+1.94,1.22],[z+1.44,1.24,h,h+1.94,1.22]],col);
   b.box(0,h+2.22,z,1.55,.78,1.27,col,.22);b.box(0,h+2.69,z+.11,1.61,.25,1.24,black);
   for(let d of [-1,1]){b.box(d*1.358,h+1.09,z,.14,.81,1.5,shadow);for(let j=0;j<5;j++)b.box(d*1.439,h+.78+j*.156,z,.071,.06,1.52,steel)}
  }
  b.box(0,h+.951,len*.252,3.53,1.83,len*.149,col);b.box(0,h+.885,len*.328,2.45,1.54,.12,shadow);
  b.ell(0,h+2.12,len*.25,.541,.618,.541,bright);
  warshipKit(b,v,w,h,half,enemy);
  if(!stealth&&!dock(p))for(let x=0;x<(p.a>6?8:6);x++)for(let j=0;j<3+p.e%5;j++){
    let xx=(x-(p.a>6?3.5:2.5))*.315,zz=-len*.281+j*.298;
    b.box(xx,h+.133,zz,.31,.087,.283,shadow);b.box(xx,h+.185,zz,.251,.021,.238,steel);
    b.box(xx+.115,h+.203,zz,.023,.024,.189,bright)
  }
  for(let k=0;k<26;k++)b.box(Math.cos(k*pi/13)*1.41,h+.101,len*.406+Math.sin(k*pi/13)*1.41,.361,.035,.065,white,0,-k*pi/13+pi/2);
  for(let i=-1;i<=1;i++)b.box(i*.4,h+.104,len*.406,i===0?.78:.103,.035,i===0?.12:1.42,yellow);
  for(let d of [-1,1]){
   for(let k=0;k<12;k++)b.box(d*(w-.178),h+.29,len*(.34+.012*k),.03,.45,.042,bright);
   b.box(d*(w-.178),h+.48,len*.405,.028,.038,len*.15,bright);
   b.ell(d*1.747,h+.585,len*.092,.38,.39,1.117,enemy?tint:0xca6737)
  }
 }
}
const emblems=new Map();
function numberPlate(v,group){
 let number=v.id?String(Number(v.id.slice(1))+70):null;
 if(!number)return;
 if(!emblems.has(number)){
 let c=document.createElement('canvas');c.width=384;c.height=192;let g=c.getContext('2d');g.font='900 163px Arial';g.textBaseline='middle';g.textAlign='center';g.lineWidth=7;g.strokeStyle='#26364b';g.strokeText(number,192,107,362);g.fillStyle='#f8f8eb';g.fillText(number,192,107,362);
 let map=new T.CanvasTexture(c);map.anisotropy=4;map.colorSpace=T.SRGBColorSpace;emblems.set(number,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,opacity:.88,polygonOffset:true,polygonOffsetFactor:-3}))
 }
 const carrier=v.role==='cv',w=beam(v),h=carrier?3.21:1.88,l=v.length*.5;
 for(let d of [-1,1]){
 let a=new T.Mesh(new T.PlaneGeometry(carrier?2.37:1.78,carrier?1.3:.91),emblems.get(number));
 let u=w*.214/(l*.22);a.rotation.order='YXZ';a.rotation.y=d*(Math.PI*.5+Math.atan(u));a.rotation.x=.081*w*.82/(h-.4);
 a.position.set(d*(w*.828*.965+.056),carrier?1.91:1.18,-l*.65);group.add(a)
 }
 if(carrier){let a=new T.Mesh(new T.PlaneGeometry(2.01,1.51),emblems.get(number));a.position.set(0,3.656+rise(-.851,design(v)),-l*.851);a.rotation.x=-Math.PI*.5+(jump(design(v))?.266:0);group.add(a)}
}
export function model(v,enemy=false,park=true,wing){
 let id=(v.id||v.nation+v.name+v.role)+enemy;
 if(!cache.has(id)){
  let b=new Builder();if(v.isShip)shipHull(b,v,enemy);else aircraft(b,v);
  if(cache.size>21){let k=cache.keys().next().value;cache.get(k).dispose();cache.delete(k)}
  let geo=b.finish();geo.name=v.id||v.name;cache.set(id,geo)
 }
 let group=new T.Group(),m=new T.Mesh(cache.get(id),v.isShip?met:alloy);m.userData.cell=v.isShip?.135:.057;m.castShadow=true;m.receiveShadow=true;group.add(m);
 if(park&&v.isShip)navigation(group,v);
 if(park&&!v.isShip)tailCode(group,v);
 if(!enemy&&park&&['cv','dd'].includes(v.role))numberPlate(v,group);
 if(park&&carrier(v)){
  flightDeck(group,v);
  let l=v.length;
  for(let j=0;j<12;j++){
   let jet=model((wing&&['jet','strike','drone'].includes(wing.role)?wing:null)||{id:'A018',name:'F-35C Wraith',seed:1,role:'jet'},false,false),right=j<7;
   jet.position.set((right?1:-1)*(v.role==='cv'?4.07:3.5),3.806,right?(j<3?-l*.212+j*2.4:l*.198+(j-3)*2.45):(-l*.102+(j-7)*2.45));
   if(right&&Math.abs(jet.position.z-dz(v))<3.3)continue;
   jet.children[0].userData.parked=true;jet.rotation.y=right?.96:-1.15;jet.scale.setScalar(.588);group.add(jet)
  }
 }
 return group
}
