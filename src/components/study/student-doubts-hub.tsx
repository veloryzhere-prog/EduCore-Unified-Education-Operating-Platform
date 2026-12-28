import Link from 'next/link';
import {ArrowRight,BookOpen,MessageCircle,ShieldCheck} from 'lucide-react';
import type {StudentData} from '@/lib/student-home-data';
export function StudentDoubtsHub({data}:{data:StudentData|null}){
 const batches=data?.batches||[];
 return <div className="ec-campusly-page ec-student-hub ec-student-doubts-hub" data-student-hub="doubts">
  <header className="ec-student-hub-heading"><div><span className="ec-student-hub-kicker">STUDENT SPACE / MY DOUBTS</span><h1>Questions, followed through.</h1><p>Ask your course community, return to your own threads and follow replies in one place.</p></div></header>
  <section className="ec-student-community-list" aria-label="Your course doubt boards">
   {!data&&<p className="ec-student-hub-empty" role="status">Course membership information could not be loaded. Shared doubts are not available until the signed-in account can be verified.</p>}
   {data?.unavailable&&<p className="ec-student-hub-empty" role="status">Your active course enrolments could not be refreshed. Your questions are unavailable until those records load successfully.</p>}
   {data&&!data.unavailable&&batches.length===0&&<p className="ec-student-hub-empty">No active course is linked to this account yet. Join an institution course to ask and follow shared course questions.</p>}
   {batches.map(batch=><article className="ec-student-community-card" key={batch.org_id+':'+batch.id}>
    <span className="ec-student-hub-icon"><BookOpen size={22}/></span>
    <div><strong>{batch.title}</strong><p>View your questions, read replies and ask the course community.</p><small><ShieldCheck size={13}/> Institution-scoped · Your active enrolment</small></div>
    <div className="ec-student-doubt-actions"><Link href={'/discussions?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id)+'&mine=1'}>My questions <ArrowRight size={15}/></Link><Link href={'/discussions?org='+encodeURIComponent(batch.org_id)+'&batch='+encodeURIComponent(batch.id)+'&mine=1&compose=1#new-thread'}>Ask a doubt <MessageCircle size={14}/></Link></div>
   </article>)}
  </section>
  <p className="ec-student-hub-boundary">Questions are shared only within the selected course discussion board and follow its institution permissions and moderation rules. They are not private messages; do not post personal or sensitive details.</p>
 </div>;
}
