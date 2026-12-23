const fs=require('fs'),html=fs.readFileSync('index.html','utf8').replaceAll('localStorage.', 'window.fakeStorage.');
for(const [name,commands] of Object.entries({port:[],huntBrief:['hunt'],hunt:['hunt',0],scan:['hunt',0,'sweep'],lure:['hunt',0,'bait'],finalBrief:['story',0],tour:['cruise'],sail:['story',0,0],raid:['story',1,0],plot:['story'],dock:['yard'],expanded:['story',0,0,'cmd'],classic:['legacy'],aim:['story',0,0,'sight']})){
 const code=commands.map(s=>typeof s==='number'?'document.querySelector("#options").children['+s+'].click()':'document.getElementById("'+s+'").click()').join(';');
 fs.writeFileSync('checks/'+name+'.html',html.replace('<body','<script>window.fakeStorage={getItem:()=>null,setItem:()=>{}}</script><body').replace('</body>','<script>setTimeout(()=>{'+code+'},300)</script></body>'))
}
