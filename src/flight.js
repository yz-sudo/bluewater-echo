// Arcade flight in scaled scene units. No real equipment or range tables.
import * as T from 'three';
const V=(...a)=>new T.Vector3(...a);
const G=30,DRAG=.135,STEP=1/120;
const yAxis=V(0,1,0),axis=V(),toAim=V(),center=V(),forward=V(),tmp=V(),prev=V();
export function deckY(o){
 if(o.structure)return 5;
 if(o.jet)return 0;
 return (o.v.role==='cv'||o.v.role==='lp'?3.61:o.v.role==='ss'?1.11:1.96)*o.mesh.scale.x
}
export function aim(o,side,station,dest=V()){
 if(o.manual)return dest.copy(o.mesh.position).setY(0);
 return dest.set(side,deckY(o),station).applyAxisAngle(yAxis,o.mesh.rotation.y).add(o.mesh.position)
}
export function flight(from,to,kind,foe=false,ordinal=0){
 const shell=kind==='gun',aerial=kind==='air',speed=foe?25:aerial?46:54;
 const station=to.jet?0:(ordinal%4-1.5)*to.length*.073,side=to.jet?0:((ordinal%3)-1)*.46;
 let mark=aim(to,side,station),delta=mark.clone().sub(from),distance=delta.length();
 let flightTime=shell?T.MathUtils.clamp(distance/62,.49,1.89):distance/speed+(aerial?.035:foe?.22:.31);
 let velocity;
 if(shell){
  // Integrate linear damping and gravity. The launch direction then stays independent of the target.
  const factor=-Math.expm1(-DRAG*flightTime)/DRAG;
  velocity=delta.multiplyScalar(1/factor);
  velocity.y+=G/DRAG*(flightTime/factor-1);
  velocity.x+=Math.sin(ordinal*2.71)*.301;velocity.z+=Math.cos(ordinal*1.29)*.166;
 }else{
  velocity=delta.normalize();
  if(!aerial){velocity.y+=foe?.62:1.12;velocity.x+=(ordinal-1.5)*.106}
  velocity.normalize().multiplyScalar(aerial?37:foe?17:22)
 }
 return {to,kind,foe,station,side,speed,velocity,mark,age:0,life:flightTime,eta:flightTime,
  maxTime:shell?flightTime+1.35:flightTime+2.27,position:from.clone(),distance,travel:0,lost:false,fall:0}
}
function touches(s,p0,p1){
 const o=s.to;if(o.manual||o.dead)return false;
 const rot=o.mesh.rotation.y;
 // Swept line vs a box aligned to the deck. Same test for aerial and surface contacts.
 const h=deckY(o),r=o.jet?2.24:Math.max(1.26,o.length*({cv:.117,lp:.111,pc:.081,ff:.081,ss:.064}[o.v.role]||.079));
 const cap=o.structure?V(4.6,5.6,3.65):o.jet?V(2.57,1.46,2.91):V(r,h*.55+.24,o.length*.406);
 center.copy(o.mesh.position);if(!o.jet)center.y+=h*.51;
 const a=tmp.copy(p0).sub(center).applyAxisAngle(yAxis,-rot),v=forward.copy(p1).sub(p0).applyAxisAngle(yAxis,-rot);
 let enter=0,exit=1;
 for(const k of ['x','y','z']){
  if(Math.abs(v[k])<1e-9){if(Math.abs(a[k])>cap[k])return false;continue}
  const near=(-cap[k]-a[k])/v[k],far=(cap[k]-a[k])/v[k];
  enter=Math.max(enter,Math.min(near,far));exit=Math.min(exit,Math.max(near,far));if(exit<enter)return false
 }
 p1.lerpVectors(p0,p1,enter);return true
}
export function advance(s,dt,screen=false){
 let remain=dt;
 while(remain>1e-8){
  const h=Math.min(STEP,remain);remain-=h;s.age+=h;
  const pos=s.position,v=s.velocity;prev.copy(pos);
  if(s.kind==='gun'){
   const f=-Math.expm1(-DRAG*h)/DRAG;
   pos.addScaledVector(v,f);pos.y-=G*(h-f)/DRAG;
   v.multiplyScalar(Math.exp(-DRAG*h));v.y-=G*f;s.eta=Math.max(0,s.life-s.age)
  }else{
   if(s.to.dead)s.lost=true;
   if(!s.lost)aim(s.to,s.side,s.station,s.mark);
   const delta=toAim.copy(s.mark).sub(pos),distance=delta.length();
   let speed=v.length(),bearing=forward.copy(v).normalize();
   s.eta=distance/Math.max(speed,.1);
   if(!s.lost&&distance>.001){
    delta.multiplyScalar(1/distance);
    let angle=bearing.angleTo(delta);
    if((s.foe&&distance<11&&angle>.28)||(distance<6&&angle>1.27))s.lost=true;
    else{
     const rate=s.foe?1.29:s.kind==='air'?4.7:2.36;
     axis.crossVectors(bearing,delta);
     if(axis.lengthSq()>1e-12)bearing.applyAxisAngle(axis.normalize(),Math.min(angle,h*rate));
    }
   }
   speed=Math.min(s.speed,speed+h*(s.foe?11:41));
   v.copy(bearing).multiplyScalar(speed);
   if(s.lost){s.fall+=h;v.y-=h*G*.7}
   pos.addScaledVector(v,h);
   if(screen&&s.foe&&distance<15)return 'shield'
  }
  s.travel+=pos.distanceTo(prev);
  if(touches(s,prev,pos))return 'hit';
  if(pos.y<.043){pos.y=.04;return 'water'}
  if(s.age>s.maxTime||s.fall>1.6)return 'expire'
 }
 return null
}
const rocketGeo=new T.CylinderGeometry(.115,.147,1.75,16).rotateX(Math.PI/2);
const cone=new T.ConeGeometry(.118,.53,16).rotateX(Math.PI/2);
const fin=new T.BoxGeometry(.66,.036,.372);
const hot=new T.MeshBasicMaterial({color:new T.Color(7.8,2.41,.38)});
const tracer=new T.CylinderGeometry(.036,.066,1.56,8).rotateX(Math.PI/2);
const flame=new T.ConeGeometry(.15,1.28,10).rotateX(-Math.PI/2);
// One shared mesh and one draw per missile, including fins and the HDR exhaust.
const rocket=new T.BufferGeometry(),xyz=[],rgb=[];
for(const [shape,tint,z,a=0] of [[rocketGeo,[.51,.56,.61],0],[cone,[.04,.055,.071],1.139],[fin,[.04,.055,.071],-.576],[fin,[.04,.055,.071],-.576,Math.PI/2],[flame,[7.8,2.41,.38],-1.475]]){
 const g=shape.toNonIndexed().rotateZ(a).translate(0,0,z);
 xyz.push(...g.attributes.position.array);
 for(let i=0;i<g.attributes.position.count;i++)rgb.push(...tint);
 g.dispose()
}
rocket.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
rocket.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
const casing=new T.MeshBasicMaterial({vertexColors:true});
export function ordnance(kind){
 if(kind==='gun')return new T.Mesh(tracer,hot);
 const obj=new T.Mesh(rocket,casing);
 if(kind==='air')obj.scale.setScalar(.68);return obj
}
