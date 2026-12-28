import Link from 'next/link';
import {ArrowRight,BookOpen,MessageCircle,ShieldCheck} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';

export function StudentCommunityHub({data}:{data:StudentData|null}){
 return <div className="ec-campusly-page ec-student-hub ec-student-community-hub" data-student-hub="community">
  <header className="ec-student-hub-heading">
   <div><span className="ec-student-hub-kicker">STUDENT SPACE / COMMUNITY</span><h1>Learn together, course by course.</h1><p>Join the discussions attached to your active EduCore courses. Only enrolled learners and permitted teaching staff can read and reply.</p></div>
  </header>
  <section className="ec-student-community-list" aria-label="Your course discussion boards">
   {!data&&<p className="ec-student-hub-empty" role="status">Course membership information could not be loaded. Shared discussions are not available until the signed-in account can be verified.</p>}
   {data?.unavailable&&<p className="ec-student-hub-empty" role="status">Your active course enrolments could not be refreshed. Course discussions are unavailable until those records load successfully.</p>}
   {data&&!data.unavailable&&data.batches.length===0&&<p className="ec-student-hub-empty">No active course discussion boards are linked to this account yet. Join an institution course to access its shared discussions.</p>}
   {(data?.batches||[]).map(batch=><article className="ec-student-community-card" key={batch.org_id+':'+batch.id}>
    <span className="ec-student-hub-icon"><BookOpen size={22}/></span>
    <div><strong>{batch.title}</strong><p>Course questions, discussion threads and replies for this active batch.</p><small><ShieldCheck size={13}/> Institution-scoped · Enrolled learners</small></div>
    <div className="ec-student-doubt-actions"><Link href={'/discussions?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id)} aria-label={'Open discussions for '+batch.title}>Open discussions <ArrowRight size={15}/></Link><Link href={'/discussions?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id)+'&compose=1#new-thread'}>New thread <MessageCircle size={14}/></Link></div>
   </article>)}
  </section>
  <p className="ec-student-hub-boundary">These boards use EduCore’s authenticated, batch-scoped discussion records. They are shared only with people permitted for the selected batch. Private doubts, event planning and mentorship previews are separate tools.</p>
 </div>;
}
