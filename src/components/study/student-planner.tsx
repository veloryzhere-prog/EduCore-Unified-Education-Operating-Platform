import Link from 'next/link';
import {ArrowRight,ArrowUpRight,CalendarDays,CheckCircle2,ChevronLeft,ChevronRight,Clock3,ListTodo,Plus,Trash2} from 'lucide-react';
import {StudyFrame} from './studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {studyAction} from '@/app/study/actions';

type Query={batch?:string;org?:string;notice?:string;month?:string};
function day(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(d)}
function clock(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(d)}
function dueDate(value:string){return new Date(value+'T23:59:59+05:30').getTime()}
export async function StudentPlanner({query}:{query:Query}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const batches=data?.batches||[];
 const scopedBatches=batches.filter(item=>!query.org||item.org_id===query.org);
 const batch=scopedBatches.find(item=>item.id===query.batch)||scopedBatches[0];
 const tasks=data?.tasks||[];
 const open=tasks.filter(item=>!item.done).sort((a,b)=>(a.due_on||'9999-12-31').localeCompare(b.due_on||'9999-12-31'));
 const done=tasks.filter(item=>item.done);
 const now=Date.now();
 const overdue=open.filter(item=>item.due_on&&dueDate(item.due_on)<now);
 const dueSoon=open.filter(item=>item.due_on&&dueDate(item.due_on)>=now);
 const noDate=open.filter(item=>!item.due_on);
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id).slice(0,7);
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date());
 const [calendarYear,calendarMonth]=selectedMonth.split('-').map(Number);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(calendarYear,calendarMonth-1,15,12)));
 const firstWeekday=(new Date(Date.UTC(calendarYear,calendarMonth-1,1)).getUTCDay()+6)%7;
 const daysInMonth=new Date(Date.UTC(calendarYear,calendarMonth,0)).getUTCDate();
 const calendarSlots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,index)=>index+1)];
 while(calendarSlots.length%7)calendarSlots.push(null);
 const previousMonth=new Date(Date.UTC(calendarYear,calendarMonth-2,1));
 const nextMonth=new Date(Date.UTC(calendarYear,calendarMonth,1));
 const monthHref=(value:string)=>{
  const params=new URLSearchParams();
  if(batch){params.set('org',batch.org_id);params.set('batch',batch.id)}
  params.set('month',value);
  return '/study?'+params.toString();
 };
 const todayKey=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const classDays=new Set(classes.map(item=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.starts_at))));
 const dueDays=new Set(open.filter(item=>item.due_on).map(item=>item.due_on!));

 const notice=query.notice==='saved'?'Your planner has been updated.':query.notice==='failed'?'That change could not be saved. Please try again.':'';
 const TaskRow=({task}:{task:(typeof tasks)[number]})=><article className="ec-planner-task">
  <form action={studyAction}><input type="hidden" name="op" value="toggle"/><input type="hidden" name="id" value={task.id}/><input type="hidden" name="done" value={String(!task.done)}/><input type="hidden" name="returnTo" value="/study"/><button className={'ec-planner-check'+(task.done?' done':'')} aria-label={task.done?'Reopen '+task.title:'Complete '+task.title}>{task.done?<CheckCircle2 size={19}/>:<span/>}</button></form>
  <div className="ec-planner-task-copy"><strong>{task.title}</strong><small>{task.done?'Completed':task.due_on?'Due '+day(task.due_on+'T12:00:00+05:30'):'No due date'}</small></div>
  <form action={studyAction}><input type="hidden" name="op" value="delete"/><input type="hidden" name="id" value={task.id}/><input type="hidden" name="returnTo" value="/study"/><button className="ec-planner-remove" aria-label={'Remove '+task.title}><Trash2 size={16}/></button></form>
 </article>;
 return <StudyFrame email={session.email||undefined} active="study"><div className="ec-campusly-page ec-study-planner">
  <header className="ph"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> PLANNER</div><h1>Study planner</h1><p>Turn your learning goals into manageable tasks and keep your published classes in view.</p></div><div className="row"><Link href={batch?"/calendar?org="+encodeURIComponent(batch.org_id)+"&batch="+encodeURIComponent(batch.id):"/calendar"} className="btn"><CalendarDays className="i"/> Academic calendar</Link><Link href="/my-batches" className="btn"><ArrowUpRight className="i"/> My courses</Link></div></header>
  {notice&&<p className={'ec-planner-notice '+(query.notice==='failed'?'error':'')} role={query.notice==='failed'?'alert':'status'}>{notice}</p>}
  {data?.unavailable&&<p className="ec-cp-warning" role="status">Some learning records could not be refreshed. The planner only shows records that loaded successfully.</p>}
  <section className="ec-planner-summary" aria-label="Planner summary">
   <article><span><ListTodo size={18}/> Open tasks</span><strong>{open.length}</strong><small>Personal tasks not yet completed</small></article>
   <article><span><Clock3 size={18}/> Due soon</span><strong>{dueSoon.length}</strong><small>Tasks with an upcoming due date</small></article>
   <article><span><CheckCircle2 size={18}/> Completed</span><strong>{done.length}</strong><small>Tasks you have marked complete</small></article>
  </section>
  <div className="ec-planner-layout">
   <main className="ec-planner-main">
    <section className="card ec-planner-create">
     <div><span className="ec-planner-section-kicker">MAKE A PLAN</span><h2>Add a study task</h2><p>Keep each task small enough to complete in one focused session.</p></div>
     <form action={studyAction} className="ec-planner-form"><input type="hidden" name="op" value="add"/><input type="hidden" name="returnTo" value="/study"/><label>What do you want to study?<input name="title" type="text" required maxLength={180} placeholder="e.g. Revise Newton’s laws and solve 10 questions"/></label><label>Due date<input name="due" type="date" min={new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata'}).format(new Date())}/></label><button className="btn pri"><Plus className="i"/> Add to planner</button></form>
    </section>
    <section className="card ec-planner-list">
     <header><div><span className="ec-planner-section-kicker">YOUR TASKS</span><h2>Personal study plan</h2></div><span className="ec-planner-count">{open.length} open</span></header>
     {overdue.length>0&&<div className="ec-planner-group"><h3>Needs attention <span>{overdue.length}</span></h3>{overdue.map(task=><TaskRow key={task.id} task={task}/>)}</div>}
     {dueSoon.length>0&&<div className="ec-planner-group"><h3>Upcoming <span>{dueSoon.length}</span></h3>{dueSoon.map(task=><TaskRow key={task.id} task={task}/>)}</div>}
     {noDate.length>0&&<div className="ec-planner-group"><h3>Whenever you are ready <span>{noDate.length}</span></h3>{noDate.map(task=><TaskRow key={task.id} task={task}/>)}</div>}
     {!open.length&&<div className="ec-cp-empty"><CheckCircle2 className="i"/><strong>Your planner is clear.</strong><p>Add a study task above to make a simple plan for your next session.</p></div>}
     {done.length>0&&<details className="ec-planner-completed"><summary>Completed tasks <span>{done.length}</span></summary>{done.map(task=><TaskRow key={task.id} task={task}/>)}</details>}
    </section>
   </main>
   <aside className="ec-planner-side">
    <section className="card ec-planner-calendar">
     <header className="ec-planner-calendar-heading"><div><span className="ec-planner-section-kicker">YOUR STUDY MONTH</span><h2>{monthLabel}</h2></div><div className="ec-planner-calendar-controls"><Link href={monthHref(previousMonth.getUTCFullYear()+'-'+String(previousMonth.getUTCMonth()+1).padStart(2,'0'))} aria-label="Previous planner month"><ChevronLeft size={16}/></Link><Link href={monthHref(nextMonth.getUTCFullYear()+'-'+String(nextMonth.getUTCMonth()+1).padStart(2,'0'))} aria-label="Next planner month"><ChevronRight size={16}/></Link></div></header>
     <div className="ec-planner-month-grid" aria-label={monthLabel}>{['M','T','W','T','F','S','S'].map((value,index)=><span className="weekday" key={value+index}>{value}</span>)}{calendarSlots.map((date,index)=>{if(date===null)return <span className="blank" key={'blank-'+index}/>;const key=selectedMonth+'-'+String(date).padStart(2,'0');return <span key={date} className={'date'+(key===todayKey?' today':'')+(classDays.has(key)?' has-class':'')+(dueDays.has(key)?' has-task':'')} aria-label={key+(classDays.has(key)?' class':'')+(dueDays.has(key)?' study task':'')}>{date}</span>})}</div>
     <div className="ec-planner-calendar-legend"><span><i className="today-dot"/>Today</span><span><i className="class-dot"/>Class</span><span><i className="task-dot"/>Due task</span></div>
     <Link className="ec-cp-panel-link" href={batch?'/calendar?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id)+'&month='+encodeURIComponent(selectedMonth):'/calendar?month='+encodeURIComponent(selectedMonth)}>Open full academic calendar <ArrowRight className="i"/></Link>
    </section>
   <section className="card ec-planner-upcoming"><header><div><span className="ec-planner-section-kicker">YOUR TIMETABLE</span><h2>Upcoming classes</h2></div><CalendarDays size={19}/></header>
     {batches.length>1&&<form action="/study" method="get" className="ec-planner-batch"><label htmlFor="planner-batch">Course</label><input type="hidden" name="org" value={batch?.org_id||""}/><select name="batch" id="planner-batch" defaultValue={batch?.id||''}>{scopedBatches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="btn">Show</button></form>}
     {classes.length?classes.map(item=><article className="ec-planner-class" key={item.id}><div className="ec-planner-class-date"><strong>{day(item.starts_at)}</strong><span>{clock(item.starts_at)}</span></div><div><strong>{item.title}</strong><small>{batches.find(x=>x.id===item.batch_id)?.title||'Your course'}</small></div></article>):<div className="ec-cp-empty"><strong>No upcoming classes listed.</strong><p>Published sessions for your enrolled course will appear here.</p></div>}
     <Link href={batch?'/classes?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id):'/classes'} className="ec-cp-panel-link">Open class schedule <ArrowRight className="i"/></Link>
    </section>
    <section className="card ec-planner-guidance"><span className="ec-planner-section-kicker">A GENTLE REMINDER</span><h2>Plan for progress, not perfection.</h2><p>Choose one priority, give it a realistic due date, and adjust your plan as your timetable changes.</p><Link href="/progress">Review your progress <ArrowRight className="i"/></Link></section>
   </aside>
  </div>
 </div></StudyFrame>;
}
