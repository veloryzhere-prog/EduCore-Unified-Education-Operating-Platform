'use server';
import {serverClient} from '@/lib/supabase/server';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const subjects=new Set(['General','Physics','Chemistry','Mathematics','Biology','Exam preparation']);
type NoteInput={id:string;title:string;subject:string;body:string;createdAt:number;updatedAt:number};
function validNote(value:unknown):value is NoteInput{
 if(!value||typeof value!=='object')return false;
 const note=value as Partial<NoteInput>;
 return typeof note.id==='string'&&uuid.test(note.id)
  &&typeof note.title==='string'&&note.title.length<=120
  &&typeof note.subject==='string'&&subjects.has(note.subject)
  &&typeof note.body==='string'&&note.body.length<=30000
  &&typeof note.createdAt==='number'&&Number.isFinite(note.createdAt)&&note.createdAt>=946684800000&&note.createdAt<=Date.now()+86400000
  &&typeof note.updatedAt==='number'&&Number.isFinite(note.updatedAt)&&note.updatedAt>=946684800000&&note.updatedAt<=Date.now()+86400000;
}
export async function syncPersonalNotes(input:unknown):Promise<{ok:boolean}>{
 if(!Array.isArray(input)||input.length>200||!input.every(validNote))return {ok:false};
 const notes=input as NoteInput[];
 if(notes.reduce((total,note)=>total+note.body.length,0)>750000)return {ok:false};
 const supabase=await serverClient(),{data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)return {ok:false};
 if(!notes.length)return {ok:true};
 const rows=notes.map(note=>({
  user_id:user.id,id:note.id,title:note.title.trim(),subject:note.subject,body:note.body,
  created_at:new Date(note.createdAt).toISOString(),updated_at:new Date().toISOString()
 }));
 const {error}=await supabase.from('ec_personal_notes').upsert(rows,{onConflict:'user_id,id'});
 return {ok:!error};
}
export async function deletePersonalNote(id:string):Promise<{ok:boolean}>{
 if(typeof id!=='string'||!uuid.test(id))return {ok:false};
 const supabase=await serverClient(),{data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)return {ok:false};
 const {data,error}=await supabase.from('ec_personal_notes').delete()
  .eq('id',id).eq('user_id',user.id).select('id').maybeSingle();
 // A note that was created and deleted before its first sync has no cloud row.
 // With the authenticated user filter, no visible row is a safe idempotent delete.
 return {ok:!error};
}
