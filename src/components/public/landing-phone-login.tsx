import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {passwordSignIn} from '@/app/auth/actions';
import {TurnstileField} from '@/components/auth/turnstile-field';
export function LandingPhoneLogin({signedIn=false}:{signedIn?:boolean}){
 if(signedIn)return <Link className="ec-public-button ec-public-dark" href="/home">Continue to your learning space <ArrowRight size={17}/></Link>;
 return <div className="ec-public-inline-login">
  <form action={passwordSignIn}>
   <input type="hidden" name="next" value="/home"/><input type="hidden" name="returnTo" value="landing"/>
   <label><span>Email or mobile number</span><input type="text" name="identifier" autoComplete="username" placeholder="Email or mobile number" maxLength={254} required/></label>
   <label><span>Password</span><input type="password" name="password" autoComplete="current-password" maxLength={1024} required/></label>
   <TurnstileField name="captchaToken"/>
   <button type="submit" className="ec-public-button ec-public-dark">Sign in <ArrowRight size={17}/></button>
  </form>
  <p><Link href="/auth?mode=register" data-auth-modal>Create an account</Link><Link href="/auth?mode=forgot">Forgot password?</Link></p>
 </div>;
}

