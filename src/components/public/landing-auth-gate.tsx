'use client';

import {useEffect,useRef,useState,type ReactNode} from 'react';
import {X,GraduationCap,ArrowRight,Smartphone,Mail,ShieldCheck,LogOut} from 'lucide-react';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {
 passwordSignIn,registerAccount,requestPhoneOtp,verifyPhoneLogin,
 requestMobileVerification,verifyMobileVerification,signOut
} from '@/app/auth/actions';

const protectedRoots=['home','study','batch','batches','courses','lectures','lecture','notes','pyqs','py','video-lectures','mock-tests','tests','books','question-bank','formula-sheets','flashcards','ncert','revision','saved-questions','mistakes','practice','doubts','community','ai','library','my-batches','live','bookmarks','downloads','profile','events','admissions','mentorship','announcements','notifications','achievements','settings','store','cart','wishlist','orders','subscriptions','test-pass','performance','dpp','resources','classes','assessments','discussions','whiteboard','calendar','teacher','parent','admin','commerce','finance','account','learning','institution-workspaces','security'];
function protectedPath(path:string){return protectedRoots.some(root=>path==='/'+root||path.startsWith('/'+root+'/'))}
function verificationMessage(error:string|undefined,sent:boolean){
 if(error==='phone')return 'Enter a valid Indian mobile number.';
 if(error==='captcha')return 'Complete the security check again before requesting a mobile verification code.';
 if(error==='send')return 'We could not send an SMS code. Complete the security check and try again.';
 if(error==='otp')return 'That code is invalid or expired. Check the code or request a new one.';
 return sent?'Verification code sent. Enter the 6-digit code from your SMS.':'';
}
function authMessage(error:string|undefined,notice:string|undefined){
 if(error==='credentials')return 'Email or password is incorrect. Check your details and try again.';
 if(error==='register')return 'We could not create your account. Check your email, password, confirmation and mobile number.';
 if(error==='captcha')return 'Complete the security check and try again.';
 if(notice==='confirm')return 'Your account request is saved. Confirm your email; we will ask you to verify your mobile before student access.';
 return '';
}

