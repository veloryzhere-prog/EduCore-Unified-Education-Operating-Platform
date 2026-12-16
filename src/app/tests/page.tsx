import {DemoPage} from '@/components/study/demo-page';import {ExamCatalogue} from '@/components/study/exam-catalogue';
import Link from 'next/link';
import {Clock,ClipboardList,CalendarDays,ArrowRight} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {ActionButton} from '@/components/academic/action-button';
import {startTest} from './actions';
export const dynamic='force-dynamic';
const groups=['Available now','In progress','Upcoming','Attempted','Closed'] as const;
const primary='flex w-full items-center justify-center gap-2 rounded-md bg-[#5142c7] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#4033aa]';
function when(v:string){const d=new Date(v);return Number.isNaN(d.getTime())?v:new Intl.DateTimeFormat('en-IN',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Kolkata'}).format(d)+' IST'}
export default async function Tests({searchParams}:{searchParams:Promise<{notice?:string;status?:string}>}){
 if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1')return <DemoPage active="tests"><ExamCatalogue/></DemoPage>;
 const p=await searchParams,{supabase:s,user}=await access(),now=Date.now();
 const [er,ar]=await Promise.all([s.from('ec_exams').select('id,title,duration_minutes,opens_at,closes_at,negative_marks').eq('published',true).order('opens_at').limit(200),s.from('ec_exam_attempts').select('exam_id,submitted_at,deadline,score,max_score').eq('user_id',user.id).limit(200)]);
 if(er.error||ar.error)throw Error('Test records unavailable');
 const exams=er.data||[],attempts=ar.data||[];
 const group=(e:typeof exams[number])=>{const a=attempts.find(x=>x.exam_id===e.id);return a?.submitted_at?'Attempted':a?'In progress':Date.parse(e.opens_at)>now?'Upcoming':Date.parse(e.closes_at)<=now?'Closed':'Available now'};
 const selected=groups.find(g=>g===p.status)||'All tests';
 const shown=selected==='All tests'?exams:exams.filter(e=>group(e)===selected);
 return <StudyFrame email={user.email} active="tests"><div className="py-6">
 <header className="mb-5 flex flex-wrap items-center justify-between gap-3"><div><h1 style={{fontSize:24,margin:0}}>Test series</h1><p className="mt-2 text-sm">Track and attempt examinations from your enrolled batches.</p></div><Link href="/mock-tests" className="rounded-md border border-[#5142c7] bg-white px-4 py-2.5 text-sm font-semibold text-[#5142c7]">Free practice</Link></header>
 {p.notice&&<p role="status" className="mb-4 rounded-md border border-[#f1d6ba] bg-[#fff6e8] p-3 text-sm">This examination could not be started. Check eligibility and timing.</p>}
 <nav aria-label="Test status" className="mb-5 flex flex-wrap gap-1 border-b border-[#dedee5] bg-white px-2">{['All tests',...groups].map(g=><Link key={g} href={g==='All tests'?'/tests':'/tests?status='+encodeURIComponent(g)} aria-current={g===selected?'page':undefined} className={'border-b-2 px-4 py-3 text-sm '+(g===selected?'border-[#5948c9] font-semibold text-[#5142c7]':'border-transparent text-[#555562]')}>{g} <span className="ml-1 text-xs">({g==='All tests'?exams.length:exams.filter(e=>group(e)===g).length})</span></Link>)}</nav>
 <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{shown.map(e=>{const a=attempts.find(x=>x.exam_id===e.id),status=group(e);return <article key={e.id} className="flex min-w-0 flex-col rounded-lg border border-[#e4e4e4] bg-white p-4"><div className="mb-4 flex items-center justify-between gap-2"><span className="grid size-10 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><ClipboardList size={22}/></span><span className="rounded bg-[#f1eefb] px-2 py-1 text-xs font-medium text-[#5142a5]">{status}</span></div><h2 style={{fontSize:17}}>{e.title}</h2><div className="my-4 space-y-2 text-xs"><p className="flex items-center gap-2"><Clock size={15}/> {e.duration_minutes} minutes · Wrong answer −{e.negative_marks}</p><p className="flex items-center gap-2"><CalendarDays size={15}/> Opens {when(e.opens_at)}</p><p className="flex items-center gap-2"><CalendarDays size={15}/> Closes {when(e.closes_at)}</p></div><div className="mt-auto border-t border-[#eee] pt-3">{a?.submitted_at?<Link className={primary} href={'/tests/'+e.id+'/result'}>View result <ArrowRight size={15}/></Link>:a?<Link className={primary} href={'/tests/'+e.id+'/attempt'}>Resume test <ArrowRight size={15}/></Link>:status==='Available now'?<form action={startTest}><input type="hidden" name="exam" value={e.id}/><ActionButton className={primary} pending="Opening test…">Start test</ActionButton></form>:<p className="py-2 text-center text-sm">{status==='Upcoming'?'Not open yet':'Test closed'}</p>}</div></article>})}</div>
 {!shown.length&&<section className="rounded-lg border border-[#e4e4e4] bg-white p-10 text-center"><ClipboardList size={36} className="mx-auto mb-4 text-[#5142c7]"/><h2>No tests in this category</h2><p className="mt-2 text-sm">You can also practise with free concept questions.</p><Link href="/mock-tests" className="mt-4 inline-flex rounded-md bg-[#5142c7] px-4 py-2.5 text-sm font-semibold text-white">Try free practice</Link></section>}
 </div></StudyFrame>
}
