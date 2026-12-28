import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ArrowRight,BookOpen,CheckCircle2,Edit3,GraduationCap,UserRound,Smartphone} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
import {goalName} from '@/lib/consumer/goals';
import {signOutEverywhere} from '@/app/auth/actions';
export const dynamic='force-dynamic';
export default async function Profile({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const q=await searchParams;
 const s=await serverClient();
 const {data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth');
 const [pref,progress,tasks,enrolments]=await Promise.all([
  s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),
  s.from('ec_free_study_progress').select('lesson',{count:'exact',head:true}).eq('user_id',user.id),
  s.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('done',true),
  s.from('ec_enrollments').select('batch_id',{count:'exact',head:true}).eq('user_id',user.id).eq('status','active')
 ]);
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'Student';
 const goal=pref.error?'Unavailable':goalName(pref.data?.goal||'other');
 const avatar=typeof metadata.avatar_url==='string'?metadata.avatar_url:'';
 return <StudyFrame email={user.email} active="profile"><div className="ec-campusly-page ec-student-profile">
  <header className="ph"><div><div className="crumb">ACCOUNT <span aria-hidden="true">/</span> PROFILE</div><h1>Your profile</h1><p>Personal details and learning preferences connected to your EduCore account.</p></div><Link className="btn pri" href="/profile/edit"><Edit3 className="i"/> Edit profile</Link></header>
  {q.notice==='saved'&&<p className="ec-planner-notice" role="status">Your profile changes have been saved.</p>}
  <section className="ec-profile-identity card"><span className="ec-profile-avatar">{avatar?<img src={avatar} alt="Profile picture"/>:<UserRound/>}</span><div className="ec-profile-name"><span className="ec-planner-section-kicker">STUDENT ACCOUNT</span><h2>{name}</h2><p>{user.email||'Email not available'}</p></div><span className={'pill '+(user.email_confirmed_at?'p-good':'p-warn')}>{user.email_confirmed_at?<><CheckCircle2 size={14}/> Email verified</>:<>Email not verified</>}</span></section>
  <section className="ec-profile-metrics">
   <article className="card"><span><BookOpen size={18}/> Lessons completed</span><strong>{progress.error?'—':progress.count??0}</strong><small>Saved self-study progress</small></article>
   <article className="card"><span><CheckCircle2 size={18}/> Tasks completed</span><strong>{tasks.error?'—':tasks.count??0}</strong><small>From your personal planner</small></article>
   <article className="card"><span><GraduationCap size={18}/> Active enrolments</span><strong>{enrolments.error?'—':enrolments.count??0}</strong><small>Institution-linked courses</small></article>
  </section>
  <div className="ec-profile-columns">
   <section className="card"><header><div><span className="ec-planner-section-kicker">PERSONAL DETAILS</span><h2>Account information</h2></div><UserRound size={19}/></header><dl className="ec-profile-details"><div><dt>Display name</dt><dd>{name}</dd></div><div><dt>Email address</dt><dd>{user.email||'Not available'}</dd><small>Email changes require a confirmation link.</small></div><div><dt>Sign-in phone</dt><dd>{user.phone||'No phone number linked'}</dd><small>Phone changes require a verified OTP flow.</small></div></dl><Link className="ec-cp-panel-link" href="/profile/edit">Edit personal details <ArrowRight className="i"/></Link></section>
   <section className="card"><header><div><span className="ec-planner-section-kicker">LEARNING PREFERENCES</span><h2>Your academic focus</h2></div><GraduationCap size={19}/></header><div className="ec-profile-goal"><span>Current learning goal</span><strong>{goal}</strong><p>We use this preference to tailor course discovery and learning suggestions.</p></div><Link className="ec-cp-panel-link" href="/profile/edit">Update learning goal <ArrowRight className="i"/></Link></section>
  </div>
  <section className="card ec-profile-security"><div><span className="ec-planner-section-kicker">ACCOUNT & SECURITY</span><h2>Security & sessions</h2><p>Review your preferences or sign out from this device.</p></div><div className="row"><Link className="btn" href="/settings">Preferences</Link><Link className="btn" href="/account/security">Security settings</Link><form action={signOutEverywhere}><button className="btn" type="submit">Sign out everywhere</button></form></div></section>
 </div></StudyFrame>;
}
