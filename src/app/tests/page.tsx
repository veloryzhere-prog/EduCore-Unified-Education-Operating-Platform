import Link from 'next/link';
import {Clock,ClipboardList,CalendarDays,ArrowRight,ArrowUpRight,BarChart3,PlayCircle} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import {startTest} from './actions';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Empty,EmptyDescription,EmptyHeader,EmptyMedia,EmptyTitle} from '@/components/ui/empty';
export const dynamic='force-dynamic';
import {examStatuses as groups,examStatus,averageScore as scoreAverage} from '@/lib/study/assessment-state.mjs';
function when(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST'}
export default async function Tests({searchParams}:{searchParams:Promise<{notice?:string;status?:string}>}){
 const params=await searchParams,{supabase,user}=await access(),now=Date.now();
 const [examResult,attemptResult]=await Promise.all([
  supabase.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('published',true).order('opens_at').limit(200),
  supabase.from('ec_exam_attempts').select('exam_id,submitted_at,deadline,score,max_score').eq('user_id',user.id).limit(200)
 ]);
 const pageError=!!(examResult.error||attemptResult.error);
 const exams=pageError?[]:examResult.data||[],attempts=pageError?[]:attemptResult.data||[];
 const attemptFor=(examId:string)=>attempts.find(row=>row.exam_id===examId);
 const group=(exam:typeof exams[number])=>examStatus(exam,attemptFor(exam.id),now);
 const selected=groups.find(item=>item===params.status)||'All tests';
 const shown=selected==='All tests'?exams:exams.filter(exam=>group(exam)===selected);
 const activeExam=exams.find(exam=>group(exam)==='In progress');
 const activeAttempt=activeExam?attemptFor(activeExam.id):null;
 const submitted=attempts.filter(attempt=>!!attempt.submitted_at);
 const averageScore=scoreAverage(submitted);
 return <StudyFrame email={user.email} active="tests"><div className="ec5-assessment ec-v2-assessment-page ec-edubridge-reference">
  <header className="ec-edubridge-head"><div><span className="ec-v2-eyebrow">ASSESSMENT / YOUR EXAM HISTORY</span><h1>CBT Dashboard</h1><p>Review scheduled examinations, continue an active attempt and check your saved results.</p></div><Link href="/practice" className="ec-edubridge-practice-link">Practice & revision <ArrowUpRight size={15}/></Link></header>
  {pageError&&<p role="status" className="ec-v2-data-warning">Published tests or attempt records are unavailable. Starting a new attempt is disabled until both load.</p>}
  {params.notice&&<p role="status" className="ec-v2-data-warning">This examination could not be started. Check eligibility and timing.</p>}
  <nav className="ec-edubridge-filters" aria-label="Test status">{['All tests',...groups].map(item=><Link key={item} href={item==='All tests'?'/tests':'/tests?status='+encodeURIComponent(item)} aria-current={item===selected?'page':undefined}>{item}<span>{pageError?'—':item==='All tests'?exams.length:exams.filter(exam=>group(exam)===item).length}</span></Link>)}</nav>
  <div className="ec-edubridge-dashboard">
   <section className="ec-edubridge-scheduled" aria-label="Scheduled exams">
    <header><div><span>SCHEDULED EXAMS</span><h2>{selected==='All tests'?'Available examinations':selected}</h2></div><Badge variant="secondary" className="ec-edubridge-count">{pageError?'—':shown.length} exams</Badge></header>
    {shown.length?<div className="ec-edubridge-exam-list">{shown.map(exam=>{
     const attempt=attemptFor(exam.id),status=group(exam);
     return <article className="ec-edubridge-exam-row" key={exam.id}>
      <span className="ec-edubridge-exam-mark"><ClipboardList size={19}/></span>
      <div className="ec-edubridge-exam-copy"><strong>{exam.title}</strong><small>{when(exam.opens_at)} · {exam.duration_minutes} minutes</small><Badge variant={status==='Available now'?'success':status==='In progress'?'info':status==='Upcoming'?'warning':status==='Attempted'?'secondary':'outline'} className={'ec-edubridge-status '+status.toLowerCase().replaceAll(' ','-')}>{status}</Badge></div>
      <div className="ec-edubridge-exam-actions"><Link href={'/tests/'+exam.id}>Details</Link>{attempt?.submitted_at?<Link className="ec-edubridge-action" href={'/tests/'+exam.id+'/result'}>Result <ArrowRight size={13}/></Link>:attempt?<Link className="ec-edubridge-action" href={'/tests/'+exam.id+'/attempt'}>{status==='Time elapsed'?'Finalize attempt':status==='Unavailable'?'Open attempt':'Resume'} <ArrowRight size={13}/></Link>:status==='Available now'?<form action={startTest}><input type="hidden" name="exam" value={exam.id}/><ActionButton className="ec-edubridge-action" pending="Opening…">Start test <ArrowRight size={13}/></ActionButton></form>:<span className="ec-edubridge-closed">{status==='Upcoming'?'Opens soon':status==='Unavailable'?'Timing unavailable':'Closed'}</span>}</div>
     </article>;
    })}</div>:<Empty className="ec-v2-empty-large"><EmptyMedia variant="icon"><ClipboardList size={26}/></EmptyMedia><EmptyHeader><EmptyTitle>{pageError?'Assessment records unavailable':'Nothing to show here yet.'}</EmptyTitle><EmptyDescription>{pageError?'Refresh shortly. No examination state has been estimated.':'Choose another status or explore independent practice.'}</EmptyDescription></EmptyHeader><Link href="/practice">Independent practice <ArrowRight size={14}/></Link></Empty>}
   </section>
   <aside className="ec-edubridge-side">
    <Card asChild className="card ec-edubridge-active"><section>
     <header><span>ONGOING EXAM</span><PlayCircle size={18}/></header>
     {activeExam&&activeAttempt?<><h2>{activeExam.title}</h2><p>Your saved attempt is in progress. Continue before the recorded deadline.</p><div className="ec-edubridge-deadline"><small>ATTEMPT DEADLINE</small><strong>{when(activeAttempt.deadline)}</strong></div><Link href={'/tests/'+activeExam.id+'/attempt'} className="ec-edubridge-continue">Continue exam <ArrowRight size={14}/></Link></>:<div className="ec-edubridge-no-active"><strong>{pageError?'Attempt status unavailable':'No ongoing exam'}</strong><p>{pageError?'Refresh to retrieve your saved attempts.':'When you start a published test, your active attempt will appear here.'}</p></div>}
    </section></Card>
    <Card asChild className="card ec-edubridge-results"><section>
     <header><span>RESULTS OVERVIEW</span><BarChart3 size={18}/></header>
     <div className="ec-edubridge-result-metrics"><div><strong>{pageError?'—':submitted.length}</strong><small>Tests submitted</small></div><div><strong>{pageError||averageScore===null?'—':averageScore+'%'}</strong><small>Average score</small></div></div>
     <Link href="/test-history">Open test history <ArrowRight size={14}/></Link>
    </section></Card>
    <Card asChild className="card ec-edubridge-help"><section><span>ASSESSMENT SUPPORT</span><h2>Prepare before you begin</h2><p>Review the test instructions, duration and marking scheme from each examination's detail page.</p><Link href="/help">Help centre <ArrowRight size={14}/></Link></section></Card>
   </aside>
  </div>
 </div></StudyFrame>;
}

