import Link from 'next/link';
import {access} from '@/lib/access';
import {notFound,redirect} from 'next/navigation';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {price} from '@/lib/academic/batch-catalog';
export const dynamic='force-dynamic';
export default async function Receipt({params}:{params:Promise<{id:string}>}){
 const {id}=await params,{supabase:s,user,organizations,aal}=await access();
 if(organizations.some(o=>requiresMfa(o.roles))&&aal!=='aal2')redirect('/security');
 const {data:r,error}=await s.from('ec_payment_orders').select('id,amount_paise,provider_payment_id,provider_order_id,captured_at,mode').eq('id',id).eq('payer_id',user.id).eq('state','captured').maybeSingle();
 if(error||!r)notFound();
 const refund=await s.from('ec_refund_requests').select('state,provider_refund_id').eq('order_id',id).maybeSingle();
 return <main id="main" className="ei-admin" style={{maxWidth:720,margin:'40px auto',padding:24}}><section className="ei-panel"><h1>{r.mode==='test'?'EduCore sandbox receipt':'EduCore payment acknowledgement'}</h1><p>{r.mode==='test'?'TEST ONLY — no real funds transferred. Not a tax invoice.':'Provider-verified payment acknowledgement. Not a tax invoice.'}</p><dl><dt>Amount</dt><dd>{price(r.amount_paise)}</dd><dt>Reference</dt><dd>{r.id}</dd><dt>Provider payment</dt><dd>{r.provider_payment_id}</dd><dt>Provider order</dt><dd>{r.provider_order_id}</dd><dt>Capture date</dt><dd>{r.captured_at?new Date(r.captured_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'}):'Unknown'}</dd><dt>Refund status</dt><dd>{refund.error?'Unavailable':refund.data?.state||'None'}</dd></dl><Link href="/account/payments">Back to payment history</Link></section></main>;
}
