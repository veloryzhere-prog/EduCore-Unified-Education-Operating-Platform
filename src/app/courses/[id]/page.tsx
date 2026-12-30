import {FavoriteButton} from '@/features/student/favorites/button';
import {favoriteIds} from '@/features/student/favorites/data';
import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,GraduationCap,ShieldCheck,Info,ClipboardList,CheckCircle2} from 'lucide-react';
import {admissionAction} from '@/app/admissions/actions';
import {ActionButton} from '@/components/academic/action-button';
import {notFound} from 'next/navigation';
import {PublicCatalogueFrame} from '@/components/public/catalogue-frame';
import {serverClient} from '@/lib/supabase/server';
import {goalName} from '@/lib/consumer/goals';
import {uiSession} from '@/lib/ui-session';
import {StudyFrame} from '@/components/study/studio';
export const dynamic='force-dynamic';
export default async function Course({params}:{params:Promise<{id:string}>}){
 const {id}=await params;
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))notFound();
 const s=await serverClient();
 const r=await s.from('ec_catalog_listings').select('id,title,description,goal').eq('published',true).eq('id',id).maybeSingle();
 if(r.error)throw Error('Course details unavailable');
 if(!r.data)notFound();
 const c=r.data;
 const [{data:{user}},session]=await Promise.all([s.auth.getUser(),uiSession()]);
 const saved=user?await favoriteIds('course'):null;
 const steps=[
  {title:'Sign in to your EduCore account',detail:'Your request is attached to your signed-in account.'},
  {title:'Submit an admission request',detail:'The institution receives your request for review.'},
  {title:'Wait for an institution decision',detail:'Course access is granted only after the institution confirms eligibility.'}
 ];
 const content=<div className="ec-campusly-page ec-course-detail ec-v2-detail-page ec-desk-learn">
  <div className="ec-v2-public-breadcrumb"><Link href="/">HOME</Link><span>/</span><Link href="/courses">COURSES</Link><span>/</span><span>{c.title.toUpperCase()}</span></div>
  <header className="ec-v2-detail-intro"><div><span className="ec-v2-eyebrow">PROGRAMME OVERVIEW / {goalName(c.goal).toUpperCase()}</span><h1>A clear path<br/><em>starts with context.</em></h1><p>Review the published information, understand the admission process and decide whether this programme fits your next milestone.</p></div><div className="ec-v2-detail-stamp"><ShieldCheck size={20}/><strong>Institution reviewed</strong><span>Admission and classroom access are confirmed by the institution.</span></div></header>
  <div className="ec-v2-detail-layout">
   <section className="ec-v2-detail-main" aria-label="Course details">
    <section className="ec-v2-programme-banner"><span>EDUCORE / PUBLISHED PROGRAMME</span><div className="ec-v2-programme-mark"><GraduationCap size={34}/></div><small>{goalName(c.goal)}</small><h2>{c.title}</h2>{user&&<FavoriteButton kind="course" id={c.id} saved={saved?.includes(c.id)??false} disabled={saved===null} label={c.title}/>}<p>{c.description||'The academic team has not published a course description yet. Contact the institution for the current programme outline.'}</p><div className="ec-v2-programme-foot"><span><CheckCircle2 size={14}/> Published listing</span><span><ShieldCheck size={14}/> Institution reviewed</span><span><BookOpen size={14}/> Programme details</span></div></section>
    <section className="ec-v2-detail-section" id="overview"><header><span>01 / COURSE INFORMATION</span><h2>About this course</h2></header><p>{c.description||'More course details will be provided by the academic team.'}</p></section>
    <section className="ec-v2-detail-section" id="admission"><header><span>02 / WHAT HAPPENS NEXT</span><h2>The admission process</h2><p>Three clear steps from your request to an institution decision.</p></header><ol className="ec-v2-admission-list">{steps.map((step,index)=><li key={step.title}><span>{String(index+1).padStart(2,'0')}</span><div><strong>{step.title}</strong><p>{step.detail}</p></div><ArrowUpRight size={16}/></li>)}</ol></section>
    <section className="ec-v2-detail-section" id="faq"><header><span>03 / CLARITY FIRST</span><h2>Common questions</h2></header>{[['Does submitting a request enrol me?','No. Your request must be reviewed before course access can be granted.'],['Is payment collected here?','No payment is created by submitting an admission request.'],['Where can I check my application?','Sign in and open My applications to review your application status.']].map(([question,answer])=><details className="ec-v2-faq" key={question}><summary>{question}<span>+</span></summary><p>{answer}</p></details>)}</section>
   </section>
   <aside className="ec-v2-admission-aside"><span className="ec-v2-eyebrow">YOUR NEXT STEP / APPLY</span><span className="ec-v2-admission-icon"><ClipboardList size={22}/></span><h2>Request course admission.</h2><p>Send a request to the institution. You can track its status from your applications page.</p><div className="ec-v2-notice"><Info size={17}/><span>No payment or enrolment is created by submitting this request.</span></div>{user?<><form action={admissionAction}><input type="hidden" name="op" value="apply"/><input type="hidden" name="id" value={c.id}/><ActionButton className="ec-v2-button ec-v2-button-dark" pending="Submitting request…">Request admission <ArrowRight size={16}/></ActionButton></form><Link href="/admissions" className="ec-v2-secondary-button">View my applications <ArrowUpRight size={15}/></Link></>:<Link className="ec-v2-button ec-v2-button-dark" href={"/auth?next="+encodeURIComponent("/courses/"+id)} data-auth-modal="true">Sign in to apply <ArrowRight size={16}/></Link>}<small className="ec-v2-assurance"><ShieldCheck size={14}/> Access is granted only after institution approval.</small><Link href="/help#access" className="ec-v2-aside-link">How course access works <ArrowUpRight size={14}/></Link></aside>
  </div>
 </div>;
 return session.signedIn?<StudyFrame email={session.email||undefined} active="courses">{content}</StudyFrame>:<PublicCatalogueFrame>{content}</PublicCatalogueFrame>;
}