const fs=require('fs'),assert=require('node:assert/strict'),esbuild=require('esbuild');
const packed=fs.readFileSync('index.html','utf8');
const script=require('../tools/lines.json');
const words=script.flatMap(line=>line.slice(1));
assert.equal(words.length,45);
assert(!/\b(?:src|href)="https?:|speechSynthesis|剧情配音|中文合成配音/.test(packed));
const src=fs.readFileSync('src/radio.js','utf8');
assert(!src.includes('bank.json'));
const bundle=esbuild.buildSync({entryPoints:['src/main.js'],bundle:true,write:false,metafile:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
assert(!Object.keys(bundle.metafile.inputs).some(k=>/bank.json|\.(mp3|wav|aac|ogg|m4a)$/.test(k)));
const original=process.argv[2];
if(original){
 const bank=JSON.parse(fs.readFileSync(original,'utf8')).flat();
 assert.equal(bank.length,45);
 for(const [,tx,b] of bank){assert(!packed.includes(b.slice(150,420)));assert(words.includes(tx))}
 console.log('45 original audio samples excluded, all 45 text cues matched')
}
const report=(name,body)=>fs.writeFileSync('checks/'+name+'.html',packed.replace('<body',()=>'<script>window.errors=[];addEventListener("error",e=>errors.push(e.message));addEventListener("unhandledrejection",e=>errors.push(String(e.reason)));const saveMap=new Map;Object.defineProperty(window,"localStorage",{value:{getItem:k=>saveMap.get(k)||null,setItem:(k,v)=>saveMap.set(k,v)}})</script><body').replace('</body>',()=>'<script>'+body+'</script></body>'));
async function lifecycle(){
 const $=id=>document.getElementById(id),delay=t=>new Promise(resolve=>setTimeout(resolve,t)),log=[];
 function chk(ok,msg){if(!ok)throw Error(msg);log.push('PASS '+msg)}
 function hit(el){
  const r=el.getBoundingClientRect(),node=document.elementFromPoint(r.x+r.width*.5,r.y+r.height*.5);
  if(!node||!el.contains(node)||el.disabled)throw Error('not clickable '+(el.id||el.innerText));node.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,clientX:r.x+r.width*.5,clientY:r.y+r.height*.5}))
 }
 function once(el,id){return Promise.race([new Promise(r=>el.addEventListener(id,r,{once:true})),delay(2000).then(()=>{throw Error('timeout '+id)})])}
 try{
  await delay(550);hit($('story'));hit($('options').firstChild);hit($('options').firstChild);
  await delay(600);chk(!$('battle').hidden&&!$('comms').hidden,'first battle + radio');
  const c=document.querySelector('#view canvas'),gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context');
  hit($('cmd'));chk(!$('shade').hidden,'tactics');
  hit(document.querySelector('[data-deck="2"]'));chk($('shade').hidden,'return to battle');
  window.dispatchEvent(new Event('pagehide'));chk(!$('shade').hidden&&$('paneltitle').textContent==='作战暂停','pagehide pause');
  hit($('options').firstChild);await delay(160);
  if(!ext)throw Error('missing WEBGL_lose_context');
  const off=once(c,'webglcontextlost');ext.loseContext();await off;
  chk(!$('graphicsNotice').hidden&&!$('shade').hidden,'context lost + pause');
  await delay(300);const on=once(c,'webglcontextrestored');ext.restoreContext();await on;await delay(650);
  chk($('graphicsNotice').hidden&&!$('shade').hidden&&!gl.isContextLost(),'restore stays paused');
  hit($('options').firstChild);await delay(680);
  chk(!$('battle').hidden&&$('shade').hidden&&gl.getError()===0,'resume + WebGL');
  hit($('pause'));hit($('options').children[1]);await delay(420);
  chk(!$('battle').hidden&&$('shade').hidden,'retry');
  hit($('pause'));hit($('options').lastChild);
  chk(!$('harbor').hidden,'return to port');
  chk(!errors.length,'no runtime errors')
 }catch(e){log.push('FAIL '+e.message)}
 const out=document.createElement('pre');out.style='position:fixed;inset:0;z-index:99999;background:#091925;color:white;white-space:pre-wrap;font:15px/1.5 monospace;padding:14px;';
 out.innerText=[...log,...errors.slice(0,3)].join('\n');document.body.append(out)
}
report('lifecycle','('+lifecycle+')()');
const audit=esbuild.buildSync({stdin:{contents:`
import {mixer} from './audio.js';
import {calls,chime} from './radio.js';
async function test(){
 const out=document.querySelector('pre');
 const flat=calls.flat();
 if(flat.length!==45||flat.some(x=>!x.text||!x.name||x.duration<3))throw Error('captions');
 out.textContent='PASS 45 timed captions';
 for(const name of new Set(flat.map(c=>c.name))){
  const ac=new OfflineAudioContext(2,22050,44100),m=mixer(ac);
  m.levels(0,0,.94);chime(m,name);
  const a=(await ac.startRendering()).getChannelData(0);
  const peak=a.reduce((n,x)=>Math.max(n,Math.abs(x)),0);
  if(!(peak>.005&&peak<1))throw Error(name+' peak '+peak);
  out.textContent+='\\nPASS '+name+'  peak '+peak.toFixed(4)
 }
}
test().catch(e=>document.querySelector('pre').textContent=e.message)
`,resolveDir:process.cwd()+'/src'},bundle:true,write:false});
fs.writeFileSync('checks/chimes.html','<body style="background:#0c1b2c;color:white"><pre style="font:17px/1.6 monospace"></pre><script>'+audit.outputFiles[0].text+'</script>');
