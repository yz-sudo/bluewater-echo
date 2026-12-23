// Layered Web Audio effects, entirely offline. One master bus for muting and limiting.
export function mixer(context){
 const ac=context,master=ac.createGain(),limiter=ac.createDynamicsCompressor();
 master.gain.value=.57;limiter.threshold.value=-16;limiter.ratio.value=6;limiter.attack.value=.004;limiter.release.value=.225;
 // Soft-knee safety stage after compressor makeup gain. Quiet details stay linear.
 const ceiling=ac.createWaveShaper();
 ceiling.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/2048-1,u=Math.abs(x);
  return u<.68?x:Math.sign(x)*(.68+.29*Math.tanh((u-.68)/.29))
 });
 master.connect(limiter).connect(ceiling).connect(ac.destination);
 const buf=ac.createBuffer(1,Math.ceil(ac.sampleRate*2.36),ac.sampleRate);
 const samples=buf.getChannelData(0);
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
 // Original score “Undertow”. Short lookahead on the audio clock keeps the
 // pulse in time while the graphics renderer changes resolution or frame rate.
 const music=ac.createGain(),effects=ac.createGain(),scoreBus=ac.createGain(),depth=ac.createBiquadFilter();
 music.gain.value=.62;effects.gain.value=.86;scoreBus.gain.value=.92;
 depth.frequency.value=18000;depth.Q.value=.42;
 const bed=ac.createGain(),channel=ac.createGain(),cut=ac.createBiquadFilter(),airband=ac.createBiquadFilter(),presence=ac.createBiquadFilter();
 music.connect(bed);effects.connect(depth).connect(bed);bed.connect(master);scoreBus.connect(music);
 cut.type='highpass';cut.frequency.value=190;
 airband.type='lowpass';airband.frequency.value=4150;
 presence.type='peaking';presence.frequency.value=1720;presence.gain.value=2.8;presence.Q.value=1.2;
 channel.connect(cut).connect(presence).connect(airband).connect(master);
 let talking=false;
 function duck(on){
  if(talking===on)return;
  talking=on;set(bed.gain,on?.38:1,on?.025:.23)
 }
 const delay=ac.createDelay(),echo=ac.createGain(),dull=ac.createBiquadFilter();
 delay.delayTime.value=.346;echo.gain.value=.23;dull.frequency.value=1700;
 scoreBus.connect(delay).connect(dull).connect(echo).connect(music);echo.connect(delay);
 const air=ac.createGain(),wind=ac.createBiquadFilter();wind.type='lowpass';wind.frequency.value=425;air.gain.value=0;
 wind.connect(air).connect(effects);
 let sea=null,next=0,step=0,state='',asleep=true,lastGust=0;
 const set=(g,v,t=.08)=>g.setTargetAtTime(v,ac.currentTime,t);
 function levels(song,sfx,voice=.94){set(channel.gain,voice*1.36);set(music.gain,song);set(effects.gain,sfx)}
 const chord=[[38,45,53,64],[34,41,50,57],[41,48,57,60],[36,43,52,62],[38,45,53,60],[34,41,48,57],[31,38,46,57],[33,40,49,55]];
 const theme=[69,72,74,76,77,76,72,69,65,69,67,64,62,65,64,61];
 function note(t,n,dur,vol,attack,pan=0,type='sine',detune=0){
  const src=ac.createOscillator(),env=ac.createGain(),g=env.gain;
  src.frequency.value=440*2**((n-69)/12);src.type=type;src.detune.value=detune;
  g.setValueAtTime(0,t);g.linearRampToValueAtTime(vol,t+attack);g.exponentialRampToValueAtTime(.0001,t+dur);
  src.connect(env);
  if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;env.connect(p).connect(scoreBus)}else env.connect(scoreBus);
  src.start(t);src.stop(t+dur+.02)
 }
 function drum(t,level){
  const k=ac.createOscillator(),g=ac.createGain();
  k.frequency.setValueAtTime(146,t);k.frequency.exponentialRampToValueAtTime(39,t+.113);
  g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(level,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+.58);
  k.connect(g).connect(scoreBus);k.start(t);k.stop(t+.61);
  note(t,45,.34,.27*level,.008,.15,'triangle')
 }
 function score(mode,paused,storm=0){
  const now=ac.currentTime;
  if(paused){if(!asleep){set(scoreBus.gain,0);set(air.gain,0);asleep=true}return}
  const deep=mode==='deep',alarm=mode==='alarm',slow=mode==='port'||deep;
  if(asleep||state!==mode){
   if(!sea){sea=ac.createBufferSource();sea.buffer=buf;sea.loop=true;sea.connect(wind);sea.start()}
   state=mode;asleep=false;next=now+.025;step-=step%8;lastGust=-10;
   set(depth.frequency,deep?760:18000,.24);set(scoreBus.gain,deep?.69:slow?.9:1.07,.11)
  }
  if(now-lastGust>.24){
   lastGust=now;set(air.gain,(deep?.063:.116+storm*.23)*(.78+.25*Math.cos(now*1.08)),.29);
   set(wind.frequency,deep?170:430+storm*520+101*Math.sin(now*.85),.26)
  }
  if(next<now)next=now+.01;
  const beat=deep?.445:alarm?.222:slow?.401:.288;
  while(next<now+.28){
   const i=step%8,bar=Math.floor(step/8)%8,c=chord[bar],t=next;
   if(!i){
    for(let j=0;j<4;j++){
     note(t,c[j],beat*12,j?.089:.217,beat*(j?1.9:.38),j%2?.42:-.42,'triangle',-4);
     note(t+.028,c[j],beat*11,.063,beat*1.42,j%2?-.53:.53,'sine',6)
    }
    if(deep)note(t+.03,86,2.29,.056,.016,.6)
   }
   if(!slow&&(i===0||i===4||i===3||alarm&&i===7))drum(t,i%4?.158:.328);
   if(!slow||i%2===0){
    const n=c[[0,1,2,1,3,2,1,2][i]];
    note(t,n+(slow?12:alarm?0:12),beat*(slow?4:2.2),deep?.041:.101,.025,.47*Math.sin(step*1.7),'triangle');
    if(alarm)note(t+beat*.5,c[1],.24,.086,.019,-.25,'triangle')
   }
   if(i%4===0&&!deep){
    const n=theme[bar*2+i/4];
    note(t,n,beat*6,.107,.108,-.16);note(t+.014,n-12,beat*5,.076,.157,.23,'triangle',-6)
   }
   next+=beat;step=(step+1)%128
  }
 }
 const last=new Map();
 function play(kind='select',pan=0,volume=1){
  const t=ac.currentTime;
  if(last.has(kind)&&t-last.get(kind)<(kind==='gun'?.044:.075))return;
  last.set(kind,t);
  const out=ac.createGain();out.gain.value=volume;
  if(ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=Math.max(-.9,Math.min(.9,pan));out.connect(p).connect(effects)}else out.connect(effects);
  function env(source,start,dur,gain,attack){
   const g=ac.createGain(),time=t+start;
   g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(gain,time+attack);
   g.gain.exponentialRampToValueAtTime(.0001,time+dur);source.connect(g).connect(out)
  }
  function tone(freq,end,dur,amp,delay=0,wave='sine',attack=.006){
   const o=ac.createOscillator();o.type=wave;o.frequency.setValueAtTime(freq,t+delay);
   o.frequency.exponentialRampToValueAtTime(end,t+delay+dur);
   env(o,delay,dur,amp,attack);o.start(t+delay);o.stop(t+delay+dur+.02)
  }
  function noise(freq,end,dur,amp,delay=0,attack=.006,filter='lowpass'){
   const src=ac.createBufferSource(),b=ac.createBiquadFilter();src.buffer=buf;b.type=filter;b.Q.value=.82;
   b.frequency.setValueAtTime(freq,t+delay);b.frequency.exponentialRampToValueAtTime(end,t+delay+dur);
   src.connect(b);env(b,delay,dur,amp,attack);src.start(t+delay,Math.random()*.19,dur)
  }
  switch(kind){
   case 'sonar':
    for(let i=0;i<4;i++)tone(913,891,1.48,.24*.39**i,i*.28,'sine',.017);
    noise(163,47,1.84,1.27,0,.17);break;
   case 'radio':
    noise(2400,1700,.28,.23,.0,.018,'bandpass');tone(817,817,.093,.111);tone(1277,1277,.127,.123,.11);break;
   case 'catapult':
    noise(4290,353,.76,.85);tone(78,358,1.55,.243,0,'triangle',.23);
    noise(411,4790,2.11,1.24,.09,.46,'bandpass');noise(1680,377,1.55,.78,.77,.22);break;
   case 'arrest':
    tone(170,61,1.37,.28,0,'triangle',.1);noise(1812,147,1.54,1.52,0,.064);
    tone(2150,360,.56,.059,.17);noise(3952,763,.23,.62,.37);break;
   case 'torpedo':
    for(let j=0;j<2;j++){noise(2436,177,1.91,1.07,.19*j,.11,'bandpass');tone(166,49,.55,.56,.19*j,'triangle');noise(397,82,1.8,1.07,.13+.19*j,.135)}break;
   case 'cash':for(let j=0;j<4;j++){let n=[587,880,1175,1318][j];tone(n,n,.89,.154,j*.087)}break;
   case 'thunder':
    noise(800,112,1.86,1.32,.24,.035);noise(181,41,2.05,1.46,.51,.138);
    tone(68,32,1.84,.43,.31,'triangle',.1);noise(337,46,1.51,.74,.98,.172);break;
   case 'gun':
    tone(97,33,.81,.61,.021);noise(360,76,1.63,1.04,.263,.033);tone(1556,942,.19,.057,.19,'triangle');
    noise(5300,740,.146,.84);tone(154,37,.474,.96,0,'triangle');noise(830,69,.981,1.84,.013,.018);
    noise(1465,274,.462,.34,.119);noise(913,87,.788,.37,.235);tone(937,306,.11,.084,.156,'square');break;
   case 'rocket':
    noise(3250,375,1.326,.87,0,.121,'bandpass');noise(1057,143,1.1,.91,0,.077);
    tone(92,46,.607,.42,0,'triangle');tone(784,171,1.156,.093,.044,'sine',.11);break;
   case 'hit':
    tone(66,31,1.8,.56,.024);noise(987,151,1.65,.79,.51,.12);
    noise(4312,271,.361,1.32);noise(671,65,1.93,2.91,.032,.053);tone(118,28,1.32,1.02,.022,'triangle',.027);
    for(let i=0;i<5;i++)noise(2841,478,.24,.44,.14+Math.random()*.43);
    noise(281,42,1.54,1.67,.324,.039);break;
   case 'splash':noise(2466,740,1.12,.76,.0,.065);noise(578,94,1.61,1.23);break;
   case 'jet':noise(681,1746,1.83,.88,0,.284);tone(117,418,1.68,.14,.05,'sine',.232);break;
   case 'alert':tone(728,599,.191,.17);tone(728,599,.191,.17,.216);break;
   case 'win':for(let j=0;j<4;j++)tone([330,412,493,659][j],[330,412,493,659][j],.951,.23,.116*j);break;
   case 'shield':tone(311,1531,.69,.149);noise(1221,4200,.581,.182,.0,.063,'bandpass');break;
   default:tone(601,340,.097,.112)
  }
 }
 return {ac,duck,channel,play,levels,score,mute(on){master.gain.cancelScheduledValues(ac.currentTime);master.gain.setTargetAtTime(on?0:.57,ac.currentTime,.011)}}
}
