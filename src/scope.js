// Fixed north-up plot. Contact markers are projected from current scene positions.
export function radar(canvas,onChoose){
 const c=canvas.getContext('2d'),TAU=2*Math.PI,L=208;
 canvas.width=canvas.height=416;
 const aqua='#88f5e4',gold='#ffce73',red='#ff7361',white='#f3fcff';
 let picking=[],tick=-1;
 let touring=false;const coord=p=>touring?[104+.8*p.x,104+.8*p.z]:[104+1.221*p.x,104+1.221*(p.z+25)];
 function disk(x,y,r,color,fill=false){
  c.beginPath();c.arc(x,y,r,0,TAU);
  if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
 }
 function line(x,y,X,Y,color,w=1){
  c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();c.lineWidth=1
 }
 function icon(p,angle,color,jet=false,size=4){
  const [x,y]=coord(p);c.save();c.translate(x,y);c.rotate(-angle);c.scale(size,size);
  c.beginPath();const points=jet?[[0,-1.52],[.39,-.42],[1.26,.326],[1.26,.657],[.24,.353],[.42,1.07],[0,.87],[-.42,1.07],[-.24,.353],[-1.26,.657],[-1.26,.326],[-.39,-.42]]:[[0,-1.4],[.746,-.386],[.64,1.08],[-.64,1.08],[-.746,-.386]];
  for(let [u,v] of points)c.lineTo(u,v);c.closePath();c.fillStyle=color;c.fill();c.restore()
 }
 canvas.onpointerdown=e=>{
  const box=canvas.getBoundingClientRect(),x=(e.clientX-box.left)/box.width*L,y=(e.clientY-box.top)/box.height*L;
  let closest=17,hit=null;
  for(const p of picking){let d=Math.hypot(p.x-x,p.y-y);if(d<closest){hit=p.unit;closest=d}}
  if(hit)onChoose(hit)
 };
 return (m,party,enemies,shots,planes,force=false)=>{
  if(!force&&m.elapsed>=tick&&m.elapsed<tick+.033)return;tick=m.elapsed;
  c.setTransform(2,0,0,2,0,0);c.clearRect(0,0,L,L);picking=[];
  const bg=c.createRadialGradient(104,104,8,104,104,99);bg.addColorStop(0,'#123d49');bg.addColorStop(1,'#061b2a');
  touring=!!m.cruise;disk(104,104,96,bg,true);
  c.save();c.beginPath();c.arc(104,104,95,0,TAU);c.clip();
  for(let i=-4;i<=4;i++){
   const u=104+i*21.5;
   line(0,u,208,u,'#6cdad81a');line(u,0,u,208,'#6cdad81a')
  }
  for(const r of [23,46,69,92])disk(104,104,r,'#86dddc42');
  c.setLineDash([3,5]);line(104,0,104,208,'#7adadd6e');line(0,104,208,104,'#7adadd6e');c.setLineDash([]);
  const a=m.elapsed*1.31-1.57;
  const sweep=c.createConicGradient(a,104,104);
  sweep.addColorStop(0,'#61ffd500');sweep.addColorStop(.82,'#61ffd500');sweep.addColorStop(1,'#61ffd540');
  disk(104,104,94,sweep,true);line(104,104,104+94*Math.cos(a),104+94*Math.sin(a),'#7cffdfa8');
  if(m.voyage){
   const v=m.voyage;
   for(const [o,r,col] of [[v.done?null:v.zone,11,'#ffda73'],[v.drop,6,'#3fffe0'],[v.storm,12,'#ff453b']])if(o){
    const [x,y]=coord(o);disk(x,y,r,col+'66',true);disk(x,y,r,col);disk(x,y,2.7,col,true)
   }
  }
  if(m.scout&&m.scout.hold<4){
   const [x,y]=coord({x:m.scout.x,z:18});disk(x,y,8,'#6fffe999',true);disk(x,y,11,'#71ffdf');
   c.strokeStyle='#ffec9f';c.lineWidth=2;c.beginPath();c.arc(x,y,10,-Math.PI/2,-Math.PI/2+TAU*m.scout.hold/4);c.stroke();c.lineWidth=1
  }
  if(m.strike||m.echo?.strike){
   const r=m.strike||m.echo.strike;const [u,v]=coord(r.aim),safe=r.safe||r.guarded;
   disk(u,v,10,safe?'#67ffee55':'#ff422888',true);disk(u,v,10,safe?'#82fedd':'#ff794e')
  }
  let [sx,sy]=coord(party[0].mesh.position);
  if(m.echo){
  const h=m.echo,age=m.elapsed-h.sweep;
  if(age<2.4){const [ax,ay]=coord(h.origin);disk(ax,ay,age*67,'#75ffe3')}
  if(h.decoy){
   const [ax,ay]=coord(h.decoy.mesh.position);disk(ax,ay,5,'#65fff1',true);disk(ax,ay,9+(m.elapsed-h.cast)%1*11,'#65fff1')
  }
 }
 if(m.lock){let [x,y]=coord(m.lock.mesh.position);c.setLineDash([3,4]);line(sx,sy,x,y,'#ffd9879c');c.setLineDash([])}
  if(m.convoy){
   const [x,y]=coord(m.convoy.mesh.position);
   c.setLineDash([2,3]);line(x,y,104+1.221*m.convoy.channel,103,'#ffd384ca');c.setLineDash([]);disk(104+1.221*m.convoy.channel,103,4,gold);
   icon(m.convoy.mesh.position,0,gold,false,4.4)
  }
  for(const f of party)icon(f.mesh.position,f.mesh.rotation.y,aqua,false,f===party[0]?5.48:4);
  const [ex,ey]=coord(party[1].mesh.position);
  if(m.order===0&&m.formed)disk(ex,ey,19,m.autoAA>0?'#7aa9b255':'#77ffd470');
  if(m.shield>0||m.cover>0)disk(sx,sy,23,'#55ddffbb');
  if(m.site&&!m.site.dead){
   const [x,y]=coord(m.site.mesh.position);
   picking.push({x,y,unit:m.site});c.save();c.translate(x,y);c.rotate(.785);
   c.fillStyle='#ffac5b';c.fillRect(-3.7,-3.7,7.4,7.4);c.restore();
   if(m.lock===m.site)disk(x,y,9,gold)
  }
  if(m.ops){
   for(const f of [m.ops.wing,...m.ops.air])icon(f.mesh.position,f.mesh.rotation.y,aqua,true,3.8);
   for(const f of m.ops.fish)icon(f.mesh.position,f.mesh.rotation.y,white,false,2.5)
  }
  for(const f of planes)icon(f.mesh.position,f.mesh.rotation.y,white,true,3.66);
  for(const e of enemies){
   if(e.dead)continue;
   const [x,y]=coord(e.mesh.position);picking.push({x,y,unit:e});
   if(m.echo&&m.echo.reveal<=m.elapsed&&!e.jet&&e!==m.echo.boss&&!m.echo.source.dead){
    disk(x,y,4,'#f58c68',true);disk(x,y,7,'#ffbc99')
   }else icon(e.mesh.position,e.mesh.rotation.y,m.echo&&(e===m.echo.source||m.echo.source.dead&&e===m.echo.boss)?gold:red,e.jet,4.6);
   if(e===m.lock){
    disk(x,y,9.12+Math.sin(m.elapsed*4)*.73,gold);
    for(let i of [-1,1]){line(x+i*7,y,x+i*12,y,gold);line(x,y+i*7,x,y+i*12,gold)}
   }
  }
  for(const s of shots){
   if(!s.flight||s.kind==='gun')continue;
   const [x,y]=coord(s.mesh.position),v=s.flight.velocity;
   line(x,y,x-v.x*.169,y-v.z*.169,s.diverted?aqua:s.foe?'#ff775d':'#ceeefaad',1.34);disk(x,y,s.foe?2.26:1.54,s.foe?gold:white,true);
  }
  for(const i of m.interceptors){const [x,y]=coord(i.mesh.position);disk(x,y,2,'#54ebff',true)}
  c.restore();
  for(let i=0;i<72;i++){
   const a=i/72*TAU;
   let r=i%3?93:89;
   line(104+Math.sin(a)*r,104+Math.cos(a)*r,104+Math.sin(a)*95,104+Math.cos(a)*95,'#adefe795')
  }
  disk(104,104,96,'#a0e7dcaa');c.fillStyle='#d3f6f0';c.font='bold 10px monospace';c.textAlign='center';c.fillText('N',104,8);
  c.fillStyle='#84eada';c.font='bold 10px monospace';c.fillText('W',5,107);c.fillText('E',203,107);c.fillText('S',104,208)
 }
}
