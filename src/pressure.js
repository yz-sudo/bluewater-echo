// Local wave packets couple splashes and hull blasts to the displaced ocean mesh.
import {Vector4} from 'three';
export const waves=Array.from({length:6},()=>new Vector4(0,0,0,0));
export function ripple(p,power){
 if(p.y>8)return;
 let slot=waves[0],lowest=Infinity;
 for(const w of waves){
  if(w.w&&w.z<.16&&Math.hypot(w.x-p.x,w.y-p.z)<3.5){
   w.w=Math.min(2.3,Math.max(power,w.w)+.09);return
  }
  const weight=w.w*(1-w.z/3.25);
  if(weight<lowest){slot=w;lowest=weight}
 }
 if(power>lowest*.45)slot.set(p.x,p.z,0,Math.min(power,2.3))
}
export function advanceWaves(dt){
 for(const w of waves)if(w.w&&(w.z+=dt)>=3.25)w.set(0,0,0,0)
}
export const packetShader=`
 breakers=0.;
 for(int i=0;i<6;i++){
  vec4 wave=impacts[i];if(wave.w<=0.)continue;
  vec2 delta=p-wave.xy;
  float d2=dot(delta,delta);if(d2>1521.)continue;
  float d=sqrt(d2+.01),age=wave.z;
  float band=d-(2.+10.4*age);
  if(abs(band)>7.)continue;
  float gain=wave.w*(1.-smoothstep(.17,3.25,age))/(1.+age*.85);
  float env=exp(-band*band*.115)*gain;
  float phase=band*1.45+age*3.;
  point.y+=.53*env*cos(phase);
  dh-=delta/d*env*(.77*sin(phase)+.122*band*cos(phase));
  breakers+=env*(.55+.45*cos(phase));
 }`;
