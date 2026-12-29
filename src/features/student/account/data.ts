import {access} from '@/lib/access';
import {studentHomeData} from '@/lib/student-home-data';
import {averageScore} from '@/lib/study/assessment-state.mjs';
import {percent} from './contracts.mjs';
import {studentOrganizations} from '@/lib/study/account-state.mjs';
import type {StudentData} from '@/lib/student-home-data';
export type AccountStats={answered:number|null;correct:number|null;accuracy:number|null;reviewed:number|null;saved:number|null;bookmarked:number|null;freeBatches:number|null;lessons:number|null;tasks:number|null;doneTasks:number|null;submitted:number|null;average:number|null;recentCount:number|null};
export type LearnerAccount={stats:AccountStats;home:StudentData|null};
const recorded=(r:{error:unknown;count:number|null})=>r.error?null:r.count;
export async function learnerAccount(w:Awaited<ReturnType<typeof access>>):Promise<LearnerAccount>{
 const {supabase:s,user}=w;
 const [home,answers,correct,reviewed,saved,bookmarked,free,lessons,tasks,done,submitted,recent]=await Promise.all([
 studentHomeData(),
 s.from('ec_practice_responses').select('item_id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_practice_responses').select('item_id',{count:'exact',head:true}).eq('user_id',user.id).eq('correct',true),
 s.from('ec_practice_reviewed').select('item_id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_practice_saved').select('item_id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_free_resource_bookmarks').select('item_id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_free_resource_enrollments').select('batch_id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_free_study_progress').select('lesson',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id),
 s.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('done',true),
 s.from('ec_exam_attempts').select('id',{count:'exact',head:true}).eq('user_id',user.id).not('submitted_at','is',null),
 s.from('ec_exam_attempts').select('submitted_at,score,max_score').eq('user_id',user.id).not('submitted_at','is',null).order('submitted_at',{ascending:false}).limit(100)
 ]);
 const answerCount=recorded(answers),correctCount=recorded(correct);
 return {home,stats:{answered:answerCount,correct:correctCount,accuracy:percent(correctCount,answerCount),reviewed:recorded(reviewed),saved:recorded(saved),bookmarked:recorded(bookmarked),freeBatches:recorded(free),lessons:recorded(lessons),tasks:recorded(tasks),doneTasks:recorded(done),submitted:recorded(submitted),average:recent.error?null:averageScore(recent.data||[]),recentCount:recent.error?null:(recent.data||[]).length}};
}
export type Report={id:string;org_id:string;term:string;version:number;published_at:string|null};
export async function learnerReports(w:Awaited<ReturnType<typeof access>>){const orgs=studentOrganizations(w.organizations,w.aal).map(x=>x.id);const r=orgs.length?await w.supabase.from('ec_report_cards').select('id,org_id,term,version,published_at').eq('student_id',w.user.id).in('org_id',orgs).eq('status','published').order('published_at',{ascending:false}).limit(100):{data:[],error:null};return {rows:(r.data||[]) as Report[],error:!!r.error};}
