import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ChevronLeft,ChevronRight,
 ClipboardCheck,Clock3,GraduationCap,MessageCircle,Search,Video
} from 'lucide-react';
import {lessons as studyLessons} from '@/lib/study/lessons.mjs';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

function indiaDate(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
}
function displayDate(value:string,style:'short'|'long'='short'){
 const d=new Date(value);
 if(Number.isNaN(d.getTime()))return 'Date not available';
 return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',...(style==='long'?{weekday:'long',day:'numeric',month:'long'}:{day:'numeric',month:'short'})}).format(d);
}
function displayTime(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(d);
}
function monthKey(year:number,month:number){return year+'-'+String(month).padStart(2,'0')}
function greeting(now=new Date()){
 const hour=Number(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(now));
 return hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
}
function Dashboard({data,query,signedIn}:{data:StudentData|null;query:{batch?:string;month?:string};signedIn:boolean}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const now=new Date();
 const todayKey=indiaDate(now.toISOString());
 const todayClasses=classes.filter(item=>indiaDate(item.starts_at)===todayKey);
 const nextClasses=classes.filter(item=>new Date(item.starts_at).getTime()>=now.getTime()).slice(0,5);
 const openTasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;if(b.due_on)return 1;return 0;
 });
 const completedTasks=(data?.tasks||[]).filter(item=>item.done).length;
 const completedLessons=data?.completed.length||0;
 const thisWeekEnd=new Date(now.getTime()+7*24*60*60*1000);
 const classesThisWeek=classes.filter(item=>new Date(item.starts_at).getTime()>=now.getTime()&&new Date(item.starts_at).getTime()<=thisWeekEnd.getTime()).length;
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(now);
 const [year,month]=selectedMonth.split('-').map(Number);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,month-1,15,12)));
 const firstWeekday=(new Date(Date.UTC(year,month-1,1)).getUTCDay()+6)%7;
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 const calendarSlots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,i)=>i+1)];
 while(calendarSlots.length%7)calendarSlots.push(null);
 const classDaySet=new Set(classes.filter(item=>indiaDate(item.starts_at).slice(0,7)===selectedMonth).map(item=>Number(indiaDate(item.starts_at).slice(-2))));
 const todayDay=indiaDate(now.toISOString()).slice(0,7)===selectedMonth?Number(indiaDate(now.toISOString()).slice(-2)):0;
 const prev=new Date(Date.UTC(year,month-2,1)),next=new Date(Date.UTC(year,month,1));
 const calendarBase=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const monthHref=(value:string)=>calendarBase+(calendarBase.includes('?')?'&':'?')+'month='+encodeURIComponent(value);
 const nextClass=nextClasses[0];
 const courseHref=batch?scopedLink('/learning',batch.org_id,batch.id):'/my-batches';
 const classesHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const calendarHref=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const fullName=data?.displayName?.trim()||'';
 const firstName=fullName.split(/\s+/)[0];
 const dateLabel=displayDate(now.toISOString(),'long');
 const announcements=data?.announcements||[];
 const tasksToShow=openTasks.slice(0,5);
 return <div className="ec-cp-dashboard">
  <header className="ph">
   <div>
    <div className="crumb">STUDENT SPACE <span aria-hidden="true">/</span> OVERVIEW</div>
    <h1>{greeting()} {firstName?firstName+',':'there'} </h1>
    <p>{dateLabel}. Here is what is happening with your learning.</p>
   </div>
   <div className="row ec-cp-head-actions">
    {batches.length>1&&<form action="/home" method="get" className="ec-cp-batch-select">
     <label htmlFor="ec-cp-batch">My course</label>
     <select name="batch" id="ec-cp-batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.org_id+':'+item.id} value={item.id}>{item.title}</option>)}</select>
     {query.month&&<input type="hidden" name="month" value={query.month}/>}
     <button className="btn" type="submit">Switch</button>
    </form>}
    <Link className="btn pri" href="/batches"><GraduationCap className="i"/> Explore courses</Link>
   </div>
  </header>
  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some student records could not be refreshed. Figures below include only the information that loaded successfully.</div>}
  <section className="g g4" aria-label="Learning overview">
   <article className="card kpi">
    <span className="l"><BookOpen className="i"/> Active courses</span>
    <span className="v">{batches.length}</span>
    <span className="d ec-cp-stat-note">{batches.length===1?'One active enrolment':'Institution-confirmed enrolments'}</span>
   </article>
   <article className="card kpi">
    <span className="l"><CalendarDays className="i"/> Classes this week</span>
    <span className="v">{classesThisWeek}</span>
    <span className="d ec-cp-stat-note">{todayClasses.length} scheduled today</span>
   </article>
   <article className="card kpi">
    <span className="l"><ClipboardCheck className="i"/> Open study tasks</span>
    <span className="v">{openTasks.length}</span>
    <span className="d ec-cp-stat-note">{completedTasks} completed in your planner</span>
   </article>
   <article className="card kpi">
    <span className="l"><CheckCircle2 className="i"/> Lessons completed</span>
    <span className="v">{completedLessons}</span>
    <span className="d ec-cp-stat-note">Saved self-study lessons</span>
   </article>
  </section>
  <section className="g g21 ec-cp-primary-grid">
   <section className="card">
    <h2>Upcoming classes <small>{nextClasses.length?'Your next sessions':'Your timetable'}</small><Link className="btn ghost" href={classesHref}>Full timetable <ArrowUpRight className="i"/></Link></h2>
    {nextClasses.length?<div className="ec-cp-agenda">{nextClasses.map((item,index)=><article className="ec-cp-agenda-row" key={item.id}>
     <time className="ec-cp-time" dateTime={item.starts_at}>{displayTime(item.starts_at)}<small>{displayDate(item.starts_at)}</small></time>
     <span className="ec-cp-agenda-bar" aria-hidden="true" style={{background:index%2?'var(--c3)':'var(--accent)'}}/>
     <div className="ec-cp-agenda-copy"><strong>{item.title}</strong><small>{batches.find(b=>b.id===item.batch_id)?.title||'Your course'} · {displayTime(item.starts_at)}{item.ends_at?' – '+displayTime(item.ends_at):''}</small></div>
     <Link href={scopedLink('/classes',item.org_id,item.batch_id)} aria-label={'Open '+item.title}>View <ArrowUpRight className="i"/></Link>
    </article>)}</div>:<div className="ec-cp-empty"><strong>No upcoming classes are published.</strong><p>When your institution publishes a class for your active course, it will appear here.</p><Link href={classesHref} className="btn">Open timetable <ArrowRight className="i"/></Link></div>}
   </section>
   <section className="card">
    <h2>{monthLabel}<small>Class calendar</small></h2>
    <div className="ec-cp-calendar-tools"><Link href={monthHref(monthKey(prev.getUTCFullYear(),prev.getUTCMonth()+1))} aria-label="Previous month"><ChevronLeft className="i"/></Link><Link href={monthHref(monthKey(next.getUTCFullYear(),next.getUTCMonth()+1))} aria-label="Next month"><ChevronRight className="i"/></Link></div>
    <div className="ec-cp-mini-cal" aria-label={monthLabel}>
     {['M','T','W','T','F','S','S'].map((day,index)=><span className="hd" key={day+index}>{day}</span>)}
     {calendarSlots.map((day,index)=>day===null?<span className="empty" key={'empty-'+index}/>:<span key={day} className={'day'+(day===todayDay?' today':'')+(classDaySet.has(day)?' has-event':'')}>{day}</span>)}
    </div>
    <div className="ec-cp-calendar-legend"><span><i className="today-dot"/> Today</span><span><i className="event-dot"/> Class day</span></div>
    <Link href={calendarHref} className="ec-cp-panel-link">Open full calendar <ArrowRight className="i"/></Link>
   </section>
  </section>
  <section className="g g21 ec-cp-secondary-grid">
   <section className="card">
    <h2>Your courses <small>Active enrolments</small><Link className="btn ghost" href="/my-batches">All courses <ArrowUpRight className="i"/></Link></h2>
    {batches.length?<div className="tw"><table className="ec-cp-course-table"><thead><tr><th>Course</th><th>Next class</th><th>Status</th><th></th></tr></thead><tbody>{batches.map(item=>{
      const upcoming=classes.find(session=>session.batch_id===item.id);
      return <tr key={item.org_id+':'+item.id}><td><div className="ec-cp-course"><span className="ec-cp-course-mark"><GraduationCap className="i"/></span><span className="ec-cp-course-copy"><strong>{item.title}</strong><small>Active institutional enrolment</small></span></div></td><td>{upcoming?<span className="ec-cp-next-date">{displayDate(upcoming.starts_at)} · {displayTime(upcoming.starts_at)}</span>:<span className="ec-cp-stat-note">Not scheduled</span>}</td><td><span className="pill p-good">Active</span></td><td><Link className="ec-cp-course-link" href={scopedLink('/learning',item.org_id,item.id)} aria-label={'Open '+item.title}><ArrowUpRight className="i"/></Link></td></tr>;
    })}</tbody></table></div>:<div className="ec-cp-empty"><strong>No active courses yet.</strong><p>Published courses and batches are available to explore. Your enrolled courses will appear here once the institution confirms your enrolment.</p><Link className="btn pri" href="/batches">Explore batches <ArrowRight className="i"/></Link></div>}
   </section>
   <section className="card">
    <h2>Study tasks <small>Personal planner</small><Link className="btn ghost" href="/study#planner">Manage <ArrowUpRight className="i"/></Link></h2>
    {tasksToShow.length?<ul className="list ec-cp-task-list">{tasksToShow.map(task=><li key={task.id}><span className="ec-cp-task-check"><CheckCircle2 className="i"/></span><div className="grow"><b>{task.title}</b><span>{task.due_on?'Due '+new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(new Date(task.due_on+'T12:00:00+05:30')):'No due date set'}</span></div><span className="pill p-warn">Open</span></li>)}</ul>:<div className="ec-cp-empty"><strong>Your study planner is clear.</strong><p>Add a small goal to make your next study session easier to begin.</p><Link className="btn" href="/study#planner">Open study planner <ArrowRight className="i"/></Link></div>}
    {completedTasks>0&&<p className="ec-cp-completed-hint">{completedTasks} completed task{completedTasks===1?'':'s'} saved in your planner.</p>}
   </section>
  </section>
  <section className="g g21 ec-cp-lower-grid">
   <section className="card">
    <h2>Announcements <small>From your institution</small><Link className="btn ghost" href="/announcements">All updates <ArrowUpRight className="i"/></Link></h2>
    {data?.announcementsUnavailable?<div className="ec-cp-empty"><strong>Announcements are temporarily unavailable.</strong><p>Try again later.</p></div>:announcements.length?<ul className="list ec-cp-announcements">{announcements.slice(0,4).map(item=><li key={item.id}><span className="ec-cp-announcement-date">{displayDate(item.created_at)}</span><div className="grow"><b>{item.title}</b><span>{item.body}</span></div><ArrowUpRight className="i"/></li>)}</ul>:<div className="ec-cp-empty"><strong>No new announcements.</strong><p>New institution updates will show here.</p></div>}
   </section>
   <section className="card">
    <h2>Quick access <small>Go straight to a learning tool</small></h2>
    <div className="ec-cp-action-grid">
     <Link className="ec-cp-action" href="/mock-tests"><Target className="i"/> Practice tests</Link>
     <Link className="ec-cp-action" href="/library"><BookOpen className="i"/> Study library</Link>
     <Link className="ec-cp-action" href="/doubts"><MessageCircle className="i"/> Ask a doubt</Link>
     <Link className="ec-cp-action" href="/lectures"><Video className="i"/> Recorded lessons</Link>
    </div>
    <div className="ec-cp-progress-note"><span><CheckCircle2 className="i"/> Self-study progress</span><strong>{completedLessons} lessons completed</strong><Link href="/progress">View progress <ArrowRight className="i"/></Link></div>
   </section>
  </section>
 </div>;
}
export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact>
  <Dashboard data={data} query={query} signedIn={!!session.signedIn}/>
 </StudyFrame>;
}
