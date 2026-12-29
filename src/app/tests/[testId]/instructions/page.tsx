import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,CalendarDays,Clock3,ShieldCheck} from 'lucide-react';
import {getExam} from '@/lib/academic-demo';
import {DemoPage} from '@/components/study/demo-page';
import {ExamDetails} from '@/components/study/exam-catalogue';
import {access} from '@/lib/access';
import {uuid} from '@/lib/academic/batch-catalog';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import {startTest} from '../../actions';
import {examStatus} from '@/lib/study/assessment-state.mjs';
function when(value:string){if(!Number.isFinite(Date.parse(value)))return 'Timing unavailable';return new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(value))+' IST'}
export const dynamic='force-dynamic';
export default async function TestInstructions({params}:{params:Promise<{testId:string}>}){
 const {testId}=await params;
 const demo=getExam(testId);
 if(demo)return <DemoPage active="tests"><ExamDetails exam={demo} instructions/></DemoPage>;
 if(!uuid.test(testId))notFound();
 const {supabase,user}=await access();
 const [examResult,attemptResult]=await Promise.all([
  supabase.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('id',testId).eq('published',true).maybeSingle(),
  supabase.from('ec_exam_attempts').select('id,submitted_at,deadline').eq('exam_id',testId).eq('user_id',user.id).limit(1).maybeSingle()
 ]);
 if(examResult.error||attemptResult.error)throw Error('Examination instructions unavailable');
 const exam=examResult.data;if(!exam)notFound();
 const attempt=attemptResult.data,now=Date.now();
 const status=examStatus(exam,attempt,now),available=status==='Available now';
 return <StudyFrame email={user.email} active="tests"><div className="ec-campusly-page ec-live-test-page">
  <header className="ph"><div><div className="crumb">ASSESSMENTS <span aria-hidden="true">/</span> INSTRUCTIONS</div><h1>Before you begin</h1><p>{exam.title} · Examination rules and timing.</p></div><Link className="btn" href={'/tests/'+testId}><ArrowLeft className="i"/> Back to details</Link></header>
  <section className="card ec-live-test-instruction-head"><ShieldCheck className="i"/><div><span className="ec-planner-section-kicker">PLEASE READ</span><h2>Make sure you are ready.</h2><p>These instructions explain the assessment controls. The server remains authoritative for eligibility, timing and final submission.</p></div></section>
  <section className="card ec-live-test-instructions"><ol>
   <li><span>01</span><div><strong>Check your time window.</strong><p>The test can only be started between {when(exam.opens_at)} and {when(exam.closes_at)}.</p></div></li>
   <li><span>02</span><div><strong>Plan for the full duration.</strong><p>You have {exam.duration_minutes} minutes once the attempt begins. The deadline is enforced by the exam service.</p></div></li>
   <li><span>03</span><div><strong>Review each answer before submission.</strong><p>You can move between questions and revise your selections while the attempt remains open.</p></div></li>
   <li><span>04</span><div><strong>Understand negative marking.</strong><p>{exam.negative_marks} marks are deducted for an incorrect answer, according to the published exam settings.</p></div></li>
   <li><span>05</span><div><strong>Submit before the deadline.</strong><p>Use the submit control in the test. Do not close the tab until you see the completion confirmation.</p></div></li>
  </ol></section>
  <section className="card ec-live-test-start"><div><span className="ec-planner-section-kicker">READY WHEN YOU ARE</span><h2>{attempt?.submitted_at?'This attempt is already submitted.':attempt?(status==='Time elapsed'?'Time has elapsed. Finalize your saved attempt.':status==='Unavailable'?'Attempt timing unavailable.':'Continue your in-progress attempt.'):available?'Start when you are ready.':'The test is not currently open.'}</h2><p><Clock3 className="i"/> {exam.duration_minutes} minutes <span>·</span> <CalendarDays className="i"/> Closes {when(exam.closes_at)}</p></div>
   {attempt?.submitted_at?<Link className="btn pri" href={'/tests/'+testId+'/result'}>View result <ArrowRight className="i"/></Link>:attempt?<Link className="btn pri" href={'/tests/'+testId+'/attempt'}>{status==='Time elapsed'?'Finalize attempt':status==='Unavailable'?'Open attempt':'Resume test'} <ArrowRight className="i"/></Link>:available?<form action={startTest}><input type="hidden" name="exam" value={testId}/><ActionButton className="btn pri" pending="Verifying examination access…">I understand — start test <ArrowRight className="i"/></ActionButton></form>:<span className="ec-live-test-unavailable">{status==='Upcoming'?'Opens '+when(exam.opens_at):status==='Unavailable'?'Timing unavailable':'This exam has closed.'}</span>}
  </section>
 </div></StudyFrame>;
}
