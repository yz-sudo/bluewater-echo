// The symbols in each row are the order of battle, not real-world platforms.
const roles={p:'pc',d:'dd',f:'ff',a:'jet',c:'cg',v:'cv'};
const zones=[
 ['破雾海峡','截断敌方通讯，逐波摧毁引导设施。','破袭','舰队耐久 ≥ 55%','140 秒内清场','clear','pfd adfp fcad dfcv',140],
 ['北极航道','掩护 LYRA 通过五道封锁线。','护航','LYRA 耐久 ≥ 60%','拦截 7 次或运输船无损','escort','pafd afad dcfp fada cfvad',0],
 ['珊瑚走廊','遵循航标指令，在指定航道完成信号采集。','夺控','舰队耐久 ≥ 60%','180 秒内清场','relay','ppdf dafa cpdf adfc dcvfa',180],
 ['雷雨锋面','限时 210 秒，击穿六波混合空袭。','竞速','155 秒内清场','拦截 10 次或全程无伤','rush','apaf dfad adaca fdca aacdf dvaaf',155],
 ['寂静堡垒','摧毁全部六座海上设施，夺回外海。','攻坚','舰队耐久 ≥ 55%','235 秒内清场','clear','fpdc dcaf afvdp ddafc facda acvfd',235],
 ['永夜王座','穿越七道防线，击沉黑潮母舰群。','总攻','舰队耐久 ≥ 50%','270 秒内清场','crown','afdp pdcaf davfa cfada fvdca dcacd facvda',270]
];
export const fronts=zones.map(([name,intro,label,a,b,kind,lines,par],i)=>{
 const waves=lines.split(' ').map(line=>[...line].map(c=>roles[c]));
 return {name,kind,waves,par,op:[name,intro,label,a,b],total:waves.flat().length,stage:i+4}
});
export const route=[0,1,2,4,5,6,7,8,9,3];
export const opNumber=stage=>stage===3?'∞':String(route.indexOf(stage)+1).padStart(2,'0');
export const chapter=stage=>fronts[stage-4];
export const doctrines=[
 ['标准补给',0,'每次换防修复 28 点耐久。'],
 ['迅击联队',4,'飞行队冷却缩短 18%，换防仅修复 14 点。'],
 ['舰队工坊',10,'换防修复 46 点耐久，舰炮冷却延长 12%。'],
 ['重装弹药',18,'全队伤害提升 14%，防空装填延长 20%。'],
 ['猎潜战群',30,'僚机与鱼雷冷却缩短 30%，导弹装填延长 15%。']
];
export function weekInfo(date=new Date()){
 const day=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000);
 const id=Math.floor((day+3)/7);
 const index=(id+Math.floor(id/6))%3;
 return {id,stage:4+id%6,modifier:['急袭','坚甲','风暴'][index],index}
}
export function service(book){
 const data=book.data,p=data.front||(data.front={xp:0,doctrine:0,level:0,results:{},weekly:-1});
 function record(stage,level=p.level){return p.results[stage+'-'+level]||{stars:0,best:0,score:0,wins:0}}
 function stars(level){return fronts.reduce((s,f)=>s+record(f.stage,level).stars,0)}
 function grade(m){
  const sec=m.clearTime??m.elapsed,ratio=m.hp/m.max,f=m.front;
  if(f.kind==='escort')return [m.convoy.hp>=m.convoy.max*.6,m.stops>=7||m.convoy.hp===m.convoy.max];
  if(f.kind==='rush')return [sec<=f.par,m.stops>=10||!m.damageTaken];
  return [ratio>=(f.kind==='crown'?.5:f.kind==='relay'?.60:.55),sec<=f.par]
 }
 function settle(m,won){
  if(m.settled)return m.settled;
  const level=m.level,stage=m.front.stage,prior=record(stage,level),sec=m.clearTime??m.elapsed;
  const stars=won?1+grade(m).filter(Boolean).length:0;
  const xp=won?m.waves+stars+level*3:Math.max(0,m.wave-1);
  const score=Math.round((100*m.kills+80*m.razed+37*m.stops+400*m.hp/m.max+stars*480+Math.max(0,300-sec)*4)*(level?1.5:1));
  let pay=Math.max(0,stars-prior.stars)*(level?30:20);
  const week=weekInfo(),bonus=won&&m.contract&&week.id===m.contract.id&&p.weekly!==week.id;
  if(bonus){p.weekly=week.id;pay+=120}
  const old=p.xp;p.xp+=xp;
  const unlocked=doctrines.filter(d=>old<d[1]&&p.xp>=d[1]).map(d=>d[0]);
  if(won)p.results[stage+'-'+level]={stars:Math.max(stars,prior.stars),best:prior.best?Math.min(prior.best,sec):sec,score:Math.max(score,prior.score),wins:prior.wins+1};
  data.credits+=pay;book.save();
  return m.settled={score,stars,xp,pay,bonus,unlocked,record:won&&score>prior.score}
 }
 return {p,record,grade,settle,stars}
}
export function beginFront(m,stage,service,contract){
 m.front=chapter(stage);m.advanced=!!m.front||stage===3;
 if(!m.advanced)return;
 m.history={air:0,rockets:0,shields:0,turns:0};
 m.level=m.front?service.p.level:0;
 m.contract=contract&&m.front&&weekInfo().stage===stage?weekInfo():null;
 m.razed=0;m.captured=0;m.refit=28;m.doctrine=m.front?service.p.doctrine:0;
 m.timerLimit=m.front?.kind==='rush'?210:Infinity;
 if(m.front)m.waves=m.front.waves.length;
 if(m.doctrine===1){m.cool[2]*=.82;m.cool[3]*=.82;m.refit=14}
 if(m.doctrine===2){m.cool[0]*=1.12;m.refit=46}
 if(m.doctrine===3){m.power*=1.14;m.aaCycle*=1.20}
 if(m.doctrine===4)m.cool[1]*=1.15;
}
export function briefing(front){
 return {clear:'每一波都要击毁橙色设施和全部敌军。设施会引导齐射，提前摧毁能解除威胁。',escort:'LYRA 随每一波向下一段航线推进。护卫阵型和僚机截击能分担防空，屏障只保护军舰。',relay:'按 A / D 或点击机动按钮移入指定航道并驻留 4 秒。雷达上有青色目标圈。离开会暂停进度，采集完成后可自由机动。',rush:'整场计时 210 秒。空袭频繁，尽早打掉敌机或用 E 迎击。换防计时，补给选择时暂停。',crown:'敌方航母有护卫减伤，先清除非航母目标。护卫全灭后旗舰会倒计时反击。抢先击沉它，或在来弹前开启屏障。'}[front.kind]
}
export function deploy(m,wave){
 if(!m.advanced)return;
 const h=m.history,plans=['侧翼包抄','交叉突击','分批齐射','编队抢修','防空掩护'];
 let next=(m.wave-1+(m.front?.stage||0)+Math.floor(Math.random()*3))%5;
 if(h.air>=2&&wave.includes('ff'))next=4;
 else if(h.turns>1||h.shields)next=2;
 else if(h.rockets>1)next=0;
 if(next===m.lastPlan)next=(next+1)%5;
 if((next===3||next===4)&&!wave.includes('ff'))next=wave.includes('jet')?1:2;
 if(next===1&&!wave.includes('jet'))next=0;
 if(next===m.lastPlan)next=next===0?2:0;
 m.lastPlan=next;m.history={air:0,rockets:0,shields:0,turns:0};
 m.strategy={id:next,title:plans[next],time:0,repair:6,guard:3.5};
 m.scout=m.front?.kind==='relay'?{x:[-16,0,16,-16,16][m.wave-1],hold:0}:null;
 m.rigRequired=m.front?.kind==='clear';m.escortStart=m.elapsed;
 if(m.front&&(m.front.kind==='clear'||m.front.kind==='crown'||m.level))m.salvoTimer=5.6;
 m.report=plans[next]+' · '+['留意两翼来袭','敌机掠袭后转向','错峰来弹，保留防空','优先摧毁 WRAITH 护卫','WRAITH 会削弱空袭'][next];m.reportTime=4
}
export function positionEnemy(m,e,dt){
 const plan=m.strategy,t=plan.time,p=e.mesh.position;
 const side=e.x<0?-1:1;
 const u=t*.24+e.seed,mode=plan.id;
 let x=e.x+Math.sin(u)*(e.jet?10:4),z=e.z+Math.cos(.9*u)*4.1;
 if(mode===0){x+=side*Math.sin(t*.38)*9;z+=Math.min(26,t*2.45)*Math.abs(e.x)/45}
 if(mode===1&&e.jet){x=e.x*.52+side*Math.sin(t*.38)*26;z+=31*(.5-.5*Math.cos(t*.56))}
 if(mode===2)z+=Math.sin(t*.47+e.index*.92)*8;
 if((mode===3||mode===4)&&e.v.role==='ff')z-=7;
 const old=p.x,s=1-Math.exp(-dt*(e.jet?2.8:1.8));
 p.x+=(x-p.x)*s;p.z+=(z-p.z)*s;
 e.mesh.rotation.y=Math.PI+.36+.53*Math.tanh((p.x-old)/Math.max(.001,dt)*.14)
}
export function think(m,party,enemies,dt){
 const a=m.strategy;if(!a)return;
 a.time+=dt;
 const guard=enemies.find(e=>!e.dead&&e.v.role==='ff');
 m.airCover=a.id===4&&!!guard;
 if(a.id===3&&guard&&(a.repair-=dt)<=0){
  const damaged=enemies.filter(e=>!e.dead&&!e.jet&&e!==guard&&e.hp<e.max).sort((x,y)=>x.hp/x.max-y.hp/y.max)[0];
  if(damaged){damaged.hp=Math.min(damaged.max,damaged.hp+19);m.report='WRAITH 抢修 '+damaged.name;m.reportTime=1.7}
  a.repair=6
 }
 const r=m.scout;
 if(r&&r.hold<4&&Math.abs(party[0].mesh.position.x-r.x)<4){
  r.hold=Math.min(4,r.hold+dt);
  if(r.hold===4){m.captured++;m.report='信号采集完成 · 可以自由机动';m.reportTime=2}
 }
}
export function frontGoal(m){
 const f=m.front;
 if(f.kind==='clear')return '破袭设施 '+m.razed+'/'+m.waves+(m.site.dead?' · 已摧毁':' · 锁定橙标');
 if(f.kind==='escort')return 'LYRA '+Math.ceil(m.convoy.hp/m.convoy.max*100)+'% · 航程 '+Math.floor(m.route*100)+'%';
 if(f.kind==='relay'){
  const r=m.scout;
  return r.hold===4?'采集完成 · 清除敌军':(r.x===0?'中央航道':r.x<0?'左侧航道 A':'右侧航道 D')+' · 驻留 '+r.hold.toFixed(1)+'/4s'
 }
 if(f.kind==='rush')return '空域倒计时 '+Math.ceil(Math.max(0,210-m.elapsed))+'s · 击落 '+m.jetKills;
 return m.armor?'先清护卫 · 航母减伤 85%':'突破封锁 '+m.kills+' / '+f.total
}
