import {fronts,chapter,opNumber,weekInfo,doctrines,briefing} from './front.js';
import {$} from './ui.js';
export function warroom({svc,modal,persist,select,stage,medal,clock}){
 const p=svc.p,week=weekInfo();
 let id=chapter(stage)?stage:4;
 function open(){
  const f=chapter(id),rec=svc.record(id),earned=svc.stars(p.level);
  const lite=p.level===0;
  const rows=fronts.map(z=>'<button data-zone="'+z.stage+'" class="'+(z.stage===id?'selected':'')+'"><span>'+opNumber(z.stage)+'</span><b>'+z.name+'</b><small>'+z.waves.length+' 波　'+z.op[2]+'</small><em>'+medal(svc.record(z.stage).stars)+'</em></button>').join('');
  const tactics=doctrines.map(([name,need],i)=>'<option value="'+i+'" '+(i===p.doctrine?'selected':'')+(p.xp<need?' disabled':'')+'>'+name+(p.xp<need?' · '+need+' 经验解锁':'')+'</option>').join('');
  const weekly=chapter(week.stage);
  modal('FLEET COMMAND　 /　 '+earned+' ★　·　'+p.xp+' XP','战区航图',
   '<div class="warroom"><div class="warRow"><div><button id="normal" class="'+(lite?'selected':'')+'">标准</button><button id="veteran" class="'+(!lite?'selected':'')+'">精英</button></div><select id="doctrines" aria-label="选择舰队专长">'+tactics+'</select></div>'+
   '<p>'+doctrines[p.doctrine][2]+(lite?'':'　敌人加快攻击，防御更强。')+'</p><div class="frontList">'+rows+'</div>'+
   '<section class="zoneBrief"><b>'+f.name+'　·　'+f.total+' 个目标</b><small>'+(rec.wins?'最佳 '+clock(rec.best)+'　'+rec.score+' 分　'+rec.wins+' 胜':'尚未攻克')+'</small><p>'+briefing(f)+'</p></section>'+
   '<button class="weekly" id="bounty">本周悬赏　'+weekly.name+' / '+week.modifier+'　'+(p.weekly===week.id?'已完成':'◆ 120')+'</button></div>',
   [['编入本关',()=>select(id,false)],['返回整备']]);
  for(const el of $('body').querySelectorAll('[data-zone]'))el.onclick=()=>{id=+el.dataset.zone;open()};
  $('normal').onclick=()=>{p.level=0;persist();open()};
  $('veteran').onclick=()=>{p.level=1;persist();open()};
  $('doctrines').onchange=e=>{const n=+e.target.value;if(doctrines[n]?.[1]<=p.xp)p.doctrine=n;persist();open()};
  $('bounty').onclick=()=>modal('WEEKLY　 /　 '+week.modifier,'本周悬赏',
   '<p>'+weekly.name+'　·　'+weekly.op[1]+'</p><p>'+['敌军齐射间隔缩短 20%。','敌军耐久额外提升 20%。','整场雷暴，能见度降低。'][week.index]+'</p><p>每周一按本地日期轮换。通关时自动结算，标准与精英共享一次悬赏奖励。'+(p.weekly===week.id?'本周已领取。':'本周可得 120 功勋。')+'</p>',
   [['接受悬赏',()=>select(week.stage,true)],['返回航图',open]])
 }
 open()
}
