import Link from 'next/link';
import {activityMetrics,selectedCourse,scopedUpcomingClasses} from '@/lib/study/planning.mjs';
import {ArrowRight,BookOpen,CalendarDays,ClipboardList,GraduationCap,Target,NotebookPen,Video} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';
import type {FreeResourceData} from '@/features/student/free-resources/data';
import {accountSourceReady} from '@/lib/study/account-state.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {connectDate} from '@/features/student/connect/contracts.mjs';
import {AccountEmpty,AccountHeading} from '@/features/student/account/views';
const shortcuts=[
 {title:'Explore library',href:'/library',Icon:BookOpen,tone:'mint',copy:'Notes and chapter resources'},
 {title:'Question practice',href:'/practice',Icon:Target,tone:'yellow',copy:'Find exercises and tests'},
 {title:'My notebook',href:'/my-notes',Icon:NotebookPen,tone:'pink',copy:'Keep your own study notes'},
 {title:'Recorded lessons',href:'/video-lectures',Icon:Video,tone:'blue',copy:'Find published lectures'}
] as const;
export function ClassDashboard({data,resources,query={}}:{data:StudentData|null;resources:FreeResourceData;query?:{org?:string;batch?:string;month?:string}}){
 const level=resources.preferredClass,batch=resources.batches.find(b=>b.class_level===level),enrolled=!!batch&&resources.enrolledIds.includes(batch.id);
 const root='/my-batches/free-resources'+(level?'?class='+level:'');
 const first=data?.displayName.trim().split(/\s+/)[0]||'';
 const coursesReady=accountSourceReady(data,'courses'),classesReady=accountSourceReady(data,'classes'),tasksReady=accountSourceReady(data,'tasks');
 const {batch:course,invalidScope}=selectedCourse(data?.batches||[],query);
 const classes=scopedUpcomingClasses(data?.classes||[],course);
 const progressReady=accountSourceReady(data,'progress');
 const metrics=activityMetrics(data?.completedActivity||[]);
 const openTasks=(data?.tasks||[]).filter(t=>!t.done);
 return <div className="ec-play-page ec-play-dashboard" data-ec-overview="class-first">
  <header className="ec-play-welcome">
   <div><p className="ec-play-date">{new Intl.DateTimeFormat('en-IN',{weekday:'long',day:'numeric',month:'long',timeZone:'Asia/Kolkata'}).format(new Date())}</p><h1>{first?'Hi, '+first+'!':'Your study space.'}</h1><p>What would you like to learn today?</p></div>
   <Link className="ec-play-class" href="/profile"><GraduationCap size={20}/>{level?'Class '+level:'Choose class'}<ArrowRight size={16}/></Link>
  </header>
  <div className="ec-play-dashboard-top">
   <section className="ec-play-feature" data-tone="yellow">
    <div className="ec-play-feature-copy"><span className="ec-play-pill">₹0 · Free Resource</span><h2>{level?'Learn at your pace.':'Find your class.'}</h2><p>{resources.unavailable?'Class resources are temporarily unavailable.':!level?'Choose your class to find the right study material.':!batch?'The class batch is not currently available.':enrolled?'Your Class '+level+' batch is ready. Find the published material in your resource sections.':'Join the Class '+level+' Free Resource batch. No payment required.'}</p><Link className="ec-play-button dark" href={level?root:'/profile'}>{level?(enrolled?'Open free batch':'Explore free resources'):'Choose class'}<ArrowRight size={19}/></Link></div>
    <img className="ec-play-hero-image" src="/brand/educore-learning-hero.webp" alt="" width={1200} height={800}/>
   </section>
   <section className="ec-play-panel ec-play-agenda"><div className="ec-play-section-title"><h2>Your agenda</h2><CalendarDays size={23} aria-hidden="true"/></div><div className="ec-play-agenda-total"><strong>{tasksReady?openTasks.length:'—'}</strong><span>Open study tasks</span></div>
    {!tasksReady?<p role="status">Study tasks unavailable.</p>:openTasks.length? <ul>{openTasks.slice(0,3).map(t=><li key={t.id}><span className="ec-play-task-dot"/><div><strong>{t.title}</strong><p>{t.due_on?'Due '+t.due_on:'No due date'}</p></div></li>)}</ul>:<p>No open tasks in your recent planner records.</p>}
    <Link className="ec-play-button outline" href="/study">Open planner <ArrowRight size={17}/></Link>
   </section>
  </div>
  <section><div className="ec-play-section-title"><h2>Study your way</h2><Link href="/learn">All learning tools <ArrowRight size={16}/></Link></div><div className="ec-play-shortcuts">{shortcuts.map(({title,href,Icon,tone,copy})=><Link key={href} href={href} className="ec-play-shortcut" data-tone={tone}><Icon size={36} strokeWidth={1.8} aria-hidden="true"/><div><h3>{title}</h3><p>{copy}</p></div><ArrowRight className="ec-play-tile-arrow" size={20} aria-hidden="true"/></Link>)}</div></section>
  <div className="ec-play-dashboard-bottom">
   <section className="ec-play-panel"><div className="ec-play-section-title"><h2>Upcoming classes</h2><Link href="/classes">Schedule <ArrowRight size={16}/></Link></div>{!classesReady?<p role="status">Class schedule unavailable.</p>:invalidScope?<p role="status">Requested course unavailable.</p>:classes.length?<div className="ec-play-rows">{classes.slice(0,4).map(c=><Link key={c.id} className="ec-play-row" href={scopedLink('/classes',c.org_id,c.batch_id)}><span data-tone="lavender"><CalendarDays size={21}/></span><div><h3>{c.title}</h3><p>{connectDate(c.starts_at)}</p></div><ArrowRight size={18}/></Link>)}</div>:<div className="ec-play-empty"><CalendarDays size={28}/><p>No upcoming published classes.</p><Link href="/calendar">Open calendar <ArrowRight size={16}/></Link></div>}</section>
   <section className="ec-play-panel"><div className="ec-play-section-title"><h2>My courses</h2><Link href="/my-batches">View all <ArrowRight size={16}/></Link></div>{!coursesReady?<p role="status">Course records unavailable.</p>:data?.batches.length?<div className="ec-play-rows">{data.batches.slice(0,4).map(b=><Link className="ec-play-row" href={scopedLink('/learning',b.org_id,b.id)} key={b.org_id+':'+b.id}><span data-tone="coral"><GraduationCap size={23}/></span><div><h3>{b.title}</h3><p>Continue course</p></div><ArrowRight size={18}/></Link>)}</div>:<div className="ec-play-empty"><BookOpen size={28}/><p>No active institution courses yet.</p><Link href="/courses">Browse courses <ArrowRight size={16}/></Link></div>}<Link className="ec-play-button outline" href="/progress"><ClipboardList size={17}/>View learning progress</Link><p>{progressReady?metrics.lessonsThisWeek+' independent lessons completed this week':'Progress records unavailable'}</p></section>
  </div>
 </div>
}
export function IndependentScope({title}:{title:string}){return <div className="ec-play-page"><AccountHeading title={title} copy="Institution-published content is available only with authorized course access."/><AccountEmpty title="No institution workspace selected" copy="Join an authorized course to see its academic content, or explore Free Resources for your learning class." href="/my-batches/free-resources" label="Explore Free Resources"/><div className="ec7-actions"><Link className="ec7-outline" href="/my-batches">My courses</Link><Link className="ec7-outline" href="/home">Dashboard</Link></div></div>}
