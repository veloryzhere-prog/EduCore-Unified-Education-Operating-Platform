'use server';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {parseClass} from '@/features/student/free-resources/contracts.mjs';
import {revalidatePath} from 'next/cache';
import {validGoal} from '@/lib/consumer/goals';

export async function updateStudentProfile(form:FormData){
 const supabase=await serverClient();
 const {data:{user},error}=await supabase.auth.getUser();
 if(error||!user)redirect('/auth');
 const name=String(form.get('displayName')||'').trim().replace(/\s+/g,' ');
 const goal=String(form.get('goal')||'');
 const level=parseClass(form.get('class'));
 if(name.length<2||name.length>80||!validGoal(goal)||!level)redirect('/profile?edit=1&notice=invalid');

 const photo=form.get('avatar');
 let avatarUrl=typeof user.user_metadata?.avatar_url==='string'?user.user_metadata.avatar_url:'';
 if(photo instanceof File&&photo.size){
  if(photo.size>3*1024*1024||!['image/jpeg','image/png','image/webp'].includes(photo.type))redirect('/profile?edit=1&notice=photo-invalid');
  const ext=photo.type==='image/png'?'png':photo.type==='image/webp'?'webp':'jpg';
  const path=user.id+'/profile.'+ext;
  const uploaded=await supabase.storage.from('student-avatars').upload(path,photo,{upsert:true,contentType:photo.type,cacheControl:'3600'});
  if(uploaded.error)redirect('/profile?edit=1&notice=photo-failed');
  avatarUrl=supabase.storage.from('student-avatars').getPublicUrl(path).data.publicUrl;
 }
 const identity=await supabase.auth.updateUser({data:{full_name:name,...(avatarUrl?{avatar_url:avatarUrl}:{})}});
 if(identity.error)redirect('/profile?edit=1&notice=failed');

 const changed=await supabase.from('ec_learner_preferences').update({goal,class_level:level}).eq('user_id',user.id).select('user_id').maybeSingle();
 if(changed.error)redirect('/profile?edit=1&notice=partial');
 if(!changed.data){
  const inserted=await supabase.from('ec_learner_preferences').insert({user_id:user.id,goal,class_level:level});
  if(inserted.error){
   if(inserted.error.code!=='23505')redirect('/profile?edit=1&notice=partial');
   const retry=await supabase.from('ec_learner_preferences').update({goal,class_level:level}).eq('user_id',user.id).select('user_id').maybeSingle();
   if(retry.error||!retry.data)redirect('/profile?edit=1&notice=partial');
  }
 }
 revalidatePath('/profile');revalidatePath('/home');revalidatePath('/my-batches/free-resources');
 redirect('/profile?notice=saved');
}

