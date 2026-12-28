import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,Award,BookOpen,CalendarDays,CheckCircle2,
 ChevronLeft,ChevronRight,ClipboardList,Clock3,GraduationCap,Sparkles,Target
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
function monthKey(year:number,month:number){return year+'-'+String(month).padStart(2,'0')}
function monthLabel(value:string){
 const [year,month]=value.split('-').map(Number);
 return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,month-1,15,12)));
}
function classDate(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'Date to be confirmed':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(d);
}
function classTime(start:string,end:string){
 const format=(value:string)=>new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(value));
 return format(start)+(end?' – '+format(end):'');
}
function taskDueLabel(value:string|null,today:string){
 if(!value)return 'No due date';
 const [year,month,day]=value.split('-').map(Number);
 const date=new Date(Date.UTC(year,month-1,day,12));
 const label=new Intl.DateTimeFormat('en-IN',{day:'numeric',month:'short'}).format(date);
 return value<today?'Overdue · '+label:'Due '+label;
}
function StudentIllustration(){
 return <svg className="ec-lt-welcome-illustration" viewBox="0 0 320 204" role="img" aria-label="Illustration of a student studying beside a stack of books">
  <circle cx="178" cy="101" r="82" fill="#f7d778"/>
  <circle cx="178" cy="101" r="96" fill="none" stroke="#e9bd5c" strokeDasharray="3 8" strokeWidth="1.5"/>
  <path d="M28 159c34-15 54-11 77 2m151-5c17-8 32-8 42-3" fill="none" stroke="#d4ad65" strokeWidth="3" strokeLinecap="round"/>
  <rect x="31" y="99" width="104" height="70" rx="9" fill="#fffaf0" stroke="#e7d6ac" strokeWidth="1.5"/>
  <rect x="40" y="89" width="90" height="12" rx="4" fill="#b7c9b5"/>
  <path d="M47 104h73M47 116h57M47 128h63" stroke="#e1d6bf" strokeWidth="3" strokeLinecap="round"/>
  <path d="M46 159h82" stroke="#d5b989" strokeWidth="2" strokeLinecap="round"/>
  <rect x="42" y="145" width="87" height="12" rx="4" fill="#e9aa82"/>
  <path d="M174 142c-4-22 3-37 18-46 16-10 37-1 41 18l4 41h-62z" fill="#698c83"/>
  <circle cx="206" cy="76" r="22" fill="#eebf9b"/>
  <path d="M184 76c-3-23 19-35 37-24 9 5 13 14 10 26-10-3-15-10-18-17-6 10-15 14-29 15z" fill="#3d3a37"/>
  <path d="M191 95c8 7 21 8 30 0" fill="none" stroke="#c7836b" strokeWidth="2" strokeLinecap="round"/>
  <path d="M174 119l-24 28m75-25 19 24" stroke="#eebf9b" strokeWidth="12" strokeLinecap="round"/>
  <path d="M151 148l-13 22m102-22 13 22" stroke="#526a65" strokeWidth="8" strokeLinecap="round"/>
  <path d="M160 127l34 12 35-14" fill="none" stroke="#fff7e3" strokeWidth="5" strokeLinecap="round"/>
  <rect x="222" y="28" width="70" height="46" rx="10" fill="#fffdf7" stroke="#e9d7a7"/>
  <circle cx="239" cy="45" r="5" fill="#8fae9b"/>
  <path d="M251 43h28M251 53h19M233 63h43" stroke="#e8ddc6" strokeWidth="3" strokeLinecap="round"/>
  <path d="M21 46l5 9 10 2-10 3-5 9-4-9-10-3 10-2z" fill="#e9b45d"/>
  <circle cx="280" cy="115" r="5" fill="#de9c76"/>
  <circle cx="151" cy="26" r="4" fill="#d7a65c"/>
 </svg>;
}
function CompletionChart({activity}:{activity:StudentData['completedActivity']}) {
 const now=new Date();
 const months=Array.from({length:6},(_,index)=>{
  const d=new Date(now.getFullYear(),now.getMonth()-(5-index),1);
  const key=monthKey(d.getFullYear(),d.getMonth()+1);
  const count=activity.filter(item=>indiaDate(item.completedAt).slice(0,7)===key).length;
  return {key,label:new Intl.DateTimeFormat('en-IN',{month:'short'}).format(d),count};
 });
 const max=Math.max(1,...months.map(item=>item.count));
 const points=months.map((item,index)=>({x:24+index*88,y:116-(item.count/max)*78,...item}));
 const path=points.map((point,index)=>(index?'L':'M')+point.x+' '+point.y).join(' ');
 const area=path+' L 464 128 L 24 128 Z';
 return <section className="ec-lt-panel ec-lt-activity-panel" data-reference-region="lessons-chart">
  <header className="ec-lt-panel-heading">
   <div><span className="ec-lt-eyebrow">YOUR LEARNING ACTIVITY</span><h2>Lessons learned</h2></div>
   <Link href="/progress" className="ec-lt-text-link">View progress <ArrowUpRight size={15}/></Link>
  </header>
  <div className="ec-lt-chart-legend"><span><i/> Lessons completed</span><span className="ec-lt-chart-range">Last 6 months</span></div>
  <svg className="ec-lt-line-chart" viewBox="0 0 488 164" role="img" aria-label="Completed lessons by month over the last six months">
   <g className="ec-lt-chart-grid"><path d="M24 38H464M24 82H464M24 126H464"/></g>
   <path className="ec-lt-chart-area" d={area}/>
   <path className="ec-lt-chart-line" d={path}/>
   {points.map(point=><g key={point.key}><circle className="ec-lt-chart-point" cx={point.x} cy={point.y} r="3.4"/><text x={point.x} y="151" textAnchor="middle">{point.label}</text><text className="value" x={point.x} y={Math.max(15,point.y-10)} textAnchor="middle">{point.count}</text></g>)}
  </svg>
  {!activity.length&&<p className="ec-lt-chart-empty">Your lesson activity will appear here as you complete lessons.</p>}
 </section>;
}
export function StudentOverviewView({data,query}:{data:StudentData|null;query:OverviewQuery}) {
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const completedIds=new Set(data?.completed||[]);
 const completedCatalogCount=studyLessons.filter(item=>completedIds.has(item.id)).length;
 const completionPercent=studyLessons.length?Math.round(completedCatalogCount/studyLessons.length*100):0;
 const lessonsBySubject=Array.from(new Set(studyLessons.map(item=>item.subject))).map(subject=>{
  const rows=studyLessons.filter(item=>item.subject===subject);
  const done=rows.filter(item=>completedIds.has(item.id)).length;
  return {subject,total:rows.length,done,percent:rows.length?Math.round(done/rows.length*100):0};
 }).sort((a,b)=>b.done-a.done||a.subject.localeCompare(b.subject));
 const subjectRows=lessonsBySubject.slice(0,4);
 const nextLesson=studyLessons.find(item=>!completedIds.has(item.id));
 const pendingTasks=(data?.tasks||[]).filter(item=>!item.done).slice().sort((a,b)=>(a.due_on||'9999-12-31').localeCompare(b.due_on||'9999-12-31'));
 const now=new Date();
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(now);
 const [year,month]=selectedMonth.split('-').map(Number);
 const firstWeekday=new Date(Date.UTC(year,month-1,1)).getUTCDay();
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 const calendarSlots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,index)=>index+1)];
 while(calendarSlots.length%7)calendarSlots.push(null);
 const classDaySet=new Set(classes.filter(item=>indiaDate(item.starts_at).slice(0,7)===selectedMonth).map(item=>Number(indiaDate(item.starts_at).slice(-2))));
 const todayDate=indiaDate(now.toISOString());
 const todayDay=todayDate.slice(0,7)===selectedMonth?Number(todayDate.slice(-2)):0;
 const previous=new Date(Date.UTC(year,month-2,1));
 const next=new Date(Date.UTC(year,month,1));
 const calendarHref=batch?scopedLink('/calendar',batch.org_id,batch.id):'/calendar';
 const monthHref=(value:string)=>calendarHref+(calendarHref.includes('?')?'&':'?')+'month='+encodeURIComponent(value);
 const firstName=(data?.displayName||'').trim().split(/\s+/)[0];
 const hour=Number(new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'2-digit',hourCycle:'h23'}).format(now));
 const greeting=hour<12?'Good morning':hour<17?'Good afternoon':'Good evening';
 const dateHeading=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'long',day:'numeric',month:'long'}).format(now);
 const upcomingClasses=classes.slice(0,3);
 const hasCompletedLessons=completedCatalogCount>0;
 const nextLessonHref=nextLesson?'/study/'+nextLesson.id:'/library';

 return <div className="ec-lt-overview" data-ec-overview="learner">
  <header className="ec-lt-dashboard-head" data-reference-region="dashboard-heading">
   <div className="ec-lt-dashboard-heading-copy"><span className="ec-lt-dashboard-kicker">YOUR LEARNING SPACE</span><h1>Dashboard</h1><p>{dateHeading} <span aria-hidden="true">·</span> A fresh day to make progress.</p></div>
   {batches.length>1&&<form action="/home" method="get" className="ec-lt-course-switch"><label htmlFor="ec-lt-batch">Your course</label><select name="batch" id="ec-lt-batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.org_id+':'+item.id} value={item.id}>{item.title}</option>)}</select><button className="ec-lt-switch-button" type="submit">Switch</button></form>}
  </header>

  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some student records could not be refreshed. Only records that loaded successfully are shown.</div>}

  <section className="ec-lt-welcome" aria-label="Welcome back" data-reference-region="welcome">
   <div className="ec-lt-welcome-copy">
    <span className="ec-lt-welcome-kicker"><Sparkles size={14}/> A LITTLE PROGRESS ADDS UP</span>
    <h2>{greeting}{firstName?', '+firstName:''}!</h2>
    <p>Your learning space is ready. Pick up where you left off and make today count, one lesson at a time.</p>
    <Link href={nextLessonHref} className="ec-lt-welcome-primary">{nextLesson?'Continue learning':'Explore your lessons'} <ArrowRight size={16}/></Link>
   </div>
   <div className="ec-lt-welcome-art"><StudentIllustration/><div className="ec-lt-hero-note"><span><CheckCircle2 size={14}/></span><div><strong>Keep going</strong><small>Every lesson moves you forward</small></div></div></div>
  </section>

  <section className="ec-lt-stat-grid" aria-label="Learning overview">
   <article className="ec-lt-stat-card stat-lessons">
    <span className="ec-lt-stat-icon"><BookOpen size={19}/></span>
    <div className="ec-lt-stat-copy"><span>LESSONS COMPLETED</span><strong>{completedCatalogCount}<small> / {studyLessons.length}</small></strong><div className="ec-lt-stat-track"><i style={{width:completionPercent+'%'}}/></div></div>
    <b>{completionPercent}%</b>
   </article>
   <article className="ec-lt-stat-card stat-classes">
    <span className="ec-lt-stat-icon"><CalendarDays size={19}/></span>
    <div className="ec-lt-stat-copy"><span>UPCOMING CLASSES</span><strong>{classes.length}</strong><small>Scheduled sessions</small></div>
   </article>
   <article className="ec-lt-stat-card stat-tasks">
    <span className="ec-lt-stat-icon"><ClipboardList size={19}/></span>
    <div className="ec-lt-stat-copy"><span>STUDY TASKS</span><strong>{pendingTasks.length}</strong><small>Still to complete</small></div>
   </article>
  </section>

  <div className="ec-lt-main-grid" data-reference-region="primary-dashboard-grid">
   <div className="ec-lt-main-column">
    <section className="ec-lt-next-panel" data-reference-region="next-learning">
     <div className="ec-lt-next-art"><span className="ec-lt-next-orbit"/><span className="ec-lt-next-book"><BookOpen size={30}/></span><span className="ec-lt-next-spark">✦</span></div>
     <div className="ec-lt-next-copy">
      <span className="ec-lt-eyebrow">YOUR NEXT STEP</span>
      <h2>{nextLesson?'Ready for your next lesson?':'You have explored every lesson!'}</h2>
      {nextLesson?<><p>{nextLesson.title} <span>·</span> {nextLesson.subject} <span>·</span> {nextLesson.minutes} min</p><Link href={nextLessonHref} className="ec-lt-next-link">Start lesson <ArrowRight size={15}/></Link></>:<><p>You have completed every lesson currently in your free study library.</p><Link href="/library" className="ec-lt-next-link">Explore lessons <ArrowRight size={15}/></Link></>}
     </div>
    </section>

    <section className="ec-lt-panel ec-lt-learning-panel" data-reference-region="lessons-progress">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">YOUR LEARNING JOURNEY</span><h2>Your subjects</h2></div><Link href="/progress" className="ec-lt-text-link">View progress <ArrowUpRight size={15}/></Link></header>
     <div className="ec-lt-progress-list">
      {subjectRows.map((item,index)=><article className="ec-lt-progress-row" key={item.subject}>
       <span className={'ec-lt-subject-icon tone-'+(index%4)}>{index===0?<BookOpen size={19}/>:index===1?<Target size={19}/>:index===2?<GraduationCap size={19}/>:<Sparkles size={19}/>}</span>
       <div className="ec-lt-progress-copy"><div><strong>{item.subject}</strong><small>{item.done} of {item.total} lessons</small></div><div className="ec-lt-progress-track" role="progressbar" aria-label={item.subject+' progress'} aria-valuenow={item.percent} aria-valuemin={0} aria-valuemax={100}><i style={{width:item.percent+'%'}}/></div></div>
       <b className="ec-lt-progress-value">{item.percent}%</b>
      </article>)}
      {!subjectRows.length&&<div className="ec-lt-empty">Your subjects will appear here when study resources are available.</div>}
     </div>
    </section>

    <CompletionChart activity={data?.completedActivity||[]}/>
   </div>

   <aside className="ec-lt-side-column">
    <section className="ec-lt-panel ec-lt-calendar-panel" data-reference-region="schedule-calendar">
     <header className="ec-lt-calendar-heading"><div><span className="ec-lt-eyebrow">YOUR SCHEDULE</span><h2>{monthLabel(selectedMonth)}</h2></div><div className="ec-lt-calendar-controls"><Link href={monthHref(monthKey(previous.getUTCFullYear(),previous.getUTCMonth()+1))} aria-label="Previous month"><ChevronLeft size={17}/></Link><Link href={monthHref(monthKey(next.getUTCFullYear(),next.getUTCMonth()+1))} aria-label="Next month"><ChevronRight size={17}/></Link></div></header>
     <div className="ec-lt-calendar-grid" aria-label={monthLabel(selectedMonth)}>{['S','M','T','W','T','F','S'].map((day,index)=><span className="weekday" key={day+index}>{day}</span>)}{calendarSlots.map((day,index)=>day===null?<span className="blank" key={'blank-'+index}/>:<span key={day} className={'date'+(day===todayDay?' today':'')+(classDaySet.has(day)?' has-class':'')}>{day}</span>)}</div>
     <div className="ec-lt-calendar-legend"><span><i className="today-dot"/>Today</span><span><i className="class-dot"/>Class scheduled</span></div>
     <div className="ec-lt-upcoming-list">
      <h3 className="ec-lt-upcoming-title">Upcoming classes</h3>
      {upcomingClasses.map(item=><article className="ec-lt-class-row" key={item.id}><span className="ec-lt-class-date"><strong>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'}).format(new Date(item.starts_at))}</strong><small>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(new Date(item.starts_at))}</small></span><div><strong>{item.title}</strong><small><Clock3 size={12}/>{classDate(item.starts_at)} · {classTime(item.starts_at,item.ends_at)}</small></div></article>)}
      {!upcomingClasses.length&&<p className="ec-lt-empty-inline">No upcoming classes are scheduled right now.</p>}
     </div>
     <Link href={calendarHref} className="ec-lt-panel-footer-link">Open class calendar <ArrowRight size={14}/></Link>
    </section>

    <section className="ec-lt-panel ec-lt-tasks-panel" data-reference-region="study-tasks">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">STAY ON TRACK</span><h2>Study tasks</h2></div><Link href="/study" className="ec-lt-icon-link" aria-label="Open study planner"><ArrowUpRight size={16}/></Link></header>
     <div className="ec-lt-task-list">
      {pendingTasks.slice(0,3).map(task=><Link href="/study" className="ec-lt-task-row" key={task.id}><span className="ec-lt-task-check"><CheckCircle2 size={16}/></span><span><strong>{task.title}</strong><small>{taskDueLabel(task.due_on,todayDate)}</small></span><ArrowUpRight className="ec-lt-task-arrow" size={14}/></Link>)}
      {!pendingTasks.length&&<div className="ec-lt-task-empty"><span><CheckCircle2 size={19}/></span><strong>You're all caught up</strong><small>New study tasks will appear here.</small></div>}
     </div>
     <Link href="/study" className="ec-lt-panel-footer-link">Open study planner <ArrowRight size={14}/></Link>
    </section>

    <section className="ec-lt-panel ec-lt-certificate-panel" data-reference-region="certificate-preview">
     <div className="ec-lt-certificate-preview">
      <div className="ec-lt-certificate-mark"><Award size={25}/></div>
      <div><span className="ec-lt-eyebrow">YOUR ACHIEVEMENTS</span><strong>Certificates</strong><p>{hasCompletedLessons?'Your learning progress is building toward new milestones.':'Certificates issued by your institution will appear here.'}</p><Link href="/certificates" className="ec-lt-certificate-link">View certificates <ArrowRight size={13}/></Link></div>
     </div>
    </section>
   </aside>
  </div>

  <section className="ec-lt-panel ec-lt-badges-panel" data-reference-region="badges">
   <div className="ec-lt-badge-art" aria-hidden="true"><span>✦</span><span className="ec-lt-award-mark"><Award size={30}/></span></div>
   <div className="ec-lt-badge-copy"><span className="ec-lt-eyebrow">SMALL STEPS, BIG WINS</span><h2>Every milestone matters.</h2><p>Keep showing up, completing lessons and practicing. Your achievements will collect here as you progress.</p></div>
   <Link href="/achievements" className="ec-lt-badge-link">Explore achievements <ArrowUpRight size={15}/></Link>
  </section>
 </div>;
}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}) {
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact>
  <StudentOverviewView data={data} query={query}/>
 </StudyFrame>;
}
