// Preserve the display's phase at 60 Hz. On faster displays accept only the
// callbacks that reach a 1/60 boundary. Rebase after a missed refresh.
export function pacer(){
 let next=-1;
 const period=1000/60;
 return t=>{
  if(t+3.4<next)return false;
  if(next<0||t-next>period*.87)next=t;
  next+=period;
  return true
 }
}
