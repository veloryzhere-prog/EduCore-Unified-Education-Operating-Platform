import {checkoutConfig,serviceClient,processProviderRefund} from '@/lib/payments/checkout';
import {capturedMatch,providerRequest,verifyWebhook} from '@/lib/payments/razorpay-test.mjs';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const c=checkoutConfig();if(!c)return new Response('Unavailable',{status:503});
 if(Number(req.headers.get('content-length'))>131072)return new Response('Too large',{status:413});
 const reader=req.body?.getReader();if(!reader)return new Response('Missing body',{status:400});
 const chunks:Uint8Array[]=[];let size=0;
 while(true){const next=await reader.read();if(next.done)break;size+=next.value.length;if(size>131072){await reader.cancel();return new Response('Too large',{status:413})}chunks.push(next.value)}
 const raw=Buffer.concat(chunks);
 if(!verifyWebhook(raw,req.headers.get('x-razorpay-signature'),c.webhook))return new Response('Invalid signature',{status:401});
 try{
 const event=JSON.parse(raw.toString('utf8'));
 if(['refund.processed','refund.failed'].includes(event.event)){
  const id=event.payload?.refund?.entity?.id;
  if(typeof id!=='string'||!/^rfnd_[A-Za-z0-9]+$/.test(id))return new Response('Invalid refund',{status:400});
  const refund=await providerRequest(c,'/refunds/'+id);
  if(refund.id!==id||typeof refund.receipt!=='string'||!/^[0-9a-f-]{36}$/i.test(refund.receipt))return new Response('Ignored');
  const s=serviceClient(c.service),{data:r,error}=await s.from('ec_refund_requests').select('id,state,provider_refund_id').eq('id',refund.receipt).maybeSingle();
  if(error)return new Response('Refund unavailable',{status:503});
  if(!r)return new Response('Ignored');
  if(['processed','failed'].includes(r.state)&&r.provider_refund_id===id)return Response.json({status:r.state});
  await processProviderRefund(r.id,id);return Response.json({status:'verified'});
 }
 if(event.event!=='payment.captured')return new Response('Ignored');
 const id=event.payload?.payment?.entity?.id;if(typeof id!=='string'||!/^pay_[A-Za-z0-9]+$/.test(id))return new Response('Invalid event',{status:400});
 const payment=await providerRequest(c,'/payments/'+id);
 if(!/^order_[A-Za-z0-9]+$/.test(payment.order_id))return new Response('Invalid order',{status:400});
 const order=await providerRequest(c,'/orders/'+payment.order_id);
 if(payment.id!==id||!capturedMatch(payment,order))return new Response('Capture mismatch',{status:409});
 const s=serviceClient(c.service);
 const {data,error}=await s.rpc('ec_settle_order',{p_order:order.id,p_payment:payment.id,p_amount:payment.amount,p_mode:c.mode});
 return error?new Response('Settlement unavailable',{status:503}):Response.json({status:data});
 }catch{return new Response('Unable to verify',{status:503})}
}
