'use client';
import {useEffect,useRef,useState,type ReactNode} from 'react';
import {X,GraduationCap,ArrowRight,Mail,Smartphone} from 'lucide-react';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {TurnstileField} from '@/components/auth/turnstile-field';
import {passwordSignIn,registerAccount} from '@/app/auth/actions';
const protectedRoots=['home','study','batch','batches','courses','lectures','lecture','notes','pyqs','py','video-lectures','mock-tests','tests','books','question-bank','formula-sheets','flashcards','ncert','revision','saved-questions','mistakes','practice','doubts','community','ai','library','my-batches','live','bookmarks','downloads','profile','events','admissions','mentorship','announcements','notifications','achievements','settings','store','cart','wishlist','orders','subscriptions','test-pass','performance','dpp','resources','classes','assessments','discussions','whiteboard','calendar','teacher','parent','admin','commerce','finance','account','learning','institution-workspaces','security'];
function protectedPath(path:string){return protectedRoots.some(root=>path==='/'+root||path.startsWith('/'+root+'/'))}
function authMessage(error:string|undefined,notice:string|undefined){
 if(error==='credentials')return 'That mobile number/email and password combination was not recognised.';
 if(error==='phone')return 'Enter a valid Indian mobile number.';
 if(error==='register')return 'We could not create this account. Check the mobile number and password, then try again.';
 if(error==='confirmation')return 'Phone confirmations are still enabled in Supabase. Turn OFF “Enable phone confirmations” under Authentication → Sign In / Providers → Phone, then try again.';
 if(error==='captcha')return 'Complete the security check and try again.';
 if(notice==='created')return 'Your account is ready. Sign in with your mobile number and password.';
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
  const target=event.target as HTMLElement|null,anchor=target?.closest('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  const url=new URL(anchor.href,window.location.origin);
  if(url.origin!==window.location.origin||signedIn)return;
  const authMode=url.searchParams.get('mode');
  if(anchor.hasAttribute('data-auth-modal')||url.pathname==='/login'||(url.pathname==='/auth'&&['login','register'].includes(authMode||''))){
   event.preventDefault();openAuth('/home',authMode==='register'?'register':'login');return;
  }
  if(url.pathname==='/auth'&&authMode==='forgot')return;
  if(!protectedPath(url.pathname))return;
  const destination=url.pathname+url.search+url.hash;event.preventDefault();openAuth(destination,'login');
 }
 const authModal=<div className="ec-auth-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
  <section ref={dialogRef} className="ec-auth-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title" aria-describedby="ec-auth-desc">
   <button type="button" className="ec-auth-close" onClick={()=>setOpen(false)} aria-label="Close sign in"><X size={19}/></button>
   <div className="ec-auth-brand"><span><GraduationCap size={22}/></span><b>EduCore</b></div>
   <span className="ec-auth-eyebrow">YOUR LEARNING STARTS HERE</span>
   <h2 id="ec-auth-title">{mode==='register'?'Create your account':'Welcome back'}</h2>
   <p className="ec-auth-subtitle" id="ec-auth-desc">{mode==='register'?'Create one account with your mobile number and a password. No SMS code is part of registration.':'Use the mobile number and password you registered with. One sign-in works for every role you are authorised to access.'}</p>
   {mode==='register'?<form className="ec-auth-form" action={registerAccount}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Full name (optional)<input type="text" name="full_name" autoComplete="name" maxLength={100} placeholder="Your name"/></label>
    <label>Mobile number<input type="tel" name="phone" inputMode="tel" autoComplete="tel" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
    <Password name="password" label="Create password" register/><Password name="confirmation" label="Confirm password" register/>
    <TurnstileField name="captchaToken"/>
    <ActionButton className="ec-auth-submit" pending="Creating account…">Create account <ArrowRight size={16}/></ActionButton>
   </form>:<form className="ec-auth-form" action={passwordSignIn}>
    <input type="hidden" name="next" value={next}/><input type="hidden" name="returnTo" value="landing"/>
    <label>Mobile number<input type="text" name="identifier" inputMode="tel" autoComplete="username" placeholder="9876543210" maxLength={254} required/></label>
    <Password name="password" label="Password"/><TurnstileField name="captchaToken"/>
    <div className="ec-auth-form-links"><a href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</a></div>
    <ActionButton className="ec-auth-submit" pending="Signing in…">Sign in <ArrowRight size={16}/></ActionButton>
   </form>}
   {message&&<p className="ec-auth-status" role="alert">{message}</p>}
   {mode==='login'&&<><div className="ec-auth-divider"><span>OR</span></div><a className="ec-auth-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a></>}
   <div className="ec-auth-footer">
    {mode==='register'?<button type="button" onClick={()=>openAuth(next,'login')}><Mail size={15}/> I already have an account</button>:<button type="button" onClick={()=>openAuth(next,'register')}><Smartphone size={15}/> Create account</button>}
    <span>{mode==='register'?<>Already registered? <a href="#login" onClick={event=>{event.preventDefault();openAuth(next,'login')}}>Sign in</a></>:<>New to EduCore? <a href="#register" onClick={event=>{event.preventDefault();openAuth(next,'register')}}>Create account</a></>}</span>
   </div>
   <p className="ec-auth-privacy">Your requested destination is kept until sign-in is complete. Access still depends on your assigned role.</p>
  </section>
 </div>;
 return <div className="ec-auth-gate-root" onClickCapture={capture}>{children}{open&&!signedIn&&authModal}</div>;
}
