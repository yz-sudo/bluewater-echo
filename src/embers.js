import {wreckage} from './wreckage.js';
import {ripple,advanceWaves} from './pressure.js';
// Instanced billboards for vapour, fire and sparks.
import * as T from 'three';
const V=(...p)=>new T.Vector3(...p),R=Math.random,U=(a,b)=>a+(b-a)*R(),TAU=Math.PI*2;
const heat=1,ash=2,glint=3,plume=4,steam=5,pulse=6,spray=7,flare=8,spall=9;
function turbulence(){
 const n=256,rgba=new Uint8Array(n*n*4),rnd=new Float32Array(n*n);
 let seed=339419;
 for(let j=0;j<rnd.length;j++)rnd[j]=(seed=seed*16807%2147483647)/2147483647;
 const at=(x,y,w,off)=>rnd[(x&(w-1))+((y&(w-1))<<8)+off&65535];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)for(let k=0;k<3;k++){
  let amp=.52,s=0;
  for(let w=8;w<=256;w*=2){
   let X=x*w/n,Y=y*w/n,i=X|0,j=Y|0,u=X-i,v=Y-j,o=k*15651;
   u=u*u*(3-2*u);v=v*v*(3-2*v);
   s+=amp*((1-v)*((1-u)*at(i,j,w,o)+u*at(i+1,j,w,o))+v*((1-u)*at(i,j+1,w,o)+u*at(i+1,j+1,w,o)));
   amp*=.515
  }
  rgba[(y*n+x)*4+k]=Math.min(255,s*255)
 }
 let t=new T.DataTexture(rgba,n,n);t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t
}
const vertexShader=`
attribute vec4 loc,traits;
attribute vec3 drift;
varying vec2 tex;
varying vec4 data;
void main(){
 data=traits;tex=uv*2.-1.;
 vec4 eye=viewMatrix*vec4(loc.xyz,1.);
 vec2 q=position.xy;
 float r=traits.z+traits.y*(traits.x==2.?.93:.57);
 if(traits.x==3.||traits.x==7.||traits.x==9.){
  vec2 dir=(viewMatrix*vec4(drift,0.)).xy;
  r=atan(dir.y,dir.x);q.y*=traits.x==9.?.39:.091;
  q.x*=min(2.7,.41+length(dir)*.053);
 }else if(traits.x==4.)q.y*=1.34;
 float c=cos(r),s=sin(r);
 eye.xy+=mat2(c,s,-s,c)*q*loc.w;
 gl_Position=projectionMatrix*eye;
}`;
const fragmentShader=`
uniform sampler2D volume;
varying vec2 tex;varying vec4 data;
void main(){
 float k=data.x,t=data.y,seed=data.z,alpha=data.w;
 float r=length(tex);
 if(r>=1.)discard;
 vec3 col;float a;
 if(k==3.||k==7.||k==9.){
  a=(1.-smoothstep(.32,1.,r))*(1.-t*t);
  col=k==7.?vec3(.86,1.15,1.39):k==9.?vec3(.028,.023,.019):mix(vec3(9.,4.,.83),vec3(2.,.16,.009),t);
 }else if(k==8.){
  col=vec3(.21,1.7,3.2);a=exp(-r*r*4.7)*(1.-t);
 }else if(k==6.){
  col=vec3(3.9,.921,.097);a=exp(-r*r*6.)*(1.-t)*(1.-t);
 }else{
  vec2 coord=tex*.214+vec2(seed,seed*.36-t*.083);
  vec3 n=texture2D(volume,coord).rgb;
  vec3 f=texture2D(volume,coord*3.41+n.gb*.179+vec2(.0,-t*.12)).rgb;
  float cloud=n.r*.81+f.g*.42+n.b*.23-.73;
  float d=r+cloud*.65;
  if(k==1.||k==2.||k==4.){
   vec2 roll=tex*(.27+.07*t)+vec2(seed+t*.07,.73*seed-t*.31);
   vec3 billow=texture2D(volume,roll+(f.rg-.5)*.27).rgb;
   d+=(billow.x-.5)*.49;
   cloud+=(billow.g-.5)*.82;
  }
  float edge=1.-smoothstep(.49,.985,d);
  if(k==1.||k==4.){
   float fire=clamp(1.15-d*.93+cloud*1.83+(f.b-.5)*1.15-t*.91,.0,1.);
   col=mix(vec3(.261,.012,.001),vec3(2.91,.218,.006),smoothstep(.01,.41,fire));
   col=mix(col,vec3(5.53,1.79,.087),smoothstep(.32,.79,fire));
   col=mix(col,vec3(7.21,4.47,1.68),smoothstep(.78,1.,fire));
   float skin=smoothstep(.18,.68,t)*smoothstep(.27,.81,d-cloud);
   col=mix(col,vec3(.049,.031,.024),skin*.89);
   a=edge*(1.-smoothstep(.63,1.,t))*(.66+f.r*.51);
  }else{
   float l=clamp(.49+cloud*.98+tex.y*.17+(f.b-.5)*.39,.01,1.);
   col=k==5.?mix(vec3(.18,.24,.32),vec3(.87,.898,.89),l):mix(vec3(.005,.007,.011),vec3(.174,.159,.137),l*l);
   if(k==2.){
    col*=.7+smoothstep(.31,.91,r)*(.42+f.g*.66);
    col+=vec3(1.63,.29,.031)*pow(max(0.,1.-t*2.48),2.)*(1.-r)*(.6+n.b);
   }
   a=edge*(1.-smoothstep(.38,1.,t))*smoothstep(0.,.113,t)*(.71+n.g*.39);
  }
 }
 gl_FragColor=vec4(col,clamp(a*alpha,0.,1.));
}`;
function batch(scene,vol,additive,order){
 const g=new T.InstancedBufferGeometry(),quad=new T.PlaneGeometry(1,1);
 g.setIndex(quad.index);g.setAttribute('position',quad.attributes.position);g.setAttribute('uv',quad.attributes.uv);
 const attr=(name,n)=>{let a=new T.InstancedBufferAttribute(new Float32Array(2600*n),n).setUsage(T.DynamicDrawUsage);g.setAttribute(name,a);return a};
 const loc=attr('loc',4),traits=attr('traits',4),drift=attr('drift',3);
 const m=new T.ShaderMaterial({uniforms:{volume:{value:vol}},vertexShader,fragmentShader,transparent:true,depthWrite:false,blending:additive?T.AdditiveBlending:T.NormalBlending});
 let mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=order;scene.add(mesh);g.instanceCount=0;
 return {reset(){g.instanceCount=0},push(o,t,size){
  if(g.instanceCount>=2600)return;
  let j=g.instanceCount++;loc.setXYZW(j,o.p.x,o.p.y,o.p.z,size);traits.setXYZW(j,o.type,t,o.seed,o.alpha);drift.setXYZ(j,o.v.x,o.v.y,o.v.z)
 },flush(){for(let a of [loc,traits,drift]){a.clearUpdateRanges();a.addUpdateRange(0,g.instanceCount*a.itemSize);a.needsUpdate=true}mesh.visible=g.instanceCount>0}}
}
export function pyro(scene,cam,embers){
 const spare=[],smoke=[],sources=[],particles=[],flashes=[],burning=new Set(),vol=turbulence(),light=batch(scene,vol,true,15),dark=batch(scene,vol,false,13),flames=batch(scene,vol,false,14);
 const lights=Array.from({length:3},()=>{let p=new T.PointLight(0xff8237,0,34,1.74);scene.add(p);return p});
 const fragments=wreckage(scene);
 const state={blasts:0,splashes:0};
 function push(type,p,v,size,life,alpha=1,lag=0){
  if(particles.length>4100)return;
  const o=spare.pop()||{p:V(),distance:0};
  o.p.copy(p);o.v=v;o.type=type;o.size=size;o.life=life;o.alpha=alpha;
  o.age=-lag;o.seed=R()*TAU;particles.push(o)
 }
 function flash(p,power,duration){flashes.push({p:p.clone().add(V(0,1.4,0)),power,t:0,life:duration})}
 function burst(p,s=1){
  state.blasts++;flash(p,s*2.71,.49);ripple(p,s*.93);
  if(s>=1.8)fragments.scatter(p,s);
  if(s>1.05){
   flash(p,s*.65,1.21);
   // Irregular columns of spray form at the waterline, not in mid-air.
   if(p.y<7)for(let i=0;i<13;i++){
    const a=i*2.4,d=s*U(1.5,3.6),x=Math.sin(a),z=Math.cos(a);
    const base=V(p.x+x*d,.27,p.z+z*d),lift=U(6,16)*s;
    push(steam,base,V(x*3.7,lift*.31,z*3.7),s*U(1.6,3.7),1.36,.69,.085);
    for(let j=0;j<3;j++)push(spray,base,V(x*(4+j),lift*(.6+.2*j),z*(4+j)),U(.5,1.65),1.68,.91,.11+j*.028)
   }
  }
  push(pulse,p,V(),s*15,.208,.77);
  for(let j=0;j<15;j++){
   let a=j*2.39996,r=Math.sqrt(R())*s*U(2,7),y=U(1.5,7)*s;
   push(heat,p,V(Math.cos(a)*r,y,Math.sin(a)*r),s*U(4,7.45),U(.52,1.04),.84,j*.009);
   push(ash,p,V(Math.cos(a)*r*.79+1.28,y+1.35,Math.sin(a)*r*.81),s*U(4.2,9.1),U(2.64,4.46),.88,.076+j*.019)
  }
  for(let i=0;i<63;i++){
   let v=V(U(-1,1),U(-.24,1.47),U(-1,1)).normalize().multiplyScalar(U(6,26)*s);
   push(i%6?glint:spall,p,v,U(.31,1.42)*s,U(.37,1.38),1,R()*.114)
  }
 }
 function fire(p,missile=false,foe=false){
  const s=missile?.61:.91;
  push(pulse,p,V(),s*12,.198);flash(p,s,.242);
  for(let j=0;j<6;j++){
   push(heat,p,V(U(-3,3),U(1,5),U(-3,3)),s*U(1.57,3.84),U(.11,.31),.75);
   push(steam,p,V(U(-2,3),U(1.3,4),U(-3,3)),s*U(1.9,4.21),U(.69,1.53),.55)
  }
 }
 function splash(p,s=1){
  state.splashes++;ripple(p,1.16*s);
  for(let i=0;i<39;i++){
   let v=V(U(-4,4),U(4,20),U(-4,4)).multiplyScalar(s);
   push(spray,p,v,U(.39,1.91),U(.46,1.62),.77);
   if(i<16)push(steam,p,v.clone().multiplyScalar(.55),U(1.4,4.6)*s,1.18,.68)
  }
 }
 function intercept(p){
  for(let i=0;i<24;i++)push(flare,p,V(U(-12,12),U(-8,10),U(-9,9)),U(.51,1.61),.63);
  push(flare,p,V(),12,.35)
 }
 const tip=V(),atTip=V();
 function trail(s,before){
  const p=s.flight.position,jet=s.kind!=='gun';
  if(!jet){push(pulse,p,V(),1.2,.091,.48);return}
  const count=Math.min(19,Math.ceil(before.distanceTo(p)/.304));
  const nozzle=tip.copy(s.flight.velocity).normalize().multiplyScalar(-1.56*s.mesh.scale.x);
  push(pulse,atTip.copy(p).add(nozzle),V(),1.24,.073,.56);
  for(let j=0;j<count;j++){
   let t=(j+.5)/count,at=atTip.copy(before).lerp(p,t).add(nozzle);
   const roll=Math.sin(1.71*at.z+.52*at.y+s.index);
   push(steam,at,V(.58+.23*roll,U(.16,.48),U(-.12,.12)),U(.68,1.08),U(1.17,1.73),s.foe?.64:.49);
   if(j%3===0)push(steam,at,V(.69+.42*roll,.35+roll*.31,.29*roll),U(1.28,1.81),U(1.4,2.16),.131)
  }
 }
 function foam(p){push(steam,p.clone().setY(.26),V(.18,.17,0),U(.51,1.1),.7,.62)}
 function engine(p){push(flare,p,V(),.84,.14,.81)}
 function prepareDamage(o){
  if(o.jet)return;
  if(!o.scars){
   o.scars=[];burning.add(o);
   // Clone only this unit's materials. Damage never travels through the shared catalog cache.
   o.burnPoints=Array.from({length:4},()=>new T.Vector4(0,0,0,0));
   o.coatings=[];o.founder={value:0};
   for(let m of o.mesh.children){
    if(!m.isMesh||!m.material.isMeshStandardMaterial)continue;
    const base=m.material,hook=base.onBeforeCompile,mat=base.clone();
    const id=base.customProgramCacheKey();
    mat.customProgramCacheKey=()=>id+'-burn-v3';
    mat.onBeforeCompile=shader=>{
     hook.call(mat,shader);
     shader.uniforms.wounds={value:o.burnPoints};shader.uniforms.founder=o.founder;
     shader.vertexShader='varying vec3 hullPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n hullPoint=position+vec3(0.,'+m.position.y.toFixed(5)+',0.);');
     shader.vertexShader='uniform float founder;\n'+shader.vertexShader.replace('#include <project_vertex>',`
      if(founder>.0){
       float keel=transformed.z+transformed.x*.37;
       transformed.y-=founder*(abs(keel)*.31+.82);
       transformed.x+=founder*clamp(keel,-1.,1.)*.26;
      }
      #include <project_vertex>`);
     shader.fragmentShader='varying vec3 hullPoint;uniform vec4 wounds[4];\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
      for(int j=0;j<4;j++){
       vec4 wound=wounds[j];if(wound.w<=0.)continue;
       vec3 r=hullPoint-wound.xyz;
       float rough=fract(sin(dot(floor(hullPoint*14.),vec3(21.53,45.51,72.812)))*3796.);
       float d=length(r*vec3(.91,.82,.76))/wound.w+.067*sin(r.x*6.)*sin(r.z*5.)+rough*.146;
       float soot=1.-smoothstep(.47,1.52,d);
       diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.014,.009,.008)*(.47+rough),soot*.97);
       totalEmissiveRadiance+=vec3(.88,.064,.007)*(1.-smoothstep(.07,.39,abs(d-.47)))*pow(rough,6.);
      }`)
    };
    m.material=mat;o.coatings.push(mat)
   }
  }
 }
 function damage(o,p,level){
  if(o.jet)return;prepareDamage(o);
  const at=p.clone().sub(o.mesh.position).applyQuaternion(o.mesh.quaternion.clone().invert()).divideScalar(o.mesh.scale.x);
  o.scarCursor??=0;
  let index=o.scars.length<4?o.scars.length:o.scarCursor++%4;
  o.scars[index]={at,ttl:3.68+level*6,delay:0,level};o.burnPoints[index].set(at.x,at.y,at.z,(1.34+level*1.77)/o.mesh.scale.x);
 }
 function cool(o){
  if(!o.scars)return;
  for(const r of o.scars)r.ttl=Math.min(r.ttl,.21)
 }
 function release(o){
  if(!burning.delete(o))return;
  o.coatings.forEach(m=>m.dispose());o.scars=null
 }
 function update(dt){
  fragments.step(dt,splash);
  advanceWaves(dt);
  sources.length=0;
  for(const o of burning){
   if(o.founder&&o.dead)o.founder.value=T.MathUtils.smoothstep(o.death||0,.22,2.27);
   if(!o.mesh.visible||o.death>1.48)continue;
   for(let j=0;j<o.scars.length;j++){
    const w=o.scars[j];w.ttl-=dt;w.delay-=dt;
    if(w.ttl<=0)continue;
    const p=w.at.clone().multiplyScalar(o.mesh.scale.x).applyQuaternion(o.mesh.quaternion).add(o.mesh.position);
    const s=(.45+.65*w.level)*Math.min(1,w.ttl*1.48);
    if(p.y<-.25)continue;
    sources.push({p:p.clone().add(V(0,.89,0)),a:s*(.44+.07*Math.sin(w.ttl*18))});
    if(w.delay<=0){
     w.delay=.069;
     push(plume,p,V(U(-.6,1.5),U(2.51,5.2),U(-1,1)),s*U(2.7,4.6),U(.45,.899),.9);
     push(ash,p.clone().add(V(0,.83,0)),V(U(1.2,2.7),U(3.09,5.1),U(-.9,.98)),s*U(4.6,7.9),U(2.27,3.83),.84);
     if(R()<.52)push(glint,p,V(U(-3,4),U(5,11),U(-2,3)),.49,.74)
    }
   }
  }
  for(let i=flashes.length-1;i>=0;i--){
   let f=flashes[i];f.t+=dt;if(f.t>=f.life){flashes.splice(i,1);continue}
   sources.push({p:f.p,a:f.power*(1-f.t/f.life)**1.46})
  }
  sources.sort((a,b)=>b.a-a.a);
  embers.forEach((e,i)=>{let item=sources[i];if(item)e.set(item.p.x,item.p.y,item.p.z,item.a);else e.w=0});
  lights.forEach((lamp,i)=>{const item=sources[i];lamp.intensity=item?item.a*155:0;if(item)lamp.position.copy(item.p)});
  let count=0;
  for(const o of particles){
   o.age+=dt;
   if(o.age>o.life||o.p.y<-.55){if(spare.length<3200)spare.push(o);continue}
   particles[count++]=o;if(o.age<0)continue;
   const t=o.type;
   if(t===ash){
    o.v.x+=dt*(.92+.52*Math.sin(o.seed+o.age*2.1));o.v.z+=dt*.46;
    o.v.y+=dt*(2.18-1.48*o.age/o.life);
   }
   if(t===steam){o.v.x+=dt*.63;o.v.z+=Math.sin(2.4*o.p.y+.28*o.p.z+o.age*3.)*dt*.34}
   if(t===glint||t===spall||t===spray)o.v.y-=dt*(t===spray?22:16);
   if(t===heat||t===ash){o.v.multiplyScalar(Math.exp(-dt*(t===heat?2.65:.548)));o.v.x+=dt*1.34;o.v.y+=dt*2.79}
   o.p.addScaledVector(o.v,dt)
  }
  particles.length=count
 }
 function draw(){
  dark.reset();light.reset();flames.reset();
  smoke.length=0;
  for(const o of particles){
   if(o.age<0)continue;
   if(o.type===ash||o.type===steam||o.type===spall){o.distance=o.p.distanceToSquared(cam.position);smoke.push(o);continue}
   const t=o.age/o.life;
   if(o.type===heat||o.type===plume)flames.push(o,t,o.size*(.21+1.07*Math.sqrt(t)));
   else light.push(o,t,o.size)
  }
  smoke.sort((a,b)=>b.distance-a.distance);
  for(const o of smoke){let t=o.age/o.life;dark.push(o,t,o.size*(o.type===spall?1:o.type===steam?.39+1.43*t:.31+1.26*Math.sqrt(t)))}
  light.flush();dark.flush();flames.flush()
 }
 // Submit the first graphics pipelines at load, before the first real salvo.
 function prime(){
  const p=V(0,-5000,0),o={p,v:V(),type:steam,seed:0,alpha:0};
  for(const b of [light,dark,flames]){b.push(o,.01,.01);b.flush()}
 }
 function clear(){
  fragments.clear();
  advanceWaves(4);
  for(let o of burning)release(o);

  for(const o of particles)if(spare.length<3200)spare.push(o);
  particles.length=flashes.length=0;update(0);draw()
 }
 return {prime,prepareDamage,foam,burst,fire,trail,engine,intercept,damage,cool,release,update,draw,clear,splash,state}
}
