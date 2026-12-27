import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';
// Legacy route: authenticated users now continue without phone-code onboarding.
export default async function CompleteProfile({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 redirect('/auth/continue?next='+encodeURIComponent(next));
}
