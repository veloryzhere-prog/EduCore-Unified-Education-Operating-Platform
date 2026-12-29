import {access} from '@/lib/access';
import {academicOrganization} from '@/lib/os-registry.mjs';
import {StudyFrame} from '@/components/study/studio';
import {IndependentScope} from '@/features/student/release/dashboard';
import Link from 'next/link';
import {ArrowRight,ArrowUpRight,CalendarDays,Clock3,ExternalLink,Plus,Video,Users} from 'lucide-react';
import {academicContext} from '@/lib/academic/context';
import {WorkspaceFrame} from '@/components/academic/workspace-frame';
import {ActionButton} from '@/components/academic/action-button';
import {classAction} from './actions';
import {uiSession} from '@/lib/ui-session';
import {studentHomeData} from '@/lib/student-home-data';
import {StudentClassSchedule} from '@/components/study/student-class-schedule';
export const dynamic='force-dynamic';

function dateLabel(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'Date not available':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(d);
}
function timeLabel(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(d);
}
function classStatus(item:{published:boolean;starts_at:string;ends_at:string},now:number){
 if(!item.published)return 'Draft';
 if(Date.parse(item.ends_at)<=now)return 'Ended';
 if(Date.parse(item.starts_at)<=now)return 'In session';
 return 'Upcoming';
}
export default async function Classes({searchParams}:{searchParams:Promise<{org?:string;batch?:string;notice?:string;date?:string}>}){
 const q=await searchParams;
 const [session,studentData]=await Promise.all([uiSession(),studentHomeData()]);
 const enrolledBatch=studentData?.batches.find(item=>(!q.org||item.org_id===q.org)&&(!q.batch||item.id===q.batch));
 if(session.signedIn&&studentData?.batches.length&&(!q.org&&!q.batch||!!enrolledBatch))return <StudentClassSchedule data={studentData} email={session.email||undefined} batchId={q.batch||undefined} orgId={q.org||undefined} dateKey={q.date||undefined}/>;
 const w=await access();if(!q.org&&!q.batch&&!academicOrganization(w.organizations,undefined))return <StudyFrame active="classes" email={w.user.email||w.user.phone}><IndependentScope title="Class schedule"/></StudyFrame>;
 const {supabase:s,org,admin,manage,batches,batch,home,name}=await academicContext(q);
 let sessions=s.from('ec_class_sessions').select('*').eq('org_id',org.id).order('starts_at').limit(200);
 if(batch)sessions=sessions.eq('batch_id',batch.id);
 if(!manage)sessions=sessions.eq('published',true);
 const r=batch?await sessions:null;
 if(r?.error)throw Error('Classes unavailable');
 const rows=(r?.data||[]).slice().sort((a,b)=>a.starts_at.localeCompare(b.starts_at));
 const now=Date.now();
 const upcoming=rows.filter(item=>item.published&&Date.parse(item.ends_at)>now);
 const today=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 const todayCount=upcoming.filter(item=>new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kolkata',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(item.starts_at))===today).length;
 const instructors=manage&&batch?await s.rpc('ec_available_faculty',{o:org.id,b:batch.id}):null;
 const faculty=(instructors?.data||[]) as {user_id:string;display_name:string}[];
 return <WorkspaceFrame name={name} org={org.id} batch={batch?.id} batches={batches} active="/classes" title="Class schedule" description="Published lessons, live meeting links and your course timetable." staff={manage} admin={admin} home={home}>
  <div className="ec-campusly-page">
   <header className="ph">
    <div><div className="crumb">LEARN <span aria-hidden="true">/</span> TIMETABLE</div><h1>Class schedule</h1><p>{batch?.title||'Your published classes, meeting details and schedule.'}</p></div>
    <div className="row">
     {batches.length>1&&<form action="/classes" method="get" className="ec-cp-batch-select"><input type="hidden" name="org" value={org.id}/><label htmlFor="class-batch">Batch</label><select id="class-batch" name="batch" defaultValue={batch?.id||''}>{batches.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select><button className="btn" type="submit">Open</button></form>}
     {manage&&batch&&<a className="btn pri" href="#schedule-class"><Plus className="i"/> Schedule class</a>}
    </div>
   </header>
   {q.notice&&<div className="card ec-cp-warning" role="status">{q.notice==='saved'?'Class saved.':'Unable to save class. Check instructor assignment, permissions or schedule conflicts.'}</div>}
   {batch&&<section className="g g3">
    <article className="card kpi"><span className="l"><CalendarDays className="i"/> Upcoming classes</span><span className="v">{upcoming.length}</span><span className="d ec-cp-stat-note">Published sessions that have not ended</span></article>
    <article className="card kpi"><span className="l"><Clock3 className="i"/> Today</span><span className="v">{todayCount}</span><span className="d ec-cp-stat-note">Classes on today's schedule</span></article>
    <article className="card kpi"><span className="l"><Video className="i"/> Available meetings</span><span className="v">{upcoming.filter(item=>!!item.meeting_url).length}</span><span className="d ec-cp-stat-note">External meeting links published</span></article>
   </section>}
   {!batch?<section className="card ec-cp-empty"><strong>No authorized batch is selected.</strong><p>Choose a course or batch to see its class schedule.</p><Link className="btn" href="/my-batches">View my courses <ArrowRight className="i"/></Link></section>:manage&&<section className="card" id="schedule-class">
    <h2>Schedule a class <small>{batch.title}</small></h2>
    <form className="form ec-cp-class-form" action={classAction}>
     <input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="op" value="create"/>
     <div className="field"><label htmlFor="class-faculty">Instructor</label><select id="class-faculty" name="faculty" required><option value="">Select assigned instructor</option>{faculty.map(t=><option key={t.user_id} value={t.user_id}>{t.display_name}</option>)}</select></div>
     <div className="field"><label htmlFor="class-title">Class title</label><input id="class-title" name="title" required maxLength={180} placeholder="e.g. Algebra — quadratic equations"/></div>
     <div className="field"><label htmlFor="class-start">Start time (UTC)</label><input id="class-start" type="datetime-local" name="starts" required/></div>
     <div className="field"><label htmlFor="class-end">End time (UTC)</label><input id="class-end" type="datetime-local" name="ends" required/></div>
     <div className="field full"><label htmlFor="class-url">Optional Google Meet, Zoom or Teams link</label><input id="class-url" type="url" name="url" maxLength={1000} placeholder="https://"/></div>
     <div className="field full"><ActionButton className="btn pri" pending="Scheduling…">Save draft class <ArrowRight className="i"/></ActionButton>{!faculty.length&&<small className="hint">Assign an active teacher to this batch before scheduling.</small>}</div>
    </form>
   </section>}
   {batch&&<section className="card">
    <h2>Published timetable <small>{rows.length} sessions</small></h2>
    {rows.length?<div className="ec-cp-class-list">{rows.map(item=>{
     const status=classStatus(item,now);
     return <article className="ec-cp-class-row" key={item.id}>
      <div className="ec-cp-class-date"><strong>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'2-digit'}).format(new Date(item.starts_at))}</strong><span>{new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',month:'short'}).format(new Date(item.starts_at)).toUpperCase()}</span></div>
      <div className="ec-cp-class-detail"><div className="ec-cp-class-title"><strong>{item.title}</strong><span className={'pill '+(status==='Upcoming'?'p-info':status==='In session'?'p-good':'p-mute')}>{status}</span></div><p><Clock3 className="i"/> {dateLabel(item.starts_at)} · {timeLabel(item.starts_at)} – {timeLabel(item.ends_at)} IST</p></div>
      <div className="ec-cp-class-actions">
       {item.published&&item.meeting_url&&Date.parse(item.ends_at)>now&&<a className="btn pri" href={item.meeting_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="i"/> Join</a>}
       {manage&&<details className="ec-cp-class-manage"><summary>Manage</summary>
        <div className="ec-cp-manage-pop">
         <form action={classAction} className="form">
          <input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="op" value="reschedule"/>
          <div className="field"><label>Start (UTC)</label><input type="datetime-local" name="starts" defaultValue={new Date(item.starts_at).toISOString().slice(0,16)} required/></div>
          <div className="field"><label>End (UTC)</label><input type="datetime-local" name="ends" defaultValue={new Date(item.ends_at).toISOString().slice(0,16)} required/></div>
          <div className="field full"><ActionButton>Save new time</ActionButton></div>
         </form>
         <form action={classAction} className="ec-cp-assign-form">
          <input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="op" value="assign"/>
          <label>Instructor<select name="faculty" required defaultValue={item.faculty_id||''}><option value="">Select instructor</option>{faculty.map(t=><option key={t.user_id} value={t.user_id}>{t.display_name}</option>)}</select></label><ActionButton className="btn">Update instructor</ActionButton>
         </form>
         <form action={classAction}><input type="hidden" name="org" value={org.id}/><input type="hidden" name="batch" value={batch.id}/><input type="hidden" name="id" value={item.id}/><input type="hidden" name="op" value="publish"/><input type="hidden" name="published" value={String(!item.published)}/><ActionButton className="btn">{item.published?'Unpublish class':'Publish class'}</ActionButton></form>
        </div>
       </details>}
      </div>
     </article>;
    })}</div>:<div className="ec-cp-empty"><strong>No scheduled classes</strong><p>Published meetings appear here once your teacher schedules them.</p></div>}
   </section>}
   <p className="muted ec-cp-legal-note"><Users className="i"/> Meetings use the teacher's external meeting service. Native video streaming, attendance verification and recording are not enabled.</p>
  </div>
 </WorkspaceFrame>;
}

