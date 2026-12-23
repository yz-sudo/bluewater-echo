import * as T from 'three';
import {design} from './designs.js';
export const dock=p=>['dock','land'].includes(p.kind);
export const carrier=v=>v.role==='cv'||(v.role==='lp'&&!dock(design(v)));
export const jump=p=>['ski','twin'].includes(p.kind)&&p.id!=='S201';
export const dual=p=>p.kind==='twin';
export const beam=(v,p=design(v))=>(carrier(v)?(v.role==='lp'?4.4:5.03):v.role==='pc'?1.74:v.role==='lp'?3.08:2.16)*(1+(p.a-5)*.038);
export const dz=(v,p=design(v))=>carrier(v)?(dual(p)?-4.62:p.kind==='ford'?5.35:p.kind==='ski'?.156:1.74)+(p.c-5)*.616:-v.length*(.117+(5-p.c)*.009);
export const islandScale=(v,p=design(v))=>(carrier(v)?dual(p)?.796:.916:v.role==='pc'?.744:v.role==='ff'?.9:1)*(1+(p.d-5)*.049);
export function outline(p){
 const x=(p.a-5)*.027,z=(p.b-5)*.034;
 if(['flat','twin'].includes(p.kind))return [[-.9,-1],[.89,-1],[1,-.85],[1,.85],[.92,1],[-.94,1],[-1,.82],[-1,-.82]];
 return [[-.69-x,-1],[.73+x,-1],[.75+x,-.6-z],[1,-.43-z],[1,.76+z],[.76+x,1],[-.84-x,1],[-1.17-x,.16+z],[-1.17-x,-.28-z],[-.69-x,-.52-z]]
}
export const rise=(t,p)=>jump(p)?Math.max(0,(-t-.71)/.29)**2*(1.18+.069*p.d):0;

// Clip long deck triangles at common cross sections. This keeps paint and geometry
// on the same curve even for launcher tracks that run the length of the bow.
export function curved(g,p,l,h=0){
 if(!jump(p))return g;
 if(g.index)g=g.toNonIndexed();
 const attrs=Object.keys(g.attributes),stride=attrs.map(k=>g.attributes[k].itemSize);
 let a=g.attributes.position;
 const cuts=Array.from({length:14},(_,i)=>l*(-.71-.29*i/14));
 let hits=false;
 for(let j=0;j<a.count;j++)if(a.getZ(j)<cuts[0]&&a.getY(j)>=h-.33){hits=true;break}
 if(!hits)return g;
 let result=attrs.map(()=>[]);
 const point=j=>attrs.flatMap((k,i)=>Array.from(g.attributes[k].array.subarray(j*stride[i],(j+1)*stride[i])));
 const write=v=>{
  let f=Math.min(1,Math.max(0,(v[1]-h+1.7)/1.53)),t=v[2]/l;
  v=v.slice();v[1]+=rise(t,p)*f;
  let u=0;
  attrs.forEach((k,i)=>{
   if(k==='normal'&&t<-.71){
    v[u+2]+=v[u+1]*2*(1.18+.069*p.d)*(-t-.71)/(.29*.29*l)*f;
    let q=Math.hypot(v[u],v[u+1],v[u+2])||1;
    for(let j=0;j<3;j++)v[u+j]/=q
   }
   for(let j=0;j<stride[i];j++)result[i].push(v[u++])
  })
 };
 const emit=poly=>{for(let j=2;j<poly.length;j++){write(poly[0]);write(poly[j-1]);write(poly[j])}};
 for(let j=0;j<a.count;j+=3){
  let face=[point(j),point(j+1),point(j+2)];
  for(let cut of cuts){
   if(face.every(v=>v[2]>=cut))break;
   if(face.every(v=>v[2]<=cut))continue;
   let lo=[],hi=[];
   face.forEach((v,i)=>{
    const w=face[(i+1)%face.length];
    if(v[2]<=cut)lo.push(v);if(v[2]>=cut)hi.push(v);
    if((w[2]-cut)*(v[2]-cut)<0){
     const t=(cut-v[2])/(w[2]-v[2]),point=v.map((x,k)=>x+(w[k]-x)*t);
     lo.push(point);hi.push(point)
    }
   });
   emit(hi);face=lo
  }
  emit(face)
 }
 attrs.forEach((k,i)=>g.setAttribute(k,new T.Float32BufferAttribute(result[i],stride[i])));
 return g
}
export function ramp(b,p,h,l){
 if(jump(p))b.g=b.g.map(g=>curved(g,p,l,h))
}
