import Link from 'next/link';
import {ArrowRight,ArrowUpRight,Award,BookOpen,GraduationCap,Target} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {lessons} from '@/lib/study/lessons.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {Card} from '@/components/ui/card';
import {Badge} from '@/components/ui/badge';
import {Empty,EmptyDescription,EmptyHeader,EmptyTitle} from '@/components/ui/empty';
import {Progress} from '@/components/ui/progress';

export const dynamic='force-dynamic';
function monthKey(value:string){return new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(new Date(value))}
function MonthlyLearningChart({activity}:{activity:{lesson:string;completedAt:string}[]}){
 const now=new Date();
 const months=Array.from({length:12},(_,index)=>{
  const d=new Date(now.getFullYear(),now.getMonth()-(11-index),1);
  const key=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit'}).format(d);
  return {key,label:new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(d),count:activity.filter(item=>monthKey(item.completedAt)===key).length};
 });
 const max=Math.max(1,...months.map(item=>item.count));
 return <Card asChild className="card ec-progress-reference-chart"><section>
  <header><div><span>LEARNING ACTIVITY</span><h2>Lessons completed</h2><p>Your saved lesson completions over the last 12 months.</p></div><span className="ec-progress-chart-filter">Monthly</span></header>
  <div className="ec-progress-chart-legend"><i/> Completed lessons</div>
  <div className="ec-progress-bars" role="img" aria-label="Monthly completed lessons for the last twelve months">
   {months.map(item=><div className="ec-progress-bar-column" key={item.key}><div className="ec-progress-bar-track"><i style={{height:(item.count?Math.max(5,item.count/max*100):0)+'%'}}/><span>{item.count||''}</span></div><small>{item.label}</small></div>)}
  </div>
  {!activity.length&&<p className="ec-progress-chart-empty">Complete a lesson to start building your learning history.</p>}
 </section></Card>;
}
export default async function ProgressPage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const completed=new Set(data?.completed||[]);
 const completedActivity=data?.completedActivity||[];
 const courseRows=Array.from(new Set(lessons.map(item=>item.subject))).map(subject=>{
  const items=lessons.filter(item=>item.subject===subject);
  const done=items.filter(item=>completed.has(item.id)).length;
  return {subject,total:items.length,done,percent:items.length?Math.round(done/items.length*100):0};
 }).sort((a,b)=>b.done-a.done||a.subject.localeCompare(b.subject)).slice(0,4);
 const batches=data?.batches||[];
 const doneTasks=(data?.tasks||[]).filter(item=>item.done).length;
 const totalTasks=data?.tasks.length||0;
 const completion=lessons.length?Math.round(completed.size/lessons.length*100):0;
 return <StudyFrame email={session.email||undefined} active="progress"><div className="ec-campusly-page ec-progress-reference">
  <header className="ec-progress-reference-heading"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> PROGRESS</div><h1>My Progress</h1><p>Keep learning and review the activity saved to your account.</p></div><Badge variant="success" className="ec-progress-total"><strong>{completed.size}</strong><span>Lessons completed</span></Badge></header>
  {data?.unavailable&&<div className="card ec-cp-warning" role="status">Some learning records could not be refreshed. Only records that loaded successfully are shown.</div>}
  <div className="ec-progress-reference-grid">
   <main className="ec-progress-reference-main">
    <MonthlyLearningChart activity={completedActivity}/>
    <Card asChild className="card ec-progress-course-spaces"><section>
     <header><div><span>YOUR COURSE SPACES</span><h2>Active courses</h2></div><Link href="/my-batches">View all <ArrowUpRight size={14}/></Link></header>
     {batches.length?batches.slice(0,4).map(item=><article key={item.org_id+':'+item.id}><span><GraduationCap size={18}/></span><div><strong>{item.title}</strong><small>Institution-confirmed enrolment</small></div><Link href={scopedLink('/learning',item.org_id,item.id)} aria-label={'Open '+item.title}><ArrowUpRight size={16}/></Link></article>):<Empty className="ec-cp-empty"><EmptyHeader><EmptyTitle>No active course spaces.</EmptyTitle><EmptyDescription>Your institution-confirmed courses will appear here once your enrolment is active.</EmptyDescription></EmptyHeader></Empty>}
    </section></Card>
   </main>
   <aside className="ec-progress-reference-side">
    <section className="card ec-progress-subject-card"><header><span>LESSON PROGRESS</span><h2>Continue learning</h2><p>{completion}% of the available self-study lessons completed.</p></header><div className="ec-progress-subject-list">{courseRows.map(item=><article key={item.subject}><div><strong>{item.subject}</strong><small>{item.done}/{item.total}</small></div><Progress value={item.percent} className="ec-progress-subject-track"/><b>{item.percent}%</b></article>)}</div><Link href="/library" className="ec-progress-inline-link">Browse lessons <ArrowRight size={14}/></Link></section>
    <section className="card ec-progress-task-card"><span className="ec-progress-mini-icon"><Target size={18}/></span><span className="ec-progress-card-eyebrow">PERSONAL STUDY PLAN</span><h2>{doneTasks} of {totalTasks} tasks complete</h2><Progress value={totalTasks?Math.round(doneTasks/totalTasks*100):0} className="ec-progress-subject-track"/><p>Task status is based on your saved planner items.</p><Link href="/study" className="ec-progress-inline-link">Open planner <ArrowRight size={14}/></Link></section>
   </aside>
  </div>
  <div className="ec-progress-bottom-grid">
   <section className="card ec-progress-badges-card"><div className="ec-progress-feature-icon honey"><Award size={25}/></div><div><span className="ec-progress-card-eyebrow">MILESTONES</span><h2>Earned badges</h2><p>Review the learning and practice milestones recorded in your study activity.</p><Link href="/achievements" className="ec-progress-inline-link">Explore badges <ArrowRight size={14}/></Link></div></section>
   <section className="card ec-progress-certificates-card"><div className="ec-progress-feature-icon sage"><BookOpen size={24}/></div><div><span className="ec-progress-card-eyebrow">CERTIFICATES</span><h2>Your certificates</h2><p>Institution-issued certificates will appear here when they are available.</p><Link href="/certificates" className="ec-progress-inline-link">View certificates <ArrowRight size={14}/></Link></div></section>
  </div>
 </div></StudyFrame>;
}
