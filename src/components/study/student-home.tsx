import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,CalendarDays,CheckCircle2,ChevronDown,
 ChevronLeft,ChevronRight,ClipboardCheck,Download,FileText,GraduationCap,
 Library,Video,Bell,Search,UserRound,Settings,MessageCircle,BookOpen,NotebookPen,Users
} from 'lucide-react';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {type ReactNode} from 'react';
import {uiSession} from '@/lib/ui-session';

function taskDate(value:string|null){
 if(!value)return 'No due date';
 const date=new Date(value+'T12:00:00+05:30');
 return Number.isNaN(date.getTime())?'No due date':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(date);
}
function localParts(value:string){
 const date=new Date(value);
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
 return {year:Number(parts.find(x=>x.type==='year')?.value),month:Number(parts.find(x=>x.type==='month')?.value),day:Number(parts.find(x=>x.type==='day')?.value)};
}
const dashboardLinks=[
 {href:'/home',label:'Dashboard',Icon:GraduationCap},
 {href:'/assessments',label:'Assignments',Icon:ClipboardCheck},
 {href:'/calendar',label:'Schedule',Icon:CalendarDays},
 {href:'/lectures',label:'Recordings',Icon:Video},
 {href:'/discussions',label:'Discussions',Icon:MessageCircle},
 {href:'/library',label:'Resources',Icon:Library},
 {href:'/notes',label:'Notes',Icon:NotebookPen},
 {href:'/downloads',label:'Downloads',Icon:Download},
 {href:'/classes',label:'Classes',Icon:Users},
 {href:'/my-batches',label:'Courses',Icon:BookOpen},
 {href:'/settings',label:'Settings',Icon:Settings}
];
function DashboardReferenceFrame({children,email}:{children:ReactNode;email?:string}){
 return <div className="ed-dashboard-shell">
  <header className="ed-dashboard-global-header">
   <Link href="/home" className="ed-dashboard-brand"><span/>EDUCORE</Link>
   <form className="ed-dashboard-global-search" action="/library" method="get"><Search size={17}/><input name="q" type="search" placeholder="Search books, notes and resources" aria-label="Search books, notes and resources"/><kbd>⌘ F</kbd></form>
   <div className="ed-dashboard-global-actions"><Link href="/notifications" aria-label="Notifications"><Bell size={17}/></Link><Link href="/profile" className="ed-dashboard-profile"><span><UserRound size={16}/></span><strong>{email||'Student'}</strong><ChevronDown size={14}/></Link></div>
  </header>
  <aside className="ed-dashboard-sidebar"><nav aria-label="Student navigation">{dashboardLinks.map(({href,label,Icon})=><Link key={href} href={href} aria-current={href==='/home'?'page':undefined}><Icon size={18}/><span>{label}</span></Link>)}</nav></aside>
  <main id="main" className="ed-dashboard-frame-main">{children}</main>
  <nav className="ed-dashboard-mobile-bottom" aria-label="Primary student navigation">
   <Link href="/home" aria-current="page"><GraduationCap size={19}/><span>Home</span></Link>
   <Link href="/my-batches"><BookOpen size={19}/><span>Learn</span></Link>
   <Link href="/mock-tests"><ClipboardCheck size={19}/><span>Practice</span></Link>
   <Link href="/discussions"><MessageCircle size={19}/><span>Ask</span></Link>
   <details><summary><Settings size={19}/><span>More</span></summary><div><Link href="/calendar">Schedule</Link><Link href="/library">Library</Link><Link href="/notes">Notes</Link><Link href="/classes">Classes</Link><Link href="/profile">Profile</Link></div></details>
  </nav>
 </div>;
}
function StudentDashboard({data,selectedBatchId,signedIn}:{data:StudentData|null;selectedBatchId?:string;signedIn:boolean}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===selectedBatchId)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const tasks=(data?.tasks||[]).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;if(b.due_on)return 1;return 0;
 });
 const pending=tasks.filter(item=>!item.done);
 const completedTasks=tasks.length-pending.length;
 const taskProgress=tasks.length?Math.round(completedTasks/tasks.length*100):0;
 const displayName=data?.displayName||'there';
 const now=new Date();
 const istNow=localParts(now.toISOString());
 const requestedMonth=/^\\d{4}-\\d{2}$/.test(query.month||'')?query.month!.split('-').map(Number):[istNow.year,istNow.month];
 const displayYear=requestedMonth[0];
 const displayMonth=requestedMonth[1]>=1&&requestedMonth[1]<=12?requestedMonth[1]:istNow.month;
 const monthDate=new Date(Date.UTC(displayYear,displayMonth-1,1,12));
 const monthLabel=new Intl.DateTimeFormat('en-IN',{month:'long',year:'numeric',timeZone:'Asia/Kolkata'}).format(monthDate);
 const today=Number(new Intl.DateTimeFormat('en-IN',{day:'numeric',timeZone:'Asia/Kolkata'}).format(now));
 const isCurrentMonth=displayYear===istNow.year&&displayMonth===istNow.month;
 const daysInMonth=new Date(displayYear,displayMonth,0).getDate();
 const firstWeekday=new Date(displayYear,displayMonth-1,1).getDay();
 const classDays=new Set(classes.map(item=>localParts(item.starts_at)).filter(x=>x.year===displayYear&&x.month===displayMonth).map(x=>x.day));
 const calendar=[...Array(firstWeekday).fill(0),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 const monthHref=(offset:number)=>{const date=new Date(Date.UTC(displayYear,displayMonth-1+offset,1));const month=String(date.getUTCMonth()+1).padStart(2,'0');return '/home?'+(query.batch?'batch='+encodeURIComponent(query.batch)+'&':'')+'month='+date.getUTCFullYear()+'-'+month;};
 const firstBatchLink=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const resources=[
  {label:'Digital library',detail:'Books and study resources',href:'/library',Icon:Library},
  {label:'Notes',detail:'Chapter notes and reading',href:'/notes',Icon:FileText},
  {label:'Downloads',detail:'Your available materials',href:'/downloads',Icon:Download},
  {label:'Practice',detail:'Questions and revision',href:'/mock-tests',Icon:ClipboardCheck}
 ];
 const recentBatches=batches.slice(0,3);
 const upcoming=classes.slice(0,3);
 const completedLessons=data?.completed.length||0;
 const activity=[{label:'Lessons completed',value:completedLessons},{label:'Upcoming classes',value:classes.length},{label:'Pending tasks',value:pending.length}];
 const maxActivity=Math.max(1,...activity.map(x=>x.value));
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 return <div className="ed-dashboard">
  <header className="ed-dashboard-heading">
   <div><h1>Hello {displayName} <span aria-hidden="true">👋🏻</span></h1><p>Let’s learn something new today!</p></div>
   <div className="ed-dashboard-heading-actions">
    {batches.length>1?<form action="/home" method="get" className="ed-dashboard-batch-select"><label htmlFor="ed-batch-select">Your course</label><div><select id="ed-batch-select" name="batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button type="submit" aria-label="Switch course"><ChevronDown size={15}/></button></div></form>:<Link href="/my-batches" className="ed-dashboard-outline">My courses <ArrowUpRight size={15}/></Link>}
    <span className="ed-dashboard-date"><CalendarDays size={15}/>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(now)}</span>
   </div>
  </header>
  {data?.unavailable&&<div className="ed-dashboard-notice" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</div>}
  <section className="ed-dashboard-top-grid">
   <article className="ed-dash-card ed-dash-course">
    <div className="ed-dash-card-title"><h2>Recent enrolled course</h2><Link href="/my-batches" aria-label="View all courses"><ArrowUpRight size={16}/></Link></div>
    {batch?<Link className="ed-dash-course-card" href={firstBatchLink}><span className="ed-dash-course-mark"><GraduationCap size={23}/></span><strong>{batch.title}</strong><small>{classes.length} upcoming {classes.length===1?'class':'classes'}</small><span className="ed-dash-course-status">Active enrollment</span></Link>:<div className="ed-dash-empty"><strong>{signedIn?'No active course yet':'Sign in to view your courses'}</strong><p>Your enrolled programmes will appear here.</p><Link href="/batches">Explore courses <ArrowRight size={14}/></Link></div>}
   </article>
   <article className="ed-dash-card ed-dash-resources">
    <div className="ed-dash-card-title"><h2>Your Resources</h2><Link href="/library">See all <ArrowUpRight size={16}/></Link></div>
    <div className="ed-dash-resource-list">{resources.slice(0,3).map(({label,detail,href,Icon},i)=><Link href={href} key={href} className="ed-dash-resource"><span className={'ed-dash-file-icon file-'+i}><Icon size={18}/></span><span><strong>{label}</strong><small>{detail}</small></span><ArrowUpRight size={14}/></Link>)}</div>
    <Link className="ed-dash-see-more" href="/library">Browse all resources <ArrowRight size={14}/></Link>
   </article>
   <article className="ed-dash-card ed-dash-calendar">
    <div className="ed-dash-calendar-head"><Link href={monthHref(-1)} aria-label="Previous month"><ChevronLeft size={16}/></Link><strong>{monthLabel}</strong><Link href={monthHref(1)} aria-label="Next month"><ChevronRight size={16}/></Link></div>
    <div className="ed-dash-calendar-grid ed-dash-weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=><span key={day}>{day}</span>)}</div>
    <div className="ed-dash-calendar-grid">{calendar.map((day,i)=>day?<span key={i} className={(isCurrentMonth&&day===today?'is-today ':'')+(classDays.has(day)?'has-class':'')}>{day}</span>:<i key={i}/>)}</div>
    <p className="ed-dash-calendar-legend"><i/> Scheduled class</p>
    <Link className="ed-dash-calendar-link" href="/calendar">Open calendar <ArrowRight size={13}/></Link>
   </article>
  </section>
  <section className="ed-dashboard-middle-grid">
   <article className="ed-dash-card ed-dash-activity">
    <div className="ed-dash-card-title"><h2>Learning activity</h2><Link href="/progress">View progress <ArrowUpRight size={15}/></Link></div>
    <p className="ed-dash-muted">Your current learning snapshot, based on available EduCore records.</p>
    <div className="ed-dash-activity-chart">{activity.map(item=><div className="ed-dash-activity-column" key={item.label}><strong>{item.value}</strong><div><i style={{height:(item.value?Math.max(6,item.value/maxActivity*100):2)+'%'}}/></div><small>{item.label}</small></div>)}</div>
    <div className="ed-dash-activity-footer"><span><CheckCircle2 size={14}/> {completedLessons} lessons marked complete</span><Link href="/study">Continue learning <ArrowRight size={13}/></Link></div>
   </article>
   <article className="ed-dash-card ed-dash-performance">
    <div className="ed-dash-card-title"><h2>Performance</h2><Link href="/performance"><ArrowUpRight size={15}/></Link></div>
    <div className="ed-dash-gauge" style={{background:'conic-gradient(#08a77c '+taskProgress+'%, #e7f3ef '+taskProgress+'%)'}}><div><strong>{tasks.length?taskProgress+'%':'—'}</strong><small>completed</small></div></div>
    <p className="ed-dash-grade">{completedTasks} of {tasks.length} tasks completed</p>
    <div className="ed-dash-performance-foot"><span>{pending.length} pending</span><Link href="/study#planner">Study plan <ArrowRight size={13}/></Link></div>
   </article>
   <article className="ed-dash-card ed-dash-todo">
    <div className="ed-dash-card-title"><h2>To do list</h2><span>{pending.length} pending</span></div>
    {tasks.length?<div className="ed-dash-todo-list">{tasks.slice(0,4).map(task=><Link href="/study#planner" key={task.id} className={'ed-dash-todo-item'+(task.done?' is-done':'')}><span className="ed-dash-checkbox">{task.done?<CheckCircle2 size={17}/>:null}</span><span><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></span></Link>)}</div>:<div className="ed-dash-empty-small"><CheckCircle2 size={18}/><span>No study tasks have been added yet.</span></div>}
    <Link className="ed-dash-card-footer-link" href="/study#planner">Open study planner <ArrowRight size={13}/></Link>
   </article>
  </section>
  <section className="ed-dashboard-bottom-grid">
   <article className="ed-dash-card ed-dash-recent-classes">
    <div className="ed-dash-card-title"><h2>Recent enrolled classes</h2><Link href="/my-batches">All <ArrowUpRight size={15}/></Link></div>
    <div className="ed-dash-batch-list">{recentBatches.length?recentBatches.map(item=>{const count=(data?.classes||[]).filter(c=>c.batch_id===item.id).length;return <Link className="ed-dash-batch-row" href={scopedLink('/learning',item.org_id,item.id)} key={item.id}><span><GraduationCap size={22}/></span><div><strong>{item.title}</strong><small>{count} upcoming classes · Active enrollment</small></div><ArrowUpRight size={16}/></Link>}):<div className="ed-dash-empty-small">Your enrolled classes will appear here.</div>}</div>
   </article>
   <article className="ed-dash-card ed-dash-upcoming">
    <div className="ed-dash-card-title"><h2>Upcoming Lesson</h2><Link href="/classes">View schedule <ArrowUpRight size={15}/></Link></div>
    {upcoming.length?<div className="ed-dash-upcoming-list">{upcoming.map(item=><div className="ed-dash-upcoming-row" key={item.id}><span className="ed-dash-upcoming-icon"><Video size={21}/></span><div><strong>{item.title}</strong><small>{new Date(item.starts_at).toLocaleTimeString('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'})} · {new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'})}</small></div><Link href={scopedLink('/classes',item.org_id,item.batch_id)}>View</Link></div>)}</div>:<div className="ed-dash-empty-small"><CalendarDays size={18}/><span>No upcoming lesson is currently published.</span></div>}
   </article>
  </section>
  {data?.announcements.length? <section className="ed-dash-announcements"><strong>Announcements</strong>{data.announcements.slice(0,2).map(item=><Link href="/notifications" key={item.id}><span>{item.title}</span><small>{item.body}</small></Link>)}</section>:null}
  {otherWorkspaces.length>0&&<section className="ed-dash-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}
export async function StudentHome({query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <DashboardReferenceFrame email={session.email||session.phone}>
  <StudentDashboard data={data} selectedBatchId={query.batch} signedIn={!!session.signedIn}/>
 </DashboardReferenceFrame>;
}
