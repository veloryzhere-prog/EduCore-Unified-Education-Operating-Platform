import {serverClient} from '@/lib/supabase/server';
import {parseClass,parseSection,cleanFilter,isResourceId} from './contracts.mjs';

export type FreeBatch={id:string;class_level:number;title:string;price_paise:number};
export type FreeItem={id:string;kind:string;subject:string;chapter:string;title:string;description:string;resource_url:string};
export type FreeResourceData={batches:FreeBatch[];enrolledIds:string[];preferredClass:number|null;selectedClass:number|null;section:string|null;items:FreeItem[];subjects:string[];savedIds:string[];unavailable:boolean;itemsUnavailable:boolean;query:string;subject:string;savedOnly:boolean;detail:FreeItem|null;page:number;hasNext:boolean};
export type FreeQuery={class?:string;section?:string;q?:string;subject?:string;saved?:string;item?:string;page?:string;notice?:string;filter?:string};

export async function loadFreeResources(s:Awaited<ReturnType<typeof serverClient>>,userId:string,q:FreeQuery):Promise<FreeResourceData>{
 const now=new Date().toISOString();
 const [batches,enrollments,pref]=await Promise.all([
  s.from('ec_free_resource_batches').select('id,class_level,title,price_paise').eq('published',true).eq('active',true).eq('price_paise',0).lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).order('class_level'),
  s.from('ec_free_resource_enrollments').select('batch_id').eq('user_id',userId),
  s.from('ec_learner_preferences').select('class_level').eq('user_id',userId).maybeSingle()
 ]);
 const preferredClass=parseClass(pref.data?.class_level),selectedClass=parseClass(q.class)??preferredClass,section=parseSection(q.section);
 const page=typeof q.page==='string'&&/^[1-9][0-9]{0,3}$/.test(q.page)?Number(q.page):1;
 const view:FreeResourceData={batches:(batches.data||[]) as FreeBatch[],enrolledIds:(enrollments.data||[]).map(e=>e.batch_id),preferredClass,selectedClass,section,items:[],subjects:[],savedIds:[],unavailable:!!(batches.error||enrollments.error||pref.error),itemsUnavailable:false,query:cleanFilter(q.q,100),subject:cleanFilter(q.subject,100),savedOnly:q.saved==='1',detail:null,page,hasNext:false};
 const batch=view.batches.find(b=>b.class_level===selectedClass);
 if(view.unavailable||!batch||!view.enrolledIds.includes(batch.id)||!section)return view;
 const bookmark=await s.from('ec_free_resource_bookmarks').select('item_id').eq('user_id',userId);
 if(bookmark.error){view.itemsUnavailable=true;return view;}
 view.savedIds=(bookmark.data||[]).map(b=>b.item_id);
 const fields='id,kind,subject,chapter,title,description,resource_url';
 const base=()=>s.from('ec_free_resource_items').select(fields).eq('batch_id',batch.id).eq('kind',section).eq('published',true);
 const subjects=await s.from('ec_free_resource_items').select('subject').eq('batch_id',batch.id).eq('kind',section).eq('published',true).order('subject').limit(1000);
 if(subjects.error){view.itemsUnavailable=true;return view;}
 view.subjects=[...new Set((subjects.data||[]).map(r=>String(r.subject)))];
 if(view.subject&&!view.subjects.includes(view.subject))view.subject='';
 if(isResourceId(q.item)){
  const detail=await base().eq('id',q.item).maybeSingle();
  if(detail.error)view.itemsUnavailable=true;
  else view.detail=detail.data as FreeItem|null;
 }
 if(view.savedOnly&&!view.savedIds.length)return view;
 let request=base();
 if(view.subject)request=request.eq('subject',view.subject);
 if(view.query)request=request.ilike('title','%'+view.query.replace(/[\\%_]/g,'\\$&')+'%');
 if(view.savedOnly)request=request.in('id',view.savedIds);
 const offset=(page-1)*24;
 const result=await request.order('subject').order('chapter').order('title').order('id').range(offset,offset+24);
 if(result.error)view.itemsUnavailable=true;
 else {view.hasNext=(result.data||[]).length>24;view.items=(result.data||[]).slice(0,24) as FreeItem[];}
 return view;
}

