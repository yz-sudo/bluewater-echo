const fs=require('fs');
let html=fs.readFileSync(process.argv[2]||'dist/play/index.html','utf8');
// srcdoc has no project base URL. Inline only in the local test fixture.
for(const asset of ['dawn.jpg','cumulus.webp','spectrum.webp']){
 const type=asset.endsWith('jpg')?'jpeg':'webp';
 const url='data:image/'+type+';base64,'+fs.readFileSync('art/'+asset).toString('base64');
 html=html.replaceAll('./art/'+asset,url)
}
const harness=`<style>*{margin:0}iframe{border:0;width:100%;height:100%}pre{background:#071827;color:#fff;position:absolute;z-index:9;top:0;white-space:pre-wrap;font:16px/1.5 monospace;}</style><iframe id="g" allow="autoplay"></iframe>
<script>
const frame=document.getElementById('g'), game=frame.contentWindow,log=[];
const send=(type,p={})=>game.postMessage({type,__h:1,...p},'*');
let boot=false, stores=0,beats=0;
const doc=()=>frame.contentDocument, get=id=>doc().getElementById(id);
const check=(b,k)=>log.push((b?'PASS ':'FAIL ')+k);
window.onmessage=e=>{
 const m=e.data;if(e.source!==game||!m?.__g)return;
 if(m.type==='store')stores++;
 if(m.type==='state')beats++;
 if(m.type!=='ready'||boot)return;
 boot=true;send('init',{mode:'ai',muted:true,safe:{top:35,right:60,bottom:50}});send('run',{on:true});
 setTimeout(()=>{
 check(doc().body.classList.contains('watching')&&get('sweep').disabled,'demo scanned');
 check(!stores&&beats,'heartbeat, no demo saves');send('run',{on:false});
 const before=get('sweep').lastChild.textContent;
 setTimeout(()=>{
 check(before===get('sweep').lastChild.textContent,'suspended');
 send('mode',{mode:'human'});send('safe',{top:25,right:0,bottom:17});send('run',{on:true});
 setTimeout(()=>{
 check(!get('sweep').disabled&&!doc().body.classList.contains('watching'),'fresh player');
 get('sweep').click();get('skills').children[0].click();get('skills').children[1].click();
 check(get('sweep').disabled,'player weapons');
 get('pause').click();get('options').lastChild.click();
 check(!get('harbor').hidden,'return to port');get('legacy').click();get('preset').click();
 check(!get('home').hidden,'loadout input');
 setTimeout(()=>{check(stores>0,'player save');send('mode',{mode:'ai'});setTimeout(()=>{
 check(doc().body.classList.contains('watching')&&!get('battle').hidden,'restart demo');
 const p=document.createElement('pre');p.textContent=log.join('\\n');document.body.append(p)},330)},220)
 },330)
 },330)
 },2100)
};
frame.srcdoc=${JSON.stringify(html).replaceAll('</script','<\\/script')};
</script>`;
fs.writeFileSync('checks/play.html',harness);
