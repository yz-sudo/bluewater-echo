import * as Echo from './echo.js';
import {horizonFX} from './horizon.js';
import {pacer} from './pacing.js';
import {warmModel} from './detail.js';
import {radio} from './radio.js';
import {fronts,chapter,route,opNumber,service,beginFront,deploy,think,frontGoal,positionEnemy,briefing,weekInfo,doctrines} from './front.js';
import {warroom} from './warroom.js';
import {barrage} from './barrage.js';
import {groupOps} from './airgroup.js';
import {bridge,opKeys,opsHUD} from './bridge.js';
import {station} from './station.js';
import {skins,chiefs,awards,career,prepare,command,tickChief} from './career.js';
import {climate,lights,forecasts} from './climate.js';
import {livery} from './livery.js';
import {vapour} from './vapour.js';
import {radar} from './scope.js';
import {orders,campaigns,progress,merchant,navigate,initCommand,cycleWeapons,cooldown,threats,defend,updateDefense,clearDefense} from './tactics.js';
import {flight,advance,ordnance,deckY} from './flight.js';
import {pyro} from './embers.js';
import {mixer} from './audio.js';
import {airSpec} from './aviation.js';
import {glb} from './export.js';
import * as T from 'three';
import {scene,cam,render,renderer,quality,qualityLevel,adapt,lighting,embers} from './world.js';
import {model} from './models.js';
import {ships,air,make,roles} from './catalog.js';
import {$,esc,ico,ui,pad} from './ui.js';
import {armPhase,decision,reportStory,breakSilence} from './crossing.js';
import {consolePanel,arrange,compact,displayBridge} from './console.js';
import {polarSea} from './polar.js';
import {fleetBook,episode,patrol,ports,status as objectiveStatus,waveObjective,tickVoyage} from './meridian.js';
import {wheel,impactAt} from './helm.js';
import {campaign,dockUI,helmUI} from './harbor.js';
import {beacons} from './beacons.js';
$('ui').innerHTML=ui+dockUI;
$('battle').insertAdjacentHTML('beforeend',helmUI+Echo.echoUI);
$('count').insertAdjacentHTML('afterend','<button id="returnStory">返回主线</button>');
const fleet=fleetBook({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const helm=wheel(scene,cam,()=>match,()=>!!match&&!frozen&&!photo);
const panorama=horizonFX(scene);
const lightsAtSea=beacons(scene),polar=polarSea(scene);
const saga=campaign(fleet,modal,()=>loadout,createThumb,startBattle,home,openHub,sound);
let returnStage=null;
function openHub(){
 if(match||mode!=='home'||!$('home').hidden&&slot>=0)home();
 $('home').hidden=true;$('harbor').hidden=false;document.body.classList.add('atPort');
 angle=-.75;tilt=.111;zoom=1.01;lens=0;spin=false;refreshClimate();saga.render();text('state','第三舰队')
}
$('returnStory').onclick=openHub;
$('cruise').onclick=()=>startBattle('cruise');
$('battle').insertAdjacentHTML('beforeend','<button id="land">返回港口</button>');
$('land').onclick=openHub;

$('cmd').onclick=()=>consolePanel(match,modal,()=>{frozen=false;$('shade').hidden=true;hud()},pause);
const wingtrails=vapour(scene),fx=pyro(scene,cam,embers);
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),TAU=Math.PI*2;
const operations=[...campaigns,...fronts.map(f=>f.op)],coastal=barrage(scene,fx,sound,boom);
let medals=[0,0,0];
try{const record=JSON.parse(localStorage.getItem('bluewater-command-medals'));if(Array.isArray(record)&&record.length===3)medals=record.map(n=>Math.min(3,Math.max(0,n|0)))}catch{}
const medal=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function clock(seconds){return pad(Math.floor(seconds/60))+':'+pad(Math.floor(seconds%60))}
const labels=['旗舰','护航舰','飞行一队','飞行二队'];
const kit=[['S004','S038','A018','A019'],['S015','S052','A021','A251'],['S017','S090','A058','A060'],['S243','S076','A039','A145'],['S001','S023','A001','A002'],['S004','S231','A018','A019']];
let loadout=[],preset=0,stage=0,slot=-1,pick=null,category='',party=[],enemies=[],shots=[],planes=[],flyby=[],mode='home',frozen=false,time=0,angle,tilt,zoom,spin=false,muted=false,ac=null,bus=null,timer,preview=null,held=null,origin=null,match=null,thumbs={},customs=[];
function save(){try{localStorage.setItem('bluewater-command-1',JSON.stringify({customs,ids:loadout.map(d=>[d.name,d.nation]),stage}))}catch{}}
function load(){
 try{
 let obj=JSON.parse(localStorage.getItem('bluewater-command-1'));
 for(let [n,r] of obj.customs)if(roles[r]&&typeof n==='string'){let d=make(n,'自定',r);(d.isShip?ships:air).push(d);customs.push([n,r])}
 loadout=obj.ids.map(([n,c],i)=>(i<2?ships:air).find(d=>d.name===n&&d.nation===c));
 if(loadout.length===4&&loadout.every(Boolean)){stage=clamp(obj.stage|0,0,9);return}
 }catch{}
 selectKit(5)
}
function selectKit(n){preset=n;loadout=kit[n].map((s,i)=>(i<2?ships:air).find(v=>v.id===s));save()}
function text(id,v){const el=$(id);if(el.textContent!==v)el.textContent=v}
function toast(s){clearTimeout(timer);text('toast',s);timer=setTimeout(()=>text('toast',''),1750)}
function unlock(){
 if(muted)return;
 try{
  ac??=new AudioContext();bus??=mixer(ac);bus.levels(profile.music,profile.sfx,profile.voice);
  if(ac.state==='suspended')ac.resume().catch(()=>{});
 }catch{}
}
function sound(kind='select',p,level=1){
 if(muted||!bus)return;
 let pan=0;if(p)pan=p.clone().project(cam).x;
 bus.play(kind,Number.isFinite(pan)?pan:0,level)
}
function modal(tag,title,html,opts){
 helm.release();
 $('ui').classList.toggle('commandOpen',tag==='战术指挥');
 if(photo){if(origin)({angle,tilt,zoom,lens}=origin);photo=false;$('ui').classList.remove('clean')}
 frozen=true;$('shade').hidden=false;text('paneltag',tag);text('paneltitle',title);$('body').innerHTML=html;$('body').scrollTop=0;$('options').replaceChildren();
 opts.forEach(([title,fn],i)=>{let b=document.createElement('button');b.textContent=title;b.className=i?'':'gold';b.onclick=()=>{sound();$('shade').hidden=true;frozen=false;fn?.()};$('options').appendChild(b)});
 const sh=$('shade');sh.setAttribute('role','dialog');sh.setAttribute('aria-modal','true');sh.setAttribute('aria-labelledby','paneltitle');
 $('paneltitle').setAttribute('tabindex','-1');$('paneltitle').focus({preventScroll:true})
}
function guide(){
 modal('COMMAND  /  FIELD MANUAL','舰队指挥手册','<p><b>自由航行</b>　摇杆或 WASD 控制航向，松开减速，X 停止领航。点金色航标自动驶入。G 或手瞄切换舰炮模式，点海面设定落点，命中伤害提高 65%。再点一次恢复锁定。战术菜单可调整阵型。</p><p><b>战区航图</b>　六个战区可直接出击。中途选择补给，结算时按完成的波次获得经验。F 查看实测帧率，图层按钮切换流畅与电影画质。</p><p><b>航潜编队</b>　J 切换僚机伴飞、集火、截击。H 弹射两架舰载机，着舰后自动整备。B 潜航 12 秒，避开本艇来弹，T 向水面目标发射双雷，潜射伤害更高。U 进入水下视角。旗舰潜航时不能用舰炮和导弹。</p><p><b>指挥 R</b>　能量满时发动技能。点橙色设施标志或雷达菱形，再开火摧毁。雷达站延缓敌军开火，燃料站爆炸会波及附近敌人。</p><p><b>编队 Q</b>　护卫会自动拦截导弹，横列提高护航舰射速，前锋让全队增伤 22%。换阵后要等护航舰抵达阵位。</p><p><b>雷达</b>　点红色舰艇、飞机或场景标记锁敌，Tab 切换。青色代表友军，金色菱标指示运输船，白色线段是己方弹迹。</p><p><b>开火</b>　1 舰炮，过热后降至 28% 才能再开火。2 导弹有两轮储备，依次装填。3 / 4 派出飞行队，支援机和直升机可灭火维修。</p><p><b>防空</b>　按 E 或 6 发射防空弹，一次可迎击两枚来袭导弹。没有来袭导弹时可打击敌机。5 开启舰队屏障。A / D 横移闪避。运输船需要防空掩护。</p><p><b>镜头</b>　V 切换机位，战斗中第 4 次切到破浪。C 跟拍，P 观景，L 切换时段，点太阳设天气，空格暂停。点左上任务名查看勋章条件。</p>',[['明白']])
}
function huntBrief(during=false){
 const opts=during?[['继续作战']]:[['进入海峡',()=>startBattle('hunt')],['返回港口',openHub]];
 modal('SPECIAL OPERATION   /   03 海域','猎影海峡',
 '<p>三支舰队发出同一段求救信号。每波找出并击沉一艘发信源舰即可突围，最后一波还要击沉母舰。</p>'+
 '<div class="intel"><section><b>扫描　Z</b>立即锁定源舰 6 秒，伤害提高 40%。暴露位置会招来齐射。</section><section><b>诱饵　X</b>敌军发射时布放，4.5 秒内引走 3 枚导弹，反查源舰 7 秒。</section></div>'+
 '<p class="hint">两键共用 9 秒充能。逼近源舰 29 米也能识别它。锁定期间让两种武器在 3.5 秒内先后命中，可打断敌军火力。</p>',opts)
}
$('ui').insertAdjacentHTML('beforeend','<div id="cutBars"><b id="shotLabel"></b><button id="skipShot">跳过 ›</button></div>');
function skipShot(){if(!match?.echo?.cut||frozen)return;match.echo.cut=null;match.wait=.02;document.body.classList.remove('killcam')}
$('skipShot').onclick=skipShot;
$('hunt').onclick=()=>huntBrief();
function useArray(i){
 if(!match?.echo||frozen||photo)return;
 if(Echo.order(match,i,party[0],enemies,sound)){
  if(match.wave===1&&match.elapsed<1.9)toast(i?'诱饵已布放 · 等待来弹':'源舰已锁定 · 舰炮与导弹交叉打击');
  else if(match.echo.strike){clearTimeout(timer);text('toast','')}
  hud();scope(match,party,enemies,shots,planes,true)
 }
}
$('sweep').onclick=()=>useArray(0);$('bait').onclick=()=>useArray(1);
function missionBrief(){
 if(match?.echo&&!frozen)return huntBrief(true);
 if(match?.cruise&&!frozen){
  const n=match.voyage.index;
  return modal('FREE SAIL　/　'+n+' OF 5','灯塔巡游','<p>'+match.voyage.goal+'</p>'+ports.map(([x,z,name,desc],i)=>'<p><b>'+name+'</b>　'+(i<n?desc:'尚未抵达')+'</p>').join(''),[['继续航行'],['重走航线',()=>{fleet.data.explored=0;fleet.save();startBattle('cruise')}],['返回港口',openHub]])
 }
 if(match?.voyage&&!frozen){const a=match.voyage;return modal(a.name,a.title,'<p>'+a.goal+'</p><p>点击金色航标自动领航。青色补给可维修，红色漂雷区会在倒计时后引爆。手瞄模式下点击海面设置落点，舰炮命中伤害提高 65%。</p>',[['继续作战']])}
 if(frozen)return;
 const op=operations[stage],active=!!match;
 const info=chapter(stage)?briefing(chapter(stage))+'　'+(svc.p.level?'精英':'标准')+' · '+doctrines[svc.p.doctrine][0]+(contract?' · 悬赏 '+weekInfo().modifier:''):['LYRA 正常航程 36 秒，清场后会加速驶离。它有独立的耐久，舰队屏障无法覆盖它。用护卫编队和手动防空保护航线。','战斗计时包含第一波后的换防时间。在倒计时结束前清除两波敌军。防空弹也能打击 RAVEN。第二波注意红色齐射区，可横移、开屏障或先摧毁引导设施。','橙色设施会引导定点齐射。摧毁设施可以中断引导，也可按 A / D 横移或按 5 打开屏障。最后一波先击毁 ABYSS 的两名护卫。护卫存活时，旗舰受到的伤害降低 85%。','每一波结束时选择修复、强化火力或缩短冷却。敌方耐久与火力逐波提升。'][stage];
 const list=stage===3?'':'<div class="criteria">'+['完成主要任务',op[3],op[4]].map((v,i)=>'<div>★　'+v+'</div>').join('')+'</div>';
 modal('OP. '+opNumber(stage)+'   /   '+op[2],op[0],'<p>'+op[1]+'</p><p>'+info+'</p>'+(!active?'<div class="aircheck"><span>CH 07　破晓电台</span><button data-track="0">▶ 开场</button>'+(starsAt(stage)||stage===3?'<button data-track="1">▶ 战中</button><button data-track="2">▶ 结局</button>':'')+'</div>':'')+list+(active?'<p>本局防空拦截 '+match.stops+' 次　·　用时 '+clock(match.elapsed)+'</p>':stage!==3?'<p>最佳记录　'+medal(starsAt(stage))+'</p>':''),active?[['返回战斗']]:[['开始作战',startBattle],['返回整备',()=>comms.stop()]])
 for(const b of $('body').querySelectorAll('[data-track]'))b.onclick=()=>{unlock();comms.play(stage,+b.dataset.track,true)}
}
$('briefing').onclick=$('missionInfo').onclick=missionBrief;
$('guide').onclick=guide;
let quietSky=window.matchMedia?.("(prefers-reduced-motion: reduce)").matches??false,phase=0,skyMode=0,weatherStage=-1,epoch=0,conditions=climate(0,0);
const logbook=career({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const profile=logbook.data,earnedQueue=[],svc=service(logbook);
const comms=radio(()=>muted?null:bus,profile);
let contract=false;
function starsAt(i){return chapter(i)?svc.record(i).stars:medals[i]||0}
function selectFront(i,weekly=false){
 stage=i;contract=weekly;brief();sound();toast((weekly?'本周悬赏 · ':'')+operations[i][0]+' 已就绪')
}
function mapMenu(){
 if(match||photo)return;
 warroom({svc,modal,persist,select:selectFront,stage,medal,clock})
}
$('fronts').onclick=mapMenu;
const port=bridge(logbook,modal,award,sound,toast,home,selectKit,(toggle,adjust)=>{
 if(toggle){muted=!muted;if(!muted)unlock();bus?.mute(muted)}
 if(adjust)bus?.levels(profile.music,profile.sfx,profile.voice);
 return muted
},unlock);
function groupEvent(key){
 port.progress(key);award({wing:10,torpedoes:11,sorties:12}[key])
}
for(const id of Object.values(opKeys))$(id).onclick=()=>{
 if(frozen||!match||photo)return;
 const ops=match.ops;
 if(id==='aiOrder')ops.orderWing((ops.order+1)%3);
 if(id==='launchDeck'&&ops.launchSquad(target()))breakSilence(match,enemies);
 if(id==='dive')ops.dive();
 if(id==='torp'){const prior=ops.fish.length;ops.torpedo(target());if(prior<ops.fish.length)breakSilence(match,enemies)}
 if(id==='under'&&ops.sub?.submerged){
  ops.deepCam=!ops.deepCam;chase=false;$('chase').classList.remove('active');sound('sonar')
 }
 hud()
};
let badgeEnd=0;
function award(i,silent=false){
 if(!logbook.earn(i))return;
 if(!silent){earnedQueue.push(i);if(match)match.newBadges?.push(i)}
 displayProfile()
}
function campaignAwards(silent=false){
 if(medals.every(v=>v>0))award(7,silent);
 if(medals.every(v=>v===3))award(8,silent)
}
function displayProfile(){
 port.refresh();
 text('honors','成就  '+profile.earned.length+'/'+awards.length);
 text('leader','指挥官  '+chiefs[profile.chief][0]);
}
function dispatchBadge(){
 if(earnedQueue.length&&time>=badgeEnd){
  const i=earnedQueue.shift();text('awarded','✦　成就解锁　'+awards[i][0]+'　◆ +40');badgeEnd=time+2.45
 }
 $('awarded').hidden=photo||time>=badgeEnd
}
function refreshClimate(){
 const previous=conditions;
 conditions=climate(stage,time-epoch,phase||(!$("harbor").hidden?3:0),!$("harbor").hidden&&!skyMode?1:match?.contract?.index===2?4:skyMode);
 if(!$('harbor').hidden&&!phase&&!skyMode){
  conditions.night=.21;conditions.day=0;conditions.h=18.55;conditions.label='18:33'
 }
 if(match?.voyage&&!skyMode){
  const a=match.voyage;
  const skyIndex=match.cruise?0:a.part===0?0:a.part===1?(a.path?7:5):a.signal?9:0;
  conditions=climate(skyIndex,(time-epoch)*(match.cruise?.57:1),phase);
  conditions.fog*=.54
 }
 if(match?.echo&&!skyMode&&!phase){
  const u=match.elapsed;
  conditions=climate(0,u*.18,3,1);
  const mist=.16+.12*Math.sin(u*.08);
  conditions.fog=mist*.32;conditions.mood=.16+.19*Math.min(1,u/35);conditions.night=.13+.25*Math.min(1,u/75);
  conditions.label='18:'+String(Math.floor(6+u*.23)).padStart(2,'0')
 }
 conditions.port=!$('harbor').hidden;conditions.battle=!!match;
 if(quietSky)conditions.flash=0;
 if(!frozen&&previous.flash<.41&&conditions.flash>=.41)sound('thunder',null,.55);
 text('meteo',conditions.label+'  ·  '+forecasts[conditions.weather]);
 $('light').classList.toggle('moon',conditions.night>.5);
 $('light').title='L · '+lights[phase]+'　'+conditions.label+'　'+forecasts[conditions.weather]+' · 设置昼夜和天气'
}
function missionSky(){
 if(weatherStage!==stage){weatherStage=stage;epoch=time}
 refreshClimate()
}
function nextLight(){
 phase=(phase+1)%lights.length;refreshClimate();toast('光照 · '+lights[phase])
}
function weatherMenu(){
 if(frozen)return;
 const list=(items,idx,kind)=>items.map((n,i)=>'<button class="'+(idx===i?'chosen':'')+'" data-'+kind+'="'+i+'">'+n+'</button>').join('');
 modal('WEATHER   /   '+conditions.label,'海域气象','<p>时段　·　自动模式下 120 秒为一天</p><div class="switches">'+list(lights,phase,'phase')+'</div><p>天气　·　自动模式每 24 秒变换</p><div class="switches">'+list(['自动',...forecasts],skyMode,'sky')+'</div><p>可单独锁定时段或天气。战斗暂停时，环境时间也会暂停。</p><button id="flashSetting">'+(quietSky?'开启雷光和雷声':'关闭雷光和雷声')+'</button>',[['返回'],['恢复自动',()=>{phase=skyMode=0;refreshClimate()}]]);
 $('flashSetting').onclick=()=>{quietSky=!quietSky;text('flashSetting',quietSky?'开启雷光和雷声':'关闭雷光和雷声');refreshClimate()};
 for(const b of $('body').querySelectorAll('.switches button'))b.onclick=()=>{
  if('phase' in b.dataset)phase=+b.dataset.phase;else skyMode=+b.dataset.sky;
  for(const o of b.parentElement.children)o.classList.toggle('chosen',o===b);
  refreshClimate();text('paneltag','WEATHER   /   '+conditions.label+'  ·  '+forecasts[conditions.weather]);sound()
 }
}
$('meteo').onclick=$('light').onclick=weatherMenu;displayProfile();campaignAwards(true);
function persist(){if(!logbook.save())toast('浏览器限制存储，本次选择仅在当前会话有效')}
$('honors').onclick=()=>{
 modal('SERVICE RECORD  /  '+profile.earned.length+' · '+awards.length,'舰队成就','<div class="awards">'+awards.map(([name,desc],i)=>'<div class="'+(profile.earned.includes(i)?'earned':'')+'"><strong>'+(profile.earned.includes(i)?'✦':'◇')+'</strong><div><b>'+name+'</b><small>'+desc+'</small></div></div>').join('')+'</div>',[['返回整备']])
};
$('leader').onclick=()=>{
 modal('COMMANDERS  /  R','选择指挥官','<p>开战时指挥能量全满，之后随时间及击毁目标恢复。</p><div class="chiefs">'+chiefs.map(([name,skill,desc],i)=>'<button class="'+(i===profile.chief?'chosen':'')+'"><b>'+name+'　·　'+skill+'</b><small>'+desc+'</small></button>').join('')+'</div>',[['返回整备']]);
 [...$('body').querySelectorAll('button')].forEach((b,i)=>b.onclick=()=>{profile.chief=i;persist();displayProfile();$('options').firstChild.click();toast(chiefs[i][0]+' 已就任')})
};

function workshop(i){
 lens=0;
 $('paints').innerHTML=skins.map(([name,a,b,c],k)=>'<button class="'+(profile.paint[i]===k?'chosen':'')+'" style="--swatch:linear-gradient(120deg,'+a+' 35%,'+b+' 35% 73%,'+c+' 73%)"><i></i>'+name+(logbook.available(k)?'':' ◇')+'</button>').join('');
 [...$('paints').children].forEach((b,k)=>b.onclick=()=>{
  if(!logbook.available(k)){text('paintHelp',skins[k][4]==='shop'?'前往成就商店兑换此涂装':awards[skins[k][4]][1]);return}
  profile.paint[i]=k;livery(party[i].mesh,k);persist();sound();workshop(i)
 });
 text('paintHelp',labels[i]+'　/　'+loadout[i].name+'　·　已应用 '+skins[profile.paint[i]][0]);
 [...$('hulls').children].forEach((b,j)=>b.classList.toggle('chosen',i===j));
 for(let j=0;j<2;j++){party[j].mesh.visible=j===i;party[j].mesh.position.set(0,0,0)}
 party[i].mesh.scale.setScalar(46/loadout[i].length);party[i].length=46;
 angle=-1.12;tilt=.119;zoom=1.05
}
$('paint').onclick=()=>{
 $('home').hidden=true;$('atelier').hidden=false;
 flyby.forEach(f=>f.mesh.visible=false);workshop(0)
};
$('donePaint').onclick=()=>{home();sound()};
[...$('hulls').children].forEach((b,i)=>b.onclick=()=>workshop(i));
function ability(){
 if(!match||photo||frozen||match.energy<100)return;
 if(!command(match,party,shots,scene,fx)){toast('全队完好，保留抢修能量');return}
 award(3);port.progress('skills');sound('shield');match.report=chiefs[match.chief][1]+' 已发动';match.reportTime=2.6;
 $('battle').animate([{boxShadow:'inset 0 0 76px #5dfff985'},{boxShadow:'inset 0 0 0 transparent'}],{duration:720});
 hud()
}
$('ability').onclick=ability;
function rigTarget(){
 if(!match||frozen||photo||match.site.dead||(!match.rigRequired&&!enemies.some(e=>!e.dead)))return;
 match.lock=match.site;angle=0;sound();match.report=match.site.type?'引爆后冲击敌舰':'摧毁后延迟敌方开火 6 秒';match.reportTime=2.2
}
function sites(m){
 if(m.site){scene.remove(m.site.mesh);m.site.mark.remove();fx.release(m.site)}
 m.site=station(scene,stage+m.wave-1,innerWidth<760);marker(m.site);
 m.site.mark.classList.add('site');m.site.mark.onclick=rigTarget;
 m.site.mark.title=m.site.type?'引爆燃料站，损伤附近敌舰':'摧毁雷达站，延迟敌军下一轮开火 6 秒'
}
function breakSite(e){
 if(match.advanced)match.razed++;port.progress('rigs');
 e.dead=e.mark.hidden=true;e.collapse();
 boom(e.mesh.position.clone().add(V(0,5,0)),1.53);
 match.report=e.type?'燃料站殉爆 · 附近敌军受损':'雷达瘫痪 · 敌方开火延迟 6 秒';match.reportTime=3;
 match.energy=Math.min(100,match.energy+16);award(2);
 for(let unit of enemies)if(!unit.dead){
  if(!e.type)unit.timer+=6;
  else if(unit.mesh.position.distanceTo(e.mesh.position)<77)hit(unit,38)
 }
 target()
}
let chase=false,kick=0,photo=false;
function togglePhoto(){
 if(frozen)return;helm.release();
 if(!photo){origin={angle,tilt,zoom,lens};if(slot>=0&&!pick.isShip){tilt=.345;angle=-.935;zoom=.83}}
 else if(origin){({angle,tilt,zoom,lens}=origin);origin=null}
 photo=!photo;
 $('ui').classList.toggle('clean',photo);
 if(photo)toast('观景模式 · 按 P 或双击画面返回');else text('toast','')
}
let fpsTime=0,fpsFrames=0;
function changeQuality(){
 const enabled=quality();document.body.classList.toggle('fastRender',!enabled);$('quality').classList.toggle('lite',!enabled);toast(enabled?'电影画质 · 高分辨率反射':'流畅模式 · 目标 60 FPS')
}
$('quality').onclick=changeQuality;document.body.classList.toggle('fastRender',!qualityLevel());
$('quality').classList.toggle('lite',!qualityLevel());
$('photo').onclick=togglePhoto;
$('view').ondblclick=()=>{if(photo)togglePhoto()};
function follow(){
 if(match?.ops)match.ops.deepCam=false;
 chase=!chase;$('chase').classList.toggle('active',chase);
 toast(chase?'追踪镜头开启 · 发射导弹或派出飞机':'已关闭追踪镜头')
}
$('chase').onclick=follow;$('full').onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>toast('请使用浏览器全屏功能'))};
let lens=0;
function nextLens(){
 if(frozen)return;
 if(match){
  match.ops.deepCam=false;lens=(lens+1)%5;if(match.cruise&&lens===3)lens=4;
  chase=false;$('chase').classList.remove('active');
  const names=['编队','旗舰','护航','目标','破浪'];
  $('battleLens').textContent=names[lens];
  $('battleLens').classList.toggle('active',lens!==0);
  [angle,tilt,zoom]=[[0,.229,1],[-.48,.165,1],[.621,.192,1],[-.934,.185,1],[-2.315,.048,1.017]][lens];
  toast(names[lens]+'视角 · 拖动环视');return
 }
 lens=(lens+1)%5;
 const plane=slot>=0&&!pick.isShip;
 const sets=plane?[
  [-.76,.205,.9,'机首'],[-1.43,.136,.69,'侧飞'],[2.62,.247,.718,'尾喷口'],[-.338,1.286,.831,'翼面'],[-.96,.283,.459,'座舱']
 ]:[
  [-.796,.123,1,'编队'],[-.584,.038,.9,'掠海'],[2.654,.224,.964,'舰艉'],[-.943,.887,.935,'俯瞰'],[1.063,.193,.514,'上层建筑']
 ];
 let name;[angle,tilt,zoom,name]=sets[lens];toast('镜头 0'+(lens+1)+' · '+name)
}
$('battleLens').onclick=$('lens').onclick=nextLens;
function reset(){lens=0;$('battleLens').textContent='编队';$('battleLens').classList.remove('active');angle=mode==='home'?-.796:0;tilt=mode==='home'?.123:.229;zoom=1;spin=false}
$('resetcam').onclick=reset;
function brief(){
 missionSky();
 text('briefing',stage===3?'查看远征规则　›':medal(starsAt(stage))+'　任务简报　›');
 text('title',operations[stage][0]);text('desc',operations[stage][1]+(stage===3?'  纪录 '+record()+' 艘':''));text('chapter','OP. '+opNumber(stage)+'   /   '+operations[stage][2]+(chapter(stage)?' · '+(svc.p.level?'精英':'标准')+' '+chapter(stage).waves.length+' 波'+(contract?' · 悬赏':''):''));
 $('dots').innerHTML=route.map(i=>'<i class="'+(i===stage?'active':'')+'"></i>').join('');save()
}
$('prev').onclick=()=>selectFront(route[(route.indexOf(stage)+route.length-1)%route.length]);$('next').onclick=()=>selectFront(route[(route.indexOf(stage)+1)%route.length]);
function createThumb(v,i){
 let key=(v.id||v.role+v.seed+v.name)+'-'+(profile.paint[i]||0);if(thumbs[key])return thumbs[key];
 let scene2=new T.Scene(),cam2=new T.PerspectiveCamera(27,1.9,.1,230),obj=model(v,false,false);if(v.isShip)livery(obj,profile.paint[i]);
 let light=new T.DirectionalLight(0xffebcc,3.3);light.position.set(-12,15,-15);scene2.add(obj,light,new T.HemisphereLight(0xeaf5ff,0x91a8cc,2.21));
 let len=v.isShip?v.length:4;cam2.position.set(-len*1.14,len*.55,-len*.54);cam2.lookAt(0,v.isShip?len*.087:0,0);
 let rt=new T.WebGLRenderTarget(304,160,{samples:2});rt.texture.colorSpace=T.SRGBColorSpace;
 renderer.setRenderTarget(rt);renderer.setClearColor(0,0);renderer.render(scene2,cam2);
 let data=new Uint8Array(304*160*4);renderer.readRenderTargetPixels(rt,0,0,304,160,data);renderer.setRenderTarget(null);rt.dispose();
 let canvas=document.createElement('canvas');canvas.width=304;canvas.height=160;let ctx=canvas.getContext('2d'),im=ctx.createImageData(304,160);for(let i=0;i<160;i++)im.data.set(data.subarray(i*1216,(i+1)*1216),(159-i)*1216);ctx.putImageData(im,0,0);
 return thumbs[key]=canvas.toDataURL('image/webp')
}
function slots(){
 text('count',ships.length+' 舰船  /  '+air.length+' 飞机');
 $('slots').innerHTML=loadout.map((v,i)=>'<button class="slot" data-idx="'+i+'"><small>0'+(i+1)+'　'+labels[i]+'</small><b>'+esc(v.name)+'</b><span>'+esc(v.nation)+' · '+v.title+'</span>'+ico('edit')+'<img src="'+createThumb(v,i)+'"></button>').join('')+'<button class="gold" id="sail"><span>开始作战'+ico('start')+'</span><small>DEPLOY FLEET</small></button>';
 document.querySelectorAll('.slot').forEach(b=>b.onclick=()=>openDrawer(+b.dataset.idx));$('sail').onclick=startBattle;
}
function addShip(v,x,z,k,enemy=false,wing){
 let mesh=model(v,enemy,true,wing);if(!enemy)livery(mesh,profile.paint[party.length]);mesh.position.set(x,0,z);mesh.scale.setScalar(k);scene.add(mesh);return {mesh,v,length:v.length*k,x,z,seed:v.seed%49}
}
function removeAll(arr){for(let o of arr){fx.release(o);scene.remove(o.mesh);o.mark?.remove();if(o.dispose)o.dispose()}arr.length=0}
function clear(){
 helm.clear();$('spectrum').hidden=true;document.body.classList.remove('hunting','cruising','killcam');$('battle').classList.remove('expanded');text('cmd','战术');
 comms.stop();
 coastal.hide();
 match?.ops?.clear();
 if(match?.site){scene.remove(match.site.mesh);match.site.mark.remove();fx.release(match.site)}
 clearDefense(scene,match);
 if(match?.convoy)scene.remove(match.convoy.mesh);
 $('pennant').hidden=true;
 fx.clear();impactCam=null;serial=0;
 for(let arr of [party,flyby,enemies,planes,shots])removeAll(arr);
 if(preview){scene.remove(preview);preview=null}
}
function home(){
 if(returnStage!==null){stage=returnStage;returnStage=null}
 $('harbor').hidden=true;document.body.classList.remove('atPort');
 $('atelier').hidden=true;document.body.classList.remove('inBattle');
 clear();chase=false;$('chase').classList.remove('active');mode='home';match=null;slot=-1;frozen=false;$('drawer').hidden=$('battle').hidden=$('pause').hidden=$('shade').hidden=true;$('home').hidden=false;text('state','舰队整备');text('toast','');
 let v=loadout[0],s=46/v.length;
 party.push(addShip(v,0,0,s,false,loadout[2]));party.push(addShip(loadout[1],-3,46,27/loadout[1].length,false,loadout[3]));
 for(let i=0;i<3;i++){let m=model(loadout[2+i%2]);scene.add(m);m.scale.setScalar(1.65);flyby.push({mesh:m,v:loadout[2+i%2]})}
 reset();brief();slots()
}
$('preset').onclick=()=>{selectKit((preset+1)%kit.length);home();sound();toast('已切换至预设编队 0'+(preset+1))};
function openDrawer(n){
 slot=n;category='';pick=loadout[n];$('drawer').hidden=false;$('home').hidden=true;text('slotlabel','LOADOUT  /  0'+(n+1));text('libname','选择'+labels[n]);$('query').value='';
 const data=n<2?ships:air;
 $('nation').innerHTML='<option value="">全部舰队</option>'+[...new Set(data.map(v=>v.nation))].sort((a,b)=>a.localeCompare(b,'zh-CN')).map(v=>'<option>'+v+'</option>').join('');
 $('categories').innerHTML=['',...new Set(data.map(v=>v.role))].map((r,i)=>'<button data-r="'+r+'" class="'+(!i?'sel':'')+'">'+(r?roles[r][0]:'全部')+'</button>').join('');
 for(let b of $('categories').children)b.onclick=()=>{category=b.dataset.r;for(let q of $('categories').children)q.classList.toggle('sel',b===q);list()};
 for(let m of [...flyby,...party])m.mesh.visible=false;
 list();inspect(pick);sound()
}
function list(){
 let query=$('query').value.trim().toLowerCase().replace(/[\s-]/g,''),nation=$('nation').value;
 let filtered=(slot<2?ships:air).filter(v=>(!category||v.role===category)&&(!nation||v.nation===nation)&&(v.name+v.nation+v.title+(v.id||'')).toLowerCase().replace(/[\s-]/g,'').includes(query));
 text('matches',filtered.length?'匹配 '+filtered.length+' 条 · 点选预览':'没有匹配结果，可在下方自定型号');
 $('list').replaceChildren();$('list').scrollTop=0;
 for(let v of filtered){
  let b=document.createElement('button');b.classList.toggle('sel',v===pick);b.innerHTML='<span>'+esc(v.name)+'</span><small>'+esc(v.nation)+' / '+v.title+'</small>';b.onclick=()=>{inspect(v);$('list').querySelector('.sel')?.classList.remove('sel');b.classList.add('sel');sound()};$('list').append(b)
 }
}
$('nation').onchange=$('query').oninput=list;
function inspect(v){
 lens=0;pick=v;if(preview)scene.remove(preview);preview=model(v,false,true,loadout[2]);if(v.isShip)livery(preview,profile.paint[slot]);scene.add(preview);
 preview.scale.setScalar(v.isShip?38/v.length:8.37);preview.position.y=v.isShip?0:9;angle=v.isShip?-.98:-.76;tilt=v.isShip?.237:.155;zoom=v.isShip?.928:.89;
 $('details').innerHTML='<b>'+esc(v.name)+'</b><p>'+v.desc+'</p><small>'+(v.isShip?'耐久 '+v.a+'　火力 '+v.b+'　防护 '+v.c:'效果 '+v.a+'　基础冷却 '+v.b+' 秒')+' · 游戏数值</small>';
 const geo=preview.children[0].geometry;
 const strip=document.createElement('div');strip.className='asset';
 strip.innerHTML='<span>'+(v.id||'CUSTOM')+'　'+(geo.attributes.position.count/3).toLocaleString('en-US')+' 三角面</span><button id="exportMesh">导出 GLB ↓</button>';
 $('details').appendChild(strip);
 $('exportMesh').onclick=()=>{
  const blob=new Blob([glb(geo,v)],{type:'model/gltf-binary'}),link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=(v.id||'CUSTOM')+'-'+v.name.replaceAll('/','-')+'.glb';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
}
$('close').onclick=home;$('confirm').onclick=()=>{loadout[slot]=pick;save();home();sound();toast('编队已更新')};
$('custom').onclick=()=>{let rlist=[...new Set((slot<2?ships:air).map(v=>v.role))];modal('CUSTOM  /  '+labels[slot],'添加自定型号','<input maxlength="28" id="newname" placeholder="输入舰名或飞机型号"><select id="newrole">'+rlist.map(r=>'<option value="'+r+'">'+roles[r][0]+'</option>').join('')+'</select><p>按所选类别生成外形与游戏数值，保存在当前浏览器。</p>',[['添加',()=>{let n=$('newname').value.trim(),r=$('newrole').value;if(!n)return toast('名称为空，未添加');let data=slot<2?ships:air;if(data.some(d=>d.name===n))return toast('已存在同名装备');let d=make(n,'自定',r);customs.push([n,r]);data.push(d);save();openDrawer(slot);inspect(d);$('query').value=n;list()}],['取消']])}
const shield=new T.Mesh(new T.SphereGeometry(1,30,15,0,TAU,0,Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{pulse:{value:0}},vertexShader:'varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=-p.xyz;gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float pulse;varying vec3 n;varying vec3 v;void main(){float e=1.-abs(dot(normalize(n),normalize(v)));gl_FragColor=vec4(.25,.86,1.,.035+.43*pow(e,3.)+.045*sin(n.y*60.+pulse));}'}));shield.scale.set(36,14,28);scene.add(shield);shield.visible=false;

let impactCam=null,serial=0;
function boom(p,scale=1){
 kick=Math.max(kick,.171*scale);sound('hit',p,Math.min(1.1,scale));fx.burst(p,scale)
}
function marker(e){
 let m=document.createElement('button');m.innerHTML='<span>'+e.name+'</span><i></i>';$('markers').appendChild(m);m.onclick=()=>{if(!e.dead&&!frozen){match.lock=e;angle=0;sound()}};e.mark=m
}
function target(){
 let left=enemies.filter(e=>!e.dead);
 if(!left.length&&match.rigRequired&&!match.site.dead)return match.lock=match.site;
 if(left.length&&match.lock?.structure&&!match.lock.dead)return match.lock;
 if(!left.includes(match.lock))match.lock=(match.armor&&left.find(e=>e.v.role!=='cv'))||left[0];
 return match.lock
}
function nextTarget(){
 if(!match||frozen)return;let left=enemies.filter(e=>!e.dead);if((left.length||match.rigRequired)&&!match.site.dead)left.push(match.site);match.lock=left[(left.indexOf(match.lock)+1)%left.length];angle=0;sound()
}
$('target').onclick=nextTarget;
function record(){
 let n=0;try{n=Number(localStorage.getItem('bluewater-command-survival')||0);if(match&&stage===3&&match.kills>n){n=match.kills;localStorage.setItem('bluewater-command-survival',String(n))}}catch{}return n
}
function resupply(){
 let m=match;
 modal('SURVIVAL  /  第 '+m.wave+' 波已肃清','舰队补给','<p>当前耐久 <b>'+Math.ceil(m.hp)+' / '+m.max+'</b>　·　累计击毁 <b>'+m.kills+'</b></p><p>选择一项强化后进入下一波，本局内持续生效。</p>',[['修复 75',()=>{m.hp=Math.min(m.max,m.hp+75);party.forEach(fx.cool);spawnWave()}],['火力 +12%',()=>{m.power*=1.12;spawnWave()}],['装填 −8%',()=>{m.cool=m.cool.map(v=>Math.max(.7,v*.92));spawnWave()}]])
}
const enemyID={pc:'S160',ff:'S090',dd:'S039',cg:'S075',cv:'S015',jet:'A039'};
const contactType=role=>(role==='jet'?air:ships).find(v=>v.id===enemyID[role]);
function prepareFleet(){
 // Construct each distinct hull and its cached far mesh before the battle clock.
 for(const role of Object.keys(enemyID))warmModel(model(contactType(role),true));
 for(const v of loadout.slice(2))warmModel(model(v))
}
function spawnWave(){
 clearDefense(scene,match);

 removeAll(enemies);match.wave++;
 if(match.voyage){
  const a=match.voyage;
  if(match.wave===1)comms.play(13+2*a.part+(a.part===2?a.signal:a.path));
  else if(a.kind==='crown'&&match.wave===4)comms.play(24);
  else if(a.kind==='relayRun'&&a.order===1&&match.wave===3)comms.play(20);
  else if(a.kind==='escort'&&match.wave===2&&!a.order)comms.play(22);
  else if((a.kind==='raid'||a.kind==='relayRun'&&!a.order)&&match.wave===2||a.kind==='evac'&&match.wave===4)comms.play(23)
 }
 else if(match.echo){}else if(match.wave===1)comms.play(stage);
 else if(match.wave===(stage===3?3:stage===9?7:Math.floor(match.waves/2)+1))comms.play(stage,1);
 match.wait=0;sites(match);coastal.reset(match,stage);if(stage===3&&match.wave>=4)award(9);
 let last=match.wave===match.waves;
 let pattern=stage===0?(last?['pc','dd','ff']:['pc','ff']):stage===1?(last?['jet','cg','jet']:['dd','jet','ff']):(last?['dd','cv','jet']:['ff','cg','dd']);
 if(stage===2&&match.wave===2)pattern=['dd','jet','cg'];
 if(stage===3){
  let group=[['pc','ff','pc'],['jet','dd','ff'],['dd','cg','dd'],['jet','cv','cg'],['cg','jet','cg']];pattern=group[(match.wave-1)%group.length]
 }
 if(match.front)pattern=match.front.waves[match.wave-1];
 deploy(match,pattern);waveObjective(match);
 const names={pc:'REEF',ff:'WRAITH',dd:'VIPER',cg:'TITAN',cv:'ABYSS',jet:'RAVEN'};

 pattern.forEach((role,i)=>{
  let v=contactType(role),x=(i-(pattern.length-1)/2)*(match.advanced?Math.min(38,(innerWidth<650?55:91)/(pattern.length-1)):innerWidth<650?27:44),z=-54-(i%2?16:0)-Math.random()*4;
  let isJet=role==='jet',f=addShip(v,x,z,isJet?2.28:role==='cv'?.84:.72,true),hp=({pc:70,ff:100,dd:132,cg:168,cv:350,jet:69})[role]*(stage===3?Math.pow(1.115,match.wave-1):match.front?(1+(stage-4)*.045+match.level*.24)*(match.contract?.index===1?1.2:1):1+.06*stage);
  Object.assign(f,{index:i,hp,max:hp,name:names[role]+' '+pad(i+1),dead:false,jet:isJet,timer:match.advanced?(match.strategy.id===2?3.7+i*1.28:3.9+i*1.55)/(1+match.level*.17):4.1+i*2.45,death:0});
  f.mesh.rotation.y=Math.PI+.53;
  f.mesh.position.x=x+Math.sin(match.elapsed*.19+f.seed)*(isJet?12:4);
  f.mesh.position.z=z+Math.sin(match.elapsed*.21+f.seed)*4.6;
  if(!isJet)fx.prepareDamage(f);
  if(isJet)f.mesh.position.y=12+Math.sin(match.elapsed*.65)*3;marker(f);enemies.push(f)
 });
 match.riposte=null;
 match.armor=stage===2&&last||!!match.front&&pattern.includes('cv');
 match.lock=match.armor?enemies.find(f=>f.v.role!=='cv'):enemies[0];
 if(match.voyage?.part===2&&match.voyage.path===1)for(const e of enemies)e.timer+=3;
 armPhase(match,enemies);
 if(match.rigRequired&&match.voyage)match.lock=match.site;
 if(match.armor){enemies.find(e=>e.v.role==='cv')?.mark.classList.add('armored');match.report=match.echo?'击沉源舰 · 解除母舰装甲':'先清除护卫 · 旗舰减伤 85%';match.reportTime=4}
 if(match.echo){
  Echo.stageEcho(match,enemies);sound('sonar');toast(match.wave===3?'击沉源舰，解除母舰装甲':match.wave===2?'敌机接近 · 可用诱饵反查':'点扫描锁定源舰，再用舰炮与导弹集火');return
 }
 if(match.voyage&&match.wave>1)toast('阶段 '+match.wave+' / '+match.waves+'　'+match.voyage.label);else if(!match.voyage)toast('第 '+match.wave+' 波　·　黑潮军团来袭');sound('alert')
}
const skillset=[['gun','舰炮'],['rocket','导弹'],['plane','一队'],['plane','二队'],['shield','屏障'],['aa','防空']];
const scope=radar($('radar'),unit=>{
 if(unit.structure){rigTarget();return}
 if(!match||frozen||photo||unit.dead||!enemies.includes(unit))return;
 match.lock=unit;sound();scope(match,party,enemies,shots,planes,true)
});
$('orders').innerHTML=orders.map((o,i)=>'<button title="'+o.hint+'">'+ico(['guard','line','wedge'][i])+o.label+'</button>').join('');
function chooseOrder(i){
 if(!match||frozen||photo||match.order===i||match.formationDelay>0)return;
 match.order=i;match.formed=false;match.formationDelay=.74;
 sound();match.report=orders[i].label+'编队 · '+orders[i].hint;match.reportTime=2.3;
}
[...$('orders').children].forEach((b,i)=>b.onclick=()=>chooseOrder(i));
function startBattle(story=false){
 const hunt=story==='hunt';if(hunt){returnStage??=stage;stage=4}
 const cruise=story==='cruise',aStory=story===true?episode(fleet.data):null;
 if(cruise){returnStage??=stage;stage=4}
 if(aStory){returnStage??=stage;stage=aStory.stage}
 $('harbor').hidden=true;document.body.classList.remove('atPort');
 epoch=time;missionSky();
 frozen=false;$('shade').hidden=true;document.body.classList.add('inBattle');
 unlock();clear();prepareFleet();mode='battle';$('home').hidden=true;$('battle').hidden=$('pause').hidden=false;text('state','交战中');text('objective',operations[stage][0]);
 let [main,escort,a,b]=loadout,ships=[main,escort],has=r=>ships.some(v=>v.role===r),hp=Math.round(main.a+escort.a*.73+42);
 party.push(addShip(main,0,18,30/main.length,false,a));party.push(addShip(escort,-13,9,21/escort.length,false,b));
 match={hp,max:hp,wave:0,power:1,waves:stage===3?Infinity:stage===2?3:2,lane:0,sidestep:0,kills:0,elapsed:0,wait:0,lock:null,shield:0,boost:0,auto:1.9,cd:[0,0,0,0,0],cool:[has('pc')?1.28:1.83,7.15,a.b*(has('cv')?.78:1),b.b*(has('cv')?.78:1),16],has,def:(main.c+escort.c)*.004,gun:Math.round((main.b+escort.b*.56)*.59+7)};
 initCommand(match,stage);prepare(match,profile);match.newBadges=[];
 beginFront(match,stage,svc,hunt?null:contract);
 if(hunt){Echo.begin(match);document.body.classList.add('hunting');$('spectrum').hidden=false}
 match.helm={x:0,z:18,yaw:-.35,speed:0};
 fleet.apply(match,loadout);
 if(aStory){match.voyage=match.front=aStory;match.waves=aStory.waves.length;match.level=fleet.data.elite?1:0;
  if(aStory.part===2&&aStory.path===0)match.hp=match.max+=45;
  match.timerLimit=Infinity;match.contract=null;text('objective',aStory.name)}
 if(cruise){
  document.body.classList.add('cruising');
  match.cruise=true;match.free=true;match.voyage=patrol(fleet);match.advanced=false;match.front=null;
  text('objective','自由航行');text('state','航行中');
 }
 if(stage===0||match.front?.kind==='escort'||aStory?.kind==='evac'){
  match.convoy=merchant(scene);
  if(match.front)match.convoy.hp=match.convoy.max=aStory?(aStory.kind==="evac"?235:210):165
 }
 Object.assign(match,{salvos:0,evaded:0,barrageDamage:0,damageTaken:0,clearTime:null});
 for(const f of party)fx.prepareDamage(f);
 if(match.convoy)fx.prepareDamage(match.convoy);
 match.ops=groupOps(scene,match,party,loadout.slice(2).find(v=>v.role==='jet')||air.find(v=>v.id==='A018'),fx,sound,hit,boom,groupEvent);
 match.wingHit=()=>groupEvent('wing');match.notedStops=0;
 text('stars',aStory?(match.level?'精英 ':'CH. ')+pad(aStory.part+1):stage===3?'∞':medal(starsAt(stage)));
 $('skills').innerHTML=skillset.map(([ic,s],i)=>'<button class="skill" title="'+(i===2||i===3?esc(loadout[i].desc):i===5?'E · 优先拦截来袭导弹，其次打击敌机':i===1?'两轮齐射储备，逐轮装填':i===0?'连续开火会过热':s)+'"><kbd>'+(i===5?'E':i+1)+'</kbd>'+ico(ic)+'<b>'+(i===2||i===3?(i-1)+' · '+({jet:'突击',bomber:'轰炸',patrol:'预警',heli:'救援',drone:'袭扰',strike:'空袭',support:'补给'})[loadout[i].role]:s)+'</b><small></small><span class="charge"><u></u><u></u></span><i></i></button>').join('');
 [...$('skills').children].forEach((e,i)=>e.onclick=()=>act(i));reset();
 if(cruise){
  sites(match);match.site.mesh.visible=false;match.site.dead=match.site.mark.hidden=true;match.site.step=()=>{};
  text('stars','LOG');angle=-.23;tilt=.27;toast('自由航行 · 点左上角查看航海日志')
 }else spawnWave();
 if(hunt){tilt=.196;zoom=.95}
 hud();scope(match,party,enemies,shots,planes,true)
}
function launch(from,to,damage,kind='gun',foe=false,delay=0,area=false,directed=false){
 const m=ordnance(kind);
 scene.add(m);m.position.copy(from);m.visible=false;
 const index=serial++%4;
 shots.push({mesh:m,from:from.clone(),to,damage,kind,foe,age:-delay,life:4,eta:4,directed,area,index,flight:null})
}
function attackPlane(v,e,index){
 let m=model(v),from=party[index-2].mesh.position.clone();from.y=3.41;
 let i=loadout.indexOf(v);m.scale.setScalar(1.5);scene.add(m);m.position.copy(from);
 let p={mesh:m,t:0,from,goal:e.mesh.position.clone(),e,v,i,sent:false};planes.push(p);
 if(v.role==='patrol'){match.boost=12;toast('预警联网 · 全队伤害 +50%')}
 if(['heli','support'].includes(v.role)||match.has('lp')){
  let heal=(v.role==='heli'?32:v.role==='support'?66:0)+(match.has('lp')?15:0);
  const restored=Math.min(match.max-match.hp,heal),fires=party.some(f=>f.scars?.some(w=>w.ttl>0));
  match.hp+=restored;party.forEach(fx.cool);toast((fires?'火势已控制':'支援抵达')+' · 耐久 +'+Math.round(restored))
 }
 sound('jet')
}
function act(i){
 if(!match||match.echo?.cut||match.cruise||frozen||photo||cooldown(match,i)>.001)return;
 if(i<2&&party[0].submerged){toast('旗舰潜航中 · 改用 T 鱼雷');return}
 if(i===5){defend(scene,match,party,shots,enemies,false,sound,toast);return}
 let e=target();
 if(i===0&&match.aimMode){
  if(!match.aim){toast('先点海面选择落点');return}
  e={manual:true,mesh:{position:match.aim.clone(),rotation:{y:0}},length:0,v:{role:'pc'}}
 }
 if(i!==4&&!e)return;
 if(i<4)breakSilence(match,enemies);
 if(match.history){
  if(i===2||i===3)match.history.air++;
  if(i===1)match.history.rockets++;
  if(i===4)match.history.shields++
 }
 match.cd[i]=match.cool[i];
 if(i===0){
  match.heat=Math.min(100,match.heat+41);
  if(match.heat>=99.98){match.overheat=true;match.report='舰炮过热 · 冷却至 28% 后恢复';match.reportTime=2.1}
 }
 if(i===1){match.cd[i]=1.19;match.mag--;if(match.mag===1)match.reload=match.cool[1]}
 if(i===4){
  match.shield=4.2+(match.has('ff')?1.4:0);sound('shield');toast('拦截屏障已开启');return
 }
 if(i>=2)return attackPlane(loadout[i],e,i);
 const lead=party[0],base=lead.mesh;
 let m=V(0,deckY(lead)+.76,-lead.length*.253).applyQuaternion(base.quaternion).add(base.position);
 if(i===0){
  for(let k=0;k<3;k++)launch(m.clone().add(V(k-1,0,0)),e,match.gun/3,'gun',false,k*.078,false,true);
  kick=Math.max(kick,.135)
 }else{
  for(let k=0;k<4;k++)launch(m.clone().add(V((k-1.5)*2,0,2)),e,(match.has('dd')?21:16),'missile',false,k*.183,false,true)
 }
}
function hit(e,d,point,kind=null){
 if(!e||e.dead)return;
 let damage=d*match.power*(match.fury>0?1.4:1)*(match.formed&&match.order===2?1.22:1)*(match.armor&&e.v.role==='cv'?.15:1)*(match.boost>0?1.5:1)*(match.has('cg')?1.15:1)*((e.v.role==='cg'||e.v.role==='cv')&&!match.has('ss')?.81:1);
 if(match.echo)damage*=Echo.scaleEcho(match,e,kind,sound,fx,damage);
 e.hp=Math.max(0,e.hp-damage);
 if(e.structure){
  if(e.hp<=0)breakSite(e);else fx.damage(e,point||e.mesh.position,.56);
  return
 }
 fx.damage(e,point||e.mesh.position.clone().add(V(0,deckY(e),0)),1-e.hp/e.max);
 e.flash=.55;e.loss=(e.loss||0)+damage;
 if(e.hp<=0){e.dead=true;e.mark.hidden=true;match.kills++;port.progress('kills');award(0);match.energy=Math.min(100,match.energy+9);
 if(match.echo){
   Echo.down(match,e);
   if(Echo.completed(match)){
    match.echo.strike=null;
    for(const u of shots)if(u.foe){u.diverted=true;if(u.flight)u.flight.lost=true}
    if(!quietSky&&!photo&&!chase&&!lens&&!match.ops.deepCam){
     match.echo.cut={at:match.elapsed,p:e.mesh.position.clone(),yaw:e.mesh.rotation.y,span:e.length,final:match.wave===3};
     helm.release()
    }
   }
 }
 if(e.jet)match.jetKills++;
 if(match.armor&&!enemies.some(x=>!x.dead&&x.v.role!=='cv')){match.armor=false;enemies.find(e=>e.v.role==='cv')?.mark.classList.remove('armored');match.report='护卫已清除 · 旗舰防护解除';match.reportTime=3;
  const flagship=enemies.find(x=>!x.dead&&x.v.role==='cv');
  if(flagship&&match.front?.kind==='crown'){
   flagship.timer=match.level?2.8:3.8;match.riposte=flagship;
   match.report='旗舰准备反击 · 集火击沉或保留屏障';sound('alert')
  }
 }
 if(match.riposte===e)match.riposte=null;
 boom(e.mesh.position.clone().add(V(0,2,0)),1.95);text('toast','');toast('摧毁目标  /  '+e.name);target()}
}
function updateShots(dt){
 for(let i=shots.length-1;i>=0;i--){
  let s=shots[i],step=dt;
  if(!s.flight){
   s.age+=dt;if(s.age<0)continue;step=s.age;
   if(s.to.dead){scene.remove(s.mesh);shots.splice(i,1);continue}
   s.flight=flight(s.from,s.to,s.kind,s.foe,s.index);
   s.life=s.flight.life;
   fx.fire(s.from,s.kind!=='gun',s.foe);
   sound(s.kind==='gun'?'gun':'rocket',s.from,s.foe?.48:s.kind==='air'?.34:s.kind==='gun'?.63:.54)
  }
  if(s.foe&&s.to.submerged)s.flight.lost=true;
  const f=s.flight,old=s.mesh.position.clone(),event=advance(f,step,!s.diverted&&(match.cover>0||match.shield>0&&!s.to.civilian)),p=f.position;
  s.age=f.age;s.eta=f.eta;s.mesh.visible=true;s.mesh.position.copy(p);s.mesh.lookAt(p.clone().add(f.velocity));
  fx.trail(s,old);
  if(!event)continue;
  scene.remove(s.mesh);shots.splice(i,1);
  if(s.diverted){fx.splash(p.clone().setY(.08),1.38);boom(p,.66);continue}
  if(s.to.manual){
   const obj=impactAt(p,[...enemies,match.site]);
   if(obj){hit(obj,s.damage*1.65,p,'gun');if(!obj.dead)boom(p,.84);text('aimHint','命中 · 舰炮伤害 +65%')}
   else{fx.splash(p,.77);sound('splash',p,.52);text('aimHint','落水 · 提前瞄准航向前方')}
   continue
  }
  if(event==='hit'){
   if(s.foe){
    if(s.to.submerged){fx.splash(p.clone().setY(.1),.8);continue}
    if(s.to.civilian){
     let loss=s.damage;
     if(match.voyage?.escorting){
      const shared=Math.round(loss*.55);loss-=shared;match.voyage.protected+=shared;
      if(!match.shield&&!match.cover){match.hp=Math.max(0,match.hp-shared);match.damageTaken+=shared}
     }
     s.to.hp=Math.max(0,s.to.hp-loss);fx.damage(s.to,p,1-s.to.hp/s.to.max);boom(p,.86);
     match.report='LYRA 遭袭 · 剩余 '+Math.ceil(100*s.to.hp/s.to.max)+'%';match.reportTime=1.85
    }else{
    match.damageTaken+=s.damage*(1-match.def);match.hp=Math.max(0,match.hp-s.damage*(1-match.def));
    fx.damage(s.to,p,Math.min(1,.39+1-match.hp/match.max));boom(p,1.069);
    $('wound').animate([{opacity:.83},{opacity:0}],{duration:710,easing:'ease-out'})
    }
   }else{
    hit(s.to,s.damage*(s.kind==='air'&&match.airCover&&s.to.v.role!=='ff'?.62:1),p,s.directed?s.kind:null);
    if(s.area)for(let e of [...enemies,match.site])if(e!==s.to&&!e.dead&&e.mesh.position.distanceTo(p)<66)hit(e,s.damage*.43);
    if(!s.to.dead)boom(p,s.kind==='gun'?.68:s.kind==='air'?.96:1.15);
    if(chase&&s.kind!=='gun')impactCam={p:p.clone(),v:f.velocity.clone().normalize(),t:0}
   }
  }else if(event==='shield'){
   fx.intercept(p);sound('shield',p,.71)
  }else if(event==='water'){
   fx.splash(p,s.kind==='gun'?.72:1.13);sound('splash',p,.71);
   if(s.foe)toast('机动成功 · 导弹落水')
  }else if(event==='expire'&&s.kind!=='gun'){boom(p,.39)}
 }
}
function updatePlanes(dt){
 for(let i=planes.length-1;i>=0;i--){
  const p=planes[i];p.t+=dt;let t=p.t/5.6;
  let m=p.mesh,aim=p.goal.clone();aim.y+=8;
  let end=aim.clone().add(V(31,21,-91));
  let a=p.from.clone().lerp(aim,t),b=aim.clone().lerp(end,t),pos=a.lerp(b,t);pos.y+=Math.sin(t*Math.PI)*13;
  m.lookAt(m.position.clone().multiplyScalar(2).sub(pos));m.position.copy(pos);m.rotateZ(.4*Math.sin(t*TAU));
  if(['jet','strike'].includes(p.v.role)){
   for(let d of (airSpec(p.v).single?[0]:[-1,1])){
    let location=V(.2*d,-.02,1.39).applyQuaternion(m.quaternion).multiplyScalar(1.5).add(pos);
    fx.engine(location);
   }
  }
  if(t>.36&&!p.sent){
   p.sent=true;let e=p.e.dead?target():p.e;
   if(e){let n=p.v.role==='drone'?5:2;
    for(let j=0;j<n;j++)launch(pos,e,p.v.a*(p.v.role==='jet'&&e.jet?1.58:1)/n,'air',false,j*.135,p.v.role==='bomber',true)
   }
  }
  if(t>1){scene.remove(m);planes.splice(i,1)}
 }
}
function hud(){
 const m=match,left=enemies.filter(e=>!e.dead),locked=target();
 opsHUD(m.ops,locked);
 const abilityButton=$('ability'),active=Math.max(m.fury,m.cover);
 abilityButton.title=chiefs[m.chief][2];abilityButton.classList.toggle('ready',m.energy>=100);
 abilityButton.classList.toggle('active',active>0);
 abilityButton.querySelector('b').textContent=chiefs[m.chief][1];
 abilityButton.querySelector('span').textContent=active>0?active.toFixed(1)+'s':m.energy>=100?'就绪':Math.floor(m.energy)+'%';
 abilityButton.querySelector('i').style.width=m.energy+'%';
 const ratio=m.voyage&&!m.cruise?(m.wave-1+(m.wait?1:m.voyage.zone?m.voyage.hold/m.voyage.duration:1-left.length/m.voyage.waves[m.wave-1].length))/m.waves:m.cruise?(m.voyage.index+m.voyage.hold/3)/5:m.voyage?.zone?(m.wave-1+m.voyage.hold/3)/m.waves:m.front?m.kills/m.front.total:stage===0?m.route:stage===1?Math.max(0,1-m.elapsed/72):stage===2?m.kills/9:1-left.length/3;
 text('goal',m.voyage?objectiveStatus(m):m.front?frontGoal(m):stage===0?'护送 LYRA  ·  航程 '+Math.floor(m.route*100)+'%　耐久 '+Math.ceil(m.convoy.hp*100/m.convoy.max)+'%':
   stage===1?'清除敌军　'+clock(Math.ceil(Math.max(0,72-m.elapsed)))+'　击落 '+m.jetKills+'/3':
   stage===2?(m.wave<3?'突破防线　'+m.kills+' / 6':m.armor?'清除护卫　'+left.filter(e=>e.v.role!=='cv').length+' 艘':'击沉 ABYSS　'+(left.length?'防护解除':'已完成')):'守住阵线　剩余 '+left.length+' 个目标');
 $('goalBar').style.width=(100*ratio)+'%';
 $('enemyPlan').hidden=!m.advanced;
 if(m.advanced)text('enemyPlan',m.riposte?'旗舰反击 '+Math.max(0,m.riposte.timer).toFixed(1)+'s · 准备防空':'敌情　'+m.strategy.title+(m.airCover?' · 空袭受阻':''));
 text('progress','第 '+m.wave+(stage===3?'':' / '+m.waves)+' 波　击毁 '+m.kills+'　拦截 '+m.stops+'　'+clock(m.elapsed));
 if(m.cruise)text('progress','巡游 '+m.voyage.index+' / 5　·　'+clock(m.elapsed)+'　航海日志 ›');
 text('hp',Math.ceil(m.hp)+' / '+m.max);
 $('hpfill').style.width=m.hp/m.max*100+'%';$('hpfill').style.background=m.hp/m.max<.3?'#ff7961':'#6cead6';
 const incoming=m.cover>0?[]:threats(shots);
 const uncovered=incoming.find(x=>x.to.civilian||(m.shield<=0||x.eta>=m.shield));
 text('alert',m.cover>0?'空域封锁　'+m.cover.toFixed(1)+' s':uncovered?'⚠ '+(uncovered.to.civilian?'LYRA 遇袭':'导弹来袭')+' ×'+incoming.length+'　'+Math.max(.1,uncovered.eta).toFixed(1)+'s　'+(cooldown(m,5)<=0?'点防空':uncovered.to.civilian?'防空装填中':'机动规避'):m.shield>0?'屏障保护　'+m.shield.toFixed(1)+' s':'');
 const warning=m.strike;
 if(warning){
  const hint=warning.safe?'已离开落点':warning.guarded?'屏障保护':'驶离红圈或开屏障';
  text('alert','定点齐射 '+Math.max(.1,warning.left).toFixed(1)+'s · '+hint);
 }
 if(m.voyage?.storm&&!warning)text('alert','漂雷 '+m.voyage.storm.ttl.toFixed(1)+'s · 驶离红圈或开屏障');
 text('heading',m.pilot?'自动领航':m.free?pad(Math.round((360-m.helm.yaw*180/Math.PI)%360+360)%360).padStart(3,'0')+'°  '+Math.round(m.helm.speed*2)+' kn':'自由操舰');
 text('signal',warning&&uncovered?'另有来袭导弹 · 点防空':m.reportTime>0?m.report:'');
 displayBridge(m,locked,uncovered,warning,text);
 if(m.echo)Echo.paintEcho(m,enemies,text);
 const smoking=party.filter(f=>f.scars?.some(w=>w.ttl>.22));$('burning').hidden=!smoking.length;
 if(smoking.length)text('burning',smoking.length>1?'多处起火':smoking[0]===party[0]?'旗舰起火':'护航舰起火');
 text('buff',!locked&&m.scout&&m.scout.hold<4?'移至雷达青圈采集':!locked&&m.voyage?.zone&&!m.voyage.done?'点金标自动领航':m.boost>0?'预警强化 '+m.boost.toFixed(1)+' s':m.wait?(m.convoy&&m.wave===m.waves&&m.route<1?'护航中 · 等待 LYRA 抵达':m.wave===m.waves?'海域已肃清':'正在驶入下一海域'):'锁定  /  '+(locked?.name||'搜索中'));
 text('formationHint',!m.formed?'正在变阵…':m.order===0?(m.autoAA>0?'自动防空 '+m.autoAA.toFixed(1)+'s':'自动防空就绪'):m.order===1?'护航舰快射':'伤害 +22%');
 for(let i=0;i<3;i++){$('orders').children[i].classList.toggle('chosen',m.order===i);$('orders').children[i].setAttribute('aria-pressed',m.order===i)}
 text('contacts','敌方 '+left.length+'　来袭 '+shots.filter(s=>s.foe&&s.flight&&!s.flight.lost).length);
 for(let i=0;i<6;i++){
  let b=$('skills').children[i],t=cooldown(m,i),full=i===5?(m.aa?1.04:m.aaCycle):i===1&&m.mag?1.19:m.cool[i];
  b.disabled=!!(i<2&&party[0].submerged);b.classList.toggle('cool',t>0);b.classList.toggle('danger',i===0&&m.overheat);b.classList.toggle('urgent',i===5&&!!uncovered&&t<=0);
  b.lastChild.style.height=Math.min(100,t/full*100)+'%';
  const stock=i===1?m.mag:i===5?m.aa:null;
  const partial=i===1?1-m.reload/m.cool[1]:1-m.reloadAA/m.aaCycle;
  const label=i===0&&m.overheat?'过热 '+t.toFixed(1):t>0?Math.max(.1,t).toFixed(1)+'s':stock!==null?stock+'/2 就绪':i===0?'热量 '+Math.round(m.heat)+'%':'就绪';
  b.querySelector('small').textContent=b.disabled?'潜航中':label;
  const u=b.querySelectorAll('u');
  for(let j=0;j<2;j++)u[j].style.setProperty('--pct',100*(stock===null?(i===0?m.heat/100:1-t/full):stock>j?1:stock===j?partial:0)+'%')
 }
}
function fieldChoice(m){
 function resume(fn){fn();spawnWave();hud()}
 modal('FIELD SERVICE　 /　 '+m.wave+' OF '+m.waves,'前线补给',
 '<p>舰队耐久 '+Math.ceil(m.hp)+' / '+m.max+'　·　剩余 '+(m.waves-m.wave)+' 波</p><p>选择一项补给，仅本关生效。紧急抢修恢复 85 耐久并灭火，运输船也可恢复 55 点。弹药支援增加 17% 火力。防空支援补满拦截弹并缩短 30% 装填时间。</p>',
 [['紧急抢修',()=>resume(()=>{m.hp=Math.min(m.max,m.hp+85);party.forEach(fx.cool);if(m.convoy){m.convoy.hp=Math.min(m.convoy.max,m.convoy.hp+55);fx.cool(m.convoy)}})],['弹药支援',()=>resume(()=>m.power*=1.17)],['防空支援',()=>resume(()=>{m.aaCycle*=.7;m.aa=2;m.reloadAA=m.aaLock=0})]])
}
function finishFront(m,won){
 const result=svc.settle(m,won);displayProfile();persist();
 const f=m.front;
 if(won){sound('win');award(14);if(m.level)award(15);if(svc.stars(0)===18)award(16);if(result.bonus)award(17)}
 const badges=result.unlocked.length?'<p>新专长　'+result.unlocked.join(' · ')+'</p>':'';
 const extra=result.bonus?'　·　悬赏完成':'';
 const advice=m.reason==='运输船沉没'?'护卫编队和截击僚机可以共同掩护 LYRA。':m.reason==='超出任务时限'?'切到前锋，尽早派出航空队。':m.barrageDamage?'红圈出现时横移或打开屏障，也可以先清除引导设施。':'注意雷达上的来袭导弹，按 E 拦截。';
 const summary='<p>'+f.name+'　'+clock(m.clearTime??m.elapsed)+'　·　击毁 '+m.kills+'　·　拦截 '+m.stops+'</p>'+
 (won?'<p>'+result.score+' 分'+(result.record?'　个人最佳':'')+'</p>':'<p>'+advice+'</p>')+
 '<p>经验 +'+result.xp+'　·　功勋 +'+result.pay+extra+'</p>'+badges+
 '<div class="criteria">'+svc.grade(m).map((v,i)=>'<div class="'+(v&&won?'earned':'')+'">'+(v&&won?'★':'☆')+'　'+f.op[i+3]+'</div>').join('')+'</div>';
 modal('AFTER ACTION　 /　 '+(m.level?'精英':'标准'),won?'战区肃清　'+medal(result.stars):m.reason||'舰队失去战斗力',summary,
 [won&&stage<9?['下一战区',()=>{selectFront(stage+1);startBattle()}]:['再次出击',startBattle],['战区航图',()=>{home();mapMenu()}],['返回整备',home]])
}
function finish(won){
 const m=match,more=stage<2;m.won=won;
 if(m.voyage)reportStory(m,won);
 fleet.settle(m,won,loadout);
 if(m.echo){
  m.echo.cut=null;document.body.classList.remove('killcam');
  if(won)port.progress('wins');
  Echo.debrief(m,won,modal,()=>startBattle('hunt'),openHub,sound,{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});return
 }
 if(m.voyage){if(won)port.progress('wins');saga.end(m,won);return}
 comms.play(stage===3||won?stage:m.reason==='运输船沉没'?11:m.reason==='超出任务时限'?12:10,stage===3||won?2:0,true);if(won&&stage!==3)port.progress('wins');
 if(m.front){finishFront(m,won);return}
 if(stage===3){
  modal('SURVIVAL  /  远征报告','守至第 '+m.wave+' 波','<p>本局击毁 '+m.kills+'　·　防空拦截 '+m.stops+'　·　记录 '+record()+'</p><p>生存时间 '+clock(m.elapsed)+'</p>',[['再次远征',startBattle],['返回编队',home]]);return
 }
 const bonus=progress(m,stage),stars=won?1+bonus.filter(Boolean).length:0;
 if(won){
  medals[stage]=Math.max(medals[stage],stars);try{localStorage.setItem('bluewater-command-medals',JSON.stringify(medals))}catch{}
  if(stage===0&&m.convoy.hp>=m.convoy.max)award(5);if(stage===1&&(m.clearTime??m.elapsed)<=50)award(6);campaignAwards();sound('win')
 }
 const recap=m.salvos?'<p>齐射规避或防御 '+m.evaded+' 次　·　齐射损伤 '+m.barrageDamage+'</p>':'';
 const tally=recap+'<div class="criteria">'+[operations[stage][0],...operations[stage].slice(3)].map((name,i)=>'<div class="'+(won&&(!i||bonus[i-1])?'earned':'')+'">'+(won&&(!i||bonus[i-1])?'★':'☆')+'　'+name+'</div>').join('')+'</div>';
 modal('OP. '+opNumber(stage)+'  /  '+clock(m.elapsed),won?'任务完成　'+medal(stars):m.reason||'舰队失去战斗力',
 '<p>击毁 '+m.kills+'　·　防空拦截 '+m.stops+'　·　剩余耐久 '+Math.ceil(m.hp)+'</p>'+tally+
 (m.newBadges.length?'<p style="color:#ffd382">新成就　'+m.newBadges.map(i=>awards[i][0]).join(' · ')+'</p>':'')+
 (won?'':'<p>'+(m.reason==='运输船沉没'?'切换护卫编队，按 E 拦截飞向 LYRA 的导弹。':stage===1&&m.reason==='超出任务时限'?'前锋编队能增加伤害，按 E 也能打击敌机。':m.barrageDamage?'橙色设施会引导齐射。提前摧毁它，或在红圈出现后横移、开屏障。':'优先清除护卫，留意防空弹储备。')+'</p>'),
 [[won&&more?'下一战役':'再战一次',()=>{if(won&&more){stage++;save()}startBattle()}],...(won&&more?[['重玩本关',startBattle]]:won&&stage===2?[['进入新战区',()=>{home();selectFront(4);mapMenu()}]]:[]),['返回编队',home]])
}
function battle(dt){
 let m=match;m.elapsed+=dt;m.site.step(dt,m.elapsed,fx,sound);tickChief(m,dt);if(m.formations===7)award(4);
 if(impactCam&&(impactCam.t+=dt)>1.39)impactCam=null;
 m.sidestep=Math.max(0,m.sidestep-dt);
 helm.steer(m,dt);navigate(m,party,dt);think(m,party,enemies,dt);
 for(let [id,dir] of [['left',-1],['right',1]])$(id).disabled=m.sidestep>0||m.lane*dir>=16;
 text('maneuver',m.sidestep>0?m.sidestep.toFixed(1)+' s':'机动');
 m.shield=Math.max(0,m.shield-dt);m.boost=Math.max(0,m.boost-dt);cycleWeapons(m,dt);
 if(m.echo){Echo.tickEcho(m,party[0],enemies,shots,sound);Echo.respond(m,party[0],dt,fx,boom,sound)}
 let t=target();m.auto-=dt;
 m.ops.step(dt,enemies,shots,t,launch);
 const automatic=m.voyage&&(t?.structure||t===m.voyage.jammer)?enemies.find(e=>!e.dead&&e!==m.voyage.jammer):t;
 if((!m.voyage?.silent||m.voyage.exposed>m.elapsed)&&automatic&&!automatic.dead&&m.auto<=0&&!party[1].submerged){launch(party[1].mesh.position.clone().add(V(0,2.5,-5)),automatic,loadout[1].b*.44+4);m.auto=m.formed?orders[m.order].hz:4.15}
 for(let e of enemies){
  const o=e.mesh;
  if(e.flash>0){e.flash-=dt;if(e.flash<=0)e.loss=0;if(!m.echo||e.jet)e.mark.firstChild.textContent=e.name+(e.flash>0?'  −'+Math.round(e.loss):'')}
  if(e.dead){
   e.death+=dt;o.position.y-=dt*(e.jet?9:1.93);o.rotation.z+=dt*(e.jet?2.67:.36);o.rotation.x+=dt*.118;
   if(!e.jet&&!e.aftershock&&e.death>.34){
    e.aftershock=true;
    const out=V(.36,2.4,e.length*.26).applyAxisAngle(V(0,1,0),o.rotation.y).add(o.position);
    boom(out,1.17);fx.splash(out.clone().setY(.17),1.45)
   }
   if(!e.jet&&!e.aftBlast&&e.death>.76&&m.echo){
    e.aftBlast=true;
    const out=V(-.46,3.35,-e.length*.29).applyAxisAngle(V(0,1,0),o.rotation.y).add(o.position);
    boom(out,e.v.role==='cv'?1.86:1.21);fx.splash(out.clone().setY(.14),1.2)
   }
   if(!e.wash&&e.death>(e.jet?1.21:1.11)){e.wash=true;fx.splash(V(o.position.x,.17,o.position.z),1.18)}
   if(e.death>3)o.visible=false;continue
  }
  if(m.advanced)positionEnemy(m,e,dt);else{
  o.position.x=e.x+Math.sin(m.elapsed*.19+e.seed)*(e.jet?12:4);o.position.z=e.z+Math.sin(m.elapsed*.21+e.seed)*4.6;}
  o.position.y=e.jet?12+Math.sin(m.elapsed*.65)*3:.12*Math.sin(m.elapsed+e.seed);
  o.rotation.z=Math.sin(m.elapsed*.79+e.seed)*(e.jet?.31:.025)+(e.jet?0:Math.pow(1-e.hp/e.max,2)*.18);e.timer-=dt;
  if(e.timer<=0&&!(m.wait&&(m.echo||m.voyage?.exit))){
   const counter=m.riposte===e;
   if(counter){m.riposte=null;m.counterattacks=(m.counterattacks||0)+1}
   const volley=counter?(m.level?6:5):m.front?(e.v.role==='cv'?3:m.strategy.id===2||e.jet&&m.strategy.id===1?2:1):stage===0?1:stage===1?(e.jet?2:1):e.v.role==='cv'?3:stage===3&&m.wave>2?2:1;
   for(let j=0;j<volley;j++){
    const serial=m.fireCount++,nominal=m.convoy&&serial%3!==1?m.convoy:party[serial%2],victim=m.advanced&&nominal.submerged?(party.find(x=>!x.submerged)||nominal):nominal;
    launch(o.position.clone().add(V(0,2,0)),victim,(m.front?(17+(stage-4)*1.25)*(m.level?1.18:1):stage===0?22:stage===1?20:stage===3?18+2.5*m.wave:25)*(e.v.role==='cv'?1.17:1),'missile',true,j*(counter?.39:m.strategy?.id===2?1.26:.29))
   }
   e.timer=m.front?(8.35-.23*(stage-4)+Math.random()*1.6)*(m.level?.82:1)*(m.contract?.index===0?.8:1):(stage===0?7.2:stage===1?7.7:7.35)+Math.random()*1.6;sound('alert')
  }
 }
 defend(scene,m,party,shots,enemies,true,sound,toast);
 updateDefense(scene,m,shots,dt,fx,hit,sound);
 updateShots(dt);updatePlanes(dt);fx.update(dt);if(m.stops>=3)award(1);
 if(m.stops>m.notedStops){port.progress('stops',m.stops-m.notedStops);m.notedStops=m.stops}
 if(m.cruise){
  m.voyage.step(m,dt,toast);if((readout-=dt)<=0){hud();readout=.06}return
 }
 if(m.hp<=0){finish(false);return}
 if(m.convoy&&m.convoy.hp<=0){m.reason='运输船沉没';finish(false);return}
 if(m.voyage&&!m.wait){
  const v=m.voyage;
  if(m.rigRequired&&!m.site.dead&&!v.told&&m.elapsed-v.started>8){v.told=true;comms.play(21)}
  if(v.extra&&!v.reported&&v.hold>=v.duration){v.reported=true;comms.play(19)}
  if(!quietSky&&!m.level&&v.part===0&&!v.trained&&m.aa&&threats(shots).some(s=>s.eta<2.4&&s.eta>1.1)){
   v.trained=true;v.coachUntil=m.elapsed+1.35
  }
 }
 tickVoyage(m,party[0],dt,toast,(o,inside)=>{const p=V(o.x,.5,o.z);fx.splash(p,1.65);boom(p,inside?1.39:.8);if(inside)fx.damage(party[0],p,1-m.hp/m.max)});
 const a=m.voyage;
 const escape=a?.exit&&!a.blocked&&(!a.zone||a.done);
 if(a&&!m.wait&&a.deadline<=m.elapsed&&!escape){
  m.reason=m.rigRequired&&!m.site.dead?'引导站未摧毁':a.blocked?'干扰舰封锁航线':a.zone&&!a.done?'错过接应窗口':'敌军封锁海峡';finish(false);return
 }
 if(m.echo&&!m.wait&&!Echo.completed(m)&&m.elapsed>=m.echo.deadline){m.reason='信号源脱离追踪';finish(false);return}
 const live=(escape||m.echo&&Echo.completed(m))?null:target();
 coastal.step(m,party[0],dt,!!live);
 if((stage===1||m.front?.kind==='rush')&&m.elapsed>=m.timerLimit&&(m.wave<m.waves||live)){m.reason='超出任务时限';finish(false);return}
 if(m.hp<=0){finish(false);return}
 if(!live&&(m.scout&&m.scout.hold<4||a?.zone&&!a.done)){
  if(a){
   if(!a.prompted){a.prompted=true;a.approachAt=m.elapsed;toast('海面安全 · 点领航前往'+a.zone.label)}
   if(m.pilot||m.helm.speed>.4)a.approachAt=m.elapsed;
   if(!m.pilot&&!a.assisted&&!a.takeover&&m.elapsed-a.approachAt>4){
    a.assisted=true;m.free=true;m.pilot=a.zone;toast('领航员接管 · 可随时手动操舰')
   }
  }
  if((readout-=dt)<=0){hud();readout=.05}return
 }
 if(!live){
  if(!m.wait){
   m.wait=m.echo?(m.wave===m.waves?2.64:1.86):m.wave===m.waves?1.35:2.35;
   if(m.wave===m.waves){
    m.clearTime=m.elapsed;
    if(m.convoy&&m.route<1){m.escape={at:m.route,time:0};m.report='航道已清空 · LYRA 加速驶离';m.reportTime=2}
   }
  }
  m.wait-=dt;
  if(m.wait<=0){
   if(m.wave===m.waves){if(m.convoy&&(m.route<1||shots.some(s=>s.foe&&s.to.civilian&&!s.flight?.lost))){m.wait=.13;hud();return}finish(true);return}
   removeAll(shots);removeAll(planes);
   if(a){for(const e of enemies)e.dead=true;clearDefense(scene,m);coastal.hide();a.storm=null}
   if(stage===3){record();resupply();return}
   m.hp=Math.min(m.max,m.hp+(m.front?m.refit:28));
   if(a&&m.wave===1&&a.order===-1){comms.stop();decision(m,modal,()=>{spawnWave();hud();scope(m,party,enemies,shots,planes,true)});return}
   if(m.echo){
    m.echo.cut=null;document.body.classList.remove('killcam');
    for(const e of enemies)e.dead=true;
    clearDefense(scene,m);coastal.hide();
    if(m.wave===1){
     const pick=mod=>{m.echo.mod=mod;spawnWave();hud()};
     modal('SIGNAL LAB   /   01','截获敌方频谱','<p>从现在起，扫描 3.8 秒后敌军会轰击发射位置。驶离红圈、开屏障或改用诱饵。以下改装持续到决战结束。</p><div class="intel"><section><b>聚焦阵列</b>扫描充能缩至 6 秒，追踪延长至 9 秒。</section><section><b>散射阵列</b>诱饵充能缩至 6 秒，持续 6 秒，最多引开 6 枚。</section></div>',[['聚焦阵列',()=>pick('focus')],['散射阵列',()=>pick('trap')]]);return
    }
   }
   if(m.front&&!m.echo&&!m.voyage&&m.wave===Math.floor(m.waves/2)){fieldChoice(m);return}
   spawnWave()
  }
 }
 if((readout-=dt)<=0){hud();readout=.045}
}
function move(dir){
 if(!match||frozen||match.sidestep>0)return;
 match.free=false;match.pilot=null;helm.release();if(match.history&&match.lane*dir<16)match.history.turns++;match.sidestep=5;match.lane=clamp(match.lane+dir*16,-16,16);sound('select')
}
$('left').onclick=()=>move(-1);$('right').onclick=()=>move(1);
function pause(){
 if(mode!=='battle'||frozen)return;
 modal('OPERATIONS  /  PAUSE','作战暂停','<p>当前战役　'+(match.echo?'猎影海峡':match.voyage?.name||operations[stage][0])+'<br>击毁目标　'+match.kills+'</p>',[['继续'],['重新出击',()=>startBattle(match.echo?'hunt':match.cruise?'cruise':!!match.voyage)],[match.voyage||match.echo?'返回港口':'返回编队',match.voyage||match.echo?openHub:home]])
}
$('pause').onclick=pause;
function markers(){
 helm.show(match);const used=[];
 const task=$('task').getBoundingClientRect(),plot=$('radarBox').getBoundingClientRect();
 const wide=innerWidth>760||innerWidth>innerHeight;
 const c=match.convoy;
 if(c){
  const p=c.mesh.position.clone().add(V(0,5.2,0)).project(cam);
  const flag=$('pennant');flag.hidden=p.z>1||p.z< -1||Math.abs(p.x)>.97||Math.abs(p.y)>.94||$('markers').hidden;
  flag.style.left=clamp((.5+p.x*.5)*innerWidth,34,innerWidth-34)+'px';flag.style.top=(.5-p.y*.5)*innerHeight+'px';
  flag.lastChild.style.width=Math.max(0,100*c.hp/c.max)+'%'
 }
 if(compact()&&!match.cruise){arrange(match,enemies,cam);return}
 for(let e of [...enemies,match.site]){
  if(e.dead)continue;
  let pos=e.mesh.position.clone();pos.y+=e.structure?0:e.jet?2.1:7;
  e.mark.hidden=false;
  pos.project(cam);
  if(pos.z>1||pos.z< -1){e.mark.hidden=true;continue}
  let x=(pos.x*.5+.5)*innerWidth,y=(-pos.y*.5+.5)*innerHeight+(e.structure?38:0);
  const pad=innerWidth<760?42:53;
  if(wide){
   if(y<task.bottom+41&&x<task.right+pad)x=task.right+pad;
   if(y<plot.bottom+69&&x>plot.left-pad)x=plot.left-pad;
  }
  if(e.structure&&match.voyage?.zone&&!$('way').hidden&&Math.abs(x-parseFloat($('way').style.left))<79&&Math.abs(y-parseFloat($('way').style.top))<38)y=parseFloat($('way').style.top)-45;
  x=clamp(x,pad,innerWidth-pad);
  y=Math.max(y,wide?(innerHeight<560?103:146):Math.max(task.bottom+76,plot.bottom+31));
  for(let k=0;k<used.length&&used.some(p=>Math.abs(x-p.x)<(wide?99:78)&&Math.abs(y-p.y)<32);k++)y+=33;
  used.push({x,y});
  e.mark.style.left=x+'px';
  e.mark.style.top=clamp(y,wide?(innerHeight<560?103:146):Math.max(task.bottom+76,plot.bottom+31),innerHeight-134)+'px';e.mark.classList.toggle('selected',match.lock===e);e.mark.lastChild.style.width=100*e.hp/e.max+'%'
 }
}
const view=$('view');
view.onpointerdown=e=>{if(frozen||helm.point(e))return;held={x:e.clientX,y:e.clientY,a:angle,t:tilt};view.setPointerCapture(e.pointerId)};
view.onpointermove=e=>{if(!held||frozen)return;angle=held.a-(e.clientX-held.x)*.006;tilt=clamp(held.t+(e.clientY-held.y)*.004,.048,1.31);if(match&&!photo&&!lens)angle=clamp(angle,-.96,.96)};
view.onpointerup=view.onpointercancel=()=>held=null;
view.onwheel=e=>{e.preventDefault();if(!frozen)zoom=clamp(zoom+e.deltaY*.00072,photo?.4:.53,1.72)};
addEventListener('keydown',e=>{
 if(lostDisplay)return;
 if(match?.echo?.cut&&!frozen){if(e.code==='Space'||e.code==='Escape')skipShot();return}
 if(frozen&&e.key==='Tab'){
  const buttons=[...$('panel').querySelectorAll('button:not([disabled]),input,select,a[href]')].filter(b=>b.getClientRects().length);
  if(buttons.length){const i=buttons.indexOf(document.activeElement);buttons[(i<0?(e.shiftKey?buttons.length-1:0):(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length)].focus();e.preventDefault()}return
 }
 if(frozen&&e.key==='Escape'&&$('paneltag').textContent==='战术指挥'){$('options').firstChild.click();return}
 if(e.repeat||(e.target instanceof Element&&e.target.matches('input,select')))return;
 if(!frozen&&!photo&&!$('atelier').hidden&&e.key==='Escape'){home();return}
 if(e.code==='KeyF'&&!frozen){$('fps').hidden=!$('fps').hidden;fpsTime=fpsFrames=0;return}
 if(e.code==='KeyV'&&!frozen){if(!match||!photo)nextLens();return}
 if(e.code==='KeyL'&&!frozen){nextLight();return}
 if(e.code==='KeyP'&&!frozen){togglePhoto();return}
 if(photo&&e.key==='Escape'){togglePhoto();return}
 if(frozen&&e.key==='Escape'&&['战区航图','本周悬赏'].includes($('paneltitle').textContent)){$('options').lastChild.click();return}
 if(frozen){if(e.key==='Escape'&&['选择指挥官','海域气象','舰队成就','声音与配乐','每日挑战','成就商店'].includes($('paneltitle').textContent)){$('options').firstChild.click();return}if(e.key==='Escape'&&$('paneltag').textContent.startsWith('OP.')&&$('paneltitle').textContent===operations[stage][0])$('options').lastChild.click();else if(['Escape',' '].includes(e.key)&&$('paneltitle').textContent==='作战暂停')$('options').firstChild.click();else if(e.key==='Escape'&&['舰队指挥手册','添加自定型号'].includes($('paneltitle').textContent))$('options').lastChild.click();return}
 if(photo)return;
 if(e.key==='Escape'&&slot>=0)home();
 if(match){
  if(match.echo&&['KeyZ','KeyX'].includes(e.code)){useArray(Number(e.code==='KeyX'));e.preventDefault();return}
  if(helm.input(e)){e.preventDefault();return}
  if(e.code==='Space'||e.key==='Escape'){e.preventDefault();pause()}
  if(!match.cruise&&opKeys[e.code])$(opKeys[e.code]).click();
  if(!match.cruise&&e.code==='KeyR')ability();
  if(e.code==='KeyM'&&!match.cruise)$('cmd').click();
  if(e.code==='KeyQ')chooseOrder((match.order+1)%3);
  if(e.code==='KeyE'||e.key==='6')act(5);
  if(e.code==='KeyA'||e.key==='ArrowLeft')move(-1);
  if(e.code==='KeyD'||e.key==='ArrowRight')move(1);
  if(e.code==='KeyC')follow();
  if(e.key==='Tab'){e.preventDefault();nextTarget()}
  if(/^[1-5]$/.test(e.key))act(Number(e.key)-1)
 }
});
function interruptSession(){
 helm.release();held=null;
 if(match&&!frozen)pause()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)interruptSession()});
