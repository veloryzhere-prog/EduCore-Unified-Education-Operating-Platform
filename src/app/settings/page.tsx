import Link from 'next/link';
import {ArrowRight,Bell,Eye,LockKeyhole,Mail,ShieldCheck,Smartphone,UserRound,Settings2} from 'lucide-react';
import {access} from '@/lib/access';
import {StudyFrame} from '@/components/study/studio';
import {StudentDisplayPreferences} from '@/components/study/student-display-preferences';
import {saveNotificationPreference} from '@/app/notifications/actions';

export const dynamic='force-dynamic';
export default async function SettingsPage({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const q=await searchParams,{supabase:s,user}=await access();
 const pref=await s.from('ec_notification_preferences').select('email_class_reminders').eq('user_id',user.id).maybeSingle();
 const notice=q.notice==='saved'?'Account preferences saved.':q.notice==='failed'?'Some preferences could not be saved.':'';
 return <StudyFrame email={user.email||user.phone} active="settings"><div className="ec-filko-page ec-filko-settings ec7-account-existing">
  <header className="ec-filko-page-heading"><div><span className="ec-planner-section-kicker">YOUR ACCOUNT</span><h1>Settings</h1><p>Control your account, communication, appearance and security.</p></div><span className="ec-filko-settings-icon"><Settings2 size={24}/></span></header>
  {notice&&<p className="ec-planner-notice" role="status">{notice}</p>}
  <div className="ec-filko-settings-grid">
   <section className="card ec-filko-settings-card"><header><span><UserRound size={19}/></span><div><h2>Personal details</h2><p>Profile picture, name, email and learning preferences.</p></div></header><Link href="/profile/edit">Edit personal details <ArrowRight size={15}/></Link></section>
   <section className="card ec-filko-settings-card"><header><span><Smartphone size={19}/></span><div><h2>Mobile number</h2><p>Review your sign-in number and verification status.</p></div></header><Link href="/account/security">Review mobile sign-in <ArrowRight size={15}/></Link></section>
   <section className="card ec-filko-settings-card"><header><span><Bell size={19}/></span><div><h2>Notifications</h2><p>Institution announcements, class reminders and browser alerts.</p></div></header><Link href="/notifications">Open notification centre <ArrowRight size={15}/></Link></section>
   <section className="card ec-filko-settings-card"><header><span><LockKeyhole size={19}/></span><div><h2>Security and sessions</h2><p>Account security, password recovery and active sessions.</p></div></header><Link href="/account/security">Security and sessions <ArrowRight size={15}/></Link></section>
  </div>
  <section className="card ec-filko-settings-panel"><header><span><Mail size={20}/></span><div><span className="ec-planner-section-kicker">COMMUNICATION</span><h2>Email class reminders</h2><p>Control the reminder preference saved against your EduCore account.</p></div></header>
   {pref.error?<p role="status">Notification preferences could not be loaded.</p>:<form action={saveNotificationPreference}><input type="hidden" name="returnTo" value="/settings"/><label className="ec-filko-setting-toggle"><span><strong>Receive email class reminders</strong><small>Optional reminders for upcoming published class sessions.</small></span><input type="checkbox" name="email" value="yes" defaultChecked={!!pref.data?.email_class_reminders}/></label><button className="btn pri" type="submit">Save email preference</button></form>}
  </section>
  <section className="card ec-filko-settings-panel"><header><span><Eye size={20}/></span><div><span className="ec-planner-section-kicker">ACCESSIBILITY</span><h2>Display preferences</h2><p>Motion and display preferences available in this browser.</p></div></header><StudentDisplayPreferences/></section>
  <section className="card ec-filko-settings-security"><div><span className="ec-planner-section-kicker">ACCOUNT CONTROL</span><h2>Manage active sessions</h2><p>Review account security and confirm whether to sign out from this device or every session.</p></div><Link href="/account/security" className="btn"><ShieldCheck size={15}/> Manage sessions</Link></section>
 </div></StudyFrame>;
}

