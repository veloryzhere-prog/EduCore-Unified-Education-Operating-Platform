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
const groups=['Available now','In progress','Upcoming','Attempted','Closed'] as const;
function when(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST'}
export default async function Tests({searchParams}:{searchParams:Promise<{notice?:string;status?:string}>}){
 const params=await searchParams,{supabase,user}=await access(),now=Date.now();
 const [examResult,attemptResult]=await Promise.all([
  supabase.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('published',true).order('opens_at').limit(200),
  supabase.from('ec_exam_attempts').select('exam_id,submitted_at,deadline,score,max_score').eq('user_id',user.id).limit(200)
 ]);
 if(examResult.error||attemptResult.error)throw Error('Test records unavailable');
 const exams=examResult.data||[],attempts=attemptResult.data||[];
 const attemptFor=(examId:string)=>attempts.find(row=>row.exam_id===examId);
 const group=(exam:typeof exams[number])=>{
  const attempt=attemptFor(exam.id);
  if(attempt?.submitted_at)return 'Attempted';
  if(attempt)return 'In progress';
  if(Date.parse(exam.opens_at)>now)return 'Upcoming';
  if(Date.parse(exam.closes_at)<=now)return 'Closed';
  return 'Available now';
 };
 const selected=groups.find(item=>item===params.status)||'All tests';
 const shown=selected==='All tests'?exams:exams.filter(exam=>group(exam)===selected);
 const activeExam=exams.find(exam=>group(exam)==='In progress');
 const activeAttempt=activeExam?attemptFor(activeExam.id):null;
 const submitted=attempts.filter(attempt=>!!attempt.submitted_at);
 const averageScore=submitted.length?Math.round(submitted.reduce((sum,attempt)=>sum+(attempt.max_score>0?attempt.score/attempt.max_score*100:0),0)/submitted.length):0;
 return <StudyFrame email={user.email} active="tests"><div className="ec-v2-assessment-page ec-edubridge-reference">
  <header className="ec-edubridge-head"><div><span className="ec-v2-eyebrow">ASSESSMENT / YOUR EXAM HISTORY</span><h1>CBT Dashboard</h1><p>Review scheduled examinations, continue an active attempt and check your saved results.</p></div><Link href="/practice" className="ec-edubridge-practice-link">Practice & revision <ArrowUpRight size={15}/></Link></header>
  {params.notice&&<p role="status" className="ec-v2-data-warning">This examination could not be started. Check eligibility and timing.</p>}
  <nav className="ec-edubridge-filters" aria-label="Test status">{['All tests',...groups].map(item=><Link key={item} href={item==='All tests'?'/tests':'/tests?status='+encodeURIComponent(item)} aria-current={item===selected?'page':undefined}>{item}<span>{item==='All tests'?exams.length:exams.filter(exam=>group(exam)===item).length}</span></Link>)}</nav>
  <div className="ec-edubridge-dashboard">
   <main className="ec-edubridge-scheduled">
    <header><div><span>SCHEDULED EXAMS</span><h2>{selected==='All tests'?'Available examinations':selected}</h2></div><Badge variant="secondary" className="ec-edubridge-count">{shown.length} exams</Badge></header>
    {shown.length?<div className="ec-edubridge-exam-list">{shown.map(exam=>{
     const attempt=attemptFor(exam.id),status=group(exam);
     return <article className="ec-edubridge-exam-row" key={exam.id}>
      <span className="ec-edubridge-exam-mark"><ClipboardList size={19}/></span>
      <div className="ec-edubridge-exam-copy"><strong>{exam.title}</strong><small>{when(exam.opens_at)} · {exam.duration_minutes} minutes</small><Badge variant={status==='Available now'?'success':status==='In progress'?'info':status==='Upcoming'?'warning':status==='Attempted'?'secondary':'outline'} className={'ec-edubridge-status '+status.toLowerCase().replaceAll(' ','-')}>{status}</Badge></div>
      <div className="ec-edubridge-exam-actions"><Link href={'/tests/'+exam.id}>Details</Link>{attempt?.submitted_at?<Link className="ec-edubridge-action" href={'/tests/'+exam.id+'/result'}>Result <ArrowRight size={13}/></Link>:attempt?<Link className="ec-edubridge-action" href={'/tests/'+exam.id+'/attempt'}>Resume <ArrowRight size={13}/></Link>:status==='Available now'?<form action={startTest}><input type="hidden" name="exam" value={exam.id}/><ActionButton className="ec-edubridge-action" pending="Opening…">Start test <ArrowRight size={13}/></ActionButton></form>:<span className="ec-edubridge-closed">{status==='Upcoming'?'Opens soon':'Closed'}</span>}</div>
     </article>;
    })}</div>:<Empty className="ec-v2-empty-large"><EmptyMedia variant="icon"><ClipboardList size={26}/></EmptyMedia><EmptyHeader><EmptyTitle>Nothing to show here yet.</EmptyTitle><EmptyDescription>Choose another status or explore the free practice area.</EmptyDescription></EmptyHeader><Link href="/mock-tests">Try free practice <ArrowRight size={14}/></Link></Empty>}
   </main>
   <aside className="ec-edubridge-side">
    <Card asChild className="card ec-edubridge-active"><section>
     <header><span>ONGOING EXAM</span><PlayCircle size={18}/></header>
     {activeExam&&activeAttempt?<><h2>{activeExam.title}</h2><p>Your saved attempt is in progress. Continue before the recorded deadline.</p><div className="ec-edubridge-deadline"><small>ATTEMPT DEADLINE</small><strong>{when(activeAttempt.deadline)}</strong></div><Link href={'/tests/'+activeExam.id+'/attempt'} className="ec-edubridge-continue">Continue exam <ArrowRight size={14}/></Link></>:<div className="ec-edubridge-no-active"><strong>No ongoing exam</strong><p>When you start a published test, your active attempt will appear here.</p></div>}
    </section></Card>
    <Card asChild className="card ec-edubridge-results"><section>
     <header><span>RESULTS OVERVIEW</span><BarChart3 size={18}/></header>
     <div className="ec-edubridge-result-metrics"><div><strong>{submitted.length}</strong><small>Tests submitted</small></div><div><strong>{averageScore}%</strong><small>Average score</small></div></div>
     <Link href="/test-history">Open test history <ArrowRight size={14}/></Link>
    </section></Card>
    <Card asChild className="card ec-edubridge-help"><section><span>ASSESSMENT SUPPORT</span><h2>Prepare before you begin</h2><p>Review the test instructions, duration and marking scheme from each examination's detail page.</p><Link href="/help">Help centre <ArrowRight size={14}/></Link></section></Card>
   </aside>
  </div>
 </div></StudyFrame>;
}
