import Link from 'next/link';
import {ArrowRight,BookOpen,GraduationCap,ShieldCheck,Info,ClipboardList,CheckCircle2} from 'lucide-react';
import {admissionAction} from '@/app/admissions/actions';
import {ActionButton} from '@/components/academic/action-button';
import {notFound} from 'next/navigation';
import {BoltShell} from '@/components/bolt/shell';
import {serverClient} from '@/lib/supabase/server';
import {goalName} from '@/lib/consumer/goals';
export const dynamic='force-dynamic';
export default async function Course({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))notFound();
 const s=await serverClient();
 const r=await s.from('ec_catalog_listings').select('id,title,description,goal').eq('published',true).eq('id',id).maybeSingle();
 if(r.error)throw Error('Course details unavailable');
 if(!r.data)notFound();
 const c=r.data;
 const {data:{user}}=await s.auth.getUser();
 const steps=[
  {title:'Sign in to your EduCore account',detail:'Your request is attached to your signed-in account.'},
  {title:'Submit an admission request',detail:'The institution receives your request for review.'},
  {title:'Wait for an institution decision',detail:'Course access is granted only after the institution confirms eligibility.'}
 ];
 return <BoltShell><main className="p1-public-page p1-detail-page p1-course-detail">
  <div className="p1-public-inner">
   <nav className="p1-breadcrumbs" aria-label="Breadcrumb"><Link href="/">Home</Link><span>/</span><Link href="/courses">Courses</Link><span>/</span><span aria-current="page">{c.title}</span></nav>
   <header className="p1-page-intro"><div><span className="p1-eyebrow">PROGRAMME OVERVIEW</span><h1>Understand the course before you apply.</h1><p>Review the published information and follow the institution’s admission process. Submitting a request does not automatically enrol you.</p></div><aside className="p1-intro-aside"><strong><ShieldCheck size={15}/> Institution reviewed</strong><span>Course access is confirmed by the institution—not by this page.</span></aside></header>
   <div className="p1-detail-grid">
    <div className="p1-detail-main">
     <section className="p1-programme-hero">
      <div className="p1-programme-symbol"><GraduationCap size={30}/></div>
      <span className="p1-programme-kicker">{goalName(c.goal)} <span aria-hidden="true">/</span> PUBLISHED PROGRAMME</span>
      <h2>{c.title}</h2>
      <p>{c.description||'The academic team has not published a course description yet. Contact the institution for the current programme outline.'}</p>
      <div className="p1-programme-facts"><span><CheckCircle2 size={14}/> Published listing</span><span><ShieldCheck size={14}/> Reviewed admission</span></div>
     </section>
     <nav className="p1-detail-tabs" aria-label="Course information"><a href="#overview">Overview</a><a href="#admission">Admission process</a><a href="#faq">Questions</a></nav>
     <section id="overview" className="p1-detail-panel">
      <header><span className="p1-section-kicker">01 / COURSE INFORMATION</span><h2>About this course</h2></header>
      <div className="p1-detail-prose"><p>{c.description||'More course details will be provided by the academic team.'}</p></div>
     </section>
     <section id="admission" className="p1-detail-panel">
      <header><span className="p1-section-kicker">02 / WHAT HAPPENS NEXT</span><h2>Admission process</h2><p>Three clear steps from request to institution confirmation.</p></header>
      <ol className="p1-admission-steps">{steps.map((step,index)=><li key={step.title}><span className="p1-step-number">{String(index+1).padStart(2,'0')}</span><div><strong>{step.title}</strong><p>{step.detail}</p></div></li>)}</ol>
     </section>
     <section id="faq" className="p1-detail-panel">
      <header><span className="p1-section-kicker">03 / CLARITY FIRST</span><h2>Frequently asked questions</h2></header>
      {[['Does submitting a request enrol me?','No. Your request must be reviewed before course access can be granted.'],['Is payment collected here?','No payment is created by submitting an admission request.'],['Where can I check my application?','Sign in and open My applications to review your application status.']].map(([question,answer])=><details className="p1-faq-row" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}
     </section>
    </div>
    <aside className="p1-detail-aside p1-course-apply" aria-label="Course application">
     <span className="p1-aside-icon"><ClipboardList size={22}/></span>
     <span className="p1-section-kicker">YOUR NEXT STEP</span>
     <h2>Request course admission</h2>
     <p>Send a request to the institution. You can track its status from your applications page.</p>
     <div className="p1-assurance-note"><Info size={17}/><span>No payment or enrolment is created by submitting this request.</span></div>
     {user?<><form action={admissionAction}><input type="hidden" name="op" value="apply"/><input type="hidden" name="id" value={c.id}/><ActionButton className="p1-primary" pending="Submitting request…">Request admission <ArrowRight size={16}/></ActionButton></form><Link href="/admissions" className="p1-secondary">View my applications</Link></>:<Link className="p1-primary" href="/auth">Sign in to apply <ArrowRight size={16}/></Link>}
     <p className="p1-aside-footnote"><ShieldCheck size={15}/> Access is granted only after institution approval.</p>
     <Link href="/help#access" className="p1-help-link">How course access works <ArrowRight size={13}/></Link>
    </aside>
   </div>
  </div>
 </main></BoltShell>;
}
