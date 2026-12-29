import Link from 'next/link';
import {activityMetrics,selectedCourse,scopedUpcomingClasses,priorityTasks,indiaDate,dueLabel} from '@/lib/study/planning.mjs';
import {ArrowRight,BookOpen,CalendarDays,ClipboardList,GraduationCap,Target,NotebookPen,Video,ChevronRight} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';
import type {FreeResourceData} from '@/features/student/free-resources/data';
import {accountSourceReady} from '@/lib/study/account-state.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {connectDate} from '@/features/student/connect/contracts.mjs';
import {AccountEmpty,AccountHeading} from '@/features/student/account/views';

const shortcuts=[
 {title:'Library',href:'/library',Icon:BookOpen,tone:'mint'},
 {title:'Practice',href:'/practice',Icon:Target,tone:'yellow'},
 {title:'My notes',href:'/my-notes',Icon:NotebookPen,tone:'pink'},
 {title:'Lectures',href:'/video-lectures',Icon:Video,tone:'blue'}
] as const;

/** A compact starting point, not a second copy of the learning, planner or reports pages. */
export function ClassDashboard({data,resources,query={}}:{data:StudentData|null;resources:FreeResourceData;query?:{org?:string;batch?:string;month?:string}}){
 const level=resources.preferredClass,batch=resources.batches.find(b=>b.class_level===level),enrolled=!!batch&&resources.enrolledIds.includes(batch.id);
 const root='/my-batches/free-resources'+(level?'?class='+level:'');
 const first=data?.displayName.trim().split(/\s+/)[0]||'';
 const coursesReady=accountSourceReady(data,'courses'),classesReady=accountSourceReady(data,'classes'),tasksReady=accountSourceReady(data,'tasks');
 const {batch:course,invalidScope}=selectedCourse(data?.batches||[],query);
 const classes=scopedUpcomingClasses(data?.classes||[],course).filter(c=>Date.parse(c.ends_at)>Date.now());
 const nextClass=classes[0],today=indiaDate(new Date()),tasks=priorityTasks(data?.tasks||[],today),nextTask=tasks[0];
 const progressReady=accountSourceReady(data,'progress');
 const metrics=activityMetrics(data?.completedActivity||[]);
 const classHref=nextClass?scopedLink('/classes',nextClass.org_id,nextClass.batch_id):course?scopedLink('/classes',course.org_id,course.id):'/classes';
 const courseHref=course?scopedLink('/learning',course.org_id,course.id):'/my-batches';
 return <div className="ec-home-lite" data-ec-overview="class-first" data-dashboard-layout="compact">
  <header className="ec-home-greeting">
   <h1>{first?'Hi, '+first+'!':'Welcome to EduCore.'}</h1>
   <Link className="ec-home-class" href="/profile"><GraduationCap aria-hidden="true" size={17}/>{level?'Class '+level:'Choose class'}<ChevronRight aria-hidden="true" size={16}/></Link>
  </header>
  <section className="ec-home-feature" aria-labelledby="ec-home-resource-title">
   <div className="ec-home-feature-copy">
    <span className="ec-home-free-label">₹0 · No payment required</span>
    <h2 id="ec-home-resource-title">{level?'Free Resource':'Choose your class'}</h2>
    <p>{resources.unavailable?'Class resources are temporarily unavailable.':!level?'Find the study material for your class.':!batch?'Your class batch is not currently available.':enrolled?'Notes, solutions and practice for Class '+level+'.':'Enroll free to access published study material.'}</p>
    <Link className="ec-home-primary" href={level?root:'/profile'}>{level?(enrolled?'Open free batch':'Explore free resources'):'Select class'}<ArrowRight aria-hidden="true" size={18}/></Link>
   </div>
   <img className="ec-home-illustration" src="/brand/educore-learning-hero.webp" alt="" width={1200} height={800}/>
  </section>
  <nav className="ec-home-shortcuts" aria-label="Quick study tools">
   {shortcuts.map(({title,href,Icon,tone})=><Link href={href} key={href}><span data-tone={tone}><Icon size={22} strokeWidth={1.8} aria-hidden="true"/></span><strong>{title}</strong><ChevronRight aria-hidden="true" className="ec-home-shortcut-arrow" size={15}/></Link>)}
  </nav>
  <section className="ec-home-agenda" aria-labelledby="ec-home-agenda-title">
   <div className="ec-home-section-head"><h2 id="ec-home-agenda-title">Your agenda</h2><Link href="/calendar">Calendar <ArrowRight aria-hidden="true" size={15}/></Link></div>
   <div className="ec-home-agenda-row">
    <span className="ec-home-row-icon"><CalendarDays size={20} aria-hidden="true"/></span>
    <div><h3>Next class</h3>{!classesReady?<p role="status">Class schedule unavailable.</p>:invalidScope?<p role="status">Requested course unavailable.</p>:nextClass?<><strong>{nextClass.title}</strong><p>{connectDate(nextClass.starts_at)}</p></>:<p>No upcoming published classes.</p>}</div>
    <Link href={classHref}>Schedule <ChevronRight aria-hidden="true" size={16}/></Link>
   </div>
   <div className="ec-home-agenda-row">
    <span className="ec-home-row-icon"><ClipboardList size={20} aria-hidden="true"/></span>
    <div><h3>Study tasks{tasksReady&&tasks.length>0?' · '+tasks.length:''}</h3>{!tasksReady?<p role="status">Study tasks unavailable.</p>:nextTask?<><strong>{nextTask.title}</strong><p>{dueLabel(nextTask,today)}</p></>:<p>Nothing to do yet.</p>}</div>
    <Link href="/study">Planner <ChevronRight aria-hidden="true" size={16}/></Link>
   </div>
   <div className="ec-home-agenda-row">
    <span className="ec-home-row-icon"><GraduationCap size={20} aria-hidden="true"/></span>
    <div><h3>My batches</h3>{!coursesReady?<p role="status">Course records unavailable.</p>:invalidScope?<p role="status">Requested course unavailable.</p>:course?<strong>{course.title}</strong>:<p>No active institution courses yet.</p>}</div>
    <Link href={courseHref}>{course?'Continue':'My batches'} <ChevronRight aria-hidden="true" size={16}/></Link>
   </div>
  </section>
  <div className="ec-home-footer">{progressReady&&metrics.lessonsThisWeek>0&&<p>{metrics.lessonsThisWeek} {metrics.lessonsThisWeek===1?'lesson':'lessons'} completed this week</p>}<Link href="/progress">View progress <ArrowRight aria-hidden="true" size={15}/></Link></div>
 </div>
}

export function IndependentScope({title}:{title:string}){return <div className="ec-play-page"><AccountHeading title={title} copy="Institution-published content is available only with authorized course access."/><AccountEmpty title="No institution workspace selected" copy="Join an authorized course to see its academic content, or explore Free Resources for your learning class." href="/my-batches/free-resources" label="Explore Free Resources"/><div className="ec7-actions"><Link className="ec7-outline" href="/my-batches">My courses</Link><Link className="ec7-outline" href="/home">Dashboard</Link></div></div>}
