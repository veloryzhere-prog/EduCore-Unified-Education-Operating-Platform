import {redirect} from 'next/navigation';
import {uiSession} from '@/lib/ui-session';
import Link from 'next/link';
import {GraduationCap} from 'lucide-react';
import {passwordSignIn,registerAccount,requestPasswordReset} from './actions';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {safeNextPath} from '@/lib/auth-redirect';
export default async function Auth({searchParams}:{searchParams:Promise<{mode?:string;error?:string;notice?:string;next?:string}>}){
 const q=await searchParams,next=safeNextPath(q.next),session=await uiSession();
 if(session.signedIn)redirect('/auth/continue?next='+encodeURIComponent(next));
 const mode=q.mode==='register'?'register':q.mode==='forgot'?'forgot':'login';
 const ready=!!(process.env.NEXT_PUBLIC_SUPABASE_URL&&process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);
 const errorText=q.error==='credentials'?'That mobile number/email and password combination was not recognised.':q.error==='phone'?'Enter a valid Indian mobile number.':q.error==='register'?'We could not create the account. Check the mobile number and password.':q.error==='confirmation'?'Phone confirmations are enabled in Supabase. Turn OFF “Enable phone confirmations” under Authentication → Sign In / Providers → Phone.':q.error==='captcha'?'Complete the security check and try again.':q.error==='reset'?'Unable to send the reset link. Please try again.':'';
 return <main className="pw-reference pw-login" id="main"><div className="pw-login-container">
  <div className="please-1"><Link href="/" aria-label="EduCore homepage" className="pw-login-badge"><GraduationCap size={65} strokeWidth={1.5}/><strong>EduCore</strong></Link></div>
  <div className="please-2">
   <h1 className="enter1">{mode==='register'?'Create your account':mode==='forgot'?'Reset a legacy email account':'Sign in to EduCore'}</h1>
   {errorText&&<p role="alert" className="pw-login-message">{errorText}</p>}
   {q.notice==='reset'&&<p role="status" className="pw-login-message">Check your email for the password reset link, if available.</p>}
   {mode==='register'&&<form className="pw-login-form" action={registerAccount}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Full name (optional)</span><input name="full_name" type="text" autoComplete="name" maxLength={100} placeholder="Your name"/></label>
    <label className="enter2"><span>Mobile number</span><input name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <Password name="password" label="Password" register/><Password name="confirmation" label="Confirm password" register/><TurnstileField/>
    {ready?<ActionButton className="pw-login-submit" pending="Creating account…">Create account</ActionButton>:<button disabled className="pw-login-submit">Authentication unavailable</button>}
   </form>}
   {mode==='login'&&<form className="pw-login-form" action={passwordSignIn}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Mobile number</span><input name="identifier" type="text" inputMode="tel" autoComplete="username" placeholder="9876543210" maxLength={254} required/></label>
    <Password name="password" label="Password"/>
    <p className="pw-login-message">Existing email-based accounts can still sign in with their email address.</p><TurnstileField/>
    {ready?<ActionButton className="pw-login-submit" pending="Signing in…">Sign in</ActionButton>:<button disabled className="pw-login-submit">Authentication unavailable</button>}
   </form>}
   {mode==='forgot'&&<form className="pw-login-form" action={requestPasswordReset}>
    <input type="hidden" name="next" value={next}/>
    <label className="enter2"><span>Email address</span><input name="email" type="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
    <p className="pw-login-message">This reset link is for older email-based accounts. Mobile-only accounts do not use SMS codes; contact EduCore support for a password reset.</p><TurnstileField/>
    {ready?<ActionButton className="pw-login-submit" pending="Sending reset link…">Send reset link</ActionButton>:<button disabled className="pw-login-submit">Authentication unavailable</button>}
   </form>}
   <div className="pw-login-links">{mode!=='login'&&<Link href={'/auth?next='+encodeURIComponent(next)}>Sign in</Link>}{mode!=='register'&&<Link href={'/auth?mode=register&next='+encodeURIComponent(next)}>Create account</Link>}{mode!=='forgot'&&<Link href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</Link>}</div>
   {mode==='login'&&ready&&<a className="pw-login-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a>}
   <div className="pw-login-links"><Link href="/">Back to home</Link></div>
  </div>
 </div></main>;
}
