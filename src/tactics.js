import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
const V=(...p)=>new T.Vector3(...p), TAU=Math.PI*2;
export const orders=[
 {label:'护卫',hint:'自动拦截来袭导弹',x:-13,z:9,hz:4.15,angle:.089},
 {label:'横列',hint:'护航舰加快炮击',x:-28,z:16,hz:2.08,angle:-.11},
 {label:'前锋',hint:'前出压制 · 全队增伤',x:-11,z:-12,hz:3.26,angle:.143}
];
export const campaigns=[
 ['拂晓护航','保护运输船 LYRA 穿越海峡，清除两波封锁。','护航','运输船耐久至少 70%','拦截 2 次或运输船无损'],
 ['群岛风暴','在 72 秒内清除两波敌军，夺回群岛制空权。','限时','50 秒内完成','拦截 3 次或舰队无损'],
 ['终焉海域','突破两道防线，击破护卫并击沉旗舰 ABYSS。','决战','舰队耐久至少 65%','100 秒内完成'],
 ['无尽远征','连续迎战黑潮军团，每波结束可选择一项强化。','生存']
];
export function progress(m,stage){
 const rate=m.hp/m.max;
 if(stage===0)return [m.convoy.hp/m.convoy.max>=.70,m.stops>=2||m.convoy.hp===m.convoy.max];
 if(stage===1)return [(m.clearTime??m.elapsed)<=50,m.stops>=3||m.damageTaken===0];
 return [rate>=.65,(m.clearTime??m.elapsed)<=100]
}
export function initCommand(m,stage){
 Object.assign(m,{order:0,formed:true,formationDelay:0,autoAA:0,stops:0,interceptors:[],jetKills:0,aa:2,reloadAA:0,aaLock:0,
  aaCycle:m.has('ff')?5:6.5,mag:2,reload:0,heat:0,overheat:false,reason:'',won:false,route:0,timerLimit:stage===1?72:0,report:'',reportTime:0,
  fireCount:0});
}
export function navigate(m,party,dt){
 const slot=orders[m.order];
 m.formationDelay=Math.max(0,m.formationDelay-dt);
 if(m.free){
  const h=m.helm,lead=party[0].mesh,wing=party[1].mesh;
  lead.position.x=h.x;lead.position.z=h.z;lead.rotation.y=h.yaw;
  const c=Math.cos(h.yaw),s=Math.sin(h.yaw);
  const dx=h.x+slot.x*c+(slot.z-18)*s-wing.position.x,dz=h.z-slot.x*s+(slot.z-18)*c-wing.position.z;
  const d=Math.hypot(dx,dz),f=Math.min(1,dt*24/Math.max(.001,d));
  wing.position.x+=dx*f;wing.position.z+=dz*f;
  const delta=h.yaw-wing.rotation.y;
  wing.rotation.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*5);
  party[0].washPower=h.speed/14.8;party[1].washPower=Math.min(1,d/2+h.speed/14.8);
  m.formed=d<2.3
 }else for(let i=0;i<2;i++){
  party[i].washPower=1;const f=party[i],o=f.mesh,dx=(i?slot.x:0)+m.lane-o.position.x,dz=(i?slot.z:18)-o.position.z;
  const dist=Math.hypot(dx,dz),fraction=Math.min(1,dt*(Math.abs(dz)>.05?12.9:23)/Math.max(.001,dist));
  o.position.x+=dx*fraction;o.position.z+=dz*fraction;
  o.rotation.y+=( (i?slot.angle:-.35)-.025*dx-o.rotation.y)*Math.min(1,dt*5);
  if(i)m.formed=dist<1.4
 }
 if(!m.free&&m.helm){const o=party[0].mesh;Object.assign(m.helm,{x:o.position.x,z:o.position.z,speed:0,yaw:o.rotation.y})}
 if(m.convoy){
  const o=m.convoy.mesh;
  if(m.front)m.route=Math.min(1,(m.wave-1+Math.min(1,(m.elapsed-m.escortStart)/20))/m.waves);
  if(m.escape){
   const u=Math.min(1,(m.escape.time+=dt)/2.8);
   m.route=m.escape.at+(1-m.escape.at)*u*u*(3-2*u)
  }else if(!m.front)m.route=Math.min(1,m.elapsed/36);
  o.position.z=22-48*m.route;o.position.x=m.convoy.channel+Math.sin(m.route*Math.PI)*3.1;
  o.rotation.y=-Math.cos(m.route*Math.PI)*.175;
  o.position.y=.11*Math.sin(m.elapsed*1.3);o.rotation.z=.025*Math.cos(m.elapsed*.72)+.122*(1-m.convoy.hp/m.convoy.max)
 }
}
export function cycleWeapons(m,dt){
 m.cd=m.cd.map(t=>Math.max(0,t-dt));
 m.autoAA=Math.max(0,m.autoAA-dt);m.aaLock=Math.max(0,m.aaLock-dt);
 m.reportTime=Math.max(0,m.reportTime-dt);
 m.heat=Math.max(0,m.heat-dt*14);
 if(m.overheat&&m.heat<=28)m.overheat=false;
 if(m.mag<2&&(m.reload-=dt)<=0){
  m.mag++;m.reload=m.mag===2?0:Math.max(0,m.cool[1]+m.reload)
 }
 if(m.aa<2&&(m.reloadAA-=dt)<=0){
  m.aa++;m.reloadAA=m.aa===2?0:Math.max(0,m.aaCycle+m.reloadAA)
 }
}
export function cooldown(m,i){
 return i===0?Math.max(m.cd[0],m.overheat?(m.heat-28)/14:0):i===1?Math.max(m.cd[1],m.mag?0:m.reload):i===5?Math.max(m.aaLock,m.aa?0:m.reloadAA):m.cd[i]
}
const rod=new T.CylinderGeometry(.085,.136,2.67,8).rotateX(Math.PI/2);
const glint=new T.MeshBasicMaterial({color:new T.Color(.46,4.25,6.7)});
export function threats(shots){
 return shots.filter(s=>s.foe&&!s.diverted&&s.flight&&!s.claimed&&!s.flight.lost).sort((a,b)=>a.eta-b.eta)
}
export function defend(scene,m,party,shots,enemies,automatic,sound,toast){
 if(m.cover>0){if(!automatic)toast('空域封锁生效中');return false}
 if(automatic){
  if(m.autoAA>0||m.order!==0||!m.formed)return false
 }else if(cooldown(m,5)>0)return false;
 const pending=threats(shots).filter(s=>s.to.civilian||s.eta>m.shield);
 let chosen=pending.filter(s=>!automatic||s.eta<1.94).slice(0,automatic?1:2);
 if(!chosen.length&&!automatic){
  const jet=enemies.find(e=>e.jet&&!e.dead&&!e.claimed&&e===m.lock)||enemies.find(e=>e.jet&&!e.dead&&!e.claimed);
  if(jet)chosen=[jet]
 }
 if(!chosen.length){if(!automatic)toast('暂无可拦截的导弹或敌机');return false}
 if(automatic)m.autoAA=m.has('ff')?6.1:8.9;
 else{m.aa--;m.aaLock=1.04;if(m.aa===1)m.reloadAA=m.aaCycle}
 for(const [i,target] of chosen.entries()){
  const from=party.find((f,j)=>j===(automatic?1:i)&&!f.submerged)||party.find(f=>!f.submerged)||party[0],obj=new T.Mesh(rod,glint);
  obj.position.copy(from.mesh.position);obj.position.y+=3.2;
  scene.add(obj);target.claimed=true;
  m.interceptors.push({mesh:obj,target,automatic,age:0});sound('shield',obj.position,.67)
 }
 return true
}
export function updateDefense(scene,m,shots,dt,fx,hit,sound){
 for(let i=m.interceptors.length-1;i>=0;i--){
  let r=m.interceptors[i],s=r.target,o=r.mesh,p=o.position;
  let gone=s.jet?s.dead:!shots.includes(s);
  if(!gone){
   r.age+=dt;
   const to=s.mesh.position,delta=to.clone().sub(p),remaining=delta.length();
   const step=(s.jet?94:81)*dt,before=p.clone();
   o.lookAt(to);p.addScaledVector(delta,Math.min(1,step/Math.max(.001,remaining)));
   const segments=Math.min(12,Math.ceil(p.distanceTo(before)/.62));
   for(let k=0;k<segments;k++)fx.engine(before.clone().lerp(p,k/segments))
   if(remaining<=step+1.08){
    if(s.jet)hit(s,39,p);
    else{
     shots.splice(shots.indexOf(s),1);scene.remove(s.mesh);m.stops++;if(m.voyage&&!r.automatic&&!r.wing)m.voyage.manualStops++;if(r.wing)m.wingHit?.();
     m.report=(r.automatic?'护卫舰拦截':'防空拦截')+'成功';m.reportTime=1.26
    }
    fx.intercept(p);sound('shield',p,.73);gone=true
   }
  }
  if(gone||r.age>2.59){s.claimed=false;scene.remove(o);m.interceptors.splice(i,1)}
 }
}
export function clearDefense(scene,m){
 if(!m)return;
 for(const item of m.interceptors){scene.remove(item.mesh);item.target.claimed=false}
 m.interceptors.length=0
}
// Merchant ship with external catwalks, an aft wheelhouse and ribbed deck cargo.
let cargoGeo;
const cargoPaint=new T.MeshStandardMaterial({vertexColors:true,roughness:.63,metalness:.24,side:T.DoubleSide});
export function merchant(scene){
 if(!cargoGeo){
  const gs=[];
  function add(g,x,y,z,c){
   if(g.index)g=g.toNonIndexed();g.deleteAttribute('uv');
   const n=g.attributes.position.count,col=new T.Color(c),colors=new Float32Array(3*n);
   for(let i=0;i<n;i++)col.toArray(colors,3*i);
   g.setAttribute('color',new T.BufferAttribute(colors,3));g.translate(x,y,z);gs.push(g)
  }
  const box=(x,y,z,w,h,l,c)=>add(new T.BoxGeometry(w,h,l),x,y,z,c);
  const white=0xd9d5b9,dark=0x263c46;
  const shape=new T.Shape();
  const outline=[[-1.54,-8],[1.54,-8],[1.83,-6],[1.83,4.32],[1.61,6.02],[1.21,7.13],[0,8.4],[-1.21,7.13],[-1.61,6.02],[-1.83,4.32],[-1.83,-6]];
  outline.forEach(([x,y],i)=>i?shape.lineTo(x,y):shape.moveTo(x,y));shape.closePath();
  for(let [h,y,c] of [[1.08,-.88,0x87291a],[1.26,.185,0x1b3c4a],[.078,1.452,0xaa7444]])
   add(new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}).rotateX(-Math.PI/2),0,y,0,c);
  for(let j=0;j<4;j++)for(let i=-1;i<=1;i++)for(let layer=0;layer<2;layer++){
   if(layer===1&&j===0&&i===1)continue;
   const c=[0x38636b,0xb15a3d,0x986e39,0x369290,0x455568,0xbc4826][(3*j+i+2*layer+1)%6];
   let x=i*.985,y=1.973+layer*.902,z=-4.352+j*2.24;
   box(x,y,z,.946,.872,2.151,c);
   for(let k=0;k<11;k++){box(x,y+.432,z-.961+.191*k,.92,.034,.047,c);if(i)box(x+i*.474,y,z-.961+.191*k,.029,.831,.048,c)}
  }
  box(0,2.52,5.17,2.54,2.16,2.36,white);
  for(let j=0;j<3;j++){
   box(0,2.347+j*.602,5.14,2.84,.077,2.651,white);
   for(let x of [-1,1])for(let k=0;k<5;k++)box(x*1.278,2.171+j*.61,4.34+k*.398,.041,.173,.249,dark)
  }
  box(0,3.884,4.99,3.09,.528,1.66,dark);box(0,4.181,4.99,3.44,.137,1.92,white);
  for(let i=-5;i<=5;i++)box(i*.286,3.907,4.153,.04,.57,.048,white);
  box(0,4.83,5.21,.086,1.36,.086,white);box(0,5.23,5.21,1.12,.064,.22,dark);
  box(.52,3.548,6.24,.72,1.814,.85,0xc46937);box(.52,4.472,6.24,.73,.379,.865,dark);
  for(let x of [-1,1]){
   for(let j=0;j<31;j++)box(x*1.747,1.719,-4.81+j*.343,.029,.37,.029,white);
   box(x*1.747,1.889,.328,.026,.029,10.45,white)
  }
  cargoGeo=mergeGeometries(gs);gs.forEach(g=>g.dispose())
 }
 const group=new T.Group(),mesh=new T.Mesh(cargoGeo,cargoPaint);mesh.castShadow=mesh.receiveShadow=true;
 group.add(mesh);const channel=innerWidth<650?22:31;group.position.set(channel,0,22);scene.add(group);
 return {channel,mesh:group,name:'LYRA',v:{role:'pc'},length:16,hp:105,max:105,civilian:true}
}
