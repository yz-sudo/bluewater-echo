const fs=require('node:fs'),esbuild=require('esbuild'),path=require('node:path');
process.chdir(path.resolve(__dirname,'..'));
const out=process.argv[2]||'dist/play';
fs.mkdirSync(out,{recursive:true});
const read=p=>fs.readFileSync(p,'utf8');
const main=read('src/main.js')
 .replaceAll('localStorage.','playStore.')
 .replace(/\$\('exportMesh'\)\.onclick=\(\)=>\{[\s\S]*?\n \}/,"$('exportMesh').remove()")
 .replace(/\$\('full'\)\.onclick=.*?\n/,"$('full').hidden=true;\n")
 .replace('function unlock(){','function unlock(){if(inPlay&&(!playHost.run||playHost.muted||document.hidden))return;')
 .replace('function award(i,silent=false){','function award(i,silent=false){if(playHost.ai)return;')
 .replaceAll('port.progress(', '!playHost.ai&&port.progress(')
 .replace('function interruptSession(){','function interruptSession(){if(playHost.ai)return;')
 .replace('if(lostDisplay){last=t;', 'if(inPlay&&!playHost.run&&renderedFrames>0){last=t;requestAnimationFrame(animate);return}if(lostDisplay){last=t;')
 .replace('port.tick(t);','hostStep(dt);port.tick(t);')
 .replace('openHub();requestAnimationFrame(animate);','launchPlay();requestAnimationFrame(animate);');
const result=esbuild.buildSync({define:{HARBOR_ZH:JSON.stringify(require('./locales/zh-CN.json').ui),HARBOR_EN:JSON.stringify(require('./locales/en.json').ui)},stdin:{contents:read('taptap/host.js')+'\n'+main,resolveDir:path.resolve('src')},bundle:true,platform:'browser',write:false,minify:true,outdir:out,assetNames:'art/[name]',loader:{'.jpg':'file','.webp':'file'},legalComments:'inline',target:'es2021'});
for(const file of result.outputFiles){
 if(!/\.(jpg|webp)$/.test(file.path))continue;
 fs.mkdirSync(path.dirname(file.path),{recursive:true});
 fs.writeFileSync(file.path,file.contents)
}
const html=read('src/index.html').replace('/LICENSE/',()=>read('THREE-LICENSE.txt')+'\nSky texture: Kloppenheim 06 (Pure Sky), Greg Zaal and Jarod Guest, Poly Haven, CC0.').replace('/*css*/',()=>read('src/style.css')+'\n'+read('taptap/host.css')).replace('/*js*/',()=>result.outputFiles.find(f=>f.path.endsWith(".js")).text.replaceAll('</script','<\\/script'));
fs.writeFileSync(path.join(out,'index.html'),html);
for(const name of ['game.json','locales','cover.webp'])fs.cpSync('taptap/'+name,path.join(out,name),{recursive:true});
