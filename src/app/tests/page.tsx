import Link from 'next/link';
import {Clock,ClipboardList,CalendarDays,ArrowRight,ArrowUpRight} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import {startTest} from './actions';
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
 const group=(exam:typeof exams[number])=>{const attempt=attempts.find(row=>row.exam_id===exam.id);return attempt?.submitted_at?'Attempted':attempt?'In progress':Date.parse(exam.opens_at)>now?'Upcoming':Date.parse(exam.closes_at)<=now?'Closed':'Available now'};
 const selected=groups.find(item=>item===params.status)||'All tests';
 const shown=selected==='All tests'?exams:exams.filter(item=>group(item)===selected);
 return <StudyFrame email={user.email} active="tests"><div className="ec-v2-assessment-page">
  <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">ASSESSMENT / YOUR EXAM HISTORY</span><h1>Test series</h1><p>Attempt published examinations and return to unfinished work.</p></div><Link href="/mock-tests" className="ec-v2-inline-link">Free practice <ArrowUpRight size={15}/></Link></header>
  {params.notice&&<p role="status" className="ec-v2-data-warning">This examination could not be started. Check eligibility and timing.</p>}
  <nav className="ec-v2-assessment-filters" aria-label="Test status">{['All tests',...groups].map(item=><Link key={item} href={item==='All tests'?'/tests':'/tests?status='+encodeURIComponent(item)} aria-current={item===selected?'page':undefined}>{item}<span>{item==='All tests'?exams.length:exams.filter(exam=>group(exam)===item).length}</span></Link>)}</nav>
  {shown.length?<div className="ec-v2-assessment-grid">{shown.map(exam=>{
   const attempt=attempts.find(row=>row.exam_id===exam.id),status=group(exam);
   return <article className="ec-v2-assessment-card" key={exam.id}><header><span><ClipboardList size={20}/></span><small>{status.toUpperCase()}</small></header><span className="ec-v2-eyebrow">PUBLISHED EXAMINATION</span><h2><Link href={'/tests/'+exam.id}>{exam.title}</Link></h2><div className="ec-v2-assessment-facts"><span><Clock size={14}/>{exam.duration_minutes} minutes · Wrong answer −{exam.negative_marks}</span><span><CalendarDays size={14}/>Opens {when(exam.opens_at)}</span><span><CalendarDays size={14}/>Closes {when(exam.closes_at)}</span></div><footer><Link className="ec-v2-inline-link" href={'/tests/'+exam.id}>Details & instructions <ArrowUpRight size={14}/></Link>{attempt?.submitted_at?<Link className="ec-v2-button ec-v2-button-dark" href={'/tests/'+exam.id+'/result'}>View result <ArrowRight size={15}/></Link>:attempt?<Link className="ec-v2-button ec-v2-button-dark" href={'/tests/'+exam.id+'/attempt'}>Resume test <ArrowRight size={15}/></Link>:status==='Available now'?<form action={startTest}><input type="hidden" name="exam" value={exam.id}/><ActionButton className="ec-v2-button ec-v2-button-dark" pending="Opening test…">Start test <ArrowRight size={15}/></ActionButton></form>:<p>{status==='Upcoming'?'Not open yet':'Test closed'}</p>}</footer></article>;
  })}</div>:<div className="ec-v2-empty-large"><ClipboardList size={27}/><span>NO TESTS IN THIS CATEGORY</span><h2>Nothing to show here yet.</h2><p>Choose another status or try the free practice area.</p><Link href="/mock-tests">Try free practice <ArrowRight size={14}/></Link></div>}
 </div></StudyFrame>;
}
