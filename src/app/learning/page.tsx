import {access} from '@/lib/access';
import {academicOrganization} from '@/lib/os-registry.mjs';
import {StudyFrame} from '@/components/study/studio';
import {IndependentScope} from '@/features/student/release/dashboard';
import Link from 'next/link';
import {ArrowRight,ArrowUpRight,BookOpen,CalendarDays,CheckCircle2,ClipboardList,MessageCircle,Target} from 'lucide-react';
import {WorkspaceFrame,Chapter} from '@/components/academic/workspace-frame';
import {ActionButton} from '@/components/academic/action-button';
import {academicContext} from '@/lib/academic/context';
import {learningAction} from './actions';
import {LessonEditor} from '@/components/academic/lesson-editor';
import {LessonContent} from '@/components/academic/lesson-content';
import {SectionForm} from '@/components/academic/section-form';
import {SectionOrder} from '@/components/academic/section-order';
export const dynamic='force-dynamic';
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export default async function Learning({searchParams}:{searchParams:Promise<{org?:string;batch?:string;notice?:string}>}){
 const q=await searchParams,w=await access();
 if(!q.org&&!q.batch&&!academicOrganization(w.organizations,undefined))return <StudyFrame active="learning" email={w.user.email||w.user.phone}><IndependentScope title="Academic curriculum"/></StudyFrame>;
 const {supabase,user,org,admin,batches,batch,manage,home,name}=await academicContext(q);
 const results=batch?await Promise.all([
  supabase.from('ec_learning_sections').select('*').eq('org_id',org.id).eq('batch_id',batch.id).order('position').order('id').limit(200),
  supabase.from('ec_learning_activities').select('*').eq('org_id',org.id).eq('batch_id',batch.id).order('position').order('id').limit(1000),
  supabase.from('ec_learning_completion').select('activity_id').eq('org_id',org.id).eq('batch_id',batch.id).eq('user_id',user.id).limit(1000)
 ]):null;
 if(results?.some(result=>result.error))throw Error('Unable to load academic records');
 const sections=results?.[0].data||[];
 const activities=results?.[1].data||[];
 const completed=new Set((results?.[2].data||[]).map(row=>row.activity_id));
 const publishedActivities=activities.filter(item=>item.visible);
 const completedPublished=publishedActivities.filter(item=>completed.has(item.id)).length;
 const completionPercent=publishedActivities.length?Math.round(completedPublished/publishedActivities.length*100):0;
 const roster=admin&&batch?await supabase.from('ec_enrollments').select('user_id,status').eq('org_id',org.id).eq('batch_id',batch.id).limit(200):null;
 if(roster?.error)throw Error('Unable to load enrollment register');
 return <WorkspaceFrame name={name} org={org.id} batch={batch?.id} batches={batches} active="/learning" title={manage?"Course studio":"My courses"} description={manage?"Organize chapters, publish lessons and manage study material.":"Continue your lessons, open resources and track your progress."} staff={manage} admin={admin} home={home}>
  <div data-ec-student={!manage&&org.roles.includes("student")?true:undefined} className={"ec-campusly-page ec-v2-course-workspace ec-codelingo-workspace"+(!manage&&org.roles.includes("student")?" ec-desk-learn":"")}>
   {q.notice&&<p role="status" className="notice">{q.notice==='saved'?'Saved.':'Operation failed. Check access and supplied details.'}</p>}
   {!batch&&<section className="panel ec-codelingo-empty"><span className="ec-codelingo-kicker">YOUR LEARNING SPACES</span><h1>Choose a course</h1><p>Select an authorized course to open its curriculum and learning activities.</p><div className="course-list">{batches.map(item=><div key={item.id}><Link href={'/learning?org='+org.id+'&batch='+item.id}>{item.title}</Link><span>{item.status}</span></div>)}</div>{!batches.length&&<p>No active course enrolments are available on this account.</p>}</section>}
   {batch&&<>
    <header className="ec-codelingo-course-head">
     <div><span className="ec-codelingo-kicker">COURSE WORKSPACE / LEARNING PATH</span><h1>{batch.title}</h1><p>Open your course chapters, study the published lessons and keep track of completed activities.</p></div>
     <div className="ec-codelingo-course-score"><strong>{completionPercent}%</strong><span>completed</span><div><i style={{width:completionPercent+'%'}}/></div></div>
    </header>
    <nav className="ec-codelingo-tabs" aria-label="Course workspace sections">
     <a href="#curriculum" aria-current="page">Course preview</a>
     <a href="#course-resources">Resources</a>
     <Link href={'/discussions?org='+org.id+'&batch='+batch.id}>Community</Link>
     <Link href={'/assessments?org='+org.id+'&batch='+batch.id}>Assignments & tests</Link>
    </nav>
    <div className="ec-codelingo-layout">
     <section className="ec-codelingo-main" aria-label="Course curriculum">
      <section className="ec-codelingo-course-banner">
       <div><span>YOUR ACTIVE ENROLMENT</span><h2>{batch.title}</h2><p>{sections.length} chapters · {activities.length} learning activities · {completed.size} completed on this account</p></div>
       <span className="ec-codelingo-course-banner-mark"><BookOpen size={31}/></span>
      </section>
      <section className="ec-codelingo-curriculum" id="curriculum">
       <header><div><span className="ec-codelingo-kicker">LEARNING CONTENT</span><h2>Course curriculum</h2><p>Follow the published chapter order and open an activity to continue.</p></div><span className="ec-codelingo-count">{sections.length} chapters</span></header>
       {manage&&<section className="panel ec-codelingo-author-tools"><h3>Add curriculum section</h3><SectionForm org={org.id} batch={batch.id}/></section>}
       {manage&&sections.length>1&&<SectionOrder key={sections.map(section=>section.id+':'+section.position).join(',')} org={org.id} batch={batch.id} sections={sections}/>}
       {sections.map((section,index)=><Chapter key={section.id} title={section.title} subtitle={activities.filter(item=>item.section_id===section.id).length+" activities"+(manage?(section.visible?" · Published":" · Draft"):"")} expanded={index===0||manage}>
        {manage&&<><Visibility org={org.id} batch={batch.id} id={section.id} op="section-visibility" visible={section.visible}/><form action={learningAction} className="fields"><Hidden org={org.id} batch={batch.id} op="activity" id={section.id}/><label>Activity title<input name="title" maxLength={180} required/></label><label>Type<select name="kind"><option value="lesson">Text lesson</option><option value="pdf">PDF resource</option></select></label><LessonEditor/><label>Order<input type="number" name="position" min="0" defaultValue="0"/></label><ActionButton pending="Creating activity…">Create draft activity</ActionButton></form></>}
        {activities.filter(item=>item.section_id===section.id).map(activity=><article className="panel ec-codelingo-activity" key={activity.id}><header><div><span>{activity.kind==='pdf'?'READING RESOURCE':'LESSON'}</span><h3>{activity.title}</h3></div>{!manage&&<span className={'ec-codelingo-activity-state '+(completed.has(activity.id)?'done':'')}>{completed.has(activity.id)?'Completed':'Available'}</span>}</header><LessonContent document={activity.body_document} text={activity.body}/>{activity.kind==='pdf'&&<div className="ec-codelingo-resource-links"><a className="button secondary" href={'/learning/material?org='+org.id+'&batch='+batch.id+'&activity='+activity.id}>Download PDF</a><a className="button secondary" href={'/academic-assets/pdf-viewer.html?org='+org.id+'&batch='+batch.id+'&activity='+activity.id}>Open document reader</a></div>}{activity.kind==='pdf'&&manage&&<form method="post" action="/learning/material" encType="multipart/form-data" className="fields"><input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="activity" value={activity.id}/><label>Upload PDF (maximum 5 MB, one file per activity)<input type="file" name="file" accept="application/pdf" required/></label><button className="button">Upload material</button></form>}{manage&&<Visibility org={org.id} batch={batch.id} id={activity.id} op="activity-visibility" visible={activity.visible}/>}{!manage&&org.roles.includes('student')&&(completed.has(activity.id)?<p className="academy-complete"><CheckCircle2 className="i"/> Completed</p>:<form action={learningAction}><Hidden org={org.id} batch={batch.id} op="complete" id={activity.id}/><ActionButton className="button secondary">Mark complete</ActionButton></form>)}</article>)}
       </Chapter>)}
       {!sections.length&&<div className="ec-cp-empty"><BookOpen className="i"/><strong>No published chapters yet.</strong><p>Your instructor or institute administrator will publish the course material here.</p></div>}
      </section>
      {admin&&<section className="panel ec-codelingo-admin"><h2>Academic access</h2>{['enroll','assign','revoke'].map(operation=><form action={learningAction} className="admin-form fields" key={operation}><Hidden org={org.id} batch={batch.id} op={operation}/><label>Account UUID<input name="id" required pattern={uuid.source} maxLength={36}/></label><button className="button">{operation==='enroll'?'Enroll existing student':operation==='assign'?'Assign existing teacher':'Revoke enrollment'}</button></form>)}</section>}
     </section>
     <aside className="ec-codelingo-rail">
      <section className="card ec-codelingo-rail-card"><span className="ec-codelingo-kicker">THE GOAL</span><h2>Complete your course</h2><p>Move through the published chapters in order. Your completed activities are saved to your account.</p><div className="ec-codelingo-progress"><i style={{width:completionPercent+'%'}}/></div><strong>{completedPublished} of {publishedActivities.length} published activities completed</strong></section>
      <section className="card ec-codelingo-rail-card"><span className="ec-codelingo-kicker">COURSE GUIDANCE</span><h2>How to learn</h2><ul><li>Read each lesson before marking it complete.</li><li>Use the PDF reader for published course materials.</li><li>Return to a chapter whenever you need to revise.</li></ul></section>
      <section className="card ec-codelingo-rail-card" id="course-resources"><span className="ec-codelingo-kicker">QUICK LINKS</span><h2>Course tools</h2><Link href={'/calendar?org='+org.id+'&batch='+batch.id}><CalendarDays size={15}/> Academic calendar</Link><Link href={'/assessments?org='+org.id+'&batch='+batch.id}><ClipboardList size={15}/> Exams & assignments</Link><Link href={'/discussions?org='+org.id+'&batch='+batch.id}><MessageCircle size={15}/> Ask and discuss</Link><Link href={'/whiteboard?org='+org.id+'&batch='+batch.id}><ArrowUpRight size={15}/> Teaching whiteboard</Link></section>
      {admin&&<section className="card ec-codelingo-rail-card"><span className="ec-codelingo-kicker">ENROLMENT REGISTER</span><h2>Access records</h2>{roster?.data?.length?roster.data.map(row=><p className="ec-codelingo-roster" key={row.user_id}><span>{row.user_id.slice(0,8)}…</span><strong>{row.status}</strong></p>):<p>No enrolment rows are available to display.</p>}</section>}
     </aside>
    </div>
   </>}
  </div>
 </WorkspaceFrame>;
}
function Hidden({org,batch,op,id}:{org:string;batch:string;op:string;id?:string}){return <><input type="hidden" name="org" value={org}/><input type="hidden" name="batch" value={batch}/><input type="hidden" name="op" value={op}/>{id&&<input type="hidden" name="id" value={id}/>}</>}
function Visibility({org,batch,op,id,visible}:{org:string;batch:string;op:string;id:string;visible:boolean}){return <form action={learningAction} className="fields"><Hidden org={org} batch={batch} op={op} id={id}/><input type="hidden" name="visible" value={String(!visible)}/><button className="button secondary">{visible?'Hide from learners':'Publish / request review'}</button></form>}

