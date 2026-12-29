import Link from 'next/link';
import {ArrowUpRight,Bell,CalendarDays,Info,Megaphone} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {studentHomeData} from '@/lib/student-home-data';
import {uiSession} from '@/lib/ui-session';
export const dynamic='force-dynamic';
function posted(value:string){
 const d=new Date(value);
 return Number.isNaN(d.getTime())?'Date unavailable':new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',day:'numeric',month:'long',year:'numeric'}).format(d);
}
export default async function AnnouncementsPage(){
 const [session,data]=await Promise.all([uiSession(),studentHomeData()]);
 const items=data?.announcements||[];
 return <StudyFrame email={session.email||session.phone||undefined} active="announcements"><div className="ec-campusly-page ec-cp-announcement-page">
  <header className="ph"><div><div className="crumb">STUDENT SPACE <span aria-hidden="true">/</span> UPDATES</div><h1>Announcements</h1><p>Published updates from your active institutions and enrolled course organisations.</p></div><span className="ec-cp-announcement-total"><Bell className="i"/>{!data||data?.announcementsUnavailable?'— updates':items.length+' '+(items.length===1?'update':'updates')}</span></header>
  {!data||data.announcementsUnavailable?<div className="card ec-cp-empty" role="status"><Info className="i"/><strong>Announcements are temporarily unavailable.</strong><p>We could not refresh the published announcements for your account. Try again shortly.</p></div>:items.length?<div className="ec-cp-announcement-feed">{items.map((item,index)=><article className="card ec-cp-announcement-card" key={item.id}><div className="ec-cp-announcement-icon"><Megaphone className="i"/></div><div className="ec-cp-announcement-content"><div className="ec-cp-announcement-meta"><span>{index===0?'LATEST UPDATE':'INSTITUTION UPDATE'}</span><time dateTime={item.created_at}><CalendarDays className="i"/>{posted(item.created_at)}</time></div><h2>{item.title}</h2><p>{item.body}</p></div></article>)}</div>:<section className="card ec-cp-empty"><span className="ec-cp-announcement-icon"><Megaphone className="i"/></span><strong>No new announcements.</strong><p>When an institution publishes a notice for your active course or membership, it will appear here.</p><Link href="/home" className="btn">Back to overview</Link></section>}
 </div></StudyFrame>;
}
