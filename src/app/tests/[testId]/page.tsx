import Link from 'next/link';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,CalendarDays,Clock3,ClipboardCheck,ShieldCheck} from 'lucide-react';
import {getExam} from '@/lib/academic-demo';
import {DemoPage} from '@/components/study/demo-page';
import {ExamDetails} from '@/components/study/exam-catalogue';
import {access} from '@/lib/access';
import {uuid} from '@/lib/academic/batch-catalog';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import {startTest} from '../actions';
export const dynamic='force-dynamic';
import {examStatus} from '@/lib/study/assessment-state.mjs';
function when(value:string){if(!Number.isFinite(Date.parse(value)))return 'Timing unavailable';return new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(new Date(value))+' IST'}
export default async function TestDetail({params}:{params:Promise<{testId:string}>}){
 const {testId}=await params;
 const demo=getExam(testId);
 if(demo)return <DemoPage active="tests"><ExamDetails exam={demo}/></DemoPage>;
 if(!uuid.test(testId))notFound();
 const {supabase,user}=await access();
 const [examResult,attemptResult]=await Promise.all([
  supabase.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('id',testId).eq('published',true).maybeSingle(),
  supabase.from('ec_exam_attempts').select('id,submitted_at,deadline').eq('exam_id',testId).eq('user_id',user.id).limit(1).maybeSingle()
 ]);
 if(examResult.error||attemptResult.error)throw Error('Examination details unavailable');
 const exam=examResult.data;
 if(!exam)notFound();
 const attempt=attemptResult.data;
 const status=examStatus(exam,attempt,Date.now());
 return <StudyFrame email={user.email} active="tests"><div className="ec-campusly-page ec-live-test-page">
  <header className="ph"><div><div className="crumb">ASSESSMENTS <span aria-hidden="true">/</span> TEST DETAILS</div><h1>{exam.title}</h1><p>Review the published examination window and timing before you begin.</p></div><Link className="btn" href="/tests"><ArrowLeft className="i"/> All tests</Link></header>
  <section className="card ec-live-test-summary"><div><span className="ec-planner-section-kicker">PUBLISHED EXAMINATION</span><h2>{exam.title}</h2><p>This examination is published by your institution. Your eligibility and the test window are verified by the server when you start.</p></div><span className={'pill '+(status==='Available now'?'p-good':status==='In progress'?'p-info':'p-mute')}>{status}</span></section>
  <section className="ec-live-test-facts">
   <article className="card"><Clock3 className="i"/><span>Duration</span><strong>{exam.duration_minutes} minutes</strong></article>
   <article className="card"><ClipboardCheck className="i"/><span>Negative marking</span><strong>{exam.negative_marks}</strong><small>Marks deducted for an incorrect answer</small></article>
   <article className="card"><CalendarDays className="i"/><span>Opens</span><strong>{when(exam.opens_at)}</strong></article>
   <article className="card"><CalendarDays className="i"/><span>Closes</span><strong>{when(exam.closes_at)}</strong></article>
  </section>
  <section className="card ec-live-test-next"><div><ShieldCheck className="i"/><div><h2>Before you start</h2><p>Use a stable connection and keep the examination tab open. Your available time and submission window are enforced by the exam service.</p></div></div>
   {attempt?.submitted_at?<Link className="btn pri" href={'/tests/'+testId+'/result'}>View result <ArrowRight className="i"/></Link>:attempt?<Link className="btn pri" href={'/tests/'+testId+'/attempt'}>{status==='Time elapsed'?'Finalize attempt':status==='Unavailable'?'Open attempt':'Resume examination'} <ArrowRight className="i"/></Link>:status==='Available now'?<form action={startTest}><input type="hidden" name="exam" value={testId}/><ActionButton className="btn pri" pending="Verifying examination access…">Start examination <ArrowRight className="i"/></ActionButton></form>:<p className="ec-live-test-unavailable">{status==='Upcoming'?'This examination is not open yet.':status==='Unavailable'?'Examination timing is unavailable.':'The examination window has closed.'}</p>}
   <Link href={'/tests/'+testId+'/instructions'} className="ec-cp-panel-link">Read examination instructions <ArrowRight className="i"/></Link>
  </section>
 </div></StudyFrame>;
}
