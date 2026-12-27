import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import Link from 'next/link';
import {GraduationCap,ArrowLeft} from 'lucide-react';
import {passwordSignIn,registerAccount,requestPasswordReset,sendPhoneLoginOtp,verifyPhoneLogin} from './actions';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {safeNextPath} from '@/lib/auth-redirect';

export default async function Auth({searchParams}:{searchParams:Promise<{mode?:string;error?:string;notice?:string;next?:string;phone?:string;sent?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),session=await uiSession();
 if(session.signedIn){if(!session.phoneVerified)redirect('/auth/complete-profile?next='+encodeURIComponent(next));redirect('/auth/continue?next='+encodeURIComponent(next))}
 const mode=q.mode==='register'?'register':q.mode==='forgot'?'forgot':q.mode==='phone'?'phone':'login';
 const ready=!!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY),phone=q.phone||'';
 const errorText=q.error==='credentials'?'Email or password is incorrect. Please try again.':q.error==='register'?'Check your email, password, confirmation and mobile number.':q.error==='captcha'?'Complete the security check and try again.':q.error==='otp'?'That verification code is invalid or expired.':q.error==='send'?'We could not send an SMS right now. Try again shortly.':q.error==='phone'?'Enter a valid Indian mobile number.':q.error==='reset'?'Unable to send the reset email. Please try again.':'';
 return <main className="pw-reference pw-login" id="main"><div className="pw-login-container">
  <div className="please-1"><Link href="/" aria-label="EduCore homepage" className="pw-login-badge"><GraduationCap size={65} strokeWidth={1.5}/><strong>EduCore</strong></Link></div>
  <div className="please-2">
   <h1 className="enter1">{mode==='register'?'Create your account':mode==='forgot'?'Reset your password':mode==='phone'?'Login with mobile number':'Please enter your email address'}</h1>
   {errorText&&<p role="alert" className="pw-login-message">{errorText}</p>}
   {q.notice&&<p role="status" className="pw-login-message">{q.notice==='confirm'?'Check your email to confirm your account. After confirmation, you will verify your mobile number.':q.notice==='reset'?'Check your email for the reset link, if available.':'Account request received.'}</p>}
   {mode==='phone'&&!q.sent&&<form className="pw-login-form" action={sendPhoneLoginOtp}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Mobile number</span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="9876543210" defaultValue={phone} pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <TurnstileField/>
    {ready?<ActionButton className="pw-login-submit" pending="Sending code…">Send verification code</ActionButton>:<button disabled className="pw-login-submit">Send verification code</button>}
   </form>}
   {mode==='phone'&&q.sent&&<form className="pw-login-form" action={verifyPhoneLogin}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="phone" value={phone}/>
    <label className="enter2"><span>6-digit SMS code</span><input name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter verification code" required/></label>
    {ready?<ActionButton className="pw-login-submit" pending="Verifying…">Verify and sign in</ActionButton>:<button disabled className="pw-login-submit">Verify and sign in</button>}
   </form>}
   {(mode==='login'||mode==='register'||mode==='forgot')&&<form className="pw-login-form" action={mode==='register'?registerAccount:mode==='forgot'?requestPasswordReset:passwordSignIn}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Email</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
    {mode!=='forgot'&&<Password name="password" label="Password" register={mode==='register'}/>}
    {mode==='register'&&<><Password name="confirmation" label="Confirm password" register/><label className="enter2"><span>Mobile number (required)</span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label><p className="pw-login-message">We’ll send a one-time code to verify that this mobile number belongs to you before student access is enabled.</p></>}
    <TurnstileField/>
    {ready?<ActionButton className="pw-login-submit" pending="Please wait…">{mode==='register'?'Create Account':mode==='forgot'?'Send reset link':'Login'}</ActionButton>:<button disabled className="pw-login-submit">Authentication unavailable</button>}
   </form>}
   {mode==='login'&&<><Link href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</Link><Link href={'/auth?mode=phone&next='+encodeURIComponent(next)}>Login with mobile number</Link></>}
   {mode!=='forgot'&&mode!=='phone'&&ready&&<a className="pw-login-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a>}
   {mode!=='forgot'&&mode!=='phone'&&<div className="pw-login-links"><Link href={'/auth?mode=login&next='+encodeURIComponent(next)}>Login</Link><Link href={'/auth?mode=register&next='+encodeURIComponent(next)}>Register</Link></div>}
   {mode==='phone'&&<Link href={'/auth?next='+encodeURIComponent(next)}><ArrowLeft size={14}/> Back to email login</Link>}
   <div className="pw-login-links"><Link href="/">Back to home</Link></div>
  </div>
 </div></main>;
}
