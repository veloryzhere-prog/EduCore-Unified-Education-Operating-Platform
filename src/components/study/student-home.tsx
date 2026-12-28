import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ChevronDown,
 ChevronLeft,ChevronRight,ClipboardCheck,Clock3,FileText,GraduationCap,
 MessageCircle,Search,Sparkles,Target,Users,Video,Zap
} from 'lucide-react';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

function taskDate(value:string|null){
 if(!value)return 'No due date';
 const date=new Date(value+'T12:00:00+05:30');
 return Number.isNaN(date.getTime())?'No due date':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',day:'numeric',month:'short'
 }).format(date);
}
function eventDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'
 }).format(date);
}
function eventTime(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{
  timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'
 }).format(date);
}
function monthKey(date:Date){
 return date.getFullYear()+'-'+String(date.getMonth()+1).padStart(2,'0');
}

const offerings=[
 {label:'All Classes',href:'/classes',Icon:Video,tone:'mint'},
 {label:'All Tests',href:'/tests',Icon:ClipboardCheck,tone:'honey'},
 {label:'My Doubts',href:'/doubts',Icon:MessageCircle,tone:'pink'},
 {label:'Digital Books',href:'/books',Icon:BookOpen,tone:'lilac'},
 {label:'Community',href:'/discussions',Icon:Users,tone:'mint'},
 {label:'CatchUp',href:'/revision',Icon:Zap,tone:'honey',tag:'NEW'},
 {label:'Study Assistant',href:'/ai',Icon:Sparkles,tone:'pink'},
 {label:'Test Pass',href:'/test-pass',Icon:Target,tone:'lilac'}
];
const moreOfferings=[
 {label:'Recorded classes',href:'/video-lectures',Icon:Video},
 {label:'Study notes',href:'/notes',Icon:FileText},
 {label:'Previous year papers',href:'/pyqs',Icon:BookOpen},
 {label:'Class calendar',href:'/calendar',Icon:CalendarDays},
 {label:'Downloads',href:'/downloads',Icon:FileText},
 {label:'Saved questions',href:'/saved-questions',Icon:ClipboardCheck},
 {label:'Achievements',href:'/achievements',Icon:GraduationCap},
 {label:'Scholarships',href:'/scholarships',Icon:GraduationCap}
];

