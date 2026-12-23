// TapTap Play host adapter. The AI may read the save, but cannot change it.
const hostZH=HARBOR_ZH,hostEN=HARBOR_EN;
let hostWords=hostZH;
const inPlay=window.parent!==window;
const playHost={run:!inPlay,ai:inPlay,muted:false,demo:0,next:0,boot:false,done:false};
const tell=(type,value={})=>{if(inPlay)parent.postMessage({__g:1,type,...value},'*')};
let playData=Object.create(null);
try{if(inPlay)Object.assign(playData,JSON.parse(window.name||'{}').feedStore||{})}catch{}
const playStore={
 getItem(k){if(!inPlay)return window.localStorage.getItem(k);return playData[k]??null},
 setItem(k,v){if(!inPlay)return window.localStorage.setItem(k,v);if(playHost.ai||playData[k]===String(v))return;
  playData[k]=String(v);tell('store',{data:playData})}
};
function hostAudio(){
 if(!inPlay)return;
 if(!playHost.run||playHost.muted||document.hidden||muted){ac?.suspend().catch(()=>{});return}
 unlock()
}
function frameInfo(){
 const m=match,best=Number(playData['bluewater-echo-score-v1'])||0;
 const score=m?.echo?.score??m?.kills??0;
 return {round:m?.wave||1,score,best,personalScore:playHost.ai?0:score,over:playHost.done||typeof m?.won==='boolean',label:m?.echo?(m.echo.strike?hostWords.counter:m.echo.source?.dead&&m.echo.boss?hostWords.boss:hostWords.target):m?.voyage?.name||hostWords.port,audio:ac?.state||'none'}
}
const dot=document.createElement('div');
dot.style.cssText='position:fixed;z-index:9000;pointer-events:none;width:22px;height:22px;transform:translate(-50%,-50%);border-radius:100%;background:#fff;box-shadow:0 0 0 6px #fff5,0 1px 8px #123;display:none';
let tapLeft=0;
function switchPlay(ai){
 playHost.ai=ai;playHost.demo=0;playHost.next=0;playHost.done=false;
 dot.style.display='none';tapLeft=0;helm.release();held=null;
 document.body.classList.toggle('watching',ai);
 if(photo)photo=false;
 earnedQueue.length=0;badgeEnd=0;
 if(mode!=='home'||match||!$('drawer').hidden)home();
 startBattle('hunt');last=performance.now();
}
function hostStep(dt){
 if(!inPlay||!playHost.ai||!playHost.run||!match)return;
 playHost.demo+=dt;tapLeft-=dt;
 if(tapLeft<=0)dot.style.display='none';
 if(playHost.demo>6.5||frozen||match.wave>1||match.wait>0&&match.wait<.48){
  playHost.done=true;tell('state',frameInfo());switchPlay(true);return
 }
 const action=[[.36,'sweep'],[.88,1],[1.46,0],[2.05,2],[3.58,0],[4.85,5]][playHost.next];
 if(!action||playHost.demo<action[0]||match.wait)return;
 playHost.next++;let b=typeof action[1]==='string'?$(action[1]):$('skills').children[action[1]];
 if(!b||b.disabled)return;
 const r=b.getBoundingClientRect();
 dot.style.left=(r.left+r.width/2)+'px';dot.style.top=(r.top+r.height/2)+'px';dot.style.display='block';tapLeft=.29;
 b.click()
}
function launchPlay(){
 if(!inPlay){openHub();return}
 document.body.appendChild(dot);document.body.classList.add('playHost');
 function safe(s){if(!s)return;for(const k of ['left','right','top','bottom'])document.documentElement.style.setProperty('--n'+k[0],Math.max(8,Number(s[k])||0)+'px')}
 function setMode(m){if((m==='human'||m==='ai')&&playHost.ai!==(m==='ai'))switchPlay(m==='ai')}
 window.addEventListener('message',e=>{
  const m=e.data;if(e.source!==parent||!m?.__h)return;
  if(m.type==='locale'||m.type==='init'){
   const lang=m.lang||m.locale;if(typeof lang==='string')hostWords=lang.startsWith('en')?hostEN:hostZH
  }
  if(m.type==='init'){safe(m.safe);playHost.muted=!!m.muted;setMode(m.mode);hostAudio();tell('ready',frameInfo())}
  if(m.type==='run'){playHost.run=!!m.on;last=performance.now();if(!playHost.run){helm.release();held=null}hostAudio()}
  if(m.type==='mode'){setMode(m.mode);tell('state',frameInfo())}
  if(m.type==='safe')safe(m.safe);
  if(m.type==='restart'&&playHost.ai)switchPlay(true);
  if(m.type==='mute'){playHost.muted=!!m.muted;hostAudio()}
  if(m.type==='unlock')hostAudio()
 });
 document.addEventListener('visibilitychange',hostAudio);
 addEventListener('keydown',e=>{if(['PageUp','PageDown','Escape'].includes(e.key)){e.preventDefault();e.stopImmediatePropagation();tell('key',{key:e.key})}else if(playHost.ai||!playHost.run)e.stopImmediatePropagation()},true);
 for(const k of ['contextmenu','dragstart'])addEventListener(k,e=>e.preventDefault());
 setInterval(()=>{if(playHost.run&&!document.hidden)tell('state',frameInfo())},780);
 switchPlay(true);playHost.boot=true;tell('ready',frameInfo())
}
