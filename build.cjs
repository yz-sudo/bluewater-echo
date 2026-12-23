const fs=require('fs'),esbuild=require('esbuild');
const res=esbuild.buildSync({entryPoints:['src/main.js'],bundle:true,platform:'browser',write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'},legalComments:'inline',target:'es2021'});
const html=fs.readFileSync('src/index.html','utf8').replace('/LICENSE/',()=>fs.readFileSync('node_modules/three/LICENSE','utf8')+'\nSky texture: Kloppenheim 06 (Pure Sky), Greg Zaal and Jarod Guest, Poly Haven, CC0.').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text.replaceAll('</script','<\\/script'));
fs.writeFileSync('index.html',html);
