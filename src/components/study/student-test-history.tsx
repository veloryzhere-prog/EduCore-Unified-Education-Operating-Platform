import Link from 'next/link';
import {StudyFrame} from '@/components/study/studio';
import {ArrowRight,BarChart3,CalendarDays,Clock3,ClipboardCheck,Search,Trophy} from 'lucide-react';

export type AttemptRow={
 id:string;exam_id:string;started_at:string;submitted_at:string|null;deadline:string;
 score:number|null;max_score:number|null
};
export type ExamRow={id:string;title:string;duration_minutes:number;opens_at:string;closes_at:string};
export type TestHistorySearchParams={status?:string;q?:string};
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
export function StudentTestHistoryView({email,attempts,exams,pageError=false,searchParams,preview=false}:{email?:string;attempts:AttemptRow[];exams:ExamRow[];pageError?:boolean;searchParams:TestHistorySearchParams;preview?:boolean}){
 const now=Date.now();
 const examMap=new Map(exams.map(item=>[item.id,item]));
 const submitted=attempts.filter(item=>!!item.submitted_at);
 const inProgress=attempts.filter(item=>attemptStatus(item,now)==='In progress');
 const elapsed=attempts.filter(item=>attemptStatus(item,now)==='Time elapsed');
 const scored=submitted.filter(item=>typeof item.score==='number'&&typeof item.max_score==='number'&&item.max_score>0);
 const average=scored.length?Math.round(scored.reduce((sum,item)=>sum+(item.score!/item.max_score!)*100,0)/scored.length):null;
 const selected=filters.find(item=>item===searchParams.status)||'All attempts';
 const query=(searchParams.q||'').trim().toLowerCase();
 const visible=attempts.filter(item=>{
  const status=attemptStatus(item,now),exam=examMap.get(item.exam_id);
  return (selected==='All attempts'||selected===status)&&
   (!query||(exam?.title||'Examination no longer available').toLowerCase().includes(query));
 });
 const statusHref=(status:string)=>status==='All attempts'?'/test-history':'/test-history?status='+encodeURIComponent(status);
 return <StudyFrame email={email} active="tests" preview={preview}><div className="ec-campusly-page ec-p2-history">
  <header className="ec-p2-history-head"><div><span className="ec-p2-history-kicker">ASSESSMENT / YOUR RECORD</span><h1>Test history</h1><p>Review attempts created by your signed-in learner account and open released results.</p></div><Link href="/tests" className="ec-p2-history-back"><ClipboardCheck size={16}/> Test series <ArrowRight size={14}/></Link></header>
  {preview&&<p className="ec-p2-history-preview" role="note">Preview mode · no learner records or scores are loaded.</p>}
  {pageError&&<p className="ec-p2-history-warning" role="status">Some assessment records could not be loaded. The history below may be incomplete; no scores have been estimated.</p>}
  <section className="ec-p2-history-stats" aria-label="Assessment history summary">
   <article><span><ClipboardCheck size={17}/></span><div><small>ATTEMPTS</small><strong>{pageError?'—':attempts.length}</strong><em>Account records</em></div></article>
   <article><span><Trophy size={17}/></span><div><small>SUBMITTED</small><strong>{pageError?'—':submitted.length}</strong><em>Completed submissions</em></div></article>
   <article><span><Clock3 size={17}/></span><div><small>IN PROGRESS</small><strong>{pageError?'—':inProgress.length+elapsed.length}</strong><em>Open or elapsed attempts</em></div></article>
   <article><span><BarChart3 size={17}/></span><div><small>AVERAGE SCORE</small><strong>{pageError||average===null?'—':average+'%'}</strong><em>Submitted scored attempts only</em></div></article>
  </section>
  <section className="ec-p2-history-browser">
   <div className="ec-p2-history-toolbar"><div><span className="ec-p2-history-kicker">YOUR EXAM ATTEMPTS</span><h2>Assessment record</h2></div><form action={preview?'/qa/test-history':'/test-history'} method="get" className="ec-p2-history-search"><input type="hidden" name="status" value={selected==='All attempts'?'':selected}/><Search size={16}/><input type="search" name="q" defaultValue={searchParams.q||''} placeholder="Search by examination title" aria-label="Search test history"/><button type="submit">Search</button></form></div>
   <nav className="ec-p2-history-filters" aria-label="Filter assessment attempts">{filters.map(filter=><Link key={filter} href={preview?'/qa/test-history'+(filter==='All attempts'?'':'?status='+encodeURIComponent(filter)):statusHref(filter)} aria-current={filter===selected?'page':undefined}>{filter}<span>{filter==='All attempts'?attempts.length:attempts.filter(item=>attemptStatus(item,now)===filter).length}</span></Link>)}</nav>
   {visible.length?<div className="ec-p2-history-list">{visible.map(item=>{
    const exam=examMap.get(item.exam_id),status=attemptStatus(item,now),hasScore=item.score!==null&&item.max_score!==null&&item.max_score>0;
    return <article key={item.id} className="ec-p2-history-row">
     <span className="ec-p2-history-row-icon"><ClipboardCheck size={19}/></span>
     <div className="ec-p2-history-row-copy"><strong>{exam?.title||'Examination no longer available'}</strong><span>{status==='Submitted'?'Submitted '+dateLabel(item.submitted_at!):status==='Time elapsed'?'Deadline passed '+dateLabel(item.deadline):'Started '+dateLabel(item.started_at)}</span><small>{exam?exam.duration_minutes+' minute assessment':'The published examination is no longer visible to this account.'}</small></div>
     <span className={'ec-p2-history-status '+status.toLowerCase().replaceAll(' ','-')}>{status}</span>
     <div className="ec-p2-history-score">{status==='Submitted'&&hasScore?<><strong>{item.score} / {item.max_score}</strong><small>{Math.round(item.score!/item.max_score!*100)}% score</small></>:<><strong>—</strong><small>{status==='In progress'?'Saved attempt':status==='Time elapsed'?'Awaiting finalization':'No released score'}</small></>}</div>
     <div className="ec-p2-history-action">{status==='Submitted'?<Link href={'/tests/'+item.exam_id+'/result'}>Review result <ArrowRight size={14}/></Link>:<Link href={'/tests/'+item.exam_id+'/attempt'}>{status==='Time elapsed'?'Open attempt':'Resume attempt'} <ArrowRight size={14}/></Link>}</div>
    </article>;
   })}</div>:<div className="ec-p2-history-empty"><span><CalendarDays size={25}/></span><strong>{pageError?'Assessment history unavailable':query?'No matching attempts':'No exam attempts yet'}</strong><p>{pageError?'Your account records could not be retrieved. Try again shortly.':query?'Try a different examination title or clear your search.':'Once you start a published test from your enrolled batch, its attempt will appear here.'}</p>{query?<Link href={preview?'/qa/test-history':statusHref(selected)}>Clear search <ArrowRight size={14}/></Link>:preview?<span className="ec-p2-history-empty-note">No sample attempts are injected into this preview.</span>:<Link href="/tests">Explore published tests <ArrowRight size={14}/></Link>}</div>}
  </section>
  <small className="ec-p2-history-note">Scores and attempt states come from your account-scoped assessment records. This page does not include browser-local practice quizzes or sample question-bank activity.</small>
 </div></StudyFrame>;
}
