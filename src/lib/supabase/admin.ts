import 'server-only';
import {createClient} from '@supabase/supabase-js';
import {publicConfig} from './config';

/**
 * Auth Admin API client. Keep the project secret key on the server only.
 * The legacy service-role variable is retained for deployments that have not
 * yet migrated to Supabase's sb_secret_ key format.
 */
export function supabaseAdminClient(){
 const secret=process.env.SUPABASE_SECRET_KEY||process.env.SUPABASE_SERVICE_ROLE_KEY;
 if(!secret)return null;
 const {url}=publicConfig();
 return createClient(url,secret,{
  auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false}
 });
}
