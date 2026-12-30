import {FavoriteButton} from '@/features/student/favorites/button';
import {favoriteIds} from '@/features/student/favorites/data';
import Link from 'next/link';
import {FreeResourceEntry} from '@/features/student/free-resources/view';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
import {StudyFrame} from '@/components/study/studio';
import {ArrowRight,BookOpen,GraduationCap,CalendarDays} from 'lucide-react';
import {scopedLink} from '@/lib/os-registry.mjs';
export const dynamic='force-dynamic';
export default async function Page(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const saved=session.signedIn?await favoriteIds('enrolled'):null;
 const ready=!!data&&(data.sources?.courses??!data.unavailable);
 return <StudyFrame email={session.email||undefined} active="my-batches"><div className="ec-play-page">
  <header className="ec-play-welcome"><div><h1>My batches</h1><p>Pick up your course, or discover your free class resources.</p></div><Link className="ec-play-button outline" href="/courses">Discover courses <ArrowRight size={18}/></Link></header>
  {session.signedIn&&<FreeResourceEntry/>}
  <section><div className="ec-play-section-title"><h2>Institution courses</h2>{ready&&<span>{data?.batches.length} active</span>}</div>
   {!ready?<div className="ec-play-panel ec-play-empty"><BookOpen size={30}/><p>{session.signedIn?'Course records temporarily unavailable.':'Sign in to view your courses.'}</p></div>:data?.batches.length?<div className="ec-play-course-grid">{data.batches.map((batch,index)=><article key={batch.org_id+':'+batch.id} className="ec-play-course-card"><div className="ec-play-course-art" data-tone={['lavender','coral','blue','mint'][index%4]}><GraduationCap size={58} strokeWidth={1.5}/></div><h3>{batch.title}</h3><FavoriteButton kind="enrolled" id={batch.id} saved={saved?.includes(batch.id)??false} disabled={saved===null} label={batch.title}/><Link className="ec-play-button dark" href={scopedLink('/learning',batch.org_id,batch.id)}>Open course <ArrowRight size={17}/></Link><Link className="ec-play-button outline" href={scopedLink('/classes',batch.org_id,batch.id)}><CalendarDays size={17}/> Schedule</Link><Link href={scopedLink('/calendar',batch.org_id,batch.id)}>Calendar</Link></article>)}</div>:<div className="ec-play-panel ec-play-empty"><GraduationCap size={35}/><h3>No active institution courses yet</h3><p>You can explore Free Resource independently while waiting for a confirmed enrolment.</p><Link className="ec-play-button outline" href="/courses">Browse courses <ArrowRight size={16}/></Link></div>}
  </section>
 </div></StudyFrame>;
}
