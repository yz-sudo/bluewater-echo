import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
// Fjords have a steep weathered face and a gentler inland slope.
// Merge the ridges into a single solid mesh. Snow settles on ledges, not cliff walls.
function fjords(){
 let rand=1609;
 const noise=()=>((rand=rand*16807%2147483647)/2147483647);
 const list=[];
 for(const [x,z,width,h,angle] of [[-126,-193,178,49,.32],[127,-201,173,65,-.21],[-192,-56,190,79,1.25],[197,51,200,72,1.4],[54,211,142,57,3.2],[206,112,85,42,3.94],[-85,190,150,53,3.01]]){
  const w=142,d=34,g=new T.PlaneGeometry(width,54,w,d);g.rotateX(-Math.PI/2);
  const p=g.attributes.position,colors=[],heights=[];
  const phase=noise()*50;
  for(let i=0;i<p.count;i++){
   const xx=p.getX(i),zz=p.getZ(i),u=xx/width,v=zz/54;
   const f=xx+.15*zz+.86*Math.sin(zz*.18+phase)+phase;
   const spine=.45+.2*Math.cos(f*.075)+.13*Math.sin(f*.21)+.075*Math.cos(f*.46)+.039*Math.sin(f*.97);
   const vein=Math.pow(Math.abs(Math.sin(.34*f+.35*Math.sin(zz*.24))),.37);
   const ridge=(1-Math.pow(Math.abs(2*u),1.9))*Math.max(0,1-Math.pow(Math.abs(v*2),v>0?.85:2.7));
   const y=ridge*h*(spine+.047*noise()+.18*vein)-2.5;
   p.setXYZ(i,xx+noise()*.61,y,zz+1.8*Math.sin(f*.13)+noise()*.58);heights.push(y)
  }
  g.computeVertexNormals();
  for(let i=0;i<p.count;i++){
   const f=p.getX(i)+.2*p.getZ(i)+phase;
   const stria=Math.pow(Math.abs(Math.cos(f*.38+.018*p.getY(i))),1.8);
   const n=g.attributes.normal.getY(i);
   const snow=T.MathUtils.smoothstep(heights[i]/h+n*.38+stria*.11+noise()*.075,.65,.85);
   const rgb=new T.Color(0x172b3b).lerp(new T.Color(0x436071),.55*stria+.22*noise()).lerp(new T.Color(0xbad1dc),snow*.96);
   colors.push(rgb.r,rgb.g,rgb.b)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.rotateY(angle);g.translate(x,0,z);list.push(g)
 }
 const geo=mergeGeometries(list);list.forEach(g=>g.dispose());
 return new T.Mesh(geo,new T.MeshStandardMaterial({roughness:.92,metalness:.03,vertexColors:true,flatShading:true,side:T.DoubleSide}))
}
export function horizonFX(scene){
 const cliffs=fjords();scene.add(cliffs);
 // Seabird wings use a hinged stroke in local space, sharing a dynamic mesh.
 const birds=new T.BufferGeometry(),points=new Float32Array(16*36);
 birds.setAttribute('position',new T.BufferAttribute(points,3));
 const flock=new T.Mesh(birds,new T.MeshBasicMaterial({color:0x0c1828,side:T.DoubleSide}));flock.frustumCulled=false;scene.add(flock);
 const root=new T.Group();scene.add(root);
 const cyan=new T.Color(.23,2.6,2.25),gold=new T.Color(3.8,1.44,.19);
 function ring(color,inner){
  const r=new T.Mesh(new T.RingGeometry(inner,1,112).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending}));
  root.add(r);return r
 }
 const sweep=ring(cyan,.989),wake=ring(cyan,.964),mark=ring(gold,.948),pulse=ring(cyan,.91);
 const danger=new T.Color(4.5,.095,.009);
 const dangerRing=ring(danger,.939),timer=ring(danger,.956);
 const redZone=new T.Mesh(new T.CircleGeometry(10.4,96).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xff3512,transparent:true,opacity:.19,depthWrite:false,side:T.DoubleSide}));
 root.add(redZone);
 const salvo=new T.InstancedMesh(new T.CylinderGeometry(.09,.16,4.2,6),new T.MeshBasicMaterial({color:new T.Color(9,2.6,.31)}),5);
 const bolt=new T.Object3D();salvo.frustumCulled=false;root.add(salvo);
 const buoy=new T.Group();root.add(buoy);
 const mast=new T.Mesh(new T.CylinderGeometry(.4,.74,2,10),new T.MeshStandardMaterial({color:0xfcb355,metalness:.47,roughness:.34}));
 mast.position.y=.91;buoy.add(mast);
 const light=new T.Mesh(new T.SphereGeometry(.36,12,8),new T.MeshBasicMaterial({color:cyan}));light.position.y=2.1;buoy.add(light);
 const ribbon=new T.Line(new T.BufferGeometry().setFromPoints(Array.from({length:42},()=>new T.Vector3())),new T.LineDashedMaterial({color:cyan,transparent:true,opacity:.72,dashSize:1.25,gapSize:.76}));
 ribbon.frustumCulled=false;root.add(ribbon);
 function disk(r,p,size,opacity,alt=1.08){r.position.set(p.x,alt,p.z);r.scale.setScalar(size);r.material.opacity=opacity}
 return(t,m,party,sky,cam,quiet,photo)=>{
  flock.visible=!m||!!m.cruise;
  if(flock.visible){
   const a=quiet?0:t*.23;
   let k=0;
   for(let i=0;i<16;i++){
    const u=a+i*.092,x=Math.sin(u*.79)*29-6+i*.74,y=10+Math.sin(u*1.16+i*19)*2.1+i*.37,z=55+Math.cos(u)*26+i*.25;
    const stroke=.4*Math.sin(8*u+i*4)+.25*Math.sin(2*u+i*9);
    for(const side of [-1,1]){
     const d=side*(.96+.18*Math.cos(i));
     for(const [xx,yy,zz] of [[0,0,-.25],[d*.44,.15+stroke*.44,0],[0,0,.21],[d*.44,.15+stroke*.44,0],[d,stroke,.2],[0,0,.21]]){
      points[k++]=x+xx*.35+zz;points[k++]=y+yy;points[k++]=z+xx
     }
    }
   }
   birds.attributes.position.needsUpdate=true
  }
  const e=m?.echo;root.visible=!!e&&!m.wait&&!photo&&!m.ops.deepCam;if(!root.visible)return;
  const now=m.elapsed,dt=now-e.sweep,r=e.strike;
  dangerRing.visible=redZone.visible=timer.visible=!!r;salvo.visible=!!r&&r.left<1.12;
  if(r){
   const color=r.safe||r.guarded?cyan:danger;
   redZone.material.color.copy(color);dangerRing.material.color.copy(color);timer.material.color.copy(color);
   redZone.position.set(r.aim.x,.78,r.aim.z);redZone.material.opacity=.091;
   disk(dangerRing,r.aim,10.4,.84);disk(timer,r.aim,Math.max(.1,r.left/3.8*10.4),.71);
   if(salvo.visible)for(let i=0;i<5;i++){
    bolt.position.set(r.aim.x+Math.sin(i*2.4)*5+r.left*11,r.left*33,r.aim.z+Math.cos(i*2.4)*5-r.left*23);
    bolt.rotation.set(-.61,0,-.25);bolt.updateMatrix();salvo.setMatrixAt(i,bolt.matrix)
   }
   salvo.instanceMatrix.needsUpdate=true
  }
  sweep.visible=wake.visible=dt<2.4;
  if(sweep.visible){disk(sweep,e.origin,2+dt*55,.64*(1-dt/2.4));disk(wake,e.origin,1+dt*51,.21*(1-dt/2.4))}
  pulse.visible=buoy.visible=!!e.decoy;
  if(e.decoy){
   const p=e.decoy.mesh.position;buoy.position.copy(p);buoy.rotation.z=.18*Math.sin(t*3.2);
   const u=(now-e.cast)%1;disk(pulse,p,2+u*13,(1-u)*.77);
   light.scale.setScalar(quiet?1:1+.51*Math.sin(11*t))
  }
  const source=e.source.dead?e.boss:e.source;
  mark.visible=!!source&&!source.dead&&(e.reveal>now||source===e.boss);
  ribbon.visible=mark.visible&&now-e.pingAt<2&&!!e.decoy;
  if(mark.visible){
   const p=source.mesh.position;disk(mark,p,Math.max(6,source.length*.55)+.29*Math.sin(t*6),.74);
   if(ribbon.visible){
    const q=e.decoy.mesh.position,b=ribbon.geometry.attributes.position;
    for(let i=0;i<42;i++){
     const r=i/41;b.setXYZ(i,q.x+(p.x-q.x)*r,1.9+6*Math.sin(r*Math.PI),q.z+(p.z-q.z)*r)
    }
    b.needsUpdate=true;ribbon.computeLineDistances()
   }
  }
 }
}
