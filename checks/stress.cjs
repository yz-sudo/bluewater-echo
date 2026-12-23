// Deterministic final-wave rendering sample. Only skip forward to the last
// wave before measuring, then use the normal animation loop and real effects.
const fs=require('fs'),esbuild=require('esbuild');
const src=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','mem.');
const test=`
let last=performance.now(),seed=860;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
muted=true;selectKit(5);stage=9;home();startBattle();
match.wave=6;spawnWave();time=0;epoch=0;phase=3;skyMode=1;
let seen=0,previous=0,begin=0,n=0,frames=[],maximum=0,stalls=[];
requestAnimationFrame(animate);
function run(t){
 if(renderedFrames===seen){requestAnimationFrame(run);return}seen=renderedFrames;
 maximum=Math.max(maximum,shots.length);
 if(n===18){match.ops.orderWing(1);match.ops.launchSquad(target());act(2);act(3)}
 if(n===32){begin=t;act(1)}
 if(n===68)act(0);
 if(n===126)act(1);
 if(n===172)act(0);
 if(n>32){frames.push(t-previous);if(t-previous>33.4)stalls.push([n,Math.round(t-previous)])}
 previous=t;n++;
 if(!begin||t-begin<5000){requestAnimationFrame(run);return}
 const display=document.createElement('pre');
 frames.sort((a,b)=>a-b);
 display.style='position:fixed;inset:0;background:#081725;z-index:9999;padding:15px;font:18px monospace';
 display.textContent=[innerWidth+'x'+innerHeight+' / '+renderer.domElement.width+'x'+renderer.domElement.height,
 'Front 09, wave 7: '+enemies.length+' contacts, max '+maximum+' projectiles',
 frames.length+' frames / '+Math.round(t-begin)+'ms = '+(frames.length*1000/(t-begin)).toFixed(2)+' FPS',
 'p95 '+frames[Math.floor(frames.length*.95)].toFixed(2)+' ms, >33.4ms frames '+frames.filter(x=>x>33.4).length,
 'p99 '+frames[Math.floor(frames.length*.99)].toFixed(2)+' ms, max '+frames.at(-1).toFixed(2)+' ms, frames >25 ms '+frames.filter(x=>x>25).length,
 'Blasts '+fx.state.blasts+' / splashes '+fx.state.splashes,
 'WebGL error '+renderer.getContext().getError(),'Frame >33ms [frame, ms]: '+JSON.stringify(stalls.slice(0,12))].join('\\n');document.body.append(display);frozen=true
}
requestAnimationFrame(run)
`;
for(const key of ['stress','storm','escort','sustained','minute']){
const sample=key==='stress'?test:test.replace('phase=3;skyMode=1;','phase=3;skyMode=4;').replace('muted=true','muted=false').replace('t-begin<5000','t-begin<6500').replace('if(n===172)act(0);','if(n===172||n===285)act(0);if(n===290)act(5);').replace('Front 09, wave 7:',key+' '+(key==='storm'?'09 wave 7':'01 wave 1')+':').replace('stage=9;',key==='storm'?'stage=9;':'stage=0;').replace('match.wave=6;spawnWave();',key==='storm'?'match.wave=6;spawnWave();':'');
const extended=sample.replace('stage=0;','stage=7;').replace('t-begin<6500','t-begin<20500')
 .replace('if(n===290)act(5);','if(n%18===0){if(match.ops.cv)match.ops.launchSquad(target());[0,1,2,3].forEach(act);if(threats(shots).some(s=>s.eta<1.6))act(5);if(match.energy>=100)ability()}')
 .replace("'"+key+" 01 wave 1: '","'20.5s Thunderfront, wave '+match.wave+' / kills '+match.kills+': '");
const minute=extended.replace('t-begin<20500','t-begin<60000').replace('20.5s Thunderfront','60s Thunderfront').replace('function run(t){',`function run(t){
 if(frozen&&$('paneltitle').textContent==='前线补给')$('options').children[0].click();
 if(frozen)throw Error('battle already ended '+match.elapsed)
`);
const res=esbuild.buildSync({stdin:{contents:'const mem={getItem:()=>null,setItem(){}};'+src+(key==='minute'?minute:key==='sustained'?extended:sample),resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync('checks/'+key+'.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text));

}
