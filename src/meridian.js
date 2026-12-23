import {operation,definePhase,goal,updatePhase} from './crossing.js';
// Story checkpoints and ship-specific refits are deliberately separate from the old medals.
export const endings=[
 ['万家灯火','北辰的孩子们把舷窗上的手电排成一条线。海峡另一端，失联的渔船一艘接一艘亮灯回应。'],
 ['守灯人','引航员在沉没的母舰旁点亮航灯。直到最后一艘渡轮靠岸，他才把旧灯塔的钥匙交给你。'],
 ['无名航线','你把解密后的坐标发给了每一艘船。海图上多了一条没有名字的航线，救生艇的呼号却再没响起。'],
 ['长夜尽头','母舰的天线落进海里，黑潮失去指挥。风筝把那段没有得到回应的求救录音，留在了舰桥。']
];
export const fits=[['复合装甲','编队耐久 +8%'],['速射炮架','舰炮冷却 −12%'],['拦截阵列','防空装填时间 −16%']];
const key='bluewater-polaris-v1';
export const hullKey=v=>v.id||v.role+'-'+v.name;
export function fleetBook(store){
 const data={part:0,path:-1,signal:-1,history:[],ships:{},clears:0,sorties:0};
 const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const bit=n=>[0,1].includes(n)?n:-1;
 for(const source of [key,'bluewater-meridian-v1']){
  try{
   const v=JSON.parse(store.getItem(source));
   if(!v||typeof v.ships!=='object'||!v.ships||Array.isArray(v.ships)||!Array.isArray(v.history))continue;
   data.history=[...new Set(v.history.filter(n=>[0,1,2,3].includes(n)))];
   data.path=bit(v.path);data.signal=bit(v.signal);
   data.part=[0,1,2,3].includes(v.part)&&data.path>=0?v.part:0;
   if(data.part===3&&data.signal<0)data.part=2;
   data.elite=v.elite===true;
   data.explored=Math.min(5,count(v.explored));
   data.clears=count(v.clears);data.sorties=count(v.sorties);
   data.log=Array.isArray(v.log)?v.log.slice(0,data.part).map(x=>({
    saved:count(x?.saved),defense:count(x?.defense),time:Number.isFinite(x?.time)?x.time:0,
    choice:typeof x?.choice==='string'?x.choice:''
   })):[];
   data.best={};
   for(const i of data.history)if(v.best?.[i]!=null)data.best[i]=count(v.best[i]);
   data.ships=Object.create(null);
   for(const [id,r] of Object.entries(v.ships)){
    if(!r||typeof r!=='object')continue;
    data.ships[id]={xp:count(r.xp),wins:count(r.wins),sorties:count(r.sorties),record:count(r.record),fit:[0,1,2].includes(r.fit)?r.fit:-1}
   }
   break
  }catch{}
 }
 let saved=true;
 const save=()=>{try{store.setItem(key,JSON.stringify(data));saved=true}catch{saved=false}return saved};
 function ship(v){return data.ships[hullKey(v)]??={xp:0,wins:0,sorties:0,fit:-1,record:0}}
 const rank=r=>Math.min(8,1+Math.floor(Math.sqrt(r.xp/35)));
 function equip(v,i){
  const r=ship(v);if(!fits[i]||rank(r)<2+i)return false;
  r.fit=i;save();return true
 }
 function apply(m,vs){
  let hull=0;
  for(const v of vs.slice(0,2)){
   const r=ship(v);hull+=.012*(rank(r)-1)+(r.fit===0?.08:0);
   if(r.fit===1)m.cool[0]*=.88;
   if(r.fit===2)m.aaCycle*=.84
  }
  m.max=m.hp=Math.round(m.max*(1+hull))
 }
 function settle(m,won,vs){
  if(m.serviceReport)return m.serviceReport;
  const gain=Math.min(100,Math.round(m.kills*3+m.stops+(won?36+(m.voyage&&m.level?20:0):0)+(m.voyage?.supplied?10:0)+(won&&m.voyage?.extra?12:0)));
  const up=[];
  for(const v of new Map(vs.slice(0,2).map(v=>[hullKey(v),v])).values()){
   const r=ship(v),old=rank(r);r.xp+=gain;r.sorties++;if(won)r.wins++;
   r.record=Math.max(r.record,m.kills);
   if(rank(r)>old)up.push(v.name+'  Lv.'+rank(r))
  }
  data.sorties++;
  const a=m.voyage;
  if(won&&a&&data.part===a.part){
   data.log??=[];data.log[a.part]={choice:a.orderName,saved:a.saved,time:m.elapsed,defense:a.manualStops};
   data.part++;
   if(data.part===3){
    const n=2*a.path+a.signal;if(!data.history.includes(n))data.history.push(n);data.clears++;
    const saved=data.log.reduce((sum,x)=>sum+(x?.saved||0),0);data.best??={};data.best[n]=Math.max(saved,data.best[n]||0)
   }
  }
  save();return m.serviceReport={gain,up}
 }
 function choose(n){if(![0,1].includes(n))return;if(!data.part)data.path=n;else if(data.part===2)data.signal=n;save()}
 function replay(){data.log=[];data.part=0;data.path=data.signal=-1;save()}
 return {data,save,ship,rank,apply,settle,equip,choose,replay,get saved(){return saved}}
}
export function episode({part,path,signal}){
 const rescue=path===0,open=signal===0;
 const base={part,path,signal,captured:0,hold:0,drop:null,supplied:false,done:false,warn:0,storm:null,stormCount:0};
 const lore=part===0?[
  ['失联海峡','接回引航员','沙洲深处，有人在用手电打出一串求救信号。救他，下一程就要为满载乘客的北辰护航。',4,'rescue'],
  ['失联海峡','截断假信号','一座伪装成灯塔的发射站正在篡改航标。趁它发报时截获密钥，就能潜入风暴内侧。',4,'raid']
 ][path]:part===1?[
  ['北辰渡口','为 LYRA 护航','引航员找到了藏在冰雾后的渡轮。甲板上挤满乘客，船长只问了一句，能跟紧你们吗？',5,'escort'],
  ['静默水道','打捞航线密钥','风筝在雷雨里找到两段航线。把它们拼起来，就能找到黑潮用来封锁海峡的母舰。',6,'relayRun']
 ][path]:[
  ['破晓航线','全频广播','你打开了所有频道。避难船正在涌来，追兵也听见了你。让他们跟着你的尾迹走。',8,'evac'],
  ['深渊之眼','猎杀旗舰','最后一次通话后，全舰关闭航灯。只有把深渊号留在外海，灯塔才能重新亮起。',9,'crown']
 ][signal];
 const [name,title,intro,stage,kind]=lore;
 return operation({...base,name,title,intro,stage,kind})
}
export function waveObjective(m){if(m.voyage)definePhase(m)}
export function status(m){
 const a=m.voyage;
 if(!a)return '';
 if(a.kind==='patrol')return !a.zone?'航图完成 · 可继续自由航行':a.zone.label+' · 驻留 '+a.hold.toFixed(1)+'/3s';
 return goal(m)
}
export function tickVoyage(m,ship,dt,notify,blast){
 const a=m.voyage;if(!a)return;
 const p=ship.mesh.position,t=m.elapsed,dist=o=>Math.hypot(p.x-o.x,p.z-o.z);
 if(!a.supplied&&!a.drop&&t>6){
  a.drop={x:a.path===0?24:-27,z:8};notify('青色补给箱 · 拾取可维修、补充导弹')
 }
 if(a.drop&&dist(a.drop)<8){
  a.drop=null;a.supplied=true;m.hp=Math.min(m.max,m.hp+52);m.mag=2;m.reload=0;m.aa=2;m.reloadAA=0;
  notify('海上补给 · 耐久 +52，弹药补满，舰历 +10')
 }
 if(!a.storm&&t>=a.next&&!m.wait){
  const x=Math.max(-42,Math.min(42,p.x+(Math.random()-.5)*8)),z=p.z;
  a.storm={x,z,ttl:4.5,drift:(Math.random()-.5)*1.6};a.stormCount++;
  notify('红圈内有漂雷 · 驶离或开启屏障')
 }
 if(a.storm)a.storm.x+=(a.storm.drift||0)*dt;
 if(a.storm&&(a.storm.ttl-=dt)<=0){
  const h=a.storm,inside=dist(h)<10&&!ship.submerged&&!m.shield&&!m.cover;
  blast(h,inside);if(inside){m.hp=Math.max(0,m.hp-34);m.damageTaken+=34;notify('漂雷命中 · 耐久 −34')}else notify('避开漂雷');
  a.storm=null;a.next=t+10+Math.random()*6
 }
 updatePhase(m,ship,dt,notify)
}

