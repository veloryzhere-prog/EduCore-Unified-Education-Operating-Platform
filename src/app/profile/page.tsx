import Link from 'next/link';
import {ArrowLeft,ArrowRight,BookOpen,CalendarDays,GraduationCap,Settings,UserRound,ClipboardList,ShieldCheck,Smartphone,ArrowUpRight} from 'lucide-react';
import {access} from '@/lib/access';
import {signOutEverywhere} from '@/app/auth/actions';
import {StudyFrame} from '@/components/study/studio';
import {goalName} from '@/lib/consumer/goals';
export const dynamic='force-dynamic';
export default async function Profile(){
 const {user,supabase}=await access();
 const [pref,progress,tasks]=await Promise.all([
  supabase.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),
  supabase.from('ec_free_study_progress').select('lesson',{count:'exact',head:true}).eq('user_id',user.id),
  supabase.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('done',true)
 ]);
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'Student';
 const goal=pref.error?'Unavailable':goalName(pref.data?.goal||'other');
 return <StudyFrame email={user.email} active="profile"><div className="ec-v2-profile-page">
  <nav className="ec-v2-lesson-breadcrumb"><Link href="/home"><ArrowLeft size={14}/> Learning overview</Link><span>/</span><span>ACCOUNT</span></nav>
  <header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">YOUR EDUCORE ACCOUNT</span><h1>Profile & preferences</h1><p>Your account details, learning goal and security options.</p></div><Link href="/settings" className="ec-v2-inline-link">Preferences <ArrowUpRight size={15}/></Link></header>
  <section className="ec-v2-profile-hero"><span className="ec-v2-profile-avatar"><UserRound size={33}/></span><div><span className="ec-v2-eyebrow">STUDENT ACCOUNT</span><h2>{name}</h2><p>{user.email||'Email not available'} <i/> {user.phone||'No mobile linked'}</p></div><div className="ec-v2-profile-verified"><ShieldCheck size={17}/><span>{user.email_confirmed_at?'EMAIL VERIFIED':'VERIFY EMAIL'}</span></div></section>
  <section className="ec-v2-metrics ec-v2-profile-metrics"><article><span className="ec-v2-metric-icon ec-v2-tone-violet"><BookOpen size={17}/></span><div><small>LESSONS COMPLETED</small><strong>{progress.error?'—':progress.count??0}</strong></div></article><article><span className="ec-v2-metric-icon ec-v2-tone-sage"><ClipboardList size={17}/></span><div><small>TASKS COMPLETED</small><strong>{tasks.error?'—':tasks.count??0}</strong></div></article><article><span className="ec-v2-metric-icon ec-v2-tone-gold"><GraduationCap size={17}/></span><div><small>LEARNING GOAL</small><strong className="ec-v2-profile-goal">{goal}</strong></div></article></section>
  <div className="ec-v2-profile-grid">
   <section className="ec-v2-aside-panel"><header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">PERSONAL DETAILS / 01</span><h2>Account information</h2></div><UserRound size={19}/></header><dl className="ec-v2-profile-details"><div><dt>Display name</dt><dd>{name}</dd></div><div><dt>Account email</dt><dd>{user.email||'Not available'}</dd></div><div><dt>Email verification</dt><dd><ShieldCheck size={15}/>{user.email_confirmed_at?'Verified':'Not verified'}</dd></div><div><dt>Sign-in mobile number</dt><dd><Smartphone size={15}/>{user.phone||'Not linked'}</dd></div><div><dt>User ID</dt><dd><code>{user.id}</code></dd></div></dl>
   </section>
   <section className="ec-v2-aside-panel"><header className="ec-v2-section-head"><div><span className="ec-v2-eyebrow">LEARNING PREFERENCES / 02</span><h2>Your academic focus</h2></div><GraduationCap size={19}/></header><p className="ec-v2-profile-description">This is the learning goal saved to your account. You can update it as your priorities change.</p><div className="ec-v2-profile-goal-card"><span>CURRENT LEARNING GOAL</span><strong>{goal}</strong><Link href="/home#settings">Update goal <ArrowUpRight size={14}/></Link></div><nav className="ec-v2-profile-links"><Link href="/admissions"><ClipboardList size={16}/> My applications <ArrowUpRight size={14}/></Link><Link href="/home#planner"><CalendarDays size={16}/> Study planner <ArrowUpRight size={14}/></Link><Link href="/settings"><Settings size={16}/> Account preferences <ArrowUpRight size={14}/></Link></nav>
   </section>
  </div>
  <section className="ec-v2-profile-security"><div><span className="ec-v2-eyebrow">ACCOUNT SAFETY / 03</span><h2>Security & sessions</h2><p>Use an authenticator for privileged workspaces. End every active EduCore session on your devices when you need to secure your account.</p></div><div className="ec-v2-profile-security-actions"><Link href="/security" className="ec-v2-secondary-button">Security settings <ArrowRight size={14}/></Link><form action={signOutEverywhere}><button className="ec-v2-button ec-v2-button-dark">Sign out of all devices <ArrowRight size={14}/></button></form></div></section>
  {(pref.error||progress.error||tasks.error)&&<p role="status" className="ec-v2-data-warning">Some account information could not be loaded. Refresh to try again.</p>}
 </div></StudyFrame>;
}
