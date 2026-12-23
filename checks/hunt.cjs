const fs=require('fs'),esbuild=require('esbuild');
const core=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','store.');
const js=`
let last=performance.now(),seed=9613,out=[];
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const chk=(b,msg)=>{if(!b)throw Error(msg)};
function check(){
 muted=true;load();home();openHub();
 const oldStage=stage,part=fleet.data.part;
 $('hunt').click();$('options').firstChild.click();
 chk(match.echo&&!frozen&&match.wave===1,'boot');
 const a=match.echo;
 $('sweep').click();$('bait').click();
 chk(match.lock===a.source&&a.scans===1&&a.baits===0&&Echo.visible(match),'shared charge');
 act(0);act(1);
 for(let j=0;j<53;j++)battle(.05);
 chk(a.combos>0,'combo');
 pause();$('options').children[1].click();chk(match.echo&&match.echo.scans===0,'retry');
 const m=match;
 const p=m.echo.source.mesh.position;
 m.free=true;m.helm.x=p.x;m.helm.z=-43;
 for(let j=0;j<36;j++)battle(.05);
 chk(m.echo.kind==='近距','passive');
 pause();$('options').lastChild.click();chk(!match&&stage===oldStage,'return');
 out.push('PASS open / scan / cooldown / combo / retry / port');
 startBattle('hunt');
 const v=match;spawnWave();v.echo.mod='focus';useArray(0);
 chk(v.echo.strike&&v.echo.next===v.elapsed+6,'counter');
 const hp=v.hp;v.echo.strike.left=.05;battle(.06);
 chk(v.echo.penalties===1&&v.hp===hp-52,'counter damage');
 v.echo.next=0;useArray(0);v.shield=1;v.echo.strike.left=.05;battle(.06);
 chk(v.echo.evaded===1&&v.hp===hp-52,'counter shield');
 v.shield=0;v.echo.next=0;useArray(0);v.echo.strike.left=.05;v.echo.strike.aim.x+=25;battle(.06);
 chk(v.echo.evaded===2&&v.hp===hp-52,'counter move');
 spawnWave();const boss=v.echo.boss;hit(boss,999,boss.mesh.position);
 chk(boss.hp===boss.max&&v.armor,'boss armor');useArray(0);hit(v.echo.source,5000,v.echo.source.mesh.position);
 chk(!v.armor&&v.lock===boss&&!boss.mark.classList.contains('armored'),'boss vulnerability');
 hit(boss,9000,boss.mesh.position);battle(.02);chk(v.echo.cut,'cut');$('skipShot').click();battle(.05);
 chk(frozen&&v.won&&!v.echo.cut,'skip');$('options').lastChild.click();
 db.delete('bluewater-echo-score-v1');
 out.push('PASS passive / counter / shield / dodge / armor / skip / victory');
 const results={};
 for(const style of ['blind','scan','decoy','mixed','approach']){
 let win=0,runs=[],total=0,combos=0,traps=0,shielded=0,mode=0;
 for(let tries=0;tries<6;tries++){
   seed=[45,226,357,741,938,6003][tries];
   Object.assign(fleet.data,{ships:{},part,path:-1,signal:-1});
   startBattle('hunt');const m=match,a=m.echo;
   let n=0;
   while(n<4100){
    if(frozen){
     if($('paneltitle').textContent==='截获敌方频谱'){
      $('options').children[style==='decoy'?1:style==='mixed'?tries%2:0].click();mode++;continue
     }
     break
    }
    if(n%6===0&&!m.wait){
     const incoming=threats(shots);
     if(!Echo.visible(m)&&!a.source.dead){
      if(style==='scan'||style==='mixed'&&m.wave!==2)useArray(0);
      if((style==='decoy'||style==='mixed'&&m.wave===2)&&incoming.length)useArray(1);
      if(style==='approach'){
       const idx=Math.floor((m.elapsed-a.testStart)/4)||0;
       a.testStart??=m.elapsed;
       const e=enemies.filter(x=>!x.dead&&!x.jet&&x.v.role!=='cv');
       if(e.length){m.free=true;const x=e[idx%e.length].mesh.position.x;m.pilot={x,z:-43}}
      }
     }
     if(a.source.dead&&a.boss&&style!=='blind'&&style!=='approach'&&m.elapsed>a.reveal)useArray(0);
     if(style==='blind'||Echo.visible(m)||a.source.dead){
       if(m.energy>=100)ability();
       [0,1,2,3].forEach(act)
     }
     if(incoming.some(s=>s.eta<1.7))act(5);
     if(incoming.some(s=>s.eta<.88))act(4)
    }
    if(!a.source.dead&&a.boss&&a.boss.hp===a.boss.max)shielded++;
    battle(.05);n++
   }
   chk(frozen&&m.serviceReport,'did not end '+style);
   chk(fleet.data.part===part,'leaked story');
   if(m.won){win++;chk(a.broken===3&&a.boss.dead,'invalid victory')}
   runs.push((m.won?'':'X')+Math.round(m.elapsed));traps+=a.diverted;combos+=a.combos;total+=a.scans;
   $('options').lastChild.click();
 }
 results[style]=win;
 out.push(style+'   '+win+'/6  times '+runs.join('/')+'   scans '+total+'   diverted '+traps+'   combos '+combos+'  upgrades '+mode);
 }
 chk(results.mixed>0&&results.scan>0&&results.decoy>0,'strategy viability');
 chk(db.has('bluewater-echo-score-v1'),'no personal best');
 out.push('PASS records / hunt endpoints / 30 runs, story preserved')
}
try{check()}catch(e){out.push('FAIL '+e.stack.slice(0,410))}
clearTimeout(timer);document.body.innerHTML='<pre style="font:17px/1.6 monospace;white-space:pre-wrap">'+out.join('<br>')+'</pre>';
`;
const main=core.replace('fx=pyro(scene,cam,embers)','fx=new Proxy({},{get:()=>()=>{}})').replaceAll('if((readout-=dt)<=0)','if(false)');
const gallery=`
let last=performance.now(),seed=239;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
muted=true;load();home();openHub();$('hunt').click();$('options').firstChild.click();
const m=match;
requestAnimationFrame(animate);
setTimeout(()=>{$('sweep').click();act(1);act(0);},720);
setTimeout(()=>{act(2);act(3);act(1)},2050);
setTimeout(()=>act(0),2720);
`;
const frame=gallery.split('requestAnimationFrame(animate);')[0]+`
$('sweep').click();act(1);act(0);
let n=0;while(!m.echo.cut&&n<540){
 if(n===80){act(1);act(2);act(3)}
 if(n===117)act(0);
 n++;time+=1/60;battle(1/60)
}
for(let i=0;i<29;i++){time+=1/60;battle(1/60)}
last=performance.now();
function snap(){last=performance.now();animate(last+.02);photo=false}
requestAnimationFrame(snap);
`;
for(let [file,src] of [['wreck',core.replaceAll('requestAnimationFrame(animate)','requestAnimationFrame(snap)')+frame],['echo-test',main+js],['engagement',core+gallery]]){
 const result=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+src,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
 fs.writeFileSync('checks/'+file+'.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>result.outputFiles[0].text))
}
const perf=gallery.split('requestAnimationFrame(animate);')[0]+`
const f=[],issues=[];let t0=0,prev=0,seen=0,cuts=0,mark=null,frames=0,peak=0;
window.addEventListener('error',e=>issues.push(e.message));
function observe(t){
 if(frozen&&$('paneltitle').textContent==='截获敌方频谱')$('options').children[1].click();
 if(renderedFrames!==seen){
  seen=renderedFrames;frames++;
  if(frames===30)t0=t;
  if(frames>30)f.push(t-prev);
  prev=t;peak=Math.max(peak,shots.length);
  if(m.echo.cut&&m.echo.cut!==mark){cuts++;mark=m.echo.cut}
  if(frames%15===0&&frames>=30&&!frozen&&!m.wait){
   if(m.wave===1&&!m.echo.scans)useArray(0);
   if(m.wave>1&&!Echo.visible(m)&&threats(shots).length)useArray(1);
   if(Echo.visible(m)||m.echo.source.dead)[0,1,2,3].forEach(act);
   if(threats(shots).some(x=>x.eta<1.4))act(5)
  }
  if(t0&&t-t0>20000){
   const out=document.createElement('pre');
   f.sort((a,b)=>a-b);
   out.style='position:fixed;inset:0;background:#071629;z-index:9012;font:15px/1.5 monospace;padding:16px;white-space:pre-wrap';
   out.textContent=[innerWidth+'x'+innerHeight+' / '+renderer.domElement.width+'x'+renderer.domElement.height,
    'ACTIVE '+m.wave+' / '+cuts+' cuts / '+m.echo.diverted+' lured / '+m.echo.combos+' combos',
    f.length+' frames / '+Math.round(t-t0)+' ms / '+(1000*f.length/(t-t0)).toFixed(2)+' FPS',
    'P95 '+f[Math.floor(f.length*.95)].toFixed(2)+'ms / max '+f.at(-1).toFixed(2)+'ms / over 33.4ms '+f.filter(x=>x>33.4).length,
    'Peak projectiles '+peak+' / bursts '+fx.state.blasts+' / splashes '+fx.state.splashes,
    'WebGL '+renderer.getContext().getError()+' / error count '+issues.length,...issues.slice(0,2)].join('\\n');
   document.body.appendChild(out);frozen=true;return
  }
 }
 requestAnimationFrame(observe)
}
requestAnimationFrame(animate);requestAnimationFrame(observe)
`;
const perfBundle=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+core+perf,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync('checks/echo-load.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>perfBundle.outputFiles[0].text));
