import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {safeNextPath} from '@/lib/auth-redirect';
import {classState,onboardingApplies} from '@/features/student/release/contracts.mjs';
import {ClassOnboarding} from '@/features/student/release/onboarding';
export const dynamic='force-dynamic';
export default async function CompleteProfile({searchParams}:{searchParams:Promise<{next?:string;error?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),w=await access();
 if(!onboardingApplies(w.organizations,next))redirect(next);
 const pref=await w.supabase.from('ec_learner_preferences').select('class_level').eq('user_id',w.user.id).maybeSingle();
 const state=classState(pref.data?.class_level,!!pref.error);
 if(state==='ready')redirect(next);
 return <ClassOnboarding next={next} unavailable={state==='unavailable'} error={!!q.error}/>;
}
