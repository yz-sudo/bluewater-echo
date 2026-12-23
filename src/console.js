import {$,ico,esc} from './ui.js';
const narrow=matchMedia('(max-width:1100px), (max-height:680px), (pointer:coarse)');
export const compact=()=>narrow.matches;
const names={aiOrder:'僚机',launchDeck:'舰载机',dive:'潜艇',torp:'鱼雷',under:'潜望镜',battleLens:'切换机位',chase:'弹道跟拍',photo:'观景',sound:'声音',quality:'画质',guide:'帮助',light:'昼夜',full:'全屏',meteo:'天气'};
export function consolePanel(m,modal,close,pause){
 if(!m)return;
 const cmds=[],option=(id,label,value='',chosen=false,disabled=false)=>{
  cmds.push(id);
  return '<button data-deck="'+(cmds.length-1)+'" '+(disabled?'disabled':'')+' class="'+(chosen?'on':'')+'">'+esc(label)+'<small>'+esc(value)+'</small></button>'
 };
 let grid='<div class="bridgeGrid">';
 for(const [i,n] of ['护卫','横列','前锋'].entries())grid+=option(i,n,['自动拦截','护舰快射','全队增伤'][i],m.order===i,m.formationDelay>0);
 grid+=option('ability',$('ability').querySelector('b').textContent,$('ability').querySelector('span').textContent,m.energy>=100,m.energy<100);
 for(const [id,n] of Object.entries(names)){
  const el=$(id);if(el.hidden)continue;
  const ops=el.parentElement.id==='operations';
  grid+=option(id,n,ops?el.lastChild.textContent:id==='battleLens'?el.textContent:id==='chase'&&el.classList.contains('active')?'跟拍中':'',el.classList.contains('litUp'),el.disabled)
 }
 modal('战术指挥','舰桥 · 已暂停',grid+'</div><p class="radioTip">选择一项立即执行。护航时靠近 LYRA 可分担伤害。</p>',[['继续作战'],['作战暂停',pause]]);
 $('body').querySelectorAll('[data-deck]').forEach(b=>b.onclick=()=>{
  const id=cmds[+b.dataset.deck];close();
  if(typeof id==='number')$('orders').children[id].click();else $(id).click()
 })
}
export function displayBridge(m,lock,incoming,warning,text){
 const a=m.voyage;
 if(a&&!m.cruise){
  const left=Math.max(0,Math.ceil(a.deadline-m.elapsed));
  text('progress',m.wave+' / '+m.waves+'　'+a.label+'　'+left+'s');
  $('progress').classList.toggle('late',left<14);
  if(m.convoy)text('enemyPlan','LYRA '+Math.ceil(100*m.convoy.hp/m.convoy.max)+'%　'+(a.escorting?'正在分担':'靠近可分担'));
  if(m.rigRequired&&!m.site.dead&&lock!==m.site)text('goal','点橙标锁定引导站');
  if(a.blocked&&a.jammer!==lock)text('goal','点干扰舰锁定');
  if(!lock&&a.zone&&!a.done&&!a.silent)text('goal','点领航 › '+a.zone.label+' '+a.hold.toFixed(1)+'s');
  if(!m.wait&&m.convoy&&a.escorting&&a.zone&&a.kind==='escort'&&!a.done)text('goal','伴航 '+a.hold.toFixed(1)+' / 4s')
 }else $('progress').classList.remove('late');
 if(incoming&&(!warning||incoming.eta<warning.left)&&(!a?.storm||incoming.eta<a.storm.ttl)){
  text('alert',(incoming.to.civilian?'LYRA 遇袭':'导弹逼近')+'　'+Math.max(.1,incoming.eta).toFixed(1)+'s · '+(!m.aa||m.aaLock>0?'防空装填':'点防空'))
 }
 $('pilot').classList.toggle('seek',!!a?.zone&&!lock&&!a.done&&!m.pilot);
 if(a?.coachUntil>m.elapsed&&!a.manualStops&&incoming&&m.aa&&m.aaLock<=0)text('alert','首轮慢动作 · 点右下防空');
 if(a?.approachAt&&!lock&&!a.assisted&&!a.takeover&&!m.pilot&&!a.done&&m.helm.speed<.4)text('goal','即将领航 · '+Math.ceil(Math.max(0,4-(m.elapsed-a.approachAt)))+'s');
 if(compact()&&!m.cruise){
  text('stars',m.convoy?'LYRA '+Math.ceil(m.convoy.hp*100/m.convoy.max)+'%':a?(m.level?'精英':'标准'):'');
  $('missionInfo').setAttribute('aria-label',$('objective').textContent+'，任务简报');
  $('cmd').setAttribute('aria-label','战术指挥，暂停并选择命令');
 }
}
const clamp=(x,l,h)=>Math.max(l,Math.min(x,h));
export function arrange(m,enemies,cam){
 const W=innerWidth,H=innerHeight,flat=H<=540&&W>H;
 const top=$('task').getBoundingClientRect(),rad=$('radarBox').getBoundingClientRect(),bar=$('bar').getBoundingClientRect();
 const used=[],borders=flat?7:8,high=flat?62:Math.max(top.bottom,rad.bottom)+49,low=bar.top-6;
 // Each marker is fitted to a free touch rectangle, in lock and mission order.
 function obstacle(id){
  const node=$(id);if(node.hidden)return;
  const r=node.getBoundingClientRect();if(!r.width)return;
  used.push({x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height})
 }
 for(const id of ['task','radarBox','stick','sight','pilot','cmd','pause','heading','aimHint','spectrum'])obstacle(id);
 const fit=(node,x,y,w,h)=>{
  const X=clamp(x,w*.5+borders,W-w*.5-borders),Y=clamp(y,high+h*.5,low-h*.5);
  let best=Infinity,q=null;
  function tryAt(x1,y1){
   if(x1<w/2+borders||x1>W-w/2-borders||y1<high+h/2||y1>low-h/2)return;
   const d=(x1-X)**2+(y1-Y)**2;if(d>=best)return;
   for(const r of used)if(Math.abs(r.x-x1)<(r.w+w)/2+2&&Math.abs(r.y-y1)<(r.h+h)/2+2)return;
   best=d;q={x:x1,y:y1,w,h}
  }
  tryAt(X,Y);
  if(!q)for(let row=0;row<=5;row++)for(const dy of row?[row*47,-row*47]:[0])for(let col=0;col<=6;col++)for(const dx of col?[col*38,-col*38]:[0])tryAt(clamp(X+dx,w/2+borders,W-w/2-borders),clamp(Y+dy,high+h/2,low-h/2));
  if(!q){node.hidden=true;return}
  used.push(q);node.hidden=false;node.style.left=q.x+'px';node.style.top=q.y+'px'
 };
 const units=[...enemies,m.site],priority=e=>e===m.lock||m.echo?.source===e&&m.echo.reveal>m.elapsed?0:e===m.voyage?.jammer||e.structure&&m.rigRequired?1:e.structure?4:2;
 units.sort((a,b)=>priority(a)-priority(b));
 const way=$('way');
 function placeWay(){if(!way.hidden)fit(way,parseFloat(way.style.left),parseFloat(way.style.top),76,44)}
 let placed=false;
 for(const e of units){
  if(!placed&&priority(e)>1){placeWay();placed=true}
  if(e.dead){e.mark.hidden=true;continue}
  const pos=e.mesh.position.clone();pos.y+=e.structure?1:e.jet?2.1:7;pos.project(cam);
  const el=e.mark;el.hidden=pos.z>1||pos.z< -1;
  if(el.hidden)continue;
  el.classList.toggle('selected',m.lock===e);el.lastChild.style.width=100*e.hp/e.max+'%';
  el.setAttribute('aria-label','锁定'+e.name+'，耐久 '+Math.ceil(e.hp*100/e.max)+'%');
  fit(el,(pos.x*.5+.5)*W,(.5-pos.y*.5)*H+(e.structure?21:-12),68,44)
 }
 if(!placed)placeWay()
}
