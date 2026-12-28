import Link from 'next/link';
import {Bell,CalendarDays,ArrowRight,Mail,Smartphone,Radio,Inbox} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {access} from '@/lib/access';
import {PushControl} from './push-control';
import {pushConfig} from '@/lib/notifications/push-config';
import {saveNotificationPreference} from './actions';
import {Alert} from '@/components/ui/alert';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Empty,EmptyDescription,EmptyHeader,EmptyTitle} from '@/components/ui/empty';
import {Button} from '@/components/ui/button';
import {Popover,PopoverContent,PopoverTrigger} from '@/components/ui/popover';
import {Switch} from '@/components/ui/switch';
export const dynamic='force-dynamic';
type ClassNotice={id:string;org_id:string;batch_id:string;title:string;starts_at:string};
type Announcement={id:string;title:string;body:string;created_at:string};
function dateLabel(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',weekday:'short',day:'numeric',month:'short'}).format(new Date(value))}
function timeLabel(value:string){return new Intl.DateTimeFormat('en-IN',{timeZone:'Asia/Kolkata',hour:'numeric',minute:'2-digit'}).format(new Date(value))}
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
 const classRows=(classes.data||[]) as ClassNotice[],newsRows=(news.data||[]) as Announcement[];
 return <StudyFrame email={user.email} active="notifications"><div className="ec-filko-page ec-filko-notifications">
  <header className="ec-filko-page-heading"><div><span className="ec-planner-section-kicker">STAY IN THE LOOP</span><h1>Notifications</h1><p>Your upcoming classes, institution updates and reminder preferences.</p></div><span className="ec-filko-settings-icon"><Bell size={24}/></span></header>
  {q.notice&&<Alert variant={q.notice==='saved'?'success':'warning'} className="ec-planner-notice">{q.notice==='saved'?'Your notification preferences have been saved.':'Your preferences could not be saved. Please try again.'}</Alert>}
  <section className="ec-filko-notice-summary">
   <div><span><CalendarDays size={17}/></span><Badge variant="info">{classRows.length}</Badge><small>Upcoming classes</small></div>
   <div><span><Inbox size={17}/></span><Badge variant="secondary">{newsRows.length}</Badge><small>Institution updates</small></div>
   <div><span><Mail size={17}/></span><Badge variant={pref.data?.email_class_reminders?'success':'secondary'}>{pref.data?.email_class_reminders?'On':'Off'}</Badge><small>Email reminders</small></div>
  </section>
  <div className="ec-filko-notice-grid">
   <Card asChild className="ec-filko-notice-panel"><section><header><div><span className="ec-planner-section-kicker">NEXT 7 DAYS</span><h2>Upcoming classes</h2><p>Published sessions from your active batches.</p></div><CalendarDays size={19}/></header>
    {enrollments.error?<p className="ec-filko-notice-empty">Your active enrolments could not be loaded.</p>:classes.error?<p className="ec-filko-notice-empty">Upcoming classes are temporarily unavailable.</p>:classRows.length?classRows.map(c=><article className="ec-filko-notice-class" key={c.id}><span className="ec-filko-notice-date"><strong>{new Date(c.starts_at).getDate()}</strong><small>{dateLabel(c.starts_at).split(' ')[0]}</small></span><div><strong>{c.title}</strong><small>{dateLabel(c.starts_at)} · {timeLabel(c.starts_at)} IST</small></div><span className="ec-filko-notice-dot"/></article>):<p className="ec-filko-notice-empty">No upcoming classes in your active enrolments.</p>}
    {!enrollments.error&&!classes.error&&classRows[0]&&<Link className="ec-filko-notice-link" href={'/calendar?org='+encodeURIComponent(classRows[0].org_id)+'&batch='+encodeURIComponent(classRows[0].batch_id)}>Open academic calendar <ArrowRight size={14}/></Link>}
   </section></Card>
   <Card asChild className="ec-filko-notice-panel"><section><header><div><span className="ec-planner-section-kicker">FROM YOUR INSTITUTION</span><h2>Announcements</h2><p>Latest updates published for your institutions.</p></div><Radio size={19}/></header>
    {news.error?<Empty className="ec-filko-notice-empty"><EmptyHeader><EmptyTitle>Announcements are temporarily unavailable.</EmptyTitle><EmptyDescription>Institution updates will return when the service is available.</EmptyDescription></EmptyHeader></Empty>:newsRows.length?newsRows.map(item=><article className="ec-filko-announcement" key={item.id}><Badge variant="secondary">{dateLabel(item.created_at)}</Badge><h3>{item.title}</h3><p>{item.body}</p></article>):<p className="ec-filko-notice-empty">No announcements have been published for your institutions.</p>}
   </section></Card>
  </div>
  <Card asChild className="ec-filko-notice-panel ec-filko-notice-preferences"><section><header><div><span className="ec-planner-section-kicker">YOUR PREFERENCES</span><h2>How should we reach you?</h2><p>Choose optional email reminders and browser notifications.</p></div><Popover><PopoverTrigger asChild><Button variant="ghost" size="icon" aria-label="About notification preferences"><Smartphone size={18}/></Button></PopoverTrigger><PopoverContent align="end"><strong>Notification delivery</strong><p>Email reminders depend on your institution's delivery configuration. Browser alerts are controlled separately on this device.</p></PopoverContent></Popover></header>
   {pref.error?<p role="status">Preferences are temporarily unavailable.</p>:<form action={saveNotificationPreference}><label className="ec-filko-setting-toggle"><span><strong>Email class reminders</strong><small>Upcoming published class sessions, when institutional email delivery is enabled.</small></span><Switch name="email" value="yes" defaultChecked={!!pref.data?.email_class_reminders} aria-label="Email class reminders"/></label><button className="btn pri" type="submit">Save preferences <ArrowRight size={14}/></button></form>}
   {push?<div className="ec-filko-push-control"><strong>Browser notifications</strong><p>Enable browser alerts on this device when supported.</p><PushControl publicKey={push.publicKey}/></div>:<p className="ec-filko-notice-empty">Browser notifications are not configured for your institution yet.</p>}
  </section></Card>
 </div></StudyFrame>;
}
