import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ChevronLeft,ChevronRight,
 ClipboardCheck,Clock3,GraduationCap,MessageCircle,Sparkles,Target,Video
} from 'lucide-react';
import {lessons as studyLessons} from '@/lib/study/lessons.mjs';
import {studentHomeData,type StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {StudyFrame} from './studio';
import {uiSession} from '@/lib/ui-session';

type OverviewQuery={batch?:string;month?:string};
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

export function StudentOverviewView({data,query}:{data:StudentData|null;query:OverviewQuery}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const now=new Date();
 const nowMs=now.getTime();
 const todayKey=indiaDate(now.toISOString());
 const todayClasses=classes.filter(item=>indiaDate(item.starts_at)===todayKey);
 const nextClasses=classes.filter(item=>new Date(item.ends_at||item.starts_at).getTime()>=nowMs).slice(0,4);
 const nextClass=nextClasses[0];
 const openTasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>{
  if(a.due_on&&b.due_on)return a.due_on.localeCompare(b.due_on);
  if(a.due_on)return -1;if(b.due_on)return 1;return 0;
 });
 const completedTasks=(data?.tasks||[]).filter(item=>item.done).length;
 const completedIds=new Set(data?.completed||[]);
 const completedLessons=completedIds.size;
 const lessonsBySubject=Array.from(new Set(studyLessons.map(item=>item.subject))).map(subject=>{
  const rows=studyLessons.filter(item=>item.subject===subject);
  const done=rows.filter(item=>completedIds.has(item.id)).length;
  return {subject,total:rows.length,done,percent:rows.length?Math.round(done/rows.length*100):0};
 }).sort((a,b)=>b.done-a.done||a.subject.localeCompare(b.subject));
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
 const calendarHref=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const classesHref=batch?scopedLink('/classes',batch.org_id,batch.id):'/classes';
 const plannerHref=batch?'/study?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id):'/study';
 const firstName=(data?.displayName||'').trim().split(/\s+/)[0];
 const dateLabel=displayDate(now.toISOString(),'long');
 const announcements=data?.announcements||[];
 const subjectRows=lessonsBySubject.slice(0,5);
 const totalSelfStudy=studyLessons.length;
 const lessonCompletion=totalSelfStudy?Math.round(completedLessons/totalSelfStudy*100):0;
 const classesThisWeek=classes.filter(item=>new Date(item.starts_at).getTime()>=nowMs&&new Date(item.starts_at).getTime()<=nowMs+7*24*60*60*1000).length;

 return <div className="ec-lt-overview" data-ec-overview="learner">
  <header className="ec-lt-page-heading">
   <div><span className="ec-lt-eyebrow">STUDENT SPACE / OVERVIEW</span><h1>{greeting()}, {firstName||'there'}.</h1><p>{dateLabel}. Pick up where you left off and keep your learning moving.</p></div>
   <div className="ec-lt-heading-actions">
    {batches.length>1&&<form action="/home" method="get" className="ec-lt-course-switch"><label htmlFor="ec-lt-batch">Learning space</label><select name="batch" id="ec-lt-batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.org_id+':'+item.id} value={item.id}>{item.title}</option>)}</select>{query.month&&<input type="hidden" name="month" value={query.month}/>}<button className="btn" type="submit">Switch</button></form>}
    <Link className="btn pri" href={plannerHref}><Target className="i"/> Study planner</Link>
   </div>
  </header>

  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some student records could not be refreshed. The figures below include only information that loaded successfully.</div>}

  <section className="ec-lt-welcome" aria-label="Welcome back">
   <div className="ec-lt-welcome-copy"><span className="ec-lt-welcome-kicker"><Sparkles size={14}/> YOUR LEARNING SPACE</span><h2>Good to have you back{firstName?', '+firstName:''}.</h2><p>Make today count. Review your next class, continue a lesson or add one small task to your plan.</p><div className="ec-lt-welcome-actions"><Link href="/library" className="ec-lt-welcome-primary">Continue learning <ArrowRight size={16}/></Link><Link href={classesHref} className="ec-lt-welcome-secondary">View class schedule</Link></div></div>
   <div className="ec-lt-welcome-art" aria-hidden="true"><span className="ec-lt-art-orbit"/><span className="ec-lt-art-sun"/><div className="ec-lt-art-calendar"><span>THIS WEEK</span><strong>{classesThisWeek}</strong><small>upcoming classes</small><div><i/><i/><i/><i/><i/><i/><i/></div></div><div className="ec-lt-art-book"><BookOpen size={42}/><span>Keep growing</span></div><span className="ec-lt-art-spark">✦</span></div>
   <div className="ec-lt-welcome-stats"><span><b>{batches.length}</b><small>Active courses</small></span><span><b>{classes.length}</b><small>Upcoming classes</small></span><span><b>{completedLessons}</b><small>Lessons completed</small></span></div>
  </section>

  <div className="ec-lt-main-grid">
   <main className="ec-lt-main-column">
    <section className="ec-lt-panel ec-lt-learning-panel">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">YOUR LEARNING JOURNEY</span><h2>Learning progress</h2><p>Progress is based on saved self-study lesson completions.</p></div><Link href="/progress" className="ec-lt-text-link">View all <ArrowUpRight size={15}/></Link></header>
     <div className="ec-lt-progress-overall"><div className="ec-lt-progress-ring" style={{'--ec-lt-progress':lessonCompletion+'%'} as React.CSSProperties}><strong>{lessonCompletion}%</strong><small>complete</small></div><div><strong>{completedLessons} of {totalSelfStudy} lessons completed</strong><p>Keep building your learning record one lesson at a time.</p></div></div>
     <div className="ec-lt-progress-list">{subjectRows.map((item,index)=><article className="ec-lt-progress-row" key={item.subject}><span className={'ec-lt-subject-icon tone-'+(index%4)}>{index===0?<BookOpen size={18}/>:index===1?<Target size={18}/>:index===2?<ClipboardCheck size={18}/>:<GraduationCap size={18}/>}</span><div className="ec-lt-progress-copy"><div><strong>{item.subject}</strong><small>{item.done} of {item.total} lessons</small></div><div className="ec-lt-progress-track" role="progressbar" aria-label={item.subject+' progress'} aria-valuenow={item.percent} aria-valuemin={0} aria-valuemax={100}><i style={{width:item.percent+'%'}}/></div></div><b className="ec-lt-progress-value">{item.percent}%</b></article>)}
      {!subjectRows.length&&<div className="ec-lt-empty">Study resources will appear here when lessons are available.</div>}
     </div>
    </section>

    <section className="ec-lt-panel ec-lt-courses-panel">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">YOUR CLASSROOMS</span><h2>My courses</h2><p>Institution-confirmed active enrolments.</p></div><Link href="/my-batches" className="ec-lt-text-link">All courses <ArrowUpRight size={15}/></Link></header>
     {batches.length?<div className="ec-lt-course-list">{batches.slice(0,4).map(item=>{
      const upcoming=classes.find(session=>session.batch_id===item.id);
      return <article className="ec-lt-course-row" key={item.org_id+':'+item.id}><span className="ec-lt-course-emblem"><GraduationCap size={20}/></span><div className="ec-lt-course-copy"><strong>{item.title}</strong><small>{upcoming?'Next class: '+displayDate(upcoming.starts_at)+' · '+displayTime(upcoming.starts_at):'Your institution learning space'}</small></div><span className="ec-lt-active-pill">Active</span><Link href={scopedLink('/learning',item.org_id,item.id)} aria-label={'Open '+item.title}><ArrowUpRight size={18}/></Link></article>;
     })}</div>:<div className="ec-lt-empty"><strong>Your course list is ready for you.</strong><p>Once your institution confirms an enrolment, the course will appear here.</p><Link className="ec-lt-text-link" href="/courses">Explore courses <ArrowRight size={15}/></Link></div>}
    </section>

    <section className="ec-lt-panel ec-lt-announcements-panel">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">FROM YOUR INSTITUTION</span><h2>Announcements</h2></div><Link href="/announcements" className="ec-lt-text-link">All updates <ArrowUpRight size={15}/></Link></header>
     {data?.announcementsUnavailable?<p className="ec-lt-empty">Announcements are temporarily unavailable. Please try again later.</p>:announcements.length?<div className="ec-lt-announcement-list">{announcements.slice(0,3).map(item=><article key={item.id}><span className="ec-lt-announcement-date">{displayDate(item.created_at)}</span><div><strong>{item.title}</strong><p>{item.body}</p></div></article>)}</div>:<p className="ec-lt-empty">New notices from your institution will appear here.</p>}
    </section>
   </main>

   <aside className="ec-lt-side-column">
    <section className="ec-lt-panel ec-lt-calendar-panel">
     <header className="ec-lt-calendar-heading"><div><span className="ec-lt-eyebrow">YOUR SCHEDULE</span><h2>{monthLabel}</h2></div><div className="ec-lt-calendar-controls"><Link href={monthHref(monthKey(prev.getUTCFullYear(),prev.getUTCMonth()+1))} aria-label="Previous month"><ChevronLeft size={17}/></Link><Link href={monthHref(monthKey(next.getUTCFullYear(),next.getUTCMonth()+1))} aria-label="Next month"><ChevronRight size={17}/></Link></div></header>
     <div className="ec-lt-calendar-grid" aria-label={monthLabel}>{['M','T','W','T','F','S','S'].map((day,index)=><span className="weekday" key={day+index}>{day}</span>)}{calendarSlots.map((day,index)=>day===null?<span className="blank" key={'blank-'+index}/>:<span key={day} className={'date'+(day===todayDay?' today':'')+(classDaySet.has(day)?' has-class':'')}>{day}</span>)}</div>
     <div className="ec-lt-calendar-legend"><span><i className="today-dot"/>Today</span><span><i className="class-dot"/>Class day</span></div>
     <Link href={calendarHref} className="ec-lt-panel-footer-link">Open academic calendar <ArrowRight size={15}/></Link>
    </section>

    <section className="ec-lt-panel ec-lt-next-panel">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">UP NEXT</span><h2>Upcoming classes</h2></div><Link href={classesHref} className="ec-lt-icon-link" aria-label="Open class schedule"><ArrowUpRight size={17}/></Link></header>
     {nextClasses.length?<div className="ec-lt-next-list">{nextClasses.map(item=><article key={item.id}><div className="ec-lt-next-time"><strong>{displayTime(item.starts_at)}</strong><small>{displayDate(item.starts_at)}</small></div><div className="ec-lt-next-copy"><strong>{item.title}</strong><small>{batches.find(b=>b.id===item.batch_id)?.title||'Your course'}</small></div>{item.meeting_url&&<a href={item.meeting_url} target="_blank" rel="noopener noreferrer" aria-label={'Join '+item.title}><Video size={16}/></a>}</article>)}</div>:<div className="ec-lt-empty"><strong>No upcoming classes yet.</strong><p>Published timetable sessions will appear here.</p></div>}
     {nextClass?.meeting_url&&<a className="ec-lt-join-button" href={nextClass.meeting_url} target="_blank" rel="noopener noreferrer"><Video size={16}/> Join next class</a>}
    </section>

    <section className="ec-lt-panel ec-lt-stats-panel">
     <span className="ec-lt-eyebrow">A LITTLE MOMENTUM</span><h2>Your study snapshot</h2>
     <div className="ec-lt-snapshot-grid"><div><BookOpen size={17}/><strong>{openTasks.length}</strong><small>Open tasks</small></div><div><CheckCircle2 size={17}/><strong>{completedTasks}</strong><small>Tasks done</small></div><div><CalendarDays size={17}/><strong>{todayClasses.length}</strong><small>Classes today</small></div></div>
     <Link href={plannerHref} className="ec-lt-panel-footer-link">Manage your study plan <ArrowRight size={15}/></Link>
    </section>
   </aside>
  </div>

  <div className="ec-lt-bottom-grid">
   <section className="ec-lt-panel ec-lt-activity-panel">
    <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">SELF-STUDY RECORD</span><h2>Lessons learned</h2><p>Completed lessons by subject, from your saved account activity.</p></div><Link href="/progress" className="ec-lt-text-link">Progress details <ArrowUpRight size={15}/></Link></header>
    {subjectRows.length?<div className="ec-lt-subject-chart">{subjectRows.map((item,index)=><div className="ec-lt-chart-column" key={item.subject}><div className="ec-lt-chart-bar-wrap"><i className={'tone-'+(index%4)} style={{height:(item.total?Math.max(5,item.done/item.total*100):0)+'%'}}/><span>{item.done}/{item.total}</span></div><small>{item.subject}</small></div>)}</div>:<p className="ec-lt-empty">Your activity chart will appear when study lessons are available.</p>}
   </section>
   <section className="ec-lt-panel ec-lt-badges-panel">
    <div className="ec-lt-badge-art" aria-hidden="true"><span>✦</span><AwardMark/></div>
    <div><span className="ec-lt-eyebrow">CELEBRATE YOUR EFFORT</span><h2>Every lesson is progress.</h2><p>Explore learning milestones earned from your study and practice activity.</p><Link href="/achievements" className="ec-lt-badge-link">Explore badges <ArrowRight size={15}/></Link></div>
   </section>
  </div>
 </div>;
}

function AwardMark(){return <span className="ec-lt-award-mark"><GraduationCap size={29}/></span>}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact>
  <StudentOverviewView data={data} query={query}/>
 </StudyFrame>;
}
