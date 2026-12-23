// Phase state belongs to this sortie. Only the debrief commits a chapter to the book.
const chapters={
 rescue:{names:['接回引航员','暗礁伏击','切断追兵'],waves:[['pc','pc'],['ff','jet','pc'],['dd','ff','jet']],goal:'先靠近救生艇，再清除追兵。中途可绕行救起另一艘小艇。'},
 raid:{names:['切断假信号','拦截通信舰','冲出封锁'],waves:[['ff','dd','pc'],['dd','jet','ff','pc'],['jet','dd','jet','ff']],goal:'亲自下令打击橙色雷达站，驶入东侧密钥区。突破通信舰的封锁，再从西侧撤离。'},
 escort:{names:['接应渡轮','穿越伏击圈','最后一班船'],waves:[['pc','jet','ff'],['dd','jet','pc','jet'],['ff','dd','jet','jet']],goal:'护送 LYRA 渡轮通过三次伏击。靠近渡轮 22 米内可分担伤害。优先用防空拦截来弹。'},
 relayRun:{names:['东段静听','夺回频率','西段译码'],waves:[['dd','pc','jet'],['cg','ff','jet','pc'],['ff','dd','jet','pc']],goal:'依次接收东西两段密钥。中途可主动突袭干扰舰，或牺牲一轮导弹绕过封锁。'},
 evac:{names:['点亮东灯','驰援船队','领渡出海','最后的信标'],waves:[['dd','jet','ff'],['cg','jet','ff'],['dd','jet','jet','pc'],['jet','dd','cg','jet']],goal:'摧毁引导站并接通东灯。保护 LYRA 穿越伏击，启动西灯，压制干扰舰并引渡船队。'},
 crown:{names:['撕开前哨','争夺制空权','摧毁中继站','深渊决战'],waves:[['ff','pc','jet'],['dd','jet','cg'],['ff','jet','dd'],['ff','cv','dd','jet']],goal:'击溃前哨和机群，摧毁中继站。决战时先清理母舰护卫，留一轮防空应对反击。'}
};
const calls={
 rescue:['雾里的第二艘小艇','引航员认出了妹妹的救生衣。小艇在东侧浅滩，追兵也正在逼近。','绕行救人','靠近小艇接回 18 人，再清除伏击。引航员会标出末段雷区。','抢占出口','放弃小艇。提前部署炮阵，后续舰炮伤害提高 30%。'],
 raid:['最后一次发报','通信舰要把密钥副本送回母舰。渔船把船灯排成一列，在西侧指路。','掩护渔船','击沉标记的通信舰并接应 24 人。末段敌机将晚到 5 秒。','强攻电台','集中摧毁通信舰，放弃渔船。立刻补满导弹，导弹装填加快 25%。'],
 escort:['渡轮右舷失火','北辰请求靠帮转移乘客。救援队只能出动一次。','靠帮转移','靠近 LYRA 并伴航 4 秒转移 32 人。装甲救援艇将修复渡轮 60 点耐久。','加派空中护卫','僚机立即改为截击，防空装填加快 30%。无法转移额外乘客。'],
 relayRun:['电波暴露了舰队','水道尽头有一艘电子干扰舰。追踪它就会暴露位置。','突袭干扰舰','击沉干扰舰并接应电台的 16 名船员。末段获得防空支援。','静默绕行','牺牲一轮导弹，穿越南方暗礁。开火会暴露 4 秒并暂停采集。仅防空与屏障可保持静默。'],
 evac:['有人掉队了','风暴把两艘救生艇吹离船队。北辰还能维持航向，但防空阵地出现了空缺。','返回搜救','绕行南侧救回 40 人，清除第二波。渡轮航行期间需要你的防空掩护。','护住大船','放弃两艘小艇。修复 LYRA 80 点耐久，敌军第一轮射击延后 4 秒。'],
 crown:['灯火还是鱼雷','海上医院发来最后的坐标。腾出飞行甲板，或让轰炸机带弹出发。','接回伤员','到达医院船救回 28 人，清除第二波。指挥官能量恢复至满。','全力出击','放弃转运。飞行队冷却减少 25%，末段母舰耐久减少 20%。']
};
const seats={rescue:18,raid:24,escort:32,relayRun:16,evac:40,crown:28};
export function operation(a){
 const p=chapters[a.kind];
 return Object.assign(a,{...p,waves:p.waves.map(w=>[...w]),total:p.waves.flat().length,order:-1,extra:0,saved:0,manualStops:0,disarmed:0,protected:0})
}
export function decision(m,modal,resume){
 const a=m.voyage,[title,line,left,detail,right,trade]=calls[a.kind];
 const choose=n=>{
  if(a.order!==-1)return;
  a.order=n;a.orderName=n?right:left;
  if(n){
   if(a.kind==='rescue')m.gun*=1.30;
   if(a.kind==='raid'){m.mag=2;m.reload=0;m.cool[1]*=.75}
   if(a.kind==='escort'){m.ops.orderWing(2);m.aaCycle*=.70}
   if(a.kind==='relayRun'){m.mag=Math.min(1,m.mag);m.reload=m.cool[1]+5}
   if(a.kind==='evac')m.convoy.hp=Math.min(m.convoy.max,m.convoy.hp+80);
   if(a.kind==='crown'){m.cool[2]*=.75;m.cool[3]*=.75}
  }
  resume()
 };
 modal('舰桥决策　/　海上时间已暂停',title,'<div class="fork"><p>'+line+'</p><section><b>01　'+left+'</b>'+detail+'</section><section><b>02　'+right+'</b>'+trade+'</section><small>舰队 '+Math.ceil(m.hp)+' / '+m.max+'　·　防空弹 '+m.aa+' / 2'+(m.convoy?'　·　LYRA '+Math.ceil(m.convoy.hp)+' HP':'')+'</small></div>',[[left,()=>choose(0)],[right,()=>choose(1)]])
}
export function definePhase(m){
 const a=m.voyage,w=m.wave,k=a.kind;
 a.takeover=false;a.prompted=false;a.assisted=false;a.approachAt=null;a.told=false;a.started=m.elapsed;a.done=false;a.zone=null;a.hold=0;a.jammer=null;a.storm=null;a.surge=0;
 a.next=m.elapsed+(w===1?10:5.5+Math.random()*3);
 a.label=a.names[w-1];a.duration=3;
 a.exit=false;a.blocked=false;a.silent=k==="relayRun"&&w===2&&a.order===1;a.exposed=0;
 m.rigRequired=(w===1&&(k==='raid'||k==='evac'))||(w===3&&k==='crown');
 m.salvoTimer=m.rigRequired?7:m.level&&k==='crown'?9:Infinity;
 if(m.rigRequired){m.site.hp=m.site.max=m.level?145:105;m.site.name='引导站';m.site.mark.firstChild.textContent='引导站'}
 function zone(x,z,label,escape=true){a.zone={x,z,label,tender:w===1&&k==='rescue'||w===2&&a.order===0&&k!=='escort'};a.exit=escape}
 if(w===1){
  if(k==='rescue')zone(-21,1,'救生艇',false);
  if(k==='raid')zone(35,-21,'密钥');
  if(k==='relayRun'||k==='evac')zone(26,1,k==='evac'?'东引航灯':'东浮标')
 }
 if(w===2){
  if(!a.order){
   const [x,z,label]=({rescue:[30,-8,'小艇'],raid:[-33,8,'渔船'],escort:[0,0,'伴航'],relayRun:[-19,-8,'电台'],evac:[-18,23,'救生艇'],crown:[26,4,'医院船']})[k];
   zone(x,z,label,k==='raid'||k==='relayRun');
   if(k==='escort')a.duration=4
  }else if(k==='relayRun'){zone(-34,31,'南方暗礁');a.duration=5}
  if((k==='raid'||k==='relayRun')&&!(k==='relayRun'&&a.order===1)){a.blocked=true;a.exit=true}
 }
 if(w===3){
  if(k==='raid')zone(-38,20,'撤离点');
  if(k==='relayRun'||k==='evac')zone(-25,-21,k==='evac'?'西引航灯':'西浮标')
 }
 if(w===4&&k==='evac'){zone(29,-33,'出海口');a.blocked=true}
 if(k==='relayRun'&&w===3&&a.order===0){m.aa=2;m.reloadAA=0;m.ops.orderWing(2)}
 if(a.order===0&&w===3&&k==='rescue')a.next=Infinity;
 a.deadline=m.elapsed+(m.level?57:80)+(w===m.waves&&k==='crown'?35:0);
 if(m.convoy){a.escorting=false;a.link=0}
}
export function armPhase(m,units){
 const a=m.voyage;if(!a)return;
 if(a.blocked){
  const e=a.jammer=units.find(o=>!o.jet);
  e.name='干扰舰';e.mark.firstChild.textContent=e.name;e.mark.classList.add('jammer');
  e.hp=e.max=Math.round(e.max*1.17);m.lock=e
 }
 for(const e of units){
  if(a.order===0&&a.kind==='raid'&&m.wave===3&&e.jet)e.timer+=5;
  if(a.order===1&&a.kind==='evac')e.timer+=4;
  if(a.order===1&&a.kind==='crown'&&e.v.role==='cv')e.hp=e.max=Math.round(e.max*.8)
 }
}
export function updatePhase(m,lead,dt,notify){
 const a=m.voyage,k=a.kind,p=lead.mesh.position;
 if(a.jammer?.dead)a.blocked=false;
 if(m.convoy){
  const q=m.convoy.mesh.position;
  a.escorting=Math.hypot(q.x-p.x,q.z-p.z)<22&&!lead.submerged;
  if(k==='escort'&&m.wave===2&&a.zone){a.zone.x=q.x-10;a.zone.z=q.z}
 }
 if(m.wait)return;
 if(a.zone&&!a.done&&!a.blocked&&(!m.rigRequired||m.site.dead)){
  const inZone=k==='escort'?a.escorting:Math.hypot(p.x-a.zone.x,p.z-a.zone.z)<9.5&&!lead.submerged;
  if(inZone&&m.elapsed>=a.exposed)a.hold=Math.min(a.duration,a.hold+dt);
  if(a.hold>=a.duration){
   a.done=true;a.captured++;m.pilot=null;
   if(m.wave===2&&!a.order){
    a.extra=seats[k];
    if(k==='escort')m.convoy.hp=Math.min(m.convoy.max,m.convoy.hp+60);
    if(k==='crown')m.energy=100;
    notify('救援成功 · '+a.extra+' 人登舰')
   }else notify(a.zone.label+' · 完成')
  }
 }
}
export function reportStory(m,won){
 const a=m.voyage;
 const aboard=m.convoy?Math.round(120*m.convoy.hp/m.convoy.max):a.kind==='rescue'?1:0;
 a.saved=won?aboard+a.extra:0;

}
export function goal(m){
 const a=m.voyage;
 if(m.rigRequired&&!m.site.dead)return '集火橙色引导站 · 点导弹';
 if(a.blocked)return '先击沉干扰舰 · 锁定集火';
 if(a.silent&&!a.done)return a.exposed>m.elapsed?'暴露 '+(a.exposed-m.elapsed).toFixed(1)+'s · 暂停开火':'静默领航 '+a.hold.toFixed(1)+'/5s · 可防空';
 if(a.zone&&!a.done)return a.zone.label+' · '+(a.hold>0?a.hold.toFixed(1)+' / '+a.duration+'s':'点领航或驶入金圈');
 if(m.armor)return '先清护卫 · 母舰减伤 85%';
 if(m.convoy)return (a.escorting?'伴航掩护':'护住 LYRA')+' · 耐久 '+Math.ceil(100*m.convoy.hp/m.convoy.max)+'%';
 if(m.wait)return '航道已通 · 正在转场';
 return '清除追兵 · 注意来弹'
}

export function breakSilence(m,units){
 const a=m.voyage;if(!a?.silent||a.done)return;
 if(a.exposed<=m.elapsed)for(const e of units)if(!e.dead)e.timer=Math.min(e.timer,1.2+e.index*.87);
 a.exposed=m.elapsed+4
}
