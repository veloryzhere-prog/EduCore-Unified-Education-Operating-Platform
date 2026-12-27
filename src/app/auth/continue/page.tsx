import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';
export default async function Continue({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams;
 const next=safeNextPath(q.next);
 const supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 if(!user.phone_confirmed_at)redirect('/auth/complete-profile?next='+encodeURIComponent(next));
 redirect(next);
}
