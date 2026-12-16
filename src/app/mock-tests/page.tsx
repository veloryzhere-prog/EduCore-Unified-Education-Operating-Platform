import {DemoPage} from '@/components/study/demo-page';import {DemoPractice} from '@/components/study/demo-learning';
import Link from 'next/link';
import {ClipboardCheck,Clock,ArrowRight,BookOpen} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {lessons} from '@/lib/study/lessons.mjs';
import {serverClient} from '@/lib/supabase/server';
export const dynamic='force-dynamic';
export default async function MockTests(){
 if(process.env.EDUCORE_LIVE_STUDENT_DATA!=='1')return <DemoPage active="practice"><DemoPractice title="My tests"/></DemoPage>;
 const s=await serverClient(),{data:{user}}=await s.auth.getUser(),now=new Date().toISOString();
 const r=user?await s.from('ec_enrollments').select('org_id,batch_id').eq('user_id',user.id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).limit(100):null;
 const enrolled=r?.data||[];
 const batches=enrolled.length?await s.from('ec_batches').select('id,org_id,title').in('id',enrolled.map(b=>b.batch_id)).eq('status','active'):null;
 const rows=(batches?.data||[]).filter(b=>enrolled.some(e=>e.batch_id===b.id&&e.org_id===b.org_id));
 const panel='rounded-lg border border-[#e4e4e4] bg-white p-5';
 const button='mt-4 inline-flex items-center justify-center gap-2 rounded-md border border-[#5142c7] px-4 py-2.5 text-sm font-medium text-[#5142c7] hover:bg-[#eeebff]';
 return <StudyFrame email={user?.email} active="practice"><div className="py-6"><header className="mb-6"><h1 style={{fontSize:25,margin:0}}>My tests</h1><p className="mt-2 text-sm">Practice concepts and access your enrolled examinations.</p></header>
 <nav aria-label="Test types" className="mb-6 flex flex-wrap gap-2 border-b border-[#ddd] bg-white px-3"><Link href="/tests" className="px-4 py-3 text-sm">Test series</Link><Link href="/mock-tests" aria-current="page" className="border-b-2 border-[#5948c9] px-4 py-3 text-sm font-medium text-[#5142c7]">Free practice</Link></nav>
 <section className="mb-6"><h2 className="mb-4">Your batch examinations</h2>{r?.error||batches?.error?<p role="status" className={panel}>Unable to load batch exams.</p>:rows.length?<div className="grid gap-3 md:grid-cols-2">{rows.map(b=><article key={b.id} className={panel}><span className="mb-3 grid size-10 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><ClipboardCheck size={22}/></span><h3 className="font-semibold">{b.title}</h3><p className="mt-2 text-sm">Timed exams and assignments in your enrolled batch.</p><Link className={button} href={'/assessments?org='+encodeURIComponent(b.org_id)+'&batch='+encodeURIComponent(b.id)}>Open assessments <ArrowRight size={15}/></Link></article>)}</div>:<div className={panel}><p className="text-sm">{user?'No enrolled batch examinations yet.':'Log in to access your enrolled examinations.'}</p><Link className={button} href={user?'/courses':'/auth'}>{user?'Browse courses':'Log in'}</Link></div>}</section>
 <section><h2>Free concept checks</h2><p className="mb-4 mt-2 text-sm">Short practice questions, not full-length exam simulations.</p><div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lessons.map(l=><article key={l.id} className={panel+' flex flex-col'}><span className="mb-3 grid size-10 place-items-center rounded-md bg-[#eeebff] text-[#5142c7]"><BookOpen size={21}/></span><p className="text-xs">{l.subject}</p><h3 className="mt-1 font-semibold">{l.title}</h3><p className="my-3 flex items-center gap-2 text-xs"><Clock size={14}/> One concept question</p><div className="mt-auto"><Link href={'/study/'+l.id+'#practice'} className={button}>Start practice <ArrowRight size={15}/></Link></div></article>)}</div></section>
 </div></StudyFrame>
}
