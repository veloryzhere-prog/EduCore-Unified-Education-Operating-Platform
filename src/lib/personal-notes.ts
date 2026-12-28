import 'server-only';
import {serverClient} from '@/lib/supabase/server';

export type PersonalNoteRow={id:string;title:string;subject:string;body:string;createdAt:number;updatedAt:number};
export async function loadPersonalNotes():Promise<{available:boolean;notes:PersonalNoteRow[]}>{
 const supabase=await serverClient();
 const {data:{user},error:authError}=await supabase.auth.getUser();
 if(authError||!user)return {available:false,notes:[]};
 const {data,error}=await supabase.from('ec_personal_notes')
  .select('id,title,subject,body,created_at,updated_at')
  .eq('user_id',user.id).order('updated_at',{ascending:false}).limit(200);
 // Missing migration or permissions means local-only mode; never present sample data as synced.
 if(error||!data)return {available:false,notes:[]};
 return {available:true,notes:data.map(row=>({
  id:row.id,title:row.title,subject:row.subject,body:row.body,
  createdAt:Date.parse(row.created_at),updatedAt:Date.parse(row.updated_at)
 })).filter(note=>Number.isFinite(note.createdAt)&&Number.isFinite(note.updatedAt))};
}
