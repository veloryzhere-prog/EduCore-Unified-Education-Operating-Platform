import {cache} from 'react';
import {cookies} from 'next/headers';
import {serverClient} from '@/lib/supabase/server';
export const uiSession=cache(async function(){
 const jar=await cookies();
 const hasAuth=jar.getAll().some(c=>/^sb-.*-auth-token(?:\.\d+)?$/.test(c.name));
 if(!hasAuth||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return {email:undefined,phone:undefined,signedIn:false};
 try{
  const supabase=await serverClient(),{data:{user}}=await supabase.auth.getUser();
  return {email:user?.email,phone:user?.phone,signedIn:!!user};
 }catch{return {email:undefined,phone:undefined,signedIn:false}}
});
