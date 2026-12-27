import {studentHomeData} from '@/lib/student-home-data';
import {AccountLearning,EnrolledBatches} from './account-learning';
import {scopedLink} from '@/lib/os-registry.mjs';
import {RecentLecture} from './lecture-experience';
import Link from 'next/link';
import {ArrowRight,GraduationCap,Video,Headphones,ChevronRight,BookOpen,CalendarDays,ClipboardList} from 'lucide-react';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';
export async function StudentHome({active,query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string}}){
 const session=await uiSession();
 const data=await studentHomeData();
 const batches=data?.batches||[];
 const classes=data?.classes||[];
 const unavailable=!data||data.unavailable;
 return <StudyFrame email={session.email} active={active} fullNavigation roleLinks={data?.roleLinks}>
  {active==='study'?<>
   <header className="ec-workspace-page-heading"><span>YOUR STUDY SPACE</span><h1>Study</h1><p>Choose a course, continue a lesson or practise a topic.</p></header>
   {batches.length?<div className="ec-study-banner ec-study-banner-v2"><div><small>YOUR LEARNING BATCH</small><h1>{batches[0].title}</h1><p>Continue your enrolled course.</p></div><Link className="ec-batch-switch" href={scopedLink('/learning',batches[0].org_id,batches[0].id)}>Open batch <ChevronRight size={16}/></Link></div>:<div className="ec-surface"><h2>{unavailable?'Your learning information is unavailable':'No active batch yet'}</h2><p>{unavailable?'We could not load your enrolled learning information. Please refresh or contact support.':'Your institution-assigned batches will appear here after your enrollment is activated.'}</p><Link className="ec-outline" href="/batches">Browse published programmes</Link></div>}
  </>:<>
   <header className="ec-workspace-page-heading"><div><span>YOUR LEARNING SPACE</span><h1>Welcome back.</h1><p>Pick up where you left off.</p></div><Link href="/study" className="ec-action">Go to Study <ArrowRight size={16}/></Link></header>
   <section className="ec-student-section"><h2>Quick access</h2><div className="ec-offerings">{[{name:'My Batches',href:'/my-batches',Icon:GraduationCap},{name:'Classes',href:'/lectures',Icon:Video},{name:'Test series',href:'/tests',Icon:ClipboardList},{name:'Library',href:'/library',Icon:BookOpen}].map(({name,href,Icon})=><Link key={href} href={href}><span className="ec-offering-icon"><Icon size={21}/></span>{name}<ChevronRight size={15}/></Link>)}</div></section>
  </>}
  {data&&<><EnrolledBatches data={data}/><section className="ec-student-section"><Link className="ec-outline" href="/batches">Explore published institution batches</Link> <Link className="ec-outline" href="/account/payments">Payment history</Link></section></>}
  <section className="ec-student-section"><div className="ec-section-heading"><h2>{active==='study'?'Continue Learning':'Recently opened'}</h2><Link href="/lectures">All classes <ArrowRight size={15}/></Link></div><RecentLecture/>{!batches.length&&<p className="ec-section-subtitle">Your enrolled lessons and class materials will appear here when assigned.</p>}</section>
  <section className="ec-student-section"><div className="ec-section-heading"><h2>Upcoming classes ({classes.length})</h2>{batches.length>0&&<Link href={scopedLink('/classes',batches[0].org_id,batches[0].id)}>View all <ArrowRight size={15}/></Link>}</div>
   {classes.length?<div className="ec-event-grid">{classes.slice(0,4).map(c=><article className="ec-event-card" key={c.id}><div className="ec-event-icon"><CalendarDays size={24}/></div><div><small>{new Date(c.starts_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})} IST</small><h3>{c.title}</h3><p>{batches.find(b=>b.id===c.batch_id)?.title}</p><Link href={scopedLink('/classes',c.org_id,c.batch_id)}>View class <ChevronRight size={14}/></Link></div></article>)}</div>:<div className="ec-surface"><p>{unavailable?'Class schedule could not be loaded. Please try again.':'No upcoming classes have been assigned to your active batches.'}</p></div>}
  </section>
  {active==='home'&&<section className="ec-student-section ec-surface"><h2>Find your next programme</h2><p>Browse institution-published courses and batches. Enrolment is activated by your institution.</p><Link className="ec-outline" href="/batches">Explore published programmes <ArrowRight size={15}/></Link></section>}
  {data&&<AccountLearning data={data} notice={query.notice} study={query.study}/>}
  <section className="ec-student-section"><Link className="ec-support-link" href="/help"><Headphones size={20}/> Need help? Visit the Help Centre <ChevronRight size={17}/></Link></section>
 </StudyFrame>;
}
