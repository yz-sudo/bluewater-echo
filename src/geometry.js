import * as T from 'three';
const V=(...args)=>new T.Vector3(...args);
export function rib(b,start,end,r,color,top=r,n=7){
 const p=V(...start),q=V(...end),delta=q.clone().sub(p),mid=q.clone().add(p).multiplyScalar(.5);
 const g=new T.CylinderGeometry(top,r,delta.length(),n);
 g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),delta.normalize()));
 b.put(g,color,...mid.toArray())
}
export function patch(b,rows,c,smooth=false){
 let vertices=[],indices=[],width=rows[0].length;
 for(let j=0;j<rows.length;j++)for(let i=0;i<width;i++){
  vertices.push(...rows[j][i]);
  let t=j*width+i;
  if(j&&i)indices.push(t-width-1,t-width,t,t,t-1,t-width-1)
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);
 if(!smooth)g=g.toNonIndexed();g.computeVertexNormals();b.put(g,c)
}
// Piecewise Hermite interpolation gives controllable shoulders at inlets and exhausts.
export function sample(rows,steps=4){
 let out=[];
 for(let i=0;i<rows.length-1;i++){
  let a=rows[i-1]||rows[i],p=rows[i],q=rows[i+1],b=rows[i+2]||q;
  for(let j=0;j<steps;j++){
   let t=j/steps,h=t*t*(3-2*t);
   out.push(p.map((v,k)=>!k?v+(q[k]-v)*t:v+(q[k]-v)*h+.42*(t*(1-t)*(1-t)*(q[k]-a[k])-t*t*(1-t)*(b[k]-v))))
  }
 }
 out.push(rows.at(-1));return out
}
export function pod(b,frames,c,n=32,steps=4){
 let rows=sample(frames,steps).map(([z,w,h,y=0,x=0,e=1])=>{
  let row=[],smooth=q=>Math.sign(q)*Math.pow(Math.abs(q),e);
  for(let i=0;i<=n;i++){
   let a=i*2*Math.PI/n;
   row.push([x+w*smooth(Math.cos(a)),y+h*smooth(Math.sin(a)),z])
  }return row
 });
 patch(b,rows,c,true)
}
export function facet(b,points,c){
 let geom=new T.BufferGeometry(),vs=[];
 for(let i=2;i<points.length;i++)vs.push(...points[0],...points[i-1],...points[i]);
 geom.setAttribute('position',new T.Float32BufferAttribute(vs,3));geom.computeVertexNormals();b.put(geom,c)
}
