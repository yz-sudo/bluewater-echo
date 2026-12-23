import * as T from 'three';
import {model} from './models.js';
import {threats} from './tactics.js';
const V=(...a)=>new T.Vector3(...a);
const body=new T.CylinderGeometry(.145,.21,2.58,14).rotateX(Math.PI/2);
const prop=new T.MeshStandardMaterial({color:0x93ffed,emissive:0x238f92});
const pulseGeo=new T.RingGeometry(.965,1,96).rotateX(-Math.PI/2);
const ringMat=new T.MeshBasicMaterial({color:0x50ecff,transparent:true,opacity:.65,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending});
const arrow=new T.ConeGeometry(.74,2.9,5).rotateX(-Math.PI/2);
const ghost=new T.MeshBasicMaterial({color:0x66eefb,transparent:true,opacity:.68,depthWrite:false});
const clamp=x=>Math.max(0,Math.min(1,x));
export const directives=['伴飞','集火','截击'];
function bank(mesh,p,roll){
 const last=mesh.position;
 if(last.distanceToSquared(p)>.000001){mesh.lookAt(last.clone().multiplyScalar(2).sub(p));mesh.rotateZ(roll)}
 mesh.position.copy(p)
}
function deck(cv,x,z){
 const p=V(x,3.97,z).multiplyScalar(cv.mesh.scale.x);
 return p.applyQuaternion(cv.mesh.quaternion).add(cv.mesh.position)
}
export function groupOps(scene,m,party,jet,fx,sound,hit,boom,onEvent){
 const cv=party.find(f=>f.v.role==='cv'),sub=party.find(f=>f.v.role==='ss');
 const wing={mesh:model(jet),v:jet};
 wing.mesh.scale.setScalar(1.38);wing.mesh.position.set(10,9,31);scene.add(wing.mesh);
 const surface=new T.Group(),vector=new T.Mesh(arrow,ghost),circle=new T.Mesh(pulseGeo,ringMat);
 surface.add(circle,vector);surface.visible=false;scene.add(surface);
 const parked=cv?.mesh.children.filter(c=>c.isGroup).slice(-2)||[];
 const data={surface,wing,cv,sub,order:0,wingCD:0,air:[],flightTime:0,service:0,depth:0,diving:false,airLeft:12,fish:[],reload:0,deepCam:false};
 function report(s){m.report=s;m.reportTime=2}
 function order(index){
  data.order=index;sound('radio');report(['KITE · 伴飞待命','KITE · 跟随锁定目标集火','KITE · 优先截击来袭导弹'][index])
 }
 function launchSquad(target){
  if(!cv||!target||data.air.length||data.service>0)return false;
  if(m.history)m.history.air++;
  data.flightTime=0;parked.forEach(j=>j.visible=false);
  for(const dir of [-1,1]){
   const mesh=model(jet);mesh.scale.setScalar(.76);mesh.position.copy(deck(cv,dir*.98,cv.v.length*.25));
   mesh.quaternion.copy(cv.mesh.quaternion);scene.add(mesh);
   data.air.push({mesh,v:jet,dir,goal:target.mesh.position.clone(),target,sent:false})
  }
  report('弹射起飞 · 双机突击');sound('catapult',cv.mesh.position);return true
 }
 function dive(){
  if(!sub)return;
  if(!data.diving&&data.airLeft<4){report('压载系统恢复中');return}
  data.diving=!data.diving;data.deepCam=false;
  report(data.diving?'潜航 · 规避本艇来袭导弹':'上浮 · 恢复潜航储备');
  sound('sonar',sub.mesh.position);fx.splash(sub.mesh.position.clone().setY(.15),.48)
 }
 function torpedo(target){
  if(!sub||data.reload>0)return;
  if(!target||target.jet){report('鱼雷需要锁定水面目标');return}
  const submerged=data.depth>.55;
  data.reload=m.doctrine===4?4.48:6.4;sound('torpedo',sub.mesh.position);
  for(const side of [-1,1]){
   const mesh=new T.Mesh(body,prop);scene.add(mesh);
   mesh.position.copy(V(.51*side,0,-sub.length*.37).applyQuaternion(sub.mesh.quaternion).add(sub.mesh.position));
   data.fish.push({mesh,target,age:0,side,submerged,origin:mesh.position.clone(),wake:0})
  }
  report(submerged?'潜射双雷 · 伤害强化':'水面双雷发射')
 }
 function step(dt,enemies,shots,lock,launch){
  const t=m.elapsed,w=wing.mesh;
  data.wingCD=Math.max(0,data.wingCD-dt);
  data.reload=Math.max(0,data.reload-dt);
  data.service=Math.max(0,data.service-dt);
  const focus=data.order===1&&lock;
  const x=focus?lock.mesh.position.x*.68:party[0].mesh.position.x+7;
  const center=focus?-31:data.order===2?-17:2;
  const p=V(x+Math.cos(t*.74)*17,10.8+2*Math.sin(t*.92),center+Math.sin(t*.74)*18);
  bank(w,w.position.clone().lerp(p,1-Math.exp(-dt*2.45)),.33+.13*Math.sin(t));
  if(data.order&&data.wingCD<=0){
   const threat=data.order===2&&m.cover<=0&&threats(shots).find(s=>s.eta<2.5);
   const e=focus||data.order===2&&!shots.some(s=>s.foe&&!s.claimed)&&enemies.find(f=>f.jet&&!f.dead);
   if(threat){
    const missile=new T.Mesh(body,prop);missile.position.copy(w.position);scene.add(missile);
    threat.claimed=true;m.interceptors.push({mesh:missile,target:threat,automatic:false,wing:true,age:0});
    data.wingCD=m.doctrine===4?4.62:6.6;sound('shield',missile.position,.5)
   }else if(e&&(!m.voyage?.silent||m.voyage.exposed>m.elapsed)){
    launch(w.position,e,data.order===1?18:28,'air');data.wingCD=(data.order===1?5.25:6.6)*(m.doctrine===4?.7:1);
    onEvent('wing')
   }
  }
  if(sub){
   data.airLeft=Math.min(12,Math.max(0,data.airLeft+(data.diving?-1:1.16)*dt));
   if(!data.airLeft&&data.diving)dive();
   data.depth=clamp(data.depth+(data.diving?1:-1)*dt*.76);
   const d=data.depth;sub.submerged=d>.55;
   sub.mesh.position.y=-9.2*d+.1*Math.cos(t);
   if(d<.55)data.deepCam=false;
   surface.visible=d>.16&&!data.deepCam;surface.position.copy(sub.mesh.position).setY(1.02);
   vector.rotation.y=sub.mesh.rotation.y;circle.scale.setScalar(2+5*((t*.62)%1));
   ringMat.opacity=.65*(1-(t*.62)%1);
  }
  for(let i=data.fish.length-1;i>=0;i--){
   const a=data.fish[i],o=a.mesh.position;a.age+=dt;
   const dest=a.target.mesh.position.clone().setY(-.13);
   const d=dest.distanceTo(o);
   dest.x+=a.side*Math.min(1.86,d*.06);
   a.mesh.lookAt(dest);o.lerp(dest,Math.min(1,31*dt/Math.max(.01,d)));
   if(!a.target.dead&&d>3){
    o.y=T.MathUtils.lerp(a.origin.y,-.17,clamp(a.age*1.73));
    if(o.y>-.65&&(a.wake-=dt)<=0){a.wake=.032;fx.foam(o)}
   }else{
    if(!a.target.dead){
     hit(a.target,a.submerged?43:26,o);boom(o,.82);fx.splash(o,.91);
     if(a.submerged)onEvent('torpedoes')
    }
    scene.remove(a.mesh);data.fish.splice(i,1)
   }
  }
  if(data.air.length){
   data.flightTime+=dt;
   for(const f of data.air){
    const u=Math.max(0,data.flightTime-(f.dir===1?.52:0)),o=f.mesh;
    const start=deck(cv,f.dir*.98,cv.v.length*.25),bow=deck(cv,f.dir*.98,-cv.v.length*.46);
    const goal=f.goal.clone().add(V(f.dir*4,11,0));
    let to;
    if(u<1.3)to=start.lerp(bow,(u/1.3)**2);
    else if(u<4.4){
     const q=(u-1.3)/3.1;to=bow.lerp(goal,q);to.y+=Math.sin(q*Math.PI)*8;
     if(q>.5&&!f.sent){
      f.sent=true;const victim=f.target.dead?lock:f.target;
      if(victim)launch(o.position,victim,37,'air',false,0,true)
     }
    }else if(u<9.5){
     const end=deck(cv,f.dir*.98,cv.v.length*.51);
     const q=(u-4.4)/5.1;
     const c1=goal.clone().add(V(f.dir*51,12,-48)),c2=end.clone().add(V(f.dir*28,15,59));
     to=new T.CubicBezierCurve3(goal,c1,c2,end).getPoint(q)
    }else to=deck(cv,f.dir*.98,cv.v.length*.51).lerp(start,clamp((u-9.5)*1.7));
    o.scale.setScalar(.76+.78*Math.min(clamp((u-1.3)*1.4),clamp(9.5-u)));
    bank(o,to,u>4.4&&u<9.4?f.dir*.59*Math.sin((u-4.4)*.63):0)
   }
   if(data.flightTime>=10.7){
    data.air.forEach(f=>scene.remove(f.mesh));data.air=[];parked.forEach(j=>j.visible=true);
    data.service=4.5;sound('arrest');report('编队着舰 · 甲板整备');onEvent('sorties')
   }
  }
 }
 function clear(){
  for(const item of [wing,...data.air,...data.fish])scene.remove(item.mesh);
  scene.remove(surface);parked.forEach(j=>j.visible=true)
 }
 return Object.assign(data,{step,orderWing:order,launchSquad,dive,torpedo,clear})
}
