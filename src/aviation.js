import {design} from './designs.js';
const group=(k,set)=>set.split(' ').includes(k);
export function airSpec(v){
 const p=design(v),k=p.kind,is=s=>group(k,s);
 const delta=is('dragon delta mirage rafale typhoon');
 const single=is('delta mirage light falcon dart lightning lift trainer harrier');
 const chine=is('stealth dragon lightning lift raptor felon uav needle');
 const canard=is('dragon delta rafale typhoon naval canFlank');
 const flanker=is('flank naval canFlank felon');
 const dualFin=is('stealth dragon lightning lift raptor flank naval canFlank cat twinTiger eagle hornet fulcrum fox felon uav needle');
 const dualSeat=is('trainer cat attack phantom swing canFlank lancer badger fox')||!!(v.flags&1);
 const lean=(chine?.193:k==='hornet'?.159:k==='eagle'?.013:.071)*(1+(p.b-5)*.121);
 const finX=(k==='eagle'?.323:flanker?.287:k==='dragon'?.324:.244)*(1+(p.c-5)*.046);
 const finH=(dualFin?.449:.595)*(1+(p.d-5)*.066);
 const finZ=k==='dragon'?.659:k==='cat'?.66:.466+(p.e-5)*.029;
 return {...p,is,k,delta,single,chine,canard,flanker,dualFin,dualSeat,lean,finX,finH,finZ}
}
