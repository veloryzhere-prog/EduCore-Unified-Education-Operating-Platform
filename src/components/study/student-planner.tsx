import Link from 'next/link';
import {ArrowRight,CalendarDays,CheckCircle2,ChevronLeft,ChevronRight,Clock3,ListTodo,Plus,Target,Trash2} from 'lucide-react';
import {StudyFrame} from './studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {studyAction} from '@/app/study/actions';

type Query={batch?:string;org?:string;notice?:string;month?:string;date?:string};
function day(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(d)}
function clock(value:string){const d=new Date(value);return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(d)}
function dateKey(value:string){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(value))}
function todayKey(){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date())}
export async function StudentPlanner({query}:{query:Query}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const batches=data?.batches||[];
 const scopedBatches=batches.filter(item=>!query.org||item.org_id===query.org);
 const batch=scopedBatches.find(item=>item.id===query.batch)||scopedBatches[0];
 const tasks=data?.tasks||[];
 const open=tasks.filter(item=>!item.done);
 const done=tasks.filter(item=>item.done);
 const classes=(data?.classes||[]).filter(item=>!batch||item.batch_id===batch.id);
 const selectedMonth=/^\d{4}-\d{2}$/.test(query.month||'')?query.month!:todayKey().slice(0,7);
 const today=todayKey();
 const fallbackDate=today.startsWith(selectedMonth)?today:selectedMonth+'-01';
 const selectedDate=/^\d{4}-\d{2}-\d{2}$/.test(query.date||'')&&query.date!.startsWith(selectedMonth)?query.date!:fallbackDate;
 const [year,month]=selectedMonth.split('-').map(Number);
 const monthLabel=new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'long',year:'numeric'}).format(new Date(Date.UTC(year,month-1,15,12)));
 const firstWeekday=new Date(Date.UTC(year,month-1,1)).getUTCDay();
 const daysInMonth=new Date(Date.UTC(year,month,0)).getUTCDate();
 const calendarSlots:(number|null)[]=[...Array.from({length:firstWeekday},()=>null),...Array.from({length:daysInMonth},(_,index)=>index+1)];
 while(calendarSlots.length%7)calendarSlots.push(null);
 const previous=new Date(Date.UTC(year,month-2,1));
 const next=new Date(Date.UTC(year,month,1));
 const classDays=new Set(classes.map(item=>dateKey(item.starts_at)));
 const dueDays=new Set(open.filter(item=>item.due_on).map(item=>item.due_on!));
 const monthHref=(value:string)=>'/study?'+new URLSearchParams({...(batch?{org:batch.org_id,batch:batch.id}:{}),month:value}).toString();
 const dateHref=(value:string)=>'/study?'+new URLSearchParams({...(batch?{org:batch.org_id,batch:batch.id}:{}),month:selectedMonth,date:value}).toString();
 const selectedTasks=tasks.filter(item=>item.due_on===selectedDate);
 const unplanned=open.filter(item=>!item.due_on);
 const completedForDate=selectedTasks.filter(item=>item.done).length;
 const nextClass=classes.find(item=>Date.parse(item.ends_at)>=Date.now());
 const notice=query.notice==='saved'?'Your planner has been updated.':query.notice==='failed'?'That change could not be saved. Please try again.':'';
 const returnTo='/study?'+new URLSearchParams({...(batch?{org:batch.org_id,batch:batch.id}:{}),month:selectedMonth,date:selectedDate}).toString();
 const TaskRow=({task}:{task:(typeof tasks)[number]})=><article className="ec-planner-task">
  <form action={studyAction}><input type="hidden" name="op" value="toggle"/><input type="hidden" name="id" value={task.id}/><input type="hidden" name="done" value={String(!task.done)}/><input type="hidden" name="returnTo" value={returnTo}/><button className={'ec-planner-check'+(task.done?' done':'')} aria-label={task.done?'Reopen '+task.title:'Complete '+task.title}>{task.done?<CheckCircle2 size={18}/>:<span/>}</button></form>
  <div className="ec-planner-task-copy"><strong>{task.title}</strong><small>{task.done?'Completed':task.due_on?'Due '+day(task.due_on+'T12:00:00+05:30'):'No due date'}</small></div>
  <form action={studyAction}><input type="hidden" name="op" value="delete"/><input type="hidden" name="id" value={task.id}/><input type="hidden" name="returnTo" value={returnTo}/><button className="ec-planner-remove" aria-label={'Remove '+task.title}><Trash2 size={15}/></button></form>
 </article>;
 return <StudyFrame email={session.email||undefined} active="study"><div className="ec-campusly-page ec-study-planner ec-study-planner-reference">
  <header className="ph"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> PLANNER</div><h1>Study Planner</h1><p>Plan your study sessions and keep track of what you have completed.</p></div>
   <div className="row">{batches.length>1&&<form action="/study" method="get" className="ec-planner-batch"><label htmlFor="planner-batch">Course</label><select name="batch" id="planner-batch" defaultValue={batch?.id||''}>{scopedBatches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select>{batch&&<input type="hidden" name="org" value={batch.org_id}/>}<button className="btn">Show</button></form>}<Link href="/calendar" className="btn"><CalendarDays className="i"/> Full calendar</Link></div>
  </header>
  {notice&&<p className={'ec-planner-notice '+(query.notice==='failed'?'error':'')} role={query.notice==='failed'?'alert':'status'}>{notice}</p>}
  <div className="ec-planner-reference-grid">
   <main className="ec-planner-reference-main">
    <section className="card ec-planner-calendar ec-planner-calendar-primary" aria-label="Study month calendar">
     <header className="ec-planner-calendar-heading"><div><span className="ec-planner-section-kicker">STUDY PLANNER</span><h2>{monthLabel}</h2></div><div className="ec-planner-calendar-controls"><Link href={monthHref(previous.getUTCFullYear()+'-'+String(previous.getUTCMonth()+1).padStart(2,'0'))} aria-label="Previous planner month"><ChevronLeft size={17}/></Link><Link href={monthHref(next.getUTCFullYear()+'-'+String(next.getUTCMonth()+1).padStart(2,'0'))} aria-label="Next planner month"><ChevronRight size={17}/></Link></div></header>
     <div className="ec-planner-month-grid" aria-label={monthLabel}>{['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((value,index)=><span className="weekday" key={value+index}>{value}</span>)}{calendarSlots.map((date,index)=>{if(date===null)return <span className="blank" key={'blank-'+index}/>;const key=selectedMonth+'-'+String(date).padStart(2,'0');return <Link key={date} href={dateHref(key)} className={'date'+(key===todayKey()?' today':'')+(key===selectedDate?' selected':'')+(classDays.has(key)?' has-class':'')+(dueDays.has(key)?' has-task':'')} aria-current={key===selectedDate?'date':undefined} aria-label={key+(classDays.has(key)?' class':'')+(dueDays.has(key)?' task due':'')}>{date}{(classDays.has(key)||dueDays.has(key))&&<i/>}</Link>})}</div>
     <div className="ec-planner-calendar-legend"><span><i className="today-dot"/>Today</span><span><i className="class-dot"/>Class</span><span><i className="task-dot"/>Task due</span></div>
     <div className="ec-planner-selected-date"><div><span>SELECTED DAY</span><strong>{day(selectedDate+'T12:00:00+05:30')}</strong></div><span>{selectedTasks.length} task{selectedTasks.length===1?'':'s'} · {completedForDate} completed</span></div>
    </section>
    {nextClass&&<section className="ec-planner-next-class"><span><CalendarDays size={18}/></span><div><small>NEXT CLASS</small><strong>{nextClass.title}</strong><p>{day(nextClass.starts_at)} · {clock(nextClass.starts_at)}</p></div>{nextClass.meeting_url&&<a href={nextClass.meeting_url} target="_blank" rel="noopener noreferrer">Join <ArrowRight size={14}/></a>}</section>}
   </main>
   <aside className="ec-planner-reference-side">
    <section className="card ec-planner-activity-card"><header><span className="ec-planner-side-icon activity"><ListTodo size={18}/></span><div><small>STUDY ACTIVITY</small><h2>Your progress</h2></div></header><div className="ec-planner-activity-stats"><div><strong>{open.length}</strong><span>Open tasks</span></div><div><strong>{done.length}</strong><span>Completed</span></div></div><div className="ec-planner-activity-bar"><i style={{width:(tasks.length?Math.round(done.length/tasks.length*100):0)+'%'}}/></div><p>{tasks.length?Math.round(done.length/tasks.length*100)+'% of your saved tasks are complete.':'Your task progress will appear as you add study sessions.'}</p></section>
    <section className="card ec-planner-assistant-card"><span className="ec-planner-side-icon assistant"><Target size={18}/></span><small>STUDY SUPPORT</small><h2>Need a little guidance?</h2><p>Ask the study assistant to explain a topic, review a concept or help you plan a focused session.</p><Link href="/ai">Open study assistant <ArrowRight size={14}/></Link></section>
    <section className="card ec-planner-quick-card" id="task-create"><header><span className="ec-planner-side-icon quick"><Plus size={18}/></span><div><small>QUICK ACTIONS</small><h2>Add a study task</h2></div></header><form action={studyAction}><input type="hidden" name="op" value="add"/><input type="hidden" name="returnTo" value={returnTo}/><label htmlFor="ec-quick-task">Task name</label><input id="ec-quick-task" name="title" required maxLength={180} placeholder="What will you study?"/><label htmlFor="ec-quick-due">Due date</label><input id="ec-quick-due" type="date" name="due" min={todayKey()} defaultValue={selectedDate}/><button className="btn pri"><Plus className="i"/> Add new task</button></form></section>
   </aside>
  </div>
  <section className="card ec-planner-reference-tasks" aria-label="Tasks for selected date">
   <header><div><span className="ec-planner-section-kicker">YOUR TASKS</span><h2>Tasks for {day(selectedDate+'T12:00:00+05:30')}</h2><p>Review what is planned for the selected day.</p></div><span className="ec-planner-count">{selectedTasks.length} tasks</span></header>
   {selectedTasks.length?selectedTasks.map(task=><TaskRow key={task.id} task={task}/>):<div className="ec-cp-empty"><CheckCircle2 className="i"/><strong>No tasks for this date.</strong><p>Add a task from Quick Actions or choose another day in the calendar.</p></div>}
   {unplanned.length>0&&<details className="ec-planner-unplanned"><summary>Unscheduled tasks <span>{unplanned.length}</span></summary>{unplanned.map(task=><TaskRow key={task.id} task={task}/>)}</details>}
   {done.length>0&&<details className="ec-planner-completed"><summary>Completed tasks <span>{done.length}</span></summary>{done.map(task=><TaskRow key={task.id} task={task}/>)}</details>}
  </section>
 </div></StudyFrame>;
}
