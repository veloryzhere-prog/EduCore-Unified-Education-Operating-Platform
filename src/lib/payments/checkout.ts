import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {publicConfig} from '@/lib/supabase/config';
import {testConfig,liveConfig,providerRequest} from './razorpay-test.mjs';
export function checkoutConfig(){
 const test=testConfig(),live=liveConfig(),config=test||live;
 const service=process.env.SUPABASE_SERVICE_ROLE_KEY;
 return config&&service?{...config,service,mode:test?'test' as const:'live' as const}:null;
}
export function serviceClient(key:string){
 return createClient(publicConfig().url,key,{auth:{persistSession:false,autoRefreshToken:false}});
}
export async function createProviderOrder(id:string,payer:string){
 const c=checkoutConfig();if(!c)throw Error('Checkout unavailable');
 const s=serviceClient(c.service);
 const {data:r,error}=await s.from('ec_payment_orders').update({state:'creating'}).eq('id',id).eq('payer_id',payer).eq('mode',c.mode).eq('state','pending').select('id,amount_paise').maybeSingle();
 if(error)throw Error('Order unavailable');
 if(!r)return;
 // If the network times out after creation, retain creating for reconciliation rather than create a duplicate.
 const p=await providerRequest(c,'/orders',{method:'POST',body:{amount:r.amount_paise,currency:'INR',receipt:r.id}});
 if(!/^order_[A-Za-z0-9]+$/.test(p.id)||p.amount!==r.amount_paise||p.currency!=='INR'||p.receipt!==r.id)throw Error('Provider order mismatch');
 const saved=await s.from('ec_payment_orders').update({state:'ready',provider_order_id:p.id}).eq('id',id).eq('state','creating').select('id').single();
 if(saved.error)throw Error('Order needs reconciliation');
}

// Reconciliation is a read-only provider lookup until trusted identifiers match.
export function refundEnabled(){const c=checkoutConfig();return !!c&&(c.mode==='test'||process.env.EDUCORE_LIVE_REFUNDS_APPROVED==='yes')}
export async function reconcileProviderOrder(id:string,providerOrder:string){
 const c=checkoutConfig();if(!c||!/^order_[A-Za-z0-9]+$/.test(providerOrder))throw Error('Reconciliation unavailable');
 const s=serviceClient(c.service),{data:r,error}=await s.from('ec_payment_orders').select('id,amount_paise,state,provider_order_id').eq('id',id).eq('mode',c.mode).single();
 if(error||!r||!['creating','ready','captured'].includes(r.state)||r.provider_order_id&&r.provider_order_id!==providerOrder)throw Error('Order unavailable');
 const order=await providerRequest(c,'/orders/'+providerOrder);
 if(order.id!==providerOrder||order.receipt!==r.id||order.amount!==r.amount_paise||order.currency!=='INR')throw Error('Order mismatch');
 if(r.state==='creating'){
  const saved=await s.from('ec_payment_orders').update({state:'ready',provider_order_id:providerOrder}).eq('id',id).eq('state','creating').select('id').maybeSingle();
  if(saved.error||!saved.data)throw Error('Order changed');
 }
 const payments=await providerRequest(c,'/orders/'+providerOrder+'/payments');
 const {capturedMatch}=await import('./razorpay-test.mjs');
 const captured=(payments.items||[]).filter((p:unknown)=>capturedMatch(p,order));
 if(captured.length>1)throw Error('Multiple captures require manual review');
 if(captured.length===1){const {error}=await s.rpc('ec_settle_order',{p_order:providerOrder,p_payment:captured[0].id,p_amount:r.amount_paise,p_mode:c.mode});if(error)throw Error('Settlement unavailable')}
}
export async function processProviderRefund(id:string,existingRefund?:string){
 const c=checkoutConfig();if(!c||!refundEnabled())throw Error('Refund provider unavailable');
 const s=serviceClient(c.service);
 const {data:r,error}=await s.from('ec_refund_requests').select('id,order_id,amount_paise,state,provider_refund_id,mode').eq('id',id).single();
 if(error||!r||r.mode!==c.mode||!['approved','processing','review'].includes(r.state))throw Error('Refund unavailable');
 const {data:o,error:oe}=await s.from('ec_payment_orders').select('provider_payment_id,amount_paise,mode,state').eq('id',r.order_id).single();
 if(oe||!o||o.mode!==c.mode||o.state!=='captured'||o.amount_paise!==r.amount_paise||!/^pay_[A-Za-z0-9]+$/.test(o.provider_payment_id||''))throw Error('Original payment unavailable');
 const payment=await providerRequest(c,'/payments/'+o.provider_payment_id);
 if(payment.id!==o.provider_payment_id||payment.amount!==r.amount_paise||payment.currency!=='INR'||!payment.captured)throw Error('Payment mismatch');
 let refundId=r.provider_refund_id||existingRefund;
 if(r.provider_refund_id&&existingRefund&&r.provider_refund_id!==existingRefund)throw Error('Refund mismatch');
 let refund;
 if(!refundId){
  if(r.state!=='approved'||payment.amount_refunded!==0)throw Error('Reconcile existing provider refund; no duplicate is initiated');
  const claimed=await s.from('ec_refund_requests').update({state:'processing'}).eq('id',r.id).eq('state','approved').select('id').maybeSingle();
  if(claimed.error||!claimed.data)throw Error('Refund already claimed');
  refund=await providerRequest(c,'/payments/'+o.provider_payment_id+'/refund',{method:'POST',body:{amount:r.amount_paise,receipt:r.id}});
  refundId=refund.id;
 }else{
  if(r.state==='approved')throw Error('Refund not initiated');
  if(!/^rfnd_[A-Za-z0-9]+$/.test(refundId))throw Error('Invalid refund');
  refund=await providerRequest(c,'/refunds/'+refundId);
 }
 if(!/^rfnd_[A-Za-z0-9]+$/.test(refundId||'')||refund.id!==refundId||refund.payment_id!==o.provider_payment_id||refund.amount!==r.amount_paise||refund.currency!=='INR'||refund.receipt!==r.id)throw Error('Refund verification mismatch');
 const state=refund.status==='processed'?'processed':refund.status==='failed'?'failed':'processing';
 const result=await s.from('ec_refund_requests').update({state,provider_refund_id:refundId,processed_at:state==='processed'?new Date().toISOString():null}).eq('id',r.id).in('state',['processing','review']).select('id').maybeSingle();
 if(result.error||!result.data)throw Error('Refund update unavailable');
}
