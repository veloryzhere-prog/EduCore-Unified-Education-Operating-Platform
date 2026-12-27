'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {uuid} from '@/lib/academic/batch-catalog';

export async function startTest(f:FormData){
 const id=String(f.get('exam')||'');
 if(!uuid.test(id))redirect('/tests');
 const {supabase:s}=await access();
 const r=await s.rpc('ec_start_exam',{p_exam:id});
 if(r.error)redirect('/tests?notice=unavailable');
 redirect('/tests/'+id+'/attempt');
}
export async function saveResponse(attempt:string,question:string,option:number|null):Promise<{ok:boolean}>{
 if(!uuid.test(attempt)||!uuid.test(question)||(option!==null&&(!Number.isInteger(option)||option<0||option>3)))return {ok:false};
 const {supabase:s}=await access();
 const r=option===null?await s.rpc('ec_clear_exam_answer',{p_attempt:attempt,p_question:question}):await s.rpc('ec_answer_exam',{p_attempt:attempt,p_question:question,p_option:option});
 return {ok:!r.error};
}
export async function submitTest(f:FormData){
 const exam=String(f.get('exam')||''),attempt=String(f.get('attempt')||'');
 if(!uuid.test(exam)||!uuid.test(attempt))redirect('/tests');
 const {supabase:s,user}=await access();
 const a=await s.from('ec_exam_attempts').select('id').eq('exam_id',exam).eq('user_id',user.id).eq('id',attempt).maybeSingle();
 if(a.error||!a.data)redirect('/tests');
 const r=await s.rpc('ec_submit_exam',{p_attempt:attempt});
 redirect('/tests/'+exam+(r.error?'/attempt?notice=failed':'/result'));
}
