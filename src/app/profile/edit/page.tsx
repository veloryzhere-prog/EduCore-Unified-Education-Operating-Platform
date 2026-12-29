import Link from 'next/link';
import {redirect} from 'next/navigation';
import {ArrowLeft,Save,ShieldCheck,Camera,Smartphone} from 'lucide-react';
import {StudyFrame} from '@/components/study/studio';
import {serverClient} from '@/lib/supabase/server';
import {goals} from '@/lib/consumer/goals';
import {updateStudentProfile} from './actions';
export const dynamic='force-dynamic';
export default async function EditProfile({searchParams}:{searchParams:Promise<{notice?:string}>}){
 const q=await searchParams,s=await serverClient(),{data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth');
 const metadata=user.user_metadata||{};
 const name=typeof metadata.full_name==='string'&&metadata.full_name.trim()?metadata.full_name.trim():typeof metadata.name==='string'&&metadata.name.trim()?metadata.name.trim():user.email?.split('@')[0]||'';
 const pref=await s.from('ec_learner_preferences').select('goal').eq('user_id',user.id).maybeSingle(),goal=pref.data?.goal||'other';
 const notice=q.notice==='invalid'?'Enter a valid display name and learning goal.':q.notice==='partial'?'Your name was saved, but the learning preference could not be updated.':q.notice==='photo-invalid'?'Choose a JPG, PNG or WebP image smaller than 3 MB.':q.notice==='photo-failed'?'The profile picture could not be uploaded. Check storage setup.':q.notice==='failed'?'We could not save your profile.':'';
 const avatar=typeof metadata.avatar_url==='string'?metadata.avatar_url:'';
 return <StudyFrame email={user.email||user.phone} active="profile"><div className="ec-campusly-page ec-student-profile-edit ec7-account-existing">
  <header className="ph"><div><div className="crumb">ACCOUNT / EDIT PROFILE</div><h1>Edit profile</h1><p>Update your picture, display name and academic focus.</p></div><Link className="btn" href="/profile"><ArrowLeft className="i"/> Back to profile</Link></header>
  {notice&&<p className="ec-planner-notice error" role="alert">{notice}</p>}
  <form action={updateStudentProfile} encType="multipart/form-data" className="card ec-profile-edit-form">
   <div className="ec-profile-edit-intro"><ShieldCheck className="i"/><div><strong>Your account stays yours.</strong><p>Email and phone are account identifiers. They require separate verification before being changed.</p></div></div>
   <div className="ec-filko-avatar-upload"><span className="ec-filko-edit-avatar">{avatar?<img src={avatar} alt="Current profile picture"/>:<Camera size={24}/>}</span><div><strong>Profile picture</strong><p>JPG, PNG or WebP · maximum 3 MB</p><label className="ec-filko-upload-button"><Camera size={14}/> Upload photo<input type="file" name="avatar" accept="image/jpeg,image/png,image/webp"/></label></div></div>
   <label>Display name<input name="displayName" required minLength={2} maxLength={80} defaultValue={name} autoComplete="name"/></label>
   <label>Learning goal<select name="goal" defaultValue={goal}>{goals.map(item=><option key={item.id} value={item.id}>{item.name} — {item.detail}</option>)}</select></label>
   <div className="ec-profile-readonly"><span>Email address</span><strong>{user.email||'Not available'}</strong></div>
   <div id="phone" className="ec-profile-readonly"><span>Mobile number</span><strong>{user.phone||'No phone number linked'}</strong><small>Mobile linking is not available from this editor. For sign-in issues, use account security or official support.</small><a className="ec-filko-phone-action" href="/account/security"><Smartphone size={14}/> Contact and security settings</a></div>
   <footer><Link className="btn" href="/profile">Cancel</Link><button className="btn pri" type="submit"><Save className="i"/> Save changes</button></footer>
  </form>
 </div></StudyFrame>;
}

