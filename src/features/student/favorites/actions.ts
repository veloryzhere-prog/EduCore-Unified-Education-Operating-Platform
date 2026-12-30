'use server';
import {serverClient} from '@/lib/supabase/server';
import {revalidatePath} from 'next/cache';
import {validFavorite} from './contracts.mjs';
import {resolveFavorites,type FavoriteKind} from './data';

export async function setFavorite(kind:FavoriteKind,id:string,saved:boolean):Promise<{ok:boolean}>{
 if(!validFavorite(kind,id)||typeof saved!=='boolean')return {ok:false};
 const s=await serverClient(),{data:{user},error}=await s.auth.getUser();
 if(error||!user)return {ok:false};
 // Existing bookmarks retain their existing RLS and records.
 const table=kind==='resource'?'ec_free_resource_bookmarks':kind==='practice'?'ec_practice_saved':'ec_student_favorites';
 if(saved){
  const result=await resolveFavorites(s,user.id,[{kind,item_id:id,created_at:new Date().toISOString()}]);
  if(!result.items[0]?.href)return {ok:false};
  const r=await s.from(table).insert(table==='ec_student_favorites'?{kind,item_id:id}:{item_id:id});
  if(r.error&&r.error.code!=='23505')return {ok:false};
 }else{
  let q=s.from(table).delete().eq('user_id',user.id).eq('item_id',id);
  if(table==='ec_student_favorites')q=q.eq('kind',kind);
  const r=await q;if(r.error)return {ok:false};
 }
 revalidatePath('/bookmarks');revalidatePath('/favorites');
 return {ok:true};
}
