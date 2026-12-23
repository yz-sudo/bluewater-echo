// A marked area locks in place. The player can destroy the directing station,
// change lane, dive the flagship or hold a shield for the moment of impact.
import * as T from 'three';
const V=(...args)=>new T.Vector3(...args);
const circle=new T.RingGeometry(7.65,8,96).rotateX(-Math.PI/2);
const beam=new T.CylinderGeometry(.067,.16,3.1,6).rotateX(Math.PI/2);
const tracer=new T.MeshBasicMaterial({color:new T.Color(6,2,.47)});
const danger=new T.MeshBasicMaterial({color:0xff6939,transparent:true,opacity:.88,side:T.DoubleSide,depthWrite:false});
const fill=new T.MeshBasicMaterial({color:0xff4723,transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
const disc=new T.CircleGeometry(7.98,64).rotateX(-Math.PI/2);
const offsets=[[-3,-4],[3,-2],[0,0],[-3,2],[3,4]];
export function barrage(scene,fx,sound,boom){
 const zone=new T.Group(),ring=new T.Mesh(circle,danger),clock=ring.clone();
 zone.add(new T.Mesh(disc,fill),ring,clock);
 const rounds=offsets.map(()=>new T.Mesh(beam,tracer));
 const group=new T.Group();group.add(zone,...rounds);scene.add(group);group.visible=false;
 function reset(m,stage){
  group.visible=false;
  m.strike=null;
  m.drill=stage===1&&m.wave===2;
  m.salvoTimer=m.drill?3.8:stage===2?4.2:stage===3&&m.wave>=3?5:Infinity;
 }
 function show(clean){zone.visible=!clean}
 function step(m,ship,dt,active){
  const source=m.site;
  if(!active||source.dead){
   if(m.strike&&source.dead){m.report='火力引导中断 · 齐射解除';m.reportTime=2.2}
   group.visible=false;m.strike=null;return
  }
  if(!m.strike){
   m.salvoTimer-=dt;
   if(m.salvoTimer>0)return;
   const aim=ship.mesh.position.clone().setY(.89);
   m.strike={aim,left:3.8,launched:false};
   zone.position.copy(aim);group.visible=true;sound('alert');m.salvos++
  }
  const s=m.strike,p=ship.mesh.position;
  s.left-=dt;
  s.safe=Math.hypot(p.x-s.aim.x,p.z-s.aim.z)>8||!!ship.submerged;
  s.guarded=Math.max(m.cover,m.shield)>Math.max(0,s.left);
  clock.scale.setScalar(Math.max(.02,s.left/3.8));
  danger.color.set(s.safe||s.guarded?0x57f6dd:0xff6433);
  fill.color.copy(danger.color);fill.opacity=.095+.07*Math.sin(s.left*10);
  const origin=source.mesh.position.clone().add(V(0,5,0));
  if(!s.launched&&s.left<=1.5){s.launched=true;sound('gun',origin,.63);fx.fire(origin,false,true)}
  for(let i=0;i<rounds.length;i++){
   const [x,z]=offsets[i],o=rounds[i],t=Math.min(1,1-s.left/(1.5-i*.07));
   o.visible=t>=0;if(!o.visible)continue;
   const end=s.aim.clone().add(V(x,0,z));
   o.position.lerpVectors(origin,end,t);o.position.y+=47*t*(1-t);
   o.lookAt(end.x,end.y+47*(1-t)*(1-t),end.z)
  }
  if(s.left>0)return;
  for(const [x,z] of offsets)fx.splash(s.aim.clone().add(V(x,-.72,z)),.76);
  if(s.safe||s.guarded){
   m.evaded++;m.report=s.safe?'已脱离齐射区':'屏障抵消齐射';sound('splash',s.aim,.74)
  }else{
   const hp=Math.round((m.drill?22:m.front?30:m.wave===3?43:33)*(1-m.def));
   m.hp=Math.max(0,m.hp-hp);m.barrageDamage+=hp;m.damageTaken+=hp;
   const hit=p.clone().add(V(0,2,0));
   fx.damage(ship,hit,.69);boom(hit,1.4);
   m.report='旗舰遭齐射  −'+hp+' · 横移可规避'
  }
  m.reportTime=2;group.visible=false;m.strike=null;m.salvoTimer=m.drill?Infinity:7.6
 }
 return {reset,show,step,hide(){group.visible=false}}
}
