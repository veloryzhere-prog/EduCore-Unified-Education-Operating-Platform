import Link from 'next/link';
import {DemoPage} from '@/components/study/demo-page';
import {StudentSupport} from '@/components/study/student-support-ui';
import {StudyFrame} from '@/components/study/studio';
import {uiSession} from '@/lib/ui-session';
import {serverClient} from '@/lib/supabase/server';
import {PushControl} from './push-control';
import {pushConfig} from '@/lib/notifications/push-config';
import {saveNotificationPreference} from './actions';
export const dynamic='force-dynamic';
export default async function Page({searchParams}:{searchParams:Promise<{notice?:string}>}){
 if(!(await uiSession()).signedIn)return <DemoPage active="notifications"><StudentSupport mode="notifications"/></DemoPage>;
 const s=await serverClient(),{data:{user}}=await s.auth.getUser(),q=await searchParams;
 if(!user)return <DemoPage active="notifications"><StudentSupport mode="notifications"/></DemoPage>;
 const now=new Date(),push=pushConfig();
 const [classes,news,pref]=await Promise.all([
 s.from('ec_class_sessions').select('id,org_id,batch_id,title,starts_at').eq('published',true).gt('starts_at',now.toISOString()).lt('starts_at',new Date(now.getTime()+7*86400000).toISOString()).order('starts_at').limit(100),
 s.from('ec_announcements').select('id,title,body,created_at').eq('published',true).order('created_at',{ascending:false}).limit(30),
 s.from('ec_notification_preferences').select('email_class_reminders').eq('user_id',user.id).maybeSingle()
 ]);
 return <StudyFrame email={user.email} active="notifications" fullNavigation><div className="ei-admin"><h1>Notifications</h1>{q.notice&&<p role="status">{q.notice==='saved'?'Preferences saved.':'Preferences could not be saved.'}</p>}<section className="ei-panel"><h2>Upcoming classes</h2><p>Authorized published classes over the next seven days.</p>{classes.error?<p>Classes unavailable.</p>:classes.data?.length?classes.data.map(c=><div className="ei-record" key={c.id}><strong>{c.title}</strong><span>{new Date(c.starts_at).toLocaleString('en-IN',{timeZone:'Asia/Kolkata'})} IST</span></div>):<p>No upcoming classes.</p>}{classes.data?.[0]&&<Link href={'/calendar?org='+classes.data[0].org_id+'&batch='+classes.data[0].batch_id}>Open batch calendar</Link>}</section><section className="ei-panel"><h2>Institution announcements</h2>{news.error?<p>Announcements unavailable.</p>:news.data?.length?news.data.map(n=><article key={n.id}><h3>{n.title}</h3><p className="whitespace-pre-wrap break-words">{n.body}</p></article>):<p>No announcements.</p>}</section><section className="ei-panel"><h2>Reminder preferences</h2>{pref.error?<p>Preferences unavailable.</p>:<form action={saveNotificationPreference}><label><input type="checkbox" name="email" value="yes" defaultChecked={!!pref.data?.email_class_reminders}/> Receive email class reminders</label><p>Optional class reminders will be sent only when the institution activates verified email delivery. You can opt out here at any time.</p><button className="button">Save preference</button></form>}</section>{push?<PushControl publicKey={push.publicKey}/>:<section className="ei-panel"><h2>Browser reminders</h2><p>Not configured for this institution yet.</p></section>}</div></StudyFrame>;
}
