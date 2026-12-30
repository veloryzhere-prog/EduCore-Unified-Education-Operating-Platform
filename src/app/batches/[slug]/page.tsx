import {FavoriteButton} from '@/features/student/favorites/button';
import {favoriteIds} from '@/features/student/favorites/data';
import Link from 'next/link';
import {checkoutConfig} from '@/lib/payments/checkout';
import {beginPayment} from '@/app/account/payments/actions';
import {notFound} from 'next/navigation';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,Clock,GraduationCap,Info,ShieldCheck,CheckCircle2,ClipboardList} from 'lucide-react';
import {serverClient} from '@/lib/supabase/server';
import {BoltShell} from '@/components/bolt/shell';
import {PublicCatalogueFrame} from '@/components/public/catalogue-frame';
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
 const saved=user?await favoriteIds('batch'):null;
 const now=new Date().toISOString();
 const enrolled=user?await s.from('ec_enrollments').select('batch_id').eq('user_id',user.id).eq('org_id',b.org_id).eq('batch_id',b.batch_id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now).maybeSingle():null;
 const category=categories.find(c=>c.id===b.category)?.label||'EduCore';
 const hasCheckout=!!checkoutConfig();
 const checkoutMode=checkoutConfig()?.mode;
 const content=<div className="ec-v2-detail-page ec-v2-batch-detail-page">
  <div className="ec-v2-public-breadcrumb"><Link href="/">HOME</Link><span>/</span><Link href="/batches">BATCHES</Link><span>/</span><span>{b.title.toUpperCase()}</span></div>
  <header className="ec-v2-detail-intro"><div><span className="ec-v2-eyebrow">COHORT OVERVIEW / {category.toUpperCase()}</span><h1>A stronger routine.<br/><em>A shared schedule.</em></h1><p>Check the published dates, syllabus and fee. Your individual enrolment is verified separately by the institution.</p></div><div className="ec-v2-detail-stamp"><ShieldCheck size={20}/><strong>Verified access</strong><span>Only institution-confirmed enrolments unlock the classroom.</span></div></header>
  <div className="ec-v2-detail-layout">
   <section className="ec-v2-detail-main" aria-label="Batch details">
    <section className="ec-v2-cohort-banner"><div className="ec-v2-cohort-top"><span>{category.toUpperCase()}</span><span><i/> PUBLISHED COHORT</span></div><div className="ec-v2-cohort-symbol"><GraduationCap size={32}/></div><h2>{b.title}</h2>{user&&<FavoriteButton kind="batch" id={b.id} saved={saved?.includes(b.id)??false} disabled={saved===null} label={b.title}/>}<p>{b.description||'The institution has not published a batch description yet. Contact the academic team for additional information.'}</p><div className="ec-v2-cohort-facts"><div><CalendarDays size={16}/><span>START DATE</span><strong>{date(b.starts_on)}</strong></div><div><Clock size={16}/><span>VALID UNTIL</span><strong>{date(b.valid_until)}</strong></div><div><BookOpen size={16}/><span>PROGRAMME</span><strong>{category}</strong></div></div></section>
    <nav className="ec-v2-detail-tabs" aria-label="Batch information"><a href="#overview">Overview</a><a href="#syllabus">Syllabus</a><a href="#faq">Questions</a></nav>
    <section className="ec-v2-detail-section" id="overview"><header><span>01 / COHORT INFORMATION</span><h2>About this batch</h2></header><p>{b.description||'Batch information will be provided by the institution.'}</p></section>
    <section className="ec-v2-detail-section" id="syllabus"><header><span>02 / WHAT YOU WILL STUDY</span><h2>Syllabus</h2></header>{b.syllabus?<p>{b.syllabus}</p>:<p className="ec-v2-muted-block">The academic team has not published the syllabus yet.</p>}</section>
    <section className="ec-v2-detail-section" id="faq"><header><span>03 / ENROLMENT QUESTIONS</span><h2>Common questions</h2></header>{[['How do I join?','Contact the institution or submit an eligible checkout request. Classroom access is granted only after enrolment is confirmed.'],['What is the batch validity?',date(b.starts_on)+' to '+date(b.valid_until)+'. Your individual enrolment dates determine access.'],['Can I pay online?',checkoutMode==='live'?'Eligible learners can pay securely after signing in.':'Online payment is not currently enabled for this batch. Contact the institution for admission information.']].map(([question,answer])=><details className="ec-v2-faq" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</section>
   </section>
   <aside className="ec-v2-enrolment-aside"><span className="ec-v2-eyebrow">ENROLMENT / YOUR NEXT STEP</span><span className="ec-v2-admission-icon"><GraduationCap size={22}/></span><p className="ec-v2-fee-label">BATCH FEE</p><strong className="ec-v2-fee">{price(b.price_paise)}</strong><div className="ec-v2-fee-lines"><div><span>Starts</span><strong>{date(b.starts_on)}</strong></div><div><span>Validity</span><strong>{date(b.valid_until)}</strong></div></div>
    {enrolled?.data?<><p className="ec-v2-active-access"><CheckCircle2 size={17}/> Active enrolment confirmed</p><Link href={'/study/'+b.batch_id} className="ec-v2-button ec-v2-button-dark">Open classroom <ArrowRight size={16}/></Link></>:<>
     <div className="ec-v2-notice"><Info size={17}/><span>{enrolled?.error?'Enrolment status could not be confirmed. Contact support.':checkoutMode==='live'?'Enrolment is activated only after provider-confirmed payment.':'Online payment is not enabled. Admission and enrolment must be confirmed by the institution.'}</span></div>
     {user&&hasCheckout&&!enrolled?.error&&<form action={beginPayment} className="ec-v2-payment-form"><input name="org" type="hidden" value={b.org_id}/><input name="kind" type="hidden" value="batch"/><input name="target" type="hidden" value={b.id}/><button className="ec-v2-button ec-v2-button-dark">{checkoutMode==='live'?'Pay & enrol':'Try sandbox checkout'} <ArrowRight size={16}/></button></form>}
     <Link href="/contact" className="ec-v2-secondary-button">Enquire about this batch <ArrowUpRight size={15}/></Link>
     <Link href="/courses" className="ec-v2-text-button">Explore course applications</Link>
    </>}
    <Link href="/help" className="ec-v2-aside-link">Need help with enrolment? <ArrowUpRight size={14}/></Link>
   </aside>
  </div>
 </div>;
 return user?<BoltShell active="batches">{content}</BoltShell>:<PublicCatalogueFrame>{content}</PublicCatalogueFrame>;
}