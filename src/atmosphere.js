// The baked volume encodes integrated density, sun visibility and diffuse light.
// Re-light the same drifting cloud field in the sky and the water.
export const air=`
uniform sampler2D atlas,cumulus,slopes;
uniform float radiance,moon,fogBank,sheetLight,dusk;
uniform vec3 sun;
uniform float clock,storm;
vec3 cloudAt(vec2 p,float rough){
 vec2 drift=vec2(.0011,-.000081)*clock*(1.+storm*1.3);
 p.x+=.0038*sin(clock*.15+p.y*6.)+.74*drift.x;
 vec2 fold=textureLod(slopes,p*vec2(3.,.76)+drift*.81,1.5+rough).xy-.5;
 p+=fold*vec2(.00125,.0034);
 vec3 bank=textureLod(cumulus,p,rough).rgb;
 if(rough<.5){
  vec3 fractal=textureLod(slopes,p*vec2(8.1,1.84)-drift*.7,0.).rgb-.5;
  float billow=dot(fractal,vec3(.36,.28,.42));
  bank.g=clamp(bank.g+billow*.164*bank.r*(1.-bank.g),0.,1.);
  bank.r=clamp(bank.r+bank.r*(1.-bank.r)*billow*.86,0.,1.);
 }
 return bank;
}
vec3 skyLight(vec3 d,float rough){
 float az=atan(d.x,d.z)-atan(sun.x,sun.z);
 az=atan(sin(az),cos(az));
 float lat=asin(clamp(d.y,-.9999,.9999));
 float facing=clamp(dot(d,sun),0.,1.),day=radiance;
 float night=moon;
 float gold=1.-night-day;
 float vapor=smoothstep(-.012,.25,d.y);
 vec2 uv=vec2(.612+az*.159155,.5+max(lat,0.)*.418);
 vec3 tex=textureLod(atlas,uv,rough).rgb;
 vec3 high=pow(tex,vec3(3.38))*vec3(.47,.78,1.12);
 vec3 haze=mix(vec3(.269,.404,.57),vec3(1.41,.378,.077),pow(facing,5.)*gold);
 haze=mix(haze,vec3(.28,.436,.593),day);
 vec3 background=mix(haze,high,.13+.87*vapor);
 background=mix(background,background*vec3(.39,.566,.757),storm);
 background=mix(background,vec3(.002,.009,.028)+vec3(.028,.073,.121)*exp(-abs(d.y)*6.)+high*.041,night);
 float silver=pow(facing,9.);
 vec3 tint=mix(vec3(1.,.454,.131),vec3(1.,.89,.69),day);
 tint=mix(tint,vec3(.399,.641,1.),night);
 float intensity=mix(1.,.19,night)*(1.-storm*.52);
 float halo=pow(facing,34.)*.43+pow(facing,288.)*.52+pow(facing,1140.)*.82;
 background+=tint*halo*intensity;
 vec2 p=vec2(.5+az*.159155,lat*1.36+.014+.061*(1.-facing));
 vec3 volume=cloudAt(p,rough)*smoothstep(.002,.039,lat)*(1.-smoothstep(.82,1.10,lat));
 float alpha=volume.r;
 vec2 solarUV=vec2(.5,asin(sun.y)*1.36+.014);
 float openSky=smoothstep(.918,.9998,facing);
 alpha*=1.-.67*openSky*gold;
 volume.g*=1.-.54*openSky*gold;
 volume.b*=1.-.67*openSky*gold;
 alpha*=mix(.49,1.,smoothstep(.013,.085,lat));
 float beam=min(alpha,volume.g);
 float ambient=min(alpha,volume.b);
 vec3 shade=mix(vec3(.019,.028,.061),vec3(.083,.124,.183),day);
 shade=mix(shade,vec3(.007,.016,.038),night);
 vec3 fill=mix(vec3(.098,.096,.132),vec3(.234,.31,.39),day)*(1.-night*.89);
 vec3 cloud=(shade*alpha+ambient*fill)*(1.-.63*storm);
 cloud+=beam*(vec3(2.35,.702,.199)*gold+vec3(.9,.94,1.)*day+vec3(.047,.088,.17)*night)*(.43+1.23*silver)*(1.-storm*.71);
 cloud+=tint*(alpha*.12+beam*.35)*exp(-abs(lat-.063)*9.)*(.13+silver)*intensity;
 float squall=smoothstep(.55,.91,storm)*smoothstep(.01,.093,lat);
 if(squall>.001){
  vec2 shelfUV=vec2(.69+az*.19+clock*.0015,.126+lat*.91);
  vec3 shelf=textureLod(cumulus,shelfUV,rough+1.).rgb;
  vec3 highOvercast=vec3(.026,.064,.106)+shelf.g*vec3(.22,.281,.34);
  background=mix(background,highOvercast,squall*(.23+.68*shelf.r));
  cloud*=mix(vec3(1.),vec3(.47,.589,.707),squall);
 }
 vec3 c=background*(1.-alpha)+cloud;
 c=mix(c,haze*(1.-storm*.33)*(1.-night*.856),.44*exp(-abs(lat)*11.)*alpha);
 if(rough<.5){
  vec2 toSun=vec2(.5,asin(sun.y)*1.36+.014)-p;
  float trans=0.;
  for(int j=1;j<=6;j++){
   vec2 at=p+toSun*(float(j)*.124);
   trans+=1.-textureLod(cumulus,at+vec2(.00081*clock*(1.+storm*1.3),0.),1.4).r;
  }
  c+=tint*trans*.032*silver*intensity*(1.-alpha*.78)*smoothstep(.011,.075,lat);
  float stars=fract(sin(dot(floor(uv*vec2(3600.,1800.)),vec2(57.7,431.5)))*5431.);
  c+=night*(1.-alpha)*smoothstep(.9977,1.,stars)*smoothstep(.04,.31,d.y)*.91;
 }
 c=mix(c,c*vec3(1.07,.844,.732),gold*smoothstep(.013,.19,lat)*silver);
 // Directional beams are evaluated in spherical space, so the sea and sky agree as the lens pans.
 if(gold>.01&&lat>-.006){
  float gap=length(vec2(az,lat-asin(sun.y)));
  float phi=atan(az,asin(sun.y)-lat);
  vec2 curl=textureLod(slopes,vec2(.58+phi*.13,clock*.0028+.073*gap),2.1+rough).xz;
  float rays=pow(smoothstep(.19,.80,curl.x*.74+curl.y*.26),2.);
  float shaft=(.15+.85*rays)*exp(-gap*3.35)*(1.-.88*alpha);
  c+=vec3(1.42,.593,.167)*gold*shaft*(1.-.94*storm)*(.42+.58*smoothstep(.12,.87,cos(phi)));
  float edge=length(vec2(az,lat-asin(sun.y)));
  c+=vec3(1.8,.56,.142)*exp(-edge*11.1)*gold*(1.-alpha*.8)*(1.-.9*storm);
  c+=tint*pow(max(.0,1.-abs(alpha-.52)*1.99),3.)*.41*silver*gold*(1.-storm);
 }
 float disk=smoothstep(.999814,.99988,facing);
 c+=tint*(disk*9.+pow(facing,1800.)*.45)*(1.-alpha*.94)*(1.-storm*.84)*(1.-night*.31);
 c*=mix(vec3(1.),vec3(1.25,.71,.705),gold*dusk);
 c+=vec3(.18,.32,.55)*sheetLight*(.19+alpha*.89);
 if(rough<.5 && sheetLight>.018){
  float base=.13+.074*sin(lat*31.)-.41*lat;
  float ridge=.015*sin(lat*169.+2.3)+.005*sin(lat*511.)+.0022*sin(lat*1491.);
  float x=abs(d.x-base-.33*max(d.z,0.)-ridge);
  float forks=abs(d.x-base-.33*max(d.z,0.)-ridge*.63-.84*(lat-.112));
  float bolt=exp(-x*1171.)*7.+exp(-x*84.)*.68;
  bolt+=exp(-forks*1580.)*2.1*(1.-smoothstep(.109,.12,lat));
  c+=vec3(.57,.78,1.)*bolt*sheetLight*smoothstep(.02,.048,lat)*(1.-smoothstep(.145,.25,lat));
 }
 // Folded auroral curtains blend with cloud opacity in both the sky and ocean probe.
 float polar=clamp(night+.68*gold*dusk,0.,1.)*(1.-storm*.86);
 if(polar>.08&&lat>.018){
  float longitude=az+.045*sin(az*9.+clock*.113);
  float arcs=.113+.035*sin(longitude*4.2-clock*.08)+.021*sin(longitude*11.8+clock*.12);
  float seam=lat-arcs;
  vec2 noise=textureLod(slopes,vec2(longitude*.32+lat*.025+clock*.002,.38+clock*.0018),1.1+rough).rg;
  float fringe=.45+.55*noise.r+.17*sin(196.*longitude+lat*14.+clock*.5);
  float veil=smoothstep(-.014,.012,seam)*exp(-max(.0,seam)*9.);
  float strand=exp(-abs(seam+.033-.017*noise.g)*55.);
  vec3 aurora=mix(vec3(.014,.52,.39),vec3(.21,.09,.49),smoothstep(.003,.124,seam));
  float depth=polar*(1.-alpha*.81)*smoothstep(.025,.07,lat)*fringe*(.74+.47*noise.g);
  float glint=smoothstep(.51,.96,noise.r+.09*sin(longitude*409.+lat*13.));
  c+=aurora*depth*(veil+.42*strand)*mix(1.15,2.5,glint);
  float top=smoothstep(.025,.21,lat);
  c=mix(c,c*vec3(.38,.73,1.16),top*polar);
  c+=vec3(.025,.16,.13)*polar*strand*(.8+.5*noise.g);
 }
 if(night>.04&&lat>.025){
  float curtain=.165+.04*sin(az*3.+clock*.064)+.023*sin(az*7.2-clock*.11);
  float flute=textureLod(slopes,vec2(az*.46+lat*.08+clock*.0031,.47+clock*.003),rough+1.).r;
  float rays=smoothstep(-.026,.016,lat-curtain)*exp(-max(0.,lat-curtain)*8.2);
  c+=mix(vec3(.013,.176,.146),vec3(.085,.045,.184),smoothstep(.03,.16,lat-curtain))*rays*night*(1.-storm)*(1.-alpha*.82)*flute;
 }
 c*=mix(vec3(1.),vec3(.56,.76,.91),smoothstep(.14,.48,lat)*gold);
 // Thin, wind-sheared cirrus above the cloud deck; the light varies with the solar angle.
 if(rough<.5&&lat>.016){
  vec2 drift=vec2(az*.258+.45+clock*.00064,lat*1.29+.084*sin(az*3.));
  vec3 flecks=textureLod(slopes,drift,1.7).xyz;
  float veil=textureLod(cumulus,vec2(.24+drift.x,.12+drift.y*.54+flecks.x*.027),1.35).r;
  float wisps=smoothstep(.26,.78,veil*.66+flecks.z*.23+flecks.x*.13);
  c=mix(c,vec3(.43,.556,.68)*(.65+.35*day)+tint*(.33+silver)*gold,
     wisps*.42*(1.-alpha)*(1.-storm)*(1.-night)*smoothstep(.03,.23,lat));
 }
 vec3 mist=mix(vec3(.36,.494,.577),vec3(.042,.076,.112),night);
 return mix(c,mist,fogBank*.85*exp(-abs(lat)*3.7));
}`;
