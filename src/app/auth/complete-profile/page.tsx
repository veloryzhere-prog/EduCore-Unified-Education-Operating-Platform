import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {normalizeIndianMobile,safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';

export default async function CompleteProfile({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next);
 const s=await serverClient(),{data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 if(user.phone_confirmed_at)redirect('/auth/continue?next='+encodeURIComponent(next));
 const metadataPhone=typeof user.user_metadata?.phone_number==='string'?normalizeIndianMobile(user.user_metadata.phone_number):null;
 redirect('/?verifyMobile=1'+(metadataPhone?'&phone='+encodeURIComponent(metadataPhone):'')+'&next='+encodeURIComponent(next));
}
