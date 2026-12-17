import Link from 'next/link';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {redirect} from 'next/navigation';
import {checkoutConfig} from '@/lib/payments/checkout';
import {StudyFrame} from '@/components/study/studio';
import {price} from '@/lib/academic/batch-catalog';
import {CheckoutButton} from './checkout-button';
export const dynamic='force-dynamic';
export default async function Payments({searchParams}:{searchParams:Promise<{notice?:string;order?:string}>}){
 const {supabase:s,user,organizations,aal}=await access(),q=await searchParams,c=checkoutConfig();
 if(organizations.some(o=>requiresMfa(o.roles))&&aal!=='aal2')redirect('/security');
 const result=await s.from('ec_payment_orders').select('id,amount_paise,mode,state,provider_order_id,created_at').eq('payer_id',user.id).order('created_at',{ascending:false}).limit(100);
 return <StudyFrame fullNavigation active="profile" email={user.email}><div className="ei-admin"><h1>Payments</h1><p>Only sandbox payments are supported. No money is collected and test orders never unlock paid courses or mark institutional fees paid.</p>{!c&&<p role="status">Sandbox payment provider is not configured.</p>}{q.notice&&<p role="alert">Unable to create an authorized order.</p>}{result.error?<p>Order history unavailable.</p>:result.data?.length?result.data.map(r=><section key={r.id} className="ei-panel"><h2>{price(r.amount_paise)} · {r.mode}</h2><p>Reference {r.id}</p><p role="status">{r.state==='captured'?'Test payment verified':r.state==='creating'?'Awaiting reconciliation; do not create another order':r.state}</p>{c&&r.mode==='test'&&r.state==='ready'&&r.provider_order_id&&<CheckoutButton providerKey={c.key} order={r.provider_order_id} amount={r.amount_paise}/>}</section>):<p>No payment orders.</p>}<Link href="/account/records">Back to records</Link></div></StudyFrame>;
}
