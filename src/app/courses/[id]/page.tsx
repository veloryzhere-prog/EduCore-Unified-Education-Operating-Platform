import {DemoBatchDetail} from '@/components/study/demo-batches';import {demoBatches} from '@/lib/ui-demo';
import Link from 'next/link';
import {ArrowLeft,ArrowRight,BookOpen,GraduationCap,ShieldCheck,Info,ClipboardList} from 'lucide-react';
import {admissionAction} from '@/app/admissions/actions';
import {ActionButton} from '@/components/academic/action-button';
import {notFound} from 'next/navigation';
import {BoltShell} from '@/components/bolt/shell';
import {serverClient} from '@/lib/supabase/server';
import {goalName} from '@/lib/consumer/goals';
export const dynamic='force-dynamic';
const panel='rounded-xl border border-[#e5e5eb] bg-white p-5 sm:p-6';
const primary='flex w-full items-center justify-center gap-2 rounded-lg bg-[#5142c7] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4033aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5142c7]';
export default async function Course({params,searchParams}:{params:Promise<{id:string}>;searchParams:Promise<{checkout?:string}>}){
 const {id}=await params;const demo=demoBatches.find(b=>b.slug===id);if(demo)return <DemoBatchDetail batch={demo} checkout={(await searchParams).checkout==='1'} mode="courses"/>;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))notFound();
 const s=await serverClient();
 const r=await s.from('ec_catalog_listings').select('id,title,description,goal').eq('published',true).eq('id',id).maybeSingle();
 if(r.error)throw Error('Course details unavailable');
 if(!r.data)notFound();
 const c=r.data;
 const {data:{user}}=await s.auth.getUser();
 return <BoltShell><div className="min-h-screen bg-[#f8f8fa] text-[#24242a]"><div className="mx-auto max-w-[1200px] px-4 py-7 sm:px-8">
 <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap gap-2 text-xs text-[#666674]"><Link href="/">Home</Link><span aria-hidden="true">/</span><Link href="/courses">Courses</Link><span aria-hidden="true">/</span><span aria-current="page">{c.title}</span></nav>
 <Link href="/courses" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#5142c7]"><ArrowLeft size={16}/> All courses</Link>
 <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
 <div className="min-w-0 space-y-5">
 <header className="flex min-h-[220px] items-center justify-between gap-4 rounded-xl border border-[#e4e0f9] bg-[#eeebff] p-6 text-[#392d90] sm:p-9"><div className="min-w-0"><span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold">{goalName(c.goal)}</span><h1 className="mt-3 break-words text-2xl font-bold leading-tight sm:text-4xl">{c.title}</h1><p className="mt-3 text-sm">EduCore academic programme</p></div><GraduationCap size={76} strokeWidth={1.4} className="hidden shrink-0 sm:block" aria-hidden="true"/></header>
 <nav aria-label="Course sections" className="flex flex-wrap gap-2 rounded-lg border border-[#e5e5eb] bg-white p-2 text-sm font-medium">{[['Overview','overview'],['Admissions','admission'],['FAQs','faq']].map(([label,anchor])=><a key={anchor} href={'#'+anchor} className="rounded-md px-4 py-2 text-[#5142c7] hover:bg-[#eeebff]">{label}</a>)}</nav>
 <section id="overview" className={panel+' scroll-mt-24'}><h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><BookOpen size={22} className="text-[#5142c7]"/> About this course</h2><p className="whitespace-pre-wrap text-sm leading-7 text-[#555562]">{c.description||'More course details will be provided by the academic team.'}</p></section>
 <section id="admission" className={panel+' scroll-mt-24'}><h2 className="mb-4 text-xl font-semibold">Admission process</h2><ol className="space-y-4">{[['Sign in','Create or sign in to your EduCore account.'],['Submit your request','Send the course admission request using the application form.'],['Institution review','The institution reviews your application and confirms access separately.']].map(([title,desc],i)=><li key={title} className="flex gap-3"><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#eeebff] text-sm font-semibold text-[#5142c7]">{i+1}</span><div><h3 className="text-sm font-semibold">{title}</h3><p className="mt-1 text-sm leading-6 text-[#626271]">{desc}</p></div></li>)}</ol></section>
 <section id="faq" className={panel+' scroll-mt-24'}><h2 className="mb-3 text-xl font-semibold">Frequently asked questions</h2>{[['Does submitting a request enroll me?','No. Your request must be reviewed before course access can be granted.'],['Is a payment collected here?','No payment is created by submitting an admission request.'],['Where can I check my application?','Sign in and open My applications to review your application status.']].map(([question,answer])=><details key={question} className="border-b border-[#ececf0] py-4 last:border-0"><summary className="cursor-pointer text-sm font-medium">{question}</summary><p className="mt-3 text-sm leading-6 text-[#626271]">{answer}</p></details>)}</section>
 </div>
 <aside className={panel+' lg:sticky lg:top-24'} aria-label="Course application"><span className="mb-4 grid size-11 place-items-center rounded-lg bg-[#eeebff] text-[#5142c7]"><ClipboardList size={23}/></span><h2 className="text-xl font-semibold">Course access</h2><p className="mt-2 text-sm leading-6 text-[#626271]">Submit an admission request for review by the institution.</p><div className="my-5 flex gap-2 rounded-lg bg-[#f4f2ff] p-3 text-xs leading-5 text-[#5142a5]"><Info size={17} className="shrink-0"/><p>No payment or enrollment is created by submitting a request.</p></div>
 {user?<><form action={admissionAction}><input type="hidden" name="op" value="apply"/><input type="hidden" name="id" value={c.id}/><ActionButton className={primary} pending="Submitting…">Request admission <ArrowRight size={16}/></ActionButton></form><Link href="/admissions" className="mt-3 flex justify-center rounded-lg border border-[#dedee5] px-3 py-3 text-sm font-semibold text-[#5142c7]">My applications</Link></>:<Link className={primary} href="/auth">Log in or register <ArrowRight size={16}/></Link>}
 <p className="mt-5 flex items-center gap-2 text-xs text-[#626271]"><ShieldCheck size={17} className="text-[#237c55]"/> Institution-reviewed access</p><Link href="/help#access" className="mt-4 block text-sm font-medium text-[#5142c7]">How course access works →</Link></aside>
 </div></div></div></BoltShell>
}
