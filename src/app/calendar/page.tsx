import {access} from '@/lib/access';
import {uiSession} from '@/lib/ui-session';
import {studentHomeData} from '@/lib/student-home-data';
import {StudentAcademicCalendar} from '@/components/study/student-academic-calendar';
import {ArrowRight,CalendarDays,ClipboardCheck,FileText} from 'lucide-react';
import Link from 'next/link';
import {academicContext} from '@/lib/academic/context';
import {AcademicCalendar} from '@/components/academic/calendar';
import {WorkspaceFrame} from '@/components/academic/workspace-frame';
export const dynamic='force-dynamic';
export default async function CalendarPage({searchParams}:{searchParams:Promise<{org?:string;batch?:string;month?:string}>}){
 const q=await searchParams;
 const [session,studentData]=await Promise.all([uiSession(),studentHomeData()]);
 const enrolledBatch=studentData?.batches.find(item=>(!q.org||item.org_id===q.org)&&(!q.batch||item.id===q.batch));
 if(session.signedIn&&studentData?.batches.length&&(!q.org&&!q.batch||!!enrolledBatch))return <StudentAcademicCalendar query={{batch:q.batch,org:q.org,month:q.month}}/>;
 if(session.signedIn&&!q.org&&!q.batch){const w=await access();if(!w.organizations.some(o=>o.roles.some(r=>['owner','admin','teacher','finance'].includes(r))))return <StudentAcademicCalendar query={{month:q.month}}/>;}
 const {supabase,org,admin,manage,batches,batch,home,name}=await academicContext(q);
 if(!batch)return <WorkspaceFrame name={name} org={org.id} batches={batches} active="/calendar" title="Academic calendar" description="Choose an authorised course to view its published timetable." home={home} staff={manage} admin={admin}><div className="ec-campusly-page"><header className="ph"><div><div className="crumb">STUDY <span aria-hidden="true">/</span> CALENDAR</div><h1>Academic calendar</h1><p>Choose an authorised course to see its published classes, examinations and deadlines.</p></div></header><section className="card ec-cp-empty"><strong>No authorised course selected.</strong><p>Your academic calendar is connected to your active course enrolments.</p><Link className="btn pri" href="/my-batches">View my courses <ArrowRight className="i"/></Link></section></div></WorkspaceFrame>;
 const [exams,assignments,classes]=await Promise.all([
  supabase.from('ec_exams').select('id,title,opens_at,closes_at').eq('org_id',org.id).eq('batch_id',batch.id).eq('published',true).limit(200),
  supabase.from('ec_assignments').select('id,title,due_at').eq('org_id',org.id).eq('batch_id',batch.id).eq('published',true).limit(200),
  supabase.from('ec_class_sessions').select('id,title,starts_at,ends_at').eq('org_id',org.id).eq('batch_id',batch.id).eq('published',true).limit(200)
 ]);
 if(exams.error||assignments.error||classes.error)throw Error('Calendar unavailable');
 const events=[
  ...(classes.data||[]).map(item=>({id:'class-'+item.id,title:'Class · '+item.title,start:item.starts_at,end:item.ends_at})),
  ...(exams.data||[]).map(item=>({id:'exam-'+item.id,title:'Exam · '+item.title,start:item.opens_at,end:item.closes_at})),
  ...(assignments.data||[]).map(item=>({id:'assignment-'+item.id,title:'Due · '+item.title,start:item.due_at}))
 ].sort((a,b)=>a.start.localeCompare(b.start));
 return <WorkspaceFrame name={name} org={org.id} batch={batch.id} batches={batches} active="/calendar" title="Academic calendar" description="Published classes, examination dates and assignment deadlines." staff={manage} admin={admin} home={home}><div className="ec-campusly-page">
  <header className="ph"><div><div className="crumb">STUDY <span aria-hidden="true">/</span> CALENDAR</div><h1>Academic calendar</h1><p>{batch.title} · Published classes, exams and assignment deadlines.</p></div>
   <form action="/calendar" method="get" className="ec-cp-batch-select"><input type="hidden" name="org" value={org.id}/><label htmlFor="calendar-batch">Course</label><select id="calendar-batch" name="batch" defaultValue={batch.id}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button type="submit" className="btn">Switch</button></form>
  </header>
  <section className="g g3">
   <article className="card kpi"><span className="l"><CalendarDays className="i"/> Published classes</span><span className="v">{classes.data?.length||0}</span><span className="d ec-cp-stat-note">In this course</span></article>
   <article className="card kpi"><span className="l"><ClipboardCheck className="i"/> Published exams</span><span className="v">{exams.data?.length||0}</span><span className="d ec-cp-stat-note">Scheduled assessments</span></article>
   <article className="card kpi"><span className="l"><FileText className="i"/> Assignment deadlines</span><span className="v">{assignments.data?.length||0}</span><span className="d ec-cp-stat-note">Published coursework</span></article>
  </section>
  <AcademicCalendar events={events} initialDate={/^\d{4}-\d{2}$/.test(q.month||'')?q.month+'-01':undefined}/>
 </div></WorkspaceFrame>;
}

