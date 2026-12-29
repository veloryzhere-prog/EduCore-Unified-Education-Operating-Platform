import Link from 'next/link';
import {ArrowRight,CalendarDays,ClipboardCheck,FileText} from 'lucide-react';
import {StudyFrame} from './studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {serverClient} from '@/lib/supabase/server';
import {AcademicCalendar} from '@/components/academic/calendar';

type Query={batch?:string;org?:string;month?:string};
export async function StudentAcademicCalendar({query}:{query:Query}){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const batches=data?.batches||[];
 const scopedBatches=batches.filter(item=>!query.org||item.org_id===query.org);
 const batch=scopedBatches.find(item=>item.id===query.batch)||scopedBatches[0];
 let exams:{id:string;title:string;opens_at:string;closes_at:string}[]=[];
 let assignments:{id:string;title:string;due_at:string}[]=[];
 let classes:{id:string;title:string;starts_at:string;ends_at:string}[]=[];
 let failed=false;
 if(batch){
  const s=await serverClient();
  const [e,a,c]=await Promise.all([
   s.from('ec_exams').select('id,title,opens_at,closes_at').eq('org_id',batch.org_id).eq('batch_id',batch.id).eq('published',true).limit(200),
   s.from('ec_assignments').select('id,title,due_at').eq('org_id',batch.org_id).eq('batch_id',batch.id).eq('published',true).limit(200),
   s.from('ec_class_sessions').select('id,title,starts_at,ends_at').eq('org_id',batch.org_id).eq('batch_id',batch.id).eq('published',true).limit(300)
  ]);
  failed=!!(e.error||a.error||c.error);
  exams=(e.data||[]) as typeof exams;
  assignments=(a.data||[]) as typeof assignments;
  classes=(c.data||[]) as typeof classes;
 }
 const scope=batch?'?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id):'';
 const events:{id:string;title:string;start:string;end?:string;url:string;kind:'class'|'exam'|'assignment'}[]=[
  ...classes.map(item=>({id:'class-'+item.id,title:'Class · '+item.title,start:item.starts_at,end:item.ends_at,url:'/classes'+scope,kind:'class' as const})),
  ...exams.map(item=>({id:'exam-'+item.id,title:'Exam · '+item.title,start:item.opens_at,end:item.closes_at,url:'/tests',kind:'exam' as const})),
  ...assignments.map(item=>({id:'assignment-'+item.id,title:'Due · '+item.title,start:item.due_at,url:'/assessments'+scope,kind:'assignment' as const}))
 ].sort((a,b)=>a.start.localeCompare(b.start));
 return <StudyFrame email={session.email||undefined} active="calendar"><div className="ec-campusly-page ec-student-calendar ec7-account-existing">
  <header className="ph"><div><div className="crumb">MY LEARNING <span aria-hidden="true">/</span> ACADEMIC CALENDAR</div><h1>Academic calendar</h1><p>Move between months, weeks and days. Select an event to open its learning area.</p></div><div className="row"><Link href={batch?"/classes?org="+encodeURIComponent(batch.org_id)+"&batch="+encodeURIComponent(batch.id):"/classes"} className="btn"><CalendarDays className="i"/> Class schedule</Link><Link href={batch?"/study?org="+encodeURIComponent(batch.org_id)+"&batch="+encodeURIComponent(batch.id):"/study"} className="btn"><ArrowRight className="i"/> Study planner</Link></div></header>
  {scopedBatches.length>1&&<form action="/calendar" method="get" className="ec-cp-batch-select"><label htmlFor="student-calendar-batch">Course</label><input type="hidden" name="org" value={batch?.org_id||""}/><select id="student-calendar-batch" name="batch" defaultValue={batch?.id||''}>{scopedBatches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="btn">Show calendar</button></form>}
  {data?.unavailable&&<p role="status" className="ec-cp-warning">Some learner records could not be refreshed.</p>}
  {failed&&<p role="alert" className="ec-cp-warning">One or more calendar feeds could not be loaded. Available published records are still shown.</p>}
  <section className="g g3">
   <article className="card kpi"><span className="l"><CalendarDays className="i"/> Classes</span><span className="v">{failed||data?.unavailable?'—':classes.length}</span><span className="d">Published timetable sessions</span></article>
   <article className="card kpi"><span className="l"><ClipboardCheck className="i"/> Exams</span><span className="v">{failed||data?.unavailable?'—':exams.length}</span><span className="d">Published assessments</span></article>
   <article className="card kpi"><span className="l"><FileText className="i"/> Assignments</span><span className="v">{failed||data?.unavailable?'—':assignments.length}</span><span className="d">Published due dates</span></article>
  </section>
  {batch?<AcademicCalendar events={events} initialDate={/^\d{4}-\d{2}$/.test(query.month||'')?query.month+'-01':undefined}/>:<section className="card ec-cp-empty"><CalendarDays className="i"/><strong>No active course calendar yet.</strong><p>Your published class sessions, tests and assignment deadlines will appear after you join a course.</p><Link className="btn pri" href="/my-batches">View my courses</Link></section>}
 </div></StudyFrame>;
}

