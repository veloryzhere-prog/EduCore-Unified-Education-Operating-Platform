'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {sectionSchema} from '@/lib/academic/section-schema';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const val=(f:FormData,k:string)=>String(f.get(k)||'').trim();
export async function learningAction(f:FormData){
 const {supabase,organizations,aal}=await access();
 const org=val(f,'org'),batch=val(f,'batch'),op=val(f,'op'),id=val(f,'id');
 const member=organizations.find(o=>o.id===org);
 if(!member||!uuid.test(org)||!uuid.test(batch))redirect('/workspaces');
 if(member.roles.some(r=>['owner','admin','teacher','finance','support','moderator'].includes(r))&&aal!=='aal2')redirect('/security');
 const base='/learning?org='+encodeURIComponent(org)+'&batch='+encodeURIComponent(batch);
 const finish=(ok:boolean)=>redirect(base+'&notice='+(ok?'saved':'failed'));
 const title=val(f,'title'),position=Number(val(f,'position')||0);
 if(!Number.isInteger(position)||position<0||position>100000)finish(false);
 if(op==='section'){
  if(!sectionSchema.safeParse({title,position}).success)finish(false);
  const r=await supabase.from('ec_learning_sections').insert({org_id:org,batch_id:batch,title,position}).select('id').single();finish(!r.error&&!!r.data);
 }else if(op==='section-order'){
  let ids:unknown;try{ids=JSON.parse(val(f,'order'))}catch{finish(false)}
  if(!Array.isArray(ids)||!ids.length||ids.length>200||ids.some(x=>typeof x!=='string'||!uuid.test(x))||new Set(ids).size!==ids.length)finish(false);
  const r=await supabase.rpc('ec_reorder_sections',{p_org:org,p_batch:batch,p_ids:ids});finish(!r.error);
 }else if(op==='activity'){
  const kind=val(f,'kind'),body=val(f,'body'),raw=val(f,'body_document');
  let body_document=null;if(raw){try{if(raw.length>150000)finish(false);body_document=JSON.parse(raw);if(!body_document||body_document.type!=='doc')finish(false)}catch{finish(false)}}
  if(!uuid.test(id)||!title||title.length>180||body.length>30000||!['lesson','pdf'].includes(kind))finish(false);
  const r=await supabase.from('ec_learning_activities').insert({org_id:org,batch_id:batch,section_id:id,title,kind,body,body_document,position}).select('id').single();finish(!r.error&&!!r.data);
 }else if(op==='section-visibility'||op==='activity-visibility'){
  if(!uuid.test(id))finish(false);
  if(val(f,'visible')==='true'&&!member.roles.some(r=>r==='owner'||r==='admin')){const review=await supabase.rpc('ec_request_content_review',{o:org,b:batch,k:op==='section-visibility'?'section':'activity',x:id});finish(!review.error)}
  const r=await supabase.from(op==='section-visibility'?'ec_learning_sections':'ec_learning_activities').update({visible:val(f,'visible')==='true'}).eq('org_id',org).eq('batch_id',batch).eq('id',id).select('id').maybeSingle();finish(!r.error&&!!r.data);
 }else if(op==='complete'){
  if(!uuid.test(id))finish(false);
  const r=await supabase.from('ec_learning_completion').insert({org_id:org,batch_id:batch,activity_id:id});finish(!r.error||r.error.code==='23505');
 }else if(op==='enroll'||op==='assign'){
  if(!member.roles.some(r=>r==='owner'||r==='admin')||aal!=='aal2'||!uuid.test(id))finish(false);
  const r=op==='enroll'?await supabase.from('ec_enrollments').insert({org_id:org,batch_id:batch,user_id:id,status:'active'}):await supabase.from('ec_teacher_assignments').insert({org_id:org,batch_id:batch,user_id:id});finish(!r.error);
 }else if(op==='revoke'){
  if(!member.roles.some(r=>r==='owner'||r==='admin')||aal!=='aal2'||!uuid.test(id))finish(false);
  const r=await supabase.from('ec_enrollments').update({status:'revoked'}).eq('org_id',org).eq('batch_id',batch).eq('user_id',id).select('user_id').maybeSingle();finish(!r.error&&!!r.data);
 }
 finish(false);
}

