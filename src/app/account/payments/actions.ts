'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {checkoutConfig,createProviderOrder} from '@/lib/payments/checkout';
import {requiresMfa} from '@/lib/workspaces.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function beginPayment(f:FormData){
 const {supabase:s,user,organizations,aal}=await access();
 const org=String(f.get('org')||''),target=String(f.get('target')||''),kind=String(f.get('kind')||'');
 const member=organizations.find(x=>x.id===org);
 if(!member||!uuid.test(target)||!['batch','invoice'].includes(kind)||!checkoutConfig())redirect('/account/payments?notice=unavailable');
 if(requiresMfa(member.roles)&&aal!=='aal2')redirect('/security');
 const {data,error}=await s.rpc('ec_begin_order',{o:org,k:kind,x:target,m:'test'});
 if(error||typeof data!=='string')redirect('/account/payments?notice=unavailable');
 try{await createProviderOrder(data,user.id)}catch{/* order page exposes a safe reconciliation state */}
 redirect('/account/payments?order='+data);
}
