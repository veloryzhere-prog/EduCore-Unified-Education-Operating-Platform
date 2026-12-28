'use server';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {validGoal} from '@/lib/consumer/goals';

export async function updateStudentProfile(form:FormData){
 const supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth');
 const name=String(form.get('displayName')||'').trim().replace(/\s+/g,' ');
 const goal=String(form.get('goal')||'');
 if(name.length<2||name.length>80||!validGoal(goal))redirect('/profile/edit?notice=invalid');

 const identity=await supabase.auth.updateUser({data:{full_name:name}});
 if(identity.error)redirect('/profile/edit?notice=failed');

 const changed=await supabase.from('ec_learner_preferences').update({goal}).eq('user_id',user.id).select('user_id').maybeSingle();
 if(changed.error)redirect('/profile/edit?notice=partial');
 if(!changed.data){
  const inserted=await supabase.from('ec_learner_preferences').insert({user_id:user.id,goal});
  if(inserted.error)redirect('/profile/edit?notice=partial');
 }
 redirect('/profile?notice=saved');
}