addEventListener('pagehide',interruptSession);
let lostDisplay=false;
const canvas=renderer.domElement;
canvas.addEventListener('webglcontextlost',e=>{
 e.preventDefault();lostDisplay=true;interruptSession();
 $('graphicsNotice').hidden=false
});
canvas.addEventListener('webglcontextrestored',()=>{
 lostDisplay=false;staticKey='';last=performance.now();$('graphicsNotice').hidden=true
});
$('reloadGraphics').onclick=()=>location.reload();
function camera(){
 let a=cam.aspect,phone=a<.9,select=slot>=0;
 let r=match?Math.max(105,93/Math.max(.69,a)):select?Math.max(56,75/(a*(1-Math.min(472,innerWidth*.95)/innerWidth))*.67):Math.max(54,50/a);
 if(phone&&match)r=Math.max(154,73/a);
 if(phone&&!match)r=Math.max(87,57/a);if(phone&&select)r=Math.max(91,(pick.isShip?59:50)/a);
 r*=zoom;let focus=V(0,match?2:select&&!pick.isShip?9:select?2:3.52,match?-13:0);
 if(!phone&&match?.convoy&&!lens)focus.x=innerWidth<1150?10.3:6.8;
 if(phone&&match&&!lens){
  const left=party[1].mesh.position.x-3.6,right=match.convoy?match.convoy.mesh.position.x+4:party[0].mesh.position.x+8;
  focus.x=(left+right)*.5;
  r=Math.max(r,zoom*(32+(right-left)*1.46/a))
 }
 if(match?.cruise&&!lens){focus.x=match.helm.x;focus.z=match.helm.z-6;focus.y=3;r=zoom*(phone?83:54)}else if(match?.free&&!lens){focus.x=match.helm.x*.63;focus.z=-13+(match.helm.z-18)*.52}
 if(!$('harbor').hidden&&!photo&&!lens){
  focus.y=phone?5.45:4.1;
  if(!phone)focus.x+=10.2;else{focus.x-=.4;r*=1.12}
  if(!quietSky){focus.y+=.28*Math.sin(time*.22);r*=1-.037*Math.sin(time*.157)}
 }
 if(match?.echo&&!lens&&!photo){focus.z+=phone?2:5;focus.y=phone?3.8:2.8}
 if(match&&lens){
  const subject=lens===3?(target()||enemies[enemies.length-1]):party[lens===4?0:lens-1];
  if(subject){
   focus.copy(subject.mesh.position);focus.y=Math.max(1.91,focus.y+(subject.jet?.65:3.14));
   if(lens===4)focus.y=4.02;
   r=zoom*(subject.jet?17.6:Math.max(subject.length*1.34,31))*(phone?1.48:1);
  }
 }
 if(select&&!photo&&innerWidth<761){focus.y-=r*.205;focus.x+=Math.cos(angle)*r*.02;focus.z+=Math.sin(angle)*r*.02}
 if(select&&!photo&&!phone&&innerWidth>=761){let shift=(Math.min(472,innerWidth*.95)/innerWidth)*r*.355*a;
 focus.x+=Math.cos(angle)*shift;focus.z+=Math.sin(angle)*shift}
 if(!select&&!match&&!phone&&!photo&&lens!==4&&$('harbor').hidden){focus.x+=Math.cos(angle)*3;focus.z-=Math.sin(angle)*3}
 if(!match&&lens===4){
  if(select&&!pick.isShip){focus.z-=4.76;focus.y+=.84}
  else{let v=select?pick:loadout[0];focus.y+=v.role==='ss'?-.36:2.69;focus.z+=v.role==='cv'?1.094:-3.11;if(v.role==='cv')focus.x+=3.53}
 }
 let theta=tilt+(phone&&!match?($('harbor').hidden?.12:.033):0);cam.position.copy(focus).add(V(Math.sin(angle)*Math.cos(theta),Math.sin(theta),(match?1:-1)*Math.cos(angle)*Math.cos(theta)).multiplyScalar(r));
 cam.lookAt(focus);
 if(match&&chase&&mode==='battle'&&(!photo||angle===origin?.angle&&tilt===origin?.tilt&&zoom===origin?.zoom)){
  let s=shots.find(o=>!o.foe&&o.kind!=='gun'&&o.flight),f=planes.find(o=>o.t<3.7);
  if(impactCam){
   let {p,v,t}=impactCam;
   cam.position.copy(p).addScaledVector(v,-26-t*5);cam.position.y=Math.max(8.4,p.y+7.36+t*2.45);
   cam.position.x+=14.9+t*2.1;cam.lookAt(p.x,p.y+2.9,p.z)
  }else if(f||s){
   let p=(s||f).mesh.position,dir=s?s.flight.velocity.clone().normalize():f.goal.clone().sub(f.from).normalize();
   const offset=V(-dir.z,0,dir.x).multiplyScalar(s?3.56:6);
   cam.position.copy(p).addScaledVector(dir,s?-8.3:-10).add(offset);cam.position.y=Math.max(3.1,p.y+(s?3.53:4.5));
   let aim=p.clone().addScaledVector(dir,s?6:11);aim.y-=1.1;cam.lookAt(aim)
  }
 }
 if(match&&!frozen&&!photo&&!quietSky&&kick>.005){cam.position.y+=kick*Math.sin(time*65);cam.position.x+=kick*Math.sin(time*48);kick*=.86}
 if(match?.ops.deepCam&&match.ops.sub?.submerged){
  const sub=match.ops.sub,p=sub.mesh.position,dist=sub.length*(phone?3.43:Math.max(1.105,1.67/a))*clamp(zoom,.78,1.65);
  const dir=angle-1.04;
  cam.position.copy(p).add(V(Math.sin(dir)*dist,Math.min(2.45,.73+tilt*2),-Math.cos(dir)*dist));
  cam.lookAt(p.x,p.y+.69,p.z)
 }
 const cut=match?.echo?.cut;
 if(cut&&!photo&&!match.ops.deepCam&&!quietSky){
  const a=match.elapsed-cut.at,arc=cut.yaw-1.11+a*.23;
  const r=(cut.span*(phone?2.56:1.32)+9)*(1+.13*a);
  cam.position.set(cut.p.x+Math.sin(arc)*r,4.6+a*2.25,cut.p.z+Math.cos(arc)*r);
  cam.lookAt(cut.p.x,3.6+.78*a,cut.p.z);
 }
 cam.updateMatrixWorld()
}
let staticKey='',lastStill=0,readout=0,lastTags=0;
let firstDraw=true,renderedFrames=0;
const frameDue=pacer();
function animate(t){
 if(lostDisplay){last=t;requestAnimationFrame(animate);return}
 if(!frameDue(t)){requestAnimationFrame(animate);return}
 let frameTime=Math.max(0,(t-last)*.001),dt=Math.min(.07,frameTime);last=t;
 if(!$('fps').hidden&&!frozen&&!photo){
  if(!fpsTime)fpsTime=t;
  else if(++fpsFrames&&t-fpsTime>=1000){text('fps',(1000*fpsFrames/(t-fpsTime)).toFixed(1)+' FPS · '+renderer.domElement.width+'×'+renderer.domElement.height);fpsFrames=0;fpsTime=t}
 }else fpsTime=fpsFrames=0;
 port.tick(t);comms.tick(frozen||photo,muted);
 const underwater=match?.ops.deepCam;
 bus?.score(!match?'port':underwater?'deep':match.hp<match.max*.42||match.wave>=3?'alarm':'battle',muted||document.hidden||frozen&&$('paneltitle').textContent!=='声音与配乐',conditions?.mood||0);
 if(!frozen&&!photo&&time>.45)adapt(frameTime);
 if(frozen||photo&&match){
  const key=[innerWidth,innerHeight,phase,skyMode,angle,tilt,zoom,qualityLevel(),stage,lens,time].join('/');
  if(key===staticKey&&t-lastStill<510){requestAnimationFrame(animate);return}
  lastStill=t;staticKey=key
 }else staticKey='';
 const director=match?.echo?.cut;
 document.body.classList.toggle('killcam',!!director&&!frozen&&!photo);
 if(director){
  if(!quietSky&&!frozen&&!photo)dt*=match.elapsed-director.at<.58?.48:.95;
  text('shotLabel',director.final?'ABYSS   /   母舰沉没':'SOURCE  0'+match.wave+'   /   信号中断')
 }
 if(!frozen&&!(photo&&match)){
  if(chase&&impactCam&&impactCam.t<.61)dt*=.64;
  if(match&&match.voyage?.coachUntil>match.elapsed&&!quietSky&&match.voyage.manualStops===0)dt*=.46;
  // Bound individual simulation steps even after a missed display refresh.
  if(mode==='battle'){
   const steps=Math.max(1,Math.ceil(dt/.018)),delta=dt/steps;
   for(let j=0;j<steps&&!frozen;j++){time+=delta;battle(delta)}
  }else time+=dt;
  for(let f of party){if(match?.ops.sub!==f)f.mesh.position.y=Math.sin(time*.81+f.seed)*.095;f.mesh.rotation.x=Math.cos(time*.64+f.seed)*.006;f.mesh.rotation.z=Math.sin(time*.74+f.seed)*.012+(match&&f.scars?.length ? .094*(1-match.hp/match.max):0)}
  for(let i=0;i<flyby.length;i++){
   let m=flyby[i].mesh,q=((time*6.9+46)%155)-74;
   m.position.set(30+q*.71+(i===1?8:i===2?-8:0),13.5+Math.sin(time*.5)*.6+(i===1?1.94:i===2?-.67:0),29-q*.93+(i?7:0));m.rotation.y=-.652;m.rotation.z=.255+Math.sin(time*.56)*.105
  }
 }
 refreshClimate();dispatchBadge();fx.draw();
 coastal.show(!photo);lightsAtSea(time,match,photo,quietSky);polar(time,match,photo,quietSky,conditions,party);
 if(match?.ops){const o=match.ops;o.surface.visible=o.depth>.16&&!o.deepCam&&!photo}
 camera();panorama(time,match,party,conditions,cam,quietSky,photo);wingtrails([...flyby,...planes,...enemies.filter(f=>f.jet),...(match?.ops?[match.ops.wing,...match.ops.air]:[])],cam,time,conditions.night);if(match){if(!photo&&!frozen)scope(match,party,enemies,shots,planes);$('markers').hidden=match.ops.deepCam||chase&&(!!impactCam||planes.some(o=>o.t<3.7)||shots.some(o=>!o.foe&&o.kind!=='gun'&&o.flight));if(t-lastTags>=30||photo||frozen){lastTags=t;markers()}}
 shield.visible=!!match&&(match.shield>0||match.cover>0);
 if(shield.visible){const a=party[0].mesh.position,b=party[1].mesh.position;
 shield.position.set((a.x+b.x)/2,0,(a.z+b.z)/2);shield.scale.set(22+Math.abs(a.x-b.x)*.5,14,25+Math.abs(a.z-b.z)*.5);shield.material.uniforms.pulse.value=time*4}
 let releaseWarmup;
 if(firstDraw){
  firstDraw=false;
  fx.prime();const objects=[ordnance('gun'),ordnance('missile'),shield.clone()];
  for(const mesh of objects){mesh.position.set(0,-5000,0);mesh.frustumCulled=false;mesh.visible=true;scene.add(mesh)}
  releaseWarmup=()=>scene.remove(...objects)
 }
 render(time,preview?(pick.isShip?[{mesh:preview,length:38,v:pick}]:[]):[...party.filter(f=>!f.submerged),...(match?.convoy?[match.convoy]:[]),...enemies.filter(e=>!e.jet&&!e.dead)],conditions.mood,conditions.rain,conditions,match?.ops);
 releaseWarmup?.();renderedFrames++;
 requestAnimationFrame(animate)
}
addEventListener('pointerdown',unlock,{once:true});
document.addEventListener('visibilitychange',()=>{comms.tick(frozen||photo,muted);if(document.hidden&&bus)bus.score('port',true)});
load();home();let last=performance.now();openHub();requestAnimationFrame(animate);
