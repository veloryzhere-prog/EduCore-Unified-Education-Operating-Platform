import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {safeNextPath} from '@/lib/auth-redirect';
export const dynamic='force-dynamic';
export default async function Continue({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams;
 const next=safeNextPath(q.next);
 const {user}=await access();
 if(!user.phone_confirmed_at)redirect('/auth/complete-profile?next='+encodeURIComponent(next));
 redirect(next);
}
