const fs=require('fs'),esbuild=require('esbuild');
let main=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','store.').replace('fx=pyro(scene,cam,embers)','fx=new Proxy({},{get:()=>()=>{}})').replace('if((readout-=dt)<=0)','if(false)');
const script=`
let last=performance.now(),seed=727,log=[],patterns=new Set();
function chk(x,label){if(!x)throw Error(label)}
function play(id,level,trial){
 svc.p.level=level;svc.p.doctrine=svc.p.xp>=18?3:0;
 selectKit(5);stage=id;contract=trial;startBattle();
 const m=match;let n=0,pauses=0;
 m.ops.orderWing(id===5?2:1);
 while(n<8500){
  if(frozen){
   if($('paneltitle').textContent!=='前线补给')break;
   pauses++;$('options').children[m.hp<m.max*.52||m.convoy?.hp<102?0:1].click()
  }
  if(n%7===0){
   patterns.add(m.strategy.id);
   if(!m.convoy&&m.order!==2)chooseOrder(2);
   const s=m.scout;
   if(s&&s.hold<4&&s.x!==m.lane)move(Math.sign(s.x-m.lane));
   if(m.strike&&!m.strike.safe&&m.strike.left<2.3){
    if(!m.sidestep&&(!s||s.hold>=4))move(m.lane>0?-1:1);else if(!m.cd[4])act(4)
   }
   if(m.rigRequired&&!m.site.dead)rigTarget();
   if(m.armor&&target()?.v.role==='cv')nextTarget();
   const e=target();
   if(e&&m.energy>=100)ability();
   if(e&&m.ops.cv)m.ops.launchSquad(e);
   if(e&&!e.jet){
    if(!m.ops.diving&&m.ops.airLeft>=8)m.ops.dive();
    if(m.ops.sub.submerged||m.ops.airLeft<6)m.ops.torpedo(e)
   }
   if(threats(shots).some(x=>x.eta<1.64))act(5);
   if(threats(shots).some(x=>x.eta<.99)){if(!m.cd[4])act(4);else if(!s||s.hold>=4)move(m.lane>0?-1:1)}
   if(e)[0,1,2,3].forEach(act)
  }
  battle(.05);n++
 }
 chk(frozen&&m.settled,'timeout '+id+' '+m.wave);
 const end=m.settled;
 if(m.won){
  chk(m.kills===m.front.total&&pauses===1,'manifest');
  if(id===9)chk(m.counterattacks>0,'flagship counter');
  if(m.rigRequired)chk(m.razed===m.waves,'stations');
  if(m.scout)chk(m.captured===m.waves,'relay');
  if(m.convoy)chk(m.convoy.hp>0&&m.route===1,'escort');
 }
 log.push([trial?'weekly':level?'elite':'normal',id,m.won?'WIN':'LOSS',m.wave+'/'+m.waves,m.kills+'/'+m.front.total,Math.round(m.elapsed)+'s',Math.round(m.hp)+'hp',m.stops+'AA',end.stars+'*',end.xp+'xp',end.pay+'cr'].join('   '));
 return m
}
function run(){
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);muted=true;selectKit(5);home();
 $('fronts').click();chk(document.querySelectorAll('[data-zone]').length===6,'map');
 document.querySelector('[data-zone="6"]').click();$('options').firstChild.click();chk(stage===6,'select');
 for(let level of [0,1])for(let i=4;i<=9;i++)play(i,level,false);
 const w=weekInfo(),a=play(w.stage,0,true),b=play(w.stage,0,true);
 chk(!b.settled.bonus&&a.settled.bonus,'duplicate weekly');
 const fresh=service(career(store));chk(fresh.p.xp===svc.p.xp&&fresh.p.weekly===w.id,'persistence');
 log.push('Patterns '+[...patterns].join('/')+' | Rank XP '+svc.p.xp+' | Normal '+svc.stars(0)+' / 18 | Elite '+svc.stars(1)+' / 18');
 log.push('PASS objectives / counter / refit / weekly / records / reload')
}
try{run()}catch(e){log.push('ERROR '+e.stack.slice(0,460))}
clearTimeout(timer);document.body.innerHTML='<pre style="font:16px/1.42 monospace">'+log.join('<br>')+'</pre>';
`;
const res=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+main+script,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync('checks/war.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text));
