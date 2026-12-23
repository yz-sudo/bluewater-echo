const esbuild=require('esbuild'),fs=require('fs');
const src=fs.readFileSync('src/audio.js','utf8').replace('export function mixer','function mixer');
const test=`
async function run(){
 for(let name of ['gun','rocket','hit','splash','shield','thunder','catapult','arrest','radio','torpedo','sonar','cash','port','battle','alarm','deep','silence']){
  let c=new OfflineAudioContext(2,96000,48000),audio=mixer(c);
  const score=['port','battle','alarm','deep'].includes(name);if(score){audio.levels(1,0);audio.score(name,false)}else if(name!=='silence')audio.play(name,.6,.7);
  const buf=await c.startRendering();
  const stats=[0,1].map(ch=>Math.sqrt(buf.getChannelData(ch).reduce((s,v)=>s+v*v,0)/96000));
  const peak=buf.getChannelData(1).reduce((s,v)=>Math.max(s,Math.abs(v)),0);
  const ok=name==='silence'?peak===0:(score?stats[1]>.001:stats[1]>stats[0])&&stats[0]>.00001&&peak<1;
  document.querySelector('pre').textContent+=name+'  '+(ok?'PASS':'FAIL')+'    peak '+peak.toFixed(3)+'   L / R '+stats.map(v=>v.toFixed(4)).join(' / ')+'\\n'
 }
}
run().catch(e=>document.querySelector('pre').textContent=e.stack)
`;
fs.writeFileSync('checks/audio.html','<body style="background:#082031;color:white;font:17px monospace"><pre></pre><script>'+src+test+'</script>');
