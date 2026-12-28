import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ArrowLeft,Save,ShieldCheck,Camera} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
import {goals} from '@/lib/consumer/goals';
import {updateStudentProfile} from './actions';
export const dynamic='force-dynamic';
export default async function EditProfile({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const q=await searchParams;
 const s=await serverClient();
 const {data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth');
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'';
 const pref=await s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle();
 const goal=pref.data?.goal||'other';
 const notice=q.notice==='invalid'?'Enter a display name between 2 and 80 characters and choose a learning goal.':q.notice==='partial'?'Your name was saved, but the learning preference could not be updated. Please retry.':q.notice==='failed'?'We could not save your profile. Please retry.':'';
 return <StudyFrame email={user.email} active="profile"><div className="ec-campusly-page ec-student-profile-edit">
  <header className="ph"><div><div className="crumb">ACCOUNT <span aria-hidden="true">/</span> EDIT PROFILE</div><h1>Edit profile</h1><p>Update your display name and academic focus.</p></div><Link className="btn" href="/profile"><ArrowLeft className="i"/> Back to profile</Link></header>
  {notice&&<p className="ec-planner-notice error" role="alert">{notice}</p>}
  <form action={updateStudentProfile} encType="multipart/form-data" className="card ec-profile-edit-form">
   <div className="ec-profile-edit-intro"><ShieldCheck className="i"/><div><strong>Your account stays yours.</strong><p>Email and phone are shown as account identifiers. They are not changed here because each requires its own verification step.</p></div></div>
   <div className="ec-filko-avatar-upload"><span className="ec-filko-edit-avatar">{typeof metadata.avatar_url==="string"?<img src={metadata.avatar_url} alt="Current profile picture"/>:<Camera size={24}/>}</span><div><strong>Profile picture</strong><p>JPG, PNG or WebP · maximum 3 MB</p><label className="ec-filko-upload-button"><Camera size={14}/> Upload photo<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"/></label></div></div>
   <label>Display name<input name="displayName" required minLength={2} maxLength={80} defaultValue={name} autoComplete="name"/></label>
   <label>Learning goal<select name="goal" defaultValue={goal}>{goals.map(item=><option key={item.id} value={item.id}>{item.name} — {item.detail}</option>)}</select></label>
   <div className="ec-profile-readonly"><span>Email address</span><strong>{user.email||'Not available'}</strong></div>
   <div className="ec-profile-readonly"><span>Phone number</span><strong>{user.phone||'Not linked'}</strong></div>
   <footer><Link className="btn" href="/profile">Cancel</Link><button className="btn pri" type="submit"><Save className="i"/> Save changes</button></footer>
  </form>
 </div></StudyFrame>;
}
