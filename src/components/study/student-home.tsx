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
 const prev=new Date(Date.UTC(year,monthNumber-2,1)),next=new Date(Date.UTC(year,monthNumber,1));
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const monthHref=(value:string)=>calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+encodeURIComponent(value);
 const prevHref=monthHref(monthKey(prev.getUTCFullYear(),prev.getUTCMonth()+1));
 const nextHref=monthHref(monthKey(next.getUTCFullYear(),next.getUTCMonth()+1));
 const greetingName=data?.displayName?.trim().split(/\s+/)[0];
 const initial=greetingName?.slice(0,1).toUpperCase()||'S';
 const nextClass=classes[0];
 const upcomingClasses=classes.slice(0,4);
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const learningHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const todayLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(new Date());
 const resources=studyLessons.slice(0,3);
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const activityCards=[
  {label:'PRACTISE',title:'Strengthen a topic',detail:'Short practice and revision',href:'/mock-tests',tone:'pink',Icon:Target},
  {label:'ASK & CONNECT',title:'Get help with a doubt',detail:'Learn with your community',href:'/discussions',tone:'mint',Icon:MessageCircle}
 ];
 return <div className="ed-dashboard ed-dashboard-reference-page p1-dashboard" data-active-view={active}>
  <header className="ed-dashboard-reference-header">
   <div className="ed-dashboard-welcome">
    <span className="p1-kicker">{active==='study'?'YOUR STUDY SPACE':'YOUR LEARNING OVERVIEW'}</span>
    <h1>Welcome back <span aria-hidden="true">👋</span></h1>
    <p>{greetingName?'Good to see you, '+greetingName+'. ':'Good to see you. '}{todayLabel}</p>
   </div>
   <div className="ed-dashboard-reference-actions">
    <form action="/courses" method="get" className="ed-dashboard-reference-search">
     <Search size={18}/><input name="q" type="search" placeholder="Search courses..." aria-label="Search courses"/><button type="submit" aria-label="Search courses"><ArrowUpRight size={16}/></button>
    </form>
    {batches.length>1&&<form action={active==='study'?'/study':'/home'} method="get" className="p1-batch-switch">
     <label htmlFor="p1-active-batch">Active course</label>
     <select id="p1-active-batch" name="batch" defaultValue={batch?.id||''}>
      {batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}
     </select>
     {query.month&&<input type="hidden" name="month" value={query.month}/>}
     <button type="submit">Switch</button>
    </form>}
    <Link href="/profile" className="ed-dashboard-reference-avatar" aria-label="Open student profile">{initial}</Link>
   </div>
  </header>
  {data?.unavailable&&<p className="ed-dashboard-data-notice" role="status">Some learning records could not be refreshed. Information shown below is limited to records that loaded successfully.</p>}
  {!signedIn&&<section className="p1-next-session"><div className="p1-next-copy"><span>YOUR EDUCORE SPACE</span><h2>Make a clear start to your learning.</h2><p>Sign in to see your enrolled courses, class schedule and personal study plan.</p></div><Link className="p1-next-action" href="/auth">Sign in to continue <ArrowRight size={16}/></Link></section>}
  <div className="ed-dashboard-reference-grid p1-dashboard-grid">
   <main className="ed-dashboard-reference-main">
    {signedIn&&<section className="p1-next-session" aria-label="Next learning step">
     <div className="p1-next-copy">
      <span>{nextClass?'NEXT ON YOUR SCHEDULE':batch?'YOUR ACTIVE LEARNING SPACE':'YOUR NEXT MILESTONE'}</span>
      <h2>{nextClass?nextClass.title:batch?batch.title:'Choose the course you want to work towards.'}</h2>
      <p>{nextClass?eventDate(nextClass.starts_at)+' · '+eventTime(nextClass.starts_at)+' · '+(batch?.title||'Your class'):batch?'Your enrolled course workspace is ready for lessons, study materials and practice.':'Explore published courses and batches, then continue from one organised learning space.'}</p>
     </div>
     <Link href={nextClass?classHref:batch?learningHref:'/batches'} className="p1-next-action">{nextClass?'Open class details':batch?'Continue learning':'Explore programmes'} <ArrowRight size={16}/></Link>
    </section>}
    <section className="ed-dashboard-reference-activities" aria-labelledby="ed-dashboard-activities-title">
     <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">SMALL STEPS, REAL PROGRESS</span><h2 id="ed-dashboard-activities-title">Your activities today <span>({todayClasses.length})</span></h2></div><Link href={classHref}>View classes <ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-activity-grid">
      {activityCards.map(({label,title,detail,href,tone,Icon})=><Link href={href} key={label} className={'ed-dashboard-reference-activity tone-'+tone}>
       <span className="ed-dashboard-reference-activity-icon"><Icon size={20}/></span>
       <span className="ed-dashboard-reference-activity-label">{label}</span><strong>{title}</strong><small>{detail}</small><span className="ed-dashboard-reference-activity-arrow"><ArrowUpRight size={18}/></span>
      </Link>)}
     </div>
    </section>
    <section className="ed-dashboard-reference-progress" aria-labelledby="ed-dashboard-progress-title">
     <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">YOUR OWN RECORDS</span><h2 id="ed-dashboard-progress-title">Learning progress</h2></div><Link href="/progress">View details <ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-metrics">
      <Link href="/progress" className="ed-dashboard-reference-metric"><span>Free lessons completed</span><strong>{completedLessons}</strong><small>Saved to your account</small><i><ArrowUpRight size={15}/></i></Link>
      <Link href="/study#planner" className="ed-dashboard-reference-metric"><span>Open study tasks</span><strong>{tasks.length}</strong><small>{completedTasks} marked complete</small><i><ArrowUpRight size={15}/></i></Link>
      <Link href="/my-batches" className="ed-dashboard-reference-metric"><span>Active batches</span><strong>{batches.length}</strong><small>Current enrolments</small><i><ArrowUpRight size={15}/></i></Link>
     </div>
    </section>
    <section className="ed-dashboard-reference-course p1-courses-panel">
     <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">PICK UP WHERE YOU LEFT OFF</span><h2>Your courses</h2></div><Link href="/my-batches">All courses <ArrowRight size={14}/></Link></header>
     {batches.length?<div className="p1-batch-list">{batches.slice(0,4).map((item,index)=><article className="p1-batch-row" key={item.org_id+':'+item.id}>
      <span className="p1-batch-mark"><GraduationCap size={21}/></span>
      <div className="p1-batch-row-copy"><strong>{item.title}</strong><small>Active institutional enrolment{index===0&&nextClass?' · '+nextClass.title:''}</small></div>
      <Link href={scopedLink('/learning',item.org_id,item.id)}>Open course <ArrowUpRight size={14}/></Link>
     </article>)}</div>:<div className="p1-dashboard-empty"><p>{signedIn?(data?.unavailable?'Your enrolled courses could not be loaded. Please refresh to try again.':'No active institutional enrolments are linked to this account yet.'):'Sign in to see the courses linked to your account.'}</p><Link href={signedIn?'/batches':'/auth'}>{signedIn?'Explore batches':'Sign in'} <ArrowRight size={14}/></Link></div>}
    </section>
    <section className="p1-lower-grid">
     <div className="ed-dashboard-reference-lower-card">
      <header><div><small>KEEP YOUR MOMENTUM</small><h2>Study plan <span>{tasks.length}</span></h2></div><Link href="/study#planner" aria-label="Open study planner"><ArrowUpRight size={16}/></Link></header>
      {tasks.length?<div className="ed-dashboard-reference-task-list">{tasks.slice(0,4).map(task=><article key={task.id}><span><CheckCircle2 size={15}/></span><div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div></article>)}</div>:<p className="ed-dashboard-reference-empty">{data?.unavailable?'Study tasks are temporarily unavailable.':'No open study tasks. Add a small goal to keep your momentum.'}</p>}
     </div>
     <div className="ed-dashboard-reference-lower-card">
      <header><div><small>FROM YOUR INSTITUTE</small><h2>Announcements</h2></div><Link href="/notifications" aria-label="All notifications"><ArrowUpRight size={16}/></Link></header>
      {data?.announcementsUnavailable?<p className="ed-dashboard-reference-empty">Announcements are temporarily unavailable.</p>:data?.announcements.length?<div className="ed-dashboard-reference-announcements">{data.announcements.slice(0,3).map(item=><article key={item.id}><small>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</small><strong>{item.title}</strong><p>{item.body}</p></article>)}</div>:<p className="ed-dashboard-reference-empty">No new announcements.</p>}
     </div>
    </section>
   </main>
   <aside className="ed-dashboard-reference-sidebar">
    <section className="ed-dashboard-reference-calendar" aria-labelledby="ed-dashboard-calendar-title">
     <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">PLAN AHEAD</span><h2 id="ed-dashboard-calendar-title">Lesson schedule</h2></div><Link href={monthHref(selectedMonth)} aria-label="Open full calendar"><ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-month"><strong>{monthLabel}</strong><div><Link href={prevHref} aria-label="Previous month"><ChevronLeft size={18}/></Link><Link href={nextHref} aria-label="Next month"><ChevronRight size={18}/></Link></div></div>
     <div className="ed-dashboard-reference-calendar-grid" aria-label={monthLabel}>
      {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(day=><span className="weekday" key={day}>{day}</span>)}
      {slots.map((day,index)=>day===null?<span className="empty-day" key={'blank-'+index}/>:<span key={day} className={'day'+(day===todayDay?' today':'')+(eventDays.has(day)?' has-event':'')}>{day}</span>)}
     </div>
     <div className="ed-dashboard-reference-calendar-legend"><span><i className="today-dot"/> Today</span><span><i className="event-dot"/> Scheduled class</span></div>
     <div className="p1-upcoming-list"><strong>Upcoming classes</strong>{classes.length?classes.slice(0,3).map(item=><Link href={scopedLink('/classes',item.org_id,item.batch_id)} key={item.id}><span>{eventDate(item.starts_at)} · {eventTime(item.starts_at)}</span><b>{item.title}</b></Link>):<p>No upcoming classes are published for this batch.</p>}</div>
    </section>
    <section className="ed-dashboard-reference-resources">
     <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">READY WHEN YOU ARE</span><h2>Continue exploring</h2></div><Link href="/library">Library <ArrowRight size={14}/></Link></header>
     {resources.map((item,index)=><Link href={'/study/'+item.id} className={'ed-dashboard-reference-resource tone-'+(index===0?'mint':index===1?'pink':'lilac')} key={item.id}>
      <span className="ed-dashboard-reference-resource-icon">{index===0?<BookOpen size={19}/>:index===1?<Target size={19}/>:<Sparkles size={19}/>}</span>
      <span className="ed-dashboard-reference-resource-copy"><strong>{item.title}</strong><small>{item.subject} · {item.minutes} min</small></span><ArrowUpRight size={16}/>
     </Link>)}
    </section>
   </aside>
  </div>
  <section className="ed-dashboard-reference-toolkit">
   <header className="ed-dashboard-reference-section-title"><div><span className="p1-section-kicker">YOUR TOOLKIT</span><h2>More ways to learn</h2></div><Link href="/library">All resources <ArrowRight size={14}/></Link></header>
   <div>{[{label:'Digital library',href:'/library',Icon:BookOpen},{label:'Practice tests',href:'/tests',Icon:ClipboardCheck},{label:'Discussions',href:'/discussions',Icon:Users},{label:'My doubts',href:'/doubts',Icon:MessageCircle},{label:'Revision',href:'/revision',Icon:Zap},{label:'Study assistant',href:'/ai',Icon:Sparkles}].map(({label,href,Icon})=><Link href={href} key={href}><Icon size={17}/><span>{label}</span><ArrowUpRight size={13}/></Link>)}</div>
  </section>
  {otherWorkspaces.length>0&&<section className="ed-dashboard-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact><StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/></StudyFrame>;
}
