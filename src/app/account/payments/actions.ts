'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {checkoutConfig,createProviderOrder,refundEnabled} from '@/lib/payments/checkout';
import {requiresMfa} from '@/lib/workspaces.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function beginPayment(f:FormData){
 const {supabase:s,user,organizations,aal}=await access();
 const org=String(f.get('org')||''),target=String(f.get('target')||''),kind=String(f.get('kind')||'');
 const member=organizations.find(x=>x.id===org),config=checkoutConfig();
 if(!member||!uuid.test(target)||!['batch','invoice'].includes(kind)||!config)redirect('/account/payments?notice=unavailable');
 if(requiresMfa(member.roles)&&aal!=='aal2')redirect('/security');
 const {data,error}=await s.rpc('ec_begin_order',{o:org,k:kind,x:target,m:config.mode});
 if(error||typeof data!=='string')redirect('/account/payments?notice=unavailable');
 try{await createProviderOrder(data,user.id)}catch{/* order page exposes a safe reconciliation state */}
 redirect('/account/payments?order='+data);
}
export async function requestRefund(f:FormData){
 const {supabase:s,organizations,aal}=await access(),org=String(f.get('org')||''),id=String(f.get('id')||''),why=String(f.get('reason')||'');
 const m=organizations.find(o=>o.id===org);
 if(!refundEnabled()||!m||!uuid.test(id)||why.trim().length<5||why.length>500)redirect('/account/payments?notice=unavailable');
 if(requiresMfa(m.roles)&&aal!=='aal2')redirect('/security');
 const order=await s.from('ec_payment_orders').select('id').eq('id',id).eq('org_id',org).eq('mode',checkoutConfig()?.mode||'disabled').maybeSingle();if(order.error||!order.data)redirect('/account/payments?notice=unavailable');
 const {error}=await s.rpc('ec_request_refund',{o:org,x:id,why});
 redirect('/account/payments?notice='+(error?'unavailable':'refund-requested'));
}
