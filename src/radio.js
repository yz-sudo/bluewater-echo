import lines from '../tools/lines.json';
// The public build includes only script text. Each station has its own two-note call sign.
export const calls=lines.map(([speaker,...words],i)=>words.map((text,j)=>({
 name:(j===1&&(i===0||i===5)||i===9&&j===2)?'北辰':speaker,
 text, duration:Math.min(10,Math.max(3.2,1+Array.from(text).length/5.4))
})));
export function chime(mix,name){
 const ac=mix.ac,t=ac.currentTime;
 const hz=({'曙光':[659,988],'风筝':[880,659],'北辰':[494,587]})[name];
 if(!hz)return;
 hz.forEach((freq,i)=>{
  const o=ac.createOscillator(),gain=ac.createGain(),at=t+i*.106;
  o.frequency.value=freq;gain.gain.setValueAtTime(0,at);
  gain.gain.linearRampToValueAtTime(.078,at+.009);
  gain.gain.exponentialRampToValueAtTime(.0001,at+.154);
  o.connect(gain).connect(mix.channel);o.start(at);o.stop(at+.16);
  o.onended=()=>{gain.disconnect();o.disconnect()}
 })
}
export function radio(getMix,settings){
 const el=document.getElementById('comms'),talker=el.querySelector('b'),words=el.querySelector('span'),bar=el.querySelector('i');
 el.setAttribute('role','status');el.setAttribute('aria-live','polite');
 let live=null,last=0,offset=0;
 function stop(){live=null;el.hidden=true;el.classList.remove('epilogue')}
 function play(id,index=0,ending=false){
  stop();const line=calls[id]?.[index];if(!line)return;
  live={...line,ending};offset=last=0;
  talker.textContent=line.name;words.textContent=line.text;
  el.classList.toggle('epilogue',ending);el.dataset.station=line.name;
  const mix=getMix();
  if(!document.hidden&&settings.voice>0&&mix?.ac.state==='running')chime(mix,line.name);
  tick(false)
 }
 function tick(paused){
  if(!live)return;
  if((paused&&!live.ending)||document.hidden){last=0;el.hidden=true;return}
  const now=performance.now()/1000;
  if(last)offset+=Math.max(0,now-last);
  if(offset>=live.duration){stop();return}
  last=now;el.hidden=false;bar.style.transform='scaleX('+offset/live.duration+')'
 }
 return {play,tick,stop}
}
