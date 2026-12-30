import 'server-only';
import {cache} from 'react';
import {serverClient} from '@/lib/supabase/server';
import {studentHomeData} from '@/lib/student-home-data';
import {resourceHref} from '@/features/student/account/contracts.mjs';
import {parseSection,parseClass} from '@/features/student/free-resources/contracts.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {favoriteCategory} from './contracts.mjs';

export type FavoriteKind='course'|'batch'|'enrolled'|'free-batch'|'note'|'resource'|'practice';
type Saved={kind:FavoriteKind;item_id:string;created_at:string};
export type FavoriteItem={kind:FavoriteKind;id:string;title:string;subtitle:string;href:string|null;category:string;createdAt:string};
type Client=Awaited<ReturnType<typeof serverClient>>;

export const favoriteIds=cache(async function(kind:FavoriteKind):Promise<string[]|null>{
 const s=await serverClient(),{data:{user},error}=await s.auth.getUser();
 if(error||!user)return null;
 const table=kind==='resource'?'ec_free_resource_bookmarks':kind==='practice'?'ec_practice_saved':'ec_student_favorites';
 let q=s.from(table).select('item_id').eq('user_id',user.id);
 if(table==='ec_student_favorites')q=q.eq('kind',kind);
 const r=await q.limit(1000);
 return r.error?null:(r.data||[]).map(x=>String(x.item_id));
});

/** Resolve live authorized sources, not client-supplied URLs or saved copies. */
export async function resolveFavorites(s:Client,userId:string,rows:Saved[]):Promise<{items:FavoriteItem[];unavailable:boolean}>{
 const ids=(kind:FavoriteKind)=>rows.filter(r=>r.kind===kind).map(r=>r.item_id);
 const now=new Date().toISOString();
 const empty=Promise.resolve({data:[],error:null});
 const [courses,batches,free,notes,resources,practice,home]=await Promise.all([
  ids('course').length?s.from('ec_catalog_listings').select('id,title').eq('published',true).in('id',ids('course')):empty,
  ids('batch').length?s.from('ec_batch_listings').select('id,title,slug').eq('published',true).in('id',ids('batch')):empty,
  s.from('ec_free_resource_batches').select('id,class_level,title').eq('published',true).eq('active',true).eq('price_paise',0).lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now),
  ids('note').length?s.from('ec_personal_notes').select('id,title,subject').eq('user_id',userId).in('id',ids('note')):empty,
  ids('resource').length?s.from('ec_free_resource_items').select('id,batch_id,kind,title,subject,chapter').eq('published',true).in('id',ids('resource')):empty,
  ids('practice').length?s.from('ec_practice_items').select('id,batch_id,kind,prompt,subject,chapter').eq('published',true).in('id',ids('practice')):empty,
  ids('enrolled').length?studentHomeData():Promise.resolve(null)
 ]);
 const activeBatches=new Map<string,{id:string;class_level:number;title:string}>((free.data||[]).map(b=>[String(b.id),b]));
 const found=new Map<string,{title:string;subtitle:string;href:string;resourceKind?:string}>();
 for(const c of courses.data||[])found.set('course:'+c.id,{title:c.title,subtitle:'Published course',href:'/courses/'+c.id});
 for(const b of batches.data||[])found.set('batch:'+b.id,{title:b.title,subtitle:'Published batch',href:'/batches/'+encodeURIComponent(b.slug)});
 for(const b of home?.batches||[])found.set('enrolled:'+b.id,{title:b.title,subtitle:'My batch',href:scopedLink('/learning',b.org_id,b.id)});
 for(const b of free.data||[])found.set('free-batch:'+b.id,{title:'Free Resource · Class '+b.class_level,subtitle:'Free batch',href:'/my-batches/free-resources?class='+b.class_level});
 for(const n of notes.data||[])found.set('note:'+n.id,{title:n.title||'Untitled note',subtitle:n.subject+' · Personal note',href:'/my-notes?note='+n.id});
 for(const r of resources.data||[]){const b=activeBatches.get(r.batch_id),section=parseSection(r.kind),level=parseClass(b?.class_level);if(section&&level)found.set('resource:'+r.id,{title:r.title,subtitle:r.subject+' · Class '+level,href:resourceHref(section,level,r.id),resourceKind:r.kind});}
 for(const p of practice.data||[]){const level=parseClass(activeBatches.get(p.batch_id)?.class_level);if(level)found.set('practice:'+p.id,{title:p.prompt,subtitle:p.subject+' · '+(p.kind==='flashcard'?'Flashcard':'Question')+' · Class '+level,href:(p.kind==='flashcard'?'/flashcards':'/saved-questions')+'?class='+level+'&q='+encodeURIComponent(p.prompt.slice(0,100))});}
 const unavailable=!!(courses.error||batches.error||free.error||notes.error||resources.error||practice.error||(ids('enrolled').length&&(!home||!home.sources?.courses)));
 return {unavailable,items:rows.map(row=>{const v=found.get(row.kind+':'+row.item_id);return {kind:row.kind,id:row.item_id,title:v?.title||'Item currently unavailable',subtitle:v?.subtitle||'No longer accessible or temporarily unavailable',href:v?.href||null,category:favoriteCategory(row.kind,v?.resourceKind),createdAt:row.created_at};})};
}
export async function loadFavorites(s:Client,userId:string){
 const [generic,resources,practice]=await Promise.all([
  s.from('ec_student_favorites').select('kind,item_id,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(200),
  s.from('ec_free_resource_bookmarks').select('item_id,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(200),
  s.from('ec_practice_saved').select('item_id,created_at').eq('user_id',userId).order('created_at',{ascending:false}).limit(200)
 ]);
 const items:Saved[]=[...(generic.data||[]) as Saved[],...(resources.data||[]).map(r=>({...r,kind:'resource' as const})),...(practice.data||[]).map(r=>({...r,kind:'practice' as const}))];
 const resolved=await resolveFavorites(s,userId,items.sort((a,b)=>b.created_at.localeCompare(a.created_at)));
 return {...resolved,unavailable:resolved.unavailable||!!(generic.error||resources.error||practice.error),limited:[generic,resources,practice].some(r=>(r.data||[]).length===200)};
}