function StudentDashboard({data,query,signedIn,active}:{
 data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean;active:'home'|'study'
}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[])
  .filter(item=>!batch||item.batch_id===batch.id)
  .sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const todayKey=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const todayClasses=classes.filter(item=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.starts_at))===todayKey);
 const nextClass=classes[0];
 const tasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;
  if(b.due_on)return 1;
  return 0;
 });
 const allTasks=data?.tasks||[];
 const completedTasks=allTasks.filter(item=>item.done).length;
 const completion=allTasks.length?Math.round(completedTasks/allTasks.length*100):0;
 const completedLessons=data?.completed.length||0;
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const learningHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const selectedMonth=/^\\d{4}-\\d{2}$/.test(query.month||'')?query.month!:
  new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date());
 const [year,monthNumber]=selectedMonth.split('-').map(Number);
 const monthStart=new Date(year,monthNumber-1,1);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'Asia/Kolkata'}).format(monthStart);
 const firstWeekday=(monthStart.getDay()+6)%7;
 const daysInMonth=new Date(year,monthNumber,0).getDate();
 const slots:(number|null)[]=[
  ...Array.from({length:firstWeekday},()=>null),
  ...Array.from({length:daysInMonth},(_,i)=>i+1)
 ];
 while(slots.length%7)slots.push(null);
 const eventDays=new Set(classes.filter(item=>item.starts_at.slice(0,7)===selectedMonth).map(item=>Number(new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'}).format(new Date(item.starts_at)))));
 const todayDay=todayKey.startsWith(selectedMonth)?Number(todayKey.slice(-2)):0;
 const previousMonth=monthKey(new Date(year,monthNumber-2,1));
 const nextMonth=monthKey(new Date(year,monthNumber,1));
 const monthHref=(value:string)=>calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+value;
 const todayLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const greetingName=data?.displayName?.trim().split(/\\s+/)[0];
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');

 return <div className="ed-dashboard ed-dashboard-v2" data-active-view={active}>
  <header className="ed-dashboard-header">
   <div className="ed-dashboard-welcome">
    <span className="ed-dashboard-eyebrow">YOUR LEARNING SPACE</span>
    <h1>Welcome back{greetingName?', '+greetingName:''} <span aria-hidden="true">✦</span></h1>
    <p>{todayLabel} <i/> {todayClasses.length?todayClasses.length+' class'+(todayClasses.length===1?'':'es')+' scheduled today':'A good day to make progress'}</p>
   </div>
   <div className="ed-dashboard-header-actions">
    {batches.length>1&&<form action={active==='study'?'/study':'/home'} method="get" className="ed-dashboard-batch-switch">
     <label htmlFor="ed-dashboard-batch-switch">BATCH</label>
     <select id="ed-dashboard-batch-switch" name="batch" defaultValue={batch?.id||''} aria-label="Switch active batch">
      {batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
     </select>
     {query.month&&<input type="hidden" name="month" value={query.month}/>}
     <button type="submit" aria-label="Apply batch">Go</button>
    </form>}
    <form action="/library" method="get" className="ed-dashboard-search">
     <Search size={17}/><input name="q" type="search" placeholder="Search your learning space" aria-label="Search your learning space"/><button type="submit" aria-label="Search"><ArrowUpRight size={16}/></button>
    </form>
    <Link href="/profile" className="ed-dashboard-profile" aria-label="Open your profile"><span>{greetingName?.slice(0,1).toUpperCase()||'S'}</span></Link>
   </div>
  </header>

  <div className="ed-dashboard-grid">
   <main className="ed-dashboard-main-column">
    <section className="ed-dashboard-activities" aria-labelledby="ed-dashboard-activities-title">
     <header className="ed-dashboard-section-heading">
      <div><span className="ed-dashboard-eyebrow">PICK UP WHERE YOU LEFT OFF</span><h2 id="ed-dashboard-activities-title">Your activities today <span>({todayClasses.length})</span></h2></div>
      <Link href="/my-batches">My courses <ArrowRight size={15}/></Link>
     </header>
     <div className="ed-dashboard-activity-grid">
      <Link href={batch?learningHref:'/batches'} className="ed-dashboard-activity-card tone-mint">
       <span className="ed-dashboard-activity-icon"><BookOpen size={21}/></span>
       <span className="ed-dashboard-activity-copy"><small>{batch?'YOUR CURRENT COURSE':'START LEARNING'}</small><strong>{batch?batch.title:'Explore courses'}</strong><em>{batch?'Open your course workspace':'Find a programme to join'}</em></span>
       <span className="ed-dashboard-activity-arrow"><ArrowUpRight size={18}/></span>
      </Link>
      <Link href={nextClass?classHref:'/tests'} className="ed-dashboard-activity-card tone-pink">
       <span className="ed-dashboard-activity-icon"><ClipboardCheck size={21}/></span>
       <span className="ed-dashboard-activity-copy"><small>{nextClass?'NEXT CLASS':'KEEP PRACTISING'}</small><strong>{nextClass?nextClass.title:'Practice & assessments'}</strong><em>{nextClass?eventDate(nextClass.starts_at)+' · '+eventTime(nextClass.starts_at):'Build confidence with a test'}</em></span>
       <span className="ed-dashboard-activity-arrow"><ArrowUpRight size={18}/></span>
      </Link>
     </div>
    </section>

    <section className="ed-dashboard-progress" aria-labelledby="ed-dashboard-progress-title">
     <header className="ed-dashboard-section-heading">
      <div><span className="ed-dashboard-eyebrow">SMALL STEPS ADD UP</span><h2 id="ed-dashboard-progress-title">Learning snapshot</h2></div>
      <Link href="/progress">View progress <ArrowRight size={15}/></Link>
     </header>
     <div className="ed-dashboard-stat-grid">
      <article className="ed-dashboard-stat tone-mint"><span>Lessons completed</span><strong>{completedLessons}</strong><small>Saved learning milestones</small></article>
      <article className="ed-dashboard-stat tone-honey"><span>Open study tasks</span><strong>{tasks.length}</strong><small>{allTasks.length?completedTasks+' completed':'Your study plan'}</small></article>
      <article className="ed-dashboard-stat tone-lilac"><span>Upcoming classes</span><strong>{classes.length}</strong><small>Published sessions ahead</small></article>
     </div>
    </section>

    <section className="ed-dashboard-course-card">
     <div className="ed-dashboard-course-top">
      <span className="ed-dashboard-course-symbol"><GraduationCap size={20}/></span>
      <span className="ed-dashboard-course-tag">{batch?'ACTIVE ENROLMENT':'GET STARTED'}</span>
      <Link href={batch?learningHref:'/batches'} aria-label={batch?'Open your course':'Explore courses'}><ArrowUpRight size={19}/></Link>
     </div>
     <div className="ed-dashboard-course-copy">
      <span className="ed-dashboard-eyebrow">{batch?'YOUR CURRENT BATCH':'YOUR NEXT STEP'}</span>
      <h2>{batch?batch.title:'Find a course to get started'}</h2>
      <p>{batch?(nextClass?'Next up: '+nextClass.title+' · '+eventDate(nextClass.starts_at):'Your course space is ready. Explore lessons, resources and practice when you are ready.'):'Explore programmes and join a learning batch to see your classes, resources and study plan here.'}</p>
      <Link href={batch?learningHref:'/batches'}>{batch?'Continue learning':'Explore programmes'} <ArrowRight size={16}/></Link>
     </div>
     <div className="ed-dashboard-task-progress-wrap">
      <div><span>Study task completion</span><strong>{allTasks.length?completion+'%':'No tasks yet'}</strong></div>
      <div className="ed-dashboard-task-progress"><span style={{width:completion+'%'}}/></div>
     </div>
    </section>

    <section className="ed-dashboard-lower-grid">
     <div className="ed-dashboard-lower-card" id="planner">
      <header><div><span className="ed-dashboard-eyebrow">STAY ON TRACK</span><h2>Study plan <span>{tasks.length}</span></h2></div><Link href="/study#planner">View all <ArrowRight size={14}/></Link></header>
      {tasks.length?<div className="ed-dashboard-task-list">{tasks.slice(0,3).map(task=><article key={task.id}><span className="ed-dashboard-task-check"><CheckCircle2 size={17}/></span><div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div></article>)}</div>:<p className="ed-dashboard-zone-empty">{data?.unavailable?'Your study plan could not be loaded.':'No pending study tasks. You are all caught up.'}</p>}
     </div>
     <div className="ed-dashboard-lower-card">
      <header><div><span className="ed-dashboard-eyebrow">FROM YOUR INSTITUTE</span><h2>Announcements</h2></div><Link href="/notifications" aria-label="All notifications"><ArrowUpRight size={16}/></Link></header>
      {data?.announcementsUnavailable?<p className="ed-dashboard-zone-empty">Announcements are temporarily unavailable.</p>:
       data?.announcements.length?<div className="ed-dashboard-announcements">{data.announcements.slice(0,2).map(item=><article key={item.id}><small>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</small><strong>{item.title}</strong><p>{item.body}</p></article>)}</div>:
       <p className="ed-dashboard-zone-empty">No new announcements.</p>}
     </div>
    </section>
    {data?.unavailable&&<p className="ed-dashboard-data-notice" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</p>}
   </main>

   <aside className="ed-dashboard-side-column">
    <section className="ed-dashboard-calendar" aria-labelledby="ed-dashboard-calendar-title">
     <header><div><span className="ed-dashboard-eyebrow">PLAN AHEAD</span><h2 id="ed-dashboard-calendar-title">Lesson schedule</h2></div><Link href={monthHref(selectedMonth)} aria-label="Open full calendar"><ArrowUpRight size={16}/></Link></header>
     <div className="ed-dashboard-calendar-top"><strong>{monthLabel}</strong><div><Link href={monthHref(previousMonth)} aria-label="Previous month"><ChevronLeft size={17}/></Link><Link href={monthHref(nextMonth)} aria-label="Next month"><ChevronRight size={17}/></Link></div></div>
     <div className="ed-dashboard-calendar-grid" aria-label={monthLabel}>
      {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(day=><span className="weekday" key={day}>{day}</span>)}
      {slots.map((day,index)=>day===null?<span className="empty-day" key={'blank-'+index}/>:<span key={day} className={'day'+(day===todayDay?' today':'')+(eventDays.has(day)?' has-event':'')}>{day}</span>)}
     </div>
     <div className="ed-dashboard-calendar-legend"><span><i className="today-dot"/> Today</span><span><i className="event-dot"/> Class scheduled</span></div>
    </section>

    <section className="ed-dashboard-schedule">
     <header><div><span className="ed-dashboard-eyebrow">COMING UP</span><h2>Next lessons</h2></div><Link href={classHref}>All classes <ArrowRight size={14}/></Link></header>
     {classes.length?<div className="ed-dashboard-schedule-list">{classes.slice(0,3).map((item,index)=><article key={item.id} className={index===0?'is-next':''}><span className="ed-dashboard-schedule-date"><strong>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'})}</strong><small>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',month:'short'})}</small></span><div><small>{index===0?'NEXT UP':'SCHEDULED CLASS'}</small><strong>{item.title}</strong><p><Clock3 size={12}/>{eventTime(item.starts_at)}</p></div><Link href={scopedLink('/classes',item.org_id,item.batch_id)} aria-label={'View '+item.title}><ArrowUpRight size={16}/></Link></article>)}</div>:<p className="ed-dashboard-zone-empty">Your published lessons will appear here.</p>}
    </section>

    <section className="ed-dashboard-resources">
     <header><div><span className="ed-dashboard-eyebrow">KEEP EXPLORING</span><h2>Study resources</h2></div><Link href="/library">Library <ArrowRight size={14}/></Link></header>
     <Link href="/library" className="ed-dashboard-resource-card tone-mint"><span><BookOpen size={18}/></span><div><strong>Digital library</strong><small>Books and subject collections</small></div><ArrowUpRight size={16}/></Link>
     <Link href="/notes" className="ed-dashboard-resource-card tone-honey"><span><FileText size={18}/></span><div><strong>Notes & revision</strong><small>Return to key learning points</small></div><ArrowUpRight size={16}/></Link>
     <Link href="/discussions" className="ed-dashboard-resource-card tone-lilac"><span><MessageCircle size={18}/></span><div><strong>Student community</strong><small>Ask, share and discuss</small></div><ArrowUpRight size={16}/></Link>
    </section>
   </aside>
  </div>

  <section className="ed-dashboard-offerings" aria-labelledby="ed-dashboard-offerings-title">
   <header className="ed-dashboard-section-heading"><div><span className="ed-dashboard-eyebrow">YOUR TOOLKIT</span><h2 id="ed-dashboard-offerings-title">More ways to learn</h2></div><Link href="/library">All resources <ArrowRight size={15}/></Link></header>
   <div className="ed-dashboard-offering-grid">
    {offerings.map(({label,href,Icon,tone,tag})=><Link className={'ed-dashboard-offering tone-'+tone} href={href} key={label}><span className="ed-dashboard-offering-icon"><Icon size={20} strokeWidth={1.8}/></span><span className="ed-dashboard-offering-copy"><strong>{label}</strong>{tag&&<small>{tag}</small>}</span><ArrowUpRight size={15} className="ed-dashboard-offering-arrow"/></Link>)}
   </div>
   <div className="ed-dashboard-offering-more"><details><summary>Show more tools <ChevronDown size={14}/></summary><div className="ed-dashboard-offering-extra">{moreOfferings.map(({label,href,Icon})=><Link href={href} key={href}><Icon size={16}/>{label}</Link>)}</div></details></div>
  </section>
  {otherWorkspaces.length>0&&<section className="ed-dashboard-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}

export async function StudentHome({active='home',query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined}>
  <StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/>
 </StudyFrame>;
}
