'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {X,GraduationCap,ArrowRight,Mail,Smartphone} from 'lucide-react';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {GoogleIdentityButton} from '@/components/auth/google-identity-button';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {passwordSignIn,registerAccount} from '@/app/auth/actions';
import {requiresAuthentication} from '@/lib/route-policy.mjs';
function authMessage(error:string|undefined,notice:string|undefined){
 if(error==='credentials')return 'That email or mobile number and password were not recognised. If you signed up with Google, continue with Google instead, or reset your password.';
 if(error==='phone')return 'Enter a valid Indian mobile number.';
 if(error==='register')return 'We could not create this account. Check your name, email and password, then try again.';
 if(error==='confirmation')return 'Your account requires confirmation before you can sign in. Follow the configured verification process or contact EduCore support.';
 if(error==='rate-limit')return 'Too many sign-in attempts. Wait a moment before trying again.';
 if(error==='unavailable')return 'Authentication is temporarily unavailable. Try again shortly.';
 if(error==='captcha')return 'Complete the security check and try again.';
 if(notice==='confirmation')return 'Check your email for a confirmation link, if available.';
 if(notice==='created')return 'Your account is ready. Sign in with your linked identifier.';
 return '';
}
export function LandingAuthGate({children,signedIn,initialNext='/home',initialMode='login',initialAuthError,initialAuthNotice}:{
 children:ReactNode;signedIn:boolean;initialNext?:string;initialMode?:'login'|'register';initialAuthError?:string;initialAuthNotice?:string
}){
 const showResult=!!initialAuthError||!!initialAuthNotice;
 const [open,setOpen]=useState(showResult||initialMode==='register'),[next,setNext]=useState(initialNext);
 const [mode,setMode]=useState<'login'|'register'>(initialMode),[message,setMessage]=useState(authMessage(initialAuthError,initialAuthNotice));
 const dialogRef=useRef<HTMLElement>(null);
 function openAuth(destination='/home',initialMode:'login'|'register'='login'){setNext(destination);setMode(initialMode);setMessage('');setOpen(true)}
 useEffect(()=>{
  if(!open)return;
  const previouslyFocused=document.activeElement instanceof HTMLElement?document.activeElement:null;
  const previousOverflow=document.body.style.overflow;document.body.style.overflow='hidden';
  const dialog=dialogRef.current;
  const selector='a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])';
  const focusable=()=>Array.from(dialog?.querySelectorAll<HTMLElement>(selector)||[]).filter(node=>!node.hasAttribute('aria-hidden'));
  (dialog?.querySelector<HTMLElement>('input:not([type="hidden"])')||focusable()[0])?.focus();
  const onKeyDown=(event:KeyboardEvent)=>{
   if(event.key==='Escape'){event.preventDefault();setOpen(false);return}
   if(event.key!=='Tab')return;
   const items=focusable();if(!items.length)return;
   const first=items[0],last=items[items.length-1];
   if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
  };
  document.addEventListener('keydown',onKeyDown);
  return()=>{document.removeEventListener('keydown',onKeyDown);document.body.style.overflow=previousOverflow;previouslyFocused?.focus()}
 },[open]);
 function capture(event:React.MouseEvent<HTMLDivElement>){
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  const target=event.target as HTMLElement|null,anchor=target?.closest('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  const url=new URL(anchor.href,window.location.origin);
  if(url.origin!==window.location.origin||signedIn)return;
  const authMode=url.searchParams.get('mode');
  if(anchor.hasAttribute('data-auth-modal')||url.pathname==='/login'||(url.pathname==='/auth'&&['login','register'].includes(authMode||''))){
   event.preventDefault();openAuth(url.searchParams.get('next')||'/home',authMode==='register'?'register':'login');return;
  }
  if(url.pathname==='/auth'&&authMode==='forgot')return;
  if(!requiresAuthentication(url.pathname))return;
  const destination=url.pathname+url.search+url.hash;event.preventDefault();openAuth(destination,'login');
 }
 const authModal=<div className="ec-auth-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
  <section ref={dialogRef} className="ec-auth-modal ec-desk-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title" aria-describedby="ec-auth-desc">
   <button type="button" className="ec-auth-close" onClick={()=>setOpen(false)} aria-label="Close sign in"><X size={19}/></button>
   <div className="ec-auth-brand"><span><GraduationCap size={22}/></span><b>EduCore</b></div>
   <h2 id="ec-auth-title">{mode==='register'?'Create your account':'Welcome back'}</h2>
   <p className="ec-auth-subtitle" id="ec-auth-desc">{mode==='register'?'Create one account with your email and a password. Mobile linking requires separate verification.':'Use the email or mobile number and password you registered with. One sign-in works for every role you are authorised to access.'}</p>
   {mode==='register'?<form className="ec-auth-form" action={registerAccount}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Full name<input type="text" name="full_name" autoComplete="name" maxLength={100} minLength={2} required placeholder="Your name"/></label>
    <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
    <Password name="password" label="Create password" register/><Password name="confirmation" label="Confirm password" register/>
    <TurnstileField name="captchaToken"/>
    <ActionButton className="ec-auth-submit" pending="Creating account…">Create account <ArrowRight size={16}/></ActionButton>
   </form>:<form className="ec-auth-form" action={passwordSignIn}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Email or mobile number<input type="text" name="identifier" autoComplete="username" placeholder="Email or mobile number" maxLength={254} required/></label>
    <Password name="password" label="Password"/><TurnstileField name="captchaToken"/>
    <div className="ec-auth-form-links"><a href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</a></div>
    <ActionButton className="ec-auth-submit" pending="Signing in…">Sign in <ArrowRight size={16}/></ActionButton>
   </form>}
   {message&&<p className="ec-auth-status" role="alert">{message}</p>}
   <div className="ec-auth-divider"><span>OR</span></div><GoogleIdentityButton next={next} fallback={<a className="ec-auth-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a>}/>
   <div className="ec-auth-footer">
    {mode==='register'?<button type="button" onClick={()=>openAuth(next,'login')}><Mail size={15}/> I already have an account</button>:<button type="button" onClick={()=>openAuth(next,'register')}><Smartphone size={15}/> Create account</button>}
    <span>{mode==='register'?<>Already registered? <a href="#login" onClick={event=>{event.preventDefault();openAuth(next,'login')}}>Sign in</a></>:<>New to EduCore? <a href="#register" onClick={event=>{event.preventDefault();openAuth(next,'register')}}>Create account</a></>}</span>
   </div>
   <p className="ec-auth-privacy">Your requested destination is kept until sign-in is complete. Access still depends on your assigned role.</p>
  </section>
 </div>;
 return <div className="ec-auth-gate-root" onClickCapture={capture}>{children}{open&&!signedIn&&authModal}</div>;
}

