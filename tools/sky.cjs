const {execFileSync}=require('child_process');
const sharp=require(process.env.SHARP||'sharp'),width=+(process.argv[2]||4096);
execFileSync('clang++',['-O3','-ffast-math','-std=c++17','tools/sky.cpp','-o','checks/cloud-bake']);
const pixels=execFileSync('./checks/cloud-bake',[String(width)],{maxBuffer:64*1024*1024});
const raw={width,height:Math.floor(width/5),channels:3};
sharp(pixels,{raw}).webp({quality:96,smartSubsample:true}).toFile('art/cumulus.webp');
let preview=Buffer.from(pixels);
for(let i=0;i<preview.length;i+=3){
 const a=pixels[i]/255,l=pixels[i+1]/255,h=pixels[i+2]/255;
 for(let j=0;j<3;j++) preview[i+j]=Math.min(255,(1-a)*[56,117,185][j]+a*[44,45,58][j]+h*62+l*[168,131,88][j]);
}
sharp(preview,{raw}).resize(1320).png().toFile('checks/cloud-view.png');
