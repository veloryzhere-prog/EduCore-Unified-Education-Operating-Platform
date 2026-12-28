import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ChevronLeft,ChevronRight,
 GraduationCap,MessageCircle,Search,Video,ClipboardCheck,Target,Users,Zap,Sparkles
} from 'lucide-react';
import {lessons as studyLessons} from '@/lib/study/lessons.mjs';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

function taskDate(value:string|null){if(!value)return 'No due date';const date=new Date(value+'T12:00:00+05:30');return Number.isNaN(date.getTime())?'No due date':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(date)}
function eventDate(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(date)}
function eventTime(value:string){const date=new Date(value);return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(date)}
function dateInIndia(value:string){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value))}
function monthKey(year:number,month:number){return year+'-'+String(month).padStart(2,'0')}

function StudentDashboard({data,query,signedIn,active}:{data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean;active:'home'|'study'}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const todayKey=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const todayClasses=classes.filter(item=>dateInIndia(item.starts_at)===todayKey);
 const tasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);if(a.due_on)return -1;if(b.due_on)return 1;return 0});
 const allTasks=data?.tasks||[];
 const completedTasks=allTasks.filter(item=>item.done).length;
 const completedLessons=data?.completed.length||0;
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date());
 const [year,monthNumber]=selectedMonth.split('-').map(Number);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,monthNumber-1,15,12)));
 const firstWeekday=(new Date(Date.UTC(year,monthNumber-1,1)).getUTCDay()+6)%7;
 const daysInMonth=new Date(Date.UTC(year,monthNumber,0)).getUTCDate();
 const slots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 while(slots.length%7)slots.push(null);
 const eventDays=new Set(classes.filter(item=>dateInIndia(item.starts_at).slice(0,7)===selectedMonth).map(item=>Number(dateInIndia(item.starts_at).slice(-2))));
 const todayDay=todayKey.slice(0,7)===selectedMonth?Number(todayKey.slice(-2)):0;
 const previous=new Date(Date.UTC(year,monthNumber-2,1));
 const following=new Date(Date.UTC(year,monthNumber,1));
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const monthHref=(value:string)=>calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+encodeURIComponent(value);
 const prevHref=monthHref(monthKey(previous.getUTCFullYear(),previous.getUTCMonth()+1));
 const nextHref=monthHref(monthKey(following.getUTCFullYear(),following.getUTCMonth()+1));
 const greetingName=data?.displayName?.trim().split(/\s+/)[0];
 const initial=greetingName?.slice(0,1).toUpperCase()||'S';
 const nextClass=classes[0];
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const learningHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const todayLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const resources=studyLessons.slice(0,3);
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const shortcuts=[
  {label:'Daily practice',detail:'Build consistency with short sessions',href:'/mock-tests',Icon:Target,tone:'coral'},
  {label:'Test series',detail:'Take a structured assessment',href:'/tests',Icon:ClipboardCheck,tone:'violet'},
  {label:'Ask a doubt',detail:'Get help when a topic feels difficult',href:'/doubts',Icon:MessageCircle,tone:'sage'},
  {label:'Recorded classes',detail:'Return to lessons on your schedule',href:'/lectures',Icon:Video,tone:'gold'}
 ];
 return <div className="ec-v2-dashboard" data-active-view={active}>
  <header className="ec-v2-page-head">
   <div><span className="ec-v2-eyebrow">{active==='study'?'STUDY SPACE / PERSONAL OVERVIEW':'YOUR LEARNING / OVERVIEW'}</span><h1>{greetingName?'Good to see you, '+greetingName+'.':'Make room for your next step.'}</h1><p>{todayLabel} <span>·</span> A clear view of what is next.</p></div>
   <div className="ec-v2-page-actions">
    <form action="/courses" method="get" className="ec-v2-dashboard-search"><Search size={17}/><input name="q" type="search" placeholder="Search courses and topics" aria-label="Search courses and topics"/><button type="submit" aria-label="Search"><ArrowUpRight size={16}/></button></form>
    {batches.length>1&&<form action={active==='study'?'/study':'/home'} method="get" className="ec-v2-batch-switch"><label htmlFor="ec-v2-active-batch">Course</label><select id="ec-v2-active-batch" name="batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select>{query.month&&<input type="hidden" name="month" value={query.month}/>}<button type="submit">Switch</button></form>}
    <Link href="/profile" className="ec-v2-user-chip" aria-label="Open student profile"><span>{initial}</span><i><strong>{greetingName||'Student'}</strong><small>My account</small></i><ArrowUpRight size={14}/></Link>
   </div>
  </header>
  {data?.unavailable&&<p className="ec-v2-data-warning" role="status">Some records could not be refreshed. This view only shows information that loaded successfully.</p>}
  <section className="ec-v2-hero" aria-label="Your next learning step">
   <div className="ec-v2-hero-copy">
    <span className="ec-v2-hero-kicker"><i/> YOUR NEXT STEP <b>·</b> {batch?'ACTIVE COURSE':'LEARNING OVERVIEW'}</span>
    <h2>{signedIn?(nextClass?'Your next class is on the horizon.':batch?'Pick up where you left off.':'Your next milestone starts here.'):'A better rhythm for learning starts here.'}</h2>
    <p>{!signedIn?'Sign in to bring your courses, schedule, practice and study notes into one organised space.':nextClass?nextClass.title+' · '+eventDate(nextClass.starts_at)+' at '+eventTime(nextClass.starts_at):batch?'Your course space is ready for lessons, practice and learning resources.':'Explore published programmes and choose the course that matches your goal.'}</p>
    <div className="ec-v2-hero-actions">{!signedIn?<Link className="ec-v2-button ec-v2-button-light" href="/auth">Sign in to continue <ArrowRight size={16}/></Link>:<Link className="ec-v2-button ec-v2-button-light" href={nextClass?classHref:batch?learningHref:'/batches'}>{nextClass?'View upcoming class':batch?'Continue learning':'Explore courses'} <ArrowRight size={16}/></Link>}<Link className="ec-v2-hero-link" href="/calendar">Open your schedule <ArrowUpRight size={15}/></Link></div>
   </div>
   <div className="ec-v2-hero-side">
    <div className="ec-v2-hero-side-top"><span>UP NEXT</span><span className="ec-v2-live-mark">{nextClass?'SCHEDULED':'YOUR SPACE'}</span></div>
    {nextClass?<><div className="ec-v2-hero-date"><strong>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'}).format(new Date(nextClass.starts_at))}</strong><span>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(new Date(nextClass.starts_at)).toUpperCase()}</span></div><div className="ec-v2-hero-session"><strong>{nextClass.title}</strong><span>{eventDate(nextClass.starts_at)} · {eventTime(nextClass.starts_at)}</span><small>{batch?.title||'Your course'}</small></div></>:<div className="ec-v2-hero-no-session"><GraduationCap size={26}/><strong>{batch?.title||'Your learning journey'}</strong><span>{signedIn?'There is no upcoming class in the published schedule.':'Your learning workspace is one sign-in away.'}</span></div>}
    <div className="ec-v2-hero-side-foot"><span>{todayClasses.length} classes today</span><Link href={classHref}>View classes <ArrowUpRight size={13}/></Link></div>
   </div>
   <div className="ec-v2-hero-index" aria-hidden="true">01</div>
  </section>
  <section className="ec-v2-metrics" aria-label="Learning summary">
   <article><span className="ec-v2-metric-icon ec-v2-tone-violet"><BookOpen size={17}/></span><div><small>LESSONS COMPLETED</small><strong>{completedLessons}</strong></div><Link href="/progress" aria-label="View lesson progress"><ArrowUpRight size={15}/></Link></article>
   <article><span className="ec-v2-metric-icon ec-v2-tone-coral"><CheckCircle2 size={17}/></span><div><small>OPEN STUDY TASKS</small><strong>{tasks.length}</strong></div><Link href="/study#planner" aria-label="Open study tasks"><ArrowUpRight size={15}/></Link></article>
   <article><span className="ec-v2-metric-icon ec-v2-tone-sage"><GraduationCap size={17}/></span><div><small>ACTIVE ENROLMENTS</small><strong>{batches.length}</strong></div><Link href="/my-batches" aria-label="View courses"><ArrowUpRight size={15}/></Link></article>
   <article><span className="ec-v2-metric-icon ec-v2-tone-gold"><CalendarDays size={17}/></span><div><small>CLASSES TODAY</small><strong>{todayClasses.length}</strong></div><Link href="/calendar" aria-label="Open calendar"><ArrowUpRight size={15}/></Link></article>
  </section>
  <div className="ec-v2-dashboard-grid">
   <main className="ec-v2-dashboard-main">
    <section className="ec-v2-section">
     <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">CONTINUE YOUR JOURNEY / 01</span><h2>Your courses</h2><p>Go straight back to the work that matters.</p></div><Link href="/my-batches" className="ec-v2-inline-link">All courses <ArrowUpRight size={15}/></Link></header>
     {batches.length?<div className="ec-v2-course-stack">{batches.slice(0,3).map((item,index)=><article className={index===0?'ec-v2-course-feature':'ec-v2-course-row'} key={item.org_id+':'+item.id}>
      <div className="ec-v2-course-art"><span>EDUCORE / COURSE {String(index+1).padStart(2,'0')}</span><GraduationCap size={index===0?36:24}/><i aria-hidden="true"/></div>
      <div className="ec-v2-course-info"><span className="ec-v2-status-line"><i/> ACTIVE ENROLMENT</span><h3>{item.title}</h3><p>{index===0&&nextClass?'Next class · '+nextClass.title:'Institution-confirmed course workspace'}</p><Link href={scopedLink('/learning',item.org_id,item.id)}>{index===0?'Continue learning':'Open course'} <ArrowRight size={15}/></Link></div>
      <span className="ec-v2-course-number">0{index+1}</span>
     </article>)}</div>:<div className="ec-v2-empty"><span className="ec-v2-empty-icon"><GraduationCap size={22}/></span><div><strong>{signedIn?(data?.unavailable?'Course records are unavailable':'No active course enrolments yet'):'Your personal courses appear here'}</strong><p>{signedIn?'Explore published batches or contact your institution to activate an enrolment.':'Sign in to see institution-confirmed courses and pick up where you left off.'}</p></div><Link href={signedIn?'/batches':'/auth'}>{signedIn?'Explore batches':'Sign in'} <ArrowUpRight size={15}/></Link></div>}
    </section>
    <section className="ec-v2-section">
     <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">YOUR LEARNING TOOLKIT / 02</span><h2>Choose what to work on</h2><p>Small, focused actions to keep your momentum.</p></div></header>
     <div className="ec-v2-shortcut-grid">{shortcuts.map(({label,detail,href,Icon,tone},index)=><Link href={href} key={href} className="ec-v2-shortcut"><span className={'ec-v2-shortcut-icon ec-v2-tone-'+tone}><Icon size={19}/></span><small>0{index+1}</small><strong>{label}</strong><p>{detail}</p><ArrowUpRight size={16}/></Link>)}</div>
    </section>
    <section className="ec-v2-section ec-v2-focus-section">
     <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">STAY ON TRACK / 03</span><h2>Your study plan</h2><p>Tasks saved to your account, ordered by due date.</p></div><Link href="/study#planner" className="ec-v2-inline-link">Manage plan <ArrowUpRight size={15}/></Link></header>
     {tasks.length?<div className="ec-v2-task-list">{tasks.slice(0,5).map((task,index)=><article key={task.id}><span className="ec-v2-task-index">{String(index+1).padStart(2,'0')}</span><span className="ec-v2-task-check"><CheckCircle2 size={17}/></span><div><strong>{task.title}</strong><small>{task.due_on?'Due '+taskDate(task.due_on):'No due date set'}</small></div><span className="ec-v2-task-state">OPEN</span></article>)}</div>:<div className="ec-v2-inline-empty"><CheckCircle2 size={19}/><div><strong>{data?.unavailable?'Study tasks could not be refreshed':'You are all caught up.'}</strong><p>{data?.unavailable?'Try refreshing the page.':'Add a short task to turn your next study goal into an action.'}</p></div><Link href="/study#planner">Open planner <ArrowUpRight size={14}/></Link></div>}
     {completedTasks>0&&<p className="ec-v2-completed-note">{completedTasks} completed task{completedTasks===1?'':'s'} saved in your study plan.</p>}
    </section>
    <section className="ec-v2-section">
     <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">FROM YOUR INSTITUTE / 04</span><h2>Announcements</h2></div><Link href="/notifications" className="ec-v2-inline-link">All updates <ArrowUpRight size={15}/></Link></header>
     {data?.announcementsUnavailable?<p className="ec-v2-muted-block">Announcements are temporarily unavailable.</p>:data?.announcements.length?<div className="ec-v2-announcements">{data.announcements.slice(0,3).map(item=><article key={item.id}><time>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</time><div><strong>{item.title}</strong><p>{item.body}</p></div><ArrowUpRight size={15}/></article>)}</div>:<p className="ec-v2-muted-block">No new announcements have been published.</p>}
    </section>
   </main>
   <aside className="ec-v2-dashboard-aside">
    <section className="ec-v2-aside-panel ec-v2-calendar-panel">
     <header className="ec-v2-aside-head"><div><span className="ec-v2-eyebrow">YOUR SCHEDULE</span><h2>{monthLabel}</h2></div><div className="ec-v2-calendar-arrows"><Link href={prevHref} aria-label="Previous month"><ChevronLeft size={17}/></Link><Link href={nextHref} aria-label="Next month"><ChevronRight size={17}/></Link></div></header>
     <div className="ec-v2-calendar-grid" aria-label={monthLabel}>{['M','T','W','T','F','S','S'].map((day,index)=><span className="ec-v2-weekday" key={day+index}>{day}</span>)}{slots.map((day,index)=>day===null?<span className="ec-v2-calendar-blank" key={'blank-'+index}/>:<span key={day} className={'ec-v2-calendar-day'+(day===todayDay?' is-today':'')+(eventDays.has(day)?' has-class':'')}>{day}</span>)}</div>
     <div className="ec-v2-calendar-legend"><span><i className="is-today"/>Today</span><span><i className="has-class"/>Class scheduled</span></div>
     <div className="ec-v2-agenda"><header><strong>Upcoming classes</strong><Link href={classHref}>View all <ArrowUpRight size={13}/></Link></header>
      {classes.length?classes.slice(0,4).map(item=><Link href={scopedLink('/classes',item.org_id,item.batch_id)} key={item.id} className="ec-v2-agenda-item"><span className="ec-v2-agenda-time">{eventTime(item.starts_at)}<small>{eventDate(item.starts_at)}</small></span><span><strong>{item.title}</strong><small>{batches.find(b=>b.id===item.batch_id)?.title||'Your class'}</small></span><ArrowUpRight size={14}/></Link>):<p className="ec-v2-muted-block">No upcoming classes are published for this course.</p>}
     </div>
    </section>
    <section className="ec-v2-aside-panel ec-v2-resource-panel">
     <header className="ec-v2-aside-head"><div><span className="ec-v2-eyebrow">READY WHEN YOU ARE</span><h2>Study resources</h2></div><Link href="/library" aria-label="Open digital library"><ArrowUpRight size={16}/></Link></header>
     {resources.map((item,index)=><Link href={'/study/'+item.id} className="ec-v2-resource-link" key={item.id}><span className={'ec-v2-resource-symbol ec-v2-tone-'+['violet','coral','sage'][index]}><BookOpen size={17}/></span><span><strong>{item.title}</strong><small>{item.subject} · {item.minutes} min</small></span><ArrowUpRight size={14}/></Link>)}
     <Link className="ec-v2-resource-footer" href="/library">Explore the digital library <ArrowRight size={14}/></Link>
    </section>
   </aside>
  </div>
  {otherWorkspaces.length>0&&<section className="ec-v2-other-workspaces"><span>OTHER WORKSPACES</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={14}/></Link>)}</section>}
 </div>;
}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact><StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/></StudyFrame>;
}
