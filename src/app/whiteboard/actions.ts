'use server';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {safeBoard} from '@/lib/academic/board.mjs';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const val=(f:FormData,k:string)=>String(f.get(k)||'').trim();
export async function boardAction(f:FormData){
 const {supabase,organizations,aal}=await access(),org=val(f,'org'),batch=val(f,'batch'),id=val(f,'id'),op=val(f,'op');
 if(aal!=='aal2'||!uuid.test(org)||!uuid.test(batch)||!organizations.some(o=>o.id===org&&o.roles.some(r=>['owner','admin','teacher'].includes(r))))redirect('/workspaces');
 const base='/whiteboard?org='+org+'&batch='+batch,scope={org_id:org,batch_id:batch};
 let ok=false;
 if(op==='create'){const title=val(f,'title');if(title&&title.length<=180)ok=!(await supabase.from('ec_whiteboards').insert({...scope,title})).error}
 if((op==='save'||op==='publish')&&uuid.test(id)){
  const revision=Number(val(f,'revision'));let update:Record<string,unknown>|null=null;
  if(op==='publish')update={published:val(f,'published')==='true'};
  else{const raw=val(f,'elements');if(raw.length<=450000){try{const parsed=JSON.parse(raw);if(Array.isArray(parsed)&&parsed.length<=2000)update={elements:safeBoard(parsed)}}catch{}}}
  if(update&&Number.isSafeInteger(revision)&&revision>=1){const r=await supabase.from('ec_whiteboards').update(update).eq('id',id).eq('org_id',org).eq('batch_id',batch).eq('revision',revision).select('id').maybeSingle();ok=!r.error&&!!r.data}
 }
 redirect(base+'&notice='+(ok?'saved':'failed'));
}