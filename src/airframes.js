import {airSpec} from './aviation.js';import {sample} from './geometry.js';
import {rib,patch,pod,facet} from './geometry.js';
import * as T from 'three';
const pi=Math.PI,dark=0x17242d,iron=0x3e515f,glass=0x0a2536,slate=0x586977,steel=0x99a7b3,white=0xc2cace,amber=0xffb135,black=0x10161d,edge=0x657789;
function nozzle(b,x,y,z,r,n){
 const ring=(s,depth,a)=>[x+Math.cos(a)*s*r,y+Math.sin(a)*s*r,z+depth*r];
 b.cyl(x,y,z-.025,r*.89,.022,black,r*.875,24,pi/2);
 b.cyl(x,y,z-.012,r*.56,.019,0x473930,r*.499,24,pi/2);
 for(let j=0;j<n;j++){
  let a=2*pi*j/n,d=pi*1.91/n;
  facet(b,[ring(1.07,-1.31,a),ring(1.07,-1.31,a+d),ring(.9,.17,a+d*.83),ring(.89,.17,a+.06*d)],j%2?0x4a5153:0x636669);
  facet(b,[ring(.9,.17,a),ring(.9,.17,a+d),ring(.69,-.18,a+d),ring(.69,-.18,a)],iron);
  if(n>=14)rib(b,ring(.56,-.013,a),ring(.11,-.022,a+.24),r*.028,slate,r*.013,4)
 }
}
function foil(b,s,frames,c){
 // Each section is defined by its span, leading edge, trailing edge, camber and thickness.
 const sections=frames.map(([x,a,z,y,h])=>{
  let ring=[];
  for(let j=0;j<=48;j++){
   let angle=pi*2*j/48,u=.5-.5*Math.cos(angle),v=Math.sin(angle)*(.88-.58*u);
   ring.push([s*x,y+h*(.16*Math.sin(pi*u)+v),a+(z-a)*u])
  }return ring
 });
 let skin=[];
 for(let i=1;i<sections.length;i++)for(let n=0;n<7;n++)skin.push(sections[i-1].map((a,j)=>a.map((v,k)=>v+(sections[i][j][k]-v)*n/7)));
 skin.push(sections.at(-1));patch(b,skin,c,true);facet(b,sections.at(-1),edge);
 for(let i=1;i<frames.length;i++){
  let [x,a,z,y,h]=frames[i-1],[u,p,q,j,t]=frames[i];
  let at=(f,r)=>[s*(x+(u-x)*f),y+(j-y)*f+(h+(t-h)*f)*(.16*Math.sin(pi*r)+Math.sqrt(4*r*(1-r))*(.88-.58*r))+.0016,(a+(z-a)*r)*(1-f)+(p+(q-p)*r)*f];
  for(let r of [.065,.735,.913])rib(b,at(0,r),at(1,r),.0026,iron,.0021,4);
  for(let f of [.41,.85])rib(b,at(f,.735),at(f,.998),.0025,iron,.0025,4);
  for(let k=1;k<14;k++){
   let f=k/14;
   rib(b,at(f,.745),at(f,.757),.0027,steel,.0025,5)
  }
  for(let f of [.41,.85])rib(b,at(f,.707),at(f,.783),.0063,slate,.0047,8);
  facet(b,[at(0,.07),at(1,.07),at(1,.104),at(0,.104)],steel);
  if(i===frames.length-1){
   facet(b,[at(.88,.16),at(1,.16),at(1,.83),at(.88,.83)],iron);
   b.ell(...at(.98,.18),.021,.013,.039,s>0?0x49f2ce:0xff5135)
  }
 }
}
function vertical(b,s,x,y,z,h,lean,paint,wide){
 const point=(u,v,side=0)=>[x+s*(lean*v+side*.019*(1-v*.73)),y+v*h,z+v*h*.61+u*(wide-.55*wide*v)];
 let planes=[];
 for(let j=0;j<=14;j++){
  let row=[];
  for(let i=0;i<=32;i++){let a=i*pi/16;row.push(point(.5-.5*Math.cos(a),j/14,Math.sin(a)))}planes.push(row)
 }
 patch(b,planes,paint,true);
 for(let d of [-1,1]){
  function stripe(x1,y1,x2,y2,c){facet(b,[point(x1,y1,d),point(x1,y2,d),point(x2,y2,d),point(x2,y1,d)],c)}
  stripe(0,.898,1,1,iron);stripe(.01,.853,.98,.882,steel);stripe(.68,.14,.704,.86,slate);stripe(.115,.693,.573,.718,0x3d5062);stripe(.13,.738,.45,.755,0xa3b2bc)
 }
}
function cockpit(b,z,h,scale,paint){
 const sections=[[-.41,.012,.007],[-.32,.073,.067],[-.14,.106,.123],[.025,.111,.128],[.18,.097,.096],[.31,.066,.055],[.405,.012,.006]];
 let frames=sections.map(([d,w,r])=>[z+d*scale,w*scale,r*scale,h+.014*Math.cos(d*5),0,1]);
 pod(b,frames.map(([a,w,r,t])=>[a,w*1.13,r*.63,t-.022,0,1]),paint,32);
 pod(b,frames,glass,64,8);
 for(let i=1;i<6;i++)for(let s of [-1,1]){
  const [Z,W,R,Y]=frames[i];b.ell(s*(W+.002),Y-.001,Z,.007,.006,.009,steel)
 }
 for(let i of [1,2,5]){
  const [a,w,r,t]=frames[i];
  for(let j=0;j<16;j++){let arc=k=>[Math.cos(k*pi/16)*(w+.003),t+Math.sin(k*pi/16)*(r+.003),a];rib(b,arc(j),arc(j+1),.0054,i===2?iron:slate,.005,5)}
 }
 for(let s of [-1,1])for(let i=1;i<frames.length;i++){
  const line=([a,w,r,t])=>[s*(w+.003),t+.004,a];
  rib(b,line(frames[i-1]),line(frames[i]),.009,iron)
 }
}
function turbine(b,x,y,z,r){
 pod(b,[[z-.38,r*.9,r*.9,y,x],[z-.29,r,r,y,x],[z-.15,r*1.015,r*1.015,y,x],[z+.225,r*.87,r*.87,y+.011,x],[z+.39,r*.57,r*.57,y+.025,x]],steel,26);
 b.cyl(x,y,z-.381,r*.881,.022,black,r*.878,28,pi/2);
 for(let k=0;k<18;k++){let a=k*pi/9;rib(b,[x+.2*r*Math.cos(a+.52),y+.2*r*Math.sin(a+.52),z-.39],[x+.813*r*Math.cos(a),y+.813*r*Math.sin(a),z-.394],.006,slate,.009,4)}
 b.ell(x,y,z-.395,r*.225,r*.225,.036,iron);nozzle(b,x,y+.025,z+.41,r*.55,10)
}
function propeller(b,x,y,z,r,n,rot=0){
 b.cyl(x,y,z,.052,.12,iron,.047,22,Math.PI/2);b.ell(x,y,z-.06,.052,.052,.092,steel);
 for(let j=0;j<n;j++){
  let a=rot+j*Math.PI*2/n;
  const at=(u,w,d)=>[x+r*(u*Math.cos(a)-w*Math.sin(a)),y+r*(u*Math.sin(a)+w*Math.cos(a)),z+d];
  let shape=[[.07,.047],[.38,.082],[.72,.06],[.95,.021],[1,.008]];
  patch(b,shape.map(([u,t])=>[at(u,-t+u*u*.11,-.012),at(u,.11*u*u,.008),at(u,t+u*u*.11,.016)]),dark,true);
  rib(b,at(.91,.092,0),at(.994,.114,0),.012,amber,.008,6)
 }
}
function large(b,v){
 const {a,b:B,c,d,e,k,is}=airSpec(v);
 const disc=is('hawkeye discProp discJet discTwin'),bar=is('beamProp beamTwin beamJet barJet'),turboprop=is('twoProp fourProp boatProp boatFour bear discProp beamProp beamTwin hawkeye greyhound'),
 quad=is('quad cargo discJet fourProp beamProp discProp bear tanker boatFour eight'),
 rear=is('rearJet barJet triJet'),tTail=is('cargo tanker rearJet barJet triJet overhead'),maritime=is('boatProp boatFour');
 const scale=1+.064*(c-5),highWing=tTail||!!(v.flags&2);
 const span=(k==='eight'?2.33:k==='bear'?2.53:1.892)+.116*(a-5),sweep=(B-5)*.149+(turboprop?.274:.757),height=highWing?.137:-.074;
 const skin=sample([[-1.86,.002,.002,-.041],[-1.79,.091,.075,-.033],[-1.62,.167,.137,.004],[-1.44,.199,.197,0],[-1.12,.214,.213,0],[.68,.201,.205,0],[1.01,.183,.167,.033],[1.411,.104,.084,.093],[1.753,.014,.016,.147],[1.79,.001,.001,.149]],2);
 pod(b,skin.map(([z,w,h,y])=>[z,w*scale,h*scale,y,0,highWing?.842:1]),highWing?0x8897a1:white,52,4);
 const finHeight=.645+.047*(d-5),finY=tTail?.128+finHeight*.911:.128;
 for(let s of [-1,1]){
  foil(b,s,[[.06,-.566,.513,height,.097],[.71,-.566+sweep*.35,.436+sweep*.22,height+.035,.066],[span*.87,-.566+sweep*.85,-.176+sweep*.84,height+.13,.026],[span,sweep-.566,sweep-.362,height+.168,.014]],steel);
  foil(b,s,[[.023,.93,1.64,finY,.061],[span*.36,1.428,1.731,finY+.056,.025]],steel);
  if(!rear)for(let j=0;j<(quad?2:1);j++){
   let x=s*span*(.306+j*.267),z=-.483+sweep*(.27+.253*j),Y=height-.155+.062*j;
   if(k==='overhead')Y+=.345;
   b.box(x,(height+.071*j+Y)*.5,z+.12,.054,.26,.379,edge,.214);
   if(turboprop){
    pod(b,[[z-.462,.043,.043,Y,x],[z-.366,.098,.106,Y,x],[z-.161,.117,.12,Y,x],[z+.37,.091,.085,Y+.03,x],[z+.54,.036,.036,Y+.05,x]],steel,36,6);
    propeller(b,x,Y,z-.487,k==='bear'?.415:.356,k==='bear'?4:4+(e%3));
    if(k==='bear')propeller(b,x,Y,z-.551,.412,4,.673)
   }else if(k==='eight')for(let q of [-1,1])turbine(b,x+.106*q,Y,z,.098);
   else turbine(b,x,Y,z,highWing?.166:.14)
  }
  if(rear)turbine(b,s*.278,.103,1.057,.114);
  for(let i=0;i<(highWing?6:17);i++)b.ell(.206*s*scale,.042,-1.154+(highWing?.341:.108)*i,.012,.022,.016,glass);
  for(let i=0;i<3;i++)b.ell(s*(.046+i*.056)*scale,(.087+i*.014)*scale,-1.656+i*.067,.052,.044,.068,glass);
  rib(b,[s*.208*scale,.005,-1.47],[s*.204*scale,.005,.876],.008,iron);
  if(highWing)pod(b,[[-.419,.019,.01,-.132,s*.163],[-.28,.081,.076,-.116,s*.192],[.484,.098,.066,-.121,s*.194],[.847,.011,.011,-.081,s*.159]],edge,26);
  if(k==='hawkeye'||k==='greyhound')for(let u of [.257,.615])vertical(b,s,s*u,.058,1.17,.398,0,edge,.379);
  if(v.flags&4)rib(b,[s*.061,-.026,1.51],[s*.11,-.298,2.313],.03,slate,.02);
  if(maritime){b.ell(s*span*.75,-.173,.121,.089,.076,.384,edge);b.box(s*span*.75,-.019,.134,.046,.429,.153,steel)}
 }
 if(k==='triJet')turbine(b,0,.291,1.139,.109);
 if(k!=='hawkeye'&&k!=='greyhound')vertical(b,1,0,.138,.859,finHeight,0,steel,.729);
 if(disc||bar){
  let z=.169+e*.026;
  for(let s of [-1,1])b.box(s*.087,.298,z,.035,.357,.322,steel,.41);
  if(disc){b.ell(0,.48,z,.701,.071,.701,iron);b.box(0,.547,z,.105,.01,.8,white);b.cyl(0,.479,z,.702,.021,steel,.702,64)}
  else {b.box(0,.415,z,.173,.177,1.568,edge);b.box(0,.515,z,.242,.042,1.576,white)}
 }
 for(let i=0;i<e;i++)b.box(0,.202*scale,-.99+i*.188,.031,.096,.085,slate,.286)
}
function rotor(b,x,y,z,r,n,angle){
 for(let i=0;i<3;i++){
  b.put(new T.TorusGeometry(.072+.013*i,.012,8,32),i===1?steel:iron,x,y-.159+i*.044,z,pi/2);
 }
 b.cyl(x,y-.13,z,.041,.331,iron,.046,24);b.cyl(x,y,z,.151,.073,slate,.13,20);
 for(let i=0;i<n;i++){
  let a=i*Math.PI*2/n+angle;
  const at=(t,H=0,W=0)=>[x+t*Math.sin(a)+W*Math.cos(a),y+H,z+t*Math.cos(a)-W*Math.sin(a)];
  rib(b,at(.062,-.174,.045),at(.171,.034,.051),.008,steel,.009,9);
  rib(b,at(.157,.042,.047),at(.243,.042,.024),.013,edge,.011,8);
  rib(b,at(.035,-.115),at(.229,.023),.024,steel);
  rib(b,at(.082,.013),at(.262,.034),.026,iron);
  b.box(...at(r*.54,.035),.096,.022,r*.848,iron,0,a,.052);
  b.box(...at(r*.973,.035),.096,.026,r*.062,amber,0,a);
  for(let j=0;j<3;j++)b.cyl(...at(.143+j*.043,.067),.012,.022,white,.012,9)
 }
}
function helicopter(b,v){
 const {a,b:B,c,d,e,k,is}=airSpec(v),tandem=k==='tandem',coax=is('coax coaxGun'),tilt=k==='tilt',gunship=is('gun longbow coaxGun hind');
 let width=(gunship?.711:1)*(.85+.029*c),tail=tandem||tilt?.35:1;
 pod(b,[[-1.46,.006,.012,-.073],[-1.32,.246,.244,-.043],[-1.016,.366,.353,0],[-.629,.417,.413,0],[.144,.409,.389,.023],[.54,tandem?.409:.267,tandem?.39:.232,.064],[.889,tandem?.375:.109,tandem?.37:.121,.089],[1.33,tandem?.311:.084,tandem?.349:.085,.171],[1.94,.055,.058,.212],[2.02,.011,.014,.24]].map(([z,w,h,y])=>[z,w*width,h,y,0,.85]),edge,52,8);
 b.ell(0,.014,-1.076,.366*width,.324,.34,glass);
 if(!tandem&&!tilt&&!coax)vertical(b,1,0,.18,1.54,.463+d*.031,0,iron,.322);
 if(coax||tilt)for(let s of [-1,1])vertical(b,s,s*.527,.214,1.421,.436,.068,edge,.447);
 let mark=b.g.length;
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){b.box(s*(i===2?.396:.412),.087,-.711+i*.33,.035,.211,.272,glass);b.box(s*.417,-.093,-.724+i*.33,.017,.022,.089,black)}
  rib(b,[s*.064,.323,-.971],[s*.046,.01,-1.445],.019,edge);
  rib(b,[s*.046,.01,-1.445],[s*.329,-.011,-1.202],.014,edge);
  b.cyl(s*.2,.334,-.174,.151,.88,steel,.145,22,pi/2);nozzle(b,s*.2,.34,.297,.111,12);
  b.box(s*.16,-.183,-.42,.77,.052,.26,iron);
  rib(b,[s*.246,-.133,-.644],[s*.429,-.498,-.613],.028,shadowColor);
  b.cyl(s*.43,-.504,-.62,.104,.065,black,.104,16,0,pi/2);
  b.cyl(s*.468,-.504,-.62,.052,.025,steel,.052,12,0,pi/2);
  b.box(s*.31,.234,1.589,.567,.029,.192,edge)
 }
 for(let g of b.g.slice(mark))g.scale(width,1,1);
 if(tandem){
  for(let s of [-1,1]){let z=s*1.017+.203;b.ell(0,s>0?.44:.313,z,.224,s>0?.39:.245,.322,edge);rotor(b,0,s>0?.912:.663,z,1.399+.022*a,3,s*.52)}
 }else if(tilt){
  for(let s of [-1,1]){let x=s*(1.163+a*.036);
   foil(b,s,[[.12,-.421,.149,.254,.103],[Math.abs(x),-.314,.072,.294,.055]],steel);
   b.ell(x,.322,-.144,.184,.376,.219,edge);rotor(b,x,.77,-.173,1.124,3,s*.487)
  }
 }else{
  rotor(b,0,.694,-.226,1.43+.073*a,coax?3:k==='giant'?8:k==='heavy'?6:v.flags&8?5:4,B*.19);
  if(coax)rotor(b,0,.976,-.226,1.43+.073*a,3,B*.19+1.05);
  else{
   if(k==='fenestron')b.put(new T.TorusGeometry(.283,.053,12,48),edge,.071,.523,1.802,0,pi/2);
   for(let i=0;i<(k==='fenestron'?5:2);i++)b.box(.105,.523,1.802,.025,.042,k==='fenestron'?.523:.738,iron,i*pi/(k==='fenestron'?5:2))
  }
 }
 if(gunship){
  if(k==='longbow')b.ell(0,.87,-.226,.267,.092,.269,slate);
  for(let s of [-1,1]){
   foil(b,s,[[.121,-.53,.084,-.075,.071],[.821,-.361,-.166,-.127,.04]],slate);
   for(let u of [.496,.69]){b.cyl(s*u,-.218,-.26,.078,.419,iron,.081,22,pi/2);for(let j=0;j<7;j++)b.cyl(s*u+Math.sin(j*.897)*.05,-.218+.05*Math.cos(j*.897),-.477,.014,.031,black,.014,9,pi/2)}
  }
 }
 for(let s of [-1,1]){
  let x=s*.416*width;
  // Recessed sliding door, runners, step, hinge bolts and turbine grilles.
  for(let h of [-.237,.245])rib(b,[x*.86,h,-.527],[x*.86,h,.256],.009,iron,.009,8);
  for(let Z of [-.519,.244]){
   for(let j=0;j<11;j++){
    const at=t=>[x*(.982-.141*t*t),.247*t,Z];
    rib(b,at(j/5.5-1),at((j+1)/5.5-1),.009,iron,.009,7)
   }
  }
  rib(b,[s*.451*width,-.307,-.47],[s*.451*width,-.307,.114],.018,steel);
  for(let Z of [-.442,.105])rib(b,[s*.451*width,-.307,Z],[s*.284*width,-.202,Z],.014,iron);
  for(let i=0;i<10;i++){
   let z=-.462+i*.063;
   b.cyl(s*.346*width,.362,z,.009,.057,iron,.008,8,0,pi/2);
   b.box(s*.344*width,.377,z,.024,.116,.017,edge,.157,0,.269*s)
  }
  pod(b,[[.335,.018,.025,.056,s*.344*width],[.421,.058,.069,.072,s*.324*width],[.649,.039,.051,.094,s*.236*width],[.695,.001,.001,.085,s*.196*width]],slate,26,4);
  for(let j=0;j<5;j++){
   const t=.918+j*.149;
   b.cyl(0,.096+j*.016,t,.111-j*.009,.018,slate,.111-j*.009,26,pi/2)
  }
 }
 if(k==='sea'){
  b.ell(0,-.378,-.562,.219,.104,.227,slate);
  for(let s of [-1,1]){
   b.cyl(s*.431,-.129,.171,.114,.664,edge,.117,26,pi/2);
   b.cyl(s*.431,-.129,-.177,.111,.044,iron,.108,26,pi/2);
   for(let j=0;j<5;j++)b.box(s*.502,-.11,-.082+j*.116,.044,.162,.032,steel)
  }
 }else if(k==='scout'){
  b.ell(0,-.416,-.994,.141,.152,.161,steel);b.cyl(0,-.425,-1.119,.074,.104,glass,.078,20,pi/2);
  for(let s of [-1,1])rib(b,[s*.24,-.315,-.633],[s*.31,-.737,-.621],.019,slate)
 }else if(k==='utility'){
  for(let s of [-1,1]){
   rib(b,[s*.45,-.512,-1.081],[s*.45,-.512,.452],.033,iron);
   rib(b,[s*.45,-.512,-1.081],[s*.45,-.416,-1.217],.033,iron);
   for(let z of [-.657,.21])rib(b,[s*.45,-.511,z],[s*.29,-.217,z],.03,steel)
  }
 }
 if(k==='heavy'||k==='giant')for(let s of [-1,1])b.ell(s*.37,-.209,.011,.172,.14,.608,slate);
 for(let s of [-1,1])for(let i=0;i<e;i++)b.box(s*.397*width,-.127,-.698+i*.121,.027,.137,.028,steel);
 b.ell(0,-.284,-1.202,.148,.124,.145,iron);b.ell(0,-.287,-1.31,.071,.061,.055,glass)
}
const shadowColor=0x344655;
function flyingWing(b,v){
 const {a,b:B,c,d,e,k}=airSpec(v);
 for(let s of [-1,1]){
  let sections=[[0,-1.147,.92,.014,.16],[.47,-.817,.634,0,.088],[.85,-.529,1.02,0,.057],[1.32,-.215,.721,0,.047],[1.69,.013,1.052,0,.041],[2.91,.962,1.213,0,.018]];
  if(k==='spirit')sections=[[0,-1.17,1.04,0,.176],[.45,-.794,.841,0,.116],[1.6,.062,.948,0,.058],[2.64,.811,1.164,0,.025]];
  foil(b,s,sections.map(([x,z,t,y,h])=>[x*(.6+.05*a),z*(.76+B*.034),t+(c-5)*.036*Math.cos(x*4),y,h*(.79+d*.056)]),0x495864);
  for(let i=0;i<e;i++)b.box(s*(.315+.035*i),.121,.226,.018,.016,.187,iron);
  b.ell(s*.46,.079,-.021,.19,.056,.485,shadowColor);b.ell(s*.475,.102,-.361,.121,.047,.166,black)
 }
 cockpit(b,-.61,.098,.59,iron);
}
function fighter(b,v,big=false){
 const {a,b:B,c,d,e,k,is,delta,single,chine,canard,flanker,dualFin,dualSeat,lean,finX,finH,finZ}=airSpec(v);
 const flat=k==='raptor',drone=v.role==='drone',paint=big?steel:drone?0x9ba8af:chine?0x84949f:[0x87969e,0x8e9faa,0x71838e][e%3];
 const wide=(chine?.388:.323)*(1+.053*(c-5));
 let span=big?1.897:drone?1.56:flanker?1.266:delta?1.196:1.106;
 span*=1+(a-5)*.079;
 let f=big?.136:single?.156:.114;
 const body=[[-1.825,.003,.003,-.045],[-1.73,.046,.046,-.042],[-1.52,.097,.083,-.027],[-1.27,.137,.116,-.022],[-1.025,.157,.158,-.006],[-.715,.178,.175,0],[-.442,.23,.172,.01],[-.21,wide*.947,.153,0],[.22,wide,.149,.004],[.672,wide*.868,.137,0],[1.037,wide*.799,.122,.0],[1.197,single?.171:.229,.108,.007],[1.306,.11,.067,.011],[1.348,.022,.018,.011]];
 pod(b,body.map(([z,w,h,y])=>[z,w*(drone?.55:1)*(z<-.41?1+.03*(c-5):1),h*(1+.046*(c-5)),y,0,chine?.705:1]),paint,64,7);
 if(!drone)cockpit(b,dualSeat?-.691:-.783,.147+.006*(c-5),big?.913:dualSeat?1.312:.944,paint);
 else b.ell(0,-.159,-.96,.083,.076,.103,glass);
 pod(b,[[-1.831,.001,.002,-.045],[-1.732,.05,.047,-.042],[-1.526,.099,.084,-.027],[-1.35,.129,.111,-.023]],chine?0x687883:0x657381,24);
 if(!chine)rib(b,[0,-.045,-1.797],[0,-.046,-1.999],.01,steel,.003);
 for(let s of [-1,1]){
  let x=s*(single?0:flanker?.216:.182)*(1+.052*(c-5));
  if((!single||s===1)&&!is('hog harrier')){
   pod(b,[[-.48,.08,.059,-.038,x],[-.33,.126,.103,-.036,x],[.127,.143,.147,-.011,x],[.706,f*1.19,f*1.18,.004,x],[1.01,f*1.105,f*1.1,.009,x],[1.244,f*.977,f,.009,x]],paint,26);
   if(flat){b.box(x,.014,1.201,.256,.146,.282,iron);b.box(x,.015,1.343,.219,.099,.058,black)}
   else nozzle(b,x,.008,1.326,f,18)
  }
  if(!drone&&!is("falcon hog dart")){
   const inlet=[[.138,-.146,-.531],[.289,-.127,-.449],[.326,.044,-.546],[.175,.079,-.648]].map(([u,y,z])=>[u*s,y,z]);
   const back=inlet.map(([x,y,z])=>[x*1.084,y*.85,z+.488]);
   for(let i=0;i<4;i++){
    let j=(i+1)%4;facet(b,[inlet[i],inlet[j],back[j],back[i]],i%2?edge:paint);rib(b,inlet[i],inlet[j],.01,steel)
   }
   facet(b,inlet,black);
   b.ell(.218*s,.072,.43,.117,.057,.59,paint)
  }
  const wing=drone?[[.06,-.128,.359,.011,.047],[1.29,.036,.301,.093,.039],[span,.136,.261,.173,.019]]:
   [[.073,-.885,.878,0,.131],[.344,-.49,delta?1.051:.842,0,.082],[span*.68,delta?-.024:.048,delta?.975:.702,.002,.046],[span,delta?.564:.348,delta?.83:.621,.008,.019]];
  const sweep=(B-5)*.082;
  wing.forEach(row=>{let t=Math.max(0,(row[0]-.338)/(span-.338));row[1]+=sweep*t;row[2]+=sweep*t*.91;row[3]+=(d-5)*.012*t;row[4]*=1+.052*(c-5)});
  if(k==='dragon'){wing[1][1]=-.415;wing[2][1]=.212;wing[3][1]=.827;wing[3][2]=1.049}
  if(k==='raptor'){wing[2][1]=.033;wing[2][2]=.696;wing[3][1]=.477;wing[3][2]=.676}
  if(k==='cat'||k==='swing'){wing[1][1]=-.33;wing[2][1]=.191;wing[2][2]=.706;wing[3][1]=.639;wing[3][2]=.842}
  if(k==='hog'){wing.splice(0,4,[.067,-.295,.418,.012,.106],[.74,-.271,.383,.015,.073],[1.438,-.226,.292,.123,.051],[span,-.182,.208,.149,.024]);turbine(b,s*.337,.259,.739,.199)}
  foil(b,s,wing,paint);
  if(k==='harrier')for(let j=0;j<2;j++)b.cyl(s*.297,-.074,-.137+j*.567,.078,.169,iron,.084,16,-.514,s*.541);
  if(k==='lift'){b.cyl(0,.154,-.093,.178,.035,edge,.177,36);b.cyl(0,.179,-.093,.165,.021,iron,.164,34)}
  if(k==='naval'||v.id==='A018'||k==='hornet'||v.id==='A001'){
   const t=wing[2];
   for(let i=0;i<7;i++)b.box(t[0]*s,t[3]+.031,t[1]+(t[2]-t[1])*(.12+i*.11),.019,.015,.048,slate)
  }
  if(k==='badger')turbine(b,s*.376,.021,-.086,.151);
  if(k==='lancer')turbine(b,s*.488,-.129,.501,.116);
  if(k==='hog')vertical(b,s,s*.635,.01,1.145,.431,.033,edge,.441);
  if(!delta)foil(b,s,[[.096,.665,1.516,.018,.045],[.441,.883,1.506,.034,.037],[.705,1.239,1.43,.03,.018]],paint);
  if(canard)foil(b,s,[[.124,-.944,-.432,.069,.039],[.559,-.553,-.389,.076,.016]],edge);
  if((dualFin||s>0)&&k!=='hog')vertical(b,s,dualFin?s*finX:0,.072,finZ,finH,dualFin?lean:0,paint,.74);
  if(!drone){
   for(let j=0;j<e+3;j++){
    let z=-.046+j*.071,xx=.113*s;
    b.box(xx,.148+(c-5)*.006,z,.055,.013,.024,j%3?edge:iron,0,.23*s);
   }
   // Wing fences, fairings and maintenance access panels.
   if(!chine&&k!=='hog')for(let j=0;j<(e%3)+1;j++){
    let x=.435+j*.102;
    pod(b,[[.04,.002,.004,-.035,x*s],[.118,.023,.047,-.042,x*s],[.559,.028,.041,-.04,x*s],[.73,.003,.006,-.031,x*s]],edge,12,3)
   }
   for(let k=0;k<4;k++)rib(b,[s*.158,.023,-1.017+k*.032],[s*.169,.046,-.991+k*.032],.0047,iron);
   b.ell(s*.142,.01,-1.125,.009,.011,.032,amber);
   for(let k=0;k<6;k++)b.box(.304*s,.076,.298+.035*k,.058,.009,.012,iron);
   if(!chine||flanker){
    b.box(.678*s,-.051,.362,.041,.137,.297,edge);b.cyl(.678*s,-.126,.315,.028,.608,white,.024,10,pi/2);
    b.cyl(.678*s,-.126,-.028,.002,.092,slate,.028,10,pi/2);
    b.box(.678*s,-.126,.567,.128,.012,.055,steel)
   }
  }
 }

 if(k==='falcon'){b.ell(0,-.169,-.367,.177,.097,.351,edge);b.ell(0,-.186,-.637,.141,.069,.069,black)}
 if(k==='dart'){b.cyl(0,-.041,-1.582,.093,.141,iron,.093,32,pi/2);b.cyl(0,-.043,-1.659,.073,.038,black,.073,32,pi/2)}
 if(k==='high'){for(let s of [-1,1])foil(b,s,[[.084,-.407,.481,.081,.117],[2.614,.041,.318,.164,.021]],iron)}
}
function unmanned(b,v){
 const {a,b:B,c,d,e,k,is}=airSpec(v),boom=is('boom joined twinUav'),tractor=is('tractor prop'),prop=k==='prop',tail=k==='global',span=1.208+.149*a;
 const wide=(prop?.178:.104)*(1+.069*(c-5)),height=tail?.246:wide*1.16;
 pod(b,[[-1.57,.004,.004,-.022],[-1.437,wide*.69,height*.619,0],[-1.264,wide*.98,height*.901,.05],[-.94,wide,height,.057],[-.43,wide*.941,height*.79,.035],[.606,wide*.795,height*.587,.023],[1.251,wide*.44,height*.462,.03],[1.433,.013,.013,.052]],steel,64,10);
 if(prop)cockpit(b,-.44,.189,1.21,edge);
 else {b.ell(0,-.123,-1.139,.112,.103,.123,iron);b.ell(0,-.142,-1.218,.071,.061,.053,glass)}
 for(let s of [-1,1]){
  let tip=-.07+.082*(B-4);
  foil(b,s,[[.04,-.389,.406,.062,.091],[span*.46,-.213,.349,.078,.049],[span,tip,tip+.153,.164,.019]],white);
  if(boom){
   let x=s*.654;
   pod(b,[[-.233,.057,.057,.056,x],[.244,.075,.075,.061,x],[1.277,.038,.041,.039,x],[1.64,.021,.015,.086,x]],steel,34,6);
   if(k==='twinUav')propeller(b,x,.059,-.25,.326,4);
   vertical(b,s,x,.048,1.225,.278+d*.033,.071,edge,.426);
   foil(b,s,[[0,1.232,1.629,.115,.046],[.698,1.338,1.625,.092,.021]],steel);
   if(k==='joined')foil(b,s,[[0,1.217,1.626,.423,.057],[span*.772,.099,.289,.116,.021]],steel)
  }else if(!tractor)vertical(b,s,s*.037,.031,1.023,.187+d*.042,.418,edge,.442);
  else foil(b,s,[[.02,.841,1.422,.094,.062],[.617,1.146,1.396,.129,.029]],steel);
  for(let i=0;i<e%4+1;i++){
   let x=s*(.296+.224*i);b.box(x,.014,.096,.03,.102,.361,slate);b.ell(x,-.047,.072,.046,.045,.271,iron);
  }
 }
 if(tail)turbine(b,0,.203,.742,.143);
 else if(tractor){propeller(b,0,0,-1.461,.401,4);vertical(b,1,0,.04,.911,.419,0,edge,.521)}
 else if(!is('joined twinUav'))propeller(b,0,.047,1.396,.32,2+(e%3));
 for(let i=0;i<e;i++)b.ell(0,.117,-.283+i*.136,.023,.043,.045,slate)
}
export function aircraft(b,v){
 const {a,b:B,c,d,e,k,is}=airSpec(v);
 if(v.role==='heli'||k==='scout')helicopter(b,v);
 else if(is('saw spirit'))flyingWing(b,v);
 else if(is('prop pusher tractor boom joined twinUav global'))unmanned(b,v);
 else if(is('eight bear fourProp')||v.role==='support'&&k!=='badger'||v.role==='patrol'&&k!=='high')large(b,v);
 else fighter(b,v,is('badger lancer'));
}
