import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ClipboardCheck,GraduationCap,Target} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {lessons} from '@/lib/study/lessons.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
export const dynamic='force-dynamic';
function dateLabel(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'short'}).format(d);
}
function timeLabel(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(d);
}
export default async function ProgressPage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const completed=new Set(data?.completed||[]);
 const finished=lessons.filter(item=>completed.has(item.id));
 const totalTasks=data?.tasks.length||0;
 const doneTasks=(data?.tasks||[]).filter(item=>item.done).length;
 const openTasks=totalTasks-doneTasks;
 const courseCount=data?.batches.length||0;
 const nextClass=data?.classes[0];
 const completion=lessons.length?Math.round(finished.length/lessons.length*100):0;
 return <StudyFrame email={session.email||undefined} active="progress"><div className="ec-campusly-page ec-cp-progress-page">
  <header className="ph"><div><div className="crumb">STUDENT SPACE <span aria-hidden="true">/</span> PROGRESS</div><h1>Learning progress</h1><p>A view of your saved self-study lessons, personal study tasks and active enrolments.</p></div><Link href="/study" className="btn pri"><Target className="i"/> Open study planner</Link></header>
  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some learning records could not be refreshed. The overview only includes records that were loaded successfully.</div>}
  <section className="g g4">
   <article className="card kpi"><span className="l"><BookOpen className="i"/> Lessons completed</span><span className="v">{finished.length}</span><span className="d ec-cp-stat-note">Of {lessons.length} available self-study lessons</span></article>
   <article className="card kpi"><span className="l"><ClipboardCheck className="i"/> Open tasks</span><span className="v">{openTasks}</span><span className="d ec-cp-stat-note">{doneTasks} completed planner tasks</span></article>
   <article className="card kpi"><span className="l"><GraduationCap className="i"/> Active courses</span><span className="v">{courseCount}</span><span className="d ec-cp-stat-note">Institution-confirmed enrolments</span></article>
   <article className="card kpi"><span className="l"><CalendarDays className="i"/> Upcoming classes</span><span className="v">{data?.classes.length||0}</span><span className="d ec-cp-stat-note">Published sessions in your schedule</span></article>
  </section>
  <section className="g g21">
   <section className="card">
    <h2>Self-study lessons <small>Only saved completion records are counted</small></h2>
    <div className="ec-cp-progress-summary"><div className="ec-cp-progress-ring" style={{'--ec-pct':completion+'%'} as React.CSSProperties}><strong>{completion}%</strong><small>complete</small></div><div><strong>{finished.length} of {lessons.length} lessons completed</strong><p>{finished.length? 'Your completed lessons are saved to your account. Continue with the next topic when you are ready.':'Complete a free lesson and its practice question to start building your learning record.'}</p><Link href="/library">Browse study resources <ArrowRight className="i"/></Link></div></div>
    <div className="ec-cp-progress-rows">{lessons.map((item,index)=>{const done=completed.has(item.id);return <div className="ec-cp-progress-row" key={item.id}><span className="ec-cp-progress-index">{String(index+1).padStart(2,'0')}</span><div className="grow"><b>{item.title}</b><small>{item.subject} · {item.minutes} min</small></div><span className={'pill '+(done?'p-good':'p-mute')}>{done?'Completed':'Not completed'}</span><Link href={'/study/'+item.id} aria-label={(done?'Review ':'Start ')+item.title}><ArrowUpRight className="i"/></Link></div>})}</div>
   </section>
   <aside className="ec-cp-progress-side">
    <section className="card"><h2>Personal study tasks <small>From your planner</small></h2>{totalTasks?<><div className="ec-cp-task-progress"><div><strong>{doneTasks}</strong><span>completed</span></div><div><strong>{openTasks}</strong><span>open</span></div></div><div className="bar"><i style={{width:(totalTasks?Math.round(doneTasks/totalTasks*100):0)+'%'}}/></div><p className="ec-cp-stat-note">Completion across {totalTasks} saved personal task{totalTasks===1?'':'s'}.</p></>:<div className="ec-cp-empty"><strong>No study tasks recorded.</strong><p>Add a small action to your planner to keep your next study session focused.</p></div>}<Link className="ec-cp-panel-link" href="/study#planner">Open study planner <ArrowRight className="i"/></Link></section>
    <section className="card"><h2>Next class <small>Published timetable</small></h2>{nextClass?<div className="ec-cp-next-class"><span className="ec-cp-next-class-icon"><CalendarDays className="i"/></span><div><strong>{nextClass.title}</strong><small>{dateLabel(nextClass.starts_at)} · {timeLabel(nextClass.starts_at)}</small><small>{data?.batches.find(item=>item.id===nextClass.batch_id)?.title||'Your course'}</small></div></div>:<div className="ec-cp-empty"><strong>No upcoming class listed.</strong><p>Check your course timetable for newly published sessions.</p></div>}<Link className="ec-cp-panel-link" href="/calendar">Open academic calendar <ArrowRight className="i"/></Link></section>
   </aside>
  </section>
  <section className="card"><h2>Active course spaces <small>{courseCount} confirmed enrolments</small></h2>{courseCount?<ul className="list">{data!.batches.map(item=><li key={item.org_id+':'+item.id}><span className="ec-cp-course-mark"><GraduationCap className="i"/></span><div className="grow"><b>{item.title}</b><span>Institution-confirmed enrolment</span></div><Link className="btn" href={scopedLink('/learning',item.org_id,item.id)}>Open course <ArrowUpRight className="i"/></Link></li>)}</ul>:<div className="ec-cp-empty"><strong>No active course enrolments.</strong><p>Your institution-confirmed courses will appear here after enrolment is activated.</p><Link className="btn" href="/batches">Explore batches</Link></div>}</section>
 </div></StudyFrame>;
}
