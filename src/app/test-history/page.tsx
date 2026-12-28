import Link from 'next/link';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {ArrowRight,BarChart3,CalendarDays,Clock3,ClipboardCheck,Search,Trophy} from 'lucide-react';

type AttemptRow={
 id:string;exam_id:string;started_at:string;submitted_at:string|null;deadline:string;
 score:number|null;max_score:number|null
};
type ExamRow={id:string;title:string;duration_minutes:number;opens_at:string;closes_at:string};
type SearchParams={status?:string;q?:string};
const filters=['All attempts','Submitted','In progress','Time elapsed'] as const;
function dateLabel(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(date)+' IST';
}
function attemptStatus(item:AttemptRow,now:number){
 if(item.submitted_at)return 'Submitted';
 if(Date.parse(item.deadline)<=now)return 'Time elapsed';
 return 'In progress';
}
export const dynamic='force-dynamic';
export default async function TestHistory({searchParams}:{searchParams:Promise<SearchParams>}){
 const params=await searchParams;
 const {supabase,user}=await access();
 const attemptsResult=await supabase.from('ec_exam_attempts')
  .select('id,exam_id,started_at,submitted_at,deadline,score,max_score')
  .eq('user_id',user.id)
  .order('started_at',{ascending:false})
  .limit(200);
 const attempts=(attemptsResult.data||[]) as AttemptRow[];
 const examIds=[...new Set(attempts.map(item=>item.exam_id))];
 const examsResult=examIds.length?await supabase.from('ec_exams')
  .select('id,title,duration_minutes,opens_at,closes_at')
  .in('id',examIds):{data:[],error:null};
 const exams=(examsResult.data||[]) as ExamRow[];
 const examMap=new Map(exams.map(item=>[item.id,item]));
 const now=Date.now();
 const submitted=attempts.filter(item=>!!item.submitted_at);
 const inProgress=attempts.filter(item=>attemptStatus(item,now)==='In progress');
 const elapsed=attempts.filter(item=>attemptStatus(item,now)==='Time elapsed');
 const scored=submitted.filter(item=>typeof item.score==='number'&&typeof item.max_score==='number'&&item.max_score>0);
 const average=scored.length?Math.round(scored.reduce((sum,item)=>sum+(item.score!/item.max_score!)*100,0)/scored.length):null;
 const selected=filters.find(item=>item===params.status)||'All attempts';
 const query=(params.q||'').trim().toLowerCase();
 const visible=attempts.filter(item=>{
  const status=attemptStatus(item,now),exam=examMap.get(item.exam_id);
  return (selected==='All attempts'||selected===status)&&
   (!query||(exam?.title||'Examination no longer available').toLowerCase().includes(query));
 });
 const statusHref=(status:string)=>status==='All attempts'?'/test-history':'/test-history?status='+encodeURIComponent(status);
 const pageError=!!(attemptsResult.error||examsResult.error);
 return <StudyFrame email={user.email} active="tests"><div className="ec-campusly-page ec-p2-history">
  <header className="ec-p2-history-head"><div><span className="ec-p2-history-kicker">ASSESSMENT / YOUR RECORD</span><h1>Test history</h1><p>Review attempts created by your signed-in learner account and open released results.</p></div><Link href="/tests" className="ec-p2-history-back"><ClipboardCheck size={16}/> Test series <ArrowRight size={14}/></Link></header>
  {pageError&&<p className="ec-p2-history-warning" role="status">Some assessment records could not be loaded. The history below may be incomplete; no scores have been estimated.</p>}
  <section className="ec-p2-history-stats" aria-label="Assessment history summary">
   <article><span><ClipboardCheck size={17}/></span><div><small>ATTEMPTS</small><strong>{attemptsResult.error?'—':attempts.length}</strong><em>Account records</em></div></article>
   <article><span><Trophy size={17}/></span><div><small>SUBMITTED</small><strong>{attemptsResult.error?'—':submitted.length}</strong><em>Completed submissions</em></div></article>
   <article><span><Clock3 size={17}/></span><div><small>IN PROGRESS</small><strong>{attemptsResult.error?'—':inProgress.length+elapsed.length}</strong><em>Open or elapsed attempts</em></div></article>
   <article><span><BarChart3 size={17}/></span><div><small>AVERAGE SCORE</small><strong>{attemptsResult.error||examsResult.error||average===null?'—':average+'%'}</strong><em>Submitted scored attempts only</em></div></article>
  </section>
  <section className="ec-p2-history-browser">
   <div className="ec-p2-history-toolbar"><div><span className="ec-p2-history-kicker">YOUR EXAM ATTEMPTS</span><h2>Assessment record</h2></div><form action="/test-history" method="get" className="ec-p2-history-search"><input type="hidden" name="status" value={selected==='All attempts'?'':selected}/><Search size={16}/><input type="search" name="q" defaultValue={params.q||''} placeholder="Search by examination title" aria-label="Search test history"/><button type="submit">Search</button></form></div>
   <nav className="ec-p2-history-filters" aria-label="Filter assessment attempts">{filters.map(filter=><Link key={filter} href={statusHref(filter)} aria-current={filter===selected?'page':undefined}>{filter}<span>{filter==='All attempts'?attempts.length:attempts.filter(item=>attemptStatus(item,now)===filter).length}</span></Link>)}</nav>
   {visible.length?<div className="ec-p2-history-list">{visible.map(item=>{
    const exam=examMap.get(item.exam_id),status=attemptStatus(item,now),hasScore=item.score!==null&&item.max_score!==null&&item.max_score>0;
    return <article key={item.id} className="ec-p2-history-row">
     <span className="ec-p2-history-row-icon"><ClipboardCheck size={19}/></span>
     <div className="ec-p2-history-row-copy"><strong>{exam?.title||'Examination no longer available'}</strong><span>{status==='Submitted'?'Submitted '+dateLabel(item.submitted_at!):status==='Time elapsed'?'Deadline passed '+dateLabel(item.deadline):'Started '+dateLabel(item.started_at)}</span><small>{exam?exam.duration_minutes+' minute assessment':'The published examination is no longer visible to this account.'}</small></div>
     <span className={'ec-p2-history-status '+status.toLowerCase().replaceAll(' ','-')}>{status}</span>
     <div className="ec-p2-history-score">{status==='Submitted'&&hasScore?<><strong>{item.score} / {item.max_score}</strong><small>{Math.round(item.score!/item.max_score!*100)}% score</small></>:<><strong>—</strong><small>{status==='In progress'?'Saved attempt':status==='Time elapsed'?'Awaiting finalization':'No released score'}</small></>}</div>
     <div className="ec-p2-history-action">{status==='Submitted'?<Link href={'/tests/'+item.exam_id+'/result'}>Review result <ArrowRight size={14}/></Link>:<Link href={'/tests/'+item.exam_id+'/attempt'}>{status==='Time elapsed'?'Open attempt':'Resume attempt'} <ArrowRight size={14}/></Link>}</div>
    </article>;
   })}</div>:<div className="ec-p2-history-empty"><span><CalendarDays size={25}/></span><strong>{pageError?'Assessment history unavailable':query?'No matching attempts':'No exam attempts yet'}</strong><p>{pageError?'Your account records could not be retrieved. Try again shortly.':query?'Try a different examination title or clear your search.':'Once you start a published test from your enrolled batch, its attempt will appear here.'}</p>{query?<Link href={statusHref(selected)}>Clear search <ArrowRight size={14}/></Link>:<Link href="/tests">Explore published tests <ArrowRight size={14}/></Link>}</div>}
  </section>
  <small className="ec-p2-history-note">Scores and attempt states come from your account-scoped assessment records. This page does not include browser-local practice quizzes or sample question-bank activity.</small>
 </div></StudyFrame>;
}
