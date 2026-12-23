import * as T from 'three';
import {rib,sample,patch,pod,facet} from './geometry.js';
const pi=Math.PI,steel=0x647580,gray=0x81919a,bright=0xa2afb2,deck=0x374857,shadow=0x273845,glass=0x112535,paint=0x9da6ac,brass=0xe19a46,red=0xbf3829,rubber=0x18242d,white=0xe4e5df;
const sides=[-1,1];
function bevel(b,x,y,z,w,h,l,c,k=.14,taper=.92){
 let a=w/2,d=l/2,r=Math.min(k,a*.6,d*.6);
 let coords=[[-a+r,-d],[a-r,-d],[a,-d+r],[a,d-r],[a-r,d],[-a+r,d],[-a,d-r],[-a,-d+r]];
 let rows=[-1,1].map(i=>coords.map(([dx,dz])=>[x+dx*(i>0?taper:1),y+h*i*.5,z+dz*(i>0?taper:1)]));
 for(let j=0;j<8;j++){let k=(j+1)%8;facet(b,[rows[0][j],rows[0][k],rows[1][k],rows[1][j]],c)}
 facet(b,rows[1],c);facet(b,rows[0].reverse(),c)
}
function guard(b,a,q,n,h=.21){
 let f=t=>a.map((v,i)=>v+(q[i]-v)*t);
 for(let j=0;j<=n;j++){
  let p=f(j/n);rib(b,p,[p[0],p[1]+h,p[2]],.012,bright,.012,5)
 }
 for(let d of [.5,1])rib(b,[a[0],a[1]+d*h,a[2]],[q[0],q[1]+d*h,q[2]],.009,bright,.009,5)
}
function sensor(b,x,y,z,k){
 b.cyl(x,y+.055*k,z,k*.24,.11*k,shadow,k*.22,14);
 b.cyl(x,y+.208*k,z,.201*k,.23*k,bright,.185*k,14);
 b.ell(x,y+.325*k,z,k*.184,k*.162,k*.184,white);
 b.box(x,y+.13*k,z,.416*k,.023*k,.126*k,steel)
}
function gun(b,x,y,z,k){
 b.cyl(x,y+.146*k,z,.745*k,.29*k,steel,.679*k,28);
 b.cyl(x,y+.29*k,z,.646*k,.084*k,shadow,.644*k,26);
 bevel(b,x,y+.625*k,z,1.32*k,.71*k,1.43*k,gray,.261*k,.713);
 bevel(b,x,y+1.003*k,z,.862*k,.061*k,.872*k,bright);
 b.box(x,y+.74*k,z-.603*k,.326*k,.483*k,.139*k,rubber,.21);
 for(let [v,w,r,c] of [[.55,.995,.104,steel],[.995,1.721,.073,gray],[1.721,2.39,.052,shadow],[2.39,2.52,.06,rubber]]){
  const at=d=>[x,y+(.625+d*.186)*k,z-d*k];
  rib(b,at(v),at(w),k*r,c,k*r*.94,12)
 }
}
function corners(b,x,y,z,w,h,d,c,l=1){
 bevel(b,x,y+h*.5,z,w,h,d,c,.38,l)
}
export function island(b,x,y,z,k,carrier,enemy,low=false){
 let color=enemy?0x485661:gray,L=carrier?4.44:3.57;
 let local=(i,j,u)=>[x+i*k,y+j*k,z+u*k];
 let box=(i,j,u,w,h,d,c=color,rx=0,ry=0,rz=0)=>b.box(...local(i,j,u),w*k,h*k,d*k,c,rx,ry,rz);
 let block=(i,j,u,w,h,d,c=color,ratio=1)=>corners(b,...local(i,j,u),w*k,h*k,d*k,c,ratio);
 let bar=(a,d,r=.02,c=bright)=>rib(b,local(...a),local(...d),r*k,c,r*k,6);
 block(0,.01,0,carrier?2.28:3.28,1.68,L+.5,color,carrier?.95:.79);
 block(0,1.45,-.192,2.74,.205,L+.49,steel,.98);
 block(0,1.65,-.192,2.55,.092,L+.365,shadow);
 block(0,1.738,-.24,2.31,.447,L+.19,glass,1.092);
 block(0,2.178,-.245,2.75,.132,L+.56,bright,.984);
 block(0,2.32,.22,2.11,.259,L-.43,color);
 for(let s of sides){
  let u=s*1.226;
  for(let i=0;i<12;i++){
   let dz=-L*.5+.087+i*(L-.686)/11;
   box(u,1.967,dz,.041,.489,.051,bright,0,0,-s*.212);
  }
  for(let i=0;i<8;i++)box(-.828+i*.237,1.969,-L*.5-.367,.037,.473,.083,bright,-.199);
  for(let i=0;i<4;i++){
   const zz=-L*.38+i*.794;
   box((carrier?1.114:1.506)*s,.91,zz,.12,.493,.51,steel);
   box((carrier?1.178:1.569)*s,.925,zz,.032,.374,.389,shadow);
   for(let j=0;j<4;j++)box((carrier?1.2:1.601)*s,.792+j*.092,zz,.034,.019,.444,gray)
  }
  box(1.42*s,1.536,-.62,.635,.12,L*.712,steel);
  guard(b,local(1.687*s,1.59,-.62-L*.335),local(1.687*s,1.59,-.62+L*.335),10,.28*k);
  for(let j=0;j<4;j++)bar([s*1.1,.949,-1.756+j*.69],[s*1.677,1.53,-1.756+j*.69],.042,steel);
  guard(b,local(1.324*s,2.234,-L*.5-.086),local(1.324*s,2.234,L*.5-.43),11,.208*k);
  for(let j=0;j<3;j++){
   let height=3.49+j*.386;
   bar([s*1.196,2.29,.23+j*.41],[s*1.311,height,.23+j*.41],.017,iron);
   box(s*1.311,height,.23+j*.41,.046,.092,.042,j?bright:red)
  }
  for(let i=0;i<3;i++){box(s*.72,.889,-L*.5-.195-i*.004,.392,.458,.069,steel);box(s*.719,.856,-L*.5-.24,.296,.343,.038,dark)}
 }
 if(carrier){
  block(0,2.584,.644,2.03,.362,L*.645,glass,1.019);block(0,2.939,.644,2.277,.152,L*.702,gray);
  for(let s of sides)for(let j=0;j<7;j++)box(s*1.023,2.764,-.382+.334*j,.049,.398,.044,bright);
  for(let j=0;j<6;j++)box(-.66+j*.266,2.762,-.82,.046,.404,.061,bright)
 }
 let f=carrier?3.075:2.556;
 block(0,f,.357,1.758,1.957,1.961,color,.557);
 for(let d of sides){
  box(d*.722,f+.722,.283,.134,1.042,1.052,shadow,0,0,d*.207);
  box(d*.783,f+.744,.284,.069,.933,.937,enemy?0x93463c:0x485865,0,0,d*.207);
  box(0,f+.772,.351+d*.817,1.017,1.114,.149,slate,-d*.192);
  for(let i=0;i<7;i++)box(d*.816,f+.473+i*.092,.288,.028,.014,.824,steel,0,0,d*.209);
  sensor(b,...local(d*.841,f+.014,-1.113),1.19*k);
  bar([d*.533,f+1.788,.35],[d*.287,f+3.452,.35],.042,steel)
 }
 block(0,f+1.92,.363,1.66,.164,1.729,steel);
 const height=low?3.7:5.255;
 b.cyl(...local(0,f+height*.5+1.03,.365),.117*k,k*(height-1.65),shadow,.036*k,10);
 for(let j=0;j<3;j++){
  let a=1.298-.241*j,yy=f+2.327+j*.616;
  box(0,yy,.389,a*2,.082,.366,steel);
  for(let d of sides){
   bar([d*.155,yy-.34,.422],[d*a*.84,yy,.422],.027,iron);
   bar([d*a*.894,yy,.566],[d*a*.894,yy+.723,.566],.021,shadow);
   b.cyl(...local(d*a*.762,yy+.102,.317),.082*k,.14*k,white,.08*k,9)
  }
 }
 box(0,f+height-.984,.36,1.602,.211,.271,slate);box(0,f+height-.941,.176,1.533,.114,.031,shadow);
 for(let i=-4;i<=4;i++)box(i*.16,f+height-.944,.149,.022,.135,.03,bright);
 b.ell(...local(0,f+height+.118,.365),.054*k,.073*k,.054*k,red);
 for(let s of sides)bar([s*1.02,2.56,L*.448],[s*.086,f+3.26,.424],.009,shadow)
}
const slate=0x50626e,dark=0x1e303e,iron=0x394951;
export function hull(b,len,w,h,cv,col,role,p){
 const l=len/2;
 const frames=sample([[-1,.004],[-.984,.078],[-.94,.257],[-.86,.506],[-.76,.706],[-.65,.828],[-.54,.918],[-.38,.992],[-.25,1],[.42,1],[.71,.976],[.878,.933],[.975,.879],[1,.837]],8).map(([z,f])=>[z,f*(1+(p.b-5)*.052*Math.max(0,-z-.28)+(p.e-5)*.044*Math.max(0,z-.44))]);
 const sections=(bottom,k,y2,q,c)=>{
  const make=(z,f,t)=>[f*w*t,z*l];
  let lines=frames.map(([z,f])=>{
   let rise=!cv?Math.max(0,(-z-.53)/.47)*.235:0;
   return [0,.09,.18,.29,.41,.52,.63,.74,.86,.94,1].map(t=>{
    let y=bottom+(y2-bottom)*t,ft=k+(q-k)*t,flare=Math.max(0,-z-.46);
    let [x,z0]=make(z,f,ft-(.009+.0019*p.c)*Math.sin(pi*t));
    return [x,y+rise*Math.min(1,Math.max(0,(y-.37)/1.59)),z0+flare*(1-Math.min(1,y/h))*(p.kind==="axe"?-2.82:.26+.051*p.d)]
   })
  });
  for(let s of sides)patch(b,lines.map(row=>row.map(([x,y,z])=>[x*s,y,z])),c,true);
  for(let row of [lines.at(-1),lines[0]])patch(b,row.map(([x,y,z])=>[[-x,y,z],[x,y,z]]),c);
  return lines
 };
 sections(-1.91,.62,-.081,.903,0x593331);sections(-.09,.904,.336,.91,0x17242c);sections(.335,.908,.443,.918,0x2e404d);
 const panels=sections(.44,.918,h,.999,col);
 patch(b,panels.map(row=>{let [x,y,z]=row.at(-1);return [[-x,y,z],[x,y,z]]}),deck,true);
 const height=h+.053;
 if(!cv)patch(b,panels.map(row=>{let [x,y,z]=row.at(-1);return [[-x,y+.042,z],[x,y+.042,z]]}),deck,true);
 for(let d of sides){
  for(let i=1;i<panels.length;i++){
   let a=panels[i-1].at(-1),q=panels[i].at(-1);
   let point=(v,t)=>[v[0]*d,v[1]+t,v[2]];
   rib(b,point(a,-.046),point(q,-.046),.043,steel);
   if(!cv&&i%2===0){
    let aa=panels[i-2].at(-1);
    guard(b,point(aa,.032),point(q,.032),2,.171)
   }
  }
  for(let i=0;i<9;i++){
   let [x,y,z]=panels[8+i].at(-1);
   b.ell(d*x*.994,y-.266,z,.111,.061,.12,shadow)
  }
  for(let j=0;j<11;j++){
   let a=-.454+.093*j,xx=(.986-.2*Math.max(0,Math.abs(a)-.34))*w;
   rib(b,[d*xx,h-.103,a*l],[d*(xx-.149),h*.52,a*l],.019,steel);
   if(j%3===0)b.box(d*(xx-.035),h*.761,a*l,.083,.277,.453,shadow)
  }
  if(cv){
   // Flared gallery decks and enclosed anchor hawse pipes at the bow.
   for(let j=0;j<3;j++){
    const zz=(-.956+j*.076)*l;
    let width=[1.44,2.712,3.64][j];
    b.box(d*width,h-.435,zz,.25,.53,.902,shadow,0,d*.54);
    for(let u=-1;u<=1;u++)b.box(d*(width+.064+.141*u),h-.447,zz+.216*u,.146,.411,.154,rubber,0,d*.54)
   }
   for(let j=0;j<9;j++){
    let z=(-.49+j*.155)*l,x=(j>6?.974:1)*w;
    b.box(d*x,1.742,z,.173,.989,1.939,steel);
    b.box(d*(x+.074),1.74,z,.132,.838,1.822,shadow);
    for(let a=0;a<7;a++)b.box(d*(x+.139),1.412+.104*a,z,.06,.022,1.766,gray);
    for(let a of sides)b.box(d*(x+.153),1.773,z+.73*a,.092,.78,.059,bright)
   }
  }
 }
}
export function carrierKit(b,w,h,l){
 const surface=h+.365;
 for(let s of sides){
  let y=surface+.048;
  for(let q=0;q<2;q++){
   let x=s*1.606+s*(q?.099:-.099);
   b.box(x,y,-l*.493,.041,.024,l*.857,shadow)
  }
  for(let j=0;j<5;j++){
   let z=l*(-.343+j*.29),x=s*(s>0?w+.294:w*(z<l*.3?1.16:1)+.257);
   bevel(b,x,h-.122,z,.947,.316,2.511,steel,.171);
   if(j%2===0){
    b.cyl(x,h+.37,z,.252,.397,shadow,.213,14);
    b.cyl(x,h+.61,z,.231,.347,bright,.217,14);b.ell(x,h+.813,z,.214,.18,.214,white);
    b.box(x+s*.218,h+.5,z,.106,.156,.365,iron)
   }else{
    b.box(x,h+.128,z,.639,.353,1.235,steel,.13);
    for(let i=0;i<4;i++)b.box(x,h+.356,z-.443+i*.27,.568,.073,.182,shadow,.13)
   }
   let line=s*.503;
   guard(b,[x+line,h+.05,z-1.263],[x+line,h+.05,z+1.265],6,.19);
   for(let i of sides){rib(b,[x,h-.18,z+.917*i],[x-s*.812,h-1.551,z+.917*i],.083,steel)}
  }
  for(let j=0;j<56;j++){
   let z=-l*.94+j*l*.034;
   let a=s>0?(z<-l*.61?.738:z<-l*.42?.738+(z/l+.61)*1.32:z>l*.76?1-(z/l-.76)*1.01:1):(z<-l*.52?.682:z<-l*.28?.682+(z/l+.52)*1.983:z>l*.16?1.158-(z/l-.16)*.388:1.158);
   let x=s*w*a;
   b.box(x,h+.21,z,.065,.131,.59,steel);b.box(x,h+.3,z,.067,.043,.315,j%4===0?brass:bright)
  }
  for(let j=0;j<6;j++){
   let xx=(.45+j*.082)*w;
   rib(b,[s*xx,h+.126,-l+.257],[s*(xx-.66),h-.672,-l+2.45],.095,steel,.085,5)
  }
 }
 for(let s of sides)for(let j=0;j<13;j++){
  let x=s*2.962,z=-l*.774+j*.812;
  b.box(x,surface+.019,z,.175,.017,.042,white)
 }
 for(let j=0;j<4;j++){
  let z=l*(.472+.084*j);for(let i=0;i<8;i++){
   let x=-3.3+i*.671;
   b.box(x,surface+.046,z-.128*x,.051,.024,.53,steel,0,.126)
  }
 }
 // Flight deck tractors and island service lockers.
 for(let j=0;j<4;j++){
  let x=w-2.7,z=-.73+j*1.74;
  bevel(b,x,surface+.119,z,.432,.224,.768,j===1?brass:bright,.08);
  b.box(x,surface+.264,z+.136,.411,.138,.283,shadow);
  for(let d of sides)for(let q of sides)b.cyl(x+.213*d,surface+.076,z+.228*q,.083,.066,rubber,.083,8,0,pi/2)
 }
}
export function warshipKit(b,v,w,h,l,enemy){
 let stealth=['S039','S042'].includes(v.id);
 for(let j=0;j<(stealth?2:1);j++)gun(b,0,h+.05,-l*(.715-j*.19),v.role==='pc'?.74:1);
 for(let s of sides){
  for(let j=0;j<2;j++){
   let z=l*(.012+.286*j);b.box(s*1.12,h+1.87,z,.691,.128,1.51,steel);
   sensor(b,s*1.1,h+1.969,z,1.07)
  }
  for(let i=0;i<4;i++){
   let z=i*.317+.81,x=s*1.48;
   rib(b,[x*.4,h+.656,z],[x,h+1.267,z],.136,slate,.133,10);
   rib(b,[x-.024*s,h+1.242,z],[x+.068*s,h+1.311,z],.135,iron,.131,10)
  }
  for(let i=0;i<8;i++){
   let z=l*.065+i*.429;
   b.box(s*1.527,h+.366,z,.169,.353,.342,steel);
   b.cyl(s*1.628,h+.481,z,.121,.223,white,.119,7,0,pi/2)
  }
  guard(b,[s*1.543,h+1.91,l*.191],[s*1.543,h+1.91,l*.312],7,.172);
  for(let i=0;i<6;i++)b.box(s*(w-.183),h+.073,l*(.71+.036*i),.064,.04,.283,i%2?white:brass);
  rib(b,[s*.61,h+.14,-l*.787],[s*.395,h+.195,-l*.932],.035,shadow);
  b.cyl(s*.49,h+.211,-l*.84,.111,.238,steel)
 }
 for(let j=0;j<8;j++)b.box(0,h+.154+j*.168,l*.657,2.27,.025,.05,steel);
 b.box(0,h+1.696,l*.658,2.626,.081,.134,bright);
 for(let i=-3;i<=3;i++)b.box(i*.306,h+1.457,l*.655,.169,.091,.056,glass)
}
export function submarine(b,l,p){
 const radius=1+(p.a-5)*.062, sail=(p.c-5)*.561, ht=1+(p.d-5)*.081;
 const tall=p.kind==='silo'||p.kind==='cruise';
 const s=[[ -1,.003,.005],[-.975,.766,.745],[-.922,1.186,1.135],[-.82,1.449,1.354],[-.63,1.598,1.461],[-.34,1.608,1.476],[.34,1.589,1.474],[.62,1.393,1.23],[.84,.817,.798],[.942,.411,.395],[1,.117,.11]];
 pod(b,s.map(([z,w,h])=>[z*l,w*radius*(1+(p.b-5)*.052*Math.max(0,-z)),h*radius,-.196]),0x253338,80,10);
 bevel(b,0,1.195*radius,-1.25,1.261,.322,l*1.064,shadow,.14,.72);
 if(tall){
  bevel(b,0,1.34,.98,2.43,.719,l*.944,shadow,.413,.723);
  for(let i=0;i<10;i++)for(let d of sides){b.cyl(d*.45,1.718,-.125+i*.81,.364,.074,iron,.361,32);b.cyl(d*.45,1.761,-.125+i*.81,.316,.023,rubber,.316,36)}
 }
 for(let d of sides)for(let j=0;j<17+p.e;j++){
  let z=-8.8+j*.754;
  b.box(d*1.061*radius,.935*radius-.076,z,.173,.057,.481,rubber,0,0,-d*.763);
  for(let i=0;i<4;i++)b.box(d*1.079*radius,.959*radius-.071,z-.17+i*.113,.155,.041,.029,steel,0,0,-d*.763)
 }
 for(let j=0;j<7;j++){
  let a=j*Math.PI*2/7;
  b.ell(.34*Math.sin(a),-.196+.34*Math.cos(a),l*.995,.136,.115,.37,iron)
 }
 let mark=b.g.length;
 pod(b,[[-5.21,.013,.73,2.116,0,.41],[-4.663,.49,1.075,2.159,0,.37],[-3.543,.556,1.131,2.183,0,.27],[-1.28,.399,1.034,2.158,0,.28],[-.723,.01,.782,2.143,0,.35]].map(([z,w,h,y,x,e])=>[z,w,h,y,x,e]),shadow,64,10);
 for(let i=0;i<6;i++){
  let h=.74+i%3*.36; b.cyl(0,3.277+h*.5,-4.386+i*.454,.062,h,steel,.047,11);b.cyl(0,3.264+h,-4.386+i*.454,.091,.179,iron)
 }
 for(let g of b.g.slice(mark)){g.translate(0,-1.106,0);g.scale(1,ht,1);g.translate(0,1.106,sail)}
 if(!tall)for(let i=0;i<9;i++)b.box(0,1.31,.22+i*.781,1.054,.026,.693,0x172832);
 for(let d of sides){
  b.box(d*1.351,1.106+1.339*ht,-3.22+sail,2.092,.12,.842,shadow);
  if(p.kind==='xfin')for(let q of sides)b.box(d*.825,q*.825-.12,l*.869,2.113,.126,1.275,shadow,0,-d*.241,d*q*.785);
  else b.box(d*1.045,.12,l*.869,2.113,.126,1.275,shadow,0,-d*.241,d*.18);
  for(let i=0;i<18;i++)b.ell(d*1.378,.477,-8+i*.894,.096,.079,.288,rubber)
 }
 if(p.kind!=="xfin")b.box(0,.786,l*.864,.148,3.45,1.41,shadow,.4);
 b.ell(0,1.226,-6.43,.551,.096,.551,iron)
}

