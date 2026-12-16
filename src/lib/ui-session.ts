import {cache} from 'react';
import {cookies} from 'next/headers';
import {serverClient} from '@/lib/supabase/server';
export const PREVIEW_COOKIE='educore_ui_preview';
export const uiSession=cache(async function(){
 const jar=await cookies();
 const preview=jar.get(PREVIEW_COOKIE)?.value==='1';
 // Preview is a presentation preference, never an authentication credential.
 const hasAuth=jar.getAll().some(c=>/^sb-.*-auth-token(?:\.\d+)?$/.test(c.name));
 if(!hasAuth||!process.env.NEXT_PUBLIC_SUPABASE_URL||!process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)return {preview,email:undefined,signedIn:false};
 try{const s=await serverClient();const {data:{user}}=await s.auth.getUser();return {preview,email:user?.email,signedIn:!!user}}catch{return {preview,email:undefined,signedIn:false}}
});
