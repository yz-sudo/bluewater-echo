const fs=require('fs'),esbuild=require('esbuild');
const main=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','store.');
const script=`
let last=performance.now(),seed=111,log=[];
function chk(test,name){if(!test)throw Error(name);log.push('PASS '+name)}
function run(){
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 muted=true;load();home();openHub();
 Object.assign(fleet.data,{part:1,path:1,signal:-1});startBattle(true);
 const m=match,a=m.voyage;
 $('cmd').click();
 chk(frozen&&!$('shade').hidden,'bridge paused');
 document.querySelector('[data-deck="2"]').click();
 chk(!frozen&&$('shade').hidden&&m.order===2,'formation & resume');
 $('pilot').click();chk(!!m.pilot,'pilot on');
 helm.input({code:'KeyW'});chk(!m.pilot,'manual override');helm.release();
 $('pilot').click();
 for(let n=0;n<750&&!frozen;n++)battle(.05);
 chk(frozen&&$('body').querySelector('.fork'),'decision paused');
 if(SNAPSHOT){camera();renderer.render(scene,cam);return}
 $('options').children[1].click();
 chk(!frozen&&a.silent&&m.wave===2,'silent detour');
 $('pilot').click();
 for(let n=0;n<400&&!frozen&&a.hold<.15;n++)battle(.05);
 chk(a.hold>0&&!a.done,'collecting');
 act(4);act(5);chk(!a.exposed,'shield & AA safe');
 act(0);const h=a.hold;
 chk(Math.abs(a.exposed-m.elapsed-4)<.001,'gun reveals for 4s');
 for(let i=0;i<70;i++)battle(.05);
 chk(h===a.hold,'collection suspended');
 for(let i=0;i<20;i++)battle(.05);
 chk(a.hold>h,'collection resumes');
}
try {run()}catch(e){log.push('FAIL '+e.stack.slice(0,320))}
clearTimeout(timer);if(!SNAPSHOT||log.at(-1)?.startsWith('FAIL'))document.body.innerHTML='<pre style="font:15px/1.5 monospace;white-space:pre-wrap">'+log.join('<br>')+'</pre>';
`;
for(const snapshot of [0,1]){
 const res=esbuild.buildSync({stdin:{contents:'const SNAPSHOT='+snapshot+',store={getItem:()=>null,setItem(){}};'+main+script,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
 fs.writeFileSync('checks/'+(snapshot?'fork':'bridge')+'.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text))
}
