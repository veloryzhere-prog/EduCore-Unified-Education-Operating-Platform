import Link from 'next/link';
import {ArrowRight} from 'lucide-react';
import {passwordSignIn} from '@/app/auth/actions';
import {TurnstileField} from '@/components/auth/turnstile-field';
export function LandingPhoneLogin({signedIn=false}:{signedIn?:boolean}){
 if(signedIn)return <Link className="ec-public-button ec-public-dark" href="/home">Continue to your learning space <ArrowRight size={17}/></Link>;
 return <div className="ec-public-inline-login">
  <form action={passwordSignIn}>
   <input type="hidden" name="next" value="/home"/><input type="hidden" name="returnTo" value="landing"/>
   <label><span>Mobile number</span><input type="tel" name="identifier" inputMode="tel" autoComplete="username" placeholder="9876543210" pattern="(?:[+]91)?[6-9][0-9]{9}" maxLength={13} required/></label>
   <label><span>Password</span><input type="password" name="password" autoComplete="current-password" maxLength={1024} required/></label>
   <TurnstileField name="captchaToken"/>
   <button type="submit" className="ec-public-button ec-public-dark">Sign in <ArrowRight size={17}/></button>
  </form>
  <p><Link href="/auth?mode=register" data-auth-modal>Create an account</Link><Link href="/auth?mode=forgot">Forgot password?</Link></p>
 </div>;
}
