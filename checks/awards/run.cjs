// Run from bluewater-polaris. Isolate all storage, test the same ship and base level for each encounter.
const fs=require('fs'),esbuild=require('esbuild');
const out='checks/awards/';
const main=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','store.').replace('fx=pyro(scene,cam,embers)','fx=new Proxy({},{get:()=>()=>{}})').replace('function hud(){','function hud(){return;');
const code=`
let last=performance.now();muted=true;load();home();
let result=[];
try{
for(const [part,path,signal] of [[0,0,-1],[0,1,-1],[1,0,-1],[1,1,-1],[2,0,0],[2,0,1]]){
 const rows=[];
 for(const style of ['idle','pilot','fire','basic','guard']){
  let wins=0,unfinished=0,times=[],deadTime=[],hp=[],count=0;
  for(let seed of [17,131,975,5049,6003]){
   Object.assign(fleet.data,{part,path,signal,ships:{},elite:false,history:[]});
   Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
   startBattle(true);
   const m=match,a=m.voyage;let cursor=0,quiet=0,maxQuiet=0,clicks=0;
   for(let i=0;i<3000&&!frozen;i++){
    if(i>=30&&i%16===0){
     if(['pilot','basic','guard'].includes(style)&&a.zone&&!a.done&&!m.pilot&&Math.hypot(a.zone.x-m.helm.x,a.zone.z-m.helm.z)>7){$('pilot').click();clicks++;continue}
     if(style==='guard'&&threats(shots).some(x=>x.eta<2)&&cooldown(m,5)<=0){act(5);clicks++;continue}
     if(['fire','basic','guard'].includes(style)&&target()){
      for(let k=0;k<4;k++){const j=(cursor+k)%4;if(cooldown(m,j)<=0){act(j);cursor=(j+1)%4;clicks++;break}}
     }
    }
    battle(.05);
    if(frozen&&$('body').querySelector('.fork'))$('options').lastChild.click();
    quiet=(!frozen&&!target()&&a.zone&&!a.done)?quiet+.05:0;maxQuiet=Math.max(maxQuiet,quiet)
   }
   if(!frozen)unfinished++;
   if(m.won){wins++;times.push(Math.round(m.elapsed));hp.push(Math.round(100*m.hp/m.max))}
   count+=clicks;deadTime.push(Math.round(maxQuiet))
  }
  rows.push(wins+'/'+unfinished+' '+(times.length?Math.min(...times)+'-'+Math.max(...times):'-')+'s  Q'+Math.max(...deadTime)+'  C'+(count/5).toFixed(1))
 }
 result.push(match.voyage.kind+'\\n'+rows.map((r,i)=>['idle','pilot','fire','basic','guard'][i]+'  '+r).join('\\n'))
}
}catch(e){result.push(e.message+' '+e.stack.slice(0,142))}
clearTimeout(timer);document.body.innerHTML='<pre style="font:16px/1.28 monospace;column-count:2;white-space:pre-wrap"></pre>';document.querySelector('pre').textContent=result.join('\\n\\n');
`;
const res=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+main+code,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync(out+'strategies.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text));
const packed=fs.readFileSync('index.html','utf8').replaceAll('localStorage.','window.qaStorage.').replace('<body','<script>window.qaStorage={getItem(){return null},setItem(){}}</script><body');
const layout=`
let seed=131;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const get=id=>document.getElementById(id),log=[];
function survey(title){
 const all=[...document.querySelectorAll('button')].filter(el=>el.getClientRects().length&&!el.disabled&&getComputedStyle(el).visibility!=='hidden');
 const list=all.map(el=>{
  let r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2;
  let at=document.elementFromPoint(x,y);
  return {id:el.id||el.textContent.trim().slice(0,5),size:Math.round(r.width)+'x'+Math.round(r.height),small:Math.min(r.height,r.width)<44,hidden:!el.contains(at),cover:at?.id||at?.closest('button')?.id||'-',edge:r.x<-.2||r.y<-.2||r.bottom>innerHeight+.2||r.right>innerWidth+.2}
 });
 log.push(title+' '+list.length+' buttons  /  <44: '+list.filter(v=>v.small).length+' / covered: '+list.filter(v=>v.hidden).length);
 for(let x of list.filter(v=>v.hidden||v.edge||['pause','sight','pilot','aiOrder','cmd','way','launchDeck','story','cruise'].includes(v.id)))log.push(x.id+' '+x.size+(x.hidden?' under '+x.cover:'')+(x.edge?' OFFSCREEN':''));
}
setTimeout(()=>{survey('PORT');get('story').click();get('options').children[0].click();get('options').children[0].click();
setTimeout(()=>{survey('BATTLE');get('cmd').click();survey('EXPANDED');get('options').firstChild.click();get('pause').click();log.push('Pause focus: '+document.activeElement.tagName+' / aria-modal: '+!!document.querySelector('[aria-modal=true]'));document.body.insertAdjacentHTML("beforeend",'<pre id="qadata" style="position:fixed;inset:0;background:#071626;z-index:500;font:12px/1.16 monospace;white-space:pre-wrap;margin:4px;column-count:'+(innerWidth>500?2:1)+'"></pre>');get('qadata').textContent=log.join('\\n')},1100)},250)
`;
fs.writeFileSync(out+'layout.html',packed.replace('</body>',()=>'<script>'+layout+'</script></body>'))
const journey=`
let last=performance.now();muted=true;load();home();openHub();
let report=[];
try{
for(let elite of [false,true])for(let seed of [17,131,975,5049,6003]){
 const start=seed;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 fleet.replay();Object.assign(fleet.data,{ships:{},elite:false,history:[]});
 openHub();$('story').click();$('options').children[1].click();if(elite)$('grade').click();
 const results=[];let taps=0;
 for(let part=0;part<3;part++){
  if(part===2)$('options').firstChild.click();
  $('options').firstChild.click();
  const m=match,a=m.voyage;if(a.part!==part||!!m.level!==elite)throw Error('unexpected chapter');
  let done=new Set();
  for(let n=0;n<60*245&&!frozen;n++){
   if(!done.has(m.wave)&&m.elapsed>1.8&&a.zone&&!a.done&&$('pilot').getClientRects().length){
    const box=$('pilot').getBoundingClientRect(),center=document.elementFromPoint(box.x+box.width*.5,box.y+box.height*.5);
    if(center?.closest('button')===$('pilot')){center.closest('button').click();taps++;done.add(m.wave)}
   }
   battle(1/60);if(frozen&&$('body').querySelector('.fork'))$('options').lastChild.click();if(n%12===0)helm.show(m)
  }
  results.push(a.kind+' '+(m.won?'W':'X')+' '+Math.round(m.elapsed)+'s '+Math.ceil(m.hp)+'hp');
  if(!m.won)break;
  if(part<2)$('options').firstChild.click();else $('options').lastChild.click()
 }
 report.push((elite?'ELITE':'STD')+' '+start+' taps='+taps+' end='+fleet.data.history.join('/')+'\\n'+results.join(' / '));
}
}catch(e){report.push(e.stack.slice(0,300))}
clearTimeout(timer);document.body.insertAdjacentHTML('beforeend','<pre id="journeyResults" style="position:fixed;inset:0;background:#071626;z-index:500;font:11px/1.4 monospace;white-space:pre-wrap"></pre>');$('journeyResults').textContent=report.join('\\n');
`;
const v=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+main.replace('function hud(){return;','function hud(){')+journey,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync(out+'journey.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>v.outputFiles[0].text));
fs.writeFileSync(out+'small.html',packed.replace('</body>',()=>'<script>'+layout.split('setTimeout(()=>{survey')[0]+'setTimeout(()=>{get("story").click();get("options").firstChild.click();get("options").firstChild.click();get("cmd").click()},250)</script></body>'));
const huntLayout=layout.replace("get('story').click();get('options').children[0].click();get('options').children[0].click();","get('hunt').click();get('options').children[0].click();").replace("'pause','sight'","'sweep','bait','hunt','pause','sight'");
fs.writeFileSync(out+'hunt-layout.html',packed.replace('</body>',()=>'<script>'+huntLayout+'</script></body>'))
