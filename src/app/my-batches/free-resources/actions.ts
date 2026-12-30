'use server';
import {redirect} from 'next/navigation';
import {revalidatePath} from 'next/cache';
import {access} from '@/lib/access';
import {safeNextPath} from '@/lib/auth-redirect';
import {onboardingHref} from '@/features/student/release/contracts.mjs';
import {parseClass,parseSection,isResourceId} from '@/features/student/free-resources/contracts.mjs';
const root='/my-batches/free-resources';
function destination(level:number|null,section:string|null=null,notice?:string){const q=new URLSearchParams();if(level)q.set('class',String(level));if(section)q.set('section',section);if(notice)q.set('notice',notice);return root+(q.size?'?'+q:'');}
export async function saveResourceClass(form:FormData){
 const fromProfile=form.get('returnTo')==='profile',onboarding=form.get('returnTo')==='onboarding';
 const next=safeNextPath(String(form.get('next')||'/home'));
 const onboardingError=onboardingHref(next)+'&error=save';
 const level=parseClass(form.get('class'));if(!level)redirect(onboarding?onboardingError:fromProfile?'/profile?notice=class-failed':destination(null,null,'invalid-class'));
 const {supabase,user}=await access();
 const fail=()=>redirect(onboarding?onboardingError:fromProfile?'/profile?notice=class-failed':destination(level,null,'failed'));
 // Update only class_level; never reset the user's existing learning goal.
 const changed=await supabase.from('ec_learner_preferences').update({class_level:level}).eq('user_id',user.id).select('user_id').maybeSingle();
 if(changed.error)fail();
 if(!changed.data){
  const created=await supabase.from('ec_learner_preferences').insert({user_id:user.id,class_level:level});
  if(created.error){
   if(created.error.code!=='23505')fail();
   const retry=await supabase.from('ec_learner_preferences').update({class_level:level}).eq('user_id',user.id).select('user_id').maybeSingle();
   if(retry.error||!retry.data)fail();
  }
 }
 revalidatePath('/profile');revalidatePath('/home');revalidatePath(root);redirect(onboarding?'/auth/continue?next='+encodeURIComponent(next):fromProfile?'/profile?notice=class-saved':destination(level,null,'class-saved'));
}
export async function enrollFreeResource(form:FormData){
 const level=parseClass(form.get('class'));if(!level)redirect(destination(null,null,'invalid-class'));
 const {supabase,user}=await access();
 const now=new Date().toISOString();
 const {data:batch,error}=await supabase.from('ec_free_resource_batches').select('id').eq('class_level',level).eq('price_paise',0).eq('published',true).eq('active',true).lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).maybeSingle();
 if(error||!batch)redirect(destination(level,null,'unavailable'));
 // Only batch_id can be supplied; auth.uid() is the database-owned identity.
 const result=await supabase.from('ec_free_resource_enrollments').insert({batch_id:batch.id});
 if(result.error&&result.error.code!=='23505')redirect(destination(level,null,'failed'));
 const verified=await supabase.from('ec_free_resource_enrollments').select('batch_id').eq('batch_id',batch.id).eq('user_id',user.id).maybeSingle();
 if(verified.error||!verified.data)redirect(destination(level,null,'failed'));
 revalidatePath('/my-batches');revalidatePath(root);redirect(destination(level,null,'enrolled'));
}
export async function toggleFreeBookmark(form:FormData){
 const level=parseClass(form.get('class')),section=parseSection(form.get('section')),id=form.get('item'),mode=form.get('mode');
 if(!level||!section||!isResourceId(id)||typeof id!=='string'||(mode!=='save'&&mode!=='remove'))redirect(destination(level,section,'failed'));
 const {supabase,user}=await access();
 const batch=await supabase.from('ec_free_resource_batches').select('id').eq('class_level',level).maybeSingle();
 if(batch.error||!batch.data)redirect(destination(level,section,'unavailable'));
 const item=await supabase.from('ec_free_resource_items').select('id').eq('id',id).eq('batch_id',batch.data.id).eq('kind',section).eq('published',true).maybeSingle();
 if(item.error||!item.data)redirect(destination(level,section,'unavailable'));
 const result=mode==='save'?await supabase.from('ec_free_resource_bookmarks').insert({item_id:id}):await supabase.from('ec_free_resource_bookmarks').delete().eq('user_id',user.id).eq('item_id',id);
 if(result.error&&result.error.code!=='23505')redirect(destination(level,section,'failed'));
 revalidatePath('/bookmarks');revalidatePath(root);redirect(destination(level,section,mode==='save'?'bookmarked':'bookmark-removed'));
}

