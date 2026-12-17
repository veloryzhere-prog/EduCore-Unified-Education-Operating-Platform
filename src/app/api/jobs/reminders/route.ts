import {timingSafeEqual} from 'node:crypto';
import {serviceClient} from '@/lib/payments/checkout';
import {appOrigin} from '@/lib/supabase/config';
export const dynamic='force-dynamic';
export async function POST(req:Request){
 const token=process.env.EDUCORE_REMINDER_JOB_TOKEN,key=process.env.RESEND_API_KEY,from=process.env.EDUCORE_REMINDER_FROM,service=process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(process.env.EDUCORE_EMAIL_REMINDERS!=='enabled'||!token||token.length<32||!key||!from||!service)return new Response('Unavailable',{status:503});
 const supplied=Buffer.from(req.headers.get('authorization')||''),expected=Buffer.from('Bearer '+token);
 if(supplied.length!==expected.length||!timingSafeEqual(supplied,expected))return new Response('Unauthorized',{status:401});
 const s=serviceClient(service),{data,error}=await s.rpc('ec_claim_class_reminders');
 if(error)return new Response('Queue unavailable',{status:503});
 let sent=0,failed=0;
 for(const item of data||[]){
  try{const res=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json','Idempotency-Key':'educore-class-'+item.delivery_id},body:JSON.stringify({from,to:[item.email],subject:'EduCore class reminder',text:'A class is scheduled for '+new Date(item.starts_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})+' IST. Open your calendar: '+appOrigin()+'/calendar. Manage reminders: '+appOrigin()+'/notifications'}),redirect:'error',signal:AbortSignal.timeout(7000)});
  if(res.ok){const saved=await s.from('ec_reminder_delivery').update({state:'sent'}).eq('id',item.delivery_id);if(saved.error)failed++;else sent++}else{failed++;if(res.status>=400&&res.status<500&&res.status!==429&&res.status!==409)await s.from('ec_reminder_delivery').update({state:'failed'}).eq('id',item.delivery_id)}
  }catch{failed++}
 }
 return Response.json({sent,failed},{headers:{'Cache-Control':'no-store'}});
}
