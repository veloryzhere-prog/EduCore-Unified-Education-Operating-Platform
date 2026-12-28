'use server';
import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
export async function saveNotificationPreference(f:FormData){
 const {supabase:s,user}=await access();
 const enabled=f.get('email')==='yes';
 const updated=await s.from('ec_notification_preferences').update({email_class_reminders:enabled}).eq('user_id',user.id).select('user_id').maybeSingle();
 const result=updated.error||updated.data?updated:await s.from('ec_notification_preferences').insert({user_id:user.id,email_class_reminders:enabled});
 const target=f.get('returnTo')==='/settings'?'/settings':'/notifications';
 redirect(target+'?notice='+(result.error?'failed':'saved'));
}
