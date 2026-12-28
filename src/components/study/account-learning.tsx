import Link from 'next/link';
import {ArrowRight,BookOpen,CalendarDays,GraduationCap,Video,ClipboardList,MessageCircle,PenTool,ArrowUpRight} from 'lucide-react';
import {scopedLink} from '@/lib/os-registry.mjs';
import type {StudentData} from '@/lib/student-home-data';
import {lessons} from '@/lib/study/lessons.mjs';
import {StudyCard} from './studio';
import {studyAction} from '@/app/study/actions';
import {saveGoal} from '@/app/workspaces/actions';
import {goals} from '@/lib/consumer/goals';
const tools=[['Lessons','/learning',BookOpen],['Classes','/classes',Video],['Tests','/assessments',ClipboardList],['Doubts','/discussions',MessageCircle],['Whiteboards','/whiteboard',PenTool],['Schedule','/calendar',CalendarDays]] as const;
export function EnrolledBatches({data}:{data:StudentData}){
 return <section className="ec-student-section p1-enrolled-batches" aria-label="Institution enrolments">
  <header className="p1-my-batches-heading"><div><span className="p1-eyebrow">YOUR ACTIVE ENROLMENTS</span><h1>My courses</h1><p>Pick up where you left off. Each course opens the workspace provided by your institution.</p></div><Link href="/batches">Explore batches <ArrowUpRight size={16}/></Link></header>
  {data.batches.length?<div className="p1-enrolled-grid">{data.batches.map((b,index)=><article key={b.org_id+':'+b.id} className="p1-enrolled-card">
   <div className="p1-enrolled-art"><small>ACTIVE ENROLMENT · {String(index+1).padStart(2,'0')}</small><strong>{b.title}</strong><GraduationCap size={34}/></div>
   <div className="p1-enrolled-copy"><p>Institution-confirmed enrolment</p><Link className="p1-continue" href={scopedLink('/learning',b.org_id,b.id)}>Continue learning <ArrowRight size={15}/></Link><nav className="p1-enrolled-tools" aria-label={'Learning tools for '+b.title}>{tools.map(([label,path,Icon])=><Link key={path} href={scopedLink(path,b.org_id,b.id)}><Icon size={14}/>{label}</Link>)}</nav></div>
  </article>)}</div>:<div className="p1-empty-state"><BookOpen size={36}/><h3>No active course enrolments yet</h3><p>When your institution activates a batch for your account, it will appear here. You can also explore currently published programmes.</p><Link href="/batches">Explore published batches <ArrowRight size={14}/></Link></div>}
 </section>;
}
export function AccountLearning({data,notice,study}:{data:StudentData;notice?:string;study?:string}){
 const done=new Set(data.completed);
 return <><section className="ec-student-section" id="library"><div className="ec-section-heading"><h2>Free lessons</h2><span>{lessons.filter(l=>done.has(l.id)).length} / {lessons.length} complete</span></div><div className="studio-grid">{lessons.map(l=><StudyCard key={l.id} {...l} completed={done.has(l.id)}/>)}</div></section><section id="planner" className="ec-student-section ec-surface"><h2>Study planner</h2>{study&&<p role="status">{study==='saved'?'Planner updated.':'Unable to save task.'}</p>}<form className="studio-add" action={studyAction}><input type="hidden" name="op" value="add"/><label>Study task<input name="title" required maxLength={180} placeholder="e.g. Revise motion equations"/></label><label>Due date (optional)<input name="due" type="date"/></label><button className="studio-primary">Add task</button></form>{data.tasks.map(t=><div key={t.id} className="ec-lesson-row"><form action={studyAction}><input type="hidden" name="op" value="toggle"/><input type="hidden" name="id" value={t.id}/><input type="hidden" name="done" value={String(!t.done)}/><button className="ec-outline" aria-label={t.done?'Reopen '+t.title:'Complete '+t.title}>{t.done?'✓':'○'}</button></form><div><strong>{t.title}</strong><p>{t.done?'Completed':'Open'}{t.due_on?' · '+t.due_on:''}</p></div><form action={studyAction}><input type="hidden" name="op" value="delete"/><input type="hidden" name="id" value={t.id}/><button className="ec-outline" aria-label={'Delete '+t.title}>Delete</button></form></div>)}</section><section id="settings" className="ec-student-section ec-surface"><h2>Learning goal</h2>{notice&&<p role="status">{notice==='saved'?'Goal saved.':notice==='password'?'Password updated.':'Unable to save changes.'}</p>}<form className="studio-add" action={saveGoal}><label>Choose goal<select name="goal" defaultValue={data.goal}>{goals.map(g=><option key={g.id} value={g.id}>{g.name}</option>)}</select></label><button className="studio-primary">Save goal</button></form></section></>
}
