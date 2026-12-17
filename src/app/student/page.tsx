import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {requiresMfa} from '@/lib/workspaces.mjs';
import {scopedLink} from '@/lib/os-registry.mjs';
import {InstituteFrame,InstituteHeading,InstituteMetrics,InstituteEmpty} from '@/components/academic/institute-frame';
import {StudyCard} from '@/components/study/studio';
import {saveGoal} from '@/app/workspaces/actions';
import {studyAction} from '@/app/study/actions';
import {lessons} from '@/lib/study/lessons.mjs';
import {goals,goalName} from '@/lib/consumer/goals';
import {ArrowUpRight,BookOpen,Video,ClipboardList,MessageCircle,CalendarDays,PenTool} from 'lucide-react';
export const dynamic='force-dynamic';
export default async function Student({searchParams}:{searchParams:Promise<{org?:string;notice?:string;study?:string}>}){
 const q=await searchParams,{organizations,user,supabase:s,aal}=await access();
 const org=q.org?organizations.find(o=>o.id===q.org&&o.roles.includes('student')):undefined;
 if(q.org&&!org)redirect('/workspaces');
 if(org&&requiresMfa(org.roles)&&aal!=='aal2')redirect('/security');
 if(org){
  const now=new Date().toISOString();
  const [nr,er]=await Promise.all([s.from('ec_organizations').select('name').eq('id',org.id).single(),s.from('ec_enrollments').select('batch_id').eq('org_id',org.id).eq('user_id',user.id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now)]);
  if(nr.error||er.error||!nr.data)throw Error('Student workspace unavailable');
  const ids=[...new Set((er.data||[]).map(e=>e.batch_id))];
  const br=ids.length?await s.from('ec_batches').select('id,title,status').eq('org_id',org.id).in('id',ids).eq('status','active').order('title'):null;
  if(br?.error)throw Error('Enrolled batches unavailable');
  const batches=br?.data||[],batchIds=batches.map(b=>b.id);
  const [cr,pr]=batchIds.length?await Promise.all([
   s.from('ec_class_sessions').select('id,batch_id,title,starts_at,ends_at').eq('org_id',org.id).in('batch_id',batchIds).eq('published',true).gte('ends_at',now).order('starts_at').limit(100),
   s.from('ec_learning_completion').select('activity_id',{count:'exact',head:true}).eq('org_id',org.id).eq('user_id',user.id).in('batch_id',batchIds),
  ]):[null,null];
  if(cr?.error||pr?.error)throw Error('Learning overview unavailable');
  const classes=cr?.data||[];
  const tools=[['Lessons','/learning',BookOpen],['Classes','/classes',Video],['Tests & assignments','/assessments',ClipboardList],['Discussions','/discussions',MessageCircle],['Whiteboards','/whiteboard',PenTool],['Calendar','/calendar',CalendarDays]] as const;
  return <InstituteFrame role="student" org={org.id} name={nr.data.name} email={user.email} active="/student"><InstituteHeading title="My learning" description="Continue your institution-enrolled courses and review upcoming published classes."/><InstituteMetrics items={[{label:'Active enrolled batches',value:batches.length},{label:'Published upcoming classes shown',value:classes.length},{label:'Recorded completions',value:pr?.count??0}]}/><section className="ei-panel"><h2>My batches</h2>{!batches.length?<InstituteEmpty title="No active enrolled batches" description="Ask your institution to activate an enrollment. Your personal learning space is still available."/>:<div className="ei-batch-grid">{batches.map(b=><article className="ei-batch" key={b.id}><div><span className="ei-status">Active enrollment</span><h3>{b.title}</h3></div><div className="ei-batch-links">{tools.map(([label,path,Icon])=><Link key={path} href={scopedLink(path,org.id,b.id)}><Icon size={18}/>{label}<ArrowUpRight size={15}/></Link>)}</div></article>)}</div>}</section><section className="ei-panel"><h2>Upcoming classes</h2>{classes.length?classes.map(c=><div key={c.id} className="ei-record"><div><strong>{c.title}</strong><small>{batches.find(b=>b.id===c.batch_id)?.title} · {new Date(c.starts_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata',dateStyle:'medium',timeStyle:'short'})} IST</small></div><Link className="ei-link" href={scopedLink('/classes',org.id,c.batch_id)}>Open schedule</Link></div>):<p>No upcoming published classes for your active enrollments.</p>}</section><Link className="ei-link" href="/student">Personal learning space →</Link></InstituteFrame>
 }
 const [pr,tr,lr]=await Promise.all([s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),s.from('ec_study_tasks').select('id,title,due_on,done').eq('user_id',user.id).order('created_at',{ascending:false}).limit(100),s.from('ec_free_study_progress').select('lesson').eq('user_id',user.id)]);
 if(pr.error||tr.error||lr.error)throw Error('Personal learning records unavailable');
 const tasks=tr.data||[],completed=new Set((lr.data||[]).map(r=>r.lesson)),goal=pr.data?.goal||'other',remaining=lessons.filter(l=>!completed.has(l.id));
 return <InstituteFrame role="student" name="Personal learning" email={user.email} active="/student"><InstituteHeading title="My learning" description="Your own study plan and recorded progress. Institution enrollments are available through workspace switching."/><InstituteMetrics items={[{label:'Free lessons completed',value:lessons.length-remaining.length,note:lessons.length+' available'},{label:'Study tasks completed',value:tasks.filter(t=>t.done).length,note:tasks.length+' tasks shown'},{label:'Learning goal',value:goalName(goal)}]}/><section className="ei-panel"><div className="ei-panel-head"><h2>Continue studying</h2><Link className="ei-link" href="#library">All free lessons →</Link></div><div className="ec-personal-lessons">{(remaining.length?remaining:lessons).slice(0,3).map(l=><StudyCard key={l.id} {...l} completed={completed.has(l.id)}/>)}</div></section><section className="ei-panel" id="library"><h2>Free lesson library</h2><div className="ec-personal-lessons">{lessons.map(l=><StudyCard key={l.id} {...l} completed={completed.has(l.id)}/>)}</div></section><section className="ei-panel" id="planner"><h2>Study planner</h2>{q.study&&<p role="status">{q.study==='saved'?'Planner updated.':'Unable to save task.'}</p>}<form action={studyAction} className="ec-personal-form"><input type="hidden" name="op" value="add"/><label>Study task<input name="title" required maxLength={180} placeholder="e.g. Revise motion equations"/></label><label>Due date (optional)<input name="due" type="date"/></label><button className="button">Add task</button></form>{tasks.length?tasks.map(t=><div className="ei-record" key={t.id}><form action={studyAction}><input type="hidden" name="op" value="toggle"/><input type="hidden" name="id" value={t.id}/><input type="hidden" name="done" value={String(!t.done)}/><button className="button secondary" aria-label={t.done?'Reopen '+t.title:'Complete '+t.title}>{t.done?'✓':'○'}</button></form><div><strong>{t.title}</strong><small>{t.done?'Completed':'Open'}{t.due_on?' · '+t.due_on:''}</small></div><form action={studyAction}><input type="hidden" name="op" value="delete"/><input type="hidden" name="id" value={t.id}/><button className="button secondary" aria-label={'Delete '+t.title}>Delete</button></form></div>):<p>No tasks yet. Add your first study task above.</p>}</section><section className="ei-panel" id="settings"><h2>Learning goal</h2>{q.notice&&<p role="status">{q.notice==='saved'?'Goal saved.':'Unable to save changes.'}</p>}<form action={saveGoal} className="ec-personal-form"><label>Choose goal<select name="goal" defaultValue={goal}>{goals.map(g=><option value={g.id} key={g.id}>{g.name}</option>)}</select></label><button className="button">Save goal</button></form><Link className="ei-link" href={'/courses?goal='+encodeURIComponent(goal)}>Explore matching courses →</Link></section></InstituteFrame>
}
