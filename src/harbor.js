import {$,esc,ico,pad} from './ui.js'
import {episode,endings,fits} from './meridian.js'
export const dockUI=`<div id="harbor" hidden>
<div class="identity"><span><i></i>NORTH ATLANTIC　 /　 64° 08′ N</span><div>逆潮回声</div><small>E C H O   S T R A I T</small></div>
<div class="keel"><div id="logline"></div><h2 id="chapterName"></h2><p id="radioLine"></p>
<button id="cruise">${ico("view")} 自由航行</button><button id="hunt"><span>猎影海峡</span><em>特别行动　 /　 03</em>${ico("start")}</button><button id="story">进入战役 ${ico('start')}</button><div class="docklinks"><button id="yard">${ico('anchor')} 舰队养成</button><button id="legacy">${ico('guard')} 编队与经典战役</button></div></div>
</div>`;
export const helmUI=`<div id="stick" aria-label="拖动操舰"><div id="nub"></div></div><button id="pilot" hidden></button><button id="way" hidden></button><button id="sight" title="G · 切换舰炮手动瞄准">${ico('gun')} 手瞄</button><div id="pin" hidden>＋</div><div id="aimHint" hidden></div><button id="cmd">战术</button><span id="heading"></span>`;
const chart=(p,path,signal)=>{
 const pts=[[33,64],[168,27],[168,100],[317,27],[317,100]];
 const lines=[[0,1],[0,2],[1,3],[2,3],[1,4],[2,4]];
 return `<svg class="seachart" viewBox="0 0 350 126" aria-label="三幕航路"><defs><pattern id="gridlines" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M0 23V0H23" stroke="#76c9db" opacity=".2" fill="none"/></pattern></defs><path fill="#0c3042" d="M0 0H350V126H0Z"/><path d="M0 21l11 5 16-6 15 5 22-20 25 7 20-12H0ZM0 126V97l21-3 16 9 18-4 12 6 6 11 28 10ZM350 47l-26 10-28-5-11 8 3 13 19 3 17-6 26 9ZM197 0l17 12 2 13 6 3 15-21 29 2 11-9ZM177 126l26-18 13 2 8-14 16 13 10 17" fill="#457478" stroke="#6ba09a"/><path fill="url(#gridlines)" d="M0 0H350V126H0Z"/>${lines.map(([a,b])=>`<path d="M${pts[a]} L${pts[b]}" fill="none" stroke="${(a===0?path===b-1:path===a-1&&signal===b-3)?'#ffda8c':'#a4d8e1'}" stroke-dasharray="${a===0&&b===path+1?'none':'4 4'}" stroke-width="1.6"/>`).join('')}${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" fill="${i===0||i===path+1||signal>=0&&i===signal+3?'#ffdb83':'#6ccccb'}" stroke="#fff"/><text x="${x}" y="${y+(i===3||i===1?-11:18)}" font-size="11" text-anchor="middle" fill="white">${['失联','北辰渡口','静默水道','广播','猎杀'][i]}</text>`).join('')}</svg>`
}
export function campaign(book,modal,team,thumb,start,home,open,sound){
 const d=book.data;
 const show=(i=0)=>{
  const v=team()[i],r=book.ship(v),lv=book.rank(r),limit=lv*lv*35,min=(lv-1)**2*35;
  modal('SHIPYARD　/　'+(i?'护航舰':'旗舰'),'舰队养成',`<div class="shipcard"><img src="${thumb(v,i)}"><div><b>${esc(v.name)}</b><br>Lv.${lv}　${lv===8?'满级':r.xp+' / '+limit+' XP'}<div class="meter"><i style="width:${lv===8?100:100*(r.xp-min)/(limit-min)}%;background:#ffdb89"></i></div>${r.sorties} 次出击 · ${r.wins} 胜</div></div><p>两舰共享每场获得的经验。每升一级，编队耐久增加 1.2%。每艘舰可装备一项改装，可免费更换。</p>${fits.map(([n,s],j)=>`<button class="fit ${j===r.fit?'picked':''}" ${lv<2+j?'disabled':''}><b>${n}</b>　${s}<span>${lv<2+j?'Lv.'+(2+j):r.fit===j?'已装配':'装配'}</span></button>`).join('')}${book.saved?'':'<p>当前浏览器限制存档，进度仅本次有效。</p>'}`,[['完成',open],[i?'查看旗舰':'查看护航舰',()=>show(1-i)],['更换编队',home]]);
  document.querySelectorAll('.fit').forEach((b,j)=>b.onclick=()=>{if(book.equip(v,j)){sound();show(i)}})
 }
 function render(){
  $('logline').textContent=d.part===3?'EPILOGUE　/　结局 '+d.history.length+' / 4':'CHAPTER '+pad(d.part+1)+'　/　第三舰队';
  $('chapterName').textContent=d.part===3?endings[d.path*2+d.signal][0]:['失联海峡',d.path?'静默水道':'北辰渡口','最后的广播'][d.part];
  $('radioLine').textContent=d.part===3?'航程已结束。重返海峡，保留舰历和所有改装。':['灯塔熄灭前，两个频道同时传来求救声。',d.path?'潜入风暴内侧，打捞失落的航线密钥。':'引航员找到了渡轮，船上还有人等着回家。','一次通话的时间。为船队引航，或让母舰沉默。'][d.part];
  $('story').innerHTML=(d.part===3?'航海档案':d.part?'继续航程':'进入战役')+ico('start')
 }
 function archive(){
  modal('LOGBOOK　/　'+d.history.length+' OF 4','航海档案',endings.map(([name,desc],i)=>d.history.includes(i)?'<p><b>'+name+'</b>　'+(d.best?.[i]!=null?'最佳救援 '+d.best[i]+' 人 · ':'')+desc+'</p>':'<p>◇　未发现　·　'+(i<2?'救援':'截获')+' → '+(i%2?'猎杀':'广播')+'</p>').join('')+'<p>新航程会保留舰历、改装和已发现的结局。</p>',[['重返海峡',()=>{book.replay();open();select()}],['返回港口',open]])
 }
 function select(){
  if(d.part===3)return archive();
  const intro=d.part===0?'“这里是北辰……有人听到吗？” 同一频率上，还有一座发射站在模仿求救声。你只能先去一个地方。':'“指挥官，电台还能维持一分钟。” 广播航线能救下更多人，也会让整片海域知道你们的位置。';
  const choose=n=>{book.choose(n);brief()};
  if(d.part===1)return brief();
  modal('CHAPTER '+pad(d.part+1)+'　/　航线决策',d.part?'最后的广播':'熄灭的灯塔',chart(d.part,d.path,d.signal)+'<p>'+intro+'</p><p class="hint">'+(d.part?'全频广播 → 引航突围　·　猎杀母舰 → 舰队决战':'救起引航员 → 护送渡轮　·　截获密钥 → 潜入水道')+'</p>',[[d.part?'全频广播':'救起引航员',()=>choose(0)],[d.part?'猎杀母舰':'截获密钥',()=>choose(1)],['返回',open]])
 }
 function brief(){
  const a=episode(d);
  const ally=a.part!==2?'':a.path?'风筝已破解敌台，每波交战开始时敌军首轮开火延后 3 秒。':'引航员带来维修队，编队额外增加 45 点耐久。';
  const extra=ally?'<p>'+ally+'</p>':'';
  const grade='<button id="grade" class="fit">难度　'+(d.elite?'精英 · 对手增强，胜利额外 +20 XP':'标准 · 点击切换精英')+'</button>';
  modal('CHAPTER '+pad(d.part+1)+'　/　'+a.name,a.title,'<p>'+a.intro+'</p><p class="hint">'+a.goal+'</p>'+extra+grade+'<p>点领航驶入金圈，拖摇杆或用 WASD 接管。护航舰不打引导站和干扰舰，点导弹集火。来弹时点防空。第一阶段后自动暂停供你决策。</p>',[['出击',()=>start(true)],...(d.part===1?[]:[['更改决策',select]]),['返回港口',open]]);
  $('grade').onclick=()=>{d.elite=!d.elite;book.save();brief()}
 }
 function end(m,won){
  const a=m.voyage,n=a.path*2+a.signal,final=won&&a.part===2;
  if(won)sound('win');
  const {gain,up}=m.serviceReport;
  const totals=(d.log||[]).reduce((n,x)=>n+(x?.saved||0),0);
  const action='<div class="recap"><b>'+(a.orderName||'未抵达决策点')+'</b>　'+(won?'本章救回 '+a.saved+' 人':'本章未完成')+'<br>手动拦截 '+a.manualStops+' 枚'+(m.convoy?'　为渡轮分担 '+a.protected+' 点伤害':'')+(final?'<br>本航程共救回 '+totals+' 人　·　该结局最佳 '+d.best[n]+' 人':'')+'</div>';
  const desc=!won&&m.rigRequired&&!m.site.dead?'护航舰只压制敌军。锁定橙色引导站，亲自指挥导弹或空袭。':!won&&a.blocked?'优先锁定金色边框的干扰舰，用导弹与突击队集火。':!won&&m.reason==='错过接应窗口'?'点领航驶入金圈，等待进度填满。离开会暂停进度。':final?endings[n][1]:won?(a.part===1?'黑潮母舰已进入射程。下一次开机，我们必须决定最后一分钟留给谁。':a.path?'收到加密航图。下一站，静默水道。':'引航员获救。北辰号刚刚发来了坐标。'):m.reason==='运输船沉没'?'保持护卫编队，优先拦截飞向渡轮的导弹。':'驶出红圈或提前开启屏障。青色补给箱可修复 52 点耐久。';
  modal('AFTER ACTION　/　'+a.name,final?endings[n][0]:won?'任务完成':m.reason||'舰队失去战斗力',`<p>${desc}</p>${action}<p>击毁 ${m.kills}　防空拦截 ${m.stops}　用时 ${Math.round(m.elapsed)} 秒</p><p class="hint">两舰各获 +${gain} XP　${esc(up.join(' · '))}</p>${book.saved?'':'<p>浏览器限制存储，当前进度仅本次有效。</p>'}`,[[won?final?'查看结局':'下一章':'重新出击',won?()=>{open();select()}:()=>start(true)],['舰队养成',()=>{open();show()}],['返回港口',open]])
 }
 $('story').onclick=select;$('yard').onclick=()=>show();$('legacy').onclick=home;
 return {render,end}
}
