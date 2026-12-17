import Link from 'next/link';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {redirect} from 'next/navigation';
import {checkoutConfig,refundEnabled} from '@/lib/payments/checkout';
import {StudyFrame} from '@/components/study/studio';
import {price} from '@/lib/academic/batch-catalog';
import {requestRefund} from './actions';
import {CheckoutButton} from './checkout-button';
export const dynamic='force-dynamic';
export default async function Payments({searchParams}:{searchParams:Promise<{notice?:string;order?:string}>}){
 const {supabase:s,user,organizations,aal}=await access(),q=await searchParams,c=checkoutConfig();
 if(organizations.some(o=>requiresMfa(o.roles))&&aal!=='aal2')redirect('/security');
 const result=await s.from('ec_payment_orders').select('id,org_id,amount_paise,mode,state,provider_order_id,provider_payment_id,created_at,captured_at').eq('payer_id',user.id).order('created_at',{ascending:false}).limit(100);
 const refunds=await s.from('ec_refund_requests').select('id,order_id,state').eq('payer_id',user.id);
 return <StudyFrame fullNavigation active="profile" email={user.email}><div className="ei-admin"><h1>Payments</h1><p>{c?.mode==='live'?'Live payments are verified by the payment provider.':'Sandbox payments never unlock paid courses or mark institutional fees paid.'}</p>{!c&&<p role="status">Payment provider is not configured.</p>}{q.notice&&<p role="alert">{q.notice==='refund-requested'?'Refund request submitted for review.':'Unable to complete the authorized operation.'}</p>}{result.error?<p>Order history unavailable.</p>:result.data?.length?result.data.map(r=><section key={r.id} className="ei-panel"><h2>{price(r.amount_paise)} · {r.mode}</h2><p>Reference {r.id}</p><p role="status">{r.state==='captured'?(r.mode==='test'?'Test payment verified':'Payment verified'):r.state==='creating'?'Awaiting reconciliation; do not create another order':r.state}</p>{r.state==='captured'&&<><p>Payment reference: {r.provider_payment_id}</p><p>Captured: {r.captured_at?new Date(r.captured_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):'Unknown'}</p><Link href={'/account/payments/receipt/'+r.id}>View payment receipt</Link>{refunds.error?<p>Refund information unavailable.</p>:refunds.data?.find(x=>x.order_id===r.id)?<p>Refund: {refunds.data.find(x=>x.order_id===r.id)?.state}</p>:refundEnabled()&&r.mode===c?.mode?<form action={requestRefund}><input type="hidden" name="org" value={r.org_id}/><input type="hidden" name="id" value={r.id}/><label>Reason for refund<textarea name="reason" minLength={5} maxLength={500} required/></label><button className="button secondary">Request refund</button></form>:<p>Refund requests are unavailable in this payment mode.</p>}</>}{c&&r.mode===c.mode&&r.state==='ready'&&r.provider_order_id&&<CheckoutButton mode={c.mode} providerKey={c.key} order={r.provider_order_id} amount={r.amount_paise}/>}</section>):<p>No payment orders.</p>}<Link href="/account/records">Back to records</Link></div></StudyFrame>;
}
