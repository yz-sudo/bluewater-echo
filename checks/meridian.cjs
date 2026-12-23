const fs=require('fs'),esbuild=require('esbuild');
let main=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.','store.').replace('fx=pyro(scene,cam,embers)','fx=new Proxy({},{get:()=>()=>{}})').replace('if((readout-=dt)<=0)','if(false)');
const script=`
let last=performance.now(),seed=727,log=[];
function chk(x,label){if(!x)throw Error(label)}
function run(){
 Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 muted=true;load();home();openHub();
 const first=loadout[0],record=fleet.ship(first),old=stage;
 chk(!fleet.equip(first,0),'lock');
 for(let path of [0,1])for(let signal of [0,1]){
  fleet.replay();openHub();$('story').click();
  for(let part=0;part<3;part++){
   if(part!==1)$('options').children[part===0?path:signal].click();
   $('options').firstChild.click();
   const m=match,a=m.voyage;
   chk(a.part===part&&a.path===path&&(part<2||a.signal===signal),'wrong branch');
   let n=0;m.ops.orderWing(m.convoy?2:1);
   while(!frozen&&n<4000){
    if(n%5===0){
     if(m.rigRequired&&!m.site.dead)rigTarget();
     if(a.zone&&!a.done&&!m.pilot&&Math.hypot(a.zone.x-m.helm.x,a.zone.z-m.helm.z)>6)$('pilot').click();
     if(!m.convoy&&m.order!==2)chooseOrder(2);
     const e=target();
     if(e&&m.energy>=100)ability();
     if(e&&m.ops.cv&&!a.silent)m.ops.launchSquad(e);
     const eta=threats(shots);
     if(eta.some(x=>x.eta<1.68))act(5);
     if(eta.some(x=>x.eta<.88)||a.storm?.ttl<1.4)act(4);
     if(e&&!a.silent)[0,1,2,3].forEach(act)
    }
    battle(.05);n++;
    if(frozen&&!m.serviceReport&&$('paneltitle').textContent&&$('body').querySelector('.fork')){
     $('options').children[signal].click();chk(a.order===signal,'order')
    }
   }
   log.push([path,signal,a.kind,m.won?'WIN':'FAIL',m.kills+'/'+a.total,'hp '+Math.ceil(m.hp),Math.round(m.elapsed)+'s',a.captured+' zones',a.stormCount+' mines',a.saved+' saved'].join('   '));
   chk(m.won&&m.serviceReport&&fleet.data.part===part+1,'checkpoint '+a.kind);
   if(a.kind==='escort')chk(m.convoy.hp>0&&m.route===1,'convoy');
   if(a.kind==='evac'||a.kind==='relayRun')chk(a.captured===(a.kind==='evac'?4:3),'zone');
   chk(a.order===signal&&(!signal?a.extra>0:a.extra===0),'survivors');
   chk(fleet.data.log[part].saved===a.saved,'rescue log');
   if(part===0)chk(fleet.equip(first,0),'armour');
   const fresh=fleetBook(store);chk(fresh.ship(first).xp===record.xp&&fresh.ship(first).fit===0,'restore');
   if(part<2)$('options').firstChild.click();else $('options').lastChild.click()
  }
  chk(stage===old,'classic stage restored')
 }
 chk(fleet.data.history.length===4,'archive');
 fleet.replay();fleet.choose(0);startBattle(true);
 const m=match;helm.input({code:'KeyW'});for(let i=0;i<29;i++)battle(.05);helm.release();
 chk(m.helm.z<6,'steer');$('sight').click();chk(m.aimMode,'manual');
 camera();
 const at=m.site.mesh.position.clone().setY(0).project(cam);
 helm.point({clientX:(at.x+1)*innerWidth*.5,clientY:(1-at.y)*innerHeight*.5});
 chk(m.aim&&m.aim.distanceTo(m.site.mesh.position)<.05,'projection');
 const hp=m.site.hp;act(0);
 chk(shots.some(s=>s.to.manual),'manual shot');for(let i=0;i<55;i++)battle(.05);
 chk(!shots.some(s=>s.to.manual)&&m.site.hp<hp,'manual hit');
 const a=m.voyage;a.drop={x:m.helm.x,z:m.helm.z};m.hp-=45;const oldhp=m.hp;
 battle(.05);chk(m.hp>oldhp&&a.supplied,'drop');
 a.storm={x:m.helm.x,z:m.helm.z,ttl:.034};m.shield=0;const before=m.hp;battle(.05);chk(m.hp<=before-34,'mine hit');
 pause();$('options').children[1].click();chk(match.voyage&&match!==m&&!match.free,'retry');
 match.hp=0;battle(.05);chk(frozen&&!match.won&&fleet.data.part===0,'loss');
 $('options').lastChild.click();$('cruise').click();
 chk(match.cruise&&!enemies.length,'safe tour');
 for(let i=0;i<5;i++){
  $('pilot').click();
  for(let n=0;n<360&&match.voyage.index===i;n++)battle(.05);
  chk(match.voyage.index===i+1,'tour '+i)
 }
 chk(fleetBook(store).data.explored===5,'tour persistence');
 $('land').click();chk(!match&&!$('harbor').hidden,'return');
 $('legacy').click();selectKit(3);home();chk(fleet.ship(loadout[0]).xp===0,'hull key');selectKit(5);home();
 chk(fleet.ship(loadout[0]).xp>0,'switch back');
 openHub();$('story').click();$('options').firstChild.click();$('grade').click();$('options').firstChild.click();
 chk(match.level===1&&match.voyage.part===0,'elite selected');
 log.push('PASS projected manual hit / elite toggle');
 log.push('PASS tour 5/5 / no enemies / return / hull swap');
 log.push('PASS 4 endings / reload / armour / keyboard / shells / supply / mine / loss / retry')
}
try{run()}catch(e){log.push('ERROR '+e.stack.slice(0,460))}
clearTimeout(timer);document.body.innerHTML='<pre style="font:16px/1.5 monospace">'+log.join('<br>')+'</pre>';
`;
const res=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+main+script,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync('checks/meridian.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text));

const elite=script.replace("muted=true;load();","muted=true;fleet.data.elite=true;load();").replace("chk(match.level===1","chk(match.level===0");
const second=esbuild.buildSync({stdin:{contents:'const db=new Map,store={getItem:k=>db.get(k)||null,setItem:(k,v)=>db.set(k,v)};'+main+elite,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:true,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
fs.writeFileSync('checks/elite.html',fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>second.outputFiles[0].text));
