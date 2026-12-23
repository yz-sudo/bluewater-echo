export const skins=[
 ['舰队灰','#93a3b1','#516374','#becdd5'],
 ['极地裂冰','#dcebf0','#36668b','#0e2439'],
 ['沙漠风暴','#dac79d','#9c653b','#584538'],
 ['暗潮','#27556c','#112238','#22ccb6'],
 ['赤焰','#a02c25','#1e2432','#ffb849',2],
 ['北极光','#292455','#1684a2','#77ffdc',7],
 ['深海钴蓝','#1359ac','#0a2139','#f0efcf','shop'],
 ['琥珀航线','#edac36','#242933','#efdbac','shop'],
 ['绯红星云','#281339','#9e2e66','#ffb4a6','shop']
];
export const chiefs=[
 ['VEGA','火力全开','持续 9 秒，伤害提高 40%，舰炮加速冷却。'],
 ['ATLAS','紧急抢修','恢复舰队 30% 耐久并灭火，护航时同时修复 LYRA 25% 耐久。'],
 ['ORION','空域封锁','清除在途敌弹，补满防空弹，并为舰队和运输船提供 7 秒保护。']
];
export const awards=[
 ['初次交锋','首次击毁敌舰或敌机'],['钢铁天幕','单局拦截 3 枚来袭导弹'],
 ['拆除封锁','摧毁一座海上设施 · 解锁赤焰'],['临场决断','首次发动指挥官技能'],
 ['变阵大师','一局内完成三种编队'],['完美护航','LYRA 满耐久抵达并获胜'],
 ['风暴猎手','50 秒内完成群岛风暴'],['破晓勋章','打通三场战役 · 解锁北极光'],
 ['王牌舰队','三场战役累计获得 9 星'],['远征先锋','无尽远征进入第 4 波'],
 ['空中搭档','僚机完成一次集火或拦截'],['深海猎手','在潜航中发射的鱼雷命中目标'],
 ['安全着舰','首个航母打击编队返航'],['满载而归','领取一项每日挑战奖励'],
 ['挺进外海','攻克任意新战区'],['精英指挥','在精英难度下获胜'],
 ['征服风暴','六个标准战区全部三星'],['猎赏先锋','完成本周悬赏']
];
const key='bluewater-eclipse-profile-v1';
export function career(store){
 const data={chief:0,paint:[0,0],earned:[],credits:0,owned:[],daily:null,music:.62,sfx:.86,voice:.94};
 try{
  const saved=JSON.parse(store.getItem(key));
  if(saved&&Array.isArray(saved.earned)){
   data.earned=[...new Set(saved.earned.filter(x=>Number.isInteger(x)&&!!awards[x]))];
   data.credits=Number.isSafeInteger(saved.credits)&&saved.credits>=0?saved.credits:40*data.earned.length;
   data.owned=Array.isArray(saved.owned)?[...new Set(saved.owned.filter(x=>Number.isInteger(x)&&skins[x]?.[4]==='shop'))]:[];
   if(saved.front&&Number.isSafeInteger(saved.front.xp)&&saved.front.xp>=0){
    const {xp,doctrine,level,results,weekly}=saved.front;
    data.front={xp,doctrine:Number.isInteger(doctrine)&&[0,4,10,18,30][doctrine]<=xp?doctrine:0,level:level===1?1:0,results:{},weekly:Number.isInteger(weekly)?weekly:-1};
    for(const [key,r] of Object.entries(results||{})){
     if(/^[4-9]-[01]$/.test(key)&&[r?.best,r?.score,r?.wins,r?.stars].every(v=>Number.isFinite(v)&&v>=0)&&r.stars<=3)data.front.results[key]=r
    }
   }
   if(saved.daily?.counts&&Array.isArray(saved.daily.paid))data.daily=saved.daily;
   for(const k of ['music','sfx','voice'])if(Number.isFinite(saved[k]))data[k]=Math.max(0,Math.min(1,saved[k]));
   if(Number.isInteger(saved.chief)&&chiefs[saved.chief])data.chief=saved.chief;
   data.paint=data.paint.map((_,i)=>{const id=saved.paint?.[i];return Number.isInteger(id)&&skins[id]&&available(id)?id:0})
  }
 }catch{}
 function available(i){if(skins[i][4]==='shop')return data.owned.includes(i);return skins[i][4]===undefined||data.earned.includes(skins[i][4])}
 function save(){try{store.setItem(key,JSON.stringify(data));return true}catch{return false}}
 function earn(i){if(data.earned.includes(i))return false;data.earned.push(i);data.credits+=40;save();return true}
 return {data,save,available,earn}
}
export function prepare(m,profile){
 Object.assign(m,{chief:profile.chief,energy:100,fury:0,cover:0,commands:0,formations:1})
}
export function tickChief(m,dt){
 m.fury=Math.max(0,m.fury-dt);m.cover=Math.max(0,m.cover-dt);
 m.energy=Math.min(100,m.energy+dt*2.45);
 if(m.fury>0){m.cd[0]=Math.max(0,m.cd[0]-dt*.77);m.heat=Math.max(0,m.heat-dt*17)}
 if(m.formed)m.formations|=1<<m.order
}
export function command(m,party,shots,scene,fx){
 if(m.energy<100)return false;
 if(m.chief===0)m.fury=9;
 if(m.chief===1){
  if(m.hp>=m.max&&(!m.convoy||m.convoy.hp>=m.convoy.max)&&!party.some(f=>f.scars?.some(r=>r.ttl>0)))return false;
  m.hp=Math.min(m.max,m.hp+m.max*.30);party.forEach(fx.cool);
  if(m.convoy){const c=m.convoy;c.hp=Math.min(c.max,c.hp+c.max*.25);fx.cool(c)}
 }
 if(m.chief===2){
  m.cover=7;m.aa=2;m.aaLock=m.reloadAA=0;
  for(let i=shots.length-1;i>=0;i--){
   const s=shots[i];if(!s.foe||!s.flight)continue;
   fx.intercept(s.mesh.position);scene.remove(s.mesh);shots.splice(i,1);m.stops++
  }
 }
 m.energy=0;m.commands++;return true
}
