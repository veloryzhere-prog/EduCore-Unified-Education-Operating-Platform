'use server';
import {redirect} from 'next/navigation';
import {serverClient} from '@/lib/supabase/server';
import {validDate} from '@/lib/study/planning.mjs';
import {findLesson} from '@/lib/study/lessons.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function studyAction(f:FormData){
 const s=await serverClient();const {data:{user}}=await s.auth.getUser();if(!user)redirect('/auth');
 const op=String(f.get('op')||''),id=String(f.get('id')||''),requestedReturn=String(f.get('returnTo')||'');
 const returnTo=f.get('returnTo')==='/study'||/^\/study\?[A-Za-z0-9_%=&.-]*$/.test(requestedReturn)?requestedReturn:'/home';let ok=false;
 if(op==='add'){const title=String(f.get('title')||'').trim(),due=String(f.get('due')||'');if(title&&title.length<=180&&(!due||validDate(due)))ok=!(await s.from('ec_study_tasks').insert({user_id:user.id,title,due_on:due||null})).error}
 if(op==='toggle'&&uuid.test(id)){const r=await s.from('ec_study_tasks').update({done:f.get('done')==='true'}).eq('id',id).eq('user_id',user.id).select('id').maybeSingle();ok=!r.error&&!!r.data}
 if(op==='delete'&&uuid.test(id)){const r=await s.from('ec_study_tasks').delete().eq('id',id).eq('user_id',user.id).select('id').maybeSingle();ok=!r.error&&!!r.data}
 if(op==='complete'&&findLesson(id)){const r=await s.from('ec_free_study_progress').insert({lesson:id});ok=!r.error||r.error.code==='23505';redirect('/study/'+id+'?notice='+(ok?'saved':'failed'))}
 const separator=returnTo.includes('?')?'&':'?';
 redirect(returnTo+separator+'notice='+(ok?'saved':'failed')+(returnTo==='/home'?'#planner':''));
}

