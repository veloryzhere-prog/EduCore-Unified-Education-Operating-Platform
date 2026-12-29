import Link from 'next/link';
import {CalendarDays,Clock,ClipboardList,ArrowRight,ArrowUpRight,BookOpen,Target} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {startTest} from '@/app/tests/actions';
import {ActionButton} from '@/components/academic/action-button';
import {examStatus} from '@/lib/study/assessment-state.mjs';
export const dynamic='force-dynamic';
function when(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST'}
export default async function MockTests(){
 const {supabase,user}=await access(),now=Date.now();
 const [examResult,attemptResult]=await Promise.all([
  supabase.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('published',true).order('opens_at').limit(200),
  supabase.from('ec_exam_attempts').select('exam_id,submitted_at,deadline,score,max_score').eq('user_id',user.id).limit(200)
 ]);
 const error=!!(examResult.error||attemptResult.error),exams=examResult.data||[],attempts=attemptResult.data||[];
 const active=exams.filter(exam=>{const attempt=attempts.find(row=>row.exam_id===exam.id);return ['Available now','Upcoming','In progress','Time elapsed'].includes(examStatus(exam,attempt,now))});
 return <StudyFrame email={user.email} active="mock-tests"><div className="ec5-assessment ec-v2-assessment-page">
  <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">PRACTICE / ASSESSMENT ROOM</span><h1>Practice tests</h1><p>Published examinations available to your enrolled learning batches.</p></div><Link href="/tests" className="ec-v2-button ec-v2-button-dark">Test series <ArrowUpRight size={15}/></Link></header>
  <section className="ec-v2-assessment-intro"><span><Target size={20}/></span><div><strong>Prepare with intention.</strong><p>Choose an available assessment, review its timing and begin when you are ready. Active attempts can be resumed.</p></div><small>{error?'—':active.length} LISTED</small></section>
  {error?<div className="ec-v2-empty-large"><ClipboardList size={27}/><span>ASSESSMENT UNAVAILABLE</span><h2>Your tests could not be loaded.</h2><p>Refresh the page shortly. No sample exams or demo attempts are displayed.</p></div>:active.length?<div className="ec-v2-assessment-grid">{active.map(exam=>{
   const attempt=attempts.find(row=>row.exam_id===exam.id),status=examStatus(exam,attempt,now),upcoming=status==='Upcoming';
   return <article key={exam.id} className="ec-v2-assessment-card"><header><span><ClipboardList size={20}/></span><small>{status.toUpperCase()}</small></header><span className="ec-v2-eyebrow">PUBLISHED EXAMINATION</span><h2>{exam.title}</h2><div className="ec-v2-assessment-facts"><span><Clock size={14}/>{exam.duration_minutes} minutes</span><span><CalendarDays size={14}/>Opens {when(exam.opens_at)}</span><span><CalendarDays size={14}/>Closes {when(exam.closes_at)}</span><span>Wrong answer −{exam.negative_marks}</span></div><footer>{attempt?<Link className="ec-v2-button ec-v2-button-dark" href={'/tests/'+exam.id+'/attempt'}>{status==='Time elapsed'?'Finalize attempt':'Resume test'} <ArrowRight size={15}/></Link>:upcoming?<p>Opens {when(exam.opens_at)}</p>:<form action={startTest}><input type="hidden" name="exam" value={exam.id}/><ActionButton className="ec-v2-button ec-v2-button-dark" pending="Opening test…">Start test <ArrowRight size={15}/></ActionButton></form>}</footer></article>
  })}</div>:<div className="ec-v2-empty-large"><BookOpen size={27}/><span>NO PUBLISHED PRACTICE TESTS</span><h2>Your next assessment will appear here.</h2><p>When your institution publishes an examination for your enrolled batch, it will be listed here. No sample exams or attempts are shown.</p><Link href="/tests">View all test series <ArrowRight size={14}/></Link></div>}
 </div></StudyFrame>;
}

