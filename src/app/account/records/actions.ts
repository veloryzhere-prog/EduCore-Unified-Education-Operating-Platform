'use server';
import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
import {uuid} from '@/lib/institute-access';
const str=(f:FormData,k:string)=>String(f.get(k)||'').trim();
export async function recordAction(f:FormData){
 const {supabase:s,organizations,aal}=await access(),org=str(f,'org'),op=str(f,'op');
 const membership=organizations.find(o=>o.id===org);
 if(!uuid.test(org)||!membership)redirect('/home');
 const base='/account/records?org='+org;
 const finish=(ok:boolean)=>redirect(base+'&notice='+(ok?'saved':'failed'));
 const roles=membership.roles,admin=aal==='aal2'&&roles.some(r=>r==='owner'||r==='admin'),finance=admin||aal==='aal2'&&roles.includes('finance'),support=admin||aal==='aal2'&&roles.includes('support');
 let ok=false;
 if(op==='fee'&&finance){
  const student=str(f,'student'),title=str(f,'title'),amount=Number(str(f,'amount')),due=str(f,'due');
  if(uuid.test(student)&&title.length>0&&title.length<=160&&Number.isSafeInteger(amount)&&amount>0&&amount<=100000000&&/^\d{4}-\d{2}-\d{2}$/.test(due)){
   const r=await s.rpc('ec_issue_fee',{o:org,u:student,t:title,a:amount,d:due});ok=!r.error&&!!r.data;
  }
 }else if(op==='report-draft'&&(admin||(aal==='aal2'&&roles.includes('teacher')))){
  const [b,u]=str(f,'learner').split(':');const term=str(f,'term');if(uuid.test(b||'')&&uuid.test(u||'')&&term.length>0&&term.length<=80){const r=await s.rpc('ec_draft_report_card',{o:org,b,u,t:term});ok=!r.error&&!!r.data}
 }else if((op==='report-publish'||op==='report-withdraw')&&admin&&uuid.test(str(f,'id'))){
  const r=await s.rpc('ec_publish_report_card',{o:org,x:str(f,'id'),op:op==='report-publish'?'publish':'withdraw'});ok=!r.error&&r.data===true;
 }else if(op==='cancel-fee'&&finance&&uuid.test(str(f,'id'))){
  const r=await s.rpc('ec_cancel_fee',{o:org,x:str(f,'id')});ok=!r.error&&r.data===true;
 }else if(op==='message'){
  const [g,t,u]=str(f,'pair').split(':');const m=str(f,'body');if([g,t,u].every(x=>uuid.test(x))&&m.length>0&&m.length<=3000){const r=await s.rpc('ec_send_parent_teacher',{o:org,g,t,u,m});ok=!r.error&&!!r.data}
 }else if(op==='announcement'&&admin){
  const title=str(f,'title'),body=str(f,'body');
  if(title.length>0&&title.length<=160&&body.length>0&&body.length<=4000){
   const r=await s.from('ec_announcements').insert({org_id:org,title,body}).select('id').single();ok=!r.error&&!!r.data;
  }
 }else if((op==='publish'||op==='unpublish')&&admin&&uuid.test(str(f,'id'))){
  const r=await s.from('ec_announcements').update({published:op==='publish'}).eq('org_id',org).eq('id',str(f,'id')).select('id').maybeSingle();ok=!r.error&&!!r.data;
 }else if(op==='ticket'){
  const title=str(f,'title'),body=str(f,'body');
  if(title.length>0&&title.length<=160&&body.length>0&&body.length<=4000){const r=await s.rpc('ec_open_ticket',{o:org,t:title,m:body});ok=!r.error&&!!r.data}
 }else if(op==='resolve'&&support&&uuid.test(str(f,'id'))){
  const body=str(f,'body');if(body.length>0&&body.length<=4000){const r=await s.rpc('ec_resolve_ticket',{o:org,x:str(f,'id'),m:body});ok=!r.error&&r.data===true}
 }
 finish(ok);
}
