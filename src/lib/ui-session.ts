import {cache} from 'react';
import {cookies} from 'next/headers';
import {serverClient} from '@/lib/supabase/server';

export const uiSession=cache(async function(){
 const jar=await cookies();
 const hasAuth=jar.getAll().some(c=>/^sb-.*-auth-token(?:\\.\\d+)?$/.test(c.name));
 if(!hasAuth||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)
  return {email:undefined,signedIn:false,phoneVerified:false};
 try{
  const s=await serverClient();
  const {data:{user}}=await s.auth.getUser();
  return {email:user?.email,signedIn:!!user,phoneVerified:!!user?.phone_confirmed_at};
 }catch{return {email:undefined,signedIn:false,phoneVerified:false}}
});
