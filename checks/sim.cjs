const esbuild=require('esbuild'),fs=require('fs');
let code=fs.readFileSync('src/main.js','utf8').split('load();home();let last=')[0].replaceAll('localStorage.', 'fakeStore.');
code='const db=new Map(),fakeStore={setItem:(k,v)=>db.set(k,v),getItem:k=>db.get(k)??null};'+code;
code+=`
let last=performance.now(),results=[],seen=new Set();
function chk(x,msg){if(!x)throw Error(msg)}
function exercise(){
 let seed=215;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 muted=true;load();home();
 for(let j=0;j<5;j++){selectKit(j);chk(loadout.every(Boolean),'kit '+j);home()}
 for(let v of [...air,...ships]){let key=v.role;if(seen.has(key))continue;seen.add(key);let o=model(v);chk(o.children[0].geometry.attributes.position.count>0,v.name)}
 selectKit(0);home();openDrawer(2);$('query').value='F-35';list();chk($('list').children.length>=3,'search');$('list').firstChild.click();$('confirm').click();chk(loadout[2].name.includes('35C'),'replace');
 let before=qualityLevel();$('quality').click();chk(qualityLevel()!==before,'quality');$('quality').click();chk(qualityLevel()===before,'restore quality');
 $('photo').click();chk(photo&&$('ui').classList.contains('clean'),'photo UI');$('view').ondblclick();chk(!photo,'return');results.push('cinema toggles PASS');
 stage=0;startBattle();let m=match;
 function steps(n){for(let k=0;k<n&&!frozen;k++)battle(.05)}
 function instruction(q){chooseOrder(q);steps(65);chk(m.formed&&m.order===q,'formation '+q)}
 instruction(1);chk(Math.abs(party[1].mesh.position.x+28)<.3,'line position');
 instruction(2);chk(Math.abs(party[1].mesh.position.z+12)<.3,'vanguard position');
 instruction(0);chk(m.stops>0,'automatic AA');
 const mark=enemies[1],p=mark.mesh.position,box=$('radar').getBoundingClientRect();
 scope(m,party,enemies,shots,planes,true);
 $('radar').dispatchEvent(new PointerEvent('pointerdown',{clientX:box.left+box.width*(104+1.221*p.x)/208,clientY:box.top+box.height*(104+1.221*(p.z+25))/208}));
 chk(m.lock===mark,'radar');
 act(1);act(1);chk(m.mag===1,'salvo lockout');steps(26);act(1);chk(m.mag===0,'reserve');
 let bar=m.reload;steps(Math.ceil(bar/.05)+2);chk(m.mag===1,'reload');
 results.push('orders, station movement, radar, magazine, auto AA PASS');
 stage=1;startBattle();act(5);chk(match.aa===1&&match.interceptors.length===1,'manual vs jet');steps(32);
 chk(enemies[1].hp<enemies[1].max,'air damage');
 match.elapsed=71.999;steps(1);chk(frozen&&match.reason==='超出任务时限','timer failure');
 stage=0;startBattle();chooseOrder(1);steps(97);act(5);chk(match.aa===1,'launch');steps(37);chk(match.stops===1,'interception '+match.stops+' '+match.convoy.hp);
 stage=2;startBattle();for(let j=0;j<7&&!match.overheat;j++){act(0);steps(37)}
 chk(match.overheat,'heat');steps(135);chk(!match.overheat,'cooled');
 stage=0;startBattle();match.convoy.hp=0;steps(1);chk(frozen&&match.reason==='运输船沉没','escort loss');
 results.push('manual AA, aircraft, cooling, escort loss, time limit PASS');
 stage=0;home();$('light').click();chk(frozen,'weather pause');
 document.querySelector('[data-phase="4"]').click();document.querySelector('[data-sky="4"]').click();
 chk(conditions.night===1&&conditions.rain===1,'night storm selection');
 $('options').lastChild.click();chk(!frozen&&!phase&&!skyMode,'auto weather');
 $('paint').click();$('paints').children[4].click();chk(profile.paint[0]===0,'locked skin');
 $('paints').children[1].click();$('hulls').children[1].click();$('paints').children[3].click();
 $('donePaint').click();chk(party[0].mesh.children[0].material!==party[1].mesh.children[0].material,'skins');
 $('leader').click();document.querySelectorAll('.chiefs button')[0].click();
 startBattle();const rig=match.site;
 rig.mark.click();chk(target()===rig,'rig lock');
 $('ability').click();act(1);steps(70);
 chk(rig.dead&&rig.age>0&&enemies[0].timer>5&&match.kills===0,'radar collapse '+rig.hp+' '+enemies[0].timer);
 chk(match.fury>0&&match.energy<100&&logbook.available(4),'VEGA & skin reward');
 const remaining=match.fury;ability();chk(match.fury===remaining,'charge cooldown');
 steps(125);chk(match.fury===0,'burst expires');home();
 $('paint').click();$('paints').children[4].click();$('donePaint').click();
 $('leader').click();document.querySelectorAll('.chiefs button')[1].click();startBattle();
 chk(match.chief===1&&profile.paint[0]===4,'loadout reentry');
 match.hp-=10;match.convoy.hp-=25;ability();chk(match.hp===match.max&&match.convoy.hp===match.convoy.max,'ATLAS');
 stage=1;profile.chief=2;startBattle();chooseOrder(1);steps(98);
 const incoming=threats(shots).length;ability();chk(incoming&&match.cover===7&&!shots.some(s=>s.foe&&s.flight),'ORION');
 const hp=enemies[0].hp;rigTarget();act(1);steps(60);
 chk(match.site.dead&&enemies[0].hp<hp,'fuel chain');
 const again=career(fakeStore);
 chk(again.data.paint.join() ==='4,3'&&again.data.earned.includes(2),'save');
 results.push('PASS: day/night, weather, 2 destructibles, 3 commanders, skins & saved rewards');
 profile.chief=0;profile.paint=[0,0];home();
 for(let k=0;k<3;k++){
  stage=k;selectKit(k);startBattle();let count=0;
  while(!frozen&&count<3500){
   if(count%4===0){
    if(match.armor)chk(target().v.role!=='cv','armor targeting');
    if(k===1&&match.order!==2)chooseOrder(2);
    if(threats(shots).length&&threats(shots)[0].eta<1.6)act(5);
    if(shots.some(s=>s.foe&&!s.claimed&&s.eta<.79)){if(!match.cd[4])act(4);else move(match.lane>0?-1:1)}
    [0,1,2,3].forEach(act)
   }
   battle(.1);count++
  }
  chk(match.won&&match.hp>0&&frozen,'victory '+k+' hp '+match.hp+' kills '+match.kills+' wave '+match.wave+' '+match.reason);
  chk(medals[k]>0,'medal');
  results.push('mission '+(k+1)+' CLEAR, '+match.kills+' targets, '+Math.round(match.elapsed)+' s, '+match.stops+' stops, '+medals[k]+' stars');
  $('options').lastChild.click()
 }
 stage=2;startBattle();pause();chk(frozen,'pause');$('options').firstChild.click();chk(!frozen,'resume');
 for(let j=0;j<3600&&!frozen;j++){battle(.1);}
 chk(frozen&&match.hp===0,'lose');$('options').firstChild.click();chk(!frozen&&match.hp===match.max,'restart');
 results.push('defeat, restart, pause, loadouts, filters, 14 classes PASS');
 home();stage=3;startBattle();follow();act(2);battle(.1);camera();chk(Number.isFinite(cam.position.x),'chase');
 for(let i=0;i<1300&&!frozen;i++){if(i%5===0)[0,1,2,3,4].forEach(act);battle(.1);}
 chk(frozen&&match.hp>0,'survival');$('options').children[1].click();chk(match.wave===2&&match.power>1,'upgrade');results.push('survival, upgrade, chase camera PASS');
 stage=1;selectKit(1);home();
 // Compare against the pristine hangar paint. Battle materials are now prewarmed.
 const pristine=party[0].mesh.children[0].material;
 startBattle();chooseOrder(1);
 for(let i=0;i<5;i++){nextLens();camera();chk(Number.isFinite(cam.position.x),'lens '+i)}
 chk(party.every(f=>!f.scars.length&&f.burnPoints.every(point=>point.w===0)),'clean prewarmed hulls');
 for(let i=0;i<995;i++)battle(.01);
 const hurt=party.find(f=>f.scars?.length);
 chk(hurt&&match.hp<match.max,'incoming damage');
 const saved=match.hp;act(3);chk(match.hp>saved&&hurt.scars.every(w=>w.ttl<=.21),'repair');
 home();chk(party[0].mesh.children[0].material===pristine&&!party.some(f=>f.scars),'damage reset');
 startBattle();chk(party.every(f=>!f.scars.length&&f.burnPoints.every(point=>point.w===0)),'no transferred wounds');home();
 chk(new Set([...ships,...air].map(v=>v.name)).size===647,'names');
 chk([...ships,...air].every(v=>/^[a-zA-Z0-9 ._/-]+$/.test(v.name+v.nation)),'english');
 results.push('damage, repair, material reset, names PASS');
 stage=0;selectKit(5);home();startBattle();
 const ops=match.ops;
 chk(ops.cv&&ops.sub&&ops.wing,'combined kit');
 $('launchDeck').click();$('dive').click();
 steps(32);chk(ops.air.length===2&&ops.sub.submerged,'submerge and launch');
 $('under').click();camera();chk(cam.position.y<0&&ops.deepCam,'underwater');
 const enemy=target();enemy.hp=enemy.max=400;
 $('torp').click();chk(ops.fish.length===2&&ops.reload>0,'torpedo');
 $('aiOrder').click();steps(88);
 chk(!ops.fish.length&&profile.earned.includes(11),'deep hit');
 chk(ops.order===1&&profile.earned.includes(10),'wing focus');
 $('aiOrder').click();chk(ops.order===2,'wing intercept order');
 steps(100);
 chk(!ops.air.length&&ops.service>0&&profile.earned.includes(12),'landing and recovery');
 steps(61);chk(!ops.sub.submerged&&!ops.deepCam&&!ops.diving,'air depleted and surfaced');
 chk(!ops.launchSquad(target()),'service cooldown');
 steps(40);chk(ops.launchSquad(target()),'deck ready');
 const wing=ops.wing.mesh;home();chk(!wing.parent,'clear wing');
 stage=0;startBattle();chooseOrder(1);$('aiOrder').click();$('aiOrder').click();
 steps(161);chk(match.stops>0&&match.ops.wingCD>0,'wing interception');
 home();results.push('PASS: wing fire/intercept, submarine dive, torpedoes, carrier recovery');
 $('daily').click();const firstTask=document.querySelector('[data-claim]').dataset.claim;
 port.progress(firstTask,99);$('options').firstChild.click();$('daily').click();
 const oldCredits=profile.credits,claim=document.querySelector('[data-claim]');
 if(!claim.disabled)claim.click();
 chk(profile.credits>oldCredits&&profile.earned.includes(13),'claim daily');
 $('options').firstChild.click();$('market').click();const funds=profile.credits;
 document.querySelector('[data-buy="6"]').click();chk(profile.credits===funds-80&&logbook.available(6),'purchase');
 $('options').lastChild.click();$('paints').children[6].click();$('donePaint').click();
 chk(career(fakeStore).data.paint[0]===6,'new paint equip/reload');results.push('PASS: daily reward, shop, equip and reload');
 for(const maneuver of ['stand','turn','shield','silence','sub']){
  stage=2;selectKit(5);if(maneuver==='sub')loadout=[loadout[1],loadout[0],loadout[2],loadout[3]];
  startBattle();steps(93);
  chk(match.strike&&match.strike.left>3&&match.salvos===1,'telegraph '+maneuver);
  const spot=match.strike.aim.x;
  if(maneuver==='turn')move(1);
  if(maneuver==='shield')act(4);
  if(maneuver==='sub')$('dive').click();
  if(maneuver==='silence'){rigTarget();act(1);act(0)}
  steps(75);
  chk(!match.strike,'resolve '+maneuver);
  if(maneuver==='stand')chk(match.barrageDamage>0,'standing damage');
  else if(maneuver==='silence')chk(match.site.dead&&!match.barrageDamage,'disable guidance');
  else chk(match.evaded===1&&!match.barrageDamage,'escape '+maneuver);
  if(maneuver==='turn')chk(Math.abs(party[0].mesh.position.x-spot)>8,'lane changed');
 }
 results.push('PASS: area warning, damage, turn, shield, break station, dive');
 stage=2;selectKit(5);startBattle();const baseCount=scene.children.length;
 for(let j=0;j<12;j++){
  $('dive').click();$('launchDeck').click();steps(29);$('under').click();$('torp').click();
  steps(69);chk(match.strike,'live warning at restart');
  const old=match.ops,oldClock=match.elapsed;
  pause();steps(12);chk(match.elapsed===oldClock,'pause time');
  $('options').children[1].click();
  chk(scene.children.length===baseCount&&!old.wing.mesh.parent&&!old.surface.parent&&!match.strike&&!match.ops.deepCam&&!match.ops.sub.submerged&&!match.ops.fish.length,'restart leak '+j);
 }
 results.push('PASS: 12 restarts during combined combat, stable scene objects');
 stage=0;selectKit(5);startBattle();const marks=progress({convoy:{hp:105,max:105},hp:200,max:200,stops:0},0);
 chk(marks.every(Boolean)&&progress({hp:1,max:1,damageTaken:0,elapsed:51,clearTime:49.9,stops:0},1).every(Boolean),'fast perfect stars');
 chk(!progress({hp:1,max:1,damageTaken:1,elapsed:51,clearTime:50.1,stops:2},1).some(Boolean),'no false stars');
 results.push('PASS: fast, undamaged clears eligible for full medals');
 stage=0;home();save();results.push('validated '+ships.length+' / '+air.length)
}
try{exercise();clearTimeout(timer);document.body.innerHTML='<pre style="font-size:18px">'+results.join('<br>')+'</pre>'}catch(e){clearTimeout(timer);document.body.innerHTML='<pre style="font-size:18px">'+results.join('<br>')+'<br>ERROR '+e.stack.replaceAll(/file:.*?sim.html/g,'sim')+'</pre>'}
`;
const res=esbuild.buildSync({stdin:{contents:code,resolveDir:process.cwd()+'/src'},bundle:true,write:false,minify:false,loader:{'.jpg':'dataurl','.webp':'dataurl'}});
let html=fs.readFileSync('src/index.html','utf8').replace('/*css*/',()=>fs.readFileSync('src/style.css','utf8')).replace('/*js*/',()=>res.outputFiles[0].text);
fs.writeFileSync('checks/sim.html',html)
