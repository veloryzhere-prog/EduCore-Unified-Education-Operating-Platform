import Link from 'next/link';
import {StudyFrame} from '@/components/study/studio';
import {ArrowRight,BarChart3,CalendarDays,Clock3,ClipboardCheck,Search,Trophy} from 'lucide-react';

export type AttemptRow={
 id:string;exam_id:string;started_at:string;submitted_at:string|null;deadline:string;
 score:number|null;max_score:number|null
};
export type ExamRow={id:string;title:string;duration_minutes:number;opens_at:string;closes_at:string};
export type TestHistorySearchParams={status?:string;q?:string};
import {attemptStatus,averageScore,scoredAttempt,historyHref} from '@/lib/study/assessment-state.mjs';
const filters=['All attempts','Submitted','In progress','Time elapsed','Unavailable'] as const;
function dateLabel(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'}).format(date)+' IST';
}
export function StudentTestHistoryView({email,attempts,exams,pageError=false,searchParams,preview=false,previewState='empty'}:{email?:string;attempts:AttemptRow[];exams:ExamRow[];pageError?:boolean;searchParams:TestHistorySearchParams;preview?:boolean;previewState?:string}){
 const now=Date.now();
 const examMap=new Map(exams.map(item=>[item.id,item]));
 const submitted=attempts.filter(item=>!!item.submitted_at);
 const inProgress=attempts.filter(item=>attemptStatus(item,now)==='In progress');
 const average=averageScore(submitted);
 const selected=filters.find(item=>item===searchParams.status)||'All attempts';
 const query=(typeof searchParams.q==='string'?searchParams.q:'').trim().slice(0,100).toLowerCase();
 const matched=attempts.filter(item=>!query||(examMap.get(item.exam_id)?.title||'Examination no longer available').toLowerCase().includes(query));
 const visible=matched.filter(item=>selected==='All attempts'||selected===attemptStatus(item,now));
 const statusHref=(status:string,term=query)=>historyHref(status,term,preview,previewState);
 return <StudyFrame email={email} active="test-history" preview={preview}><div className="ec5-assessment ec-campusly-page ec-p2-history">
  <header className="ec-p2-history-head"><div><span className="ec-p2-history-kicker">ASSESSMENT / YOUR RECORD</span><h1>Test history</h1><p>Review attempts created by your signed-in learner account and open released results.</p></div><Link href="/tests" className="ec-p2-history-back"><ClipboardCheck size={16}/> Test series <ArrowRight size={14}/></Link></header>
  {preview&&<p className="ec-p2-history-preview" role="note">{previewState==='filled'?'Preview mode · fictional examples only; no learner records are loaded.':'Preview mode · no learner records or scores are loaded.'}</p>}
  {pageError&&<p className="ec-p2-history-warning" role="status">Some assessment records could not be loaded. The history below may be incomplete; no scores have been estimated.</p>}
  <section className="ec-p2-history-stats" aria-label="Assessment history summary">
   <article><span><ClipboardCheck size={17}/></span><div><small>ATTEMPTS</small><strong>{pageError?'—':attempts.length}</strong><em>Account records</em></div></article>
   <article><span><Trophy size={17}/></span><div><small>SUBMITTED</small><strong>{pageError?'—':submitted.length}</strong><em>Completed submissions</em></div></article>
   <article><span><Clock3 size={17}/></span><div><small>IN PROGRESS</small><strong>{pageError?'—':inProgress.length}</strong><em>Before recorded deadline</em></div></article>
   <article><span><BarChart3 size={17}/></span><div><small>AVERAGE SCORE</small><strong>{pageError||average===null?'—':average+'%'}</strong><em>Submitted scored attempts only</em></div></article>
  </section>
  <section className="ec-p2-history-browser">
   <div className="ec-p2-history-toolbar"><div><span className="ec-p2-history-kicker">YOUR EXAM ATTEMPTS</span><h2>Assessment record</h2></div><form action={preview?'/qa/test-history':'/test-history'} method="get" className="ec-p2-history-search">{preview&&<input type="hidden" name="state" value={previewState}/>}<input type="hidden" name="status" value={selected==='All attempts'?'':selected}/><Search size={16}/><input type="search" name="q" maxLength={100} defaultValue={query} placeholder="Search by examination title" aria-label="Search test history"/><button type="submit">Search</button></form></div>
   <nav className="ec-p2-history-filters" aria-label="Filter assessment attempts">{filters.map(filter=><Link key={filter} href={statusHref(filter)} aria-current={filter===selected?'page':undefined}>{filter}<span>{pageError?'—':filter==='All attempts'?matched.length:matched.filter(item=>attemptStatus(item,now)===filter).length}</span></Link>)}</nav>
   {visible.length?<div className="ec-p2-history-list">{visible.map(item=>{
    const exam=examMap.get(item.exam_id),status=attemptStatus(item,now),hasScore=scoredAttempt(item);
    return <article key={item.id} className="ec-p2-history-row">
     <span className="ec-p2-history-row-icon"><ClipboardCheck size={19}/></span>
     <div className="ec-p2-history-row-copy"><strong>{exam?.title||'Examination no longer available'}</strong><span>{status==='Submitted'?'Submitted '+dateLabel(item.submitted_at!):status==='Time elapsed'?'Deadline passed '+dateLabel(item.deadline):'Started '+dateLabel(item.started_at)}</span><small>{exam?exam.duration_minutes+' minute assessment':'The published examination is no longer visible to this account.'}</small></div>
     <span className={'ec-p2-history-status '+status.toLowerCase().replaceAll(' ','-')}>{status}</span>
     <div className="ec-p2-history-score">{status==='Submitted'&&hasScore?<><strong>{item.score} / {item.max_score}</strong><small>{Math.round(item.score!/item.max_score!*100)}% score</small></>:<><strong>—</strong><small>{status==='In progress'?'Saved attempt':status==='Time elapsed'?'Awaiting finalization':status==='Unavailable'?'Deadline unavailable':'No released score'}</small></>}</div>
     <div className="ec-p2-history-action">{preview?<span>Preview only</span>:status==='Submitted'?<Link href={'/tests/'+item.exam_id+'/result'}>Review result <ArrowRight size={14}/></Link>:exam?<Link href={'/tests/'+item.exam_id+'/attempt'}>{status==='Time elapsed'?'Finalize attempt':status==='Unavailable'?'Open attempt':'Resume attempt'} <ArrowRight size={14}/></Link>:<span>Exam unavailable</span>}</div>
    </article>;
   })}</div>:<div className="ec-p2-history-empty"><span><CalendarDays size={25}/></span><strong>{pageError?'Assessment history unavailable':query||selected!=='All attempts'?'No matching attempts':'No exam attempts yet'}</strong><p>{pageError?'Your account records could not be retrieved. Try again shortly.':query||selected!=='All attempts'?'Try a different examination title or status.':'Once you start a published test from your enrolled batch, its attempt will appear here.'}</p>{query?<Link href={statusHref(selected,'')}>Clear search <ArrowRight size={14}/></Link>:selected!=='All attempts'?<Link href={statusHref('All attempts')}>Show all attempts <ArrowRight size={14}/></Link>:preview?<span className="ec-p2-history-empty-note">No sample attempts are injected into this preview.</span>:<Link href="/tests">Explore published tests <ArrowRight size={14}/></Link>}</div>}
  </section>
  <small className="ec-p2-history-note">Scores and attempt states come from your account-scoped assessment records. This page does not include browser-local practice quizzes or sample question-bank activity.</small>
 </div></StudyFrame>;
}

