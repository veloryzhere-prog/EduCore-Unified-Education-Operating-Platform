import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,ClipboardCheck,GraduationCap,LibraryBig,NotebookPen,Video} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';
import {scopedLink} from '@/lib/os-registry.mjs';
import {lessons} from '@/lib/study/lessons.mjs';
import {indiaDate,priorityTasks,dueLabel,validDate} from '@/lib/study/planning.mjs';
const selfStudy=[
 {href:'/study',title:'Study Planner',copy:'Create and manage personal study tasks.',Icon:CalendarDays},
 {href:'/library',title:'Digital Library',copy:'Browse original self-study lessons and published resources.',Icon:LibraryBig},
 {href:'/video-lectures',title:'Video Guides',copy:'Find published recorded learning material.',Icon:Video},
 {href:'/my-notes',title:'My Notes',copy:'Organise your private revision notes.',Icon:NotebookPen},
 {href:'/practice',title:'Practice Center',copy:'Practise with clearly labelled self-study activities.',Icon:ClipboardCheck}
] as const;
export function StudentLearnHub({data}:{data:StudentData|null}){
 const batches=data?.batches||[],tasksReady=!!data&&(data.sources?.tasks??!data.unavailable),coursesReady=!!data&&(data.sources?.courses??!data.unavailable),progressReady=!!data&&(data.sources?.progress??!data.unavailable);
 const today=indiaDate(new Date());
 const tasks=priorityTasks(data?.tasks||[],today).slice(0,3);
 const completed=new Set(data?.completed||[]);
 const nextLesson=progressReady?lessons.find(lesson=>!completed.has(lesson.id)):undefined;
 return <div className="ec-campusly-page ec-p3-learn" data-student-hub="learn">
  <header className="ec-p3-learn-header"><div><h1>Your learning space.</h1><p>Continue an enrolled course or work independently with EduCore’s study tools.</p></div><Link href="/courses" className="ec-p3-action">Explore courses <ArrowUpRight size={18}/></Link></header>
  <section className="ec-p3-focus" aria-labelledby="ec-p3-focus-title"><div><h2 id="ec-p3-focus-title">Your next study step</h2>{nextLesson?<><p>Independent self-study · {nextLesson.subject}</p><h3>{nextLesson.title}</h3><Link className="ec-p3-action" href={'/study/'+nextLesson.id}>Open lesson <ArrowRight size={17}/></Link></>:<><p>{progressReady?'You have completed all available self-study lessons.':'Self-study progress is unavailable right now.'}</p><Link className="ec-p3-action" href="/library">Browse study library <ArrowRight size={17}/></Link></>}</div><div className="ec-p3-focus-tasks"><h3>Priority tasks</h3>{tasksReady?(tasks.length?<ul>{tasks.map(task=><li key={task.id}><Link href={'/study'+(validDate(task.due_on)?'?month='+encodeURIComponent(task.due_on!.slice(0,7))+'&date='+encodeURIComponent(task.due_on!):'')+'#planner-tasks'}>{task.title}<small>{dueLabel(task,today)}</small></Link></li>)}</ul>:<p>No open tasks. Add one to start planning.</p>):<p>Task records could not be loaded.</p>}<Link href="/study" className="ec-p3-text-link">Open planner <ArrowRight size={15}/></Link></div></section>
  <section aria-labelledby="ec-p3-courses-title"><div className="ec-p3-heading"><div><h2 id="ec-p3-courses-title">Your institution courses</h2><p>Only active, authorised enrolments appear here.</p></div><Link href="/my-batches" className="ec-p3-text-link">My courses <ArrowRight size={16}/></Link></div>
  {batches.length?<div className="ec-p3-enrol-grid">{batches.map(batch=><article key={batch.org_id+':'+batch.id}><GraduationCap size={30}/><h3>{batch.title}</h3><Link className="ec-p3-action" href={scopedLink('/learning',batch.org_id,batch.id)}>Continue course <ArrowRight size={16}/></Link><Link className="ec-p3-text-link" href={scopedLink('/classes',batch.org_id,batch.id)}>Class schedule <ArrowUpRight size={15}/></Link></article>)}</div>:<div className="ec-p3-empty"><BookOpen size={25}/><div><h3>{coursesReady?'No active courses yet':'Enrolment records unavailable'}</h3><p>{coursesReady?'You can use independent study tools while waiting for an institution-confirmed enrolment.':'Try again shortly. No enrolment change has been made.'}</p></div><Link href="/courses" className="ec-p3-text-link">Browse catalogue <ArrowRight size={16}/></Link></div>}</section>
  <section aria-labelledby="ec-p3-self-study-title"><div className="ec-p3-heading"><div><h2 id="ec-p3-self-study-title">Independent study tools</h2><p>These tools are separate from institution-assigned coursework.</p></div></div><div className="ec-p3-tool-grid">{selfStudy.map(({href,title,copy,Icon})=><Link key={href} href={href}><Icon size={24}/><h3>{title}</h3><p>{copy}</p><ArrowUpRight size={17}/></Link>)}</div></section>
 </div>;
}
