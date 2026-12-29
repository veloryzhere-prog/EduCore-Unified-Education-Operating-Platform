import Link from 'next/link';
import {ArrowRight,ArrowUpRight,Award,BookOpen,GraduationCap,Target} from 'lucide-react';
import {lessons} from '@/lib/study/lessons.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {Card} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Empty,EmptyDescription,EmptyHeader,EmptyTitle} from '@/components/ui/empty';
import {Progress} from '@/components/ui/progress';
import type {StudentData} from '@/lib/student-home-data';
import {monthlyLessonCompletions,knownCompletions,taskSummary} from '@/lib/study/progress-metrics.mjs';

const validIds=lessons.map(item=>item.id);
function MonthlyLearningChart({activity,available}:{activity:{lesson:string;completedAt:string}[];available:boolean}){
 const months=available?monthlyLessonCompletions(activity,validIds):[];
 const max=Math.max(1,...months.map(item=>item.count));
 return <Card asChild className="card ec-progress-reference-chart"><section>
  <header><div><span>LEARNING ACTIVITY</span><h2>Lessons completed</h2><p>Your saved lesson completions over the last 12 months.</p></div><span className="ec-progress-chart-filter">Monthly</span></header>
  <div className="ec-progress-chart-legend"><i/> Completed lessons</div>
  {available?<><div className="ec-progress-bars" role="img" aria-label={months.map(item=>item.label+': '+item.count+' completed').join(', ')}>
   {months.map(item=><div className="ec-progress-bar-column" key={item.key}><div className="ec-progress-bar-track"><i style={{height:(item.count?Math.max(5,item.count/max*100):0)+'%'}}/><span>{item.count||''}</span></div><small>{item.label}</small></div>)}
  </div>
  {!months.some(item=>item.count)&&<p className="ec-progress-chart-empty">No recorded lesson completions in the last 12 months.</p>}</>:<p className="ec-progress-chart-empty" role="status">Lesson completion records unavailable. No activity has been estimated.</p>}
 </section></Card>;
}
export function StudentProgressView({data}:{data:StudentData|null}){
 const progressReady=!!data&&(data.sources?.progress??!data.unavailable),tasksReady=!!data&&(data.sources?.tasks??!data.unavailable),coursesReady=!!data&&(data.sources?.courses??!data.unavailable);
 const completed=knownCompletions(data?.completed||[],validIds);
 const completedActivity=data?.completedActivity||[];
 const courseRows=Array.from(new Set(lessons.map(item=>item.subject))).map(subject=>{
  const items=lessons.filter(item=>item.subject===subject);
  const done=items.filter(item=>completed.has(item.id)).length;
  return {subject,total:items.length,done,percent:items.length?Math.round(done/items.length*100):0};
 }).sort((a,b)=>b.done-a.done||a.subject.localeCompare(b.subject)).slice(0,4);
 const batches=data?.batches||[];
 const {done:doneTasks,total:totalTasks}=taskSummary(data?.tasks||[]);
 const completion=lessons.length?Math.round(completed.size/lessons.length*100):0;
 return <div className="ec-campusly-page ec-progress-reference">
  <header className="ec-progress-reference-heading"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> PROGRESS</div><h1>My Progress</h1><p>Keep learning and review the activity saved to your account.</p></div><Badge variant="success" className="ec-progress-total"><strong>{progressReady?completed.size:'—'}</strong><span>Lessons completed</span></Badge></header>
  {(!progressReady||!coursesReady||!tasksReady)&&<div className="card ec-cp-warning" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</div>}
  <div className="ec-progress-reference-grid">
   <div className="ec-progress-reference-main">
    <MonthlyLearningChart activity={completedActivity} available={progressReady}/>
    <Card asChild className="card ec-progress-course-spaces"><section>
     <header><div><span>YOUR COURSE SPACES</span><h2>Active courses</h2></div><Link href="/my-batches">View all <ArrowUpRight size={14}/></Link></header>
     {batches.length?batches.slice(0,4).map(item=><article key={item.org_id+':'+item.id}><span><GraduationCap size={18}/></span><div><strong>{item.title}</strong><small>Institution-confirmed enrolment</small></div><Link href={scopedLink('/learning',item.org_id,item.id)} aria-label={'Open '+item.title}><ArrowUpRight size={16}/></Link></article>):<Empty className="ec-cp-empty"><EmptyHeader><EmptyTitle>{coursesReady?'No active course spaces.':'Course records unavailable.'}</EmptyTitle><EmptyDescription>{coursesReady?'Your institution-confirmed courses will appear here once your enrolment is active.':'Try again shortly; no enrolment change has been made.'}</EmptyDescription></EmptyHeader></Empty>}
    </section></Card>
   </div>
   <aside className="ec-progress-reference-side">
    <section className="card ec-progress-subject-card"><header><span>LESSON PROGRESS</span><h2>Continue learning</h2><p>{progressReady?completion+'% of the available self-study lessons completed.':'Self-study progress unavailable.'}</p></header><div className="ec-progress-subject-list">{courseRows.map(item=><article key={item.subject}><div><strong>{item.subject}</strong><small>{progressReady?item.done+'/'+item.total:'—'}</small></div>{progressReady?<Progress value={item.percent} className="ec-progress-subject-track"/>:<span/>}<b>{progressReady?item.percent+'%':'—'}</b></article>)}</div><Link href="/library" className="ec-progress-inline-link">Browse lessons <ArrowRight size={14}/></Link></section>
    <section className="card ec-progress-task-card"><span className="ec-progress-mini-icon"><Target size={18}/></span><span className="ec-progress-card-eyebrow">PERSONAL STUDY PLAN</span><h2>{tasksReady?doneTasks+' of '+totalTasks+' tasks complete':'Planner records unavailable'}</h2>{tasksReady&&<Progress value={totalTasks?Math.round(doneTasks/totalTasks*100):0} className="ec-progress-subject-track"/>}<p>Task status is based on your saved planner items.</p><Link href="/study" className="ec-progress-inline-link">Open planner <ArrowRight size={14}/></Link></section>
   </aside>
  </div>
  <section className="card ec-p4-record-links" aria-label="Other learning records"><div><h2>Assessment and practice records</h2><p>Published examination scores are saved to your account. Sample practice activity is kept on this device.</p></div><Link href="/test-history" className="ec-p3-action">Exam history <ArrowRight size={15}/></Link><Link href="/performance" className="ec-p3-text-link">Device practice analysis <ArrowUpRight size={15}/></Link></section>
  <div className="ec-progress-bottom-grid">
   <section className="card ec-progress-badges-card"><div className="ec-progress-feature-icon honey"><Award size={25}/></div><div><span className="ec-progress-card-eyebrow">MILESTONES</span><h2>Earned badges</h2><p>Review browser-local practice and reading milestones. These are separate from the account records above.</p><Link href="/achievements" className="ec-progress-inline-link">Explore badges <ArrowRight size={14}/></Link></div></section>
   <section className="card ec-progress-certificates-card"><div className="ec-progress-feature-icon sage"><BookOpen size={24}/></div><div><span className="ec-progress-card-eyebrow">CERTIFICATES</span><h2>Your certificates</h2><p>Institution-issued certificates will appear here when they are available.</p><Link href="/certificates" className="ec-progress-inline-link">View certificates <ArrowRight size={14}/></Link></div></section>
  </div>
 </div>;
}
