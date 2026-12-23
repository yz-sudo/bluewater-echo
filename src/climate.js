export const forecasts=['晴海','海雾','阵雨','雷暴'];
export const lights=['自动昼夜','晨曦','正午','落日','月夜'];
const patterns=[[0,.08,0,0],[0,.19,1,0],[.52,.62,.29,0],[1,.98,.39,1]];
const cubic=x=>(x=Math.max(0,Math.min(x,1)),x*x*(3-2*x));
export function climate(stage,t,phase=0,sky=0){
 t=Math.max(0,t);
 const h=phase?[0,6,12,18,0][phase]:([5.84,12,21.4,17.86,6.3,16.4,10.2,18.12,14.35,22.88][stage]+t/5)%24;
 const solar=Math.sin((h-6)*Math.PI/12);
 const day=cubic((solar-.045)/.62),night=cubic((-solar-.048)/.49);
 const k=Math.floor(t/24),a=sky?sky-1:([0,3,1,2,1,2,0,3,2,1][stage]+k)%4,b=sky?a:(a+1)%4;
 const mix=cubic((t%24-17)/7);
 const [rain,mood,fog,storm]=patterns[a].map((v,j)=>v+(patterns[b][j]-v)*mix);
 const flash=storm*Math.pow(Math.max(0,Math.cos((t-4.2)*.738)),90);
 const label=[Math.floor(h),Math.floor(h%1*60)].map(v=>('0'+v).slice(-2)).join(':');
 return {day,night,rain,mood,fog,flash,h,label,solar,weather:mix>.5?b:a}
}