// Outfitting stations are tied to the actual bridge and deck positions.
export function upperworks(b,p,x,y,z,k,cv){
 let {kind,a,b:B,c,d,e}=p, mast=y+k*(cv?5.15:4.64), base=z+.36*k;
 const block=(Y,w,h,l,cc,t)=>bevel(b,x,Y,base,w,h,l,cc,.23,t);
 if(['globe','grid','tower','battle','nuc','ski','slava','pole','land'].includes(kind)){
  let height=mast+k*(kind==='globe'?1.95:1.18+.084*d);
  for(let s of sides)for(let t of sides){
   let at=(u,r=s)=>[x+r*k*(.72-.48*u),mast+u*(height-mast),base+t*k*(.61-.38*u)];
   rib(b,at(0),at(1),.058,steel,.043);
   for(let j=0;j<5;j++){
    rib(b,at(j/5),at((j+1)/5,-s),.024,gray);
    rib(b,at(j/5),at(j/5,-s),.016,bright)
   }
  }
  if(kind==='globe'){b.ell(x,height+.65,base,.85,.85,.85,paint);b.cyl(x,height+.65,base,.856,.031,steel,.856,40)}
  else{
   b.box(x,height,base,2.67,.731,.133,shadow,0,.29);
   for(let i=-9;i<=9;i++)b.box(x+i*.135-.033,height,base-i*.041-.103,.021,.717,.055,gray,0,.29)
  }
 }else if(kind!=='axe'){
  block(mast+.39,1.43*k,.91*k,1.59*k,gray,.56);
  for(let s of sides){
   b.box(x+s*.59*k,mast+.394*k,base,.039,.664*k,1.05*k,iron,0,0,s*.327);
   b.box(x,mast+.394*k,base+s*.65*k,1.06*k,.68*k,.057,shadow,-s*.337)
  }
 }
 for(let s of sides){
  let xx=x+s*1.31*k,Z=z+k*(.93+.074*c),Y=y+2.32*k;
  b.box(xx,Y,Z,.67*k,.081,1.265*k,steel);
  sensor(b,xx,Y+.031,Z,(.78+e*.057)*k);
  for(let j=0;j<5;j++)rib(b,[xx+s*.295*k,Y,Z+(j-2)*.27*k],[xx+s*.295*k,Y+.173*k,Z+(j-2)*.27*k],.014,paint);
  for(let j=0;j<3+(e%4);j++){
   let X=x+s*(.36+j*.132)*k,Z=z-(cv?2.52:2.085)*k;
   b.box(X,y+1.963*k,Z,.092*k,.223*k,.046, j===1?0xd29555:0x477085,-.181)
  }
 }
}
export function arsenal(b,p,h,l,w){
 const {kind,a,b:B,c,d,e}=p;
 const heavy=['battle','slava','tower'].includes(kind),stealth=['wedge','axe','trimaran'].includes(kind);
 if(kind==='catamaran'||kind==='trimaran')for(let s of sides){
  pod(b,[[-.79,.01,.05],[-.6,.36,.66],[-.21,.514,.87],[.65,.495,.91],[.95,.328,.654],[.963,.003,.012]].map(([z,t,r])=>[z*l,t,r,.411,s*(w+.119),.54]),steel,42,7);
  for(let j=0;j<6;j++)b.box(s*w,1.102,l*(-.43+.235*j),1.06,.516,.826,gray,0,0,-s*.48)
 }
 if(heavy)for(let s of sides)for(let i=0;i<(kind==='tower'?3:7);i++){
  let x=s*(w-.485),z=l*(-.401+i*.077),y=h+.714;
  for(let j=0;j<2;j++){
   rib(b,[x+j*s*.299,y-.216,z+.632],[x+j*s*.299,y+.465,z-.661],.161,steel,.176,18);
   rib(b,[x+j*s*.299,y+.465,z-.661],[x+j*s*.299,y+.522,z-.767],.164,shadow,.154,18)
  }
 }
 if(stealth){
  bevel(b,0,h+1.365,-l*.018,3.65,2.73,l*.79,gray,.62,.606);
  bevel(b,0,h+2.963,-l*.082,2.241,.822,l*.592,steel,.39,.836);
  for(let s of sides)for(let i=0;i<12;i++)b.box(s*(1.793-i*.006),h+.353,l*(.012*i+.148),.035,.176,.103,iron,0,0,s*.24)
 }
 if(kind==='battle'||kind==='grid'||kind==='pole'||kind==='slava'||kind==='tower'){
  const y=h+2.743,z=l*.321;
  for(let s of sides)rib(b,[s*.64,y,z],[s*.133,y+2.764,z-.45],.047,iron);
  for(let i=0;i<7;i++){let W=1.29-i*.154;b.box(0,y+i*.432,z-i*.066,W,.052,.162,steel);rib(b,[W*.5,y+i*.432,z-i*.066],[-W*.39,y+(i+1)*.432,z-(i+1)*.066],.027,steel)}
  b.box(0,y+2.961,z-.445,1.811,.338,.342,gray,0,-.631);
 }
 // Boat davits, deck ladder, anti-slip treads, mooring windlasses, cable chains.
 for(let s of sides){
  for(let j=0;j<2;j++){
   let x=s*(w-.411),z=l*(.067+.105*j);
   rib(b,[x-.446*s,h+.031,z],[x-.37*s,h+1.27,z],.045,gray);
   rib(b,[x-.37*s,h+1.27,z],[x+s*.164,h+1.62,z+.14],.067,paint);
   rib(b,[x+s*.164,h+1.62,z+.14],[x+s*.164,h+.528,z+.14],.016,shadow)
  }
  for(let i=0;i<11;i++)b.box(s*1.308,h+.213+i*.133,l*.659,.293,.054,.059,paint);
  for(let i=0;i<3;i++){
   let z=l*(-.772-.041*i),x=s*(.635-i*.087);
   b.cyl(x,h+.19,z,.148,.181,iron,.136,24);
   b.cyl(x,h+.294,z,.162,.048,paint,.162,24)
  }
  for(let j=0;j<17;j++){
   let x=s*(.336+j*.014),z=l*(-.891+j*.006);
   b.put(new T.TorusGeometry(.054,.014,5,10),iron,x,h+.253,z,Math.PI/2,0,j%2?.81:0)
  }
  for(let j=0;j<e;j++){
   let z=l*(-.16+j*.033),x=s*(w-.19);
   b.box(x,h+.241,z,.132,.302,.231,steel);b.cyl(x,h+.427,z,.104,.096,j%3?paint:brass,.082,12)
  }
 }
}
export function deckCrew(b,p,w,h,l){
 // Folded recovery crane, truss booms, hose spools and safety nettings.
 for(let s of sides){
  for(let j=0;j<3;j++){
   let z=l*(-.19+.141*j),x=s*(s>0?w:w*1.17);
   for(let i=0;i<10;i++){
    let t=z+i*.268;
    rib(b,[x,h+.184,t],[x+.43*s,h+.322,t+.262],.013,steel);
    rib(b,[x,h+.184,t+.262],[x+.43*s,h+.322,t],.013,gray)
   }
   rib(b,[x+.43*s,h+.322,z],[x+.43*s,h+.322,z+2.69],.025,bright);
  }
  for(let i=0;i<13;i++){
   let z=l*(-.37+i*.066),x=s*(w*.859);
   b.box(x,h-.842,z,.24,.173,.71,shadow);
   for(let u of [-1,1])b.box(x+s*.138,h-.842,z+u*.152,.078,.136,.261,u===1&&i%4===0?brass:glass)
  }
 }
 let x=w+.09,z=l*(.363+.014*p.c),y=h+.439;
 b.cyl(x,y,z,.328,.863,steel,.256,28);
 bevel(b,x,y+.518,z,.627,.486,.87,brass);
 b.box(x,y+.561,z-.433,.481,.233,.025,shadow);
 let F=(t,s)=>[x+s*(.198-t*.11),y+.71+t*.516,z+t*(2.11+p.e*.116)];
 for(let s of sides){
  rib(b,F(0,s),F(1,s),.043,brass);
  for(let j=0;j<8;j++)rib(b,F(j/8,s),F((j+1)/8,-s),.018,brass)
 }
}
export function arrays(b,p,z,k,h){
 let {kind,a,b:B,c,d,e}=p;
 if(kind==='aegis')for(let s of sides)for(let t of sides){
  let y=h+1.044*k,x=s*1.287*k,Z=z+t*1.829*k;
  b.cyl(x,y,Z,.658*k,.154,shadow,.658*k,8,Math.PI*.5);
  b.cyl(x,y,Z+t*.106,.591*k,.119,steel,.583*k,8,Math.PI*.5);
  for(let i=-3;i<=3;i++)b.box(x,y+i*.116*k,Z+t*.182,(.921-.068*Math.abs(i))*k,.021,.028,bright)
 }
 if(kind==='panel')for(let s of sides){
  let x=s*1.433*k;
  b.box(x,h+.893*k,z-.724*k,.129,1.053*k,1.423*k,shadow,0,0,s*.129);
  b.box(x+s*.071,h+.899*k,z-.724*k,.067,.926*k,1.287*k,slate,0,0,s*.129);
  for(let j=0;j<9;j++)b.box(x+s*(.165-j*.013),h+(.493+j*.101)*k,z-.724*k,.031,.018,1.182*k,gray)
 }
 if(kind==='tower')bevel(b,0,h+3.514,z+.153,2.461,1.73,2.56,gray,.319,.88);
 if(kind==='flat'||kind==='dock')for(let s of sides)b.cyl(.721*s,h+3.312,z+.835,.284,1.512,steel,.234,9);
}
