import {createClient} from '@supabase/supabase-js';
import {publicConfig} from '@/lib/supabase/config';
export const dynamic='force-dynamic';
export async function GET(){
 let ready=false;
 try{const {url,key}=publicConfig();const s=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false},global:{fetch:(input,init)=>fetch(input,{...init,signal:AbortSignal.timeout(3000)})}});const r=await s.from('ec_batch_listings').select('id',{head:true}).eq('published',true).limit(1);ready=!r.error}catch{/* no configuration details exposed */}
 return Response.json({status:ready?'ready':'unavailable',scope:'public-database-read'},{status:ready?200:503,headers:{'Cache-Control':'no-store','X-Robots-Tag':'noindex'}});
}
