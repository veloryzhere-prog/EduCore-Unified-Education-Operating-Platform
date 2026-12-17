'use server';
import {access} from '@/lib/access';
import {redirect} from 'next/navigation';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function operation(f:FormData){
 const {supabase:s,organizations,aal}=await access();
 const v=(k:string)=>String(f.get(k)||'').trim(),o=v('org'),member=organizations.find(x=>x.id===o),op=v('op');
 if(!member||!member.roles.some(r=>r==='owner'||r==='admin'))redirect('/home');
 if(aal!=='aal2')redirect('/security');
 let ok=false;
 if(op==='promote'&&['learner','source','target'].every(k=>uuid.test(v(k)))&&v('confirmed')==='yes'){
 const r=await s.rpc('ec_promote_learner',{o,u:v('learner'),b:v('source'),t:v('target'),reason_text:v('reason')});ok=!r.error&&!!r.data;
 }else if(['approve','reject'].includes(op)&&uuid.test(v('id'))){
 const r=await s.rpc('ec_resolve_content_review',{o,x:v('id'),approve:op==='approve'});ok=!r.error&&r.data===true;
 }
 redirect('/account/operations?org='+o+'&notice='+(ok?'saved':'failed'));
}