export function LandingAuthGate({
 children,signedIn,phoneVerified,forceMobileVerification=false,
 initialNext='/home',initialMobile='',verificationSent=false,verificationError,
 initialMode='email',initialAuthError,initialAuthNotice
}:{
 children:ReactNode;signedIn:boolean;phoneVerified:boolean;forceMobileVerification?:boolean;
 initialNext?:string;initialMobile?:string;verificationSent?:boolean;verificationError?:string;
 initialMode?:'email'|'phone'|'register';initialAuthError?:string;initialAuthNotice?:string
}){
 const showAuthResult=!!initialAuthError||!!initialAuthNotice;
 const [open,setOpen]=useState(forceMobileVerification||showAuthResult),[next,setNext]=useState(initialNext);
 const [mode,setMode]=useState<'email'|'phone'|'register'|'verify'>(forceMobileVerification?'verify':initialMode);
 const [mobile,setMobile]=useState(initialMobile),[sent,setSent]=useState(verificationSent);
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(forceMobileVerification?verificationMessage(verificationError,verificationSent):authMessage(initialAuthError,initialAuthNotice)),[captchaToken,setCaptchaToken]=useState('');
 const dialogRef=useRef<HTMLElement>(null);

 function openLogin(destination='/home',initialMode:'email'|'phone'|'register'='email'){
  setNext(destination);setMode(initialMode);setSent(false);setMobile('');setMessage('');setCaptchaToken('');setOpen(true);
 }

 useEffect(()=>{
  if(!open)return;
  const previouslyFocused=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const previousOverflow=document.body.style.overflow;
  document.body.style.overflow='hidden';
  const dialog=dialogRef.current;
  const selector='a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])';
  const focusable=()=>Array.from(dialog?.querySelectorAll<HTMLElement>(selector)||[]).filter(node=>!node.hasAttribute('aria-hidden'));
  (dialog?.querySelector<HTMLElement>('input:not([type="hidden"])')||focusable()[0])?.focus();
  const onKeyDown=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();if(!forceMobileVerification)setOpen(false);return;}
   if(event.key!=='Tab')return;
   const items=focusable();if(!items.length)return;
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  };
  document.addEventListener('keydown',onKeyDown);
  return()=>{
   document.removeEventListener('keydown',onKeyDown);
   document.body.style.overflow=previousOverflow;
   previouslyFocused?.focus();
  };
 },[open,forceMobileVerification]);

 function capture(event:React.MouseEvent<HTMLDivElement>){
  const target=event.target as HTMLElement|null;
  const anchor=target?.closest('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  const url=new URL(anchor.href,window.location.origin);
  if(url.origin!==window.location.origin)return;
  if(forceMobileVerification){event.preventDefault();return;}
  if(anchor.hasAttribute('data-auth-modal')){event.preventDefault();openLogin('/home','email');return;}
  const authMode=url.searchParams.get('mode');
  if(url.pathname==='/login'||(url.pathname==='/auth'&&['register','phone'].includes(authMode||''))){event.preventDefault();openLogin('/home',authMode==='register'?'register':authMode==='phone'?'phone':'email');return;}
  if(signedIn&&phoneVerified)return;
  if(!protectedPath(url.pathname))return;
  const destination=url.pathname+url.search+url.hash;
  event.preventDefault();
  if(signedIn&&!phoneVerified){window.location.assign('/?verifyMobile=1&next='+encodeURIComponent(destination));return;}
  openLogin(destination,'email');
 }

 async function sendCode(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage('');
  const digits=mobile.replace(/\D/g,''),phone=digits.length===10?'+91'+digits:mobile;
  const result=await requestPhoneOtp(phone,captchaToken);
  setBusy(false);
  if(result.ok){setMobile(result.phone||phone);setSent(true);setMessage(result.message);setCaptchaToken('')}
  else setMessage(result.message);
 }

 const authModal=<div className="ec-auth-backdrop" role="presentation" onMouseDown={event=>{if(!forceMobileVerification&&event.target===event.currentTarget)setOpen(false)}}>
  <section ref={dialogRef} className="ec-auth-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title" aria-describedby="ec-auth-desc">
   {!forceMobileVerification&&<button type="button" className="ec-auth-close" onClick={()=>setOpen(false)} aria-label="Close login"><X size={19}/></button>}
   <div className="ec-auth-brand"><span><GraduationCap size={22}/></span><b>EduCore</b></div>
   <span className="ec-auth-eyebrow">{mode==='verify'?'ACCOUNT VERIFICATION':'YOUR LEARNING STARTS HERE'}</span>
   <h2 id="ec-auth-title">{mode==='verify'?'Verify your mobile number':mode==='register'?'Create your account':mode==='phone'?'Login with your mobile':'Welcome back'}</h2>
   <p className="ec-auth-subtitle" id="ec-auth-desc">{mode==='verify'?'Link a mobile number to this account. Student access remains locked until the one-time SMS code is verified.':mode==='register'?'Register with your email and mobile number. We verify your mobile before enabling student access.':mode==='phone'?'Enter the mobile number linked to your account.':'Sign in to continue to your selected course or learning space.'}</p>

   {mode==='verify'?(!sent?<form className="ec-auth-form" action={requestMobileVerification}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Mobile number (required)<input type="tel" name="phone" inputMode="tel" autoComplete="tel" value={mobile} onChange={event=>setMobile(event.target.value)} placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <TurnstileField key={mode} name="captchaToken"/>
    <ActionButton className="ec-auth-submit" pending="Sending code…">Send verification code <ArrowRight size={16}/></ActionButton>
   </form>:<form className="ec-auth-form" action={verifyMobileVerification}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/><input type="hidden" name="phone" value={mobile}/>
    <label>6-digit SMS code<input type="text" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter code" required/></label>
    <ActionButton className="ec-auth-submit" pending="Verifying mobile…">Verify and continue <ShieldCheck size={16}/></ActionButton>
    <button type="button" className="ec-auth-change-number" onClick={()=>{setSent(false);setMessage('')}}>Use a different mobile number</button>
   </form>)
   :mode==='register'?<form className="ec-auth-form" action={registerAccount}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
    <Password name="password" label="Password" register/>
    <Password name="confirmation" label="Confirm password" register/>
    <label>Mobile number (required)<input type="tel" name="phone" inputMode="tel" autoComplete="tel" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <TurnstileField key={mode} name="captchaToken"/>
    <p className="ec-auth-status">We’ll send a one-time SMS code after your email confirmation. Your account cannot enter the student workspace until the mobile number is verified.</p>
    <ActionButton className="ec-auth-submit" pending="Creating account…">Create account <ArrowRight size={16}/></ActionButton>
   </form>:mode==='email'?<form className="ec-auth-form" action={passwordSignIn}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
    <Password name="password" label="Password"/>
    <TurnstileField key={mode} name="captchaToken"/>
    <div className="ec-auth-form-links"><a href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</a></div>
    <ActionButton className="ec-auth-submit" pending="Signing in…">Login <ArrowRight size={16}/></ActionButton>
   </form>:!sent?<form className="ec-auth-form" onSubmit={sendCode}>
    <label>Mobile number <span className="ec-auth-input-hint">India · +91</span><input type="tel" inputMode="tel" autoComplete="tel-national" value={mobile} onChange={event=>setMobile(event.target.value)} placeholder="98765 43210" maxLength={16} required/></label>
    <TurnstileField key={mode} onToken={setCaptchaToken}/>
    <button className="ec-auth-submit" type="submit" disabled={busy}>{busy?'Sending code…':<>Send verification code <ArrowRight size={16}/></>}</button>
   </form>:<form className="ec-auth-form" action={verifyPhoneLogin}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="phone" value={mobile}/>
    <label>6-digit SMS code<input type="text" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter code" required/></label>
    <ActionButton className="ec-auth-submit" pending="Verifying…">Verify and continue <ShieldCheck size={16}/></ActionButton>
   </form>}

   {message&&<p className="ec-auth-status" role="status">{message}</p>}
   {mode!=='phone'&&mode!=='verify'&&<><div className="ec-auth-divider"><span>OR</span></div><a className="ec-auth-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a></>}
   {mode!=='verify'&&<div className="ec-auth-footer">
    {mode==='register'?<button type="button" onClick={()=>openLogin(next,'email')}><Mail size={15}/> I already have an account</button>:<button type="button" onClick={()=>openLogin(next,mode==='phone'?'email':'phone')}>{mode==='phone'?<><Mail size={15}/> Use email and password</>:<><Smartphone size={15}/> Use mobile number</>}</button>}
    <span>{mode==='register'?<>Already registered? <a href="#" onClick={event=>{event.preventDefault();openLogin(next,'email')}}>Login</a></>:<>New to EduCore? <a href="#" onClick={event=>{event.preventDefault();openLogin(next,'register')}}>Create account</a></>}</span>
   </div>}
   {forceMobileVerification?<form className="ec-auth-footer" action={signOut}><button type="submit"><LogOut size={15}/> Sign out</button></form>:<p className="ec-auth-privacy">Your selected destination is kept until authentication is complete.</p>}
  </section>
 </div>;

 return <div className="ec-auth-gate-root" onClickCapture={capture}>
  {children}
  {open&&authModal}
 </div>;
}
