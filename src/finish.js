import {airSpec} from './aviation.js';
import {design} from './designs.js';import {carrier,outline,rise,dz,islandScale,curved} from './naval.js';
import * as T from 'three';
let deckPaint;
function drawDeck(){
 const c=document.createElement('canvas');c.width=1024;c.height=3072;
 const g=c.getContext('2d');let seed=3921;const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 g.fillStyle='#505965';g.fillRect(0,0,1024,3072);
 for(let x=0;x<1024;x+=56)for(let y=-rand()*96;y<3072;y+=96){
  g.fillStyle='rgba(17,25,37,'+rand()*.25+')';g.fillRect(x,y,56,96);
  g.strokeStyle='#b7c0cc26';g.lineWidth=.8;g.strokeRect(x+.8,y+.8,55,95);
  g.strokeStyle='#18212f66';g.strokeRect(x,y,56,96)
 }
 for(let j=0;j<30000;j++){
  g.fillStyle=rand()>.5?'#1c223015':'#d5e1e810';g.fillRect(rand()*1024,rand()*3072,.4+rand()*1.8,rand()*41)
 }
 for(let x=25;x<1024;x+=38)for(let y=19;y<3072;y+=48){
  g.lineWidth=1;g.strokeStyle='#a5a6a9';g.fillStyle='#222c34';g.beginPath();g.arc(x,y,2.36,0,2*Math.PI);g.fill();g.stroke()
 }
 g.save();g.translate(487,3072);g.rotate(-.133);
 function line(x,y,a,b,w,c,d=[]){g.strokeStyle=c;g.lineWidth=w;g.setLineDash(d);g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()}
 for(let s of [-1,1]){
  line(153*s,0,153*s,-1910,4,'#e5ded26b');line(163*s,0,163*s,-1910,2.3,'#dd675f',[11,7]);
  for(let j=0;j<44;j++){
   let x=s*(rand()*72+9),y=-rand()*655;
   line(x,y,x-4+rand()*8,y-rand()*935-94,rand()*6+.3,'#10171f20')
  }
  for(let i=0;i<22;i++)line(115*s,-i*88,133*s,-i*88,3,'#eee6d3a8')
 }
 g.restore();
 for(let s of [-1,1]){
  let x=512+s*121;
  for(let i=0;i<24;i++){
   let u=x-49+rand()*98;line(u,36,u+6*rand(),555+rand()*1142,rand()*3,'#111d2736')
  }
  for(let j=0;j<6;j++){
   let y=866+j*209,xx=s>0?786:57;g.strokeStyle='#d8cdb98f';g.lineWidth=2;g.strokeRect(xx,y,158,179);
   line(xx+79,y+12,xx+79,y+170,2,'#e9bb72',[14,8]);line(xx+42,y+91,xx+112,y+91,2,'#e9bb72');g.fillStyle='#e6d9ac';g.font='bold 19px Arial';g.fillText(String(j+1).padStart(2,'0'),xx+12,y+29)
  }
  for(let j=0;j<2;j++){
   let y=448+j*670;g.fillStyle='#172937';g.fillRect(x-46,y,92,35);g.fillStyle='#bba77f';for(let a=0;a<9;a++)g.fillRect(x-41+a*10,y+3,4,29)
  }
 }
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;
 return new T.MeshStandardMaterial({map:tex,roughness:.79,metalness:.14,side:T.DoubleSide})
}
const decks=new Map();
export function flightDeck(group,v){
 let l=v.length/2,w=v.role==='cv'?5.81:4.68;
 const key=v.id||v.name,pf=design(v);if(!decks.has(key)){
  let shape=new T.Shape();
  const perimeter=outline(pf);
  perimeter.forEach(([x,y],i)=>i?shape.lineTo(x*w,-y*l):shape.moveTo(x*w,-y*l));shape.closePath();
  let geo=new T.ShapeGeometry(shape);let p=geo.attributes.position,uv=geo.attributes.uv;
  for(let j=0;j<p.count;j++)uv.setXY(j,.5+p.getX(j)/(2.36*w),.5+p.getY(j)/(2*l));
  geo.rotateX(-Math.PI/2);geo=curved(geo,pf,l);decks.set(key,geo)
 }
 deckPaint??=drawDeck();
 const m=new T.Mesh(decks.get(key),deckPaint);m.position.y=3.579;m.receiveShadow=true;group.add(m)
}
const lights=new Map();
function glow(col){
 if(!lights.has(col)){
  let c=document.createElement('canvas');c.width=c.height=64;let g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);
  for(let [x,y] of [[0,1],[.105,1],[.185,.45],[.38,.15],[1,0]])r.addColorStop(x,'rgba(255,255,255,'+y+')');
  g.fillStyle=r;g.fillRect(0,0,64,64);
  lights.set(col,new T.SpriteMaterial({map:new T.CanvasTexture(c),color:new T.Color(col).multiplyScalar(3),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 }
 return lights.get(col)
}
export function lightAt(group,x,y,z,c,r){
 let lamp=new T.Sprite(glow(c));lamp.position.set(x,y,z);lamp.scale.setScalar(r);group.add(lamp);return lamp
}
const lightCache=new Map();
const lampMaterial=new T.ShaderMaterial({
 transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 uniforms:{height:{value:800}},
 vertexShader:`attribute float radius;attribute vec3 tint;varying vec3 lit;uniform float height;
 void main(){
  vec4 eye=modelViewMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*eye;
  gl_PointSize=clamp(height*radius*length(modelMatrix[0].xyz)*projectionMatrix[1][1]/max(.01,-2.*eye.z),1.,72.);
  lit=tint;
 }`,
 fragmentShader:`varying vec3 lit;void main(){
  float d=length(gl_PointCoord-.5);
  gl_FragColor=vec4(lit,exp(-11.*d)*(1.-smoothstep(.3,.5,d)));
 }`
});
const viewportSize=new T.Vector4();
function sizeLamps(renderer){
 renderer.getCurrentViewport(viewportSize);lampMaterial.uniforms.height.value=viewportSize.w
}
function lamps(group,g){
 const obj=new T.Points(g,lampMaterial);obj.onBeforeRender=sizeLamps;group.add(obj)
}
export function navigation(group,v){
 const key=v.id||v.role+v.name;
 if(lightCache.has(key))return lamps(group,lightCache.get(key));
 const points=[],radii=[],colors=[];
 function add(x,y,z,c,r){points.push(x,y,z);radii.push(r);colors.push(...new T.Color(c).multiplyScalar(3.85).toArray())}
 const cv=carrier(v);
 if(cv){
  let x=v.role==='cv'?5.81:4.68;
  for(let d of [-1,1]){
   for(let i=0;i<9;i++)add(d*(x*.669),3.672+rise(-.982+i*3.06/v.length,design(v)),-v.length*.491+i*1.53,i%4?0xffae44:0xf5ffef,.312);
   for(let j=0;j<8;j++)add(d*x*.686,3.691,v.length*.282+j*1.33,j%3?0xffcc8a:0x6eebe9,.329)
  }
  add(x-1.28,3.575+8.448*islandScale(v),dz(v)+.365,0xff492c,.714);
  for(let k=0;k<4;k++)add(x-2.78,5.135,dz(v)-1.36+k*.864,0xffca7d,.506)
 }else if(v.role!=='ss'){
  if(design(v).kind!=='axe')add(0,1.88+7.929*islandScale(v),dz(v)+.39,0xff462b,.712);
  for(let s of [-1,1])add(s*1.76,3.63,-v.length*.117-.97,s<0?0xff5837:0x68ffd9,.442)
 }
 if(!points.length)return;
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));
 g.setAttribute('radius',new T.Float32BufferAttribute(radii,1));
 g.setAttribute('tint',new T.Float32BufferAttribute(colors,3));
 lightCache.set(key,g);lamps(group,g)
}
const markings=new Map();
export function tailCode(group,v){
 if(!['jet','strike'].includes(v.role))return;
 const {dualFin:dual,lean,finX,finH,finZ,k}=airSpec(v);
 if(['hog','fourProp','prop'].includes(k))return;
 const id=String(100+(v.id?Number(v.id.slice(1)):v.seed%896));
 if(!markings.has(id)){
  let c=document.createElement('canvas');c.width=256;c.height=128;let g=c.getContext('2d');
  g.font='bold 79px Arial';g.textAlign='center';g.fillStyle='#223546';g.fillText(id,128,80);
  g.fillStyle='#eed49a';g.fillRect(48,94,160,9);g.fillStyle='#3b4f5c';g.fillRect(48,110,160,6);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  markings.set(id,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide}))
 }
 const slope=dual?lean:0;
 for(let s of [-1,1]){
  let m=new T.Mesh(new T.PlaneGeometry(.241,.111),markings.get(id));
  m.position.set(s*((dual?finX:0)+.021+slope*.37),.072+finH*.37,finZ+finH*.23+.286);
  m.rotation.order='YXZ';m.rotation.y=s*Math.PI/2;m.rotation.x=-Math.atan(slope/finH);group.add(m)
 }
}
