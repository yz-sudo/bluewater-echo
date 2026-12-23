// Progress uses local calendar days. UTC here converts calendar fields to an
// ordinal, so a daylight-saving transition does not change the rotation.
const pool=[
 [['kills',4,'击毁 4 个敌方目标'],['kills',6,'击毁 6 个敌方目标'],['rigs',1,'摧毁海上设施']],
 [['stops',2,'成功拦截 2 枚敌弹'],['skills',2,'发动 2 次指挥官技能'],['wins',1,'赢得一场战役']],
 [['sorties',2,'完成 2 次航母编队回收'],['torpedoes',2,'潜射鱼雷命中 2 次'],['wing',3,'僚机完成 3 次攻击或拦截']]
];
export function dateInfo(d=new Date()){
 const day=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
 return {key:[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),
 tasks:pool.map((group,i)=>{const [key,count,title]=group[(day+i+Math.floor(day/(3+i)))%3];return {key,count,title,reward:[45,65,85][i]}})}
}
export function progressBook(book,now=()=>new Date()){
 const data=book.data;
 function today(){
  const date=dateInfo(now());
  if(date.key!==data.daily?.key){
   data.daily={key:date.key,counts:{},paid:[]};book.save()
  }
  return {...date,...data.daily}
 }
 function add(key,n=1){
  const d=today(),task=d.tasks.find(t=>t.key===key);
  if(!task||d.counts[key]>=task.count||n<=0)return;
  d.counts[key]=Math.min(task.count,(d.counts[key]||0)+n);
  book.save();return d.counts[key]===task.count?task:null
 }
 function claim(k){
  const d=today(),task=d.tasks.find(t=>t.key===k);
  if(!task||!(d.counts[k]>=task.count)||d.paid.includes(k))return false;
  d.paid.push(k);data.credits+=task.reward;book.save();return true
 }
 function buy(id){
  const cost=shop[id];
  if(!cost||data.owned.includes(id)||data.credits<cost)return false;
  data.credits-=cost;data.owned.push(id);book.save();return true
 }
 return {today,add,claim,buy}
}
export const shop={6:80,7:140,8:210};
