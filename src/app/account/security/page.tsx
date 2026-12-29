import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {StudentSecurityView} from '@/components/study/student-security';
export const dynamic='force-dynamic';
export default async function AccountSecurity({searchParams}:{searchParams:Promise<{error?:string}>}){
 const [{error},{supabase,user,aal}]=await Promise.all([searchParams,access()]);
 const factors=await supabase.auth.mfa.listFactors();
 const verified=factors.error?null:(factors.data?.totp||[]).filter(f=>f.status==='verified').length;
 return <StudyFrame email={user.email||user.phone} active="security"><StudentSecurityView summary={{email:user.email,phone:user.phone,emailVerified:!!user.email&&!!user.email_confirmed_at,level:aal||null,factorCount:verified}} failed={error==='signout'}/></StudyFrame>;
}
