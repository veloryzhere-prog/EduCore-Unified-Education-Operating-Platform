import Link from 'next/link';
import {CalendarDays,Clock,ClipboardList,ArrowRight,BookOpen} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {startTest} from '@/app/tests/actions';
import {ActionButton} from '@/components/academic/action-button';
export const dynamic='force-dynamic';

function when(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?value:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(date)+' IST';
}

export default async function MockTests(){
 const {supabase:s,user}=await access(),now=Date.now();
 const [examResult,attemptResult]=await Promise.all([
  s.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('published',true).order('opens_at').limit(200),
  s.from('ec_exam_attempts').select('exam_id,submitted_at,deadline,score,max_score').eq('user_id',user.id).limit(200)
 ]);
 const error=!!(examResult.error||attemptResult.error);
 const exams=examResult.data||[],attempts=attemptResult.data||[];
 const active=exams.filter(exam=>{
  const attempt=attempts.find(row=>row.exam_id===exam.id);
  return !attempt?.submitted_at&&Date.parse(exam.closes_at)>now;
 });
 return <StudyFrame email={user.email} active="tests">
  <div className="py-6">
   <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
    <div><span className="text-xs font-semibold tracking-[.12em] text-[#7365c8]">ASSESSMENT PRACTICE</span><h1 className="mt-2 text-2xl font-semibold">Practice tests</h1><p className="mt-2 text-sm text-[#626271]">Published examinations available to your enrolled learning batches.</p></div>
    <Link href="/tests" className="inline-flex min-h-10 items-center gap-2 rounded-md border border-[#5142c7] px-4 py-2 text-sm font-semibold text-[#5142c7]">Test series <ArrowRight size={15}/></Link>
   </header>
   {error?<section className="rounded-lg border border-[#e4e4e4] bg-white p-8"><h2 className="font-semibold">Practice tests unavailable</h2><p className="mt-2 text-sm text-[#626271]">We could not load your published assessment records. Please refresh shortly.</p></section>:active.length?<div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{active.map(exam=>{
    const attempt=attempts.find(row=>row.exam_id===exam.id),upcoming=Date.parse(exam.opens_at)>now,status=attempt?'In progress':upcoming?'Upcoming':'Available';
    return <article key={exam.id} className="flex min-w-0 flex-col rounded-lg border border-[#e4e4e4] bg-white p-5">
     <div className="mb-4 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><ClipboardList size={21}/></span><span className="rounded bg-[#f1eefb] px-2 py-1 text-xs font-medium text-[#5142a5]">{status}</span></div>
     <h2 className="text-base font-semibold">{exam.title}</h2>
     <div className="my-4 space-y-2 text-xs text-[#626271]"><p className="flex items-center gap-2"><Clock size={14}/>{exam.duration_minutes} minutes · Wrong answer −{exam.negative_marks}</p><p className="flex items-center gap-2"><CalendarDays size={14}/>Opens {when(exam.opens_at)}</p><p className="flex items-center gap-2"><CalendarDays size={14}/>Closes {when(exam.closes_at)}</p></div>
     <div className="mt-auto border-t border-[#eee] pt-3">{attempt?<Link className="flex min-h-10 items-center justify-center rounded-md bg-[#5142c7] px-3 py-2 text-sm font-semibold text-white" href={'/tests/'+exam.id+'/attempt'}>Resume test</Link>:upcoming?<p className="py-2 text-center text-sm text-[#626271]">Opens {when(exam.opens_at)}</p>:<form action={startTest}><input type="hidden" name="exam" value={exam.id}/><ActionButton className="w-full" pending="Opening test…">Start test <ArrowRight size={15}/></ActionButton></form>}</div>
    </article>
   })}</div>:<section className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center"><BookOpen size={36} className="mx-auto mb-4 text-[#5142c7]"/><h2 className="text-lg font-semibold">No published practice tests yet</h2><p className="mx-auto mt-2 max-w-lg text-sm text-[#626271]">When your institution publishes assessments for your enrolled batches, they will appear here. No sample exams or demo attempts are displayed.</p><Link href="/tests" className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-md bg-[#5142c7] px-4 py-2 text-sm font-semibold text-white">View test series <ArrowRight size={15}/></Link></section>}
  </div>
 </StudyFrame>;
}
