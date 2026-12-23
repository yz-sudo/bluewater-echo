// Hunt mode is independent of story checkpoints. All clocks use simulation time.
import * as T from 'three';
export const waves=[['ff','ff','ff'],['dd','dd','jet','dd'],['cg','cv','cg','jet']];
const phases=['雾中来信','逆流伏击','沉默王冠'];
export const echoUI=`<div id="spectrum" hidden><button id="sweep" aria-label="主动扫描，锁定信号源"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M6 13a6 6 0 0 1 6-7m0 6 6-6M12 18a6 6 0 0 0 6-6"/><circle cx="12" cy="12" r="1"/></svg><b>扫描</b><small>发射脉冲</small></button><button id="bait" aria-label="布设诱饵，引走来弹"><svg viewBox="0 0 24 24"><path d="M4 9a8 8 0 1 1 16 0M8 9a4 4 0 1 1 8 0M12 6v9M2 18q3-4 6 0t6 0t7 0M3 21h18"/></svg><b>诱饵</b><small>引走来弹</small></button><i></i></div>`;
export function begin(m){
 m.front={name:'猎影海峡',stage:4,kind:'echo',waves,total:11};m.waves=3;m.contract=null;m.level=0;
 m.echo={reveals:0,scans:0,diverted:0,combos:0,baits:0,penalties:0,evaded:0,mod:'',record:0,broken:0};
}
export function stageEcho(m,units){
 const a=m.echo,available=units.filter(e=>!e.jet&&e.v.role!=='cv');
 const source=available[Math.floor(Math.random()*available.length)];
 Object.assign(a,{source,boss:units.find(e=>e.v.role==='cv'),phase:phases[m.wave-1],reveal:0,next:0,
  deadline:m.elapsed+[46,53,72][m.wave-1],sweep:-50,decoy:null,spent:0,chain:null,strike:null,burst:0,kind:'',reportUntil:0,
  quietEnd:0,cleared:false,pingAt:-50});
 a.node={mesh:new T.Group(),v:{role:'pc'},length:4,decoy:true};
 for(const e of available){
  e.name='回波 '+('0'+(e.index+1)).slice(-2);e.mark.firstChild.textContent=e.name;
  e.hp=e.max=[263,416,478][m.wave-1];
  e.timer+=m.wave===1?1.6:0
 }
 if(a.boss){a.boss.hp=a.boss.max=690;a.boss.timer=6}
 m.site.dead=true;m.site.mesh.visible=false;m.site.mark.hidden=true;m.site.step=()=>{};
 m.salvoTimer=Infinity;m.lock=available[0];m.armor=!!a.boss;m.rigRequired=false;
}
export const visible=m=>m.echo.reveal>m.elapsed;
export const objective=m=>m.echo.source.dead?m.echo.boss:m.echo.source;
export function completed(m){const a=m.echo;return a.source.dead&&(!a.boss||a.boss.dead)}
function identify(m,seconds,why,sound){
 const a=m.echo;if(a.source.dead)return;
 a.reveal=Math.max(a.reveal,m.elapsed+seconds);a.kind=why;a.reveals++;
 m.lock=a.source;a.pingAt=m.elapsed;sound('sonar');
}
export function order(m,which,lead,units,sound){
 const a=m.echo,t=m.elapsed;if(m.wait||completed(m)||t<a.next)return false;
 if(which===0){
  a.scans++;a.sweep=t;a.origin=lead.mesh.position.clone();
  if(m.wave>=2){
   a.strike={aim:a.origin.clone().setY(.35),left:3.8,safe:false,guarded:false};
   sound('alert')
  }
  a.period=a.mod==='focus'?6:9;
  if(a.source.dead){m.lock=a.boss;a.reveal=t+6;sound('sonar')}
  else identify(m,a.mod==='focus'?9:6,'扫描',sound);
  // Broadcasting a pulse draws a real extra salvo, even if the lead ship is silent.
  for(const e of units)if(!e.dead&&!e.jet)e.timer=Math.min(e.timer,1.3+e.index*.56)
 }else{
  a.period=a.mod==='trap'?6:9;a.baits++;a.spent=0;
  const p=lead.mesh.position;a.decoy=a.node;
  a.node.mesh.position.set(T.MathUtils.clamp(p.x+(p.x>0?-19:19),-51,51),.32,p.z-9);
  a.until=t+(a.mod==='trap'?6:4.5);a.cast=t;sound('shield')
 }
 a.next=t+a.period;return true
}
export function divert(m,shots,sound){
 const a=m.echo;if(!a.decoy)return;
 if(m.elapsed>=a.until){a.decoy=null;return}
 for(const s of shots){
  if(!s.foe||s.claimed||s.diverted||!s.flight||s.flight.lost||s.eta<.32)continue;
  if(a.spent>=(a.mod==='trap'?6:3))break;
  a.spent++;a.diverted++;s.diverted=true;
  s.to=s.flight.to=a.decoy;s.flight.station=s.flight.side=0;
  if(a.spent===1){
   if(!a.source.dead)identify(m,7,'反查',sound);
   else{a.reveal=m.elapsed+7;m.lock=a.boss;sound('sonar')}
  }
 }
}
export function scaleEcho(m,e,kind,sound,fx,damage){
 const a=m.echo,now=m.elapsed;
 if(e===a.boss&&!a.source.dead)return 0;
 if(e!==objective(m))return 1;
 if(!visible(m)&&!a.source.dead)return .075;
 const marked=visible(m);
 if(!marked)return 1;
 // Two types of player-directed impacts open a coordinated strike window.
 if(kind&&now>=a.quietEnd){
  if(a.chain&&a.chain!==kind&&a.burst>now){
   a.chain=null;a.burst=0;a.combos++;a.quietEnd=now+2.6;
   a.reportUntil=now+1.65;e.timer+=2.6;
   sound('catapult');fx.intercept(e.mesh.position.clone().add(new T.Vector3(0,3,0)));
   return 1.4+Math.min(4,70/Math.max(1,damage))
  }
  if(!a.chain||a.burst<=now){a.chain=kind;a.burst=now+3.5}
 }
 return 1.4
}
export function down(m,e){
 const a=m.echo;if(e!==a.source)return;
 a.broken++;a.chain=null;a.burst=0;a.reportUntil=0;m.armor=false;
 if(a.boss){a.boss.mark.classList.remove('armored');m.lock=a.boss;a.reveal=m.elapsed+7;a.boss.timer=2.5;m.riposte=a.boss}
}
export function tickEcho(m,lead,units,shots,sound){
 const a=m.echo;if(m.wait)return;
 divert(m,shots,sound);
 if(!a.source.dead&&!visible(m)&&!lead.submerged){
  const p=lead.mesh.position;
  if(Math.hypot(p.x-a.source.mesh.position.x,p.z-a.source.mesh.position.z)<29)
   identify(m,8,'近距',sound)
 }
}
export function paintEcho(m,units,text){
 const a=m.echo,t=m.elapsed,seen=visible(m),boss=a.source.dead&&a.boss;
 const ready=Math.max(0,a.next-t),sec=ready.toFixed(1)+'s';
 const goal=completed(m)?'已突破 · 舰队转向':a.reportUntil>t?'交叉打击 · 压制 '+(a.quietEnd-t).toFixed(1)+'s':
 boss?'击沉 ABYSS'+(seen?' · '+Math.ceil(a.reveal-t)+'s':' · 装甲已破'):seen?'集火 '+a.source.name+' · '+Math.ceil(a.reveal-t)+'s':
 a.decoy?'诱饵工作中 · 等待来弹':ready?'逼近回波 29m 内辨认':'点扫描 · 或诱饵反查';
 if(a.strike)text('alert','反制齐射 '+a.strike.left.toFixed(1)+'s · '+(a.strike.safe?'已驶离':a.strike.guarded?'屏障生效':'驶离红圈或开屏障'));
 text('goal',goal);text('objective',a.phase);text('stars','0'+m.wave+'/03');
 const chain=a.burst>t&&seen?'换'+(a.chain==='gun'?'导弹':'舰炮')+'连击 '+(a.burst-t).toFixed(1)+'s':boss?'母舰反击':seen?a.kind+'锁定':'剩余 '+Math.ceil(Math.max(0,a.deadline-t))+'s';
 text('progress',chain+'　引开 '+a.diverted+'　连击 '+a.combos);
 text('enemyPlan',a.strike?'反向定位　·　齐射准备':m.wave>1?'敌方可反查扫描坐标':m.strategy.title+(seen?'　·　源舰已识别':'　·　源舰伪装中'));
 document.getElementById('goalBar').style.width=100*(m.wave-1+(completed(m)?1:boss?.52:seen?.25:0))/3+'%';
 const box=document.getElementById('spectrum');box.style.setProperty('--stock',(ready?100-100*ready/a.period:100)+'%');
 for(let i=0;i<2;i++){
  const b=box.children[i];b.disabled=ready>0||!!m.wait;
  const str=ready?sec:i?'引开来弹':'锁定增伤';
  if(b.lastChild.textContent!==str)b.lastChild.textContent=str;
 }
 for(const e of units){
  if(e.dead||e.jet)continue;
  const primary=e===objective(m)&&(seen||boss),unknown=e!==a.boss&&!seen;
  e.mark.classList.toggle('radioTarget',!!primary);
  e.mark.classList.toggle('radioGhost',!!unknown);
  const str=primary?(boss?'ABYSS':'◆ 源舰'):e===a.boss?'装甲舰':seen?'掩护舰':e.name;
  const label=e.flash>0&&e.loss>=1?str+' −'+Math.round(e.loss):str;
  if(e.mark.firstChild.textContent!==label)e.mark.firstChild.textContent=label
 }
}
export function debrief(m,won,modal,retry,home,sound,store){
 const a=m.echo;
 const stars=won?1+Number(a.combos>=3)+Number(m.hp>=m.max*.6&&m.elapsed<95):0;
 let best=0,saved=true;
 try{
  const k='bluewater-echo-score-v1';best=Number(store.getItem(k))||0;
  const score=won?Math.max(0,3000+Math.ceil(m.hp/m.max*700)+a.combos*115+a.diverted*55-Math.round(m.elapsed)*13):0;
  a.score=score;if(score>best)store.setItem(k,String(best=score))
 }catch{saved=false}
 if(won)sound('win');
 const advice=m.elapsed>=a.deadline?'信号源已经逃离。扫描后交替使用舰炮和导弹。':'等敌舰射出导弹再放诱饵，反查源舰后立刻开火。';
 modal('ECHO  /  舰队行动报告',won?'突破海峡　'+'★'.repeat(stars)+'☆'.repeat(3-stars):m.reason||'编队失联',
 '<p>'+(won?'最后一座发射器沉入海底，失联的港口重新亮起了灯。':advice)+'</p><p class="hint">击破源舰 '+a.broken+'/3　·　引开 '+a.diverted+' 枚　·　交叉打击 '+a.combos+' 次<br>避开齐射 '+a.evaded+' 次　·　被反制 '+a.penalties+' 次</p><p>'+Math.round(m.elapsed)+' 秒　·　剩余耐久 '+Math.ceil(100*m.hp/m.max)+'%　·　舰历 +'+m.serviceReport.gain+'</p><p>本场 '+(a.score||0)+'　 /　 '+(saved?'最佳 '+best:'存档受限')+'</p><p>三星条件　胜利、交叉打击至少 3 次、95 秒内保留 60% 耐久。</p>',[['再战一次',retry],['返回港口',home]])
}

// From the second line of defence onwards the enemy triangulates the last
// transmission. The mark stays put, so moving away is a genuine alternative.
export function respond(m,lead,dt,fx,boom,sound){
 const a=m.echo,r=a.strike;if(!r)return;
 r.left-=dt;
 const p=lead.mesh.position;
 r.safe=Math.hypot(p.x-r.aim.x,p.z-r.aim.z)>10.4||!!lead.submerged;
 r.guarded=m.shield>0||m.cover>0;
 if(r.left>0)return;
 for(const [x,z] of [[-5,-3],[4,2],[1,-2]]){
  const q=r.aim.clone();q.x+=x;q.z+=z;
  fx.splash(q,1.48);boom(q,.89)
 }
 if(!(r.safe||r.guarded)){
  m.hp=Math.max(0,m.hp-52);m.damageTaken+=52;a.penalties++;
  fx.damage(lead,p.clone().add(new T.Vector3(0,2,0)),1-m.hp/m.max);
  m.report='发射位置中弹 · 耐久 −52'
 }else{a.evaded++;m.report=r.safe?'成功驶离齐射区':'屏障挡下齐射';sound('shield')}
 m.reportTime=2;a.strike=null
}
