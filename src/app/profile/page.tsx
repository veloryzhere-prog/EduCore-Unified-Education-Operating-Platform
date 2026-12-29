import Link from 'next/link';
import {classLevels,parseClass} from '@/features/student/free-resources/contracts.mjs';
import {saveResourceClass} from '@/app/my-batches/free-resources/actions';
import {redirect} from 'next/navigation';
import {ArrowRight,BookOpen,CheckCircle2,Edit3,GraduationCap,UserRound,Smartphone,MoreHorizontal} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
import {goalName} from '@/lib/consumer/goals';
import {signOutEverywhere} from '@/app/auth/actions';
import {Avatar,AvatarFallback,AvatarImage} from '@/components/ui/avatar';
import {Badge} from '@/components/ui/badge';
import {Card} from '@/components/ui/card';
import {Button} from '@/components/ui/button';
import {DropdownMenu,DropdownMenuContent,DropdownMenuItem,DropdownMenuLabel,DropdownMenuSeparator,DropdownMenuTrigger} from '@/components/ui/dropdown-menu';
import {Dialog,DialogClose,DialogContent,DialogDescription,DialogFooter,DialogHeader,DialogTitle,DialogTrigger} from '@/components/ui/dialog';
import {Separator} from '@/components/ui/separator';
export const dynamic='force-dynamic';
export default async function Profile({searchParams}:{searchParams:Promise<{notice?:string;error?:string}>}){
 const q=await searchParams;
 const s=await serverClient();
 const {data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth');
 const now=new Date().toISOString();
 const [pref,progress,tasks,enrolments]=await Promise.all([
  s.from('ec_learner_preferences').select('goal,class_level').eq('user_id',user.id).maybeSingle(),
  s.from('ec_free_study_progress').select('lesson',{count:'exact',head:true}).eq('user_id',user.id),
  s.from('ec_study_tasks').select('id',{count:'exact',head:true}).eq('user_id',user.id).eq('done',true),
  s.from('ec_enrollments').select('batch_id',{count:'exact',head:true}).eq('user_id',user.id).eq('status','active').lte('starts_at',now).or('ends_at.is.null,ends_at.gt.'+now)
 ]);
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'Student';
 const selectedClass=parseClass(pref.data?.class_level);
 const goal=pref.error?'Unavailable':goalName(pref.data?.goal||'other');
 const avatar=typeof metadata.avatar_url==='string'?metadata.avatar_url:'';
 return <StudyFrame email={user.email||user.phone} active="profile"><div className="ec-campusly-page ec-student-profile ec7-account-existing">
  <header className="ph"><div><div className="crumb">ACCOUNT <span aria-hidden="true">/</span> PROFILE</div><h1>Your profile</h1><p>Personal details and learning preferences connected to your EduCore account.</p></div><div className="ec-profile-header-actions"><Link className="btn pri" href="/profile/edit"><Edit3 className="i"/> Edit profile</Link><DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" size="icon" aria-label="More account actions"><MoreHorizontal size={17}/></Button></DropdownMenuTrigger><DropdownMenuContent align="end"><DropdownMenuLabel>Account</DropdownMenuLabel><DropdownMenuItem asChild><Link href="/profile/edit">Edit personal details</Link></DropdownMenuItem><DropdownMenuItem asChild><Link href="/settings">Preferences</Link></DropdownMenuItem><DropdownMenuSeparator/><DropdownMenuItem asChild><Link href="/account/security">Security settings</Link></DropdownMenuItem></DropdownMenuContent></DropdownMenu></div></header>
  {q.error==='signout'&&<p className="ec-planner-notice error" role="alert">Unable to sign out everywhere. Try again.</p>}
  {q.notice==='class-saved'&&<p className="ec-planner-notice" role="status">Your learning class has been updated.</p>}
  {q.notice==='class-failed'&&<p className="ec-planner-notice error" role="alert">Your learning class could not be updated. Try again.</p>}
  {q.notice==='saved'&&<p className="ec-planner-notice" role="status">Your profile changes have been saved.</p>}
  <Card asChild className="ec-profile-identity card"><section><Avatar className="ec-profile-avatar" size="lg">{avatar&&<AvatarImage src={avatar} alt="Profile picture"/>}<AvatarFallback><UserRound/></AvatarFallback></Avatar><div className="ec-profile-name"><span className="ec-planner-section-kicker">STUDENT ACCOUNT</span><h2>{name}</h2><p>{user.email||user.phone||'Contact not available'}</p></div><Badge variant={user.email_confirmed_at?'success':user.phone?'secondary':'warning'} className={'pill '+(user.email_confirmed_at?'p-good':user.phone?'p-mute':'p-warn')}>{user.email_confirmed_at?<><CheckCircle2 size={14}/> Email verified</>:user.phone?<>Mobile sign-in</>:<>Contact verification pending</>}</Badge></section></Card>
  <section className="ec-profile-metrics">
   <article className="card"><span><BookOpen size={18}/> Lessons completed</span><strong>{progress.error?'—':progress.count??0}</strong><small>Saved self-study progress</small></article>
   <article className="card"><span><CheckCircle2 size={18}/> Tasks completed</span><strong>{tasks.error?'—':tasks.count??0}</strong><small>From your personal planner</small></article>
   <article className="card"><span><GraduationCap size={18}/> Active enrolments</span><strong>{enrolments.error?'—':enrolments.count??0}</strong><small>Institution-linked courses</small></article>
  </section>
  <Separator className="ec-profile-separator"/>
  <div className="ec-profile-columns">
   <Card asChild className="card"><section><header><div><span className="ec-planner-section-kicker">PERSONAL DETAILS</span><h2>Account information</h2></div><UserRound size={19}/></header><dl className="ec-profile-details"><div><dt>Display name</dt><dd>{name}</dd></div><div><dt>Email address</dt><dd>{user.email||'Not available'}</dd><small>Email changes require a confirmation link.</small></div><div><dt>Sign-in phone</dt><dd>{user.phone||'No phone number linked'}</dd><small>Phone changes are not available in this editor. Review account security for recovery guidance.</small></div></dl><Link className="ec-cp-panel-link" href="/profile/edit">Edit personal details <ArrowRight className="i"/></Link></section></Card>
   <Card asChild className="card"><section><header><div><span className="ec-planner-section-kicker">LEARNING PREFERENCES</span><h2>Your academic focus</h2></div><GraduationCap size={19}/></header><div className="ec-profile-goal"><span>Current learning goal</span><strong>{goal}</strong><p>We use this preference to tailor course discovery and learning suggestions.</p></div><form action={saveResourceClass} className="ec4-profile-class"><input type="hidden" name="returnTo" value="profile"/><label htmlFor="ec4-profile-class">Learning class</label><select id="ec4-profile-class" name="class" defaultValue={selectedClass||""} required><option value="" disabled>Choose class</option>{classLevels.map(c=><option key={c} value={c}>Class {c}</option>)}</select><button className="ec4-secondary" type="submit">Save class</button></form><Link className="ec-cp-panel-link" href="/profile/edit">Update learning goal <ArrowRight className="i"/></Link></section></Card>
  </div>
  <section className="card ec-profile-security"><div><span className="ec-planner-section-kicker">ACCOUNT & SECURITY</span><h2>Security & sessions</h2><p>Review your preferences or sign out from this device.</p></div><div className="row"><Link className="btn" href="/settings">Preferences</Link><Link className="btn" href="/account/security">Security settings</Link><Dialog>
    <DialogTrigger asChild><Button variant="outline">Sign out everywhere</Button></DialogTrigger>
    <DialogContent>
     <DialogHeader><DialogTitle>Sign out of every session?</DialogTitle><DialogDescription>This ends all active EduCore sessions for your account. You will need to sign in again on each device.</DialogDescription></DialogHeader>
     <DialogFooter><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><form action={signOutEverywhere}><Button variant="destructive" type="submit">Sign out everywhere</Button></form></DialogFooter>
    </DialogContent>
   </Dialog></div></section>
 </div></StudyFrame>;
}


