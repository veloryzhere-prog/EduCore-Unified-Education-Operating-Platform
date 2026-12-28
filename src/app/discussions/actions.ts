'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
const val=(f:FormData,k:string)=>String(f.get(k)||'').trim();
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export async function discussionAction(f:FormData){
 const {supabase,organizations,aal}=await access(),org=val(f,'org'),batch=val(f,'batch'),op=val(f,'op'),id=val(f,'id');
 const member=organizations.find(o=>o.id===org);
 if(!member||!uuid.test(org)||!uuid.test(batch))redirect('/workspaces');
 if(member.roles.some(r=>['owner','admin','teacher','finance','support','moderator'].includes(r))&&aal!=='aal2')redirect('/security');
 const scope={org_id:org,batch_id:batch},body=val(f,'body'),title=val(f,'title'),mine=val(f,'mine')==='1'?'&mine=1':'';
 let ok=false;
 if(op==='create'&&title&&title.length<=180&&body&&body.length<=10000)ok=!(await supabase.from('ec_discussions').insert({...scope,title,body})).error;
 if(op==='reply'&&uuid.test(id)&&body&&body.length<=10000)ok=!(await supabase.from('ec_discussion_replies').insert({...scope,discussion_id:id,body})).error;
 if(op==='lock'&&uuid.test(id)){const r=await supabase.from('ec_discussions').update({locked:val(f,'locked')==='true'}).eq('id',id).eq('org_id',org).eq('batch_id',batch).select('id').maybeSingle();ok=!r.error&&!!r.data}
 redirect('/discussions?org='+org+'&batch='+batch+mine+'&notice='+(ok?'saved':'failed'));
}