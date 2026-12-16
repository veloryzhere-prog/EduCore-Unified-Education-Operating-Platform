import Link from 'next/link';
import {redirect} from 'next/navigation';
import {access} from '@/lib/access';
import {learningAction} from './actions';
import {LessonEditor} from '@/components/academic/lesson-editor';
import {LessonContent} from '@/components/academic/lesson-content';
import {SectionForm} from '@/components/academic/section-form';
import {SectionOrder} from '@/components/academic/section-order';
export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async function Learning({searchParams}:{searchParams:Promise<{org?:string;batch?:string;notice?:string}>}){
 const q=await searchParams,{supabase,organizations,aal,user}=await access();
 const roles=['owner','admin','teacher','student'];
 const org=q.org?organizations.find(o=>o.id===q.org&&o.roles.some(r=>roles.includes(r))):organizations.find(o=>o.roles.some(r=>roles.includes(r)));
 if(!org)redirect('/workspaces');
 if(org.roles.some(r=>['owner','admin','teacher','finance','support','moderator'].includes(r))&&aal!=='aal2')redirect('/security');
 const b=await supabase.from('ec_batches').select('id,title,status').eq('org_id',org.id).order('title').limit(200);
 if(b.error)throw Error('Unable to load academic batches');
 const batches=b.data||[],batch=q.batch?batches.find(x=>x.id===q.batch):batches[0];
 const admin=org.roles.some(r=>r==='owner'||r==='admin');
 let manage=admin;
 if(batch&&org.roles.includes('teacher')&&!admin){
  const t=await supabase.from('ec_teacher_assignments').select('batch_id').eq('org_id',org.id).eq('batch_id',batch.id).eq('user_id',user.id).maybeSingle();
  if(t.error)throw Error('Unable to verify teaching assignment');manage=!!t.data;
 }
 const results=batch?await Promise.all([
  supabase.from('ec_learning_sections').select('*').eq('org_id',org.id).eq('batch_id',batch.id).order('position').order('id').limit(200),
  supabase.from('ec_learning_activities').select('*').eq('org_id',org.id).eq('batch_id',batch.id).order('position').order('id').limit(1000),
  supabase.from('ec_learning_completion').select('activity_id').eq('org_id',org.id).eq('batch_id',batch.id).eq('user_id',user.id).limit(1000)
 ]):null;
 if(results?.some(r=>r.error))throw Error('Unable to load academic records');
 const sections=results?.[0].data||[],activities=results?.[1].data||[],completed=new Set((results?.[2].data||[]).map(r=>r.activity_id));
 const roster=admin&&batch?await supabase.from('ec_enrollments').select('user_id,status').eq('org_id',org.id).eq('batch_id',batch.id).limit(200):null;
 if(roster?.error)throw Error('Unable to load enrollment register');
 return <main id="main" className="dashboard"><Link href="/workspaces">← Workspaces</Link><p className="eyebrow">EduCore / Native academic engine</p><h1>Learning workspace</h1><p className="muted">Curriculum, materials, enrollment and completion on the shared EduCore database.</p>{q.notice&&<p role="status" className="notice">{q.notice==='saved'?'Saved.':'Operation failed. Check access and supplied details.'}</p>}<section className="panel"><h2>Authorized batches</h2><div className="course-list">{batches.map(x=><div key={x.id}><Link href={'/learning?org='+org.id+'&batch='+x.id}>{x.title}</Link><span>{x.status}</span></div>)}</div>{!batch&&<p>No authorized batch selected. {admin?'Create a course and batch in Administration first.':'Ask your institution for access.'}</p>}</section>{batch&&<><h2>{batch.title}</h2><Link className="button secondary" href={'/assessments?org='+org.id+'&batch='+batch.id}>Examinations, assignments & gradebook</Link><Link className="button secondary" href={'/discussions?org='+org.id+'&batch='+batch.id}>Discussions & doubts</Link><Link className="button secondary" href={'/whiteboard?org='+org.id+'&batch='+batch.id}>Teaching whiteboards</Link><Link className="button secondary" href={'/calendar?org='+org.id+'&batch='+batch.id}>Academic calendar</Link>{admin&&<section className="panel"><h3>Academic access</h3>{['enroll','assign','revoke'].map(op=><form action={learningAction} className="admin-form fields" key={op}><Hidden org={org.id} batch={batch.id} op={op}/><label>Account UUID<input name="id" required pattern={uuid.source} maxLength={36}/></label><button className="button">{op==='enroll'?'Enroll existing student':op==='assign'?'Assign existing teacher':'Revoke enrollment'}</button></form>)}<div className="course-list">{roster?.data?.map(r=><div key={r.user_id}><span>{r.user_id}</span><span>{r.status}</span></div>)}</div></section>}{manage&&<section className="panel"><h3>Add curriculum section</h3><SectionForm org={org.id} batch={batch.id}/></section>}{manage&&sections.length>1&&<SectionOrder key={sections.map(s=>s.id+':'+s.position).join(',')} org={org.id} batch={batch.id} sections={sections}/>}{sections.map(s=><section className="panel" key={s.id}><h3>{s.title}</h3>{manage&&<><Visibility org={org.id} batch={batch.id} id={s.id} op="section-visibility" visible={s.visible}/><form action={learningAction} className="fields"><Hidden org={org.id} batch={batch.id} op="activity" id={s.id}/><label>Activity title<input name="title" maxLength={180} required/></label><label>Type<select name="kind"><option value="lesson">Text lesson</option><option value="pdf">PDF resource</option></select></label><LessonEditor/><label>Order<input type="number" name="position" min="0" defaultValue="0"/></label><button className="button">Create draft activity</button></form></>}{activities.filter(a=>a.section_id===s.id).map(a=><div className="panel" key={a.id}><h4>{a.title}</h4><p className="small muted">{a.kind==='pdf'?'PDF material':'Lesson'}{manage?' · '+(a.visible?'Published':'Draft'):''}</p><LessonContent document={a.body_document} text={a.body}/>{a.kind==='pdf'&&<><a className="button secondary" href={'/learning/material?org='+org.id+'&batch='+batch.id+'&activity='+a.id}>Download PDF</a><a className="button secondary" href={'/academic-assets/pdf-viewer.html?org='+org.id+'&batch='+batch.id+'&activity='+a.id}>Open document reader</a>{manage&&<form method="post" action="/learning/material" encType="multipart/form-data" className="fields"><input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="activity" value={a.id}/><label>Upload PDF (maximum 5 MB, one file per activity)<input type="file" name="file" accept="application/pdf" required/></label><button className="button">Upload material</button></form>}</>}{manage&&<Visibility org={org.id} batch={batch.id} id={a.id} op="activity-visibility" visible={a.visible}/>}{!manage&&org.roles.includes('student')&&(completed.has(a.id)?<p>Completed</p>:<form action={learningAction}><Hidden org={org.id} batch={batch.id} op="complete" id={a.id}/><button className="button secondary">Mark complete</button></form>)}</div>)}</section>)}{!sections.length&&<p className="muted">No available curriculum sections.</p>}</>}</main>
}
function Hidden({org,batch,op,id}:{org:string;batch:string;op:string;id?:string}){return <><input type="hidden" name="org" value={org}/><input type="hidden" name="batch" value={batch}/><input type="hidden" name="op" value={op}/>{id&&<input type="hidden" name="id" value={id}/>}</>}
function Visibility({org,batch,op,id,visible}:{org:string;batch:string;op:string;id:string;visible:boolean}){return <form action={learningAction} className="fields"><Hidden org={org} batch={batch} op={op} id={id}/><input type="hidden" name="visible" value={String(!visible)}/><button className="button secondary">{visible?'Hide from learners':'Publish to learners'}</button></form>}
