import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,GraduationCap,Video,ClipboardList,MessageCircle,PenTool,CheckCircle2,Target} from 'lucide-react';
import {scopedLink} from '@/lib/os-registry.mjs';
import type {StudentData} from '@/lib/student-home-data';
import {lessons} from '@/lib/study/lessons.mjs';
import {StudyCard} from './studio';
import {studyAction} from '@/app/study/actions';
import {saveGoal} from '@/app/workspaces/actions';
import {goals} from '@/lib/consumer/goals';
import {Alert} from '@/components/ui/alert';
import {Badge} from '@/components/ui/badge';
import {Empty,EmptyDescription,EmptyHeader,EmptyMedia,EmptyTitle} from '@/components/ui/empty';
const tools=[['Lessons','/learning',BookOpen],['Classes','/classes',Video],['Tests','/assessments',ClipboardList],['Doubts','/discussions',MessageCircle],['Whiteboards','/whiteboard',PenTool],['Schedule','/calendar',CalendarDays]] as const;
function classMoment(value:string){
 const date=new Date(value);
 if(Number.isNaN(date.getTime()))return 'Time to be confirmed';
 return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}).format(date)+' IST';
}
export function EnrolledBatches({data}:{data:StudentData}){
 const batches=data.batches;
 return <div className="ec-campusly-page ec-filko-courses" aria-label="Institution enrolments">
  <header className="ec-filko-courses-head">
   <div><span className="ec-filko-courses-kicker">LEARN / MY COURSES</span><h1>My courses</h1><p>Your institution-confirmed courses, class schedule and learning spaces.</p></div>
   <div className="ec-filko-courses-head-actions"><span className="ec-filko-course-count"><strong>{batches.length}</strong><small>{batches.length===1?'active course':'active courses'}</small></span><Link className="ec-filko-explore-courses" href="/courses"><GraduationCap size={17}/> Explore courses <ArrowUpRight size={15}/></Link></div>
  </header>
  {data.unavailable&&<Alert variant="warning" className="ec-filko-course-warning">Some learning records could not be refreshed. The enrolments shown below are the records currently available to your account.</Alert>}
  <section className="ec-filko-course-section">
   <header className="ec-filko-course-section-head"><div><span className="ec-filko-courses-kicker">YOUR ENROLMENTS</span><h2>Continue learning</h2><p>Choose a course to open its lessons, timetable or academic calendar.</p></div><span className="ec-filko-course-section-count">{String(batches.length).padStart(2,'0')} COURSES</span></header>
   {batches.length?<div className="ec-filko-course-grid">{batches.map((batch,index)=>{
    const nextClass=data.classes.filter(item=>item.org_id===batch.org_id&&item.batch_id===batch.id).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at))[0];
    const courseHref=scopedLink('/learning',batch.org_id,batch.id);
    const scheduleHref=scopedLink('/classes',batch.org_id,batch.id);
    const calendarHref=scopedLink('/calendar',batch.org_id,batch.id);
    return <article className={'ec-filko-course-card tone-'+(index%4)} key={batch.org_id+':'+batch.id}>
     <div className="ec-filko-course-cover">
      <span className="ec-filko-course-index">{String(index+1).padStart(2,'0')}</span>
      <span className="ec-filko-course-cover-label">EDUCORE / ACTIVE ENROLMENT</span>
      <GraduationCap size={31} aria-hidden="true"/>
     </div>
     <div className="ec-filko-course-card-body">
      <div className="ec-filko-course-title-row"><Badge variant="success" className="ec-filko-course-status"><i/> ACTIVE</Badge><span className="ec-filko-course-reference">COURSE {String(index+1).padStart(2,'0')}</span></div>
      <h3>{batch.title}</h3>
      <div className="ec-filko-course-next">
       <span className="ec-filko-course-next-icon"><CalendarDays size={16}/></span>
       <span><small>NEXT CLASS</small><strong>{nextClass?nextClass.title:(data.sources?.classes===false?'Schedule unavailable':'No upcoming class scheduled')}</strong><em>{nextClass?classMoment(nextClass.starts_at):(data.sources?.classes===false?'Try again shortly.':'Check your timetable for published sessions.')}</em></span>
      </div>
      <div className="ec-filko-course-actions">
       <Link className="ec-filko-course-primary" href={courseHref}>Continue learning <ArrowRight size={15}/></Link>
       <Link href={scheduleHref} aria-label={'Open '+batch.title+' class schedule'}>Schedule</Link>
       <Link href={calendarHref} aria-label={'Open '+batch.title+' academic calendar'}>Calendar</Link>
      </div>
     </div>
    </article>;
   })}</div>:<Empty className="ec-filko-courses-empty"><EmptyMedia variant="icon"><GraduationCap size={29}/></EmptyMedia><EmptyHeader><EmptyTitle>No active courses yet</EmptyTitle><EmptyDescription>When your institution confirms an enrolment, the course and its published learning schedule will appear here.</EmptyDescription></EmptyHeader><Link className="ec-filko-explore-courses" href="/courses">Explore published courses <ArrowRight size={15}/></Link></Empty>}
  </section>
 </div>;
}
export function EnrolledCoursesEmpty({unavailable=false}:{unavailable?:boolean}){
 return <div className="ec-campusly-page ec-filko-courses">
  <header className="ec-filko-courses-head"><div><span className="ec-filko-courses-kicker">LEARN / MY COURSES</span><h1>My courses</h1><p>Your institution-confirmed courses, class schedule and learning spaces.</p></div><Link className="ec-filko-explore-courses" href="/courses"><GraduationCap size={17}/> Explore courses <ArrowUpRight size={15}/></Link></header>
  {unavailable&&<Alert variant="warning" className="ec-filko-course-warning">Your course records could not be refreshed. Try again shortly; no enrolment changes have been made.</Alert>}
  <Empty className="ec-filko-courses-empty"><EmptyMedia variant="icon"><GraduationCap size={29}/></EmptyMedia><EmptyHeader><EmptyTitle>{unavailable?'Course records are unavailable':'No active institutional courses yet'}</EmptyTitle><EmptyDescription>{unavailable?'Your active enrolments could not be confirmed at this time. Your course list will return when records are available.':'When your institution confirms an enrolment, the course and its published learning schedule will appear here.'}</EmptyDescription></EmptyHeader>{!unavailable&&<Link className="ec-filko-explore-courses" href="/courses">Explore published courses <ArrowRight size={15}/></Link>}</Empty>
 </div>;
}
export function AccountLearning({data,notice,study}:{data:StudentData;notice?:string;study?:string}){
 const done=new Set(data.completed);
 return <div className="ec-campusly-page ec-cp-account-learning">
  <section className="card" id="library"><h2>Free lessons <small>{lessons.filter(l=>done.has(l.id)).length} of {lessons.length} completed</small></h2><div className="ec-cp-free-lessons">{lessons.map(l=><StudyCard key={l.id} {...l} completed={done.has(l.id)}/>)}</div></section>
  <section className="card" id="planner"><h2>Study planner <small>Personal tasks</small></h2><p className="ec-cp-muted">Add a clear next step and a due date to keep your study routine manageable.</p>{study&&<p role="status" className="ec-cp-form-status">{study==='saved'?'Planner updated.':'Unable to save task.'}</p>}<form className="ec-cp-study-form" action={studyAction}><input type="hidden" name="op" value="add"/><label>Study task<input name="title" required maxLength={180} placeholder="e.g. Revise motion equations"/></label><label>Due date<input name="due" type="date"/></label><button className="btn pri">Add task <ArrowRight className="i"/></button></form>{data.tasks.map(t=><article key={t.id} className="ec-cp-planner-task"><form action={studyAction}><input type="hidden" name="op" value="toggle"/><input type="hidden" name="id" value={t.id}/><input type="hidden" name="done" value={String(!t.done)}/><button className="ec-cp-task-toggle" aria-label={t.done?'Reopen '+t.title:'Complete '+t.title}>{t.done?<CheckCircle2 className="i"/>:<span/>}</button></form><div><strong>{t.title}</strong><small>{t.done?'Completed':t.due_on?'Due '+t.due_on:'No due date'}</small></div><form action={studyAction}><input type="hidden" name="op" value="delete"/><input type="hidden" name="id" value={t.id}/><button className="ec-cp-delete-task">Remove</button></form></article>)}</section>
  <section className="card" id="settings"><h2>Learning goal <small>Your academic direction</small></h2><p className="ec-cp-muted">Choose the focus that best describes what you are working towards.</p>{notice&&<p role="status" className="ec-cp-form-status">{notice==='saved'?'Goal saved.':notice==='password'?'Password updated.':'Unable to save changes.'}</p>}<form className="ec-cp-study-form ec-cp-goal-form" action={saveGoal}><label>Learning goal<select name="goal" defaultValue={data.goal}>{goals.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><button className="btn pri">Save goal <ArrowRight className="i"/></button></form></section>
 </div>;
}
