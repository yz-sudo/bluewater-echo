import {shop,progressBook} from './expedition.js';
import {directives} from './airgroup.js';
import {skins} from './career.js';
import {$,ico} from './ui.js';

export function bridge(book,modal,award,sound,toast,home,selectKit,mix,unlock){
 const ledger=progressBook(book),p=book.data;
 let dailyDate='',nextCheck=0;
 function refresh(){
  const day=ledger.today();
  $('market').textContent='成就商店　◆ '+p.credits;
  const available=day.tasks.filter(t=>!day.paid.includes(t.key)&&day.counts[t.key]>=t.count).length;
  $('daily').textContent='每日挑战'+(available?'　'+available+' 可领':'');
  $('daily').classList.toggle('litUp',!!available)
 }
 function tick(t){
  if(t<nextCheck)return;nextCheck=t+2000;
  const date=ledger.today().key;
  if(date!==dailyDate){dailyDate=date;refresh();if(!$('shade').hidden&&$('paneltitle').textContent==='每日挑战')daily()}
 }
 function progress(key,n=1){
  const done=ledger.add(key,n);
  if(done){refresh();toast('挑战达成 · '+done.title+'　回港领奖')}
 }
 function daily(){
  const d=ledger.today();dailyDate=d.key;
  modal('DAILY   /   '+d.key,'每日挑战','<p>所有战斗自动累计进度。每天本地时间零点更换任务，请在刷新前领取。</p><div class="board">'+d.tasks.map(({key,count,reward,title})=>{
   const v=d.counts[key]||0,paid=d.paid.includes(key);
   return '<div><section><b>'+title+'</b><small>'+v+' / '+count+'　·　◆ '+reward+'</small><i style="--value:'+100*v/count+'%"></i></section><button data-claim="'+key+'" '+(paid||v<count?'disabled':'')+'>'+(paid?'已领':v<count?'进行中':'领取')+'</button></div>'
  }).join('')+'</div>',[['返回整备'],['成就商店',market]]);
  for(let b of $('body').querySelectorAll('[data-claim]'))b.onclick=()=>{
   if(ledger.claim(b.dataset.claim)){award(13);sound('cash');refresh()}daily()
  }
 }
 function market(){
  modal('EXCHANGE   /   ◆ '+p.credits,'成就商店','<p>每项新成就奖励 40 功勋，也可完成每日挑战获取。兑换后在「舰船涂装」中为两艘舰船分别装备。</p><div class="board">'+Object.entries(shop).map(([id,cost])=>{
   const [name,a,b,c]=skins[id],owned=book.available(+id);
   return '<div><em style="background:linear-gradient(123deg,'+a+' 40%,'+b+' 40% 71%,'+c+' 71%)"></em><section><b>'+name+'</b><small>◆ '+cost+'</small></section><button data-buy="'+id+'" '+(owned||p.credits<cost?'disabled':'')+'>'+(owned?'已拥有':p.credits<cost?'差 '+(cost-p.credits):'兑换')+'</button></div>'
  }).join('')+'</div>',[['返回整备'],['每日挑战',daily],['舰船涂装',()=>$('paint').click()]]);
  for(let b of $('body').querySelectorAll('[data-buy]'))b.onclick=()=>{
   if(ledger.buy(+b.dataset.buy)){sound('cash');refresh();market()}
  }
 }
 function audio(){
  unlock();
  modal('ORIGINAL SCORE   /   UNDERTOW','声音与配乐','<p>《逆潮》随港湾、交战、危急和潜航切换声部。三个电台各有一组提示音。静音时仍可阅读完整电文。</p>'+['music','sfx','voice'].map((k,i)=>'<label class="level">'+['动态配乐','战斗音效','电台提示音'][i]+'<input type="range" data-level="'+k+'" min="0" max="100" value="'+Math.round(p[k]*100)+'"><b>'+Math.round(p[k]*100)+'%</b></label>').join(''),[['完成'],[mix()?'开启声音':'全部静音',()=>{const muted=mix(true);$('sound').innerHTML=ico(muted?'off':'on');$('sound').title=muted?'已静音':'声音与配乐'}]]);
  for(let r of $('body').querySelectorAll('input')){
   r.oninput=()=>{p[r.dataset.level]=+r.value/100;r.nextElementSibling.textContent=r.value+'%';mix(false,true)};
   r.onchange=()=>{book.save();sound('sonar')}
  }
 }
 $('joint').onclick=()=>{selectKit(5);home();sound();toast('航潜编队就绪 · H 舰载机 / B 下潜 / T 鱼雷')};
 $('sound').onclick=audio;$('daily').onclick=daily;$('market').onclick=market;
 refresh();return {progress,refresh,tick}
}
export const opKeys={KeyJ:'aiOrder',KeyH:'launchDeck',KeyB:'dive',KeyT:'torp',KeyU:'under'};
export function opsHUD(o,lock){
 const sec=v=>v>0?v.toFixed(1)+'s':'就绪';
 function show(id,value,active=false,disabled=false){
  const b=$(id);b.hidden=!value;if(!value)return;
  b.classList.toggle('litUp',active);b.disabled=disabled;
  if(b.lastChild.textContent!==value)b.lastChild.textContent=value
 }
 show('aiOrder',directives[o.order]+(o.order&&o.wingCD>0?' '+sec(o.wingCD):''),o.order>0);
 show('launchDeck',o.cv&&(o.air.length?(o.flightTime<4.4?'出击 ':'返航 ')+sec(10.7-o.flightTime):o.service?'整备 '+sec(o.service):'弹射起飞'),o.air.length>0,!!(o.air.length||o.service||!lock));
 show('dive',o.sub&&((o.diving?'上浮 ':o.depth?'上浮中 ':'下潜 ')+Math.ceil(o.airLeft)+'s'),o.diving,!o.diving&&o.airLeft<4);
 show('torp',o.sub&&(o.reload?sec(o.reload):lock?.jet?'需水面目标':o.sub.submerged?'潜射双雷':'双雷齐射'),o.sub?.submerged,!!(o.reload||lock?.jet||!lock));
 show('under',o.sub?.submerged&&(o.deepCam?'返回海面':'水下视角'),o.deepCam)
}
