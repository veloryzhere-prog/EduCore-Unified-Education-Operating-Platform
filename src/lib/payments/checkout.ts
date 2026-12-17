import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {publicConfig} from '@/lib/supabase/config';
import {testConfig,providerRequest} from './razorpay-test.mjs';
export function checkoutConfig(){
 const config=testConfig();
 const service=process.env.SUPABASE_SERVICE_ROLE_KEY;
 return config&&service?{...config,service,mode:'test' as const}:null;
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
