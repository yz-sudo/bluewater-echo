import * as T from 'three';
import {skins} from './career.js';
const palette=[];
export function livery(mesh,id){
 const hull=mesh.children[0];
 if(!mesh.userData.stock)mesh.userData.stock=hull.material;
 if(!id){hull.material=mesh.userData.stock;return}
 if(!palette[id]){
  const original=mesh.userData.stock,mat=original.clone(),colors=skins[id].slice(1,4).map(v=>new T.Color(v));
  mat.customProgramCacheKey=()=> 'eclipse-coating-'+id;
  mat.onBeforeCompile=shader=>{
   original.onBeforeCompile(shader);
   shader.uniforms.dazzle={value:colors};
   shader.fragmentShader='uniform vec3 dazzle[3];\n'+shader.fragmentShader.replace('float streak=',`
    float intensity=dot(diffuseColor.rgb,vec3(.25,.62,.13));
    float neutral=1.-smoothstep(.13,.29,abs(diffuseColor.b-diffuseColor.r));
    float mask=smoothstep(.021,.126,intensity)*neutral*smoothstep(.09,.41,p.y);
    float tile=floor((p.z+p.y*.62)*.73);
    float edge=fract(tile*.318+floor(p.y*1.62)*.751);
    float stripe=fract((p.z-p.y*.94+1.2*sin(p.z*.47)+abs(p.x)*.63)*.128);
    float field=${id===2?'edge':id===5?'fract(.39+p.z*.054+p.y*.13+sin(p.z*.54)*.22)':'stripe'};
    vec3 finish=mix(dazzle[0],dazzle[1],smoothstep(.388,.405,field));
    finish=mix(finish,dazzle[2],smoothstep(${id===3||id===4?'.93':'.76'},.955,field));
    if(p.y>3.68)finish=mix(dazzle[0],finish,.42);
    diffuseColor.rgb=mix(diffuseColor.rgb,finish*(.45+intensity*2.21),mask*.948);
    float streak=`)
  };
  palette[id]=mat
 }
 hull.material=palette[id]
}
