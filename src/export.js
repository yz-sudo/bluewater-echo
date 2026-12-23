// Standard self-contained glTF 2.0, with vertex colours and split normals.
export function glb(g,v){
 const {position:P,normal:N,color:C}=g.attributes;
 const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
 const pos=P.array,nrm=N.array,col=C.array,table=new Map(),ix=new Uint32Array(P.count);
 const buf=new ArrayBuffer(P.count*28),out=new Float32Array(buf),rgb=new Uint8Array(buf);
 let n=0;
 for(let j=0;j<P.count;j++){
  const i=j*3;
  const key=(Math.round(pos[i]*65536)*73856093^Math.round(pos[i+1]*65536)*19349663^Math.round(pos[i+2]*65536)*83492791^Math.round(nrm[i]*897498)^Math.round(nrm[i+1]*12987426)^Math.round(nrm[i+2]*47293725))>>>0;
  let h=key,t;
  while((t=table.get(h))!==undefined){
   let o=t*7;
   if(pos[i]===out[o]&&pos[i+1]===out[o+1]&&pos[i+2]===out[o+2]&&nrm[i]===out[o+3]&&nrm[i+1]===out[o+4]&&nrm[i+2]===out[o+5]&&rgb[o*4+24]===Math.round(col[i]*255)&&rgb[o*4+25]===Math.round(col[i+1]*255)&&rgb[o*4+26]===Math.round(col[i+2]*255))break;
   h=(h+1)>>>0
  }
  if(t===undefined){
   t=n++;table.set(h,t);
   for(let k=0;k<3;k++){
    out[t*7+k]=pos[i+k];out[t*7+k+3]=nrm[i+k];rgb[t*28+24+k]=Math.round(col[i+k]*255);
    min[k]=Math.min(min[k],pos[i+k]);max[k]=Math.max(max[k],pos[i+k])
   }
   rgb[t*28+27]=255
  }
  ix[j]=t
 }
 const indices=n<65536?new Uint16Array(ix):ix;
 const len=n*28,total=(len+indices.byteLength+3)&~3;
 const name=(v.id||'CUSTOM')+' '+v.name+' / '+v.nation;
 const info={asset:{version:'2.0',generator:'Bluewater | Ember'},scene:0,scenes:[{nodes:[0]}],nodes:[{mesh:0,name}],meshes:[{name,primitives:[{attributes:{POSITION:0,NORMAL:1,COLOR_0:2},indices:3,material:0}]}],
 materials:[{doubleSided:true,pbrMetallicRoughness:{metallicFactor:v.isShip?.27:.41,roughnessFactor:v.isShip?.61:.43}}],
 buffers:[{byteLength:total}],bufferViews:[{buffer:0,byteLength:len,byteStride:28,target:34962},{buffer:0,byteOffset:len,byteLength:indices.byteLength,target:34963}],
 accessors:[{bufferView:0,componentType:5126,type:'VEC3',count:n,min,max},{bufferView:0,byteOffset:12,componentType:5126,type:'VEC3',count:n},{bufferView:0,byteOffset:24,componentType:5121,type:'VEC4',normalized:true,count:n},{bufferView:1,componentType:n<65536?5123:5125,type:'SCALAR',count:P.count}]};
 const json=new TextEncoder().encode(JSON.stringify(info)),L=(json.length+3)&~3;
 const file=new Uint8Array(28+L+total);
 new Uint32Array(file.buffer,0,5).set([0x46546c67,2,file.length,L,0x4e4f534a]);
 file.fill(32,20,20+L);file.set(json,20);new Uint32Array(file.buffer,20+L,2).set([total,0x004e4942]);
 file.set(rgb.subarray(0,len),28+L);file.set(new Uint8Array(indices.buffer),28+L+len);return file
}
