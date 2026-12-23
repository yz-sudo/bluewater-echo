import * as T from 'three';
const limit=(x,min,max)=>Math.max(min,Math.min(max,x));
export function wheel(scene,cam,game,ready){
 const get=id=>document.getElementById(id),stick=get('stick'),nub=get('nub'),button=get('sight'),mark=get('pin'),keys=new Set();
 const ray=new T.Raycaster(),sea=new T.Plane(new T.Vector3(0,1,0),0),vec=new T.Vector3();
 let dx=0,dz=0,held=null;
 function release(){dx=dz=0;held=null;keys.clear();nub.style.transform=''}
 function clear(){release();button.classList.remove('lit');get('battle').classList.remove('aiming');mark.hidden=true;get('pilot').hidden=true;get('way').hidden=true;get('aimHint').hidden=true}
 function drag(e){
  if(held!==e.pointerId)return;
  const r=stick.getBoundingClientRect(),u=(e.clientX-r.left)/r.width-.5,v=(e.clientY-r.top)/r.height-.5,s=Math.max(.3,Math.hypot(u,v));
  dx=u/s;dz=v/s;nub.style.transform='translate('+dx*r.width*.28+'px,'+dz*r.width*.28+'px)';
  if(game().voyage?.prompted)game().voyage.takeover=true;game().pilot=null;game().free=true
 }
 stick.onpointerdown=e=>{if(!ready())return;held=e.pointerId;stick.setPointerCapture(held);drag(e)};
 stick.onpointermove=drag;stick.onlostpointercapture=stick.onpointercancel=stick.onpointerup=e=>{if(held===e.pointerId)release()};
 addEventListener('blur',release);
 addEventListener('keyup',e=>keys.delete(e.code));
 function input(e){
  if(!ready())return false;
  if(e.code==='KeyG'){if(!e.repeat)button.click();return true}
  if(e.code==='KeyX'){release();if(game().voyage?.prompted)game().voyage.takeover=true;game().pilot=null;game().free=true;return true}
  if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown'].includes(e.code)){
   keys.add(e.code);if(game().voyage?.prompted)game().voyage.takeover=true;game().pilot=null;game().free=true;return true
  }
  return false
 }
 function aim(){
  const m=game();if(!ready()||m.cruise)return;
  m.aimMode=!m.aimMode;m.aim=null;
  get('battle').classList.toggle('aiming',m.aimMode);button.classList.toggle('lit',m.aimMode);
  get('aimHint').hidden=!m.aimMode;get('aimHint').textContent='点海面设置落点，再按舰炮';mark.hidden=true
 }
 button.onclick=aim;
 function point(e){
  const m=game();if(!ready()||!m.aimMode||m.ops.deepCam)return false;cam.updateMatrixWorld(true);
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam);
  if(ray.ray.intersectPlane(sea,vec)&&Math.abs(vec.x)<110&&vec.z>-139&&vec.z<80){
   m.aim=vec.clone();get('aimHint').textContent='已设落点 · 点舰炮射击'
  }else{m.aim=null;mark.hidden=true;get('aimHint').textContent='超出射区 · 请点近处海面'}
  return true
 }
 function steer(m,dt){
  const k=n=>keys.has('Key'+n)?1:0;
  let x=dx+k('D')-k('A'),z=dz+k('S')-k('W')+Number(keys.has('ArrowDown'))-Number(keys.has('ArrowUp'));
  const h=m.helm;
  if(m.pilot){
   x=(m.pilot.x-h.x)/7;z=(m.pilot.z-h.z)/7;
   if(Math.hypot(x,z)<.16){x=z=0;m.pilot=null}
  }
  if(!m.free)return;
  const mag=Math.hypot(x,z),v=Math.min(1,mag)*14.8;
  if(mag>.08){
   const a=Math.atan2(-x,-z)-h.yaw;
   const turn=limit(Math.atan2(Math.sin(a),Math.cos(a)),-dt*2.8,dt*2.8);
   h.yaw=Math.atan2(Math.sin(h.yaw+turn),Math.cos(h.yaw+turn));
   if(m.history){h.turned=(h.turned||0)+Math.abs(turn);if(h.turned>1.2){m.history.turns++;h.turned=0}}
  }
  h.speed+=(v-h.speed)*(1-Math.exp(-dt*(v>0?3.2:5.1)));
  const edge=m.cruise?77:51,oldX=h.x,oldZ=h.z;
  h.x=limit(h.x-h.speed*Math.sin(h.yaw)*dt,-edge,edge);h.z=limit(h.z-h.speed*Math.cos(h.yaw)*dt,m.cruise?-80:-43,m.cruise?78:39);
  if(dt>0)h.speed=Math.min(h.speed,Math.hypot(h.x-oldX,h.z-oldZ)/dt);
 }
 function project(o,id,y){
  const el=get(id);if(!o){el.hidden=true;return}
  vec.set(o.x,y,o.z).project(cam);el.hidden=vec.z>1||vec.z< -1;
  if(id==='pin'&&(Math.abs(vec.x)>1||Math.abs(vec.y)>1))el.hidden=true;
  el.style.left=limit((vec.x+1)*.5*innerWidth,34,innerWidth-34)+'px';el.style.top=limit((1-vec.y)*.5*innerHeight,95,innerHeight-112)+'px'
 }
 function show(m){
  const a=m.voyage,o=a&&!a.done?a.zone:null;
  project(m.aim,'pin',.7);project(o,'way',3.5);
  const b=get('pilot');b.hidden=!o;
  if(o){
   const title=m.pilot?'停航':(m.cruise?o.label:'领航')+' ›';
   if(b.textContent!==title)b.textContent=title;
   const s=a.hold>0?a.hold.toFixed(1)+' / '+(a.duration||3)+'s':'◆ '+o.label;
   if(get('way').textContent!==s)get('way').textContent=s
  }
 }
 function pilot(){
  const m=game(),a=m?.voyage;if(!ready()||!a?.zone||a.done)return;
  release();if(m.pilot)a.takeover=true;m.free=true;m.pilot=m.pilot?null:a.zone
 }
 get('way').onclick=get('pilot').onclick=pilot;
 return {point,clear,release,input,steer,show}
}
export function impactAt(p,units){
 let best=null,near=Infinity;
 for(const e of units){
  if(e.dead||e.jet)continue;
  const pos=e.mesh.position,x=p.x-pos.x,z=p.z-pos.z,a=e.mesh.rotation.y;
  const l=e.structure?4:e.length*.41,b=e.structure?4:Math.max(1.8,e.length*.085);
  const d=Math.hypot(Math.max(0,Math.abs(x*Math.cos(a)-z*Math.sin(a))-b),Math.max(0,Math.abs(x*Math.sin(a)+z*Math.cos(a))-l));
  if(d<3.1&&d<near){near=d;best=e}
 }
 return best
}
