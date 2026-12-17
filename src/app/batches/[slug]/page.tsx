import {DemoBatchDetail} from '@/components/study/demo-batches';
import {demoBatches} from '@/lib/ui-demo';
import Link from 'next/link';
import {checkoutConfig} from '@/lib/payments/checkout';
import {beginPayment} from '@/app/account/payments/actions';
import {notFound} from 'next/navigation';
import {ArrowLeft,ArrowRight,BookOpen,CalendarDays,Clock,GraduationCap,Info,ShieldCheck} from 'lucide-react';
import {serverClient} from '@/lib/supabase/server';
import {BoltShell} from '@/components/bolt/shell';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
export const dynamic='force-dynamic';

function date(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)}
const panel='rounded-xl border border-[#e5e5eb] bg-white p-5 sm:p-6';
const primary='flex w-full items-center justify-center gap-2 rounded-lg bg-[#5142c7] px-4 py-3 text-sm font-semibold text-white hover:bg-[#4033aa] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5142c7]';

export default async function Batch({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{checkout?:string}>}){
  const {slug}=await params;
  if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length>100)notFound();
  const demo=demoBatches.find(b=>b.slug===slug);if(demo)return <DemoBatchDetail batch={demo} checkout={(await searchParams).checkout==='1'}/>;
  const s=await serverClient();
  const r=await s.from('ec_batch_listings').select('*').eq('slug',slug).eq('published',true).maybeSingle();
  if(r.error)throw Error('Batch details unavailable');
  if(!r.data)notFound();
  const b=r.data as BatchListing;
  const {data:{user}}=await s.auth.getUser();
  const now=new Date().toISOString();
  const enrolled=user?await s.from('ec_enrollments').select('batch_id').eq('user_id',user.id).eq('org_id',b.org_id).eq('batch_id',b.batch_id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).maybeSingle():null;
  const category=categories.find(c=>c.id===b.category)?.label||'EduCore';
  return <BoltShell>
    <div className="min-h-screen bg-[#f8f8fa] text-[#24242a]">
      <div className="mx-auto max-w-[1200px] px-4 py-6 sm:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#666674]"><Link href="/" className="hover:underline">Home</Link><span aria-hidden="true">/</span><Link href="/batches" className="hover:underline">Batches</Link><span aria-hidden="true">/</span><span aria-current="page">{b.title}</span></nav>
        <Link href="/batches" className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-[#5142c7]"><ArrowLeft size={16}/> All batches</Link>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            <section className="overflow-hidden rounded-xl border border-[#e5e5eb] bg-white">
              <div className="flex min-h-[210px] items-center justify-between gap-4 bg-[#eeebff] p-6 text-[#392d90] sm:p-9">
                <div className="min-w-0"><span className="inline-flex rounded-full bg-white px-3 py-1 text-xs font-semibold">{category}</span><h1 className="mt-3 break-words text-2xl font-bold leading-tight sm:text-4xl">{b.title}</h1><p className="mt-2 text-sm">EduCore learning programme</p></div>
                <GraduationCap size={72} strokeWidth={1.3} className="hidden shrink-0 sm:block" aria-hidden="true"/>
              </div>
              <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
                <div className="flex gap-3"><CalendarDays size={22} className="shrink-0 text-[#5142c7]"/><div><p className="text-xs text-[#666674]">Starts on</p><p className="font-semibold">{date(b.starts_on)}</p></div></div>
                <div className="flex gap-3"><Clock size={22} className="shrink-0 text-[#5142c7]"/><div><p className="text-xs text-[#666674]">Valid until</p><p className="font-semibold">{date(b.valid_until)}</p></div></div>
              </div>
            </section>
            <nav aria-label="Batch sections" className="flex flex-wrap gap-2 rounded-lg border border-[#e5e5eb] bg-white p-2 text-sm font-medium">{[['Overview','overview'],['Syllabus','syllabus'],['FAQs','faq']].map(([label,id])=><a key={id} href={'#'+id} className="rounded-md px-4 py-2 text-[#5142c7] hover:bg-[#eeebff]">{label}</a>)}</nav>
            <section id="overview" className={panel+' scroll-mt-24'}><h2 className="mb-4 text-xl font-semibold">About the batch</h2><p className="whitespace-pre-wrap text-sm leading-7 text-[#555562]">{b.description}</p></section>
            <section id="syllabus" className={panel+' scroll-mt-24'}><h2 className="mb-4 flex items-center gap-2 text-xl font-semibold"><BookOpen size={22} className="text-[#5142c7]"/> Syllabus</h2><p className="whitespace-pre-wrap text-sm leading-7 text-[#555562]">{b.syllabus||'The academic team has not published the syllabus yet.'}</p></section>
            <section id="faq" className={panel+' scroll-mt-24'}><h2 className="mb-3 text-xl font-semibold">Frequently asked questions</h2>
              {[['How do I join?','Contact the institution to confirm admission. Access is available after enrollment.'],['What is the batch validity?',date(b.starts_on)+' to '+date(b.valid_until)+'. Your individual enrollment dates determine access.'],['Can I pay online?',checkoutConfig()?.mode==='live'?'Eligible learners can pay securely after signing in.':'Online payment is not currently enabled for this batch. Contact the institution for admission information.']].map(([question,answer])=><details key={question} className="border-b border-[#ececf0] py-4 last:border-0"><summary className="cursor-pointer text-sm font-medium">{question}</summary><p className="mt-3 text-sm leading-6 text-[#626271]">{answer}</p></details>)}
            </section>
          </div>
          <aside className={panel+' lg:sticky lg:top-24'} aria-label="Enrollment and fees">
            <p className="text-sm font-medium text-[#666674]">Batch fee</p><p className="mt-1 text-3xl font-bold">{price(b.price_paise)}</p>
            <div className="my-5 space-y-3 border-y border-[#ececf0] py-4 text-sm"><p className="flex justify-between gap-3"><span className="text-[#626271]">Starts</span><strong>{date(b.starts_on)}</strong></p><p className="flex justify-between gap-3"><span className="text-[#626271]">Validity</span><strong>{date(b.valid_until)}</strong></p></div>
            {enrolled?.data?<><p className="mb-4 flex items-center gap-2 text-sm font-medium text-[#237c55]"><ShieldCheck size={18}/> Active enrollment</p><Link href={'/study/'+b.batch_id} className={primary}>Open classroom <ArrowRight size={16}/></Link></>:<><div className="mb-4 flex gap-2 rounded-lg bg-[#f4f2ff] p-3 text-xs leading-5 text-[#5142a5]"><Info size={17} className="shrink-0"/><p>{enrolled?.error?'Enrollment status could not be confirmed. Contact support.':checkoutConfig()?.mode==='live'?'Enrollment is activated only after provider-confirmed payment.':'Online payment is not enabled. Admission and enrollment must be confirmed by the institution.'}</p></div>{user&&checkoutConfig()&&!enrolled?.error&&<form action={beginPayment} className="mb-3"><input name="org" type="hidden" value={b.org_id}/><input name="kind" type="hidden" value="batch"/><input name="target" type="hidden" value={b.id}/><button className={primary}>{checkoutConfig()?.mode==='live'?'Pay & enroll':'Try sandbox checkout'}</button></form>}<Link href="/contact" className={primary}>Enquire about this batch <ArrowRight size={16}/></Link><Link href="/courses" className="mt-3 flex justify-center rounded-lg border border-[#dedee5] px-3 py-3 text-sm font-semibold text-[#5142c7]">Browse course applications</Link></>}
            <Link href="/help" className="mt-5 block text-center text-xs font-medium text-[#626271] hover:underline">Need help with enrollment?</Link>
          </aside>
        </div>
      </div>
    </div>
  </BoltShell>
}

