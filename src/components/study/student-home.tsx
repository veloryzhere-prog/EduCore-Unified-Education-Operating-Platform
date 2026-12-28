import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ChevronDown,
 ChevronLeft,ChevronRight,Clock3,FileText,GraduationCap,MessageCircle,
 Search,Video,ClipboardCheck,Target,Users,Zap,Sparkles
} from 'lucide-react';
import {lessons as studyLessons} from '@/lib/study/lessons.mjs';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

function taskDate(value:string|null){
 if(!value)return 'No due date';
 const date=new Date(value+'T12:00:00+05:30');
 return Number.isNaN(date.getTime())?'No due date':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(date);
}
function eventDate(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(date);
}
function eventTime(value:string){
 const date=new Date(value);
 return Number.isNaN(date.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(date);
}
function monthKey(year:number,month:number){
 return year+'-'+String(month).padStart(2,'0');
}
function dateInIndia(value:string){
 return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value));
}

function StudentDashboard({data,query,signedIn,active}:{data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean;active:'home'|'study'}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const todayKey=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const todayClasses=classes.filter(item=>dateInIndia(item.starts_at)===todayKey);
 const nextClass=classes[0];
 const tasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;
  if(b.due_on)return 1;
  return 0;
 });
 const allTasks=data?.tasks||[];
 const completedTasks=allTasks.filter(item=>item.done).length;
 const taskCompletion=allTasks.length?Math.round(completedTasks/allTasks.length*100):0;
 const completedLessons=data?.completed.length||0;
 const activeBatchCount=batches.length;
 const classHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const learningHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const selectedMonth=/^\\d{4}-\\d{2}$/.test(query.month||'')?query.month!:
  new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date());
 const [year,monthNumber]=selectedMonth.split('-').map(Number);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,monthNumber-1,15,12)));
 const firstWeekday=(new Date(Date.UTC(year,monthNumber-1,1)).getUTCDay()+6)%7;
 const daysInMonth=new Date(Date.UTC(year,monthNumber,0)).getUTCDate();
 const slots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 while(slots.length%7)slots.push(null);
 const eventDays=new Set(classes.filter(item=>dateInIndia(item.starts_at).slice(0,7)===selectedMonth).map(item=>Number(dateInIndia(item.starts_at).slice(-2))));
 const todayDay=todayKey.slice(0,7)===selectedMonth?Number(todayKey.slice(-2)):0;
 const previousMonth=new Date(Date.UTC(year,monthNumber-2,1));
 const nextMonth=new Date(Date.UTC(year,monthNumber,1));
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const monthHref=(value:string)=>calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+encodeURIComponent(value);
 const prevHref=monthHref(monthKey(previousMonth.getUTCFullYear(),previousMonth.getUTCMonth()+1));
 const nextHref=monthHref(monthKey(nextMonth.getUTCFullYear(),nextMonth.getUTCMonth()+1));
 const greetingName=data?.displayName?.trim().split(/\\s+/)[0];
 const initial=greetingName?.slice(0,1).toUpperCase()||'S';
 const nextActivities=classes.slice(0,2);
 const activityCards=[
  nextActivities[0]?{label:'NEXT CLASS',title:nextActivities[0].title,detail:eventDate(nextActivities[0].starts_at)+' · '+eventTime(nextActivities[0].starts_at),href:scopedLink('/classes',nextActivities[0].org_id,nextActivities[0].batch_id),tone:'mint',Icon:Video}:
   {label:batch?'CONTINUE LEARNING':'GET STARTED',title:batch?batch.title:'Explore courses',detail:batch?'Open your active learning space':'Find a programme to join',href:batch?learningHref:'/batches',tone:'mint',Icon:BookOpen},
  nextActivities[1]?{label:'UP NEXT',title:nextActivities[1].title,detail:eventDate(nextActivities[1].starts_at)+' · '+eventTime(nextActivities[1].starts_at),href:scopedLink('/classes',nextActivities[1].org_id,nextActivities[1].batch_id),tone:'pink',Icon:CalendarDays}:
   {label:'KEEP PRACTISING',title:'Practice & revision',detail:'Build confidence with a short practice session',href:'/tests',tone:'pink',Icon:ClipboardCheck}
 ];
 const resources=studyLessons.slice(0,3);
 const otherWorkspaces=(data?.roleLinks||[]).filter(item=>item.label!=='Academic records & support');
 const todayLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(new Date());

 return <div className="ed-dashboard ed-dashboard-reference-page" data-active-view={active}>
  <header className="ed-dashboard-reference-header">
   <div className="ed-dashboard-welcome">
    <h1>Welcome back <span aria-hidden="true">👋</span></h1>
    <p>{greetingName?'Good to see you, '+greetingName+'. ':'Good to see you. '}{todayLabel}</p>
   </div>
   <div className="ed-dashboard-reference-actions">
    <form action="/library" method="get" className="ed-dashboard-reference-search">
     <Search size={20}/><input name="q" type="search" placeholder="Search something..." aria-label="Search learning resources"/><button type="submit" aria-label="Search"><ArrowUpRight size={16}/></button>
    </form>
    <Link href="/profile" className="ed-dashboard-reference-avatar" aria-label="Open student profile">{initial}</Link>
   </div>
  </header>

  <div className="ed-dashboard-reference-grid">
   <main className="ed-dashboard-reference-main">
    <section className="ed-dashboard-reference-activities" aria-labelledby="ed-dashboard-activities-title">
     <header className="ed-dashboard-reference-section-title"><h2 id="ed-dashboard-activities-title">Your activities today <span>({todayClasses.length})</span></h2><Link href={classHref}>View classes <ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-activity-grid">
      {activityCards.map(({label,title,detail,href,tone,Icon})=><Link href={href} key={label} className={'ed-dashboard-reference-activity tone-'+tone}>
       <span className="ed-dashboard-reference-activity-icon"><Icon size={20}/></span>
       <span className="ed-dashboard-reference-activity-label">{label}</span>
       <strong>{title}</strong><small>{detail}</small><span className="ed-dashboard-reference-activity-arrow"><ArrowUpRight size={19}/></span>
      </Link>)}
     </div>
    </section>

    <section className="ed-dashboard-reference-progress" aria-labelledby="ed-dashboard-progress-title">
     <header className="ed-dashboard-reference-section-title"><h2 id="ed-dashboard-progress-title">Learning progress</h2><Link href="/progress">View details <ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-metrics">
      <Link href="/progress" className="ed-dashboard-reference-metric tone-mint"><span>Completed</span><strong>{completedLessons}</strong><small>Lessons completed</small><i><ArrowUpRight size={16}/></i></Link>
      <Link href="/study#planner" className="ed-dashboard-reference-metric tone-honey"><span>Study tasks</span><strong>{tasks.length}</strong><small>{completedTasks} completed</small><i><ArrowUpRight size={16}/></i></Link>
      <Link href="/my-batches" className="ed-dashboard-reference-metric tone-lilac"><span>Active</span><strong>{activeBatchCount}</strong><small>Enrolled batches</small><i><ArrowUpRight size={16}/></i></Link>
     </div>
    </section>

    <section className="ed-dashboard-reference-course">
     <div className="ed-dashboard-reference-course-head">
      <span className="ed-dashboard-reference-course-icon"><GraduationCap size={20}/></span>
      <span className="ed-dashboard-reference-course-kicker">{batch?'ACTIVE COURSE':'START LEARNING'}</span>
      <Link href={batch?learningHref:'/batches'} aria-label={batch?'Open active course':'Explore courses'}><ArrowUpRight size={18}/></Link>
      {batches.length>1&&<form action={active==='study'?'/study':'/home'} method="get" className="ed-dashboard-reference-batch-select"><label htmlFor="ed-dashboard-batch-switch">Batch</label><select id="ed-dashboard-batch-switch" name="batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select>{query.month&&<input type="hidden" name="month" value={query.month}/>}<button type="submit">Switch</button></form>}
     </div>
     <div className="ed-dashboard-reference-course-copy">
      <small>{batch?'YOUR CURRENT BATCH':'YOUR NEXT STEP'}</small>
      <h2>{batch?batch.title:'Explore a course to begin'}</h2>
      <p>{batch?(nextClass?'Next class: '+nextClass.title+' · '+eventTime(nextClass.starts_at):'Your active learning space for classes, revision and practice.'):'Join a batch to bring classes, resources and study tasks together.'}</p>
      <Link href={batch?learningHref:'/batches'}>{batch?'Continue learning':'Explore courses'} <ArrowRight size={16}/></Link>
     </div>
     <div className="ed-dashboard-reference-course-progress">
      <div><span>Study task completion</span><strong>{allTasks.length?taskCompletion+'%':'No tasks yet'}</strong></div>
      <div className="ed-dashboard-reference-progress-track"><span style={{width:taskCompletion+'%'}}/></div>
     </div>
    </section>

    <section className="ed-dashboard-reference-lower">
     <div className="ed-dashboard-reference-lower-card" id="planner">
      <header><div><small>KEEP YOUR MOMENTUM</small><h2>Study plan <span>{tasks.length}</span></h2></div><Link href="/study#planner">See all <ArrowRight size={14}/></Link></header>
      {tasks.length?<div className="ed-dashboard-reference-task-list">{tasks.slice(0,3).map(task=><article key={task.id}><span><CheckCircle2 size={16}/></span><div><strong>{task.title}</strong><small>{taskDate(task.due_on)}</small></div></article>)}</div>:<p className="ed-dashboard-reference-empty">{data?.unavailable?'Your study plan could not be loaded.':'You are all caught up. No pending study tasks.'}</p>}
     </div>
     <div className="ed-dashboard-reference-lower-card">
      <header><div><small>FROM YOUR INSTITUTE</small><h2>Announcements</h2></div><Link href="/notifications" aria-label="All notifications"><ArrowUpRight size={16}/></Link></header>
      {data?.announcementsUnavailable?<p className="ed-dashboard-reference-empty">Announcements are temporarily unavailable.</p>:
       data?.announcements.length?<div className="ed-dashboard-reference-announcements">{data.announcements.slice(0,2).map(item=><article key={item.id}><small>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(item.created_at))}</small><strong>{item.title}</strong><p>{item.body}</p></article>)}</div>:
       <p className="ed-dashboard-reference-empty">No new announcements.</p>}
     </div>
    </section>
    {data?.unavailable&&<p className="ed-dashboard-data-notice" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</p>}
   </main>

   <aside className="ed-dashboard-reference-sidebar">
    <section className="ed-dashboard-reference-calendar" aria-labelledby="ed-dashboard-calendar-title">
     <header className="ed-dashboard-reference-section-title"><h2 id="ed-dashboard-calendar-title">Lesson schedule</h2><Link href={monthHref(selectedMonth)} aria-label="Open full calendar"><ArrowUpRight size={15}/></Link></header>
     <div className="ed-dashboard-reference-month"><strong>{monthLabel}</strong><div><Link href={prevHref} aria-label="Previous month"><ChevronLeft size={19}/></Link><Link href={nextHref} aria-label="Next month"><ChevronRight size={19}/></Link></div></div>
     <div className="ed-dashboard-reference-calendar-grid" aria-label={monthLabel}>
      {['MON','TUE','WED','THU','FRI','SAT','SUN'].map(day=><span className="weekday" key={day}>{day}</span>)}
      {slots.map((day,index)=>day===null?<span className="empty-day" key={'blank-'+index}/>:<span key={day} className={'day'+(day===todayDay?' today':'')+(eventDays.has(day)?' has-event':'')}>{day}</span>)}
     </div>
     <div className="ed-dashboard-reference-calendar-legend"><span><i className="today-dot"/> Today</span><span><i className="event-dot"/> Class</span></div>
    </section>

    <section className="ed-dashboard-reference-resources" aria-labelledby="ed-dashboard-resources-title">
     <header className="ed-dashboard-reference-section-title"><h2 id="ed-dashboard-resources-title">Continue exploring</h2><Link href="/library">Library <ArrowRight size={14}/></Link></header>
     <div>{resources.map((item,index)=><Link href={'/study/'+item.id} className={'ed-dashboard-reference-resource tone-'+(index===0?'mint':index===1?'pink':'lilac')} key={item.id}>
      <span className="ed-dashboard-reference-resource-icon">{index===0?<BookOpen size={20}/>:index===1?<Target size={20}/>:<Sparkles size={20}/>}</span>
      <span className="ed-dashboard-reference-resource-copy"><strong>{item.title}</strong><small>{item.subject} · {item.minutes} min</small></span>
      <ArrowUpRight size={17}/>
     </Link>)}</div>
    </section>
   </aside>
  </div>

  <section className="ed-dashboard-reference-toolkit">
   <header className="ed-dashboard-reference-section-title"><h2>More ways to learn</h2><Link href="/library">All resources <ArrowRight size={14}/></Link></header>
   <div>{[
    {label:'Digital library',href:'/library',Icon:BookOpen},
    {label:'Practice tests',href:'/tests',Icon:ClipboardCheck},
    {label:'Discussions',href:'/discussions',Icon:Users},
    {label:'My doubts',href:'/doubts',Icon:MessageCircle},
    {label:'Revision',href:'/revision',Icon:Zap},
    {label:'Study assistant',href:'/ai',Icon:Sparkles}
   ].map(({label,href,Icon})=><Link href={href} key={href}><Icon size={18}/><span>{label}</span><ArrowUpRight size={14}/></Link>)}</div>
  </section>
  {otherWorkspaces.length>0&&<section className="ed-dashboard-other-workspaces"><span>Other workspaces</span>{otherWorkspaces.map(item=><Link key={item.href} href={item.href}>{item.label}<ArrowUpRight size={13}/></Link>)}</section>}
 </div>;
}

export async function StudentHome({active='home',query={}}:{
 active:'home'|'study';
 query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}
}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact>
  <StudentDashboard data={data} query={query} signedIn={!!session.signedIn} active={active}/>
 </StudyFrame>;
}
