import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {safeNextPath} from '@/lib/auth-redirect';
import {access} from '@/lib/access';
import {defaultSignInDestination} from '@/lib/os-registry.mjs';
export const dynamic='force-dynamic';
export default async function Continue({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 if(next==='/home'){
  const {organizations}=await access();
  const preferred=defaultSignInDestination(next,organizations);
  if(preferred!==next)redirect(preferred);
 }
 redirect(next);
}
