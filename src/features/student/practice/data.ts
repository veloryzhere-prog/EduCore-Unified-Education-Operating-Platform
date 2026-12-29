import {access} from '@/lib/access';
import {parseClass,cleanFilter} from '@/features/student/free-resources/contracts.mjs';
import {practiceDifficulty,practiceDate,practiceMode} from './contracts.mjs';
export type PracticeItem={id:string;kind:'question'|'flashcard';subject:string;chapter:string;prompt:string;difficulty:string;options:string[];back:string|null;daily_on:string|null};
export type PracticeResponse={item_id:string;selected_option:number;correct_option:number;correct:boolean;explanation:string;answered_at:string};
export type PracticeQuery={class?:string;subject?:string;chapter?:string;difficulty?:string;q?:string;page?:string;mode?:string;notice?:string;state?:string};
export type PracticeData={batches:{id:string;class_level:number}[];enrolled:string[];selectedClass:number|null;preferredClass:number|null;items:PracticeItem[];responses:PracticeResponse[];saved:string[];reviewed:string[];error:boolean;subject:string;chapter:string;difficulty:string;query:string;page:number;hasNext:boolean;mode:string};
export async function practiceData(workspace:Awaited<ReturnType<typeof access>>,mode:string,q:PracticeQuery):Promise<PracticeData>{
 const {supabase:s,user}=workspace;
 const [b,e,p]=await Promise.all([
  s.from('ec_free_resource_batches').select('id,class_level').eq('published',true).eq('active',true).eq('price_paise',0).order('class_level'),
  s.from('ec_free_resource_enrollments').select('batch_id').eq('user_id',user.id),
  s.from('ec_learner_preferences').select('class_level').eq('user_id',user.id).maybeSingle()
 ]);
 const preferredClass=parseClass(p.data?.class_level),selectedClass=parseClass(q.class)??preferredClass;
 const v:PracticeData={batches:b.data||[],enrolled:(e.data||[]).map(x=>x.batch_id),preferredClass,selectedClass,items:[],responses:[],saved:[],reviewed:[],error:!!(b.error||e.error||p.error),subject:cleanFilter(q.subject,100),chapter:cleanFilter(q.chapter,160),difficulty:practiceDifficulty(q.difficulty),query:cleanFilter(q.q,100),page:typeof q.page==='string'&&/^[1-9][0-9]{0,2}$/.test(q.page)?Number(q.page):1,hasNext:false,mode:practiceMode(mode)};
 const batch=v.batches.find(x=>x.class_level===selectedClass);
 if(v.error||!batch||!v.enrolled.includes(batch.id))return v;
 const fields='id,kind,subject,chapter,prompt,difficulty,options,back,daily_on';
 const relation=mode==='saved'?',ec_practice_saved!inner(user_id)':mode==='mistakes'?',ec_practice_responses!inner(user_id,correct)':'';
 let req=s.from('ec_practice_items').select(fields+relation).eq('batch_id',batch.id).eq('published',true).eq('kind',mode==='flashcards'?'flashcard':'question');
 if(mode==='dpp')req=req.eq('daily_on',practiceDate(new Date()));
 if(mode==='saved')req=req.eq('ec_practice_saved.user_id',user.id);
 if(mode==='mistakes')req=req.eq('ec_practice_responses.user_id',user.id).eq('ec_practice_responses.correct',false);
 if(v.subject)req=req.eq('subject',v.subject);
 if(v.chapter)req=req.eq('chapter',v.chapter);
 if(v.difficulty)req=req.eq('difficulty',v.difficulty);
 if(v.query)req=req.ilike('prompt','%'+v.query.replace(/[\\%_]/g,'\\$&')+'%');
 const offset=(v.page-1)*12;
 const items=await req.order('subject').order('chapter').order('id').range(offset,offset+12);
 if(items.error){v.error=true;return v;}
 v.items=(items.data||[]).slice(0,12) as unknown as PracticeItem[];v.hasNext=(items.data||[]).length>12;
 const ids=v.items.map(x=>x.id);
 if(!ids.length)return v;
 const [r,sv,rv]=await Promise.all([
  s.from('ec_practice_responses').select('item_id,selected_option,correct_option,correct,explanation,answered_at').eq('user_id',user.id).in('item_id',ids),
  s.from('ec_practice_saved').select('item_id').eq('user_id',user.id).in('item_id',ids),
  s.from('ec_practice_reviewed').select('item_id').eq('user_id',user.id).in('item_id',ids)
 ]);
 if(r.error||sv.error||rv.error){v.error=true;v.items=[];return v;}
 v.responses=(r.data||[]) as PracticeResponse[];v.saved=(sv.data||[]).map(x=>x.item_id);v.reviewed=(rv.data||[]).map(x=>x.item_id);
 return v;
}
