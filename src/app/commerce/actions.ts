'use server';
import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
import {processProviderRefund,reconcileProviderOrder} from '@/lib/payments/checkout';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function financeAction(f:FormData){
 const {supabase:s,organizations,aal}=await access(),org=String(f.get('org')||''),id=String(f.get('id')||''),op=String(f.get('op')||'');
 if(!uuid.test(id)||!organizations.some(o=>o.id===org&&o.roles.some(r=>['owner','admin','finance'].includes(r))))redirect('/workspaces');
 if(aal!=='aal2')redirect('/security');
 let ok=false;
 try{
  if(op==='reconcile_order'){
   const r=await s.from('ec_payment_orders').select('id').eq('org_id',org).eq('id',id).single();
   if(!r.error){await reconcileProviderOrder(id,String(f.get('provider')||''));ok=true}
  }else if(op==='approve'||op==='reject'){
   const r=await s.rpc('ec_review_refund',{o:org,x:id,approve:op==='approve'});ok=!r.error&&r.data===true;
  }else if(op==='resolve_access'){const r=await s.rpc('ec_resolve_refund_access',{o:org,x:id,why:String(f.get('reason')||'')});ok=!r.error&&r.data===true;
  }else if(op==='process'){
   const r=await s.from('ec_refund_requests').select('id').eq('org_id',org).eq('id',id).single();
   if(!r.error){await processProviderRefund(id,String(f.get('provider')||'')||undefined);ok=true}
  }
 }catch{/* fail closed; ambiguous provider requests must be reconciled */}
 redirect('/commerce?org='+org+'&paymentNotice='+(ok?'saved':'failed'));
}
