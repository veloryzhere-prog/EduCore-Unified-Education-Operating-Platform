'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
const val=(f:FormData,k:string)=>String(f.get(k)||'').trim();
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function assessmentAction(f:FormData){
 const {supabase,organizations,aal}=await access();
 const org=val(f,'org'),batch=val(f,'batch'),op=val(f,'op'),id=val(f,'id');
 const member=organizations.find(o=>o.id===org);
 if(!member||!uuid.test(org)||!uuid.test(batch))redirect('/workspaces');
 if(member.roles.some(r=>['owner','admin','teacher','finance','support','moderator'].includes(r))&&aal!=='aal2')redirect('/security');
 const base='/assessments?org='+org+'&batch='+batch;
 const finish=(ok:boolean)=>redirect(base+'&notice='+(ok?'saved':'failed'));
 const scope={org_id:org,batch_id:batch};
 const title=val(f,'title');
 const number=(k:string,min:number,max:number)=>{const x=Number(val(f,k));if(!val(f,k)||!Number.isInteger(x)||x<min||x>max)throw Error('Invalid number');return x};
 const date=(k:string)=>{const raw=val(f,k);if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(raw))throw Error('Invalid UTC time');return new Date(raw+':00Z').toISOString()};
 let ok=false;
 try{
  if(op==='question'){
   const options=[0,1,2,3].map(i=>val(f,'option'+i)),prompt=val(f,'prompt');
   if(!prompt||prompt.length>4000||options.some(x=>!x||x.length>1000))throw Error('Invalid question');
   ok=!(await supabase.from('ec_questions').insert({...scope,prompt,options,correct:number('correct',0,3),points:number('points',1,100)})).error;
  }else if(op==='exam'){
   ok=!(await supabase.from('ec_exams').insert({...scope,title,duration_minutes:number('duration',1,240),negative_marks:val(f,'negative')?number('negative',0,10):0,opens_at:date('opens'),closes_at:date('closes')})).error;
  }else if(op==='slot'){
   if(!uuid.test(id)||!uuid.test(val(f,'question')))throw Error('Invalid slot');
   ok=!(await supabase.from('ec_exam_slots').insert({...scope,exam_id:id,question_id:val(f,'question'),position:number('position',1,200)})).error;
  }else if(op==='publish'||op==='start'){
   if(!uuid.test(id))throw Error('Invalid exam');
   ok=!(await supabase.rpc(op==='publish'?'ec_publish_exam':'ec_start_exam',{p_exam:id})).error;
  }else if(op==='answer'){
   if(!uuid.test(id)||!uuid.test(val(f,'question')))throw Error('Invalid answer');
   ok=!(await supabase.rpc('ec_answer_exam',{p_attempt:id,p_question:val(f,'question'),p_option:number('option',0,3)})).error;
  }else if(op==='submit'){
   if(!uuid.test(id))throw Error('Invalid attempt');
   ok=!(await supabase.rpc('ec_submit_exam',{p_attempt:id})).error;
  }else if(op==='assignment'){
   ok=!(await supabase.from('ec_assignments').insert({...scope,title,instructions:val(f,'instructions'),due_at:date('due'),max_score:number('max_score',1,1000)})).error;
  }else if(op==='assignment-publish'){
   if(!uuid.test(id))throw Error('Invalid assignment');
   const r=await supabase.from('ec_assignments').update({published:true}).eq('id',id).eq('org_id',org).eq('batch_id',batch).select('id').maybeSingle();ok=!r.error&&!!r.data;
  }else if(op==='assignment-submit'){
   if(!uuid.test(id))throw Error('Invalid assignment');
   ok=!(await supabase.from('ec_assignment_submissions').insert({...scope,assignment_id:id,body:val(f,'body')})).error;
  }else if(op==='grade'){
   if(!uuid.test(id))throw Error('Invalid submission');
   ok=!(await supabase.rpc('ec_grade_assignment',{p_submission:id,p_score:number('score',0,1000),p_feedback:val(f,'feedback')})).error;
  }
 }catch{ok=false}
 finish(ok);
}
