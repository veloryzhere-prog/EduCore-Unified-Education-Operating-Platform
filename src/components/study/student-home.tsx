import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,Bell,BookOpen,CalendarDays,CheckCircle2,ChevronDown,
 ChevronLeft,ChevronRight,ClipboardCheck,Clock3,FileText,GraduationCap,
 Headphones,Library,LogOut,MessageCircle,Search,Settings,UserRound,Video
} from 'lucide-react';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {type ReactNode} from 'react';
import {signOut} from '@/app/auth/actions';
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
function eventDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(date);
}
function eventTime(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(date);
}
const dashboardLinks=[
 {href:'/home',label:'Overview',Icon:GraduationCap},
 {href:'/my-batches',label:'My courses',Icon:BookOpen},
 {href:'/calendar',label:'Schedule',Icon:CalendarDays},
 {href:'/video-lectures',label:'Recorded classes',Icon:Video},
 {href:'/mock-tests',label:'Practice',Icon:ClipboardCheck},
 {href:'/assessments',label:'Assignments',Icon:FileText},
 {href:'/discussions',label:'Discussions',Icon:MessageCircle},
 {href:'/library',label:'Resources',Icon:Library},
 {href:'/performance',label:'My progress',Icon:ArrowUpRight}
];
function DashboardReferenceFrame({children,email}:{children:ReactNode;email?:string}){
 return <div className="ed-dashboard-shell">
  <header className="ed-dashboard-global-header">
   <Link href="/home" className="ed-dashboard-brand" aria-label="EduCore dashboard"><span className="ed-dashboard-brand-mark"><GraduationCap size={18}/></span><strong>EduCore</strong></Link>
   <form className="ed-dashboard-global-search" action="/library" method="get">
    <Search size={17}/><input name="q" type="search" placeholder="Search books, notes and resources" aria-label="Search books, notes and resources"/>
   </form>
   <div className="ed-dashboard-global-actions">
    <Link href="/notifications" aria-label="Notifications"><Bell size={17}/></Link>
    <Link href="/profile" className="ed-dashboard-profile" aria-label="Open student profile"><span><UserRound size={16}/></span><strong>{email||'Student'}</strong></Link>
   </div>
  </header>
  <aside className="ed-dashboard-sidebar">
   <nav aria-label="Student navigation">{dashboardLinks.map(({href,label,Icon})=><Link key={href} href={href} aria-current={href==='/home'?'page':undefined}><Icon size={18}/><span>{label}</span></Link>)}</nav>
   <div className="ed-dashboard-sidebar-footer"><Link href="/help"><Headphones size={16}/>Help centre</Link><form action={signOut}><button type="submit"><LogOut size={16}/>Sign out</button></form></div>
  </aside>
  <main id="main" className="ed-dashboard-frame-main">{children}</main>
  <nav className="ed-dashboard-mobile-bottom" aria-label="Primary student navigation">
   <Link href="/home" aria-current="page"><GraduationCap size={19}/><span>Home</span></Link>
   <Link href="/my-batches"><BookOpen size={19}/><span>Learn</span></Link>
   <Link href="/mock-tests"><ClipboardCheck size={19}/><span>Practice</span></Link>
   <Link href="/discussions"><MessageCircle size={19}/><span>Ask</span></Link>
   <details><summary><Settings size={19}/><span>More</span></summary><div><Link href="/calendar">Schedule</Link><Link href="/video-lectures">Recorded classes</Link><Link href="/classes">Classes</Link><Link href="/library">Library</Link><Link href="/notes">Notes</Link><Link href="/profile">Profile</Link></div></details>
  </nav>
 </div>;
}
function StudentDashboard({data,query,signedIn,active}:{data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean;active:'home'|'study'}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const nextClass=classes[0];
 const laterClasses=classes.slice(nextClass?1:0,4);
 const tasks=(data?.tasks||[]).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;if(b.due_on)return 1;return 0;
 });
 const pending=tasks.filter(item=>!item.done);
 const completedTasks=tasks.length-pending.length;
 const taskProgress=tasks.length?Math.round(completedTasks/tasks.length*100):0;
 const fullName=data?.displayName?.trim()||'';
 const firstName=fullName.split(/\s+/)[0]||'there';
 const now=new Date();
 const hour=Number(new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(now));
 const greeting=hour<12?'morning':hour<17?'afternoon':'evening';
 const dateLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(now);
 const istNow=localParts(now.toISOString());
 const requestedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!.split('-').map(Number):[istNow.year,istNow.month];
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
 const pagePath=active==='study'?'/study':'/home';
 const monthHref=(offset:number)=>{const date=new Date(Date.UTC(displayYear,displayMonth-1+offset,1));const month=String(date.getUTCMonth()+1).padStart(2,'0');return pagePath+'?'+(query.batch?'batch='+encodeURIComponent(query.batch)+'&':'')+'month='+date.getUTCFullYear()+'-'+month;};
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const firstBatchLink=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const nextIsLive=!!nextClass&&Date.parse(nextClass.starts_at)<=now.getTime()&&Date.parse(nextClass.ends_at)>=now.getTime();
 const completedLessons=data?.completed.length||0;
 const activity=[{label:'Lessons completed',value:completedLessons},{label:'Upcoming classes',value:classes.length},{label:'Pending tasks',value:pending.length}];
 const maxActivity=Math.max(1,...activity.map(x=>x.value));
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const actions=[
  {href:classHref,label:'Attend classes',detail:'Live and scheduled sessions',Icon:Video},
  {href:'/mock-tests',label:'Practice',detail:'Tests and question sets',Icon:ClipboardCheck},
  {href:'/discussions',label:'Ask a doubt',detail:'Get help from your community',Icon:MessageCircle},
  {href:'/library',label:'Study resources',detail:'Books, notes and materials',Icon:Library}
 ];
 return <div className="ed-dashboard" data-active-view={active}>
  <header className="ed-dashboard-heading">
   <div className="ed-dashboard-heading-copy">
    <span className="ed-dashboard-eyebrow">YOUR LEARNING SPACE</span>
    <h1>Good {greeting}, {firstName}.</h1>
    <p>Make room for one more thing learned today.</p>
   </div>
   <div className="ed-dashboard-heading-actions">
    {batches.length>1?<form action={pagePath} method="get" className="ed-dashboard-batch-select">
     <label htmlFor="ed-batch-select">CURRENT BATCH</label><div><select id="ed-batch-select" name="batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button type="submit" aria-label="Switch course"><ChevronDown size={15}/></button></div>
    </form>:batch?<Link href="/my-batches" className="ed-dashboard-outline">My courses <ArrowUpRight size={15}/></Link>:null}
    <span className="ed-dashboard-date"><CalendarDays size={15}/>{dateLabel}</span>
   </div>
  </header>
  {data?.unavailable&&<div className="ed-dashboard-notice" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</div>}
  {batch?<section className="ed-dashboard-feature" aria-label="Your current batch and next learning session">
   <div className="ed-dashboard-feature-batch">
    <div className="ed-dashboard-feature-meta"><span>YOUR CURRENT BATCH</span><span className="ed-dashboard-active"><i/>ACTIVE</span></div>
    <h2>{batch.title}</h2>
    <p>Your enrolled classroom, published sessions and study materials are ready.</p>
    <Link href={firstBatchLink} className="ed-dashboard-primary">Open classroom <ArrowUpRight size={16}/></Link>
    <small className="ed-dashboard-feature-note">{batches.length} active {batches.length===1?'course':'courses'} · {classes.length} upcoming {classes.length===1?'class':'classes'}</small>
   </div>
   <div className="ed-dashboard-feature-next">
    <div className="ed-dashboard-next-label"><span>UP NEXT</span><i/></div>
    {nextClass?<>
     <div className="ed-dashboard-next-date"><strong>{new Date(nextClass.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'})}</strong><span>{new Date(nextClass.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',month:'short'})}</span></div>
     <div className="ed-dashboard-next-copy">
      <span className="ed-dashboard-next-status">{nextIsLive?'IN PROGRESS':'NEXT CLASS'}</span>
      <h3>{nextClass.title}</h3>
      <p><Clock3 size={14}/>{eventTime(nextClass.starts_at)}{nextClass.ends_at?' – '+eventTime(nextClass.ends_at):''}</p>
     </div>
     <Link href={scopedLink('/classes',nextClass.org_id,nextClass.batch_id)} className="ed-dashboard-next-link" aria-label={'Open '+nextClass.title}><ArrowUpRight size={18}/></Link>
    </>:<div className="ed-dashboard-next-empty">
     <strong>No class scheduled yet</strong><p>Your next published class will appear here.</p><Link href={classHref}>View class schedule <ArrowRight size={14}/></Link>
    </div>}
   </div>
  </section>:<section className="ed-dashboard-no-batch">
   <div><span className="ed-dashboard-eyebrow">YOUR LEARNING SPACE</span><h2>{signedIn?'Your next chapter starts here.':'Sign in to continue learning.'}</h2><p>{signedIn?'Your institution-assigned courses will appear here as soon as your enrollment is active.':'Your courses, schedule and study plan are available after sign-in.'}</p><Link href={signedIn?'/batches':'/login'} className="ed-dashboard-primary">{signedIn?'Explore programmes':'Sign in'} <ArrowRight size={15}/></Link></div>
   <span className="ed-dashboard-no-batch-mark"><GraduationCap size={42}/></span>
  </section>}
  <section className="ed-dashboard-actions" aria-labelledby="ed-dashboard-actions-title">
   <div className="ed-dashboard-section-heading"><div><span className="ed-dashboard-eyebrow">A GOOD PLACE TO START</span><h2 id="ed-dashboard-actions-title">Your next move</h2></div></div>
   <div className="ed-dashboard-action-grid">{actions.map(({href,label,detail,Icon},i)=><Link className="ed-dashboard-action" href={href} key={label}><span className="ed-dashboard-action-icon"><Icon size={19}/></span><span><strong>{label}</strong><small>{detail}</small></span><em>{String(i+1).padStart(2,'0')}</em><ArrowUpRight size={15}/></Link>)}</div>
  </section>
  <div className="ed-dashboard-content-grid">
   <main className="ed-dashboard-main">
    <section className="ed-dash-card ed-dash-schedule">
     <header className="ed-dash-card-title"><div><span className="ed-dashboard-eyebrow">STAY IN THE FLOW</span><h2>Coming up</h2></div><Link href={classHref}>Full schedule <ArrowRight size={14}/></Link></header>
     {laterClasses.length?<div className="ed-dashboard-session-list">{laterClasses.map(item=><article className="ed-dashboard-session" key={item.id}>
      <div className="ed-dashboard-session-date"><strong>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'})}</strong><span>{new Date(item.starts_at).toLocaleDateString('en-IN',{timeZone:'Asia/Kolkata',month:'short'})}</span></div>
      <div className="ed-dashboard-session-copy"><div><span>{eventDate(item.starts_at)}</span><small>{eventTime(item.starts_at)}{item.ends_at?' – '+eventTime(item.ends_at):''}</small></div><h3>{item.title}</h3></div>
      <Link href={scopedLink('/classes',item.org_id,item.batch_id)} aria-label={'View '+item.title}><ArrowUpRight size={17}/></Link>
     </article>)}</div>:<div className="ed-dashboard-empty-state"><CalendarDays size={19}/><div><strong>{nextClass?'You are all caught up.':'No upcoming classes'}</strong><p>{nextClass?'There are no other published sessions after your next class.':'Published classes for your active batch will appear here.'}</p></div></div>}
    </section>
    <section className="ed-dash-card ed-dash-activity">
     <header className="ed-dash-card-title"><div><span className="ed-dashboard-eyebrow">YOUR RECENT WORK</span><h2>Learning activity</h2></div><Link href="/progress">View progress <ArrowRight size={14}/></Link></header>
     <div className="ed-dash-activity-chart">{activity.map(item=><div className="ed-dash-activity-column" key={item.label}><strong>{item.value}</strong><div><i style={{height:(item.value?Math.max(6,item.value/maxActivity*100):2)+'%'}}/></div><small>{item.label}</small></div>)}</div>
    </section>
   </main>
   <aside className="ed-dashboard-side">
    <section className="ed-dash-card ed-dash-plan" id="planner">
     <header className="ed-dash-card-title"><div><span className="ed-dashboard-eyebrow">YOUR PERSONAL CHECKLIST</span><h2>Study plan</h2></div><span className="ed-dashboard-count">{pending.length}</span></header>
     <div className="ed-dashboard-task-progress"><div><span style={{width:taskProgress+'%'}}/></div><small>{completedTasks} of {tasks.length} completed</small></div>
     {pending.length?<div className="ed-dashboard-task-list">{pending.slice(0,4).map(task=><article key={task.id}><span><CheckCircle2 size={16}/></span><div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div></article>)}</div>:<div className="ed-dashboard-empty-inline"><CheckCircle2 size={18}/><span>{data?.unavailable?'Your study plan could not be loaded.':'No pending tasks. Your list is clear.'}</span></div>}
     <Link className="ed-dashboard-panel-link" href="/study#planner">Open study planner <ArrowRight size={14}/></Link>
    </section>
    <section className="ed-dash-card ed-dash-calendar">
     <header className="ed-dash-card-title"><div><span className="ed-dashboard-eyebrow">YOUR CLASS DATES</span><h2>Calendar</h2></div><Link href="/calendar" aria-label="Open full calendar"><ArrowUpRight size={15}/></Link></header>
     <div className="ed-dash-calendar-head"><Link href={monthHref(-1)} aria-label="Previous month"><ChevronLeft size={16}/></Link><strong>{monthLabel}</strong><Link href={monthHref(1)} aria-label="Next month"><ChevronRight size={16}/></Link></div>
     <div className="ed-dash-calendar-grid ed-dash-weekdays">{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day=><span key={day}>{day}</span>)}</div>
     <div className="ed-dash-calendar-grid">{calendar.map((day,i)=>day?<span key={i} className={(isCurrentMonth&&day===today?'is-today ':'')+(classDays.has(day)?'has-class':'')}>{day}</span>:<i key={i}/>)}</div>
     <p className="ed-dash-calendar-legend"><i/> Scheduled class</p>
    </section>
    <section className="ed-dash-card ed-dash-notices">
     <header className="ed-dash-card-title"><div><span className="ed-dashboard-eyebrow">FROM YOUR INSTITUTE</span><h2>Announcements</h2></div><Link href="/notifications" aria-label="Notifications"><ArrowUpRight size={16}/></Link></header>
     {data?.announcementsUnavailable?<p className="ed-dashboard-empty-copy">Announcements are temporarily unavailable.</p>:
      data?.announcements.length?<div className="ed-dashboard-notice-list">{data.announcements.slice(0,3).map(item=><article key={item.id}><span>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</span><strong>{item.title}</strong><p>{item.body}</p></article>)}</div>:<p className="ed-dashboard-empty-copy">No new announcements have been published.</p>}
     <Link className="ed-dashboard-panel-link" href="/announcements">All announcements <ArrowRight size={14}/></Link>
    </section>
   </aside>
  </div>
  {otherWorkspaces.length>0&&<section className="ed-dashboard-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}
export async function StudentHome({active='home',query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <DashboardReferenceFrame email={session.email||session.phone}>
  <StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/>
 </DashboardReferenceFrame>;
}