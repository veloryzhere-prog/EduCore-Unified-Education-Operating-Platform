import {timingSafeEqual} from 'node:crypto';
import webpush from 'web-push';
import {pushConfig} from '@/lib/notifications/push-config';
import {validPushEndpoint,validPushKeys} from '@/lib/notifications/push-policy.mjs';
import {serviceClient} from '@/lib/payments/checkout';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const c=pushConfig();if(!c)return new Response('Unavailable',{status:503});
 const got=Buffer.from(req.headers.get('authorization')||''),expected=Buffer.from('Bearer '+c.token);
 if(got.length!==expected.length||!timingSafeEqual(got,expected))return new Response('Unauthorized',{status:401});
 const s=serviceClient(c.service),{data,error}=await s.rpc('ec_claim_push_reminders');
 if(error)return new Response('Queue unavailable',{status:503});
 let sent=0,failed=0;
 for(const x of data||[]){
  try{
   if(!validPushEndpoint(x.endpoint)||!validPushKeys({p256dh:x.p256dh,auth:x.auth_key})){await s.from('ec_push_deliveries').update({state:'failed'}).eq('id',x.delivery_id);failed++;continue}
   // No private student, course or institution details appear on device lock screens.
   const details=webpush.generateRequestDetails({endpoint:x.endpoint,keys:{p256dh:x.p256dh,auth:x.auth_key}},JSON.stringify({title:'EduCore reminder',body:'A class is coming up. Open EduCore to check your schedule.',tag:x.delivery_id}),{TTL:900,vapidDetails:{subject:c.subject,publicKey:c.publicKey,privateKey:c.privateKey}});
   const headers=new Headers();for(const [k,v] of Object.entries(details.headers))if(k.toLowerCase()!=='content-length')headers.set(k,String(v));
   const response=await fetch(details.endpoint,{method:'POST',headers,body:details.body?new Uint8Array(details.body):undefined,redirect:'error',signal:AbortSignal.timeout(7000)});
   if(response.ok){const saved=await s.from('ec_push_deliveries').update({state:'sent'}).eq('id',x.delivery_id);if(saved.error)failed++;else sent++}
   else if(response.status===404||response.status===410){await s.from('ec_push_subscriptions').delete().eq('id',x.subscription_id);failed++}
   else{failed++;if(response.status>=400&&response.status<500&&response.status!==429)await s.from('ec_push_deliveries').update({state:'failed'}).eq('id',x.delivery_id)}
  }catch{failed++}
 }
 return Response.json({sent,failed},{headers:{'Cache-Control':'no-store'}});
}