// A safe sailing area shared with the combat world. The tour is optional.
export const ports=[
 [-44,-66,'西礁灯塔','旧灯塔的值班表上，最后一个签名属于引航员。'],
 [61,-43,'雾角','浮标下压着一张返航票，日期就在明天。'],
 [48,54,'观潮台','船员说，黎明时能看见北辰号满舷的灯火。'],
 [-33,61,'南锚地','海鸥追逐旧航迹，电台里传出一段失真的圆舞曲。'],
 [0,0,'归航线','你拼好了海峡的航图。这里始终有人为晚归的船留灯。']
];
export function patrol(book){
 const idx=book.data.explored||0;
 const zone=i=>i>=ports.length?null:{x:ports[i][0],z:ports[i][1],label:ports[i][2]};
 return {name:'自由航行',title:'灯塔巡游',goal:'自由操舰，或点击金色航标探访五处航点。没有敌军和时限。',kind:'patrol',hold:0,zone:zone(idx),index:idx,done:false,
  step(m,dt,notify){
   const o=this.zone,h=m.helm;
   if(!o)return;
   if(Math.hypot(o.x-h.x,o.z-h.z)<9.5)this.hold+=dt;
   if(this.hold>=3){
    notify(ports[this.index][3]);this.index++;this.hold=0;this.zone=zone(this.index);m.pilot=null;
    book.data.explored=this.index;book.save()
   }
  }}
}
