import Link from 'next/link';
import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {PushControl} from './push-control';
import {pushConfig} from '@/lib/notifications/push-config';
import {saveNotificationPreference} from './actions';
export const dynamic='force-dynamic';

type ClassNotice={id:string;org_id:string;batch_id:string;title:string;starts_at:string};
type Announcement={id:string;title:string;body:string;created_at:string};

export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const {supabase:s,user,organizations}=await access(),q=await searchParams;
 const now=new Date(),windowEnd=new Date(now.getTime()+7*86400000).toISOString(),orgIds=organizations.map(org=>org.id),push=pushConfig();
 const enrollments=orgIds.length?await s.from('ec_enrollments').select('org_id,batch_id').eq('user_id',user.id).in('org_id',orgIds).eq('status','active').lte('starts_at',now.toISOString()).or('ends_at.is.null,ends_at.gt.'+now.toISOString()).limit(200):{data:[],error:null};
 const batchIds=[...new Set((enrollments.data||[]).map(row=>row.batch_id))];
 const [classes,news,pref]=await Promise.all([
  batchIds.length?s.from('ec_class_sessions').select('id,org_id,batch_id,title,starts_at').in('org_id',orgIds).in('batch_id',batchIds).eq('published',true).gt('starts_at',now.toISOString()).lt('starts_at',windowEnd).order('starts_at').limit(100):Promise.resolve({data:[] as ClassNotice[],error:null}),
  orgIds.length?s.from('ec_announcements').select('id,title,body,created_at').in('org_id',orgIds).eq('published',true).order('created_at',{ascending:false}).limit(30):Promise.resolve({data:[] as Announcement[],error:null}),
  s.from('ec_notification_preferences').select('email_class_reminders').eq('user_id',user.id).maybeSingle()
 ]);
 return <StudyFrame email={user.email} active="notifications">
  <div className="ei-admin">
   <h1>Notifications</h1>
   {q.notice&&<p role="status">{q.notice==='saved'?'Preferences saved.':'Preferences could not be saved.'}</p>}
   <section className="ei-panel">
    <h2>Upcoming classes</h2><p>Classes from your active enrolments over the next seven days.</p>
    {enrollments.error?<p role="status">Your enrolments could not be loaded. Refresh to try again.</p>:classes.error?<p role="status">Upcoming classes are temporarily unavailable.</p>:classes.data?.length?(classes.data as ClassNotice[]).map(c=><div className="ei-record" key={c.id}><strong>{c.title}</strong><span>{new Date(c.starts_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</span></div>):<p>No upcoming classes in your active enrolments.</p>}
    {!enrollments.error&&!classes.error&&classes.data?.[0]&&<Link href={'/calendar?org='+encodeURIComponent(classes.data[0].org_id)+'&batch='+encodeURIComponent(classes.data[0].batch_id)}>Open your batch calendar</Link>}
   </section>
   <section className="ei-panel">
    <h2>Institution announcements</h2>
    {news.error?<p role="status">Announcements are temporarily unavailable.</p>:news.data?.length?(news.data as Announcement[]).map(item=><article key={item.id}><h3>{item.title}</h3><p className="whitespace-pre-wrap break-words">{item.body}</p></article>):<p>No announcements have been published for your institutions.</p>}
   </section>
   <section className="ei-panel">
    <h2>Reminder preferences</h2>
    {pref.error?<p role="status">Preferences are temporarily unavailable.</p>:<form action={saveNotificationPreference}><label><input type="checkbox" name="email" value="yes" defaultChecked={!!pref.data?.email_class_reminders}/> Receive email class reminders</label><p>Optional class reminders are sent only when your institution has enabled verified email delivery. You can opt out at any time.</p><button className="button">Save preference</button></form>}
   </section>
   {push?<PushControl publicKey={push.publicKey}/>:<section className="ei-panel"><h2>Browser reminders</h2><p>Browser reminders are not configured for your institution yet.</p></section>}
  </div>
 </StudyFrame>;
}
