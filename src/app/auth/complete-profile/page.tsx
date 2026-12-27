import {redirect} from 'next/navigation';
import Link from 'next/link';
import {serverClient} from '@/lib/supabase/server';
import {safeNextPath} from '@/lib/auth-redirect';
import {requestMobileVerification,verifyMobileVerification} from '../actions';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {GraduationCap,ShieldCheck,Smartphone} from 'lucide-react';
export const dynamic='force-dynamic';

export default async function CompleteProfile({searchParams}:{searchParams:Promise<{next?:string;phone?:string;sent?:string;error?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),s=await serverClient();
 const {data:{user},error}=await s.auth.getUser();
 if(error||!user)redirect('/auth?next='+encodeURIComponent(next));
 if(user.phone_confirmed_at)redirect('/auth/continue?next='+encodeURIComponent(next));
 const existing=typeof user.user_metadata?.phone_number==='string'?user.user_metadata.phone_number:'';
 const phone=q.phone||existing,sent=q.sent==='1';
 const message=q.error==='phone'?'Enter a valid Indian mobile number.':q.error==='send'?'We could not send a code. Complete the security check, verify the number and try again.':q.error==='otp'?'The code is incorrect or expired. Request a fresh code if needed.':'';
 return <main className="pw-reference pw-login ec-phone-onboarding" id="main"><div className="pw-login-container">
  <div className="please-1"><Link href="/" aria-label="EduCore homepage" className="pw-login-badge"><GraduationCap size={65} strokeWidth={1.5}/><strong>EduCore</strong></Link></div>
  <div className="please-2">
   <span className="ec-phone-security"><ShieldCheck size={18}/> One last security step</span>
   <h1 className="enter1">Verify your mobile number</h1>
   <p className="ec-phone-description">Link a mobile number to your EduCore account. We’ll send a one-time SMS code. Student access stays locked until it is verified.</p>
   {message&&<p role="alert" className="pw-login-message">{message}</p>}
   {!sent?<form className="pw-login-form" action={requestMobileVerification}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Mobile number (required)</span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" defaultValue={phone} placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <TurnstileField/>
    <button className="pw-login-submit" type="submit"><Smartphone size={17}/> Send verification code</button>
   </form>:<form className="pw-login-form" action={verifyMobileVerification}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="phone" value={phone}/>
    <label className="enter2"><span>6-digit SMS code</span><input name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter verification code" required/></label>
    <button className="pw-login-submit" type="submit"><ShieldCheck size={17}/> Verify mobile number</button>
    <p className="ec-phone-description">Code sent to {phone}. Your number will be attached to this account after verification.</p>
   </form>}
   <div className="pw-login-links"><Link href="/">Back to homepage</Link><span>Signed in as {user.email||'your EduCore account'}</span></div>
  </div>
 </div></main>;
}
