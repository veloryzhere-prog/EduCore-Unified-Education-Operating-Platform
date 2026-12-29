import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {safeNextPath} from '@/lib/auth-redirect';
import {access} from '@/lib/access';
import {defaultSignInDestination} from '@/lib/os-registry.mjs';
import {classState,onboardingApplies,onboardingHref} from '@/features/student/release/contracts.mjs';
export const dynamic='force-dynamic';
export default async function Continue({searchParams}:{searchParams:Promise<{next?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 const w=await access();
 const preferred=defaultSignInDestination(next,w.organizations);
 if(preferred!==next)redirect(preferred);
 if(onboardingApplies(w.organizations,next)){
  const pref=await w.supabase.from('ec_learner_preferences').select('class_level').eq('user_id',w.user.id).maybeSingle();
  if(classState(pref.data?.class_level,!!pref.error)!=='ready')redirect(onboardingHref(next));
 }
 redirect(next);
}
