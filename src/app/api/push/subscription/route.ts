import {serverClient} from '@/lib/supabase/server';
import {serviceClient} from '@/lib/payments/checkout';
import {appOrigin} from '@/lib/supabase/config';
import {pushConfig} from '@/lib/notifications/push-config';
import {validPushEndpoint,validPushKeys} from '@/lib/notifications/push-policy.mjs';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const c=pushConfig();if(!c)return new Response('Unavailable',{status:503});
 if(req.headers.get('origin')!==appOrigin())return new Response('Forbidden',{status:403});
 if(Number(req.headers.get('content-length'))>8192)return new Response('Too large',{status:413});
 const reader=req.body?.getReader();if(!reader)return new Response('Missing body',{status:400});
 const chunks:Uint8Array[]=[];let n=0;while(true){const x=await reader.read();if(x.done)break;n+=x.value.length;if(n>8192){await reader.cancel();return new Response('Too large',{status:413})}chunks.push(x.value)}
 let body;try{body=JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{return new Response('Invalid body',{status:400})}
 if(!validPushEndpoint(body?.endpoint))return new Response('Invalid endpoint',{status:400});
 const s=await serverClient(),{data:{user},error}=await s.auth.getUser();if(error||!user)return new Response('Unauthorized',{status:401});
 const admin=serviceClient(c.service);
 if(body.op==='remove'){
  const r=await admin.from('ec_push_subscriptions').delete().eq('endpoint',body.endpoint).eq('user_id',user.id);return new Response(null,{status:r.error?503:204});
 }
 if(body.op!=='register'||!validPushKeys(body.keys))return new Response('Invalid subscription',{status:400});
 const existing=await admin.from('ec_push_subscriptions').select('id,user_id').eq('endpoint',body.endpoint).maybeSingle();
 if(existing.error)return new Response('Unavailable',{status:503});
 if(existing.data&&existing.data.user_id!==user.id)return new Response('Device subscription already registered; unsubscribe and create a new subscription',{status:409});
 if(existing.data){const r=await admin.from('ec_push_subscriptions').update({p256dh:body.keys.p256dh,auth_key:body.keys.auth}).eq('id',existing.data.id).eq('user_id',user.id);return new Response(null,{status:r.error?503:204})}
 const count=await admin.from('ec_push_subscriptions').select('id',{count:'exact',head:true}).eq('user_id',user.id);
 if(count.error||count.count===null||count.count>=10)return new Response('Device limit',{status:429});
 const r=await admin.from('ec_push_subscriptions').insert({user_id:user.id,endpoint:body.endpoint,p256dh:body.keys.p256dh,auth_key:body.keys.auth});
 return new Response(null,{status:r.error?503:204});
}
