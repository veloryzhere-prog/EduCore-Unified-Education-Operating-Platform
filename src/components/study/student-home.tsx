import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {AccountLearning,EnrolledBatches} from './account-learning';
import {scopedLink} from '@/lib/os-registry.mjs';
import {resources,safeResourceUrl} from '@/lib/bolt/resources';
import Link from 'next/link';
import {ArrowRight,GraduationCap,Video,Headphones,ChevronRight,BookOpen,CalendarDays,ClipboardList,CheckCircle2,Clock3,ArrowUpRight} from 'lucide-react';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

const courseCoverImages=[
 'https://images.unsplash.com/photo-1741699428220-65f37f3fbbcb?auto=format&fit=crop&w=1100&q=82',
 'https://images.unsplash.com/photo-1756032433560-56547efed550?auto=format&fit=crop&w=1100&q=82',
 'https://images.unsplash.com/photo-1778735940467-1335c201966d?auto=format&fit=crop&w=1100&q=82',
];
function classTime(value:string){
 return new Date(value).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
}
function taskDate(value:string|null){
 return value?new Date(value+'T12:00:00+05:30').toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}):'No due date';
}
function StudentOverview({data,signedIn}:{data:StudentData|null;signedIn:boolean}){
 const batches=data?.batches||[];
 const classes=data?.classes||[];
 const tasks=[...(data?.tasks||[])].filter(t=>!t.done).sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;
  if(b.due_on)return 1;
  return 0;
 });
 const nextClass=classes[0];
 const stats=[
  {label:'Active batches',value:String(batches.length),detail:'Your active enrollments',icon:GraduationCap},
  {label:'Upcoming classes',value:String(classes.length),detail:'Published sessions',icon:Video},
  {label:'Open study tasks',value:String(tasks.length),detail:'Your personal study plan',icon:ClipboardList},
  {label:'Lessons completed',value:String(data?.completed.length||0),detail:'Free lesson library',icon:CheckCircle2}
 ];
 const date=new Date().toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'});
 return <div className="ec-overview">
  <header className="ec-overview-heading">
   <div><span className="ec-overview-eyebrow">STUDENT OVERVIEW</span><h1>Welcome back.</h1><p>Your learning, classes and next steps — together in one place.</p></div>
   <div className="ec-overview-date"><CalendarDays size={17}/><span>{date}</span></div>
  </header>
  {data?.unavailable&&<p className="ec-overview-notice" role="status">Some learning information could not be refreshed. The records shown below may be incomplete.</p>}
  {data&&<section className="ec-overview-stats" aria-label="Learning summary">
   {stats.map(({label,value,detail,icon:Icon})=><article className="ec-overview-stat" key={label}><span className="ec-overview-stat-icon"><Icon size={19}/></span><div><strong>{data.unavailable?'—':value}</strong><span>{label}</span><small>{data.unavailable?'Temporarily unavailable':detail}</small></div></article>)}
  </section>}
  <div className="ec-overview-layout">
   <div className="ec-overview-main">
    <section className="ec-overview-resume" aria-labelledby="ec-overview-resume-title">
     <div className="ec-overview-resume-copy">
      <span className="ec-overview-kicker">CONTINUE LEARNING</span>
      <h2 id="ec-overview-resume-title">{batches[0]?.title||'Your next learning step starts here.'}</h2>
      <p>{batches.length?'Return to your active programme and continue with its subjects, lessons and resources.':'Your active courses will appear here once your enrollment is confirmed by your institution.'}</p>
      <Link className="ec-overview-resume-action" href={batches[0]?scopedLink('/learning',batches[0].org_id,batches[0].id):'/batches'}>{batches.length?'Open learning workspace':'Explore programmes'} <ArrowUpRight size={16}/></Link>
     </div>
     <div className="ec-overview-resume-mark" aria-hidden="true"><BookOpen size={62} strokeWidth={1.2}/></div>
    </section>
    <section className="ec-overview-section" aria-labelledby="ec-overview-courses-title">
     <div className="ec-overview-section-heading"><div><span className="ec-overview-kicker">YOUR CLASSROOM</span><h2 id="ec-overview-courses-title">My courses</h2><p>Open an enrolled programme to reach its learning materials.</p></div><Link href="/my-batches">View all <ArrowRight size={15}/></Link></div>
     {batches.length?<div className="ec-overview-course-grid">{batches.map((batch,index)=><article className={'ec-overview-course ec-overview-course-tone-'+(index%3)} key={batch.org_id+':'+batch.id}>
      <div className="ec-overview-course-cover" style={{backgroundImage:`linear-gradient(90deg,rgba(24,46,34,.88),rgba(24,46,34,.28)),url(${courseCoverImages[index%courseCoverImages.length]})`}}><span>ACTIVE ENROLLMENT</span><strong>{batch.title}</strong><GraduationCap size={31} strokeWidth={1.4}/></div>
      <div className="ec-overview-course-body"><p>Institution programme</p><Link href={scopedLink('/learning',batch.org_id,batch.id)}>Open course <ChevronRight size={15}/></Link></div>
     </article>)}</div>:<div className="ec-overview-empty"><GraduationCap size={25}/><div><strong>{data?'No active courses yet':signedIn?'Your learning information is unavailable':'Your learning space is not connected'}</strong><p>{data?'Your institution-assigned programmes will appear here when enrollment is activated.':signedIn?'We could not load your account information. Refresh or contact support if this continues.':'Sign in with your student account to view your personal courses, schedule and study plan.'}</p></div><Link href="/batches">Explore programmes <ArrowRight size={15}/></Link></div>}
    </section>
   </div>
   <aside className="ec-overview-sidebar">
    <section className="ec-overview-panel" aria-labelledby="ec-overview-queue-title">
     <div className="ec-overview-panel-heading"><div><span className="ec-overview-kicker">STAY ON TRACK</span><h2 id="ec-overview-queue-title">My study plan</h2></div><span className="ec-overview-count">{tasks.length}</span></div>
     <p className="ec-overview-panel-description">Personal tasks you have added to your study plan.</p>
     {tasks.length?<div className="ec-overview-task-list">{tasks.slice(0,5).map(task=><div className="ec-overview-task" key={task.id}><span className="ec-overview-task-dot"/><div><strong>{task.title}</strong><small><Clock3 size={13}/> {taskDate(task.due_on)}</small></div></div>)}</div>:<div className="ec-overview-panel-empty"><CheckCircle2 size={20}/><span>{data?.unavailable?'Your study tasks are temporarily unavailable.':data?'No pending tasks. Your study plan is clear.':'Sign in to see your personal study tasks.'}</span></div>}
     <Link className="ec-overview-panel-link" href="/study#planner">Open study planner <ArrowRight size={15}/></Link>
    </section>
    <section className="ec-overview-panel" aria-labelledby="ec-overview-classes-title">
     <div className="ec-overview-panel-heading"><div><span className="ec-overview-kicker">YOUR SCHEDULE</span><h2 id="ec-overview-classes-title">Upcoming classes</h2></div><CalendarDays size={19}/></div>
     {classes.length?<div className="ec-overview-class-list">{classes.slice(0,4).map(item=><article className="ec-overview-class" key={item.id}><span className="ec-overview-class-date">{classTime(item.starts_at)}</span><strong>{item.title}</strong><small>{batches.find(batch=>batch.id===item.batch_id)?.title||'Enrolled programme'}</small><Link href={scopedLink('/classes',item.org_id,item.batch_id)}>View class <ChevronRight size={14}/></Link></article>)}</div>:<div className="ec-overview-panel-empty"><CalendarDays size={20}/><span>{data?.unavailable?'Class schedule is temporarily unavailable.':data?'No upcoming classes have been assigned to your active courses.':'Sign in to see your class schedule.'}</span></div>}
     {nextClass&&<Link className="ec-overview-panel-link" href={scopedLink('/classes',nextClass.org_id,nextClass.batch_id)}>Open timetable <ArrowRight size={15}/></Link>}
    </section>
    <section className="ec-overview-help"><Headphones size={19}/><div><strong>Need a hand?</strong><p>Find help with classes, learning materials or your account.</p><Link href="/help">Visit Help Centre <ArrowUpRight size={14}/></Link></div></section>
   </aside>
  </div>
  <div className="ec-overview-footer"><span>Make today count.</span><Link href="/study">Go to your study space <ArrowRight size={15}/></Link></div>
 </div>;
}
export async function StudentHome({active,query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string}}){
 const session=await uiSession();
 const data=await studentHomeData();
 const batches=data?.batches||[];
 const classes=data?.classes||[];
 const unavailable=!data||data.unavailable;
 const recordingResult=active==='study'?await resources('video-lectures'):null;
 return <StudyFrame email={session.email} active={active} fullNavigation roleLinks={data?.roleLinks}>
  {active==='home'?<StudentOverview data={data} signedIn={!!session.signedIn}/>:<>
   <header className="ec-workspace-page-heading"><span>YOUR STUDY SPACE</span><h1>Study</h1><p>Choose a course, continue a lesson or practise a topic.</p></header>
   {batches.length?<div className="ec-study-banner ec-study-banner-v2"><div><small>YOUR LEARNING BATCH</small><h1>{batches[0].title}</h1><p>Continue your enrolled course.</p></div><Link className="ec-batch-switch" href={scopedLink('/learning',batches[0].org_id,batches[0].id)}>Open batch <ChevronRight size={16}/></Link></div>:<div className="ec-surface"><h2>{unavailable?'Your learning information is unavailable':'No active batch yet'}</h2><p>{unavailable?'We could not load your enrolled learning information. Please refresh or contact support.':'Your institution-assigned batches will appear here after your enrollment is activated.'}</p><Link className="ec-outline" href="/batches">Browse published programmes</Link></div>}
   {data&&<EnrolledBatches data={data}/>}
   <section className="ec-student-section">
    <div className="ec-section-heading"><div><h2>Published recordings</h2><p className="ec-section-subtitle">Video lessons published by your institution.</p></div><Link href="/video-lectures">View library <ArrowRight size={15}/></Link></div>
    {recordingResult?.error?<div className="ec-surface"><p role="status">Published recordings could not be loaded. Please refresh.</p></div>:recordingResult?.rows.length?<div className="ec-event-grid">{recordingResult.rows.slice(0,4).map(item=>{
      const url=safeResourceUrl(item.resource_url);
      return <article className="ec-event-card" key={item.id}><div className="ec-event-icon"><Video size={23}/></div><div><small>{item.subject} · {item.exam} · {item.class_level}</small><h3>{item.title}</h3><p>{item.duration_minutes?item.duration_minutes+' minutes':item.description}</p>{url?<a href={url} target="_blank" rel="noopener noreferrer">Watch recording <ArrowRight size={14}/></a>:<span className="ec-section-subtitle">Recording link unavailable</span>}</div></article>;
     })}</div>:<div className="ec-surface"><p>No published recordings yet. Your institute’s verified lessons will appear here when they are added to the resource library.</p></div>}
   </section>
   <section className="ec-student-section"><div className="ec-section-heading"><h2>Upcoming classes ({classes.length})</h2>{batches.length>0&&<Link href={scopedLink('/classes',batches[0].org_id,batches[0].id)}>View all <ArrowRight size={15}/></Link>}</div>
    {classes.length?<div className="ec-event-grid">{classes.slice(0,4).map(c=><article className="ec-event-card" key={c.id}><div className="ec-event-icon"><CalendarDays size={24}/></div><div><small>{classTime(c.starts_at)} IST</small><h3>{c.title}</h3><p>{batches.find(b=>b.id===c.batch_id)?.title}</p><Link href={scopedLink('/classes',c.org_id,c.batch_id)}>View class <ChevronRight size={14}/></Link></div></article>)}</div>:<div className="ec-surface"><p>{unavailable?'Class schedule could not be loaded. Please try again.':'No upcoming classes have been assigned to your active batches.'}</p></div>}
   </section>
   {data&&<AccountLearning data={data} notice={query.notice} study={query.study}/>}
   <section className="ec-student-section"><Link className="ec-support-link" href="/help"><Headphones size={20}/> Need help? Visit the Help Centre <ChevronRight size={17}/></Link></section>
  </>}
 </StudyFrame>;
}
