import Link from 'next/link';
import {
 ArrowRight,ArrowUpRight,Award,BookOpen,CalendarDays,CheckCircle2,
 ChevronLeft,ChevronRight,GraduationCap,Target,Video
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
function monthLabel(value:string){
 const [year,month]=value.split('-').map(Number);
 return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,month-1,15,12)));
}
function StudentIllustration(){
 return <svg className="ec-lt-welcome-illustration" viewBox="0 0 220 132" role="img" aria-label="Illustration of a student planning lessons on a calendar">
  <circle cx="105" cy="66" r="61" fill="#dce7e8"/>
  <circle cx="32" cy="24" r="10" fill="#e8f0ef"/>
  <circle cx="191" cy="31" r="7" fill="#f3e6d5"/>
  <rect x="20" y="22" width="110" height="94" rx="12" fill="#fffdfa" stroke="#d5dfdd"/>
  <rect x="20" y="22" width="110" height="22" rx="12" fill="#e5a47e"/>
  <path d="M20 34h110v10H20z" fill="#e5a47e"/>
  <circle cx="37" cy="33" r="2" fill="#fff6ee"/><circle cx="46" cy="33" r="2" fill="#fff6ee"/>
  <g fill="#d9e4df">
   <rect x="31" y="54" width="14" height="11" rx="3"/><rect x="52" y="54" width="14" height="11" rx="3"/><rect x="73" y="54" width="14" height="11" rx="3"/><rect x="94" y="54" width="14" height="11" rx="3"/>
   <rect x="31" y="72" width="14" height="11" rx="3"/><rect x="52" y="72" width="14" height="11" rx="3"/><rect x="73" y="72" width="14" height="11" rx="3"/><rect x="94" y="72" width="14" height="11" rx="3"/>
   <rect x="31" y="90" width="14" height="11" rx="3"/><rect x="52" y="90" width="14" height="11" rx="3"/><rect x="73" y="90" width="14" height="11" rx="3"/><rect x="94" y="90" width="14" height="11" rx="3"/>
  </g>
  <rect x="52" y="72" width="14" height="11" rx="3" fill="#e8b65f"/><rect x="94" y="90" width="14" height="11" rx="3" fill="#8da89d"/>
  <path d="M153 100c-4-12-2-22 5-27 8-6 20-2 23 7l4 20z" fill="#6f8c84"/>
  <circle cx="169" cy="59" r="13" fill="#efc4a5"/>
  <path d="M157 57c-1-13 18-20 27-7l-4 9c-7-7-12-5-23-2z" fill="#483c39"/>
  <path d="M154 100l-8 18m36-18 9 18" stroke="#566f68" strokeWidth="7" strokeLinecap="round"/>
  <path d="M144 84l-13-8m46 8 13-9" stroke="#efc4a5" strokeWidth="7" strokeLinecap="round"/>
  <path d="M140 18c7-8 18-8 25 0-7 8-18 8-25 0z" fill="#fffdfa" opacity=".85"/>
  <path d="M175 22l5-10 5 10 10 5-10 5-5 10-5-10-10-5z" fill="#e4bd71" opacity=".8"/>
 </svg>;
}
function CompletionChart({activity}:{activity:StudentData['completedActivity']}){
 const now=new Date();
 const months=Array.from({length:6},(_,index)=>{
  const d=new Date(now.getFullYear(),now.getMonth()-(5-index),1);
  const key=monthKey(d.getFullYear(),d.getMonth()+1);
  const count=activity.filter(item=>indiaDate(item.completedAt).slice(0,7)===key).length;
  return {key,label:new Intl.DateTimeFormat('en-IN',{month:'short'}).format(d),count};
 });
 const max=Math.max(1,...months.map(item=>item.count));
 const points=months.map((item,index)=>({
  x:24+index*88,
  y:116-(item.count/max)*78,
  ...item
 }));
 const path=points.map((point,index)=>(index?'L':'M')+point.x+' '+point.y).join(' ');
 const area=path+' L 464 128 L 24 128 Z';
 return <section className="ec-lt-panel ec-lt-activity-panel" data-reference-region="lessons-chart">
  <header className="ec-lt-panel-heading">
   <div><span className="ec-lt-eyebrow">YOUR LEARNING ACTIVITY</span><h2>Lessons Learned</h2></div>
   <Link href="/progress" className="ec-lt-text-link">View all <ArrowUpRight size={15}/></Link>
  </header>
  <div className="ec-lt-chart-legend"><span><i/> Lessons completed</span></div>
  <svg className="ec-lt-line-chart" viewBox="0 0 488 164" role="img" aria-label="Completed lessons by month over the last six months">
   <g className="ec-lt-chart-grid"><path d="M24 38H464M24 82H464M24 126H464"/></g>
   <path className="ec-lt-chart-area" d={area}/>
   <path className="ec-lt-chart-line" d={path}/>
   {points.map(point=><g key={point.key}><circle className="ec-lt-chart-point" cx={point.x} cy={point.y} r="3.4"/><text x={point.x} y="151" textAnchor="middle">{point.label}</text><text className="value" x={point.x} y={Math.max(15,point.y-10)} textAnchor="middle">{point.count}</text></g>)}
  </svg>
  {!activity.length&&<p className="ec-lt-chart-empty">Your saved lesson completions will appear here as you study.</p>}
 </section>;
}
export function StudentOverviewView({data,query}:{data:StudentData|null;query:OverviewQuery}){
 const batches=data?.batches||[];
 const batch=batches.find(item=>item.id===query.batch)||batches[0];
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const completedIds=new Set(data?.completed||[]);
 const lessonsBySubject=Array.from(new Set(studyLessons.map(item=>item.subject))).map(subject=>{
  const rows=studyLessons.filter(item=>item.subject===subject);
  const done=rows.filter(item=>completedIds.has(item.id)).length;
  return {subject,total:rows.length,done,percent:rows.length?Math.round(done/rows.length*100):0};
 }).sort((a,b)=>b.done-a.done||a.subject.localeCompare(b.subject));
 const subjectRows=lessonsBySubject.slice(0,3);
 const completedLessons=completedIds.size;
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
 const firstUpcoming=classes.find(item=>Date.parse(item.ends_at)>=now.getTime());
 const hasCompletedLessons=completedLessons>0;

 return <div className="ec-lt-overview" data-ec-overview="learner">
  <header className="ec-lt-dashboard-head" data-reference-region="dashboard-heading">
   <div><span className="ec-lt-dashboard-title">Dashboard</span><p>Hi, welcome to your dashboard.</p></div>
   {batches.length>1&&<form action="/home" method="get" className="ec-lt-course-switch"><label htmlFor="ec-lt-batch">Course</label><select name="batch" id="ec-lt-batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.org_id+':'+item.id} value={item.id}>{item.title}</option>)}</select><button className="ec-lt-switch-button" type="submit">Open</button></form>}
  </header>

  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some student records could not be refreshed. Only records that loaded successfully are shown.</div>}

  <section className="ec-lt-welcome" aria-label="Welcome back" data-reference-region="welcome">
   <div className="ec-lt-welcome-art"><StudentIllustration/></div>
   <div className="ec-lt-welcome-copy">
    <span className="ec-lt-welcome-kicker">WELCOME BACK</span>
    <h2>{firstName?'Welcome back, '+firstName:'Welcome back'}</h2>
    <p>Pick up where you left off. Keep building your learning journey one lesson at a time.</p>
    <Link href="/library" className="ec-lt-welcome-primary">Continue learning <ArrowRight size={15}/></Link>
   </div>
  </section>

  <div className="ec-lt-main-grid" data-reference-region="primary-dashboard-grid">
   <main className="ec-lt-main-column">
    <section className="ec-lt-panel ec-lt-learning-panel" data-reference-region="lessons-progress">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">YOUR LEARNING</span><h2>Lessons Progress</h2></div><Link href="/progress" className="ec-lt-text-link">View All <ArrowUpRight size={15}/></Link></header>
     <div className="ec-lt-progress-list">
      {subjectRows.map((item,index)=><article className="ec-lt-progress-row" key={item.subject}>
       <span className={'ec-lt-subject-icon tone-'+(index%4)}>{index===0?<BookOpen size={18}/>:index===1?<Target size={18}/>:<GraduationCap size={18}/>}</span>
       <div className="ec-lt-progress-copy"><div><strong>{item.subject}</strong><small>{item.done} of {item.total} lessons</small></div><div className="ec-lt-progress-track" role="progressbar" aria-label={item.subject+' progress'} aria-valuenow={item.percent} aria-valuemin={0} aria-valuemax={100}><i style={{width:item.percent+'%'}}/></div></div>
       <b className="ec-lt-progress-value">{item.percent}%</b>
      </article>)}
      {!subjectRows.length&&<div className="ec-lt-empty">Your lessons will appear here when study resources are available.</div>}
     </div>
    </section>
   </main>

   <aside className="ec-lt-side-column">
    <section className="ec-lt-panel ec-lt-calendar-panel" data-reference-region="schedule-calendar">
     <header className="ec-lt-calendar-heading"><div><span className="ec-lt-eyebrow">YOUR SCHEDULE</span><h2>{monthLabel(selectedMonth)}</h2></div><div className="ec-lt-calendar-controls"><Link href={monthHref(monthKey(previous.getUTCFullYear(),previous.getUTCMonth()+1))} aria-label="Previous month"><ChevronLeft size={16}/></Link><Link href={monthHref(monthKey(next.getUTCFullYear(),next.getUTCMonth()+1))} aria-label="Next month"><ChevronRight size={16}/></Link></div></header>
     <div className="ec-lt-calendar-grid" aria-label={monthLabel(selectedMonth)}>{['S','M','T','W','T','F','S'].map((day,index)=><span className="weekday" key={day+index}>{day}</span>)}{calendarSlots.map((day,index)=>day===null?<span className="blank" key={'blank-'+index}/>:<span key={day} className={'date'+(day===todayDay?' today':'')+(classDaySet.has(day)?' has-class':'')}>{day}</span>)}</div>
     <div className="ec-lt-calendar-legend"><span><i className="today-dot"/>Today</span><span><i className="class-dot"/>Class</span></div>
     <Link href={calendarHref} className="ec-lt-panel-footer-link">Open academic calendar <ArrowRight size={14}/></Link>
    </section>

    <section className="ec-lt-panel ec-lt-certificate-panel" data-reference-region="certificate-preview">
     <header className="ec-lt-panel-heading"><div><span className="ec-lt-eyebrow">YOUR RECORD</span><h2>Certificates</h2></div><Link href="/certificates" className="ec-lt-icon-link" aria-label="View certificates"><ArrowUpRight size={16}/></Link></header>
     <div className="ec-lt-certificate-preview">
      <div className="ec-lt-certificate-mark"><Award size={27}/></div>
      <div><strong>{hasCompletedLessons?'Learning record':'Your certificates'}</strong><p>{hasCompletedLessons?'Your completed learning is recorded here.':'Certificates issued by your institution will appear here.'}</p></div>
     </div>
     <Link href="/certificates" className="ec-lt-panel-footer-link">View certificates <ArrowRight size={14}/></Link>
    </section>
   </aside>
  </div>

  <div className="ec-lt-bottom-grid">
   <CompletionChart activity={data?.completedActivity||[]}/>
   <section className="ec-lt-panel ec-lt-badges-panel" data-reference-region="badges">
    <div className="ec-lt-badge-art" aria-hidden="true"><span>✦</span><span className="ec-lt-award-mark"><Award size={28}/></span></div>
    <div><span className="ec-lt-eyebrow">MILESTONES</span><h2>Badges</h2><p>Recognize the small milestones in your learning and practice activity.</p><Link href="/achievements" className="ec-lt-badge-link">Explore badges <ArrowRight size={14}/></Link></div>
   </section>
  </div>
 </div>;
}

export async function StudentHome({active='home',query={}}:{active:'home'|'study';query?:{demo?:string;notice?:string;study?:string;batch?:string;month?:string}}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 return <StudyFrame active={active} email={session.email||session.phone||undefined} compact>
  <StudentOverviewView data={data} query={query}/>
 </StudyFrame>;
}
