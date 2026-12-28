import Link from 'next/link';
import {checkoutConfig} from '@/lib/payments/checkout';
import {beginPayment} from '@/app/account/payments/actions';
import {notFound} from 'next/navigation';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,Clock,GraduationCap,Info,ShieldCheck,CheckCircle2,ClipboardList} from 'lucide-react';
import {serverClient} from '@/lib/supabase/server';
import {BoltShell} from '@/components/bolt/shell';
import {categories,price,type BatchListing} from '@/lib/academic/batch-catalog';
export const dynamic='force-dynamic';
function date(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?value:new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(d)}
export default async function Batch({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;
 if(!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)||slug.length>100)notFound();
 const s=await serverClient();
 const r=await s.from('ec_batch_listings').select('*').eq('slug',slug).eq('published',true).maybeSingle();
 if(r.error)throw Error('Batch details unavailable');
 if(!r.data)notFound();
 const b=r.data as BatchListing;
 const {data:{user}}=await s.auth.getUser();
 const now=new Date().toISOString();
 const enrolled=user?await s.from('ec_enrollments').select('batch_id').eq('user_id',user.id).eq('org_id',b.org_id).eq('batch_id',b.batch_id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).maybeSingle():null;
 const category=categories.find(c=>c.id===b.category)?.label||'EduCore';
 const hasCheckout=!!checkoutConfig();
 const checkoutMode=checkoutConfig()?.mode;
 return <BoltShell><main className="p1-public-page p1-detail-page p1-batch-detail">
  <div className="p1-public-inner">
   <nav className="p1-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/batches">Batches</Link><span>/</span><span aria-current="page">{b.title}</span></nav>
   <header className="p1-page-intro"><div><span className="p1-eyebrow">BATCH DETAILS</span><h1>Choose the right cohort for your schedule.</h1><p>Check the published dates, syllabus and fee. Your individual enrollment is verified separately by EduCore.</p></div><aside className="p1-intro-aside"><strong><ShieldCheck size={15}/> Verified access</strong><span>Only institution-confirmed enrollments unlock the classroom.</span></aside></header>
   <div className="p1-detail-grid">
    <div className="p1-detail-main">
     <section className="p1-batch-hero">
      <div className="p1-batch-hero-top"><span className="p1-batch-category">{category}</span><span className="p1-batch-published"><CheckCircle2 size={13}/> Published batch</span></div>
      <h2>{b.title}</h2>
      <p>{b.description||'The institution has not published a batch description yet. Contact the academic team for additional information.'}</p>
      <div className="p1-batch-facts">
       <div><span><CalendarDays size={15}/> START DATE</span><strong>{date(b.starts_on)}</strong></div>
       <div><span><Clock size={15}/> ACCESS VALID UNTIL</span><strong>{date(b.valid_until)}</strong></div>
       <div><span><GraduationCap size={15}/> PROGRAMME</span><strong>{category}</strong></div>
      </div>
     </section>
     <nav className="p1-detail-tabs" aria-label="Batch information"><a href="#overview">Overview</a><a href="#syllabus">Syllabus</a><a href="#faq">Questions</a></nav>
     <section id="overview" className="p1-detail-panel"><header><span className="p1-section-kicker">01 / COHORT INFORMATION</span><h2>About this batch</h2></header><div className="p1-detail-prose"><p>{b.description||'Batch information will be provided by the institution.'}</p></div></section>
     <section id="syllabus" className="p1-detail-panel"><header><span className="p1-section-kicker">02 / WHAT YOU WILL STUDY</span><h2><BookOpen size={19}/> Syllabus</h2></header>{b.syllabus?<div className="p1-detail-prose"><p>{b.syllabus}</p></div>:<p className="p1-detail-muted">The academic team has not published the syllabus yet.</p>}</section>
     <section id="faq" className="p1-detail-panel"><header><span className="p1-section-kicker">03 / ENROLMENT QUESTIONS</span><h2>Frequently asked questions</h2></header>
      {[['How do I join?','Contact the institution or submit an eligible checkout request. Classroom access is granted only after enrollment is confirmed.'],['What is the batch validity?',date(b.starts_on)+' to '+date(b.valid_until)+'. Your individual enrollment dates determine access.'],['Can I pay online?',checkoutMode==='live'?'Eligible learners can pay securely after signing in.':'Online payment is not currently enabled for this batch. Contact the institution for admission information.']].map(([question,answer])=><details className="p1-faq-row" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}
     </section>
    </div>
    <aside className="p1-detail-aside p1-batch-enrolment" aria-label="Enrollment and fees">
     <span className="p1-aside-icon"><GraduationCap size={22}/></span>
     <span className="p1-section-kicker">ENROLMENT</span>
     <p className="p1-fee-label">Batch fee</p><p className="p1-price">{price(b.price_paise)}</p>
     <div className="p1-fee-summary"><div><span>Starts</span><strong>{date(b.starts_on)}</strong></div><div><span>Validity</span><strong>{date(b.valid_until)}</strong></div></div>
     {enrolled?.data?<><p className="p1-active-enrolment"><ShieldCheck size={17}/> Active enrollment confirmed</p><Link href={'/study/'+b.batch_id} className="p1-primary">Open classroom <ArrowRight size={16}/></Link></>:<>
      <div className="p1-assurance-note"><Info size={17}/><span>{enrolled?.error?'Enrollment status could not be confirmed. Contact support.':checkoutMode==='live'?'Enrollment is activated only after provider-confirmed payment.':'Online payment is not enabled. Admission and enrollment must be confirmed by the institution.'}</span></div>
      {user&&hasCheckout&&!enrolled?.error&&<form action={beginPayment} className="p1-payment-form"><input name="org" type="hidden" value={b.org_id}/><input name="kind" type="hidden" value="batch"/><input name="target" type="hidden" value={b.id}/><button className="p1-primary">{checkoutMode==='live'?'Pay & enrol':'Try sandbox checkout'} <ArrowRight size={16}/></button></form>}
      <Link href="/contact" className="p1-secondary">Enquire about this batch <ArrowUpRight size={14}/></Link>
      <Link href="/courses" className="p1-tertiary">Explore course applications</Link>
     </>}
     <Link href="/help" className="p1-help-link">Need help with enrolment? <ArrowRight size={13}/></Link>
    </aside>
   </div>
  </div>
 </main></BoltShell>;
}
