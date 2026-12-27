'use client';

import {useState,type ReactNode} from 'react';
import {X,GraduationCap,ArrowRight,Smartphone,Mail,ShieldCheck} from 'lucide-react';
import {Password} from '@/components/bolt/password';
import {ActionButton} from '@/components/academic/action-button';
import {passwordSignIn,registerAccount,requestPhoneOtp,verifyPhoneLogin} from '@/app/auth/actions';

const protectedRoots=[
 'home','study','batch','batches','courses','lectures','lecture','notes','pyqs','py','video-lectures',
 'mock-tests','tests','books','question-bank','formula-sheets','flashcards','ncert','revision','saved-questions','mistakes','practice','doubts','community','ai','library','my-batches','live','bookmarks','downloads',
 'profile','events','admissions','mentorship','announcements','notifications','achievements','settings',
 'store','cart','wishlist','orders','subscriptions','test-pass','performance','dpp','resources'
];
function protectedPath(path:string){return protectedRoots.some(root=>path==='/'+root||path.startsWith('/'+root+'/'))}

export function LandingAuthGate({children,signedIn,phoneVerified}:{children:ReactNode;signedIn:boolean;phoneVerified:boolean}){
 const [open,setOpen]=useState(false);
 const [next,setNext]=useState('/home');
 const [mode,setMode]=useState<'email'|'phone'|'register'>('email');
 const [mobile,setMobile]=useState('');
 const [sent,setSent]=useState(false);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('');

 function openLogin(destination='/home',initialMode:'email'|'phone'|'register'='email'){
  setNext(destination);setMode(initialMode);setSent(false);setMobile('');setMessage('');setOpen(true);
 }

 function capture(event:React.MouseEvent<HTMLDivElement>){
  const target=event.target as HTMLElement|null;
  const anchor=target?.closest('a[href]') as HTMLAnchorElement|null;
  if(!anchor||anchor.target==='_blank'||anchor.hasAttribute('download'))return;
  if(anchor.hasAttribute('data-auth-modal')){
   event.preventDefault();
   openLogin('/home','email');
   return;
  }
  const url=new URL(anchor.href,window.location.origin);
  if(url.origin!==window.location.origin)return;
  const authMode=url.searchParams.get('mode');
  if(url.pathname==='/login'||(url.pathname==='/auth'&&['register','phone'].includes(authMode||''))){
   event.preventDefault();
   openLogin('/home',authMode==='register'?'register':authMode==='phone'?'phone':'email');
   return;
  }
  if(signedIn&&phoneVerified)return;
  if(!protectedPath(url.pathname))return;
  const destination=url.pathname+url.search+url.hash;
  event.preventDefault();
  if(signedIn&&!phoneVerified){
   window.location.assign('/auth/complete-profile?next='+encodeURIComponent(destination));
   return;
  }
  openLogin(destination,'email');
 }

 async function sendCode(event:React.FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setMessage('');
  const digits=mobile.replace(/\D/g,'');
  const phone=digits.length===10?'+91'+digits:mobile;
  const result=await requestPhoneOtp(phone);
  setBusy(false);
  if(result.ok){setMobile(result.phone||phone);setSent(true);setMessage(result.message)}
  else setMessage(result.message);
 }

 return <div className="ec-auth-gate-root" onClickCapture={capture}>
  {children}
  {open&&<div className="ec-auth-backdrop" role="presentation" onMouseDown={event=>{if(event.target===event.currentTarget)setOpen(false)}}>
    <section className="ec-auth-modal" role="dialog" aria-modal="true" aria-labelledby="ec-auth-title">
     <button type="button" className="ec-auth-close" onClick={()=>setOpen(false)} aria-label="Close login"><X size={19}/></button>
     <div className="ec-auth-brand"><span><GraduationCap size={22}/></span><b>EduCore</b></div>
     <span className="ec-auth-eyebrow">YOUR LEARNING STARTS HERE</span>
     <h2 id="ec-auth-title">{mode==='register'?'Create your account':mode==='phone'?'Login with your mobile':'Welcome back'}</h2>
     <p className="ec-auth-subtitle">{mode==='register'?'Register with your email and mobile number. We verify your mobile before enabling student access.':mode==='phone'?'Enter the mobile number linked to your account.':'Sign in to continue to your selected course or learning space.'}</p>
     {mode==='register'?<form className="ec-auth-form" action={registerAccount}>
       <input type="hidden" name="next" value={next}/>
       <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
       <Password name="password" label="Password" register/>
       <Password name="confirmation" label="Confirm password" register/>
       <label>Mobile number (required)<input type="tel" name="phone" inputMode="tel" autoComplete="tel" placeholder="9876543210" pattern="(?:\+91)?[6-9][0-9]{9}" maxLength={13} required/></label>
       <p className="ec-auth-status">We’ll send a one-time SMS code after your email confirmation. Your account cannot enter the student workspace until the mobile number is verified.</p>
       <ActionButton className="ec-auth-submit" pending="Creating account…">Create account <ArrowRight size={16}/></ActionButton>
     </form>:mode==='email'?<form className="ec-auth-form" action={passwordSignIn}>
       <input type="hidden" name="next" value={next}/>
       <label>Email address<input type="email" name="email" autoComplete="email" placeholder="you@example.com" maxLength={254} required/></label>
       <Password name="password" label="Password"/>
       <div className="ec-auth-form-links"><a href={'/auth?mode=forgot&next='+encodeURIComponent(next)}>Forgot password?</a></div>
       <ActionButton className="ec-auth-submit" pending="Signing in…">Login <ArrowRight size={16}/></ActionButton>
     </form>:!sent?<form className="ec-auth-form" onSubmit={sendCode}>
       <label>Mobile number <span className="ec-auth-input-hint">India · +91</span><input type="tel" inputMode="tel" autoComplete="tel-national" value={mobile} onChange={event=>setMobile(event.target.value)} placeholder="98765 43210" maxLength={16} required/></label>
       <button className="ec-auth-submit" type="submit" disabled={busy}>{busy?'Sending code…':<>Send verification code <ArrowRight size={16}/></>}</button>
     </form>:<form className="ec-auth-form" action={verifyPhoneLogin}>
       <input type="hidden" name="next" value={next}/><input type="hidden" name="phone" value={mobile}/>
       <label>6-digit SMS code<input type="text" name="token" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" minLength={6} maxLength={6} placeholder="Enter code" required/></label>
       <ActionButton className="ec-auth-submit" pending="Verifying…">Verify and continue <ShieldCheck size={16}/></ActionButton>
     </form>}
     {message&&<p className="ec-auth-status" role="status">{message}</p>}
     {mode!=='phone'&&<><div className="ec-auth-divider"><span>OR</span></div><a className="ec-auth-google" href={'/auth/google?next='+encodeURIComponent(next)}>Continue with Google</a></>}
     <div className="ec-auth-footer">
      {mode==='register'?<button type="button" onClick={()=>openLogin(next,'email')}><Mail size={15}/> I already have an account</button>:<button type="button" onClick={()=>openLogin(next,mode==='phone'?'email':'phone')}>{mode==='phone'?<><Mail size={15}/> Use email and password</>:<><Smartphone size={15}/> Use mobile number</>}</button>}
      <span>{mode==='register'?<>Already registered? <a href="#" onClick={event=>{event.preventDefault();openLogin(next,'email')}}>Login</a></>:<>New to EduCore? <a href="#" onClick={event=>{event.preventDefault();openLogin(next,'register')}}>Create account</a></>}</span>
     </div>
     <p className="ec-auth-privacy">Your selected destination is kept until authentication is complete.</p>
    </section>
  </div>}
 </div>;
}
