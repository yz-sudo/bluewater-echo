// Offline single-scattering lookup. RGB stores optical coverage, lit fraction, and sky fill.
#include <algorithm>
#include <cstdio>
#include <cmath>
#include <atomic>
#include <thread>
#include <vector>
using namespace std;
float noiseGrid[128*128*128];
inline float mixf(float a,float b,float f){return a+(b-a)*f;}
inline float unit(float x){return min(1.f,max(0.f,x));}
inline float curve(float x){return x*x*(3-2*x);}
inline float noise(float x,float y,float z){
 x+=1024;y+=1024;z+=1024;
 int a=int(x),b=int(y),c=int(z);float u=curve(x-a),v=curve(y-b),w=curve(z-c);
 auto slice=[&](int k){
  auto row=[&](int j){float *p=noiseGrid+((k&127)<<14)+((j&127)<<7);return mixf(p[a&127],p[(a+1)&127],u);};
  return mixf(row(b),row(b+1),v);
 };
 return mixf(slice(c),slice(c+1),w);
}
inline float cloud(float x,float h,float z,int quality){
 if(h<.56f||h>3.3f)return 0;
 float p=x*.64f+11.56f,q=z*.64f+7.38f,r=h*.81f;
 float macro=noise(p*.51f,10.5f,q*.51f);
 float base=.69f+.27f*noise(p,26.2f,q);
 float band=unit((h-base)*6)*unit((3.18f-h)*1.25f);
 float bulk=.44f*macro+.56f*noise(p+.27f*r,r+18.56f,q);
 float mask=.495f+.146f*(h-1.28f)+.33f*(1-band);
 // A broken wall of cumulus around the clear path to the setting sun.
 if(z>0)mask+=unit((1.15f-abs(x)*.55f))*unit(z*.32f)*.24f;
 if(bulk<mask-.24f)return 0;
 float e=.255f*(noise(2.25f*p,2.14f*r,2.25f*q)-.5f);
 e+=.151f*(noise(5.12f*p,4.76f*r,5.12f*q)-.5f);
 e+=.087f*(noise(11.3f*p,10.6f*r,11.3f*q)-.5f);
 if(quality&&abs(bulk-mask+e)<.159f){
  e+=.056f*(noise(23.5f*p,23.2f*r,23.5f*q)-.5f);
  e+=.033f*(noise(54.3f*p,54.3f*r,54.3f*q)-.5f);
  e+=.022f*(noise(122*p,122*r,122*q)-.5f);
  e+=.013f*(noise(261*p,257*r,261*q)-.5f);
 }
 return unit((bulk-mask+e)*6)*band;
}
unsigned char quantize(float x){return (unsigned char)(255*unit(x)+.5f);}
int main(int argc,char**argv){
 int width=argc>1?atoi(argv[1]):4096,height=width/5;
 unsigned state=536221;for(float &n:noiseGrid){state=state*1664525u+1013904223u;n=(state>>8)/16777216.f;}
 vector<unsigned char> out(width*height*3);atomic<int> line{0};vector<thread> pool;
 auto bake=[&](){
  while(1){
   int j=line++;if(j>=height)return;float angle=(height-j-.5f)/height*1.103f;
   float dy=sin(angle),s=cos(angle);
   for(int i=0;i<width;i++){
    float az=((i+.5f)/width-.5f)*6.2831853f,dx=sin(az)*s,dz=cos(az)*s;
    float trans=1,lit=0,sky=0;
    float stop=min(28.f,3.24f/dy);
    unsigned hash=(i+123135*j)*1749517553u;hash^=hash>>11;
    float t=.59f/dy+.021f*(hash&65535)/65536.f;
    for(;t<stop&&trans>.004f;){
     float x=dx*t,z=dz*t,h=dy*t;
     float rho=cloud(x,h,z,1);
     float step=.012f+.00175f*t;
     if(rho>0){
      float mass=0,dist=.018f;
      for(int m=0;m<9;m++){
       mass+=cloud(x,h+dist*.154f,z+dist,0)*dist*.81f;
       dist*=1.84f;
      }
      float light=exp(-mass*8.f)*.79f+exp(-mass*1.24f)*.21f;
      float ambient=unit(.18f+.53f*(h-.74f)+.29f*(1-cloud(x,h+.28f,z,0)));
      float alpha=trans*(1-exp(-step*rho*10.4f*unit((28-t)*.18f)));
      lit+=alpha*light;sky+=alpha*ambient;trans-=alpha;
     }
     t+=step;
    }
    unsigned char*o=out.data()+(j*width+i)*3;
    o[0]=quantize(1-trans);o[1]=quantize(lit);o[2]=quantize(sky);
   }
  }
 };
 for(int i=0;i<7;i++)pool.emplace_back(bake);
 for(auto &t:pool)t.join();
 fwrite(out.data(),1,out.size(),stdout);
}
