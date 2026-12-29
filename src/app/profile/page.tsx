import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ArrowRight,Camera,CheckCircle2,ChevronLeft,GraduationCap,LockKeyhole,Mail,Settings,Smartphone,UserRound} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
import {goals,goalName} from '@/lib/consumer/goals';
import {classLevels,parseClass} from '@/features/student/free-resources/contracts.mjs';
import {updateStudentProfile} from './edit/actions';
export const dynamic='force-dynamic';
const editHref='/profile?edit=1';
const messages:Record<string,string>={saved:'Your profile has been updated.',invalid:'Enter a valid name, class and learning goal.',partial:'Your name was saved, but your learning details could not be saved. Please retry.','photo-invalid':'Choose a JPG, PNG or WebP image smaller than 3 MB.','photo-failed':'Your photo could not be uploaded. Please try again.',failed:'We could not save your profile. Please try again.','class-saved':'Your learning class has been updated.','class-failed':'Your learning class could not be updated.'};
export default async function Profile({searchParams}:{searchParams:Promise<{notice?:string;edit?:string}>}){
 const q=await searchParams,s=await serverClient(),{data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth');
 const pref=await s.from('ec_learner_preferences').select('goal,class_level').eq('user_id',user.id).maybeSingle();
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'Student';
 const avatar=typeof metadata.avatar_url==='string'?metadata.avatar_url:'';
 const level=parseClass(pref.data?.class_level),goal=pref.data?.goal||'other',editing=q.edit==='1',notice=q.notice&&messages[q.notice];
 const success=q.notice==='saved'||q.notice==='class-saved';
 return <StudyFrame email={user.email||user.phone} active="profile"><div className="ec-profile-new" data-profile-mode={editing?'edit':'view'}>
  <header className="ec-pn-top"><div><h1>{editing?'Edit profile':'My profile'}</h1><p>{editing?'Make changes to your personal and learning details.':'Manage your EduCore account and learning class.'}</p></div>{editing?<Link href="/profile" className="ec-pn-secondary"><ChevronLeft size={17}/> Back</Link>:<Link href={editHref} className="ec-pn-primary">Edit profile <ArrowRight size={17}/></Link>}</header>
  {notice&&<p className="ec-pn-notice" data-error={!success} role={success?'status':'alert'}>{notice}</p>}
  {pref.error&&<p role="alert" className="ec-pn-notice" data-error="true">Learning preferences could not be loaded. Retry before editing.</p>}
  <section className="ec-pn-identity"><div className="ec-pn-avatar">{avatar?<img src={avatar} alt="Profile picture"/>:<UserRound size={34} aria-hidden="true"/>}</div><div><h2>{name}</h2><p>{user.email||user.phone||'Student account'}</p><span className="ec-pn-badge"><GraduationCap size={15}/>{level?'Class '+level:'Class not set'}</span></div><img className="ec-pn-art" src="/brand/educore-study-kit.webp" alt="" width={640} height={430}/></section>
  {editing?<form action={updateStudentProfile} className="ec-pn-panel ec-pn-form">
   <h2>Personal details</h2><label className="ec-pn-photo"><Camera size={21}/><span><strong>Change profile picture</strong><small>JPG, PNG or WebP · up to 3 MB</small><input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"/></span></label>
   <label>Full name<input name="displayName" required minLength={2} maxLength={80} defaultValue={name} autoComplete="name"/></label>
   <h2>Learning details</h2><div className="ec-pn-fields"><label>Class<select name="class" defaultValue={level??''} required><option value="" disabled>Select your class</option>{classLevels.map(c=><option key={c} value={c}>Class {c}</option>)}</select></label><label>Learning goal<select name="goal" defaultValue={goal}>{goals.map(item=><option key={item.id} value={item.id}>{item.name}</option>)}</select></label></div>
   <div className="ec-pn-contact-note"><LockKeyhole size={19}/><p>Email and mobile sign-in are protected account identifiers. Check <Link href="/account/security">account security</Link> for verification and recovery options.</p></div>
   <footer><Link href="/profile" className="ec-pn-secondary">Cancel</Link><button type="submit" className="ec-pn-primary" disabled={!!pref.error}>Save changes</button></footer>
  </form>:<div className="ec-pn-columns">
   <section className="ec-pn-panel"><h2><UserRound size={19}/> Personal details</h2><dl><div><dt>Full name</dt><dd>{name}</dd></div><div><dt><Mail size={15}/> Email</dt><dd>{user.email||'Not linked'}{user.email_confirmed_at&&<span className="ec-pn-verified"><CheckCircle2 size={15}/> Verified</span>}</dd></div><div><dt><Smartphone size={15}/> Mobile number</dt><dd>{user.phone||'Not linked'}</dd></div></dl></section>
   <section className="ec-pn-panel"><h2><GraduationCap size={20}/> Learning details</h2><dl><div><dt>Class</dt><dd>{pref.error?'Unavailable':level?'Class '+level:'Not selected'}</dd></div><div><dt>Learning goal</dt><dd>{pref.error?'Unavailable':goalName(goal)}</dd></div></dl><Link className="ec-pn-text-link" href={editHref}>Change learning details <ArrowRight size={16}/></Link></section>
  </div>}
  {!editing&&<section className="ec-pn-panel ec-pn-account"><h2>Account</h2><Link href="/settings"><Settings size={19}/><span>Preferences</span><ArrowRight size={16}/></Link><Link href="/account/security"><LockKeyhole size={19}/><span>Security & sessions</span><ArrowRight size={16}/></Link></section>}
 </div></StudyFrame>;
}
